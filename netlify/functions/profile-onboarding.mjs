import {baseHeaders,corsHeaders,extractBearerToken,verifySupabaseJwt,beginSql,klog} from './_shared/supabase-admin.mjs';
import {verifyToken} from '../../ws-server/poker/auth/verify-token.mjs';
import {readTermsStatus,acceptTerms} from '../../shared/profile-terms.mjs';
import {PUBLIC_AVATAR_VARIANTS} from '../../shared/profile-avatar-projection.mjs';
import {checkFirstWelcomePending,tryFirstWelcome} from './_shared/bonus-campaigns.mjs';
import { withLegacyHandler } from "./_shared/with-legacy-handler.mjs";
export function createOnboardingHandler(deps={}){
 const env=deps.env||process.env;
 return async event=>{
  const headers=corsHeaders(event.headers?.origin||event.headers?.Origin);
  const reply=(status,body)=>({statusCode:status,headers:{...baseHeaders(),...headers,'access-control-allow-methods':'GET, POST, OPTIONS'},body:status===204?'':JSON.stringify(body)});
  if(!headers)return reply(403,{error:'forbidden_origin'});
  if(event.httpMethod==='OPTIONS')return reply(204,{});
  if(!['GET','POST'].includes(event.httpMethod))return reply(405,{error:'method_not_allowed'});
  try{
   const token=extractBearerToken(event.headers);
   const guest=(deps.verifyGuest||verifyToken)({token,env});
   let principal;
   if(guest.ok&&guest.identityMode==='guest'){
    const claims=JSON.parse(Buffer.from(token.split('.')[1],'base64url').toString());
    if(!Number.isFinite(claims.exp)||claims.exp<=Date.now()/1000) return reply(401,{error:'unauthorized'});
    principal={kind:'guest',id:guest.userId};
   }else{
    const auth=await (deps.verifySupabaseJwt||verifySupabaseJwt)(token);
    if(!auth.valid||!auth.userId)return reply(401,{error:'unauthorized'});
    principal={kind:'account',id:auth.userId};
   }
   let body={};
   if(event.httpMethod==='POST'){
    if(typeof event.body==='string'&&event.body.length>1024)return reply(413,{error:'invalid_request'});
    try{body=JSON.parse(event.body||'{}');}catch{return reply(400,{error:'invalid_json'});}
    if(!body||Array.isArray(body)||typeof body!=='object'||body.action!=='acceptTerms'||Object.keys(body).some(k=>!['action','version','requestId','welcomeMode'].includes(k)))return reply(400,{error:'invalid_request'});
    if(body.welcomeMode!==undefined&&body.welcomeMode!=='deferred')return reply(400,{error:'invalid_request'});
   }
   const deferredWelcome=event.httpMethod==='POST'&&body.welcomeMode==='deferred';
   const checkPending=deps.checkFirstWelcomePending||checkFirstWelcomePending;
   const {state,welcome:txWelcome}=await (deps.beginSql||beginSql)(async tx=>{
    const txSql=(q,p=[])=>tx.unsafe(q,p);
    if(event.httpMethod==='GET'){
     const currentState=await readTermsStatus(tx,principal);
     let pendingWelcome;
     if(principal.kind==='account'&&currentState.current===true){
      try{
       const checked=await checkPending({userId:principal.id,termsVersion:currentState.version,env,executeSql:txSql,includeRequestId:true,...(deps.now!==undefined?{now:deps.now}:{})});
       if(checked?.outcome==='pending'&&checked.requestId)pendingWelcome=checked;
      }catch(checkError){
       klog('welcome_auto_check_failed',{code:checkError?.code||'unavailable'});
      }
     }
     return {state:currentState,welcome:pendingWelcome};
    }
    const acceptedState=await acceptTerms(tx,principal,body);
    if(!deferredWelcome)return {state:acceptedState};
    let postWelcome={outcome:'not_eligible'};
    if(principal.kind==='account'){
     try{
      postWelcome=await checkPending({userId:principal.id,requestId:body.requestId,termsVersion:acceptedState.version,env,executeSql:txSql,...(deps.now!==undefined?{now:deps.now}:{})});
     }catch(checkError){
      klog('welcome_auto_check_failed',{code:checkError?.code||'unavailable'});
      postWelcome={outcome:'pending'};
     }
    }
    return {state:acceptedState,welcome:postWelcome};
   });
   let welcome=txWelcome;
   if(event.httpMethod==='POST'&&!deferredWelcome){
    welcome=principal.kind==='account'
     ? await (deps.tryFirstWelcome||tryFirstWelcome)({
        userId:principal.id,
        requestId:body.requestId,
        termsVersion:state.version,
        env,
        ...(deps.executeSql?{executeSql:deps.executeSql}:{}),
        ...(deps.beginSql?{beginSql:deps.beginSql}:{}),
        ...(deps.postTransaction?{postTransaction:deps.postTransaction}:{}),
        ...(deps.assertAccountActive?{assertAccountActive:deps.assertAccountActive}:{}),
        ...(deps.now!==undefined?{now:deps.now}:{}),
       })
     : {outcome:'not_eligible'};
   }
   return reply(200,{...state,avatarVariants:PUBLIC_AVATAR_VARIANTS.slice(0,state.variantsEnabled?16:6),termsUrl:'/legal/terms.'+state.version+'.en.html',privacyUrl:'/legal/privacy.'+state.version+'.en.html',...(welcome?{welcome}:{})});
  }catch(error){
   klog('profile_terms_failed',{code:error?.code||'unavailable'});
   const codes=new Set(['terms_required','terms_not_active','terms_version_changed','request_conflict','invalid_request_id','account_not_active','unauthorized']);
   return reply(codes.has(error?.code)?(error.status||409):503,{error:codes.has(error?.code)?error.code:'terms_unavailable'});
  }
 };
}
const handler=createOnboardingHandler();
export { handler as legacyHandler };

export default withLegacyHandler(handler);

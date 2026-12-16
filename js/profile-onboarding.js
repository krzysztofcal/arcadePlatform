(function(){
 'use strict';
 var ready=false,status=null,identity=null,generation=0,pending=null,requestId=null,dialog=null,prompt=null,displayed=null,welcomePendingId=null,welcomeAutoInFlight=Object.create(null),welcomeAutoAttempted=Object.create(null),submitting=false,submitGeneration=0;
 var pl=function(){return (window.I18N?window.I18N.getLang():document.documentElement.lang)==='pl';};
 function label(en,polish){return pl()?polish:en;}
 // #1554: an installed app without this Terms version locally opens exactly that version online; no update needed.
 function termsHref(version,lang){
  var path='/legal/terms.'+version+'.'+lang+'.html';
  var config=window.MOBILE_POKER_CONFIG,legal=window.MOBILE_POKER_LEGAL;
  if(!config||!legal||!Array.isArray(legal.terms)||legal.terms.indexOf(version)!==-1)return path;
  if(typeof version!=='string'||!/^[0-9a-z-]{1,64}$/.test(version)||!/^https:\/\/[^/]+$/.test(String(config.apiOrigin||'')))return path;
  return config.apiOrigin+path;
 }
 function isGuest(){return new URLSearchParams(location.search).get('guest')==='1';}
 function pendingKey(id){return 'arcade:welcome-pending:'+id;}
 function readPendingStorage(id){
  if(!id)return false;
  try{
   if(typeof sessionStorage==='undefined'||typeof sessionStorage.getItem!=='function')return false;
   var raw=sessionStorage.getItem(pendingKey(id));if(!raw)return false;
   var data=JSON.parse(raw);if(!data||!Number.isFinite(data.at)||Date.now()-data.at>120000){if(typeof sessionStorage.removeItem==='function')sessionStorage.removeItem(pendingKey(id));return false;}
   return true;
  }catch(_err){return false;}
 }
 function setWelcomePending(id,active){
  if(!id)return;
  if(active)welcomePendingId=id;else if(welcomePendingId===id)welcomePendingId=null;
  try{
   if(typeof sessionStorage!=='undefined'){
    if(active&&typeof sessionStorage.setItem==='function')sessionStorage.setItem(pendingKey(id),JSON.stringify({at:Date.now()}));
    else if(!active&&typeof sessionStorage.removeItem==='function')sessionStorage.removeItem(pendingKey(id));
   }
  }catch(_err){}
  document.dispatchEvent(new CustomEvent('profile:welcome-pending',{detail:{userId:id,pending:!!active}}));
 }
 function autoAttemptKey(id){return 'arcade:welcome-auto-attempted:'+id;}
 function hasAttemptedWelcomeAuto(id){
  if(!id)return false;
  if(welcomeAutoAttempted[id])return true;
  try{
   if(typeof sessionStorage!=='undefined'&&typeof sessionStorage.getItem==='function'&&sessionStorage.getItem(autoAttemptKey(id))==='1'){
    welcomeAutoAttempted[id]=true;return true;
   }
  }catch(_err){}
  return false;
 }
 function markWelcomeAutoAttempted(id,persist){
  if(!id)return;
  welcomeAutoAttempted[id]=true;
  if(!persist)return;
  try{if(typeof sessionStorage!=='undefined'&&typeof sessionStorage.setItem==='function')sessionStorage.setItem(autoAttemptKey(id),'1');}catch(_err){}
 }
 function isTerminalWelcomeOutcome(outcome){return outcome==='granted'||outcome==='already_claimed'||outcome==='not_eligible';}
 function sanitizeWelcome(raw){
  var allowed=['granted','already_claimed','not_eligible','pending_recovery','unknown'];
  if(!raw||typeof raw!=='object'||allowed.indexOf(raw.outcome)===-1)return {outcome:'not_eligible'};
  var out={outcome:raw.outcome};
  if(raw.outcome==='granted'&&Number.isSafeInteger(raw.amount)&&raw.amount>0)out.amount=raw.amount;
  if(raw.outcome==='granted'&&Number.isSafeInteger(raw.balance)&&raw.balance>=0)out.balance=raw.balance;
  if(typeof raw.code==='string'&&raw.code)out.code=raw.code;
  return out;
 }
 async function runWelcomeAuto(expectedId,termsReqId,version){
  if(!expectedId||!termsReqId||isGuest()||welcomeAutoInFlight[expectedId])return null;
  welcomeAutoInFlight[expectedId]=true;
  var outcome={outcome:'pending_recovery'};
  try{
   var principal=await credentials();
   if(!principal||principal.id!==expectedId||identity!==expectedId)return null;
   var url=window.ArcadeApi?window.ArcadeApi.url('/.netlify/functions/welcome-auto'):'/.netlify/functions/welcome-auto';
   var body={requestId:termsReqId};
   if(version)body.version=version;
   var response=await fetch(url,{
    method:'POST',headers:{Authorization:'Bearer '+principal.token,'Content-Type':'application/json'},body:JSON.stringify(body)
   });
   var data=await response.json();
   if(!response.ok)throw Object.assign(Error(data&&data.error?data.error:'welcome_auto_failed'),{code:data&&data.error,status:response.status});
   var current=await credentials();
   if(!current||current.id!==expectedId||identity!==expectedId)return null;
   outcome=sanitizeWelcome(data);
   if(isTerminalWelcomeOutcome(outcome.outcome))markWelcomeAutoAttempted(expectedId,true);
  }catch(_err){
   log('welcome_auto_failed');
   if(identity!==expectedId)return null;
   outcome={outcome:'pending_recovery'};
  }finally{
   delete welcomeAutoInFlight[expectedId];
  }
  if(identity!==expectedId)return null;
  setWelcomePending(expectedId,false);
  document.dispatchEvent(new CustomEvent('profile:terms-accepted',{detail:{userId:expectedId,version:version||(status&&status.version)||undefined,welcome:outcome}}));
  return outcome;
 }
 function log(code){try{if(window.KLog)window.KLog.log('profile:terms',{code:code});}catch(_err){}}
 function tokenSubject(token){
  try{return JSON.parse(atob(token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).sub;}catch(_err){return null;}
 }
 async function credentials(){
  if(isGuest()){
   try{var guest=JSON.parse(sessionStorage.getItem('poker:guestSession')||'null');if(guest&&guest.token){var guestId=guest.guestId||guest.userId;if(tokenSubject(guest.token)!==guestId)throw Error('stale_identity');return {id:guestId,token:guest.token};}}catch(_err){return null;}
   return null;
  }
  var auth=window.SupabaseAuth,bridge=window.SupabaseAuthBridge;
  if(!auth||!bridge)return null;
  var user=await auth.getCurrentUser();if(!user||!user.id)return null;
  var token=await bridge.getAccessToken(),current=await auth.getCurrentUser();
  if(!current||current.id!==user.id||tokenSubject(token)!==user.id)throw Error('stale_identity');
  return {id:user.id,token:token};
 }
 async function api(method,body,expected){
  var principal=await credentials();if(!principal)throw Error('not_authenticated');
  if(method==='POST'&&(!expected||principal.id!==expected.id||generation!==expected.generation||identity!==expected.id))throw Error('stale_identity');
  var response=await fetch(window.ArcadeApi?window.ArcadeApi.url('/.netlify/functions/profile-onboarding'):'/.netlify/functions/profile-onboarding',{
   method:method,headers:{Authorization:'Bearer '+principal.token,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined
  });
  var data=await response.json();if(!response.ok)throw Object.assign(Error(data.error||'terms_unavailable'),{code:data.error,status:response.status});
  var current=await credentials();if(!current||current.id!==principal.id)throw Error('stale_identity');
  identity=principal.id;return data;
 }
 function setDialogBusy(busy){
  if(!dialog)return;
  var buttons=[dialog.querySelector('[data-terms-accept]'),dialog.querySelector('[data-terms-back]')];
  for(var i=0;i<buttons.length;i++){
   if(!buttons[i])continue;
   buttons[i].disabled=!!busy;
   buttons[i].setAttribute('aria-busy',busy?'true':'false');
  }
 }
 function close(){displayed=null;if(dialog&&dialog.open)dialog.close();if(pending){pending(false);pending=null;}}
 function setStatus(value){status=value;document.dispatchEvent(new CustomEvent('profile:terms-status'));}
 function show(){
  if(!status)return;
  if(!dialog){
   dialog=document.createElement('dialog');dialog.className='arcade-terms-dialog';dialog.setAttribute('aria-labelledby','arcadeTermsTitle');
   dialog.innerHTML='<h2 id="arcadeTermsTitle"></h2><p data-terms-copy></p><p><a data-terms-link target="_blank" rel="noopener">Terms</a> · <a data-privacy-link target="_blank" rel="noopener">Privacy</a></p><p data-terms-error role="status"></p><button type="button" data-terms-accept></button><button type="button" data-terms-back></button><p><a href="/account.html" data-terms-account></a> · <a href="mailto:contact@kcswh.pl">contact@kcswh.pl</a></p>';
   document.body.appendChild(dialog);
   dialog.querySelector('[data-terms-back]').onclick=function(){if(submitting)return;close();};
   dialog.addEventListener('cancel',function(event){if(submitting){if(event&&typeof event.preventDefault==='function')event.preventDefault();return;}if(pending){pending(false);pending=null;}});
   dialog.querySelector('[data-terms-accept]').onclick=async function(){
    if(submitting)return;
    var error=dialog.querySelector('[data-terms-error]');
    var intent=displayed,guestMode=isGuest(),activeUserId=!guestMode&&intent?intent.id:null;
    var currentRun=++submitGeneration;
    submitting=true;setDialogBusy(true);
    error.textContent=guestMode?'':label('Recording acceptance…','Zapisywanie akceptacji…');
    try{
     if(!requestId)requestId='terms_'+(window.crypto&&crypto.randomUUID?crypto.randomUUID():Date.now()+'_'+Math.random().toString(36).slice(2));
     var sentRequestId=requestId;
     if(!intent)throw Error('stale_identity');
     if(activeUserId)setWelcomePending(activeUserId,true);
     var postBody={action:'acceptTerms',version:intent.version,requestId:sentRequestId};
     if(!guestMode)postBody.welcomeMode='deferred';
     var result=await api('POST',postBody,intent);
     if(intent.id!==identity||intent.generation!==generation)throw Error('stale_identity');
     window.PokerEvents?.('poker_terms_accepted');
     var acceptedVersion=result.version||intent.version;
     var isPendingWelcome=!guestMode&&result.welcome&&result.welcome.outcome==='pending';
     setStatus(result);requestId=null;displayed=null;error.textContent='';
     if(prompt)prompt.hidden=true;if(dialog.open)dialog.close();
     if(pending){pending(true);pending=null;}
     if(isPendingWelcome&&activeUserId&&!hasAttemptedWelcomeAuto(activeUserId)){
      markWelcomeAutoAttempted(activeUserId,false);
      runWelcomeAuto(activeUserId,sentRequestId,acceptedVersion);
     }else{
      if(activeUserId)setWelcomePending(activeUserId,false);
      document.dispatchEvent(new CustomEvent('profile:terms-accepted',{detail:{userId:intent.id,version:acceptedVersion,welcome:guestMode?{outcome:'not_eligible'}:sanitizeWelcome(result.welcome)}}));
     }
    }catch(err){
     var settledByRead=false;
     if(activeUserId&&(!err.code||err.code==='terms_unavailable'||err.status>=500)&&intent&&intent.id===identity&&intent.generation===generation){
      var settled=await refresh(false,{skipReconcile:true});
      if(settled===true&&identity===activeUserId&&status&&(!status.required||status.current)){
       settledByRead=true;requestId=null;error.textContent='';
       if(prompt)prompt.hidden=true;if(pending){pending(true);pending=null;}close();
       if(status.welcome&&status.welcome.outcome==='pending'&&typeof status.welcome.requestId==='string'&&!hasAttemptedWelcomeAuto(activeUserId)){
        markWelcomeAutoAttempted(activeUserId,false);
        setWelcomePending(activeUserId,true);
        runWelcomeAuto(activeUserId,status.welcome.requestId,status.version);
       }else{
        setWelcomePending(activeUserId,false);
        document.dispatchEvent(new CustomEvent('profile:terms-accepted',{detail:{userId:activeUserId,version:status.version,welcome:{outcome:'unknown'}}}));
       }
      }
     }
     if(!settledByRead){
      if(activeUserId)setWelcomePending(activeUserId,false);
      error.textContent=label('Could not record acceptance. Reconnect and retry.','Nie udało się zapisać akceptacji. Połącz się i spróbuj ponownie.');
      log(err.code||'failed');
      if(err.code==='terms_version_changed'){requestId=null;await refresh(true);}
     }
    }
    finally{if(currentRun===submitGeneration){submitting=false;setDialogBusy(false);}}
   };
  }
  dialog.querySelector('#arcadeTermsTitle').textContent=label('Terms & Conditions','Regulamin');
  dialog.querySelector('[data-terms-copy]').textContent=label('Accept the current Terms before starting new use of your account. This does not consent to publishing a Google photo.','Zaakceptuj aktualny regulamin przed nowym korzystaniem z konta. Nie oznacza to zgody na publikację zdjęcia Google.')+' ('+status.version+')';
  dialog.querySelector('[data-terms-link]').textContent=label('Terms','Regulamin');
  dialog.querySelector('[data-privacy-link]').textContent=label('Privacy','Prywatność');
  dialog.querySelector('[data-terms-link]').href=termsHref(status.version,pl()?'pl':'en');
  dialog.querySelector('[data-privacy-link]').href='/legal/privacy.'+(pl()?'pl':'en')+'.html';
  dialog.querySelector('[data-terms-accept]').textContent=label('I accept the Terms','Akceptuję regulamin');
  dialog.querySelector('[data-terms-back]').textContent=label('Not now','Nie teraz');
  dialog.querySelector('[data-terms-account]').textContent=label('Account / Sign out / Delete account','Konto / Wylogowanie / Usuń konto');
  displayed={id:identity,version:status.version,generation:generation};
  setDialogBusy(submitting);
  if(!dialog.open)dialog.showModal();
 }
 async function refresh(open,options){
  var version=++generation;ready=false;setStatus(status);
  try{
   var principal=await credentials();if(version!==generation)return;
   if(!principal){identity=null;setStatus(null);requestId=null;close();if(prompt)prompt.hidden=true;return;}
   if(identity!==principal.id){identity=principal.id;setStatus(null);requestId=null;close();}
   var result=await api('GET');if(version!==generation)return;ready=true;setStatus(result);
   if(!result.required||result.current){
    if(options&&options.skipReconcile)return true;
    if(prompt)prompt.hidden=true;close();
    if(!isGuest()){
     if(welcomeAutoInFlight[principal.id])return true;
     if(result.welcome&&result.welcome.outcome==='pending'&&typeof result.welcome.requestId==='string'&&!hasAttemptedWelcomeAuto(principal.id)){
      markWelcomeAutoAttempted(principal.id,false);
      setWelcomePending(principal.id,true);
      runWelcomeAuto(principal.id,result.welcome.requestId,result.version);
     }else if(welcomePendingId===principal.id||readPendingStorage(principal.id)){
      setWelcomePending(principal.id,false);
      document.dispatchEvent(new CustomEvent('profile:terms-accepted',{detail:{userId:principal.id,version:result.version,welcome:{outcome:'unknown'}}}));
     }
    }
    return true;
   }
   if(!(options&&options.skipReconcile)&&!isGuest())setWelcomePending(principal.id,false);
   if(dialog&&dialog.open&&displayed&&displayed.id===identity){
    if(displayed.version&&displayed.version!==result.version){requestId=null;show();}
    else displayed={id:identity,version:result.version,generation:generation};
   }
   if(!prompt){prompt=document.createElement('button');prompt.type='button';prompt.className='arcade-terms-prompt';prompt.onclick=show;document.body.appendChild(prompt);}
   prompt.textContent=label('Review Terms','Akceptuj regulamin');prompt.hidden=false;
   if(open&&location.pathname.indexOf('table-v2.html')===-1)show();
  }catch(err){if(version===generation){if(err.message==='stale_identity'||err.status===401||err.status===403){identity=null;setStatus(null);}else{setStatus(status);if(dialog&&dialog.open&&displayed&&displayed.id===identity)displayed={id:identity,version:displayed.version,generation:generation};}}log(err.code||'unavailable');}
 }
 window.ArcadeTerms={isReady:function(userId){return ready&&identity===userId;},isWelcomePending:function(userId){return !!(userId&&!isGuest()&&(welcomePendingId===userId||readPendingStorage(userId)));},getAvatarVariants:function(userId,displayOnly){
  if((!ready&&displayOnly!==true)||!status||identity!==userId||status.required&&!status.current||!Array.isArray(status.avatarVariants))return [];
  return status.avatarVariants.slice(0,status.variantsEnabled===true?16:6);
 },open:function(){if(ready&&status&&status.required&&!status.current)show();else refresh(true);},refresh:refresh,requireAcceptance:async function(){
  await refresh(false);if(!ready||!status)throw Error('terms_unavailable');if(!status.required||status.current)return true;
  if(pending)return false;return new Promise(function(resolve){pending=resolve;show();});
 }};
 function init(){
  if(location.pathname.indexOf('/legal/')===0)return;
  var stylesheet=document.querySelector('link[href="/css/profile-account.css"]');
  if(!stylesheet){stylesheet=document.createElement('link');stylesheet.rel='stylesheet';stylesheet.href='/css/profile-account.css';stylesheet.onload=initReady;stylesheet.onerror=function(){log('style_unavailable');};document.head.appendChild(stylesheet);return;}
  initReady();
 }
 function initReady(){
  if(window.SupabaseAuth)window.SupabaseAuth.onAuthChange(function(_event,user){generation++;ready=false;if(!user||identity!==String(user.id)){identity=null;setStatus(null);}else setStatus(status);requestId=null;close();setTimeout(function(){refresh(true);},0);});
  refresh(true);
  document.addEventListener('profile:terms-required',function(){window.ArcadeTerms.open();});
  document.addEventListener('langchange',function(){
   if(dialog&&dialog.open){show();var error=dialog.querySelector('[data-terms-error]');if(error.textContent)error.textContent=label('Could not record acceptance. Reconnect and retry.','Nie udało się zapisać akceptacji. Połącz się i spróbuj ponownie.');}
   if(prompt)prompt.textContent=label('Review Terms','Akceptuj regulamin');
  });
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();

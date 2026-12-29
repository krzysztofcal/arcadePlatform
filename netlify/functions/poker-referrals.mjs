import { createHash } from 'node:crypto';
import { beginSql, baseHeaders, corsHeaders, extractBearerToken, verifySupabaseJwt, klog } from './_shared/supabase-admin.mjs';
import { atomicRateLimitIncr } from './_shared/store-upstash.mjs';
import { featureSwitches } from './_shared/feature-switches.mjs';
import { withLegacyHandler } from './_shared/with-legacy-handler.mjs';
import { acknowledgeReferrals, prepareInvitation, bindInvitation, issueIntent, referralSummary, referralOrigin } from './_shared/poker-referrals.mjs';

async function withinLimit(event, id) {
  const subject = id || event.headers?.['x-nf-client-connection-ip'] || 'unknown';
  const bucket = createHash('sha256').update(subject).digest('hex');
  const read=event.httpMethod==='GET';
  const { count } = await atomicRateLimitIncr('poker:invite:'+(read?'read:':'write:')+bucket+':'+Math.floor(Date.now()/60000),60);
  return count > 0 && count <= (read?30:12);
}

export function createReferralHandler(deps={}) {
  const origin = deps.origin || referralOrigin();
  return async event => {
    const cors = corsHeaders(event.headers?.origin || event.headers?.Origin);
    const reply = (statusCode, body) => ({ statusCode, headers:{ ...baseHeaders(),...cors,
      'access-control-allow-methods':'GET, POST, OPTIONS' }, body:statusCode===204 ? '' : JSON.stringify(body) });
    if (!cors) return reply(403,{error:'forbidden_origin'});
    if (event.httpMethod==='OPTIONS') return reply(204);
    const get = event.httpMethod==='GET';
    if (!get && event.httpMethod!=='POST') return reply(405,{error:'method_not_allowed'});
    const disabled = () => get ? reply(200,{enabled:false}) : reply(403,{error:'not_enabled'});
    if (!origin) return disabled();
    let input;
    if (!get) {
      if (typeof event.body!=='string' || event.body.length>1024) return reply(400,{error:'invalid_request'});
      try { input=JSON.parse(event.body); } catch { return reply(400,{error:'invalid_json'}); }
      if (input?.action==='ack') {
        if (Object.keys(input).length!==2 || !Array.isArray(input.ids) || !input.ids.length || input.ids.length>20 ||
            !input.ids.every(id=>typeof id==='string' && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id))) return reply(400,{error:'invalid_request'});
      } else {
        const value = input?.action==='intent' ? input.code : ['bind','prepare'].includes(input?.action) ? input.ticket : null;
        const prepare = input?.action==='prepare';
        if (prepare && (typeof input.email!=='string' || input.email.length>254 || !/^[^@\s]+@[^@\s]+$/.test(input.email))) return reply(400,{error:'invalid_request'});
        if (typeof value!=='string' || Object.keys(input).length!==(prepare?3:2) ||
          !(/^[A-Za-z0-9_-]+$/.test(value) && value.length===(input.action==='intent'?22:43))) return reply(400,{error:'invalid_request'});
      }
    }
    try {
      const allow=deps.allow || withinLimit;
      // JWT verification can query deletion state. Bound every request first.
      if (!await allow(event,null)) return reply(429,{error:'rate_limit'});
      const token = extractBearerToken(event.headers);
      const auth = token && await (deps.verify || verifySupabaseJwt)(token);
      if ((token || input?.action==='bind' || input?.action==='ack') && (!auth?.valid || !auth.userId)) return reply(401,{error:'unauthorized'});
      const id = auth?.userId;
      if (id && !await allow(event,id)) return reply(429,{error:'rate_limit'});
      // The switch stops new invitations. A player with a history still sees it, and awards are not affected.
      const admissions=await (deps.isSwitchEnabled || (()=>featureSwitches.isEnabled('poker_referrals')))();
      if (!admissions && !(id && (get || input.action==='ack'))) return disabled();
      if (get && !id) return reply(200,{enabled:true});
      return await (deps.beginSql || beginSql)(async tx => {
        if (input?.action==='ack') return reply(200,await acknowledgeReferrals(tx,id,input.ids));
        if (input?.action==='prepare') return reply(200,await prepareInvitation(tx,input.ticket,input.email));
        if (get) return reply(200,await referralSummary(tx,id,origin,!admissions));
        return reply(200,input.action==='intent' ? await issueIntent(tx,input.code) : await bindInvitation(tx,id,input.ticket));
      });
    } catch (error) {
      if (error.code==='invitation_unavailable') return reply(409,{error:error.code});
      if (get && error.code==='42P01') return disabled();
      klog('poker_referral_unavailable',{operation:get?'summary':input.action});
      return reply(503,{error:'unavailable'});
    }
  };
}
export const legacyHandler=createReferralHandler();
export default withLegacyHandler(legacyHandler);

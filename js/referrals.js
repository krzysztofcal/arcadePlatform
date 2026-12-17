(function(){
  'use strict';
  var mobile = window.MOBILE_POKER_CONFIG;
  var origin = mobile ? window.MobilePokerSecurity.bind(mobile).config.apiOrigin : location.origin;
  var prefix = origin + '/invite#ref=';
  var storageKey = 'poker:invite:v1:' + origin;
  var incoming = '';
  var skippedKey = storageKey + ':skipped';
  var owner, generation = 0, exchanging, emailSignup, summary, onSummary, expiry, manualEnabled;
  var nextRefresh = 0, requestId = 0;
  var get = function(id){ return document.getElementById(id); };

  function codeFrom(url){
    return typeof url === 'string' && url.startsWith(prefix) && /^[A-Za-z0-9_-]{22}$/.test(url.slice(prefix.length))
      ? url.slice(prefix.length) : '';
  }
  // First script on the web entry point. Never feed an invitation URL to auth or analytics.
  if (!mobile && /^\/invite\/?$/.test(location.pathname)){
    incoming = codeFrom(location.href);
    try { history.replaceState(null, '', '/account.html'); }
    catch (_err){ location.replace('/account.html'); return; }
  }

  async function request(body, token){
    var headers = {};
    if (token) headers.Authorization = 'Bearer ' + token;
    if (body) headers['Content-Type'] = 'application/json';
    var controller = new AbortController();
    var timer = setTimeout(function(){ controller.abort(); }, 6000);
    try {
      var response = await fetch(window.ArcadeApi.url('/.netlify/functions/poker-referrals'), {
        method: body ? 'POST' : 'GET', body: body && JSON.stringify(body), headers: headers,
        cache: 'no-store', credentials: 'omit', redirect: 'error', signal: controller.signal
      });
      var data = await response.json();
      if (!response.ok) throw Object.assign(new Error('referral_failed'), {status:response.status, code:data.error});
      return data;
    } finally { clearTimeout(timer); }
  }

  function googleInitiated(item){
    try { return sessionStorage.getItem(storageKey) === item.ticket; }
    catch (_err){ return false; }
  }

  function store(value){
    try {
      if (value) localStorage.setItem(storageKey, JSON.stringify(value));
      else { localStorage.removeItem(storageKey); sessionStorage.removeItem(storageKey); }
      return true;
    } catch (_err){ return false; }
  }

  function pending(){
    try {
      var item = JSON.parse(localStorage.getItem(storageKey));
      if (!item) return null;
      if (typeof item.ticket === 'string' && /^[A-Za-z0-9_-]{43}$/.test(item.ticket) && Date.parse(item.expiresAt) > Date.now()) return item;
    } catch (_err){}
    store(null);
    return null;
  }

  function renderIntent(message){
    var node = get('inviteIntent');
    if (!node) return;
    var item = pending();
    var active = !owner && !!item;
    node.hidden = !active && !message;
    get('inviteDetails').hidden = !active;
    get('inviteGoogle').hidden = !active || !!item.user || !window.SupabaseAuth?.isGoogleEnabled?.();
    if (get('inviteGoogle').hidden) get('inviteGoogleEmail').value = '';
    get('inviteMessage').textContent = message ? window.I18N.t(message) : '';
    get('inviteManual').hidden = !!owner || active || !!exchanging || !manualEnabled;
    clearTimeout(expiry);
    if (item) expiry = setTimeout(function(){ renderIntent(); }, Math.min(86400000, Math.max(1, Date.parse(item.expiresAt) - Date.now())));
  }

  function receive(code){
    if (owner || exchanging || !/^[A-Za-z0-9_-]{22}$/.test(code)) return;
    if (pending()){
      if (mobile && !get('inviteIntent')) location.replace('/account.html');
      return;
    }
    var revision = generation;
    var failed;
    exchanging = request({action:'intent',code:code}).then(function(data){
      if (revision !== generation || pending()) return;
      if (!store({ticket:data.ticket, expiresAt:data.expiresAt}) || !pending()) throw new Error('unavailable');
      if (mobile && !get('inviteIntent')) location.replace('/account.html');
    }).catch(function(){
      failed = true;
    }).finally(function(){
      exchanging = null;
      if (revision === generation) renderIntent(failed ? 'inviteUnavailable' : '');
    });
    renderIntent('inviteChecking');
    return exchanging;
  }

  async function bind(item, session, revision){
    // Account identity is only a local continuity guard. The server verifies the bearer and signup times.
    // A redirect belongs to its initiating tab, even though Supabase broadcasts auth to other tabs.
    if (item.flow === 'google' && !item.user && !googleInitiated(item)) return;
    if (!['email','google'].includes(item.flow) || (item.user && item.user !== owner) ||
        (item.flow === 'email' && !item.user) ||
        (item.flow === 'google' && session.user.app_metadata?.provider !== 'google')){
      store(null);
      return;
    }
    item.user = owner;
    if (!store(item)) return;
    var message;
    try {
      var result = await request({action:'bind',ticket:item.ticket}, session.access_token);
      if (result.ok !== true) return;
      message = 'inviteAccepted';
    } catch (error){
      if (![400,403,404,409,410,422].includes(error.status)) return;
      message = 'inviteUnavailable';
    }
    if (revision !== generation || pending()?.ticket !== item.ticket) return;
    store(null);
    renderIntent(message);
  }

  // Preserve the initiating flow across a browser redirect or an email verification on a later visit.
  // Never add a referral to an OAuth destination, user metadata or a confirmation email.
  async function signup(flow, start, email){
    if (exchanging) await exchanging.catch(function(){});
    var item = pending();
    if (!item || owner || item.user) return start();
    var revision = generation;
    var original = item.ticket;
    var googleEmail = get('inviteGoogleEmail');
    if (flow === 'google') email = googleEmail?.value?.trim();
    var valid = email && (flow !== 'google' || googleEmail.validity?.valid !== false);
    if (googleEmail) googleEmail.value = '';
    try {
      if (!valid) throw new Error('skipped');
      var prepared = await request({action:'prepare',ticket:item.ticket,email:email});
      if (revision !== generation || pending()?.ticket !== item.ticket) return start();
      if (typeof prepared.ticket !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(prepared.ticket) ||
          prepared.ticket === item.ticket || !(Date.parse(prepared.expiresAt) > Date.now())) throw new Error('unavailable');
      item = {ticket:prepared.ticket, expiresAt:prepared.expiresAt, flow:flow};
      if (!store(item)) throw new Error('unavailable');
      if (flow === 'google') sessionStorage.setItem(storageKey, item.ticket);
      sessionStorage.removeItem(skippedKey);
    } catch (_err){
      var currentTicket = pending()?.ticket;
      if (revision === generation && (currentTicket === original || currentTicket === item.ticket)){
        store(null);
        // Keep only a short-lived notice across a Google redirect. Never persist the input address.
        try { sessionStorage.setItem(skippedKey, String(Date.now() + 300000)); } catch (_ignored){}
        renderIntent('inviteSkipped');
      }
      return start();
    }
    if (flow === 'email') emailSignup = item;
    try {
      var result = await start();
      if (flow === 'email' && pending()?.ticket === item.ticket){
        var user = result?.data?.user;
        if (!result?.error && user?.id){
          item.user = user.id;
          store(item);
          if (result.data.session && owner === user.id) bind(item, result.data.session, generation);
        } else {
          delete item.flow;
          store(item);
        }
      }
      return result;
    } catch (error){
      var current = pending();
      if (current?.ticket === item.ticket && !current.user){
        delete item.flow;
        store(item);
      }
      throw error;
    } finally { if (emailSignup === item) emailSignup = null; }
  }

  function renderSummary(){
    var panel = get('invitePanel');
    panel.hidden = !summary;
    get('inviteActions').hidden = true;
    get('inviteUrl').value = '';
    get('inviteResult').textContent = '';
    get('inviteStats').textContent = '';
    if (!summary) return;
    var capped = summary.monthUsed >= summary.monthLimit;
    var url = summary.inviteUrl;
    var reset = new Date(summary.monthResetAt);
    get('inviteStats').textContent = window.I18N.format('inviteStats', summary) + (isFinite(reset.getTime()) ?
      ' · ' + window.I18N.t('inviteReset') + ' ' + reset.toISOString().slice(0,10) + ' UTC' : '');
    var paused = summary.paused === true;
    get('inviteTitle').dataset.i18n = paused ? 'inviteHistory' : 'inviteTitle';
    get('inviteTitle').textContent = window.I18N.t(get('inviteTitle').dataset.i18n);
    get('invitePaused').hidden = !paused;
    get('inviteOffer').hidden = paused;
    get('inviteCap').hidden = paused || !capped;
    if (paused || capped || !codeFrom(url)) return;
    get('inviteActions').hidden = false;
    get('inviteUrl').value = url;
    get('inviteShare').hidden = !mobile && !navigator.share;
  }

  async function share(copy){
    var url = summary?.inviteUrl;
    if (!codeFrom(url) || get('inviteActions').hidden) return;
    var revision = generation;
    var message = '';
    try {
      if (copy){
        await navigator.clipboard.writeText(url);
        message = 'inviteCopied';
      } else if (mobile) await window.Capacitor.Plugins.PokerInvite.share({url:url});
      else await navigator.share({url:url});
    } catch (error){
      if (revision !== generation || error.name === 'AbortError') return;
      message = 'inviteCopyManually';
      get('inviteUrl').select();
    }
    if (revision === generation) get('inviteResult').textContent = message ? window.I18N.t(message) : '';
  }

  async function load(session, revision){
    var id = ++requestId;
    nextRefresh = Date.now() + 60000;
    var data;
    try { data = await request(null, session.access_token); } catch (_err){}
    if (revision !== generation || id !== requestId) return;
    summary = data?.enabled === true && Array.isArray(data.notices) ? data : null;
    renderSummary();
    if (onSummary) onSummary(summary, owner);
  }

  function refresh(force){
    if (!owner || (!force && Date.now() < nextRefresh)) return;
    var revision = generation;
    window.SupabaseAuth.getClient()?.auth.getSession().then(function(result){
      if (revision === generation && result.data.session?.user.id === owner) load(result.data.session, revision);
    }).catch(function(){});
  }

  function update(session, event){
    var next = session?.access_token && !session.user?.is_anonymous ? session.user?.id : null;
    if (event === 'SIGNED_OUT' || event === 'PASSWORD_RECOVERY' || (owner && owner !== next)) store(null);
    if (owner === next && event !== 'SIGNED_OUT') return;
    owner = next;
    generation++;
    summary = null;
    renderSummary();
    if (onSummary) onSummary(null, owner);
    var skipped = false;
    try {
      skipped = !pending() && Number(sessionStorage.getItem(skippedKey)) > Date.now();
      if (owner || event === 'SIGNED_OUT' || !skipped) sessionStorage.removeItem(skippedKey);
    } catch (_err){}
    renderIntent(skipped ? 'inviteSkipped' : '');
    var code = incoming;
    incoming = '';
    if (owner){
      var item = pending();
      if (item && !emailSignup) bind(item, session, generation);
      load(session, generation);
    } else if (code) receive(code);
    else if (mobile && get('inviteManual') && !pending()){
      var revision = generation;
      request().then(function(data){
        if (revision !== generation) return;
        manualEnabled = data.enabled === true && !data.paused;
        if (!pending() && !exchanging) get('inviteManual').hidden = !manualEnabled;
      }).catch(function(){});
    }
  }

  function mount(listener){
    if (!get('invitePanel')) return;
    onSummary = listener;
    get('inviteCopy').onclick = function(){ share(true); };
    get('inviteShare').onclick = function(){ share(false); };
    if (get('inviteIntent')){
      get('inviteCancel').onclick = function(){ store(null); renderIntent(); };
      get('inviteManual').onsubmit = function(event){
        event.preventDefault();
        var input = get('inviteInput');
        var value = input.value.trim();
        input.value = '';
        var code = codeFrom(value) || (/^[A-Za-z0-9_-]{22}$/.test(value) ? value : '');
        if (code) receive(code);
        else renderIntent('inviteUnavailable');
      };
    }
    document.addEventListener('langchange', renderSummary);
    var auth = window.SupabaseAuth;
    if (!auth?.getClient || !auth.onAuthChange) return;
    auth.onAuthChange(function(event, user, session){ update(session, event); });
    auth.getClient()?.auth.getSession().then(function(result){
      if (owner === undefined && !result.error) update(result.data.session);
    }).catch(function(){});
    document.addEventListener('profile:terms-accepted', function(event){
      if (owner && event.detail?.userId === owner && !summary) refresh(true);
    });
  }

  window.PokerReferrals = {
    mount:mount, signup:signup, refresh:refresh,
    open:function(url){
      var code = mobile && codeFrom(url);
      if (!code) return false;
      if (owner === undefined) incoming = code;
      else receive(code);
      return true;
    }
  };
})();

(function(){
  'use strict';
  var bound = window.MobilePokerSecurity.bind(window.MOBILE_POKER_CONFIG);
  var config = bound.config;
  var cap = window.Capacitor;
  function klog(kind){
    if (window.KLog && window.KLog.log) window.KLog.log(kind, {});
  }
  function notice(message){
    var node = document.getElementById('accountStatus') || document.getElementById('mobileError');
    if (!node){
      node = document.createElement('div');
      node.id = 'mobileError';
      node.setAttribute('role', 'alert');
      // Only actionable failures create a notice; normal startup stays silent.
      (document.getElementById('pokerMenuPanel') || document.querySelector('.intro') || document.body).appendChild(node);
    }
    node.textContent = message;
    node.hidden = false;
  }
  function plugin(name){
    if (!cap || !cap.Plugins || !cap.Plugins[name]) throw new Error('Native plugin bridge unavailable');
    return cap.Plugins[name];
  }
  var browser;
  var app;
  var systemBars;
  function syncSystemBars(active){
    if (!systemBars) return;
    var table = window.location.pathname === '/poker/table-v2.html';
    var operation = active && table ? systemBars.hide() : systemBars.show();
    Promise.resolve(operation).catch(function(){ klog('mobile:system_bars_failed'); });
  }
  window.MobilePoker = {
    authOptions: { auth: { flowType: 'pkce', detectSessionInUrl: false, persistSession: true, autoRefreshToken: true } },
    redirectTo: bound.redirectTo,
    publicProfileUrl: function(handle){ return window.MobilePokerSecurity.publicProfileUrl(config, handle); },
    openOAuth: async function(value){
      var url = authorizeUrl(value, false);
      return browser.open({ url: url.href });
    },
    // #1300: Production APK signs in with Google natively (Credential Manager ID token), never via a browser callback.
    nativeGoogle: bound.channel === 'production',
    signInWithGoogle: signInWithGoogle,
    takeGoogleIdToken: function(){
      var token = lastGoogleIdToken;
      var tokenGen = lastGoogleIdTokenGeneration;
      lastGoogleIdToken = null;
      if (!token || tokenGen !== googleGeneration) return null;
      return token;
    },
    googleIdTokenProof: googleIdTokenProof,
    // Explicit sign-out: invalidate any in-flight native sign-in and forget the account choice. The next native
    // sign-in waits until this clear has finished.
    clearGoogleCredential: function(){
      googleGeneration++;
      lastGoogleIdToken = null;
      lastGoogleIdTokenGeneration = googleGeneration;
      if (typeof window.MobilePoker.clearSupportAccount === 'function') window.MobilePoker.clearSupportAccount();
      var cap2 = window.Capacitor;
      var native = cap2 && cap2.Plugins && cap2.Plugins.PokerGoogleSignIn;
      if (bound.channel !== 'production' || !native) return Promise.resolve(false);
      return queueClear(native);
    },
    // Resolves once no Google ID-token exchange is running, so a sign-out can run after it and remove its session.
    googleSettled: function(){ return exchangeInFlight.then(function(){ return true; }, function(){ return true; }); }
  };
  var googleSigningIn = false;
  var googleGeneration = 0;
  var pendingClear = Promise.resolve(true);
  var exchangeInFlight = Promise.resolve(true);
  var lastGoogleIdToken = null;
  var lastGoogleIdTokenGeneration = 0;
  function reportDiagnostic(code, stage){
    if (window.MobilePokerDiagnostics) window.MobilePokerDiagnostics.report(code, stage);
  }
  function queueClear(native){
    pendingClear = pendingClear.then(function(){ return native.clearCredential(); })
      .then(function(){ return true; }, function(){ klog('mobile:google_clear_failed'); reportDiagnostic('google_clear_failed', 'sign_out'); return false; });
    return pendingClear;
  }
  function nonceHex(bytes){
    return Array.prototype.map.call(new Uint8Array(bytes), function(b){ return (b < 16 ? '0' : '') + b.toString(16); }).join('');
  }
  async function requestGoogleCredential(state){
    await pendingClear;
    if (state.generation !== googleGeneration) throw new Error('google_canceled');
    state.stage = 'bridge';
    var native = plugin('PokerGoogleSignIn');
    state.stage = 'unexpected';
    var raw = nonceHex(window.crypto.getRandomValues(new Uint8Array(32)));
    var hashed = nonceHex(await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw)));
    var credential;
    if (state.generation !== googleGeneration) throw new Error('google_canceled');
    var pickerError = null;
    state.stage = 'credential_manager';
    try { credential = await native.signIn({ nonce: hashed }); }
    catch (err){ pickerError = err || {}; }
    // A sign-out while the picker was open discards its outcome (result or error), and clears again in case the
    // provider stored this late account choice after the sign-out's clear had finished; the next sign-in waits.
    if (state.generation !== googleGeneration){
      queueClear(native);
      throw new Error('google_canceled');
    }
    if (pickerError){
      var code = pickerError.code;
      if (code === 'canceled') throw new Error('google_canceled');
      if (code === 'no_credential' || code === 'unavailable') throw new Error('google_unavailable');
      throw new Error('google_failed');
    }
    if (!credential || typeof credential.idToken !== 'string' || !credential.idToken) throw new Error('google_failed');
    return { idToken: credential.idToken, rawNonce: raw };
  }
  function mapGoogleError(err, stage){
    var known = err && /^google_(canceled|unavailable|failed|in_progress)$/.test(err.message);
    klog(known ? 'mobile:' + err.message : 'mobile:google_failed');
    if (!known || err.message === 'google_failed') reportDiagnostic('google_failed', stage);
    return known ? err : new Error('google_failed');
  }
  // Raw nonce goes to Supabase; Google receives only its SHA-256 hex digest (bound into the ID token).
  async function signInWithGoogle(client){
    if (bound.channel !== 'production') throw new Error('google_unavailable');
    if (googleSigningIn) throw new Error('google_in_progress');
    if (!client || !client.auth || typeof client.auth.signInWithIdToken !== 'function') throw new Error('google_unavailable');
    lastGoogleIdToken = null;
    googleSigningIn = true;
    var state = { generation: googleGeneration, stage: 'unexpected' };
    try {
      var picked = await requestGoogleCredential(state);
      state.stage = 'id_token_exchange';
      var exchange = Promise.resolve().then(function(){
        // Re-check right before the exchange: a sign-out queued just after the picker resolved must win.
        if (state.generation !== googleGeneration) throw new Error('google_canceled');
        return client.auth.signInWithIdToken({ provider: 'google', token: picked.idToken, nonce: picked.rawNonce });
      });
      exchangeInFlight = exchange;
      var result = await exchange;
      // A sign-out during the exchange waits for googleSettled() and then removes this session itself.
      if (state.generation !== googleGeneration) throw new Error('google_canceled');
      if (!result || result.error || !result.data || !result.data.session) throw new Error('google_failed');
      lastGoogleIdToken = picked.idToken;
      lastGoogleIdTokenGeneration = state.generation;
      return result;
    } catch (err){
      throw mapGoogleError(err, state.stage);
    } finally {
      googleSigningIn = false;
    }
  }
  async function googleIdTokenProof(){
    if (bound.channel !== 'production') throw new Error('google_unavailable');
    if (googleSigningIn) throw new Error('google_in_progress');
    googleSigningIn = true;
    var state = { generation: googleGeneration, stage: 'unexpected' };
    try {
      var picked = await requestGoogleCredential(state);
      return picked.idToken;
    } catch (err){
      throw mapGoogleError(err, state.stage);
    } finally {
      googleSigningIn = false;
    }
  }
  function authorizeUrl(value, authTab){
    var url = new URL(value);
    var provider = url.searchParams.get('provider');
    var allowed = authTab
      ? provider === 'github' || provider === 'facebook'
      : provider === 'google' || (bound.channel === 'stage' && provider === 'github');
    if (url.username || url.password || url.hash || url.origin !== config.supabaseUrl ||
        url.pathname !== '/auth/v1/authorize' || url.searchParams.getAll('provider').length !== 1 ||
        !allowed ||
        url.searchParams.getAll('redirect_to').length !== 1 || url.searchParams.get('redirect_to') !== bound.redirectTo) {
      throw new Error('google_failed');
    }
    return url;
  }

  function confirmChrome(){
    return new Promise(function(resolve){
      var pl = compatPl();
      var dialog = document.createElement('dialog');
      dialog.className = 'account-delete-dialog';
      var title = document.createElement('h2');
      title.textContent = pl ? 'Otworzyć Chrome?' : 'Open Chrome?';
      dialog.setAttribute('aria-label', title.textContent);
      dialog.appendChild(title);
      var text = document.createElement('p');
      text.textContent = pl
        ? 'Twoja przeglądarka nie obsługuje tego logowania. Możesz użyć Chrome tylko tym razem.'
        : 'Your browser does not support this sign-in. You can use Chrome just this once.';
      dialog.appendChild(text);
      var actions = document.createElement('div');
      actions.className = 'account-delete-dialog__actions';
      dialog.appendChild(actions);
      function finish(accepted){
        if (dialog.open) dialog.close();
        dialog.remove();
        resolve(accepted);
      }
      function button(label, accepted){
        var node = document.createElement('button');
        node.type = 'button';
        node.className = accepted ? 'btn' : 'btn gh';
        node.textContent = label;
        node.addEventListener('click', function(){ finish(accepted); });
        actions.appendChild(node);
      }
      button(pl ? 'Anuluj' : 'Cancel', false);
      button(pl ? 'Kontynuuj' : 'Continue', true);
      dialog.addEventListener('close', function(){ finish(false); });
      document.body.appendChild(dialog);
      try { dialog.showModal(); } catch (_err){ finish(false); }
    });
  }

  var exchanging = false;
  var activeTab = null;
  function authTabFailure(stage, mode){
    var error = new Error('auth_failed');
    error.authTabCode = stage + (mode === 'default' ? '-D' : mode === 'chrome' ? '-C' : '');
    return error;
  }

  function exchangeFailureStage(error){
    if (!error) return 'AT30';
    if (error.code === 'pkce_code_verifier_not_found' || error.name === 'AuthPKCECodeVerifierMissingError') return 'AT31';
    if (error.name === 'AuthRetryableFetchError') return 'AT32';
    if (error.name === 'AuthApiError') return 'AT33';
    if (error.name === 'AuthInvalidTokenResponseError') return 'AT34';
    return 'AT30';
  }

  if (bound.channel === 'production'){
    window.MobilePoker.openAuthTab = async function(createRequest){
      if (activeTab || exchanging || window.location.pathname !== '/account.html') throw authTabFailure('AT01');
      var attempt = { cancelled: false, exchange: null, stage: 'AT02' };
      activeTab = attempt;
      function checkAttempt(){
        if (attempt.cancelled) throw new Error('auth_cancelled');
      }
      try {
        var native = plugin('PokerAuthTab');
        var mode = (await native.browser()).mode;
        checkAttempt();
        if (mode !== 'default' && mode !== 'chrome') throw new Error('auth_browser_unavailable');
        if (mode === 'chrome' && !await confirmChrome()) throw new Error('auth_cancelled');
        checkAttempt();
        attempt.stage = 'AT03';
        var request = await createRequest();
        checkAttempt();
        attempt.stage = 'AT04';
        if (!request.flowId) throw new Error('auth_failed');
        var url = authorizeUrl(request.url, true);
        var params = url.searchParams;
        if (params.getAll('code_challenge').length !== 1 ||
            !/^[a-zA-Z0-9_-]{43}$/.test(params.get('code_challenge')) ||
            params.getAll('code_challenge_method').length !== 1 ||
            params.get('code_challenge_method').toLowerCase() !== 's256') throw new Error('auth_failed');
        attempt.stage = 'AT10';
        var result = await native.open({ mode: mode, url: url.href });
        checkAttempt();
        attempt.stage = 'AT23';
        var code = window.MobilePokerSecurity.callbackCode(result.url, bound.channel);
        attempt.stage = 'AT35';
        if (sessionStorage.getItem('mobilePokerConsumedAuthCode') === code){
          attempt.stage = 'AT24';
          throw new Error('auth_failed');
        }
        // The bundled SDK keeps separate verifier slots. Never borrow another flow's verifier.
        attempt.stage = 'AT30';
        attempt.exchange = exchangeCode(code, request.flowId, attempt);
        await attempt.exchange;
        checkAttempt();
      } catch (err){
        var reason = err && (err.code || err.message);
        if (reason === 'auth_cancelled' || reason === 'auth_browser_unavailable' ||
            reason === 'github_unavailable' || reason === 'facebook_unavailable') throw new Error(reason);
        // Never forward native messages, callback data or SDK details.
        if (attempt.stage === 'AT10' && typeof reason === 'string' && /^AT(?:1[1-9]|2[0125])$/.test(reason)) attempt.stage = reason;
        throw authTabFailure(attempt.stage, attempt.stage === 'AT02' ? null : mode);
      } finally {
        activeTab = null;
      }
    };
  }

  // Only the Stage prototype bundles this plugin. Share the callback and sign-out lock.
  if (bound.channel === 'stage' && cap && cap.Plugins && cap.Plugins.PokerFacebook){
    window.MobilePoker.signInWithFacebook = async function(allowed){
      var client = window.supabaseClient;
      if (activeTab || exchanging || window.location.pathname !== '/account.html' ||
          !client || !client.auth || typeof client.auth.signInWithIdToken !== 'function' ||
          !window.SUPABASE_CONFIG || window.SUPABASE_CONFIG.SUPABASE_URL !== config.supabaseUrl){
        throw new Error('facebook_unavailable');
      }
      var attempt = { cancelled: false, exchange: null };
      activeTab = attempt;
      var failure = 'facebook_unavailable';
      function currentIdentity(){
        return window.SupabaseAuth && window.SupabaseAuth.getIdentity();
      }
      async function ensureSignedOut(){
        var state = await client.auth.getSession();
        if (attempt.cancelled || window.location.pathname !== '/account.html' || window.supabaseClient !== client ||
            !state || state.error ||
            !state.data || state.data.session !== null) throw new Error('auth_cancelled');
      }
      try {
        if (!await allowed()) throw new Error('facebook_unavailable');
        await ensureSignedOut();
        var identity = currentIdentity();
        failure = 'FB02';
        var credential = await plugin('PokerFacebook').signIn();
        if (attempt.cancelled) throw new Error('auth_cancelled');
        if (!credential || typeof credential.auth0IdToken !== 'string' || !credential.auth0IdToken) throw new Error('FB03');
        await ensureSignedOut();
        if (attempt.cancelled || identity !== currentIdentity()) throw new Error('auth_cancelled');
        failure = 'FB05';
        attempt.exchange = client.auth.signInWithIdToken({ provider: 'custom:auth0-facebook', token: credential.auth0IdToken });
        var result = await attempt.exchange;
        if (attempt.cancelled) throw new Error('auth_cancelled');
        if (!result || result.error || !result.data || !result.data.session ||
            !result.data.session.user || !result.data.session.user.id) throw new Error('FB05');
      } catch (error){
        var code = error && (error.code || error.message);
        if (attempt.cancelled || code === 'auth_cancelled') throw new Error('auth_cancelled');
        throw new Error(failure === 'FB02' && typeof code === 'string' && /^FB0[1-46-9]$/.test(code) ? code : failure);
      } finally {
        activeTab = null;
      }
    };
  }
  if (window.MobilePoker.openAuthTab || window.MobilePoker.signInWithFacebook){
    window.MobilePoker.cancelAuthTab = function(){
      if (!activeTab) return;
      activeTab.cancelled = true;
      // Sign-out only waits for an exchange already sent.
      if (activeTab.exchange) return activeTab.exchange.catch(function(){});
    };
  }

  async function exchangeCode(code, flowId, attempt){
    try {
      var result = await window.supabaseClient.auth.exchangeCodeForSession(code, flowId ? { flowId: flowId } : undefined);
      if (result && result.error) throw result.error;
    } catch (error){
      if (attempt) attempt.stage = exchangeFailureStage(error);
      throw new Error('auth_failed');
    }
    if (!result || !result.data || !result.data.session){
      if (attempt) attempt.stage = 'AT34';
      throw new Error('auth_failed');
    }
    if (attempt) attempt.stage = 'AT35';
    sessionStorage.setItem('mobilePokerConsumedAuthCode', code);
  }

  async function callback(value){
    if (exchanging || activeTab) return;
    try {
      var code = window.MobilePokerSecurity.callbackCode(value, bound.channel);
      if (sessionStorage.getItem('mobilePokerConsumedAuthCode') === code) return;
      exchanging = true;
      if (window.location.pathname !== '/account.html') {
        sessionStorage.setItem('mobilePokerAuthCode', code);
        window.location.replace('/account.html');
        return;
      }
      await exchangeCode(code);
      await browser.close().catch(function(){});
      notice('Signed in. Account is ready.');
    } catch (_err){
      notice('Sign-in return failed or expired. Please retry from Account.');
      klog('mobile:auth_callback_failed');
      reportDiagnostic('auth_callback_failed', 'callback_exchange');
    } finally {
      exchanging = false;
    }
  }
  // #1429: plain-text build identity at the bottom of Account (APK only; no network, no user data).
  function renderBuildFooter(){
    var build = window.MOBILE_POKER_BUILD;
    var main = document.querySelector('main.layout');
    if (!build || !main || document.getElementById('mobileBuildFooter')) return;
    var siteFooter = document.querySelector('footer.site-footer');
    var footer = document.createElement('div');
    footer.id = 'mobileBuildFooter';
    footer.className = 'mobile-build-footer';
    var line1 = document.createElement('div');
    line1.textContent = 'Arcade Poker \u00b7 v' + build.versionName + ' (' + build.versionCode + ')';
    var line2 = document.createElement('div');
    line2.textContent = build.variant + ' \u00b7 ' + build.sha;
    footer.appendChild(line1);
    footer.appendChild(line2);
    // Very bottom of the page: after the shared site footer when present, otherwise at the end of the content.
    if (siteFooter && siteFooter.parentNode) siteFooter.parentNode.insertBefore(footer, siteFooter.nextSibling);
    else main.appendChild(footer);
  }
  // #1554: dormant emergency version gate. Off unless the OWNER sets a minimum on the server.
  // Fail-open: offline, timeouts, errors or an unset minimum never block anyone. Offline Poker does not load this file.
  var PLAY_IDS = { production: 'pl.kcswh.arcadepoker', stage: 'pl.kcswh.arcadepoker.stage' };
  function compatPl(){
    return (window.I18N && window.I18N.getLang ? window.I18N.getLang() : document.documentElement.lang) === 'pl';
  }
  function showUpdateRequired(){
    if (document.getElementById('mobileUpdateRequired')) return;
    var pl = compatPl();
    var screen = document.createElement('div');
    screen.id = 'mobileUpdateRequired';
    screen.className = 'mobile-update-required';
    screen.setAttribute('role', 'alertdialog');
    screen.setAttribute('aria-modal', 'true');
    screen.setAttribute('aria-labelledby', 'mobileUpdateRequiredTitle');
    var title = document.createElement('h1');
    title.id = 'mobileUpdateRequiredTitle';
    title.textContent = pl ? 'Zaktualizuj aplikację' : 'Update the app';
    var text = document.createElement('p');
    text.textContent = pl
      ? 'Ta wersja Arcade Poker nie działa już z serwerem. Zaktualizuj aplikację w Google Play. Poker Offline nadal działa.'
      : 'This version of Arcade Poker no longer works with the server. Update the app in Google Play. Offline Poker still works.';
    var update = document.createElement('a');
    update.className = 'mobile-update-required__primary';
    update.href = 'https://play.google.com/store/apps/details?id=' + (PLAY_IDS[bound.channel] || PLAY_IDS.production);
    update.textContent = pl ? 'Otwórz Google Play' : 'Open Google Play';
    var offline = document.createElement('a');
    offline.className = 'mobile-update-required__secondary';
    offline.href = '/poker/offline/play.html';
    offline.textContent = pl ? 'Graj offline' : 'Play offline';
    screen.appendChild(title);
    screen.appendChild(text);
    screen.appendChild(update);
    screen.appendChild(offline);
    document.body.appendChild(screen);
    klog('mobile:update_required');
    try { update.focus(); } catch (_err){}
  }
  function checkAppCompat(){
    var build = window.MOBILE_POKER_BUILD;
    if (!build || !Number.isInteger(build.versionCode) || typeof window.fetch !== 'function') return;
    if (navigator.onLine === false) return;
    try { if (sessionStorage.getItem('mobilePokerCompatOk') === String(build.versionCode)) return; } catch (_err){}
    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = controller ? setTimeout(function(){ controller.abort(); }, 5000) : null;
    window.fetch(config.apiOrigin + '/.netlify/functions/app-compat?versionCode=' + build.versionCode, { cache: 'no-store', credentials: 'omit', signal: controller ? controller.signal : undefined })
      .then(function(response){ return response.ok ? response.json() : null; })
      .then(function(body){
        var min = body && body.minSupportedVersionCode;
        if (Number.isInteger(min) && build.versionCode < min) { showUpdateRequired(); return; }
        // Remember only a positive answer; a blocked build asks again on every page.
        if (body) { try { sessionStorage.setItem('mobilePokerCompatOk', String(build.versionCode)); } catch (_err){} }
      })
      .catch(function(){ klog('mobile:compat_check_skipped'); })
      .then(function(){ if (timer) clearTimeout(timer); });
  }
  document.addEventListener('DOMContentLoaded', function(){
    if (window.location.pathname === '/account.html') {
      try { renderBuildFooter(); } catch (_err){ klog('mobile:build_footer_failed'); }
    }
    try { checkAppCompat(); } catch (_err){ klog('mobile:compat_check_skipped'); }
    try {
      browser = plugin('Browser');
      app = plugin('App');
      systemBars = plugin('SystemBars');
      syncSystemBars(true);
      var pendingCode = sessionStorage.getItem('mobilePokerAuthCode');
      sessionStorage.removeItem('mobilePokerAuthCode');
      // The shared Supabase client is created after this listener, so callbacks start on a later task.
      // A code handed over from another page wins: it holds the existing guard until its exchange starts.
      if (pendingCode) exchanging = true;
      var urlOpened = false;
      app.addListener('appUrlOpen', function(event){ urlOpened = true; setTimeout(function(){ callback(event.url); }, 0); });
      if (pendingCode) setTimeout(function(){ exchanging = false; callback(bound.redirectTo + '?code=' + encodeURIComponent(pendingCode)); }, 0);
      else app.getLaunchUrl().then(function(result){ if (result && result.url) setTimeout(function(){ if (!urlOpened) callback(result.url); }, 0); }).catch(function(){ klog('mobile:launch_url_failed'); });
      app.addListener('backButton', function(){
        if (window.PokerOffline && window.PokerOffline.cancelDialog && window.PokerOffline.cancelDialog()) return;
        var dialog = document.querySelector('dialog[open]');
        if (dialog){
          if (dialog.dispatchEvent(new Event('cancel', { cancelable: true }))) dialog.close();
          return;
        }
        // Avoid a blind history back into a stale table or out of the local package.
        if (window.location.pathname.indexOf('/poker/table-v2.html') === 0) {
          var lobby = document.getElementById('pokerLobbyLink');
          if (lobby) lobby.click();
        } else if (window.location.pathname !== '/poker/' && window.location.pathname !== '/poker/index.html') {
          window.location.assign('/poker/index.html');
        } else if (document.body.dataset.mobileLobbyView && document.body.dataset.mobileLobbyView !== 'modes'){
          window.location.hash = '#modes';
        } else app.minimizeApp();
      });
      app.addListener('appStateChange', function(event){
        syncSystemBars(event.isActive);
        var client = window.supabaseClient;
        if (!client || !client.auth) return;
        if (event.isActive) {
          client.auth.startAutoRefresh();
          // Preserve the existing Poker WS reconnect/resync owner; no duplicate socket.
          if (navigator.onLine) window.dispatchEvent(new Event('online'));
        } else client.auth.stopAutoRefresh();
      });
    } catch (_err){ klog('mobile:bridge_unavailable'); notice('Mobile sign-in is unavailable. Please reopen the app.'); }
    document.addEventListener('click', function(event){
      var anchor = event.target.closest && event.target.closest('a[href]');
      if (!anchor) return;
      var url = new URL(anchor.href, window.location.href);
      if (url.origin === window.location.origin || url.protocol === 'mailto:') return;
      event.preventDefault();
      if (url.protocol === 'https:' && browser) browser.open({ url: url.href }).catch(function(){ klog('mobile:external_link_failed'); });
    }, true);
  });
})();

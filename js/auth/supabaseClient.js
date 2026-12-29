(function(){
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  var doc = document;
  var nodes = {};
  var state = { user: null, profile: null, open: false, client: null, resolved: false, profileHydrated: false };
  var domContentLoaded = doc.readyState !== 'loading' && doc.readyState !== 'interactive';
  doc.addEventListener('DOMContentLoaded', function(){ domContentLoaded = true; }, { once: true });
  var authListeners = [];
  var authSubscriptionAttached = false;
  var recoverySession = null;
  var recoveryPending = false;
  var profileConfirmedUserId = null;
  var profileSessionGeneration = 0;
  var rawProfileInFlight = {};
  var profileConfirmationInFlight = {};

  function sanitizeProfile(profile){
    if (!profile || typeof profile !== 'object') return profile;
    var copy = Object.assign({}, profile);
    delete copy.balance;
    delete copy.poker;
    return copy;
  }

  function fetchRawProfile(user, sessionGen){
    var key = String(user.id) + ':' + sessionGen;
    if (rawProfileInFlight[key]){
      return rawProfileInFlight[key];
    }
    var promise = getAccessToken().then(function(accessToken){
      if (!accessToken) throw new Error('not_authenticated');
      return fetch(window.ArcadeApi ? window.ArcadeApi.url('/.netlify/functions/profile-me') : '/.netlify/functions/profile-me', { headers: { Authorization: 'Bearer ' + accessToken } }).then(function(response){
        if (!response.ok) throw new Error('profile_request_failed');
        return response.json();
      });
    });
    function clearInFlight(){
      if (rawProfileInFlight[key] === promise){
        delete rawProfileInFlight[key];
      }
    }
    promise.then(clearInFlight, clearInFlight);
    rawProfileInFlight[key] = promise;
    return promise;
  }

  function logDiag(label, payload){
    var logger = window && window.KLog;

    if (logger && typeof logger.log === 'function'){
      try { logger.log(label, payload || {}); } catch (_err){}
    }

    if (window && window.XP_DIAG && typeof console !== 'undefined' && console && typeof console.debug === 'function'){
      try { console.debug('[supabase]', label, payload || {}); } catch (_err){}
    }
  }

  var callbackPending = false;
  // Ephemeral UI hint. Restoring a saved session, refreshing a token or
  // receiving SIGNED_IN on focus must not trigger the account photo prompt.
  var socialReturn = false;
  var socialReturnOwner = null;
  var authCallbackError = null;
  try {
    var callbackHash = new URLSearchParams((window.location.hash || '').replace(/^#/, ''));
    var callbackQuery = new URLSearchParams(window.location.search || '');
    callbackPending = callbackHash.has('access_token') || callbackHash.has('refresh_token') || callbackHash.has('error') || callbackQuery.has('error');
    var callbackError = callbackHash.get('error') || callbackQuery.get('error');
    // Custom OIDC sign-in can return just the Supabase session. The account
    // panel still requires a provider-specific proof or a bound Auth0 identity.
    socialReturn = callbackHash.has('access_token') &&
      !callbackError && callbackHash.get('type') !== 'recovery';
    var callbackCode = callbackHash.get('error_code') || callbackQuery.get('error_code');
    if (callbackError) authCallbackError = callbackError === 'access_denied' && !callbackCode ? 'auth_cancelled' : 'auth_failed';
    callbackCode = null;
    callbackHash = null;
    callbackQuery = null;
    callbackError = null;
  } catch (_err){}

  function cleanAuthCallback(user){
    if (!callbackPending) return;
    if (!window.MobilePoker && !recoveryPending){
      if (socialReturn && user && !authCallbackError) socialReturnOwner = user.id;
      socialReturn = false;
      window.PokerEvents?.(user && !authCallbackError ? 'poker_sign_in_ok' : 'poker_sign_in_failed');
    }
    try {
      window.history.replaceState(null, '', window.location.pathname || '/account.html');
      callbackPending = false;
    } catch (_err){}
  }

  function getAuthCallbackError(){ return authCallbackError; }

  function pickEnv(){
    var cfg = (window.SUPABASE_CONFIG || {});
    return {
      url: cfg.SUPABASE_URL || cfg.supabaseUrl || cfg.url,
      key: cfg.SUPABASE_ANON_KEY || cfg.SUPABASE_KEY || cfg.supabaseKey || cfg.key
    };
  }

  function getClient(){
    if (state.client){ return state.client; }

    var env = pickEnv();
    var hasSupabase = !!(window.supabase && window.supabase.createClient);
    if (hasSupabase && env.url && env.key){
      try {
        state.client = window.supabase.createClient(env.url, env.key, window.MobilePoker ? window.MobilePoker.authOptions : undefined);
        window.supabaseClient = state.client;
        logDiag('supabase:init_ok', { urlPresent: !!env.url, keyPresent: !!env.key });
      } catch (_err){
        state.client = null;
      }
    } else if (window.supabaseClient){
      state.client = window.supabaseClient;
    }

    if (!state.client){
      logDiag('supabase:init_failed', { hasSupabase: hasSupabase, url: !!env.url, key: !!env.key });
    }

    return state.client;
  }

  function getCurrentUser(){
    var client = getClient();
    if (!client || !client.auth || typeof client.auth.getSession !== 'function'){
      // Deferred page scripts can still provide the SDK before DOMContentLoaded.
      if (doc.readyState === 'loading'){
        return new Promise(function(resolve){
          doc.addEventListener('DOMContentLoaded', function(){ getCurrentUser().then(resolve); }, { once: true });
        });
      }
      cleanAuthCallback();
      return Promise.resolve(null);
    }

    return Promise.resolve().then(function(){ return client.auth.getSession(); }).then(function(res){
      var session = res && res.data ? res.data.session : null;
      var user = session && session.user ? session.user : null;
      logDiag('supabase:session_initial', {
        hasSession: !!user,
        hasEmail: !!(user && user.email)
      });
      cleanAuthCallback(user);
      return user;
    }).catch(function(err){
      cleanAuthCallback();
      logDiag('supabase:session_error', { code: 'session_failed' });
      return null;
    });
  }

  function getAccessToken(){
    var client = getClient();
    if (!client || !client.auth || typeof client.auth.getSession !== 'function'){
      return Promise.resolve(null);
    }

    return client.auth.getSession().then(function(res){
      var session = res && res.data ? res.data.session : null;
      var token = session && session.access_token ? session.access_token : null;
      return token || null;
    }).catch(function(err){
      logDiag('supabase:token_error', { code: 'session_failed' });
      return null;
    });
  }

  if (typeof window !== 'undefined'){
    if (!window.SupabaseAuthBridge) window.SupabaseAuthBridge = {};
    var existingBridgeGetAccessToken = typeof window.SupabaseAuthBridge.getAccessToken === 'function'
      ? window.SupabaseAuthBridge.getAccessToken
      : null;
    window.SupabaseAuthBridge.getAccessToken = function(){
      var client = getClient();
      if (client && client.auth && typeof client.auth.getSession === 'function'){
        return getAccessToken();
      }
      return existingBridgeGetAccessToken
        ? Promise.resolve().then(function(){ return existingBridgeGetAccessToken(); })
        : Promise.resolve(null);
    };
    logDiag('supabase:token_bridge_init', { attached: true, preservedExisting: !!existingBridgeGetAccessToken });
  }

  // A late subscriber needs to distinguish an uninterrupted session from A → B → A.
  // Keep only the current owner and a document-local generation, never a token.
  var identity = null;
  function observeIdentity(user){
    var userId = user && user.id ? String(user.id) : null;
    if (!identity || identity.userId !== userId){
      identity = Object.freeze({ userId: userId, generation: identity ? identity.generation + 1 : 1 });
    }
  }

  function notifyAuthListeners(event, session){
    var user = session && session.user ? session.user : null;
    observeIdentity(user);
    for (var i = 0; i < authListeners.length; i++){
      var listener = authListeners[i];
      if (typeof listener === 'function'){
        try { listener(event, user, session); } catch (_err){}
      }
    }
  }

  function attachAuthSubscription(){
    if (authSubscriptionAttached) return;
    var client = getClient();
    if (!client || !client.auth || typeof client.auth.onAuthStateChange !== 'function'){
      return;
    }
    authSubscriptionAttached = true;
    var result = client.auth.onAuthStateChange(function(event, session){
      var user = session && session.user ? session.user : null;
      logDiag('supabase:auth_change', {
        event: event,
        hasUser: !!user
      });
      if (event === 'SIGNED_IN' && user) authCallbackError = null;
      if (event === 'SIGNED_OUT' || (user && user.id !== socialReturnOwner)) socialReturnOwner = null;
      if (event === 'SIGNED_OUT' && window.MobilePoker) window.MobilePoker.photoSignIn = null;
      if (event === 'PASSWORD_RECOVERY'){
        recoveryPending = true;
        recoverySession = session || null;
      }
      notifyAuthListeners(event, session || null);
    });
  }

  // SupabaseAuth.onAuthChange contract: listener(event, user, session?)
  // - user is always the second argument (or null)
  // - session is an optional third argument
  function onAuthChange(callback){
    if (typeof callback === 'function'){
      authListeners.push(callback);
    }
    attachAuthSubscription();
    if (recoveryPending && typeof callback === 'function'){
      Promise.resolve().then(function(){
        if (authListeners.indexOf(callback) === -1 || !recoveryPending) return;
        var user = recoverySession && recoverySession.user ? recoverySession.user : null;
        try { callback('PASSWORD_RECOVERY', user, recoverySession); } catch (_err){}
      });
    }
    return function(){
      if (!callback) return;
      authListeners = authListeners.filter(function(fn){ return fn !== callback; });
    };
  }

  function signIn(email, password){
    var client = getClient();
    if (!client || !client.auth || typeof client.auth.signInWithPassword !== 'function'){
      return Promise.reject(new Error('Authentication client not ready'));
    }
    return client.auth.signInWithPassword({ email: email, password: password }).then(function(result){
      if (result && !result.error && result.data && result.data.session) authCallbackError = null;
      return result;
    });
  }

  function getAuthRedirectTo(){
    if (window.MobilePoker) return window.MobilePoker.redirectTo;
    try {
      if (!window || !window.location || !window.location.origin) return null;
      var protocol = window.location.protocol || '';
      if (protocol !== 'http:' && protocol !== 'https:') return null;
      return window.location.origin + '/account.html';
    } catch (_err){
      return null;
    }
  }

  var authSettingsPromise = null;

  function fetchAuthSettings(env, useCache){
    if (useCache && authSettingsPromise) return authSettingsPromise;
    var request = Promise.resolve().then(function(){
      return fetch(env.url.replace(/\/$/, '') + '/auth/v1/settings', { headers: { apikey: env.key } });
    }).then(function(response){
      if (!response.ok) throw new Error('settings_failed');
      return response.json();
    });
    if (useCache){
      authSettingsPromise = request;
      request.catch(function(){
        if (authSettingsPromise === request) authSettingsPromise = null;
      });
    }
    return request;
  }

  function isGoogleEnabled(){
    return (window.SUPABASE_CONFIG || {}).AUTH_GOOGLE_ENABLED === true;
  }

  function isProviderEnabled(provider){
    var env = pickEnv();
    if (!env.url || !env.key) return Promise.resolve(false);
    return fetchAuthSettings(env, true).then(function(settings){
      return !!(settings && settings.external && settings.external[provider] === true);
    }).catch(function(){
      return false;
    });
  }

  // OWNER decision 2026-12-23 (#1651): GitHub sign-in is WWW only, never offered in the APK.
  function isGithubEnabled(){
    if (window.MobilePoker) return Promise.resolve(false);
    return isProviderEnabled('github');
  }

  // The public external.facebook setting belongs to the old provider. Supabase
  // enforces custom OIDC independently. Only configured builds offer the method.
  function supportsFacebookSignIn(){
    if (window.MobilePoker) return typeof window.MobilePoker.signInWithFacebook === 'function';
    var env = pickEnv();
    return !!(env.url && env.key && window.SUPABASE_CONFIG.AUTH_FACEBOOK_AUTH0_ENABLED === true);
  }

  function isFacebookEnabled(){
    return Promise.resolve(supportsFacebookSignIn());
  }

  function createOAuthRequest(options){
    var provider = options.provider;
    var unavailableCode = options.unavailableCode;
    var failedCode = options.failedCode;
    var client = options.client;
    var redirectTo = options.redirectTo;
    var env = options.env;
    var facebook = provider === 'custom:auth0-facebook';
    var enabled = facebook ? Promise.resolve(supportsFacebookSignIn()) :
      fetchAuthSettings(env, !!options.useSettingsCache).then(function(settings){
        return !!(settings && settings.external && settings.external[provider] === true);
      });
    return enabled.then(function(allowed){
      if (!allowed) throw new Error(unavailableCode);
      var oauth = { redirectTo: redirectTo, scopes: options.scopes, skipBrowserRedirect: true };
      if (facebook) oauth.queryParams = { connection: 'facebook' };
      return client.auth.signInWithOAuth({ provider: provider, options: oauth });
    }).then(function(result){
      if (!result || result.error || !result.data || !result.data.url) throw new Error(failedCode);
      var target = new URL(result.data.url);
      if (target.username || target.password || target.hash || target.origin !== new URL(env.url).origin ||
          target.pathname !== '/auth/v1/authorize' ||
          target.searchParams.getAll('provider').length !== 1 ||
          target.searchParams.get('provider') !== provider){
        throw new Error(failedCode);
      }
      if (facebook && (target.searchParams.getAll('connection').length !== 1 ||
          target.searchParams.get('connection') !== 'facebook' ||
          target.searchParams.getAll('scopes').length !== 1 ||
          target.searchParams.get('scopes') !== 'openid')){
        throw new Error(failedCode);
      }
      // GitHub (#1645) and Facebook (#1646) must return exactly to the expected page; Google keeps its existing checks unchanged.
      if (options.exactRedirect && (target.searchParams.getAll('redirect_to').length !== 1 ||
          target.searchParams.get('redirect_to') !== redirectTo)){
        throw new Error(failedCode);
      }
      return target.href;
    });
  }

  function startBrowserOAuth(options){
    var mobile = window.MobilePoker;
    return createOAuthRequest(options).then(function(url){
      if (mobile) return mobile.openOAuth(url);
      window.location.assign(url);
    }).catch(function(error){
      // Never expose raw SDK/provider errors or credential-bearing URLs.
      throw new Error(error && error.message === options.unavailableCode ? options.unavailableCode : options.failedCode);
    });
  }

  function signInWithGoogle(){
    return window.PokerReferrals ? window.PokerReferrals.signup('google', startGoogleSignIn) : startGoogleSignIn();
  }

  function startGoogleSignIn(){
    authCallbackError = null;
    var client = getClient();
    // #1300: the Production APK uses native Credential Manager + signInWithIdToken (no browser callback).
    if (window.MobilePoker && window.MobilePoker.nativeGoogle === true){
      // Never fall back to the browser callback in the Production APK.
      if (typeof window.MobilePoker.signInWithGoogle !== 'function' || !isGoogleEnabled() || !client || !client.auth) return Promise.reject(new Error('google_unavailable'));
      return window.MobilePoker.signInWithGoogle(client).then(function(result){
        authCallbackError = null;
        return result;
      }, function(error){
        var code = error && error.message;
        // Reuse the Account page's existing cancel/unavailable messages; everything else is a generic retryable failure.
        throw new Error(code === 'google_canceled' ? 'auth_cancelled' : code === 'google_unavailable' ? 'google_unavailable' : 'google_failed');
      });
    }
    var redirectTo = getAuthRedirectTo();
    if (!isGoogleEnabled() || !redirectTo || !client || !client.auth || !client.auth.signInWithOAuth){
      return Promise.reject(new Error('google_unavailable'));
    }
    return startBrowserOAuth({
      provider: 'google',
      scopes: 'openid email profile',
      unavailableCode: 'google_unavailable',
      failedCode: 'google_failed',
      client: client,
      redirectTo: redirectTo,
      env: pickEnv(),
      useSettingsCache: false
    });
  }

  function signInWithProvider(provider, scopes){
    authCallbackError = null;
    var unavailableCode = provider + '_unavailable';
    var client = getClient();
    var redirectTo = getAuthRedirectTo();
    var env = pickEnv();
    if (window.MobilePoker || !redirectTo || !client || !client.auth || !client.auth.signInWithOAuth || !env.url || !env.key){
      return Promise.reject(new Error(unavailableCode));
    }
    return startBrowserOAuth({
      provider: provider === 'facebook' ? 'custom:auth0-facebook' : provider,
      scopes: scopes,
      unavailableCode: unavailableCode,
      failedCode: provider + '_failed',
      client: client,
      redirectTo: redirectTo,
      env: env,
      useSettingsCache: true,
      exactRedirect: true
    });
  }

  function signInWithGithub(){
    if (window.MobilePoker) return Promise.reject(new Error('github_unavailable'));
    return signInWithProvider('github', 'read:user user:email');
  }

  function signInWithFacebook(){
    if (!supportsFacebookSignIn()) return Promise.reject(new Error('facebook_unavailable'));
    authCallbackError = null;
    var client = getClient();
    if (!client || !client.auth) return Promise.reject(new Error('facebook_unavailable'));
    if (window.MobilePoker) return window.MobilePoker.signInWithFacebook();
    // A legacy avatar confirmation must never switch a signed-in player to Auth0.
    return Promise.resolve().then(function(){ return client.auth.getSession(); }).catch(function(){
      throw new Error('facebook_unavailable');
    }).then(function(state){
      if (!state || state.error || !state.data || state.data.session !== null) throw new Error('facebook_unavailable');
      return signInWithProvider('facebook', 'openid');
    });
  }

  function signUp(email, password){
    var client = getClient();
    if (!client || !client.auth || typeof client.auth.signUp !== 'function'){
      return Promise.reject(new Error('Authentication client not ready'));
    }
    var payload = { email: email, password: password };
    var emailRedirectTo = getAuthRedirectTo();
    if (emailRedirectTo) payload.options = { emailRedirectTo: emailRedirectTo };
    function start(){ return client.auth.signUp(payload); }
    return window.PokerReferrals ? window.PokerReferrals.signup('email', start, email) : start();
  }

  function requestPasswordReset(email){
    var client = getClient();
    if (!client || !client.auth || typeof client.auth.resetPasswordForEmail !== 'function') return Promise.reject(new Error('Authentication client not ready'));
    var options = {};
    var redirectTo = getAuthRedirectTo();
    if (redirectTo) options.redirectTo = redirectTo;
    return client.auth.resetPasswordForEmail(email, options);
  }

  function updatePassword(password){
    var client = getClient();
    if (!client || !client.auth || typeof client.auth.updateUser !== 'function') return Promise.reject(new Error('Authentication client not ready'));
    return client.auth.updateUser({ password: password }).then(function(result){
      if (result && result.error) return result;
      recoveryPending = false;
      recoverySession = null;
      return result;
    });
  }

  function isPasswordRecoveryPending(){ return recoveryPending; }

  function signOut(){
    var client = getClient();
    if (!client || !client.auth || typeof client.auth.signOut !== 'function'){
      return Promise.reject(new Error('Authentication client not ready'));
    }
    recoveryPending = false;
    recoverySession = null;
    var mobile = window.MobilePoker;
    if (!mobile || typeof mobile.clearGoogleCredential !== 'function') return client.auth.signOut();
    // Invalidate an in-flight native Google sign-in and forget the account choice (best effort; the next native
    // sign-in waits for this clear). Then sign out after any running ID-token exchange, so its session is removed
    // by this normal sign-out, whose result reaches the caller unchanged.
    try { Promise.resolve(mobile.clearGoogleCredential()).catch(function(){}); } catch (_err){}
    var settled = typeof mobile.googleSettled === 'function' ? Promise.resolve().then(function(){ return mobile.googleSettled(); }).catch(function(){}) : Promise.resolve();
    var facebook = typeof mobile.cancelFacebookSignIn === 'function' ? mobile.cancelFacebookSignIn() : null;
    return Promise.all([settled, facebook]).then(function(){ return client.auth.signOut(); });
  }

  function computeInitials(name){
    var str = (name || '').trim();
    if (!str){ return 'AH'; }
    var parts = str.split(/\s+/).filter(Boolean);
    if (parts.length >= 2){ return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase(); }
    return str.slice(0, 2).toUpperCase();
  }

  function clearAvatarNode(node){
    node.textContent = '';
    node.style.backgroundImage = '';
    node.classList.remove('profile-avatar--uploaded');
    delete node.dataset.avatarVariant;
    delete node.dataset.avatarUrl;
  }

  function applyProfileAvatar(node, profile, name, hydrated){
    if (!node) return;
    if (window.ProfileClient && typeof window.ProfileClient.applyAvatar === 'function'){
      window.ProfileClient.applyAvatar(node, profile, { ownUserId: state.user ? String(state.user.id) : null });
      return;
    }
    // Without ProfileClient (it loads after this script, or not at all on legal pages) a cached, unconfirmed profile
    // shows only the empty placeholder: no cached avatar (FR-006) and nothing left over from a previous account.
    if (hydrated){ clearAvatarNode(node); return; }
    if(profile&&window.ArcadeAvatars){window.ArcadeAvatars.apply(node,profile);return;}
    node.textContent=computeInitials(name);
  }

  function setUserUiState(value){
    try {
      var bars = doc.querySelectorAll('.topbar');
      for (var i = 0; i < bars.length; i++) bars[i].setAttribute('data-user-ui-state', value);
    } catch (_err){}
  }

  function userUiState(){
    return window.UserUiState && typeof window.UserUiState.hydrate === 'function' ? window.UserUiState : null;
  }

  function selectNodes(){
    nodes.shell = doc.getElementById('avatarShell');
    nodes.button = doc.getElementById('avatarButton');
    nodes.initials = doc.getElementById('avatarInitials');
    nodes.label = doc.getElementById('avatarLabel');
    nodes.menu = doc.getElementById('avatarMenu');
    nodes.menuInitials = doc.getElementById('avatarMenuInitials');
    nodes.menuName = doc.getElementById('avatarMenuName');
    nodes.menuEmail = doc.getElementById('avatarMenuEmail');
    nodes.menuAction = doc.getElementById('avatarMenuAction');
    nodes.menuUser = doc.querySelector('.avatar-menu__user');
  }

  function t(key, fallback){
    try {
      if (window.I18N && typeof window.I18N.t === 'function'){
        return window.I18N.t(key) || fallback || key;
      }
    } catch (_err){}
    return fallback || key;
  }

  function renderUser(user, profile, hydrated){
    state.user = user || null;
    state.profile = profile || null;
    state.profileHydrated = !!(user && profile && hydrated);
    var name = t('guest', 'Guest');
    var email = t('signInToSyncProgress', 'Sign in to sync progress');

    if (user){
      name = profile && profile.displayName ? profile.displayName : t('player', 'Player');
      email = t('profileAccountSynced', 'Account synced');
    }

    var initials = computeInitials(name);

    // Until the session is known, keep the empty placeholder: a signed-in player must not see a guest avatar first.
    if (user || state.resolved){
      applyProfileAvatar(nodes.initials, profile, name, state.profileHydrated);
      applyProfileAvatar(nodes.menuInitials, profile, name, state.profileHydrated);
    }
    if (nodes.label){ nodes.label.textContent = user ? name : t('signIn', 'Sign in'); }
    if (nodes.menuName){ nodes.menuName.textContent = name; }
    if (nodes.menuEmail){ nodes.menuEmail.textContent = email; }
    if (nodes.menuAction){
      nodes.menuAction.textContent = user ? t('signOut', 'Sign out') : t('signIn', 'Sign in');
      nodes.menuAction.dataset.intent = user ? 'signout' : 'signin';
    }
    if (nodes.button){
      nodes.button.setAttribute('aria-label', user ? t('accountMenu', 'Account menu') : t('signIn', 'Sign in'));
    }
  }

  function refreshProfile(user, uiGeneration, hadCachedProfile){
    if (!user) return;
    var hasProfileClient = !!(window.ProfileClient && typeof window.ProfileClient.getMe === 'function');
    var hasChipsClient = !!(window.ChipsClient);
    // ProfileClient and ChipsClient are later deferred scripts: until DOMContentLoaded (all deferred scripts have run),
    // wait, so repeated session events share ProfileClient's one in-flight read with includePoker instead of sending
    // premature or duplicate requests. Pages without ProfileClient or ChipsClient proceed after that.
    if ((!hasProfileClient || !hasChipsClient) && !domContentLoaded){
      var waited = false;
      var deferredSessionGen = profileSessionGeneration;
      var retry = function(){
        if (waited) return;
        waited = true;
        domContentLoaded = true;
        // A sign-out or account switch during the wait supersedes this read; the new session starts its own.
        var ui = userUiState();
        if (profileSessionGeneration !== deferredSessionGen || !state.user || state.user.id !== user.id || (ui && !ui.isCurrent(user.id, uiGeneration))) return;
        // A later session event may already have confirmed the profile through ProfileClient during the wait.
        if (profileConfirmedUserId === String(user.id)) return;
        refreshProfile(user, uiGeneration, hadCachedProfile);
      };
      doc.addEventListener('DOMContentLoaded', retry, { once: true });
      // Fallback for a script injected after DOMContentLoaded: the window load still arrives.
      if (typeof window.addEventListener === 'function') window.addEventListener('load', retry, { once: true });
      return;
    }
    var sessionGen = profileSessionGeneration;
    var load;
    if (hasProfileClient){
      var confirmKey = String(user.id) + ':' + sessionGen;
      if (profileConfirmationInFlight[confirmKey]){
        load = profileConfirmationInFlight[confirmKey];
      } else {
        if (window.ChipsClient){
          load = window.ProfileClient.getMe(false, { includePoker: true }).catch(function(err){
            var ui = userUiState();
            var isCurrent = profileSessionGeneration === sessionGen && state.user && state.user.id === user.id && (!ui || ui.isCurrent(user.id, uiGeneration));
            if (!isCurrent) throw err;
            return window.ProfileClient.getMe();
          });
        } else {
          load = window.ProfileClient.getMe();
        }
        profileConfirmationInFlight[confirmKey] = load;
        var clearConfirmation = function(){
          if (profileConfirmationInFlight[confirmKey] === load){
            delete profileConfirmationInFlight[confirmKey];
          }
        };
        load.then(clearConfirmation, clearConfirmation);
      }
    } else {
      load = fetchRawProfile(user, sessionGen);
    }
    load.then(function(rawProfile){
      // A late answer from an earlier session never confirms the current one (ProfileClient path only).
      if (hasProfileClient && profileSessionGeneration !== sessionGen) return;
      var ui = userUiState();
      if (!state.user || state.user.id !== user.id || (ui && !ui.isCurrent(user.id, uiGeneration))) return;
      var profile = sanitizeProfile(rawProfile);
      if (ui) ui.publish(user.id, 'profile', profile, Date.now());
      else setUserUiState('ready');
      if (hasProfileClient) {
        profileConfirmedUserId = String(user.id);
      }
      renderUser(user, profile);
    }).catch(function(error){
      var ui = userUiState();
      // #1313: only the ProfileClient path skips late failures of an earlier session or user; the legal-page
      // fallback (no ProfileClient) keeps its previous handling unchanged.
      if (hasProfileClient){
        var isCurrent = profileSessionGeneration === sessionGen && state.user && String(state.user.id) === String(user.id) && (!ui || ui.isCurrent(user.id, uiGeneration));
        if (!isCurrent){
          logDiag('profile:topbar_load_failed', { code: error && error.code ? error.code : 'request_failed' });
          return;
        }
        profileConfirmedUserId = null;
      }
      if (ui) ui.markRefreshFailed(user.id, uiGeneration, !!hadCachedProfile);
      else setUserUiState(hadCachedProfile ? 'stale' : 'loading');
      logDiag('profile:topbar_load_failed', { code: error && error.code ? error.code : 'request_failed' });
    });
  }

  function applyResolvedUser(user){
    state.resolved = true;
    var previousUserId = state.user && state.user.id ? String(state.user.id) : null;
    var ui = userUiState();
    var nextUserId = user && user.id ? String(user.id) : null;
    // Token refresh and repeated sign-in events do not change the profile owner.
    if (previousUserId !== nextUserId && window.ProfileClient && typeof window.ProfileClient.clear === 'function') window.ProfileClient.clear();
    if (!user || !user.id){
      profileSessionGeneration += 1;
      profileConfirmedUserId = null;
      rawProfileInFlight = {};
      profileConfirmationInFlight = {};
      if (ui && previousUserId) ui.clearUser(previousUserId);
      if (ui) ui.setAnonymous(); else setUserUiState('anonymous');
      renderUser(null, null);
      return;
    }
    var userId = String(user.id);
    if (previousUserId !== userId){
      profileSessionGeneration += 1;
      profileConfirmedUserId = null;
      rawProfileInFlight = {};
      profileConfirmationInFlight = {};
    }
    if (ui && previousUserId && previousUserId !== userId) ui.clearUser(previousUserId);
    if (previousUserId === userId && profileConfirmedUserId === userId && window.ProfileClient && typeof window.ProfileClient.getMe === 'function'){
      renderUser(user, state.profile);
      return;
    }
    var hydrated = ui ? ui.hydrate(userId) : { generation: 0, profile: null };
    if (!ui) setUserUiState('loading');
    // The avatar marker is kept even before ProfileClient has loaded, so a later re-render (langchange) still has it.
    var initialProfile = hydrated.profile ? { displayName: hydrated.profile.displayName, avatar: hydrated.profile.avatar } : null;
    renderUser(user, initialProfile, true);
    if (ui && hydrated.profile) ui.markSliceApplied(userId, 'profile', 'hydrated');
    refreshProfile(user, hydrated.generation, !!hydrated.profile);
  }

  function toggleMenu(force){
    if (!nodes.shell || !nodes.menu || !nodes.button) return;
    var next = typeof force === 'boolean' ? force : !state.open;
    state.open = next;
    if (next){
      nodes.shell.classList.add('is-open');
      nodes.menu.hidden = false;
      nodes.button.setAttribute('aria-expanded', 'true');
    } else {
      nodes.shell.classList.remove('is-open');
      nodes.menu.hidden = true;
      nodes.button.setAttribute('aria-expanded', 'false');
    }
  }

  function outsideClick(e){
    if (!state.open) return;
    var target = e.target;
    if (!nodes.shell || nodes.shell.contains(target)) return;
    toggleMenu(false);
  }

  function handleEscape(e){
    if (e.key === 'Escape'){ toggleMenu(false); }
  }

  function isOnAccountPage(){
    var href = '';
    try {
      href = String(window.location.href || '');
    } catch (_err){
      href = '';
    }
    return href.indexOf('account.html') !== -1;
  }

  function navigateToAccount(){
    var url = '/account.html';
    try {
      window.location.assign(url);
    } catch (_err) {
      window.location.href = url;
    }
  }

  function handleAction(){
    if (!nodes.menuAction) return;
    var intent = nodes.menuAction.dataset.intent || 'signin';
    logDiag('supabase:avatar_action', { intent: intent });

    // SIGN OUT
    if (intent === 'signout'){
      signOut().catch(function(err){
        logDiag('supabase:signout_error', {
          message: err && err.message ? String(err.message) : 'error'
        });
      });
      toggleMenu(false);
      return;
    }

    // SIGN IN / OPEN ACCOUNT PAGE
    if (!isOnAccountPage()){
      // Important: do NOT close the popup before navigation
      logDiag('supabase:navigate_account', {});
      navigateToAccount();
      return;
    }

    // ALREADY ON ACCOUNT PAGE → Show/focus sign-in form
    try {
      var ev;
      if (typeof CustomEvent === 'function') {
        ev = new CustomEvent('auth:signin-request');
      } else if (doc.createEvent) {
        ev = doc.createEvent('Event');
        ev.initEvent('auth:signin-request', true, true);
      }
      if (ev && doc.dispatchEvent){
        doc.dispatchEvent(ev);
      }
    } catch (_err){}

    toggleMenu(false);
  }

  function handleMenuUserClick(e){
    if (!state.user) return;
    e.preventDefault();
    navigateToAccount();
  }

  function wireAvatar(){
    selectNodes();
    if (!nodes.button || !nodes.shell) return;

    nodes.button.addEventListener('click', function(){ toggleMenu(); });
    doc.addEventListener('click', outsideClick);
    doc.addEventListener('keydown', handleEscape);
    if (nodes.menuAction){ nodes.menuAction.addEventListener('click', handleAction); }
    if (nodes.menuUser){ nodes.menuUser.addEventListener('click', handleMenuUserClick); }
    doc.addEventListener('langchange', function(){ renderUser(state.user, state.profile, state.profileHydrated); });
    // ProfileClient is a later deferred script: once it exists, show the cached avatar the first render had to skip.
    function renderHydratedWithProfileClient(){
      if (state.profileHydrated && window.ProfileClient && typeof window.ProfileClient.applyAvatar === 'function') renderUser(state.user, state.profile, true);
    }
    doc.addEventListener('DOMContentLoaded', renderHydratedWithProfileClient, { once: true });
    if (typeof window.addEventListener === 'function') window.addEventListener('load', renderHydratedWithProfileClient, { once: true });
    doc.addEventListener('profile:updated', function(event){
      if (!state.user) return;
      var profile = event && event.detail ? event.detail : state.profile;
      var ui = userUiState();
      if (ui && profile) ui.publish(String(state.user.id), 'profile', profile, Date.now());
      renderUser(state.user, profile);
    });
    var ui = userUiState();
    if (ui && typeof ui.onChange === 'function'){
      ui.onChange(function(detail){
        if (state.user && detail && detail.slice === 'profile' && detail.userId === String(state.user.id)) renderUser(state.user, detail.value);
      });
    }

    renderUser(state.user);
  }

  function hydrateSession(){
    var authRevision = 0;
    renderUser(null, null);

    getCurrentUser().then(function(user){
      if (authRevision !== 0) return;
      observeIdentity(user);
      applyResolvedUser(user);
    });

    onAuthChange(function(_event, user){
      authRevision += 1;
      applyResolvedUser(user);
    });
  }

  function init(){
    logDiag('supabase:init_start', {});
    wireAvatar();
    getClient();
    hydrateSession();
  }

  window.SupabaseAuth = {
    getClient: getClient,
    getCurrentUser: getCurrentUser,
    getIdentity: function(){ return identity; },
    onAuthChange: onAuthChange,
    signIn: signIn,
    isGoogleEnabled: isGoogleEnabled,
    signInWithGoogle: signInWithGoogle,
    isGithubEnabled: isGithubEnabled,
    signInWithGithub: signInWithGithub,
    isFacebookEnabled: isFacebookEnabled,
    signInWithFacebook: signInWithFacebook,
    getAuthCallbackError: getAuthCallbackError,
    returnedFromSocialLogin: function(userId){ return !!userId && socialReturnOwner === userId; },
    signUp: signUp,
    requestPasswordReset: requestPasswordReset,
    updatePassword: updatePassword,
    isPasswordRecoveryPending: isPasswordRecoveryPending,
    signOut: signOut
  };

  if (doc.readyState === 'loading'){
    doc.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();

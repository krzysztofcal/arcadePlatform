(function(){
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  // Photo import needs an explicit choice independent of sign-in. Google and
  // direct Facebook use session proof. For Auth0 the server checks the linked
  // identity. Every request stays bound to the account that started it.
  var ENDPOINT = '/.netlify/functions/profile-google-photo';
  var PHOTO_CONSENT_KEY = 'arcade.photoConsent.v1';
  var OFFER_ANSWERED_PREFIX = 'arcade.facebookPhotoOfferAnswered.v1:';
  var G2_NOTICE_VERSION = '2026-11-17-g2';
  var G4_NOTICE_VERSION = '2026-11-21-g4';
  var F1_NOTICE_VERSION = '2026-12-22-f1';
  var G4_SCOPE = 'web-leaderboard-poker-signed-in';
  var generation = 0;
  var owner = null;
  var status = null;
  var busy = false;
  var statusResolved = false;
  var statusKnown = false;
  var photoState = null;
  var profileFailed = false;
  var reading = false;
  var readFailed = false;
  var refreshing = false;
  var resolvingOwner = false;
  var pendingAppliedOwner = null;
  var pendingOffer = null;
  var lastError = null;
  var anonymousNotice = null;
  var activeOperation = null;
  var closeWithdrawalConfirmation = null;
  var closeOfferDialog = null;
  var offerOpen = false;
  var offerAnswered = {};
  var sessionTokenProvider = null;
  var lastNeedsProof = false;

  function t(key, fallback){
    try {
      if (window.I18N && typeof window.I18N.t === 'function'){
        var value = window.I18N.t(key);
        if (value && value !== key) return value;
      }
    } catch (_err){}
    return fallback;
  }

  function klog(kind, data){
    try { if (window.KLog && typeof window.KLog.log === 'function') window.KLog.log(kind, data || {}); } catch (_err){}
  }

  function node(id){ return document.getElementById(id); }

  function show(id, visible){
    var item = node(id);
    if (item) item.hidden = !visible;
  }

  function setState(text){
    var item = node('googlePhotoState');
    if (item) item.textContent = text || '';
  }

  async function currentSession(){
    var auth = window.SupabaseAuth;
    var client = auth && typeof auth.getClient === 'function' ? auth.getClient() : null;
    if (!client || !client.auth || typeof client.auth.getSession !== 'function') return null;
    var result = await client.auth.getSession();
    return result && result.data ? result.data.session : null;
  }

  function staleError(){
    var error = new Error('stale_identity');
    error.code = 'stale_identity';
    return error;
  }

  function classifyToken(token){
    if (typeof token !== 'string' || !token) return null;
    if (token.indexOf('EAA') === 0) return 'facebook';
    if (/^gh._/.test(token)) return 'github';
    return 'google';
  }

  // An Auth0 access token must never be used as a Google or Graph photo proof.
  function photoToken(session){
    var user = session && session.user;
    var meta = user && user.app_metadata;
    var custom = 'custom:auth0-facebook';
    if (meta && (meta.provider === custom || (Array.isArray(meta.providers) && meta.providers.indexOf(custom) !== -1))) return '';
    if (user && Array.isArray(user.identities) && user.identities.some(function(i){ return i && i.provider === custom; })) return '';
    return session && typeof session.provider_token === 'string' ? session.provider_token : '';
  }

  function sessionTokenFor(session, provider){
    var token = photoToken(session);
    if (!token) return null;
    return classifyToken(token) === provider ? token : null;
  }

  function noteSessionToken(session, expectedUser){
    if (!session || !session.user || session.user.id !== expectedUser){
      sessionTokenProvider = null;
      return;
    }
    sessionTokenProvider = classifyToken(photoToken(session));
  }

  function auth0FacebookPhoto(statusObj){
    return !!(statusObj && statusObj.facebook && statusObj.facebook.auth0Linked === true);
  }

  function facebookOfferAvailable(statusObj){
    if (!statusObj || statusObj.importEnabled === false || !statusObj.facebook || statusObj.facebook.importEnabled !== true) return false;
    return auth0FacebookPhoto(statusObj) ||
      (!isApk() && sessionTokenProvider === 'facebook' && statusObj.facebook.linked === true);
  }

  function googleOfferAvailable(statusObj){
    return !!(statusObj && statusObj.importEnabled !== false && statusObj.googleLinked === true);
  }

  function activeProvider(statusObj){
    if (!statusObj) return 'google';
    if (statusObj.photoProvider === 'facebook' || statusObj.photoProvider === 'google') return statusObj.photoProvider;
    if (facebookOfferAvailable(statusObj)) return 'facebook';
    return 'google';
  }

  function isApk(){
    return !!(window.MobilePoker || window.MOBILE_POKER_CONFIG);
  }

  function setLabel(id, i18nKey, fallback){
    var el = node(id);
    if (!el) return;
    if (el.dataset) el.dataset.i18n = i18nKey;
    el.textContent = t(i18nKey, fallback);
  }

  // The session is read once per request; token, provider token/ID token and account all come from it.
  async function request(method, body, expectedUser, proofMode, guard, signal){
    var session = await currentSession();
    if (!session || !session.access_token || !session.user || session.user.id !== expectedUser) throw staleError();
    noteSessionToken(session, expectedUser);
    var payload = body;
    if (proofMode){
      var targetProvider = (body && body.provider === 'facebook') || proofMode === 'facebook' ? 'facebook' : 'google';
      var missingCode = targetProvider === 'facebook' ? 'facebook_proof_required' : 'google_proof_required';
      var proof = null;
      if (typeof proofMode === 'object'){
        if (proofMode.providerToken && classifyToken(proofMode.providerToken) !== targetProvider){
          proof = null;
        } else if (targetProvider === 'facebook' && proofMode.idToken){
          proof = null;
        } else {
          proof = proofMode;
        }
      } else {
        var matchingToken = sessionTokenFor(session, targetProvider);
        if (matchingToken){
          proof = { providerToken: matchingToken };
        } else if (targetProvider === 'google' && window.MobilePoker && typeof window.MobilePoker.takeGoogleIdToken === 'function'){
          var idToken = window.MobilePoker.takeGoogleIdToken();
          if (typeof idToken === 'string' && idToken) proof = { idToken: idToken };
        }
      }
      if (!proof){
        var missing = new Error(missingCode);
        missing.code = missingCode;
        throw missing;
      }
      payload = Object.assign({}, body, proof);
    }
    if(guard&&!guard.isCurrent())throw staleError();
    var headers = { Authorization: 'Bearer ' + session.access_token };
    if (payload) headers['Content-Type'] = 'application/json';
    // A photo action can change the profile avatar: profile reads must not reuse one started before it (#1309).
    var dismissing = body && body.action === 'dismiss-offer';
    var client = window.ProfileClient, invalidate = method !== 'GET' && !dismissing && client && typeof client.invalidate === 'function';
    var response;
    if (invalidate) client.invalidate();
    try { response = await fetch(window.ArcadeApi ? window.ArcadeApi.url(ENDPOINT) : ENDPOINT, { method: method, headers: headers, body: payload ? JSON.stringify(payload) : undefined, credentials: 'omit', keepalive: !!dismissing, signal: signal }); }
    finally { if (invalidate) client.invalidate(); }
    var data = {};
    try { data = await response.json(); } catch (_err){}
    if (!response.ok){
      var error = new Error(data && data.error ? String(data.error) : 'request_failed');
      error.code = data && data.error ? String(data.error) : 'request_failed';
      error.status = response.status;
      throw error;
    }
    var latest = await currentSession();
    if (!latest || !latest.user || latest.user.id !== expectedUser) throw staleError();
    // #1312: record the profile revision this action produced (still the same account), so an older profile read
    // is never announced.
    if (invalidate && data && data.profileRevision) client.invalidate(expectedUser, data.profileRevision);
    return data || {};
  }

  function errorText(code){
    var provider = activeProvider(status);
    var isFacebook = provider === 'facebook';
    var messages = {
      google_proof_required: t('googlePhotoReconnectNeeded', 'Google needs to confirm your identity again. Choose "Confirm with Google", then review the consent and choose "Use my Google photo" again.'),
      google_proof_invalid: t('googlePhotoReconnectNeeded', 'Google needs to confirm your identity again. Choose "Confirm with Google", then review the consent and choose "Use my Google photo" again.'),
      facebook_proof_required: t('facebookPhotoReconnectNeeded', 'Facebook needs to confirm your identity again. Choose "Confirm with Facebook", then review the consent and choose "Use my Facebook photo" again.'),
      facebook_proof_invalid: t('facebookPhotoReconnectNeeded', 'Facebook needs to confirm your identity again. Choose "Confirm with Facebook", then review the consent and choose "Use my Facebook photo" again.'),
      google_canceled: t('authCallbackCancelled', 'Sign-in was cancelled. You can try again.'),
      auth_cancelled: t('authCallbackCancelled', 'Sign-in was cancelled. You can try again.'),
      google_unavailable: t('googleFailed', 'Could not sign in with Google. Please try again.'),
      google_failed: t('googleFailed', 'Could not sign in with Google. Please try again.'),
      facebook_unavailable: t('facebookFailed', 'Could not sign in with Facebook. Please try again or use another sign-in method.'),
      facebook_failed: t('facebookFailed', 'Could not sign in with Facebook. Please try again or use another sign-in method.'),
      google_photo_unavailable: t('googlePhotoUnavailable', 'Your Google account has no photo we can use. Your Arcade avatar stays.'),
      facebook_photo_unavailable: t('facebookPhotoUnavailable', 'Your Facebook account has no photo we can use. Your Arcade avatar stays.'),
      photo_copy_exists: isFacebook
        ? t('facebookPhotoNotInUse', 'Your copy is stored with consent. Choose Facebook in the avatar gallery and save to use it again.')
        : t('googlePhotoNotInUse', 'Your copy is stored with consent. Choose Google in the avatar gallery and save to use it again.'),
      photo_copy_unavailable: isFacebook
        ? t('facebookPhotoCopyUnavailable', 'The stored Facebook photo is unavailable. Refresh before choosing it.')
        : t('googlePhotoCopyUnavailable', 'The stored Google photo is unavailable. Refresh before choosing it.'),
      photo_import_blocked: isFacebook
        ? t('facebookPhotoBlocked', 'A moderator has hidden your photo, so a Facebook photo cannot be used. Your Arcade avatar stays.')
        : t('googlePhotoBlocked', 'A moderator has hidden your photo, so a Google photo cannot be used. Your Arcade avatar stays.'),
      terms_required: t('googlePhotoTermsRequired', 'Accept the current Terms first.'),
      rate_limit_exceeded: t('googlePhotoRateLimited', 'Too many attempts. Try again later.')
    };
    return messages[code] || t('googlePhotoError', 'Something went wrong. Your avatar was not changed.');
  }

  function hasCopy(value){ return !!(value&&value.consent&&value.consent.decision==='granted'&&value.copyStored===true); }
  function stateFor(value){ return hasCopy(value)?value.previewAvatar&&value.previewAvatar.type==='uploaded'&&typeof value.previewAvatar.url==='string'&&value.previewAvatar.url?'ready':'unavailable':null; }
  function getPresentation(userId){
    if(!userId)return null;
    if(owner!==userId)return generation===0||resolvingOwner?{state:'pending',avatar:null}:null;
    // copyKnown: a consented stored copy is already known, so its tile may hold a stable placeholder (#1309).
    return photoState?{state:photoState,avatar:getChoice(userId,true),copyKnown:hasCopy(status)}:null;
  }

  function render(next, needsProof, unresolvedState){
    status = next || null;
    lastNeedsProof = !!needsProof;
    if(!status){
      photoState=unresolvedState||null;profileFailed=false;
      var avatar = node('publicProfileAvatar');
      if (avatar && avatar.dataset) delete avatar.dataset.photoRefresh;
    }
    document.dispatchEvent(new CustomEvent('profile:photo-status'));
    show('arcadeAvatarPhotoHint', false);
    show('googlePhotoOffer', false);
    show('facebookPhotoOpen', false);
    show('googlePhotoWithdraw', false);
    show('googlePhotoReconnect', false);
    show('googlePhotoRetry', false);
    var granted = !!(status && status.consent && status.consent.decision === 'granted');
    var stored = !!(status && status.copyStored === true);
    var active = !!(status && status.photoInUse === true);
    var hasPhoto = granted || stored || active || !!photoState;
    var gOffer = !!status && !hasPhoto && googleOfferAvailable(status);
    var fOffer = !!status && !hasPhoto && facebookOfferAvailable(status);
    var offer = gOffer || fOffer;
    // Withdrawal stays available without a linked provider identity; only a new import needs one.
    if ((!status && photoState!=='unavailable') || (!hasPhoto && !offer)){
      show('googlePhotoPanel', false);
      return;
    }
    var provider = activeProvider(status);
    var isFacebook = provider === 'facebook';
    setLabel('googlePhotoLegend', isFacebook ? 'facebookPhotoTitle' : 'googlePhotoTitle', isFacebook ? 'Facebook profile photo' : 'Google profile photo');
    setLabel('arcadeAvatarPhotoHint', isFacebook ? 'facebookPhotoRetention' : 'googlePhotoRetention', isFacebook
      ? 'Choosing an Arcade avatar does not withdraw Facebook photo consent or delete our stored copy. Use the separate withdrawal action below to delete it.'
      : 'Choosing an Arcade avatar does not withdraw Google photo consent or delete our stored copy. Use the separate withdrawal action below to delete it.');
    setLabel('googlePhotoReconnect', isFacebook ? 'facebookPhotoReconnect' : 'googlePhotoReconnect', isFacebook ? 'Confirm with Facebook' : 'Confirm with Google');
    setLabel('googlePhotoWithdraw', isFacebook ? 'facebookPhotoWithdraw' : 'googlePhotoWithdraw', isFacebook ? 'Stop using my Facebook photo' : 'Stop using my Google photo');
    setLabel('googlePhotoWithdrawDialogTitle', isFacebook ? 'facebookPhotoTitle' : 'googlePhotoTitle', isFacebook ? 'Facebook profile photo' : 'Google profile photo');
    setLabel('googlePhotoWithdrawDialogWarning', isFacebook ? 'facebookPhotoWithdrawConfirm' : 'googlePhotoWithdrawConfirm', isFacebook
      ? 'Stop using your Facebook photo? Your Arcade avatar will be shown and our copy will be deleted.'
      : 'Stop using your Google photo? Your Arcade avatar will be shown and our copy will be deleted.');
    setLabel('googlePhotoWithdrawConfirmButton', isFacebook ? 'facebookPhotoWithdrawConfirmAction' : 'googlePhotoWithdrawConfirmAction', isFacebook
      ? 'Stop using Facebook photo'
      : 'Stop using Google photo');
    show('googlePhotoPanel', true);
    show('arcadeAvatarPhotoHint', true);
    var upgrade = canUpgradeGooglePhoto(status);
    show('facebookPhotoOpen', isFacebook && !needsProof && canImportFacebookPhoto());
    show('googlePhotoOffer', upgrade || (!isFacebook && gOffer && !needsProof));
    setLabel('googlePhotoImport', upgrade ? 'googlePhotoUpgrade' : 'googlePhotoImport',
      upgrade ? 'Confirm use of my photo' : 'Use my Google photo');
    show('googlePhotoReconnect', !isFacebook && offer && !!needsProof);
    show('googlePhotoWithdraw', granted || stored || active);
    show('googlePhotoRetry', photoState==='unavailable'||profileFailed);
    if(photoState==='pending')setState(t(isFacebook?'facebookPhotoPreviewPending':'googlePhotoPreviewPending',isFacebook?'Waiting for the Facebook photo preview…':'Waiting for the Google photo preview…'));
    else if(photoState==='unavailable')setState(t(isFacebook?'facebookPhotoPreviewUnavailable':'googlePhotoPreviewUnavailable',isFacebook?'The Facebook photo preview is unavailable. Retry the read; no photo will be imported again.':'The Google photo preview is unavailable. Retry the read; no photo will be imported again.'));
    else if(profileFailed)setState(t('googlePhotoProfileRefreshFailed','Photo status was read, but the profile could not be refreshed. Retry the read.'));
    else if (active) setState(t(isFacebook ? 'facebookPhotoInUse' : 'googlePhotoInUse', isFacebook ? 'Your Facebook photo is your avatar.' : 'Your Google photo is your avatar.'));
    else if (!granted && stored) setState(t(isFacebook ? 'facebookPhotoCopyPending' : 'googlePhotoCopyPending', isFacebook ? 'Your Facebook photo is no longer shown, but the deletion of our copy is not confirmed yet. Try again later.' : 'Your Google photo is no longer shown, but the deletion of our copy is not confirmed yet. Try again later.'));
    else if (granted) setState(t(isFacebook ? 'facebookPhotoNotInUse' : 'googlePhotoNotInUse', isFacebook ? 'Your copy is stored with consent. Choose Facebook in the avatar gallery and save to use it again.' : 'Your copy is stored with consent. Choose Google in the avatar gallery and save to use it again.'));
    else setState(t(isFacebook ? 'facebookPhotoOffer' : 'googlePhotoOffer', isFacebook ? 'Optional: use your Facebook profile photo instead of an Arcade avatar.' : 'Optional: use your Google profile photo instead of an Arcade avatar.'));
  }

  // #1312: ProfileClient announces the profile only if no newer revision was seen meanwhile.
  function publishProfile(profile, expectedUser){
    var client = window.ProfileClient;
    if (client && typeof client.publish === 'function') return client.publish(profile, expectedUser);
    document.dispatchEvent(new CustomEvent('profile:updated', {detail: profile}));
    return Promise.resolve(true);
  }

  async function refreshAvatar(expectedUser, expectedGeneration, expectedRevision){
    if (!window.ProfileClient || typeof window.ProfileClient.getMe !== 'function') return;
    var avatar = node('publicProfileAvatar');
    if (avatar && avatar.dataset && hasCopy(status) && status.photoInUse === true){
      avatar.dataset.photoRefresh = String(expectedGeneration);
    }
    try {
      var profile = await window.ProfileClient.getMe(true);
      if (owner !== expectedUser || generation !== expectedGeneration || typeof expectedRevision==='number'&&profile.avatarRevision!==expectedRevision) throw staleError();
      // account-page renders profile:updated with the owner's shared photo download.
      // Applying the same avatar here again would start a second, independent image load.
      await publishProfile(profile, expectedUser);
    } finally {
      if (avatar && avatar.dataset && avatar.dataset.photoRefresh === String(expectedGeneration)) delete avatar.dataset.photoRefresh;
    }
  }

  function clearPhotoPresentation(){
    if(!window.ProfileClient)return;
    window.ProfileClient.clear();
    if(window.ProfileClient.applyAvatar)['publicProfileAvatar','accountSummaryAvatar','googleAvatarCurrentImage','avatarInitials','avatarMenuInitials'].forEach(function(id){window.ProfileClient.applyAvatar(node(id),null);});
  }

  function finishOperation(operation){
    if(activeOperation!==operation)return;
    activeOperation=null;busy=false;document.dispatchEvent(new CustomEvent('profile:photo-status'));
  }

  async function run(action, options){
    if (busy || !owner) return { ok: false, code: 'busy' };
    options = options || {};
    var expectedUser = owner;
    var expectedGeneration = ++generation;
    var provider = options.provider || activeProvider(status);
    var isFacebook = provider === 'facebook';
    var operation={};activeOperation=operation;
    show('photoOfferWarning', false);
    busy = true;profileFailed=false;photoState=action==='import'?'pending':null;
    if(action==='import'||action==='upgrade-consent')lastError=null;
    if(action==='withdraw'){if(status)status=Object.assign({},status,{previewAvatar:null});clearPhotoPresentation();}
    render(status);
    var panel=node('googlePhotoPanel');if(panel&&panel.setAttribute)panel.setAttribute('aria-busy','true');
    try {
      var importBody = options.payload || (isFacebook
        ? { action: 'import', consent: true, noticeVersion: (status && status.facebook && status.facebook.noticeVersion) || F1_NOTICE_VERSION, scope: G4_SCOPE, provider: 'facebook' }
        : Object.assign({ action: 'import', consent: true, noticeVersion: status && status.noticeVersion },
            status && status.noticeVersion === G4_NOTICE_VERSION ? { scope: G4_SCOPE } : {}));
      if (options.signInOffer) importBody.signInOffer = true;
      var proofMode = options.proof || (isFacebook ? 'facebook' : 'google');
      if (action === 'import' && isFacebook && auth0FacebookPhoto(status)){
        importBody.source = 'auth0';
        proofMode = false;
      }
      var result = action === 'withdraw'
        ? await request('POST', { action: 'withdraw' }, expectedUser, false)
        : action === 'upgrade-consent'
          ? await request('POST', { action: action, consent: true, noticeVersion: status.noticeVersion, expectedConsentRevision: status.consentRevision }, expectedUser, false)
          : await request('POST', importBody, expectedUser, proofMode);
      if (expectedGeneration !== generation) return { ok: false, code: 'stale_identity' };
      lastError = null;
      statusResolved=true;photoState=hasCopy(result)?'pending':null;render(result);
      if (action === 'upgrade-consent') setState(t('googlePhotoUpgradeSaved', 'Photo consent updated.'));
      else if (action !== 'withdraw' && result.photoInUse === true) setState(t(isFacebook ? 'facebookPhotoImported' : 'googlePhotoImported', isFacebook ? 'Your Facebook photo is now your avatar.' : 'Your Google photo is now your avatar.'));
      else if (action === 'withdraw' && result && result.copyDeleted === true) setState(t(isFacebook ? 'facebookPhotoWithdrawn' : 'googlePhotoWithdrawn', isFacebook ? 'Your Facebook photo is no longer used and our copy was deleted.' : 'Your Google photo is no longer used and our copy was deleted.'));
      else if (action === 'withdraw') setState(t(isFacebook ? 'facebookPhotoCopyPending' : 'googlePhotoCopyPending', isFacebook ? 'Your Facebook photo is no longer shown, but the deletion of our copy is not confirmed yet. Try again later.' : 'Your Google photo is no longer shown, but the deletion of our copy is not confirmed yet. Try again later.'));
      if(action==='withdraw')clearPhotoPresentation();
      else if(window.ProfileClient)window.ProfileClient.clear();
      finishOperation(operation);
      // Release the offer on confirmed storage. Keep both revision-checked reads running.
      if (options.onImported && result.photoProvider === provider && hasCopy(result) && (result.photoInUse === true || action === 'upgrade-consent')) options.onImported();
      await refreshReads(expectedUser,expectedGeneration,result.avatarRevision);
      if(expectedGeneration!==generation||owner!==expectedUser)return { ok: true, result: result };
      if(action==='withdraw')setState(result.copyDeleted===true?t(isFacebook?'facebookPhotoWithdrawn':'googlePhotoWithdrawn',isFacebook?'Your Facebook photo is no longer used and our copy was deleted.':'Your Google photo is no longer used and our copy was deleted.'):t(isFacebook?'facebookPhotoCopyPending':'googlePhotoCopyPending','Deletion is not confirmed. Retry withdrawal.'));
      return { ok: true, result: result };
    } catch (error){
      if (expectedGeneration !== generation) return { ok: false, code: 'stale_identity' };
      var code = error && error.code ? error.code : 'request_failed';
      if(action==='import'||action==='upgrade-consent'){
        lastError = (code === 'notice_version_changed' && options.suppressNoticeChangeError) ? null : code;
      }
      klog('google_photo:action_failed', { action: action, code: code });
      var isProofError = code === 'google_proof_required' || code === 'google_proof_invalid' || code === 'facebook_proof_required' || code === 'facebook_proof_invalid';
      if (code === 'stale_identity' || code === 'photo_copy_exists' || (!(error&&error.status)&&!isProofError)){
        if(action==='import')photoState='unavailable';
        finishOperation(operation);
        await load(true); // Reconcile reads once; never retry the POST, including an unknown outcome.
        if(owner===expectedUser&&action==='withdraw'&&result)setState(result.copyDeleted===true?t(isFacebook?'facebookPhotoWithdrawn':'googlePhotoWithdrawn',isFacebook?'Your Facebook photo is no longer used and our copy was deleted.':'Your Google photo is no longer used and our copy was deleted.'):t(isFacebook?'facebookPhotoCopyPending':'googlePhotoCopyPending','Deletion is not confirmed. Retry withdrawal.'));
        return { ok: false, code: code };
      }
      statusResolved=!!(error&&error.status)||code==='google_proof_required'||code==='facebook_proof_required';
      photoState=stateFor(status);
      render(status, action === 'import' && isProofError);
      setState(errorText(code));
      return { ok: false, code: code };
    } finally {
      finishOperation(operation);
      if(owner===expectedUser&&generation===expectedGeneration&&panel&&panel.setAttribute)panel.setAttribute('aria-busy',String(busy));
    }
  }

  async function selectPhoto(expectedRevision, guard){
    var expectedUser=owner,expectedGeneration=generation;
    if(busy||!expectedUser||!getChoice(expectedUser)||!guard||guard.userId!==expectedUser||!guard.isCurrent())throw staleError();
    var operation={};activeOperation=operation;busy=true;document.dispatchEvent(new CustomEvent('profile:photo-status'));
    try{
      var result=await request('POST',{action:'select',expectedRevision:expectedRevision},expectedUser,false,guard);
      if(generation!==expectedGeneration||owner!==expectedUser||!guard.isCurrent())throw staleError();
      var profile=await window.ProfileClient.getMe(true);
      if(generation!==expectedGeneration||owner!==expectedUser||!guard.isCurrent())throw staleError();
      if(result.avatarRevision!==undefined&&result.avatarRevision!==profile.avatarRevision)throw staleError();
      statusResolved=true;var selected=Object.assign({},status,result);photoState=stateFor(selected);render(selected);
      await publishProfile(profile, expectedUser);
      return profile;
    }catch(error){
      if(owner===expectedUser&&generation===expectedGeneration){
        await load();
        if(owner===expectedUser&&statusResolved)setState(errorText(error&&error.code));
      }
      throw error;
    }finally{finishOperation(operation);}
  }

  function getChoice(userId,displayOnly){
    return owner===userId&&(photoState==='ready'||displayOnly===true&&photoState==='pending')&&(statusResolved||displayOnly===true)&&status&&status.consent&&status.consent.decision==='granted'&&status.copyStored===true&&status.previewAvatar&&status.previewAvatar.type==='uploaded'
      ? status.previewAvatar:null;
  }

  // Same accessible confirmation pattern as accountDeletionDialog; no native WebView prompt.
  function confirmWithdrawal(){
    return new Promise(function(resolve){
      var dialog = node('googlePhotoWithdrawDialog');
      var cancelButton = node('googlePhotoWithdrawCancel');
      var confirmButton = node('googlePhotoWithdrawConfirmButton');
      var closeButton = node('googlePhotoWithdrawClose');
      if (!dialog || !dialog.showModal || !cancelButton || !confirmButton || !closeButton){
        klog('google_photo:dialog_unavailable', {});
        resolve(false);
        return;
      }
      var previousFocus = document.activeElement;
      var settled = false;
      function finish(confirmed){
        if (settled) return;
        settled = true;
        dialog.removeEventListener('cancel', cancel);
        dialog.removeEventListener('close', cancel);
        dialog.removeEventListener('click', backdrop);
        dialog.removeEventListener('keydown', keyboard);
        cancelButton.removeEventListener('click', cancel);
        closeButton.removeEventListener('click', cancel);
        confirmButton.removeEventListener('click', accept);
        window.removeEventListener('popstate', cancel);
        closeWithdrawalConfirmation = null;
        if (dialog.open) dialog.close();
        try { if (previousFocus && previousFocus.isConnected) previousFocus.focus(); } catch (_err){}
        resolve(confirmed);
      }
      function cancel(event){ if (event && event.cancelable) event.preventDefault(); finish(false); }
      function accept(){ finish(true); }
      function backdrop(event){ if (event.target === dialog) finish(false); }
      function keyboard(event){
        if (event.key === 'Escape'){ event.preventDefault(); finish(false); return; }
        if (event.key !== 'Tab') return;
        if (event.shiftKey && document.activeElement === closeButton){ event.preventDefault(); confirmButton.focus(); }
        else if (!event.shiftKey && document.activeElement === confirmButton){ event.preventDefault(); closeButton.focus(); }
      }
      closeWithdrawalConfirmation = cancel;
      dialog.addEventListener('cancel', cancel);
      dialog.addEventListener('close', cancel);
      dialog.addEventListener('click', backdrop);
      dialog.addEventListener('keydown', keyboard);
      cancelButton.addEventListener('click', cancel);
      closeButton.addEventListener('click', cancel);
      confirmButton.addEventListener('click', accept);
      window.addEventListener('popstate', cancel);
      try { dialog.showModal(); cancelButton.focus(); } catch (_err){ finish(false); }
    });
  }

  function readPending(){
    try {
      var raw = window.localStorage ? window.localStorage.getItem(PHOTO_CONSENT_KEY) : null;
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || (parsed.decision !== 'granted' && parsed.decision !== 'declined')) return null;
      if (typeof parsed.noticeVersion !== 'string' || !parsed.noticeVersion) return null;
      var out = { decision: parsed.decision, noticeVersion: parsed.noticeVersion };
      if (typeof parsed.scope === 'string' && parsed.scope) out.scope = parsed.scope;
      return out;
    } catch (_err){
      return null;
    }
  }

  async function fetchNotice(){
    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    var timeout = controller ? setTimeout(function(){ controller.abort(); }, 3000) : null;
    try {
      var url = window.ArcadeApi ? window.ArcadeApi.url(ENDPOINT) : ENDPOINT;
      var response = await fetch(url, { method: 'GET', credentials: 'omit', signal: controller && controller.signal });
      if (!response || (typeof response.status === 'number' ? response.status !== 200 : !response.ok)) return null;
      var data = await response.json();
      if (!data || data.importEnabled !== true || typeof data.noticeVersion !== 'string' || !data.noticeVersion) return null;
      if (data.noticeVersion === G4_NOTICE_VERSION) {
        return { noticeVersion: data.noticeVersion, scope: typeof data.scope === 'string' && data.scope ? data.scope : G4_SCOPE, importEnabled: true };
      }
      return { noticeVersion: data.noticeVersion, importEnabled: true };
    } catch (_err){
      return null;
    } finally {
      if (timeout !== null) clearTimeout(timeout);
    }
  }

  function currentPhase(){
    if (generation === 0 || resolvingOwner || reading) return 'loading';
    if (!owner) return 'signedOut';
    if (readFailed) return 'error';
    return 'ready';
  }

  function getStatus(){
    return { phase: currentPhase(), status: owner ? status : anonymousNotice, pending: readPending(), lastError: lastError, activeProvider: owner ? activeProvider(status) : 'google' };
  }

  async function setPending(decision){
    if (decision === null || decision === undefined || decision === '') {
      try { if (window.localStorage) window.localStorage.removeItem(PHOTO_CONSENT_KEY); } catch (_err){}
      document.dispatchEvent(new CustomEvent('profile:photo-status'));
      return null;
    }
    if (decision !== 'granted' && decision !== 'declined') {
      throw new Error('invalid_pending_decision');
    }
    var notice = anonymousNotice || await fetchNotice();
    if (!notice || !notice.noticeVersion) {
      var err = new Error('photo_import_unavailable');
      err.code = 'photo_import_unavailable';
      throw err;
    }
    anonymousNotice = notice;
    var payload = { decision: decision, noticeVersion: notice.noticeVersion };
    if (notice.scope) payload.scope = notice.scope;
    try {
      if (window.localStorage) window.localStorage.setItem(PHOTO_CONSENT_KEY, JSON.stringify(payload));
    } catch (_err){}
    document.dispatchEvent(new CustomEvent('profile:photo-status'));
    return payload;
  }

  function isNativeGoogle(){
    return !!(window.MobilePoker && window.MobilePoker.nativeGoogle === true);
  }

  function clearPendingStorage(){
    try { if (window.localStorage) window.localStorage.removeItem(PHOTO_CONSENT_KEY); } catch (_err){}
  }

  async function obtainNativeProof(){
    if (!window.MobilePoker || typeof window.MobilePoker.googleIdTokenProof !== 'function') {
      lastError = 'google_unavailable';
      setState(errorText(lastError));
      document.dispatchEvent(new CustomEvent('profile:photo-status'));
      return null;
    }
    try {
      var freshIdToken = await window.MobilePoker.googleIdTokenProof();
      if (typeof freshIdToken !== 'string' || !freshIdToken) throw new Error('google_failed');
      return { idToken: freshIdToken };
    } catch (err) {
      lastError = err && err.message ? String(err.message) : 'google_failed';
      setState(errorText(lastError));
      document.dispatchEvent(new CustomEvent('profile:photo-status'));
      return null;
    }
  }

  async function applyPendingConsent(expectedUser, expectedGeneration){
    if (!expectedUser || owner !== expectedUser || generation !== expectedGeneration) return;
    if (pendingAppliedOwner === expectedUser) return;
    pendingAppliedOwner = expectedUser;
    var pending = readPending();
    clearPendingStorage();
    pendingOffer = null;
    if (status && status.signInOffer) {
      // Bind this device's pending choice to this account while Terms and
      // the native sign-in finish. Never carry it across a sign-out.
      if (pending && status.signInOffer.google) pendingOffer = { userId: expectedUser, choice: pending };
      if (pending) document.dispatchEvent(new CustomEvent('profile:photo-status'));
      return;
    }
    if (!pending || pending.decision !== 'granted') {
      if (pending) document.dispatchEvent(new CustomEvent('profile:photo-status'));
      return;
    }
    var granted = !!(status && status.consent && status.consent.decision === 'granted');
    if (granted || !status || status.importEnabled === false || status.googleLinked !== true || status.copyStored === true) {
      document.dispatchEvent(new CustomEvent('profile:photo-status'));
      return;
    }
    var session = await currentSession().catch(function(){ return null; });
    if (owner !== expectedUser || generation !== expectedGeneration || !session || !session.access_token || !session.user || session.user.id !== expectedUser) {
      document.dispatchEvent(new CustomEvent('profile:photo-status'));
      return;
    }
    noteSessionToken(session, expectedUser);
    var proof = null;
    var googleToken = sessionTokenFor(session, 'google');
    if (googleToken) {
      proof = { providerToken: googleToken };
    } else if (window.MobilePoker && typeof window.MobilePoker.takeGoogleIdToken === 'function') {
      var idToken = window.MobilePoker.takeGoogleIdToken();
      if (typeof idToken === 'string' && idToken) proof = { idToken: idToken };
    }
    if (!proof) {
      document.dispatchEvent(new CustomEvent('profile:photo-status'));
      if (typeof setTimeout === 'function') {
        setTimeout(function(){
          var grantEl = node('privacyPhotoGrant');
          if (grantEl && typeof grantEl.focus === 'function') {
            var section = grantEl.closest && grantEl.closest('details');
            if (section) section.open = true;
            grantEl.focus();
          }
        }, 0);
      }
      return;
    }
    var importPayload = { action: 'import', consent: true, noticeVersion: pending.noticeVersion };
    if (pending.scope) importPayload.scope = pending.scope;
    await run('import', { provider: 'google', payload: importPayload, proof: proof, suppressNoticeChangeError: true });
  }

  // Any answer counts, also an accepted import that failed: the player is asked once and can retry in Account.
  function hasAnsweredOffer(userId, provider){
    if (offerAnswered[provider + ':' + userId]) return true;
    if (provider !== 'facebook') return false;
    try { return !!(window.localStorage && window.localStorage.getItem(OFFER_ANSWERED_PREFIX + userId) === '1'); }
    catch (_err){ return false; }
  }
  function markOfferAnswered(userId, provider){
    offerAnswered[provider + ':' + userId] = true;
    if (provider !== 'facebook') return;
    try { if (window.localStorage) window.localStorage.setItem(OFFER_ANSWERED_PREFIX + userId, '1'); }
    catch (_err){}
  }

  async function dismissAccountOffer(expectedUser, provider){
    markOfferAnswered(expectedUser, provider);
    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    var timeout = controller ? setTimeout(function(){ controller.abort(); }, 12000) : null;
    try {
      var result = await request('POST', { action: 'dismiss-offer', provider: provider },
        expectedUser, false, null, controller && controller.signal);
      if (result.answered !== true) throw new Error('answer_not_saved');
    } catch (_err){
      if (owner === expectedUser){
        setLabel('photoOfferWarning', 'photoOfferUnsaved', 'Could not save your answer. You may be asked again.');
        show('photoOfferWarning', true);
      }
    } finally { if (timeout !== null) clearTimeout(timeout); }
  }

  function termsAccepted(userId){
    if (!userId || !window.ArcadeTerms || typeof window.ArcadeTerms.isReady !== 'function') return false;
    if (!window.ArcadeTerms.isReady(userId)) return false;
    if (typeof document.querySelector === 'function' && document.querySelector('.arcade-terms-prompt:not([hidden])')) return false;
    return true;
  }

  function hasOpenDialog(){
    if (closeWithdrawalConfirmation || offerOpen) return true;
    if (typeof document.querySelector === 'function' && document.querySelector('dialog[open], .klaro .cm-modal')) return true;
    return false;
  }

  function canUpgradeGooglePhoto(value){
    return hasCopy(value) && activeProvider(value) === 'google' && value.importEnabled !== false
      && value.noticeVersion === G4_NOTICE_VERSION && Number.isInteger(value.consentRevision)
      && [G2_NOTICE_VERSION, '2026-11-21-g3'].indexOf(value.consent.noticeVersion) !== -1;
  }

  function canImportFacebookPhoto(){
    return !!owner && statusResolved && !photoState && facebookOfferAvailable(status)
      && status.facebook.noticeVersion === F1_NOTICE_VERSION
      && !status.copyStored && !status.photoInUse && (!status.consent || status.consent.decision === 'withdrawn');
  }

  function offerAction(provider){
    if (!owner || !statusResolved || !status || reading || resolvingOwner || activeProvider(status) !== provider) return null;
    if (provider === 'facebook') return canImportFacebookPhoto() ? 'import' : null;
    if (canUpgradeGooglePhoto(status)) return 'upgrade-consent';
    if (!googleOfferAvailable(status) || photoState || status.copyStored || status.photoInUse ||
        (status.consent && status.consent.decision !== 'withdrawn') ||
        (status.noticeVersion !== G2_NOTICE_VERSION && status.noticeVersion !== G4_NOTICE_VERSION)) return null;
    return 'import';
  }

  function openPhotoOfferDialog(expectedUser, provider, trigger){
    if (busy || hasOpenDialog() || owner !== expectedUser) return;
    if (!termsAccepted(expectedUser)){
      if (trigger) setState(errorText('terms_required'));
      return;
    }
    var action = offerAction(provider);
    if (!action){
      if (trigger) setState(errorText('request_failed'));
      return;
    }
    var facebook = provider === 'facebook';
    var noticeVersion = facebook ? status.facebook.noticeVersion : status.noticeVersion;
    var revision = status.consentRevision;
    var dialog = node('photoOfferDialog');
    var declineBtn = node('photoOfferDecline');
    var acceptBtn = node('photoOfferAccept');
    var closeBtn = node('photoOfferClose');
    var errorNode = node('photoOfferError');
    var progress = node('photoOfferProgress');
    if (!dialog || typeof dialog.showModal !== 'function' || !declineBtn || !acceptBtn || !closeBtn){
      if (trigger) setState(errorText('request_failed'));
      return;
    }

    var accountOffer = !trigger && !!status.signInOffer;
    var details = node('photoOfferDetails');
    var compact = accountOffer && details && node('photoOfferSummary') && node('photoOfferDetailsText');
    var noticeId = compact ? 'photoOfferDetailsText' : 'photoOfferText';
    if (details) details.open = false;
    show('photoOfferText', !compact);
    show('photoOfferSummary', !!compact);
    show('photoOfferDetails', !!compact);
    if (dialog.setAttribute) dialog.setAttribute('aria-describedby', compact ? 'photoOfferSummary' : 'photoOfferText');
    if (compact){
      setLabel('photoOfferSummary', noticeVersion === G2_NOTICE_VERSION ? 'photoOfferSummaryWeb' : 'photoOfferSummary',
        'Arcade saves a private copy for signed-in users. You can withdraw permission in Account.');
    }
    if (facebook){
      setLabel('photoOfferTitle', 'facebookPhotoOfferTitle', 'Use your Facebook photo?');
      setLabel(noticeId, 'facebookPhotoConsentF1',
        'I agree to use my Facebook photo as my avatar in the web profile, leaderboard and Poker tables, visible to signed-in Arcade Hub users including spectators who have not joined. Arcade Hub stores a private copy. A short-lived download link may be shared while it works. I can withdraw consent to stop new links, but already displayed photos may remain until the next check and saved copies cannot be recalled.');
    } else {
      setLabel('photoOfferTitle', 'googlePhotoOfferTitle', 'Use your Google photo?');
      if (noticeVersion === G4_NOTICE_VERSION){
        setLabel(noticeId, 'googlePhotoConsentG4',
          'I agree to use my Google photo as my avatar in the web profile, leaderboard and Poker tables, visible to signed-in Arcade Hub users including spectators who have not joined. Arcade Hub stores a private copy. A short-lived download link may be shared while it works. I can withdraw consent to stop new links, but already displayed photos may remain until the next check and saved copies cannot be recalled.');
      } else {
        setLabel(noticeId, 'googlePhotoConsent',
          'I agree that Arcade Hub copies my current Google profile photo once and shows it as my avatar to signed-in players. Our copy stays in private Storage; access links expire after 60 seconds. Anyone with a valid link can view or save the image. This is voluntary and I can withdraw at any time; copies already saved by others cannot be recalled.');
      }
    }
    if (accountOffer) setLabel('photoOfferDecline', 'photoOfferKeep', 'Keep my avatar');
    else setLabel('photoOfferDecline', trigger ? 'cancel' : 'facebookPhotoOfferDecline', trigger ? 'Cancel' : 'No thanks');
    function resetAcceptLabel(){
      if (action === 'upgrade-consent') setLabel('photoOfferAccept', 'googlePhotoUpgrade', 'Confirm use of my photo');
      else setLabel('photoOfferAccept', 'photoOfferAccept', 'Use my photo');
    }
    resetAcceptLabel();
    if (errorNode){ errorNode.textContent = ''; errorNode.hidden = true; }

    var previousFocus = trigger || document.activeElement;
    var settled = false;
    var submitting = false;
    offerOpen = true;

    function setOfferBusy(flag){
      submitting = !!flag;
      declineBtn.disabled = submitting;
      closeBtn.disabled = submitting;
      acceptBtn.disabled = submitting;
      if (typeof acceptBtn.setAttribute === 'function') acceptBtn.setAttribute('aria-busy', submitting ? 'true' : 'false');
      if (submitting) setLabel('photoOfferAccept', 'arcadeAvatarSaving', 'Saving…');
      else resetAcceptLabel();
      if (progress) progress.textContent = submitting ? acceptBtn.textContent : '';
    }

    function cleanup(restoreFocus){
      if (settled) return;
      settled = true;
      offerOpen = false;
      closeOfferDialog = null;
      dialog.removeEventListener('cancel', dismiss);
      dialog.removeEventListener('close', dismiss);
      dialog.removeEventListener('click', backdrop);
      dialog.removeEventListener('keydown', keyboard);
      declineBtn.removeEventListener('click', dismiss);
      closeBtn.removeEventListener('click', dismiss);
      acceptBtn.removeEventListener('click', accept);
      window.removeEventListener('popstate', dismiss);
      setOfferBusy(false);
      if (dialog.open) dialog.close();
      if (restoreFocus){
        // A successful import replaces the manual trigger with the photo status.
        var target = previousFocus;
        if (trigger && (trigger.hidden || (trigger.closest && trigger.closest('[hidden]')))){
          var reconnect = node('googlePhotoReconnect');
          target = reconnect && !reconnect.hidden ? reconnect : node('googlePhotoState');
        }
        try { if (target && target.isConnected) target.focus(); } catch (_err){}
      }
    }

    function dismiss(event){
      // A queued close event can belong to the previous opening of this dialog.
      if (event && event.type === 'close' && dialog.open) return;
      if (submitting){
        if (event && event.cancelable) event.preventDefault();
        return;
      }
      if (event && event.cancelable) event.preventDefault();
      if (accountOffer && owner === expectedUser) dismissAccountOffer(expectedUser, provider);
      else if (facebook) markOfferAnswered(expectedUser, provider);
      cleanup(true);
    }

    function backdrop(event){ if (event.target === dialog) dismiss(event); }

    function keyboard(event){
      if (event.key === 'Escape'){
        event.preventDefault();
        dismiss(event);
        return;
      }
      if (event.key !== 'Tab') return;
      var order = [closeBtn, declineBtn, acceptBtn].filter(function(btn){ return !btn.disabled; });
      if (!order.length) return;
      var first = order[0], last = order[order.length - 1];
      if (event.shiftKey && document.activeElement === first){ event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last){ event.preventDefault(); first.focus(); }
    }

    async function accept(){
      if (settled || submitting || busy || owner !== expectedUser) return;
      var ready = termsAccepted(expectedUser);
      // Do not approve a different notice or a newer consent while the dialog is open.
      if (!ready || offerAction(provider) !== action || status.consentRevision !== revision ||
          (accountOffer && (!status.signInOffer || !status.signInOffer[provider])) ||
          (facebook ? status.facebook.noticeVersion : status.noticeVersion) !== noticeVersion){
        if (errorNode){
          errorNode.textContent = errorText(ready ? 'request_failed' : 'terms_required');
          errorNode.hidden = false;
        }
        return;
      }
      if (accountOffer || facebook) markOfferAnswered(expectedUser, provider);
      if (errorNode){ errorNode.textContent = ''; errorNode.hidden = true; }
      setOfferBusy(true);
      var outcome = await run(action, { provider: provider, signInOffer: accountOffer, onImported: function(){ cleanup(true); } });
      if (settled) return;
      if (owner !== expectedUser){
        submitting = false;
        cleanup(false);
        return;
      }
      // A missing Google proof exposes the existing reconnect action in the panel.
      if (outcome && (outcome.ok || outcome.code === 'google_proof_required' || outcome.code === 'google_proof_invalid')){
        submitting = false;
        cleanup(true);
        return;
      }
      setOfferBusy(false);
      if (errorNode){
        errorNode.textContent = errorText(outcome && outcome.code);
        errorNode.hidden = false;
      }
      try { declineBtn.focus(); } catch (_err){}
    }

    closeOfferDialog = function(){ submitting = false; cleanup(false); };
    dialog.addEventListener('cancel', dismiss);
    dialog.addEventListener('close', dismiss);
    dialog.addEventListener('click', backdrop);
    dialog.addEventListener('keydown', keyboard);
    declineBtn.addEventListener('click', dismiss);
    closeBtn.addEventListener('click', dismiss);
    acceptBtn.addEventListener('click', accept);
    window.addEventListener('popstate', dismiss);
    try {
      dialog.showModal();
      (trigger ? closeBtn : declineBtn).focus();
    } catch (_err){
      cleanup(false);
      if (trigger) setState(errorText('request_failed'));
    }
  }

  function signInProvider(session, userId){
    if (isApk()){
      var hint = window.MobilePoker && window.MobilePoker.photoSignIn;
      if (!hint || hint.userId !== userId) return null;
      if (hint.provider === 'facebook') return auth0FacebookPhoto(status) ? 'facebook' : null;
      if (hint.provider === 'google' && (isNativeGoogle() || sessionTokenFor(session, 'google'))) return 'google';
      return null;
    }
    var auth = window.SupabaseAuth;
    if (!auth || !auth.returnedFromSocialLogin || !auth.returnedFromSocialLogin(userId)) return null;
    var meta = session.user.app_metadata;
    if (auth0FacebookPhoto(status) && meta && meta.provider === 'custom:auth0-facebook') return 'facebook';
    return sessionTokenProvider;
  }

  async function maybeOfferPhoto(){
    var expectedUser = owner, expectedGeneration = generation;
    if (!expectedUser || busy || reading || resolvingOwner || !statusResolved || !status || status.consent) return;
    if (!termsAccepted(expectedUser) || hasOpenDialog()) return;
    var session = await currentSession().catch(function(){ return null; });
    if (owner !== expectedUser || generation !== expectedGeneration || !session || !session.user || session.user.id !== expectedUser) return;
    if (busy || reading || !status || status.consent || !termsAccepted(expectedUser) || hasOpenDialog()) return;
    noteSessionToken(session, expectedUser);
    // Without a server offer use the previous device-local Facebook flow.
    var provider = status.signInOffer ? signInProvider(session, expectedUser) : 'facebook';
    if (provider !== 'google' && provider !== 'facebook') return;
    if (offerAction(provider) !== 'import' || (status.signInOffer && status.signInOffer[provider] !== true)) return;
    if (hasAnsweredOffer(expectedUser, provider)){
      // Carry a legacy device answer forward once, never as consent.
      if (status.signInOffer && provider === 'facebook' && !offerAnswered['facebook:' + expectedUser])
        await dismissAccountOffer(expectedUser, provider);
      return;
    }
    if (provider === 'google' && pendingOffer && pendingOffer.userId === expectedUser){
      var pending = pendingOffer.choice;
      pendingOffer = null;
      if (pending.decision === 'declined'){
        await dismissAccountOffer(expectedUser, provider);
        return;
      }
      if (pending.decision === 'granted' && pending.noticeVersion === status.noticeVersion &&
          pending.scope === (status.noticeVersion === G4_NOTICE_VERSION ? G4_SCOPE : undefined)){
        markOfferAnswered(expectedUser, provider);
        await run('import', { provider: provider, signInOffer: true });
        return;
      }
    }
    openPhotoOfferDialog(expectedUser, provider);
  }

  async function requestImport(){
    if (busy || !owner || !status) return getStatus();
    // The choice belongs to this account only: a switch during any wait below ends it (#1646).
    var expectedUser = owner, expectedGeneration = generation;
    function current(){ return owner === expectedUser && generation === expectedGeneration; }
    var provider = activeProvider(status);
    var retryAfterInvalidProof = lastError === 'google_proof_invalid' || lastError === 'facebook_proof_invalid';
    lastError = null;
    if (canUpgradeGooglePhoto(status)) {
      await run('upgrade-consent');
      return getStatus();
    }
    var session = await currentSession().catch(function(){ return null; });
    if (!current()) return getStatus();
    noteSessionToken(session, expectedUser);
    if (provider === 'facebook') {
      if (auth0FacebookPhoto(status) || (!retryAfterInvalidProof && sessionTokenFor(session, 'facebook'))) {
        await run('import', { provider: 'facebook' });
        return getStatus();
      }
      render(status, true);
      lastError = 'facebook_proof_required';
      setState(errorText(lastError));
      document.dispatchEvent(new CustomEvent('profile:photo-status'));
      return getStatus();
    }
    if (!retryAfterInvalidProof) {
      var googleToken = sessionTokenFor(session, 'google');
      if (googleToken) {
        await run('import', { provider: 'google' });
        return getStatus();
      }
      if (window.MobilePoker && typeof window.MobilePoker.takeGoogleIdToken === 'function') {
        var takenToken = window.MobilePoker.takeGoogleIdToken();
        if (typeof takenToken === 'string' && takenToken) {
          await run('import', { provider: 'google', proof: { idToken: takenToken } });
          return getStatus();
        }
      }
    }
    if (isNativeGoogle()) {
      var nativeProof = await obtainNativeProof();
      if (nativeProof && current()) await run('import', { provider: 'google', proof: nativeProof });
      return getStatus();
    }
    render(status, true);
    var auth = window.SupabaseAuth;
    if (auth && typeof auth.signInWithGoogle === 'function') {
      try {
        await auth.signInWithGoogle();
      } catch (_err){
        lastError = 'request_failed';
        setState(errorText(lastError));
        document.dispatchEvent(new CustomEvent('profile:photo-status'));
      }
      return getStatus();
    }
    lastError = 'google_proof_required';
    setState(errorText(lastError));
    document.dispatchEvent(new CustomEvent('profile:photo-status'));
    return getStatus();
  }

  async function readStatus(expectedUser,current){
    var previousStatus=status;
    statusResolved=false;
    reading=true;readFailed=false;
    if(!statusKnown||hasCopy(status)||photoState)photoState='pending';
    render(status,false,photoState);
    var panel=node('googlePhotoPanel');if(panel&&panel.setAttribute)panel.setAttribute('aria-busy','true');
    var controller=typeof AbortController==='function'?new AbortController():null;
    var timeout=controller?setTimeout(function(){controller.abort();},20000):null;
    try{
      var result=await request('GET',null,expectedUser,false,null,controller&&controller.signal);
      if(typeof result.copyStored!=='boolean'||typeof result.photoInUse!=='boolean'||!Object.prototype.hasOwnProperty.call(result,'consent'))throw new Error('invalid_photo_status');
      if(current===generation&&owner===expectedUser){reading=false;readFailed=false;if(result.consent&&result.consent.decision==='granted')lastError=null;statusResolved=true;statusKnown=true;photoState=stateFor(result);render(result);await applyPendingConsent(expectedUser,current);await maybeOfferPhoto();}
    }catch(error){
      if(current!==generation||owner!==expectedUser)return;
      reading=false;
      if(error&&error.code==='stale_identity'){readFailed=false;owner=null;pendingAppliedOwner=null;pendingOffer=null;lastError=null;render(null);}
      else if(error&&error.status===404){readFailed=false;statusResolved=true;statusKnown=true;render(null);await applyPendingConsent(expectedUser,current);}
      else if(error&&[401,403].indexOf(error.status)!==-1){readFailed=true;statusResolved=false;render(null);}
      else{
        readFailed=true;
        photoState=hasCopy(previousStatus)||photoState?'unavailable':null;
        render(previousStatus?Object.assign({},previousStatus,{previewAvatar:null}):null,false,photoState);
        if(!photoState)setState(t('googlePhotoStatusUnavailable','Photo status could not be confirmed. Refresh to try again; you can still withdraw consent.'));
      }
      klog('google_photo:status_failed',{code:error&&error.code==='stale_identity'?'stale_identity':'request_failed'});
    }finally{if(timeout!==null)clearTimeout(timeout);if(current===generation){reading=false;if(panel&&panel.setAttribute)panel.setAttribute('aria-busy',String(busy));}}
  }

  async function refreshReads(expectedUser,current,revision){
    refreshing=true;profileFailed=false;
    try{
      var results=await Promise.allSettled([refreshAvatar(expectedUser,current,revision),readStatus(expectedUser,current)]);
      if(current!==generation||owner!==expectedUser)return;
      profileFailed=results[0].status==='rejected';
      if(profileFailed)klog('google_photo:profile_refresh_failed',{code:'request_failed'});
      render(status,false,photoState);
    }finally{if(current===generation)refreshing=false;}
  }

  async function load(refreshProfile){
    if(closeWithdrawalConfirmation)closeWithdrawalConfirmation();
    var previousOwner=owner,current=++generation;
    reading=false;readFailed=false;refreshing=false;statusResolved=false;resolvingOwner=true;
    document.dispatchEvent(new CustomEvent('profile:photo-status'));
    var auth=window.SupabaseAuth;
    var user;
    try{user=auth&&typeof auth.getCurrentUser==='function'?await auth.getCurrentUser():null;}
    catch(_error){if(current===generation){if(closeOfferDialog)closeOfferDialog();resolvingOwner=false;owner=null;sessionTokenProvider=null;lastError=null;anonymousNotice=null;render(null);}return;}
    if(current!==generation)return;
    resolvingOwner=false;
    owner=user&&user.id?String(user.id):null;
    if(owner!==previousOwner||!owner)show('photoOfferWarning',false);
    if(owner!==previousOwner||!owner){if(closeOfferDialog)closeOfferDialog();pendingAppliedOwner=null;pendingOffer=null;activeOperation=null;busy=false;reading=false;readFailed=false;refreshing=false;statusKnown=false;sessionTokenProvider=null;lastError=null;anonymousNotice=null;render(null,false,owner?'pending':null);}
    if(!owner){
      reading=true;
      document.dispatchEvent(new CustomEvent('profile:photo-status'));
      var notice=await fetchNotice();
      if(current!==generation||owner)return;
      reading=false;
      anonymousNotice=notice;
      document.dispatchEvent(new CustomEvent('profile:photo-status'));
      return;
    }
    if(refreshProfile===true)await refreshReads(owner,current);
    else await readStatus(owner,current);
  }

  function wire(){
    var facebookOpen = node('facebookPhotoOpen');
    if (facebookOpen) facebookOpen.addEventListener('click', function(){
      openPhotoOfferDialog(owner, 'facebook', facebookOpen);
    });
    var importButton = node('googlePhotoImport');
    if (importButton) importButton.addEventListener('click', function(){
      openPhotoOfferDialog(owner, 'google', importButton);
    });
    var withdraw = node('googlePhotoWithdraw');
    if (withdraw) withdraw.addEventListener('click', async function(){
      if (busy || closeWithdrawalConfirmation || !owner || !status || !(status.copyStored || (status.consent && status.consent.decision === 'granted'))) return;
      var expectedUser = owner;
      var expectedGeneration = generation;
      if (await confirmWithdrawal() && owner === expectedUser && generation === expectedGeneration) run('withdraw');
    });
    var retry=node('googlePhotoRetry');if(retry)retry.addEventListener('click',function(){if(!busy&&owner&&(photoState==='unavailable'||profileFailed))load(true);});
    var reconnect = node('googlePhotoReconnect');
    if (reconnect) reconnect.addEventListener('click', function(){
      var provider = activeProvider(status);
      if (provider === 'facebook') return;
      if (isNativeGoogle()) {
        var expectedUser = owner, expectedGeneration = generation;
        obtainNativeProof().then(function(nativeProof){
          if (nativeProof && owner === expectedUser && generation === expectedGeneration &&
              offerAction('google') === 'import' && termsAccepted(owner)){
            run('import', { provider: 'google', proof: nativeProof });
          }
        });
        return;
      }
      var auth = window.SupabaseAuth;
      if (!auth || typeof auth.signInWithGoogle !== 'function') return;
      auth.signInWithGoogle().catch(function(){ setState(errorText('request_failed')); });
    });
    document.addEventListener('profile:photo-signin', function(){ maybeOfferPhoto(); });
    document.addEventListener('profile:terms-status', function(){ maybeOfferPhoto(); });
    document.addEventListener('profile:terms-accepted', function(){ maybeOfferPhoto(); });
    document.addEventListener('close', function(){
      if (typeof setTimeout === 'function') setTimeout(function(){ maybeOfferPhoto(); }, 0);
    }, true);
    document.addEventListener('langchange', function(){
      if (owner && status && !busy) render(status, lastNeedsProof);
    });
    var auth = window.SupabaseAuth;
    if (auth && typeof auth.onAuthChange === 'function') auth.onAuthChange(function(_event,user,session){
      if(user&&String(user.id)===owner){
        if(session)noteSessionToken(session,owner);
        if(busy||reading||refreshing||photoState==='pending')return;
      }
      if(!user||String(user.id)!==owner){if(closeOfferDialog)closeOfferDialog();owner=null;pendingAppliedOwner=null;pendingOffer=null;activeOperation=null;busy=false;reading=false;readFailed=false;refreshing=false;statusResolved=false;sessionTokenProvider=null;lastError=null;render(null);}
      load();
    });
    load();
  }

  window.ProfileGooglePhoto = { load: load, select: selectPhoto, getChoice: getChoice, getPresentation: getPresentation, getStatus: getStatus, getActiveProvider: function(){ return activeProvider(status); }, canOfferFacebook: function(){ return facebookOfferAvailable(status); }, requestImport: requestImport, setPending: setPending, errorText: errorText, isSelected: function(userId,revision){if(owner!==userId||!status||typeof revision!=='number'||typeof status.avatarRevision!=='number'||status.avatarRevision<revision)return null;return hasCopy(status)&&status.photoInUse===true;}, isArcadeSelectionLocked: function(userId,displayOnly){
    return !!userId && (busy || owner!==userId || (!statusResolved&&displayOnly!==true));
  } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire, { once: true });
  else wire();
})();

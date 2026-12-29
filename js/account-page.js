(function(){
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  var doc = document;
  var auth = null;
  var nodes = {};
  var currentUser = null;
  var chipsInFlight = null;
  var chipsRefreshQueued = false;
  var chipsQueuedBalance = null;
  var chipsRefreshGeneration = 0;
  var welcomeBonusInFlight = null;
  var publicProfileInFlight = null;
  var pokerProjectionInFlight = null;
  var publicProfile = null;
  var avatarSelection = null;
  var avatarSaving = null;
  var avatarMessage = '';
  var publicProfileGeneration = 0;
  var profileLoadState = 'idle';
  var pokerLoadState = 'idle';
  var publicProfileSaveResetTimer = null;
  var passwordRecoveryActive = false;
  var signupConfirmationPending = false;
  var accountPokerProjection = undefined;
  var WELCOME_BONUS_SUCCESS = 'Bonus added to your account.';
  var welcomeOnboardingPending = false;
  var welcomeRecoveryPending = false;
  var welcomeAcceptedSeq = 0;
  var welcomeConfirmedUsers = Object.create(null);
  var XMAS_EGG_CODE = 'xmas-2026-egg';
  var xmasClaimInFlight = false;
  var xmasEggFound = false;
  var xmasEggGeneration = 0;
  var ledgerState = {
    entries: [],
    nextCursor: null,
    hasMore: true,
    loading: false,
    error: null,
    rowHeight: 80,
    overscan: 4,
    lastLoadAttemptAtMs: 0,
    lastScrollTop: 0,
    renderQueued: false,
    pageIndex: 0,
    pageSize: 10,
    totalRecords: 0,
    totalPages: 0,
  };

  // Compose the same account controls on the web and in the packaged app.
  function setupProfileLayout(){
    function label(node, key){
      node.dataset.i18n = key;
      node.textContent = t(key);
      return node;
    }
    function row(key, icon, content, subtitle){
      var details = doc.createElement('details');
      details.className = 'profile-row';
      var summary = doc.createElement('summary');
      var svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
      var path = doc.createElementNS(svg.namespaceURI, 'path');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('aria-hidden', 'true');
      path.setAttribute('d', icon);
      svg.appendChild(path);
      var copy = doc.createElement('span');
      copy.append(label(doc.createElement('span'), key));
      if (subtitle) copy.append(label(doc.createElement('small'), subtitle));
      summary.append(svg, copy);
      details.append(summary, content);
      return details;
    }

    var editor = nodes.publicProfileEditor;
    var form = nodes.publicProfileForm;
    var hero = editor && editor.querySelector?.('.sh');
    if (!hero || !form) return null;
    var title = doc.getElementById('publicProfileTitle');
    var notice = editor.querySelector('[data-i18n="publicProfileNotice"]');
    var identity = nodes.publicDisplayName.parentNode;
    hero.className = 'profile-hero';
    hero.prepend(nodes.publicProfileAvatar, identity);
    label(nodes.publicProfileUrl, 'profileOpenLink');
    label(title, 'profileSettings');

    // Keep the claim controls reachable even when the public profile fails to load.
    nodes.placeBonuses = function(){
      var panel = nodes.welcomeBonusPanel;
      if (!panel.querySelector('.profile-daily')){
        if (panel.parentNode !== account) account.appendChild(panel);
      } else if (editor.hidden){
        editor.before(panel);
      } else {
        title.before(panel);
      }
    };

    var avatar = row('profileAppearance', 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2Z', notice);
    avatar.append(doc.getElementById('arcadeAvatarGallery'), doc.getElementById('arcadeAvatarPhotoHint'),
      nodes.publicAvatarSave, doc.getElementById('googlePhotoPanel'));
    form.before(title, avatar, nodes.publicAvatarStatus);
    var badges = row('profileBadges', 'M19 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0M8 15l-2 7 6-3 6 3-2-7', nodes.supporterBadges);
    var ranking = row('profileRanking', 'M3 21v-7h5v7Zm7 0V9h5v12Zm7 0V3h5v18Z', form.querySelector('.public-profile-editor__privacy'));
    form.prepend(badges, ranking);
    form.addEventListener('change', function(){ form.classList.add('profile-edited'); });
    // The shop also opens from an invitation. Reveal its trigger before focus returns.
    doc.addEventListener('close', function(event){
      if (event.target.id === 'supporterShopDialog' && !nodes.supporterBadges.hidden) badges.open = true;
    }, true);

    var account = nodes.account.querySelector('.account-col-right');
    var personal = row('profilePrivate', 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3', doc.getElementById('accountSummary'), 'profileEmail');
    var chips = row('profileHistory', 'M3 6a9 3 0 1 0 18 0 9 3 0 1 0-18 0M3 6v12a9 3 0 0 0 18 0V6M3 12a9 3 0 0 0 18 0', nodes.chipPanel);
    chips.addEventListener('toggle', function(){ if (chips.open) queueLedgerRender(); });
    account.prepend(label(doc.createElement('h2'), 'account'), personal, chips);
    var privacy = row('privacyCenterTitle', 'M12 2l9 4v5q0 7-9 11Q3 18 3 11V6Z', doc.getElementById('privacyCenter'));
    var language = row('menuLanguage', 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20', doc.getElementById('accountLanguageLabel').parentNode);
    language.querySelector('summary').append(label(doc.createElement('small'), 'profileLanguage'));
    doc.getElementById('accountMore').before(privacy, language);

    function revealTarget(){
      var hash = window.location.hash;
      if (hash === '#supporterShop') badges.open = true;
      if (hash === '#privacyCenter' || pendingPhotoIntent) privacy.open = true;
      if (hash === '#chipPanel' && !nodes.account.hidden){
        chips.open = true;
        chips.scrollIntoView({block:'start'});
      }
    }
    window.addEventListener('hashchange', revealTarget);
    revealTarget();
    return function(hasUser){
      label(doc.getElementById('accountTitle'), hasUser ? 'profile' : 'accountTitle');
      personal.open = chips.open = avatar.open = ranking.open = badges.open = false;
      form.classList.remove('profile-edited');
      nodes.dailyPending = false;
      welcomeBonusInFlight = null;
      if (hasUser) revealTarget();
    };
  }

  function selectNodes(){
    nodes.status = doc.getElementById('accountStatus');
    nodes.forms = doc.getElementById('authForms');
    nodes.authTabSignIn = doc.getElementById('authTabSignIn');
    nodes.authTabSignUp = doc.getElementById('authTabSignUp');
    nodes.authSignInPanel = doc.getElementById('authSignInPanel');
    nodes.authSignUpPanel = doc.getElementById('authSignUpPanel');
    nodes.account = doc.getElementById('accountPanel');
    nodes.userEmail = doc.getElementById('accountEmail');
    nodes.userName = doc.getElementById('accountName');
    nodes.signOut = doc.getElementById('signOutButton');
    nodes.deleteBtn = doc.getElementById('deleteAccountButton');
    nodes.deletionInfo = doc.getElementById('account-deletion');
    nodes.deleteNote = doc.getElementById('deleteAccountNote');
    nodes.deletionDialog = doc.getElementById('accountDeletionDialog');
    nodes.deletionCancel = doc.getElementById('accountDeletionCancel');
    nodes.deletionConfirm = doc.getElementById('accountDeletionConfirmButton');
    nodes.deletionClose = doc.getElementById('accountDeletionClose');
    nodes.googleSignIn = doc.getElementById('googleSignInButton');
    nodes.githubSignIn = doc.getElementById('githubSignInButton');
    nodes.facebookSignIn = doc.getElementById('facebookSignInButton');
    nodes.googleProfileNotice = doc.getElementById('googleProfileNotice');
    nodes.googleDivider = doc.getElementById('googleSignInDivider');
    nodes.signInForm = doc.getElementById('signinForm');
    nodes.signUpForm = doc.getElementById('signupForm');
    nodes.signInEmail = doc.getElementById('signinEmail');
    nodes.signInPass = doc.getElementById('signinPassword');
    nodes.signUpEmail = doc.getElementById('signupEmail');
    nodes.signUpPass = doc.getElementById('signupPassword');
    nodes.signUpPassConfirm = doc.getElementById('signupPasswordConfirm');
    nodes.signupConfirmation = doc.getElementById('signupConfirmation');
    nodes.signupConfirmationMessage = doc.getElementById('signupConfirmationMessage');
    nodes.signupConfirmationBack = doc.getElementById('signupConfirmationBack');
    nodes.forgotPasswordButton = doc.getElementById('forgotPasswordButton');
    nodes.passwordResetForm = doc.getElementById('passwordResetForm');
    nodes.passwordResetEmail = doc.getElementById('passwordResetEmail');
    nodes.passwordResetBack = doc.getElementById('passwordResetBack');
    nodes.passwordRecoveryForm = doc.getElementById('passwordRecoveryForm');
    nodes.recoveryPassword = doc.getElementById('recoveryPassword');
    nodes.recoveryPasswordConfirm = doc.getElementById('recoveryPasswordConfirm');
    nodes.chipPanel = doc.getElementById('chipPanel');
    nodes.chipStatus = doc.getElementById('chipStatus');
    nodes.chipBalanceValue = doc.getElementById('chipBalanceValue');
    nodes.chipLedgerScroll = doc.getElementById('chipLedgerScroll');
    nodes.chipLedgerSpacer = doc.getElementById('chipLedgerSpacer');
    nodes.chipLedgerList = doc.getElementById('chipLedgerList');
    nodes.chipLedgerEmpty = doc.getElementById('chipLedgerEmpty');
    nodes.chipLedgerPagination = doc.getElementById('chipLedgerPagination');
    nodes.chipLedgerFirst = doc.getElementById('chipLedgerFirst');
    nodes.chipLedgerPrev = doc.getElementById('chipLedgerPrev');
    nodes.chipLedgerNext = doc.getElementById('chipLedgerNext');
    nodes.chipLedgerLast = doc.getElementById('chipLedgerLast');
    nodes.chipLedgerPages = doc.getElementById('chipLedgerPages');
    nodes.chipLedgerPage = doc.getElementById('chipLedgerPage');
    nodes.chipLedgerPageSize = doc.getElementById('chipLedgerPageSize');
    nodes.welcomeBonusPanel = doc.getElementById('welcomeBonusPanel');
    nodes.welcomeBonusTitle = doc.getElementById('welcomeBonusTitle');
    nodes.bonusCampaignList = doc.getElementById('bonusCampaignList');
    nodes.welcomeBonusClaimButton = doc.getElementById('welcomeBonusClaimButton');
    nodes.welcomeBonusStatus = doc.getElementById('welcomeBonusStatus');
    nodes.pokerAccountPanel = doc.getElementById('pokerAccountPanel');
    nodes.pokerAccountStatus = doc.getElementById('pokerAccountStatus');
    nodes.pokerTableList = doc.getElementById('pokerTableList');
    nodes.publicProfileEditor = doc.getElementById('publicProfileEditor');
    nodes.publicProfileForm = doc.getElementById('publicProfileForm');
    nodes.publicProfileAvatar = doc.getElementById('publicProfileAvatar');
    nodes.publicProfileUrl = doc.getElementById('publicProfileUrl');
    nodes.publicProfileBrowserHint = doc.getElementById('publicProfileBrowserHint');
    nodes.publicDisplayName = doc.getElementById('publicDisplayName');
    nodes.publicHandle = doc.getElementById('publicHandle');
    nodes.hideFromLeaderboard = doc.getElementById('hideFromLeaderboard');
    nodes.supporterBadges = doc.getElementById('supporterBadges');
    nodes.supporterBadgeVisible = doc.getElementById('supporterBadgeVisible');
    nodes.publicProfileSave = doc.getElementById('publicProfileSave');
    nodes.publicProfileSaveLabel = doc.getElementById('publicProfileSaveLabel');
    nodes.publicProfileSaveStatus = doc.getElementById('publicProfileSaveStatus');
    nodes.publicAvatarSave = doc.getElementById('publicAvatarSave');
    nodes.publicAvatarSaveLabel = doc.getElementById('publicAvatarSaveLabel');
    nodes.publicAvatarStatus = doc.getElementById('publicAvatarStatus');
    nodes.privacyRowPhoto = doc.getElementById('privacyRowPhoto');
    nodes.privacyRowAnalytics = doc.getElementById('privacyRowAnalytics');
  }

  function t(key, fallback){
    try {
      if (window.I18N && typeof window.I18N.t === 'function'){
        return window.I18N.t(key) || fallback || key;
      }
    } catch (_err){}
    return fallback || key;
  }

  function tf(key, values, fallback){
    try {
      if (window.I18N && typeof window.I18N.format === 'function'){
        var formatted = window.I18N.format(key, values);
        if (formatted) return formatted;
      }
    } catch (_err){}
    return (fallback || key).replace(/\{([a-zA-Z0-9_]+)\}/g, function(match, name){
      return values && values[name] != null ? String(values[name]) : match;
    });
  }

  function validEmail(value){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim()); }

  function openAccountPanel(user){
    if (!user) return;
    renderUser(user);
    loadChips();
    refreshWelcomeBonus(user);
    if (!window.MOBILE_POKER_CONFIG && window.location.hash === '#account-deletion') return;
    if (window.location) window.location.hash = 'accountPanel';
    if (nodes.account && typeof nodes.account.scrollIntoView === 'function') nodes.account.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function setBlockVisibility(node, isVisible){
    if (!node) return;
    node.hidden = !isVisible;
    node.style.display = isVisible ? '' : 'none';
    if (node === nodes.publicProfileEditor && nodes.placeBonuses) nodes.placeBonuses();
  }

  function setStatus(message, tone, source){
    if (!nodes.status) return;
    // A repeated Auth success must not replace a pending or failed profile read.
    if (source === 'auth' && currentUser && !deletionReceivedOwnerId && tone === 'success' && (profileLoadState === 'loading' || profileLoadState === 'error')) return;
    if (nodes.profileLayout && tone === 'success' && (source === 'auth' || source === 'profile') && message === t('signedIn', 'Signed in.')) message = '';
    if (deletionReceivedOwnerId){ message = deletionReceivedMessage(); tone = 'success'; }
    nodes.status.textContent = message || '';
    nodes.status.dataset.tone = tone || '';
    nodes.status.dataset.source = source || 'general';
    nodes.status.dataset.profileState = profileLoadState;
    nodes.status.hidden = !message;
  }

  function showSignupConfirmation(email){
    signupConfirmationPending = true;
    setBlockVisibility(nodes.forms, false);
    setBlockVisibility(nodes.account, false);
    setBlockVisibility(nodes.chipPanel, false);
    clearPokerProjection();
    setBlockVisibility(nodes.signupConfirmation, true);
    if (nodes.signupConfirmationMessage){
      nodes.signupConfirmationMessage.textContent = tf('confirmationEmailSent', { email: email }, 'We sent a confirmation link to {email}.');
    }
    if (nodes.signUpPass) nodes.signUpPass.value = '';
    if (nodes.signUpPassConfirm) nodes.signUpPassConfirm.value = '';
    setStatus(t('verifyEmail', 'Check your inbox to confirm your email.'), 'success');
  }

  function closeSignupConfirmation(){
    signupConfirmationPending = false;
    setBlockVisibility(nodes.signupConfirmation, false);
    setBlockVisibility(nodes.forms, true);
    setStatus('', '');
    if (nodes.signInEmail) nodes.signInEmail.focus();
  }

  function klog(kind, data){
    try {
      if (window && window.KLog && typeof window.KLog.log === 'function'){
        window.KLog.log(kind, data || {});
      }
    } catch (_err){}
  }

  function getUserKey(user){
    if (!user) return '';
    return String(user.id || user.user_id || user.sub || 'current');
  }

  function parseSortId(value){
    if (value === null || value === undefined) return null;
    var text = String(value);
    if (!/^\d+$/.test(text)) return null;
    try {
      return BigInt(text);
    } catch (_err){
      return null;
    }
  }

  function normalizeTimestampToIso(value){
    if (!value) return null;
    if (value instanceof Date){
      if (Number.isNaN(value.getTime())) return null;
      return value.toISOString();
    }
    if (typeof value !== 'string') return null;
    var normalized = value.trim();
    if (!normalized) return null;
    var spaceIndex = normalized.indexOf(' ');
    if (spaceIndex !== -1){
      normalized = normalized.slice(0, spaceIndex) + 'T' + normalized.slice(spaceIndex + 1);
    }
    normalized = normalized.replace(/([+-]\d{2})(\d{2})$/, '$1:$2');
    normalized = normalized.replace(/\+00$/, 'Z');
    if (!/[Zz]|[+-]\d{2}:?\d{2}$/.test(normalized)){
      normalized += 'Z';
    }
    var parsed = new Date(normalized);
    if (Number.isNaN(parsed.getTime())) return null;
    return parsed.toISOString();
  }

  function resolveSortTimestamp(entry){
    if (!entry) return '';
    var normalized = normalizeTimestampToIso(entry.display_created_at || entry.created_at || entry.tx_created_at || '');
    return normalized ? normalized : '';
  }

  var deletionLinkFocused = false;
  function focusDeletionLink(){
    if (window.MOBILE_POKER_CONFIG || window.location.hash !== '#account-deletion') return;
    if (!currentUser){
      if (nodes.deletionInfo && !nodes.deletionInfo.hidden){
        if (nodes.deletionInfo.scrollIntoView) nodes.deletionInfo.scrollIntoView({block:'start'});
        if (nodes.deletionInfo.classList && nodes.deletionInfo.classList.add) nodes.deletionInfo.classList.add('account-danger-highlight');
        if (nodes.deletionInfo.focus) nodes.deletionInfo.focus({preventScroll:true});
      }
      return;
    }
    if (deletionLinkFocused || !nodes.deleteBtn) return;
    deletionLinkFocused = true;
    var dangerZone = nodes.deleteBtn.closest ? nodes.deleteBtn.closest('.account-danger-zone') : null;
    if (dangerZone) dangerZone.classList.add('account-danger-highlight');
    if (nodes.deleteBtn.scrollIntoView) nodes.deleteBtn.scrollIntoView({block:'center'});
    nodes.deleteBtn.focus({preventScroll:true});
  }

  function renderUser(user){
    var incomingUserKey = getUserKey(user);
    if (incomingUserKey && deletionReceivedOwnerId === incomingUserKey) user = null;
    else if (incomingUserKey && deletionReceivedOwnerId) resetDeletionAttempt();
    var hasUser = !!user;
    var previousUserKey = getUserKey(currentUser);
    var nextUserKey = getUserKey(user);
    currentUser = user || null;
    if (user){
      signupConfirmationPending = false;
      setBlockVisibility(nodes.signupConfirmation, false);
    }
    if (previousUserKey !== nextUserKey){
      welcomeOnboardingPending = false;
      welcomeRecoveryPending = false;
      deletionLinkFocused = false;
      if (typeof resetXmasEggState === 'function') resetXmasEggState();
      if (nextUserKey && deletionAttempt && nextUserKey !== deletionAttempt.ownerId) resetDeletionAttempt();
      avatarSelection = null; avatarSaving = null; avatarMessage = '';
      renderPublicProfile(null);
      setPublicProfileSaveState('idle', '');
      renderAvatarGallery();
      publicProfileGeneration += 1;
      profileLoadState = 'idle';
      pokerLoadState = 'idle';
      publicProfileInFlight = null;
      pokerProjectionInFlight = null;
    }

    // Toggle panels
    setBlockVisibility(nodes.forms, !hasUser && !signupConfirmationPending);
    setBlockVisibility(nodes.account, hasUser);
    if (nodes.profileLayout && previousUserKey !== nextUserKey) nodes.profileLayout(hasUser);
    setBlockVisibility(nodes.deletionInfo, !hasUser && !window.MOBILE_POKER_CONFIG);
    if (!hasUser) deletionLinkFocused = false;
    focusDeletionLink();
    setBlockVisibility(nodes.chipPanel, hasUser);
    if (!hasUser && signupConfirmationPending) setBlockVisibility(nodes.signupConfirmation, true);
    if (!hasUser || !(window.ArcadeTerms && typeof window.ArcadeTerms.isWelcomePending === 'function' && window.ArcadeTerms.isWelcomePending(nextUserKey))){
      setWelcomeBonusVisibility(false);
    }

    // #803: achievements follow the signed-in account (a repeated auth event for the same account keeps them).
    if (window.ArcadeAchievements && (previousUserKey !== nextUserKey || !hasUser)) window.ArcadeAchievements.loadAccount(hasUser ? nextUserKey : '');

    if (!hasUser){
      publicProfile = null;
      clearPokerProjection();
      setBlockVisibility(nodes.publicProfileEditor, false);
      clearChips();
      profileLoadState = 'idle';
      pokerLoadState = 'idle';
      publicProfileInFlight = null;
      pokerProjectionInFlight = null;
      return;
    }

    var meta = user.user_metadata || {};
    var displayName = meta.full_name || meta.name || user.email || 'Player';
    if (nodes.userEmail){ nodes.userEmail.textContent = user.email || 'Unknown email'; }
    if (nodes.userName){ nodes.userName.textContent = displayName; }
    // #1309: profile + Poker now come from one shared read; a failed shared read falls back to the base profile read; each renders itself.
    // A repeated auth event for the same account keeps the shown Poker projection while it is refreshed.
    if (previousUserKey !== nextUserKey) clearPokerProjection();
    var sameUser = previousUserKey === nextUserKey;
    if (!sameUser || (profileLoadState !== 'success' && profileLoadState !== 'loading' && !publicProfileInFlight)){
      loadPublicProfile(true);
    }
    if (!sameUser || (pokerLoadState !== 'success' && pokerLoadState !== 'loading' && !pokerProjectionInFlight)){
      loadPokerProjection(true);
    }
  }

  function setPublicProfileErrors(errors){
    if (nodes.publicDisplayNameError) nodes.publicDisplayNameError.textContent = errors && errors.displayName ? errors.displayName : '';
    if (nodes.publicHandleError) nodes.publicHandleError.textContent = errors && errors.handle ? errors.handle : '';
  }


  function setPublicProfileSaveState(state, message, messageKey){
    if (publicProfileSaveResetTimer){ clearTimeout(publicProfileSaveResetTimer); publicProfileSaveResetTimer = null; }
    var saving = state === 'saving';
    if (nodes.supporterBadges) nodes.supporterBadges.disabled = saving;
    if (nodes.publicProfileSave){
      if (nodes.profileLayout && state === 'saved') nodes.publicProfileForm.classList.remove('profile-edited');
      nodes.publicProfileSave.dataset.state = state;
      nodes.publicProfileSave.disabled = saving;
      nodes.publicProfileSave.setAttribute('aria-busy', String(saving));
    }
    updateProfileSaveLabel(state);
    if (nodes.publicProfileSaveStatus){nodes.publicProfileSaveStatus.textContent = message || '';if(messageKey)nodes.publicProfileSaveStatus.dataset.i18n=messageKey;else delete nodes.publicProfileSaveStatus.dataset.i18n;}
    if (state === 'saved'){
      publicProfileSaveResetTimer = setTimeout(function(){ setPublicProfileSaveState('idle', ''); }, 1800);
    }
  }

  function updateProfileSaveLabel(state){
    if (!nodes.publicProfileSaveLabel) return;
    var preferences = nodes.supporterBadges && !nodes.supporterBadges.hidden;
    var key = state === 'saving' ? 'savingPublicProfile' : state === 'saved' ? 'publicProfileSavedShort'
      : preferences ? 'profileSavePreferences' : 'profileSaveVisibility';
    var fallback = state === 'saving' ? 'Saving...' : state === 'saved' ? 'Saved'
      : preferences ? 'Save preferences' : 'Save visibility';
    nodes.publicProfileSaveLabel.dataset.i18n = key;
    nodes.publicProfileSaveLabel.textContent = t(key, fallback);
  }

  function renderSupporterBadges(profile){
    var fieldset = nodes.supporterBadges;
    if (!fieldset) return;
    var collection = window.ProfileClient && window.ProfileClient.supporterCollection && window.ProfileClient.supporterCollection(profile);
    fieldset.hidden = !collection;
    updateProfileSaveLabel(nodes.publicProfileSave.dataset.state);
    if (!collection) return;
    nodes.supporterBadgeVisible.checked = collection.visible;
    Array.prototype.forEach.call(fieldset.querySelectorAll('input[type="radio"]'), function(input){
      input.checked = (input.value || null) === collection.selected;
      if (!input.value) return;
      var owned = collection.owned.indexOf(input.value) !== -1;
      var equipped = input.value === collection.equipped;
      var label = input.parentNode;
      var status = label.querySelector('.supporter-badges__state');
      input.disabled = !owned;
      label.dataset.owned = String(owned);
      var key = equipped ? 'supporterEquipped' : owned ? 'supporterOwned' : 'supporterNotOwned';
      status.dataset.i18n = key;
      status.textContent = t(key, equipped ? 'Equipped' : owned ? 'Owned' : 'Not owned');
      status.hidden = false;
    });
  }

  function renderPublicProfile(profile){
    var followSaved=avatarSelection===null||avatarSelection===savedAvatarSelection();
    publicProfile = profile || null;
    renderSupporterBadges(publicProfile);
    if (window.SupporterShop) window.SupporterShop.considerInvite();
    if(followSaved)avatarSelection=savedAvatarSelection()||null;
    setBlockVisibility(nodes.publicProfileEditor, !!profile);
    if (nodes.publicProfileBrowserHint) nodes.publicProfileBrowserHint.hidden = !window.MobilePoker;
    var ownUserId = currentUser ? getUserKey(currentUser) : null;
    var avatarOpts = ownUserId ? { ownUserId: ownUserId } : undefined;
    if (!profile){
      if (window.ProfileClient && window.ProfileClient.applyAvatar) window.ProfileClient.applyAvatar(doc.getElementById('accountSummaryAvatar'), null, avatarOpts);
      return;
    }
    if (window.ProfileClient && window.ProfileClient.applyAvatar){
      window.ProfileClient.applyAvatar(nodes.publicProfileAvatar, profile, avatarOpts);
      var summaryAv = doc.getElementById('accountSummaryAvatar');
      if (summaryAv) window.ProfileClient.applyAvatar(summaryAv, profile, avatarOpts);
    }
    if (nodes.publicDisplayName) nodes.publicDisplayName.textContent = profile.displayName || '';
    if(nodes.publicHandle)nodes.publicHandle.textContent='@'+(profile.handle||'');
    renderAvatarGallery();
    if (nodes.hideFromLeaderboard) nodes.hideFromLeaderboard.checked = profile.leaderboardVisible === false;
    if (nodes.publicProfileUrl){
      nodes.publicProfileUrl.href = window.MobilePoker ? window.MobilePoker.publicProfileUrl(profile.handle) : '/u/' + encodeURIComponent(profile.handle || '');
      if (!nodes.profileLayout) nodes.publicProfileUrl.textContent = '/u/' + (profile.handle || '');
    }
    setPublicProfileErrors(null);
  }

  function renderUpdatedProfile(profile){
    // Avatar and leaderboard writes can return a base profile without the badge projection.
    if (profile && publicProfile && !Object.prototype.hasOwnProperty.call(profile, 'ownedSupporterBadges')){
      profile = Object.assign({}, profile, {
        ownedSupporterBadges: publicProfile.ownedSupporterBadges,
        supporterBadge: publicProfile.supporterBadge,
        supporterBadgeVisible: publicProfile.supporterBadgeVisible
      });
    }
    renderPublicProfile(profile);
  }

  function abbreviatedTableId(tableId){
    var value = String(tableId || '').trim();
    return value.length > 8 ? '…' + value.slice(-4) : value;
  }

  function clearPokerProjection(){
    accountPokerProjection = undefined;
    setBlockVisibility(nodes.pokerAccountPanel, false);
    if (nodes.pokerAccountStatus){
      nodes.pokerAccountStatus.textContent = '';
      nodes.pokerAccountStatus.hidden = true;
      nodes.pokerAccountStatus.dataset.tone = '';
    }
    if (nodes.pokerTableList) nodes.pokerTableList.innerHTML = '';
  }

  function renderPokerState(poker){
    if (!nodes.pokerAccountPanel || !nodes.pokerTableList) return;
    setBlockVisibility(nodes.pokerAccountPanel, true);
    nodes.pokerTableList.innerHTML = '';

    if (!poker){
      if (nodes.pokerAccountStatus){
        nodes.pokerAccountStatus.textContent = t('accountPokerUnavailable', 'Poker tables are unavailable right now. Please try again.');
        nodes.pokerAccountStatus.hidden = false;
        nodes.pokerAccountStatus.dataset.tone = 'info';
      }
      return;
    }

    var tables = Array.isArray(poker.tables) ? poker.tables : [];
    if (nodes.pokerAccountStatus){
      nodes.pokerAccountStatus.textContent = tables.length
        ? ''
        : t('accountPokerEmpty', 'You are not currently in a poker table.');
      nodes.pokerAccountStatus.hidden = tables.length > 0;
      nodes.pokerAccountStatus.dataset.tone = '';
    }

    var fragment = doc.createDocumentFragment();
    tables.forEach(function(table){
      var tableId = table && typeof table.tableId === 'string' ? table.tableId.trim() : '';
      if (!tableId) return;

      var row = doc.createElement('div');
      row.className = 'account-bonus__item poker-table';
      row.dataset.tableId = tableId;
      row.setAttribute('data-table-id', tableId);

      var heading = doc.createElement('div');
      heading.className = 'account-bonus__title poker-table__id';
      heading.textContent = abbreviatedTableId(tableId);
      row.appendChild(heading);

      var details = [];
      if (table.status) details.push(String(table.status));
      if (table.leaving === true) details.push(t('accountPokerLeaving', 'Leaving; waiting for hand completion and cash-out.'));
      if (table.seatNo !== null && table.seatNo !== undefined && Number.isSafeInteger(Number(table.seatNo))) details.push(tf('accountPokerSeat', { seat: Number(table.seatNo) }, 'Seat {seat}'));
      if (table.stack !== null && table.stack !== undefined && Number.isSafeInteger(Number(table.stack))) details.push(Number(table.stack).toLocaleString() + ' CH');
      if (table.stakes && Number.isSafeInteger(Number(table.stakes.sb)) && Number.isSafeInteger(Number(table.stakes.bb))){
        details.push(String(table.stakes.sb) + '/' + String(table.stakes.bb));
      }
      if (table.handStatus) details.push(String(table.handStatus));
      if (details.length){
        var meta = doc.createElement('div');
        meta.className = 'account-note poker-table__meta';
        meta.textContent = details.join(' · ');
        row.appendChild(meta);
      }
      fragment.appendChild(row);
    });
    nodes.pokerTableList.appendChild(fragment);
  }

  function renderPokerProjection(profile){
    accountPokerProjection = profile && Object.prototype.hasOwnProperty.call(profile, 'poker') ? profile.poker : null;
    renderPokerState(accountPokerProjection);
    if (window.SupporterShop) window.SupporterShop.considerInvite();
  }

  function allowedAvatarVariants(displayOnly){
    return currentUser&&window.ArcadeTerms&&typeof window.ArcadeTerms.getAvatarVariants==='function'?window.ArcadeTerms.getAvatarVariants(getUserKey(currentUser),displayOnly):[];
  }

  function hasGoogleAvatar(){ return !!(publicProfile && publicProfile.avatar && publicProfile.avatar.type === 'uploaded'); }

  function savedAvatarSelection(){
    var confirmed=window.ProfileGooglePhoto&&window.ProfileGooglePhoto.isSelected&&publicProfile&&window.ProfileGooglePhoto.isSelected(getUserKey(currentUser),publicProfile.avatarRevision);
    return confirmed===true||confirmed!==false&&hasGoogleAvatar()?'google':publicProfile&&publicProfile.avatarVariant;
  }

  function googleAvatarChoice(displayOnly){
    return window.ProfileGooglePhoto && window.ProfileGooglePhoto.getChoice ? window.ProfileGooglePhoto.getChoice(getUserKey(currentUser),displayOnly) : null;
  }

  function googleAvatarPresentation(){
    var api=window.ProfileGooglePhoto,user=getUserKey(currentUser);
    if(api&&api.getPresentation)return api.getPresentation(user);
    var choice=googleAvatarChoice(true);return choice?{state:'ready',avatar:choice}:null;
  }

  function renderGoogleAvatar(image,presentation){
    var choice=presentation&&presentation.avatar,liveUrl=image.dataset.avatarUrl;
    var samePhoto=liveUrl&&choice&&typeof choice.url==='string'&&liveUrl.split('?')[0]===choice.url.split('?')[0];
    image.dataset.googlePhotoState=presentation.state;
    if(choice){
      if(!samePhoto&&image._googlePhotoUrl!==choice.url&&window.ProfileClient){image._googlePhotoUrl=choice.url;window.ProfileClient.applyAvatar(image,{avatar:choice});}
    }else{
      if(image._googlePhotoUrl&&window.ProfileClient)window.ProfileClient.applyAvatar(image,null);
      image._googlePhotoUrl=null;image.textContent=presentation.state==='unavailable'?'—':'';
      if(presentation.state==='pending')image.dataset.avatarLoading='true';else delete image.dataset.avatarLoading;
      image.setAttribute('aria-busy',String(presentation.state==='pending'));
    }
  }

  function avatarSelectionLocked(displayOnly){
    if(!displayOnly&&!window.ArcadeTerms)return true;
    if(!displayOnly&&window.ArcadeTerms&&window.ArcadeTerms.isReady&&!window.ArcadeTerms.isReady(getUserKey(currentUser)))return true;
    return !!(window.ProfileGooglePhoto && window.ProfileGooglePhoto.isArcadeSelectionLocked && window.ProfileGooglePhoto.isArcadeSelectionLocked(getUserKey(currentUser),displayOnly));
  }

  function syncAvatarSelection(){
    var gallery=doc.getElementById('arcadeAvatarGallery');
    var saved=savedAvatarSelection(),locked=avatarSelectionLocked();
    var allowed=allowedAvatarVariants();if(googleAvatarChoice())allowed=allowed.concat(['google']);
    if(gallery){if(avatarSelection===null||avatarSelection===gallery._savedAvatarChoice)avatarSelection=saved;gallery._savedAvatarChoice=saved;}
    if(avatarMessage==='arcadeAvatarUnsaved'&&avatarSelection===saved)avatarMessage='';
    var photoProvider = typeof window !== 'undefined' && window.ProfileGooglePhoto && typeof window.ProfileGooglePhoto.getActiveProvider === 'function' ? window.ProfileGooglePhoto.getActiveProvider() : 'google';
    var photoTitle = photoProvider === 'facebook' ? t('facebookPhotoTitle', 'Facebook profile photo') : t('googlePhotoTitle', 'Google profile photo');
    if(gallery){
      gallery.setAttribute('aria-busy',String(!!avatarSaving||locked));
      Array.prototype.forEach.call(gallery.children,function(button){
        var variant=button.dataset.variant,selected=variant===avatarSelection,isSaved=variant===saved;
        button.setAttribute('aria-pressed',String(selected));button.setAttribute('data-saved',String(isSaved));button.disabled=!!avatarSaving||avatarSelectionLocked(true)||(variant==='google'&&!googleAvatarChoice(true));
        var label=variant==='google'?photoTitle:t('arcadeAvatarChoice','Choose avatar')+' '+variant;
        button.setAttribute('aria-label',label+(isSaved?'. '+t('arcadeAvatarCurrent','Saved'):'')+(selected?'. '+t('arcadeAvatarSelected','Selected'):''));
        button.title=variant==='google'?photoTitle:variant;
        button.lastChild.textContent=t('arcadeAvatarCurrent','Saved');button.lastChild.hidden=!isSaved;
      });
    }
    if(nodes.publicAvatarSave){
      nodes.publicAvatarSave.disabled=locked||!!avatarSaving||!publicProfile||!avatarSelection||avatarSelection===saved||allowed.indexOf(avatarSelection)===-1;
      nodes.publicAvatarSave.setAttribute('aria-busy',String(!!avatarSaving));
    }
    if(nodes.publicAvatarSaveLabel){var key=avatarSaving?'arcadeAvatarSaving':'arcadeAvatarSet';nodes.publicAvatarSaveLabel.dataset.i18n=key;nodes.publicAvatarSaveLabel.textContent=t(key,avatarSaving?'Saving…':'Set avatar');}
    if(nodes.publicAvatarStatus){var message=!avatarSaving&&locked&&(!avatarMessage||avatarMessage==='arcadeAvatarUnsaved')?'arcadeAvatarChecking':avatarMessage;nodes.publicAvatarStatus.dataset.i18n=message;nodes.publicAvatarStatus.textContent=message?t(message,message==='arcadeAvatarChecking'?'Checking avatar availability…':'Could not save avatar. Try again.'):'';}
  }

  function renderAvatarGallery(){
    var gallery=doc.getElementById('arcadeAvatarGallery');
    if(!gallery)return;
    var allowed=allowedAvatarVariants(true),presentation=googleAvatarPresentation(),choices=[];
    // #1309: an unresolved photo status alone adds no tile, so the gallery does not flip 6/7 (16/17) and rebuild.
    // A tile appears for a known consented copy or a Google photo already in use; it then only changes its state.
    if(presentation&&presentation.state==='pending'&&presentation.copyKnown!==true&&!hasGoogleAvatar())presentation=null;
    else if(!presentation&&hasGoogleAvatar())presentation={state:'pending',avatar:null};
    if(window.ArcadeAvatars&&publicProfile&&currentUser){
      choices=window.ArcadeAvatars.variants.filter(function(variant){return allowed.indexOf(variant)!==-1;});
      if(presentation)choices.push('google');
    }
    var shape=getUserKey(currentUser)+'|'+choices.join('|'),oldPhoto=gallery.querySelector('.arcade-avatar-photo');
    if(gallery._avatarShape===shape){
      if(oldPhoto&&presentation)renderGoogleAvatar(oldPhoto,presentation);
      syncAvatarSelection();return;
    }
    if(oldPhoto&&window.ProfileClient)window.ProfileClient.applyAvatar(oldPhoto,null);
    gallery.textContent='';gallery._avatarShape=shape;
    if(!choices.length){syncAvatarSelection();return;}
    if(avatarSelection===null)avatarSelection=savedAvatarSelection();
    if(choices.length&&choices.indexOf(avatarSelection)===-1){avatarSelection=choices.indexOf(savedAvatarSelection())!==-1?savedAvatarSelection():null;}
    var photoProvider = typeof window !== 'undefined' && window.ProfileGooglePhoto && typeof window.ProfileGooglePhoto.getActiveProvider === 'function' ? window.ProfileGooglePhoto.getActiveProvider() : 'google';
    var photoTitle = photoProvider === 'facebook' ? t('facebookPhotoTitle', 'Facebook profile photo') : t('googlePhotoTitle', 'Google profile photo');
    choices.forEach(function(variant){
      var button=doc.createElement('button'),image=doc.createElement(variant==='google'?'span':'img'),check=doc.createElement('span'),saved=doc.createElement('span');
      button.type='button';button.className='arcade-avatar-choice';button.title=variant==='google'?photoTitle:variant;button.dataset.variant=variant;
      if(variant==='google'){image.id='googleAvatarCurrentImage';image.className='arcade-avatar-photo';}
      else{image.src=window.ArcadeAvatars.url(variant);image.alt='';image.width=48;image.height=48;}
      button.appendChild(image);
      check.className='arcade-avatar-choice__check';check.textContent='✓';check.setAttribute('aria-hidden','true');button.appendChild(check);
      saved.className='arcade-avatar-choice__saved';saved.textContent=t('arcadeAvatarCurrent','Saved');button.appendChild(saved);
      button.addEventListener('click',function(){
        if(avatarSelectionLocked(true)||avatarSaving||(variant==='google'?!googleAvatarChoice(true):allowedAvatarVariants(true).indexOf(variant)===-1))return;
        avatarSelection=variant;avatarMessage=variant===savedAvatarSelection()?'':'arcadeAvatarUnsaved';syncAvatarSelection();
      });
      gallery.appendChild(button);
      if(variant==='google')renderGoogleAvatar(image,presentation);
    });
    syncAvatarSelection();
  }

  function sameAvatarProfile(left,right){
    return left&&right&&['avatarRevision','avatarVariant','leaderboardVisible','handle','displayName'].every(function(key){return left[key]===right[key];});
  }

  async function saveAvatar(){
    if(avatarSelectionLocked()||avatarSaving||!publicProfile||!currentUser||!avatarSelection||avatarSelection===savedAvatarSelection()||(avatarSelection==='google'?!googleAvatarChoice():allowedAvatarVariants().indexOf(avatarSelection)===-1))return;
    var request={owner:getUserKey(currentUser),generation:publicProfileGeneration,profile:publicProfile,variant:avatarSelection};
    avatarSaving=request;avatarMessage='';syncAvatarSelection();
    function active(){return avatarSaving===request&&getUserKey(currentUser)===request.owner&&publicProfileGeneration===request.generation;}
    try{
      var guard={userId:request.owner,isCurrent:function(){return active()&&sameAvatarProfile(publicProfile,request.profile)&&window.ArcadeTerms&&(!window.ArcadeTerms.isReady||window.ArcadeTerms.isReady(request.owner))&&(request.variant==='google'?!!googleAvatarChoice():!avatarSelectionLocked()&&allowedAvatarVariants().indexOf(request.variant)!==-1);}};
      var profile=request.variant==='google'
        ? await window.ProfileGooglePhoto.select(request.profile.avatarRevision,guard)
        : await window.ProfileClient.updateMe({avatarVariant:request.variant,expectedRevision:request.profile.avatarRevision},guard);
      if(!active())return;
      if(!sameAvatarProfile(publicProfile,request.profile)&&!sameAvatarProfile(publicProfile,profile))throw {code:'stale_profile'};
      renderUpdatedProfile(profile);avatarSelection=savedAvatarSelection();avatarMessage='arcadeAvatarSaved';
      window.ProfileClient.clear();
      avatarSaving=null;syncAvatarSelection();
      if(window.ProfileGooglePhoto)await window.ProfileGooglePhoto.load();
    }catch(error){
      if(!active())return;
      var code=error&&error.code;
      avatarMessage=code==='stale_avatar_revision'||code==='stale_profile'||code==='stale_identity'?'arcadeAvatarConflict':code==='terms_required'?'arcadeAvatarTermsRequired':code==='avatar_variants_not_active'?'arcadeAvatarNotActive':'arcadeAvatarSaveError';
      klog('profile:avatar_save_failed',{code:code||'request_failed'});
      if(request.variant==='google'||code==='stale_avatar_revision'||code==='stale_profile'||code==='stale_identity'){await loadPublicProfile(true);if(request.variant!=='google'&&window.ProfileGooglePhoto)await window.ProfileGooglePhoto.load();}
      if(code==='terms_required'&&window.ArcadeTerms)window.ArcadeTerms.open();
      if(code==='avatar_variants_not_active'&&window.ArcadeTerms)window.ArcadeTerms.refresh(false);
    }finally{if(active()){avatarSaving=null;renderAvatarGallery();}}
  }

  async function recordProfileFailure(metadata, requestedUserKey, requestedGeneration){
    var recorder = window.KLog;
    var bridge = window.SupabaseAuthBridge;
    var timer;
    function isCurrent(){ return requestedUserKey === getUserKey(currentUser) && requestedGeneration === publicProfileGeneration; }
    try {
      if (!isCurrent() || !auth || !auth.getCurrentUser || !bridge || !bridge.getAccessToken || !recorder || !recorder.syncAdminAccess || !recorder.flush) return;
      var user = await auth.getCurrentUser();
      if (!user || user.id !== requestedUserKey || !isCurrent()) return;
      var token = await bridge.getAccessToken();
      if (!token || !isCurrent()) return;
      var controller = new AbortController();
      timer = setTimeout(function(){ controller.abort(); }, 5000);
      var response = await fetch('/.netlify/functions/admin-me', { headers: { Authorization: 'Bearer ' + token }, cache: 'no-store', signal: controller.signal });
      if (!response.ok) return;
      var result = await response.json();
      user = await auth.getCurrentUser();
      if (!result || result.isAdmin !== true || result.userId !== requestedUserKey || !user || user.id !== requestedUserKey || !isCurrent() || recorder !== window.KLog) return;
      try {
        recorder.syncAdminAccess(true);
        klog('profile:account_load_failed', metadata);
        recorder.flush(true);
      } finally {
        recorder.syncAdminAccess(false);
      }
    } catch (_err){
      // Diagnostics must fail closed without changing the existing profile error UI.
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function loadPublicProfile(force, retried){
    if (!currentUser || !window.ProfileClient || typeof window.ProfileClient.getMe !== 'function') return Promise.resolve(null);
    // A forced refresh never reuses an older local read (it may predate a profile write); ProfileClient already
    // shares one network read between identical, still-fresh requests. Only the latest request renders (#1309).
    if (!force && publicProfileInFlight) return publicProfileInFlight;
    var requestedUserKey = getUserKey(currentUser);
    var requestedGeneration = publicProfileGeneration;
    var request;
    function superseded(){ return publicProfileInFlight !== request; }
    var stage = 'read';
    profileLoadState = 'loading';
    setStatus(t('profileLoading', 'Loading your profile…'), 'info', 'profile');
    var readPromise;
    if (window.ChipsClient){
      readPromise = window.ProfileClient.getMe(!!force, { includePoker: true }).catch(function(err){
        if (err && err.code === 'stale_identity') throw err;
        if (superseded() || requestedUserKey !== getUserKey(currentUser) || requestedGeneration !== publicProfileGeneration) throw err;
        return window.ProfileClient.getMe(!!force);
      });
    } else {
      readPromise = window.ProfileClient.getMe(!!force);
    }
    request = readPromise.then(function(profile){
      if (superseded() || requestedUserKey !== getUserKey(currentUser) || requestedGeneration !== publicProfileGeneration) return null;
      stage = 'render_public_profile';
      renderPublicProfile(profile);
      stage = 'status';
      profileLoadState = 'success';
      if (!nodes.status || nodes.status.dataset.source === 'profile') setStatus(t('signedIn', 'Signed in.'), 'success', 'profile');
      return profile;
    }).catch(function(error){
      if (superseded()) return null;
      if (error && error.code === 'stale_identity'){
        // Cancellation is not a failed profile. One fresh read, only for this identity.
        if (!retried && requestedUserKey === getUserKey(currentUser) && requestedGeneration === publicProfileGeneration){
          if (publicProfileInFlight === request) publicProfileInFlight = null;
          return loadPublicProfile(true, true);
        }
        if (requestedUserKey === getUserKey(currentUser) && requestedGeneration === publicProfileGeneration){
          profileLoadState = 'idle';
          if (!nodes.status || nodes.status.dataset.source === 'profile') setStatus('', '', 'profile');
        }
        return null;
      }
      var code = error && error.code;
      var exceptionType = error && error.name;
      recordProfileFailure({
        stage: stage,
        code: ['not_authenticated', 'request_failed', 'server_error'].indexOf(code) !== -1 ? code : 'request_failed',
        exceptionType: ['Error', 'TypeError', 'ReferenceError', 'SyntaxError', 'RangeError', 'AbortError'].indexOf(exceptionType) !== -1 ? exceptionType : 'Error',
        currentRequest: requestedUserKey === getUserKey(currentUser) && requestedGeneration === publicProfileGeneration
      }, requestedUserKey, requestedGeneration);
      if (requestedUserKey === getUserKey(currentUser) && requestedGeneration === publicProfileGeneration){
        setBlockVisibility(nodes.publicProfileEditor, false);
        profileLoadState = 'error';
        setStatus(t('publicProfileLoadError', 'Could not load your public profile. Please refresh and try again.'), 'error', 'profile');
      }
      return null;
    }).finally(function(){ if (publicProfileInFlight === request) publicProfileInFlight = null; });
    publicProfileInFlight = request;
    return request;
  }

  // The Poker section loads and fails on its own: unavailable Poker never hides the profile or the avatar.
  function loadPokerProjection(force, retried){
    if (!currentUser || !window.ProfileClient || typeof window.ProfileClient.getMe !== 'function') return Promise.resolve(null);
    if (!force && pokerProjectionInFlight) return pokerProjectionInFlight;
    var requestedUserKey = getUserKey(currentUser);
    var requestedGeneration = publicProfileGeneration;
    var request;
    function isCurrent(){ return pokerProjectionInFlight === request && requestedUserKey === getUserKey(currentUser) && requestedGeneration === publicProfileGeneration; }
    pokerLoadState = 'loading';
    request = window.ProfileClient.getMe(!!force, { includePoker: true }).then(function(profile){
      if (isCurrent()){
        // An answer without a Poker projection (WS unavailable) is not a successful read: the next event retries.
        pokerLoadState = profile && profile.poker ? 'success' : 'error';
        renderPokerProjection(profile);
      }
      return profile;
    }).catch(function(error){
      if (!isCurrent()) return null;
      // A cancelled read is not a Poker failure: one fresh read for the same identity, as for the profile.
      if (error && error.code === 'stale_identity' && !retried){
        if (pokerProjectionInFlight === request) pokerProjectionInFlight = null;
        return loadPokerProjection(true, true);
      }
      if (error && error.code === 'stale_identity'){
        pokerLoadState = 'idle';
      } else {
        pokerLoadState = 'error';
        try { renderPokerProjection(null); } catch (_err){ klog('account:poker_render_failed', {}); }
      }
      return null;
    }).finally(function(){ if (pokerProjectionInFlight === request) pokerProjectionInFlight = null; });
    pokerProjectionInFlight = request;
    return request;
  }

  function handlePublicProfileSave(event){
    event.preventDefault();
    if (!publicProfile || !currentUser || !window.ProfileClient || nodes.publicProfileSave.disabled) return;
    var client = window.ProfileClient;
    var visible = nodes.hideFromLeaderboard ? !nodes.hideFromLeaderboard.checked : publicProfile.leaderboardVisible;
    var fieldset = nodes.supporterBadges;
    var preferences = fieldset && !fieldset.hidden;
    var selected = preferences && fieldset.querySelector('input[name="supporterBadge"]:checked');
    var payload = selected ? client.supporterPatch(client.supporterCollection(publicProfile), selected.value || null, nodes.supporterBadgeVisible.checked) : {};
    if (visible !== publicProfile.leaderboardVisible || !Object.keys(payload).length) payload.leaderboardVisible = visible;
    var owner = getUserKey(currentUser);
    var generation = publicProfileGeneration;
    function isCurrent(){ return owner === getUserKey(currentUser) && generation === publicProfileGeneration; }
    setPublicProfileSaveState('saving', t('savingPublicProfile', 'Saving...'), 'savingPublicProfile');
    client.updateMe(payload, { userId: owner, isCurrent: isCurrent }).then(function(profile){
      if (!isCurrent()) return;
      renderUpdatedProfile(profile);
      var key = preferences ? 'profilePreferencesSaved' : 'profileVisibilitySaved';
      setPublicProfileSaveState('saved', t(key, preferences ? 'Preferences saved.' : 'Visibility saved.'), key);
    }).catch(function(){
      if (!isCurrent()) return;
      var key = preferences ? 'profilePreferencesError' : 'profileVisibilityError';
      setPublicProfileSaveState('idle', t(key, preferences ? 'Could not save preferences.' : 'Could not save visibility.'), key);
    });
  }

  function clearChips(){
    chipsRefreshGeneration += 1;
    chipsRefreshQueued = false;
    chipsQueuedBalance = null;
    if (nodes.chipBalanceValue){ nodes.chipBalanceValue.textContent = '—'; }
    if (nodes.chipLedgerList){ nodes.chipLedgerList.innerHTML = ''; }
    if (nodes.chipLedgerSpacer){ nodes.chipLedgerSpacer.style.height = '0px'; }
    if (nodes.chipLedgerScroll){ nodes.chipLedgerScroll.scrollTop = 0; }
    if (nodes.chipLedgerEmpty){ nodes.chipLedgerEmpty.hidden = false; }
    setChipStatus('', '');
    resetLedgerState();
  }

  function setChipStatus(message, tone){
    if (!nodes.chipStatus) return;
    nodes.chipStatus.textContent = message || '';
    nodes.chipStatus.dataset.tone = tone || '';
    nodes.chipStatus.hidden = !message;
  }

  function setWelcomeBonusStatus(message, tone){
    if (!nodes.welcomeBonusStatus) return;
    nodes.welcomeBonusStatus.textContent = message || '';
    nodes.welcomeBonusStatus.dataset.tone = tone || '';
    nodes.welcomeBonusStatus.hidden = !message;
  }

  function setWelcomeBonusVisibility(isVisible){
    setBlockVisibility(nodes.welcomeBonusPanel, isVisible);
    if (nodes.welcomeBonusTitle){ nodes.welcomeBonusTitle.textContent = t('availableChipBonuses', 'Available chip bonuses'); }
    if (nodes.welcomeBonusClaimButton){
      nodes.welcomeBonusClaimButton.hidden = true;
      nodes.welcomeBonusClaimButton.disabled = false;
      nodes.welcomeBonusClaimButton.textContent = t('claimBonus', 'Claim bonus');
    }
    if (!isVisible && nodes.bonusCampaignList){ nodes.bonusCampaignList.innerHTML = ''; }
    if (!isVisible) setWelcomeBonusStatus('', '');
  }

  function formatBonusAmount(value){
    var amount = Number(value);
    return Number.isFinite(amount) && amount > 0 ? Math.trunc(amount).toLocaleString() : '0';
  }

  function renderBonusCampaigns(items){
    var campaigns = Array.isArray(items) ? items.filter(function(item){
      return item && item.eligible && !item.alreadyClaimed && item.code && item.campaignType !== 'easter_egg';
    }) : [];
    setWelcomeBonusVisibility(campaigns.length > 0);
    if (!nodes.bonusCampaignList) return;
    nodes.bonusCampaignList.innerHTML = '';
    campaigns.forEach(function(item){
      var title = item.title || t('chipBonus', 'Chip bonus');
      var description = item.description || '';
      var amount = formatBonusAmount(item.amount);
      var wrapper = doc.createElement('div');
      wrapper.className = 'account-bonus__item';
      var heading = doc.createElement('div');
      heading.className = 'account-bonus__title';
      var daily = nodes.profileLayout && item.campaignType === 'poker_daily';
      heading.textContent = daily ? t('dailyBonus') : title + ' · +' + amount + ' CH';
      wrapper.appendChild(heading);
      if (daily){
        wrapper.classList.add('profile-daily');
        var reward = doc.createElement('strong');
        reward.textContent = '+' + amount + ' CH';
        wrapper.appendChild(reward);
        if (Number.isSafeInteger(item.streakDay) && item.streakDay > 0){
          var streak = doc.createElement('small');
          streak.textContent = tf('profileStreak', {day:item.streakDay});
          wrapper.appendChild(streak);
        }
      } else if (description){
        var desc = doc.createElement('p');
        desc.className = 'account-note';
        desc.textContent = description;
        wrapper.appendChild(desc);
      }
      var button = doc.createElement('button');
      button.type = 'button';
      button.className = 'account-bonus__btn';
      button.dataset.bonusCode = item.code;
      button.dataset.bonusAmount = String(Number.isFinite(Number(item.amount)) && Number(item.amount) > 0 ? Math.trunc(Number(item.amount)) : 0);
      button.textContent = daily ? t('profileClaim') : tf('claimBonusAmount', { amount: amount }, 'Claim +{amount} CH');
      if (daily){
        button.setAttribute('aria-label', tf('claimBonusAmount', {amount:amount}));
        button.disabled = !!nodes.dailyPending;
      }
      wrapper.appendChild(button);
      if (daily) nodes.bonusCampaignList.prepend(wrapper);
      else nodes.bonusCampaignList.appendChild(wrapper);
    });
    if (nodes.placeBonuses) nodes.placeBonuses();
  }

  function renderChipBalance(balance){
    if (!nodes.chipBalanceValue) return;
    var badgeAmount = doc.getElementById('chipBadgeAmount');
    if (badgeAmount && badgeAmount.dataset && (badgeAmount.dataset.rewardCountLock === '1' || badgeAmount.dataset.xmasCountLock === '1')) return;
    var raw = balance && balance.balance != null ? Number(balance.balance) : null;
    var amount = Number.isFinite(raw) ? raw : null;
    nodes.chipBalanceValue.textContent = amount == null ? '—' : amount.toLocaleString();
  }

  function ledgerEntryKey(entry){
    if (!entry) return null;
    var sortIdText = entry && entry.sort_id != null ? String(entry.sort_id) : '';
    if (sortIdText && /^\d+$/.test(sortIdText)){
      return 'sid:' + sortIdText;
    }
    if (entry.idempotency_key){ return 'idem:' + entry.idempotency_key; }
    if (entry.created_at && entry.entry_seq != null){
      return 'legacy:' + entry.created_at + ':' + entry.entry_seq;
    }
    var resolvedTimestamp = resolveSortTimestamp(entry);
    if (resolvedTimestamp && entry.tx_type && entry.amount != null){
      return 'entry:' + resolvedTimestamp + ':' + entry.tx_type + ':' + entry.amount + ':' + (entry.reference || '');
    }
    if (entry.display_created_at || entry.tx_type || entry.amount != null || entry.reference || entry.description){
      try {
        return 'fallback:' + JSON.stringify({
          display_created_at: entry.display_created_at || entry.created_at || entry.tx_created_at || null,
          tx_type: entry.tx_type || null,
          amount: entry.amount,
          reference: entry.reference || null,
          description: entry.description || null,
        });
      } catch (_err){}
    }
    return null;
  }

  function formatDateTime(value){
    var normalized = normalizeTimestampToIso(value);
    if (!normalized) return '';
    var parsed = new Date(normalized);
    if (Number.isNaN(parsed.getTime())) return '';
    var year = String(parsed.getFullYear());
    var month = String(parsed.getMonth() + 1).padStart(2, '0');
    var day = String(parsed.getDate()).padStart(2, '0');
    var hour = String(parsed.getHours()).padStart(2, '0');
    var minute = String(parsed.getMinutes()).padStart(2, '0');
    return year + '-' + month + '-' + day + ' ' + hour + ':' + minute;
  }

  function resolveLedgerTimestamp(entry){
    var candidates = [
      { name: 'display_created_at', value: entry && entry.display_created_at },
      { name: 'created_at', value: entry && entry.created_at },
      { name: 'tx_created_at', value: entry && entry.tx_created_at },
    ];
    for (var i = 0; i < candidates.length; i++){
      var candidate = candidates[i];
      var formatted = formatDateTime(candidate.value);
      if (formatted){ return formatted; }
    }
    klog('chips:ledger_invalid_display_timestamp', {
      display_created_at: entry && entry.display_created_at,
      created_at: entry && entry.created_at,
      tx_created_at: entry && entry.tx_created_at,
      entry_seq: entry && entry.entry_seq,
      sort_id: entry && entry.sort_id,
    });
    return '—';
  }

  function buildLedgerRow(entry){
    var item = doc.createElement('li');
    item.className = 'chip-ledger__item';

    var meta = doc.createElement('div');
    meta.className = 'chip-ledger__meta';

    var type = doc.createElement('div');
    type.className = 'chip-ledger__type';
    type.textContent = entry && entry.tx_type ? entry.tx_type : 'ENTRY';

    var desc = doc.createElement('div');
    desc.className = 'chip-ledger__desc';
    desc.textContent = entry && entry.description ? entry.description : (entry && entry.reference ? entry.reference : '');

    var time = doc.createElement('div');
    time.className = 'chip-ledger__time';
    time.textContent = resolveLedgerTimestamp(entry);

    meta.appendChild(type);
    if (desc.textContent){ meta.appendChild(desc); }
    meta.appendChild(time);

    var amount = doc.createElement('div');
    amount.className = 'chip-ledger__amount';
    var rawAmount = entry && entry.amount != null ? Number(entry.amount) : null;
    var validAmount =
      Number.isFinite(rawAmount) &&
      Math.trunc(rawAmount) === rawAmount &&
      rawAmount !== 0;

    if (validAmount){
      amount.textContent = (rawAmount > 0 ? '+' : '') + rawAmount.toLocaleString();
      amount.className += rawAmount > 0 ? ' chip-ledger__amount--positive' : ' chip-ledger__amount--negative';
    } else {
      amount.textContent = '—';
      item.dataset.invalid = 'amount';
      klog('chips:ledger_invalid_amount', {
        entry_seq: entry && entry.entry_seq,
        raw_amount: entry && entry.raw_amount != null ? entry.raw_amount : null,
        entry: entry,
      });
    }

    item.appendChild(meta);
    item.appendChild(amount);
    return item;
  }

  function buildLedgerStatusRow(message){
    var item = doc.createElement('li');
    item.className = 'chip-ledger__item chip-ledger__item--status';
    item.textContent = message;
    return item;
  }

  function queueLedgerRender(){
    if (ledgerState.renderQueued) return;
    ledgerState.renderQueued = true;
    var raf = (window && window.requestAnimationFrame)
      ? window.requestAnimationFrame
      : function(cb){ return setTimeout(cb, 0); };
    raf(function(){
      ledgerState.renderQueued = false;
      renderLedger();
    });
  }

  function getLedgerTailState(){
    if (ledgerState.loading){ return 'loading'; }
    if (ledgerState.error){ return 'error'; }
    if (nodes.chipLedgerPagination) return null;
    if (!ledgerState.hasMore && ledgerState.entries.length){ return 'end'; }
    return null;
  }

  function renderLedger(){
    if (!nodes.chipLedgerList || !nodes.chipLedgerScroll || !nodes.chipLedgerSpacer) return;
    var entries = ledgerState.entries || [];
    var isEmpty = entries.length === 0 && !ledgerState.loading;
    if (nodes.chipLedgerEmpty){ nodes.chipLedgerEmpty.hidden = !isEmpty; }

    var tailState = getLedgerTailState();
    var totalCount = entries.length + (tailState ? 1 : 0);
    var totalHeight = totalCount * ledgerState.rowHeight;
    nodes.chipLedgerSpacer.style.height = totalHeight + 'px';
    nodes.chipLedgerList.innerHTML = '';
    if (!totalCount) return;

    var scrollTop = nodes.chipLedgerScroll.scrollTop;
    var viewportHeight = nodes.chipLedgerScroll.clientHeight || 0;
    var startIndex = Math.max(0, Math.floor(scrollTop / ledgerState.rowHeight) - ledgerState.overscan);
    var endIndex = Math.min(totalCount, Math.ceil((scrollTop + viewportHeight) / ledgerState.rowHeight) + ledgerState.overscan);
    var fragment = doc.createDocumentFragment();
    for (var i = startIndex; i < endIndex; i++){
      var row = null;
      if (i < entries.length){
        row = buildLedgerRow(entries[i]);
      } else if (tailState === 'loading'){
        row = buildLedgerStatusRow(t('loadingMoreActivity', 'Loading more activity...'));
      } else if (tailState === 'error'){
        row = buildLedgerStatusRow(t('chipHistoryLoadMoreError', 'Could not load more activity. Scroll to retry.'));
        row.addEventListener('click', function(){
          loadLedgerPage(true);
        });
      } else if (tailState === 'end'){
        row = buildLedgerStatusRow(t('chipHistoryEnd', 'End of history'));
      }
      if (row){
        row.style.top = (i * ledgerState.rowHeight) + 'px';
        row.style.height = ledgerState.rowHeight + 'px';
        fragment.appendChild(row);
      }
    }
    nodes.chipLedgerList.appendChild(fragment);
  }

  function resetLedgerState(){
    ledgerState.entries = [];
    ledgerState.nextCursor = null;
    ledgerState.hasMore = true;
    ledgerState.loading = false;
    ledgerState.error = null;
    ledgerState.lastLoadAttemptAtMs = 0;
    ledgerState.lastScrollTop = 0;
    ledgerState.renderQueued = false;
    ledgerState.pageIndex = 0;
    ledgerState.totalRecords = 0;
    ledgerState.totalPages = 0;
    if (nodes.chipLedgerScroll){ nodes.chipLedgerScroll.scrollTop = 0; }
  }

  function ledgerPageNumbers(){
    var total = ledgerState.totalPages;
    var current = ledgerState.pageIndex + 1;
    var selected = {};
    [1, total, current - 2, current - 1, current, current + 1, current + 2].forEach(function(page){
      if (page >= 1 && page <= total) selected[page] = true;
    });
    return Object.keys(selected).map(Number).sort(function(a, b){ return a - b; });
  }

  function renderLedgerPageLinks(){
    if (!nodes.chipLedgerPages) return;
    nodes.chipLedgerPages.innerHTML = '';
    var pages = ledgerPageNumbers();
    var previous = 0;
    pages.forEach(function(page){
      if (previous && page - previous > 1){
        var gap = doc.createElement('span');
        gap.textContent = '…';
        gap.setAttribute('aria-hidden', 'true');
        nodes.chipLedgerPages.appendChild(gap);
      }
      var button = doc.createElement('button');
      button.type = 'button';
      button.textContent = String(page);
      button.dataset.page = String(page);
      button.setAttribute('aria-label', tf('chipHistoryPage', { page: page, totalPages: ledgerState.totalPages }, 'Page {page} of {totalPages}'));
      if (page === ledgerState.pageIndex + 1) button.setAttribute('aria-current', 'page');
      button.disabled = ledgerState.loading || page === ledgerState.pageIndex + 1;
      button.addEventListener('click', function(){ loadLedgerPage(page - 1); });
      nodes.chipLedgerPages.appendChild(button);
      previous = page;
    });
  }

  function renderLedgerPagination(){
    if (!nodes.chipLedgerPagination) return;
    nodes.chipLedgerPagination.hidden = ledgerState.totalRecords === 0 && !ledgerState.loading;
    if (nodes.chipLedgerFirst) nodes.chipLedgerFirst.disabled = ledgerState.loading || ledgerState.pageIndex === 0;
    if (nodes.chipLedgerPrev) nodes.chipLedgerPrev.disabled = ledgerState.loading || ledgerState.pageIndex === 0;
    if (nodes.chipLedgerNext) nodes.chipLedgerNext.disabled = ledgerState.loading || ledgerState.totalPages === 0 || ledgerState.pageIndex >= ledgerState.totalPages - 1;
    if (nodes.chipLedgerLast) nodes.chipLedgerLast.disabled = ledgerState.loading || ledgerState.totalPages === 0 || ledgerState.pageIndex >= ledgerState.totalPages - 1;
    if (nodes.chipLedgerPage) nodes.chipLedgerPage.textContent = tf('chipHistoryPage', { page: ledgerState.pageIndex + 1, totalPages: Math.max(ledgerState.totalPages, 1) }, 'Page {page} of {totalPages}');
    if (nodes.chipLedgerPageSize) nodes.chipLedgerPageSize.value = String(ledgerState.pageSize);
    renderLedgerPageLinks();
  }

  function appendLedgerItems(items, nextCursor){
    if (!items || !items.length){
      ledgerState.nextCursor = nextCursor || null;
      ledgerState.hasMore = !!nextCursor;
      queueLedgerRender();
      return;
    }
    var existing = ledgerState.entries || [];
    var merged = [];
    var seen = new Set();
    function addEntry(entry){
      if (!entry) return;
      var key = ledgerEntryKey(entry);
      if (key){
        if (seen.has(key)) return;
        seen.add(key);
      }
      merged.push(entry);
    }
    for (var i = 0; i < existing.length; i++){
      addEntry(existing[i]);
    }
    for (var j = 0; j < items.length; j++){
      addEntry(items[j]);
    }
    merged.sort(function(a, b){
      var aCreated = resolveSortTimestamp(a);
      var bCreated = resolveSortTimestamp(b);
      if (aCreated !== bCreated){
        return aCreated < bCreated ? 1 : -1;
      }
      var aSort = parseSortId(a && a.sort_id != null ? a.sort_id : null);
      var bSort = parseSortId(b && b.sort_id != null ? b.sort_id : null);
      if (aSort === null && bSort === null) {
        var aSeq = a && Number.isInteger(a.entry_seq) ? a.entry_seq : null;
        var bSeq = b && Number.isInteger(b.entry_seq) ? b.entry_seq : null;
        if (aSeq !== null && bSeq !== null) {
          if (aSeq === bSeq) return 0;
          return aSeq < bSeq ? 1 : -1;
        }
        return 0;
      }
      if (aSort === null) return 1;
      if (bSort === null) return -1;
      if (aSort === bSort) {
        var aSeqFallback = a && Number.isInteger(a.entry_seq) ? a.entry_seq : null;
        var bSeqFallback = b && Number.isInteger(b.entry_seq) ? b.entry_seq : null;
        if (aSeqFallback !== null && bSeqFallback !== null) {
          if (aSeqFallback === bSeqFallback) return 0;
          return aSeqFallback < bSeqFallback ? 1 : -1;
        }
        return 0;
      }
      return aSort < bSort ? 1 : -1;
    });
    ledgerState.entries = merged;
    ledgerState.nextCursor = nextCursor || null;
    ledgerState.hasMore = !!nextCursor;
    queueLedgerRender();
  }

  function shouldLoadMore(){
    if (!nodes.chipLedgerScroll) return false;
    if (!ledgerState.hasMore || ledgerState.loading) return false;
    if (ledgerState.error){
      var now = Date.now();
      var scrolledEnough = nodes.chipLedgerScroll.scrollTop >= ledgerState.lastScrollTop + ledgerState.rowHeight;
      var waitedEnough = now - ledgerState.lastLoadAttemptAtMs >= 800;
      if (!scrolledEnough || !waitedEnough) return false;
    }
    var tailState = getLedgerTailState();
    var totalCount = ledgerState.entries.length + (tailState ? 1 : 0);
    var totalHeight = totalCount * ledgerState.rowHeight;
    return nodes.chipLedgerScroll.scrollTop + nodes.chipLedgerScroll.clientHeight >= totalHeight - (ledgerState.rowHeight * 3);
  }

  async function loadLedgerPage(targetIndex){
    if (!window || !window.ChipsClient || typeof window.ChipsClient.fetchLedger !== 'function') return;
    var paginated = !!nodes.chipLedgerPagination;
    var requestedIndex = Number.isInteger(targetIndex) ? targetIndex : ledgerState.pageIndex;
    if ((paginated && (requestedIndex < 0 || (ledgerState.totalPages > 0 && requestedIndex >= ledgerState.totalPages))) || (!paginated && !ledgerState.hasMore) || ledgerState.loading) return;
    ledgerState.loading = true;
    ledgerState.error = null;
    ledgerState.lastLoadAttemptAtMs = Date.now();
    ledgerState.lastScrollTop = nodes.chipLedgerScroll ? nodes.chipLedgerScroll.scrollTop : 0;
    queueLedgerRender();
    renderLedgerPagination();
    try {
      var payload = await window.ChipsClient.fetchLedger({
        limit: paginated ? ledgerState.pageSize : 50,
        page: paginated ? requestedIndex + 1 : undefined,
        cursor: paginated ? null : ledgerState.nextCursor,
      });
      var items = payload && Array.isArray(payload.items) ? payload.items : (payload && Array.isArray(payload.entries) ? payload.entries : []);
      if (paginated){
        var pagination = payload && payload.pagination ? payload.pagination : {};
        ledgerState.entries = [];
        ledgerState.pageIndex = Math.max(0, (Number(pagination.page) || requestedIndex + 1) - 1);
        ledgerState.pageSize = Number(pagination.limit) || ledgerState.pageSize;
        ledgerState.totalRecords = Math.max(0, Number(pagination.total) || 0);
        ledgerState.totalPages = Math.max(0, Number(pagination.totalPages) || 0);
      }
      appendLedgerItems(items, payload ? payload.nextCursor : null);
      if (paginated){
        if (nodes.chipLedgerScroll) nodes.chipLedgerScroll.scrollTop = 0;
      }
      setChipStatus('', '');
    } catch (err){
      setChipStatus(t('chipHistoryLoadError', 'Could not load chip history right now.'), 'error');
      ledgerState.error = 'load_failed';
    } finally {
      ledgerState.loading = false;
      queueLedgerRender();
      renderLedgerPagination();
    }
  }

  function handleLedgerScroll(){
    queueLedgerRender();
    if (!nodes.chipLedgerPagination && shouldLoadMore()) loadLedgerPage();
  }

  async function loadChips(fresh, options){
    if (
      !currentUser ||
      !window ||
      !window.ChipsClient ||
      typeof window.ChipsClient.fetchBalance !== 'function' ||
      typeof window.ChipsClient.fetchLedger !== 'function'
    ){
      clearChips();
      setBlockVisibility(nodes.chipPanel, false);
      return;
    }

    var preserveBalance = options && Number.isSafeInteger(options.balance) && options.balance >= 0 ? options.balance : null;
    if (preserveBalance !== null){
      setBlockVisibility(nodes.chipPanel, true);
      renderChipBalance({ balance: preserveBalance });
    }
    if (chipsInFlight){
      if (fresh === true){
        chipsRefreshGeneration += 1;
        chipsRefreshQueued = true;
        if (preserveBalance !== null){ chipsQueuedBalance = preserveBalance; }
      }
      return chipsInFlight;
    }

    var refreshGen = ++chipsRefreshGeneration;
    setBlockVisibility(nodes.chipPanel, true);
    setChipStatus(t('syncingChips', 'Syncing chips...'), 'info');
    if (preserveBalance === null && nodes.chipBalanceValue){ nodes.chipBalanceValue.textContent = '—'; }
    if (nodes.chipLedgerList){ nodes.chipLedgerList.innerHTML = ''; }
    if (nodes.chipLedgerSpacer){ nodes.chipLedgerSpacer.style.height = '0px'; }
    if (nodes.chipLedgerEmpty){ nodes.chipLedgerEmpty.hidden = true; }
    resetLedgerState();

    chipsInFlight = (async function(){
      try {
        var balance = null;
        if (!fresh && typeof window.ChipsClient.fetchTopbarSnapshot === 'function'){
          try {
            var snapshot = await window.ChipsClient.fetchTopbarSnapshot();
            if (snapshot && snapshot.balance != null){
              balance = { balance: snapshot.balance };
            }
          } catch (_snapshotErr){}
        }
        if (!balance){
          balance = await window.ChipsClient.fetchBalance();
        }
        if (refreshGen !== chipsRefreshGeneration) return;
        renderChipBalance(balance);
        await loadLedgerPage();
        if (refreshGen !== chipsRefreshGeneration) return;
        setChipStatus('', '');
      } catch (err){
        if (refreshGen !== chipsRefreshGeneration) return;
        if (err && (err.status === 404 || err.code === 'not_found')){
          clearChips();
          setChipStatus(t('chipsUnavailable', 'Chips are not available right now.'), 'info');
          setBlockVisibility(nodes.chipPanel, false);
          return;
        }
        if (err && err.code === 'not_authenticated'){
          clearChips();
          setBlockVisibility(nodes.chipPanel, false);
          return;
        }
        setChipStatus(t('chipsLoadError', 'Could not load chips right now.'), 'error');
      } finally {
        chipsInFlight = null;
        if (chipsRefreshQueued){
          var queuedBalance = chipsQueuedBalance;
          chipsRefreshQueued = false;
          chipsQueuedBalance = null;
          loadChips(true, queuedBalance !== null ? { balance: queuedBalance } : undefined);
        }
      }
    })();

    return chipsInFlight;
  }

  function claimWelcomeConfirmedOnce(userId){
    if (!userId) return false;
    if (welcomeConfirmedUsers[userId]) return false;
    var storageKey = 'arcade:welcome-confirmed:' + userId;
    try {
      if (typeof localStorage !== 'undefined' && typeof localStorage.getItem === 'function' && localStorage.getItem(storageKey) === '1'){
        welcomeConfirmedUsers[userId] = true;
        return false;
      }
      welcomeConfirmedUsers[userId] = true;
      if (typeof localStorage !== 'undefined' && typeof localStorage.setItem === 'function'){
        localStorage.setItem(storageKey, '1');
      }
    } catch (_err){
      welcomeConfirmedUsers[userId] = true;
    }
    return true;
  }

  function isWelcomeOnboardingPending(userKey){
    return !!(userKey && (welcomeOnboardingPending || (window.ArcadeTerms && typeof window.ArcadeTerms.isWelcomePending === 'function' && window.ArcadeTerms.isWelcomePending(userKey))));
  }

  function isWelcomeCampaignItem(item){
    return !!(item && item.eligible && !item.alreadyClaimed && (item.campaignType === 'welcome' || /^welcome(?:-|_|$)/i.test(item.code || '')));
  }

  async function refreshWelcomeBonus(user){
    var userKey = getUserKey(user);
    if (!userKey){
      setWelcomeBonusVisibility(false);
      return null;
    }
    if (isWelcomeOnboardingPending(userKey)){
      setWelcomeBonusVisibility(true);
      if (nodes.bonusCampaignList) nodes.bonusCampaignList.innerHTML = '';
      setWelcomeBonusStatus(t('welcomeBonusPending', 'Checking your Welcome Bonus…'), 'info');
      return null;
    }
    if (
      !window ||
      !window.ChipsClient ||
      typeof window.ChipsClient.fetchBonusCampaigns !== 'function'
    ){
      setWelcomeBonusVisibility(false);
      return null;
    }
    if (welcomeBonusInFlight) return welcomeBonusInFlight;

    var generation = publicProfileGeneration;
    welcomeBonusInFlight = (async function(){
      try {
        var payload = await window.ChipsClient.fetchBonusCampaigns();
        if (nodes.profileLayout && generation !== publicProfileGeneration) return null;
        var items = payload && Array.isArray(payload.items) ? payload.items : [];
        renderBonusCampaigns(items);
        if (items.length > 0){
          if (welcomeRecoveryPending && items.some(isWelcomeCampaignItem)){
            setWelcomeBonusStatus(t('welcomeBonusRecovery', 'Automatic Welcome Bonus did not complete. You can claim it manually below.'), 'info');
          } else {
            welcomeRecoveryPending = false;
            setWelcomeBonusStatus('', '');
          }
        } else {
          welcomeRecoveryPending = false;
        }
        return payload || null;
      } catch (_err){
        if (!nodes.profileLayout || generation === publicProfileGeneration) setWelcomeBonusVisibility(false);
        return null;
      } finally {
        if (!nodes.profileLayout || generation === publicProfileGeneration) welcomeBonusInFlight = null;
      }
    })();

    return welcomeBonusInFlight;
  }

  function markWelcomeFxShown(userId){
    if (!userId) return;
    try {
      if (typeof localStorage !== 'undefined' && typeof localStorage.setItem === 'function'){
        localStorage.setItem('arcade:welcome-fx:' + userId, '1');
      }
    } catch (_err){}
  }

  function showBonusToast(message){
    if (window && window.ArcadeRewardFx && typeof window.ArcadeRewardFx.showToast === 'function'){
      window.ArcadeRewardFx.showToast(message);
    }
  }

  async function handleWelcomeBonusClaim(e){
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    var target = e && e.target && typeof e.target.closest === 'function'
      ? e.target.closest('[data-bonus-code]')
      : e && e.target && e.target.dataset && e.target.dataset.bonusCode ? e.target : null;
    var code = target && target.dataset && target.dataset.bonusCode
      ? target.dataset.bonusCode
      : target && typeof target.getAttribute === 'function' ? target.getAttribute('data-bonus-code') : '';
    if (!currentUser || !code || !window || !window.ChipsClient || typeof window.ChipsClient.claimBonusCampaign !== 'function') return;
    var daily = nodes.profileLayout && target.closest('.profile-daily');
    var generation = publicProfileGeneration;
    if (daily && nodes.dailyPending) return;
    if (daily) nodes.dailyPending = true;
    if (target) target.disabled = true;
    setWelcomeBonusStatus(t('claimingBonus', 'Claiming bonus...'), 'info');
    var expectedAmount = target && target.dataset ? Number(target.dataset.bonusAmount) : 0;
    var fx = (window.ArcadeRewardFx && typeof window.ArcadeRewardFx.start === 'function') ? window.ArcadeRewardFx.start(target, { amount: expectedAmount, sound: 'bonus_coins' }) : null;
    var fxSettled = false;
    try {
      var result = await window.ChipsClient.claimBonusCampaign(code);
      if (nodes.profileLayout && generation !== publicProfileGeneration){
        if (fx && !fxSettled){ fxSettled = true; fx.cancel('stale_identity'); }
        return null;
      }
      if (result && result.claimed){
        welcomeRecoveryPending = false;
        if (!daily){
          claimWelcomeConfirmedOnce(getUserKey(currentUser));
          markWelcomeFxShown(getUserKey(currentUser));
        }
        var rewardAmount = Number.isSafeInteger(Number(result.amount)) && Number(result.amount) > 0
          ? Number(result.amount)
          : (Number.isSafeInteger(expectedAmount) && expectedAmount > 0 ? expectedAmount : null);
        var finalBalance = result.account && Number.isSafeInteger(Number(result.account.balance)) && Number(result.account.balance) >= 0
          ? Number(result.account.balance)
          : null;
        if (fx && !fxSettled){ fxSettled = true; fx.confirm({ amount: rewardAmount, balance: finalBalance }); }
        showBonusToast(rewardAmount ? tf('bonusAmountAdded', { amount: formatBonusAmount(rewardAmount) }, '+{amount} CH added to your account.') : t('bonusAdded', WELCOME_BONUS_SUCCESS));
        if (daily){
          setStatus(t('bonusAdded', WELCOME_BONUS_SUCCESS), 'success', 'daily');
          setTimeout(function(){
            if (generation === publicProfileGeneration && nodes.status.dataset.source === 'daily') setStatus('', '');
          }, 2400);
        } else setStatus(t('bonusAdded', WELCOME_BONUS_SUCCESS), 'success');
        setWelcomeBonusStatus(t('bonusAdded', WELCOME_BONUS_SUCCESS), 'success');
        loadChips();
        await refreshWelcomeBonus(currentUser);
        return result;
      }
      if (fx && !fxSettled){ fxSettled = true; fx.cancel(result && result.reason ? result.reason : 'not_claimed'); }
      setWelcomeBonusVisibility(false);
      return result || null;
    } catch (_err){
      if (fx && !fxSettled){ fxSettled = true; fx.cancel('request_failed'); }
      if (nodes.profileLayout && generation !== publicProfileGeneration) return null;
      setWelcomeBonusStatus(t('bonusClaimError', 'Could not claim your bonus right now.'), 'error');
      if (target) target.disabled = false;
      return null;
    } finally {
      if (fx && !fxSettled){ fxSettled = true; fx.cancel('aborted'); }
      if (daily && generation === publicProfileGeneration){
        nodes.dailyPending = false;
        nodes.bonusCampaignList.querySelectorAll('.profile-daily button').forEach(function(button){ button.disabled = false; });
      }
    }
  }

  function resetXmasEggState(){
    xmasClaimInFlight = false;
    xmasEggFound = false;
    xmasEggGeneration += 1;
  }

  function notifyXmasEggToast(messageText){
    if (window && window.ArcadeRewardFx && typeof window.ArcadeRewardFx.showToast === 'function'){
      window.ArcadeRewardFx.showToast(messageText);
    } else {
      setStatus(messageText, 'success', 'xmas');
    }
  }

  async function triggerXmasEggClaim(){
    if (!currentUser || currentUser.is_anonymous === true || xmasClaimInFlight) return null;
    if (xmasEggFound){
      notifyXmasEggToast(t('xmasEggAlreadyFound', 'You already found this holiday gift!'));
      return { claimed: false, alreadyClaimed: true, reason: 'already_claimed' };
    }
    if (!window || !window.ChipsClient || typeof window.ChipsClient.claimBonusCampaign !== 'function') return null;
    var ownerKey = getUserKey(currentUser);
    var generation = xmasEggGeneration;
    xmasClaimInFlight = true;
    function isCurrent(){ return xmasEggGeneration === generation && getUserKey(currentUser) === ownerKey; }
    var fx = (window.ArcadeRewardFx && typeof window.ArcadeRewardFx.start === 'function')
      ? window.ArcadeRewardFx.start(null, { burst: true, burstCount: 22 })
      : null;
    var fxSettled = false;
    try {
      var result = await window.ChipsClient.claimBonusCampaign(XMAS_EGG_CODE);
      if (!isCurrent()){
        if (fx && !fxSettled){ fxSettled = true; fx.cancel('stale_identity'); }
        return null;
      }
      if (result && result.claimed){
        xmasEggFound = true;
        var amount = Number.isSafeInteger(Number(result.amount)) && Number(result.amount) > 0 ? Number(result.amount) : 500;
        var balance = result.account && Number.isSafeInteger(Number(result.account.balance)) && Number(result.account.balance) >= 0
          ? Number(result.account.balance)
          : null;
        if (fx && !fxSettled){ fxSettled = true; fx.confirm({ amount: amount, balance: balance }); }
        if (balance !== null) renderChipBalance({ balance: balance });
        if (!chipsInFlight){
          loadChips(true, balance !== null ? { balance: balance } : undefined);
        }
        try { if (window.MobilePokerAudio && typeof window.MobilePokerAudio.play === 'function') window.MobilePokerAudio.play('bonus_coins'); } catch (_audioErr){}
        notifyXmasEggToast(tf('xmasEggClaimed', { amount: formatBonusAmount(amount) }, 'You found the hidden Christmas gift: +{amount} CH added to your balance!'));
        return result;
      }
      if (fx && !fxSettled){ fxSettled = true; fx.cancel(result && result.reason ? result.reason : 'not_claimed'); }
      if (result && (result.alreadyClaimed || result.reason === 'already_claimed')){
        xmasEggFound = true;
        notifyXmasEggToast(t('xmasEggAlreadyFound', 'You already found this holiday gift!'));
        return result;
      }
      return result || null;
    } catch (err){
      if (fx && !fxSettled){ fxSettled = true; fx.cancel(err && err.code ? err.code : 'request_failed'); }
      if (!isCurrent()) return null;
      klog('xmas_egg_claim_failed', { code: err && err.code ? err.code : 'request_failed' });
      return null;
    } finally {
      if (fx && !fxSettled){ fxSettled = true; fx.cancel('aborted'); }
      if (isCurrent()) xmasClaimInFlight = false;
    }
  }

  var OAUTH_PROVIDERS = {
    google: {
      buttonKey: 'googleSignIn',
      signInKey: 'signInWithGoogle',
      signingInKey: 'googleSigningIn',
      signingInFallback: 'Connecting to Google…',
      unavailableCode: 'google_unavailable',
      unavailableKey: 'googleUnavailable',
      unavailableFallback: 'Google sign-in is unavailable right now. Use email or try again later.',
      failedKey: 'googleFailed',
      failedFallback: 'Could not sign in with Google. Please try again.'
    },
    github: {
      buttonKey: 'githubSignIn',
      signInKey: 'signInWithGithub',
      enabledKey: 'isGithubEnabled',
      settingsLog: 'auth:github_settings_failed',
      signingInKey: 'githubSigningIn',
      signingInFallback: 'Connecting to GitHub…',
      unavailableCode: 'github_unavailable',
      unavailableKey: 'githubUnavailable',
      unavailableFallback: 'GitHub sign-in is unavailable right now. Use email or try again later.',
      failedKey: 'githubFailed',
      failedFallback: 'Could not sign in with GitHub. Please try again.'
    },
    facebook: {
      buttonKey: 'facebookSignIn',
      signInKey: 'signInWithFacebook',
      enabledKey: 'isFacebookEnabled',
      settingsLog: 'auth:facebook_settings_failed',
      signingInKey: 'facebookSigningIn',
      signingInFallback: 'Connecting to Facebook…',
      unavailableCode: 'facebook_unavailable',
      unavailableKey: 'facebookUnavailable',
      unavailableFallback: 'Facebook sign-in is unavailable right now. Use email or try again later.',
      failedKey: 'facebookFailed',
      failedFallback: 'Could not sign in with Facebook. Please try again or use another sign-in method.'
    }
  };

  function getOAuthProvider(provider){
    return OAUTH_PROVIDERS[provider] || OAUTH_PROVIDERS.google;
  }

  function oauthErrorMessage(provider, code){
    if (code === 'auth_cancelled') return t('authCallbackCancelled', 'Sign-in was cancelled. You can try again.');
    if (code === 'auth_failed') return t('authCallbackFailed', 'This sign-in or recovery link could not be used. Try again, use another sign-in method or request a new link.');
    var entry = getOAuthProvider(provider);
    if (code === entry.unavailableCode) return t(entry.unavailableKey, entry.unavailableFallback);
    return t(entry.failedKey, entry.failedFallback);
  }

  function googleErrorMessage(code){
    return oauthErrorMessage('google', code);
  }

  function setOAuthButtonBusy(button, busy){
    if (!button) return;
    button.disabled = !!busy;
    if (busy) button.setAttribute('aria-busy', 'true');
    else if (typeof button.removeAttribute === 'function') button.removeAttribute('aria-busy');
  }

  // All OAuth buttons are locked together so one sign-in runs at a time (#1645, #1646).
  var authBusy = false;
  function setOAuthButtonsBusy(busy){
    authBusy = busy;
    Object.keys(OAUTH_PROVIDERS).forEach(function(provider){
      setOAuthButtonBusy(nodes[OAUTH_PROVIDERS[provider].buttonKey], busy);
    });
  }

  function handleOAuthSignIn(provider){
    var entry = getOAuthProvider(provider);
    var button = nodes[entry.buttonKey];
    var signInFn = auth && auth[entry.signInKey];
    if (deletionReceivedOwnerId) resetDeletionAttempt();
    if (authBusy || !button || button.disabled) return;
    if (!signInFn){
      setStatus(oauthErrorMessage(provider, entry.unavailableCode), 'error');
      return;
    }
    setOAuthButtonsBusy(true);
    setStatus(t(entry.signingInKey, entry.signingInFallback), 'info');
    Promise.resolve().then(function(){ return signInFn(); }).then(function(){
      // WWW success is measured on return from the provider, never on redirect.
      if (provider === 'google' && window.MobilePoker && window.MobilePoker.nativeGoogle && typeof window.PokerEvents === 'function') window.PokerEvents('poker_sign_in_ok');
      // Reset before navigation so browser Back restores a usable form.
      setOAuthButtonsBusy(false);
      setStatus('', '');
    }).catch(function(error){
      if (typeof window.PokerEvents === 'function') window.PokerEvents('poker_sign_in_failed');
      var code = error && error.message;
      var message = oauthErrorMessage(provider, code);
      var nativeFacebook = provider === 'facebook' && window.MobilePoker && typeof window.MobilePoker.signInWithFacebook === 'function';
      if (nativeFacebook && code === 'FB01') message = t('facebookAppRequired', 'Install or enable the Facebook app, or use another sign-in method.');
      if (nativeFacebook && typeof code === 'string' && /^FB0[1-9]$/.test(code)) message += ' (' + code + ')';
      setStatus(message, nativeFacebook && code === 'auth_cancelled' ? 'info' : 'error');
      setOAuthButtonsBusy(false);
    });
  }

  // Supabase answers with {error} instead of rejecting: a wrong password must never look like a success.
  function requireAuthSuccess(res){
    if (res && res.error) throw res.error;
    return res;
  }

  function authErrorText(err, key, fallback){
    var code = err && err.code;
    if (code === 'invalid_credentials') return t('invalidCredentials', 'Wrong email or password.');
    if (code === 'email_not_confirmed') return t('verifyEmail', 'Check your inbox to confirm your email.');
    if (err && err.status === 429) return t('authTooManyAttempts', 'Too many attempts. Wait a moment and try again.');
    return err && err.message ? String(err.message) : t(key, fallback);
  }

  function handleSignIn(e){
    e.preventDefault();
    if (authBusy) return;
    if (deletionReceivedOwnerId) resetDeletionAttempt();
    var email = nodes.signInEmail && nodes.signInEmail.value ? nodes.signInEmail.value.trim() : '';
    var password = nodes.signInPass && nodes.signInPass.value ? nodes.signInPass.value : '';
    if (!validEmail(email)){
      setStatus(t('invalidEmail', 'Enter a valid email address.'), 'error');
      nodes.signInEmail.focus();
      return;
    }
    if (!password){
      setStatus(t('authFieldsRequired', 'Enter both email and password to sign in.'), 'error');
      return;
    }

    if (!auth || !auth.signIn){
      setStatus(t('authenticationNotReady', 'Authentication is not ready. Refresh and try again.'), 'error');
      return;
    }

    setStatus(t('signingIn', 'Signing in...'), 'info');
    setOAuthButtonsBusy(true);
    Promise.resolve().then(function(){ return auth.signIn(email, password); }).then(requireAuthSuccess).then(function(res){
      window.PokerEvents?.(res && res.data && res.data.session ? 'poker_sign_in_ok' : 'poker_sign_in_failed');
      var user = res && res.data && res.data.user ? res.data.user : null;
      if (user){
        setStatus(t('signedInSuccessfully', 'Signed in successfully.'), 'success', 'auth');
        openAccountPanel(user);
      } else {
        setStatus(t('signInError', 'Could not sign in. Please try again.'), 'error');
      }
    }).catch(function(err){
      window.PokerEvents?.('poker_sign_in_failed');
      setStatus(authErrorText(err, 'signInError', 'Could not sign in. Please try again.'), 'error');
    }).finally(function(){ setOAuthButtonsBusy(false); });
  }

  function handleSignUp(e){
    e.preventDefault();
    if (authBusy) return;
    if (deletionReceivedOwnerId) resetDeletionAttempt();
    var email = nodes.signUpEmail && nodes.signUpEmail.value ? nodes.signUpEmail.value.trim() : '';
    var password = nodes.signUpPass && nodes.signUpPass.value ? nodes.signUpPass.value : '';
    var passwordConfirm = nodes.signUpPassConfirm && nodes.signUpPassConfirm.value ? nodes.signUpPassConfirm.value : '';
    if (!validEmail(email)){
      setStatus(t('invalidEmail', 'Enter a valid email address.'), 'error');
      nodes.signUpEmail.focus();
      return;
    }
    if (password.length < 8){
      setStatus(t('passwordTooShort', 'Password must contain at least 8 characters.'), 'error');
      nodes.signUpPass.focus();
      return;
    }
    if (password !== passwordConfirm){
      setStatus(t('passwordsDoNotMatch', 'Passwords do not match.'), 'error');
      nodes.signUpPassConfirm.focus();
      return;
    }
    if (!email || !password){
      setStatus(t('signUpFieldsRequired', 'Enter both email and password to sign up.'), 'error');
      return;
    }

    if (!auth || !auth.signUp){
      setStatus(t('authenticationNotReady', 'Authentication is not ready. Refresh and try again.'), 'error');
      return;
    }

    setStatus(t('creatingAccount', 'Creating your account...'), 'info');
    setOAuthButtonsBusy(true);
    Promise.resolve().then(function(){ return auth.signUp(email, password); }).then(requireAuthSuccess).then(function(res){
      var user = res && res.data && res.data.user ? res.data.user : null;
      var session = res && res.data && res.data.session ? res.data.session : null;
      var needsVerify = !!(user && !session);
      if (needsVerify){
        showSignupConfirmation(email);
        return;
      }
      setStatus(t('accountCreated', 'Account created. You are signed in.'), 'success');
      if (user){ renderUser(user); }
      loadChips();
      refreshWelcomeBonus(user || currentUser);
    }).catch(function(err){
      setStatus(authErrorText(err, 'signUpError', 'Could not sign up. Please try again.'), 'error');
    }).finally(function(){ setOAuthButtonsBusy(false); });
  }

  function showPasswordReset(show){
    if (nodes.signInForm) nodes.signInForm.hidden = !!show;
    if (nodes.passwordResetForm) nodes.passwordResetForm.hidden = !show;
    if (show && nodes.passwordResetEmail){ nodes.passwordResetEmail.value = nodes.signInEmail ? nodes.signInEmail.value : ''; nodes.passwordResetEmail.focus(); }
  }

  function handlePasswordReset(e){
    e.preventDefault();
    var email = nodes.passwordResetEmail && nodes.passwordResetEmail.value ? nodes.passwordResetEmail.value.trim() : '';
    if (!validEmail(email)){ setStatus(t('invalidEmail', 'Enter a valid email address.'), 'error'); return; }
    if (!auth || typeof auth.requestPasswordReset !== 'function'){ setStatus(t('authenticationNotReady', 'Authentication is not ready. Refresh and try again.'), 'error'); return; }
    setStatus(t('sendResetLink', 'Send reset link') + '...', 'info');
    auth.requestPasswordReset(email).then(requireAuthSuccess).then(function(){ setStatus(t('resetLinkSent', 'Check your inbox for the password reset link.'), 'success'); }).catch(function(err){ setStatus(authErrorText(err, 'signInError', 'Could not sign in. Please try again.'), 'error'); });
  }

  function handlePasswordRecovery(e){
    e.preventDefault();
    var password = nodes.recoveryPassword ? nodes.recoveryPassword.value : '';
    var confirmation = nodes.recoveryPasswordConfirm ? nodes.recoveryPasswordConfirm.value : '';
    if (password.length < 8){ setStatus(t('passwordTooShort', 'Password must contain at least 8 characters.'), 'error'); return; }
    if (password !== confirmation){ setStatus(t('passwordsDoNotMatch', 'Passwords do not match.'), 'error'); return; }
    auth.updatePassword(password).then(requireAuthSuccess).then(function(){
      return auth.getCurrentUser();
    }).then(function(user){
      if (!user) throw new Error('not_authenticated');
      if (nodes.recoveryPassword) nodes.recoveryPassword.value = '';
      if (nodes.recoveryPasswordConfirm) nodes.recoveryPasswordConfirm.value = '';
      if (nodes.passwordRecoveryForm) nodes.passwordRecoveryForm.hidden = true;
      passwordRecoveryActive = false;
      openAccountPanel(user);
      setStatus(t('passwordUpdated', 'Password updated. You can continue to your profile.'), 'success');
    }).catch(function(err){ setStatus(authErrorText(err, 'signInError', 'Could not sign in. Please try again.'), 'error'); });
  }

  function showPasswordRecovery(){
    passwordRecoveryActive = true;
    if (window.SupporterShop) window.SupporterShop.considerInvite();
    setBlockVisibility(nodes.forms, true);
    setBlockVisibility(nodes.account, false);
    if (nodes.signInForm) nodes.signInForm.hidden = true;
    if (nodes.passwordResetForm) nodes.passwordResetForm.hidden = true;
    if (nodes.passwordRecoveryForm) nodes.passwordRecoveryForm.hidden = false;
    if (nodes.recoveryPassword) nodes.recoveryPassword.focus();
  }

  function handleSignOut(){
    resetDeletionAttempt();
    setStatus(t('signingOut', 'Signing out...'), 'info');
    if (!auth || !auth.signOut){
      setStatus(t('authenticationNotReady', 'Authentication is not ready. Refresh and try again.'), 'error');
      return;
    }

    auth.signOut().then(function(){
      setStatus(t('signedOut', 'Signed out.'), 'success');
      renderUser(null);
    }).catch(function(err){
      var msg = err && err.message ? String(err.message) : t('signOutError', 'Could not sign out right now.');
      setStatus(msg, 'error');
    });
  }

  // Request recovery only. No cleanup polling or persisted tracking state.
  var deletionAttempt = null;
  var deletionReceivedOwnerId = '';
  function deletionReceivedMessage(){
    return t('accountDeletionReceived', 'We have received your account deletion request. You do not need to take any further action.');
  }
  var closeDeletionConfirmation = null;
  function setDeletionBusy(busy, sending){
    if (!nodes.deleteBtn) return;
    nodes.deleteBtn.disabled = busy;
    nodes.deleteBtn.setAttribute('aria-busy', busy ? 'true' : 'false');
    nodes.deleteBtn.textContent = busy ? (sending ? t('accountDeletionSending', 'Sending request…') : t('accountDeletionChecking', 'Checking request…')) : t('deleteAccount', 'Delete account');
  }
  function confirmAccountDeletion(){
    return new Promise(function(resolve, reject){
      var dialog = nodes.deletionDialog;
      if (!dialog || !dialog.showModal || !nodes.deletionCancel || !nodes.deletionConfirm || !nodes.deletionClose){ reject(new Error('dialog_unavailable')); return; }
      function finish(confirmed){
        dialog.removeEventListener('cancel', cancel);
        dialog.removeEventListener('close', cancel);
        dialog.removeEventListener('click', backdrop);
        dialog.removeEventListener('keydown', keyboard);
        nodes.deletionCancel.removeEventListener('click', cancel);
        nodes.deletionClose.removeEventListener('click', cancel);
        nodes.deletionConfirm.removeEventListener('click', accept);
        closeDeletionConfirmation = null;
        if (dialog.open) dialog.close();
        resolve(confirmed);
      }
      function cancel(event){ if (event && event.preventDefault) event.preventDefault(); finish(false); }
      function accept(){ finish(true); }
      function backdrop(event){ if (event.target === dialog) finish(false); }
      function keyboard(event){
        if (event.key === 'Escape'){ cancel(event); return; }
        if (event.key !== 'Tab') return;
        var first = nodes.deletionClose, last = nodes.deletionConfirm;
        if (event.shiftKey && doc.activeElement === first){ event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && doc.activeElement === last){ event.preventDefault(); first.focus(); }
      }
      closeDeletionConfirmation = cancel;
      dialog.addEventListener('cancel', cancel);
      dialog.addEventListener('close', cancel);
      dialog.addEventListener('click', backdrop);
      dialog.addEventListener('keydown', keyboard);
      nodes.deletionCancel.addEventListener('click', cancel);
      nodes.deletionClose.addEventListener('click', cancel);
      nodes.deletionConfirm.addEventListener('click', accept);
      try { dialog.showModal(); nodes.deletionCancel.focus(); }
      catch (error){ finish(false); }
    });
  }
  function resetDeletionAttempt(){
    if (closeDeletionConfirmation) closeDeletionConfirmation();
    deletionAttempt = null;
    deletionReceivedOwnerId = '';
    setDeletionBusy(false);
    if (nodes.deleteNote) nodes.deleteNote.textContent = t('deleteAccountNote', 'Deleting your account permanently forfeits CH, XP, achievements and profile data.');
  }
  function deletionRequest(token, method, attempt){
    var url = window.ArcadeApi ? window.ArcadeApi.url('/.netlify/functions/account-delete') : '/.netlify/functions/account-delete';
    if (method === 'POST') attempt.postAttempted = true;
    return window.fetch(url, {
      method: method, cache: 'no-store',
      headers: method === 'POST' ? { Authorization: 'Bearer ' + token, 'content-type': 'application/json' } : { Authorization: 'Bearer ' + token },
      body: method === 'POST' ? JSON.stringify({confirmation:'DELETE_ACCOUNT',acknowledgeForfeiture:true}) : undefined
    }).then(function(response){
      if (method === 'GET' && response.status === 404) return null;
      if (response.status !== (method === 'POST' ? 202 : 200)) throw new Error('deletion_unavailable');
      return response.json().then(function(state){
        if (!state || typeof state.requestId !== 'string' || !state.requestId) throw new Error('deletion_unconfirmed');
        return state;
      });
    });
  }
  function acknowledgeDeletion(attempt, client){
    if (deletionAttempt !== attempt || getUserKey(currentUser) !== attempt.ownerId) return;
    deletionReceivedOwnerId = attempt.ownerId;
    if (nodes.deleteBtn) nodes.deleteBtn.disabled = true;
    renderUser(null);
    setStatus(deletionReceivedMessage(), 'success');
    // SDK sign-out may fail during an Auth outage. It never cancels the durable
    // request; SQL/WS guards still deny the old UUID and the acknowledgement stays.
    return client.auth.signOut({scope:'local'}).then(function(result){
      if (result && result.error) throw result.error;
    }).catch(function(){ klog('account:deletion_signout_failed', {code:'auth_unavailable'}); });
  }
  function handleDeleteAccount(event){
    event.preventDefault();
    if (!currentUser || !auth || !auth.getClient) return;
    var ownerId = getUserKey(currentUser);
    if (deletionAttempt && deletionAttempt.ownerId === ownerId && deletionAttempt.busy) return;
    var attempt = deletionAttempt && deletionAttempt.ownerId === ownerId ? deletionAttempt : {ownerId:ownerId,confirmed:false};
    deletionAttempt = attempt;
    attempt.busy = true;
    setDeletionBusy(true);
    var client = auth.getClient();
    var token;
    if (!client || !client.auth || !client.auth.getSession || !client.auth.signOut){
      attempt.busy = false; setDeletionBusy(false);
      setStatus(t('authenticationNotReady', 'Authentication is not ready. Refresh and try again.'), 'error');
      return;
    }
    function isCurrent(){ return deletionAttempt === attempt && getUserKey(currentUser) === ownerId; }
    client.auth.getSession().then(function(result){
      var session = result && result.data && result.data.session;
      if (!session || !session.access_token || !session.user || session.user.id !== ownerId) throw new Error('unauthorized');
      token = session.access_token;
      return deletionRequest(token, 'GET');
    }).then(function(existing){
      if (!isCurrent()) return;
      // A persisted preparing request is enough: accepted/completed are backend
      // lifecycle details, not prerequisites for leaving this page.
      if (existing) return acknowledgeDeletion(attempt, client);
      var consent = attempt.confirmed ? Promise.resolve(true) : confirmAccountDeletion();
      attempt.modalShown = !attempt.confirmed;
      return consent.then(function(confirmed){
        if (!isCurrent()) return;
        attempt.confirmed = confirmed;
        if (!confirmed) return;
        setDeletionBusy(true, true);
        return deletionRequest(token, 'POST', attempt).catch(function(){
          // A lost response is UNKNOWN. Reconcile once; do not start a timer or
          // ask for consent again. A later click may safely replay the same POST.
          return deletionRequest(token, 'GET').then(function(saved){
            if (!saved) throw new Error('deletion_unconfirmed');
            return saved;
          });
        }).then(function(){ return acknowledgeDeletion(attempt, client); });
      });
    }).catch(function(){
      if (!isCurrent()) return;
      var message = attempt.postAttempted
        ? t('accountDeletionUnavailable', 'We could not confirm receipt of your request. Try again; any saved request continues automatically.')
        : t('accountDeletionLookupFailed', 'Could not check your account deletion status. No deletion request was sent by this attempt.');
      if (nodes.deleteNote) nodes.deleteNote.textContent = message;
      setStatus(message, 'error');
    }).then(function(){
      attempt.busy = false;
      if (isCurrent() && !deletionReceivedOwnerId){
        setDeletionBusy(false);
        if (attempt.modalShown) nodes.deleteBtn.focus();
      }
    });
  }

  function wireEvents(){
    function switchAuthTab(targetTab){
      var isSignUp = targetTab === 'signup';
      if (nodes.authTabSignIn){
        nodes.authTabSignIn.classList.toggle('on', !isSignUp);
        nodes.authTabSignIn.setAttribute('aria-selected', String(!isSignUp));
      }
      if (nodes.authTabSignUp){
        nodes.authTabSignUp.classList.toggle('on', isSignUp);
        nodes.authTabSignUp.setAttribute('aria-selected', String(isSignUp));
      }
      if (nodes.authSignInPanel) nodes.authSignInPanel.hidden = isSignUp;
      if (nodes.authSignUpPanel) nodes.authSignUpPanel.hidden = !isSignUp;
    }
    if (nodes.authTabSignIn){
      nodes.authTabSignIn.addEventListener('click', function(){ switchAuthTab('signin'); });
      nodes.authTabSignIn.addEventListener('keydown', function(e){
        if (e.key === 'ArrowRight' && nodes.authTabSignUp) { nodes.authTabSignUp.focus(); switchAuthTab('signup'); }
      });
    }
    if (nodes.authTabSignUp){
      nodes.authTabSignUp.addEventListener('click', function(){ switchAuthTab('signup'); });
      nodes.authTabSignUp.addEventListener('keydown', function(e){
        if (e.key === 'ArrowLeft' && nodes.authTabSignIn) { nodes.authTabSignIn.focus(); switchAuthTab('signin'); }
      });
    }
    function checkAuthHash(){
      if (window.location && window.location.hash === '#signup') switchAuthTab('signup');
      else if (window.location && window.location.hash === '#signin') switchAuthTab('signin');
    }
    checkAuthHash();
    window.addEventListener('hashchange', checkAuthHash);

    var googleEnabled = !!(auth && auth.isGoogleEnabled && auth.isGoogleEnabled());
    setBlockVisibility(nodes.googleProfileNotice, googleEnabled);
    setBlockVisibility(nodes.googleSignIn, googleEnabled);
    setBlockVisibility(nodes.googleDivider, googleEnabled);
    if (nodes.googleSignIn) nodes.googleSignIn.addEventListener('click', function(){ handleOAuthSignIn('google'); });
    function wireAsyncOAuthProvider(provider){
      var entry = OAUTH_PROVIDERS[provider];
      var button = nodes[entry.buttonKey];
      if (!button) return;
      button.addEventListener('click', function(){ handleOAuthSignIn(provider); });
      if (auth && typeof auth[entry.enabledKey] === 'function'){
        Promise.resolve().then(function(){ return auth[entry.enabledKey](); }).then(function(enabled){
          if (enabled !== true) return;
          setBlockVisibility(nodes.googleProfileNotice, true);
          setBlockVisibility(button, true);
          setBlockVisibility(nodes.googleDivider, true);
        }).catch(function(){
          klog(entry.settingsLog, {});
        });
      }
    }
    wireAsyncOAuthProvider('github');
    wireAsyncOAuthProvider('facebook');
    if (nodes.signInForm){ nodes.signInForm.addEventListener('submit', handleSignIn); }
    if (nodes.signUpForm){ nodes.signUpForm.addEventListener('submit', handleSignUp); }
    if (nodes.signupConfirmationBack){ nodes.signupConfirmationBack.addEventListener('click', closeSignupConfirmation); }
    if (nodes.forgotPasswordButton) nodes.forgotPasswordButton.addEventListener('click', function(){ showPasswordReset(true); });
    if (nodes.passwordResetBack) nodes.passwordResetBack.addEventListener('click', function(){ showPasswordReset(false); });
    if (nodes.passwordResetForm) nodes.passwordResetForm.addEventListener('submit', handlePasswordReset);
    if (nodes.passwordRecoveryForm) nodes.passwordRecoveryForm.addEventListener('submit', handlePasswordRecovery);
    if (nodes.signOut){ nodes.signOut.addEventListener('click', handleSignOut); }
    if (nodes.bonusCampaignList){ nodes.bonusCampaignList.addEventListener('click', handleWelcomeBonusClaim); }
    if (nodes.welcomeBonusClaimButton){ nodes.welcomeBonusClaimButton.addEventListener('click', handleWelcomeBonusClaim); }
    if (nodes.publicProfileForm){ nodes.publicProfileForm.addEventListener('submit', handlePublicProfileSave); }
    if (nodes.publicAvatarSave){ nodes.publicAvatarSave.addEventListener('click', saveAvatar); }
    if (nodes.deleteBtn && nodes.deleteNote){
      nodes.deleteBtn.addEventListener('click', handleDeleteAccount);
    }

    doc.addEventListener('auth:signin-request', function(){
      setBlockVisibility(nodes.forms, true);
      setBlockVisibility(nodes.account, false);
      clearPokerProjection();
      if (nodes.signInEmail){ nodes.signInEmail.focus(); }
    });

    if (nodes.chipLedgerScroll) nodes.chipLedgerScroll.addEventListener('scroll', handleLedgerScroll);
    if (nodes.chipLedgerFirst) nodes.chipLedgerFirst.addEventListener('click', function(){ loadLedgerPage(0); });
    if (nodes.chipLedgerPrev) nodes.chipLedgerPrev.addEventListener('click', function(){ loadLedgerPage(ledgerState.pageIndex - 1); });
    if (nodes.chipLedgerNext) nodes.chipLedgerNext.addEventListener('click', function(){ loadLedgerPage(ledgerState.pageIndex + 1); });
    if (nodes.chipLedgerLast) nodes.chipLedgerLast.addEventListener('click', function(){ if (ledgerState.totalPages) loadLedgerPage(ledgerState.totalPages - 1); });
    if (nodes.chipLedgerPageSize) nodes.chipLedgerPageSize.addEventListener('change', function(){
      var nextSize = Number(nodes.chipLedgerPageSize.value);
      ledgerState.pageSize = [10, 25, 50].indexOf(nextSize) !== -1 ? nextSize : 10;
      ledgerState.totalPages = 0;
      loadLedgerPage(0);
    });
    window.addEventListener('resize', queueLedgerRender);
  }

  function hydrateUser(){
    var authRevision = 0;
    if (!auth || !auth.getCurrentUser){
      setStatus(t('authNotConfigured', 'Authentication is not configured yet.'), 'error');
      return;
    }

    if (typeof auth.isPasswordRecoveryPending === 'function' && auth.isPasswordRecoveryPending()) showPasswordRecovery();
    setStatus(passwordRecoveryActive ? '' : t('checkingSession', 'Checking session...'), passwordRecoveryActive ? '' : 'info', 'auth');
    auth.getCurrentUser().then(function(user){
      if (passwordRecoveryActive || authRevision !== 0) return;
      renderUser(user);
      var googleError = auth.getAuthCallbackError && auth.getAuthCallbackError();
      setStatus(googleError ? googleErrorMessage(googleError) : (user ? t('signedIn', 'Signed in.') : ''), googleError ? 'error' : (user ? 'success' : ''), 'auth');
      if (user){
        loadChips();
        refreshWelcomeBonus(user);
      } else {
        clearChips();
        setWelcomeBonusVisibility(false);
        setBlockVisibility(nodes.chipPanel, false);
      }
    }).catch(function(err){
      var msg = err && err.message ? String(err.message) : t('signInError', 'Could not load your session. Please try again.');
      setStatus(msg, 'error');
    });

    if (auth.onAuthChange){
      auth.onAuthChange(function(event, user){
        authRevision += 1;
        if (event === 'PASSWORD_RECOVERY'){
          showPasswordRecovery();
          return;
        }
        renderUser(user);
        if (user){
          setStatus(t('signedIn', 'Signed in.'), 'success', 'auth');
          loadChips();
          refreshWelcomeBonus(user);
        } else {
          var googleError = auth.getAuthCallbackError && auth.getAuthCallbackError();
          if (!signupConfirmationPending) setStatus(googleError ? googleErrorMessage(googleError) : t('signedOutNotice', 'You have been signed out.'), googleError ? 'error' : 'info');
          clearChips();
          setWelcomeBonusVisibility(false);
          setBlockVisibility(nodes.chipPanel, false);
        }
      });
    }
  }

  var privacyPhotoRenderTimer = null;
  var pendingPhotoIntent = null;
  function readPrivacyPhotoIntent(){
    try {
      if (!window.location || !window.location.search || typeof URLSearchParams !== 'function') return null;
      var value = new URLSearchParams(window.location.search).get('photo');
      return value === 'grant' || value === 'withdraw' ? value : null;
    } catch (_err){
      return null;
    }
  }

  function clearPrivacyPhotoIntent(){
    try {
      if (!window.history || typeof window.history.replaceState !== 'function' || !window.location) return;
      var params = typeof URLSearchParams === 'function' ? new URLSearchParams(window.location.search || '') : null;
      if (!params || !params.has('photo')) return;
      params.delete('photo');
      var qs = params.toString();
      var nextUrl = (window.location.pathname || '/account.html') + (qs ? '?' + qs : '') + (window.location.hash || '');
      window.history.replaceState(null, '', nextUrl);
    } catch (_err){}
  }

  function handlePrivacyPhotoIntent(){
    if (!pendingPhotoIntent) return;
    var api = window.ProfileGooglePhoto;
    if (!api || typeof api.getStatus !== 'function') return;
    var info = api.getStatus();
    if (!info || info.phase !== 'ready') return;
    var intent = pendingPhotoIntent;
    pendingPhotoIntent = null;
    renderPrivacyPhotoRow();
    var granted = !!(info.status && info.status.consent && info.status.consent.decision === 'granted');
    if (intent === 'grant') {
      if (!granted) {
        var grantAction = doc.getElementById('privacyPhotoGrant');
        if (grantAction && typeof grantAction.focus === 'function') {
          if (typeof grantAction.scrollIntoView === 'function') grantAction.scrollIntoView({ block: 'center' });
          grantAction.focus({ preventScroll: true });
        }
      }
    } else if (intent === 'withdraw') {
      if (granted) {
        var withdrawBtn = doc.getElementById('googlePhotoWithdraw');
        if (withdrawBtn && typeof withdrawBtn.click === 'function') withdrawBtn.click();
      }
    }
    clearPrivacyPhotoIntent();
  }

  function schedulePrivacyPhotoRender(){
    if (privacyPhotoRenderTimer) return;
    privacyPhotoRenderTimer = setTimeout(function(){
      privacyPhotoRenderTimer = null;
      renderPrivacyPhotoRow();
      handlePrivacyPhotoIntent();
    }, 0);
  }

  function photoNoticeKey(statusObj){
    return statusObj && statusObj.noticeVersion === '2026-11-21-g4' ? 'googlePhotoConsentG4' : 'googlePhotoConsent';
  }

  function renderPrivacyPhotoRow(){
    var host = nodes.privacyRowPhoto;
    if (!host) return;
    var api = window.ProfileGooglePhoto;
    if (!api || typeof api.getStatus !== 'function') {
      host.hidden = true;
      host.textContent = '';
      return;
    }
    var info = api.getStatus();
    if (!info) {
      host.hidden = true;
      host.textContent = '';
      return;
    }
    host.textContent = '';

    function buildHeader(stateText, controlEl, titleText){
      var head = doc.createElement('div');
      head.className = 'account-privacy__head';
      var copy = doc.createElement('div');
      copy.className = 'account-privacy__copy';
      var title = doc.createElement('div');
      title.className = 'account-privacy__title';
      title.textContent = titleText || t('privacyRowPhoto', 'Google profile photo');
      var state = doc.createElement('p');
      state.className = 'account-privacy__state';
      state.textContent = stateText;
      copy.appendChild(title);
      copy.appendChild(state);
      head.appendChild(copy);
      if (controlEl) head.appendChild(controlEl);
      host.appendChild(head);
      return { head: head, copy: copy, title: title, state: state };
    }

    if (info.phase === 'loading') {
      host.hidden = false;
      buildHeader(t('privacyStateChecking', 'Checking…'));
      return;
    }

    if (info.phase === 'error') {
      host.hidden = false;
      var retryBtn = doc.createElement('button');
      retryBtn.type = 'button';
      retryBtn.id = 'privacyPhotoRetry';
      retryBtn.className = 'btn sm gh';
      retryBtn.textContent = t('privacyRetry', 'Retry');
      retryBtn.addEventListener('click', function(){
        if (typeof api.load === 'function') api.load();
      });
      buildHeader(t('privacyStateUnavailable', 'Unavailable'), retryBtn);
      return;
    }

    if (info.phase === 'signedOut' && info.pending && info.pending.decision === 'granted') {
      host.hidden = false;
      var clearBtn = doc.createElement('button');
      clearBtn.type = 'button';
      clearBtn.id = 'privacyPhotoWithdrawPending';
      clearBtn.className = 'btn sm gh';
      clearBtn.textContent = t('privacyWithdraw', 'Stop using');
      clearBtn.addEventListener('click', function(){
        clearBtn.disabled = true;
        if (typeof api.setPending === 'function') {
          Promise.resolve(api.setPending(null)).catch(function(){ clearBtn.disabled = false; });
        }
      });
      buildHeader(t('privacyStatePendingSignIn', 'On after Google sign-in'), clearBtn);
      return;
    }

    if (info.phase === 'signedOut') {
      if (!info.status || info.status.importEnabled !== true || !info.status.noticeVersion) {
        host.hidden = true;
        return;
      }
      host.hidden = false;
      var guestSwitch = doc.createElement('input');
      guestSwitch.type = 'checkbox';
      guestSwitch.id = 'privacyPhotoGuestSwitch';
      guestSwitch.className = 'account-privacy__toggle';
      guestSwitch.checked = false;
      guestSwitch.setAttribute('aria-label', t('privacyRowPhoto', 'Google profile photo'));
      var header4 = buildHeader(t('privacyStateOff', 'Off'), guestSwitch);
      var notice4 = doc.createElement('p');
      notice4.className = 'account-note sub';
      notice4.id = 'privacyPhotoNotice';
      var key4 = photoNoticeKey(info.status);
      notice4.textContent = t(key4, key4 === 'googlePhotoConsentG4'
        ? 'I agree to use my Google photo as my avatar in the web profile, leaderboard and Poker tables, visible to signed-in Arcade Hub users including spectators who have not joined. Arcade Hub stores a private copy. A short-lived download link may be shared while it works. I can withdraw consent to stop new links, but already displayed photos may remain until the next check and saved copies cannot be recalled.'
        : 'I agree that Arcade Hub copies my current Google profile photo once and shows it as my avatar to signed-in players. Our copy stays in private Storage; access links expire after 60 seconds. Anyone with a valid link can view or save the image. This is voluntary and I can withdraw at any time; copies already saved by others cannot be recalled.');
      header4.copy.appendChild(notice4);
      guestSwitch.setAttribute('aria-describedby', 'privacyPhotoNotice');
      guestSwitch.addEventListener('change', function(){
        guestSwitch.disabled = true;
        var nextDecision = guestSwitch.checked ? 'granted' : 'declined';
        if (typeof api.setPending === 'function') {
          Promise.resolve(api.setPending(nextDecision)).catch(function(){
            guestSwitch.checked = false;
            guestSwitch.disabled = false;
          });
        }
      });
      return;
    }

    if (!info.status || (!info.status.copyStored && info.status.importEnabled === false)) {
      host.hidden = true;
      return;
    }

    var activeProv = typeof api.getActiveProvider === 'function' ? api.getActiveProvider() : (info.activeProvider || 'google');
    var signedInTitle = activeProv === 'facebook'
      ? t('facebookPhotoTitle', 'Facebook profile photo')
      : t('privacyRowPhoto', 'Google profile photo');

    if (info.status.consent && info.status.consent.decision === 'granted') {
      host.hidden = false;
      var withdrawBtn = doc.createElement('button');
      withdrawBtn.type = 'button';
      withdrawBtn.id = 'privacyPhotoWithdraw';
      withdrawBtn.className = 'btn sm gh';
      withdrawBtn.textContent = t('privacyWithdraw', 'Stop using');
      withdrawBtn.addEventListener('click', function(){
        var legacyWithdraw = doc.getElementById('googlePhotoWithdraw');
        if (legacyWithdraw) legacyWithdraw.click();
      });
      buildHeader(t('privacyStateOn', 'On'), withdrawBtn, signedInTitle);
      return;
    }

    if (info.status.copyStored === true) {
      host.hidden = false;
      buildHeader(t('privacyStateDeletionPending', 'Deletion pending'), null, signedInTitle);
      return;
    }

    if (info.status.importEnabled !== true) {
      host.hidden = true;
      return;
    }

    var fbLinked = !!(typeof api.canOfferFacebook === 'function' && api.canOfferFacebook());
    if (info.status.googleLinked !== true && !fbLinked) {
      host.hidden = false;
      buildHeader(t('privacyStateSignIn', 'Sign in with Google to use'));
      return;
    }

    host.hidden = false;
    var grantSwitch = doc.createElement('input');
    grantSwitch.type = 'checkbox';
    grantSwitch.id = 'privacyPhotoGrant';
    grantSwitch.className = 'account-privacy__toggle';
    grantSwitch.checked = false;
    grantSwitch.setAttribute('aria-label', signedInTitle);
    var header8 = buildHeader(t('privacyStateOff', 'Off'), grantSwitch, signedInTitle);
    var notice8 = doc.createElement('p');
    notice8.className = 'account-note sub';
    notice8.id = 'privacyPhotoNotice';
    if (activeProv === 'facebook') {
      notice8.textContent = t('facebookPhotoConsentF1',
        'I agree to use my Facebook photo as my avatar in the web profile, leaderboard and Poker tables, visible to signed-in Arcade Hub users including spectators who have not joined. Arcade Hub stores a private copy. A short-lived download link may be shared while it works. I can withdraw consent to stop new links, but already displayed photos may remain until the next check and saved copies cannot be recalled.');
    } else {
      var key8 = photoNoticeKey(info.status);
      notice8.textContent = t(key8, key8 === 'googlePhotoConsentG4'
        ? 'I agree to use my Google photo as my avatar in the web profile, leaderboard and Poker tables, visible to signed-in Arcade Hub users including spectators who have not joined. Arcade Hub stores a private copy. A short-lived download link may be shared while it works. I can withdraw consent to stop new links, but already displayed photos may remain until the next check and saved copies cannot be recalled.'
        : 'I agree that Arcade Hub copies my current Google profile photo once and shows it as my avatar to signed-in players. Our copy stays in private Storage; access links expire after 60 seconds. Anyone with a valid link can view or save the image. This is voluntary and I can withdraw at any time; copies already saved by others cannot be recalled.');
    }
    header8.copy.appendChild(notice8);
    grantSwitch.setAttribute('aria-describedby', 'privacyPhotoNotice');
    if (info.lastError) {
      var errEl = doc.createElement('p');
      errEl.className = 'account-note sub account-privacy__error';
      errEl.setAttribute('role', 'alert');
      errEl.textContent = typeof api.errorText === 'function'
        ? api.errorText(info.lastError)
        : t('googlePhotoError', 'Something went wrong. Your avatar was not changed.');
      header8.copy.appendChild(errEl);
    }
    grantSwitch.addEventListener('change', function(){
      if (!grantSwitch.checked) return;
      grantSwitch.disabled = true;
      if (typeof api.requestImport === 'function') {
        Promise.resolve(api.requestImport()).catch(function(){}).then(function(){
          schedulePrivacyPhotoRender();
        });
      }
    });
  }

  function renderPrivacyAnalyticsRow(){
    var host = nodes.privacyRowAnalytics;
    if (!host) return;
    var api = window.ArcadeConsent;
    if (!api || typeof api.showManager !== 'function') {
      host.hidden = true;
      host.textContent = '';
      return;
    }
    host.hidden = false;
    host.textContent = '';
    var head = doc.createElement('div');
    head.className = 'account-privacy__head';
    var copy = doc.createElement('div');
    copy.className = 'account-privacy__copy';
    var title = doc.createElement('div');
    title.className = 'account-privacy__title';
    title.textContent = t('privacyRowAnalytics', 'Website analytics');
    copy.appendChild(title);
    try {
      if (window.klaro && window.klaroConfig && typeof window.klaro.getManager === 'function') {
        var analyticsGranted = window.klaro.getManager(window.klaroConfig).getConsent('googleAnalytics');
        if (typeof analyticsGranted === 'boolean') {
          var state = doc.createElement('p');
          state.className = 'account-privacy__state';
          state.textContent = analyticsGranted ? t('privacyStateOn', 'On') : t('privacyStateOff', 'Off');
          copy.appendChild(state);
        }
      }
    } catch (_err){}
    var btn = doc.createElement('button');
    btn.type = 'button';
    btn.id = 'privacyAnalyticsManage';
    btn.className = 'btn sm gh';
    btn.textContent = t('privacyAnalyticsOpen', 'Manage analytics');
    btn.addEventListener('click', function(){
      if (window.ArcadeConsent && typeof window.ArcadeConsent.showManager === 'function') {
        window.ArcadeConsent.showManager();
      }
    });
    head.appendChild(copy);
    head.appendChild(btn);
    host.appendChild(head);
  }

  function supporterInviteContext(){
    var id = currentUser && currentUser.id;
    var tables = accountPokerProjection && accountPokerProjection.tables;
    return { id: id, profile: publicProfile, atRest: !!(id && publicProfile && nodes.account && !nodes.account.hidden &&
      pokerLoadState === 'success' && Array.isArray(tables) && !tables.length &&
      !passwordRecoveryActive && !pendingPhotoIntent && window.ArcadeTerms && window.ArcadeTerms.isReady(id) &&
      !doc.querySelector('.arcade-terms-prompt:not([hidden])')) };
  }

  function init(){
    auth = (typeof window !== 'undefined' && window.SupabaseAuth) ? window.SupabaseAuth : null;
    selectNodes();
    pendingPhotoIntent = readPrivacyPhotoIntent();
    nodes.profileLayout = setupProfileLayout();
    if (window.SupporterShop) window.SupporterShop.bind(doc.getElementById('getSupporterBadges'), supporterInviteContext);
    try { window.sessionStorage.removeItem('arcade:account-deletion-status'); } catch (_err){}
    setWelcomeBonusVisibility(false);
    wireEvents();
    window.addEventListener('hashchange', function(){ deletionLinkFocused = false; focusDeletionLink(); });
    window.addEventListener('arcadeConsentChanged', renderPrivacyAnalyticsRow);
    hydrateUser();
    window.PokerReferrals?.mount();

    doc.addEventListener('chips:tx-complete', function(){ loadChips(true); });
    doc.addEventListener('xmas:claim-egg', function(){ triggerXmasEggClaim(); });
    doc.addEventListener('profile:welcome-pending', function(event){
      var detail = event && event.detail;
      if (!currentUser || !detail || !detail.userId || getUserKey(currentUser) !== detail.userId) return;
      welcomeOnboardingPending = !!detail.pending;
      if (welcomeOnboardingPending){
        setWelcomeBonusVisibility(true);
        if (nodes.bonusCampaignList) nodes.bonusCampaignList.innerHTML = '';
        setWelcomeBonusStatus(t('welcomeBonusPending', 'Checking your Welcome Bonus…'), 'info');
      } else if (!welcomeRecoveryPending){
        var seq = welcomeAcceptedSeq;
        var expectedUserKey = getUserKey(currentUser);
        setWelcomeBonusVisibility(false);
        Promise.resolve().then(function(){
          if (seq === welcomeAcceptedSeq && !welcomeOnboardingPending && !welcomeRecoveryPending && currentUser && getUserKey(currentUser) === expectedUserKey){
            refreshWelcomeBonus(currentUser);
          }
        });
      }
    });
    doc.addEventListener('profile:terms-accepted', async function(event){
      var detail = event && event.detail;
      if (!currentUser || !detail || !detail.userId || getUserKey(currentUser) !== detail.userId) return;
      welcomeAcceptedSeq += 1;
      var user = currentUser;
      var userKey = getUserKey(user);
      var generation = publicProfileGeneration;
      var welcome = detail.welcome && typeof detail.welcome === 'object' ? detail.welcome : { outcome: 'not_eligible' };
      welcomeOnboardingPending = false;
      if (welcome.outcome === 'granted' && Number.isSafeInteger(welcome.amount) && welcome.amount > 0){
        welcomeRecoveryPending = false;
        setWelcomeBonusVisibility(false);
        setWelcomeBonusStatus('', '');
        if (claimWelcomeConfirmedOnce(userKey)){
          setStatus(tf('welcomeBonusAutoGranted', { amount: formatBonusAmount(welcome.amount) }, 'Welcome Bonus: +{amount} CH added to your account.'), 'success');
        }
        loadChips(true, Number.isSafeInteger(welcome.balance) && welcome.balance >= 0 ? { balance: welcome.balance } : undefined);
        await refreshWelcomeBonus(user);
        return;
      }
      if (welcome.outcome === 'pending_recovery' || welcome.outcome === 'unknown'){
        welcomeRecoveryPending = true;
        var payload = await refreshWelcomeBonus(user);
        if (generation !== publicProfileGeneration || getUserKey(currentUser) !== userKey) return;
        var items = payload && Array.isArray(payload.items) ? payload.items : [];
        if (!items.some(isWelcomeCampaignItem)){
          welcomeRecoveryPending = false;
          loadChips(true);
        }
        return;
      }
      welcomeRecoveryPending = false;
      await refreshWelcomeBonus(user);
      if (generation === publicProfileGeneration && getUserKey(currentUser) === userKey && welcome.outcome === 'already_claimed'){
        loadChips(true);
      }
    });
    doc.addEventListener('profile:terms-status', renderAvatarGallery);
    if (window.SupporterShop) doc.addEventListener('profile:terms-status', window.SupporterShop.considerInvite);
    doc.addEventListener('profile:photo-status', renderAvatarGallery);
    doc.addEventListener('profile:photo-status', schedulePrivacyPhotoRender);
    doc.addEventListener('profile:updated', function(event){ renderUpdatedProfile(event && event.detail ? event.detail : null); });
    doc.addEventListener('langchange', function(){
      if(publicProfile)renderAvatarGallery();
      setWelcomeBonusVisibility(nodes.welcomeBonusPanel && !nodes.welcomeBonusPanel.hidden);
      if (currentUser){ refreshWelcomeBonus(currentUser); }
      if (accountPokerProjection !== undefined) renderPokerState(accountPokerProjection);
      queueLedgerRender();
      if (deletionReceivedOwnerId) setStatus(deletionReceivedMessage(), 'success');
      renderPrivacyPhotoRow();
      renderPrivacyAnalyticsRow();
    });
    renderPrivacyPhotoRow();
    renderPrivacyAnalyticsRow();
    if (pendingPhotoIntent) setTimeout(handlePrivacyPhotoIntent, 0);
  }

  if (doc.readyState === 'loading'){
    doc.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();

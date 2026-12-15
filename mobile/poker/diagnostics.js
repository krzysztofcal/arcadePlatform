(function(window){
  'use strict';
  if (window.location.origin !== 'https://localhost') return;
  window.PokerAnalyticsAllowed = false;
  var busy = false;
  var PROMPT_SESSION_KEY = 'mobilePokerDiagnosticsPrompted';
  var CONSENT_SCREEN_KEY = 'arcade.consentScreen.v1';
  var PHOTO_CONSENT_KEY = 'arcade.photoConsent.v1';
  var PHOTO_ENDPOINT = '/.netlify/functions/profile-google-photo';
  var G4_NOTICE_VERSION = '2026-11-21-g4';
  var G4_SCOPE = 'web-leaderboard-poker-signed-in';
  var FALLBACK_TEXT = {
    diagnosticsPromptTitle: { en: 'Crash and error reports', pl: 'Raporty o awariach i błędach' },
    diagnosticsPromptBody: {
      en: 'Help improve Arcade Poker by sending crash and error reports. Reports include device model, Android version, app version, stack trace and a random installation ID. They do not include your email, account ID or message content. You can change this anytime in Account.',
      pl: 'Pomóż ulepszać Arcade Poker, wysyłając raporty o awariach i błędach. Raporty zawierają model urządzenia, wersję Androida, wersję aplikacji, ślad stosu oraz losowy identyfikator instalacji. Nie zawierają adresu e-mail, identyfikatora konta ani treści wiadomości. Możesz to zmienić w dowolnym momencie w Koncie.'
    },
    pokerAnalyticsTitle: { en: 'App analytics', pl: 'Analityka aplikacji' },
    pokerAnalyticsBody: {
      en: 'Google Analytics for Firebase measures app use, including table joins, folds and replays. It receives a random app ID, device data and approximate location, and may record Google Play purchases. Our events exclude cards, chip amounts and account IDs.',
      pl: 'Google Analytics dla Firebase mierzy m.in. wejścia do gry, pasowanie i powtórki. Otrzymuje losowy identyfikator aplikacji, dane urządzenia i przybliżoną lokalizację. Może rejestrować zakupy w Google Play. Nasze zdarzenia nie zawierają kart, kwot w żetonach ani ID konta.'
    },
    diagnosticsPrivacyLink: { en: 'Privacy Policy', pl: 'Polityka prywatności' },
    diagnosticsConsentAgree: { en: 'I agree', pl: 'Zgadzam się' },
    diagnosticsConsentDecline: { en: 'No, thanks', pl: 'Nie, dziękuję' },
    diagnosticsGrantFailed: { en: 'Could not enable crash reports. Try again.', pl: 'Nie udało się włączyć raportów o awariach. Spróbuj ponownie.' },
    diagnosticsChoiceSaveFailed: { en: 'Could not save your choice. Try again.', pl: 'Nie udało się zapisać wyboru. Spróbuj ponownie.' },
    diagnosticsPromptClose: { en: 'Close', pl: 'Zamknij' },
    diagnosticsAccountTitle: { en: 'Crash reports', pl: 'Raporty o awariach' },
    diagnosticsAccountDesc: {
      en: 'Send crash and error reports (device model, Android version, app version, stack trace and a random installation ID; no email, account ID or message content).',
      pl: 'Wysyłaj raporty o awariach i błędach (model urządzenia, wersja Androida, wersja aplikacji, ślad stosu i losowy identyfikator instalacji; bez e-maila, ID konta ani treści wiadomości).'
    },
    diagnosticsSaveFailedNote: { en: 'Crash reports are off, but saving your choice failed.', pl: 'Raporty o awariach są wyłączone, ale nie udało się zapisać wyboru.' },
    diagnosticsWithdrawDialogTitle: { en: 'Turn off reports?', pl: 'Wyłączyć raporty?' },
    diagnosticsWithdrawDialogBody: { en: 'The app will restart.', pl: 'Aplikacja uruchomi się ponownie.' },
    diagnosticsWithdrawConfirm: { en: 'Turn off', pl: 'Wyłącz' },
    diagnosticsProgressTitle: { en: 'Turning off reports…', pl: 'Wyłączanie raportów…' },
    diagnosticsProgressNote: { en: 'The app will restart shortly.', pl: 'Aplikacja za chwilę uruchomi się ponownie.' },
    cancel: { en: 'Cancel', pl: 'Anuluj' },
    consentScreenTitle: { en: 'Privacy choices', pl: 'Twoje zgody na prywatność' },
    consentScreenIntro: { en: 'Choose which optional features you want to allow. You can change these anytime in Account.', pl: 'Wybierz opcjonalne funkcje, na które wyrażasz zgodę. Możesz to zmienić w dowolnym momencie w Koncie.' },
    consentAcceptAll: { en: 'Accept all', pl: 'Akceptuj wszystko' },
    consentRejectAll: { en: 'Reject all', pl: 'Odrzuć wszystko' },
    consentSave: { en: 'Save choices', pl: 'Zapisz wybory' },
    consentPhotoRowTitle: { en: 'Google profile photo', pl: 'Zdjęcie profilowe Google' },
    consentPhotoAtSignIn: { en: 'Your Google photo will be imported at your next Google sign-in.', pl: 'Twoje zdjęcie Google zostanie zaimportowane przy następnym logowaniu przez Google.' },
    googlePhotoConsent: { en: 'I agree that Arcade Hub copies my current Google profile photo once and shows it as my avatar to signed-in players. Our copy stays in private Storage; access links expire after 60 seconds. Anyone with a valid link can view or save the image. This is voluntary and I can withdraw at any time; copies already saved by others cannot be recalled.', pl: 'Zgadzam się, aby Arcade Hub jednorazowo skopiował moje aktualne zdjęcie profilowe Google i wyświetlał je jako mój awatar zalogowanym graczom. Nasza kopia pozostaje w prywatnym Storage; linki dostępu wygasają po 60 sekundach. Posiadacz ważnego linku może obejrzeć lub zapisać obraz. Zgoda jest dobrowolna i mogę ją wycofać w dowolnym momencie; nie można wycofać kopii już zapisanych przez inne osoby.' },
    googlePhotoConsentG4: { en: 'I agree to use my Google photo as my avatar in the web profile, leaderboard and Poker tables, visible to signed-in Arcade Hub users including spectators who have not joined. Arcade Hub stores a private copy. A short-lived download link may be shared while it works. I can withdraw consent to stop new links, but already displayed photos may remain until the next check and saved copies cannot be recalled.', pl: 'Zgadzam się na używanie mojego zdjęcia Google jako awatara w profilu WWW, rankingu i przy stołach Poker. Zdjęcie mogą zobaczyć zalogowani użytkownicy Arcade Hub, także obserwatorzy bez zajmowania miejsca. Arcade Hub przechowuje prywatną kopię. Krótkotrwały link do pobrania można przekazać, dopóki działa. Mogę wycofać zgodę, aby zatrzymać nowe linki. Wyświetlane zdjęcie może pozostać widoczne do kolejnego sprawdzenia, a zapisanych kopii nie można odzyskać.' }
  };

  function pluginBridge(){
    var capacitor = window.Capacitor;
    return capacitor && capacitor.Plugins && capacitor.Plugins.PokerDiagnostics;
  }

  function report(code, stage, file, line){
    if (busy) return;
    var bridge = pluginBridge();
    if (!bridge) return;
    var payload = { code: code, stage: stage };
    if (file) payload.js_file = file;
    if (Number.isInteger(line) && line >= 1 && line <= 999999) payload.js_line = line;
    busy = true;
    try {
      Promise.resolve(bridge.report(payload)).catch(function(){});
    } catch (_err){
      // Bridge failures must not surface as application errors.
    } finally {
      busy = false;
    }
  }

  var stage = window.location.pathname === '/poker/offline/play.html' ? 'offline' : 'window';
  window.MobilePokerDiagnostics = { report: function(code, category){ report(code, category); } };

  /* STAGE_QA_START */
  function callQa(method, payload){
    var bridge = pluginBridge();
    if (!bridge || typeof bridge[method] !== 'function') {
      return Promise.reject(new Error('Native plugin bridge unavailable'));
    }
    return Promise.resolve(payload === undefined ? bridge[method]() : bridge[method](payload));
  }
  function attachQa(){
    try {
      var security = window.MobilePokerSecurity;
      var config = window.MOBILE_POKER_CONFIG;
      if (!security || !config || security.bind(config).channel !== 'stage') return;
      window.PokerDiagnosticsQa = {
        setConsent: function(granted){
          var payload = (granted && typeof granted === 'object') ? granted : { granted: granted };
          return callQa('setConsent', payload);
        },
        getConsent: function(){
          return callQa('getConsent');
        },
        setFault: function(fault, enabled){
          return callQa('setQaFault', { fault: fault, enabled: enabled === undefined ? true : !!enabled });
        },
        clearFaults: function(){
          return callQa('setQaFault', { fault: 'clear', enabled: false });
        },
        setRunMarker: function(marker){
          var payload = (marker && typeof marker === 'object') ? marker : { marker: marker };
          return callQa('setRunMarker', payload);
        }
      };
    } catch (_err){
      // Stage QA hook remains absent when config or security binding is unavailable.
    }
  }
  attachQa();
  if (window.document && window.document.addEventListener) {
    window.document.addEventListener('DOMContentLoaded', attachQa);
  }
  /* STAGE_QA_END */

  window.addEventListener('error', function(event){
    if (!event.filename) return;
    var source;
    try { source = new URL(event.filename); } catch (_err){ return; }
    if (source.origin !== 'https://localhost') return;
    var file = source.pathname.slice(source.pathname.lastIndexOf('/') + 1);
    report('js_uncaught', stage, /^[a-z0-9_.-]{1,40}\.js$/.test(file) ? file : null, event.lineno);
  });
  window.addEventListener('unhandledrejection', function(){
    report('js_unhandled_rejection', stage);
  });

  if (!window.document || typeof window.document.createElement !== 'function' || typeof window.document.addEventListener !== 'function') {
    return;
  }

  var doc = window.document;
  var promptedFallback = false;
  var consentUiStarted = false;
  var langRefreshers = [];

  function detectLang(){
    try {
      if (window.I18N && typeof window.I18N.getLang === 'function' && doc.documentElement && (doc.documentElement.lang === 'pl' || doc.documentElement.lang === 'en')) {
        return window.I18N.getLang();
      }
    } catch (_err){}
    try {
      var search = window.location && window.location.search;
      if (search && typeof URLSearchParams === 'function') {
        var param = new URLSearchParams(search).get('lang');
        if (param === 'pl' || param === 'en') return param;
      }
    } catch (_err){}
    try {
      if (window.localStorage) {
        var ls = window.localStorage.getItem('lang');
        if (ls === 'pl' || ls === 'en') return ls;
      }
    } catch (_err){}
    var nav = (window.navigator && window.navigator.language ? window.navigator.language : 'en').toLowerCase();
    return nav.indexOf('pl') === 0 ? 'pl' : 'en';
  }

  function tr(key){
    try {
      if (window.I18N && typeof window.I18N.t === 'function') {
        var translated = window.I18N.t(key);
        if (translated) return translated;
      }
    } catch (_err){}
    var entry = FALLBACK_TEXT[key];
    if (!entry) return key;
    return entry[detectLang()] || entry.en || key;
  }

  function privacyHref(){
    return detectLang() === 'pl' ? '/legal/privacy.pl.html' : '/legal/privacy.en.html';
  }

  function wasPrompted(){
    if (promptedFallback) return true;
    try {
      return !!(window.sessionStorage && window.sessionStorage.getItem(PROMPT_SESSION_KEY) === '1');
    } catch (_err){
      return promptedFallback;
    }
  }

  function markPrompted(){
    promptedFallback = true;
    try {
      if (window.sessionStorage) window.sessionStorage.setItem(PROMPT_SESSION_KEY, '1');
    } catch (_err){}
  }

  function refreshLanguage(){
    for (var i = 0; i < langRefreshers.length; i++) {
      try { langRefreshers[i](); } catch (_err){}
    }
  }

  function wireModalTrap(dialog, firstEl, lastEl, onCancel){
    dialog.addEventListener('cancel', function(event){
      if (onCancel) onCancel(event);
    });
    dialog.addEventListener('click', function(event){
      if (event.target === dialog && onCancel) onCancel(event);
    });
    dialog.addEventListener('keydown', function(event){
      if (event.key === 'Escape'){
        if (onCancel) onCancel(event);
        return;
      }
      if (event.key !== 'Tab' || !firstEl || !lastEl) return;
      if (event.shiftKey && doc.activeElement === firstEl){
        event.preventDefault();
        lastEl.focus();
      } else if (!event.shiftKey && doc.activeElement === lastEl){
        event.preventDefault();
        firstEl.focus();
      }
    });
  }

  function waitForLaunchOverlay(done){
    var launch = doc.getElementById('pokerLaunch');
    if (!launch || launch.hidden) {
      done();
      return;
    }
    var finished = false;
    var observer = null;
    var timer = null;
    function finish(){
      if (finished) return;
      finished = true;
      if (observer) { try { observer.disconnect(); } catch (_err){} }
      if (timer) window.clearTimeout(timer);
      done();
    }
    if (typeof MutationObserver === 'function') {
      observer = new MutationObserver(function(){
        if (launch.hidden) finish();
      });
      observer.observe(launch, { attributes: true, attributeFilter: ['hidden'] });
    }
    if (typeof window.setTimeout === 'function') {
      timer = window.setTimeout(finish, 1200);
    } else {
      finish();
    }
  }

  function readLocalStorage(key){
    try {
      return window.localStorage ? window.localStorage.getItem(key) : null;
    } catch (_err){
      return null;
    }
  }

  function writeLocalStorage(key, value){
    try {
      if (window.localStorage) window.localStorage.setItem(key, String(value));
    } catch (_err){}
  }

  function readPendingPhotoChoice(){
    var raw = readLocalStorage(PHOTO_CONSENT_KEY);
    if (!raw) return null;
    try {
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

  function writePendingPhotoChoice(decision, noticeVersion, scope){
    var payload = { decision: decision, noticeVersion: noticeVersion };
    if (scope) payload.scope = scope;
    var existing = readPendingPhotoChoice();
    if (existing && existing.decision === payload.decision && existing.noticeVersion === payload.noticeVersion && existing.scope === payload.scope) {
      return;
    }
    writeLocalStorage(PHOTO_CONSENT_KEY, JSON.stringify(payload));
  }

  function loadPhotoNotice(){
    try {
      if (!window.ArcadeApi || typeof window.ArcadeApi.url !== 'function') return Promise.resolve(null);
      var fetchFn = typeof window.fetch === 'function' ? window.fetch : (typeof fetch === 'function' ? fetch : null);
      if (!fetchFn) return Promise.resolve(null);
      var url = window.ArcadeApi.url(PHOTO_ENDPOINT);
      if (!url) return Promise.resolve(null);
      var sb = window.supabaseClient || (window.SupabaseAuth && typeof window.SupabaseAuth.getClient === 'function' ? window.SupabaseAuth.getClient() : null);
      var sessionPromise = (sb && sb.auth && typeof sb.auth.getSession === 'function')
        ? Promise.resolve(sb.auth.getSession())
        : Promise.resolve(null);
      return sessionPromise.then(function(res){
        var session = res && res.data ? res.data.session : null;
        var token = session && typeof session.access_token === 'string' && session.access_token ? session.access_token : null;
        var signedIn = !!token;
        var setTimer = typeof window.setTimeout === 'function' ? window.setTimeout : (typeof setTimeout === 'function' ? setTimeout : null);
        var clearTimer = typeof window.clearTimeout === 'function' ? window.clearTimeout : (typeof clearTimeout === 'function' ? clearTimeout : null);
        var controller = typeof AbortController === 'function' ? new AbortController() : null;
        var timer = controller && setTimer ? setTimer(function(){ controller.abort(); }, 3000) : null;
        var opts = {
          method: 'GET',
          headers: signedIn ? { Authorization: 'Bearer ' + token } : {},
          credentials: 'omit'
        };
        if (controller) opts.signal = controller.signal;
        return Promise.resolve(fetchFn(url, opts)).then(function(response){
          if (!response || response.status !== 200) return null;
          return Promise.resolve(response.json()).then(function(data){
            if (!data || typeof data !== 'object' || typeof data.noticeVersion !== 'string' || !data.noticeVersion) return null;
            var scope = typeof data.scope === 'string' && data.scope
              ? data.scope
              : (data.noticeVersion === G4_NOTICE_VERSION ? G4_SCOPE : undefined);
            if (signedIn) {
              var granted = !!(data.consent && data.consent.decision === 'granted');
              if (!((data.importEnabled === true && data.googleLinked === true) || granted)) return null;
              return { signedIn: true, granted: granted, noticeVersion: data.noticeVersion, scope: scope };
            }
            if (data.importEnabled !== true) return null;
            return { signedIn: false, granted: false, noticeVersion: data.noticeVersion, scope: scope };
          }, function(){ return null; });
        }, function(){ return null; }).then(function(result){
          if (timer !== null && clearTimer) clearTimer(timer);
          return result;
        });
      }).catch(function(){ return null; });
    } catch (_err){
      return Promise.resolve(null);
    }
  }

  function consentSwitch(host, id, titleKey, bodyKey, granted){
    var row = doc.createElement('div');
    row.id = id + 'Row';
    row.className = 'consent-screen__row';
    var head = doc.createElement('div');
    head.className = 'consent-screen__row-head';
    var label = doc.createElement('label');
    label.id = id + 'Title';
    label.className = 'consent-screen__row-title';
    label.setAttribute('for', id);
    var toggle = doc.createElement('input');
    toggle.type = 'checkbox';
    toggle.id = id;
    toggle.className = 'consent-screen__switch';
    toggle.checked = granted;
    var description = doc.createElement('p');
    description.id = id + 'Body';
    description.className = 'sub';
    toggle.setAttribute('aria-describedby', description.id);
    head.appendChild(label);
    head.appendChild(toggle);
    row.appendChild(head);
    row.appendChild(description);
    host.appendChild(row);
    function updateTexts(){
      label.textContent = tr(titleKey);
      description.textContent = tr(bodyKey);
    }
    langRefreshers.push(updateTexts);
    updateTexts();
    return toggle;
  }

  function saveAnalytics(analytics, granted){
    window.PokerAnalyticsAllowed = false;
    return Promise.resolve().then(function(){
      return analytics.bridge.setConsent({ granted: granted });
    }).then(function(result){
      if (!result || result.granted !== granted || result.state !== (granted ? 'granted' : 'denied')) throw new Error('analytics_save_failed');
      analytics.granted = granted;
      window.PokerAnalyticsAllowed = granted;
    });
  }

  function mountAnalyticsSetting(analytics){
    // The web analytics row is rebuilt by account-page.js. Keep native controls together.
    var host = doc.getElementById('privacyRowCrash') || doc.getElementById('accountMore');
    if (!host) return;
    var toggle = consentSwitch(host, 'consentAnalytics', 'pokerAnalyticsTitle', 'pokerAnalyticsBody', analytics.granted);
    host.hidden = false;
    var note = doc.createElement('p');
    note.className = 'account-note sub diagnostics-account-setting__note';
    note.setAttribute('role', 'alert');
    note.hidden = true;
    host.appendChild(note);
    toggle.addEventListener('change', function(){
      toggle.disabled = true;
      note.hidden = true;
      saveAnalytics(analytics, toggle.checked).catch(function(){
        toggle.checked = analytics.granted;
        note.textContent = tr('diagnosticsChoiceSaveFailed');
        note.hidden = false;
      }).then(function(){ toggle.disabled = false; });
    });
  }

  function showConsentScreen(bridge, rows){
    // Mark the prompt as handled only on an explicit choice or dismissal. Opening the Privacy
    // link leaves the page; the prompt must return on the next lobby load while unfinished.
    if (doc.getElementById('diagnosticsConsentDialog') || wasPrompted()) return;
    if (!rows || (!rows.crash && !rows.photo && !rows.analytics)) return;

    var dialog = doc.createElement('dialog');
    dialog.id = 'diagnosticsConsentDialog';
    dialog.className = 'account-delete-dialog diagnostics-consent-dialog consent-screen';
    dialog.setAttribute('aria-labelledby', 'consentScreenTitle');
    dialog.setAttribute('aria-describedby', 'consentScreenIntro');

    var content = doc.createElement('div');
    content.className = 'account-delete-dialog__content';

    var header = doc.createElement('div');
    header.className = 'sh';
    var title = doc.createElement('h2');
    title.id = 'consentScreenTitle';
    title.className = 'h2';
    title.dataset.i18n = 'consentScreenTitle';
    var closeBtn = doc.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'close';
    closeBtn.id = 'consentScreenClose';
    closeBtn.textContent = '×';
    header.appendChild(title);
    header.appendChild(closeBtn);

    var intro = doc.createElement('p');
    intro.id = 'consentScreenIntro';
    intro.className = 'sub';
    intro.dataset.i18n = 'consentScreenIntro';

    var rowsHost = doc.createElement('div');
    rowsHost.className = 'consent-screen__rows';

    var crashSwitch = rows.crash && consentSwitch(rowsHost, 'consentCrash', 'diagnosticsPromptTitle', 'diagnosticsPromptBody', rows.crash.state === 'granted');
    var analyticsSwitch = rows.analytics && consentSwitch(rowsHost, 'consentAnalytics', 'pokerAnalyticsTitle', 'pokerAnalyticsBody', rows.analytics.granted);

    var photoTitle = null;
    var photoSwitch = null;
    var photoBody = null;
    var photoNote = null;
    var photoConsentKey = rows.photo && rows.photo.noticeVersion === G4_NOTICE_VERSION ? 'googlePhotoConsentG4' : 'googlePhotoConsent';
    if (rows.photo) {
      var photoRow = doc.createElement('div');
      photoRow.id = 'consentPhotoRow';
      photoRow.className = 'consent-screen__row';
      var photoHead = doc.createElement('div');
      photoHead.className = 'consent-screen__row-head';
      photoTitle = doc.createElement('label');
      photoTitle.id = 'consentPhotoTitle';
      photoTitle.className = 'consent-screen__row-title';
      photoTitle.setAttribute('for', 'consentPhoto');
      photoTitle.dataset.i18n = 'consentPhotoRowTitle';
      photoSwitch = doc.createElement('input');
      photoSwitch.type = 'checkbox';
      photoSwitch.id = 'consentPhoto';
      photoSwitch.className = 'consent-screen__switch';
      photoSwitch.checked = rows.photo.granted === true;
      photoSwitch.setAttribute('aria-labelledby', 'consentPhotoTitle');
      photoSwitch.setAttribute('aria-describedby', 'consentPhotoBody');
      photoHead.appendChild(photoTitle);
      photoHead.appendChild(photoSwitch);
      photoBody = doc.createElement('p');
      photoBody.id = 'consentPhotoBody';
      photoBody.className = 'sub';
      photoBody.dataset.i18n = photoConsentKey;
      photoRow.appendChild(photoHead);
      photoRow.appendChild(photoBody);
      if (!rows.photo.signedIn) {
        photoNote = doc.createElement('p');
        photoNote.id = 'consentPhotoSignInNote';
        photoNote.className = 'sub consent-screen__note';
        photoNote.dataset.i18n = 'consentPhotoAtSignIn';
        photoRow.appendChild(photoNote);
      }
      rowsHost.appendChild(photoRow);
    }

    var privacyWrap = doc.createElement('p');
    privacyWrap.className = 'sub';
    var privacyLink = doc.createElement('a');
    privacyLink.id = 'diagnosticsPromptPrivacy';
    privacyLink.className = 'lk';
    privacyLink.dataset.i18n = 'diagnosticsPrivacyLink';
    privacyLink.dataset.hrefEn = '/legal/privacy.en.html';
    privacyLink.dataset.hrefPl = '/legal/privacy.pl.html';
    privacyWrap.appendChild(privacyLink);

    var errorEl = doc.createElement('p');
    errorEl.id = 'diagnosticsPromptError';
    errorEl.className = 'sub diagnostics-consent-error';
    errorEl.setAttribute('role', 'alert');
    errorEl.hidden = true;

    var actions = doc.createElement('div');
    actions.className = 'account-delete-dialog__actions consent-screen__actions';
    var rejectAllBtn = doc.createElement('button');
    rejectAllBtn.type = 'button';
    rejectAllBtn.className = 'btn gh diagnostics-consent-btn';
    rejectAllBtn.id = 'consentRejectAll';
    rejectAllBtn.dataset.i18n = 'consentRejectAll';
    var saveBtn = doc.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'btn gh diagnostics-consent-btn';
    saveBtn.id = 'consentSave';
    saveBtn.dataset.i18n = 'consentSave';
    var acceptAllBtn = doc.createElement('button');
    acceptAllBtn.type = 'button';
    acceptAllBtn.className = 'btn gh diagnostics-consent-btn';
    acceptAllBtn.id = 'consentAcceptAll';
    acceptAllBtn.dataset.i18n = 'consentAcceptAll';
    actions.appendChild(rejectAllBtn);
    actions.appendChild(saveBtn);
    actions.appendChild(acceptAllBtn);

    content.appendChild(header);
    content.appendChild(intro);
    content.appendChild(rowsHost);
    content.appendChild(privacyWrap);
    content.appendChild(errorEl);
    content.appendChild(actions);
    dialog.appendChild(content);

    var errorKey = 'diagnosticsChoiceSaveFailed';
    function updateTexts(){
      title.textContent = tr('consentScreenTitle');
      closeBtn.setAttribute('aria-label', tr('diagnosticsPromptClose'));
      intro.textContent = tr('consentScreenIntro');
      if (photoTitle) photoTitle.textContent = tr('consentPhotoRowTitle');
      if (photoBody) photoBody.textContent = tr(photoConsentKey);
      if (photoNote) photoNote.textContent = tr('consentPhotoAtSignIn');
      privacyLink.textContent = tr('diagnosticsPrivacyLink');
      privacyLink.setAttribute('href', privacyHref());
      rejectAllBtn.textContent = tr('consentRejectAll');
      saveBtn.textContent = tr('consentSave');
      acceptAllBtn.textContent = tr('consentAcceptAll');
      if (!errorEl.hidden) errorEl.textContent = tr(errorKey);
    }
    langRefreshers.push(updateTexts);
    updateTexts();

    var submitting = false;
    function setBusy(nextBusy){
      submitting = nextBusy;
      rejectAllBtn.disabled = nextBusy;
      saveBtn.disabled = nextBusy;
      acceptAllBtn.disabled = nextBusy;
      closeBtn.disabled = nextBusy;
      if (crashSwitch) crashSwitch.disabled = nextBusy;
      if (analyticsSwitch) analyticsSwitch.disabled = nextBusy;
      if (photoSwitch) photoSwitch.disabled = nextBusy;
    }

    function dismiss(event){
      if (submitting){
        if (event && event.preventDefault) event.preventDefault();
        return;
      }
      markPrompted();
      if (dialog.open) dialog.close('dismiss');
    }

    wireModalTrap(dialog, closeBtn, acceptAllBtn, dismiss);
    closeBtn.addEventListener('click', dismiss);

    function applyChoices(mode){
      if (submitting) return;
      var wantCrash = mode === 'accept' ? true : (mode === 'reject' ? false : !!(crashSwitch && crashSwitch.checked));
      var wantAnalytics = mode === 'accept' || (mode === 'save' && !!(analyticsSwitch && analyticsSwitch.checked));
      var wantPhoto = mode === 'accept' ? true : (mode === 'reject' ? false : !!(photoSwitch && photoSwitch.checked));
      setBusy(true);
      errorEl.hidden = true;
      function saveCrash(){
        var expected = wantCrash ? 'granted' : 'denied';
        if (!rows.crash || rows.crash.state === expected) return;
        return Promise.resolve(bridge.setConsent({ granted: wantCrash })).then(function(result){
          if (!result || result.state !== expected) throw new Error('consent_save_failed');
          rows.crash.state = expected;
        });
      }
      function saveAnalyticsChoice(){
        if (rows.analytics) return saveAnalytics(rows.analytics, wantAnalytics);
      }
      // Cut off analytics immediately on refusal. Withdrawing crash reports can restart the app.
      var analyticsFirst = !wantAnalytics || (rows.crash && rows.crash.state === 'granted' && !wantCrash);
      var save = analyticsFirst
        ? Promise.resolve(saveAnalyticsChoice()).then(saveCrash)
        : Promise.resolve().then(saveCrash).then(saveAnalyticsChoice);
      save.then(function(){
        var navTarget = null;
        if (rows.photo) {
          if (rows.photo.signedIn) {
            if (wantPhoto && rows.photo.granted !== true) navTarget = '/account.html?photo=grant#privacyCenter';
            else if (!wantPhoto && rows.photo.granted === true) navTarget = '/account.html?photo=withdraw#privacyCenter';
          } else {
            writePendingPhotoChoice(wantPhoto ? 'granted' : 'declined', rows.photo.noticeVersion, rows.photo.scope);
          }
        }
        writeLocalStorage(CONSENT_SCREEN_KEY, 'done');
        setBusy(false);
        if (dialog.open) dialog.close(mode);
        if (navTarget && window.location) {
          if (typeof window.location.assign === 'function') window.location.assign(navTarget);
          else window.location.href = navTarget;
        }
      }).catch(function(){
        setBusy(false);
        errorKey = 'diagnosticsChoiceSaveFailed';
        errorEl.textContent = tr(errorKey);
        errorEl.hidden = false;
      });
    }

    rejectAllBtn.addEventListener('click', function(){ applyChoices('reject'); });
    saveBtn.addEventListener('click', function(){ applyChoices('save'); });
    acceptAllBtn.addEventListener('click', function(){ applyChoices('accept'); });

    doc.body.appendChild(dialog);
    waitForLaunchOverlay(function(){
      if (!dialog.isConnected && doc.body) return;
      try {
        if (typeof dialog.showModal === 'function') dialog.showModal();
        else dialog.setAttribute('open', '');
        // Neutral initial focus: do not pre-select any consent answer.
        if (closeBtn.focus) closeBtn.focus();
      } catch (_err){}
    });
  }

  function mountAccountSetting(bridge, initialState){
    var crashHost = doc.getElementById('privacyRowCrash');
    var target = crashHost || doc.getElementById('accountMore');
    if (!target || doc.getElementById('diagnosticsConsentSetting')) return;

    var row = doc.createElement('div');
    row.className = 'li diagnostics-account-setting';
    row.id = 'diagnosticsConsentSetting';

    var copy = doc.createElement('div');
    copy.className = 'diagnostics-account-setting__copy';
    var label = doc.createElement('label');
    label.className = 't';
    label.id = 'diagnosticsConsentTitle';
    label.setAttribute('for', 'diagnosticsConsentToggle');
    label.dataset.i18n = 'diagnosticsAccountTitle';
    var desc = doc.createElement('p');
    desc.className = 'account-note sub diagnostics-account-setting__desc';
    desc.id = 'diagnosticsConsentDesc';
    var descText = doc.createElement('span');
    descText.dataset.i18n = 'diagnosticsAccountDesc';
    var space = doc.createTextNode(' ');
    var privacyLink = doc.createElement('a');
    privacyLink.className = 'lk';
    privacyLink.id = 'diagnosticsAccountPrivacy';
    privacyLink.dataset.i18n = 'diagnosticsPrivacyLink';
    privacyLink.dataset.hrefEn = '/legal/privacy.en.html';
    privacyLink.dataset.hrefPl = '/legal/privacy.pl.html';
    desc.appendChild(descText);
    desc.appendChild(space);
    desc.appendChild(privacyLink);

    var note = doc.createElement('p');
    note.className = 'account-note sub diagnostics-account-setting__note';
    note.id = 'diagnosticsConsentNote';
    note.setAttribute('role', 'status');
    note.setAttribute('aria-live', 'polite');
    note.hidden = true;

    copy.appendChild(label);
    copy.appendChild(desc);
    copy.appendChild(note);

    var toggle = doc.createElement('input');
    toggle.type = 'checkbox';
    toggle.id = 'diagnosticsConsentToggle';
    toggle.className = 'diagnostics-account-setting__toggle';
    toggle.setAttribute('aria-labelledby', 'diagnosticsConsentTitle');
    toggle.setAttribute('aria-describedby', 'diagnosticsConsentDesc');
    toggle.checked = initialState.state === 'granted';

    row.appendChild(copy);
    row.appendChild(toggle);
    target.appendChild(row);
    if (crashHost) crashHost.hidden = false;

    // Withdrawal confirmation dialog (reuses .account-delete-dialog pattern).
    var confirmDialog = doc.createElement('dialog');
    confirmDialog.id = 'diagnosticsWithdrawDialog';
    confirmDialog.className = 'account-delete-dialog diagnostics-consent-dialog';
    confirmDialog.setAttribute('aria-labelledby', 'diagnosticsWithdrawDialogTitle');
    confirmDialog.setAttribute('aria-describedby', 'diagnosticsWithdrawDialogBody');

    var confirmContent = doc.createElement('div');
    confirmContent.className = 'account-delete-dialog__content';
    var confirmHeader = doc.createElement('div');
    confirmHeader.className = 'sh';
    var confirmTitle = doc.createElement('h2');
    confirmTitle.id = 'diagnosticsWithdrawDialogTitle';
    confirmTitle.className = 'h2';
    confirmTitle.dataset.i18n = 'diagnosticsWithdrawDialogTitle';
    var confirmClose = doc.createElement('button');
    confirmClose.type = 'button';
    confirmClose.className = 'close';
    confirmClose.id = 'diagnosticsWithdrawClose';
    confirmClose.textContent = '×';
    confirmHeader.appendChild(confirmTitle);
    confirmHeader.appendChild(confirmClose);

    var confirmBody = doc.createElement('p');
    confirmBody.id = 'diagnosticsWithdrawDialogBody';
    confirmBody.className = 'sub';
    confirmBody.dataset.i18n = 'diagnosticsWithdrawDialogBody';

    var confirmActions = doc.createElement('div');
    confirmActions.className = 'account-delete-dialog__actions';
    var confirmCancel = doc.createElement('button');
    confirmCancel.type = 'button';
    confirmCancel.className = 'btn gh diagnostics-consent-btn';
    confirmCancel.id = 'diagnosticsWithdrawCancel';
    confirmCancel.dataset.i18n = 'cancel';
    var confirmYes = doc.createElement('button');
    confirmYes.type = 'button';
    confirmYes.className = 'btn gh diagnostics-consent-btn';
    confirmYes.id = 'diagnosticsWithdrawConfirm';
    confirmYes.dataset.i18n = 'diagnosticsWithdrawConfirm';
    confirmActions.appendChild(confirmCancel);
    confirmActions.appendChild(confirmYes);

    confirmContent.appendChild(confirmHeader);
    confirmContent.appendChild(confirmBody);
    confirmContent.appendChild(confirmActions);
    confirmDialog.appendChild(confirmContent);
    doc.body.appendChild(confirmDialog);

    // Non-dismissable progress dialog during withdrawal/restart.
    var progressDialog = doc.createElement('dialog');
    progressDialog.id = 'diagnosticsProgressDialog';
    progressDialog.className = 'account-delete-dialog diagnostics-consent-dialog';
    progressDialog.setAttribute('role', 'alertdialog');
    progressDialog.setAttribute('aria-modal', 'true');
    progressDialog.setAttribute('aria-labelledby', 'diagnosticsProgressTitle');
    progressDialog.setAttribute('aria-describedby', 'diagnosticsProgressNote');

    var progressContent = doc.createElement('div');
    progressContent.className = 'account-delete-dialog__content';
    var progressTitle = doc.createElement('h2');
    progressTitle.id = 'diagnosticsProgressTitle';
    progressTitle.className = 'h2';
    progressTitle.dataset.i18n = 'diagnosticsProgressTitle';
    var progressNote = doc.createElement('p');
    progressNote.id = 'diagnosticsProgressNote';
    progressNote.className = 'sub';
    progressNote.dataset.i18n = 'diagnosticsProgressNote';
    progressContent.appendChild(progressTitle);
    progressContent.appendChild(progressNote);
    progressDialog.appendChild(progressContent);
    doc.body.appendChild(progressDialog);

    progressDialog.addEventListener('cancel', function(event){
      event.preventDefault();
    });
    progressDialog.addEventListener('keydown', function(event){
      if (event.key === 'Escape') event.preventDefault();
    });

    var activeNoteKey = initialState.saveFailed ? 'diagnosticsSaveFailedNote' : '';
    function renderNote(){
      if (!activeNoteKey) {
        note.textContent = '';
        note.hidden = true;
        return;
      }
      note.textContent = tr(activeNoteKey);
      note.hidden = false;
    }

    function updateTexts(){
      label.textContent = tr('diagnosticsAccountTitle');
      descText.textContent = tr('diagnosticsAccountDesc');
      privacyLink.textContent = tr('diagnosticsPrivacyLink');
      privacyLink.setAttribute('href', privacyHref());
      confirmTitle.textContent = tr('diagnosticsWithdrawDialogTitle');
      confirmClose.setAttribute('aria-label', tr('diagnosticsPromptClose'));
      confirmBody.textContent = tr('diagnosticsWithdrawDialogBody');
      confirmCancel.textContent = tr('cancel');
      confirmYes.textContent = tr('diagnosticsWithdrawConfirm');
      progressTitle.textContent = tr('diagnosticsProgressTitle');
      progressNote.textContent = tr('diagnosticsProgressNote');
      renderNote();
    }
    langRefreshers.push(updateTexts);
    updateTexts();

    function closeConfirm(reason){
      if (confirmDialog.open) confirmDialog.close(reason || 'cancel');
    }

    wireModalTrap(confirmDialog, confirmClose, confirmYes, function(event){
      if (event && event.preventDefault) event.preventDefault();
      closeConfirm('cancel');
    });
    confirmClose.addEventListener('click', function(){ closeConfirm('cancel'); });
    confirmCancel.addEventListener('click', function(){ closeConfirm('cancel'); });

    confirmDialog.addEventListener('close', function(){
      if (confirmDialog.returnValue !== 'confirm') {
        toggle.checked = true;
        if (toggle.focus) toggle.focus();
      }
    });

    var withdrawing = false;
    confirmYes.addEventListener('click', function(){
      if (withdrawing) return;
      withdrawing = true;
      confirmYes.disabled = true;
      closeConfirm('confirm');
      toggle.disabled = true;
      toggle.checked = false;
      activeNoteKey = '';
      renderNote();
      try {
        if (typeof progressDialog.showModal === 'function') progressDialog.showModal();
        else progressDialog.setAttribute('open', '');
      } catch (_err){}

      Promise.resolve(bridge.setConsent({ granted: false })).then(function(result){
        if (result && result.restarting) {
          // Process kills and restarts via :restart; keep non-dismissable progress state shown.
          return;
        }
        if (progressDialog.open) progressDialog.close();
        withdrawing = false;
        confirmYes.disabled = false;
        toggle.disabled = false;
        toggle.checked = !!(result && result.state === 'granted');
        activeNoteKey = result && result.saveFailed ? 'diagnosticsSaveFailedNote' : '';
        renderNote();
      }).catch(function(){
        if (progressDialog.open) progressDialog.close();
        Promise.resolve(bridge.getConsent()).then(function(state){
          toggle.checked = !!(state && state.state === 'granted');
          activeNoteKey = state && state.saveFailed ? 'diagnosticsSaveFailedNote' : 'diagnosticsChoiceSaveFailed';
          renderNote();
        }).catch(function(){
          toggle.checked = true;
          activeNoteKey = 'diagnosticsChoiceSaveFailed';
          renderNote();
        }).then(function(){
          withdrawing = false;
          confirmYes.disabled = false;
          toggle.disabled = false;
        });
      });
    });

    toggle.addEventListener('change', function(){
      if (toggle.checked) {
        toggle.disabled = true;
        activeNoteKey = '';
        renderNote();
        Promise.resolve(bridge.setConsent({ granted: true })).then(function(result){
          toggle.disabled = false;
          if (result && result.state === 'granted') {
            toggle.checked = true;
            activeNoteKey = result.saveFailed ? 'diagnosticsSaveFailedNote' : '';
          } else {
            toggle.checked = false;
            activeNoteKey = 'diagnosticsGrantFailed';
          }
          renderNote();
        }).catch(function(){
          toggle.disabled = false;
          toggle.checked = false;
          activeNoteKey = 'diagnosticsGrantFailed';
          renderNote();
        });
        return;
      }

      // Turning off requires explicit confirmation before withdrawal starts.
      toggle.checked = true;
      try {
        if (typeof confirmDialog.showModal === 'function') confirmDialog.showModal();
        else confirmDialog.setAttribute('open', '');
        if (confirmCancel.focus) confirmCancel.focus();
      } catch (_err){}
    });
  }

  function initConsentUi(){
    if (consentUiStarted) return;
    var bridge = pluginBridge();
    var pathname = window.location && window.location.pathname || '';
    var isLobby = pathname === '/poker/' || pathname === '/poker/index.html';
    var isOffline = pathname === '/poker/offline/play.html';
    var isAccount = pathname === '/account.html';
    var isTable = pathname === '/poker/table-v2.html';
    if (!isLobby && !isOffline && !isAccount && !isTable) return;
    consentUiStarted = true;

    var analyticsBridge = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.PokerAnalytics;
    var analyticsPromise = Promise.resolve().then(function(){
      if (!analyticsBridge || typeof analyticsBridge.setConsent !== 'function') return null;
      return analyticsBridge.getConsent();
    }).then(function(result){
      if (!result || typeof result.granted !== 'boolean') return null;
      window.PokerAnalyticsAllowed = result.granted === true && result.state === 'granted';
      return { bridge: analyticsBridge, granted: window.PokerAnalyticsAllowed, state: result.state };
    }).catch(function(){ return null; });

    if (isTable) return;
    var consentPromise = (bridge && typeof bridge.getConsent === 'function')
      ? Promise.resolve(bridge.getConsent()).catch(function(){ return null; })
      : Promise.resolve(null);

    if (isAccount) {
      analyticsPromise.then(function(analytics){ if (analytics) mountAnalyticsSetting(analytics); });
      consentPromise.then(function(state){
        if (!state || state.eligible !== true || !bridge) return;
        mountAccountSetting(bridge, state);
      });
      return;
    }

    if (wasPrompted()) return;
    // Existing installations never inherit an analytics grant from earlier privacy choices.
    if (readLocalStorage(CONSENT_SCREEN_KEY) === 'done') {
      // After a refusal or unknown previous choice, allow opt-in only from Account.
      Promise.all([consentPromise, analyticsPromise]).then(function(results){
        var previous = results[0];
        var analytics = results[1];
        if (!previous || previous.state !== 'granted') return;
        if (analytics && analytics.state === 'unset') showConsentScreen(bridge, { analytics: analytics });
      });
      return;
    }

    Promise.all([consentPromise, loadPhotoNotice(), analyticsPromise]).then(function(results){
      var state = results[0];
      var notice = results[1];
      var crashRow = (state && state.eligible === true && bridge && typeof bridge.setConsent === 'function')
        ? { state: state.state === 'granted' || state.state === 'denied' ? state.state : 'unset' }
        : null;
      var photoRow = null;
      if (notice) {
        var pending = notice.signedIn ? null : readPendingPhotoChoice();
        photoRow = {
          signedIn: !!notice.signedIn,
          granted: notice.signedIn ? notice.granted === true : !!(pending && pending.decision === 'granted'),
          noticeVersion: notice.noticeVersion,
          scope: notice.scope
        };
      }
      showConsentScreen(bridge, { crash: crashRow, photo: photoRow, analytics: results[2] });
    });
  }

  doc.addEventListener('langchange', refreshLanguage);
  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', initConsentUi, { once: true });
  } else {
    initConsentUi();
  }
})(window);

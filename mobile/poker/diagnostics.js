(function(window){
  'use strict';
  if (window.location.origin !== 'https://localhost') return;
  var busy = false;
  var PROMPT_SESSION_KEY = 'mobilePokerDiagnosticsPrompted';
  var FALLBACK_TEXT = {
    diagnosticsPromptTitle: { en: 'Crash and error reports', pl: 'Raporty o awariach i błędach' },
    diagnosticsPromptBody: {
      en: 'Help improve Arcade Poker by sending crash and error reports. Reports include device model, Android version, app version, stack trace and a random installation ID. They do not include your email, account ID or message content. You can change this anytime in Account.',
      pl: 'Pomóż ulepszać Arcade Poker, wysyłając raporty o awariach i błędach. Raporty zawierają model urządzenia, wersję Androida, wersję aplikacji, ślad stosu oraz losowy identyfikator instalacji. Nie zawierają adresu e-mail, identyfikatora konta ani treści wiadomości. Możesz to zmienić w dowolnym momencie w Koncie.'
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
    cancel: { en: 'Cancel', pl: 'Anuluj' }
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

  function showFirstLaunchPrompt(bridge){
    // Mark the prompt as handled only on an explicit choice or dismissal. Opening the Privacy
    // link leaves the page; the prompt must return on the next lobby load while the state is unset.
    if (doc.getElementById('diagnosticsConsentDialog') || wasPrompted()) return;

    var dialog = doc.createElement('dialog');
    dialog.id = 'diagnosticsConsentDialog';
    dialog.className = 'account-delete-dialog diagnostics-consent-dialog';
    dialog.setAttribute('aria-labelledby', 'diagnosticsPromptTitle');
    dialog.setAttribute('aria-describedby', 'diagnosticsPromptBody');

    var content = doc.createElement('div');
    content.className = 'account-delete-dialog__content';

    var header = doc.createElement('div');
    header.className = 'sh';
    var title = doc.createElement('h2');
    title.id = 'diagnosticsPromptTitle';
    title.className = 'h2';
    title.dataset.i18n = 'diagnosticsPromptTitle';
    var closeBtn = doc.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'close';
    closeBtn.id = 'diagnosticsPromptClose';
    closeBtn.textContent = '×';
    header.appendChild(title);
    header.appendChild(closeBtn);

    var body = doc.createElement('p');
    body.id = 'diagnosticsPromptBody';
    body.className = 'sub';
    body.dataset.i18n = 'diagnosticsPromptBody';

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
    actions.className = 'account-delete-dialog__actions';
    var declineBtn = doc.createElement('button');
    declineBtn.type = 'button';
    declineBtn.className = 'btn gh diagnostics-consent-btn';
    declineBtn.id = 'diagnosticsConsentDecline';
    declineBtn.dataset.i18n = 'diagnosticsConsentDecline';
    var agreeBtn = doc.createElement('button');
    agreeBtn.type = 'button';
    agreeBtn.className = 'btn gh diagnostics-consent-btn';
    agreeBtn.id = 'diagnosticsConsentAgree';
    agreeBtn.dataset.i18n = 'diagnosticsConsentAgree';
    actions.appendChild(declineBtn);
    actions.appendChild(agreeBtn);

    content.appendChild(header);
    content.appendChild(body);
    content.appendChild(privacyWrap);
    content.appendChild(errorEl);
    content.appendChild(actions);
    dialog.appendChild(content);

    function updateTexts(){
      title.textContent = tr('diagnosticsPromptTitle');
      closeBtn.setAttribute('aria-label', tr('diagnosticsPromptClose'));
      body.textContent = tr('diagnosticsPromptBody');
      privacyLink.textContent = tr('diagnosticsPrivacyLink');
      privacyLink.setAttribute('href', privacyHref());
      declineBtn.textContent = tr('diagnosticsConsentDecline');
      agreeBtn.textContent = tr('diagnosticsConsentAgree');
      if (!errorEl.hidden) errorEl.textContent = tr(errorKey);
    }
    langRefreshers.push(updateTexts);
    updateTexts();

    var submitting = false;
    var errorKey = 'diagnosticsGrantFailed';
    function setBusy(nextBusy){
      submitting = nextBusy;
      declineBtn.disabled = nextBusy;
      agreeBtn.disabled = nextBusy;
      closeBtn.disabled = nextBusy;
    }

    function dismiss(event){
      if (submitting){
        if (event && event.preventDefault) event.preventDefault();
        return;
      }
      markPrompted();
      if (dialog.open) dialog.close('dismiss');
    }

    wireModalTrap(dialog, closeBtn, agreeBtn, dismiss);
    closeBtn.addEventListener('click', dismiss);

    declineBtn.addEventListener('click', function(){
      if (submitting) return;
      setBusy(true);
      errorEl.hidden = true;
      Promise.resolve(bridge.setConsent({ granted: false })).then(function(){
        setBusy(false);
        markPrompted();
        if (dialog.open) dialog.close('declined');
      }).catch(function(){
        setBusy(false);
        errorKey = 'diagnosticsChoiceSaveFailed';
        errorEl.textContent = tr(errorKey);
        errorEl.hidden = false;
      });
    });

    agreeBtn.addEventListener('click', function(){
      if (submitting) return;
      setBusy(true);
      errorEl.hidden = true;
      Promise.resolve(bridge.setConsent({ granted: true })).then(function(result){
        setBusy(false);
        if (result && result.state === 'granted') {
          markPrompted();
          if (dialog.open) dialog.close('granted');
          return;
        }
        errorKey = 'diagnosticsGrantFailed';
        errorEl.textContent = tr(errorKey);
        errorEl.hidden = false;
      }).catch(function(){
        setBusy(false);
        errorKey = 'diagnosticsGrantFailed';
        errorEl.textContent = tr(errorKey);
        errorEl.hidden = false;
      });
    });

    doc.body.appendChild(dialog);
    waitForLaunchOverlay(function(){
      if (!dialog.isConnected && doc.body) return;
      try {
        if (typeof dialog.showModal === 'function') dialog.showModal();
        else dialog.setAttribute('open', '');
        // Neutral initial focus: do not pre-select either consent answer.
        if (closeBtn.focus) closeBtn.focus();
      } catch (_err){}
    });
  }

  function mountAccountSetting(bridge, initialState){
    var more = doc.getElementById('accountMore');
    if (!more || doc.getElementById('diagnosticsConsentSetting')) return;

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
    more.appendChild(row);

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
    if (!bridge || typeof bridge.getConsent !== 'function') return;
    var pathname = window.location && window.location.pathname || '';
    var isLobby = pathname === '/poker/' || pathname === '/poker/index.html';
    var isOffline = pathname === '/poker/offline/play.html';
    var isAccount = pathname === '/account.html';
    if (!isLobby && !isOffline && !isAccount) return;
    consentUiStarted = true;

    Promise.resolve(bridge.getConsent()).then(function(state){
      if (!state || state.eligible !== true) return;
      if ((isLobby || isOffline) && state.state === 'unset') {
        showFirstLaunchPrompt(bridge);
      }
      if (isAccount) {
        mountAccountSetting(bridge, state);
      }
    }).catch(function(){
      // Fail closed: never show consent controls if bridge state cannot be read.
    });
  }

  doc.addEventListener('langchange', refreshLanguage);
  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', initConsentUi, { once: true });
  } else {
    initConsentUi();
  }
})(window);

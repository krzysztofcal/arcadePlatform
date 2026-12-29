(function(){
  'use strict';
  var key = 'arcade.photoConsent.v1';
  var auth = window.SupabaseAuth;

  async function guest(){
    var result = await auth.getClient().auth.getSession();
    return !result.error && result.data && result.data.session === null &&
      !window.localStorage.getItem(key) && !auth.isPasswordRecoveryPending();
  }

  function add(parent, tag, text, classes){
    var el = document.createElement(tag);
    if (text) el.textContent = text;
    if (classes) el.className = classes;
    parent.appendChild(el);
    return el;
  }

  // The summary stays short; the complete versioned notice opens in place, next to the choice it belongs to.
  function choice(parent, title, summary, fullLabel, fullText){
    var item = add(parent, 'div', '', 'web-consent__item');
    var label = add(item, 'label');
    var input = add(label, 'input');
    input.type = 'checkbox';
    var copy = add(label, 'span');
    add(copy, 'strong', title);
    add(copy, 'span', summary);
    var details = add(item, 'details');
    add(details, 'summary', fullLabel).setAttribute('aria-label', fullLabel + ': ' + title);
    add(details, 'p', fullText);
    return input;
  }

  async function fetchNotice(){
    var endpoint = '/.netlify/functions/profile-google-photo';
    var controller = new AbortController();
    var timer = setTimeout(function(){ controller.abort(); }, 3000);
    try {
      var response = await fetch(window.ArcadeApi ? window.ArcadeApi.url(endpoint) : endpoint, {
        credentials: 'omit', signal: controller.signal
      });
      if (!response.ok) throw new Error('photo_unavailable');
      return await response.json();
    } finally { clearTimeout(timer); }
  }

  window.showWebConsent = async function(manager){
    if (manager.confirmed || !(await guest())) throw new Error('ineligible');
    var notice = await fetchNotice();
    var g4 = notice.noticeVersion === '2026-11-21-g4' && notice.scope === 'web-leaderboard-poker-signed-in';
    var g2 = notice.noticeVersion === '2026-11-17-g2' && !notice.scope;
    var t = window.I18N.t;
    var photoText = t(g4 ? 'googlePhotoConsentG4' : 'googlePhotoConsent');
    if (notice.importEnabled !== true || (!g4 && !g2) || !photoText || !(await guest())) throw new Error('photo_unavailable');
    if (manager.confirmed || document.querySelector('#klaro .cookie-modal')) return;
    if (document.querySelector('dialog[open]')) throw new Error('dialog_busy');
    var lang = window.I18N.getLang() === 'pl' ? 'pl' : 'en';
    var pl = lang === 'pl';
    var dialog = add(document.body, 'dialog', '', 'account-delete-dialog');
    dialog.id = 'webConsent';
    dialog.setAttribute('aria-labelledby', 'webConsentTitle');
    add(dialog, 'h2', t('privacyCenterTitle')).id = 'webConsentTitle';
    var content = add(dialog, 'div', '', 'account-delete-dialog__content');
    add(content, 'p', pl ? 'Oba wybory są opcjonalne. Zmienisz je w Koncie.' :
      'Both choices are optional. Change them in Account.');
    var fullLabel = pl ? 'Pełna treść' : 'Full text';
    var analytics = choice(content, 'Google Analytics', pl ? 'Pomaga nam ulepszać grę. Bez kart i kwot w żetonach.' :
      'Helps us improve the game. No cards or chip amounts.', fullLabel, window.klaroConfig.translations[lang].googleAnalytics.description);
    var timing = pl ? 'Jeśli wyrazisz zgodę, przy następnym logowaniu przez Google w tej przeglądarce pobierzemy zdjęcie z wybranego konta.' :
      'If you agree, we will import the photo from the account you choose at your next Google sign-in in this browser.';
    var photo = choice(content, t('privacyRowPhoto'), pl ? 'Twoje zdjęcie Google jako awatar. Widzą je zalogowani użytkownicy.' :
      'Your Google photo as your avatar. Signed-in users can see it.', fullLabel, timing + ' ' + photoText);
    var policy = add(content, 'a', t('privacyPolicyLink'), 'lk');
    policy.href = '/legal/privacy.' + lang + '.html';
    policy.target = '_blank';
    policy.rel = 'noopener';
    var feedback = add(dialog, 'p');
    feedback.setAttribute('role', 'alert');
    var actions = add(dialog, 'div', '', 'account-delete-dialog__actions');
    var busy = false;

    function button(text, all){
      var btn = add(actions, 'button', text, 'btn gh');
      btn.type = 'button';
      btn.onclick = async function(){
        if (busy) return;
        busy = true;
        var wantPhoto = all === null ? photo.checked : all;
        var wantAnalytics = all === null ? analytics.checked : all;
        try {
          if (!(await guest()) || manager.confirmed || !dialog.open) {
            dialog.close();
            return;
          }
          // The shared analytics cookie must never carry an account photo choice.
          var pending = { decision: wantPhoto ? 'granted' : 'declined', noticeVersion: notice.noticeVersion };
          if (g4) pending.scope = notice.scope;
          window.localStorage.setItem(key, JSON.stringify(pending));
          document.dispatchEvent(new CustomEvent('profile:photo-status'));
          manager.updateConsent('googleAnalytics', wantAnalytics);
          manager.saveAndApplyConsents();
          dialog.close();
        } catch (_err){
          feedback.textContent = pl ? 'Nie udało się zapisać ustawień. Sprawdź pamięć przeglądarki.' :
            'Could not save your choices. Check browser storage.';
        } finally { busy = false; }
      };
    }
    button(pl ? 'Odrzuć wszystko' : 'Reject all', false);
    button(pl ? 'Zapisz wybór' : 'Save choices', null);
    button(pl ? 'Akceptuj wszystko' : 'Accept all', true);
    var dismiss = add(dialog, 'button', '×', 'account-delete-dialog__close');
    dismiss.type = 'button';
    dismiss.setAttribute('aria-label', pl ? 'Zamknij' : 'Close');
    dismiss.onclick = function(){ dialog.close(); };
    var unsubscribe = auth.onAuthChange(function(_event, user){
      if (user && dialog.open) dialog.close();
    });
    dialog.onclose = function(){ unsubscribe(); dialog.remove(); };
    dialog.showModal();
    analytics.focus({ preventScroll: true });
  };
})();

// Presentation only. The isolated table has no lobby scripts or network access.
(function(){
  'use strict';
  function polish(){
    if (window.I18N) return window.I18N.getLang() === 'pl';
    var lang = window.localStorage.getItem('lang');
    return lang === 'pl' || (!lang && navigator.language.toLowerCase().indexOf('pl') === 0);
  }
  var balance = document.querySelector('[data-offline-balance]');
  function translateBalance(){
    if (!balance) return;
    var value = balance.textContent.replace(/ Offline Chips$/, '').replace(/^Żetony offline: /, '');
    if (!value) return;
    var text = polish() ? 'Żetony offline: ' + value : value + ' Offline Chips';
    if (balance.textContent !== text) balance.textContent = text;
  }
  if (balance){
    new MutationObserver(translateBalance).observe(balance, {childList:true});
    document.addEventListener('langchange', translateBalance);
    translateBalance();
  }

  // The existing dialog is shared by Back, new game and destructive reset.
  var dialog = document.getElementById('offlineConfirm');
  if (dialog) new MutationObserver(function(){
    if (!dialog.open) return;
    var title = document.getElementById('offlineConfirmTitle');
    var yes = document.getElementById('offlineConfirmYes');
    if (!polish()){
      if (title.textContent === 'Reset Offline Progress') yes.textContent = 'Reset offline progress';
      return;
    }
    var labels = {
      'Return to lobby?': ['Wrócić do lobby?', 'Gra offline zostanie zapisana. Możesz do niej wrócić przyciskiem „Wznów grę”.', 'Graj dalej', 'Wróć do lobby'],
      'New Offline game': ['Nowa gra offline', 'Rozliczyć i zakończyć bieżącą grę offline przed rozpoczęciem nowej?', 'Anuluj', 'Rozpocznij nową grę'],
      'Reset Offline Progress': ['Wyzerować postęp offline?', 'Usuniesz lokalne żetony i zapisaną grę offline na tym urządzeniu. Saldo CH online się nie zmieni.', 'Anuluj', 'Wyzeruj postęp offline']
    }[title.textContent];
    if (!labels) return;
    title.textContent = labels[0];
    document.getElementById('offlineConfirmCopy').textContent = labels[1];
    document.getElementById('offlineConfirmCancel').textContent = labels[2];
    yes.textContent = labels[3];
  }).observe(dialog, {attributes:true, attributeFilter:['open']});

  if (!document.getElementById('offlineSessionControls') || !polish()) return;
  document.documentElement.lang='pl';
  var labels={
    pokerCelebrationsPreferenceLabel:'Animacje celebracyjne',pokerDiagnosticsTitle:'Diagnostyka',
    pokerLobbyLink:'Wróć do lobby',pokerMenuLeave:'Opuść stół',pokerMenuSettings:'Ustawienia stołu',
    pokerSocialSettingsTitle:'Ustawienia stołu',offlineReset:'Wyzeruj postęp offline',offlineRebuy:'Dokup żetony',
    pokerV2LeaveConfirmTitle:'Opuścić stół?',pokerV2LeaveConfirmYes:'Opuść stół',pokerV2LeaveConfirmCancel:'Anuluj',
    pokerV2RebuyLobbyBtn:'Opuść stół',pokerHandInfoTitle:'Układy pokerowe'
  };
  Object.keys(labels).forEach(function(id){
    var el=document.getElementById(id);
    if(el)el.textContent=labels[id];
  });
  function describe(id, text){
    var control = document.getElementById(id);
    if (control) control.setAttribute('aria-label', text);
  }
  describe('pokerMenuToggle', 'Menu stołu');
  describe('pokerSocialSettingsClose', 'Zamknij ustawienia stołu');
  describe('pokerHandInfoClose', 'Zamknij układy pokerowe');
  var hint=document.querySelector('#pokerSocialSettingsPanel .poker-social-settings__hint');
  if(hint)hint.textContent='Żetony offline i gra są zapisane na tym urządzeniu, niezależnie od CH online. Wyczyszczenie danych aplikacji usuwa postęp offline.';
  [['pokerReactionBubblesPreference','Dymki reakcji'],['pokerReactionHistoryPreference','Historia reakcji'],['pokerBotReactionsPreference','Reakcje botów']].forEach(function(pair){
    var input = document.getElementById(pair[0]);
    var label = input && input.nextSibling;
    if(label && label.nodeType===3)label.textContent=' '+pair[1];
  });
})();

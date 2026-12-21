// Poker lobby only. Reachability changes presentation, never queues a game or an entry.
(function(){
  'use strict';
  var grid = document.querySelector('.poker-modes-grid');
  if (!grid) return;
  var strip = document.getElementById('pokerTournamentStrip');
  var local = grid.querySelector('.tile--offline');
  var notice = document.getElementById('pokerOfflineNotice');
  var missing = document.getElementById('offlinePackMissing');
  var pressed = new Set();
  var moving = 0;
  var cachedCheck = 0;
  var generation = 0;
  var checking = false;
  var cooldown = 0;
  var network = window.PokerLobbyNetwork = {
    offline: false, epoch: 0, onOffline: null, watchRead: watchRead, connected: connected, suspect: suspect, resume: resume, localAction: localAction
  };

  function localAction(){
    var resumeGame = document.getElementById('offlineResume');
    return resumeGame.hidden ? document.getElementById('offlinePlay') : resumeGame;
  }

  function arrange(){
    if (pressed.size || cachedCheck) return;
    grid.removeAttribute('aria-busy');
    var offline = network.offline;
    var focused = document.activeElement;
    if (offline && grid.firstElementChild !== local) grid.prepend(local);
    if (!offline && grid.lastElementChild !== local) grid.appendChild(local);
    if (local.contains(focused) && focused !== document.activeElement) focused.focus({ preventScroll: true });
    grid.classList.toggle('is-disconnected', offline);
    if (strip){
      strip.style.height = '';
      strip.style.overflow = '';
      strip.hidden = offline;
    }
    notice.hidden = !offline;
    var clock = document.querySelector('.sitgo-final-clock');
    if (offline && clock) clock.hidden = true;
    if (offline && focused && focused.closest('.lobby-links, #pokerTabBonus, #pokerTournamentStrip, #pokerTournamentExtras, #pokerResumeBanner, #missionHint, .sitgo-final-clock')){
      var back = document.getElementById('pokerTabModes');
      (back && !back.hidden ? back : localAction()).focus();
    }
    Array.from(grid.children).forEach(function(tile){
      if (tile === local) return;
      if (offline) tile.setAttribute('aria-disabled', 'true');
      else tile.removeAttribute('aria-disabled');
    });
  }
  [grid, strip, document.getElementById('pokerTournamentExtras')].filter(Boolean).forEach(function(area){
    area.addEventListener('pointerdown', function(event){
      pressed.add(event.pointerId);
      // Keep the game under the pointer while live offers, prices and identity still update.
      if (area === grid && strip && !strip.hidden && !strip.style.height){
        strip.style.height = strip.getBoundingClientRect().height + 'px';
        strip.style.overflow = 'clip';
      }
    }, true);
    area.addEventListener('click', guardClick, true);
  });
  function release(event){
    if (!pressed.delete(event.pointerId)) return;
    // The browser dispatches click after pointerup.
    clearTimeout(moving);
    moving = setTimeout(arrange, 0);
  }
  window.addEventListener('pointerup', release, true);
  window.addEventListener('pointercancel', release, true);
  window.addEventListener('blur', function(){ pressed.clear(); arrange(); });
  function guardClick(event){
    if (local.contains(event.target)){
      if (!event.target.closest('#offlinePlay[aria-disabled="true"], #offlineResume[aria-disabled="true"]')) return;
    } else if (!network.offline && !grid.hasAttribute('aria-busy') && !grid.classList.contains('is-disconnected')) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }

  function setOffline(value){
    generation++;
    checking = false;
    if (cachedCheck){
      clearTimeout(cachedCheck);
      cachedCheck = 0;
      if (value) arrange();
    }
    if (network.offline === value) return;
    network.offline = value;
    network.epoch++;
    if (value && network.onOffline) network.onOffline();
    arrange();
    checkPack();
    if (!value && network.onReturn) network.onReturn();
  }
  function connected(){
    if (navigator.onLine === false) return;
    setOffline(false);
  }

  // Verify a transport failure against a separate, public, uncached endpoint.
  // Never infer an outage from an auth error, a slow summary or a WS retry alone.
  function suspect(force){
    if (navigator.onLine === false){ setOffline(true); return; }
    if (checking || document.hidden || (!force && Date.now() < cooldown)) return;
    checking = true;
    var id = generation;
    function probe(second){
      if (id !== generation) return;
      var control = new AbortController();
      var timer = setTimeout(function(){ control.abort(); }, 6000);
      var url = '/.netlify/functions/app-compat';
      fetch(window.ArcadeApi ? window.ArcadeApi.url(url) : url, {
        credentials: 'omit', cache: 'no-store', signal: control.signal
      }).then(function(response){
        return response.json();
      }).then(function(body){
        if (id !== generation) return;
        if (!body || (typeof body.supported !== 'boolean' && !body.error)) throw new Error('unexpected_response');
        cooldown = Date.now() + 15000;
        connected();
      }).catch(function(){
        if (id !== generation) return;
        if (!second){ setTimeout(function(){ probe(true); }, 2500); return; }
        cooldown = Date.now() + 60000;
        setOffline(true);
      }).finally(function(){ clearTimeout(timer); });
    }
    probe(false);
  }
  // Existing summary reads double as a health signal, including guest lobbies without WS.
  function watchRead(){
    var id = generation;
    var timer = setTimeout(function(){ if (id === generation) suspect(); }, 8000);
    return function(ok){
      clearTimeout(timer);
      if (id !== generation) return;
      if (ok) connected();
      else if (network.offline || ok === false) suspect();
    };
  }
  function resume(){
    if (document.hidden) return;
    if (navigator.onLine === false) setOffline(true);
    else suspect(true);
  }
  window.addEventListener('offline', function(){ setOffline(true); });
  window.addEventListener('online', resume);

  // Android bundles the entire game. On WWW only offer offline launch if the
  // active worker can serve the complete pack, including the isolated play page.
  function checkPack(){
    var id = network.epoch;
    function ready(ok){
      if (network.epoch !== id) return;
      missing.hidden = ok !== false;
      ['offlinePlay', 'offlineResume'].forEach(function(key){
        document.getElementById(key).setAttribute('aria-disabled', String(ok !== true));
      });
    }
    if (!network.offline || window.MOBILE_POKER_CONFIG){ ready(true); return; }
    ready(null);
    if (!navigator.serviceWorker){ ready(false); return; }
    var timeout = setTimeout(function(){ ready(false); }, 2000);
    navigator.serviceWorker.getRegistration().then(function(reg){
      if (!reg || !reg.active || network.epoch !== id) return;
      var channel = new MessageChannel();
      channel.port1.onmessage = function(event){ clearTimeout(timeout); ready(event.data === true); channel.port1.close(); };
      reg.active.postMessage('poker-pack-ready', [channel.port2]);
    }).catch(function(){});
  }
  if (!window.MOBILE_POKER_CONFIG && navigator.serviceWorker){
    navigator.serviceWorker.register('/poker/offline-worker.js').then(function(){
      return navigator.serviceWorker.ready;
    }).then(function(reg){
      if (network.offline) checkPack();
      else if (reg.active) reg.active.postMessage('poker-pack-repair');
    }).catch(function(){});
  }
  if (navigator.onLine === false) setOffline(true);
  else if (document.documentElement.hasAttribute('data-poker-cached')){
    // A cached navigation can mean just a slow document. Keep writes blocked,
    // but give the existing live check a moment before moving the game tiles.
    network.offline = true;
    grid.setAttribute('aria-busy', 'true');
    checkPack();
    cachedCheck = setTimeout(function(){ cachedCheck = 0; arrange(); }, 1200);
    suspect();
  }
})();

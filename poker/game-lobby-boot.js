(function(){
  'use strict';
  var KEY = 'poker:gameLobby:on';
  var WAIT_MS = 2000; // the lobby is not usable earlier on a slow phone anyway
  var root = document.documentElement;
  var stored = null;
  var touched = false;
  var waitTimer = 0;

  try { stored = window.localStorage.getItem(KEY); } catch (_err){ stored = null; }

  function clearWait(){
    if (waitTimer){ clearTimeout(waitTimer); waitTimer = 0; }
    root.classList.remove('game-lobby-wait');
  }

  // Only the lobby itself: answering the consent notice must not keep the old look.
  function onTouch(event){ if (event.target && event.target.closest && event.target.closest('main')) touched = true; }
  document.addEventListener('pointerdown', onTouch, { capture: true, passive: true });
  document.addEventListener('keydown', onTouch, { capture: true, passive: true });

  if (stored === '1'){
    root.classList.add('game-lobby-on');
  } else if (stored !== '0'){
    root.classList.add('game-lobby-wait');
    waitTimer = setTimeout(clearWait, WAIT_MS);
  }

  // Ask before the deferred scripts so that a first visit paints the right lobby. The Android package has its own API origin.
  var request = null;
  if (!window.MOBILE_POKER_CONFIG && typeof window.fetch === 'function'){
    var control = typeof AbortController === 'function' ? new AbortController() : null;
    var limit = setTimeout(function(){ if (control) control.abort(); }, 4000);
    request = window.fetch('/.netlify/functions/poker-game-lobby', { credentials: 'omit', cache: 'no-store', signal: control ? control.signal : undefined })
      .then(function(res){ if (!res.ok) throw new Error('http_' + res.status); return res.json(); })
      .finally(function(){ clearTimeout(limit); });
    request.then(function(data){
      if (!waitTimer) return;
      clearWait();
      if (data && data.enabled === true) root.classList.add('game-lobby-on');
    }).catch(clearWait);
  }

  window.__pokerGameLobbyBoot = {
    request: request,
    key: KEY,
    stored: stored,
    clearWait: clearWait,
    isTouched: function(){ return touched; },
    cleanup: function(){
      document.removeEventListener('pointerdown', onTouch, { capture: true });
      document.removeEventListener('keydown', onTouch, { capture: true });
    }
  };
})();

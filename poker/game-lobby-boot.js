(function(){
  'use strict';
  var KEY = 'poker:gameLobby:on';
  var WAIT_MS = 900;
  var root = document.documentElement;
  var stored = null;
  var touched = false;
  var waitTimer = 0;

  try { stored = window.localStorage.getItem(KEY); } catch (_err){ stored = null; }

  function clearWait(){
    if (waitTimer){ clearTimeout(waitTimer); waitTimer = 0; }
    root.classList.remove('game-lobby-wait');
  }

  function onTouch(){ touched = true; }
  document.addEventListener('pointerdown', onTouch, { capture: true, passive: true });
  document.addEventListener('keydown', onTouch, { capture: true, passive: true });

  if (stored === '1'){
    root.classList.add('game-lobby-on');
  } else if (stored !== '0'){
    root.classList.add('game-lobby-wait');
    waitTimer = setTimeout(clearWait, WAIT_MS);
  }

  window.__pokerGameLobbyBoot = {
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

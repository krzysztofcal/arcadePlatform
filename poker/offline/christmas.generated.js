(function(){
  'use strict';

  if (typeof window === 'undefined') return;
  if (window.__arcadeSeasonalBooted){
    if (window.ArcadeSeasonal && typeof window.ArcadeSeasonal.sync === 'function') window.ArcadeSeasonal.sync();
    return;
  }
  window.__arcadeSeasonalBooted = true;

  var CHRISTMAS_END = '2027-01-06T23:59:59+01:00';
  var CHRISTMAS_END_MS = Date.parse(CHRISTMAS_END);
  var SNOW_PREF_KEY = 'arcade.xmas.snow.v1';
  var MAX_FLAKES = 42;
  var GAME_MAX_FLAKES = 18;
  var COPY = {
    xmasEditionBadge: { en: 'Christmas Edition', pl: 'Edycja Świąteczna' },
    xmasGreeting: { en: 'Merry Christmas!', pl: 'Wesołych Świąt!' },
    xmasSnowEffects: { en: 'Effects: snow', pl: 'Efekty: śnieg' }
  };

  var rafId = null;
  var lastFrameMs = 0;
  var flakes = null;
  var flakeCap = MAX_FLAKES;
  var snowWidth = 0;
  var snowHeight = 0;
  var snowDpr = 1;
  var listenersBound = false;
  var motionQuery = null;

  function klog(kind, data){
    try {
      if (window.KLog && typeof window.KLog.log === 'function') window.KLog.log(kind, data || {});
    } catch (_err){}
  }

  function getQueryOverride(){
    try {
      var search = window.location && window.location.search ? window.location.search : '';
      if (!search) return null;
      var params = new URLSearchParams(search);
      var value = params.get('xmas');
      if (value === '1') return true;
      if (value === '0') return false;
    } catch (_err){}
    return null;
  }

  function toTimestamp(now){
    if (now === undefined || now === null) return Date.now();
    if (now instanceof Date) return now.getTime();
    if (typeof now === 'number') return now;
    if (typeof now === 'string') return Date.parse(now);
    return NaN;
  }

  function isChristmas(now){
    var override = getQueryOverride();
    if (override !== null) return override;
    var ts = toTimestamp(now);
    if (!Number.isFinite(ts)) return false;
    return ts <= CHRISTMAS_END_MS;
  }

  function prefersReducedMotion(){
    try {
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_err){
      return false;
    }
  }

  function readSnowPref(){
    try {
      var raw = window.localStorage ? window.localStorage.getItem(SNOW_PREF_KEY) : null;
      if (raw === '0') return false;
      if (raw === '1') return true;
    } catch (_err){}
    return true;
  }

  function writeSnowPref(enabled){
    try {
      if (window.localStorage) window.localStorage.setItem(SNOW_PREF_KEY, enabled ? '1' : '0');
    } catch (_err){}
  }

  function isSnowEnabled(){
    return isChristmas() && !prefersReducedMotion() && readSnowPref();
  }

  function resolveLang(){
    try {
      if (window.I18N && typeof window.I18N.getLang === 'function'){
        var i18nLang = window.I18N.getLang();
        if (i18nLang === 'pl' || i18nLang === 'en') return i18nLang;
      }
      if (document.documentElement && document.documentElement.lang === 'pl') return 'pl';
      var search = window.location && window.location.search ? window.location.search : '';
      if (search){
        var paramLang = new URLSearchParams(search).get('lang');
        if (paramLang === 'pl' || paramLang === 'en') return paramLang;
      }
      var stored = window.localStorage ? window.localStorage.getItem('lang') : null;
      if (stored === 'pl' || stored === 'en') return stored;
      if (typeof navigator !== 'undefined' && navigator.language && String(navigator.language).toLowerCase().indexOf('pl') === 0) return 'pl';
    } catch (_err){}
    return 'en';
  }

  function t(key){
    try {
      if (window.I18N && typeof window.I18N.t === 'function'){
        var translated = window.I18N.t(key);
        if (translated) return translated;
      }
    } catch (_err){}
    var lang = resolveLang();
    return (COPY[key] && (COPY[key][lang] || COPY[key].en)) || '';
  }

  function applyDocumentClass(){
    if (typeof document === 'undefined' || !document.documentElement) return false;
    var active = isChristmas();
    if (document.documentElement.classList) document.documentElement.classList.toggle('xmas-edition', active);
    return active;
  }

  function isEligibleSurface(){
    if (typeof document === 'undefined') return false;
    try {
      var pathname = window.location && typeof window.location.pathname === 'string' ? window.location.pathname : '';
      if (pathname.indexOf('/app/auth/callback') === 0) return false;
    } catch (_err){}
    return true;
  }

  function isGameSurface(){
    if (typeof document === 'undefined') return false;
    try {
      if (document.body && document.body.hasAttribute && document.body.hasAttribute('data-game-host')) return true;
      var pathname = window.location && typeof window.location.pathname === 'string' ? window.location.pathname : '';
      if (pathname.indexOf('/games-open/') !== -1) return true;
      if (document.querySelector && document.querySelector('iframe#gameFrame, .game-frame, #gameCanvas')) return true;
    } catch (_err){}
    return false;
  }

  function ensureSeasonalCss(){
    if (typeof document === 'undefined') return;
    if (document.getElementById('xmasSeasonalCss')) return;
    try {
      var pathname = window.location && typeof window.location.pathname === 'string' ? window.location.pathname : '';
      if (pathname.indexOf('/poker/offline/') === 0) return;
      if (document.querySelector && document.querySelector('link[href*="css/seasonal/christmas.css"]')) return;
    } catch (_err){}
    var head = document.head || document.documentElement;
    if (!head || typeof head.appendChild !== 'function' || typeof document.createElement !== 'function') return;
    var link = document.createElement('link');
    link.id = 'xmasSeasonalCss';
    link.rel = 'stylesheet';
    link.href = '/css/seasonal/christmas.css';
    head.appendChild(link);
  }

  function mountLobbyHeader(){
    var modesView = document.getElementById('pokerModesView');
    if (!modesView || document.getElementById('xmasLobbyBanner')) return;
    var banner = document.createElement('div');
    banner.id = 'xmasLobbyBanner';
    banner.className = 'xmas-lobby-banner';

    var garland = document.createElement('span');
    garland.className = 'xmas-lobby-garland';
    garland.setAttribute('aria-hidden', 'true');

    var badge = document.createElement('span');
    badge.id = 'xmasEditionBadge';
    badge.className = 'xmas-lobby-badge';
    badge.dataset.i18n = 'xmasEditionBadge';
    badge.textContent = t('xmasEditionBadge');

    var greeting = document.createElement('span');
    greeting.id = 'xmasGreeting';
    greeting.className = 'xmas-lobby-greeting';
    greeting.dataset.i18n = 'xmasGreeting';
    greeting.textContent = t('xmasGreeting');

    banner.appendChild(garland);
    banner.appendChild(badge);
    banner.appendChild(greeting);

    var heading = modesView.querySelector && modesView.querySelector('[data-i18n="pokerModesHeading"]');
    if (heading && heading.parentNode === modesView) modesView.insertBefore(banner, heading);
    else modesView.insertBefore(banner, modesView.firstChild);
  }

  function mountSnowToggle(){
    var panel = document.getElementById('pokerSocialSettingsPanel');
    var avatarMenu = document.getElementById('avatarMenu');
    var host = panel || avatarMenu;
    if (!host || document.getElementById('xmasSnowSetting')) return;

    var label = document.createElement('label');
    label.id = 'xmasSnowSetting';
    label.className = panel ? 'poker-social-settings__option xmas-snow-setting' : 'avatar-menu__sound xmas-snow-setting';

    var input = document.createElement('input');
    input.type = 'checkbox';
    input.id = 'xmasSnowPreference';
    input.checked = !prefersReducedMotion() && readSnowPref();
    input.disabled = prefersReducedMotion();

    var caption = document.createElement('span');
    caption.id = 'xmasSnowLabel';
    caption.dataset.i18n = 'xmasSnowEffects';
    caption.textContent = t('xmasSnowEffects');

    label.appendChild(input);
    label.appendChild(caption);

    input.addEventListener('change', function(){
      writeSnowPref(input.checked);
      klog('xmas_snow_toggle', { enabled: !!input.checked });
      syncSnow();
    });

    if (panel){
      var soundOption = document.getElementById('mobileSoundSetting');
      if (soundOption && soundOption.parentNode === panel){
        if (soundOption.nextSibling) panel.insertBefore(label, soundOption.nextSibling);
        else panel.appendChild(label);
      } else {
        var firstOption = panel.querySelector && panel.querySelector('.poker-social-settings__option');
        if (firstOption && firstOption.parentNode === panel) panel.insertBefore(label, firstOption);
        else panel.appendChild(label);
      }
    } else {
      var menuSound = document.getElementById('mobileSoundSetting');
      if (menuSound && menuSound.parentNode === host){
        if (menuSound.nextSibling) host.insertBefore(label, menuSound.nextSibling);
        else host.appendChild(label);
      } else {
        host.appendChild(label);
      }
    }
  }

  function syncTextAndToggle(){
    var input = document.getElementById('xmasSnowPreference');
    var reduced = prefersReducedMotion();
    if (input){
      input.disabled = reduced;
      input.checked = !reduced && readSnowPref();
    }
    var label = document.getElementById('xmasSnowLabel');
    if (label) label.textContent = t('xmasSnowEffects');
    var badge = document.getElementById('xmasEditionBadge');
    if (badge) badge.textContent = t('xmasEditionBadge');
    var greeting = document.getElementById('xmasGreeting');
    if (greeting) greeting.textContent = t('xmasGreeting');
  }

  function initFlakes(width, height, count){
    flakes = [];
    flakeCap = count;
    for (var i = 0; i < count; i++){
      flakes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.1 + Math.random() * 1.4,
        vy: 18 + Math.random() * 24,
        vx: (Math.random() - 0.5) * 10,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.34 + Math.random() * 0.36
      });
    }
  }

  function sizeSnowCanvas(canvas){
    var width = Math.max(1, window.innerWidth || document.documentElement.clientWidth || 360);
    var height = Math.max(1, window.innerHeight || document.documentElement.clientHeight || 640);
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var targetCount = isGameSurface() ? GAME_MAX_FLAKES : MAX_FLAKES;
    if (width === snowWidth && height === snowHeight && dpr === snowDpr && flakes && flakeCap === targetCount) return;
    snowWidth = width;
    snowHeight = height;
    snowDpr = dpr;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    if (!flakes || flakeCap !== targetCount) initFlakes(width, height, targetCount);
  }

  function stopSnowLoop(){
    if (rafId !== null && typeof window.cancelAnimationFrame === 'function'){
      window.cancelAnimationFrame(rafId);
    }
    rafId = null;
    lastFrameMs = 0;
  }

  function ensureSnowCanvas(){
    var canvas = document.getElementById('xmasSnowCanvas');
    if (canvas) return canvas;
    if (!document.body) return null;
    canvas = document.createElement('canvas');
    canvas.id = 'xmasSnowCanvas';
    canvas.className = 'xmas-snow-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    return canvas;
  }

  function drawSnowFrame(nowMs){
    rafId = null;
    if (!isSnowEnabled() || document.hidden || !isEligibleSurface()){
      stopSnowLoop();
      return;
    }
    var canvas = document.getElementById('xmasSnowCanvas');
    if (!canvas) return;
    var ctx = null;
    try { ctx = canvas.getContext('2d'); } catch (_err){ ctx = null; }
    if (!ctx) return;

    sizeSnowCanvas(canvas);
    var dt = lastFrameMs ? Math.min((nowMs - lastFrameMs) / 1000, 0.05) : 0.016;
    lastFrameMs = nowMs;

    ctx.setTransform(snowDpr, 0, 0, snowDpr, 0, 0);
    ctx.clearRect(0, 0, snowWidth, snowHeight);
    for (var i = 0; i < flakes.length; i++){
      var flake = flakes[i];
      flake.phase += dt * 1.4;
      flake.x += (flake.vx + Math.sin(flake.phase) * 9) * dt;
      flake.y += flake.vy * dt;
      if (flake.y > snowHeight + 4){
        flake.y = -4;
        flake.x = Math.random() * snowWidth;
      }
      if (flake.x > snowWidth + 4) flake.x = -4;
      else if (flake.x < -4) flake.x = snowWidth + 4;
      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(240, 248, 255, ' + flake.alpha.toFixed(2) + ')';
      ctx.fill();
    }
    if (typeof window.requestAnimationFrame === 'function'){
      rafId = window.requestAnimationFrame(drawSnowFrame);
    }
  }

  function syncSnow(){
    var active = isSnowEnabled() && isEligibleSurface();
    var canvas = document.getElementById('xmasSnowCanvas');
    if (!active){
      stopSnowLoop();
      if (canvas){
        canvas.hidden = true;
        try {
          var ctx = canvas.getContext('2d');
          if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
        } catch (_err){}
      }
      return;
    }
    canvas = ensureSnowCanvas();
    if (!canvas) return;
    canvas.hidden = false;
    sizeSnowCanvas(canvas);
    if (document.hidden){
      stopSnowLoop();
      return;
    }
    if (rafId === null && typeof window.requestAnimationFrame === 'function'){
      lastFrameMs = 0;
      rafId = window.requestAnimationFrame(drawSnowFrame);
    }
  }

  function bindGlobalListeners(){
    if (listenersBound || typeof document === 'undefined') return;
    listenersBound = true;
    document.addEventListener('visibilitychange', syncSnow); // xp-lifecycle-allow:xmas-snow-visibility(2027-02-01)
    document.addEventListener('langchange', syncTextAndToggle);
    if (typeof window.addEventListener === 'function'){
      window.addEventListener('resize', function(){
        var canvas = document.getElementById('xmasSnowCanvas');
        if (canvas && !canvas.hidden) sizeSnowCanvas(canvas);
      });
    }
    if (window.matchMedia){
      try {
        motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        if (motionQuery && typeof motionQuery.addEventListener === 'function'){
          motionQuery.addEventListener('change', function(){
            syncTextAndToggle();
            syncSnow();
          });
        }
      } catch (_err){}
    }
  }

  function sync(){
    var active = applyDocumentClass();
    if (!active){
      stopSnowLoop();
      var oldBanner = document.getElementById('xmasLobbyBanner');
      if (oldBanner && oldBanner.parentNode) oldBanner.parentNode.removeChild(oldBanner);
      var oldSetting = document.getElementById('xmasSnowSetting');
      if (oldSetting && oldSetting.parentNode) oldSetting.parentNode.removeChild(oldSetting);
      var oldCanvas = document.getElementById('xmasSnowCanvas');
      if (oldCanvas && oldCanvas.parentNode) oldCanvas.parentNode.removeChild(oldCanvas);
      var oldCss = document.getElementById('xmasSeasonalCss');
      if (oldCss && oldCss.parentNode) oldCss.parentNode.removeChild(oldCss);
      return false;
    }
    if (isEligibleSurface()){
      ensureSeasonalCss();
      mountLobbyHeader();
      mountSnowToggle();
      syncTextAndToggle();
      bindGlobalListeners();
      syncSnow();
    }
    return true;
  }

  applyDocumentClass();
  if (isChristmas() && isEligibleSurface()) ensureSeasonalCss();

  if (typeof document !== 'undefined'){
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync, { once: true });
    else sync();
  }

  window.ArcadeSeasonal = {
    CHRISTMAS_END: CHRISTMAS_END,
    MAX_FLAKES: MAX_FLAKES,
    GAME_MAX_FLAKES: GAME_MAX_FLAKES,
    isChristmas: isChristmas,
    isGameSurface: isGameSurface,
    isSnowEnabled: isSnowEnabled,
    setSnowEnabled: function(enabled){
      writeSnowPref(!!enabled);
      klog('xmas_snow_toggle', { enabled: !!enabled });
      syncTextAndToggle();
      syncSnow();
      return isSnowEnabled();
    },
    prefersReducedMotion: prefersReducedMotion,
    sync: sync
  };
})();

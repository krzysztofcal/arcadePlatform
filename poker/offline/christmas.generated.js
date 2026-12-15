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
  var SLEIGH_STORAGE_KEY = 'arcade.xmas.sleigh.v1';
  var SLEIGH_CAMPAIGN_CODE = 'xmas-2026-egg';
  var SLEIGH_SVG_SRC = '/poker/assets/seasonal/santa-sleigh.svg';
  var SLEIGH_WEBP_SRC = '/poker/assets/seasonal/santa-sleigh.webp';
  var SLEIGH_IMG_WIDTH = 320;
  var SLEIGH_IMG_HEIGHT = 122;
  var SLEIGH_FLIGHT_MS = 12000;
  var SLEIGH_FIRST_MIN_MS = 3000;
  var SLEIGH_FIRST_MAX_MS = 8000;
  var SLEIGH_ACTIVE_PAUSE_MIN_MS = 2000;
  var SLEIGH_ACTIVE_PAUSE_MAX_MS = 3000;
  var SLEIGH_CAUGHT_REPEAT_MIN_MS = 240000;
  var SLEIGH_CAUGHT_REPEAT_MAX_MS = 360000;
  var SLEIGH_QA_DELAY_MS = 2000;
  var SLEIGH_HEIGHT_MIN_VH = 15;
  var SLEIGH_HEIGHT_MAX_VH = 45;
  var SLEIGH_FLY_CHIP_COUNT = 16;
  var SLEIGH_CHIP_STAGGER_MS = 36;
  var SLEIGH_CHIP_SPRITES = [
    '/poker/assets/chips/chip-red-1.png',
    '/poker/assets/chips/chip-green-1.png',
    '/poker/assets/chips/chip-blue-1.png',
    '/poker/assets/chips/chip-black-1.png',
    '/poker/assets/chips/chip-yellow-1.png',
    '/poker/assets/chips/chip-purple-1.png'
  ];
  var SLEIGH_SPARKS = [
    [-8, 56, '0s'],
    [-18, 66, '0.16s'],
    [-28, 50, '0.32s'],
    [-22, 74, '0.48s'],
    [-38, 60, '0.64s'],
    [-48, 46, '0.8s'],
    [-54, 68, '0.96s']
  ];
  var MAX_FLAKES = 42;
  var GAME_MAX_FLAKES = 18;
  var COPY = {
    xmasEditionBadge: { en: 'Christmas Edition', pl: 'Edycja Świąteczna' },
    xmasGreeting: { en: 'Merry Christmas!', pl: 'Wesołych Świąt!' },
    xmasSnowEffects: { en: 'Effects: snow', pl: 'Efekty: śnieg' },
    xmasCatchSanta: { en: 'Catch Santa!', pl: 'Złap Mikołaja!' },
    xmasSleighClaimedTitle: { en: 'You caught Santa! +{amount} CH', pl: 'Złapałeś Mikołaja! +{amount} CH' },
    xmasSleighClaimedBody: { en: 'Ho ho ho! +{amount} CH has been added to your chip balance.', pl: 'Ho ho ho! +{amount} CH zostało dodane do Twojego salda żetonów.' },
    xmasSleighAlreadyVisited: { en: 'Santa already visited you', pl: 'Mikołaj już Cię odwiedził 🎅' },
    xmasSleighSignInPrompt: { en: 'Sign in to get your gift', pl: 'Zaloguj się, aby odebrać prezent' },
    xmasSleighDialogOk: { en: 'Awesome!', pl: 'Super!' },
    xmasSleighDialogClose: { en: 'Close', pl: 'Zamknij' }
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
  var sleighScheduleTimer = null;
  var sleighFlightTimer = null;
  var sleighActiveBtn = null;
  var sleighFlightCaught = false;
  var sleighClaimInFlight = false;
  var sleighHasFlownOnce = false;
  var sleighFlightSeq = 0;
  var sleighLastRtl = false;
  var sleighLastHeightVh = null;
  var sleighResolvedSrc = null;
  var sleighWebpProbing = false;
  var sleighKnownUserId = null;
  var sleighKnownUserCaught = false;
  var sleighUserStateChecking = false;
  var sleighToastTimer = null;
  var sleighDialogDelayTimer = null;
  var sleighChipLandTimer = null;
  var sleighChipCleanupTimer = null;
  var sleighChipsRafId = null;
  var sleighCountRafId = null;
  var closeSleighDialog = null;
  var caughtUsers = Object.create(null);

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
      if (pathname.indexOf('/games-open/') !== -1 || pathname.indexOf('/games/') !== -1) return true;
      if (/^\/(?:play|game(?:_cats|_trex)?)\.html$/i.test(pathname)) return true;
      if (document.querySelector && document.querySelector('iframe#gameFrame, iframe#game-frame, .game-frame, #gameCanvas')) return true;
    } catch (_err){}
    return false;
  }

  function isPokerTableSurface(){
    if (typeof document === 'undefined') return false;
    try {
      var pathname = window.location && typeof window.location.pathname === 'string' ? window.location.pathname : '';
      if (pathname.indexOf('/poker/table') !== -1 || pathname.indexOf('/poker/offline/') === 0) return true;
      if (document.getElementById('pokerTableScreen')) return true;
    } catch (_err){}
    return false;
  }

  function isSleighEligibleSurface(){
    if (!isEligibleSurface() || isGameSurface() || isPokerTableSurface()) return false;
    try {
      if (document.querySelector && document.querySelector('.topbar')) return true;
      if (document.getElementById('pokerModesView')) return true;
      if (document.body && document.body.classList && document.body.classList.contains('poker-lobby')) return true;
    } catch (_err){}
    return false;
  }

  function isSleighNowOverride(){
    try {
      var search = window.location && typeof window.location.search === 'string' ? window.location.search : '';
      if (!search) return false;
      if (typeof URLSearchParams === 'function') return new URLSearchParams(search).get('sleigh') === 'now';
      return /(?:^|[?&])sleigh=now(?:&|$)/.test(search);
    } catch (_err){
      return false;
    }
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
    var sleighBtn = document.getElementById('xmasSleighBtn');
    if (sleighBtn && sleighBtn.setAttribute) sleighBtn.setAttribute('aria-label', t('xmasCatchSanta'));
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

  function setTimer(fn, ms){
    var setter = (typeof window !== 'undefined' && typeof window.setTimeout === 'function')
      ? window.setTimeout
      : (typeof setTimeout === 'function' ? setTimeout : null);
    return setter ? setter(fn, ms) : null;
  }

  function clearTimer(id){
    if (id === null || id === undefined) return;
    var clearer = (typeof window !== 'undefined' && typeof window.clearTimeout === 'function')
      ? window.clearTimeout
      : (typeof clearTimeout === 'function' ? clearTimeout : null);
    if (clearer) clearer(id);
  }

  function readCaughtMap(){
    try {
      var raw = window.localStorage ? window.localStorage.getItem(SLEIGH_STORAGE_KEY) : null;
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch (_err){
      return {};
    }
  }

  function hasCaughtUser(userId){
    if (!userId) return false;
    var key = String(userId);
    if (caughtUsers[key]) return true;
    var map = readCaughtMap();
    if (map[key]){
      caughtUsers[key] = true;
      return true;
    }
    return false;
  }

  function markCaughtUser(userId){
    if (!userId) return;
    var key = String(userId);
    caughtUsers[key] = true;
    sleighKnownUserId = key;
    sleighKnownUserCaught = true;
    try {
      if (window.localStorage && typeof window.localStorage.setItem === 'function'){
        var map = readCaughtMap();
        map[key] = 1;
        window.localStorage.setItem(SLEIGH_STORAGE_KEY, JSON.stringify(map));
      }
    } catch (_err){}
  }

  function formatSleighAmount(value){
    var num = Number(value);
    return Number.isFinite(num) && num > 0 ? Math.trunc(num).toLocaleString() : '500';
  }

  function formatTopbarBalance(value){
    var num = Number(value);
    if (!Number.isFinite(num)) return '—';
    try {
      var formatKey = 'format' + 'CompactNumber';
      var formatter = window && window.ArcadeFormat && typeof window.ArcadeFormat[formatKey] === 'function'
        ? window.ArcadeFormat[formatKey]
        : null;
      return formatter ? formatter(num) : String(Math.round(num));
    } catch (_err){
      return String(Math.round(num));
    }
  }

  function parseDisplayedBalance(text){
    if (typeof text !== 'string') return null;
    var trimmed = text.trim();
    if (!trimmed) return null;
    var compactMatch = /^([0-9]+(?:[.,][0-9]+)?)\s*([kmb])$/i.exec(trimmed);
    if (compactMatch){
      var baseNum = Number(compactMatch[1].replace(',', '.'));
      var multMap = { k: 1000, m: 1000000, b: 1000000000 };
      var mult = multMap[compactMatch[2].toLowerCase()] || 1;
      return Number.isFinite(baseNum) && baseNum >= 0 ? Math.round(baseNum * mult) : null;
    }
    var cleaned = trimmed.replace(/[^0-9.\-]/g, '');
    if (!cleaned) return null;
    var parsed = Number(cleaned);
    return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed) : null;
  }

  function unlockTopbarCount(){
    var amountEl = typeof document !== 'undefined' ? document.getElementById('chipBadgeAmount') : null;
    if (amountEl && amountEl.dataset && amountEl.dataset.xmasCountLock){
      delete amountEl.dataset.xmasCountLock;
    }
  }

  function readPreviousBalance(){
    try {
      if (window.UserUiState && typeof window.UserUiState.readActiveSlice === 'function'){
        var cached = window.UserUiState.readActiveSlice('chips');
        if (cached && Number.isSafeInteger(cached.balance) && cached.balance >= 0) return cached.balance;
      }
    } catch (_err){}
    var amountEl = typeof document !== 'undefined' ? document.getElementById('chipBadgeAmount') : null;
    return amountEl ? parseDisplayedBalance(amountEl.textContent) : null;
  }

  function setBalanceDisplays(value){
    var amountEl = document.getElementById('chipBadgeAmount');
    var accountEl = document.getElementById('chipBalanceValue');
    if (amountEl) amountEl.textContent = formatTopbarBalance(value);
    if (accountEl) accountEl.textContent = Math.trunc(value).toLocaleString();
  }

  function ensureFxLayer(){
    var layer = document.getElementById('xmasFxLayer');
    if (layer) return layer;
    if (!document.body || typeof document.createElement !== 'function') return null;
    layer = document.createElement('div');
    layer.id = 'xmasFxLayer';
    layer.className = 'xmas-fx-layer';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
    return layer;
  }

  function spawnBurst(x, y, count){
    var layer = ensureFxLayer();
    if (!layer || prefersReducedMotion()) return;
    var total = count || 16;
    for (var i = 0; i < total; i++){
      var star = document.createElement('span');
      star.className = i % 2 === 0 ? 'xmas-burst-star' : 'xmas-burst-star xmas-burst-star--snow';
      var angle = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.35;
      var dist = 34 + Math.random() * 58;
      if (star.style){
        star.style.left = Math.round(x) + 'px';
        star.style.top = Math.round(y) + 'px';
        if (typeof star.style.setProperty === 'function'){
          star.style.setProperty('--bx', Math.round(Math.cos(angle) * dist) + 'px');
          star.style.setProperty('--by', Math.round(Math.sin(angle) * dist) + 'px');
        }
      }
      layer.appendChild(star);
    }
    setTimer(function(){
      if (!layer.parentNode) return;
      var stars = layer.children ? Array.prototype.slice.call(layer.children) : [];
      for (var j = 0; j < stars.length; j++){
        if (stars[j].className && stars[j].className.indexOf('xmas-burst-star') !== -1){
          layer.removeChild(stars[j]);
        }
      }
    }, 900);
  }

  function resolveChipTargetCoords(){
    var target = document.getElementById('chipBadgeAmount') || document.getElementById('chipBadge');
    if (target && typeof target.getBoundingClientRect === 'function'){
      var rect = target.getBoundingClientRect();
      if (rect && (rect.width > 0 || rect.height > 0)){
        return { x: rect.left + rect.width * 0.5, y: rect.top + rect.height * 0.5 };
      }
    }
    var width = window.innerWidth || 1280;
    return { x: Math.max(40, width - 130), y: 28 };
  }

  function spawnChipSpark(layer, x, y){
    if (!layer || typeof document.createElement !== 'function') return;
    var spark = document.createElement('span');
    spark.className = 'xmas-chip-spark';
    if (spark.style){
      spark.style.transform = 'translate3d(' + Math.round(x) + 'px,' + Math.round(y) + 'px,0)';
    }
    layer.appendChild(spark);
    setTimer(function(){
      if (spark.parentNode) spark.parentNode.removeChild(spark);
    }, 360);
  }

  function spawnBadgeFloatLabel(layer, target, awardAmount){
    if (!layer || typeof document.createElement !== 'function') return;
    var oldFloat = document.getElementById('xmasChipFloat');
    if (oldFloat && oldFloat.parentNode) oldFloat.parentNode.removeChild(oldFloat);
    var label = document.createElement('span');
    label.id = 'xmasChipFloat';
    label.className = 'xmas-chip-float';
    label.textContent = '+' + formatSleighAmount(awardAmount) + ' CH';
    var viewW = window.innerWidth || 1280;
    var fxX = Math.max(46, Math.min(viewW - 46, Math.round(target.x)));
    var fxY = Math.max(36, Math.round(target.y + 18));
    if (label.style){
      label.style.left = fxX + 'px';
      label.style.top = fxY + 'px';
    }
    layer.appendChild(label);
    setTimer(function(){
      if (label.parentNode) label.parentNode.removeChild(label);
    }, 1150);
  }

  function triggerBadgeLandEffects(layer, target, awardAmount, finalBalance, prevBalance){
    var badge = document.getElementById('chipBadge');
    if (badge && badge.classList){
      badge.classList.remove('xmas-chip-badge-pulse');
      badge.classList.remove('xmas-chip-badge-glow');
      if (prefersReducedMotion()){
        badge.classList.add('xmas-chip-badge-glow');
      } else {
        badge.classList.add('xmas-chip-badge-pulse');
      }
    }
    spawnBadgeFloatLabel(layer, target, awardAmount);
    animateTopbarBalanceCountUp(awardAmount, finalBalance, prevBalance);
    setTimer(function(){
      if (badge && badge.classList){
        badge.classList.remove('xmas-chip-badge-pulse');
        badge.classList.remove('xmas-chip-badge-glow');
      }
    }, 1250);
  }

  function spawnFlyingChips(originX, originY, reward){
    var opts = (reward && typeof reward === 'object') ? reward : { count: reward };
    var awardAmount = Number.isSafeInteger(Number(opts.amount)) && Number(opts.amount) > 0 ? Number(opts.amount) : 500;
    var finalBalance = Number.isSafeInteger(Number(opts.finalBalance)) && Number(opts.finalBalance) >= 0 ? Number(opts.finalBalance) : null;
    var prevBalance = Number.isSafeInteger(Number(opts.prevBalance)) && Number(opts.prevBalance) >= 0 ? Number(opts.prevBalance) : null;
    var layer = ensureFxLayer();
    var target = resolveChipTargetCoords();
    if (!layer || prefersReducedMotion()){
      unlockTopbarCount();
      if (finalBalance !== null) setBalanceDisplays(finalBalance);
      triggerBadgeLandEffects(layer, target, awardAmount, finalBalance, prevBalance);
      return;
    }

    var total = opts.count || SLEIGH_FLY_CHIP_COUNT;
    var specs = [];
    var minLandMs = Infinity;
    var maxEndMs = 0;

    for (var i = 0; i < total; i++){
      var chip = document.createElement('span');
      chip.className = 'xmas-fly-chip';
      var sprite = document.createElement('img');
      sprite.className = 'xmas-fly-chip__img';
      sprite.src = SLEIGH_CHIP_SPRITES[i % SLEIGH_CHIP_SPRITES.length];
      sprite.alt = '';
      sprite.width = 28;
      sprite.height = 28;
      sprite.setAttribute('width', '28');
      sprite.setAttribute('height', '28');
      sprite.decoding = 'async';
      var sparkGlow = document.createElement('span');
      sparkGlow.className = 'xmas-fly-chip__spark';
      chip.appendChild(sprite);
      chip.appendChild(sparkGlow);

      var p0x = originX + (Math.random() - 0.5) * 52;
      var p0y = originY + (Math.random() - 0.5) * 34;
      var p2x = target.x + (Math.random() - 0.5) * 10;
      var p2y = target.y + (Math.random() - 0.5) * 8;
      var sideSign = i % 2 === 0 ? 1 : -1;
      var cpx = (p0x + p2x) * 0.5 + sideSign * (55 + Math.random() * 75);
      var cpy = Math.max(18, p0y * 0.36 + p2y * 0.64 - 22 + (Math.random() - 0.5) * 28);
      var delayMs = i * SLEIGH_CHIP_STAGGER_MS;
      var durMs = 740 + (i % 4) * 40;
      var startRot = (Math.random() - 0.5) * 40;
      var spinDeg = sideSign * (200 + Math.random() * 140);

      if (chip.style){
        chip.style.opacity = '0';
        chip.style.transform = 'translate3d(' + Math.round(p0x) + 'px,' + Math.round(p0y) + 'px,0) scale(1) rotate(' + Math.round(startRot) + 'deg)';
      }
      layer.appendChild(chip);
      specs.push({
        el: chip,
        p0x: p0x,
        p0y: p0y,
        cpx: cpx,
        cpy: cpy,
        p2x: p2x,
        p2y: p2y,
        delayMs: delayMs,
        durMs: durMs,
        startRot: startRot,
        spinDeg: spinDeg,
        lastSparkAt: -200
      });
      if (delayMs + durMs < minLandMs) minLandMs = delayMs + durMs;
      if (delayMs + durMs > maxEndMs) maxEndMs = delayMs + durMs;
    }

    var landed = false;
    function markFirstLanded(){
      if (landed) return;
      landed = true;
      triggerBadgeLandEffects(layer, target, awardAmount, finalBalance, prevBalance);
    }

    function cleanupChips(){
      if (sleighChipsRafId !== null && typeof window.cancelAnimationFrame === 'function'){
        window.cancelAnimationFrame(sleighChipsRafId);
        sleighChipsRafId = null;
      }
      for (var k = 0; k < specs.length; k++){
        if (specs[k].el && specs[k].el.parentNode) specs[k].el.parentNode.removeChild(specs[k].el);
      }
    }

    if (sleighChipsRafId !== null && typeof window.cancelAnimationFrame === 'function'){
      window.cancelAnimationFrame(sleighChipsRafId);
      sleighChipsRafId = null;
    }
    if (sleighChipLandTimer !== null){ clearTimer(sleighChipLandTimer); sleighChipLandTimer = null; }
    if (sleighChipCleanupTimer !== null){ clearTimer(sleighChipCleanupTimer); sleighChipCleanupTimer = null; }

    if (typeof window.requestAnimationFrame !== 'function'){
      sleighChipLandTimer = setTimer(function(){
        sleighChipLandTimer = null;
        markFirstLanded();
      }, minLandMs);
      sleighChipCleanupTimer = setTimer(function(){
        sleighChipCleanupTimer = null;
        cleanupChips();
      }, maxEndMs + 80);
      return;
    }

    var startAt = null;
    function step(ts){
      if (startAt === null) startAt = ts;
      var elapsed = Math.max(0, ts - startAt);
      var anyActive = false;
      for (var j = 0; j < specs.length; j++){
        var s = specs[j];
        var local = elapsed - s.delayMs;
        if (local < 0){
          anyActive = true;
          continue;
        }
        var u = Math.min(1, local / s.durMs);
        var e = 1 - Math.pow(1 - u, 2.2);
        var inv = 1 - e;
        var x = inv * inv * s.p0x + 2 * inv * e * s.cpx + e * e * s.p2x;
        var y = inv * inv * s.p0y + 2 * inv * e * s.cpy + e * e * s.p2y;
        var scale = 1 - 0.45 * e;
        var rot = s.startRot + s.spinDeg * e;
        var opacity = u < 0.12 ? (u / 0.12) : (u > 0.9 ? Math.max(0, (1 - u) / 0.1) : 1);
        if (s.el && s.el.style){
          s.el.style.opacity = opacity.toFixed(2);
          s.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(' + scale.toFixed(3) + ') rotate(' + rot.toFixed(1) + 'deg)';
        }
        if (u > 0.08 && u < 0.88 && elapsed - s.lastSparkAt >= 120){
          s.lastSparkAt = elapsed;
          spawnChipSpark(layer, x, y);
        }
        if (u >= 1){
          markFirstLanded();
          if (s.el && s.el.parentNode) s.el.parentNode.removeChild(s.el);
        } else {
          anyActive = true;
        }
      }
      if (anyActive){
        sleighChipsRafId = window.requestAnimationFrame(step);
      } else {
        sleighChipsRafId = null;
        markFirstLanded();
        cleanupChips();
      }
    }
    sleighChipsRafId = window.requestAnimationFrame(step);
  }

  function animateTopbarBalanceCountUp(awardAmount, finalBalance, prevBalance){
    var amountEl = document.getElementById('chipBadgeAmount');
    var target = Number.isSafeInteger(Number(finalBalance)) && Number(finalBalance) >= 0 ? Number(finalBalance) : null;
    if (target === null && prevBalance !== null) target = prevBalance + awardAmount;
    if (target === null && amountEl){
      var currentParsed = parseDisplayedBalance(amountEl.textContent);
      if (currentParsed !== null) target = currentParsed + awardAmount;
    }
    if (target === null){
      unlockTopbarCount();
      return;
    }
    var start = (prevBalance !== null && prevBalance < target) ? prevBalance : Math.max(0, target - awardAmount);
    if (sleighCountRafId !== null && typeof window.cancelAnimationFrame === 'function'){
      window.cancelAnimationFrame(sleighCountRafId);
      sleighCountRafId = null;
    }
    if (prefersReducedMotion() || typeof window.requestAnimationFrame !== 'function'){
      unlockTopbarCount();
      setBalanceDisplays(target);
      return;
    }
    setBalanceDisplays(start);
    var durationMs = 520;
    var startAt = null;
    function step(ts){
      if (startAt === null) startAt = ts;
      var progress = Math.min(1, Math.max(0, (ts - startAt) / durationMs));
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = Math.round(start + (target - start) * eased);
      setBalanceDisplays(value);
      if (progress < 1){
        sleighCountRafId = window.requestAnimationFrame(step);
      } else {
        sleighCountRafId = null;
        unlockTopbarCount();
        setBalanceDisplays(target);
      }
    }
    sleighCountRafId = window.requestAnimationFrame(step);
  }

  function clearSleighToast(){
    if (sleighToastTimer !== null){
      clearTimer(sleighToastTimer);
      sleighToastTimer = null;
    }
    var existing = document.getElementById('xmasSleighToast');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
  }

  function showSleighToast(message, linkHref){
    if (!document.body || typeof document.createElement !== 'function') return;
    clearSleighToast();
    var toast = document.createElement('div');
    toast.id = 'xmasSleighToast';
    toast.className = 'xmas-sleigh-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');

    if (linkHref){
      var link = document.createElement('a');
      link.className = 'xmas-sleigh-toast__link';
      link.href = linkHref;
      link.textContent = message;
      toast.appendChild(link);
    } else {
      var text = document.createElement('span');
      text.textContent = message;
      toast.appendChild(text);
    }

    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'xmas-sleigh-toast__close';
    close.setAttribute('aria-label', t('xmasSleighDialogClose'));
    close.textContent = '×';
    close.addEventListener('click', clearSleighToast);
    toast.appendChild(close);

    document.body.appendChild(toast);
    sleighToastTimer = setTimer(clearSleighToast, 5500);
  }

  function showSleighDialog(titleText, bodyText){
    if (closeSleighDialog) closeSleighDialog();
    var dialog = document.getElementById('xmasSleighDialog');
    if (!dialog && document.body && typeof document.createElement === 'function'){
      dialog = document.createElement('dialog');
      dialog.id = 'xmasSleighDialog';
      dialog.className = 'account-delete-dialog xmas-egg-dialog';
      dialog.setAttribute('aria-labelledby', 'xmasSleighDialogTitle');
      dialog.setAttribute('aria-describedby', 'xmasSleighDialogBody');

      var content = document.createElement('div');
      content.className = 'account-delete-dialog__content';

      var head = document.createElement('div');
      head.className = 'sh';
      var heading = document.createElement('h2');
      heading.id = 'xmasSleighDialogTitle';
      heading.className = 'h2';
      var closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.id = 'xmasSleighDialogClose';
      closeBtn.className = 'close';
      closeBtn.textContent = '×';
      head.appendChild(heading);
      head.appendChild(closeBtn);

      var body = document.createElement('p');
      body.id = 'xmasSleighDialogBody';
      body.className = 'sub';

      var actions = document.createElement('div');
      actions.className = 'account-delete-dialog__actions';
      var okBtn = document.createElement('button');
      okBtn.type = 'button';
      okBtn.id = 'xmasSleighDialogOk';
      okBtn.className = 'btn gh xmas-egg-dialog__ok';
      actions.appendChild(okBtn);

      content.appendChild(head);
      content.appendChild(body);
      content.appendChild(actions);
      dialog.appendChild(content);
      document.body.appendChild(dialog);
    }
    if (!dialog){
      showSleighToast(titleText);
      return;
    }
    var titleNode = document.getElementById('xmasSleighDialogTitle');
    var bodyNode = document.getElementById('xmasSleighDialogBody');
    var okNode = document.getElementById('xmasSleighDialogOk');
    var closeNode = document.getElementById('xmasSleighDialogClose');
    if (titleNode) titleNode.textContent = titleText || '';
    if (bodyNode) bodyNode.textContent = bodyText || '';
    if (okNode) okNode.textContent = t('xmasSleighDialogOk');
    if (closeNode && closeNode.setAttribute) closeNode.setAttribute('aria-label', t('xmasSleighDialogClose'));

    var previousFocus = document.activeElement || null;
    function finish(){
      if (typeof dialog.removeEventListener === 'function'){
        dialog.removeEventListener('cancel', onClose);
        dialog.removeEventListener('close', onClose);
        dialog.removeEventListener('click', onBackdrop);
        dialog.removeEventListener('keydown', onKeydown);
      }
      if (closeNode && typeof closeNode.removeEventListener === 'function') closeNode.removeEventListener('click', onClose);
      if (okNode && typeof okNode.removeEventListener === 'function') okNode.removeEventListener('click', onClose);
      closeSleighDialog = null;
      if (dialog.open && typeof dialog.close === 'function') dialog.close();
      else {
        dialog.open = false;
        if (typeof dialog.removeAttribute === 'function') dialog.removeAttribute('open');
      }
      if (previousFocus && typeof previousFocus.focus === 'function'){
        try { previousFocus.focus(); } catch (_err){}
      }
    }
    function onClose(event){
      if (event && typeof event.preventDefault === 'function') event.preventDefault();
      finish();
    }
    function onBackdrop(event){
      if (event && event.target === dialog) finish();
    }
    function onKeydown(event){
      if (!event) return;
      if (event.key === 'Escape'){ onClose(event); return; }
      if (event.key !== 'Tab') return;
      var first = closeNode || okNode;
      var last = okNode || closeNode;
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first){ event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last){ event.preventDefault(); first.focus(); }
    }
    closeSleighDialog = finish;
    dialog.addEventListener('cancel', onClose);
    dialog.addEventListener('close', onClose);
    dialog.addEventListener('click', onBackdrop);
    dialog.addEventListener('keydown', onKeydown);
    if (closeNode) closeNode.addEventListener('click', onClose);
    if (okNode) okNode.addEventListener('click', onClose);
    try {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else {
        dialog.open = true;
        if (typeof dialog.setAttribute === 'function') dialog.setAttribute('open', '');
      }
      if (okNode && typeof okNode.focus === 'function') okNode.focus();
    } catch (_err){
      finish();
      showSleighToast(titleText);
    }
  }

  function clearActiveSleigh(){
    if (sleighFlightTimer !== null){
      clearTimer(sleighFlightTimer);
      sleighFlightTimer = null;
    }
    var btn = sleighActiveBtn || document.getElementById('xmasSleighBtn');
    if (btn && btn.parentNode) btn.parentNode.removeChild(btn);
    sleighActiveBtn = null;
  }

  function cancelSleighTimers(){
    if (sleighScheduleTimer !== null){
      clearTimer(sleighScheduleTimer);
      sleighScheduleTimer = null;
    }
    if (sleighDialogDelayTimer !== null){
      clearTimer(sleighDialogDelayTimer);
      sleighDialogDelayTimer = null;
    }
    if (sleighChipLandTimer !== null){
      clearTimer(sleighChipLandTimer);
      sleighChipLandTimer = null;
    }
    if (sleighChipCleanupTimer !== null){
      clearTimer(sleighChipCleanupTimer);
      sleighChipCleanupTimer = null;
    }
    if (sleighChipsRafId !== null && typeof window.cancelAnimationFrame === 'function'){
      window.cancelAnimationFrame(sleighChipsRafId);
      sleighChipsRafId = null;
    }
    if (sleighCountRafId !== null && typeof window.cancelAnimationFrame === 'function'){
      window.cancelAnimationFrame(sleighCountRafId);
      sleighCountRafId = null;
    }
    unlockTopbarCount();
    clearActiveSleigh();
  }

  function cleanupSleigh(){
    cancelSleighTimers();
    clearSleighToast();
    if (closeSleighDialog) closeSleighDialog();
    var layer = document.getElementById('xmasFxLayer');
    if (layer && layer.parentNode) layer.parentNode.removeChild(layer);
  }

  function randomRangeInt(minMs, maxMs){
    return minMs + Math.floor(Math.random() * (maxMs - minMs + 1));
  }

  function resolveSleighSrc(){
    return sleighResolvedSrc || SLEIGH_SVG_SRC;
  }

  function probeSleighWebp(){
    if (sleighResolvedSrc !== null || sleighWebpProbing) return;
    if (typeof window === 'undefined' || typeof window.Image !== 'function'){
      sleighResolvedSrc = SLEIGH_SVG_SRC;
      return;
    }
    sleighWebpProbing = true;
    try {
      var probe = new window.Image();
      probe.onload = function(){
        sleighWebpProbing = false;
        var hasSize = (probe.naturalWidth === undefined || probe.naturalWidth > 0) && (probe.naturalHeight === undefined || probe.naturalHeight > 0);
        sleighResolvedSrc = hasSize ? SLEIGH_WEBP_SRC : SLEIGH_SVG_SRC;
      };
      probe.onerror = function(){
        sleighWebpProbing = false;
        sleighResolvedSrc = SLEIGH_SVG_SRC;
      };
      probe.src = SLEIGH_WEBP_SRC;
    } catch (_err){
      sleighWebpProbing = false;
      sleighResolvedSrc = SLEIGH_SVG_SRC;
    }
  }

  function refreshKnownCaughtState(){
    if (sleighUserStateChecking) return;
    if (!window.SupabaseAuth || typeof window.SupabaseAuth.getCurrentUser !== 'function') return;
    sleighUserStateChecking = true;
    resolveCurrentUser().then(function(user){
      sleighUserStateChecking = false;
      var nextId = (user && user.id && user.is_anonymous !== true) ? String(user.id) : null;
      var nextCaught = nextId ? hasCaughtUser(nextId) : false;
      sleighKnownUserId = nextId;
      if (nextCaught === sleighKnownUserCaught) return;
      sleighKnownUserCaught = nextCaught;
      if (nextCaught && !sleighHasFlownOnce && !isSleighNowOverride() && sleighScheduleTimer !== null){
        clearTimer(sleighScheduleTimer);
        sleighScheduleTimer = null;
        scheduleNextSleighFlight();
      }
    }).catch(function(){
      sleighUserStateChecking = false;
    });
  }

  function pickSleighRoute(){
    sleighFlightSeq += 1;
    var rtl = sleighFlightSeq === 1 ? (Math.random() < 0.5) : !sleighLastRtl;
    sleighLastRtl = rtl;
    var span = SLEIGH_HEIGHT_MAX_VH - SLEIGH_HEIGHT_MIN_VH;
    var topVh = Math.round((SLEIGH_HEIGHT_MIN_VH + Math.random() * span) * 10) / 10;
    if (sleighLastHeightVh !== null && Math.abs(topVh - sleighLastHeightVh) < 5){
      topVh = Math.round((SLEIGH_HEIGHT_MIN_VH + ((topVh - SLEIGH_HEIGHT_MIN_VH + 13) % span)) * 10) / 10;
    }
    sleighLastHeightVh = topVh;
    return { rtl: rtl, topVh: topVh };
  }

  function scheduleNextSleighFlight(){
    if (sleighScheduleTimer !== null || sleighActiveBtn) return;
    if (!isChristmas() || document.hidden || !isSleighEligibleSurface()) return;
    var delay;
    if (!sleighHasFlownOnce && isSleighNowOverride()){
      delay = SLEIGH_QA_DELAY_MS;
    } else if (sleighKnownUserCaught){
      delay = randomRangeInt(SLEIGH_CAUGHT_REPEAT_MIN_MS, SLEIGH_CAUGHT_REPEAT_MAX_MS);
    } else if (!sleighHasFlownOnce){
      delay = randomRangeInt(SLEIGH_FIRST_MIN_MS, SLEIGH_FIRST_MAX_MS);
    } else {
      delay = randomRangeInt(SLEIGH_ACTIVE_PAUSE_MIN_MS, SLEIGH_ACTIVE_PAUSE_MAX_MS);
    }
    sleighScheduleTimer = setTimer(function(){
      sleighScheduleTimer = null;
      launchSleighFlight();
    }, delay);
  }

  async function resolveCurrentUser(){
    try {
      if (window.SupabaseAuth && typeof window.SupabaseAuth.getCurrentUser === 'function'){
        return await window.SupabaseAuth.getCurrentUser();
      }
    } catch (_err){}
    return null;
  }

  async function handleSleighCatch(event){
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    if (sleighFlightCaught || sleighClaimInFlight) return;
    sleighFlightCaught = true;

    var btn = sleighActiveBtn || (event && event.currentTarget) || document.getElementById('xmasSleighBtn');
    var rect = btn && typeof btn.getBoundingClientRect === 'function'
      ? btn.getBoundingClientRect()
      : { left: (window.innerWidth || 390) * 0.5 - 120, top: 140, width: 240, height: 92 };
    var originX = rect.left + (rect.width || 240) * 0.5;
    var originY = rect.top + (rect.height || 92) * 0.5;

    clearActiveSleigh();
    if (sleighScheduleTimer !== null){
      clearTimer(sleighScheduleTimer);
      sleighScheduleTimer = null;
    }

    try {
      var user = await resolveCurrentUser();
      if (!user || user.is_anonymous === true || !user.id){
        sleighKnownUserId = null;
        sleighKnownUserCaught = false;
        spawnBurst(originX, originY, 16);
        showSleighToast(t('xmasSleighSignInPrompt'), '/account.html');
        return;
      }

      sleighKnownUserId = String(user.id);
      if (hasCaughtUser(user.id)){
        sleighKnownUserCaught = true;
        spawnBurst(originX, originY, 12);
        showSleighToast(t('xmasSleighAlreadyVisited'));
        return;
      }

      if (!window.ChipsClient || typeof window.ChipsClient.claimBonusCampaign !== 'function'){
        spawnBurst(originX, originY, 12);
        return;
      }

      var prevBalance = readPreviousBalance();
      var amountElLock = document.getElementById('chipBadgeAmount');
      if (!prefersReducedMotion() && amountElLock && amountElLock.dataset){
        amountElLock.dataset.xmasCountLock = '1';
      }

      sleighClaimInFlight = true;
      var result = await window.ChipsClient.claimBonusCampaign(SLEIGH_CAMPAIGN_CODE);
      if (result && result.claimed === true){
        markCaughtUser(user.id);
        var amount = Number.isSafeInteger(Number(result.amount)) && Number(result.amount) > 0 ? Number(result.amount) : 500;
        var formattedAmount = formatSleighAmount(amount);
        var finalBalance = result.account && Number.isSafeInteger(Number(result.account.balance)) && Number(result.account.balance) >= 0
          ? Number(result.account.balance)
          : null;
        spawnBurst(originX, originY, 22);
        spawnFlyingChips(originX, originY, { amount: amount, finalBalance: finalBalance, prevBalance: prevBalance });
        if (typeof window.ChipsClient.fetchBalance === 'function' && finalBalance === null){
          try { window.ChipsClient.fetchBalance(); } catch (_balErr){}
        }
        try {
          if (window.MobilePokerAudio && typeof window.MobilePokerAudio.play === 'function') window.MobilePokerAudio.play('bonus_coins');
        } catch (_audioErr){}
        var dialogTitle = t('xmasSleighClaimedTitle').replace('{amount}', formattedAmount);
        var dialogBody = t('xmasSleighClaimedBody').replace('{amount}', formattedAmount);
        if (prefersReducedMotion()){
          showSleighDialog(dialogTitle, dialogBody);
        } else {
          sleighDialogDelayTimer = setTimer(function(){
            sleighDialogDelayTimer = null;
            showSleighDialog(dialogTitle, dialogBody);
          }, 1450);
        }
        klog('xmas_sleigh_claimed', { amount: amount });
        return;
      }
      unlockTopbarCount();
      if (result && (result.alreadyClaimed === true || result.reason === 'already_claimed')){
        markCaughtUser(user.id);
        spawnBurst(originX, originY, 12);
        showSleighToast(t('xmasSleighAlreadyVisited'));
        return;
      }
      spawnBurst(originX, originY, 12);
    } catch (err){
      unlockTopbarCount();
      spawnBurst(originX, originY, 12);
      klog('xmas_sleigh_claim_failed', { code: err && err.code ? err.code : 'request_failed' });
    } finally {
      sleighClaimInFlight = false;
      scheduleNextSleighFlight();
    }
  }

  function launchSleighFlight(){
    if (!isChristmas() || document.hidden || !isSleighEligibleSurface() || sleighActiveBtn || !document.body) return;
    if (typeof document.createElement !== 'function') return;
    var existing = document.getElementById('xmasSleighBtn');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);

    sleighHasFlownOnce = true;
    sleighFlightCaught = false;

    var reduced = prefersReducedMotion();
    var route = pickSleighRoute();
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'xmasSleighBtn';
    btn.className = reduced
      ? 'xmas-sleigh xmas-sleigh--reduced'
      : (route.rtl ? 'xmas-sleigh xmas-sleigh--rtl' : 'xmas-sleigh xmas-sleigh--ltr');
    btn.setAttribute('aria-label', t('xmasCatchSanta'));
    btn.dataset.motion = reduced ? 'reduced' : 'fly';
    btn.dataset.dir = reduced ? 'static' : (route.rtl ? 'rtl' : 'ltr');
    btn.dataset.heightVh = String(route.topVh);
    if (!reduced && btn.style && typeof btn.style.setProperty === 'function'){
      btn.style.setProperty('--sleigh-top', route.topVh + 'vh');
    }

    var stage = document.createElement('span');
    stage.className = 'xmas-sleigh__stage';
    stage.setAttribute('aria-hidden', 'true');

    var img = document.createElement('img');
    img.width = SLEIGH_IMG_WIDTH;
    img.height = SLEIGH_IMG_HEIGHT;
    img.setAttribute('width', String(SLEIGH_IMG_WIDTH));
    img.setAttribute('height', String(SLEIGH_IMG_HEIGHT));
    img.src = resolveSleighSrc();
    img.alt = '';
    img.className = 'xmas-sleigh__art';
    img.setAttribute('aria-hidden', 'true');
    img.decoding = 'async';
    img.setAttribute('decoding', 'async');
    if (img.src && img.src.indexOf(SLEIGH_WEBP_SRC) !== -1 && typeof img.addEventListener === 'function'){
      img.addEventListener('error', function(){
        sleighResolvedSrc = SLEIGH_SVG_SRC;
        img.src = SLEIGH_SVG_SRC;
      }, { once: true });
    }
    stage.appendChild(img);

    if (!reduced){
      for (var i = 0; i < SLEIGH_SPARKS.length; i++){
        var spark = document.createElement('span');
        spark.className = 'xmas-sleigh__spark';
        spark.setAttribute('aria-hidden', 'true');
        if (spark.style && typeof spark.style.setProperty === 'function'){
          spark.style.setProperty('--sx', SLEIGH_SPARKS[i][0] + 'px');
          spark.style.setProperty('--sy', SLEIGH_SPARKS[i][1] + '%');
          spark.style.setProperty('--sd', SLEIGH_SPARKS[i][2]);
        }
        stage.appendChild(spark);
      }
    }

    btn.appendChild(stage);
    btn.addEventListener('click', handleSleighCatch);
    document.body.appendChild(btn);
    sleighActiveBtn = btn;

    sleighFlightTimer = setTimer(function(){
      clearActiveSleigh();
      scheduleNextSleighFlight();
    }, SLEIGH_FLIGHT_MS);
  }

  function syncSleigh(){
    if (!isChristmas() || !isSleighEligibleSurface()){
      cleanupSleigh();
      return;
    }
    if (document.hidden){
      cancelSleighTimers();
      return;
    }
    probeSleighWebp();
    refreshKnownCaughtState();
    scheduleNextSleighFlight();
  }

  function handleVisibilityChange(){
    syncSnow();
    syncSleigh();
  }

  function bindGlobalListeners(){
    if (listenersBound || typeof document === 'undefined') return;
    listenersBound = true;
    document.addEventListener('visibilitychange', handleVisibilityChange); // xp-lifecycle-allow:xmas-snow-visibility(2027-02-01)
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
            if (sleighActiveBtn){
              var reduced = prefersReducedMotion();
              var isRtl = sleighActiveBtn.dataset && sleighActiveBtn.dataset.dir === 'rtl';
              sleighActiveBtn.className = reduced
                ? 'xmas-sleigh xmas-sleigh--reduced'
                : (isRtl ? 'xmas-sleigh xmas-sleigh--rtl' : 'xmas-sleigh xmas-sleigh--ltr');
              sleighActiveBtn.dataset.motion = reduced ? 'reduced' : 'fly';
            }
          });
        }
      } catch (_err){}
    }
  }

  function sync(){
    var active = applyDocumentClass();
    if (!active){
      stopSnowLoop();
      cleanupSleigh();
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
      syncSleigh();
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
    isSleighEligibleSurface: isSleighEligibleSurface,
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

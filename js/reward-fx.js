(function(){
  'use strict';

  if (typeof window === 'undefined') return;
  if (window.ArcadeRewardFx) return;

  var FLY_CHIP_COUNT = 16;
  var CHIP_STAGGER_MS = 36;
  var DEFAULT_TOAST_MS = 2500;
  var CANCEL_FADE_MS = 260;
  var COUNT_UP_MS = 520;
  var CHIP_SPRITES = [
    '/poker/assets/chips/chip-red-1.png',
    '/poker/assets/chips/chip-green-1.png',
    '/poker/assets/chips/chip-blue-1.png',
    '/poker/assets/chips/chip-black-1.png',
    '/poker/assets/chips/chip-yellow-1.png',
    '/poker/assets/chips/chip-purple-1.png'
  ];

  var nextFlightId = 0;
  var activeFlights = [];
  var lockOwners = Object.create(null);
  var countRafId = null;
  var countSyncTimer = null;
  var badgePulseTimer = null;
  var floatLabelTimer = null;
  var toastTimer = null;
  var burstTimers = [];

  function klog(kind, data){
    try {
      if (window.KLog && typeof window.KLog.log === 'function') window.KLog.log(kind, data || {});
    } catch (_err){}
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

  function cancelRaf(id){
    if (id === null || id === undefined) return;
    if (typeof window.cancelAnimationFrame === 'function') window.cancelAnimationFrame(id);
  }

  function prefersReducedMotion(){
    try {
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_err){
      return false;
    }
  }

  function translate(key, fallback){
    try {
      if (window.I18N && typeof window.I18N.t === 'function'){
        var value = window.I18N.t(key);
        if (value && value !== key) return value;
      }
    } catch (_err){}
    return fallback || '';
  }

  function formatAmount(value){
    var num = Number(value);
    return Number.isFinite(num) && num > 0 ? Math.trunc(num).toLocaleString() : '0';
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

  function getAmountEl(){
    return typeof document !== 'undefined' ? document.getElementById('chipBadgeAmount') : null;
  }

  function getBadgeEl(){
    return typeof document !== 'undefined' ? document.getElementById('chipBadge') : null;
  }

  function hasTopbarBadge(){
    if (typeof document === 'undefined' || !document.body) return false;
    var badge = getBadgeEl();
    var amountEl = getAmountEl();
    if (!badge && !amountEl) return false;
    if (badge && badge.hidden === true) return false;
    return true;
  }

  function readPreviousBalance(){
    try {
      if (window.UserUiState && typeof window.UserUiState.readActiveSlice === 'function'){
        var cached = window.UserUiState.readActiveSlice('chips');
        if (cached && Number.isSafeInteger(cached.balance) && cached.balance >= 0) return cached.balance;
      }
    } catch (_err){}
    var amountEl = getAmountEl();
    return amountEl ? parseDisplayedBalance(amountEl.textContent) : null;
  }

  function setBalanceDisplays(value){
    if (!Number.isFinite(Number(value))) return;
    var amountEl = getAmountEl();
    var accountEl = typeof document !== 'undefined' ? document.getElementById('chipBalanceValue') : null;
    if (amountEl) amountEl.textContent = formatTopbarBalance(value);
    if (accountEl) accountEl.textContent = Math.trunc(Number(value)).toLocaleString();
  }

  function acquireLock(flightId){
    lockOwners[flightId] = true;
    var amountEl = getAmountEl();
    if (amountEl && amountEl.dataset){
      amountEl.dataset.rewardCountLock = '1';
    }
  }

  function releaseLock(flightId){
    delete lockOwners[flightId];
    if (Object.keys(lockOwners).length > 0) return;
    var amountEl = getAmountEl();
    if (amountEl && amountEl.dataset){
      if (amountEl.dataset.rewardCountLock) delete amountEl.dataset.rewardCountLock;
      if (amountEl.dataset.xmasCountLock) delete amountEl.dataset.xmasCountLock;
    }
  }

  function releaseAllLocks(){
    lockOwners = Object.create(null);
    var amountEl = getAmountEl();
    if (amountEl && amountEl.dataset){
      if (amountEl.dataset.rewardCountLock) delete amountEl.dataset.rewardCountLock;
      if (amountEl.dataset.xmasCountLock) delete amountEl.dataset.xmasCountLock;
    }
  }

  function ensureFxLayer(){
    if (typeof document === 'undefined') return null;
    var layer = document.getElementById('rewardFxLayer');
    if (layer) return layer;
    if (!document.body || typeof document.createElement !== 'function') return null;
    layer = document.createElement('div');
    layer.id = 'rewardFxLayer';
    layer.className = 'reward-fx-layer';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
    return layer;
  }

  function resolveOriginCoords(origin){
    var viewW = window.innerWidth || (typeof document !== 'undefined' && document.documentElement && document.documentElement.clientWidth) || 1280;
    if (origin && typeof origin.getBoundingClientRect === 'function'){
      try {
        var rect = origin.getBoundingClientRect();
        if (rect && (rect.width > 0 || rect.height > 0)){
          return { x: rect.left + rect.width * 0.5, y: rect.top + rect.height * 0.5 };
        }
        if (rect && (rect.left > 0 || rect.top > 0)){
          return { x: rect.left, y: rect.top };
        }
      } catch (_err){}
    } else if (origin && typeof origin === 'object' && Number.isFinite(Number(origin.x)) && Number.isFinite(Number(origin.y))){
      return { x: Number(origin.x), y: Number(origin.y) };
    }
    return { x: Math.round(viewW * 0.5), y: 84 };
  }

  function resolveChipTargetCoords(){
    var target = getAmountEl() || getBadgeEl();
    if (target && typeof target.getBoundingClientRect === 'function'){
      try {
        var rect = target.getBoundingClientRect();
        if (rect && (rect.width > 0 || rect.height > 0)){
          return { x: rect.left + rect.width * 0.5, y: rect.top + rect.height * 0.5 };
        }
      } catch (_err){}
    }
    var width = window.innerWidth || 1280;
    return { x: Math.max(40, width - 130), y: 28 };
  }

  function spawnBurst(origin, count){
    var layer = ensureFxLayer();
    if (!layer || prefersReducedMotion() || typeof document.createElement !== 'function') return;
    var coords = resolveOriginCoords(origin);
    var total = count || 16;
    var spawned = [];
    for (var i = 0; i < total; i++){
      var star = document.createElement('span');
      star.className = i % 2 === 0 ? 'reward-burst-star' : 'reward-burst-star reward-burst-star--alt';
      var angle = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.35;
      var dist = 34 + Math.random() * 58;
      if (star.style){
        star.style.left = Math.round(coords.x) + 'px';
        star.style.top = Math.round(coords.y) + 'px';
        if (typeof star.style.setProperty === 'function'){
          star.style.setProperty('--bx', Math.round(Math.cos(angle) * dist) + 'px');
          star.style.setProperty('--by', Math.round(Math.sin(angle) * dist) + 'px');
        }
      }
      layer.appendChild(star);
      spawned.push(star);
    }
    var tid = setTimer(function(){
      for (var j = 0; j < spawned.length; j++){
        if (spawned[j] && spawned[j].parentNode) spawned[j].parentNode.removeChild(spawned[j]);
      }
    }, 900);
    if (tid !== null) burstTimers.push(tid);
  }

  function spawnChipSpark(layer, x, y){
    if (!layer || typeof document.createElement !== 'function') return;
    var spark = document.createElement('span');
    spark.className = 'reward-chip-spark';
    if (spark.style){
      spark.style.transform = 'translate3d(' + Math.round(x) + 'px,' + Math.round(y) + 'px,0)';
    }
    layer.appendChild(spark);
    setTimer(function(){
      if (spark.parentNode) spark.parentNode.removeChild(spark);
    }, 360);
  }

  function spawnBadgeFloatLabel(layer, target, awardAmount){
    if (!layer || !awardAmount || awardAmount <= 0 || typeof document.createElement !== 'function') return;
    var oldFloat = document.getElementById('rewardChipFloat');
    if (oldFloat && oldFloat.parentNode) oldFloat.parentNode.removeChild(oldFloat);
    if (floatLabelTimer !== null){ clearTimer(floatLabelTimer); floatLabelTimer = null; }
    var label = document.createElement('span');
    label.id = 'rewardChipFloat';
    label.className = 'reward-chip-float';
    label.textContent = '+' + formatAmount(awardAmount) + ' CH';
    var viewW = window.innerWidth || 1280;
    var fxX = Math.max(46, Math.min(viewW - 46, Math.round(target.x)));
    var fxY = Math.max(36, Math.round(target.y + 18));
    if (label.style){
      label.style.left = fxX + 'px';
      label.style.top = fxY + 'px';
    }
    layer.appendChild(label);
    floatLabelTimer = setTimer(function(){
      floatLabelTimer = null;
      if (label.parentNode) label.parentNode.removeChild(label);
    }, 1150);
  }

  function runRaf(callback){
    var calledSync = false;
    var syncPhase = true;
    var id = window.requestAnimationFrame(function(ts){
      if (syncPhase) calledSync = true;
      callback(ts, calledSync);
    });
    syncPhase = false;
    return calledSync ? null : id;
  }

  function animateBalanceCountUp(flightId, awardAmount, finalBalance, prevBalance, keepLock){
    var amountEl = getAmountEl();
    var target = Number.isSafeInteger(Number(finalBalance)) && Number(finalBalance) >= 0 ? Number(finalBalance) : null;
    if (target === null && prevBalance !== null && awardAmount !== null) target = prevBalance + awardAmount;
    if (target === null && amountEl && awardAmount !== null){
      var currentParsed = parseDisplayedBalance(amountEl.textContent);
      if (currentParsed !== null) target = currentParsed + awardAmount;
    }
    if (target === null){
      if (!keepLock) releaseLock(flightId);
      return;
    }
    var delta = awardAmount && awardAmount > 0 ? awardAmount : 0;
    var start = (prevBalance !== null && prevBalance < target) ? prevBalance : Math.max(0, target - delta);
    if (countRafId !== null){
      cancelRaf(countRafId);
      countRafId = null;
    }
    if (countSyncTimer !== null){
      clearTimer(countSyncTimer);
      countSyncTimer = null;
    }
    if (prefersReducedMotion() || typeof window.requestAnimationFrame !== 'function'){
      if (!keepLock) releaseLock(flightId);
      setBalanceDisplays(target);
      return;
    }
    setBalanceDisplays(start);
    var startAt = null;
    function step(ts, wasSync){
      if (wasSync && (ts === undefined || ts === null)){
        countRafId = null;
        if (!keepLock) releaseLock(flightId);
        setBalanceDisplays(target);
        return;
      }
      var now = (typeof ts === 'number' && Number.isFinite(ts)) ? ts : Date.now();
      if (startAt === null) startAt = now;
      var progress = Math.min(1, Math.max(0, (now - startAt) / COUNT_UP_MS));
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = Math.round(start + (target - start) * eased);
      setBalanceDisplays(value);
      if (progress < 1){
        countRafId = runRaf(step);
      } else {
        countRafId = null;
        if (!keepLock) releaseLock(flightId);
        setBalanceDisplays(target);
      }
    }
    countRafId = runRaf(step);
  }

  function triggerBadgeLandEffects(flight){
    if (flight.landEffectsFired) return;
    flight.landEffectsFired = true;
    var layer = ensureFxLayer();
    var target = resolveChipTargetCoords();
    var badge = getBadgeEl();
    if (badge && badge.classList){
      badge.classList.remove('reward-chip-badge-pulse');
      badge.classList.remove('reward-chip-badge-glow');
      if (prefersReducedMotion()){
        badge.classList.add('reward-chip-badge-glow');
      } else {
        badge.classList.add('reward-chip-badge-pulse');
      }
    }
    if (badgePulseTimer !== null){ clearTimer(badgePulseTimer); badgePulseTimer = null; }
    badgePulseTimer = setTimer(function(){
      badgePulseTimer = null;
      if (badge && badge.classList){
        badge.classList.remove('reward-chip-badge-pulse');
        badge.classList.remove('reward-chip-badge-glow');
      }
    }, 1250);
    spawnBadgeFloatLabel(layer, target, flight.amount);
    if (flight.sound){
      try { if (window.MobilePokerAudio && typeof window.MobilePokerAudio.play === 'function') window.MobilePokerAudio.play(flight.sound); } catch (_audioErr){}
    }
    animateBalanceCountUp(flight.id, flight.amount, flight.finalBalance, flight.prevBalance, flight.state === 'pending');
  }

  // #1522 follow-up: chips landed before the server answered. Show the known award right away and keep the
  // badge lock; confirm() settles the exact server balance and cancel() restores the previous one.
  function onFlightLanded(flight){
    flight.hasLanded = true;
    if (flight.state === 'confirmed'){
      triggerBadgeLandEffects(flight);
      return;
    }
    if (flight.state !== 'pending' || flight.expectedAmount === null || flight.prevBalance === null || flight.landEffectsFired) return;
    flight.provisional = true;
    flight.amount = flight.expectedAmount;
    flight.finalBalance = flight.prevBalance + flight.expectedAmount;
    triggerBadgeLandEffects(flight);
  }

  function stopCountUp(){
    if (countRafId !== null){ cancelRaf(countRafId); countRafId = null; }
    if (countSyncTimer !== null){ clearTimer(countSyncTimer); countSyncTimer = null; }
  }

  function removeFlightChips(flight){
    for (var i = 0; i < flight.specs.length; i++){
      var el = flight.specs[i].el;
      if (el && el.parentNode) el.parentNode.removeChild(el);
    }
  }

  function cancelFlightTimers(flight){
    if (flight.rafId !== null){ cancelRaf(flight.rafId); flight.rafId = null; }
    if (flight.cancelRafId !== null){ cancelRaf(flight.cancelRafId); flight.cancelRafId = null; }
    if (flight.landTimer !== null){ clearTimer(flight.landTimer); flight.landTimer = null; }
    if (flight.cleanupTimer !== null){ clearTimer(flight.cleanupTimer); flight.cleanupTimer = null; }
    if (flight.cancelTimer !== null){ clearTimer(flight.cancelTimer); flight.cancelTimer = null; }
  }

  function fadeOutRemainingChips(flight){
    var remaining = [];
    for (var i = 0; i < flight.specs.length; i++){
      var spec = flight.specs[i];
      if (spec.el && spec.el.parentNode){
        remaining.push({
          el: spec.el,
          x: spec.lastX !== undefined ? spec.lastX : spec.p0x,
          y: spec.lastY !== undefined ? spec.lastY : spec.p0y,
          p0x: spec.p0x,
          p0y: spec.p0y,
          scale: spec.lastScale !== undefined ? spec.lastScale : 1,
          rot: spec.lastRot !== undefined ? spec.lastRot : spec.startRot,
          opacity: spec.lastOpacity !== undefined ? spec.lastOpacity : 0.85
        });
      }
    }
    if (!remaining.length){
      flight.state = 'done';
      return;
    }
    if (typeof window.requestAnimationFrame !== 'function'){
      for (var k = 0; k < remaining.length; k++){
        if (remaining[k].el.style) remaining[k].el.style.opacity = '0';
      }
      flight.cancelTimer = setTimer(function(){
        flight.cancelTimer = null;
        removeFlightChips(flight);
        flight.state = 'done';
      }, CANCEL_FADE_MS);
      return;
    }
    var cancelStart = null;
    function fadeStep(ts, wasSync){
      if (flight.state !== 'cancelled') return;
      if (wasSync && (ts === undefined || ts === null)){
        removeFlightChips(flight);
        flight.state = 'done';
        return;
      }
      var now = (typeof ts === 'number' && Number.isFinite(ts)) ? ts : Date.now();
      if (cancelStart === null) cancelStart = now;
      var p = Math.min(1, Math.max(0, (now - cancelStart) / CANCEL_FADE_MS));
      for (var j = 0; j < remaining.length; j++){
        var r = remaining[j];
        var nx = r.x + (r.p0x - r.x) * 0.14 * p;
        var ny = r.y + 14 * p;
        var nscale = r.scale * (1 - 0.35 * p);
        var nopacity = r.opacity * (1 - p);
        if (r.el && r.el.style){
          r.el.style.opacity = Math.max(0, nopacity).toFixed(2);
          r.el.style.transform = 'translate3d(' + nx.toFixed(1) + 'px,' + ny.toFixed(1) + 'px,0) scale(' + nscale.toFixed(3) + ') rotate(' + r.rot.toFixed(1) + 'deg)';
        }
      }
      if (p < 1){
        flight.cancelRafId = runRaf(fadeStep);
      } else {
        flight.cancelRafId = null;
        removeFlightChips(flight);
        flight.state = 'done';
      }
    }
    flight.cancelRafId = runRaf(fadeStep);
  }

  function resolveConfirmedValues(flight, payload){
    var data = (payload && typeof payload === 'object') ? payload : {};
    var amount = Number.isSafeInteger(Number(data.amount)) && Number(data.amount) > 0 ? Number(data.amount) : null;
    var balance = Number.isSafeInteger(Number(data.balance)) && Number(data.balance) >= 0 ? Number(data.balance) : null;
    if (amount === null && balance !== null && flight.prevBalance !== null && balance > flight.prevBalance){
      amount = balance - flight.prevBalance;
    }
    if (balance === null && flight.prevBalance !== null && amount !== null){
      balance = flight.prevBalance + amount;
    }
    flight.amount = amount;
    flight.finalBalance = balance;
  }

  function start(origin, options){
    var opts = (options && typeof options === 'object') ? options : {};
    var originCoords = resolveOriginCoords(origin);
    if (opts.burst){
      spawnBurst(originCoords, opts.burstCount || 16);
    }
    if (!hasTopbarBadge()){
      return {
        active: false,
        confirm: function(){},
        cancel: function(){}
      };
    }

    var prevBalance = Number.isSafeInteger(Number(opts.prevBalance)) && Number(opts.prevBalance) >= 0
      ? Number(opts.prevBalance)
      : readPreviousBalance();
    var targetCoords = resolveChipTargetCoords();
    var layer = ensureFxLayer();
    var flight = {
      id: ++nextFlightId,
      state: 'pending',
      origin: originCoords,
      target: targetCoords,
      prevBalance: prevBalance,
      expectedAmount: Number.isSafeInteger(Number(opts.amount)) && Number(opts.amount) > 0 ? Number(opts.amount) : null,
      provisional: false,
      sound: typeof opts.sound === 'string' && opts.sound ? opts.sound : null,
      amount: null,
      finalBalance: null,
      hasLanded: false,
      landEffectsFired: false,
      specs: [],
      rafId: null,
      landTimer: null,
      cleanupTimer: null,
      cancelRafId: null,
      cancelTimer: null
    };
    activeFlights = activeFlights.filter(function(item){ return item.state === 'pending' || item.state === 'confirmed' || item.state === 'cancelled'; });
    activeFlights.push(flight);
    acquireLock(flight.id);

    var reduced = prefersReducedMotion();
    if (!reduced && layer && typeof document.createElement === 'function'){
      var total = Number.isSafeInteger(Number(opts.count)) && Number(opts.count) > 0 ? Math.min(24, Number(opts.count)) : FLY_CHIP_COUNT;
      var minLandMs = Infinity;
      var maxEndMs = 0;

      for (var i = 0; i < total; i++){
        var chip = document.createElement('span');
        chip.className = 'reward-fly-chip';
        var sprite = document.createElement('img');
        sprite.className = 'reward-fly-chip__img';
        sprite.src = CHIP_SPRITES[i % CHIP_SPRITES.length];
        sprite.alt = '';
        sprite.width = 28;
        sprite.height = 28;
        sprite.setAttribute('width', '28');
        sprite.setAttribute('height', '28');
        sprite.decoding = 'async';
        var sparkGlow = document.createElement('span');
        sparkGlow.className = 'reward-fly-chip__spark';
        chip.appendChild(sprite);
        chip.appendChild(sparkGlow);

        var p0x = originCoords.x + (Math.random() - 0.5) * 52;
        var p0y = originCoords.y + (Math.random() - 0.5) * 34;
        var p2x = targetCoords.x + (Math.random() - 0.5) * 10;
        var p2y = targetCoords.y + (Math.random() - 0.5) * 8;
        var sideSign = i % 2 === 0 ? 1 : -1;
        var cpx = (p0x + p2x) * 0.5 + sideSign * (55 + Math.random() * 75);
        var cpy = Math.max(18, p0y * 0.36 + p2y * 0.64 - 22 + (Math.random() - 0.5) * 28);
        var delayMs = i * CHIP_STAGGER_MS;
        var durMs = 740 + (i % 4) * 40;
        var startRot = (Math.random() - 0.5) * 40;
        var spinDeg = sideSign * (200 + Math.random() * 140);

        if (chip.style){
          chip.style.opacity = '0';
          chip.style.transform = 'translate3d(' + Math.round(p0x) + 'px,' + Math.round(p0y) + 'px,0) scale(1) rotate(' + Math.round(startRot) + 'deg)';
        }
        layer.appendChild(chip);
        flight.specs.push({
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
          lastSparkAt: -200,
          lastX: p0x,
          lastY: p0y,
          lastScale: 1,
          lastRot: startRot,
          lastOpacity: 0
        });
        if (delayMs + durMs < minLandMs) minLandMs = delayMs + durMs;
        if (delayMs + durMs > maxEndMs) maxEndMs = delayMs + durMs;
      }

      if (typeof window.requestAnimationFrame !== 'function'){
        flight.landTimer = setTimer(function(){
          flight.landTimer = null;
          onFlightLanded(flight);
        }, minLandMs);
        flight.cleanupTimer = setTimer(function(){
          flight.cleanupTimer = null;
          flight.hasLanded = true;
          removeFlightChips(flight);
          if (flight.state === 'confirmed'){
            triggerBadgeLandEffects(flight);
            flight.state = 'done';
          }
        }, maxEndMs + 80);
      } else {
        var startAt = null;
        function step(ts, wasSync){
          if (flight.state === 'cancelled' || flight.state === 'done') return;
          if (wasSync && (ts === undefined || ts === null)){
            flight.rafId = null;
            flight.hasLanded = true;
            removeFlightChips(flight);
            if (flight.state === 'confirmed'){
              triggerBadgeLandEffects(flight);
              flight.state = 'done';
            }
            return;
          }
          var now = (typeof ts === 'number' && Number.isFinite(ts)) ? ts : Date.now();
          if (startAt === null) startAt = now;
          var elapsed = Math.max(0, now - startAt);
          var anyActive = false;
          for (var j = 0; j < flight.specs.length; j++){
            var s = flight.specs[j];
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
            s.lastX = x;
            s.lastY = y;
            s.lastScale = scale;
            s.lastRot = rot;
            s.lastOpacity = opacity;
            if (s.el && s.el.style){
              s.el.style.opacity = opacity.toFixed(2);
              s.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(' + scale.toFixed(3) + ') rotate(' + rot.toFixed(1) + 'deg)';
            }
            if (u > 0.08 && u < 0.88 && elapsed - s.lastSparkAt >= 120){
              s.lastSparkAt = elapsed;
              spawnChipSpark(layer, x, y);
            }
            if (u >= 1){
              onFlightLanded(flight);
              if (s.el && s.el.parentNode) s.el.parentNode.removeChild(s.el);
            } else {
              anyActive = true;
            }
          }
          if (anyActive){
            flight.rafId = runRaf(step);
          } else {
            flight.rafId = null;
            flight.hasLanded = true;
            if (flight.state === 'confirmed'){
              triggerBadgeLandEffects(flight);
              flight.state = 'done';
            }
            removeFlightChips(flight);
          }
        }
        flight.rafId = runRaf(step);
      }
    } else {
      onFlightLanded(flight);
    }

    return {
      active: true,
      confirm: function(payload){
        if (flight.state !== 'pending') return;
        if (flight.provisional){
          var shown = flight.finalBalance;
          resolveConfirmedValues(flight, payload);
          flight.state = 'confirmed';
          // The server balance is authoritative; finish any running count-up on it.
          stopCountUp();
          setBalanceDisplays(flight.finalBalance !== null ? flight.finalBalance : shown);
          releaseLock(flight.id);
          if (flight.rafId === null && flight.landTimer === null) flight.state = 'done';
          return;
        }
        resolveConfirmedValues(flight, payload);
        flight.state = 'confirmed';
        if (reduced || flight.hasLanded || !flight.specs.length){
          triggerBadgeLandEffects(flight);
          if (flight.rafId === null && flight.landTimer === null) flight.state = 'done';
        }
      },
      cancel: function(_reason){
        if (flight.state !== 'pending') return;
        flight.state = 'cancelled';
        cancelFlightTimers(flight);
        if (flight.provisional){ stopCountUp(); setBalanceDisplays(flight.prevBalance); }
        releaseLock(flight.id);
        fadeOutRemainingChips(flight);
      }
    };
  }

  function clearToast(){
    if (toastTimer !== null){
      clearTimer(toastTimer);
      toastTimer = null;
    }
    if (typeof document === 'undefined') return;
    var existing = document.getElementById('rewardToast');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
  }

  function showToast(message, options){
    if (typeof document === 'undefined' || !document.body || typeof document.createElement !== 'function') return null;
    var textMsg = message == null ? '' : String(message).trim();
    if (!textMsg) return null;
    clearToast();
    var opts = (options && typeof options === 'object') ? options : {};
    var durationMs = Number.isFinite(Number(opts.durationMs)) && Number(opts.durationMs) > 0
      ? Number(opts.durationMs)
      : DEFAULT_TOAST_MS;

    var toast = document.createElement('div');
    toast.id = 'rewardToast';
    toast.className = 'reward-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');

    if (opts.linkHref){
      var link = document.createElement('a');
      link.className = 'reward-toast__link';
      link.href = opts.linkHref;
      link.textContent = textMsg;
      toast.appendChild(link);
    } else {
      var span = document.createElement('span');
      span.className = 'reward-toast__text';
      span.textContent = textMsg;
      toast.appendChild(span);
    }

    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'reward-toast__close';
    close.setAttribute('aria-label', opts.closeLabel || translate('rewardToastClose', 'Close'));
    close.textContent = '×';
    close.addEventListener('click', function(ev){
      if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
      clearToast();
    });
    toast.appendChild(close);

    toast.addEventListener('click', function(){
      clearToast();
    });

    document.body.appendChild(toast);
    toastTimer = setTimer(clearToast, durationMs);
    return toast;
  }

  function cleanup(){
    for (var i = 0; i < activeFlights.length; i++){
      var f = activeFlights[i];
      f.state = 'cancelled';
      cancelFlightTimers(f);
      removeFlightChips(f);
    }
    activeFlights = [];
    releaseAllLocks();
    if (countRafId !== null){ cancelRaf(countRafId); countRafId = null; }
    if (countSyncTimer !== null){ clearTimer(countSyncTimer); countSyncTimer = null; }
    if (badgePulseTimer !== null){ clearTimer(badgePulseTimer); badgePulseTimer = null; }
    if (floatLabelTimer !== null){ clearTimer(floatLabelTimer); floatLabelTimer = null; }
    for (var b = 0; b < burstTimers.length; b++) clearTimer(burstTimers[b]);
    burstTimers = [];
    clearToast();
    if (typeof document !== 'undefined'){
      var layer = document.getElementById('rewardFxLayer');
      if (layer && layer.parentNode) layer.parentNode.removeChild(layer);
    }
    klog('reward_fx_cleanup', {});
  }

  window.ArcadeRewardFx = {
    start: start,
    burst: spawnBurst,
    showToast: showToast,
    dismissToast: clearToast,
    cleanup: cleanup
  };
})();

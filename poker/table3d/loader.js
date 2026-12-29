(function(){
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  var BASE_URL = '/poker/table3d/';
  var FILES_URL = BASE_URL + 'files.json';
  var SCENE_URL = BASE_URL + 'scene.js';
  var ENDPOINT_URL = '/.netlify/functions/poker-table3d';
  var mobile = !!window.MOBILE_POKER_CONFIG;
  var permissionUrl = ENDPOINT_URL;
  if (mobile){
    // ArcadeApi verifies the channel and binds only the function call to its pinned origin.
    try { permissionUrl = window.ArcadeApi.url(ENDPOINT_URL + '?platform=android'); }
    catch (_err){ permissionUrl = null; }
  }
  var PERMISSION_STORAGE_KEY = mobile ? 'poker:table3d:android:permission' : 'poker:table3d:permission';
  var PERMISSION_TTL_MS = 60000;
  var PERMISSION_TIMEOUT_MS = 4000;
  var VIEW_STORAGE_KEY = 'poker:table3d:view';
  var CREW_STORAGE_KEY = 'poker:table3d:crew';
  var DEFAULT_CREW = ['bruno', 'grandma', 'nadia', 'omar', 'red', 'student', 'wiera', 'young'];
  var READY_TIMEOUT_MS = 90000; // the normal table is in use meanwhile, so a slow phone may take its time
  var COVER_TIMEOUT_MS = 25000;
  var COVER_TURN_RESERVE_MS = 8000; // time that must be left of the own turn when the normal table comes back
  var HOLD_TIMEOUT_MS = 2500;
  var NOTICE_TIMEOUT_MS = 5000;
  var PRELOAD_CONCURRENCY = 6;
  var PRELOAD_STALL_MS = 30000; // no file finished for this long: the download hangs
  var FAILURE_REASONS = { fail: true, exception: true, timeout: true, webglcontextlost: true, script_error: true };

  var cachedWebgl2 = null;
  var permissionState = 'unknown';
  var permissionAt = 0;
  var permissionGeneration = 0;
  var inflightRefresh = null; // { owner, gen, promise }
  var latestRefresh = null;   // an outdated question ends with the answer to the newest one
  var changeListeners = [];
  var lastNotifiedAvailable = false;
  var memoryStorage = Object.create(null);
  var sceneLoadPromise = null;
  var activeSession = null;
  var warmSession = null;
  var warmFailed = false;
  var noticeTimer = null;
  var tableMounted = false;
  var currentEligible = false;
  var autoAttempted = false;
  var askedByUrl = false;
  var sessionFailed = false;
  var userChose2d = false;
  var menuButton = null;
  var coverEl = null;
  var coverLabelEl = null;
  var coverBtnEl = null;
  var coverTimer = null;
  var coverTurnTimer = null;

  var activePreload = null;

  function klog(kind, data){
    try {
      if (window.KLog && typeof window.KLog.log === 'function') window.KLog.log(kind, data || {});
    } catch (_err){}
  }

  function tr(key, fallback){
    try {
      if (window.I18N && typeof window.I18N.t === 'function'){
        var value = window.I18N.t(key);
        if (value && value !== key) return value;
      }
    } catch (_err){}
    return fallback;
  }

  function currentLang(){
    try {
      if (window.I18N && typeof window.I18N.getLang === 'function'){
        var lang = window.I18N.getLang();
        if (lang === 'pl' || lang === 'en') return lang;
      }
    } catch (_err){}
    return document.documentElement && document.documentElement.lang === 'pl' ? 'pl' : 'en';
  }

  function readStorage(storageName, key){
    var memKey = storageName + ':' + key;
    try {
      var store = window[storageName];
      if (store && typeof store.getItem === 'function'){
        var value = store.getItem(key);
        if (value !== null) return value;
      }
    } catch (_err){}
    return Object.prototype.hasOwnProperty.call(memoryStorage, memKey) ? memoryStorage[memKey] : null;
  }

  function writeStorage(storageName, key, value){
    var memKey = storageName + ':' + key;
    memoryStorage[memKey] = String(value);
    try {
      var store = window[storageName];
      if (store && typeof store.setItem === 'function') store.setItem(key, String(value));
    } catch (_err){}
  }

  function readViewChoice(){
    return readStorage('localStorage', VIEW_STORAGE_KEY);
  }

  function writeViewChoice(choice){
    writeStorage('localStorage', VIEW_STORAGE_KEY, choice);
  }

  function choice(){
    return readViewChoice() === '3d';
  }

  function choose(on){
    var next = on ? '3d' : '2d';
    writeViewChoice(next);
    return next === '3d';
  }

  function shuffle(list){
    var copy = list.slice();
    for (var i = copy.length - 1; i > 0; i--){
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function resolveCrewOrder(availableNames){
    var pool = Array.isArray(availableNames) && availableNames.length
      ? availableNames.filter(function(name){ return name && name !== 'vegas' && name !== 'marek'; })
      : DEFAULT_CREW.slice();
    var raw = readStorage('sessionStorage', CREW_STORAGE_KEY);
    if (raw){
      try {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length){
          var allowed = Object.create(null);
          for (var i = 0; i < pool.length; i++) allowed[pool[i]] = true;
          var valid = parsed.filter(function(name, idx){
            return typeof name === 'string' && allowed[name] && parsed.indexOf(name) === idx;
          });
          if (valid.length === pool.length) return valid;
        }
      } catch (_err){}
    }
    var order = shuffle(pool);
    try { writeStorage('sessionStorage', CREW_STORAGE_KEY, JSON.stringify(order)); } catch (_err){}
    return order;
  }

  function hasWebGL2(){
    if (cachedWebgl2 !== null) return cachedWebgl2;
    try {
      if (typeof document.createElement !== 'function'){
        cachedWebgl2 = false;
        return false;
      }
      var canvas = document.createElement('canvas');
      if (!canvas || typeof canvas.getContext !== 'function'){
        cachedWebgl2 = false;
        return false;
      }
      var gl = canvas.getContext('webgl2');
      if (!gl){
        cachedWebgl2 = false;
        return false;
      }
      try {
        var ext = typeof gl.getExtension === 'function' ? gl.getExtension('WEBGL_lose_context') : null;
        if (ext && typeof ext.loseContext === 'function') ext.loseContext();
      } catch (_err){}
      cachedWebgl2 = true;
      return true;
    } catch (_err){
      cachedWebgl2 = false;
      return false;
    }
  }

  // the models are packed files that the browser has to unpack
  function canUnpack(){
    try { return !!new window.DecompressionStream('deflate-raw'); } catch (_err){ return false; }
  }

  function capable(){
    return !!permissionUrl && canUnpack() && hasWebGL2();
  }

  function available(){
    return capable() && permissionState === 'on';
  }

  function decodeJwtClaims(token){
    if (typeof token !== 'string') return null;
    var parts = token.split('.');
    if (parts.length !== 3 || !parts[1]) return null;
    try {
      var b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      if (typeof atob !== 'function') return null;
      var parsed = JSON.parse(atob(b64));
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch (_err){
      return null;
    }
  }

  function tokenOwnerKey(token, claims){
    if (claims && typeof claims.sub === 'string' && claims.sub.trim()) return 'sub:' + claims.sub.trim();
    var h1 = 2166136261;
    var h2 = 33554467;
    for (var i = 0; i < token.length; i++){
      var c = token.charCodeAt(i);
      h1 = ((h1 ^ c) * 16777619) >>> 0;
      h2 = ((h2 ^ c) * 2654435761) >>> 0;
    }
    return 'tok:' + h1.toString(36) + '_' + h2.toString(36);
  }

  function clearPermissionCache(){
    var memKey = 'sessionStorage:' + PERMISSION_STORAGE_KEY;
    delete memoryStorage[memKey];
    try {
      var store = window.sessionStorage;
      if (store && typeof store.removeItem === 'function') store.removeItem(PERMISSION_STORAGE_KEY);
      else if (store && typeof store.setItem === 'function') store.setItem(PERMISSION_STORAGE_KEY, '');
    } catch (_err){}
  }

  function readPermissionCache(ownerKey){
    if (!ownerKey) return null;
    var raw = readStorage('sessionStorage', PERMISSION_STORAGE_KEY);
    if (!raw) return null;
    try {
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;
      if (parsed.owner !== ownerKey || typeof parsed.enabled !== 'boolean') return null;
      var at = Number(parsed.at);
      if (!isFinite(at)) return null;
      var now = Date.now();
      if (now < at || (now - at) >= PERMISSION_TTL_MS) return null;
      return parsed.enabled;
    } catch (_err){
      return null;
    }
  }

  function writePermissionCache(ownerKey, enabled){
    if (!ownerKey) return;
    writeStorage('sessionStorage', PERMISSION_STORAGE_KEY, JSON.stringify({
      owner: ownerKey,
      enabled: !!enabled,
      at: Date.now()
    }));
  }

  function readBridgeToken(){
    var bridge = window.SupabaseAuthBridge;
    if (!bridge || typeof bridge.getAccessToken !== 'function') return Promise.resolve(null);
    try {
      return Promise.resolve(bridge.getAccessToken()).catch(function(){ return null; });
    } catch (_err){
      return Promise.resolve(null);
    }
  }

  function notifyAvailableChange(){
    var nextAvail = available();
    if (lastNotifiedAvailable === nextAvail) return;
    lastNotifiedAvailable = nextAvail;
    updateMenuButton();
    var listeners = changeListeners.slice();
    for (var i = 0; i < listeners.length; i++){
      try { listeners[i](nextAvail); } catch (_err){}
    }
  }

  function tryAutoEnter3d(){
    if (currentEligible && !activeSession && !autoAttempted && !sessionFailed && !userChose2d && available() && (askedByUrl || readViewChoice() === '3d')){
      autoAttempted = true;
      enter3d();
    }
  }

  function applyPermissionState(nextState){
    permissionState = nextState;
    permissionAt = Date.now();
    if (nextState === 'off'){
      if (tableMounted && !activeSession){
        hideCover();
        closeWarm();
      }
    } else if (nextState === 'on'){
      if (tableMounted && !isWaitingRoom() && !activeSession && !userChose2d && !sessionFailed){
        tryAutoEnter3d();
        if (!activeSession){
          if (coverEl) tryStartWarm();
          else if (askedByUrl) loadSceneScript().catch(function(){});
        }
      }
    }
    notifyAvailableChange();
  }

  function onChange(fn){
    if (typeof fn !== 'function') return function(){};
    changeListeners.push(fn);
    return function(){
      var idx = changeListeners.indexOf(fn);
      if (idx !== -1) changeListeners.splice(idx, 1);
    };
  }

  function refresh(){
    if (!capable()){
      permissionGeneration += 1;
      clearPermissionCache();
      applyPermissionState('off');
      latestRefresh = Promise.resolve(false);
      return latestRefresh;
    }
    var gen = ++permissionGeneration;
    latestRefresh = readBridgeToken().then(function(token){
      if (gen !== permissionGeneration) return latestRefresh;
      if (!token || typeof token !== 'string'){
        clearPermissionCache();
        applyPermissionState('off');
        return false;
      }
      var claims = decodeJwtClaims(token);
      if (claims && (claims.is_anonymous === true || claims.role === 'anon')){
        clearPermissionCache();
        applyPermissionState('off');
        return false;
      }
      var ownerKey = tokenOwnerKey(token, claims);
      // The same account is already being asked; an answer for another account never counts.
      if (inflightRefresh && inflightRefresh.owner === ownerKey){
        inflightRefresh.gen = gen;
        return inflightRefresh.promise;
      }
      var request = { owner: ownerKey, gen: gen, promise: null };
      function outdated(){
        if (request.gen === permissionGeneration) return false;
        if (inflightRefresh === request) inflightRefresh = null; // nobody may join it any more
        return true;
      }
      var cached = readPermissionCache(ownerKey);
      if (cached !== null){
        applyPermissionState(cached ? 'on' : 'off');
        return !!cached;
      }
      var fetchFn = window.fetch || (typeof fetch === 'function' ? fetch : null);
      if (typeof fetchFn !== 'function'){
        clearPermissionCache();
        applyPermissionState('off');
        return false;
      }
      var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
      var timer = null;
      var timeoutPromise = new Promise(function(resolve){
        timer = setTimeout(function(){
          timer = null;
          if (ctrl){ try { ctrl.abort(); } catch (_err){} }
          resolve(null);
        }, PERMISSION_TIMEOUT_MS);
      });
      var reqOpts = { method: 'GET', headers: { Authorization: 'Bearer ' + token } };
      if (ctrl) reqOpts.signal = ctrl.signal;
      if (mobile) reqOpts.redirect = 'error';
      var fetchPromise = Promise.resolve().then(function(){ return fetchFn(permissionUrl, reqOpts); });
      fetchPromise.catch(function(){});
      inflightRefresh = request;
      request.promise = Promise.race([fetchPromise, timeoutPromise]).then(function(res){
        if (outdated()) return latestRefresh;
        if (!res || !res.ok){
          if (ctrl){ try { ctrl.abort(); } catch (_err){} }
          clearPermissionCache();
          applyPermissionState('off');
          return false;
        }
        return Promise.resolve(typeof res.json === 'function' ? res.json() : null).then(function(data){
          if (outdated()) return latestRefresh;
          var enabled = !!(data && (mobile ? data.androidEnabled : data.enabled) === true);
          writePermissionCache(ownerKey, enabled);
          applyPermissionState(enabled ? 'on' : 'off');
          return enabled;
        });
      }).catch(function(){
        if (outdated()) return latestRefresh;
        clearPermissionCache();
        applyPermissionState('off');
        return false;
      }).finally(function(){
        if (timer) clearTimeout(timer);
        if (inflightRefresh === request) inflightRefresh = null;
      });
      return request.promise;
    });
    return latestRefresh;
  }

  function createAbortError(){
    var err = new Error('Aborted');
    err.name = 'AbortError';
    return err;
  }

  function fetchAsset(url, signal){
    var fetchFn = window.fetch || (typeof fetch === 'function' ? fetch : null);
    if (typeof fetchFn !== 'function') return Promise.reject(new Error('fetch_unavailable'));
    var options = signal ? { signal: signal } : undefined;
    return fetchFn(url, options).then(function(res){
      if (!res || !res.ok){
        throw new Error('preload_http_' + (res && res.status ? res.status : 'error'));
      }
      if (typeof res.arrayBuffer === 'function') return res.arrayBuffer();
      if (typeof res.blob === 'function') return res.blob();
      return null;
    });
  }

  function startSharedPreload(){
    // Own controller: a failed or hanging file also stops the others.
    var stopper = typeof AbortController === 'function' ? new AbortController() : null;
    var stopSignal = stopper ? stopper.signal : null;
    var stallTimer = null;
    var run = {
      stopper: stopper,
      listeners: [],
      lastRatio: null,
      settled: false,
      promise: null
    };

    function broadcastProgress(ratio){
      var clamped = Math.max(0, Math.min(1, ratio));
      run.lastRatio = clamped;
      for (var i = 0; i < run.listeners.length; i++){
        var cb = run.listeners[i] && run.listeners[i].onProgress;
        if (cb){
          try { cb(clamped); } catch (_err){}
        }
      }
    }

    run.promise = new Promise(function(resolve, reject){
      function finishError(err){
        if (run.settled) return;
        run.settled = true;
        clearTimeout(stallTimer);
        if (activePreload === run) activePreload = null;
        reject(err);
        if (stopper){
          try { stopper.abort(); } catch (_err){}
        }
      }
      function finishSuccess(){
        if (run.settled) return;
        run.settled = true;
        clearTimeout(stallTimer);
        if (activePreload === run) activePreload = null;
        resolve();
      }
      function watchStall(){
        clearTimeout(stallTimer);
        stallTimer = setTimeout(function(){ finishError(new Error('preload_stalled')); }, PRELOAD_STALL_MS);
      }

      var fetchFn = window.fetch || (typeof fetch === 'function' ? fetch : null);
      if (typeof fetchFn !== 'function'){
        finishError(new Error('fetch_unavailable'));
        return;
      }

      watchStall();
      fetchFn(FILES_URL, stopSignal ? { signal: stopSignal } : undefined).then(function(res){
        if (!res || !res.ok) throw new Error('files_manifest_http_' + (res && res.status ? res.status : 'error'));
        return res.json();
      }).then(function(manifest){
        if (run.settled) return;
        if (stopSignal && stopSignal.aborted) throw createAbortError();
        if (!manifest || typeof manifest !== 'object') throw new Error('invalid_files_manifest');
        var assetVersion = typeof manifest.v === 'string' && manifest.v ? manifest.v : '';

        var crewMap = manifest.crew && typeof manifest.crew === 'object' ? manifest.crew : {};
        var order = resolveCrewOrder(Object.keys(crewMap));
        var selectedOthers = order.filter(function(name){ return name !== 'vegas' && name !== 'marek'; }).slice(0, 5);

        var rawEntries = [];
        if (Array.isArray(manifest.core)) rawEntries = rawEntries.concat(manifest.core);
        if (Array.isArray(crewMap.vegas)) rawEntries = rawEntries.concat(crewMap.vegas);
        if (Array.isArray(crewMap.marek)) rawEntries = rawEntries.concat(crewMap.marek);
        for (var i = 0; i < selectedOthers.length; i++){
          var group = crewMap[selectedOthers[i]];
          if (Array.isArray(group)) rawEntries = rawEntries.concat(group);
        }

        var seen = Object.create(null);
        var items = [];
        for (var j = 0; j < rawEntries.length; j++){
          var entry = rawEntries[j];
          if (!entry || typeof entry.path !== 'string' || !entry.path) continue;
          var cleanPath = entry.path.replace(/^\/+/, '');
          if (seen[cleanPath]) continue;
          seen[cleanPath] = true;
          var bytes = Number(entry.bytes);
          items.push({ path: cleanPath, bytes: Number.isFinite(bytes) && bytes > 0 ? bytes : 0 });
        }

        var totalBytes = 0;
        for (var k = 0; k < items.length; k++) totalBytes += items[k].bytes;
        var useCountFallback = totalBytes <= 0;
        var denom = useCountFallback ? Math.max(1, items.length) : totalBytes;
        var loaded = 0;
        broadcastProgress(0);

        if (!items.length) throw new Error('invalid_files_manifest');

        var nextIndex = 0;
        var workerCount = Math.min(PRELOAD_CONCURRENCY, items.length);
        var workers = [];

        function runWorker(){
          if (run.settled) return Promise.resolve();
          if (stopSignal && stopSignal.aborted) return Promise.reject(createAbortError());
          if (nextIndex >= items.length) return Promise.resolve();
          var item = items[nextIndex++];
          var assetUrl = BASE_URL + item.path;
          if (assetVersion && item.path.indexOf('assets/') === 0){
            assetUrl += '?v=' + encodeURIComponent(assetVersion);
          }
          return fetchAsset(assetUrl, stopSignal).then(function(){
            if (run.settled) return;
            if (stopSignal && stopSignal.aborted) throw createAbortError();
            watchStall();
            loaded += useCountFallback ? 1 : item.bytes;
            broadcastProgress(loaded / denom);
            return runWorker();
          });
        }

        for (var w = 0; w < workerCount; w++) workers.push(runWorker());
        return Promise.all(workers).then(function(){
          if (run.settled) return;
          broadcastProgress(1);
          finishSuccess();
        });
      }).catch(function(err){
        finishError(stopSignal && stopSignal.aborted ? createAbortError() : err);
      });
    });

    activePreload = run;
    return run;
  }

  function preload(options){
    var opts = options || {};
    var onProgress = typeof opts.onProgress === 'function' ? opts.onProgress : null;
    var signal = opts.signal || null;
    if (signal && signal.aborted) return Promise.reject(createAbortError());

    // The APK already contains the full table. Avoid decoding a second copy in the lobby.
    if (mobile) return Promise.resolve();
    var run = activePreload || startSharedPreload();
    if (onProgress && run.lastRatio !== null){
      try { onProgress(run.lastRatio); } catch (_err){}
    }

    return new Promise(function(resolve, reject){
      var listener = { onProgress: onProgress };
      var done = false;
      function cleanup(){
        if (done) return;
        done = true;
        var idx = run.listeners.indexOf(listener);
        if (idx !== -1) run.listeners.splice(idx, 1);
        if (signal && typeof signal.removeEventListener === 'function'){
          signal.removeEventListener('abort', onAbort);
        }
      }
      function onAbort(){
        cleanup();
        if (!run.settled && run.listeners.length === 0){
          run.settled = true;
          if (activePreload === run) activePreload = null;
          if (run.stopper){
            try { run.stopper.abort(); } catch (_err){}
          }
        }
        reject(createAbortError());
      }
      run.listeners.push(listener);
      if (signal && typeof signal.addEventListener === 'function'){
        signal.addEventListener('abort', onAbort, { once: true });
      }
      run.promise.then(function(){
        if (done) return;
        cleanup();
        resolve();
      }, function(err){
        if (done) return;
        cleanup();
        reject(err);
      });
    });
  }

  function loadSceneScript(){
    if (window.PokerTable3DScene && typeof window.PokerTable3DScene.open === 'function'){
      return Promise.resolve(window.PokerTable3DScene);
    }
    if (sceneLoadPromise) return sceneLoadPromise;
    sceneLoadPromise = new Promise(function(resolve, reject){
      var script = document.createElement('script');
      script.src = SCENE_URL;
      script.async = true;
      script.onload = function(){
        if (window.PokerTable3DScene && typeof window.PokerTable3DScene.open === 'function'){
          resolve(window.PokerTable3DScene);
          return;
        }
        sceneLoadPromise = null;
        reject(new Error('scene_api_missing'));
      };
      script.onerror = function(){
        sceneLoadPromise = null;
        reject(new Error('scene_script_load_failed'));
      };
      var target = document.head || document.body || document.documentElement;
      if (!target || typeof target.appendChild !== 'function'){
        sceneLoadPromise = null;
        reject(new Error('scene_mount_missing'));
        return;
      }
      target.appendChild(script);
    });
    return sceneLoadPromise;
  }

  function showFallbackNotice(){
    var notice = document.getElementById('pokerLiveNotice');
    if (!notice) return;
    if (!notice.hidden && !(notice.dataset && notice.dataset.table3dNotice === '1')) return; // the state of the connection is more important
    if (noticeTimer){
      clearTimeout(noticeTimer);
      noticeTimer = null;
    }
    if (notice.dataset) notice.dataset.table3dNotice = '1';
    notice.className = 'poker-live-notice';
    notice.textContent = tr('poker3dUnavailableNotice', '3D view is not available, showing the normal table');
    notice.hidden = false;
    noticeTimer = setTimeout(function(){
      noticeTimer = null;
      if (notice.dataset && notice.dataset.table3dNotice === '1'){
        delete notice.dataset.table3dNotice;
        notice.hidden = true;
        notice.textContent = '';
      }
    }, NOTICE_TIMEOUT_MS);
  }

  function startHold(session){
    var screen = document.getElementById('pokerTableScreen');
    if (!screen) return;
    if (session.holdTimer){
      clearTimeout(session.holdTimer);
      session.holdTimer = null;
    }
    screen.classList.add('poker-view-3d--hold');
    session.holdTimer = setTimeout(function(){
      session.holdTimer = null;
      if (screen && screen.classList) screen.classList.remove('poker-view-3d--hold');
    }, HOLD_TIMEOUT_MS);
  }

  function endHold(session){
    if (session && session.holdTimer){
      clearTimeout(session.holdTimer);
      session.holdTimer = null;
    }
    var screen = document.getElementById('pokerTableScreen');
    if (screen && screen.classList) screen.classList.remove('poker-view-3d--hold');
  }

  function extractPhase(payload){
    if (!payload || typeof payload !== 'object') return '';
    var hand = payload.public && payload.public.hand;
    var status = hand && typeof hand.status === 'string' ? hand.status.trim().toUpperCase() : '';
    return status;
  }

  function checkPayloadEligibility(payload, session, joinExpected){
    if (!payload || typeof payload !== 'object') return null;
    var pub = payload.public && typeof payload.public === 'object' ? payload.public : null;
    var rawSeats = pub && Array.isArray(pub.seats) ? pub.seats : null;
    if (!rawSeats) return null;

    var you = payload.you && typeof payload.you === 'object' ? payload.you : null;
    var viewerId = you && typeof you.userId === 'string' && you.userId ? you.userId : null;
    var tableObj = payload.table && typeof payload.table === 'object' ? payload.table : null;
    var maxSeats = Number((tableObj && (tableObj.maxSeats != null ? tableObj.maxSeats : tableObj.maxPlayers)) || payload.maxSeats);
    if ((Number.isInteger(maxSeats) && maxSeats > 6) || rawSeats.length > 6) return 'too_many_seats';

    var priv = payload.private && typeof payload.private === 'object' ? payload.private : null;
    var playerStatus = priv && priv.playerState && typeof priv.playerState.status === 'string'
      ? priv.playerState.status.trim().toUpperCase()
      : '';
    var waitingNextHand = playerStatus === 'WAITING_NEXT_HAND';
    var explicitNullSeat = !!(you && Object.prototype.hasOwnProperty.call(you, 'seat') && you.seat === null);
    var ownSeat = viewerId ? rawSeats.filter(function(seat){
      return seat && seat.userId === viewerId && seat.status !== 'REMOVED' && seat.status !== 'LEFT' && seat.status !== 'EJECTION_PENDING';
    })[0] || null : null;
    var ownSeatStatus = ownSeat && typeof ownSeat.status === 'string' ? ownSeat.status.trim().toUpperCase() : '';
    var hasOwnSeat = !!(viewerId && ((ownSeat && (!explicitNullSeat || waitingNextHand || ownSeatStatus === 'WAITING_NEXT_HAND')) || waitingNextHand));

    if (hasOwnSeat){
      session.wasSeated = true;
      session.unseatedCount = 0;
      return null;
    }
    if (session.wasSeated) return 'no_seat';
    if (!joinExpected) return 'no_seat';
    session.unseatedCount += 1;
    return session.unseatedCount >= 3 ? 'no_seat' : null;
  }

  function isWaitingRoom(){
    var params = getSearchParams();
    if (params && params.get('waiting') === '1' && !params.get('tableId')) return true;
    return !!(document.body && document.body.classList && document.body.classList.contains('sitgo-waiting'));
  }

  function updateMenuButton(){
    if (!menuButton) return;
    var in3d = !!activeSession;
    var show = !!((available() || in3d) && currentEligible && !isWaitingRoom());
    menuButton.hidden = !show;
    menuButton.textContent = in3d
      ? tr('pokerMenuNormalView', 'Normal view')
      : tr('pokerMenu3dView', '3D view');
    menuButton.setAttribute('aria-pressed', in3d ? 'true' : 'false');
  }

  function closeTableMenu(){
    var panel = document.getElementById('pokerMenuPanel');
    var toggle = document.getElementById('pokerMenuToggle');
    if (panel) panel.setAttribute('hidden', 'hidden');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
  }

  function removeElement(node){
    if (node && node.parentNode) node.parentNode.removeChild(node);
  }

  function hideCover(){
    if (coverTimer){
      clearTimeout(coverTimer);
      coverTimer = null;
    }
    if (coverTurnTimer){
      clearTimeout(coverTurnTimer);
      coverTurnTimer = null;
    }
    var screen = document.getElementById('pokerTableScreen');
    if (screen && screen.classList) screen.classList.remove('poker-view-3d--cover');
    removeElement(coverEl || document.getElementById('pokerTable3dCover'));
    coverEl = null;
    coverLabelEl = null;
    coverBtnEl = null;
  }

  function updateCoverCopy(){
    if (coverLabelEl) coverLabelEl.textContent = tr('poker3dOpening', 'Preparing the 3D table…');
    if (coverBtnEl) coverBtnEl.textContent = tr('poker3dNormalView', 'Normal view');
  }

  function showCover(){
    var screen = document.getElementById('pokerTableScreen');
    if (!screen) return;
    hideCover();
    var cover = document.createElement('div');
    cover.id = 'pokerTable3dCover';
    cover.className = 'poker-boot-splash poker-table3d-cover';
    var card = document.createElement('div');
    card.className = 'poker-boot-splash__card poker-table3d-cover__card';
    var status = document.createElement('div');
    status.className = 'poker-table3d-cover__status';
    status.setAttribute('role', 'status');
    var spinner = document.createElement('span');
    spinner.className = 'poker-table3d-cover__spinner';
    spinner.setAttribute('aria-hidden', 'true');
    var label = document.createElement('span');
    label.className = 'poker-table3d-cover__label';
    status.appendChild(spinner);
    status.appendChild(label);
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'pokerTable3dCoverNormal';
    btn.className = 'poker-live-btn poker-table3d-cover__btn';
    btn.addEventListener('click', function(){
      writeViewChoice('2d');
      userChose2d = true;
      hideCover();
      closeWarm();
      if (activeSession) leave('menu');
    });
    card.appendChild(status);
    card.appendChild(btn);
    cover.appendChild(card);
    if (screen.classList) screen.classList.add('poker-view-3d--cover');
    screen.appendChild(cover);
    coverEl = cover;
    coverLabelEl = label;
    coverBtnEl = btn;
    updateCoverCopy();
    coverTimer = setTimeout(function(){
      coverTimer = null;
      hideCover();
    }, COVER_TIMEOUT_MS);
  }

  // The buttons of a tournament have another place over the 3D table.
  function placeTournamentTools(){
    try { if (window.PokerSitGo && typeof window.PokerSitGo.positionTools === 'function') window.PokerSitGo.positionTools(); } catch (_err){}
  }

  function cleanupSessionResources(session){
    if (!session) return;
    session.closed = true;
    if (session.readyTimer){
      clearTimeout(session.readyTimer);
      session.readyTimer = null;
    }
    endHold(session);
    if (session.onVisibilityChange) document.removeEventListener('visibilitychange', session.onVisibilityChange);
    if (session.onResize){
      window.removeEventListener('resize', session.onResize);
      window.removeEventListener('orientationchange', session.onResize);
    }
    if (session.canvas && session.onContextLost){
      session.canvas.removeEventListener('webglcontextlost', session.onContextLost);
    }
    if (typeof session.detach === 'function'){
      try { session.detach(); } catch (_err){}
    }
    if (session.scene && typeof session.scene.close === 'function'){
      try { session.scene.close(); } catch (_err){}
    }
    removeElement(session.canvas);
    removeElement(session.layer);
  }

  function closeWarm(){
    if (!warmSession) return;
    var session = warmSession;
    warmSession = null;
    cleanupSessionResources(session);
  }

  function failWarm(session, message){
    if (!session || warmSession !== session) return;
    warmFailed = true;
    klog('poker_table3d_warm_fail', { message: message || 'unknown' });
    closeWarm();
  }

  function leave(reason){
    hideCover();
    closeWarm();
    if (!activeSession) return;
    var session = activeSession;
    activeSession = null;

    var screen = document.getElementById('pokerTableScreen');
    if (screen && screen.classList){
      screen.classList.remove('poker-view-3d');
      screen.classList.remove('poker-view-3d--hold');
    }
    placeTournamentTools();
    var heroCards = document.getElementById('pokerHeroCards');
    var sceneEl = typeof document.querySelector === 'function' ? document.querySelector('#pokerTableScreen .poker-scene') : null;
    if (heroCards && sceneEl && heroCards.parentNode !== sceneEl){
      sceneEl.appendChild(heroCards);
    }

    cleanupSessionResources(session);

    if (reason === 'menu') userChose2d = true;
    if (FAILURE_REASONS[reason]){
      sessionFailed = true;
      showFallbackNotice();
    }
    klog('poker_table3d_leave', { reason: reason || 'unknown' });
    updateMenuButton();
  }

  function getSearchParams(){
    try {
      return new URLSearchParams(window.location && window.location.search ? window.location.search : '');
    } catch (_err){
      return null;
    }
  }

  function hasJoinQueryParam(){
    var params = getSearchParams();
    if (!params) return false;
    return !!(params.get('joinIntent') || params.get('autoJoin') === '1');
  }

  function resolveSceneTheme(){
    try {
      if (window.__PokerV2 && typeof window.__PokerV2.tableTheme === 'function'){
        var theme = window.__PokerV2.tableTheme();
        if (typeof theme === 'string' && theme) return theme;
      }
    } catch (_err){}
    return null;
  }

  function isLiveSession(session){
    return !session.closed && (activeSession === session || warmSession === session);
  }

  function createSession(isWarm){
    var viewport = document.getElementById('pokerSceneViewport');
    if (!viewport) return null;
    removeElement(document.getElementById('pokerTable3dCanvas'));
    removeElement(document.getElementById('pokerTable3dLayer'));

    var canvas = document.createElement('canvas');
    canvas.id = 'pokerTable3dCanvas';
    canvas.className = 'poker-table3d-canvas';
    var layer = document.createElement('div');
    layer.id = 'pokerTable3dLayer';
    layer.className = 'poker-table3d-layer';
    viewport.appendChild(canvas);
    viewport.appendChild(layer);

    var session = {
      warm: !!isWarm,
      closed: false,
      ready: false,
      openedAt: 0,
      startedAt: isWarm ? 0 : Date.now(),
      warmMs: 0,
      canvas: canvas,
      layer: layer,
      scene: null,
      detach: null,
      readyTimer: null,
      holdTimer: null,
      prevPhase: null,
      wasSeated: false,
      unseatedCount: 0,
      onVisibilityChange: null,
      onResize: null,
      onContextLost: null
    };
    session.onContextLost = function(){
      if (activeSession === session){
        leave('webglcontextlost');
      } else if (warmSession === session){
        failWarm(session, 'webglcontextlost');
      }
    };
    canvas.addEventListener('webglcontextlost', session.onContextLost);
    return session;
  }

  function handleSessionReady(session){
    var screen = document.getElementById('pokerTableScreen');
    var viewport = document.getElementById('pokerSceneViewport');
    session.ready = true;
    if (session.readyTimer){
      clearTimeout(session.readyTimer);
      session.readyTimer = null;
    }
    writeViewChoice('3d');
    if (screen && screen.classList) screen.classList.add('poker-view-3d');
    hideCover();
    klog('poker_table3d_ready', {
      ms: Math.max(0, Date.now() - session.startedAt),
      warmMs: session.warmMs || 0
    });
    placeTournamentTools();
    var heroCards = document.getElementById('pokerHeroCards');
    if (heroCards && viewport && heroCards.parentNode !== viewport) viewport.appendChild(heroCards);
    if (session.scene){
      try { if (typeof session.scene.resize === 'function') session.scene.resize(); } catch (_err){ leave('exception'); return; }
      try { if (typeof session.scene.visible === 'function') session.scene.visible(!document.hidden); } catch (_err){ leave('exception'); return; }
    }
    updateMenuButton();
  }

  function attachActiveSession(session){
    var scene = session.scene;
    session.onVisibilityChange = function(){
      if (activeSession !== session || !session.scene) return;
      try {
        if (typeof session.scene.visible === 'function') session.scene.visible(!document.hidden);
      } catch (_err){
        leave('exception');
      }
    };
    session.onResize = function(){
      if (activeSession !== session || !session.scene) return;
      try {
        if (typeof session.scene.resize === 'function') session.scene.resize();
      } catch (_err){
        leave('exception');
      }
    };
    document.addEventListener('visibilitychange', session.onVisibilityChange); // xp-lifecycle-allow:poker-table3d-visibility(2027-03-01)
    window.addEventListener('resize', session.onResize);
    window.addEventListener('orientationchange', session.onResize);

    if (session.ready){
      try {
        if (typeof scene.resize === 'function') scene.resize();
        if (typeof scene.visible === 'function') scene.visible(!document.hidden);
      } catch (_err){
        leave('exception');
        return;
      }
    }

    var joinExpected = hasJoinQueryParam();
    var view = {
      attach: function(tools){
        if (session.closed || activeSession !== session) return;
        try {
          if (scene && typeof scene.attach === 'function') scene.attach(tools);
        } catch (err){
          klog('poker_table3d_attach_error', { message: err && err.message ? String(err.message) : 'unknown' });
          leave('exception');
        }
      },
      frame: function(f){
        if (session.closed || activeSession !== session) return;
        var payload = f && f.payload;
        var reason = checkPayloadEligibility(payload, session, joinExpected);
        if (reason){
          leave(reason);
          return;
        }
        var phase = extractPhase(payload);
        var wasSettled = session.prevPhase === 'SETTLED';
        if (phase) session.prevPhase = phase;
        if (phase === 'SETTLED' && !wasSettled && session.ready && !(f && f.initial)) startHold(session);
        try {
          if (scene && typeof scene.frame === 'function') scene.frame(f);
        } catch (err){
          klog('poker_table3d_frame_error', { message: err && err.message ? String(err.message) : 'unknown' });
          leave('exception');
        }
      },
      link: function(status){
        if (session.closed || activeSession !== session) return;
        try {
          if (scene && typeof scene.link === 'function') scene.link(status);
        } catch (err){
          klog('poker_table3d_link_error', { message: err && err.message ? String(err.message) : 'unknown' });
          leave('exception');
        }
      },
      failed: function(err){
        if (session.closed || activeSession !== session) return;
        klog('poker_table3d_view_error', { message: err && err.message ? String(err.message) : 'unknown' });
        leave('exception');
      }
    };

    if (window.__PokerV2 && typeof window.__PokerV2.attachTableView === 'function'){
      var detach = window.__PokerV2.attachTableView(view); // may call leave() before it returns
      if (session.closed) detach();
      else session.detach = detach;
    }
  }

  function openSessionScene(session){
    loadSceneScript().then(function(api){
      if (!isLiveSession(session)) return;
      if (!api || typeof api.open !== 'function'){
        if (activeSession === session) leave('script_error');
        else failWarm(session, 'scene_api_missing');
        return;
      }

      var options = {
        canvas: session.canvas,
        android: mobile,
        layer: session.layer,
        base: BASE_URL,
        lang: currentLang(),
        crew: resolveCrewOrder(),
        onReady: function(){
          if (session.closed || activeSession !== session) return;
          handleSessionReady(session);
        },
        onResult: function(){
          if (session.closed || activeSession !== session) return;
          endHold(session);
        },
        onFail: function(err){
          if (session.closed) return;
          var msg = err && err.message ? String(err.message) : 'unknown';
          if (activeSession === session){
            klog('poker_table3d_scene_fail', { message: msg });
            leave('fail');
          } else if (warmSession === session){
            failWarm(session, msg);
          }
        }
      };
      var theme = resolveSceneTheme();
      if (theme) options.theme = theme;

      var scene;
      session.openedAt = Date.now();
      try {
        scene = api.open(options);
      } catch (err){
        var msg = err && err.message ? String(err.message) : 'unknown';
        if (activeSession === session){
          klog('poker_table3d_open_error', { message: msg });
          leave('exception');
        } else if (warmSession === session){
          failWarm(session, msg);
        }
        return;
      }
      if (!isLiveSession(session)){
        try { if (scene && typeof scene.close === 'function') scene.close(); } catch (_err){}
        return;
      }
      session.scene = scene;
      if (activeSession === session) attachActiveSession(session);
    }).catch(function(err){
      if (session.closed) return;
      var msg = err && err.message ? String(err.message) : 'unknown';
      if (activeSession === session){
        klog('poker_table3d_load_error', { message: msg });
        leave('script_error');
      } else if (warmSession === session){
        failWarm(session, msg);
      }
    });
  }

  function tryStartWarm(){
    if (!tableMounted || isWaitingRoom() || !coverEl || !available() || activeSession || warmSession || warmFailed || userChose2d || sessionFailed) return;
    var session = createSession(true);
    if (!session) return;
    warmSession = session;
    openSessionScene(session);
  }

  function enter3d(){
    if (activeSession || !available()) return;
    var screen = document.getElementById('pokerTableScreen');
    var viewport = document.getElementById('pokerSceneViewport');
    if (!screen || !viewport) return;

    var session = null;
    var fromWarm = false;
    if (warmSession && !warmSession.closed){
      session = warmSession;
      warmSession = null;
      fromWarm = true;
      session.warm = false;
      session.startedAt = Date.now();
      session.warmMs = session.openedAt ? Math.max(0, session.startedAt - session.openedAt) : 0;
    } else {
      closeWarm();
      session = createSession(false);
      if (!session) return;
    }

    activeSession = session;
    session.readyTimer = setTimeout(function(){
      if (activeSession === session && !session.ready){
        klog('poker_table3d_ready_timeout', {});
        leave('timeout');
      }
    }, READY_TIMEOUT_MS);

    updateMenuButton();

    if (fromWarm){
      if (session.scene) attachActiveSession(session);
    } else {
      openSessionScene(session);
    }
  }

  function ensureMenuButton(){
    var panel = document.getElementById('pokerMenuPanel');
    if (!panel) return null;
    var existing = document.getElementById('pokerMenuView3d');
    if (existing) return existing;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'poker-menu-action';
    btn.id = 'pokerMenuView3d';
    btn.hidden = true;
    btn.addEventListener('click', function(){
      closeTableMenu();
      if (activeSession){
        writeViewChoice('2d');
        leave('menu');
        return;
      }
      // The answer in memory can be old, or belong to the account that sat here before.
      refresh().then(function(allowed){
        if (!allowed || activeSession || !available() || !currentEligible) return;
        sessionFailed = false;
        userChose2d = false;
        writeViewChoice('3d');
        enter3d();
      });
    });
    var settings = document.getElementById('pokerMenuSettings');
    if (settings && settings.parentNode === panel && typeof panel.insertBefore === 'function'){
      panel.insertBefore(btn, settings);
    } else {
      panel.appendChild(btn);
    }
    return btn;
  }

  function syncTable(eligible, ruledOut, ownTurnLeftMs){
    currentEligible = Boolean(eligible) && !isWaitingRoom();
    if (!tableMounted) mountTable();
    if (ruledOut && !currentEligible){
      hideCover(); // a watcher or a guest uses the normal table
      closeWarm();
    }
    clearTimeout(coverTurnTimer);
    coverTurnTimer = null;
    if (coverEl && typeof ownTurnLeftMs === 'number'){
      coverTurnTimer = setTimeout(hideCover, Math.max(0, ownTurnLeftMs - COVER_TURN_RESERVE_MS));
    }
    updateMenuButton();
    if (!currentEligible && activeSession){
      autoAttempted = false;
      leave('not_eligible');
      return;
    }
    if (permissionState === 'unknown' || (permissionState === 'on' && !activeSession && !autoAttempted && Date.now() - permissionAt >= PERMISSION_TTL_MS)){
      if (window.SupabaseAuthBridge && typeof window.SupabaseAuthBridge.getAccessToken === 'function' && !inflightRefresh){
        refresh(); // a new "on" opens the 3D table by itself
      }
      return;
    }
    tryAutoEnter3d();
  }

  function mountTable(){
    if (tableMounted) return;
    var screen = document.getElementById('pokerTableScreen');
    var viewport = document.getElementById('pokerSceneViewport');
    if (!screen || !viewport) return;
    tableMounted = true;
    menuButton = ensureMenuButton();
    document.addEventListener('langchange', function(){
      updateMenuButton();
      updateCoverCopy();
    });
    updateMenuButton();

    var params = getSearchParams();
    var hasTableId = !!(params && params.get('tableId'));
    var asked = hasTableId ? params.get('view') : null;
    if (asked === '2d') userChose2d = true;
    askedByUrl = asked === '3d';
    if (isWaitingRoom()) return;
    if (hasTableId && capable() && !userChose2d && permissionState !== 'off' && (askedByUrl || readViewChoice() === '3d')){
      showCover();
    }
    tryStartWarm();
    if (!warmSession && askedByUrl && available()) loadSceneScript().catch(function(){});
    if (permissionState === 'unknown' && window.SupabaseAuthBridge && typeof window.SupabaseAuthBridge.getAccessToken === 'function'){
      refresh();
    }
  }

  window.PokerTable3D = {
    capable: capable,
    available: available,
    refresh: refresh,
    onChange: onChange,
    choice: choice,
    choose: choose,
    preload: preload,
    leave: leave,
    _mountTable: mountTable,
    _syncTable: syncTable
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountTable, { once: true });
  else mountTable();
})();

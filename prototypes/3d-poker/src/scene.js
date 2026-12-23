import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { klog } from './klog.js';
import { PokerTimeline } from './poker-sim.js';
import { buildCardRoomAndTable, SEAT_LAYOUT, TABLE_Y } from './table.js';
import { CardsAndChipsSystem } from './cards-chips.js';
import { CharacterRig } from './characters.js';
import { loadSculptedCharacter } from './sculpted-character.js';

const SHOTS = ['rezyser', 'gracz', 'mojekarty', 'krupier', 'gora', 'karty', 'przelot'];
const SPEEDS = [0.5, 1, 2];
const QUALITIES = ['auto', 'high', 'low'];
const PEEK_DURATION = 3.1;

function evalPeekCurve(elapsed) {
  const t = Math.max(0, Math.min(PEEK_DURATION, elapsed));
  const smooth = (u) => {
    const c = Math.max(0, Math.min(1, u));
    return c * c * (3 - 2 * c);
  };
  let slide = 0;
  let bend = 0;
  if (t < 0.42) {
    slide = smooth(t / 0.42);
    bend = 0;
  } else if (t < 0.92) {
    slide = 1;
    bend = smooth((t - 0.42) / 0.50);
  } else if (t < 2.80) {
    slide = 1;
    bend = 1;
  } else {
    const r = Math.min(1, (t - 2.80) / 0.22);
    slide = Math.max(0, 1 - r);
    bend = Math.max(0, 1 - r * r);
  }
  return { active: true, slide, bend };
}

function getPeekCameraPose(aspect) {
  const isPortrait = aspect < 1;
  if (isPortrait) {
    return {
      pos: new THREE.Vector3(-0.046, 0.798, 0.616),
      target: new THREE.Vector3(0.010, 0.774, 0.392),
      fov: 68,
      tiltRoll: -0.07
    };
  }
  return {
    pos: new THREE.Vector3(-0.052, 0.796, 0.610),
    target: new THREE.Vector3(0.028, 0.782, 0.392),
    fov: 39,
    tiltRoll: -0.06
  };
}

function parseQueryParams() {
  const params = new URLSearchParams(window.location.search || '');
  const shotRaw = (params.get('shot') || 'rezyser').toLowerCase();
  const shot = SHOTS.includes(shotRaw) ? shotRaw : 'rezyser';
  const tVal = parseFloat(params.get('t'));
  const t = Number.isFinite(tVal) && tVal >= 0 ? tVal : 0;
  const uiHidden = params.get('ui') === '0';
  const seedVal = parseInt(params.get('seed'), 10);
  const seed = Number.isFinite(seedVal) ? seedVal : 4207;
  const startPaused = params.get('paused') === '1';
  const qualRaw = (params.get('quality') || 'auto').toLowerCase();
  const quality = QUALITIES.includes(qualRaw) ? qualRaw : 'auto';
  return { shot, t, uiHidden, seed, startPaused, quality };
}

function getShotPose(shotName, simState, aspect, globalT, heroPeekActive = false) {
  const isPortrait = aspect < 1;
  const distScale = isPortrait ? Math.min(1.36, 0.94 / Math.max(0.66, aspect)) : 1.0;
  const baseFov = isPortrait ? 52 : 42;

  const pos = new THREE.Vector3();
  const target = new THREE.Vector3();

  if (shotName === 'mojekarty' || (heroPeekActive && (shotName === 'gracz' || shotName === 'rezyser'))) {
    return getPeekCameraPose(aspect);
  }

  if (shotName === 'gracz') {
    pos.set(0.0, 1.28, 0.96);
    target.set(0.0, 0.76, -0.02);
    return { pos, target, fov: isPortrait ? 61 : 46 };
  }

  if (shotName === 'krupier') {
    // Beside & above dealer's right shoulder so dealer's head never blocks the board
    pos.set(-0.62 * distScale, 1.44, -1.28 * distScale);
    target.set(0.04, 0.79, 0.15);
    return { pos, target, fov: baseFov };
  }

  if (shotName === 'gora') {
    pos.set(0.0, isPortrait ? 2.42 : 2.28, isPortrait ? 0.64 : 0.78);
    target.set(0.0, 0.74, 0.02);
    return { pos, target, fov: isPortrait ? 54 : 44 };
  }

  if (shotName === 'karty') {
    if (isPortrait) {
      pos.set(0.0, 1.64, 0.94);
      target.set(0.0, 0.74, 0.03);
      return { pos, target, fov: 60 };
    }
    pos.set(0.0, 1.24, 0.68);
    target.set(0.0, 0.74, 0.0);
    return { pos, target, fov: 39 };
  }

  if (shotName === 'przelot') {
    const ang = globalT * 0.24 + 0.55;
    const rad = (isPortrait ? 2.38 : 2.02);
    pos.set(Math.sin(ang) * rad, (isPortrait ? 1.46 : 1.38) + Math.sin(globalT * 0.35) * 0.10, Math.cos(ang) * rad);
    target.set(0.0, 0.82, 0.0);
    return { pos, target, fov: baseFov };
  }

  // 'rezyser' (automatic director cuts keeping at least 3 faces visible in portrait)
  const ev = simState.activeEvent;
  if (ev.type === 'shuffle' || ev.type === 'dealHole') {
    pos.set(0.56 * distScale, 1.42, 1.62 * distScale);
    target.set(-0.04, 0.82, -0.10);
    return { pos, target, fov: baseFov };
  }
  if (ev.type === 'peek') {
    pos.set(-0.62 * distScale, 1.36, 1.56 * distScale);
    target.set(0.04, 0.82, -0.06);
    return { pos, target, fov: baseFov };
  }
  if (ev.type === 'dealBoard') {
    if (isPortrait) {
      pos.set(0.18, 1.48, 0.86);
      target.set(0.0, 0.74, 0.03);
      return { pos, target, fov: 52 };
    }
    pos.set(0.22, 1.24, 0.68);
    target.set(0.0, 0.74, 0.0);
    return { pos, target, fov: 40 };
  }
  if (ev.type === 'action' || ev.type === 'blind') {
    const actor = SEAT_LAYOUT[ev.seat];
    const dirX = -actor.pos.x;
    const dirZ = -actor.pos.z;
    const len = Math.hypot(dirX, dirZ) || 1;
    const nx = dirX / len;
    const nz = dirZ / len;
    const sideX = -nz;
    const sideZ = nx;
    const sideSign = actor.pos.x >= 0 ? -1 : 1;
    pos.set(
      (nx * 1.48 + sideX * 0.54 * sideSign) * distScale,
      1.48,
      (nz * 1.48 + sideZ * 0.54 * sideSign) * distScale
    );
    target.set(actor.pos.x * 0.25, 0.84, actor.pos.z * 0.25);
    return { pos, target, fov: baseFov };
  }
  if (ev.type === 'showdown' || ev.type === 'awardPot') {
    pos.set(-0.56 * distScale, 1.44, 1.62 * distScale);
    target.set(0.05, 0.82, -0.06);
    return { pos, target, fov: baseFov };
  }

  pos.set(0.0, 1.50, 1.62 * distScale);
  target.set(0.0, 0.80, 0.0);
  return { pos, target, fov: baseFov };
}

function phaseLabelPl(simState) {
  const ev = simState.activeEvent;
  const pot = ev.pot + ev.streetBet.reduce((a, b) => a + b, 0);
  let phase = 'Rozdanie';
  if (ev.type === 'shuffle') phase = 'Tasowanie';
  else if (ev.type === 'blind') phase = 'Blind';
  else if (ev.type === 'dealHole') phase = 'Rozdawanie';
  else if (ev.type === 'peek') phase = 'Podgląd';
  else if (ev.type === 'gatherPot') phase = 'Do puli';
  else if (ev.type === 'dealBoard') {
    phase = ev.street === 'flop' ? 'Flop' : ev.street === 'turn' ? 'Turn' : 'River';
  } else if (ev.type === 'action') {
    if (ev.street === 'preflop') phase = 'Pre-flop';
    else if (ev.street === 'flop') phase = 'Flop';
    else if (ev.street === 'turn') phase = 'Turn';
    else phase = 'River';
  } else if (ev.type === 'showdown') {
    phase = `Showdown · ${ev.winName}`;
  } else if (ev.type === 'awardPot') {
    const winSeat = ev.winners[0];
    phase = `${SEAT_LAYOUT[winSeat].name}: ${ev.winName}`;
  } else if (ev.type === 'collect') {
    phase = 'Nowe rozdanie';
  }
  return { handNo: simState.handIndex + 1, phase, pot };
}

function createRenderer(canvas) {
  try {
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true
    });
    return renderer;
  } catch (err) {
    klog('webgl_init_failed', { message: err && err.message ? err.message : 'unknown' });
    return null;
  }
}

function initApp() {
  const query = parseQueryParams();
  const canvas = document.getElementById('poker-canvas');
  const webglErrorEl = document.getElementById('webgl-error');
  const hudEl = document.getElementById('hud');
  const restoreBtn = document.getElementById('restore-ui-btn');
  const phasePillEl = document.getElementById('phase-pill');
  const loadingPillEl = document.getElementById('loading-pill');
  const peekDofEl = document.getElementById('peek-dof');
  const labelsLayerEl = document.getElementById('labels-layer');
  const recStatusEl = document.getElementById('rec-status');
  const recTimerEl = document.getElementById('rec-timer');
  const recNoticeEl = document.getElementById('rec-notice');

  const btnPause = document.getElementById('btn-pause');
  const btnSpeed = document.getElementById('btn-speed');
  const btnLabels = document.getElementById('btn-labels');
  const btnQuality = document.getElementById('btn-quality');
  const btnHideUi = document.getElementById('btn-hide-ui');
  const btnRecord = document.getElementById('btn-record');
  const btnDownload = document.getElementById('btn-download');
  const shotButtons = Array.from(document.querySelectorAll('[data-shot]'));

  const renderer = createRenderer(canvas);
  if (!renderer) {
    if (webglErrorEl) webglErrorEl.hidden = false;
    if (hudEl) hudEl.hidden = true;
    return;
  }

  function renderFrame() {
    renderer.render(scene, camera);
  }

  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.94;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b090d);
  scene.fog = new THREE.FogExp2(0x0b090d, 0.072);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.28;
  pmrem.dispose();

  // Lighting: controlled lower ambient, strong warm lamp pool on felt, subtle cool rim on characters
  const hemi = new THREE.HemisphereLight(0xffdfb8, 0x181020, 0.38);
  scene.add(hemi);

  const lampSpot = new THREE.SpotLight(0xffdfa8, 19.0, 7.8, Math.PI * 0.34, 0.72, 1.45);
  lampSpot.position.set(0, 2.02, 0);
  lampSpot.target.position.set(0, TABLE_Y, 0);
  lampSpot.castShadow = true;
  lampSpot.shadow.mapSize.set(1024, 1024);
  lampSpot.shadow.camera.near = 0.35;
  lampSpot.shadow.camera.far = 4.2;
  lampSpot.shadow.bias = -0.0005;
  lampSpot.shadow.radius = 2.4;
  scene.add(lampSpot, lampSpot.target);

  // Subtle front face fill + cool rim edge light + warm wall lamp fills for room art & wainscot
  const frontFill = new THREE.DirectionalLight(0xffd2a0, 0.38);
  frontFill.position.set(0.4, 1.7, 2.4);
  scene.add(frontFill);

  const backRim = new THREE.DirectionalLight(0x6c9eff, 0.72);
  backRim.position.set(-0.5, 1.75, -2.5);
  scene.add(backRim);

  const warmAccentL = new THREE.PointLight(0xff9c44, 3.6, 8.0, 1.4);
  warmAccentL.position.set(-2.4, 1.85, -2.4);
  const warmAccentR = new THREE.PointLight(0xff9c44, 3.6, 8.0, 1.4);
  warmAccentR.position.set(2.4, 1.85, 2.4);
  scene.add(warmAccentL, warmAccentR);

  // Build world, table, cards/chips, and 6 characters (primitive rigs render immediately until each sculpted GLTF loads)
  const tableData = buildCardRoomAndTable(scene);
  const cardsAndChips = new CardsAndChipsSystem(scene, tableData.contactShadowMat);
  const characters = [];
  for (let i = 0; i < 6; i += 1) {
    characters.push(new CharacterRig(i, scene));
  }
  const loadedModels = { fox: false, cat: false, panda: false, alien: false, wizard: false, robot: false };
  let sculptedFoxReady = false;
  let dirtyRender = true;

  const MODEL_TARGETS = [
    { key: 'fox', seat: 0 },
    { key: 'cat', seat: 5 },
    { key: 'panda', seat: 1 },
    { key: 'alien', seat: 2 },
    { key: 'wizard', seat: 3 },
    { key: 'robot', seat: 4 }
  ];

  function updateLoadingPill() {
    const doneCount = Object.values(loadedModels).filter(Boolean).length;
    if (!loadingPillEl) return;
    if (doneCount >= MODEL_TARGETS.length) {
      loadingPillEl.hidden = true;
    } else {
      loadingPillEl.hidden = false;
      loadingPillEl.textContent = `Wczytywanie postaci (${doneCount}/${MODEL_TARGETS.length})...`;
    }
  }

  function swapSculptedSeat(target) {
    return loadSculptedCharacter(target.key, target.seat, scene)
      .then((sculpted) => {
        const oldChar = characters[target.seat];
        if (oldChar) {
          const wasHeadVis = oldChar.headGroup ? oldChar.headGroup.visible : oldChar.headVisible !== false;
          const wasTorsoVis = oldChar.torsoGroup ? oldChar.torsoGroup.visible : oldChar.torsoVisible !== false;
          sculpted.setHeadVisible(wasHeadVis);
          sculpted.setTorsoVisible(wasTorsoVis);
          if (typeof oldChar.dispose === 'function') oldChar.dispose(scene);
        }
        characters[target.seat] = sculpted;
        loadedModels[target.key] = true;
        if (target.key === 'fox') sculptedFoxReady = true;
        updateLoadingPill();
        dirtyRender = true;
      })
      .catch((err) => {
        klog('sculpted_character_fallback', { model: target.key, message: err && err.message ? err.message : 'load_failed' });
      });
  }

  function flushLoadedRender() {
    dirtyRender = true;
    const st = timeline.getStateAt(simTime);
    applySimStateToWorld(st, 1, true);
    renderFrame();
    dirtyRender = false;
  }

  // Load fox and cat in parallel first, render once ready, then load the remaining 4 characters in parallel
  updateLoadingPill();
  Promise.allSettled([swapSculptedSeat(MODEL_TARGETS[0]), swapSculptedSeat(MODEL_TARGETS[1])]).then(() => {
    flushLoadedRender();
    return Promise.allSettled(MODEL_TARGETS.slice(2).map(swapSculptedSeat)).then(() => {
      if (loadingPillEl) loadingPillEl.hidden = true;
      flushLoadedRender();
    });
  });

  // Floating action label DOM elements (one per player seat 0..4)
  const labelEls = [];
  for (let i = 0; i < 5; i += 1) {
    const el = document.createElement('div');
    el.className = 'action-label';
    el.hidden = true;
    if (labelsLayerEl) labelsLayerEl.appendChild(el);
    labelEls.push(el);
  }

  // Camera + OrbitControls
  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 25);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.minDistance = 0.48;
  controls.maxDistance = 3.55;
  controls.minPolarAngle = 0.14;
  controls.maxPolarAngle = Math.PI * 0.44;
  controls.rotateSpeed = 0.72;
  controls.zoomSpeed = 0.85;

  // Simulation & State
  const timeline = new PokerTimeline(query.seed);
  let simTime = query.t;
  let activeShot = query.shot;
  let manualOrbit = false;
  let paused = query.startPaused;
  let speedIdx = 1; // 1x
  let labelsEnabled = true;
  let uiHidden = query.uiHidden;
  let qualityMode = 'auto';
  let resolvedQuality = 'high';
  let resolvedFurQuality = 'high';
  let camTransition = 1;
  const transFromPos = new THREE.Vector3();
  const transFromTarget = new THREE.Vector3();
  let transFromFov = 42;
  let lastAutoCueKey = '';
  let manualPeekActive = false;
  let manualPeekElapsed = 0;
  let mojeKartyCycleT = 1.6; // start mid-hold if jumping directly into mojekarty
  let prevAutoPeekActive = false;
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();

  // FPS auto-quality monitor
  let fpsFrames = 0;
  let fpsElapsed = 0;
  let lastFps = 60;
  let lowFpsStreak = 0;

  // MediaRecorder state
  let recorder = null;
  let recordedChunks = [];
  let recordedBlobUrl = '';
  let recordedExt = 'webm';
  let recordStartMs = 0;

  function applyQuality(mode) {
    qualityMode = mode;
    const dpr = window.devicePixelRatio || 1;
    if (mode === 'high') {
      resolvedQuality = 'high';
      resolvedFurQuality = 'high';
    } else if (mode === 'low') {
      resolvedQuality = 'low';
      resolvedFurQuality = 'low';
    } else {
      // Auto quality lowers shell fur count first (streak >= 1) before reducing DPR & shadows (streak >= 3)
      resolvedFurQuality = lowFpsStreak >= 1 ? 'low' : 'high';
      resolvedQuality = lowFpsStreak >= 3 ? 'low' : 'high';
    }
    const maxDpr = resolvedQuality === 'low' ? 1.25 : 2.0;
    renderer.setPixelRatio(Math.min(dpr, maxDpr));
    const shadowsOn = resolvedQuality === 'high';
    if (renderer.shadowMap.enabled !== shadowsOn) {
      renderer.shadowMap.enabled = shadowsOn;
      lampSpot.castShadow = shadowsOn;
    }
    if (btnQuality) {
      const label = mode === 'auto' ? 'Auto' : mode === 'high' ? 'Wysoka' : 'Niska';
      btnQuality.textContent = `Jakość: ${label}`;
    }
  }

  function syncUiVisibility() {
    if (hudEl) hudEl.hidden = uiHidden;
    if (restoreBtn) restoreBtn.hidden = !uiHidden || query.uiHidden;
  }

  function syncShotButtons() {
    for (let i = 0; i < shotButtons.length; i += 1) {
      const b = shotButtons[i];
      b.classList.toggle('is-active', b.dataset.shot === activeShot && !manualOrbit);
    }
  }

  function resolveHeroPeekInfo(simState) {
    if (manualPeekActive) {
      return evalPeekCurve(manualPeekElapsed);
    }
    if (simState.activeEvent.type === 'peek' && !simState.hand.folded[0]) {
      const elapsed = simState.localTime - simState.activeEvent.start;
      return evalPeekCurve(elapsed);
    }
    if (activeShot === 'mojekarty') {
      if (paused) {
        return { active: true, slide: 1, bend: 1 };
      }
      const cyc = mojeKartyCycleT % 3.6;
      if (cyc <= PEEK_DURATION) return evalPeekCurve(cyc);
      return { active: true, slide: 0, bend: 0 };
    }
    return { active: false, slide: 0, bend: 0 };
  }

  function triggerHeroPeek() {
    manualPeekActive = true;
    manualPeekElapsed = 0;
    dirtyRender = true;
    if (activeShot === 'gracz' && !manualOrbit) {
      transFromPos.copy(camera.position);
      transFromTarget.copy(controls.target);
      transFromFov = camera.fov;
      camTransition = 0;
    }
    ensureRaf();
  }

  function setShot(name, immediate = false) {
    if (!SHOTS.includes(name)) return;
    activeShot = name;
    manualOrbit = false;
    if (name !== 'gracz' && name !== 'mojekarty') {
      manualPeekActive = false;
    }
    dirtyRender = true;
    if (name === 'mojekarty') {
      mojeKartyCycleT = paused ? 1.6 : 0;
    }
    syncShotButtons();
    if (immediate) {
      camTransition = 1;
      const simState = timeline.getStateAt(simTime);
      const peekInfo = resolveHeroPeekInfo(simState);
      const aspect = window.innerWidth / Math.max(1, window.innerHeight);
      const isPeek = activeShot === 'mojekarty' || (peekInfo.active && (activeShot === 'gracz' || activeShot === 'rezyser'));
      const pose = getShotPose(activeShot, simState, aspect, simTime, peekInfo.active);
      camera.fov = pose.fov;
      camera.near = isPeek ? 0.02 : 0.08;
      camera.up.set(pose.tiltRoll || 0, 1, 0).normalize();
      camera.updateProjectionMatrix();
      camera.position.copy(pose.pos);
      controls.target.copy(pose.target);
      controls.minDistance = isPeek ? 0.12 : 0.48;
      controls.maxPolarAngle = isPeek ? Math.PI * 0.495 : Math.PI * 0.44;
      suppressControlChange = true;
      controls.update();
      suppressControlChange = false;
    } else {
      transFromPos.copy(camera.position);
      transFromTarget.copy(controls.target);
      transFromFov = camera.fov;
      camTransition = 0;
      ensureRaf();
    }
  }

  let suppressControlChange = false;
  controls.addEventListener('start', () => {
    manualOrbit = true;
    dirtyRender = true;
    syncShotButtons();
    ensureRaf();
  });
  controls.addEventListener('change', () => {
    if (!suppressControlChange) {
      dirtyRender = true;
      ensureRaf();
    }
  });

  function handleResize() {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const simState = timeline.getStateAt(simTime);
    const peekInfo = resolveHeroPeekInfo(simState);
    if (!manualOrbit) {
      const pose = getShotPose(activeShot, simState, camera.aspect, simTime, peekInfo.active);
      camera.fov = pose.fov;
      camera.up.set(pose.tiltRoll || 0, 1, 0).normalize();
      if (activeShot !== 'przelot') {
        camera.position.copy(pose.pos);
        controls.target.copy(pose.target);
      }
    }
    camera.updateProjectionMatrix();
    suppressControlChange = true;
    controls.update();
    suppressControlChange = false;
    dirtyRender = true;
    applySimStateToWorld(simState, 1, true);
    renderFrame();
    dirtyRender = false;
  }
  window.addEventListener('resize', handleResize);

  // UI Event bindings (CSP-safe: no inline handlers)
  for (let i = 0; i < shotButtons.length; i += 1) {
    shotButtons[i].addEventListener('click', () => {
      setShot(shotButtons[i].dataset.shot, false);
    });
  }

  if (btnPause) {
    btnPause.addEventListener('click', () => {
      paused = !paused;
      btnPause.textContent = paused ? 'Wznów' : 'Pauza';
      btnPause.classList.toggle('is-active', paused);
      if (!paused) ensureRaf();
    });
  }

  if (btnSpeed) {
    btnSpeed.addEventListener('click', () => {
      speedIdx = (speedIdx + 1) % SPEEDS.length;
      btnSpeed.textContent = `${SPEEDS[speedIdx]}x`;
    });
  }

  if (btnLabels) {
    btnLabels.addEventListener('click', () => {
      labelsEnabled = !labelsEnabled;
      btnLabels.classList.toggle('is-active', labelsEnabled);
      btnLabels.textContent = labelsEnabled ? 'Napisy: Wł.' : 'Napisy: Wył.';
      updateFloatingLabels(timeline.getStateAt(simTime));
    });
  }

  if (btnQuality) {
    btnQuality.addEventListener('click', () => {
      const nextIdx = (QUALITIES.indexOf(qualityMode) + 1) % QUALITIES.length;
      applyQuality(QUALITIES[nextIdx]);
    });
  }

  if (btnHideUi) {
    btnHideUi.addEventListener('click', () => {
      uiHidden = true;
      if (hudEl) hudEl.hidden = true;
      if (restoreBtn) restoreBtn.hidden = false;
    });
  }

  if (restoreBtn) {
    restoreBtn.addEventListener('click', () => {
      uiHidden = false;
      syncUiVisibility();
    });
  }

  // Tap on canvas: brings hidden UI back, OR in "Gracz" tapping Hero's cards triggers peek again
  let pointerDownPos = null;
  canvas.addEventListener('pointerdown', (ev) => {
    pointerDownPos = { x: ev.clientX, y: ev.clientY };
  });
  canvas.addEventListener('pointerup', (ev) => {
    if (!pointerDownPos) return;
    const dist = Math.hypot(ev.clientX - pointerDownPos.x, ev.clientY - pointerDownPos.y);
    pointerDownPos = null;
    if (dist >= 10) return;

    if (uiHidden) {
      uiHidden = false;
      syncUiVisibility();
      return;
    }

    if (activeShot === 'gracz' && !manualPeekActive) {
      const rect = canvas.getBoundingClientRect();
      pointerNdc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const targets = cardsAndChips.heroBendCards.map((c) => c.mesh).filter((m) => m.parent && m.parent.visible);
      const hits = raycaster.intersectObjects(targets, false);
      if (hits.length > 0 || (ev.clientY > rect.height * 0.56 && Math.abs(ev.clientX - rect.width * 0.5) < rect.width * 0.34)) {
        triggerHeroPeek();
      }
    }
  });

  // Recording ("Nagraj" -> MediaRecorder)
  function showRecNotice(msg) {
    if (!recNoticeEl) return;
    recNoticeEl.textContent = msg;
    recNoticeEl.hidden = false;
    window.setTimeout(() => {
      recNoticeEl.hidden = true;
    }, 4500);
  }

  function pickSupportedMime() {
    if (typeof MediaRecorder === 'undefined') return null;
    const candidates = [
      { mime: 'video/mp4;codecs=avc1.42E01E', ext: 'mp4' },
      { mime: 'video/mp4', ext: 'mp4' },
      { mime: 'video/webm;codecs=vp9', ext: 'webm' },
      { mime: 'video/webm;codecs=vp8', ext: 'webm' },
      { mime: 'video/webm', ext: 'webm' }
    ];
    for (let i = 0; i < candidates.length; i += 1) {
      if (typeof MediaRecorder.isTypeSupported !== 'function' || MediaRecorder.isTypeSupported(candidates[i].mime)) {
        return candidates[i];
      }
    }
    return null;
  }

  function stopRecording() {
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    }
    if (recStatusEl) recStatusEl.hidden = true;
    if (btnRecord) {
      btnRecord.textContent = 'Nagraj';
      btnRecord.classList.remove('is-recording');
    }
  }

  if (btnRecord) {
    btnRecord.addEventListener('click', () => {
      if (recorder && recorder.state === 'recording') {
        stopRecording();
        return;
      }
      if (typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
        showRecNotice('Nagrywanie wideo nie jest obsługiwane w tej przeglądarce.');
        return;
      }
      const chosen = pickSupportedMime();
      if (!chosen) {
        showRecNotice('Brak obsługiwanego kodeka wideo do nagrania.');
        return;
      }
      try {
        if (recordedBlobUrl) {
          URL.revokeObjectURL(recordedBlobUrl);
          recordedBlobUrl = '';
        }
        if (btnDownload) btnDownload.hidden = true;
        recordedChunks = [];
        recordedExt = chosen.ext;
        const stream = canvas.captureStream(30);
        recorder = new MediaRecorder(stream, { mimeType: chosen.mime, videoBitsPerSecond: 3500000 });
        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) recordedChunks.push(ev.data);
        };
        recorder.onstop = () => {
          if (recordedChunks.length > 0) {
            const blob = new Blob(recordedChunks, { type: chosen.mime });
            recordedBlobUrl = URL.createObjectURL(blob);
            if (btnDownload) btnDownload.hidden = false;
          }
        };
        recorder.start(250);
        recordStartMs = performance.now();
        if (recStatusEl) recStatusEl.hidden = false;
        btnRecord.textContent = 'Stop';
        btnRecord.classList.add('is-recording');
      } catch (err) {
        klog('record_error', { message: err && err.message ? err.message : 'unknown' });
        showRecNotice('Nie udało się uruchomić nagrywania wideo.');
      }
    });
  }

  if (btnDownload) {
    btnDownload.addEventListener('click', () => {
      if (!recordedBlobUrl) return;
      const a = document.createElement('a');
      a.href = recordedBlobUrl;
      a.download = `arcade-poker-3d.${recordedExt}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    });
  }

  const _proj = new THREE.Vector3();
  function updateFloatingLabels(simState) {
    if (!labelsLayerEl) return;
    if (!labelsEnabled || uiHidden) {
      for (let i = 0; i < 5; i += 1) labelEls[i].hidden = true;
      return;
    }

    const ev = simState.activeEvent;
    const w = window.innerWidth;
    const h = window.innerHeight;

    for (let s = 0; s < 5; s += 1) {
      let text = '';
      let isWinner = false;
      if ((ev.type === 'action' || ev.type === 'blind') && ev.seat === s) {
        text = ev.label || '';
      } else if (ev.type === 'awardPot' && ev.winners.includes(s)) {
        text = `Wygrana +${ev.awardedAmount}!`;
        isWinner = true;
      }

      if (!text) {
        labelEls[s].hidden = true;
        continue;
      }

      characters[s].getHeadWorldPos(_proj);
      _proj.y += 0.24;
      _proj.project(camera);

      if (_proj.z > 1) {
        labelEls[s].hidden = true;
        continue;
      }

      const sx = Math.max(58, Math.min(w - 58, (_proj.x * 0.5 + 0.5) * w));
      const sy = Math.max(66, Math.min(h - 90, (-_proj.y * 0.5 + 0.5) * h));
      const el = labelEls[s];
      el.textContent = text;
      el.classList.toggle('is-winner', isWinner);
      el.style.left = `${Math.round(sx)}px`;
      el.style.top = `${Math.round(sy)}px`;
      el.hidden = false;
    }
  }

  function applySimStateToWorld(simState, dtCam, snapCamera = false) {
    const heroPeekInfo = resolveHeroPeekInfo(simState);
    const isPeekCam = activeShot === 'mojekarty' || (heroPeekInfo.active && (activeShot === 'gracz' || activeShot === 'rezyser'));

    // Trigger smooth glide when Gracz or Rezyser enters/exits peek (unless snapping immediately while paused/seeking)
    if ((activeShot === 'gracz' || activeShot === 'rezyser') && heroPeekInfo.active !== prevAutoPeekActive) {
      prevAutoPeekActive = heroPeekInfo.active;
      if (!manualOrbit && !snapCamera) {
        transFromPos.copy(camera.position);
        transFromTarget.copy(controls.target);
        transFromFov = camera.fov;
        camTransition = 0;
      }
    }

    // Dealer button position
    const btnPos = SEAT_LAYOUT[simState.hand.buttonSeat].btnPos;
    tableData.dealerButton.position.copy(btnPos);

    // Cards & instanced chips
    cardsAndChips.updateFromState(simState, heroPeekInfo.active ? heroPeekInfo.bend : 0, activeShot === 'mojekarty');

    // Camera transition / director / fly-around / peek glide FIRST so head visibility & fur LOD match this frame's camera
    if (!manualOrbit) {
      const pose = getShotPose(activeShot, simState, camera.aspect, simTime, heroPeekInfo.active);
      camera.up.set(pose.tiltRoll || 0, 1, 0).normalize();
      const targetNear = isPeekCam ? 0.02 : 0.08;
      if (Math.abs(camera.near - targetNear) > 0.005) {
        camera.near = targetNear;
        camera.updateProjectionMatrix();
      }
      if (activeShot === 'rezyser' && !heroPeekInfo.active) {
        const cueKey = `${simState.handIndex}:${simState.activeEvent.type}:${simState.activeEvent.street || ''}:${simState.activeEvent.seat ?? ''}`;
        if (cueKey !== lastAutoCueKey) {
          lastAutoCueKey = cueKey;
          if (!snapCamera) {
            transFromPos.copy(camera.position);
            transFromTarget.copy(controls.target);
            transFromFov = camera.fov;
            camTransition = 0;
          }
        }
      }
      if (snapCamera) camTransition = 1;

      if (activeShot === 'przelot') {
        if (camTransition < 1) {
          camTransition = Math.min(1, camTransition + dtCam * 1.4);
          const e = camTransition * camTransition * (3 - 2 * camTransition);
          camera.position.lerpVectors(transFromPos, pose.pos, e);
          controls.target.lerpVectors(transFromTarget, pose.target, e);
          camera.fov = transFromFov + (pose.fov - transFromFov) * e;
          camera.updateProjectionMatrix();
        } else {
          camera.position.copy(pose.pos);
          controls.target.copy(pose.target);
          if (Math.abs(camera.fov - pose.fov) > 0.1) {
            camera.fov = pose.fov;
            camera.updateProjectionMatrix();
          }
        }
      } else if (camTransition < 1) {
        camTransition = Math.min(1, camTransition + dtCam * 2.1);
        const e = camTransition * camTransition * (3 - 2 * camTransition);
        camera.position.lerpVectors(transFromPos, pose.pos, e);
        controls.target.lerpVectors(transFromTarget, pose.target, e);
        camera.fov = transFromFov + (pose.fov - transFromFov) * e;
        camera.updateProjectionMatrix();
      } else {
        camera.position.copy(pose.pos);
        controls.target.copy(pose.target);
        if (Math.abs(camera.fov - pose.fov) > 0.1) {
          camera.fov = pose.fov;
          camera.updateProjectionMatrix();
        }
      }
    }

    controls.minDistance = isPeekCam ? 0.12 : 0.48;
    controls.maxPolarAngle = isPeekCam ? Math.PI * 0.495 : Math.PI * 0.44;
    suppressControlChange = true;
    controls.update();
    suppressControlChange = false;

    const minY = isPeekCam ? 0.765 : 0.86;
    if (camera.position.y < minY) camera.position.y = minY;
    const horizDist = Math.hypot(camera.position.x, camera.position.z);
    if (horizDist > 3.75) {
      const s = 3.75 / horizDist;
      camera.position.x *= s;
      camera.position.z *= s;
    }

    // Cheap fake shallow-DoF background blur overlay during peek close-up
    if (peekDofEl) {
      peekDofEl.classList.toggle('is-active', isPeekCam && !manualOrbit);
    }

    // Hide hanging lamp when camera is overhead so "Z góry" shot is completely unobstructed
    const camOverhead = camera.position.y > 1.85 && Math.hypot(camera.position.x, camera.position.z) < 1.35;
    tableData.lampGroup.visible = !camOverhead;

    // Hide seated player's head/torso for player-position shots BEFORE character bone update
    const heroHead = new THREE.Vector3();
    characters[0].getHeadWorldPos(heroHead);
    const camDistToHero = camera.position.distanceTo(heroHead);
    const playerViewShot = !manualOrbit && (activeShot === 'gracz' || activeShot === 'karty' || activeShot === 'mojekarty' || isPeekCam);
    characters[0].setHeadVisible(!playerViewShot && camDistToHero > 0.45);
    characters[0].setTorsoVisible(!(activeShot === 'mojekarty' || isPeekCam));

    const charHeadPos = new THREE.Vector3();
    const furEntries = [];
    for (let i = 0; i < characters.length; i += 1) {
      const c = characters[i];
      if (typeof c.setFurQuality === 'function') {
        c.getHeadWorldPos(charHeadPos);
        const d = camera.position.distanceTo(charHeadPos);
        c.setFurQuality(resolvedFurQuality, d);
        if (resolvedFurQuality === 'high' && c.furTrisPerShell > 0 && c.activeShellCount > 0) {
          furEntries.push({ char: c, dist: d });
        }
      }
    }
    // Keep high-quality total fur shells within 235k tris so total rendered tris stays safely under 700k
    if (furEntries.length > 0) {
      furEntries.sort((a, b) => b.dist - a.dist); // trim farthest characters first
      let furSum = furEntries.reduce((acc, e) => acc + e.char.activeShellCount * e.char.furTrisPerShell, 0);
      let guard = 0;
      while (furSum > 235000 && guard < 24) {
        let reduced = false;
        for (let k = 0; k < furEntries.length && furSum > 235000; k += 1) {
          const c = furEntries[k].char;
          const minKeep = c.furTrisPerShell < 3000 ? 4 : 2;
          if (c.activeShellCount > minKeep) {
            c.setShellCount(c.activeShellCount - 1);
            furSum -= c.furTrisPerShell;
            reduced = true;
          }
        }
        if (!reduced) break;
        guard += 1;
      }
    }

    // Characters + IK (now using current frame's exact headVisible)
    for (let i = 0; i < characters.length; i += 1) {
      characters[i].update(simState, simTime, i === 0 ? heroPeekInfo : null);
    }

    if (phasePillEl) {
      const info = phaseLabelPl(simState);
      phasePillEl.textContent = `Rozdanie #${info.handNo} · ${info.phase} · Pula: ${info.pot}`;
    }
    updateFloatingLabels(simState);
  }

  // Initial setup
  applyQuality(query.quality);
  syncUiVisibility();
  setShot(activeShot, true);
  handleResize();
  applySimStateToWorld(timeline.getStateAt(simTime), 1, true);
  renderFrame();

  // Main render loop with visibility & idle pause (check-lifecycle safe via onvisibilitychange)
  let rafId = 0;
  let lastFrameMs = performance.now();
  let tabHidden = Boolean(document.hidden);

  function needsContinuousLoop() {
    if (tabHidden) return false;
    return (
      !paused ||
      camTransition < 1 ||
      manualPeekActive ||
      dirtyRender ||
      Boolean(recorder && recorder.state === 'recording')
    );
  }

  function ensureRaf() {
    if (!tabHidden && !rafId && needsContinuousLoop()) {
      lastFrameMs = performance.now();
      rafId = window.requestAnimationFrame(frame);
    }
  }

  function frame(nowMs) {
    rafId = 0;
    if (tabHidden) return;

    const rawDt = Math.max(0, Math.min(0.1, (nowMs - lastFrameMs) / 1000));
    lastFrameMs = nowMs;

    if (!paused) {
      simTime += rawDt * SPEEDS[speedIdx];
      if (activeShot === 'mojekarty') {
        mojeKartyCycleT += rawDt * SPEEDS[speedIdx];
      }
      dirtyRender = true;
    } else if (camTransition < 1 || (manualOrbit && controls.update())) {
      dirtyRender = true;
    }

    if (manualPeekActive) {
      manualPeekElapsed += rawDt * SPEEDS[speedIdx];
      dirtyRender = true;
      if (manualPeekElapsed >= PEEK_DURATION) {
        manualPeekActive = false;
        manualPeekElapsed = 0;
        if (activeShot === 'gracz' && !manualOrbit) {
          transFromPos.copy(camera.position);
          transFromTarget.copy(controls.target);
          transFromFov = camera.fov;
          camTransition = 0;
        }
      }
    }

    fpsFrames += 1;
    fpsElapsed += rawDt;
    if (fpsElapsed >= 1.2) {
      lastFps = fpsFrames / fpsElapsed;
      fpsFrames = 0;
      fpsElapsed = 0;
      if (qualityMode === 'auto' && !paused) {
        if (lastFps < 28) lowFpsStreak += 1;
        else lowFpsStreak = 0;
        const nextFurQ = lowFpsStreak >= 1 ? 'low' : 'high';
        const nextRenderQ = lowFpsStreak >= 3 ? 'low' : 'high';
        if (nextFurQ !== resolvedFurQuality || nextRenderQ !== resolvedQuality) {
          applyQuality('auto');
        }
      }
    }

    if (recorder && recorder.state === 'recording' && recTimerEl) {
      const sec = Math.floor((nowMs - recordStartMs) / 1000);
      const mm = String(Math.floor(sec / 60)).padStart(2, '0');
      const ss = String(sec % 60).padStart(2, '0');
      recTimerEl.textContent = `${mm}:${ss}`;
    }

    if (dirtyRender) {
      dirtyRender = false;
      const simState = timeline.getStateAt(simTime);
      applySimStateToWorld(simState, rawDt);
      renderFrame();
    }

    if (needsContinuousLoop() || (paused && manualOrbit && controls.update())) {
      rafId = window.requestAnimationFrame(frame);
    }
  }

  document.onvisibilitychange = () => {
    tabHidden = Boolean(document.hidden);
    if (!tabHidden && !rafId) {
      ensureRaf();
    }
  };

  ensureRaf();

  // Verification / diagnostic API
  window.__scene3d = {
    seek(t) {
      const num = parseFloat(t);
      if (Number.isFinite(num) && num >= 0) {
        simTime = num;
        const simState = timeline.getStateAt(simTime);
        applySimStateToWorld(simState, 1, true);
        renderFrame();
        dirtyRender = false;
      }
      return this.state();
    },
    setShot(name, seekT) {
      if (Number.isFinite(seekT) && seekT >= 0) simTime = seekT;
      setShot(String(name || '').toLowerCase(), true);
      const simState = timeline.getStateAt(simTime);
      applySimStateToWorld(simState, 1, true);
      renderFrame();
      dirtyRender = false;
      return this.state();
    },
    setView(posArr, targetArr, fovVal, seekT) {
      if (Number.isFinite(seekT) && seekT >= 0) simTime = seekT;
      manualOrbit = true;
      camTransition = 1;
      camera.position.set(posArr[0], posArr[1], posArr[2]);
      controls.target.set(targetArr[0], targetArr[1], targetArr[2]);
      if (Number.isFinite(fovVal)) {
        camera.fov = fovVal;
        camera.updateProjectionMatrix();
      }
      suppressControlChange = true;
      controls.update();
      suppressControlChange = false;
      const simState = timeline.getStateAt(simTime);
      applySimStateToWorld(simState, 1, true);
      renderFrame();
      dirtyRender = false;
      return this.state();
    },
    triggerPeek() {
      triggerHeroPeek();
      return this.state();
    },
    setPaused(val) {
      paused = Boolean(val);
      if (btnPause) {
        btnPause.textContent = paused ? 'Wznów' : 'Pauza';
        btnPause.classList.toggle('is-active', paused);
      }
      if (!paused) ensureRaf();
      return paused;
    },
    setQuality(mode) {
      const m = String(mode || 'auto').toLowerCase();
      if (QUALITIES.includes(m)) {
        applyQuality(m);
        const simState = timeline.getStateAt(simTime);
        applySimStateToWorld(simState, 1);
        renderFrame();
        dirtyRender = false;
      }
      return resolvedQuality;
    },
    state() {
      const s = timeline.getStateAt(simTime);
      return {
        simTime,
        handIndex: s.handIndex,
        localTime: s.localTime,
        eventType: s.activeEvent.type,
        street: s.activeEvent.street || null,
        shot: activeShot,
        paused,
        quality: resolvedQuality,
        furQuality: resolvedFurQuality,
        foxLoaded: sculptedFoxReady,
        loadedModels: { ...loadedModels },
        loadedCount: Object.values(loadedModels).filter(Boolean).length,
        allLoaded: Object.values(loadedModels).every(Boolean),
        furShells: characters[0].activeShellCount || 0,
        characterShells: characters.map((c) => c.activeShellCount || 0),
        fps: Math.round(lastFps),
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        pot: s.activeEvent.pot,
        stacks: s.activeEvent.stacks.slice(),
        bets: s.activeEvent.streetBet.slice()
      };
    }
  };

  klog('scene3d_ready', { shot: activeShot, t: simTime });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

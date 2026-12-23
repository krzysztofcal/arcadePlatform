import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { klog } from './klog.js';
import { PokerTimeline } from './poker-sim.js';
import { buildCardRoomAndTable, SEAT_LAYOUT, TABLE_Y } from './table.js';
import { CardsAndChipsSystem } from './cards-chips.js';
import { CharacterRig } from './characters.js';

const SHOTS = ['rezyser', 'gracz', 'krupier', 'gora', 'karty', 'przelot'];
const SPEEDS = [0.5, 1, 2];
const QUALITIES = ['auto', 'high', 'low'];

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
  return { shot, t, uiHidden, seed, startPaused };
}

function getShotPose(shotName, simState, aspect, globalT) {
  const isPortrait = aspect < 1;
  const distScale = isPortrait ? Math.min(1.52, 1.02 / Math.max(0.64, aspect)) : 1.0;
  const baseFov = isPortrait ? Math.min(55, 42 + (1 - aspect) * 22) : 42;

  const pos = new THREE.Vector3();
  const target = new THREE.Vector3();

  if (shotName === 'gracz') {
    pos.set(0.0, 1.13, 0.72);
    target.set(0.0, 0.74, -0.06);
    return { pos, target, fov: isPortrait ? 56 : 46 };
  }

  if (shotName === 'krupier') {
    pos.set(0.36 * distScale, 1.48, -1.48 * distScale);
    target.set(0.0, 0.79, 0.14);
    return { pos, target, fov: baseFov };
  }

  if (shotName === 'gora') {
    pos.set(0.0, 2.35 * distScale, 0.85 * distScale);
    target.set(0.0, 0.74, 0.0);
    return { pos, target, fov: baseFov };
  }

  if (shotName === 'karty') {
    const kScale = isPortrait ? 1.32 : 1.0;
    pos.set(0.0, 1.18 * kScale, 0.56 * kScale);
    target.set(0.0, 0.745, -0.02);
    return { pos, target, fov: isPortrait ? 49 : 38 };
  }

  if (shotName === 'przelot') {
    const ang = globalT * 0.24 + 0.55;
    const rad = 2.02 * distScale;
    pos.set(Math.sin(ang) * rad, 1.42 + Math.sin(globalT * 0.35) * 0.12, Math.cos(ang) * rad);
    target.set(0.0, 0.78, 0.0);
    return { pos, target, fov: baseFov };
  }

  // 'rezyser' (automatic director cuts following the hand phase)
  const ev = simState.activeEvent;
  if (ev.type === 'shuffle' || ev.type === 'dealHole') {
    pos.set(0.58 * distScale, 1.56, 1.78 * distScale);
    target.set(0.0, 0.78, -0.05);
    return { pos, target, fov: baseFov };
  }
  if (ev.type === 'peek') {
    pos.set(-0.68 * distScale, 1.26, 1.32 * distScale);
    target.set(0.0, 0.78, 0.06);
    return { pos, target, fov: baseFov };
  }
  if (ev.type === 'dealBoard') {
    const kScale = isPortrait ? 1.22 : 1.0;
    pos.set(0.18 * kScale, 1.14 * kScale, 0.58 * kScale);
    target.set(0.0, 0.745, -0.01);
    return { pos, target, fov: isPortrait ? 48 : 39 };
  }
  if (ev.type === 'action' || ev.type === 'blind') {
    const actor = SEAT_LAYOUT[ev.seat];
    // Frame from across the table with elevated clearance so no other player blocks the shot
    const dirX = -actor.pos.x;
    const dirZ = -actor.pos.z;
    const len = Math.hypot(dirX, dirZ) || 1;
    const nx = dirX / len;
    const nz = dirZ / len;
    const sideX = -nz;
    const sideZ = nx;
    const sideSign = actor.pos.x >= 0 ? -1 : 1;
    pos.set(
      (nx * 1.48 + sideX * 0.68 * sideSign) * distScale,
      1.56,
      (nz * 1.48 + sideZ * 0.68 * sideSign) * distScale
    );
    target.set(actor.pos.x * 0.30, 0.84, actor.pos.z * 0.30);
    return { pos, target, fov: baseFov };
  }
  if (ev.type === 'showdown' || ev.type === 'awardPot') {
    pos.set(-0.66 * distScale, 1.56, 1.66 * distScale);
    target.set(0.0, 0.78, -0.02);
    return { pos, target, fov: baseFov };
  }

  pos.set(0.0, 1.56, 1.56 * distScale);
  target.set(0.0, 0.76, 0.0);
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

  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.16;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0c0a0e);
  scene.fog = new THREE.FogExp2(0x0c0a0e, 0.085);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.52;
  pmrem.dispose();

  // Lighting: ONE shadow-casting SpotLight over table + warm room fills
  const hemi = new THREE.HemisphereLight(0xffe8c8, 0x1e1524, 1.05);
  scene.add(hemi);

  const lampSpot = new THREE.SpotLight(0xfff0d2, 11.5, 8.5, Math.PI * 0.44, 0.65, 1.35);
  lampSpot.position.set(0, 1.98, 0);
  lampSpot.target.position.set(0, TABLE_Y, 0);
  lampSpot.castShadow = true;
  lampSpot.shadow.mapSize.set(1024, 1024);
  lampSpot.shadow.camera.near = 0.35;
  lampSpot.shadow.camera.far = 4.2;
  lampSpot.shadow.bias = -0.0005;
  lampSpot.shadow.radius = 2.4;
  scene.add(lampSpot, lampSpot.target);

  // Soft non-shadow fills so character faces are well-lit from every angle
  const frontFill = new THREE.DirectionalLight(0xffdfb8, 0.85);
  frontFill.position.set(0.4, 1.8, 2.2);
  scene.add(frontFill);

  const backRim = new THREE.DirectionalLight(0x88a8ff, 0.55);
  backRim.position.set(-0.5, 1.6, -2.2);
  scene.add(backRim);

  const warmAccentL = new THREE.PointLight(0xffa952, 2.4, 6.0, 1.6);
  warmAccentL.position.set(-2.6, 1.75, 1.4);
  const warmAccentR = new THREE.PointLight(0xffa952, 2.4, 6.0, 1.6);
  warmAccentR.position.set(2.6, 1.75, -1.4);
  scene.add(warmAccentL, warmAccentR);

  // Build world, table, cards/chips, and 6 characters
  const tableData = buildCardRoomAndTable(scene);
  const cardsAndChips = new CardsAndChipsSystem(scene, tableData.contactShadowMat);
  const characters = [];
  for (let i = 0; i < 6; i += 1) {
    characters.push(new CharacterRig(i, scene));
  }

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
  let camTransition = 1;
  const transFromPos = new THREE.Vector3();
  const transFromTarget = new THREE.Vector3();
  let transFromFov = 42;
  let lastAutoCueKey = '';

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
    } else if (mode === 'low') {
      resolvedQuality = 'low';
    } else {
      resolvedQuality = lowFpsStreak >= 2 ? 'low' : 'high';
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

  function setShot(name, immediate = false) {
    if (!SHOTS.includes(name)) return;
    activeShot = name;
    manualOrbit = false;
    dirtyRender = true;
    syncShotButtons();
    if (immediate) {
      camTransition = 1;
      const simState = timeline.getStateAt(simTime);
      const aspect = window.innerWidth / Math.max(1, window.innerHeight);
      const pose = getShotPose(activeShot, simState, aspect, simTime);
      camera.fov = pose.fov;
      camera.updateProjectionMatrix();
      camera.position.copy(pose.pos);
      controls.target.copy(pose.target);
      controls.update();
    } else {
      transFromPos.copy(camera.position);
      transFromTarget.copy(controls.target);
      transFromFov = camera.fov;
      camTransition = 0;
    }
  }

  let dirtyRender = true;

  controls.addEventListener('start', () => {
    manualOrbit = true;
    dirtyRender = true;
    syncShotButtons();
  });
  controls.addEventListener('change', () => {
    dirtyRender = true;
  });

  function handleResize() {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const simState = timeline.getStateAt(simTime);
    if (!manualOrbit) {
      const pose = getShotPose(activeShot, simState, camera.aspect, simTime);
      camera.fov = pose.fov;
      if (activeShot !== 'przelot') {
        camera.position.copy(pose.pos);
        controls.target.copy(pose.target);
      }
    }
    camera.updateProjectionMatrix();
    controls.update();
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

  // Tap on canvas brings hidden UI back (when not dragging)
  let pointerDownPos = null;
  canvas.addEventListener('pointerdown', (ev) => {
    pointerDownPos = { x: ev.clientX, y: ev.clientY };
  });
  canvas.addEventListener('pointerup', (ev) => {
    if (!uiHidden || !pointerDownPos) return;
    const dist = Math.hypot(ev.clientX - pointerDownPos.x, ev.clientY - pointerDownPos.y);
    if (dist < 10) {
      uiHidden = false;
      syncUiVisibility();
    }
    pointerDownPos = null;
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

  function applySimStateToWorld(simState, dtCam) {
    // Dealer button position
    const btnPos = SEAT_LAYOUT[simState.hand.buttonSeat].btnPos;
    tableData.dealerButton.position.copy(btnPos);

    // Cards & instanced chips
    cardsAndChips.updateFromState(simState);

    // Characters + IK
    for (let i = 0; i < characters.length; i += 1) {
      characters[i].update(simState, simTime);
    }

    // Camera transition / director / fly-around
    if (!manualOrbit) {
      const pose = getShotPose(activeShot, simState, camera.aspect, simTime);
      if (activeShot === 'rezyser') {
        const cueKey = `${simState.handIndex}:${simState.activeEvent.type}:${simState.activeEvent.street || ''}:${simState.activeEvent.seat ?? ''}`;
        if (cueKey !== lastAutoCueKey) {
          lastAutoCueKey = cueKey;
          transFromPos.copy(camera.position);
          transFromTarget.copy(controls.target);
          transFromFov = camera.fov;
          camTransition = 0;
        }
      }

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
        camTransition = Math.min(1, camTransition + dtCam * 1.35);
        const e = camTransition * camTransition * (3 - 2 * camTransition);
        camera.position.lerpVectors(transFromPos, pose.pos, e);
        controls.target.lerpVectors(transFromTarget, pose.target, e);
        camera.fov = transFromFov + (pose.fov - transFromFov) * e;
        camera.updateProjectionMatrix();
      } else {
        camera.position.copy(pose.pos);
        controls.target.copy(pose.target);
      }
    }

    controls.update();
    // Hard anti-clipping bounds for camera
    if (camera.position.y < 0.86) camera.position.y = 0.86;
    const horizDist = Math.hypot(camera.position.x, camera.position.z);
    if (horizDist > 3.75) {
      const s = 3.75 / horizDist;
      camera.position.x *= s;
      camera.position.z *= s;
    }

    // Hide hanging lamp when camera is overhead so "Z góry" shot is completely unobstructed
    const camOverhead = camera.position.y > 1.85 && Math.hypot(camera.position.x, camera.position.z) < 1.35;
    tableData.lampGroup.visible = !camOverhead;

    // Hide hero head if camera is inside hero's first-person seat
    const heroHead = new THREE.Vector3();
    characters[0].getHeadWorldPos(heroHead);
    characters[0].setHeadVisible(camera.position.distanceTo(heroHead) > 0.36);

    if (phasePillEl) {
      const info = phaseLabelPl(simState);
      phasePillEl.textContent = `Rozdanie #${info.handNo} · ${info.phase} · Pula: ${info.pot}`;
    }
    updateFloatingLabels(simState);
  }

  // Initial setup
  applyQuality('auto');
  syncUiVisibility();
  setShot(activeShot, true);
  handleResize();
  applySimStateToWorld(timeline.getStateAt(simTime), 1);
  renderer.render(scene, camera);

  // Main render loop with visibility pause (check-lifecycle safe via onvisibilitychange)
  let rafId = 0;
  let lastFrameMs = performance.now();
  let tabHidden = Boolean(document.hidden);

  function frame(nowMs) {
    if (tabHidden) {
      rafId = 0;
      return;
    }
    rafId = window.requestAnimationFrame(frame);
    const rawDt = Math.max(0, Math.min(0.1, (nowMs - lastFrameMs) / 1000));
    lastFrameMs = nowMs;

    if (!paused) {
      simTime += rawDt * SPEEDS[speedIdx];
      dirtyRender = true;
    } else if (camTransition < 1 || manualOrbit) {
      dirtyRender = true;
    }

    // FPS auto quality tracking
    fpsFrames += 1;
    fpsElapsed += rawDt;
    if (fpsElapsed >= 1.2) {
      lastFps = fpsFrames / fpsElapsed;
      fpsFrames = 0;
      fpsElapsed = 0;
      if (qualityMode === 'auto' && !paused) {
        if (lastFps < 28) lowFpsStreak += 1;
        else lowFpsStreak = 0;
        if (lowFpsStreak >= 2 && resolvedQuality !== 'low') {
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
      renderer.render(scene, camera);
    }
  }

  document.onvisibilitychange = () => {
    tabHidden = Boolean(document.hidden);
    if (!tabHidden && !rafId) {
      lastFrameMs = performance.now();
      rafId = window.requestAnimationFrame(frame);
    }
  };

  if (!tabHidden) {
    rafId = window.requestAnimationFrame(frame);
  }

  // Verification / diagnostic API
  window.__scene3d = {
    seek(t) {
      const num = parseFloat(t);
      if (Number.isFinite(num) && num >= 0) {
        simTime = num;
        const simState = timeline.getStateAt(simTime);
        applySimStateToWorld(simState, 1);
        renderer.render(scene, camera);
      }
      return this.state();
    },
    setShot(name) {
      setShot(String(name || '').toLowerCase(), true);
      const simState = timeline.getStateAt(simTime);
      applySimStateToWorld(simState, 1);
      renderer.render(scene, camera);
      return this.state();
    },
    setPaused(val) {
      paused = Boolean(val);
      if (btnPause) {
        btnPause.textContent = paused ? 'Wznów' : 'Pauza';
        btnPause.classList.toggle('is-active', paused);
      }
      return paused;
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

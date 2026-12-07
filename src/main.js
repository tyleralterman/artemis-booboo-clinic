import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import './style.css';
import { BANDAID_COLORS, CHARACTERS, NARRATOR_LINES, makeBandaidSVG } from './data/characters.js';
import { SoundEngine } from './audio/soundEngine.js';
import { createPlayroom } from './scene/playroom.js';
import { createCharacterRig } from './scene/characters3d.js';
import { Effects3D, create3DBandaidMesh } from './scene/effects3d.js';

/* =========================================================
   DOM ELEMENTS
   ========================================================= */
const canvasContainer = document.getElementById('canvas-container');
const titleOverlay = document.getElementById('title-overlay');
const playBtn = document.getElementById('play-btn');
const clinicStarsEl = document.getElementById('clinic-stars');
const thoughtBubble = document.getElementById('thought-bubble');
const thoughtCloud = thoughtBubble.querySelector('.thought-cloud');
const thoughtBandaidSvg = document.getElementById('thought-bandaid-svg');
const actionHint = document.getElementById('action-hint');
const actionHintText = document.getElementById('action-hint-text');
const bandaidTray = document.getElementById('bandaid-tray');
const nextFriendBtn = document.getElementById('next-friend-btn');
const toddlerCursor = document.getElementById('toddler-cursor');

// Grown-up menu elements
const parentGateBtn = document.getElementById('parent-gate-btn');
const gateProgress = parentGateBtn.querySelector('.gate-progress');
const parentModal = document.getElementById('parent-modal');
const parentCloseBtn = document.getElementById('parent-close-btn');
const toggleDwell = document.getElementById('toggle-dwell');
const toggleMusic = document.getElementById('toggle-music');
const parentCharGrid = document.getElementById('parent-char-grid');

/* =========================================================
   THREE.JS RENDERER, SCENE, CAMERA & TINYKIN GOLDEN-HOUR LIGHTS
   ========================================================= */
const scene = new THREE.Scene();
scene.background = new THREE.Color('#f4c4cb');
scene.fog = new THREE.Fog('#f7cad0', 17, 32);

const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 60);
camera.position.set(0, 3.1, 7.8);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
renderer.outputColorSpace = THREE.SRGBColorSpace;
canvasContainer.appendChild(renderer.domElement);

// Cinema-Grade Post-Processing: Warm Tinykin Subtle Bloom + ACES Output!
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.22, // subtle dreamy glow on sunbeams, desk lamp bulb & confetti sparkles!
  0.55,
  0.86
);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// Warm Tinykin Sunset-Sunlit 3-Point Storybook Lighting!
const hemiLight = new THREE.HemisphereLight('#fff6eb', '#e8a88a', 1.18);
scene.add(hemiLight);

// Golden Afternoon Sun slanting from the left nursery window!
const sunLight = new THREE.DirectionalLight('#ffefd1', 1.48);
sunLight.position.set(-5.2, 9.8, 6.2);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 1;
sunLight.shadow.camera.far = 26;
sunLight.shadow.camera.left = -8.5;
sunLight.shadow.camera.right = 8.5;
sunLight.shadow.camera.top = 8.5;
sunLight.shadow.camera.bottom = -4.5;
sunLight.shadow.bias = -0.0005;
sunLight.shadow.radius = 3.2;
scene.add(sunLight);

// Cool sky-lavender fill rim light from the opposite angle for lush color depth!
const rimLight = new THREE.DirectionalLight('#b5d4ff', 0.48);
rimLight.position.set(6.5, 5.5, -3.5);
scene.add(rimLight);

const playroom = createPlayroom(scene);
const effects = new Effects3D(scene);
const sound = new SoundEngine();

/* =========================================================
   GAME STATE
   ========================================================= */
const state = {
  phase: 'TITLE', // TITLE | ACTION | TUMBLE | NEED_BANDAID | CELEBRATE
  charIndex: 0,
  healedSet: new Set(),
  currentRig: null,
  currentChar: null,
  protestCounter: 0,
  inFlightBandaid: null,
  hoveredColor: null,
  dragColor: null,
  dragMesh: null,
  dragStartY: 0,
  hitStop: 0,
  screenShake: 0,
  dwellMode: true, // ON by default for 2.5yo on a laptop trackpad! (Click still fires immediately!)

  // Action choreography state (Bed bounce or Climbing gym!)
  actionStep: 0,
  actionTimer: 0,
  bounceY: 0,
  bounceVel: 0,
  tumbleProgress: 0,
  tumbleStart: new THREE.Vector3(),
  tumbleEnd: new THREE.Vector3(0, 0.09, 1.05),

  // Reminder & celebration auto-advance timers
  idleRemindTimer: 0,
  roundToken: 0,
  introFinished: false,
  canClickAdvance: false,
  autoAdvanceTimer: null,
  fallbackAdvanceTimer: null,

  // Smooth camera targets
  camTargetPos: new THREE.Vector3(0, 3.1, 7.8),
  camTargetLook: new THREE.Vector3(0, 1.85, -1.2),
  camCurrentLook: new THREE.Vector3(0, 1.85, -1.2),

  // Pointer tracking for 3D eye-tracking & custom giant toddler cursor
  pointerNormX: 0,
  pointerNormY: 0,
  lastSparkleTime: 0,
};

const rigsCache = new Map();
function getOrCreateRig(charId) {
  if (!rigsCache.has(charId)) {
    rigsCache.set(charId, createCharacterRig(charId));
  }
  return rigsCache.get(charId);
}

/* =========================================================
   UI HELPERS (Clinic Stars, Speech Bubbles, Bandaid Tray)
   ========================================================= */
function renderClinicStars() {
  clinicStarsEl.innerHTML = '';
  CHARACTERS.forEach((ch, idx) => {
    const dot = document.createElement('div');
    dot.className = 'clinic-star-dot';
    if (idx === state.charIndex && state.phase !== 'TITLE') dot.classList.add('active');
    if (state.healedSet.has(ch.id)) {
      dot.classList.add('healed');
      dot.textContent = '⭐';
    } else {
      dot.style.background = ch.badgeColor;
      dot.textContent = idx === state.charIndex ? '🩹' : '';
    }
    clinicStarsEl.appendChild(dot);
  });
}

function showSpeech() {
  // No subtitles! Artemis is 2.5 and doesn't read — voices + visuals do all the talking!
}

function showThoughtBubble(colorId) {
  const c = BANDAID_COLORS[colorId] || BANDAID_COLORS.pink;
  thoughtCloud.style.setProperty('--wanted-color', c.hex);
  thoughtCloud.style.setProperty('--wanted-glow', c.light);
  thoughtBandaidSvg.innerHTML = makeBandaidSVG(colorId, 'thought');
  thoughtBubble.classList.remove('hidden');
}

function hideThoughtBubble() {
  thoughtBubble.classList.add('hidden');
}

// Super forgiving for 2.5yo: if she clicks the bandaid in the character's thought bubble, send it!
thoughtBubble.addEventListener('pointerdown', (e) => {
  e.stopPropagation();
  if (state.phase !== 'NEED_BANDAID' || !state.currentChar) return;
  sound.unlock();
  sound.playLaunch();
  const rect = thoughtBubble.getBoundingClientRect();
  launchBandaidToCharacter(
    state.currentChar.wantedColor,
    screenTo3D(rect.left + rect.width / 2, rect.top + rect.height / 2, 2.2)
  );
});

/* =========================================================
   DWELL-HOVER SUPPORT (Hover-to-Give for 2.5yo Trackpad!)
   ========================================================= */
let dwellBtn = null;
let dwellColor = null;
let dwellStart = 0;
const DWELL_DURATION_MS = 850;

function cancelDwell() {
  if (dwellBtn) {
    dwellBtn.classList.remove('dwelling');
    const fill = dwellBtn.querySelector('.dwell-fill');
    if (fill) fill.style.width = '0%';
  }
  dwellBtn = null;
  dwellColor = null;
  dwellStart = 0;
}

function buildBandaidTray(charDef) {
  bandaidTray.innerHTML = '';
  cancelDwell();

  charDef.trayColors.forEach((colorId, idx) => {
    const c = BANDAID_COLORS[colorId];
    const isWanted = colorId === charDef.wantedColor;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `bandaid-btn${isWanted ? ' is-wanted' : ''}`;
    btn.dataset.color = colorId;
    btn.style.setProperty('--btn-color', c.hex);
    btn.style.setProperty('--btn-dark', c.dark);
    btn.style.setProperty('--btn-pad', c.pad);
    btn.innerHTML = `
      ${isWanted ? '<span class="wanted-star">⭐</span>' : ''}
      ${makeBandaidSVG(colorId, 'tray')}
      <div class="dwell-bar"><div class="dwell-fill"></div></div>
    `;

    // Hover anticipation + automatic Hover-to-Give dwell! (Huge for laptop trackpad!)
    btn.addEventListener('pointerenter', () => {
      if (state.phase !== 'NEED_BANDAID') return;
      state.hoveredColor = colorId;
      toddlerCursor.classList.add('hovering');
      sound.playHoverNote(idx);

      if (state.currentRig && state.currentRig.mood !== 'protest') {
        state.currentRig.mood = isWanted ? 'anticipate_good' : 'anticipate_bad';
      }

      if (state.dwellMode && !state.inFlightBandaid) {
        cancelDwell();
        dwellBtn = btn;
        dwellColor = colorId;
        dwellStart = performance.now();
        btn.classList.add('dwelling');
      }
    });

    btn.addEventListener('pointerleave', () => {
      toddlerCursor.classList.remove('hovering');
      if (state.hoveredColor === colorId) {
        state.hoveredColor = null;
        if (
          state.phase === 'NEED_BANDAID' &&
          state.currentRig &&
          state.currentRig.mood !== 'protest'
        ) {
          state.currentRig.mood = 'ouch';
        }
      }
      if (dwellBtn === btn) cancelDwell();
    });

    // Press Down: INSTANT launch on single click/tap (or forgiving drag!)
    btn.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      if (state.phase !== 'NEED_BANDAID') return;
      sound.unlock();
      cancelDwell();
      btn.classList.add('squish');
      setTimeout(() => btn.classList.remove('squish'), 160);

      startDragOrTapBandaid(colorId, e.clientX, e.clientY);
    });

    bandaidTray.appendChild(btn);
  });

  bandaidTray.classList.remove('hidden');
}

// Forgiving near-click magnet: clicking the padding/gap inside the tray clicks the closest bandaid!
bandaidTray.addEventListener('pointerdown', (e) => {
  if (e.target !== bandaidTray || state.phase !== 'NEED_BANDAID') return;
  const btns = [...bandaidTray.querySelectorAll('.bandaid-btn')];
  let best = null;
  let bestDist = Infinity;
  for (const b of btns) {
    const r = b.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const d = Math.abs(e.clientX - cx);
    if (d < bestDist) {
      bestDist = d;
      best = b;
    }
  }
  if (best) {
    e.stopPropagation();
    sound.unlock();
    cancelDwell();
    startDragOrTapBandaid(best.dataset.color, e.clientX, e.clientY);
  }
});

/* =========================================================
   3D DRAG + 1-CLICK LAUNCH BANDAID SYSTEM
   ========================================================= */
const raycaster = new THREE.Raycaster();
const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -1.8);
const tmpVec = new THREE.Vector3();

function screenTo3D(clientX, clientY, planeZ = 1.8) {
  const nx = (clientX / window.innerWidth) * 2 - 1;
  const ny = -(clientY / window.innerHeight) * 2 + 1;
  dragPlane.constant = -planeZ;
  raycaster.setFromCamera({ x: nx, y: ny }, camera);
  const out = new THREE.Vector3();
  raycaster.ray.intersectPlane(dragPlane, out);
  return out;
}

function startDragOrTapBandaid(colorId, clientX, clientY) {
  // Clean up any existing dragged bandaid
  if (state.dragMesh) {
    scene.remove(state.dragMesh);
    state.dragMesh = null;
  }
  state.dragColor = colorId;
  state.dragStartY = clientY;
  state.dragStartTime = performance.now();

  const mesh = create3DBandaidMesh(colorId, 0.92);
  mesh.position.copy(screenTo3D(clientX, clientY, 2.2));
  scene.add(mesh);
  state.dragMesh = mesh;
  sound.playLaunch();
}

function finishDragOrTap(clientX, clientY) {
  if (!state.dragColor || !state.dragMesh) return;
  const colorId = state.dragColor;
  const mesh = state.dragMesh;
  const startPos = mesh.position.clone();
  scene.remove(mesh);
  state.dragMesh = null;
  state.dragColor = null;

  // Whether Artemis clicked once, tapped, OR dragged halfway up the screen —
  // ALWAYS launch the 3D bandaid in a joyful arc straight to the character!
  // (Zero punishing snap-backs for a 2.5yo on a trackpad!)
  launchBandaidToCharacter(colorId, startPos);
}

function launchBandaidToCharacter(colorId, startPos) {
  if (state.phase !== 'NEED_BANDAID' || !state.currentRig || !state.currentChar) return;
  if (state.inFlightBandaid) {
    scene.remove(state.inFlightBandaid.mesh);
    state.inFlightBandaid = null;
  }

  const mesh = create3DBandaidMesh(colorId, 0.88);
  const origin = startPos ? startPos.clone() : new THREE.Vector3(0, 0.4, 3.2);
  mesh.position.copy(origin);
  scene.add(mesh);

  const target = state.currentRig.getBooBooWorldPosition(new THREE.Vector3());
  target.z += 0.25;

  state.inFlightBandaid = {
    colorId,
    mesh,
    start: origin,
    target,
    t: 0,
    duration: 0.46,
    phase: 'flying', // flying | bouncing_off
    bounceVel: new THREE.Vector3(),
  };

  // Character reacts immediately as it flies toward them!
  const isRight = colorId === state.currentChar.wantedColor;
  state.currentRig.mood = isRight ? 'anticipate_good' : 'anticipate_bad';
  state.idleRemindTimer = 0;
}

function handleBandaidArrival(flight) {
  const ch = state.currentChar;
  const rig = state.currentRig;
  const isRight = flight.colorId === ch.wantedColor;

  if (isRight) {
    // ==============================================
    // RIGHT COLOR -> ULTRA-JUICY HEAL CELEBRATION!!
    // ==============================================
    scene.remove(flight.mesh);
    state.inFlightBandaid = null;
    state.phase = 'CELEBRATE';
    state.healedSet.add(ch.id);
    renderClinicStars();

    bandaidTray.classList.add('hidden');
    hideThoughtBubble();

    // Hit-stop + squash + snap 3D bandaid right onto boo-boo!
    state.hitStop = 0.055;
    state.screenShake = 0.22;
    rig.applyBandaid(flight.colorId);
    rig.mood = 'healed';

    const boomPos = rig.getBooBooWorldPosition(new THREE.Vector3());
    effects.spawnHealCelebration(boomPos, BANDAID_COLORS[flight.colorId].hex);
    playroom.triggerRoomPop();
    sound.playHealFanfare();

    // Speak joyful celebration line thanking Doctor Artemis, then auto-advance cleanly!
    const myToken = state.roundToken;
    state.canClickAdvance = false;

    const scheduleAutoNext = (delayMs) => {
      clearTimeout(state.autoAdvanceTimer);
      clearTimeout(state.fallbackAdvanceTimer);
      state.autoAdvanceTimer = setTimeout(() => {
        if (state.phase === 'CELEBRATE' && state.roundToken === myToken) {
          if (sound.isSpeaking) {
            scheduleAutoNext(1000);
            return;
          }
          sound.playLaunch();
          startCharacterRound(state.charIndex + 1);
        }
      }, delayMs);
    };

    // Safety fallback so Artemis NEVER gets stuck, while NEVER cutting off an active voice!
    clearTimeout(state.fallbackAdvanceTimer);
    let fallbackChecks = 0;
    const checkFallback = () => {
      if (state.phase !== 'CELEBRATE' || state.roundToken !== myToken) return;
      fallbackChecks++;
      if (sound.isSpeaking && fallbackChecks < 8) {
        state.fallbackAdvanceTimer = setTimeout(checkFallback, 1500);
        return;
      }
      sound.playLaunch();
      startCharacterRound(state.charIndex + 1);
    };
    state.fallbackAdvanceTimer = setTimeout(checkFallback, 11000);

    setTimeout(() => {
      if (state.phase === 'CELEBRATE' && state.roundToken === myToken) {
        sound.playVoice(`${ch.id}_heal`, () => {
          if (state.phase !== 'CELEBRATE' || state.roundToken !== myToken) return;
          // If all 7 friends have been healed at least once, play narrator grand cheer first!
          if (state.healedSet.size === CHARACTERS.length && state.charIndex === CHARACTERS.length - 1) {
            sound.playVoice('narrator_all_done', () => scheduleAutoNext(1400));
          } else {
            scheduleAutoNext(1500);
          }
        });
      }
    }, 240);

    // Camera joyful zoom-in!
    state.camTargetPos.set(0, 2.25, 5.25);
    state.camTargetLook.set(0, 1.45, 0.9);

    // After a 1.6s victory dance beat, allow clicking ANYWHERE (or hovering/clicking the big button) to advance!
    setTimeout(() => {
      if (state.phase === 'CELEBRATE' && state.roundToken === myToken) {
        state.canClickAdvance = true;
        const nextChar = CHARACTERS[(state.charIndex + 1) % CHARACTERS.length];
        nextFriendBtn.querySelector('.next-label').textContent = `NEXT: ${nextChar.name.toUpperCase()}!`;
        nextFriendBtn.classList.remove('hidden');
      }
    }, 1600);
  } else {
    // ==============================================
    // WRONG COLOR -> HILARIOUS OVER-THE-TOP PROTEST!
    // ==============================================
    flight.phase = 'bouncing_off';
    flight.t = 0;
    flight.bounceVel.set((Math.random() - 0.5) * 4.5, 4.2, 4.8);

    state.screenShake = 0.26;
    rig.triggerProtest(ch.protestStyle);
    effects.spawnProtestVFX(rig.root.position, ch.protestStyle);
    sound.playWrongReject(ch.protestStyle);

    // Cycle through all 3 hilarious adult-funny + toddler-goofy protest lines!
    const pNum = (state.protestCounter % 3) + 1;
    state.protestCounter++;
    const lineKey = `protest${pNum}`;
    sound.playVoice(`${ch.id}_${lineKey}`);

    // Make the RIGHT bandaid bounce even more eagerly after a protest so Artemis spots it effortlessly!
    const wantedBtn = bandaidTray.querySelector('.bandaid-btn.is-wanted');
    if (wantedBtn) wantedBtn.classList.add('extra-hint');
  }
}

/* =========================================================
   CHARACTER ROUND ORCHESTRATION (Watch Boo-Boo -> Heal!)
   ========================================================= */
function startCharacterRound(index, deferIntroVoice = false) {
  state.roundToken++;
  const myToken = state.roundToken;
  state.introFinished = false;
  state.canClickAdvance = false;
  clearTimeout(state.autoAdvanceTimer);
  clearTimeout(state.fallbackAdvanceTimer);
  state.charIndex = ((index % CHARACTERS.length) + CHARACTERS.length) % CHARACTERS.length;
  const ch = CHARACTERS[state.charIndex];
  state.currentChar = ch;
  state.protestCounter = 0;
  state.hoveredColor = null;
  state.idleRemindTimer = 0;

  // Clean up any leftover flying/dragged bandaid
  if (state.inFlightBandaid) {
    scene.remove(state.inFlightBandaid.mesh);
    state.inFlightBandaid = null;
  }
  if (state.dragMesh) {
    scene.remove(state.dragMesh);
    state.dragMesh = null;
    state.dragColor = null;
  }

  // Hide previous character rig
  if (state.currentRig) {
    scene.remove(state.currentRig.root);
  }

  // Prepare new 3D character rig
  const rig = getOrCreateRig(ch.id);
  rig.clearBandaid();
  rig.setBooBooVisible(false);
  rig.mood = 'happy';
  rig.root.rotation.set(0, 0, 0);
  scene.add(rig.root);
  state.currentRig = rig;

  // Preload this character + next character neural audio!
  sound.preloadCharacter(ch.id);
  const nextCh = CHARACTERS[(state.charIndex + 1) % CHARACTERS.length];
  sound.preloadCharacter(nextCh.id);

  // Swap Playroom setpiece (Giant Bouncy Bed vs Rainbow Climbing Gym!)
  playroom.setActivityProp(ch.activity);

  // UI setup for ACTION phase
  bandaidTray.classList.add('hidden');
  nextFriendBtn.classList.add('hidden');
  hideThoughtBubble();
  clinicStarsEl.classList.remove('hidden');
  renderClinicStars();

  actionHintText.textContent = ch.actionPrompt;
  actionHint.classList.remove('hidden');

  // Position character at start of their bed-bouncing or climbing escapade!
  state.phase = 'ACTION';
  state.actionStep = 0;
  state.actionTimer = 0;
  state.bounceY = 0;
  state.bounceVel = 0;

  if (ch.activity === 'bed') {
    rig.root.position.set(0, 1.62, -2.55);
    state.camTargetPos.set(0, 3.25, 7.2);
    state.camTargetLook.set(0, 2.2, -2.0);
    // Start first joyful bounce right away!
    doBedBounceImpulse(1.0);
  } else {
    rig.root.position.set(0, 0.35, -1.25);
    state.camTargetPos.set(0, 3.45, 7.6);
    state.camTargetLook.set(0, 2.4, -2.1);
  }

  if (!deferIntroVoice) {
    sound.playVoice(`${ch.id}_intro`, () => {
      if (state.roundToken === myToken) {
        state.introFinished = true;
      }
    });
  }
}

function doBedBounceImpulse(power = 1.0) {
  const stepBoost = Math.min(state.actionStep, 3);
  state.bounceVel = 6.2 + stepBoost * 1.35 * power;
  playroom.triggerBedBounce(0.9 + state.actionStep * 0.2);
  sound.playBoing(state.actionStep);
  if (state.currentRig) {
    state.currentRig.triggerSquash(0.35);
    effects.spawnSparkles(
      new THREE.Vector3(
        state.currentRig.root.position.x,
        1.7,
        state.currentRig.root.position.z
      ),
      '#ffd43b',
      8
    );
  }
}

function triggerBigTumble() {
  if (state.phase !== 'ACTION' || !state.currentRig) return;
  state.phase = 'TUMBLE';
  state.tumbleProgress = 0;
  state.tumbleStart.copy(state.currentRig.root.position);
  state.tumbleEnd.set(0, 0.09, 1.05);
  actionHint.classList.add('hidden');
  sound.playTumble();
  if (state.currentChar.activity === 'bed') {
    playroom.triggerBedBounce(1.55);
  } else {
    playroom.triggerClimbWobble(1.6);
  }
}

function completeTumbleLanding() {
  const ch = state.currentChar;
  const rig = state.currentRig;
  state.phase = 'NEED_BANDAID';
  rig.root.position.copy(state.tumbleEnd);
  rig.root.rotation.set(0, 0, 0);
  rig.mood = 'ouch';
  rig.setBooBooVisible(true);
  rig.triggerSquash(-0.52);

  state.screenShake = 0.28;
  effects.spawnDustPuff(state.tumbleEnd, 16);
  effects.spawnSparkles(new THREE.Vector3(0, 1.5, 1.05), '#ff4f79', 14);
  sound.playBonk();

  // Bring camera warmly closer for giant clear view above the 3-bandaid tray!
  state.camTargetPos.set(0, 2.38, 6.25);
  state.camTargetLook.set(0, 1.08, 0.9);

  // Reveal visual thought bubble + giant 4-bandaid tray + speak ouch plea!
  setTimeout(() => {
    if (state.phase !== 'NEED_BANDAID') return;
    showThoughtBubble(ch.wantedColor);
    buildBandaidTray(ch);
    showSpeech(ch.name, ch.lines.ouch, 'normal', 5600);
    sound.playVoice(`${ch.id}_ouch`);
  }, 260);
}

/* =========================================================
   CLICK-ANYWHERE / ZERO DEAD ZONES & TRACKPAD INTERACTIVITY
   ========================================================= */
function startGameFromTitle() {
  if (state.phase !== 'TITLE') return;
  sound.unlock();
  sound.preloadNarrator();
  titleOverlay.classList.add('hidden');

  // Start Finn bouncing immediately while narrator welcomes Artemis warmly!
  startCharacterRound(0, true);
  const firstToken = state.roundToken;
  sound.playVoice('narrator_welcome', () => {
    if (state.phase === 'ACTION' && state.roundToken === firstToken && state.currentChar?.id === 'finn') {
      sound.playVoice('finn_intro', () => {
        if (state.roundToken === firstToken) state.introFinished = true;
      });
    }
  });
}

playBtn.addEventListener('pointerdown', (e) => {
  e.stopPropagation();
  startGameFromTitle();
});

titleOverlay.addEventListener('pointerdown', () => {
  startGameFromTitle();
});

nextFriendBtn.addEventListener('pointerdown', (e) => {
  e.stopPropagation();
  if (state.phase !== 'CELEBRATE') return;
  sound.playLaunch();
  startCharacterRound(state.charIndex + 1);
});

// In Hover-to-Give mode, resting on the Next button briefly also advances!
let nextHoverTimer = null;
nextFriendBtn.addEventListener('pointerenter', () => {
  if (state.phase !== 'CELEBRATE' || !state.dwellMode) return;
  clearTimeout(nextHoverTimer);
  const tok = state.roundToken;
  nextHoverTimer = setTimeout(() => {
    if (state.phase === 'CELEBRATE' && state.roundToken === tok) {
      sound.playLaunch();
      startCharacterRound(state.charIndex + 1);
    }
  }, 700);
});
nextFriendBtn.addEventListener('pointerleave', () => clearTimeout(nextHoverTimer));

// Canvas pointer down: Zero dead zones! Every click does something joyful!
renderer.domElement.addEventListener('pointerdown', (e) => {
  if (state.phase === 'TITLE') {
    startGameFromTitle();
    return;
  }
  sound.unlock();

  // During CELEBRATE (after quick victory dance beat), clicking ANYWHERE advances to the next friend!
  if (state.phase === 'CELEBRATE') {
    if (state.canClickAdvance) {
      sound.playLaunch();
      startCharacterRound(state.charIndex + 1);
    } else if (state.currentRig) {
      state.currentRig.triggerSquash(-0.42);
      sound.playGiggleSquish();
    }
    return;
  }

  // Boost bounce or climb during ACTION!
  if (state.phase === 'ACTION') {
    if (state.currentChar.activity === 'bed') {
      state.actionStep++;
      if (state.actionStep >= 3) {
        triggerBigTumble();
      } else {
        doBedBounceImpulse(1.25);
      }
    } else {
      // Climbing gym tap boost!
      state.actionStep++;
      sound.playClimbStep(state.actionStep);
      playroom.triggerClimbWobble(state.actionStep % 2 === 0 ? 1 : -1);
      if (state.actionStep >= 5) {
        triggerBigTumble();
      }
    }
    return;
  }

  // Check if Artemis tapped directly on the 3D character!
  const nx = (e.clientX / window.innerWidth) * 2 - 1;
  const ny = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera({ x: nx, y: ny }, camera);

  if (state.currentRig) {
    const hits = raycaster.intersectObject(state.currentRig.root, true);
    if (hits.length > 0) {
      state.currentRig.triggerSquash(-0.42);
      effects.spawnSparkles(hits[0].point, '#ffd43b', 14);
      sound.playGiggleSquish();
      if (state.phase === 'NEED_BANDAID' && !sound.isSpeaking) {
        const ch = state.currentChar;
        showSpeech(ch.name, ch.lines.remind, 'normal', 4400);
        sound.playVoice(`${ch.id}_remind`);
      } else if (state.phase === 'CELEBRATE') {
        effects.spawnHealCelebration(hits[0].point, BANDAID_COLORS[state.currentChar.wantedColor].hex);
      }
      return;
    }
  }

  // Tapping anywhere in the background playroom -> sparkles + bouncy balloons + marimba note!
  const worldPt = screenTo3D(e.clientX, e.clientY, 0.5);
  effects.spawnSparkles(worldPt, '#ff85c0', 10);
  playroom.triggerRoomPop();
  sound.playSparklePop(e.clientX / window.innerWidth);
});

/* =========================================================
   GLOBAL POINTER TRACKING (Giant Toddler Cursor + Drag!)
   ========================================================= */
window.addEventListener('pointermove', (e) => {
  // Enable custom giant star-hand cursor on mouse/trackpad (not touchscreens)
  if (e.pointerType !== 'touch') {
    document.body.classList.add('custom-cursor-active');
    toddlerCursor.classList.add('visible');
    toddlerCursor.style.transform = `translate(${e.clientX - 20}px, ${e.clientY - 10}px)`;

    // Gentle pastel sparkle trail as Artemis slides her finger across the trackpad!
    const now = performance.now();
    if (now - state.lastSparkleTime > 95) {
      state.lastSparkleTime = now;
      const sp = document.createElement('div');
      sp.className = 'cursor-sparkle';
      sp.textContent = ['✨', '⭐', '💛', '🩷'][Math.floor(Math.random() * 4)];
      sp.style.left = `${e.clientX + 6}px`;
      sp.style.top = `${e.clientY + 6}px`;
      document.body.appendChild(sp);
      setTimeout(() => sp.remove(), 650);
    }
  }

  state.pointerNormX = (e.clientX / window.innerWidth) * 2 - 1;
  state.pointerNormY = -(e.clientY / window.innerHeight) * 2 + 1;

  // Move dragged 3D bandaid if currently dragging!
  if (state.dragMesh) {
    const pos = screenTo3D(e.clientX, e.clientY, 2.2);
    state.dragMesh.position.lerp(pos, 0.55);
    state.dragMesh.rotation.z = -state.pointerNormX * 0.35;
  }
});

window.addEventListener('pointerdown', () => {
  toddlerCursor.classList.add('pressing');
});

window.addEventListener('pointerup', (e) => {
  toddlerCursor.classList.remove('pressing');
  if (state.dragColor) {
    finishDragOrTap(e.clientX, e.clientY);
  }
});

/* =========================================================
   KEYBOARD SUPPORT (Spacebar, Enter, 1-4, & Toddler Key Mashes!)
   ========================================================= */
window.addEventListener('keydown', (e) => {
  if (!parentModal.classList.contains('hidden')) return;
  if (e.repeat) return;

  if (state.phase === 'TITLE') {
    startGameFromTitle();
    return;
  }

  sound.unlock();

  if (e.code === 'Space' || e.code === 'Enter') {
    e.preventDefault();
    if (state.phase === 'ACTION') {
      if (state.currentChar.activity === 'bed') {
        state.actionStep++;
        if (state.actionStep >= 3) triggerBigTumble();
        else doBedBounceImpulse(1.25);
      } else {
        state.actionStep++;
        sound.playClimbStep(state.actionStep);
        if (state.actionStep >= 5) triggerBigTumble();
      }
    } else if (state.phase === 'CELEBRATE') {
      sound.playLaunch();
      startCharacterRound(state.charIndex + 1);
    } else if (state.phase === 'NEED_BANDAID' && state.currentRig) {
      state.currentRig.triggerSquash(-0.35);
      sound.playGiggleSquish();
    }
    return;
  }

  // Keys 1-3 launch the 3 giant bandaids!
  if (state.phase === 'NEED_BANDAID' && ['Digit1', 'Digit2', 'Digit3'].includes(e.code)) {
    const idx = Number(e.code.slice(-1)) - 1;
    const colorId = state.currentChar.trayColors[idx];
    if (colorId) {
      sound.playLaunch();
      launchBandaidToCharacter(colorId, new THREE.Vector3((idx - 1) * 1.6, 0.2, 3.1));
    }
    return;
  }

  // Any random toddler keyboard smack -> cheerful sparkle & musical chime!
  effects.spawnSparkles(
    new THREE.Vector3((Math.random() - 0.5) * 4, 1.5 + Math.random() * 2, 1.2),
    '#ffd43b',
    8
  );
  playroom.triggerRoomPop();
  sound.playSparklePop(Math.random());
});

/* =========================================================
   TODDLER-PROOF GROWN-UP PARENTAL GATE (Hold 1.5s!)
   ========================================================= */
let gateTimer = null;
let gateStart = 0;
const GATE_HOLD_MS = 1400;

function resetGateRing() {
  clearInterval(gateTimer);
  gateTimer = null;
  gateProgress.style.strokeDashoffset = '119.4';
}

parentGateBtn.addEventListener('pointerdown', (e) => {
  e.stopPropagation();
  gateStart = performance.now();
  resetGateRing();
  gateTimer = setInterval(() => {
    const pct = Math.min(1, (performance.now() - gateStart) / GATE_HOLD_MS);
    gateProgress.style.strokeDashoffset = String(119.4 * (1 - pct));
    if (pct >= 1) {
      resetGateRing();
      openParentModal();
    }
  }, 30);
});

parentGateBtn.addEventListener('pointerup', resetGateRing);
parentGateBtn.addEventListener('pointerleave', resetGateRing);

function openParentModal() {
  parentCharGrid.innerHTML = '';
  CHARACTERS.forEach((ch, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'parent-char-btn';
    b.style.background = ch.badgeColor;
    const col = BANDAID_COLORS[ch.wantedColor];
    b.textContent = `${ch.name} (${col.emoji} ${col.name})`;
    b.addEventListener('click', () => {
      parentModal.classList.add('hidden');
      titleOverlay.classList.add('hidden');
      sound.unlock();
      startCharacterRound(idx);
    });
    parentCharGrid.appendChild(b);
  });
  parentModal.classList.remove('hidden');
}

parentCloseBtn.addEventListener('click', () => parentModal.classList.add('hidden'));
parentModal.addEventListener('click', (e) => {
  if (e.target === parentModal) parentModal.classList.add('hidden');
});

toggleDwell.addEventListener('change', (e) => {
  state.dwellMode = e.target.checked;
  cancelDwell();
});
toggleMusic.addEventListener('change', (e) => {
  sound.setMusicEnabled(e.target.checked);
});

/* =========================================================
   TITLE SCREEN PREVIEW CHARACTER (Finn waving happily!)
   ========================================================= */
function setupTitlePreview() {
  playroom.setActivityProp('bed');
  const finn = getOrCreateRig('finn');
  finn.root.position.set(0, 1.62, -2.55);
  scene.add(finn.root);
  state.currentRig = finn;
  state.currentChar = CHARACTERS[0];
}
setupTitlePreview();

/* =========================================================
   MAIN 60FPS ANIMATION LOOP
   ========================================================= */
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const rawDt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  // Brief celebratory hit-stop on bandaid slap!
  if (state.hitStop > 0) {
    state.hitStop -= rawDt;
    composer.render();
    return;
  }

  const dt = rawDt;

  // 1. Update Dwell-Hover progress bar if enabled
  if (state.dwellMode && dwellBtn && dwellColor && state.phase === 'NEED_BANDAID') {
    const pct = Math.min(1, (performance.now() - dwellStart) / DWELL_DURATION_MS);
    const fill = dwellBtn.querySelector('.dwell-fill');
    if (fill) fill.style.width = `${pct * 100}%`;
    if (pct >= 1) {
      const col = dwellColor;
      const rect = dwellBtn.getBoundingClientRect();
      cancelDwell();
      sound.playLaunch();
      launchBandaidToCharacter(
        col,
        screenTo3D(rect.left + rect.width / 2, rect.top + rect.height / 2, 2.4)
      );
    }
  }

  // 2. Update Playroom & 3D VFX
  playroom.update(dt, elapsed);
  effects.update(dt);

  // 3. Update Flying 3D Bandaid
  if (state.inFlightBandaid) {
    const fl = state.inFlightBandaid;
    if (fl.phase === 'flying') {
      fl.t += dt / fl.duration;
      const p = Math.min(1, fl.t);
      const ease = 1 - Math.pow(1 - p, 2);
      fl.mesh.position.lerpVectors(fl.start, fl.target, ease);
      fl.mesh.position.y += Math.sin(p * Math.PI) * 1.45; // High joyful rainbow arc!
      fl.mesh.rotation.z = p * Math.PI * 2;
      fl.mesh.rotation.x = Math.sin(p * Math.PI) * 0.45;
      fl.mesh.scale.setScalar(0.88 - p * 0.25);

      if (Math.random() < 0.55) {
        effects.spawnSparkles(fl.mesh.position, BANDAID_COLORS[fl.colorId].hex, 1);
      }

      if (p >= 1) {
        handleBandaidArrival(fl);
      }
    } else if (fl.phase === 'bouncing_off') {
      fl.t += dt;
      fl.bounceVel.y -= 13.5 * dt;
      fl.mesh.position.addScaledVector(fl.bounceVel, dt);
      fl.mesh.rotation.z += 15 * dt;
      fl.mesh.rotation.x += 9 * dt;
      if (fl.t > 0.72) {
        scene.remove(fl.mesh);
        state.inFlightBandaid = null;
      }
    }
  }

  // 4. Character Choreography by Phase
  const rig = state.currentRig;
  const ch = state.currentChar;
  const voiceAmp = sound.getVoiceAmplitude();

  if (rig && ch) {
    if (state.phase === 'TITLE') {
      // Gentle playful bounce on the bed on the Title screen!
      const hop = Math.abs(Math.sin(elapsed * 3.1)) * 0.55;
      rig.root.position.set(0, 1.62 + hop, -2.55);
      rig.animate(dt, elapsed, 0, Math.sin(elapsed) * 0.4, 0, 'bounce');
      state.camTargetPos.set(Math.sin(elapsed * 0.35) * 0.8, 3.1, 7.6);
      state.camTargetLook.set(0, 2.0, -1.8);
    } else if (state.phase === 'ACTION') {
      state.actionTimer += dt;
      if (ch.activity === 'bed') {
        // Real gravity bed bouncing!
        state.bounceVel -= 18.5 * dt;
        state.bounceY += state.bounceVel * dt;
        if (state.bounceY <= 0) {
          state.bounceY = 0;
          state.actionStep++;
          // Wait for character's intro line to finish so automatic tumble NEVER cuts off their dialogue!
          if (state.actionStep >= 3 && (state.introFinished || state.actionTimer > 11.5)) {
            triggerBigTumble();
          } else {
            doBedBounceImpulse(1.0);
          }
        }
        rig.root.position.set(Math.sin(elapsed * 3.2) * 0.35, 1.62 + state.bounceY, -2.55);
        rig.root.rotation.y = Math.sin(elapsed * 3.5) * 0.25;
        rig.animate(dt, elapsed, voiceAmp, 0, 0.2, 'bounce');
      } else {
        // Climbing the Rainbow Climbing Gym rung by rung!
        const climbDur = 3.2;
        const autoStep = Math.floor((state.actionTimer / climbDur) * 5);
        const step = Math.max(state.actionStep, autoStep);
        if (step > state.actionStep) {
          state.actionStep = step;
          sound.playClimbStep(step);
          playroom.triggerClimbWobble(step % 2 === 0 ? 0.7 : -0.7);
        }

        const prog = Math.min(1, Math.max(state.actionTimer / climbDur, state.actionStep / 5));
        const targetY = 0.45 + prog * 3.32;
        const targetZ = -1.35 - prog * 1.15;
        rig.root.position.y += (targetY - rig.root.position.y) * Math.min(1, dt * 8);
        rig.root.position.z += (targetZ - rig.root.position.z) * Math.min(1, dt * 8);
        rig.root.position.x = Math.sin(elapsed * 9) * (prog > 0.8 ? 0.22 : 0.08);
        rig.root.rotation.z = prog > 0.78 ? Math.sin(elapsed * 16) * 0.24 : 0;
        rig.animate(dt, elapsed, voiceAmp, 0, 0.1, 'climb');

        // Wobble comically at the top until their intro sentence finishes, THEN tumble!
        if (prog >= 1 && state.actionTimer > 2.3 && (state.introFinished || state.actionTimer > 11.5)) {
          triggerBigTumble();
        }
      }
    } else if (state.phase === 'TUMBLE') {
      state.tumbleProgress += dt / 0.85;
      const p = Math.min(1, state.tumbleProgress);
      rig.root.position.lerpVectors(state.tumbleStart, state.tumbleEnd, p);
      // Big hilarious parabolic mid-air cartoon tumble arc!
      rig.root.position.y += Math.sin(p * Math.PI) * 2.35;
      rig.root.rotation.x = p * Math.PI * 2;
      rig.root.rotation.z = Math.sin(p * Math.PI * 2) * 0.55;
      rig.animate(dt, elapsed, voiceAmp, 0, -0.3, 'tumble');

      if (p >= 1) {
        completeTumbleLanding();
      }
    } else if (state.phase === 'NEED_BANDAID') {
      // Track Artemis's cursor / flying bandaid with real-time 3D eyes!
      let lx = state.pointerNormX;
      let ly = state.pointerNormY;
      if (state.inFlightBandaid) {
        lx = Math.max(-1, Math.min(1, state.inFlightBandaid.mesh.position.x * 0.5));
        ly = Math.max(-1, Math.min(1, (state.inFlightBandaid.mesh.position.y - 1.5) * 0.5));
      }
      rig.animate(dt, elapsed, voiceAmp, lx, ly, 'idle');

      // Gentle playful voice reminder if Artemis hasn't picked a bandaid for 11 seconds
      if (!sound.isSpeaking && !state.inFlightBandaid) {
        state.idleRemindTimer += dt;
        if (state.idleRemindTimer > 11.5) {
          state.idleRemindTimer = 0;
          showSpeech(ch.name, ch.lines.remind, 'normal', 4400);
          sound.playVoice(`${ch.id}_remind`);
        }
      }
    } else if (state.phase === 'CELEBRATE') {
      rig.root.rotation.y = Math.sin(elapsed * 3.8) * 0.35;
      rig.animate(dt, elapsed, voiceAmp, 0, 0.2, 'celebrate');
    }
  }

  // 5. Smooth Camera Tracking + Micro Screen Shake on Impacts!
  camera.position.lerp(state.camTargetPos, Math.min(1, dt * 4.5));
  state.camCurrentLook.lerp(state.camTargetLook, Math.min(1, dt * 5.0));

  if (state.screenShake > 0.001) {
    state.screenShake = Math.max(0, state.screenShake - dt * 1.4);
    const mag = state.screenShake * 0.35;
    camera.position.x += (Math.random() - 0.5) * mag;
    camera.position.y += (Math.random() - 0.5) * mag;
  }
  camera.lookAt(state.camCurrentLook);

  composer.render();
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
});

animate();

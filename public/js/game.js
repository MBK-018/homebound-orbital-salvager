// Homebound: Orbital Salvager — Full-Viewport 2D HTML5 Canvas Engine (3 Planets, ±78° Cone, Aegis-7 Mines)

window.SalvageGame = (() => {
  // Fixed logical Virtual World dimensions (completely decoupled from CSS pixels & browser zoom!)
  const LANDSCAPE_WORLD_W = 1280;
  const LANDSCAPE_WORLD_H = 720;
  const PORTRAIT_WORLD_W = 480;
  const PORTRAIT_WORLD_H = 720;

  // Virtual World dimensions used by ALL physics, spawning, hitboxes and speeds
  let W = LANDSCAPE_WORLD_W;
  let H = LANDSCAPE_WORLD_H;

  // Physical CSS viewport & camera transform (Virtual World -> Canvas CSS space)
  let canvasCssW = 1280;
  let canvasCssH = 720;
  let worldScale = 1.0;
  let offsetX = 0;
  let offsetY = 0;
  let entityScale = 1.0;
  let activeDpr = 1;

  // Offscreen static background cache (full-bleed viewport — active on ALL devices!)
  let bgCacheCanvas = null;
  let bgCacheCtx = null;
  let bgCacheValid = false;

  // Smart device-aware adaptive performance system
  const isLowEndHardware = (typeof navigator !== 'undefined') && (
    (typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4) ||
    (typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 3)
  );
  let autoDowngraded = false;
  let lowFpsTimer = 0;
  let effectivePerfMode = false;

  function T(key, vars) {
    return window.I18n ? window.I18n.t(key, vars) : key;
  }

  function itemLabel(it) {
    if (!window.I18n) return it.name;
    return it.isJunk ? window.I18n.junkName(it.matId) : window.I18n.matName(it.matId);
  }

  function clientToWorld(clientX, clientY) {
    const rect = canvas ? canvas.getBoundingClientRect() : { left: 0, top: 0 };
    const scale = worldScale || 1;
    return {
      x: (clientX - rect.left - offsetX) / scale,
      y: (clientY - rect.top - offsetY) / scale
    };
  }

  function getSettingsSafe() {
    if (callbacks && typeof callbacks.getSettings === 'function') {
      return callbacks.getSettings() || {};
    }
    return { graphics: 'auto', screenShake: true, haptics: true };
  }

  function computeEffectivePerfMode() {
    const mode = getSettingsSafe().graphics || 'auto';
    if (mode === 'performance') return true;
    if (mode === 'high') return false;
    return isLowEndHardware || autoDowngraded;
  }

  function applyGraphicsSettings() {
    const nextPerf = computeEffectivePerfMode();
    const changed = nextPerf !== effectivePerfMode;
    effectivePerfMode = nextPerf;
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.toggle('perf-mode', effectivePerfMode);
    }
    if (changed && canvas) {
      if (running) {
        resizeCanvas(true);
      } else {
        bgCacheValid = false;
      }
    }
    if (callbacks && typeof callbacks.onGraphicsChanged === 'function') {
      callbacks.onGraphicsChanged(effectivePerfMode);
    }
  }

  function triggerHaptic(pattern) {
    if (!getSettingsSafe().haptics) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try { navigator.vibrate(pattern); } catch (e) { /* ignore */ }
    }
  }

  let canvas = null;
  let ctx = null;
  let rafId = null;
  let lastTimestamp = 0;

  let getState = null;
  let callbacks = {};

  // Active mission state
  let running = false;
  let paused = false;
  let phase = 'core'; // 'core' | 'orbit'
  let planet = null;
  let timeRemaining = 45;
  let missionElapsed = 0;
  let timerPaused = false;
  let zoneCleared = false;
  let statusBanner = { text: '', color: '#38bdf8', timer: 0 };

  // Deferred run buffers (committed ONLY on safe exit — prevents F5 exploit!)
  let pendingCollected = {};
  let pendingSpent = {};
  let pendingKitsUsed = 0;
  let pendingTotalCollected = 0;
  let pendingQteSuccesses = 0;
  let pendingQteFails = 0;
  let pendingMinesHit = 0;

  // Game feel state
  let hitStopTimer = 0;
  let rigRecoil = 0;
  let rigRecoilAngle = 0;
  let screenShake = 0;

  // Energy, 3-Level Abilities & Blast Shield state
  let energy = 25;
  const MAX_ENERGY = 100;
  const ENERGY_REGEN_PER_SEC = 1.8;
  let timeWarpTimer = 0;
  let thermalMemoryTimer = 0;
  let overchargedShots = 0;
  let blastShieldArmor = 0; // 1 charge per run when upgrades.blastShield >= 3
  let pulseWaves = [];
  let magnetArcs = [];

  // Phase 2: Sonar Module & Umbra-9 Environment state (8-Dir Global Storm & Tidal Geysers)
  let sonarCooldown = 0;
  let sonarAutoTimer = 0;
  let sonarWaves = [];
  let geysers = [];
  let geyserTimer = 4.2;

  const STORM_DIRECTIONS = [
    { id: 'N',  angle: -Math.PI / 2,       dx: 0,       dy: -1 },
    { id: 'NE', angle: -Math.PI / 4,       dx: 0.7071,  dy: -0.7071 },
    { id: 'E',  angle: 0,                  dx: 1,       dy: 0 },
    { id: 'SE', angle: Math.PI / 4,        dx: 0.7071,  dy: 0.7071 },
    { id: 'S',  angle: Math.PI / 2,        dx: 0,       dy: 1 },
    { id: 'SW', angle: (3 * Math.PI) / 4,  dx: -0.7071, dy: 0.7071 },
    { id: 'W',  angle: Math.PI,            dx: -1,      dy: 0 },
    { id: 'NW', angle: -(3 * Math.PI) / 4, dx: -0.7071, dy: -0.7071 }
  ];

  // 3 Storm Speed/Intensity Levels: 1 = Mild (Green), 2 = Moderate (Yellow), 3 = Severe (Red)
  const STORM_LEVELS = {
    1: { level: 1, force: 68,  maxDrift: 65,  streakSpeed: 155, color: 'rgba(34, 197, 94, ' },
    2: { level: 2, force: 124, maxDrift: 118, streakSpeed: 245, color: 'rgba(245, 158, 11, ' },
    3: { level: 3, force: 188, maxDrift: 168, streakSpeed: 345, color: 'rgba(239, 68, 68, ' }
  };

  let globalStorm = {
    active: false,
    dirIndex: 2,
    nextDirIndex: 2,
    level: 1,
    nextLevel: 1,
    angle: 0,
    dx: 1,
    dy: 0,
    force: 68,
    maxDrift: 65,
    streakSpeed: 155,
    fromDx: 1,
    fromDy: 0,
    fromForce: 68,
    fromMaxDrift: 65,
    fromStreakSpeed: 155,
    holdTimer: 7.0,
    transitionTimer: 0,
    transitionDuration: 1.5,
    isTransitioning: false,
    streaks: []
  };

  // Ambient visual state
  let stars = [];
  let ambientParticles = [];
  let fxParticles = [];
  let sparkStreaks = [];
  let floatingTexts = [];
  let hookTrail = [];
  let elapsed = 0;

  // Field items, Aegis-7 mines & in-run rare events
  let items = [];
  let mines = [];
  let nextItemUid = 1;
  let initialItemCount = 0;
  let clearedAnnounced = false;
  let rareEventScheduled = false;
  let rareEventTriggerTime = 20;
  let rareEventTriggered = false;
  let cargoDrone = null;
  let geodeHintShown = false;

  const EDGE_PAD_X = 64;
  const EDGE_PAD_Y = 50;
  const CONE_HALF_RAD = (78 * Math.PI) / 180; // ±78° wider swing cone!

  const hook = {
    originX: 640,
    originY: 118,
    angle: Math.PI / 2,
    swingDir: 1,
    swingSpeed: 1.42,
    minAngle: Math.PI / 2 - CONE_HALF_RAD,
    maxAngle: Math.PI / 2 + CONE_HALF_RAD,
    length: 30,
    baseLength: 30,
    launchSpeed: 520,
    baseRetractSpeed: 420,
    state: 'swinging', // 'swinging' | 'extending' | 'retracting' | 'broken' | 'repairing'
    caughtItems: [],
    hazardLevel: 0,
    hazardSlowed: false,
    inHazardZone: false,
    isOverchargedShot: false,
    repairDuration: 1.0,
    repairRemaining: 0,
    repairSuccess: true,
    clawOpen: 0.45,
    windOffsetX: 0,
    windOffsetY: 0,
    magneticBoostMult: 1.0
  };

  const qte = {
    active: false,
    mode: 'aim',
    cursor: 0.1,
    dir: 1,
    speed: 1.42,
    greenStart: 0.37,
    greenEnd: 0.63,
    result: null,
    hazardType: 'freeze', // 'freeze' | 'melt' | 'plasma'
    costPaid: null,
    grantedOvercharge: false,
    insufficientForHalf: false,
    insufficientForFull: false
  };

  function trUpper(str) {
    return window.I18n ? window.I18n.upper(str) : String(str || '').toLocaleUpperCase('tr-TR');
  }

  function getEffectiveInventory() {
    const state = getState ? getState() : null;
    const base = (state && state.inventory) || {};
    const out = {};
    for (const id of Object.keys(window.GameData.MATERIALS)) {
      out[id] = Math.max(0, (base[id] || 0) + (pendingCollected[id] || 0) - (pendingSpent[id] || 0));
    }
    return out;
  }

  function getEffectiveKits() {
    const state = getState ? getState() : null;
    const baseKits = (state && state.consumables && state.consumables.emergencyRepairKit) || 0;
    return Math.max(0, baseKits - pendingKitsUsed);
  }

  function getTimeWarpCfg(state) {
    const lvl = (state && state.abilities && state.abilities.timeWarp) || 0;
    if (lvl <= 0) return null;
    return window.GameData.ABILITIES.timeWarp.levels[Math.min(lvl, 3) - 1] || null;
  }

  function getMagneticPulseCfg(state) {
    const lvl = (state && state.abilities && state.abilities.magneticPulse) || 0;
    if (lvl <= 0) return null;
    return window.GameData.ABILITIES.magneticPulse.levels[Math.min(lvl, 3) - 1] || null;
  }

  function getEquippedAttachmentsList(state) {
    if (!state) return [];
    if (window.GameStorage && typeof window.GameStorage.getEquippedAttachments === 'function') {
      return window.GameStorage.getEquippedAttachments(state);
    }
    if (Array.isArray(state.equippedAttachments)) return state.equippedAttachments;
    return state.equippedAttachment ? [state.equippedAttachment] : [];
  }

  function getEquippedDrillLevel(state) {
    if (!state || !getEquippedAttachmentsList(state).includes('drill')) return 0;
    return Math.max(0, Math.min(3, Number(state.attachments && state.attachments.drill) || 0));
  }

  function getEquippedSonarLevel(state) {
    if (!state || !getEquippedAttachmentsList(state).includes('sonar')) return 0;
    return Math.max(0, Math.min(3, Number(state.attachments && state.attachments.sonar) || 0));
  }

  function getSonarCfg(state) {
    const lvl = getEquippedSonarLevel(state);
    if (lvl <= 0) return null;
    const def = window.GameData.HOOK_ATTACHMENTS && window.GameData.HOOK_ATTACHMENTS.sonar;
    return (def && def.levels[lvl - 1]) || null;
  }

  function isInDarknessZone(y) {
    if (!planet || !planet.darkness) return false;
    return phase === 'orbit'
      ? y < H * (planet.orbitDeepRatio || 0.42)
      : y > H * (planet.coreDeepRatio || 0.56);
  }

  function init(canvasEl, stateGetter, cbs) {
    canvas = canvasEl;
    ctx = canvas.getContext('2d');
    getState = stateGetter;
    callbacks = cbs || {};

    applyGraphicsSettings();
    resizeCanvas(false);
    generateStars();
    bgCacheValid = false;
    lowFpsTimer = 0;
    bindInput();

    window.addEventListener('resize', () => {
      if (running) resizeCanvas(true);
    });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', () => {
        if (running) resizeCanvas(true);
      });
    }
  }

  function getTrackerSafeRect() {
    const tracker = document.getElementById('hudShipTracker');
    if (tracker && canvas) {
      const style = window.getComputedStyle(tracker);
      if (style.display === 'none' || style.visibility === 'hidden') {
        return { x: W + 999, y: H + 999, w: 0, h: 0 };
      }
      const tRect = tracker.getBoundingClientRect();
      const cRect = canvas.getBoundingClientRect();
      if (tRect.width > 10 && tRect.height > 10 && cRect.width > 10) {
        const scale = worldScale || 1;
        const margin = Math.round(22 * entityScale);
        return {
          x: ((tRect.left - cRect.left - offsetX) / scale) - margin,
          y: ((tRect.top - cRect.top - offsetY) / scale) - margin,
          w: (tRect.width / scale) + margin * 2,
          h: (tRect.height / scale) + margin * 2
        };
      }
      return { x: W + 999, y: H + 999, w: 0, h: 0 };
    }
    return phase === 'orbit'
      ? { x: W - 266, y: H - 220, w: 266, h: 220 }
      : { x: W - 266, y: 0, w: 266, h: 220 };
  }

  // Mathematical reachability check: guarantees EVERY item & mine is inside the real ±78° hook cone!
  function isWithinHookCone(x, y) {
    const dx = x - hook.originX;
    const dy = y - hook.originY;
    const dist = Math.hypot(dx, dy);
    const minDist = Math.min(92, Math.max(48, H * 0.22));
    if (dist < minDist) return false;
    const ang = Math.atan2(dy, dx);
    const angleMargin = 0.045;
    return ang >= hook.minAngle + angleMargin && ang <= hook.maxAngle - angleMargin;
  }

  function isPointInSafeSpawnArea(x, y) {
    const padX = Math.min(EDGE_PAD_X, Math.max(26, W * 0.055));
    const padY = Math.min(EDGE_PAD_Y, Math.max(24, H * 0.06));
    if (x < padX || x > W - padX) return false;
    if (y < padY || y > H - padY) return false;
    const tr = getTrackerSafeRect();
    if (x >= tr.x && x <= tr.x + tr.w && y >= tr.y && y <= tr.y + tr.h) {
      return false;
    }
    return true;
  }

  function clampEntitiesToSafeBounds() {
    const tr = getTrackerSafeRect();
    const padX = Math.min(EDGE_PAD_X, Math.max(26, W * 0.055));
    const padY = Math.min(EDGE_PAD_Y, Math.max(24, H * 0.06));
    const allEntities = [...items, ...mines];
    const minCoreGap = Math.min(68, Math.max(42, H * 0.16));
    const minOrbitGap = Math.min(72, Math.max(44, H * 0.16));

    for (const it of allEntities) {
      it.x = Math.max(padX, Math.min(W - padX, it.x));
      if (phase === 'core') {
        it.y = Math.max(hook.originY + minCoreGap, Math.min(H - padY, it.y));
        if (it.x >= tr.x && it.x <= tr.x + tr.w && it.y >= tr.y && it.y <= tr.y + tr.h) {
          it.x = Math.max(padX, tr.x - 24);
        }
        // Pull inside reachable ±78° cone if resize pushed it into a dead corner!
        if (!isWithinHookCone(it.x, it.y)) {
          const dy = Math.max(55, it.y - hook.originY);
          const maxDx = Math.tan(CONE_HALF_RAD - 0.06) * dy;
          it.x = Math.max(hook.originX - maxDx, Math.min(hook.originX + maxDx, it.x));
        }
      } else {
        const maxOrbitY = Math.min(hook.originY - minOrbitGap, tr.y - 18);
        it.y = Math.max(padY, Math.min(Math.max(padY + 32, maxOrbitY), it.y));
      }
    }
  }

  function resizeCanvas(preserveItems = false) {
    if (!canvas) return;
    const parent = canvas.parentElement;
    const rect = parent ? parent.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight - 96 };
    const newCssW = Math.max(280, Math.floor(rect.width || window.innerWidth));
    const newCssH = Math.max(180, Math.floor(rect.height || (window.innerHeight - 96)));

    const prevW = W;
    const prevH = H;
    const prevEntityScale = entityScale;

    canvasCssW = newCssW;
    canvasCssH = newCssH;

    // Fixed logical world by screen orientation (Landscape: 1280x720, Portrait: 480x720)
    const isPortrait = canvasCssH > canvasCssW;
    const nextW = isPortrait ? PORTRAIT_WORLD_W : LANDSCAPE_WORLD_W;
    const nextH = isPortrait ? PORTRAIT_WORLD_H : LANDSCAPE_WORLD_H;

    W = nextW;
    H = nextH;
    entityScale = isPortrait ? 0.72 : 1.0;

    // Proportional camera scale & centered offsets (completely invariant to browser zoom!)
    worldScale = Math.min(canvasCssW / W, canvasCssH / H);
    offsetX = (canvasCssW - W * worldScale) * 0.5;
    offsetY = (canvasCssH - H * worldScale) * 0.5;

    activeDpr = effectivePerfMode ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvasCssW * activeDpr);
    canvas.height = Math.round(canvasCssH * activeDpr);
    bgCacheValid = false;

    hook.baseLength = Math.max(18, Math.round(30 * entityScale));
    if (hook.state === 'swinging') hook.length = hook.baseLength;

    hook.originX = Math.round(W / 2);
    if (phase === 'core') {
      hook.originY = Math.round(H * 0.155); // 112 in Virtual World units
    } else {
      hook.originY = Math.round(H * 0.865); // 623 in Virtual World units
    }

    // Mid-run zoom or desktop window resize keeps W & H identical -> NEVER move or rescale items!
    // Only remap coordinates if physical orientation flipped between Landscape (1280) and Portrait (480).
    if (preserveItems && prevW > 0 && prevH > 0 && (nextW !== prevW || nextH !== prevH)) {
      const sx = nextW / prevW;
      const sy = nextH / prevH;
      const sr = prevEntityScale > 0 ? (entityScale / prevEntityScale) : 1;
      for (const it of items) {
        it.x *= sx;
        it.y *= sy;
        it.radius = Math.max(10, Math.round(it.radius * sr));
      }
      for (const m of mines) {
        m.x *= sx;
        m.y *= sy;
        m.radius = Math.max(11, Math.round(m.radius * sr));
        m.blastRadius = Math.max(78, Math.round(m.blastRadius * sr));
      }
      if (cargoDrone) {
        cargoDrone.x *= sx;
        cargoDrone.y *= sy;
        cargoDrone.radius = Math.max(12, Math.round(cargoDrone.radius * sr));
      }
      for (const ap of ambientParticles) {
        ap.x *= sx;
        ap.y *= sy;
      }
      if (planet && planet.storms) {
        initGlobalStormStreaks();
      }
      for (const g of geysers) {
        g.x *= sx;
        g.width = Math.round(78 * entityScale);
      }
      clampEntitiesToSafeBounds();
    }
  }

  function generateStars() {
    stars = [];
    const count = 135;
    for (let i = 0; i < count; i++) {
      stars.push({
        nx: Math.random(),
        ny: Math.random(),
        r: Math.random() * 1.65 + 0.4,
        twinkle: Math.random() * Math.PI * 2,
        speed: 0.7 + Math.random() * 1.8
      });
    }
  }

  function bindInput() {
    canvas.addEventListener('pointerdown', (e) => {
      if (!running || paused) return;
      if (!e.isPrimary) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      // Convert client pointer to Virtual World coordinates for consistent world-space input
      const worldPt = clientToWorld(e.clientX, e.clientY);
      if (Number.isNaN(worldPt.x) || Number.isNaN(worldPt.y)) return;
      if (qte.active) {
        if (qte.mode === 'aim') resolveQTE();
        return;
      }
      fireHook();
    });

    window.addEventListener('keydown', (e) => {
      if (!running) return;
      const settingsEl = document.getElementById('settingsModal');
      if (settingsEl && !settingsEl.classList.contains('hidden')) return;

      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (e.repeat) return;
        if (!qte.active && !zoneCleared) {
          e.preventDefault();
          togglePause();
        }
        return;
      }

      if (paused) {
        if (e.code === 'Space') e.preventDefault();
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        if (e.repeat) return;
        if (qte.active) {
          if (qte.mode === 'aim') resolveQTE();
          return;
        }
        fireHook();
      } else if (e.code === 'KeyQ') {
        if (e.repeat) return;
        triggerTimeWarp();
      } else if (e.code === 'KeyE') {
        if (e.repeat) return;
        triggerMagneticPulse();
      } else if (e.code === 'KeyF') {
        if (e.repeat) return;
        triggerSonar(false);
      }
    });
  }

  function setPaused(val) {
    if (!running || qte.active || zoneCleared) return;
    paused = !!val;
    lastTimestamp = performance.now();
    if (callbacks.onPauseChanged) callbacks.onPauseChanged(paused, getMissionSnapshot());
  }

  function togglePause() {
    setPaused(!paused);
  }

  function startMission(selectedPhase) {
    const state = getState();
    planet = window.GameData.PLANETS[state.currentPlanet] || window.GameData.PLANETS.aethel;
    phase = selectedPhase === 'orbit' ? 'orbit' : 'core';
    paused = false;

    // Configure cone angles BEFORE spawning so isWithinHookCone() uses exact angles!
    if (phase === 'core') {
      hook.minAngle = Math.PI / 2 - CONE_HALF_RAD;
      hook.maxAngle = Math.PI / 2 + CONE_HALF_RAD;
      hook.angle = Math.PI / 2;
    } else {
      hook.minAngle = -Math.PI / 2 - CONE_HALF_RAD;
      hook.maxAngle = -Math.PI / 2 + CONE_HALF_RAD;
      hook.angle = -Math.PI / 2;
    }

    resizeCanvas(false);
    generateStars();
    bgCacheValid = false;
    lowFpsTimer = 0;

    timeRemaining = planet.roundDuration;
    missionElapsed = 0;
    timerPaused = false;
    zoneCleared = false;

    pendingCollected = {};
    pendingSpent = {};
    pendingKitsUsed = 0;
    pendingTotalCollected = 0;
    pendingQteSuccesses = 0;
    pendingQteFails = 0;
    pendingMinesHit = 0;

    fxParticles = [];
    sparkStreaks = [];
    floatingTexts = [];
    hookTrail = [];
    ambientParticles = [];
    pulseWaves = [];
    magnetArcs = [];
    screenShake = 0;
    hitStopTimer = 0;
    rigRecoil = 0;
    elapsed = 0;
    clearedAnnounced = false;
    rareEventScheduled = Math.random() < 0.40;
    rareEventTriggerTime = 15 + Math.random() * 10; // Between seconds 15 and 25
    rareEventTriggered = false;
    cargoDrone = null;
    geodeHintShown = false;

    energy = 25;
    timeWarpTimer = 0;
    overchargedShots = 0;

    // Blast Shield Lv 3 grants 1 energy armor absorption per run on Aegis-7
    blastShieldArmor = (planet.mines && (state.upgrades.blastShield || 0) >= 3) ? 1 : 0;

    // Passive Synergy: Termal Hafıza — strictly SAME PLANET Core <-> Orbit switch!
    if (
      state.abilities &&
      state.abilities.thermalMemory &&
      state.lastPhase &&
      state.lastPhase !== phase &&
      state.lastPhasePlanetId === planet.id
    ) {
      thermalMemoryTimer = window.GameData.ABILITIES.thermalMemory.duration;
    } else {
      thermalMemoryTimer = 0;
    }

    const bannerText = thermalMemoryTimer > 0
      ? T('cv_thermal_active')
      : planet.darkness
        ? (phase === 'core' ? T('cv_umbra_core_warn') : T('cv_umbra_orbit_warn'))
        : planet.mines
          ? (phase === 'core' ? T('cv_aegis_core_warn') : T('cv_aegis_orbit_warn'))
          : (phase === 'core'
            ? T('cv_core_start', { planet: trUpper(planet.name) })
            : T('cv_orbit_start', { planet: trUpper(planet.name) }));

    statusBanner = {
      text: bannerText,
      color: thermalMemoryTimer > 0 ? '#2dd4bf' : (planet.darkness ? '#818cf8' : (planet.mines ? '#f59e0b' : (phase === 'core' ? '#f59e0b' : '#2dd4bf'))),
      timer: 2.8
    };

    hook.swingDir = 1;
    hook.length = hook.baseLength;
    hook.state = 'swinging';
    hook.caughtItems = [];
    hook.hazardLevel = 0;
    hook.hazardSlowed = false;
    hook.inHazardZone = false;
    hook.isOverchargedShot = false;
    hook.windOffsetX = 0;
    hook.windOffsetY = 0;
    hook.magneticBoostMult = 1.0;
    hook.repairDuration = 1.0;
    hook.repairRemaining = 0;
    hook.repairSuccess = true;

    qte.active = false;
    qte.mode = 'aim';
    qte.result = null;
    qte.grantedOvercharge = false;
    qte.insufficientForHalf = false;
    qte.insufficientForFull = false;
    if (callbacks.onQTEUpdate) callbacks.onQTEUpdate(null);
    if (callbacks.onZoneCleared) callbacks.onZoneCleared(null);
    if (callbacks.onPauseChanged) callbacks.onPauseChanged(false, getMissionSnapshot());

    spawnInitialItems();
    initialItemCount = items.length;
    spawnAmbientParticles();
    initUmbraEnvironment(state);

    running = true;
    lastTimestamp = performance.now();
    if (callbacks.onMissionUpdate) callbacks.onMissionUpdate(getMissionSnapshot());

    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  }

  function stopMission(endedNaturally = false) {
    if (!running) return;
    running = false;
    paused = false;
    cancelAnimationFrame(rafId);
    qte.active = false;
    zoneCleared = false;
    if (callbacks.onQTEUpdate) callbacks.onQTEUpdate(null);
    if (callbacks.onZoneCleared) callbacks.onZoneCleared(null);
    if (callbacks.onPauseChanged) callbacks.onPauseChanged(false, null);
    if (callbacks.onMissionEnd) {
      callbacks.onMissionEnd({
        endedNaturally,
        phase,
        planetId: planet ? planet.id : 'aethel',
        collected: { ...pendingCollected },
        spent: { ...pendingSpent },
        kitsUsed: pendingKitsUsed,
        totalCollected: pendingTotalCollected,
        qteSuccesses: pendingQteSuccesses,
        qteFails: pendingQteFails,
        minesHit: pendingMinesHit
      });
    }
  }

  function abortMission() {
    if (!running) return;
    running = false;
    paused = false;
    cancelAnimationFrame(rafId);
    qte.active = false;
    zoneCleared = false;
    pendingCollected = {};
    pendingSpent = {};
    pendingKitsUsed = 0;
    if (callbacks.onQTEUpdate) callbacks.onQTEUpdate(null);
    if (callbacks.onZoneCleared) callbacks.onZoneCleared(null);
    if (callbacks.onPauseChanged) callbacks.onPauseChanged(false, null);
  }

  function countRemainingCollectibles() {
    const state = getState ? getState() : null;
    const canBreakGeodes = getEquippedDrillLevel(state) >= 1;
    let count = 0;
    for (const it of items) {
      if (it.isJunk) continue;
      if (it.isGeode && !canBreakGeodes) continue;
      count++;
    }
    return count;
  }

  function createEncrustedAsteroid(x, y, vx = 0) {
    const scale = 0.96 + Math.random() * 0.14;
    const energyColor = phase === 'orbit' ? (planet.accent || '#2dd4bf') : (planet.color || '#f59e0b');
    return {
      uid: nextItemUid++,
      matId: 'geode',
      isGeode: true,
      isJunk: false,
      isRare: false,
      metal: false,
      energyReward: 0,
      name: 'Geode',
      color: energyColor,
      glow: energyColor,
      energyColor,
      shape: 'geode',
      radius: Math.max(13, Math.round(25 * scale * entityScale)),
      weight: 1.8,
      x,
      y,
      vx,
      magVx: 0,
      magVy: 0,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: phase === 'orbit' ? (Math.random() - 0.5) * 0.75 : 0,
      pulse: Math.random() * Math.PI * 2,
      shiningTimer: 0,
      revealPulse: 0,
      sonarRevealTimer: 0,
      superheatedTimer: 0,
      geyserVy: 0,
      wasSuperheatedCatch: false,
      lastGeyserUid: 0,
      yieldMultiplier: 1,
      wasShiningCatch: false
    };
  }

  function createFieldItem(defId, isJunk, x, y, vx = 0) {
    const def = isJunk ? window.GameData.JUNK_ITEMS[defId] : window.GameData.MATERIALS[defId];
    const scale = 0.95 + Math.random() * 0.16;
    return {
      uid: nextItemUid++,
      matId: def.id,
      isJunk: !!isJunk,
      isRare: !isJunk && !def.common,
      metal: !!def.metal,
      energyReward: def.energyReward || 0,
      name: def.name,
      color: def.color,
      glow: def.glow,
      shape: def.shape,
      radius: Math.max(10, Math.round(def.radius * scale * entityScale)),
      weight: +(def.weight * scale).toFixed(2),
      x,
      y,
      vx,
      magVx: 0,
      magVy: 0,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: phase === 'orbit' ? (Math.random() - 0.5) * 1.3 : 0,
      pulse: Math.random() * Math.PI * 2,
      shiningTimer: 0,
      sonarRevealTimer: 0,
      superheatedTimer: 0,
      geyserVy: 0,
      wasSuperheatedCatch: false,
      lastGeyserUid: 0,
      yieldMultiplier: 1,
      wasShiningCatch: false
    };
  }

  function triggerRareEvent() {
    rareEventTriggered = true;
    if (phase === 'orbit') {
      const fromLeft = Math.random() < 0.5;
      const rareMatId = planet.orbitUnique;
      const rareDef = window.GameData.MATERIALS[rareMatId];
      const minY = Math.max(46, H * 0.14);
      const maxY = Math.max(minY + 30, Math.min(hook.originY - 120, H * 0.44));
      const droneY = minY + Math.random() * (maxY - minY);

      cargoDrone = {
        uid: nextItemUid++,
        isCargoDrone: true,
        isJunk: false,
        isRare: true,
        metal: true,
        matId: rareMatId,
        name: rareDef.name,
        color: '#facc15',
        glow: '#38bdf8',
        shape: 'drone',
        radius: Math.max(12, Math.round(23 * entityScale)),
        weight: 1.0,
        x: fromLeft ? -36 : W + 36,
        y: droneY,
        vx: fromLeft ? 190 : -190,
        bobPhase: 0,
        rot: 0
      };
      window.SoundFX.rareEventPing();
      setBanner(T('cv_drone_banner', { mat: window.I18n ? window.I18n.matName(rareMatId) : rareDef.name }), '#f59e0b', 3.4);
    } else {
      const candidates = items.filter(it => !it.isJunk);
      if (candidates.length === 0) return;
      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      chosen.shiningTimer = 6.0;
      window.SoundFX.rareEventPing();
      spawnParticles(chosen.x, chosen.y, '#fbbf24', 18, 130);
      addFloatingText(chosen.x, chosen.y - 24, T('cv_shining_float'), '#fbbf24', 15);
      setBanner(T('cv_shining_banner'), '#fbbf24', 3.4);
    }
  }

  function isSpotFree(x, y, minDist) {
    for (const it of items) {
      if (Math.hypot(it.x - x, it.y - y) < minDist) return false;
    }
    for (const m of mines) {
      if (Math.hypot(m.x - x, m.y - y) < minDist) return false;
    }
    return true;
  }

  // Projects a guaranteed reachable point inside the ±78° cone for Core band spawning
  function sampleReachableCorePoint(yMin, yMax) {
    const padX = Math.min(EDGE_PAD_X, Math.max(40, W * 0.055));
    const y = yMin + Math.random() * Math.max(18, yMax - yMin);
    const dy = Math.max(70, y - hook.originY);
    const maxDx = Math.tan(CONE_HALF_RAD - 0.06) * dy;
    const minX = Math.max(padX, hook.originX - maxDx);
    const maxX = Math.min(W - padX, hook.originX + maxDx);
    const x = minX + Math.random() * Math.max(20, maxX - minX);
    return { x, y };
  }

  function placeSparseInCoreBand(defId, isJunk, yMin, yMax, minDist = 92) {
    const passes = [
      { tries: 110, dist: Math.round(minDist * entityScale) },
      { tries: 80, dist: Math.round(64 * entityScale) },
      { tries: 70, dist: Math.round(42 * entityScale) }
    ];
    for (const pass of passes) {
      for (let t = 0; t < pass.tries; t++) {
        const pt = sampleReachableCorePoint(yMin, yMax);
        if (isPointInSafeSpawnArea(pt.x, pt.y) && isWithinHookCone(pt.x, pt.y) && isSpotFree(pt.x, pt.y, pass.dist)) {
          items.push(createFieldItem(defId, isJunk, pt.x, pt.y, 0));
          return true;
        }
      }
    }
    // Guaranteed fallback strictly inside ±78° cone & outside tracker
    const tr = getTrackerSafeRect();
    const padX = Math.min(EDGE_PAD_X, Math.max(26, W * 0.055));
    const y = yMin + Math.random() * Math.max(18, yMax - yMin);
    const dy = Math.max(55, y - hook.originY);
    const maxDx = Math.tan(CONE_HALF_RAD - 0.08) * dy;
    const minX = Math.max(padX, hook.originX - maxDx);
    const maxX = Math.min(W - padX, hook.originX + maxDx, tr.y <= y && y <= tr.y + tr.h ? tr.x - 24 : W - padX);
    const x = minX + Math.random() * Math.max(16, maxX - minX);
    items.push(createFieldItem(defId, isJunk, x, y, 0));
    return true;
  }

  function spawnInitialItems() {
    items = [];
    mines = [];
    if (phase === 'core') {
      spawnPhaseSeparatedCoreField();
    } else {
      spawnPhaseSeparatedOrbitField();
    }
  }

  // Strictly Core Resources ONLY: 6 Titanyum + 5 Planet Core Unique (11 Collectibles) + 3 Atık Kaya (+ 4 Plasma Mines on Aegis-7)
  function spawnPhaseSeparatedCoreField() {
    const padY = Math.min(EDGE_PAD_Y, Math.max(36, H * 0.065));
    const deepLineY = planet.hazard
      ? H * planet.coreHazardRatio
      : H * planet.coreDeepRatio;
    const rareMat = planet.coreUnique; // aethelCrystal | magmaAlloy | neutronAlloy

    // 1. Deepest Layer: 5 planet-specific Core elements strictly inside ±78° cone
    for (let i = 0; i < 5; i++) {
      placeSparseInCoreBand(rareMat, false, deepLineY + 26, H - padY, 88);
    }

    // 2. Near & Mid Layer: 6 Titanyum + 3 Atık Kaya (ZERO Hurda Devre!)
    const nearYMin = hook.originY + Math.round(Math.min(84, H * 0.21));
    const midYMax = Math.max(nearYMin + 34, deepLineY - Math.round(20 * entityScale));

    for (let i = 0; i < 6; i++) placeSparseInCoreBand('titanium', false, nearYMin, midYMax, 88);
    for (let i = 0; i < 3; i++) placeSparseInCoreBand('slagRock', true, nearYMin, midYMax - 6, 82);

    // 2b. Encrusted Asteroids / Geodes (2–4 per run across mid & deep core layers)
    const geodeCount = 2 + Math.floor(Math.random() * 3);
    const geodeMinY = nearYMin + Math.round(18 * entityScale);
    const geodeMaxY = H - padY - Math.round(10 * entityScale);
    for (let g = 0; g < geodeCount; g++) {
      let placedGeode = false;
      for (const dist of [Math.round(82 * entityScale), Math.round(58 * entityScale), Math.round(38 * entityScale)]) {
        for (let t = 0; t < 75; t++) {
          const pt = sampleReachableCorePoint(geodeMinY, geodeMaxY);
          if (isPointInSafeSpawnArea(pt.x, pt.y) && isWithinHookCone(pt.x, pt.y) && isSpotFree(pt.x, pt.y, dist)) {
            items.push(createEncrustedAsteroid(pt.x, pt.y, 0));
            placedGeode = true;
            break;
          }
        }
        if (placedGeode) break;
      }
    }

    // 3. Planet 3 (Aegis-7) & Planet 4 (Umbra-9): Unstable Plasma Mines
    if (planet.mines) {
      const targetMineCount = planet.darkness ? 5 : 6;
      const neutronItems = items.filter(it => it.matId === rareMat);
      const mineR = Math.max(11, Math.round(22 * entityScale));
      const mineBlastR = Math.max(78, Math.round(145 * entityScale));

      // Helper: verify mine does not overlap items/mines and leaves a clean firing ray to guarded Neutron Alloy
      function isMineSpotValid(mx, my, itemClearance, mineClearance, guardedItem = null) {
        if (!isPointInSafeSpawnArea(mx, my) || !isWithinHookCone(mx, my)) return false;
        for (const it of items) {
          if (Math.hypot(it.x - mx, it.y - my) < it.radius + itemClearance) return false;
        }
        for (const m of mines) {
          if (Math.hypot(m.x - mx, m.y - my) < mineClearance) return false;
        }
        if (guardedItem) {
          // Ensure direct line-of-sight ray from rig to guarded Neutron Alloy stays clear
          const vx = guardedItem.x - hook.originX;
          const vy = guardedItem.y - hook.originY;
          const lenSq = vx * vx + vy * vy || 1;
          const t = Math.max(0, Math.min(1, ((mx - hook.originX) * vx + (my - hook.originY) * vy) / lenSq));
          const projX = hook.originX + vx * t;
          const projY = hook.originY + vy * t;
          if (Math.hypot(mx - projX, my - projY) < Math.round(38 * entityScale)) return false;
        }
        return true;
      }

      // First pass: place up to 3 tactical guard Plasma Mines near/in front of Neutron Alloy pieces
      const shuffledNeutrons = [...neutronItems].sort(() => Math.random() - 0.5);
      let guardPlaced = 0;
      for (const nItem of shuffledNeutrons) {
        if (guardPlaced >= 3 || mines.length >= targetMineCount) break;
        const dx = nItem.x - hook.originX;
        const dy = nItem.y - hook.originY;
        const baseDist = Math.hypot(dx, dy);
        const baseAng = Math.atan2(dy, dx);

        let placed = false;
        for (let attempt = 0; attempt < 48; attempt++) {
          const side = attempt % 2 === 0 ? 1 : -1;
          const angOff = side * (0.14 + Math.random() * 0.09); // ~8°–13° narrow clean corridor
          const distOff = (44 + Math.random() * 34) * entityScale; // slightly in front of Neutron Alloy
          const candDist = Math.max(Math.round(110 * entityScale), baseDist - distOff);
          const mx = hook.originX + Math.cos(baseAng + angOff) * candDist;
          const my = hook.originY + Math.sin(baseAng + angOff) * candDist;
          if (isMineSpotValid(mx, my, Math.round(36 * entityScale), Math.round(66 * entityScale), nItem)) {
            mines.push({
              uid: nextItemUid++,
              type: 'plasma',
              x: mx,
              y: my,
              vx: 0,
              radius: mineR,
              blastRadius: mineBlastR,
              pulse: Math.random() * Math.PI * 2,
              sonarRevealTimer: 0,
              sonarMarkedTimer: 0
            });
            guardPlaced++;
            placed = true;
            break;
          }
        }
        if (placed) continue;
      }

      // Remaining mines across mid/deep corridor up to 6 total
      const mineMinY = hook.originY + Math.round(Math.min(125, H * 0.28));
      const mineMaxY = H - padY - Math.round(22 * entityScale);
      while (mines.length < targetMineCount) {
        let placed = false;
        for (const dist of [Math.round(78 * entityScale), Math.round(54 * entityScale), Math.round(36 * entityScale)]) {
          for (let t = 0; t < 75; t++) {
            const pt = sampleReachableCorePoint(mineMinY, mineMaxY);
            if (isPointInSafeSpawnArea(pt.x, pt.y) && isWithinHookCone(pt.x, pt.y) && isSpotFree(pt.x, pt.y, dist)) {
              mines.push({
                uid: nextItemUid++,
                type: 'plasma',
                x: pt.x,
                y: pt.y,
                vx: 0,
                radius: mineR,
                blastRadius: mineBlastR,
                pulse: Math.random() * Math.PI * 2,
                sonarRevealTimer: 0,
                sonarMarkedTimer: 0
              });
              placed = true;
              break;
            }
          }
          if (placed) break;
        }
        if (!placed) break;
      }
    }
  }

  // Strictly Orbit Resources ONLY: 6 Hurda Devre + 5 Planet Orbit Unique (11 Collectibles) + 3 Hurda Enkaz (+ 3 Drifting EMP Mines on Aegis-7)
  function spawnPhaseSeparatedOrbitField() {
    const padX = Math.min(EDGE_PAD_X, Math.max(40, W * 0.055));
    const padY = Math.min(EDGE_PAD_Y, Math.max(36, H * 0.065));
    const deepLineY = planet.hazard
      ? H * planet.orbitHazardRatio
      : H * planet.orbitDeepRatio;
    const rareMat = planet.orbitUnique; // navChip | cryoCore | quantumCore
    const tr = getTrackerSafeRect();

    // Helper ensuring every lane coordinate fits inside the upward ±78° cone span at that altitude!
    function coneBoundsX(y) {
      const dy = Math.max(70, hook.originY - y);
      const maxDx = Math.tan(CONE_HALF_RAD - 0.06) * dy;
      return {
        minX: Math.max(padX, hook.originX - maxDx),
        maxX: Math.min(W - padX, hook.originX + maxDx)
      };
    }

    // 1. High / Far Layer: 5 planet-specific Orbit technologies in 2 upper lanes
    const highTop = Math.max(padY + 6, deepLineY * 0.28);
    const highBot = Math.max(highTop + 38, deepLineY - 24);
    const highLanes = [
      { y: highTop, speed: 84, dir: 1, count: 3 },
      { y: highBot, speed: 98, dir: -1, count: 2 }
    ];
    for (const lane of highLanes) {
      const b = coneBoundsX(lane.y);
      const span = Math.max(120, b.maxX - b.minX);
      const seg = span / lane.count;
      for (let i = 0; i < lane.count; i++) {
        let x = b.minX + i * seg + seg * (0.2 + Math.random() * 0.6);
        const y = lane.y + (Math.random() - 0.5) * 10;
        if (!isPointInSafeSpawnArea(x, y)) x = Math.max(padX, tr.x - 36);
        const vx = lane.dir * (lane.speed + (Math.random() - 0.5) * 12);
        items.push(createFieldItem(rareMat, false, x, y, vx));
      }
    }

    // 2. Near & Mid Layers: 6 Hurda Devre + 3 Hurda Enkaz (ZERO Titanyum!), kept above bottom-right tracker!
    const safeTop = deepLineY + 28;
    const hardBottomLimit = Math.min(hook.originY - 78, tr.y - 24);
    const safeBottom = Math.max(safeTop + 62, hardBottomLimit);
    const safeSpan = safeBottom - safeTop;

    const midLanes = [
      { y: safeTop + safeSpan * 0.10, speed: 90, dir: 1, items: [['circuit', false], ['spaceScrap', true], ['circuit', false]] },
      { y: safeTop + safeSpan * 0.50, speed: 78, dir: -1, items: [['circuit', false], ['circuit', false], ['spaceScrap', true]] },
      { y: safeTop + safeSpan * 0.90, speed: 68, dir: 1, items: [['circuit', false], ['spaceScrap', true], ['circuit', false]] }
    ];

    for (const lane of midLanes) {
      const count = lane.items.length;
      const b = coneBoundsX(lane.y);
      const span = Math.max(120, b.maxX - b.minX);
      const seg = span / count;
      lane.items.forEach(([defId, isJunk], i) => {
        let x = b.minX + i * seg + seg * (0.16 + Math.random() * 0.68);
        const y = Math.min(hardBottomLimit, lane.y + (Math.random() - 0.5) * 6);
        if (!isPointInSafeSpawnArea(x, y)) x = Math.max(padX, tr.x - 36);
        const vx = lane.dir * (lane.speed + (Math.random() - 0.5) * 10);
        items.push(createFieldItem(defId, isJunk, x, y, vx));
      });
    }

    // 2b. Encrusted Asteroids / Geodes (2–4 drifting geodes across orbit lanes)
    const orbitGeodeCount = 2 + Math.floor(Math.random() * 3);
    const orbitGeodeBands = [
      { y: highBot + 10, dir: 1, speed: 62 },
      { y: safeTop + safeSpan * 0.28, dir: -1, speed: 66 },
      { y: safeTop + safeSpan * 0.68, dir: 1, speed: 58 },
      { y: highTop + 12, dir: -1, speed: 68 }
    ];
    for (let g = 0; g < orbitGeodeCount; g++) {
      const band = orbitGeodeBands[g % orbitGeodeBands.length];
      const gy = Math.max(padY + 12, Math.min(hardBottomLimit, band.y));
      const b = coneBoundsX(gy);
      const span = Math.max(120, b.maxX - b.minX);
      let gx = b.minX + ((g + 0.35 + Math.random() * 0.3) / orbitGeodeCount) * span;
      if (!isPointInSafeSpawnArea(gx, gy)) gx = Math.max(padX, tr.x - 42);
      items.push(createEncrustedAsteroid(gx, gy, band.dir * (band.speed + (Math.random() - 0.5) * 8)));
    }

    // 3. Planet 3 (Aegis-7): 3 Faster Drifting EMP Mines patrolling directly along/adjacent to Quantum Core lanes!
    if (planet.mines) {
      const empLanes = [
        { y: highTop, vx: -94 },
        { y: highBot, vx: 102 },
        { y: safeTop + safeSpan * 0.14, vx: -92 }
      ];
      empLanes.forEach((el, idx) => {
        const b = coneBoundsX(el.y);
        const x = b.minX + ((idx + 0.45) / empLanes.length) * Math.max(140, b.maxX - b.minX);
        mines.push({
          uid: nextItemUid++,
          type: 'emp',
          x,
          y: Math.min(hardBottomLimit, el.y),
          vx: el.vx,
          radius: Math.max(11, Math.round(21 * entityScale)),
          blastRadius: Math.max(66, Math.round(120 * entityScale)),
          pulse: Math.random() * Math.PI * 2,
          sonarRevealTimer: 0,
          sonarMarkedTimer: 0
        });
      });
    }
  }

  function spawnAmbientParticles() {
    ambientParticles = [];
    if (!planet.hazard) return;
    const count = effectivePerfMode ? 18 : 42;
    for (let i = 0; i < count; i++) {
      if (phase === 'orbit') {
        ambientParticles.push({
          x: Math.random() * W,
          y: Math.random() * (H * planet.orbitHazardRatio),
          vx: 16 + Math.random() * 30,
          vy: 4 + Math.random() * 10,
          r: 1.2 + Math.random() * 2.2,
          alpha: 0.25 + Math.random() * 0.5
        });
      } else {
        const startY = H * planet.coreHazardRatio;
        ambientParticles.push({
          x: Math.random() * W,
          y: startY + Math.random() * (H - startY),
          vx: (Math.random() - 0.5) * 14,
          vy: -(16 + Math.random() * 32),
          r: 1.5 + Math.random() * 2.6,
          alpha: 0.3 + Math.random() * 0.55
        });
      }
    }
  }

  function initGlobalStormStreaks() {
    globalStorm.streaks = [];
    if (!planet || !planet.storms) return;
    const count = effectivePerfMode ? 14 : 28;
    for (let i = 0; i < count; i++) {
      globalStorm.streaks.push({
        x: Math.random() * W,
        y: Math.random() * H,
        len: (20 + Math.random() * 34) * entityScale,
        speedMult: 0.75 + Math.random() * 0.55,
        alpha: 0.14 + Math.random() * 0.22
      });
    }
  }

  function initGlobalStorm() {
    if (!planet || !planet.storms) {
      globalStorm.active = false;
      globalStorm.streaks = [];
      return;
    }
    const startDir = Math.floor(Math.random() * STORM_DIRECTIONS.length);
    const startLvl = Math.random() < 0.55 ? 1 : 2;
    const d = STORM_DIRECTIONS[startDir];
    const cfg = STORM_LEVELS[startLvl];

    globalStorm.active = true;
    globalStorm.dirIndex = startDir;
    globalStorm.nextDirIndex = startDir;
    globalStorm.level = startLvl;
    globalStorm.nextLevel = startLvl;
    globalStorm.angle = d.angle;
    globalStorm.dx = d.dx;
    globalStorm.dy = d.dy;
    globalStorm.force = cfg.force;
    globalStorm.maxDrift = cfg.maxDrift;
    globalStorm.streakSpeed = cfg.streakSpeed;
    globalStorm.fromDx = d.dx;
    globalStorm.fromDy = d.dy;
    globalStorm.fromForce = cfg.force;
    globalStorm.fromMaxDrift = cfg.maxDrift;
    globalStorm.fromStreakSpeed = cfg.streakSpeed;
    globalStorm.holdTimer = 6.2 + Math.random() * 2.4;
    globalStorm.transitionTimer = 0;
    globalStorm.transitionDuration = 1.5;
    globalStorm.isTransitioning = false;
    initGlobalStormStreaks();
  }

  function initUmbraEnvironment(state) {
    sonarWaves = [];
    geysers = [];
    geyserTimer = 3.8;
    initGlobalStorm();

    const sonarLvl = getEquippedSonarLevel(state);
    if (sonarLvl >= 1) {
      sonarCooldown = 0.5;
      sonarAutoTimer = 0.85;
    } else {
      sonarCooldown = 0;
      sonarAutoTimer = 0;
    }
  }

  // Modular Hook Attachment: Sonar Module (Auto-Pulse + Manual F / HUD Button)
  function triggerSonar(isAuto = false) {
    if (!running || paused || qte.active || zoneCleared) return false;
    const state = getState ? getState() : null;
    const cfg = getSonarCfg(state);
    if (!cfg) return false;
    if (sonarCooldown > 0) return false;

    sonarCooldown = cfg.cooldown;
    sonarAutoTimer = cfg.cooldown + 1.4;
    sonarWaves.push({
      x: hook.originX,
      y: hook.originY,
      r: 16,
      maxR: cfg.range,
      speed: 680,
      revealDuration: cfg.revealDuration,
      markMines: !!cfg.markMines,
      level: cfg.level
    });

    if (window.SoundFX && typeof window.SoundFX.sonarPing === 'function') {
      window.SoundFX.sonarPing(cfg.level);
    }
    if (!isAuto) {
      triggerHaptic(12);
      setBanner(T('cv_sonar_ping', { lvl: cfg.level, sec: cfg.revealDuration.toFixed(1) }), '#2dd4bf', 2.0);
    }
    if (callbacks.onMissionUpdate) callbacks.onMissionUpdate(getMissionSnapshot());
    return true;
  }

  function fireHook() {
    if (hook.state !== 'swinging' || qte.active || zoneCleared || paused) return;
    hook.state = 'extending';
    hook.caughtItems = [];
    hook.hazardSlowed = false;
    hook.windOffsetX = 0;
    hook.windOffsetY = 0;
    hook.magneticBoostMult = 1.0;

    rigRecoil = 1.0;
    rigRecoilAngle = hook.angle;
    screenShake = Math.max(screenShake, 2.6);

    if (overchargedShots > 0) {
      overchargedShots -= 1;
      hook.isOverchargedShot = true;
      window.SoundFX.launchHook(true);
      addFloatingText(hook.originX, phase === 'core' ? hook.originY + 26 : hook.originY - 26, T('cv_overcharge_float'), '#f59e0b', 14);
    } else {
      hook.isOverchargedShot = false;
      window.SoundFX.launchHook(false);
    }
  }

  // 3-Level Active Ability Q: Zaman Bükücü
  function triggerTimeWarp() {
    if (!running || qte.active || zoneCleared || paused) return false;
    const state = getState();
    const cfg = getTimeWarpCfg(state);
    if (!cfg) {
      setBanner(T('cv_tw_locked'), '#94a3b8', 1.8);
      return false;
    }
    if (energy < cfg.energyCost) {
      setBanner(T('cv_tw_low', { lvl: cfg.level, cost: cfg.energyCost }), '#f43f5e', 1.8);
      return false;
    }

    energy = Math.max(0, energy - cfg.energyCost);
    timeWarpTimer = cfg.duration;
    window.SoundFX.timeWarp();
    triggerHaptic(18);
    pulseWaves.push({
      x: W / 2,
      y: H / 2,
      r: 20,
      maxR: Math.max(W, H) * 0.62,
      color: '#a855f7',
      life: 0.6,
      maxLife: 0.6
    });
    const slowPct = phase === 'orbit'
      ? Math.round((1 - cfg.orbitSlowMult) * 100)
      : Math.round((1 - cfg.coreSwingMult) * 100);
    setBanner(
      phase === 'orbit'
        ? T('cv_tw_orbit', { lvl: cfg.level, sec: cfg.duration.toFixed(1), pct: slowPct })
        : T('cv_tw_core', { lvl: cfg.level, sec: cfg.duration.toFixed(1), pct: slowPct }),
      '#2dd4bf',
      2.6
    );
    if (callbacks.onMissionUpdate) callbacks.onMissionUpdate(getMissionSnapshot());
    return true;
  }

  // 3-Level Active Ability E: Manyetik Darbe (Metallic items & scrap only; never crystals!)
  function triggerMagneticPulse() {
    if (!running || qte.active || zoneCleared || paused) return false;
    const state = getState();
    const cfg = getMagneticPulseCfg(state);
    if (!cfg) {
      setBanner(T('cv_mp_locked'), '#94a3b8', 1.8);
      return false;
    }
    if (hook.state !== 'extending' && hook.state !== 'retracting') {
      setBanner(T('cv_mp_air'), '#38bdf8', 1.8);
      return false;
    }
    if (energy < cfg.energyCost) {
      setBanner(T('cv_mp_low', { lvl: cfg.level, cost: cfg.energyCost }), '#f43f5e', 1.8);
      return false;
    }

    energy = Math.max(0, energy - cfg.energyCost);
    const tip = getHookTip();
    window.SoundFX.magneticPulse();
    triggerHaptic(18);
    hook.magneticBoostMult = Math.max(hook.magneticBoostMult || 1.0, cfg.retractBoost || 1.15);

    pulseWaves.push({
      x: tip.x,
      y: tip.y,
      r: 14,
      maxR: cfg.radius,
      color: '#38bdf8',
      life: 0.48,
      maxLife: 0.48
    });

    // Lv.2-3 Magnetic Pulse: auto-snatch 1 nearby valuable metallic item if claw has free capacity!
    const capacity = state.upgrades.multiGrab || 1;
    let snatchedCount = 0;
    const maxSnatch = cfg.autoSnatchExtra || 0;
    if (maxSnatch > 0 && hook.caughtItems.length < capacity) {
      let bestIdx = -1;
      let bestScore = -Infinity;
      const snatchR = cfg.radius * 0.58;
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (!it.metal || it.isGeode) continue;
        const d = Math.hypot(tip.x - it.x, tip.y - it.y);
        if (d <= snatchR) {
          const sc = (it.isJunk ? 5 : (it.isRare ? 95 : 55)) - d * 0.12;
          if (sc > bestScore) { bestScore = sc; bestIdx = i; }
        }
      }
      if (bestIdx >= 0) {
        const snatched = items.splice(bestIdx, 1)[0];
        if (snatched.shiningTimer > 0) { snatched.yieldMultiplier = 2; snatched.wasShiningCatch = true; snatched.shiningTimer = 0; }
        if (snatched.superheatedTimer > 0) { snatched.wasSuperheatedCatch = true; snatched.weight = +(snatched.weight * 1.25).toFixed(2); snatched.superheatedTimer = 0; }
        if (!snatched.isJunk && (cfg.bonusYieldChance || 0) > 0 && Math.random() < cfg.bonusYieldChance) {
          snatched.yieldMultiplier = (snatched.yieldMultiplier || 1) + 1;
        }
        hook.caughtItems.push(snatched);
        snatchedCount++;
        magnetArcs.push({ x1: tip.x, y1: tip.y, x2: snatched.x, y2: snatched.y, life: 0.35, maxLife: 0.35 });
        spawnImpactSparks(snatched.x, snatched.y, '#38bdf8');
        addFloatingText(snatched.x, snatched.y - 16, `+${snatched.yieldMultiplier || 1} ${itemLabel(snatched)}`, '#38bdf8', 15);
        if (hook.caughtItems.length >= capacity) {
          hook.state = 'retracting';
        }
      }
    }

    let pulledCount = snatchedCount;
    for (const it of items) {
      if (!it.metal) continue;
      const dx = tip.x - it.x;
      const dy = tip.y - it.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 8 && dist <= cfg.radius + 18) {
        const strength = cfg.pullStrength * (1 - dist / (cfg.radius + 110));
        it.magVx += (dx / dist) * strength;
        it.magVy += (dy / dist) * strength;
        if (!it.isJunk && !it.magBonused && (cfg.bonusYieldChance || 0) > 0 && Math.random() < cfg.bonusYieldChance) {
          it.magBonused = true;
          it.yieldMultiplier = (it.yieldMultiplier || 1) + 1;
        }
        pulledCount++;
        magnetArcs.push({
          x1: tip.x,
          y1: tip.y,
          x2: it.x,
          y2: it.y,
          life: 0.30,
          maxLife: 0.30
        });
        spawnParticles(it.x, it.y, '#38bdf8', 7, 90);
      }
    }

    setBanner(
      pulledCount > 0
        ? T('cv_mp_hit', { lvl: cfg.level, count: pulledCount })
        : T('cv_mp_miss', { lvl: cfg.level }),
      '#2dd4bf',
      2.0
    );
    if (callbacks.onMissionUpdate) callbacks.onMissionUpdate(getMissionSnapshot());
    return true;
  }

  function getHookTip() {
    return {
      x: hook.originX + Math.cos(hook.angle) * hook.length + (hook.windOffsetX || 0),
      y: hook.originY + Math.sin(hook.angle) * hook.length + (hook.windOffsetY || 0)
    };
  }

  function spawnParticles(x, y, color, count = 14, speed = 150) {
    const actualCount = effectivePerfMode ? Math.max(2, Math.round(count * 0.42)) : count;
    const maxTotal = effectivePerfMode ? 48 : 160;
    for (let i = 0; i < actualCount; i++) {
      if (fxParticles.length >= maxTotal) break;
      const a = Math.random() * Math.PI * 2;
      const sp = (0.3 + Math.random() * 0.85) * speed;
      fxParticles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        r: 2 + Math.random() * 3.4,
        color,
        life: 0.42 + Math.random() * 0.42,
        maxLife: 0.84
      });
    }
  }

  function spawnImpactSparks(x, y, accentColor) {
    spawnParticles(x, y, accentColor, 14, 175);
    spawnParticles(x, y, '#ffffff', 6, 140);
    const streakCount = effectivePerfMode ? 4 : 10;
    for (let i = 0; i < streakCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 180 + Math.random() * 210;
      sparkStreaks.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        color: i % 2 === 0 ? '#fef08a' : accentColor,
        life: 0.18 + Math.random() * 0.14,
        maxLife: 0.32
      });
    }
  }

  function addFloatingText(x, y, text, color = '#f8fafc', size = 15) {
    floatingTexts.push({
      x,
      y,
      text,
      color,
      size,
      life: 1.35,
      maxLife: 1.35
    });
  }

  function setBanner(text, color = '#38bdf8', duration = 2.6) {
    statusBanner = { text, color, timer: duration };
  }

  // Handle Aegis-7 Plasma & EMP Mine Collision with Patlama Kalkanı Sv.1–3!
  function handleMineHit(mine) {
    const state = getState();
    const shieldLvl = state.upgrades.blastShield || 0;
    pendingMinesHit += 1;

    // Level 3 Blast Shield: 1x Energy Armor completely absorbs the mine strike!
    if (blastShieldArmor > 0) {
      blastShieldArmor -= 1;
      window.SoundFX.shieldAbsorb();
      triggerHaptic(22);
      pulseWaves.push({
        x: mine.x,
        y: mine.y,
        r: 14,
        maxR: 110,
        color: '#2dd4bf',
        life: 0.45,
        maxLife: 0.45
      });
      spawnParticles(mine.x, mine.y, '#2dd4bf', 20, 180);
      addFloatingText(mine.x, mine.y - 16, T('cv_armor_float'), '#2dd4bf', 15);
      setBanner(T('cv_armor_banner'), '#2dd4bf', 2.8);
      return;
    }

    if (mine.type === 'plasma') {
      // Plasma Mine detonation in Aegis-7 Core
      window.SoundFX.mineExplosion('plasma');
      triggerHaptic([35, 25, 50]);
      screenShake = 14;
      pulseWaves.push({
        x: mine.x,
        y: mine.y,
        r: 16,
        maxR: mine.blastRadius,
        color: '#f97316',
        life: 0.45,
        maxLife: 0.45
      });
      spawnImpactSparks(mine.x, mine.y, '#fb923c');
      spawnParticles(mine.x, mine.y, '#f43f5e', 24, 240);

      // Destroy nearby worthless slag rocks inside plasma blast radius!
      let rocksDestroyed = 0;
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        if (it.isJunk && Math.hypot(it.x - mine.x, it.y - mine.y) <= mine.blastRadius) {
          spawnParticles(it.x, it.y, '#78716c', 12, 160);
          items.splice(i, 1);
          rocksDestroyed++;
        }
      }
      if (rocksDestroyed > 0) {
        addFloatingText(mine.x, mine.y + 22, T('cv_rocks_destroyed', { count: rocksDestroyed }), '#fdba74', 13);
      }

      // Drop any currently held cargo
      if (hook.caughtItems.length > 0) {
        for (const lost of hook.caughtItems) {
          spawnParticles(mine.x, mine.y, lost.color, 10, 160);
        }
        hook.caughtItems = [];
      }

      if (shieldLvl >= 2) {
        // Blast Shield Sv.2 (Darbe Sönümleyici): Hook does NOT break (no QTE) — only drops cargo & short knockback retract!
        hook.state = 'retracting';
        hook.length = Math.max(hook.baseLength, hook.length - 32);
        addFloatingText(mine.x, mine.y - 18, T('cv_shield2_float'), '#f59e0b', 15);
        setBanner(T('cv_shield2_banner', { lvl: shieldLvl }), '#f59e0b', 2.8);
      } else {
        // Sv.0–1: Hook breaks -> QTE Repair!
        triggerHookBreak(mine.x, mine.y, 'plasma');
      }
    } else {
      // Drifting EMP Mine in Aegis-7 Orbit
      window.SoundFX.mineExplosion('emp');
      triggerHaptic([30, 25, 40]);
      screenShake = 11;
      pulseWaves.push({
        x: mine.x,
        y: mine.y,
        r: 14,
        maxR: mine.blastRadius,
        color: '#2dd4bf',
        life: 0.45,
        maxLife: 0.45
      });
      spawnImpactSparks(mine.x, mine.y, '#2dd4bf');
      spawnParticles(mine.x, mine.y, '#ef4444', 18, 210);

      // Drop carried cargo & retract
      if (hook.caughtItems.length > 0) {
        for (const lost of hook.caughtItems) {
          spawnParticles(mine.x, mine.y, lost.color, 10, 150);
        }
        hook.caughtItems = [];
      }
      hook.state = 'retracting';

      if (shieldLvl >= 1) {
        // Blast Shield Sv.1+ (EMP Bastırıcı): Reduces EMP energy loss by 50%!
        energy = Math.max(0, energy * 0.5);
        addFloatingText(mine.x, mine.y - 18, T('cv_emp_half_float'), '#2dd4bf', 15);
        setBanner(T('cv_emp_half_banner', { lvl: shieldLvl }), '#2dd4bf', 2.8);
      } else {
        // Sv.0: Drains Energy Bar to 0!
        energy = 0;
        addFloatingText(mine.x, mine.y - 18, T('cv_emp_zero_float'), '#ef4444', 15);
        setBanner(T('cv_emp_zero_banner'), '#ef4444', 3.0);
      }
    }
  }

  function triggerHookBreak(hx, hy, hazardType) {
    if (getEffectiveKits() > 0) {
      pendingKitsUsed += 1;
      if (callbacks.onInventoryChanged) callbacks.onInventoryChanged();

      window.SoundFX.emergencyKitSave();
      triggerHaptic(24);
      spawnParticles(hx, hy, '#4ade80', 26, 200);
      spawnParticles(hx, hy, '#ffffff', 10, 140);
      addFloatingText(hx, hy, T('cv_kit_float'), '#2dd4bf', 16);
      setBanner(T('cv_kit_banner'), '#2dd4bf', 3.2);

      hook.state = 'swinging';
      hook.length = hook.baseLength;
      hook.caughtItems = [];
      hook.hazardLevel = 0;
      hook.hazardSlowed = false;
      hook.inHazardZone = false;
      hook.isOverchargedShot = false;
      hook.windOffsetX = 0;
      hook.windOffsetY = 0;
      return;
    }

    hook.state = 'broken';
    if (hazardType !== 'plasma') hook.hazardLevel = 100;
    timerPaused = true;
    screenShake = 13;
    triggerHaptic([55, 30, 70]);

    const burstColor = hazardType === 'freeze' ? '#7dd3fc' : (hazardType === 'plasma' ? '#f43f5e' : '#fb923c');
    spawnImpactSparks(hx, hy, burstColor);
    spawnParticles(hx, hy, burstColor, 26, 240);
    if (hazardType !== 'plasma') window.SoundFX.hookBreak(hazardType);

    const eff = getEffectiveInventory();
    const half = window.GameData.REPAIR_COST_HALF;
    const full = window.GameData.REPAIR_COST_FULL;

    qte.active = true;
    qte.mode = 'aim';
    qte.cursor = 0.08;
    qte.dir = 1;
    qte.speed = 1.42;
    qte.greenStart = 0.37;
    qte.greenEnd = 0.63;
    qte.result = null;
    qte.hazardType = hazardType;
    qte.costPaid = null;
    qte.grantedOvercharge = false;
    qte.insufficientForHalf = (eff.titanium < half.titanium || eff.circuit < half.circuit);
    qte.insufficientForFull = (eff.titanium < full.titanium || eff.circuit < full.circuit);

    setBanner(
      hazardType === 'plasma'
        ? T('cv_break_plasma')
        : (hazardType === 'freeze' ? T('cv_break_freeze') : T('cv_break_melt')),
      '#ef4444',
      3.5
    );

    if (callbacks.onQTEUpdate) callbacks.onQTEUpdate({ ...qte });
  }

  function resolveQTE() {
    if (!qte.active || qte.mode !== 'aim') return;

    const state = getState();
    const eff = getEffectiveInventory();
    const success = qte.cursor >= qte.greenStart && qte.cursor <= qte.greenEnd;
    qte.result = success ? 'success' : 'fail';

    const targetCost = success
      ? window.GameData.REPAIR_COST_HALF
      : window.GameData.REPAIR_COST_FULL;

    let paidInFull = true;
    const paid = {};
    for (const [mat, qty] of Object.entries(targetCost)) {
      const avail = eff[mat] || 0;
      if (avail < qty) paidInFull = false;
      const deducted = Math.min(avail, qty);
      if (deducted > 0) {
        pendingSpent[mat] = (pendingSpent[mat] || 0) + deducted;
      }
      paid[mat] = deducted;
    }
    qte.costPaid = paid;

    let repairDur = success ? 1.0 : 3.0;
    if (!paidInFull) repairDur += 1.5;

    if (success) {
      pendingQteSuccesses += 1;
      triggerHaptic(20);
      if (paidInFull && state.abilities && state.abilities.overchargedQte) {
        overchargedShots = window.GameData.ABILITIES.overchargedQte.charges;
        qte.grantedOvercharge = true;
        setBanner(T('cv_qte_overcharge'), '#f59e0b', 2.8);
      } else if (!paidInFull) {
        setBanner(T('cv_qte_insuff', { sec: repairDur.toFixed(1) }), '#f59e0b', 3.0);
      } else {
        setBanner(T('cv_qte_ok'), '#2dd4bf', 2.2);
      }
      window.SoundFX.qteSuccess();
    } else {
      pendingQteFails += 1;
      triggerHaptic([40, 25, 40]);
      window.SoundFX.qteFail();
      setBanner(
        !paidInFull
          ? T('cv_qte_fail_insuff', { sec: repairDur.toFixed(1) })
          : T('cv_qte_fail'),
        '#ef4444',
        3.0
      );
    }

    qte.active = false;
    qte.mode = 'aim';
    timerPaused = false;

    hook.state = 'repairing';
    hook.length = hook.baseLength;
    hook.caughtItems = [];
    hook.hazardLevel = 0;
    hook.hazardSlowed = false;
    hook.inHazardZone = false;
    hook.isOverchargedShot = false;
    hook.windOffsetX = 0;
    hook.windOffsetY = 0;
    hook.repairDuration = repairDur;
    hook.repairRemaining = repairDur;
    hook.repairSuccess = success && paidInFull;

    if (callbacks.onQTEResolved) callbacks.onQTEResolved(success);
    if (callbacks.onInventoryChanged) callbacks.onInventoryChanged();
    if (callbacks.onQTEUpdate) callbacks.onQTEUpdate(null);
    if (callbacks.onMissionUpdate) callbacks.onMissionUpdate(getMissionSnapshot());
  }

  function finishRigRepair() {
    hook.state = 'swinging';
    hook.length = hook.baseLength;
    hook.repairRemaining = 0;
    hook.hazardLevel = 0;
    hook.hazardSlowed = false;
    hook.windOffsetX = 0;
    hook.windOffsetY = 0;
    hook.magneticBoostMult = 1.0;
    spawnParticles(hook.originX, hook.originY, '#4ade80', 10, 95);
    addFloatingText(
      hook.originX,
      phase === 'core' ? hook.originY + 54 : hook.originY - 36,
      T('cv_hook_ready'),
      '#4ade80',
      14
    );
  }

  function update(dt) {
    if (paused) return;

    elapsed += dt;
    if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 30);
    if (rigRecoil > 0) rigRecoil = Math.max(0, rigRecoil - dt * 7.2);
    if (statusBanner.timer > 0) statusBanner.timer = Math.max(0, statusBanner.timer - dt);

    for (let i = fxParticles.length - 1; i >= 0; i--) {
      const p = fxParticles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.95;
      p.vy *= 0.95;
      p.life -= dt;
      if (p.life <= 0) fxParticles.splice(i, 1);
    }
    for (let i = sparkStreaks.length - 1; i >= 0; i--) {
      const sp = sparkStreaks[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vx *= 0.92;
      sp.vy *= 0.92;
      sp.life -= dt;
      if (sp.life <= 0) sparkStreaks.splice(i, 1);
    }
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.y -= 38 * dt;
      ft.life -= dt;
      if (ft.life <= 0) floatingTexts.splice(i, 1);
    }
    for (let i = pulseWaves.length - 1; i >= 0; i--) {
      const w = pulseWaves[i];
      w.life -= dt;
      const t = 1 - Math.max(0, w.life / w.maxLife);
      w.r = 16 + (w.maxR - 16) * t;
      if (w.life <= 0) pulseWaves.splice(i, 1);
    }
    for (let i = magnetArcs.length - 1; i >= 0; i--) {
      magnetArcs[i].life -= dt;
      if (magnetArcs[i].life <= 0) magnetArcs.splice(i, 1);
    }
    for (let i = hookTrail.length - 1; i >= 0; i--) {
      hookTrail[i].life -= dt * 5.2;
      if (hookTrail[i].life <= 0) hookTrail.splice(i, 1);
    }

    if (qte.active) {
      if (qte.mode === 'aim') {
        qte.cursor += qte.dir * qte.speed * dt;
        if (qte.cursor >= 1) {
          qte.cursor = 1;
          qte.dir = -1;
        } else if (qte.cursor <= 0) {
          qte.cursor = 0;
          qte.dir = 1;
        }
      }
      if (callbacks.onQTEUpdate) callbacks.onQTEUpdate(qte.active ? { ...qte } : null);
      return;
    }

    if (zoneCleared) {
      if (callbacks.onMissionUpdate) callbacks.onMissionUpdate(getMissionSnapshot());
      return;
    }

    if (hitStopTimer > 0) {
      hitStopTimer = Math.max(0, hitStopTimer - dt);
      return;
    }

    const state = getState();
    const twCfg = getTimeWarpCfg(state);

    if (!timerPaused) {
      const timerSlowMult = (timeWarpTimer > 0 && twCfg && twCfg.timerSlowMult) ? twCfg.timerSlowMult : 1.0;
      timeRemaining -= dt * timerSlowMult;
      missionElapsed += dt;
      energy = Math.min(MAX_ENERGY, energy + ENERGY_REGEN_PER_SEC * dt);
      if (timeWarpTimer > 0) timeWarpTimer = Math.max(0, timeWarpTimer - dt);
      if (thermalMemoryTimer > 0) thermalMemoryTimer = Math.max(0, thermalMemoryTimer - dt);

      if (rareEventScheduled && !rareEventTriggered && missionElapsed >= rareEventTriggerTime) {
        triggerRareEvent();
      }

      if (timeRemaining <= 0) {
        timeRemaining = 0;
        if (callbacks.onMissionUpdate) callbacks.onMissionUpdate(getMissionSnapshot());
        stopMission(true);
        return;
      }
    }

    const orbitSpeedMult = (phase === 'orbit' && timeWarpTimer > 0 && twCfg) ? twCfg.orbitSlowMult : 1.0;
    const qHookBoost = (timeWarpTimer > 0 && twCfg && twCfg.hookBoostMult) ? twCfg.hookBoostMult : 1.0;

    // Sonar Module: cooldown, periodic auto-pulse & expanding radar wave detection
    const sonarCfg = getSonarCfg(state);
    if (sonarCfg) {
      if (sonarCooldown > 0) sonarCooldown = Math.max(0, sonarCooldown - dt);
      if (sonarAutoTimer > 0) sonarAutoTimer = Math.max(0, sonarAutoTimer - dt);
      if (sonarAutoTimer <= 0 && sonarCooldown <= 0) {
        triggerSonar(true);
      }
    }
    for (let i = sonarWaves.length - 1; i >= 0; i--) {
      const sw = sonarWaves[i];
      sw.r += sw.speed * dt;
      for (const it of items) {
        const d = Math.hypot(it.x - sw.x, it.y - sw.y);
        if (d <= sw.r + it.radius && d >= sw.r - 48) {
          it.sonarRevealTimer = Math.max(it.sonarRevealTimer || 0, sw.revealDuration);
        }
      }
      for (const m of mines) {
        const d = Math.hypot(m.x - sw.x, m.y - sw.y);
        if (d <= sw.r + m.radius && d >= sw.r - 48) {
          m.sonarRevealTimer = Math.max(m.sonarRevealTimer || 0, sw.revealDuration);
          if (sw.markMines) {
            m.sonarMarkedTimer = Math.max(m.sonarMarkedTimer || 0, sw.revealDuration);
          }
        }
      }
      if (sw.r >= sw.maxR) {
        sonarWaves.splice(i, 1);
      }
    }

    // Umbra-9 Global 8-Direction & 3-Intensity Storm System (smooth 1.5s vector transitions every 6-9s)
    if (planet.storms && globalStorm.active) {
      if (globalStorm.isTransitioning) {
        globalStorm.transitionTimer += dt;
        const rawT = Math.min(1, globalStorm.transitionTimer / globalStorm.transitionDuration);
        // Smoothstep easing for gradual vector shift
        const t = rawT * rawT * (3 - 2 * rawT);
        const targetDir = STORM_DIRECTIONS[globalStorm.nextDirIndex];
        const targetCfg = STORM_LEVELS[globalStorm.nextLevel];
        const ix = globalStorm.fromDx + (targetDir.dx - globalStorm.fromDx) * t;
        const iy = globalStorm.fromDy + (targetDir.dy - globalStorm.fromDy) * t;
        const mag = Math.hypot(ix, iy);
        if (mag > 0.05) {
          globalStorm.dx = ix / mag;
          globalStorm.dy = iy / mag;
          globalStorm.angle = Math.atan2(globalStorm.dy, globalStorm.dx);
        } else {
          globalStorm.dx = targetDir.dx;
          globalStorm.dy = targetDir.dy;
          globalStorm.angle = targetDir.angle;
        }
        globalStorm.force = globalStorm.fromForce + (targetCfg.force - globalStorm.fromForce) * t;
        globalStorm.maxDrift = globalStorm.fromMaxDrift + (targetCfg.maxDrift - globalStorm.fromMaxDrift) * t;
        globalStorm.streakSpeed = globalStorm.fromStreakSpeed + (targetCfg.streakSpeed - globalStorm.fromStreakSpeed) * t;

        if (rawT >= 1) {
          globalStorm.dirIndex = globalStorm.nextDirIndex;
          globalStorm.level = globalStorm.nextLevel;
          globalStorm.dx = targetDir.dx;
          globalStorm.dy = targetDir.dy;
          globalStorm.angle = targetDir.angle;
          globalStorm.force = targetCfg.force;
          globalStorm.maxDrift = targetCfg.maxDrift;
          globalStorm.streakSpeed = targetCfg.streakSpeed;
          globalStorm.isTransitioning = false;
          globalStorm.holdTimer = 6.0 + Math.random() * 2.8;
        }
      } else {
        globalStorm.holdTimer -= dt;
        if (globalStorm.holdTimer <= 0) {
          // Pick a different direction among the 8 compass points + new intensity level (1..3)
          let nextDir = Math.floor(Math.random() * STORM_DIRECTIONS.length);
          if (nextDir === globalStorm.dirIndex) {
            nextDir = (nextDir + 1 + Math.floor(Math.random() * 6)) % STORM_DIRECTIONS.length;
          }
          const roll = Math.random();
          const nextLvl = roll < 0.34 ? 1 : (roll < 0.72 ? 2 : 3);
          globalStorm.nextDirIndex = nextDir;
          globalStorm.nextLevel = nextLvl;
          globalStorm.fromDx = globalStorm.dx;
          globalStorm.fromDy = globalStorm.dy;
          globalStorm.fromForce = globalStorm.force;
          globalStorm.fromMaxDrift = globalStorm.maxDrift;
          globalStorm.fromStreakSpeed = globalStorm.streakSpeed;
          globalStorm.transitionTimer = 0;
          globalStorm.isTransitioning = true;
        }
      }

      // Move full-field ambient storm wind streaks along current 2D storm vector
      const pad = 48;
      for (const st of globalStorm.streaks) {
        const spd = globalStorm.streakSpeed * st.speedMult;
        st.x += globalStorm.dx * spd * dt;
        st.y += globalStorm.dy * spd * dt;
        if (st.x > W + pad) st.x = -pad;
        else if (st.x < -pad) st.x = W + pad;
        if (st.y > H + pad) st.y = -pad;
        else if (st.y < -pad) st.y = H + pad;
      }
    }

    // Umbra-9 Tidal Geysers (Core stage): warning -> plasma eruption -> launch & superheat ores (+1 bonus)
    if (planet.geysers && phase === 'core') {
      geyserTimer -= dt;
      if (geyserTimer <= 0) {
        geyserTimer = 6.0 + Math.random() * 1.8;
        const pad = Math.max(76, W * 0.14);
        const candidates = items.filter(it => !it.isJunk && it.x >= pad && it.x <= W - pad);
        let gx;
        if (candidates.length > 0 && Math.random() < 0.68) {
          const pick = candidates[Math.floor(Math.random() * candidates.length)];
          gx = Math.max(pad, Math.min(W - pad, pick.x + (Math.random() - 0.5) * 28));
        } else {
          gx = pad + Math.random() * Math.max(40, W - pad * 2);
        }
        geysers.push({
          uid: nextItemUid++,
          x: gx,
          width: Math.round(78 * entityScale),
          state: 'warning',
          timer: 1.5,
          maxTimer: 1.5
        });
        if (window.SoundFX && typeof window.SoundFX.geyserWarn === 'function') {
          window.SoundFX.geyserWarn();
        }
        addFloatingText(gx, H - 34, T('cv_geyser_warn'), '#fb923c', 13);
      }

      for (let i = geysers.length - 1; i >= 0; i--) {
        const g = geysers[i];
        g.timer -= dt;
        if (g.state === 'warning' && g.timer <= 0) {
          g.state = 'erupting';
          g.timer = 1.6;
          g.maxTimer = 1.6;
          if (window.SoundFX && typeof window.SoundFX.geyserErupt === 'function') {
            window.SoundFX.geyserErupt();
          }
          screenShake = Math.max(screenShake, 5.2);
          spawnParticles(g.x, H - 14, '#fb923c', 14, 210);
          spawnParticles(g.x, H - 14, '#38bdf8', 8, 190);
        } else if (g.state === 'erupting') {
          if (!effectivePerfMode && Math.random() < 0.45) {
            spawnParticles(g.x + (Math.random() - 0.5) * g.width * 0.6, H - 12, '#fb923c', 1, 160);
          }
          for (const it of items) {
            if (it.isJunk) continue;
            if (Math.abs(it.x - g.x) <= g.width * 0.62 && it.lastGeyserUid !== g.uid) {
              it.lastGeyserUid = g.uid;
              // Controlled min-max random vertical impulse (mild 95 -> moderate 145 -> pronounced 195)
              it.geyserVy = -(95 + Math.random() * 100);
              it.superheatedTimer = 4.0;
              it.sonarRevealTimer = Math.max(it.sonarRevealTimer || 0, 4.0);
              spawnParticles(it.x, it.y, '#fb923c', 10, 145);
              addFloatingText(it.x, it.y - 18, T('cv_superheated_float'), '#fb923c', 14);
            }
          }
          if (g.timer <= 0) {
            geysers.splice(i, 1);
          }
        }
      }
    }

    if (planet.hazard) {
      for (const ap of ambientParticles) {
        ap.x += ap.vx * dt;
        ap.y += ap.vy * dt;
        if (phase === 'orbit') {
          if (ap.x > W + 10) ap.x = -10;
          if (ap.y > H * planet.orbitHazardRatio) ap.y = 4;
        } else {
          if (ap.y < H * planet.coreHazardRatio) {
            ap.y = H - 6;
            ap.x = Math.random() * W;
          }
        }
      }
    }

    // Move drifting EMP mines in Aegis-7 / Umbra-9 Orbit (Patlama Kalkanı Sv.1+: -20% EMP mine speed!)
    const empShieldSlow = (state.upgrades.blastShield || 0) >= 1 ? 0.80 : 1.0;
    for (const m of mines) {
      if (m.sonarRevealTimer > 0) m.sonarRevealTimer = Math.max(0, m.sonarRevealTimer - dt);
      if (m.sonarMarkedTimer > 0) m.sonarMarkedTimer = Math.max(0, m.sonarMarkedTimer - dt);
      if (m.type === 'emp') {
        m.x += m.vx * orbitSpeedMult * empShieldSlow * dt;
        if (m.vx > 0 && m.x > W + 45) m.x = -45;
        if (m.vx < 0 && m.x < -45) m.x = W + 45;
      }
    }

    // Move Orbit rare event: Fast Cargo Drone
    if (cargoDrone) {
      cargoDrone.x += cargoDrone.vx * orbitSpeedMult * dt;
      cargoDrone.bobPhase += dt * 5.2;
      cargoDrone.y += Math.sin(cargoDrone.bobPhase) * 14 * dt;
      if (Math.random() < 0.6) {
        spawnParticles(cargoDrone.x - Math.sign(cargoDrone.vx) * 20, cargoDrone.y, '#38bdf8', 1, 45);
      }
      if ((cargoDrone.vx > 0 && cargoDrone.x > W + 90) || (cargoDrone.vx < 0 && cargoDrone.x < -90)) {
        cargoDrone = null;
      }
    }

    for (const it of items) {
      if (it.shiningTimer > 0) {
        it.shiningTimer = Math.max(0, it.shiningTimer - dt);
      }
      if (it.revealPulse > 0) {
        it.revealPulse = Math.max(0, it.revealPulse - dt);
      }
      if (it.sonarRevealTimer > 0) {
        it.sonarRevealTimer = Math.max(0, it.sonarRevealTimer - dt);
      }
      if (it.superheatedTimer > 0) {
        it.superheatedTimer = Math.max(0, it.superheatedTimer - dt);
      }
      if (Math.abs(it.geyserVy || 0) > 1) {
        const minSafeY = hook.originY + Math.max(92, Math.round(108 * entityScale));
        const maxSafeY = H - Math.max(36, Math.round(44 * entityScale));
        it.y = Math.max(minSafeY, Math.min(maxSafeY, it.y + it.geyserVy * dt));
        it.geyserVy *= Math.pow(0.09, dt);
        if (phase === 'core' && !isWithinHookCone(it.x, it.y)) {
          const dy = Math.max(55, it.y - hook.originY);
          const maxDx = Math.tan(CONE_HALF_RAD - 0.06) * dy;
          it.x = Math.max(hook.originX - maxDx, Math.min(hook.originX + maxDx, it.x));
        }
      }
      if (phase === 'orbit') {
        it.x += it.vx * orbitSpeedMult * dt;
        it.rot += it.rotSpeed * orbitSpeedMult * dt;
        if (it.vx > 0 && it.x > W + 45) it.x = -45;
        if (it.vx < 0 && it.x < -45) it.x = W + 45;
      }
      if (Math.abs(it.magVx) > 1 || Math.abs(it.magVy) > 1) {
        it.x = Math.max(36, Math.min(W - 36, it.x + it.magVx * dt));
        const minY = phase === 'core' ? hook.originY + 50 : 36;
        const maxY = phase === 'core' ? H - 36 : hook.originY - 50;
        it.y = Math.max(minY, Math.min(maxY, it.y + it.magVy * dt));
        it.magVx *= Math.pow(0.03, dt);
        it.magVy *= Math.pow(0.03, dt);
      }
    }

    const capacity = state.upgrades.multiGrab || 1;
    const winchCfg = window.GameData.UPGRADES.winchMotor.levels[(state.upgrades.winchMotor || 1) - 1] || { speedMult: 1, weightFactor: 1.0 };
    const winchMult = winchCfg.speedMult || 1;
    const weightFactor = winchCfg.weightFactor ?? 1.0;
    // Constant speed scale tied strictly to Virtual World H (720) — identical at 50%, 100%, 200% zoom!
    const viewportSpeedScale = H / 640;

    const curTip = getHookTip();
    const hazardType = planet.hazard ? (phase === 'orbit' ? 'freeze' : 'melt') : null;
    const inZoneNow = planet.hazard
      ? (phase === 'orbit' ? curTip.y < H * planet.orbitHazardRatio : curTip.y > H * planet.coreHazardRatio)
      : false;
    let boundaryDragMult = 1.0;
    if (inZoneNow && hazardType) {
      const upgKey = hazardType === 'freeze' ? 'thermalCoating' : 'heatShield';
      const lvl = state.upgrades[upgKey] || 0;
      const lvlCfg = window.GameData.UPGRADES[upgKey].levels[lvl];
      if (!lvlCfg.removesBoundaryDrag && lvlCfg.fillMultiplier > 0) {
        boundaryDragMult = 0.82;
      }
    }

    // Hook motion
    if (hook.state === 'repairing') {
      hook.repairRemaining -= dt;
      if (hook.repairRemaining <= 0) {
        finishRigRepair();
      }
    } else if (hook.state === 'swinging') {
      const coreSwingMult = (phase === 'core' && timeWarpTimer > 0 && twCfg) ? twCfg.coreSwingMult : 1.0;
      hook.angle += hook.swingDir * hook.swingSpeed * coreSwingMult * dt;
      if (hook.angle >= hook.maxAngle) {
        hook.angle = hook.maxAngle;
        hook.swingDir = -1;
      } else if (hook.angle <= hook.minAngle) {
        hook.angle = hook.minAngle;
        hook.swingDir = 1;
      }
      hook.clawOpen = 0.45 + Math.sin(elapsed * 4) * 0.06;
    } else if (hook.state === 'extending') {
      const overchargeMult = hook.isOverchargedShot ? 1.40 : 1.0;
      hook.length += hook.launchSpeed * viewportSpeedScale * winchMult * overchargeMult * qHookBoost * boundaryDragMult * dt;
      hook.clawOpen += (0.82 - hook.clawOpen) * Math.min(1, dt * 16);

      // Umbra-9 Global 8-Direction Storm: curves & drifts the extending hook in 2D World Space
      if (planet.storms && globalStorm.active) {
        const f = globalStorm.force * entityScale;
        const maxR = globalStorm.maxDrift * entityScale;
        let nx = (hook.windOffsetX || 0) + globalStorm.dx * f * dt;
        let ny = (hook.windOffsetY || 0) + globalStorm.dy * f * dt;
        const mag = Math.hypot(nx, ny);
        if (mag > maxR && mag > 0) {
          nx = (nx / mag) * maxR;
          ny = (ny / mag) * maxR;
        }
        hook.windOffsetX = nx;
        hook.windOffsetY = ny;
      }

      const tip = getHookTip();
      hookTrail.push({ x: tip.x, y: tip.y, life: 1.0, overcharged: hook.isOverchargedShot });
      if (hookTrail.length > 14) hookTrail.shift();

      if (hook.isOverchargedShot && Math.random() < 0.65) {
        spawnParticles(tip.x, tip.y, '#f59e0b', 1, 65);
      }

      // Check Aegis-7 Mine Collisions first!
      const mineHitPad = Math.max(10, Math.round(17 * entityScale));
      const itemHitPad = Math.max(12, Math.round(20 * entityScale));
      let hitMine = false;
      for (let i = mines.length - 1; i >= 0; i--) {
        const m = mines[i];
        if (Math.hypot(tip.x - m.x, tip.y - m.y) <= m.radius + mineHitPad) {
          mines.splice(i, 1);
          handleMineHit(m);
          hitMine = true;
          break;
        }
      }

      if (!hitMine && hook.state === 'extending') {
        // Check Orbit Rare Event: Fast Cargo Drone
        if (cargoDrone && hook.caughtItems.length < capacity) {
          const dDist = Math.hypot(tip.x - cargoDrone.x, tip.y - cargoDrone.y);
          if (dDist <= cargoDrone.radius + itemHitPad + 2) {
            const caughtDrone = cargoDrone;
            cargoDrone = null;
            hook.caughtItems.push(caughtDrone);
            const count = hook.caughtItems.length;

            hitStopTimer = 0.042;
            screenShake = Math.max(screenShake, 8.5);
            triggerHaptic(22);
            spawnImpactSparks(caughtDrone.x, caughtDrone.y, '#facc15');
            window.SoundFX.grabItem(count, false);
            addFloatingText(caughtDrone.x, caughtDrone.y - 18, T('cv_drone_caught'), '#f59e0b', 16);

            if (count >= 3 && callbacks.onBadgeTrigger) {
              callbacks.onBadgeTrigger('triple_hunter');
            }
            if (hook.caughtItems.length >= capacity) {
              hook.state = 'retracting';
            }
          }
        }

        for (let i = items.length - 1; i >= 0; i--) {
          if (hook.caughtItems.length >= capacity) break;
          const it = items[i];
          const inDarkNow = isInDarknessZone(it.y);
          const litBySonar = (it.sonarRevealTimer || 0) > 0 || (it.superheatedTimer || 0) > 0;
          const darkAdjust = inDarkNow ? (litBySonar ? 4 : -10) : 0;
          const effectivePad = Math.max(4, itemHitPad + darkAdjust);
          const dist = Math.hypot(tip.x - it.x, tip.y - it.y);
          if (dist <= it.radius + effectivePad) {
            // Encrusted Asteroid (Geode) interaction: requires Drill Bit attachment!
            if (it.isGeode) {
              const drillLvl = getEquippedDrillLevel(state);
              if (drillLvl <= 0) {
                // Ricochet without Drill Bit!
                window.SoundFX.metallicRicochet();
                screenShake = Math.max(screenShake, 4.4);
                triggerHaptic(16);
                spawnImpactSparks(tip.x, tip.y, '#cbd5e1');
                addFloatingText(it.x, it.y - 16, T('cv_geode_float_ricochet'), '#f59e0b', 14);
                if (!geodeHintShown) {
                  geodeHintShown = true;
                  setBanner(T('cv_geode_arthur_tip'), '#2dd4bf', 4.2);
                } else {
                  setBanner(T('cv_geode_ricochet'), '#f59e0b', 2.4);
                }
                hook.length = Math.max(hook.baseLength, hook.length - 8);
                hook.state = 'retracting';
                break;
              }

              // Drill Bit equipped: shatter shell & reveal weighted ore (+1 bonus yield on rare!)
              items.splice(i, 1);
              const drillDef = window.GameData.HOOK_ATTACHMENTS && window.GameData.HOOK_ATTACHMENTS.drill;
              const drillCfg = (drillDef && drillDef.levels[Math.min(drillLvl, 3) - 1]) || { rareChance: 0.40, rareBonusYield: 1, instantGrabChance: 0.15 };
              const commonMatId = phase === 'orbit' ? 'circuit' : 'titanium';
              const rareMatId = phase === 'orbit' ? planet.orbitUnique : planet.coreUnique;
              const isRareDrop = Math.random() < drillCfg.rareChance;
              const revealedMatId = isRareDrop ? rareMatId : commonMatId;
              const revealed = createFieldItem(revealedMatId, false, it.x, it.y, phase === 'orbit' ? it.vx * 0.65 : 0);
              if (isRareDrop && drillCfg.rareBonusYield > 0) {
                revealed.yieldMultiplier = 1 + drillCfg.rareBonusYield;
              }
              const revealedLabel = itemLabel(revealed);
              const instantGrab = (
                drillCfg.instantGrabChance > 0 &&
                Math.random() < drillCfg.instantGrabChance &&
                hook.caughtItems.length < capacity
              );

              hitStopTimer = 0.038;
              screenShake = Math.max(screenShake, 7.2);
              triggerHaptic(22);
              window.SoundFX.geodeShatter(instantGrab);
              spawnParticles(it.x, it.y, '#525a66', 16, 195);
              spawnImpactSparks(it.x, it.y, revealed.color);
              pulseWaves.push({
                x: it.x,
                y: it.y,
                r: 12,
                maxR: Math.round(68 * entityScale),
                color: revealed.color,
                life: 0.36,
                maxLife: 0.36
              });

              if (instantGrab) {
                hook.caughtItems.push(revealed);
                addFloatingText(it.x, it.y - 18, T('cv_geode_instant', { mat: revealedLabel }), '#fbbf24', 15);
                setBanner(T('cv_geode_instant', { mat: revealedLabel }), '#f59e0b', 2.6);
                if (hook.caughtItems.length >= 3 && callbacks.onBadgeTrigger) {
                  callbacks.onBadgeTrigger('triple_hunter');
                }
              } else {
                revealed.revealPulse = 1.6;
                items.push(revealed);
                addFloatingText(it.x, it.y - 16, T('cv_geode_float_cracked'), revealed.color, 15);
                setBanner(T('cv_geode_cracked', { mat: revealedLabel }), '#2dd4bf', 2.4);
              }
              hook.state = 'retracting';
              break;
            }

            items.splice(i, 1);
            if (it.shiningTimer > 0) {
              it.yieldMultiplier = 2;
              it.wasShiningCatch = true;
              it.shiningTimer = 0;
            }
            if (it.superheatedTimer > 0) {
              it.wasSuperheatedCatch = true;
              it.weight = +(it.weight * 1.25).toFixed(2);
              it.superheatedTimer = 0;
            }
            hook.caughtItems.push(it);
            const count = hook.caughtItems.length;

            hitStopTimer = 0.036;
            screenShake = Math.max(screenShake, it.wasShiningCatch ? 8.5 : (it.isRare ? 7.5 : 5.2));
            triggerHaptic(it.wasShiningCatch || it.isRare ? 20 : 12);
            spawnImpactSparks(it.x, it.y, it.wasShiningCatch ? '#fde047' : it.color);
            window.SoundFX.grabItem(count, it.isJunk);

            const label = itemLabel(it);
            if (it.isJunk) {
              addFloatingText(it.x, it.y - 14, `${label} (+20E)`, '#f59e0b', 14);
            } else if (it.wasShiningCatch) {
              addFloatingText(it.x, it.y - 16, T('cv_shining_caught', { mat: label }), '#fbbf24', 16);
            } else if (count === 1) {
              addFloatingText(it.x, it.y - 14, label, it.color, 14);
            } else if (count === 2) {
              addFloatingText(it.x, it.y - 16, T('cv_multi2', { mat: label }), '#2dd4bf', 15);
            } else {
              addFloatingText(it.x, it.y - 18, T('cv_multi3', { mat: label }), '#f59e0b', 16);
            }

            if (count >= 3 && callbacks.onBadgeTrigger) {
              callbacks.onBadgeTrigger('triple_hunter');
            }

            if (hook.caughtItems.length >= capacity) {
              hook.state = 'retracting';
              break;
            }
          }
        }
      }

      if (hook.state === 'extending') {
        const margin = 18;
        const maxCable = Math.hypot(W, H);
        if (tip.x <= margin || tip.x >= W - margin || tip.y <= margin || tip.y >= H - margin || hook.length > maxCable) {
          hook.state = 'retracting';
        }
      }
    } else if (hook.state === 'retracting') {
      hook.clawOpen += ((hook.caughtItems.length > 0 ? 0.06 : 0.24) - hook.clawOpen) * Math.min(1, dt * 18);

      const totalWeight = hook.caughtItems.reduce((sum, it) => sum + it.weight, 0);
      const effectiveWeight = totalWeight * weightFactor;
      const multiLoadDrag = hook.caughtItems.length >= 2 ? (hook.caughtItems.length - 1) * 0.14 : 0;
      const magBoost = hook.magneticBoostMult || 1.0;
      let retractSpeed = hook.caughtItems.length === 0
        ? hook.baseRetractSpeed * viewportSpeedScale * 1.18 * winchMult * qHookBoost
        : (hook.baseRetractSpeed * viewportSpeedScale * winchMult * qHookBoost * magBoost) / (1 + effectiveWeight * 0.72 + multiLoadDrag);

      retractSpeed *= boundaryDragMult;
      if (hook.hazardSlowed) {
        retractSpeed *= 0.30;
      }

      const prevCableSpan = Math.max(1, hook.length - hook.baseLength);
      hook.length -= retractSpeed * dt;
      const nextCableSpan = Math.max(0, hook.length - hook.baseLength);
      if (planet.storms && globalStorm.active && nextCableSpan > 26) {
        const pullF = globalStorm.force * 0.34 * entityScale;
        hook.windOffsetX = (hook.windOffsetX || 0) + globalStorm.dx * pullF * dt;
        hook.windOffsetY = (hook.windOffsetY || 0) + globalStorm.dy * pullF * dt;
      }
      if (Math.hypot(hook.windOffsetX || 0, hook.windOffsetY || 0) > 0.05) {
        const damp = Math.min(nextCableSpan / prevCableSpan, Math.pow(0.24, dt));
        hook.windOffsetX *= damp;
        hook.windOffsetY *= damp;
      } else {
        hook.windOffsetX = 0;
        hook.windOffsetY = 0;
      }

      // Drifting EMP mines in Orbit can also strike the hook while retracting!
      if (planet.mines && phase === 'orbit' && hook.length > hook.baseLength + 20) {
        const tip = getHookTip();
        for (let i = mines.length - 1; i >= 0; i--) {
          const m = mines[i];
          if (Math.hypot(tip.x - m.x, tip.y - m.y) <= m.radius + 16) {
            mines.splice(i, 1);
            handleMineHit(m);
            break;
          }
        }
      }

      if (hook.length <= hook.baseLength) {
        hook.length = hook.baseLength;
        if (hook.caughtItems.length > 0) {
          let matIndex = 0;
          let junkEnergyTotal = 0;

          for (const it of hook.caughtItems) {
            const label = itemLabel(it);
            if (it.isCargoDrone) {
              pendingCollected[it.matId] = (pendingCollected[it.matId] || 0) + 1;
              pendingTotalCollected += 1;
              energy = MAX_ENERGY;

              window.SoundFX.depositMaterial(true, matIndex);
              window.SoundFX.energyGain();
              spawnParticles(hook.originX, hook.originY, '#facc15', 22, 165);
              addFloatingText(
                hook.originX,
                hook.originY - 38 - matIndex * 22,
                T('cv_drone_deposit', { mat: label }),
                '#f59e0b',
                16
              );
              if (callbacks.onBadgeTrigger) callbacks.onBadgeTrigger('loot_hunter');
              matIndex++;
            } else if (it.isJunk) {
              junkEnergyTotal += (it.energyReward || 20);
            } else {
              const qty = (it.yieldMultiplier || 1) + (it.wasSuperheatedCatch ? 1 : 0);
              pendingCollected[it.matId] = (pendingCollected[it.matId] || 0) + qty;
              pendingTotalCollected += qty;

              window.SoundFX.depositMaterial(it.isRare || it.wasShiningCatch || it.wasSuperheatedCatch, matIndex);
              spawnParticles(
                hook.originX,
                hook.originY,
                it.wasSuperheatedCatch ? '#fb923c' : (it.wasShiningCatch ? '#fde047' : (it.isRare ? it.color : '#4ade80')),
                (it.wasShiningCatch || it.wasSuperheatedCatch) ? 20 : (it.isRare ? 16 : 10),
                145
              );
              const floatY = phase === 'core'
                ? hook.originY - 22 - matIndex * 22
                : hook.originY - 34 - matIndex * 22;
              const depositText = it.wasSuperheatedCatch
                ? T('cv_superheated_deposit', { qty, mat: label })
                : (it.wasShiningCatch ? T('cv_shining_deposit', { qty, mat: label }) : `+${qty} ${label}`);
              const depositColor = it.wasSuperheatedCatch
                ? '#fb923c'
                : (it.wasShiningCatch ? '#fde047' : (it.isRare ? it.color : '#4ade80'));
              addFloatingText(
                hook.originX + (matIndex - 0.5) * 14,
                floatY,
                depositText,
                depositColor,
                (it.isRare || it.wasShiningCatch || it.wasSuperheatedCatch) ? 17 : 15
              );
              if (it.wasShiningCatch && callbacks.onBadgeTrigger) {
                callbacks.onBadgeTrigger('loot_hunter');
              }
              matIndex++;
            }
          }

          if (junkEnergyTotal > 0) {
            energy = Math.min(MAX_ENERGY, energy + junkEnergyTotal);
            window.SoundFX.energyGain();
            spawnParticles(hook.originX, hook.originY, '#facc15', 14, 140);
            addFloatingText(
              hook.originX,
              phase === 'core' ? hook.originY + 42 : hook.originY - 56,
              T('cv_energy_gain', { qty: junkEnergyTotal }),
              '#facc15',
              15
            );
          }

          if (matIndex > 0) {
            if (callbacks.onInventoryChanged) callbacks.onInventoryChanged();
          }

          if (countRemainingCollectibles() === 0 && !clearedAnnounced) {
            clearedAnnounced = true;
            zoneCleared = true;
            timerPaused = true;
            window.SoundFX.shipBuildStage();
            if (callbacks.onBadgeTrigger) callbacks.onBadgeTrigger('full_clear');
            if (callbacks.onZoneCleared) {
              callbacks.onZoneCleared({
                phase,
                planetId: planet ? planet.id : 'aethel',
                collected: { ...pendingCollected },
                timeRemaining
              });
            }
          }
        }
        hook.caughtItems = [];
        hook.hazardSlowed = false;
        hook.isOverchargedShot = false;
        hook.windOffsetX = 0;
        hook.windOffsetY = 0;
        hook.magneticBoostMult = 1.0;
        hook.state = 'swinging';
      }
    }

    updateHazard(dt, state);

    if (callbacks.onMissionUpdate) callbacks.onMissionUpdate(getMissionSnapshot());
  }

  function updateHazard(dt, state) {
    if (!planet.hazard) {
      hook.hazardLevel = 0;
      hook.inHazardZone = false;
      return;
    }

    const tip = getHookTip();
    const hazardType = phase === 'orbit' ? 'freeze' : 'melt';
    const inZone = phase === 'orbit'
      ? tip.y < H * planet.orbitHazardRatio
      : tip.y > H * planet.coreHazardRatio;

    hook.inHazardZone = inZone;

    const upgradeKey = hazardType === 'freeze' ? 'thermalCoating' : 'heatShield';
    const lvl = state.upgrades[upgradeKey] || 0;
    const fillMult = window.GameData.UPGRADES[upgradeKey].levels[lvl].fillMultiplier;
    const memoryMult = thermalMemoryTimer > 0 ? 0.50 : 1.0;

    if (inZone && (hook.state === 'extending' || hook.state === 'retracting') && fillMult > 0) {
      const baseFillRate = 100;
      hook.hazardLevel = Math.min(100, hook.hazardLevel + baseFillRate * fillMult * memoryMult * dt);

      window.SoundFX.hazardAlarm(hazardType, hook.hazardLevel / 100);
      if (Math.random() < 0.5) {
        spawnParticles(tip.x, tip.y, hazardType === 'freeze' ? '#7dd3fc' : '#fb923c', 1, 55);
      }

      if (hook.hazardLevel >= 100) {
        if (hook.caughtItems.length > 0) {
          if (!hook.hazardSlowed) {
            hook.hazardSlowed = true;
            hook.state = 'retracting';
            screenShake = 6;
            triggerHaptic(24);
            window.SoundFX.stageOneSlow(hazardType);
            setBanner(
              hazardType === 'freeze' ? T('cv_stage1_freeze') : T('cv_stage1_melt'),
              '#facc15',
              3.0
            );
            addFloatingText(tip.x, tip.y, T('cv_heavy_slow'), '#facc15', 16);
          }
        } else {
          triggerHookBreak(tip.x, tip.y, hazardType);
        }
      }
    } else if (!inZone) {
      hook.hazardLevel = Math.max(0, hook.hazardLevel - 56 * dt);
      if (hook.hazardLevel <= 0 && hook.hazardSlowed) {
        hook.hazardSlowed = false;
        addFloatingText(tip.x, tip.y - 14, T('cv_speed_normal'), '#4ade80', 14);
      }
    }
  }

  function getMissionSnapshot() {
    const state = getState();
    const capacity = state.upgrades.multiGrab || 1;
    const hazardType = planet && planet.hazard ? (phase === 'orbit' ? 'freeze' : 'melt') : null;
    const protectionLvl = hazardType === 'freeze'
      ? state.upgrades.thermalCoating
      : (hazardType === 'melt' ? state.upgrades.heatShield : 0);

    const sonarCfg = getSonarCfg(state);
    const eqIds = getEquippedAttachmentsList(state);
    const equippedAttachments = eqIds.map(id => ({
      id,
      level: (state.attachments && state.attachments[id]) || 0
    })).filter(a => a.level >= 1);
    const activeStormDir = STORM_DIRECTIONS[globalStorm.dirIndex] || STORM_DIRECTIONS[2];
    const nextStormDir = STORM_DIRECTIONS[globalStorm.nextDirIndex] || activeStormDir;

    return {
      planetId: planet ? planet.id : 'aethel',
      planetName: planet ? planet.name : 'Aethel',
      planetMines: !!(planet && planet.mines),
      planetDarkness: !!(planet && planet.darkness),
      planetStorms: !!(planet && planet.storms),
      planetGeysers: !!(planet && planet.geysers),
      storm: (planet && planet.storms && globalStorm.active)
        ? {
          active: true,
          dirId: globalStorm.isTransitioning ? nextStormDir.id : activeStormDir.id,
          angleDeg: Math.round((globalStorm.angle * 180) / Math.PI),
          level: globalStorm.isTransitioning ? globalStorm.nextLevel : globalStorm.level,
          isTransitioning: globalStorm.isTransitioning
        }
        : null,
      phase,
      paused,
      timeRemaining,
      timerPaused: timerPaused || paused,
      hazardType,
      hazardLevel: hook.hazardLevel,
      hazardSlowed: hook.hazardSlowed,
      inHazardZone: hook.inHazardZone,
      protectionLevel: protectionLvl,
      blastShieldLevel: state.upgrades.blastShield || 0,
      blastShieldArmor,
      equippedAttachment: equippedAttachments[0] ? equippedAttachments[0].id : null,
      equippedAttachmentLevel: equippedAttachments[0] ? equippedAttachments[0].level : 0,
      equippedAttachments,
      sonarLevel: sonarCfg ? sonarCfg.level : 0,
      sonarCooldown,
      sonarMaxCooldown: sonarCfg ? sonarCfg.cooldown : 0,
      mineCount: mines.length,
      caughtCount: hook.caughtItems.length,
      capacity,
      hookState: hook.state,
      hookRepairRemaining: hook.state === 'repairing' ? hook.repairRemaining : 0,
      remainingItems: countRemainingCollectibles(),
      initialItemCount,
      earlyExitLockRemaining: Math.max(0, 15 - missionElapsed),
      zoneCleared,
      energy,
      maxEnergy: MAX_ENERGY,
      timeWarpTimer,
      timeWarpLevel: state.abilities.timeWarp || 0,
      magneticPulseLevel: state.abilities.magneticPulse || 0,
      thermalMemoryTimer,
      overchargedShots,
      emergencyKits: getEffectiveKits(),
      abilities: { ...(state.abilities || {}) },
      runCollected: { ...pendingCollected }
    };
  }

  // ==================== RENDERING (FULL-BLEED BG + VIRTUAL WORLD CAMERA) ====================

  function ensureStaticBgCache() {
    if (!bgCacheCanvas) {
      bgCacheCanvas = document.createElement('canvas');
      bgCacheCtx = bgCacheCanvas.getContext('2d');
    }
    const targetW = Math.max(1, Math.round(canvasCssW * activeDpr));
    const targetH = Math.max(1, Math.round(canvasCssH * activeDpr));
    if (!bgCacheValid || bgCacheCanvas.width !== targetW || bgCacheCanvas.height !== targetH) {
      bgCacheCanvas.width = targetW;
      bgCacheCanvas.height = targetH;
      bgCacheCtx.setTransform(activeDpr, 0, 0, activeDpr, 0, 0);
      bgCacheCtx.clearRect(0, 0, canvasCssW, canvasCssH);
      if (phase === 'core') {
        renderCoreBackgroundTo(bgCacheCtx);
      } else {
        renderOrbitBackgroundTo(bgCacheCtx);
      }
      bgCacheValid = true;
    }
  }

  function draw() {
    ctx.setTransform(activeDpr, 0, 0, activeDpr, 0, 0);
    ctx.save();
    const shakeAllowed = getSettingsSafe().screenShake !== false;
    if (shakeAllowed && screenShake > 0.2) {
      const sx = (Math.random() - 0.5) * screenShake * worldScale;
      const sy = (Math.random() - 0.5) * screenShake * worldScale;
      ctx.translate(sx, sy);
    }

    // 1. Full-bleed static background across entire CSS canvas (zero black letterboxing!)
    ensureStaticBgCache();
    ctx.drawImage(bgCacheCanvas, 0, 0, canvasCssW, canvasCssH);

    // Lightweight foreground star twinkle on high quality (off in performance mode)
    const horizonY = offsetY + hook.originY * worldScale;
    if (!effectivePerfMode && stars.length > 0) {
      const maxStarY = phase === 'core' ? horizonY - 8 : horizonY + 8;
      const limit = Math.min(18, stars.length);
      for (let i = 0; i < limit; i++) {
        const s = stars[i];
        const sy = s.ny * canvasCssH;
        if (sy > maxStarY) continue;
        const sx = s.nx * canvasCssW;
        const alpha = 0.25 + 0.5 * Math.sin(elapsed * s.speed + s.twinkle);
        ctx.fillStyle = `rgba(229,234,240,${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r + 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. Virtual World playfield transform (fixed 1280x720 landscape / 480x720 portrait)
    ctx.save();
    ctx.translate(offsetX, offsetY);
    ctx.scale(worldScale, worldScale);

    drawDepthAndHazardOverlays();
    drawGlobalStormStreaks();
    drawGeysers();
    drawPulseWavesAndArcs();
    if (planet && planet.darkness) {
      drawMines('hidden');
      drawFieldItems('hidden');
      drawDarknessVeil();
      drawMines('visible');
      drawFieldItems('visible');
    } else {
      drawMines('all');
      drawFieldItems('all');
    }
    drawSonarWaves();
    drawHookAndRig();
    drawParticlesAndTexts();
    drawCanvasBanner();

    ctx.restore();

    // 3. Full-viewport screen-space Time Warp vignette
    drawTimeWarpVignette();

    ctx.restore();
  }

  function drawTacticalGridTo(g) {
    g.save();
    const step = Math.max(28, 80 * worldScale);
    const startX = ((offsetX % step) + step) % step;
    const startY = ((offsetY % step) + step) % step;
    g.strokeStyle = 'rgba(45, 212, 191, 0.042)';
    g.lineWidth = 1;
    g.beginPath();
    for (let x = startX; x < canvasCssW; x += step) {
      g.moveTo(x, 0);
      g.lineTo(x, canvasCssH);
    }
    for (let y = startY; y < canvasCssH; y += step) {
      g.moveTo(0, y);
      g.lineTo(canvasCssW, y);
    }
    g.stroke();

    // Subtle crosshair ticks at grid intersections
    g.strokeStyle = 'rgba(229, 234, 240, 0.075)';
    g.beginPath();
    for (let x = startX; x < canvasCssW; x += step * 2) {
      for (let y = startY; y < canvasCssH; y += step * 2) {
        g.moveTo(x - 4, y);
        g.lineTo(x + 4, y);
        g.moveTo(x, y - 4);
        g.lineTo(x, y + 4);
      }
    }
    g.stroke();
    g.restore();
  }

  function drawPlanetSilhouettesTo(g, baseY, isOrbit) {
    g.save();
    const s = worldScale || 1;
    if (planet.id === 'aethel') {
      g.fillStyle = isOrbit ? 'rgba(28, 33, 44, 0.55)' : 'rgba(22, 26, 36, 0.65)';
      g.beginPath();
      g.moveTo(0, baseY);
      for (let x = 0; x <= canvasCssW + 60; x += 55) {
        const wx = (x - offsetX) / s;
        const h = (18 + Math.sin(wx * 0.011) * 14 + Math.cos(wx * 0.029) * 8) * s;
        g.lineTo(x, baseY - h);
      }
      g.lineTo(canvasCssW, baseY + 12);
      g.lineTo(0, baseY + 12);
      g.closePath();
      g.fill();
    } else if (planet.id === 'cryopyre') {
      if (isOrbit) {
        const mistGrad = g.createLinearGradient(0, 0, 0, canvasCssH * 0.55);
        mistGrad.addColorStop(0, 'rgba(45, 212, 191, 0.11)');
        mistGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.05)');
        mistGrad.addColorStop(1, 'rgba(10, 12, 16, 0)');
        g.fillStyle = mistGrad;
        g.fillRect(0, 0, canvasCssW, canvasCssH * 0.55);
      } else {
        g.fillStyle = 'rgba(34, 18, 16, 0.72)';
        g.beginPath();
        g.moveTo(0, baseY);
        for (let x = 0; x <= canvasCssW + 40; x += 40) {
          const wx = (x - offsetX) / s;
          const spike = (14 + Math.abs(Math.sin(wx * 0.02)) * 22) * s;
          g.lineTo(x, baseY - spike);
        }
        g.lineTo(canvasCssW, baseY + 12);
        g.lineTo(0, baseY + 12);
        g.closePath();
        g.fill();
      }
    } else if (planet.id === 'umbra9') {
      // Jagged dark obsidian spires under a violet shadow horizon
      g.fillStyle = isOrbit ? 'rgba(15, 18, 34, 0.72)' : 'rgba(12, 14, 28, 0.82)';
      g.beginPath();
      g.moveTo(0, baseY);
      for (let x = 0; x <= canvasCssW + 48; x += 48) {
        const wx = (x - offsetX) / s;
        const spire = (16 + Math.abs(Math.sin(wx * 0.017)) * 28 + Math.cos(wx * 0.043) * 8) * s;
        g.lineTo(x, baseY - spire);
      }
      g.lineTo(canvasCssW, baseY + 12);
      g.lineTo(0, baseY + 12);
      g.closePath();
      g.fill();
    } else {
      g.fillStyle = 'rgba(28, 34, 42, 0.68)';
      const wrecks = [
        { x: offsetX + W * 0.14 * s, w: 120 * s, h: 34 * s, tilt: -0.18 },
        { x: offsetX + W * 0.78 * s, w: 150 * s, h: 40 * s, tilt: 0.14 },
        { x: offsetX + W * 0.48 * s, w: 96 * s, h: 24 * s, tilt: -0.08 }
      ];
      for (const wr of wrecks) {
        g.save();
        g.translate(wr.x, baseY - 6 * s);
        g.rotate(wr.tilt);
        g.beginPath();
        g.moveTo(-wr.w * 0.5, 10 * s);
        g.lineTo(-wr.w * 0.42, -wr.h * 0.7);
        g.lineTo(-wr.w * 0.12, -wr.h);
        g.lineTo(wr.w * 0.18, -wr.h * 0.55);
        g.lineTo(wr.w * 0.48, -wr.h * 0.85);
        g.lineTo(wr.w * 0.5, 10 * s);
        g.closePath();
        g.fill();
        g.strokeStyle = 'rgba(138, 151, 170, 0.16)';
        g.lineWidth = 1.2;
        g.stroke();
        g.restore();
      }
    }
    g.restore();
  }

  function renderCoreBackgroundTo(g) {
    const horizonY = offsetY + hook.originY * worldScale;
    const skyGrad = g.createLinearGradient(0, 0, 0, Math.max(1, horizonY));
    skyGrad.addColorStop(0, planet.id === 'umbra9' ? '#04050a' : '#080a0e');
    skyGrad.addColorStop(1, planet.id === 'cryopyre' ? '#191214' : (planet.id === 'umbra9' ? '#0e1124' : (planet.id === 'aegis7' ? '#13171e' : '#12161e')));
    g.fillStyle = skyGrad;
    g.fillRect(0, 0, canvasCssW, Math.max(0, horizonY));

    for (const s of stars) {
      const sy = s.ny * canvasCssH;
      if (sy > horizonY - 8) continue;
      const sx = s.nx * canvasCssW;
      const alpha = 0.28 + 0.36 * Math.abs(Math.sin(s.twinkle));
      g.fillStyle = `rgba(229,234,240,${alpha.toFixed(2)})`;
      g.beginPath();
      g.arc(sx, sy, s.r, 0, Math.PI * 2);
      g.fill();
    }

    drawPlanetSilhouettesTo(g, horizonY, false);

    const crustGrad = g.createLinearGradient(0, horizonY, 0, canvasCssH);
    if (planet.id === 'cryopyre') {
      crustGrad.addColorStop(0, '#191314');
      crustGrad.addColorStop(0.55, '#241312');
      crustGrad.addColorStop(1, '#32100d');
    } else if (planet.id === 'umbra9') {
      crustGrad.addColorStop(0, '#121526');
      crustGrad.addColorStop(0.55, '#0b0d19');
      crustGrad.addColorStop(1, '#05060d');
    } else if (planet.id === 'aegis7') {
      crustGrad.addColorStop(0, '#14171d');
      crustGrad.addColorStop(0.55, '#101318');
      crustGrad.addColorStop(1, '#0b0d11');
    } else {
      crustGrad.addColorStop(0, '#151921');
      crustGrad.addColorStop(0.55, '#10131a');
      crustGrad.addColorStop(1, '#0b0d12');
    }
    g.fillStyle = crustGrad;
    g.fillRect(0, horizonY, canvasCssW, Math.max(0, canvasCssH - horizonY));

    drawTacticalGridTo(g);

    // Subtle geological strata across full viewport width
    const strataStep = Math.max(36, 78 * worldScale);
    g.strokeStyle = 'rgba(229,234,240,0.032)';
    g.lineWidth = 1.2;
    for (let y = horizonY + 66 * worldScale; y < canvasCssH; y += strataStep) {
      g.beginPath();
      for (let x = 0; x <= canvasCssW; x += 44) {
        const wy = y + Math.sin(x * 0.014 + y) * 6 * worldScale;
        if (x === 0) g.moveTo(x, wy);
        else g.lineTo(x, wy);
      }
      g.stroke();
    }

    // Armored industrial surface ridge edge-to-edge
    g.fillStyle = '#1e2530';
    g.beginPath();
    g.moveTo(0, horizonY + 8 * worldScale);
    for (let x = 0; x <= canvasCssW; x += 32) {
      const bump = (Math.sin(x * 0.03) * 4 + Math.cos(x * 0.07) * 2.5) * worldScale;
      g.lineTo(x, horizonY - 2 * worldScale + bump);
    }
    g.lineTo(canvasCssW, horizonY + 12 * worldScale);
    g.lineTo(0, horizonY + 12 * worldScale);
    g.closePath();
    g.fill();

    g.strokeStyle = planet.id === 'umbra9'
      ? 'rgba(129, 140, 248, 0.42)'
      : (planet.id === 'aegis7' ? 'rgba(245, 158, 11, 0.38)' : 'rgba(45, 212, 191, 0.3)');
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(0, horizonY + 4 * worldScale);
    g.lineTo(canvasCssW, horizonY + 4 * worldScale);
    g.stroke();
  }

  function renderOrbitBackgroundTo(g) {
    const horizonY = offsetY + hook.originY * worldScale;
    const spaceGrad = g.createLinearGradient(0, 0, 0, canvasCssH);
    spaceGrad.addColorStop(0, planet.id === 'umbra9' ? '#04050b' : '#07090d');
    spaceGrad.addColorStop(0.68, planet.id === 'cryopyre' ? '#0e1a22' : (planet.id === 'umbra9' ? '#0c0f22' : (planet.id === 'aegis7' ? '#11151b' : '#0f131b')));
    spaceGrad.addColorStop(1, planet.id === 'umbra9' ? '#15192d' : '#191f29');
    g.fillStyle = spaceGrad;
    g.fillRect(0, 0, canvasCssW, canvasCssH);

    for (const s of stars) {
      const sy = s.ny * canvasCssH;
      if (sy > horizonY + 8) continue;
      const sx = s.nx * canvasCssW;
      const alpha = 0.30 + 0.42 * Math.abs(Math.sin(s.twinkle));
      g.fillStyle = `rgba(229,234,240,${alpha.toFixed(2)})`;
      g.beginPath();
      g.arc(sx, sy, s.r, 0, Math.PI * 2);
      g.fill();
    }

    drawTacticalGridTo(g);

    // Subtle radar orbital arcs
    g.strokeStyle = 'rgba(45, 212, 191, 0.055)';
    g.lineWidth = 1;
    const maxArcR = Math.max(canvasCssW, canvasCssH) * 0.72;
    for (let r = 160 * worldScale; r <= maxArcR; r += Math.max(48, 90 * worldScale)) {
      g.beginPath();
      g.arc(canvasCssW / 2, canvasCssH + 120 * worldScale, r + 100 * worldScale, Math.PI * 1.15, Math.PI * 1.85);
      g.stroke();
    }

    drawPlanetSilhouettesTo(g, horizonY + 8 * worldScale, true);

    const surfGrad = g.createLinearGradient(0, horizonY - 12 * worldScale, 0, canvasCssH);
    surfGrad.addColorStop(0, '#1e2530');
    surfGrad.addColorStop(1, '#0b0e13');
    g.fillStyle = surfGrad;
    g.beginPath();
    g.moveTo(0, canvasCssH);
    g.lineTo(0, horizonY + 24 * worldScale);
    g.quadraticCurveTo(canvasCssW / 2, horizonY - 20 * worldScale, canvasCssW, horizonY + 24 * worldScale);
    g.lineTo(canvasCssW, canvasCssH);
    g.closePath();
    g.fill();

    g.strokeStyle = planet.mines
      ? 'rgba(245, 158, 11, 0.5)'
      : 'rgba(45, 212, 191, 0.42)';
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(0, horizonY + 24 * worldScale);
    g.quadraticCurveTo(canvasCssW / 2, horizonY - 20 * worldScale, canvasCssW, horizonY + 24 * worldScale);
    g.stroke();
  }

  function drawDepthAndHazardOverlays() {
    const s = worldScale || 1;
    const visLeft = -offsetX / s;
    const visRight = W + offsetX / s;
    const visTop = -offsetY / s;
    const visBottom = H + offsetY / s;
    const visW = visRight - visLeft;

    if (!planet.hazard) {
      const lineY = phase === 'orbit' ? H * planet.orbitDeepRatio : H * planet.coreDeepRatio;
      const rareMatId = phase === 'orbit' ? planet.orbitUnique : planet.coreUnique;
      const rareMat = window.GameData.MATERIALS[rareMatId];
      const rareName = window.I18n ? window.I18n.matName(rareMatId) : rareMat.name;
      ctx.save();
      ctx.strokeStyle = rareMat.color + '55';
      ctx.lineWidth = 1.3;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(visLeft, lineY);
      ctx.lineTo(visRight, lineY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = rareMat.color;
      ctx.font = '700 10.5px "JetBrains Mono", monospace';
      ctx.fillText(
        planet.darkness
          ? T('cv_border_darkness')
          : (phase === 'orbit'
            ? T('cv_layer_orbit', { mat: trUpper(rareName) })
            : T('cv_layer_core', { mat: trUpper(rareName) })),
        16,
        phase === 'orbit' ? lineY - 8 : lineY + 15
      );
      ctx.restore();
      return;
    }

    if (phase === 'orbit') {
      const lineY = H * planet.orbitHazardRatio;
      const frostGrad = ctx.createLinearGradient(0, visTop, 0, lineY);
      frostGrad.addColorStop(0, 'rgba(45, 212, 191, 0.24)');
      frostGrad.addColorStop(0.7, 'rgba(56, 189, 248, 0.11)');
      frostGrad.addColorStop(1, 'rgba(56, 189, 248, 0.03)');
      ctx.fillStyle = frostGrad;
      ctx.fillRect(visLeft, visTop, visW, lineY - visTop);

      for (const ap of ambientParticles) {
        ctx.fillStyle = `rgba(186, 230, 253, ${ap.alpha})`;
        ctx.beginPath();
        ctx.arc(ap.x, ap.y, ap.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      ctx.strokeStyle = hook.inHazardZone ? '#67e8f9' : 'rgba(45, 212, 191, 0.72)';
      ctx.lineWidth = hook.inHazardZone ? 2.5 : 1.6;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.moveTo(visLeft, lineY);
      ctx.lineTo(visRight, lineY);
      ctx.stroke();
      ctx.setLineDash([]);

      const labelTxt = T('cv_border_freeze');
      ctx.font = '700 10.5px "JetBrains Mono", monospace';
      const boxW = Math.min(W - 28, Math.ceil(ctx.measureText(labelTxt).width) + 18);
      ctx.fillStyle = 'rgba(10, 14, 20, 0.9)';
      ctx.fillRect(14, lineY - 25, boxW, 19);
      ctx.strokeStyle = 'rgba(45, 212, 191, 0.55)';
      ctx.lineWidth = 1;
      ctx.strokeRect(14, lineY - 25, boxW, 19);
      ctx.fillStyle = '#67e8f9';
      ctx.fillText(labelTxt, 22, lineY - 12);
      ctx.restore();
    } else {
      const lineY = H * planet.coreHazardRatio;
      const magmaGrad = ctx.createLinearGradient(0, lineY, 0, visBottom);
      magmaGrad.addColorStop(0, 'rgba(245, 158, 11, 0.05)');
      magmaGrad.addColorStop(0.35, 'rgba(234, 88, 12, 0.16)');
      magmaGrad.addColorStop(1, 'rgba(239, 68, 68, 0.34)');
      ctx.fillStyle = magmaGrad;
      ctx.fillRect(visLeft, lineY, visW, visBottom - lineY);

      for (const ap of ambientParticles) {
        ctx.fillStyle = `rgba(251, 146, 60, ${ap.alpha})`;
        ctx.beginPath();
        ctx.arc(ap.x, ap.y, ap.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      ctx.strokeStyle = hook.inHazardZone ? '#f59e0b' : 'rgba(239, 68, 68, 0.78)';
      ctx.lineWidth = hook.inHazardZone ? 2.5 : 1.6;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.moveTo(visLeft, lineY);
      ctx.lineTo(visRight, lineY);
      ctx.stroke();
      ctx.setLineDash([]);

      const labelTxt = T('cv_border_melt');
      ctx.font = '700 10.5px "JetBrains Mono", monospace';
      const boxW = Math.min(W - 28, Math.ceil(ctx.measureText(labelTxt).width) + 18);
      ctx.fillStyle = 'rgba(22, 11, 10, 0.9)';
      ctx.fillRect(14, lineY + 6, boxW, 19);
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.55)';
      ctx.lineWidth = 1;
      ctx.strokeRect(14, lineY + 6, boxW, 19);
      ctx.fillStyle = '#fdba74';
      ctx.fillText(labelTxt, 22, lineY + 19);
      ctx.restore();
    }
  }

  function drawGlobalStormStreaks() {
    if (!planet || !planet.storms || !globalStorm.active || globalStorm.streaks.length === 0) return;
    const lvlKey = globalStorm.isTransitioning ? globalStorm.nextLevel : globalStorm.level;
    const lvlCfg = STORM_LEVELS[lvlKey] || STORM_LEVELS[1];

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineWidth = lvlKey >= 3 ? 1.55 : 1.25;
    for (const st of globalStorm.streaks) {
      const a = st.alpha * (lvlKey === 3 ? 1.15 : (lvlKey === 2 ? 0.95 : 0.78));
      ctx.strokeStyle = `${lvlCfg.color}${Math.min(0.42, a).toFixed(2)})`;
      ctx.beginPath();
      ctx.moveTo(st.x, st.y);
      ctx.lineTo(st.x - globalStorm.dx * st.len, st.y - globalStorm.dy * st.len);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawGeysers() {
    if (!planet || !planet.geysers || geysers.length === 0) return;
    const topY = hook.originY + Math.round(44 * entityScale);

    ctx.save();
    for (const g of geysers) {
      const halfW = g.width * 0.5;
      if (g.state === 'warning') {
        const pulse = 0.45 + 0.55 * Math.sin(elapsed * 18);
        // Floor warning glow & dashed vertical preview corridor
        const warnGrad = ctx.createLinearGradient(0, H - 120, 0, H);
        warnGrad.addColorStop(0, 'rgba(251, 146, 60, 0)');
        warnGrad.addColorStop(1, `rgba(251, 146, 60, ${(0.34 + pulse * 0.25).toFixed(2)})`);
        ctx.fillStyle = warnGrad;
        ctx.fillRect(g.x - halfW, H - 120, g.width, 120);

        ctx.strokeStyle = `rgba(251, 146, 60, ${(0.45 + pulse * 0.4).toFixed(2)})`;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(g.x - halfW * 0.8, H);
        ctx.lineTo(g.x - halfW * 0.8, topY + 60);
        ctx.moveTo(g.x + halfW * 0.8, H);
        ctx.lineTo(g.x + halfW * 0.8, topY + 60);
        ctx.stroke();
        ctx.setLineDash([]);

        // Glowing vent crack on the floor
        ctx.fillStyle = '#fb923c';
        ctx.fillRect(g.x - halfW * 0.75, H - 6, g.width * 0.75, 6);
      } else {
        const fade = Math.min(1, g.timer / 0.35);
        // Full vertical plasma/gas geyser eruption column
        const colGrad = ctx.createLinearGradient(g.x - halfW, 0, g.x + halfW, 0);
        colGrad.addColorStop(0, 'rgba(251, 146, 60, 0)');
        colGrad.addColorStop(0.25, `rgba(251, 146, 60, ${(0.32 * fade).toFixed(2)})`);
        colGrad.addColorStop(0.5, `rgba(254, 240, 138, ${(0.56 * fade).toFixed(2)})`);
        colGrad.addColorStop(0.75, `rgba(56, 189, 248, ${(0.30 * fade).toFixed(2)})`);
        colGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = colGrad;
        ctx.fillRect(g.x - halfW, topY, g.width, H - topY);

        // Rising inner jet core lines
        ctx.strokeStyle = `rgba(254, 243, 199, ${(0.72 * fade).toFixed(2)})`;
        ctx.lineWidth = 2.2;
        const offset = (elapsed * 320) % 44;
        for (let y = H - offset; y > topY; y -= 44) {
          ctx.beginPath();
          ctx.moveTo(g.x, y);
          ctx.lineTo(g.x, Math.max(topY, y - 22));
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  function drawDarknessVeil() {
    if (!planet || !planet.darkness) return;
    const s = worldScale || 1;
    const visLeft = -offsetX / s;
    const visW = W + (offsetX * 2) / s;
    const visTop = -offsetY / s;
    const visBottom = H + offsetY / s;
    const veilAlpha = effectivePerfMode ? 0.80 : 0.85;

    ctx.save();
    if (phase === 'core') {
      const lineY = H * (planet.coreDeepRatio || 0.56);
      const grad = ctx.createLinearGradient(0, lineY - 26, 0, lineY + 46);
      grad.addColorStop(0, 'rgba(4, 6, 14, 0)');
      grad.addColorStop(1, `rgba(4, 6, 14, ${veilAlpha})`);
      ctx.fillStyle = grad;
      ctx.fillRect(visLeft, lineY - 26, visW, 72);
      ctx.fillStyle = `rgba(4, 6, 14, ${veilAlpha})`;
      ctx.fillRect(visLeft, lineY + 46, visW, Math.max(0, visBottom - (lineY + 46)));
    } else {
      const lineY = H * (planet.orbitDeepRatio || 0.42);
      const grad = ctx.createLinearGradient(0, lineY - 46, 0, lineY + 26);
      grad.addColorStop(0, `rgba(4, 6, 14, ${veilAlpha})`);
      grad.addColorStop(1, 'rgba(4, 6, 14, 0)');
      ctx.fillStyle = `rgba(4, 6, 14, ${veilAlpha})`;
      ctx.fillRect(visLeft, visTop, visW, Math.max(0, (lineY - 46) - visTop));
      ctx.fillStyle = grad;
      ctx.fillRect(visLeft, lineY - 46, visW, 72);
    }
    ctx.restore();
  }

  function drawSonarWaves() {
    if (sonarWaves.length === 0) return;
    ctx.save();
    for (const sw of sonarWaves) {
      const progress = Math.min(1, sw.r / Math.max(1, sw.maxR));
      const alpha = Math.max(0, 1 - progress);
      ctx.globalAlpha = alpha * 0.85;
      ctx.strokeStyle = '#2dd4bf';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();

      if (!effectivePerfMode && sw.r > 24) {
        ctx.globalAlpha = alpha * 0.28;
        ctx.strokeStyle = '#67e8f9';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r - 4, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawMines(passMode = 'all') {
    if (!mines.length) return;

    for (const m of mines) {
      const inDark = isInDarknessZone(m.y);
      const isRevealed = (m.sonarRevealTimer || 0) > 0 || (m.sonarMarkedTimer || 0) > 0;
      if (passMode === 'hidden' && (!inDark || isRevealed)) continue;
      if (passMode === 'visible' && inDark && !isRevealed) continue;

      const blink = 0.5 + 0.5 * Math.sin(elapsed * 7.2 + m.pulse);
      const isPlasma = m.type === 'plasma';
      ctx.save();
      if (passMode === 'hidden') ctx.globalAlpha = 0.14;
      ctx.translate(m.x, m.y);

      // Compact, accurate real-contact warning frame (no giant confusing blast-radius circle!)
      const contactR = m.radius + Math.max(6, Math.round(11 * entityScale));
      ctx.save();
      ctx.rotate(elapsed * (isPlasma ? 0.55 : -0.75) + m.pulse);
      ctx.strokeStyle = isPlasma
        ? `rgba(239, 68, 68, ${(0.52 + blink * 0.35).toFixed(2)})`
        : `rgba(45, 212, 191, ${(0.52 + blink * 0.35).toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, contactR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // 4 crisp tactical corner bracket ticks marking exact contact boundary
      const br = contactR + 2;
      const tick = 5;
      ctx.strokeStyle = isPlasma ? 'rgba(239, 68, 68, 0.72)' : 'rgba(45, 212, 191, 0.72)';
      ctx.lineWidth = 1.4;
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const cx = sx * (br * 0.78);
        const cy = sy * (br * 0.78);
        ctx.beginPath();
        ctx.moveTo(cx, cy - sy * tick);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx - sx * tick, cy);
        ctx.stroke();
      }

      // Spiked spherical steel mine body
      const spikeCount = 8;
      ctx.strokeStyle = isPlasma ? '#9ca3af' : '#64748b';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'square';
      for (let i = 0; i < spikeCount; i++) {
        const a = (i / spikeCount) * Math.PI * 2 + elapsed * (isPlasma ? 0.35 : -0.55);
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (m.radius * 0.72), Math.sin(a) * (m.radius * 0.72));
        ctx.lineTo(Math.cos(a) * (m.radius * 1.24), Math.sin(a) * (m.radius * 1.24));
        ctx.stroke();
        // Spike tip cap
        ctx.fillStyle = isPlasma ? '#ef4444' : '#2dd4bf';
        ctx.beginPath();
        ctx.arc(Math.cos(a) * (m.radius * 1.24), Math.sin(a) * (m.radius * 1.24), 2.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Armored spherical shell with metallic shading
      const bodyGrad = ctx.createRadialGradient(-m.radius * 0.28, -m.radius * 0.28, 2, 0, 0, m.radius * 0.9);
      bodyGrad.addColorStop(0, '#475569');
      bodyGrad.addColorStop(0.55, '#1e2530');
      bodyGrad.addColorStop(1, '#0c0f14');
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = isPlasma ? '#ef4444' : '#2dd4bf';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, m.radius * 0.84, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner housing ring
      ctx.strokeStyle = 'rgba(229, 234, 240, 0.22)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, m.radius * 0.52, 0, Math.PI * 2);
      ctx.stroke();

      // Blinking tactical warning beacon
      const ledColor = isPlasma
        ? (blink > 0.55 ? '#fbbf24' : '#ef4444')
        : (blink > 0.55 ? '#ef4444' : '#2dd4bf');
      ctx.fillStyle = ledColor;
      ctx.beginPath();
      ctx.arc(0, 0, m.radius * 0.28, 0, Math.PI * 2);
      ctx.fill();

      // Sonar Lv.3 Red Tactical Mine Targeting Brackets & Label
      if ((m.sonarMarkedTimer || 0) > 0 && passMode !== 'hidden') {
        const boxR = contactR + 7;
        const corner = 9;
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.4;
        for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          ctx.beginPath();
          ctx.moveTo(sx * boxR, sy * (boxR - corner));
          ctx.lineTo(sx * boxR, sy * boxR);
          ctx.lineTo(sx * (boxR - corner), sy * boxR);
          ctx.stroke();
        }
        ctx.font = '800 9.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        const tag = T('cv_mine_marked');
        const tw = Math.max(38, Math.ceil(ctx.measureText(tag).width) + 10);
        ctx.fillStyle = 'rgba(28, 8, 12, 0.92)';
        ctx.fillRect(-tw / 2, -boxR - 17, tw, 14);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.1;
        ctx.strokeRect(-tw / 2, -boxR - 17, tw, 14);
        ctx.fillStyle = '#fca5a5';
        ctx.fillText(tag, 0, -boxR - 7);
      } else if ((m.sonarRevealTimer || 0) > 0 && passMode !== 'hidden') {
        // Sonar Lv.1-2 cyan radar ping outline
        ctx.strokeStyle = 'rgba(45, 212, 191, 0.72)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, contactR + 4, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  function drawPulseWavesAndArcs() {
    for (const w of pulseWaves) {
      const alpha = Math.max(0, w.life / w.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha * 0.8;
      ctx.strokeStyle = w.color;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = w.color + '18';
      ctx.fill();
      ctx.restore();
    }

    for (const arc of magnetArcs) {
      const alpha = Math.max(0, arc.life / arc.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(arc.x1, arc.y1);
      const mx = (arc.x1 + arc.x2) / 2 + (Math.random() - 0.5) * 18;
      const my = (arc.y1 + arc.y2) / 2 + (Math.random() - 0.5) * 18;
      ctx.quadraticCurveTo(mx, my, arc.x2, arc.y2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawTimeWarpVignette() {
    if (timeWarpTimer <= 0) return;
    ctx.save();
    ctx.strokeStyle = `rgba(168, 85, 247, ${0.45 + 0.25 * Math.sin(elapsed * 8)})`;
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, canvasCssW - 10, canvasCssH - 10);
    ctx.restore();
  }

  function drawMaterialIcon(x, y, item, scale = 1) {
    const r = item.radius * scale;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(item.rot || 0);

    if (!item.isJunk && !effectivePerfMode) {
      const pulse = 0.88 + 0.12 * Math.sin(elapsed * 3.0 + (item.pulse || 0));
      const halo = ctx.createRadialGradient(0, 0, r * 0.18, 0, 0, r * 1.55);
      halo.addColorStop(0, item.glow + '40');
      halo.addColorStop(1, item.glow + '00');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.55 * pulse, 0, Math.PI * 2);
      ctx.fill();
    }

    if (item.shape === 'rock') {
      // Matte dark-gray chiseled asteroid rock
      ctx.fillStyle = '#2d3138';
      ctx.strokeStyle = '#525a66';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      const pts = [
        [-0.95, -0.25], [-0.45, -0.95], [0.42, -0.82], [0.98, -0.15],
        [0.72, 0.72], [-0.15, 0.96], [-0.88, 0.52]
      ];
      pts.forEach(([px, py], idx) => {
        if (idx === 0) ctx.moveTo(px * r, py * r);
        else ctx.lineTo(px * r, py * r);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Matte shadow facet + crack
      ctx.fillStyle = '#1f2329';
      ctx.beginPath();
      ctx.moveTo(-0.15 * r, 0.96 * r);
      ctx.lineTo(0.18 * r, 0.05 * r);
      ctx.lineTo(0.98 * r, -0.15 * r);
      ctx.lineTo(0.72 * r, 0.72 * r);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#14171c';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-0.45 * r, -0.2 * r);
      ctx.lineTo(0.12 * r, 0.15 * r);
      ctx.lineTo(0.35 * r, -0.35 * r);
      ctx.stroke();
    } else if (item.shape === 'junk') {
      // Angular torn matte steel hull scrap with rivets
      ctx.fillStyle = '#333b47';
      ctx.strokeStyle = '#6b7788';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-r * 0.95, -r * 0.42);
      ctx.lineTo(r * 0.35, -r * 0.85);
      ctx.lineTo(r * 0.95, -r * 0.18);
      ctx.lineTo(r * 0.62, r * 0.68);
      ctx.lineTo(-r * 0.55, r * 0.75);
      ctx.lineTo(-r * 0.32, r * 0.12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Structural seam & rust accent
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-r * 0.45, -r * 0.18);
      ctx.lineTo(r * 0.55, r * 0.12);
      ctx.stroke();

      ctx.fillStyle = '#1b2028';
      ctx.beginPath();
      ctx.arc(-r * 0.52, -r * 0.35, 1.8, 0, Math.PI * 2);
      ctx.arc(r * 0.32, -r * 0.5, 1.8, 0, Math.PI * 2);
      ctx.arc(r * 0.35, r * 0.42, 1.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (item.shape === 'ore') {
      // Titanyum: Brushed metallic steel-gray polygonal heavy ore ingot with specular top highlight
      const grad = ctx.createLinearGradient(-r, -r, r, r);
      grad.addColorStop(0, '#cbd5e1');
      grad.addColorStop(0.38, '#64748b');
      grad.addColorStop(1, '#273242');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(-r * 0.62, -r * 0.88);
      ctx.lineTo(r * 0.58, -r * 0.82);
      ctx.lineTo(r * 0.98, -r * 0.08);
      ctx.lineTo(r * 0.65, r * 0.82);
      ctx.lineTo(-r * 0.52, r * 0.88);
      ctx.lineTo(-r * 0.96, r * 0.12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Brushed metal sheen lines
      ctx.strokeStyle = 'rgba(241, 245, 249, 0.22)';
      ctx.lineWidth = 1.1;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(-r * 0.52, i * r * 0.24);
        ctx.lineTo(r * 0.48, i * r * 0.24 - r * 0.08);
        ctx.stroke();
      }

      // Bright top-edge specular highlight bevel
      ctx.fillStyle = 'rgba(248, 250, 252, 0.55)';
      ctx.beginPath();
      ctx.moveTo(-r * 0.56, -r * 0.8);
      ctx.lineTo(r * 0.52, -r * 0.74);
      ctx.lineTo(r * 0.34, -r * 0.36);
      ctx.lineTo(-r * 0.44, -r * 0.38);
      ctx.closePath();
      ctx.fill();
    } else if (item.shape === 'circuit') {
      // Hurda Devre: Deep petrol-green PCB with fine gold copper traces & micro solder pads
      ctx.fillStyle = '#0b3b36';
      ctx.strokeStyle = '#2dd4bf';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-r * 0.86, -r * 0.68);
      ctx.lineTo(r * 0.68, -r * 0.68);
      ctx.lineTo(r * 0.92, -r * 0.44);
      ctx.lineTo(r * 0.92, r * 0.68);
      ctx.lineTo(-r * 0.68, r * 0.68);
      ctx.lineTo(-r * 0.92, r * 0.44);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Gold copper trace pathways
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-r * 0.7, -r * 0.36); ctx.lineTo(-r * 0.25, -r * 0.36); ctx.lineTo(0, -r * 0.14);
      ctx.moveTo(-r * 0.7, r * 0.28); ctx.lineTo(-r * 0.18, r * 0.28); ctx.lineTo(r * 0.15, r * 0.04);
      ctx.moveTo(r * 0.22, -r * 0.32); ctx.lineTo(r * 0.72, -r * 0.32);
      ctx.moveTo(r * 0.24, r * 0.34); ctx.lineTo(r * 0.72, r * 0.34);
      ctx.stroke();

      // Central black silicon IC
      ctx.fillStyle = '#11151c';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.2;
      ctx.fillRect(-r * 0.28, -r * 0.28, r * 0.56, r * 0.56);
      ctx.strokeRect(-r * 0.28, -r * 0.28, r * 0.56, r * 0.56);

      // Micro solder pads
      ctx.fillStyle = '#fde68a';
      for (const [sx, sy] of [[-0.7, -0.36], [-0.7, 0.28], [0.72, -0.32], [0.72, 0.34], [0, -0.48]]) {
        ctx.beginPath();
        ctx.arc(sx * r, sy * r, 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (item.shape === 'chip') {
      // Navigasyon Çipi: Precision processor with gold edge pins & gently pulsing turquoise core
      const corePulse = 0.72 + 0.28 * Math.sin(elapsed * 4.5 + (item.pulse || 0));

      // Gold pins on all 4 sides
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      for (let i = -2; i <= 2; i++) {
        const off = i * r * 0.28;
        ctx.beginPath();
        ctx.moveTo(off, -r * 0.98); ctx.lineTo(off, -r * 0.72);
        ctx.moveTo(off, r * 0.72); ctx.lineTo(off, r * 0.98);
        ctx.moveTo(-r * 0.98, off); ctx.lineTo(-r * 0.72, off);
        ctx.moveTo(r * 0.72, off); ctx.lineTo(r * 0.98, off);
        ctx.stroke();
      }

      // Dark ceramic substrate
      ctx.fillStyle = '#161b26';
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 1.8;
      ctx.fillRect(-r * 0.72, -r * 0.72, r * 1.44, r * 1.44);
      ctx.strokeRect(-r * 0.72, -r * 0.72, r * 1.44, r * 1.44);

      // Pulsing turquoise navigation core
      ctx.fillStyle = `rgba(45, 212, 191, ${(0.28 * corePulse).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.52, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#2dd4bf';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#ccfbf1';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.18 * (0.9 + 0.15 * corePulse), 0, Math.PI * 2);
      ctx.fill();
    } else if (item.shape === 'crystal') {
      // Aethel Kristali: Sharp polygonal 3-shard amethyst crystal cluster with refraction lines
      const shards = [
        { ang: -0.42, len: 0.92, wid: 0.34, fill: '#4c1d95' },
        { ang: 0.44, len: 0.86, wid: 0.32, fill: '#5b21b6' },
        { ang: 0.0, len: 1.18, wid: 0.46, fill: '#7c3aed' }
      ];
      for (const sh of shards) {
        ctx.save();
        ctx.rotate(sh.ang);
        ctx.fillStyle = sh.fill;
        ctx.strokeStyle = '#ddd6fe';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, -r * sh.len);
        ctx.lineTo(r * sh.wid, -r * sh.len * 0.2);
        ctx.lineTo(r * sh.wid * 0.72, r * 0.76);
        ctx.lineTo(-r * sh.wid * 0.72, r * 0.76);
        ctx.lineTo(-r * sh.wid, -r * sh.len * 0.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Internal light refraction lines
        ctx.strokeStyle = 'rgba(245, 208, 254, 0.72)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(0, -r * sh.len * 0.9);
        ctx.lineTo(0, r * 0.55);
        ctx.moveTo(0, -r * sh.len * 0.35);
        ctx.lineTo(r * sh.wid * 0.75, -r * sh.len * 0.18);
        ctx.stroke();
        ctx.restore();
      }
    } else if (item.shape === 'cryo') {
      // Kriyo-Çekirdek: Cylindrical cryo-capsule with metallic end-caps & glowing ice-blue chamber
      const w = r * 1.9;
      const h = r * 1.05;

      // Ice-blue glowing inner glass tube
      const iceGrad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
      iceGrad.addColorStop(0, '#bae6fd');
      iceGrad.addColorStop(0.5, '#0ea5e9');
      iceGrad.addColorStop(1, '#0c4a6e');
      ctx.fillStyle = iceGrad;
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 1.6;
      ctx.fillRect(-w * 0.34, -h * 0.46, w * 0.68, h * 0.92);
      ctx.strokeRect(-w * 0.34, -h * 0.46, w * 0.68, h * 0.92);

      // Internal frost core filament
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-w * 0.28, 0);
      ctx.lineTo(w * 0.28, 0);
      ctx.stroke();

      // Brushed metal end caps on both ends
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.6;
      ctx.fillRect(-w * 0.52, -h * 0.54, w * 0.22, h * 1.08);
      ctx.strokeRect(-w * 0.52, -h * 0.54, w * 0.22, h * 1.08);
      ctx.fillRect(w * 0.30, -h * 0.54, w * 0.22, h * 1.08);
      ctx.strokeRect(w * 0.30, -h * 0.54, w * 0.22, h * 1.08);

      // Structural clamp bands
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-w * 0.1, -h * 0.46); ctx.lineTo(-w * 0.1, h * 0.46);
      ctx.moveTo(w * 0.1, -h * 0.46); ctx.lineTo(w * 0.1, h * 0.46);
      ctx.stroke();
    } else if (item.shape === 'magma') {
      // Magma Alaşımı: Dark volcanic basalt rock with glowing orange/crimson lava cracks
      const lavaPulse = 0.78 + 0.22 * Math.sin(elapsed * 4.2 + (item.pulse || 0));
      ctx.fillStyle = '#1f1615';
      ctx.strokeStyle = '#57362b';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const rad = r * (i % 2 === 0 ? 1.04 : 0.8);
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Crimson outer magma veins
      ctx.strokeStyle = `rgba(239, 68, 68, ${(0.85 * lavaPulse).toFixed(2)})`;
      ctx.lineWidth = 3.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-r * 0.58, -r * 0.28);
      ctx.lineTo(-r * 0.04, r * 0.08);
      ctx.lineTo(r * 0.55, -r * 0.36);
      ctx.moveTo(-r * 0.04, r * 0.08);
      ctx.lineTo(r * 0.16, r * 0.62);
      ctx.moveTo(-r * 0.04, r * 0.08);
      ctx.lineTo(-r * 0.45, r * 0.42);
      ctx.stroke();

      // White-hot amber core crack
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    } else if (item.shape === 'neutron') {
      // Nötron Alaşımı: Dark heavy metallic octagonal housing with intense gold/amber energy ring
      ctx.fillStyle = '#181c24';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
        const px = Math.cos(a) * r * 0.98;
        const py = Math.sin(a) * r * 0.98;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // High-density golden energy containment ring
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.54, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.54, 0, Math.PI * 2);
      ctx.stroke();

      // Dark ultra-dense center
      ctx.fillStyle = '#0a0c10';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.26, 0, Math.PI * 2);
      ctx.fill();
    } else if (item.shape === 'quantum') {
      // Kuantum Çekirdeği: Radiant central singularity + two slowly rotating thin gyroscopic rings
      ctx.save();
      ctx.rotate(-(item.rot || 0)); // gyro rings rotate smoothly at own angular speeds

      ctx.fillStyle = 'rgba(13, 42, 46, 0.72)';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.74, 0, Math.PI * 2);
      ctx.fill();

      // Gyroscopic ring 1
      ctx.save();
      ctx.rotate(elapsed * 1.25 + (item.pulse || 0));
      ctx.strokeStyle = '#2dd4bf';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.06, r * 0.36, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Gyroscopic ring 2
      ctx.save();
      ctx.rotate(-elapsed * 1.65 - (item.pulse || 0));
      ctx.strokeStyle = '#99f6e4';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.02, r * 0.34, Math.PI / 2.6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Bright central energy point
      const coreGlow = ctx.createRadialGradient(0, 0, 1, 0, 0, r * 0.44);
      coreGlow.addColorStop(0, '#ffffff');
      coreGlow.addColorStop(0.5, '#2dd4bf');
      coreGlow.addColorStop(1, 'rgba(45, 212, 191, 0)');
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.44, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.19, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (item.shape === 'drone') {
      // Orbit Rare Event: Tactical Fast Cargo Drone
      const dir = item.vx < 0 ? -1 : 1;
      ctx.scale(dir, 1);

      ctx.fillStyle = '#2dd4bf';
      ctx.beginPath();
      ctx.moveTo(-r * 0.9, -r * 0.26);
      ctx.lineTo(-r * (1.55 + Math.sin(elapsed * 28) * 0.2), 0);
      ctx.lineTo(-r * 0.9, r * 0.26);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#171d27';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(r * 1.15, 0);
      ctx.lineTo(r * 0.25, -r * 0.62);
      ctx.lineTo(-r * 0.95, -r * 0.48);
      ctx.lineTo(-r * 0.95, r * 0.48);
      ctx.lineTo(r * 0.25, r * 0.62);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#2dd4bf';
      ctx.fillRect(-r * 0.48, -r * 0.24, r * 0.8, r * 0.48);

      ctx.fillStyle = Math.sin(elapsed * 14) > 0 ? '#fef08a' : '#f59e0b';
      ctx.beginPath();
      ctx.arc(r * 0.68, 0, r * 0.18, 0, Math.PI * 2);
      ctx.fill();
    } else if (item.shape === 'geode') {
      // Encrusted Asteroid / Geode: Dark cracked basalt shell with glowing colored energy fissures
      const crackPulse = 0.65 + 0.35 * Math.sin(elapsed * 4.4 + (item.pulse || 0));
      const eCol = item.energyColor || '#2dd4bf';

      // Dark chiseled crust polygon
      ctx.fillStyle = '#202631';
      ctx.strokeStyle = '#526074';
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      const gPts = [
        [-0.98, -0.22], [-0.52, -0.96], [0.34, -0.92], [0.96, -0.28],
        [0.88, 0.56], [0.16, 0.98], [-0.66, 0.84], [-1.02, 0.32]
      ];
      gPts.forEach(([px, py], idx) => {
        if (idx === 0) ctx.moveTo(px * r, py * r);
        else ctx.lineTo(px * r, py * r);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Shaded basalt facet
      ctx.fillStyle = '#141821';
      ctx.beginPath();
      ctx.moveTo(0.16 * r, 0.98 * r);
      ctx.lineTo(0.08 * r, 0.04 * r);
      ctx.lineTo(0.96 * r, -0.28 * r);
      ctx.lineTo(0.88 * r, 0.56 * r);
      ctx.closePath();
      ctx.fill();

      // Glowing energy cracks seeping through the outer rock shell
      ctx.save();
      ctx.globalAlpha = crackPulse;
      ctx.strokeStyle = eCol;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-r * 0.62, -r * 0.36);
      ctx.lineTo(-r * 0.06, -r * 0.04);
      ctx.lineTo(r * 0.56, -r * 0.34);
      ctx.moveTo(-r * 0.06, -r * 0.04);
      ctx.lineTo(r * 0.14, r * 0.62);
      ctx.moveTo(-r * 0.06, -r * 0.04);
      ctx.lineTo(-r * 0.48, r * 0.48);
      ctx.stroke();

      // Hot inner filament along the fissure center
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // Subtle glowing center node
      ctx.fillStyle = eCol;
      ctx.beginPath();
      ctx.arc(-r * 0.06, -r * 0.04, r * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (item.shape === 'umbra') {
      // Umbra Alloy: Dark faceted obsidian-indigo diamond ingot with glowing violet veins
      const pulse = 0.75 + 0.25 * Math.sin(elapsed * 4.5 + (item.pulse || 0));
      const grad = ctx.createLinearGradient(-r, -r, r, r);
      grad.addColorStop(0, '#312e81');
      grad.addColorStop(0.5, '#1e1b4b');
      grad.addColorStop(1, '#090b18');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#818cf8';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.08);
      ctx.lineTo(r * 0.88, -r * 0.15);
      ctx.lineTo(r * 0.54, r * 0.96);
      ctx.lineTo(-r * 0.54, r * 0.96);
      ctx.lineTo(-r * 0.88, -r * 0.15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = `rgba(165, 180, 252, ${(0.85 * pulse).toFixed(2)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.86);
      ctx.lineTo(0, r * 0.72);
      ctx.moveTo(-r * 0.56, -r * 0.08);
      ctx.lineTo(r * 0.56, -r * 0.08);
      ctx.stroke();

      ctx.fillStyle = '#c7d2fe';
      ctx.beginPath();
      ctx.arc(0, -r * 0.08, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
    } else if (item.shape === 'plasmaCell') {
      // Plasma Core: Emerald-cyan dual-ring plasma containment cell
      const pGlow = 0.76 + 0.24 * Math.sin(elapsed * 5.0 + (item.pulse || 0));
      const w = r * 1.85;
      const h = r * 1.12;

      const cellGrad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
      cellGrad.addColorStop(0, '#a7f3d0');
      cellGrad.addColorStop(0.5, '#10b981');
      cellGrad.addColorStop(1, '#064e3b');
      ctx.fillStyle = cellGrad;
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 1.8;
      ctx.fillRect(-w * 0.34, -h * 0.44, w * 0.68, h * 0.88);
      ctx.strokeRect(-w * 0.34, -h * 0.44, w * 0.68, h * 0.88);

      // Dark metallic end-caps
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.6;
      ctx.fillRect(-w * 0.52, -h * 0.54, w * 0.2, h * 1.08);
      ctx.strokeRect(-w * 0.52, -h * 0.54, w * 0.2, h * 1.08);
      ctx.fillRect(w * 0.32, -h * 0.54, w * 0.2, h * 1.08);
      ctx.strokeRect(w * 0.32, -h * 0.54, w * 0.2, h * 1.08);

      // Glowing plasma pulse core
      ctx.fillStyle = `rgba(236, 253, 245, ${pGlow.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawFieldItems(passMode = 'all') {
    for (const it of items) {
      const inDark = isInDarknessZone(it.y);
      const isIlluminated = (it.sonarRevealTimer || 0) > 0 || (it.superheatedTimer || 0) > 0 || (it.shiningTimer || 0) > 0;
      if (passMode === 'hidden' && (!inDark || isIlluminated)) continue;
      if (passMode === 'visible' && inDark && !isIlluminated) continue;

      if (passMode === 'hidden') {
        ctx.save();
        ctx.globalAlpha = 0.14;
        drawMaterialIcon(it.x, it.y, it, 1);
        ctx.restore();
        continue;
      }

      if (it.shiningTimer > 0) {
        const pulse = 0.85 + 0.2 * Math.sin(elapsed * 10);
        ctx.save();
        ctx.translate(it.x, it.y);
        if (!effectivePerfMode) {
          const aura = ctx.createRadialGradient(0, 0, it.radius * 0.3, 0, 0, it.radius * 2.5 * pulse);
          aura.addColorStop(0, 'rgba(254, 240, 138, 0.75)');
          aura.addColorStop(0.5, 'rgba(250, 204, 21, 0.35)');
          aura.addColorStop(1, 'rgba(56, 189, 248, 0)');
          ctx.fillStyle = aura;
          ctx.beginPath();
          ctx.arc(0, 0, it.radius * 2.5 * pulse, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, it.radius * 1.48 * pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // Superheated Ore (launched by Umbra-9 Tidal Geyser: +1 bonus, amber glow)
      if ((it.superheatedTimer || 0) > 0) {
        const pulse = 0.9 + 0.14 * Math.sin(elapsed * 12);
        ctx.save();
        ctx.translate(it.x, it.y);
        if (!effectivePerfMode) {
          const hotAura = ctx.createRadialGradient(0, 0, it.radius * 0.25, 0, 0, it.radius * 2.15 * pulse);
          hotAura.addColorStop(0, 'rgba(251, 146, 60, 0.65)');
          hotAura.addColorStop(0.6, 'rgba(234, 88, 12, 0.26)');
          hotAura.addColorStop(1, 'rgba(234, 88, 12, 0)');
          ctx.fillStyle = hotAura;
          ctx.beginPath();
          ctx.arc(0, 0, it.radius * 2.15 * pulse, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = '#fb923c';
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.arc(0, 0, it.radius * 1.32 * pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      drawMaterialIcon(it.x, it.y, it, 1);

      // Sonar revealed highlight ring in darkness
      if ((it.sonarRevealTimer || 0) > 0 && inDark) {
        const sAlpha = Math.min(1, it.sonarRevealTimer * 0.8);
        ctx.save();
        ctx.globalAlpha = sAlpha * 0.85;
        ctx.strokeStyle = '#2dd4bf';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(it.x, it.y, it.radius + 7, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      if ((it.superheatedTimer || 0) > 0 && !(it.shiningTimer > 0)) {
        ctx.save();
        ctx.font = '800 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(28, 12, 6, 0.9)';
        ctx.beginPath();
        ctx.roundRect(it.x - 28, it.y - it.radius - 20, 56, 15, 5);
        ctx.fill();
        ctx.strokeStyle = '#fb923c';
        ctx.lineWidth = 1.1;
        ctx.stroke();
        ctx.fillStyle = '#fed7aa';
        ctx.fillText(`+1 ${it.superheatedTimer.toFixed(1)}s`, it.x, it.y - it.radius - 9);
        ctx.restore();
      }

      if (it.revealPulse > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, it.revealPulse * 0.85);
        ctx.strokeStyle = it.color || '#2dd4bf';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(it.x, it.y, it.radius * (1.25 + (1.6 - it.revealPulse) * 0.35), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (it.shiningTimer > 0) {
        ctx.save();
        ctx.font = '800 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.roundRect(it.x - 28, it.y - it.radius - 22, 56, 16, 6);
        ctx.fill();
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.fillText(`2x ${it.shiningTimer.toFixed(1)}s`, it.x, it.y - it.radius - 10);
        ctx.restore();
      }
    }

    if (cargoDrone && passMode !== 'hidden') {
      if (!effectivePerfMode) {
        ctx.save();
        const pulse = 0.9 + 0.15 * Math.sin(elapsed * 12);
        const aura = ctx.createRadialGradient(cargoDrone.x, cargoDrone.y, 4, cargoDrone.x, cargoDrone.y, cargoDrone.radius * 2.4 * pulse);
        aura.addColorStop(0, 'rgba(250, 204, 21, 0.55)');
        aura.addColorStop(0.6, 'rgba(56, 189, 248, 0.25)');
        aura.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(cargoDrone.x, cargoDrone.y, cargoDrone.radius * 2.4 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      drawMaterialIcon(cargoDrone.x, cargoDrone.y, cargoDrone, 1);

      ctx.save();
      const droneTag = T('cv_drone_tag');
      ctx.font = '800 10.5px monospace';
      ctx.textAlign = 'center';
      const tagW = Math.max(88, Math.ceil(ctx.measureText(droneTag).width) + 16);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.beginPath();
      ctx.roundRect(cargoDrone.x - tagW / 2, cargoDrone.y - cargoDrone.radius - 22, tagW, 16, 6);
      ctx.fill();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.fillText(droneTag, cargoDrone.x, cargoDrone.y - cargoDrone.radius - 10);
      ctx.restore();
    }
  }

  function drawHookAndRig() {
    const tip = getHookTip();
    const state = getState();
    const capacity = state.upgrades.multiGrab || 1;

    const recoilX = -Math.cos(rigRecoilAngle) * rigRecoil * 6.5;
    const recoilY = -Math.sin(rigRecoilAngle) * rigRecoil * 6.5;

    if (hook.state === 'swinging') {
      ctx.save();
      ctx.strokeStyle = (phase === 'core' && timeWarpTimer > 0)
        ? 'rgba(192, 132, 252, 0.55)'
        : (overchargedShots > 0 ? 'rgba(250, 204, 21, 0.38)' : 'rgba(148, 163, 184, 0.24)');
      ctx.lineWidth = (phase === 'core' && timeWarpTimer > 0) ? 2.0 : 1.4;
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      ctx.moveTo(hook.originX, hook.originY);
      ctx.lineTo(
        hook.originX + Math.cos(hook.angle) * 280,
        hook.originY + Math.sin(hook.angle) * 280
      );
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    if (hook.state !== 'broken' && hook.state !== 'repairing') {
      // Fast launch fading motion trail
      if (hookTrail.length > 1) {
        ctx.save();
        for (let i = 1; i < hookTrail.length; i++) {
          const p0 = hookTrail[i - 1];
          const p1 = hookTrail[i];
          const a = Math.max(0, p1.life) * 0.42;
          ctx.strokeStyle = p1.overcharged
            ? `rgba(245, 158, 11, ${a.toFixed(2)})`
            : `rgba(45, 212, 191, ${a.toFixed(2)})`;
          ctx.lineWidth = Math.max(1, (i / hookTrail.length) * 6.5);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Tensioned braided / segmented steel cable
      ctx.save();
      let cableAccent = hook.isOverchargedShot ? '#f59e0b' : '#cbd5e1';
      if (hook.hazardSlowed) {
        cableAccent = phase === 'orbit' ? '#67e8f9' : '#f97316';
      } else if (hook.inHazardZone && hook.hazardLevel > 15) {
        cableAccent = phase === 'orbit' ? '#2dd4bf' : '#ef4444';
      }
      const startX = hook.originX + recoilX * 0.5;
      const startY = hook.originY + recoilY * 0.5;
      const hasWindBend = Math.hypot(hook.windOffsetX || 0, hook.windOffsetY || 0) > 1.0;
      const ctrlX = (startX + tip.x) * 0.5 - (hook.windOffsetX || 0) * 0.42;
      const ctrlY = (startY + tip.y) * 0.5 - (hook.windOffsetY || 0) * 0.42;

      function traceCablePath() {
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        if (hasWindBend) {
          ctx.quadraticCurveTo(ctrlX, ctrlY, tip.x, tip.y);
        } else {
          ctx.lineTo(tip.x, tip.y);
        }
      }

      // Dark outer steel sleeve
      ctx.strokeStyle = '#18202c';
      ctx.lineWidth = hook.caughtItems.length > 0 ? 5.2 : 4.2;
      traceCablePath();
      ctx.stroke();

      // Core tensioned steel wire
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = hook.caughtItems.length > 0 ? 2.8 : 2.1;
      traceCablePath();
      ctx.stroke();

      // Fine segmented braided steel sheen
      ctx.strokeStyle = cableAccent;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([5, 6]);
      traceCablePath();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      if (hook.caughtItems.length > 0) {
        const count = hook.caughtItems.length;
        hook.caughtItems.forEach((it, idx) => {
          let ox = 0;
          let oy = 0;
          if (count === 2) {
            const perp = hook.angle + Math.PI / 2;
            const side = (idx === 0 ? -15 : 15) * entityScale;
            ox = Math.cos(perp) * side + Math.cos(hook.angle) * (14 * entityScale);
            oy = Math.sin(perp) * side + Math.sin(hook.angle) * (14 * entityScale);
          } else if (count >= 3) {
            const perp = hook.angle + Math.PI / 2;
            const offsets = [
              { s: -18 * entityScale, f: 11 * entityScale },
              { s: 18 * entityScale, f: 11 * entityScale },
              { s: 0, f: 27 * entityScale }
            ];
            const o = offsets[idx] || { s: 0, f: 14 * entityScale };
            ox = Math.cos(perp) * o.s + Math.cos(hook.angle) * o.f;
            oy = Math.sin(perp) * o.s + Math.sin(hook.angle) * o.f;
          } else {
            ox = Math.cos(hook.angle) * (15 * entityScale);
            oy = Math.sin(hook.angle) * (15 * entityScale);
          }
          drawMaterialIcon(tip.x + ox, tip.y + oy, it, 0.85);
        });
      }

      // Articulated 2-joint industrial mechanical claw
      ctx.save();
      ctx.translate(tip.x, tip.y);
      ctx.rotate(hook.angle);
      ctx.scale(entityScale, entityScale);

      // Blast Shield Lv 3 subtle teal energy ring
      if (blastShieldArmor > 0) {
        ctx.strokeStyle = 'rgba(45, 212, 191, 0.65)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(7, 0, 23, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (hook.hazardSlowed) {
        ctx.fillStyle = phase === 'orbit' ? 'rgba(45, 212, 191, 0.25)' : 'rgba(239, 68, 68, 0.28)';
        ctx.beginPath();
        ctx.arc(7, 0, 25, 0, Math.PI * 2);
        ctx.fill();
      } else if (hook.isOverchargedShot) {
        ctx.fillStyle = 'rgba(245, 158, 11, 0.22)';
        ctx.beginPath();
        ctx.arc(7, 0, 22, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2-Joint Articulated Pincers (Upper arm -> Riveted Elbow -> Lower serrated jaw)
      const openAmt = hook.clawOpen;
      const shoulderX = 4;
      const elbowX = 14 + openAmt * 2;
      const elbowY = 9 + openAmt * 11;
      const jawTipX = 26 - openAmt * 3;
      const jawTipY = 4 + openAmt * 7;

      const jawMetal = hook.hazardSlowed
        ? (phase === 'orbit' ? '#bae6fd' : '#fdba74')
        : '#cbd5e1';

      for (const side of [-1, 1]) {
        // Upper mechanical strut
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 3.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(shoulderX, side * 5);
        ctx.lineTo(elbowX, side * elbowY);
        ctx.stroke();

        // Lower articulated claw jaw
        ctx.strokeStyle = jawMetal;
        ctx.lineWidth = 3.1;
        ctx.beginPath();
        ctx.moveTo(elbowX, side * elbowY);
        ctx.lineTo(jawTipX, side * jawTipY);
        ctx.lineTo(jawTipX - 3, side * (jawTipY - 3.5));
        ctx.stroke();

        // Elbow hydraulic rivet joint
        ctx.fillStyle = capacity >= 3 ? '#f59e0b' : (capacity === 2 ? '#2dd4bf' : '#94a3b8');
        ctx.strokeStyle = '#0a0c10';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(elbowX, side * elbowY, 2.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Central Multi-Grab Lv.3 tungsten prong (when Drill Bit is not replacing center nose)
      const drillLvl = getEquippedDrillLevel(state);
      if (drillLvl >= 1) {
        // Spinning/gleaming modular Drill Bit mounted on claw nose
        const spinSpeed = hook.state === 'extending' ? 28 : 11;
        const spinPhase = (elapsed * spinSpeed) % 1;
        const drillColor = drillLvl >= 3 ? '#fbbf24' : (drillLvl === 2 ? '#2dd4bf' : '#cbd5e1');

        if (!effectivePerfMode) {
          ctx.fillStyle = drillLvl >= 3 ? 'rgba(245, 158, 11, 0.26)' : 'rgba(45, 212, 191, 0.18)';
          ctx.beginPath();
          ctx.arc(22, 0, 12, 0, Math.PI * 2);
          ctx.fill();
        }

        // Tapered industrial auger cone
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = drillColor;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(7, -6.5);
        ctx.lineTo(31, 0);
        ctx.lineTo(7, 6.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Animated scrolling spiral flutes across the drill bit
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 1.4;
        for (let s = 0; s < 3; s++) {
          const frac = ((s / 3) + spinPhase) % 1;
          const fx = 9 + frac * 18;
          const halfH = Math.max(1.2, (1 - (fx - 7) / 24) * 5.6);
          ctx.beginPath();
          ctx.moveTo(fx - 2.2, -halfH);
          ctx.lineTo(fx + 2.2, halfH);
          ctx.stroke();
        }

        // Glowing tip point
        ctx.fillStyle = drillLvl >= 3 ? '#fef08a' : drillColor;
        ctx.beginPath();
        ctx.arc(31, 0, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (capacity >= 3) {
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(6, 0);
        ctx.lineTo(22, 0);
        ctx.stroke();
      }

      // Armored winch collar housing
      ctx.fillStyle = '#1e2530';
      ctx.strokeStyle = capacity >= 3 ? '#f59e0b' : (capacity === 2 ? '#2dd4bf' : '#94a3b8');
      ctx.lineWidth = 1.8;
      ctx.fillRect(-10, -8, 16, 16);
      ctx.strokeRect(-10, -8, 16, 16);

      // Shoulder bolts
      ctx.fillStyle = '#e5eaf0';
      ctx.fillRect(-4, -5, 4, 2.5);
      ctx.fillRect(-4, 2.5, 4, 2.5);

      ctx.restore();

      if (capacity > 1 && (hook.state === 'extending' || hook.state === 'retracting')) {
        ctx.save();
        const py = tip.y - 26;
        for (let i = 0; i < capacity; i++) {
          const px = tip.x - ((capacity - 1) * 9) / 2 + i * 9;
          ctx.fillStyle = i < hook.caughtItems.length ? '#2dd4bf' : 'rgba(10,12,16,0.85)';
          ctx.strokeStyle = i < hook.caughtItems.length ? '#99f6e4' : '#64748b';
          ctx.lineWidth = 1.3;
          ctx.fillRect(px - 3, py - 3, 6, 6);
          ctx.strokeRect(px - 3, py - 3, 6, 6);
        }
        ctx.restore();
      }
    }

    // Industrial Salvage Turret Base
    ctx.save();
    ctx.translate(hook.originX + recoilX, hook.originY + recoilY);
    ctx.scale(entityScale, entityScale);
    const flip = phase === 'orbit' ? 1 : -1;

    ctx.fillStyle = '#161b24';
    ctx.strokeStyle = '#3a475c';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-48, flip * 20);
    ctx.lineTo(-34, -flip * 14);
    ctx.lineTo(34, -flip * 14);
    ctx.lineTo(48, flip * 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Amber hazard trim stripes on turret flanks
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(-36, flip * 4, 10, 3);
    ctx.fillRect(26, flip * 4, 10, 3);

    ctx.fillStyle = '#0c0f15';
    ctx.strokeStyle = planet.mines ? '#f59e0b' : (planet.hazard ? '#ef4444' : '#2dd4bf');
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = hook.state === 'broken'
      ? '#ef4444'
      : (hook.state === 'repairing'
        ? (hook.repairSuccess ? '#2dd4bf' : '#f59e0b')
        : (hook.hazardSlowed ? '#f59e0b' : (overchargedShots > 0 ? '#fbbf24' : '#2dd4bf')));
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();

    // Equipped Sonar Module emitter arcs on turret base
    if (getEquippedSonarLevel(state) >= 1) {
      const sweep = 0.55 + 0.45 * Math.sin(elapsed * 5.2);
      ctx.strokeStyle = `rgba(45, 212, 191, ${sweep.toFixed(2)})`;
      ctx.lineWidth = 1.6;
      const arcStart = phase === 'orbit' ? -Math.PI * 0.82 : Math.PI * 0.18;
      const arcEnd = phase === 'orbit' ? -Math.PI * 0.18 : Math.PI * 0.82;
      ctx.beginPath();
      ctx.arc(0, 0, 23, arcStart, arcEnd);
      ctx.stroke();
    }
    ctx.restore();

    if (hook.state === 'repairing') {
      const barW = 148;
      const barH = 12;
      const bx = hook.originX - barW / 2;
      const by = Math.min(H - 22, hook.originY + 34);
      const progress = Math.min(1, Math.max(0, 1 - hook.repairRemaining / Math.max(0.01, hook.repairDuration)));
      const fillColor = hook.repairSuccess ? '#4ade80' : '#f97316';

      ctx.save();
      ctx.fillStyle = 'rgba(7, 12, 26, 0.92)';
      ctx.strokeStyle = fillColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx - 8, by - 19, barW + 16, barH + 26, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '700 10.5px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(T('cv_repairing', { sec: Math.max(0, hook.repairRemaining).toFixed(1) }), hook.originX, by - 6);

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(bx, by, barW, barH, 6);
      ctx.fill();

      ctx.fillStyle = fillColor;
      ctx.beginPath();
      ctx.roundRect(bx, by, Math.max(4, barW * progress), barH, 6);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawParticlesAndTexts() {
    for (const p of fxParticles) {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    for (const sp of sparkStreaks) {
      const a = Math.max(0, sp.life / sp.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = sp.color;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sp.x, sp.y);
      ctx.lineTo(sp.x - sp.vx * 0.035, sp.y - sp.vy * 0.035);
      ctx.stroke();
      ctx.restore();
    }

    for (const ft of floatingTexts) {
      const a = Math.max(0, Math.min(1, ft.life / (ft.maxLife * 0.6)));
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = `800 ${ft.size}px "Segoe UI", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(2, 6, 23, 0.9)';
      ctx.fillText(ft.text, ft.x + 1.5, ft.y + 1.5);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  function drawCanvasBanner() {
    if (statusBanner.timer <= 0 || !statusBanner.text) return;
    const alpha = Math.min(1, statusBanner.timer * 1.4);
    ctx.save();
    ctx.globalAlpha = alpha;
    const y = phase === 'core' ? 28 : H - 28;
    const tr = getTrackerSafeRect();

    const overlapsTrackerY = (y >= tr.y - 18 && y <= tr.y + tr.h + 18);
    const maxSafeRight = overlapsTrackerY ? Math.max(260, tr.x - 10) : (W - 16);
    const availW = Math.max(220, maxSafeRight - 16);
    const centerX = overlapsTrackerY ? (16 + availW / 2) : (W / 2);

    ctx.font = '700 12.5px "Segoe UI", system-ui, sans-serif';
    const textW = ctx.measureText(statusBanner.text).width;
    const boxW = Math.min(availW, textW + 32);
    const boxX = Math.max(12, Math.min(maxSafeRight - boxW, centerX - boxW / 2));

    ctx.fillStyle = 'rgba(9, 13, 28, 0.90)';
    ctx.strokeStyle = statusBanner.color;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(boxX, y - 15, boxW, 28, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = statusBanner.color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(statusBanner.text, boxX + boxW / 2, y - 1, boxW - 18);
    ctx.restore();
  }

  function loop(ts) {
    if (!running) return;
    const rawDt = Math.max(0, (ts - lastTimestamp) / 1000);
    lastTimestamp = ts;

    // Instant zoom / viewport sync: detect browser zoom (Ctrl+Scroll / DPR / parent resize) without lag
    if (canvas && canvas.parentElement) {
      const rect = canvas.parentElement.getBoundingClientRect();
      const cw = Math.max(280, Math.floor(rect.width || window.innerWidth));
      const ch = Math.max(180, Math.floor(rect.height || (window.innerHeight - 96)));
      const dprNow = effectivePerfMode ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      if (cw !== canvasCssW || ch !== canvasCssH || dprNow !== activeDpr) {
        resizeCanvas(true);
      }
    }

    // Runtime adaptive auto-downgrade: only trigger if < 40 FPS continuously for ~3.2s in 'auto' mode
    if (!paused && !qte.active && !zoneCleared && (getSettingsSafe().graphics || 'auto') === 'auto' && !autoDowngraded) {
      if (rawDt > 0.025 && rawDt < 0.5) {
        lowFpsTimer += rawDt;
        if (lowFpsTimer >= 3.2) {
          autoDowngraded = true;
          lowFpsTimer = 0;
          applyGraphicsSettings();
        }
      } else if (rawDt <= 0.025) {
        lowFpsTimer = Math.max(0, lowFpsTimer - rawDt * 1.5);
      }
    }

    const dt = Math.min(0.05, rawDt);
    update(dt);
    if (running) {
      draw();
      rafId = requestAnimationFrame(loop);
    }
  }

  return {
    init,
    startMission,
    stopMission,
    abortMission,
    setPaused,
    togglePause,
    isPaused: () => paused,
    getEffectiveInventory,
    fireHook,
    resolveQTE,
    triggerTimeWarp,
    triggerMagneticPulse,
    triggerSonar,
    applyGraphicsSettings,
    clientToWorld,
    getWorldMetrics: () => ({
      worldW: W,
      worldH: H,
      canvasCssW,
      canvasCssH,
      worldScale,
      offsetX,
      offsetY,
      entityScale,
      hookOriginX: hook.originX,
      hookOriginY: hook.originY,
      launchSpeed: hook.launchSpeed
    }),
    isPerfMode: () => effectivePerfMode,
    isRunning: () => running,
    getSnapshot: getMissionSnapshot
  };
})();

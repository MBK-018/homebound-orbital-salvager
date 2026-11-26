// ORBITWELD — Developer-Only 3-Profile Headless Balance Simulation & Feedback Bot
// Activated ONLY when URL contains ?devbot=1. NEVER reads or writes localStorage!

(() => {
  const params = new URLSearchParams(window.location.search);
  if (params.get('devbot') !== '1') return;

  const MAX_RUNS_PER_GAME = 160;
  const GAMES_PER_PROFILE = 10;
  const DT = 1 / 60;

  // Virtual World constants mirrored from game.js (Landscape 1280x720)
  const W = 1280;
  const H = 720;
  const ENTITY_SCALE = 1.0;
  const EDGE_PAD_X = 64;
  const EDGE_PAD_Y = 50;
  const CONE_HALF_RAD = (78 * Math.PI) / 180;
  const MAX_ENERGY = 100;
  const ENERGY_REGEN_PER_SEC = 1.8;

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

  const STORM_LEVELS = {
    1: { level: 1, force: 68,  maxDrift: 65 },
    2: { level: 2, force: 124, maxDrift: 118 },
    3: { level: 3, force: 188, maxDrift: 168 }
  };

  // ==================== ISOLATED IN-MEMORY MOCK STATE ====================

  function createMockState() {
    const GD = window.GameData;
    const inv = {};
    for (const id of Object.keys(GD.MATERIALS)) inv[id] = 0;
    const atts = {};
    for (const id of Object.keys(GD.HOOK_ATTACHMENTS || {})) atts[id] = 0;
    return {
      isBotMock: true,
      currentPlanet: 'aethel',
      unlockedPlanets: ['aethel'],
      inventory: inv,
      upgrades: {
        multiGrab: 1,
        winchMotor: 1,
        thermalCoating: 0,
        heatShield: 0,
        blastShield: 0
      },
      abilities: {
        timeWarp: 0,
        magneticPulse: 0,
        thermalMemory: false,
        overchargedQte: false
      },
      attachments: atts,
      dualAttachmentSlot: false,
      equippedAttachments: [],
      consumables: { emergencyRepairKit: 0 },
      lastPhase: null,
      lastPhasePlanetId: null,
      builtStages: []
    };
  }

  function canAfford(inv, cost) {
    if (!cost) return false;
    for (const [k, v] of Object.entries(cost)) {
      if ((inv[k] || 0) < v) return false;
    }
    return true;
  }

  function spend(inv, cost) {
    for (const [k, v] of Object.entries(cost)) {
      inv[k] = Math.max(0, (inv[k] || 0) - v);
    }
  }

  function isShipComplete(state, shipId) {
    const ship = window.GameData.SHIPS.find(s => s.id === shipId);
    return ship ? ship.stages.every(st => state.builtStages.includes(st.id)) : false;
  }

  function getNextShipStage(state) {
    for (const ship of window.GameData.SHIPS) {
      for (let i = 0; i < ship.stages.length; i++) {
        const st = ship.stages[i];
        if (!state.builtStages.includes(st.id)) {
          return { ship, stage: st, stageIndex: i };
        }
      }
    }
    return null;
  }

  function getMaxSlots(state) {
    return state.dualAttachmentSlot ? 2 : 1;
  }

  function equipForMission(state, planetId, profile) {
    const maxSlots = getMaxSlots(state);
    const hasDrill = (state.attachments.drill || 0) >= 1;
    const hasSonar = (state.attachments.sonar || 0) >= 1;
    const eq = [];
    if (profile === 'RUSH') {
      state.equippedAttachments = [];
      return;
    }
    if (planetId === 'umbra9') {
      if (hasSonar) eq.push('sonar');
      if (hasDrill && eq.length < maxSlots) eq.push('drill');
    } else {
      if (hasDrill) eq.push('drill');
      if (hasSonar && eq.length < maxSlots) eq.push('sonar');
    }
    state.equippedAttachments = eq.slice(0, maxSlots);
  }

  // ==================== HEADLESS VIRTUAL WORLD RUN SIMULATOR ====================

  function simulateMissionRun(state, planetId, phase, profile) {
    const GD = window.GameData;
    const planet = GD.PLANETS[planetId] || GD.PLANETS.aethel;
    const originX = Math.round(W / 2);
    const originY = phase === 'core' ? Math.round(H * 0.155) : Math.round(H * 0.865);
    const minAngle = (phase === 'core' ? Math.PI / 2 : -Math.PI / 2) - CONE_HALF_RAD;
    const maxAngle = (phase === 'core' ? Math.PI / 2 : -Math.PI / 2) + CONE_HALF_RAD;

    const drillLvl = state.equippedAttachments.includes('drill') ? (state.attachments.drill || 0) : 0;
    const sonarLvl = state.equippedAttachments.includes('sonar') ? (state.attachments.sonar || 0) : 0;
    const sonarCfg = sonarLvl >= 1 ? GD.HOOK_ATTACHMENTS.sonar.levels[sonarLvl - 1] : null;
    const twLvl = profile === 'TACTICAL' ? (state.abilities.timeWarp || 0) : 0;
    const twCfg = twLvl >= 1 ? GD.ABILITIES.timeWarp.levels[twLvl - 1] : null;
    const mpLvl = profile === 'TACTICAL' ? (state.abilities.magneticPulse || 0) : 0;
    const mpCfg = mpLvl >= 1 ? GD.ABILITIES.magneticPulse.levels[mpLvl - 1] : null;
    const capacity = state.upgrades.multiGrab || 1;
    const winchCfg = GD.UPGRADES.winchMotor.levels[(state.upgrades.winchMotor || 1) - 1] || { speedMult: 1, weightFactor: 1.0 };
    const winchMult = winchCfg.speedMult || 1;
    const weightFactor = winchCfg.weightFactor ?? 1.0;
    const shieldLvl = state.upgrades.blastShield || 0;
    const viewportSpeedScale = H / 640;

    let nextUid = 1;
    const items = [];
    const mines = [];

    function isWithinCone(x, y) {
      const dx = x - originX;
      const dy = y - originY;
      if (Math.hypot(dx, dy) < 92) return false;
      const ang = Math.atan2(dy, dx);
      return ang >= minAngle + 0.045 && ang <= maxAngle - 0.045;
    }

    function isSafeArea(x, y) {
      if (x < EDGE_PAD_X || x > W - EDGE_PAD_X || y < EDGE_PAD_Y || y > H - EDGE_PAD_Y) return false;
      // Right ship-tracker box
      const trX = W - 266;
      const trY = phase === 'orbit' ? H - 220 : 0;
      if (x >= trX && x <= W && y >= trY && y <= trY + 220) return false;
      return true;
    }

    function isFree(x, y, minDist) {
      for (const it of items) if (Math.hypot(it.x - x, it.y - y) < minDist) return false;
      for (const m of mines) if (Math.hypot(m.x - x, m.y - y) < minDist) return false;
      return true;
    }

    function sampleCore(yMin, yMax) {
      const y = yMin + Math.random() * Math.max(18, yMax - yMin);
      const dy = Math.max(70, y - originY);
      const maxDx = Math.tan(CONE_HALF_RAD - 0.06) * dy;
      const minX = Math.max(EDGE_PAD_X, originX - maxDx);
      const maxX = Math.min(W - EDGE_PAD_X, originX + maxDx);
      return { x: minX + Math.random() * Math.max(20, maxX - minX), y };
    }

    function makeItem(defId, isJunk, x, y, vx = 0) {
      const def = isJunk ? GD.JUNK_ITEMS[defId] : GD.MATERIALS[defId];
      const sc = 0.95 + Math.random() * 0.16;
      return {
        uid: nextUid++,
        matId: def.id,
        isJunk: !!isJunk,
        isGeode: false,
        isRare: !isJunk && !def.common,
        metal: !!def.metal,
        energyReward: def.energyReward || 0,
        radius: Math.max(10, Math.round(def.radius * sc * ENTITY_SCALE)),
        weight: +(def.weight * sc).toFixed(2),
        x, y, vx,
        magVx: 0, magVy: 0,
        shiningTimer: 0,
        sonarRevealTimer: 0,
        superheatedTimer: 0,
        geyserVy: 0,
        wasShiningCatch: false,
        wasSuperheatedCatch: false,
        lastGeyserUid: 0,
        yieldMultiplier: 1
      };
    }

    function makeGeode(x, y, vx = 0) {
      const sc = 0.96 + Math.random() * 0.14;
      return {
        uid: nextUid++,
        matId: 'geode',
        isJunk: false,
        isGeode: true,
        isRare: false,
        metal: false,
        energyReward: 0,
        radius: Math.max(13, Math.round(25 * sc * ENTITY_SCALE)),
        weight: 1.8,
        x, y, vx,
        magVx: 0, magVy: 0,
        shiningTimer: 0,
        sonarRevealTimer: 0,
        superheatedTimer: 0,
        geyserVy: 0,
        wasShiningCatch: false,
        wasSuperheatedCatch: false,
        lastGeyserUid: 0,
        yieldMultiplier: 1
      };
    }

    // Spawn field mirroring game.js exactly
    if (phase === 'core') {
      const deepLineY = planet.hazard ? H * planet.coreHazardRatio : H * planet.coreDeepRatio;
      const rareMat = planet.coreUnique;
      const placeBand = (defId, isJunk, yMin, yMax, minDist) => {
        for (const d of [minDist, 64, 42]) {
          for (let t = 0; t < 70; t++) {
            const pt = sampleCore(yMin, yMax);
            if (isSafeArea(pt.x, pt.y) && isWithinCone(pt.x, pt.y) && isFree(pt.x, pt.y, d)) {
              items.push(makeItem(defId, isJunk, pt.x, pt.y, 0));
              return;
            }
          }
        }
        const pt = sampleCore(yMin, yMax);
        items.push(makeItem(defId, isJunk, pt.x, pt.y, 0));
      };

      for (let i = 0; i < 5; i++) placeBand(rareMat, false, deepLineY + 26, H - EDGE_PAD_Y, 88);
      const nearYMin = originY + 84;
      const midYMax = Math.max(nearYMin + 34, deepLineY - 20);
      for (let i = 0; i < 6; i++) placeBand('titanium', false, nearYMin, midYMax, 88);
      for (let i = 0; i < 3; i++) placeBand('slagRock', true, nearYMin, midYMax - 6, 82);

      const geodeCount = 2 + Math.floor(Math.random() * 3);
      for (let g = 0; g < geodeCount; g++) {
        for (let t = 0; t < 60; t++) {
          const pt = sampleCore(nearYMin + 18, H - EDGE_PAD_Y - 10);
          if (isSafeArea(pt.x, pt.y) && isWithinCone(pt.x, pt.y) && isFree(pt.x, pt.y, 58)) {
            items.push(makeGeode(pt.x, pt.y, 0));
            break;
          }
        }
      }

      if (planet.mines) {
        const targetMines = planet.darkness ? 5 : 6;
        const mineMinY = originY + 125;
        const mineMaxY = H - EDGE_PAD_Y - 22;
        for (let m = 0; m < targetMines; m++) {
          for (let t = 0; t < 80; t++) {
            const pt = sampleCore(mineMinY, mineMaxY);
            if (isSafeArea(pt.x, pt.y) && isWithinCone(pt.x, pt.y) && isFree(pt.x, pt.y, 54)) {
              mines.push({
                uid: nextUid++, type: 'plasma', x: pt.x, y: pt.y, vx: 0,
                radius: 22, blastRadius: 145, sonarRevealTimer: 0, sonarMarkedTimer: 0
              });
              break;
            }
          }
        }
      }
    } else {
      const deepLineY = planet.hazard ? H * planet.orbitHazardRatio : H * planet.orbitDeepRatio;
      const rareMat = planet.orbitUnique;
      const coneX = (y) => {
        const maxDx = Math.tan(CONE_HALF_RAD - 0.06) * Math.max(70, originY - y);
        return { minX: Math.max(EDGE_PAD_X, originX - maxDx), maxX: Math.min(W - EDGE_PAD_X, originX + maxDx) };
      };
      const highTop = Math.max(EDGE_PAD_Y + 6, deepLineY * 0.28);
      const highBot = Math.max(highTop + 38, deepLineY - 24);
      const highLanes = [{ y: highTop, speed: 84, dir: 1, count: 3 }, { y: highBot, speed: 98, dir: -1, count: 2 }];
      for (const lane of highLanes) {
        const b = coneX(lane.y);
        const seg = Math.max(120, b.maxX - b.minX) / lane.count;
        for (let i = 0; i < lane.count; i++) {
          const x = b.minX + i * seg + seg * (0.2 + Math.random() * 0.6);
          items.push(makeItem(rareMat, false, x, lane.y, lane.dir * (lane.speed + (Math.random() - 0.5) * 12)));
        }
      }
      const safeTop = deepLineY + 28;
      const hardBot = Math.min(originY - 78, H - 220 - 24);
      const safeSpan = Math.max(62, hardBot - safeTop);
      const midLanes = [
        { y: safeTop + safeSpan * 0.1, speed: 90, dir: 1, list: [['circuit', false], ['spaceScrap', true], ['circuit', false]] },
        { y: safeTop + safeSpan * 0.5, speed: 78, dir: -1, list: [['circuit', false], ['circuit', false], ['spaceScrap', true]] },
        { y: safeTop + safeSpan * 0.9, speed: 68, dir: 1, list: [['circuit', false], ['spaceScrap', true], ['circuit', false]] }
      ];
      for (const lane of midLanes) {
        const b = coneX(lane.y);
        const seg = Math.max(120, b.maxX - b.minX) / lane.list.length;
        lane.list.forEach(([defId, isJunk], i) => {
          const x = b.minX + i * seg + seg * (0.2 + Math.random() * 0.6);
          items.push(makeItem(defId, isJunk, x, Math.min(hardBot, lane.y), lane.dir * lane.speed));
        });
      }
      const orbitGeodeCount = 2 + Math.floor(Math.random() * 3);
      for (let g = 0; g < orbitGeodeCount; g++) {
        const gy = Math.max(EDGE_PAD_Y + 12, Math.min(hardBot, safeTop + safeSpan * (0.2 + g * 0.2)));
        const b = coneX(gy);
        const gx = b.minX + Math.random() * Math.max(120, b.maxX - b.minX);
        items.push(makeGeode(gx, gy, (g % 2 === 0 ? 1 : -1) * 62));
      }
      if (planet.mines) {
        const empLanes = [{ y: highTop, vx: -94 }, { y: highBot, vx: 102 }, { y: safeTop + safeSpan * 0.14, vx: -92 }];
        empLanes.forEach((el, idx) => {
          const b = coneX(el.y);
          const x = b.minX + ((idx + 0.45) / 3) * Math.max(140, b.maxX - b.minX);
          mines.push({
            uid: nextUid++, type: 'emp', x, y: Math.min(hardBot, el.y), vx: el.vx,
            radius: 21, blastRadius: 120, sonarRevealTimer: 0, sonarMarkedTimer: 0
          });
        });
      }
    }

    // Active run variables
    let timeRem = planet.roundDuration;
    let missionElapsed = 0;
    let energy = 25;
    let timeWarpTimer = 0;
    let thermalMemoryTimer = (
      profile === 'TACTICAL' && state.abilities.thermalMemory &&
      state.lastPhase && state.lastPhase !== phase && state.lastPhasePlanetId === planet.id
    ) ? GD.ABILITIES.thermalMemory.duration : 0;
    let overchargedShots = 0;
    let blastShieldArmor = (planet.mines && shieldLvl >= 3) ? 1 : 0;

    let sonarCooldown = sonarCfg ? 0.5 : 0;
    let sonarAutoTimer = sonarCfg ? 0.85 : 0;
    const sonarWaves = [];

    // 8-Dir Global Storm state (Umbra-9)
    const storm = {
      active: !!planet.storms,
      dirIndex: Math.floor(Math.random() * 8),
      nextDirIndex: 0,
      level: Math.random() < 0.55 ? 1 : 2,
      nextLevel: 1,
      dx: 1, dy: 0, force: 68, maxDrift: 65,
      fromDx: 1, fromDy: 0, fromForce: 68, fromMaxDrift: 65,
      holdTimer: 6.2 + Math.random() * 2.4,
      transTimer: 0,
      isTransitioning: false
    };
    if (storm.active) {
      const sd = STORM_DIRECTIONS[storm.dirIndex];
      const sc = STORM_LEVELS[storm.level];
      storm.dx = sd.dx; storm.dy = sd.dy; storm.force = sc.force; storm.maxDrift = sc.maxDrift;
    }

    // Tidal Geysers (Umbra-9 Core)
    const geysers = [];
    let geyserTimer = 3.8;

    // Rare event (40% chance)
    const rareScheduled = Math.random() < 0.40;
    const rareAt = 15 + Math.random() * 10;
    let rareDone = false;
    let cargoDrone = null;

    // Hook state
    const hook = {
      angle: phase === 'core' ? Math.PI / 2 : -Math.PI / 2,
      swingDir: 1,
      length: 30,
      baseLength: 30,
      state: 'swinging',
      caughtItems: [],
      hazardLevel: 0,
      hazardSlowed: false,
      isOverchargedShot: false,
      windOffsetX: 0,
      windOffsetY: 0,
      magneticBoostMult: 1.0,
      repairRem: 0
    };

    const collected = {};
    const spent = {};
    let kitsUsed = 0;
    let totalCollected = 0;
    let geodesCracked = 0;
    let qUsed = 0;
    let eUsed = 0;
    let sonarUsed = 0;
    let eFiredThisShot = false;

    // Bot human reaction & aim error state
    let reactionDelay = 0;
    let pendingAimErr = 0;
    let chosenTargetUid = null;

    function isInDarkness(y) {
      if (!planet.darkness) return false;
      return phase === 'orbit' ? y < H * planet.orbitDeepRatio : y > H * planet.coreDeepRatio;
    }

    function getTip() {
      return {
        x: originX + Math.cos(hook.angle) * hook.length + hook.windOffsetX,
        y: originY + Math.sin(hook.angle) * hook.length + hook.windOffsetY
      };
    }

    function fireSonar(isAuto) {
      if (!sonarCfg || sonarCooldown > 0) return false;
      sonarCooldown = sonarCfg.cooldown;
      sonarAutoTimer = sonarCfg.cooldown + 1.4;
      sonarWaves.push({
        x: originX, y: originY, r: 16, maxR: sonarCfg.range, speed: 680,
        revealDuration: sonarCfg.revealDuration, markMines: !!sonarCfg.markMines
      });
      if (!isAuto) sonarUsed++;
      else sonarUsed++;
      return true;
    }

    function handleBreak() {
      if ((state.consumables.emergencyRepairKit || 0) - kitsUsed > 0) {
        kitsUsed++;
        hook.state = 'swinging';
        hook.length = hook.baseLength;
        hook.caughtItems = [];
        hook.hazardLevel = 0;
        hook.hazardSlowed = false;
        hook.windOffsetX = 0;
        hook.windOffsetY = 0;
        return;
      }
      // Realistic human QTE accuracy: ~78% success
      const success = Math.random() < 0.78;
      const costObj = success ? GD.REPAIR_COST_HALF : GD.REPAIR_COST_FULL;
      let paidFull = true;
      for (const [mat, qty] of Object.entries(costObj)) {
        const avail = Math.max(0, (state.inventory[mat] || 0) + (collected[mat] || 0) - (spent[mat] || 0));
        if (avail < qty) paidFull = false;
        spent[mat] = (spent[mat] || 0) + Math.min(avail, qty);
      }
      let repairDur = success ? 1.0 : 3.0;
      if (!paidFull) repairDur += 1.5;
      if (success && paidFull && profile === 'TACTICAL' && state.abilities.overchargedQte) {
        overchargedShots = GD.ABILITIES.overchargedQte.charges;
      }
      hook.state = 'repairing';
      hook.length = hook.baseLength;
      hook.caughtItems = [];
      hook.hazardLevel = 0;
      hook.hazardSlowed = false;
      hook.windOffsetX = 0;
      hook.windOffsetY = 0;
      hook.repairRem = repairDur;
    }

    function handleMine(mine) {
      if (blastShieldArmor > 0) {
        blastShieldArmor--;
        return;
      }
      if (mine.type === 'plasma') {
        for (let i = items.length - 1; i >= 0; i--) {
          if (items[i].isJunk && Math.hypot(items[i].x - mine.x, items[i].y - mine.y) <= mine.blastRadius) {
            items.splice(i, 1);
          }
        }
        hook.caughtItems = [];
        if (shieldLvl >= 2) {
          hook.state = 'retracting';
          hook.length = Math.max(hook.baseLength, hook.length - 32);
        } else {
          handleBreak();
        }
      } else {
        hook.caughtItems = [];
        hook.state = 'retracting';
        energy = shieldLvl >= 1 ? Math.max(0, energy * 0.5) : 0;
      }
    }

    function countCollectibles() {
      let c = 0;
      for (const it of items) {
        if (it.isJunk) continue;
        if (it.isGeode && drillLvl < 1) continue;
        c++;
      }
      return c;
    }

    // Bot AI: pick best visible target and compute desired launch angle (with storm lead for TACTICAL)
    function pickBotAim() {
      const candidates = [];
      const nextGoal = getNextShipStage(state);
      const neededMats = nextGoal ? nextGoal.stage.cost : {};

      if (cargoDrone) {
        candidates.push({ obj: cargoDrone, score: 120, isDrone: true });
      }
      for (const it of items) {
        if (it.isGeode && drillLvl < 1) continue;
        const dark = isInDarkness(it.y);
        const visible = !dark || it.sonarRevealTimer > 0 || it.superheatedTimer > 0 || it.shiningTimer > 0;
        if (!visible) continue;

        let score = 0;
        if (it.isJunk) {
          // Only TACTICAL values junk when low on energy for Q/E
          score = (profile === 'TACTICAL' && (twCfg || mpCfg) && energy < 45) ? 28 : 4;
        } else if (it.isGeode) {
          score = drillLvl >= 3 ? 82 : (drillLvl === 2 ? 68 : 48);
        } else {
          score = it.isRare ? 76 : 44;
          if (neededMats[it.matId] && (state.inventory[it.matId] || 0) + (collected[it.matId] || 0) < neededMats[it.matId]) {
            score += 32;
          }
          if (it.superheatedTimer > 0) score += 55;
          if (it.shiningTimer > 0) score += 60;
        }
        // Slight preference for closer items to save round time
        const dist = Math.hypot(it.x - originX, it.y - originY);
        score -= dist * 0.032;
        candidates.push({ obj: it, score });
      }

      if (candidates.length === 0) {
        // Blind sweep in Umbra-9 darkness when no sonar/visible targets exist
        return { angle: (minAngle + maxAngle) * 0.5 + (Math.random() - 0.5) * 1.1, score: 10, uid: -1, highValue: false };
      }

      candidates.sort((a, b) => b.score - a.score);
      const launchSpd = 520 * viewportSpeedScale * winchMult * (overchargedShots > 0 ? 1.4 : 1.0);

      for (const cand of candidates.slice(0, 6)) {
        const t = cand.obj;
        const dist = Math.hypot(t.x - originX, t.y - originY);
        const flightTime = dist / Math.max(120, launchSpd);
        const orbitSlow = (phase === 'orbit' && timeWarpTimer > 0 && twCfg) ? twCfg.orbitSlowMult : 1.0;

        // Predict moving orbit target (TACTICAL predicts better than RUSH)
        const leadFactor = profile === 'TACTICAL' ? 0.88 : (profile === 'UPGRADE' ? 0.72 : 0.62);
        let aimX = t.x + (t.vx || 0) * orbitSlow * flightTime * leadFactor;
        let aimY = t.y;

        // TACTICAL reads the 8-direction Storm Compass & compensates for wind drift!
        if (storm.active && profile === 'TACTICAL') {
          const driftX = storm.dx * storm.force * flightTime * 0.55;
          const driftY = storm.dy * storm.force * flightTime * 0.55;
          aimX -= driftX * 0.78;
          aimY -= driftY * 0.78;
        } else if (storm.active && profile === 'UPGRADE') {
          // Slight intuition
          aimX -= storm.dx * storm.force * flightTime * 0.16;
          aimY -= storm.dy * storm.force * flightTime * 0.16;
        }

        const ang = Math.atan2(aimY - originY, aimX - originX);
        if (ang < minAngle + 0.03 || ang > maxAngle - 0.03) continue;

        // Check line-of-sight against visible/marked mines
        let blockedByMine = false;
        const vx = aimX - originX;
        const vy = aimY - originY;
        const lenSq = vx * vx + vy * vy || 1;
        for (const m of mines) {
          const mVisible = !isInDarkness(m.y) || m.sonarRevealTimer > 0 || m.sonarMarkedTimer > 0;
          if (!mVisible) continue;
          const proj = Math.max(0, Math.min(1, ((m.x - originX) * vx + (m.y - originY) * vy) / lenSq));
          const px = originX + vx * proj;
          const py = originY + vy * proj;
          const safePad = m.sonarMarkedTimer > 0 ? 44 : 35;
          if (Math.hypot(m.x - px, m.y - py) < safePad) {
            blockedByMine = true;
            break;
          }
        }
        if (blockedByMine && Math.random() < (profile === 'TACTICAL' ? 0.92 : 0.72)) continue;

        return {
          angle: ang,
          score: cand.score,
          uid: t.uid,
          highValue: cand.score >= 88 || !!t.superheatedTimer || !!t.shiningTimer || !!cand.isDrone
        };
      }

      const fb = candidates[0].obj;
      return {
        angle: Math.max(minAngle + 0.05, Math.min(maxAngle - 0.05, Math.atan2(fb.y - originY, fb.x - originX))),
        score: candidates[0].score,
        uid: fb.uid,
        highValue: false
      };
    }

    // Main headless fixed-timestep simulation loop (dt = 1/60s)
    while (timeRem > 0) {
      const dt = DT;
      const timerSlowMult = (timeWarpTimer > 0 && twCfg && twCfg.timerSlowMult) ? twCfg.timerSlowMult : 1.0;
      const qHookBoost = (timeWarpTimer > 0 && twCfg && twCfg.hookBoostMult) ? twCfg.hookBoostMult : 1.0;
      timeRem -= dt * timerSlowMult;
      missionElapsed += dt;
      energy = Math.min(MAX_ENERGY, energy + ENERGY_REGEN_PER_SEC * dt);
      if (timeWarpTimer > 0) timeWarpTimer = Math.max(0, timeWarpTimer - dt);
      if (thermalMemoryTimer > 0) thermalMemoryTimer = Math.max(0, thermalMemoryTimer - dt);

      if (rareScheduled && !rareDone && missionElapsed >= rareAt) {
        rareDone = true;
        if (phase === 'orbit') {
          const fromLeft = Math.random() < 0.5;
          cargoDrone = {
            uid: nextUid++, isCargoDrone: true, isJunk: false, isRare: true, metal: true,
            matId: planet.orbitUnique, radius: 23, weight: 1.0,
            x: fromLeft ? -36 : W + 36, y: 120 + Math.random() * 170,
            vx: fromLeft ? 190 : -190
          };
        } else {
          const cands = items.filter(it => !it.isJunk);
          if (cands.length > 0) cands[Math.floor(Math.random() * cands.length)].shiningTimer = 6.0;
        }
      }

      // Sonar update (auto + TACTICAL manual trigger when cooldown hits 0 on Umbra-9)
      if (sonarCfg) {
        if (sonarCooldown > 0) sonarCooldown = Math.max(0, sonarCooldown - dt);
        if (sonarAutoTimer > 0) sonarAutoTimer = Math.max(0, sonarAutoTimer - dt);
        if (profile === 'TACTICAL' && (planet.darkness || planet.mines) && sonarCooldown <= 0) {
          fireSonar(false);
        } else if (sonarAutoTimer <= 0 && sonarCooldown <= 0) {
          fireSonar(true);
        }
      }
      for (let i = sonarWaves.length - 1; i >= 0; i--) {
        const sw = sonarWaves[i];
        sw.r += sw.speed * dt;
        for (const it of items) {
          const d = Math.hypot(it.x - sw.x, it.y - sw.y);
          if (d <= sw.r + it.radius && d >= sw.r - 48) {
            it.sonarRevealTimer = Math.max(it.sonarRevealTimer, sw.revealDuration);
          }
        }
        for (const m of mines) {
          const d = Math.hypot(m.x - sw.x, m.y - sw.y);
          if (d <= sw.r + m.radius && d >= sw.r - 48) {
            m.sonarRevealTimer = Math.max(m.sonarRevealTimer, sw.revealDuration);
            if (sw.markMines) m.sonarMarkedTimer = Math.max(m.sonarMarkedTimer, sw.revealDuration);
          }
        }
        if (sw.r >= sw.maxR) sonarWaves.splice(i, 1);
      }

      // Umbra-9 8-Direction Global Storm update
      if (storm.active) {
        if (storm.isTransitioning) {
          storm.transTimer += dt;
          const rawT = Math.min(1, storm.transTimer / 1.5);
          const t = rawT * rawT * (3 - 2 * rawT);
          const td = STORM_DIRECTIONS[storm.nextDirIndex];
          const tc = STORM_LEVELS[storm.nextLevel];
          const ix = storm.fromDx + (td.dx - storm.fromDx) * t;
          const iy = storm.fromDy + (td.dy - storm.fromDy) * t;
          const mag = Math.hypot(ix, iy);
          if (mag > 0.05) { storm.dx = ix / mag; storm.dy = iy / mag; }
          else { storm.dx = td.dx; storm.dy = td.dy; }
          storm.force = storm.fromForce + (tc.force - storm.fromForce) * t;
          storm.maxDrift = storm.fromMaxDrift + (tc.maxDrift - storm.fromMaxDrift) * t;
          if (rawT >= 1) {
            storm.dirIndex = storm.nextDirIndex;
            storm.level = storm.nextLevel;
            storm.dx = td.dx; storm.dy = td.dy;
            storm.force = tc.force; storm.maxDrift = tc.maxDrift;
            storm.isTransitioning = false;
            storm.holdTimer = 6.0 + Math.random() * 2.8;
          }
        } else {
          storm.holdTimer -= dt;
          if (storm.holdTimer <= 0) {
            let nd = Math.floor(Math.random() * 8);
            if (nd === storm.dirIndex) nd = (nd + 1 + Math.floor(Math.random() * 6)) % 8;
            const r = Math.random();
            storm.nextDirIndex = nd;
            storm.nextLevel = r < 0.34 ? 1 : (r < 0.72 ? 2 : 3);
            storm.fromDx = storm.dx; storm.fromDy = storm.dy;
            storm.fromForce = storm.force; storm.fromMaxDrift = storm.maxDrift;
            storm.transTimer = 0;
            storm.isTransitioning = true;
          }
        }
      }

      // Umbra-9 Tidal Geysers (Core, controlled min-max impulse 95..195)
      if (planet.geysers && phase === 'core') {
        geyserTimer -= dt;
        if (geyserTimer <= 0) {
          geyserTimer = 6.0 + Math.random() * 1.8;
          const pad = Math.max(76, W * 0.14);
          const cands = items.filter(it => !it.isJunk && it.x >= pad && it.x <= W - pad);
          const gx = (cands.length > 0 && Math.random() < 0.68)
            ? Math.max(pad, Math.min(W - pad, cands[Math.floor(Math.random() * cands.length)].x))
            : pad + Math.random() * (W - pad * 2);
          geysers.push({ uid: nextUid++, x: gx, width: 78, state: 'warning', timer: 1.5 });
        }
        for (let i = geysers.length - 1; i >= 0; i--) {
          const g = geysers[i];
          g.timer -= dt;
          if (g.state === 'warning' && g.timer <= 0) {
            g.state = 'erupting';
            g.timer = 1.6;
          } else if (g.state === 'erupting') {
            for (const it of items) {
              if (!it.isJunk && Math.abs(it.x - g.x) <= g.width * 0.62 && it.lastGeyserUid !== g.uid) {
                it.lastGeyserUid = g.uid;
                it.geyserVy = -(95 + Math.random() * 100);
                it.superheatedTimer = 4.0;
                it.sonarRevealTimer = Math.max(it.sonarRevealTimer, 4.0);
              }
            }
            if (g.timer <= 0) geysers.splice(i, 1);
          }
        }
      }

      const orbitSlow = (phase === 'orbit' && timeWarpTimer > 0 && twCfg) ? twCfg.orbitSlowMult : 1.0;
      const empSlow = shieldLvl >= 1 ? 0.80 : 1.0;
      for (const m of mines) {
        if (m.sonarRevealTimer > 0) m.sonarRevealTimer = Math.max(0, m.sonarRevealTimer - dt);
        if (m.sonarMarkedTimer > 0) m.sonarMarkedTimer = Math.max(0, m.sonarMarkedTimer - dt);
        if (m.type === 'emp') {
          m.x += m.vx * orbitSlow * empSlow * dt;
          if (m.vx > 0 && m.x > W + 45) m.x = -45;
          if (m.vx < 0 && m.x < -45) m.x = W + 45;
        }
      }
      if (cargoDrone) {
        cargoDrone.x += cargoDrone.vx * orbitSlow * dt;
        if ((cargoDrone.vx > 0 && cargoDrone.x > W + 90) || (cargoDrone.vx < 0 && cargoDrone.x < -90)) cargoDrone = null;
      }
      for (const it of items) {
        if (it.shiningTimer > 0) it.shiningTimer = Math.max(0, it.shiningTimer - dt);
        if (it.sonarRevealTimer > 0) it.sonarRevealTimer = Math.max(0, it.sonarRevealTimer - dt);
        if (it.superheatedTimer > 0) it.superheatedTimer = Math.max(0, it.superheatedTimer - dt);
        if (Math.abs(it.geyserVy) > 1) {
          it.y = Math.max(originY + 108, Math.min(H - 44, it.y + it.geyserVy * dt));
          it.geyserVy *= Math.pow(0.09, dt);
        }
        if (phase === 'orbit') {
          it.x += it.vx * orbitSlow * dt;
          if (it.vx > 0 && it.x > W + 45) it.x = -45;
          if (it.vx < 0 && it.x < -45) it.x = W + 45;
        }
        if (Math.abs(it.magVx) > 1 || Math.abs(it.magVy) > 1) {
          it.x = Math.max(36, Math.min(W - 36, it.x + it.magVx * dt));
          const minY = phase === 'core' ? originY + 50 : 36;
          const maxY = phase === 'core' ? H - 36 : originY - 50;
          it.y = Math.max(minY, Math.min(maxY, it.y + it.magVy * dt));
          it.magVx *= Math.pow(0.03, dt);
          it.magVy *= Math.pow(0.03, dt);
        }
      }

      // Boundary drag on Cryo-Pyre
      const curTip = getTip();
      const hazardType = planet.hazard ? (phase === 'orbit' ? 'freeze' : 'melt') : null;
      const inZoneNow = planet.hazard
        ? (phase === 'orbit' ? curTip.y < H * planet.orbitHazardRatio : curTip.y > H * planet.coreHazardRatio)
        : false;
      let boundaryDrag = 1.0;
      if (inZoneNow && hazardType) {
        const upgKey = hazardType === 'freeze' ? 'thermalCoating' : 'heatShield';
        const cfg = GD.UPGRADES[upgKey].levels[state.upgrades[upgKey] || 0];
        if (!cfg.removesBoundaryDrag && cfg.fillMultiplier > 0) boundaryDrag = 0.82;
      }

      // Hook FSM + Bot Decision Making
      if (hook.state === 'repairing') {
        hook.repairRem -= dt;
        if (hook.repairRem <= 0) {
          hook.state = 'swinging';
          hook.length = hook.baseLength;
          hook.hazardLevel = 0;
          hook.hazardSlowed = false;
        }
      } else if (hook.state === 'swinging') {
        const swingMult = (phase === 'core' && timeWarpTimer > 0 && twCfg) ? twCfg.coreSwingMult : 1.0;
        hook.angle += hook.swingDir * 1.42 * swingMult * dt;
        if (hook.angle >= maxAngle) { hook.angle = maxAngle; hook.swingDir = -1; }
        else if (hook.angle <= minAngle) { hook.angle = minAngle; hook.swingDir = 1; }

        const aim = pickBotAim();
        // TACTICAL uses Q (Time Warp) proactively whenever energy allows to earn free timer seconds & hook speed!
        if (profile === 'TACTICAL' && twCfg && timeWarpTimer <= 0 && energy >= twCfg.energyCost) {
          energy -= twCfg.energyCost;
          timeWarpTimer = twCfg.duration;
          qUsed++;
        }

        if (aim.uid !== chosenTargetUid) {
          chosenTargetUid = aim.uid;
          // Realistic human aim error: ±4° (±0.07 rad) + short reaction delay
          pendingAimErr = (Math.random() - 0.5) * (8 * Math.PI / 180);
          reactionDelay = 0.03 + Math.random() * 0.06;
        }

        const targetAngle = aim.angle + pendingAimErr;
        if (Math.abs(hook.angle - targetAngle) <= 0.055) {
          reactionDelay -= dt;
          if (reactionDelay <= 0) {
            hook.state = 'extending';
            hook.caughtItems = [];
            hook.hazardSlowed = false;
            hook.windOffsetX = 0;
            hook.windOffsetY = 0;
            hook.magneticBoostMult = 1.0;
            eFiredThisShot = false;
            chosenTargetUid = null;
            if (overchargedShots > 0) {
              overchargedShots--;
              hook.isOverchargedShot = true;
            } else {
              hook.isOverchargedShot = false;
            }
          }
        }
      } else if (hook.state === 'extending') {
        const ocMult = hook.isOverchargedShot ? 1.40 : 1.0;
        hook.length += 520 * viewportSpeedScale * winchMult * ocMult * qHookBoost * boundaryDrag * dt;
        if (storm.active) {
          let nx = hook.windOffsetX + storm.dx * storm.force * dt;
          let ny = hook.windOffsetY + storm.dy * storm.force * dt;
          const mag = Math.hypot(nx, ny);
          if (mag > storm.maxDrift && mag > 0) { nx = (nx / mag) * storm.maxDrift; ny = (ny / mag) * storm.maxDrift; }
          hook.windOffsetX = nx;
          hook.windOffsetY = ny;
        }

        const tip = getTip();

        // TACTICAL uses E (Magnetic Pulse) mid-flight when valuable metallic targets are near tip!
        if (profile === 'TACTICAL' && mpCfg && !eFiredThisShot && energy >= mpCfg.energyCost && hook.caughtItems.length < capacity && hook.length > 125) {
          let nearbyMetals = 0;
          for (const it of items) {
            if (!it.metal || it.isJunk || it.isGeode) continue;
            const d = Math.hypot(tip.x - it.x, tip.y - it.y);
            if (d <= mpCfg.radius) nearbyMetals++;
          }
          if (nearbyMetals >= 1) {
            energy -= mpCfg.energyCost;
            eUsed++;
            eFiredThisShot = true;
            hook.magneticBoostMult = Math.max(hook.magneticBoostMult || 1.0, mpCfg.retractBoost || 1.15);

            // Lv.2-3 auto-snatch 1 nearby valuable metal if claw has free capacity
            if ((mpCfg.autoSnatchExtra || 0) > 0 && hook.caughtItems.length < capacity) {
              let bestIdx = -1;
              let bestSc = -Infinity;
              const snatchR = mpCfg.radius * 0.58;
              for (let idx = 0; idx < items.length; idx++) {
                const it = items[idx];
                if (!it.metal || it.isGeode) continue;
                const d = Math.hypot(tip.x - it.x, tip.y - it.y);
                if (d <= snatchR) {
                  const sc = (it.isJunk ? 5 : (it.isRare ? 95 : 55)) - d * 0.12;
                  if (sc > bestSc) { bestSc = sc; bestIdx = idx; }
                }
              }
              if (bestIdx >= 0) {
                const sn = items.splice(bestIdx, 1)[0];
                if (sn.shiningTimer > 0) { sn.yieldMultiplier = 2; sn.wasShiningCatch = true; sn.shiningTimer = 0; }
                if (sn.superheatedTimer > 0) { sn.wasSuperheatedCatch = true; sn.weight = +(sn.weight * 1.25).toFixed(2); sn.superheatedTimer = 0; }
                if (!sn.isJunk && (mpCfg.bonusYieldChance || 0) > 0 && Math.random() < mpCfg.bonusYieldChance) {
                  sn.yieldMultiplier = (sn.yieldMultiplier || 1) + 1;
                }
                hook.caughtItems.push(sn);
                if (hook.caughtItems.length >= capacity) hook.state = 'retracting';
              }
            }

            for (const it of items) {
              if (!it.metal) continue;
              const dx = tip.x - it.x;
              const dy = tip.y - it.y;
              const dist = Math.hypot(dx, dy);
              if (dist > 8 && dist <= mpCfg.radius + 18) {
                const str = mpCfg.pullStrength * (1 - dist / (mpCfg.radius + 110));
                it.magVx += (dx / dist) * str;
                it.magVy += (dy / dist) * str;
                if (!it.isJunk && !it.magBonused && (mpCfg.bonusYieldChance || 0) > 0 && Math.random() < mpCfg.bonusYieldChance) {
                  it.magBonused = true;
                  it.yieldMultiplier = (it.yieldMultiplier || 1) + 1;
                }
              }
            }
          }
        }

        // Mine check
        let hitMine = false;
        for (let i = mines.length - 1; i >= 0; i--) {
          if (Math.hypot(tip.x - mines[i].x, tip.y - mines[i].y) <= mines[i].radius + 17) {
            const m = mines.splice(i, 1)[0];
            handleMine(m);
            hitMine = true;
            break;
          }
        }

        if (!hitMine && hook.state === 'extending') {
          if (cargoDrone && hook.caughtItems.length < capacity && Math.hypot(tip.x - cargoDrone.x, tip.y - cargoDrone.y) <= cargoDrone.radius + 22) {
            hook.caughtItems.push(cargoDrone);
            cargoDrone = null;
            if (hook.caughtItems.length >= capacity) hook.state = 'retracting';
          }
          for (let i = items.length - 1; i >= 0; i--) {
            if (hook.caughtItems.length >= capacity) break;
            const it = items[i];
            const inDarkNow = isInDarkness(it.y);
            const litBySonar = it.sonarRevealTimer > 0 || it.superheatedTimer > 0;
            const darkAdjust = inDarkNow ? (litBySonar ? 4 : -10) : 0;
            const effectivePad = Math.max(4, 20 + darkAdjust);
            if (Math.hypot(tip.x - it.x, tip.y - it.y) <= it.radius + effectivePad) {
              if (it.isGeode) {
                if (drillLvl <= 0) {
                  hook.length = Math.max(hook.baseLength, hook.length - 8);
                  hook.state = 'retracting';
                  break;
                }
                items.splice(i, 1);
                geodesCracked++;
                const dCfg = GD.HOOK_ATTACHMENTS.drill.levels[drillLvl - 1];
                const isRareDrop = Math.random() < dCfg.rareChance;
                const revealedMat = isRareDrop
                  ? (phase === 'orbit' ? planet.orbitUnique : planet.coreUnique)
                  : (phase === 'orbit' ? 'circuit' : 'titanium');
                const rev = makeItem(revealedMat, false, it.x, it.y, phase === 'orbit' ? it.vx * 0.65 : 0);
                if (isRareDrop && dCfg.rareBonusYield > 0) {
                  rev.yieldMultiplier = 1 + dCfg.rareBonusYield;
                }
                if (dCfg.instantGrabChance > 0 && Math.random() < dCfg.instantGrabChance && hook.caughtItems.length < capacity) {
                  hook.caughtItems.push(rev);
                } else {
                  rev.sonarRevealTimer = 6.0;
                  items.push(rev);
                }
                hook.state = 'retracting';
                break;
              }
              items.splice(i, 1);
              if (it.shiningTimer > 0) { it.yieldMultiplier = 2; it.wasShiningCatch = true; it.shiningTimer = 0; }
              if (it.superheatedTimer > 0) { it.wasSuperheatedCatch = true; it.weight = +(it.weight * 1.25).toFixed(2); it.superheatedTimer = 0; }
              hook.caughtItems.push(it);
              if (hook.caughtItems.length >= capacity) {
                hook.state = 'retracting';
                break;
              }
            }
          }
        }
        if (hook.state === 'extending') {
          if (tip.x <= 18 || tip.x >= W - 18 || tip.y <= 18 || tip.y >= H - 18 || hook.length > Math.hypot(W, H)) {
            hook.state = 'retracting';
          }
        }
      } else if (hook.state === 'retracting') {
        const totalW = hook.caughtItems.reduce((s, it) => s + it.weight, 0);
        const effectiveW = totalW * weightFactor;
        const multiDrag = hook.caughtItems.length >= 2 ? (hook.caughtItems.length - 1) * 0.14 : 0;
        const magBoost = hook.magneticBoostMult || 1.0;
        let retSpd = hook.caughtItems.length === 0
          ? 420 * viewportSpeedScale * 1.18 * winchMult * qHookBoost
          : (420 * viewportSpeedScale * winchMult * qHookBoost * magBoost) / (1 + effectiveW * 0.72 + multiDrag);
        retSpd *= boundaryDrag;
        if (hook.hazardSlowed) retSpd *= 0.30;

        const prevSpan = Math.max(1, hook.length - hook.baseLength);
        hook.length -= retSpd * dt;
        const nextSpan = Math.max(0, hook.length - hook.baseLength);
        if (storm.active && nextSpan > 26) {
          hook.windOffsetX += storm.dx * storm.force * 0.34 * dt;
          hook.windOffsetY += storm.dy * storm.force * 0.34 * dt;
        }
        if (Math.hypot(hook.windOffsetX, hook.windOffsetY) > 0.05) {
          const damp = Math.min(nextSpan / prevSpan, Math.pow(0.24, dt));
          hook.windOffsetX *= damp;
          hook.windOffsetY *= damp;
        } else {
          hook.windOffsetX = 0;
          hook.windOffsetY = 0;
        }

        if (planet.mines && phase === 'orbit' && hook.length > hook.baseLength + 20) {
          const tip = getTip();
          for (let i = mines.length - 1; i >= 0; i--) {
            if (Math.hypot(tip.x - mines[i].x, tip.y - mines[i].y) <= mines[i].radius + 16) {
              const m = mines.splice(i, 1)[0];
              handleMine(m);
              break;
            }
          }
        }

        if (hook.length <= hook.baseLength) {
          hook.length = hook.baseLength;
          for (const it of hook.caughtItems) {
            if (it.isCargoDrone) {
              collected[it.matId] = (collected[it.matId] || 0) + 1;
              totalCollected++;
              energy = MAX_ENERGY;
            } else if (it.isJunk) {
              energy = Math.min(MAX_ENERGY, energy + (it.energyReward || 20));
            } else {
              const qty = (it.yieldMultiplier || 1) + (it.wasSuperheatedCatch ? 1 : 0);
              collected[it.matId] = (collected[it.matId] || 0) + qty;
              totalCollected += qty;
            }
          }
          hook.caughtItems = [];
          hook.hazardSlowed = false;
          hook.isOverchargedShot = false;
          hook.windOffsetX = 0;
          hook.windOffsetY = 0;
          hook.magneticBoostMult = 1.0;
          hook.state = 'swinging';
          if (countCollectibles() === 0) break; // Zone cleared early!
        }
      }

      // Cryo-Pyre hazard buildup
      if (planet.hazard && hazardType) {
        const upgKey = hazardType === 'freeze' ? 'thermalCoating' : 'heatShield';
        const fillMult = GD.UPGRADES[upgKey].levels[state.upgrades[upgKey] || 0].fillMultiplier;
        const memMult = thermalMemoryTimer > 0 ? 0.50 : 1.0;
        if (inZoneNow && (hook.state === 'extending' || hook.state === 'retracting') && fillMult > 0) {
          hook.hazardLevel = Math.min(100, hook.hazardLevel + 100 * fillMult * memMult * dt);
          if (hook.hazardLevel >= 100) {
            if (hook.caughtItems.length > 0) {
              if (!hook.hazardSlowed) {
                hook.hazardSlowed = true;
                hook.state = 'retracting';
              }
            } else {
              handleBreak();
            }
          }
        } else if (!inZoneNow) {
          hook.hazardLevel = Math.max(0, hook.hazardLevel - 56 * dt);
          if (hook.hazardLevel <= 0) hook.hazardSlowed = false;
        }
      }
    }

    // Commit run results to isolated mock state
    for (const [k, v] of Object.entries(collected)) state.inventory[k] = (state.inventory[k] || 0) + v;
    for (const [k, v] of Object.entries(spent)) state.inventory[k] = Math.max(0, (state.inventory[k] || 0) - v);
    state.consumables.emergencyRepairKit = Math.max(0, (state.consumables.emergencyRepairKit || 0) - kitsUsed);
    state.lastPhase = phase;
    state.lastPhasePlanetId = planet.id;

    return { totalCollected, geodesCracked, qUsed, eUsed, sonarUsed };
  }

  // ==================== HANGAR DECISION LOGIC PER PROFILE ====================

  function tryBuyUpgrade(state, upgId, maxWanted) {
    const upg = window.GameData.UPGRADES[upgId];
    if (!upg) return false;
    const cur = state.upgrades[upgId] ?? upg.defaultLevel;
    if (cur >= maxWanted || cur >= upg.maxLevel) return false;
    const nextCfg = upg.levels.find(l => l.level === cur + 1);
    if (!nextCfg || !canAfford(state.inventory, nextCfg.cost)) return false;
    spend(state.inventory, nextCfg.cost);
    state.upgrades[upgId] = nextCfg.level;
    return true;
  }

  function tryBuyAttachment(state, attId, maxWanted) {
    const att = window.GameData.HOOK_ATTACHMENTS[attId];
    if (!att) return false;
    const cur = state.attachments[attId] || 0;
    if (cur >= maxWanted || cur >= att.maxLevel) return false;
    const nextCfg = att.levels[cur];
    if (!nextCfg || !canAfford(state.inventory, nextCfg.cost)) return false;
    spend(state.inventory, nextCfg.cost);
    state.attachments[attId] = nextCfg.level;
    return true;
  }

  function tryBuyAbility(state, abId, maxWanted) {
    const ab = window.GameData.ABILITIES[abId];
    if (!ab) return false;
    if (ab.type === 'passive') {
      if (state.abilities[abId] || !canAfford(state.inventory, ab.cost)) return false;
      spend(state.inventory, ab.cost);
      state.abilities[abId] = true;
      return true;
    }
    const cur = state.abilities[abId] || 0;
    if (cur >= maxWanted || cur >= ab.maxLevel) return false;
    const nextCfg = ab.levels[cur];
    if (!nextCfg || !state.unlockedPlanets.includes(nextCfg.planetRequired)) return false;
    if (!canAfford(state.inventory, nextCfg.cost)) return false;
    spend(state.inventory, nextCfg.cost);
    state.abilities[abId] = nextCfg.level;
    return true;
  }

  function tryBuildAvailableShipStages(state, runIndex, milestones) {
    let builtAny = false;
    while (true) {
      const next = getNextShipStage(state);
      if (!next) break;
      if (!canAfford(state.inventory, next.stage.cost)) break;
      spend(state.inventory, next.stage.cost);
      state.builtStages.push(next.stage.id);
      builtAny = true;

      if (isShipComplete(state, next.ship.id)) {
        if (!milestones[next.ship.id]) milestones[next.ship.id] = runIndex;
        if (next.ship.unlocksPlanet && !state.unlockedPlanets.includes(next.ship.unlocksPlanet)) {
          state.unlockedPlanets.push(next.ship.unlocksPlanet);
          state.currentPlanet = next.ship.unlocksPlanet;
        }
      }
    }
    return builtAny;
  }

  function runRefineryHelper(state, nextGoal) {
    if (!nextGoal) return;
    const GD = window.GameData;
    const req = nextGoal.stage.cost;

    // 1. Convert surplus common material into needed common material
    const needTi = Math.max(0, (req.titanium || 0) - (state.inventory.titanium || 0));
    const needHd = Math.max(0, (req.circuit || 0) - (state.inventory.circuit || 0));
    const excessTi = Math.max(0, (state.inventory.titanium || 0) - (req.titanium || 0));
    const excessHd = Math.max(0, (state.inventory.circuit || 0) - (req.circuit || 0));

    if (needHd > 0 && excessTi >= 3) {
      const times = Math.min(needHd, Math.floor(excessTi / 3));
      state.inventory.titanium -= times * 3;
      state.inventory.circuit += times;
    } else if (needTi > 0 && excessHd >= 3) {
      const times = Math.min(needTi, Math.floor(excessHd / 3));
      state.inventory.circuit -= times * 3;
      state.inventory.titanium += times;
    }

    // 2. If only 1-2 rare planet materials are missing and we have large common surplus, synthesize
    for (const [matId, qty] of Object.entries(req)) {
      const mDef = GD.MATERIALS[matId];
      if (!mDef || mDef.common) continue;
      if (!state.unlockedPlanets.includes(mDef.planet)) continue;
      const missing = qty - (state.inventory[matId] || 0);
      if (missing > 0) {
        const syn = GD.REFINERY.planetSynthesisCost;
        const spareTi = (state.inventory.titanium || 0) - (req.titanium || 0);
        const spareHd = (state.inventory.circuit || 0) - (req.circuit || 0);
        if (spareTi >= syn.titanium && spareHd >= syn.circuit) {
          state.inventory.titanium -= syn.titanium;
          state.inventory.circuit -= syn.circuit;
          state.inventory[matId] = (state.inventory[matId] || 0) + 1;
        }
      }
    }
  }

  function hangarPhase(state, profile, runIndex, milestones, metrics) {
    const GD = window.GameData;

    if (profile === 'RUSH') {
      // Zero upgrades, zero attachments, zero skills: strictly ship stages + basic refinery
      tryBuildAvailableShipStages(state, runIndex, milestones);
      runRefineryHelper(state, getNextShipStage(state));
      tryBuildAvailableShipStages(state, runIndex, milestones);
      return;
    }

    const onCryo = state.unlockedPlanets.includes('cryopyre');
    const onAegis = state.unlockedPlanets.includes('aegis7');
    const onUmbra = state.unlockedPlanets.includes('umbra9');

    if (profile === 'UPGRADE') {
      // Upgrade claw capacity, winch & environmental shields before pushing ship stages; basic attachment (1 slot), NO Q/E
      tryBuyUpgrade(state, 'multiGrab', onCryo ? 3 : 2);
      tryBuyUpgrade(state, 'winchMotor', onAegis ? 3 : 2);
      if (onCryo) {
        tryBuyUpgrade(state, 'thermalCoating', 2);
        tryBuyUpgrade(state, 'heatShield', 2);
      }
      if (onAegis) {
        tryBuyUpgrade(state, 'blastShield', 2);
      }
      tryBuyAttachment(state, 'drill', onCryo ? 2 : 1);
      if (onUmbra) {
        tryBuyAttachment(state, 'sonar', 2);
      }

      tryBuildAvailableShipStages(state, runIndex, milestones);
      runRefineryHelper(state, getNextShipStage(state));
      tryBuildAvailableShipStages(state, runIndex, milestones);
      return;
    }

    if (profile === 'TACTICAL') {
      // Full Tactical: Claw upgrades + Drill + Sonar + Q/E + Passives + Dual Attachment Slot (Slot 2)
      tryBuyUpgrade(state, 'multiGrab', onCryo ? 3 : 2);
      tryBuyUpgrade(state, 'winchMotor', onAegis ? 3 : 2);
      tryBuyAttachment(state, 'drill', onAegis ? 3 : (onCryo ? 2 : 1));
      tryBuyAbility(state, 'timeWarp', onAegis ? 3 : (onCryo ? 2 : 1));
      tryBuyAbility(state, 'magneticPulse', onAegis ? 3 : (onCryo ? 2 : 1));

      if (onCryo) {
        tryBuyUpgrade(state, 'thermalCoating', 2);
        tryBuyUpgrade(state, 'heatShield', 2);
        tryBuyAbility(state, 'thermalMemory', 1);
        tryBuyAbility(state, 'overchargedQte', 1);
      }
      if (onAegis) {
        tryBuyUpgrade(state, 'blastShield', 3);
        tryBuyAttachment(state, 'sonar', 2);
      }
      if (onUmbra) {
        tryBuyAttachment(state, 'sonar', 3);
      }

      // Attempt to unlock Dual Attachment Slot (Slot 2) as soon as affordable on Aegis-7 / Umbra-9!
      if (!state.dualAttachmentSlot && GD.ATTACHMENT_SLOT_UPGRADE && (onAegis || onUmbra)) {
        if (canAfford(state.inventory, GD.ATTACHMENT_SLOT_UPGRADE.cost)) {
          spend(state.inventory, GD.ATTACHMENT_SLOT_UPGRADE.cost);
          state.dualAttachmentSlot = true;
          metrics.slot2Run = runIndex;
        }
      }

      // Keep 1 emergency repair kit in hazardous/mined sectors if cheap
      if ((onCryo || onAegis || onUmbra) && (state.consumables.emergencyRepairKit || 0) < 1) {
        if (canAfford(state.inventory, GD.REFINERY.emergencyKitCost)) {
          spend(state.inventory, GD.REFINERY.emergencyKitCost);
          state.consumables.emergencyRepairKit += 1;
        }
      }

      tryBuildAvailableShipStages(state, runIndex, milestones);
      runRefineryHelper(state, getNextShipStage(state));
      tryBuildAvailableShipStages(state, runIndex, milestones);
    }
  }

  function chooseNextMission(state, profile, bottleneckTally) {
    const GD = window.GameData;
    const next = getNextShipStage(state);
    if (!next) return { planetId: state.currentPlanet, phase: 'core' };

    const need = {};
    let highestShortageMat = null;
    let highestShortageVal = 0;

    for (const [matId, qty] of Object.entries(next.stage.cost)) {
      const diff = qty - (state.inventory[matId] || 0);
      if (diff > 0) {
        need[matId] = diff;
        if (diff > highestShortageVal) {
          highestShortageVal = diff;
          highestShortageMat = matId;
        }
      }
    }

    // Track which ship + material is currently gating progress (for bottleneck report)
    if (highestShortageMat) {
      const bKey = `${next.ship.id}:${highestShortageMat}`;
      bottleneckTally[bKey] = (bottleneckTally[bKey] || 0) + 1;
    }

    // If TACTICAL is actively saving for Slot 2 on Aegis-7/Umbra-9, factor its missing mats mildly
    if (profile === 'TACTICAL' && !state.dualAttachmentSlot && state.unlockedPlanets.includes('aegis7')) {
      for (const [matId, qty] of Object.entries(GD.ATTACHMENT_SLOT_UPGRADE.cost)) {
        const diff = qty - (state.inventory[matId] || 0);
        if (diff > 0 && !GD.MATERIALS[matId].common) {
          need[matId] = (need[matId] || 0) + Math.ceil(diff * 0.5);
        }
      }
    }

    // Score every unlocked (planet, phase) pair by how well it supplies needed materials
    let best = { planetId: state.currentPlanet, phase: 'core', score: -1 };
    for (const pid of state.unlockedPlanets) {
      const p = GD.PLANETS[pid];
      if (!p) continue;
      for (const ph of ['core', 'orbit']) {
        const commonId = ph === 'core' ? 'titanium' : 'circuit';
        const rareId = ph === 'core' ? p.coreUnique : p.orbitUnique;
        let score = (need[rareId] || 0) * 3.2 + (need[commonId] || 0) * 1.15;
        // Prefer safer planet (Aethel) when only common materials are needed!
        if ((need[rareId] || 0) === 0 && (need[commonId] || 0) > 0) {
          if (pid === 'aethel') score += 2.2;
          else if (pid === 'umbra9') score -= 1.8;
          else if (pid === 'aegis7') score -= 0.9;
        }
        // TACTICAL benefits from Thermal Memory by alternating phase on Cryo-Pyre
        if (profile === 'TACTICAL' && state.abilities.thermalMemory && pid === 'cryopyre' && state.lastPhasePlanetId === 'cryopyre' && state.lastPhase !== ph) {
          score += 1.4;
        }
        if (score > best.score) {
          best = { planetId: pid, phase: ph, score };
        }
      }
    }
    return { planetId: best.planetId, phase: best.phase };
  }

  function yieldTick() {
    return new Promise(resolve => setTimeout(resolve, 0));
  }

  async function runSingleGame(profile) {
    const state = createMockState();
    const milestones = { mk1: null, mk2: null, mk3: null, mk4: null };
    const metrics = {
      runs: 0,
      totalCollected: 0,
      geodesCracked: 0,
      qUsed: 0,
      eUsed: 0,
      sonarUsed: 0,
      slot2Run: null,
      stalled: false,
      bottleneckTally: {}
    };

    for (let run = 1; run <= MAX_RUNS_PER_GAME; run++) {
      const target = chooseNextMission(state, profile, metrics.bottleneckTally);
      state.currentPlanet = target.planetId;
      equipForMission(state, target.planetId, profile);

      const res = simulateMissionRun(state, target.planetId, target.phase, profile);
      metrics.runs = run;
      metrics.totalCollected += res.totalCollected;
      metrics.geodesCracked += res.geodesCracked;
      metrics.qUsed += res.qUsed;
      metrics.eUsed += res.eUsed;
      metrics.sonarUsed += res.sonarUsed;

      hangarPhase(state, profile, run, milestones, metrics);

      if (isShipComplete(state, 'mk4')) {
        if (!milestones.mk4) milestones.mk4 = run;
        break;
      }

      // Yield every 4 runs so browser UI stays completely responsive
      if (run % 4 === 0) await yieldTick();
    }

    if (!isShipComplete(state, 'mk4')) {
      metrics.stalled = true;
    }

    // Per-ship incremental runs (Mk.I, Mk.II, Mk.III, Mk.IV)
    const rMk1 = milestones.mk1 || MAX_RUNS_PER_GAME;
    const rMk2 = milestones.mk2 ? Math.max(0, milestones.mk2 - rMk1) : null;
    const rMk3 = (milestones.mk3 && milestones.mk2) ? Math.max(0, milestones.mk3 - milestones.mk2) : null;
    const rMk4 = (milestones.mk4 && milestones.mk3) ? Math.max(0, milestones.mk4 - milestones.mk3) : null;

    return {
      profile,
      runs: metrics.runs,
      stalled: metrics.stalled,
      shipRuns: { mk1: rMk1, mk2: rMk2, mk3: rMk3, mk4: rMk4 },
      avgCollectedPerRun: metrics.runs > 0 ? metrics.totalCollected / metrics.runs : 0,
      geodesCracked: metrics.geodesCracked,
      qUsed: metrics.qUsed,
      eUsed: metrics.eUsed,
      sonarUsed: metrics.sonarUsed,
      slot2Run: metrics.slot2Run,
      bottleneckTally: metrics.bottleneckTally
    };
  }

  function avg(arr) {
    if (!arr.length) return null;
    return arr.reduce((a, b) => a + b, 0) / arr.length;
  }

  function fmt(val, dec = 1) {
    return (val === null || val === undefined || Number.isNaN(val)) ? '—' : Number(val).toFixed(dec);
  }

  function aggregateProfile(profile, games) {
    const completed = games.filter(g => !g.stalled);
    const stalledCount = games.length - completed.length;

    const mk1Vals = games.map(g => g.shipRuns.mk1).filter(v => v !== null);
    const mk2Vals = games.map(g => g.shipRuns.mk2).filter(v => v !== null);
    const mk3Vals = games.map(g => g.shipRuns.mk3).filter(v => v !== null);
    const mk4Vals = games.map(g => g.shipRuns.mk4).filter(v => v !== null);
    const slot2Vals = games.map(g => g.slot2Run).filter(v => v !== null);

    const combinedBottlenecks = {};
    for (const g of games) {
      for (const [k, v] of Object.entries(g.bottleneckTally)) {
        combinedBottlenecks[k] = (combinedBottlenecks[k] || 0) + v;
      }
    }

    return {
      profile,
      gamesCount: games.length,
      completedCount: completed.length,
      stalledCount,
      mk1Avg: avg(mk1Vals),
      mk2Avg: avg(mk2Vals),
      mk3Avg: avg(mk3Vals),
      mk4Avg: avg(mk4Vals),
      totalRunsAvg: avg(games.map(g => g.runs)),
      collectedPerRunAvg: avg(games.map(g => g.avgCollectedPerRun)),
      geodesAvg: avg(games.map(g => g.geodesCracked)),
      qAvg: avg(games.map(g => g.qUsed)),
      eAvg: avg(games.map(g => g.eUsed)),
      sonarAvg: avg(games.map(g => g.sonarUsed)),
      slot2Rate: slot2Vals.length / games.length,
      slot2AvgRun: avg(slot2Vals),
      bottlenecks: combinedBottlenecks
    };
  }

  function generateFeedback(results) {
    const GD = window.GameData;
    const byName = {};
    for (const r of results) byName[r.profile] = r;
    const rush = byName.RUSH;
    const upg = byName.UPGRADE;
    const tac = byName.TACTICAL;
    const notes = [];

    // 1. Stall detection
    for (const r of results) {
      if (r.stalledCount > 0) {
        notes.push({
          type: 'danger',
          text: `TAKILDI / TIKANMA (${r.profile}): ${r.stalledCount}/${r.gamesCount} oyun ${MAX_RUNS_PER_GAME} tur sınırında Mk.IV'ü tamamlayamadı.`
        });
      }
    }

    // 2. Dominant Strategy Check (RUSH vs TACTICAL >= 15% advantage)
    if (rush && tac && rush.totalRunsAvg && tac.totalRunsAvg) {
      const gainPct = ((rush.totalRunsAvg - tac.totalRunsAvg) / rush.totalRunsAvg) * 100;
      if (tac.totalRunsAvg >= rush.totalRunsAvg || gainPct < 15) {
        notes.push({
          type: 'warn',
          text: `Baskın Strateji Uyarısı: Yetenekler/Yükseltmeler yeterince zaman kazandırmıyor (RUSH: ${fmt(rush.totalRunsAvg)} tur vs TACTICAL: ${fmt(tac.totalRunsAvg)} tur; fark: %${fmt(gainPct)}).`
        });
      } else {
        notes.push({
          type: 'good',
          text: `Strateji Dengesi Sağlıklı: TACTICAL (${fmt(tac.totalRunsAvg)} tur), RUSH profiline (${fmt(rush.totalRunsAvg)} tur) kıyasla %${fmt(gainPct)} daha hızlı tamamlıyor.`
        });
      }
    }

    // 3. Upgrade vs Tactical differentiation
    if (upg && tac && upg.totalRunsAvg && tac.totalRunsAvg) {
      const diff = upg.totalRunsAvg - tac.totalRunsAvg;
      if (diff < 2.0) {
        notes.push({
          type: 'warn',
          text: `Yetenek Etkisi Düşük: TACTICAL (${fmt(tac.totalRunsAvg)} tur) ile UPGRADE (${fmt(upg.totalRunsAvg)} tur) arasındaki fark çok dar (${fmt(diff)} tur). Q/E/Sonar etkisi artırılabilir.`
        });
      }
    }

    // 4. Per-ship Bottleneck Diagnostics
    const refProfile = tac || upg || rush;
    if (refProfile) {
      const shipAvgs = [
        { id: 'mk1', name: 'Mk.I (Aethel)', val: refProfile.mk1Avg },
        { id: 'mk2', name: 'Mk.II (Cryo-Pyre)', val: refProfile.mk2Avg },
        { id: 'mk3', name: 'Mk.III (Aegis-7)', val: refProfile.mk3Avg },
        { id: 'mk4', name: 'Mk.IV (Umbra-9)', val: refProfile.mk4Avg }
      ].filter(s => s.val !== null);

      const meanShip = avg(shipAvgs.map(s => s.val)) || 10;
      for (const s of shipAvgs) {
        if (s.val > Math.max(18, meanShip * 1.55)) {
          // Find top bottleneck material for this ship
          let topMat = null;
          let topCnt = 0;
          for (const [k, v] of Object.entries(refProfile.bottlenecks)) {
            if (k.startsWith(s.id + ':') && v > topCnt) {
              topCnt = v;
              topMat = k.split(':')[1];
            }
          }
          const matLabel = (topMat && GD.MATERIALS[topMat]) ? GD.MATERIALS[topMat].name : (topMat || 'Bilinmeyen');
          notes.push({
            type: 'warn',
            text: `Tıkanma (Bottleneck) Tespiti — ${s.name}: Ortalama ${fmt(s.val)} tur sürüyor (genel ort. ${fmt(meanShip)} tur). En çok beklenen kaynak: ${matLabel}.`
          });
        }
      }
    }

    // 5. Slot 2 (Dual Attachment Slot) Affordability Check
    if (tac) {
      const umbraStart = (tac.mk1Avg || 0) + (tac.mk2Avg || 0) + (tac.mk3Avg || 0);
      const lateThreshold = tac.totalRunsAvg ? tac.totalRunsAvg * 0.84 : 999;
      if (tac.slot2Rate < 0.5 || tac.slot2AvgRun === null) {
        notes.push({
          type: 'danger',
          text: `Slot 2 maliyeti fazla yüksek: TACTICAL profili oyunların yalnızca %${Math.round(tac.slot2Rate * 100)}'inde Çift Eklenti Yuvasını açabildi.`
        });
      } else if (tac.slot2AvgRun > lateThreshold || tac.slot2AvgRun > umbraStart + 6) {
        notes.push({
          type: 'warn',
          text: `Slot 2 maliyeti fazla yüksek: TACTICAL profili 2. yuvayı çok geç açabiliyor (ort. ${fmt(tac.slot2AvgRun)}. tur // toplam ${fmt(tac.totalRunsAvg)} tur).`
        });
      } else {
        notes.push({
          type: 'good',
          text: `Slot 2 Erişimi Dengeli: TACTICAL profili oyunların %${Math.round(tac.slot2Rate * 100)}'inde ortalama ${fmt(tac.slot2AvgRun)}. turda Çift Kanca Yuvasını açtı.`
        });
      }
    }

    return notes;
  }

  // ==================== DEVELOPER FLOATING PANEL UI (?devbot=1 ONLY) ====================

  function injectStyles() {
    const style = document.createElement('style');
    style.id = 'devBotStyles';
    style.textContent = `
      .devbot-launcher {
        position: fixed;
        bottom: 14px;
        left: 14px;
        z-index: 9990;
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 8px 13px;
        background: rgba(13, 17, 26, 0.96);
        border: 1px solid #2dd4bf;
        border-left: 3px solid #f59e0b;
        color: #e5eaf0;
        font-family: "JetBrains Mono", monospace;
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.05em;
        cursor: pointer;
        box-shadow: 0 8px 26px rgba(0, 0, 0, 0.65);
      }
      .devbot-launcher:hover { background: #14222c; }
      .devbot-panel {
        position: fixed;
        bottom: 58px;
        left: 14px;
        z-index: 9991;
        width: min(760px, calc(100vw - 28px));
        max-height: min(82vh, 660px);
        overflow-y: auto;
        background: rgba(11, 15, 22, 0.98);
        border: 1px solid #334155;
        border-top: 3px solid #2dd4bf;
        color: #e5eaf0;
        font-family: "JetBrains Mono", monospace;
        padding: 14px 16px;
        box-shadow: 0 18px 50px rgba(0, 0, 0, 0.82);
        display: flex;
        flex-direction: column;
        gap: 11px;
      }
      .devbot-panel.hidden { display: none !important; }
      .devbot-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        border-bottom: 1px solid #263142;
        padding-bottom: 9px;
      }
      .devbot-title {
        font-size: 13px;
        font-weight: 800;
        color: #2dd4bf;
        letter-spacing: 0.08em;
      }
      .devbot-sub {
        font-size: 11px;
        color: #8a97aa;
        margin-top: 2px;
      }
      .devbot-controls {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 10px;
      }
      .devbot-run-btn {
        padding: 8px 14px;
        background: #f59e0b;
        border: 1px solid #fbbf24;
        color: #0a0c10;
        font-family: "JetBrains Mono", monospace;
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
      }
      .devbot-run-btn:disabled { opacity: 0.55; cursor: not-allowed; }
      .devbot-close-btn {
        padding: 4px 9px;
        background: #171d27;
        border: 1px solid #3a475c;
        color: #cbd5e1;
        font-family: "JetBrains Mono", monospace;
        font-size: 11px;
        cursor: pointer;
      }
      .devbot-progress-wrap {
        flex: 1 1 200px;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .devbot-progress-lbl {
        font-size: 11px;
        color: #94a3b8;
      }
      .devbot-progress-track {
        height: 8px;
        background: #0a0d13;
        border: 1px solid #2c384a;
        overflow: hidden;
      }
      .devbot-progress-fill {
        height: 100%;
        width: 0%;
        background: linear-gradient(90deg, #f59e0b, #2dd4bf);
        transition: width 0.1s linear;
      }
      .devbot-table-wrap {
        overflow-x: auto;
        border: 1px solid #263142;
      }
      .devbot-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 11.5px;
      }
      .devbot-table th, .devbot-table td {
        padding: 6px 8px;
        border-bottom: 1px solid #1e2736;
        text-align: right;
        white-space: nowrap;
      }
      .devbot-table th {
        background: #141a24;
        color: #94a3b8;
        font-weight: 700;
      }
      .devbot-table th:first-child, .devbot-table td:first-child {
        text-align: left;
        font-weight: 800;
        color: #f8fafc;
      }
      .devbot-tag-stall {
        color: #fca5a5;
        font-weight: 800;
      }
      .devbot-feedback {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .devbot-fb-item {
        padding: 7px 10px;
        font-size: 11.5px;
        line-height: 1.45;
        border-left: 3px solid #2dd4bf;
        background: rgba(18, 25, 36, 0.9);
      }
      .devbot-fb-item.warn { border-left-color: #f59e0b; color: #fde68a; }
      .devbot-fb-item.danger { border-left-color: #ef4444; color: #fecaca; }
      .devbot-fb-item.good { border-left-color: #22c55e; color: #bbf7d0; }
    `;
    document.head.appendChild(style);
  }

  function mountPanel() {
    injectStyles();

    const launcher = document.createElement('button');
    launcher.id = 'devBotLauncher';
    launcher.className = 'devbot-launcher';
    launcher.type = 'button';
    launcher.textContent = 'DENGE BOTU [DEV]';

    const panel = document.createElement('section');
    panel.id = 'devBotPanel';
    panel.className = 'devbot-panel';
    panel.innerHTML = `
      <div class="devbot-head">
        <div>
          <div class="devbot-title">ORBITWELD // 3 PROFİLLİ DENGE SİMÜLASYON BOTU (?devbot=1)</div>
          <div class="devbot-sub">Tamamen bellek içi (in-memory) izole test — localStorage kaydına dokunmaz (dt=1/60, maks ${MAX_RUNS_PER_GAME} tur).</div>
        </div>
        <button type="button" class="devbot-close-btn" id="devBotClose">GİZLE</button>
      </div>
      <div class="devbot-controls">
        <button type="button" class="devbot-run-btn" id="devBotRunBtn">Simülasyonu Başlat (Profil Başına ${GAMES_PER_PROFILE} Tam Oyun)</button>
        <div class="devbot-progress-wrap">
          <div class="devbot-progress-lbl" id="devBotStatus">Hazır — Başlatmak için butona tıklayın.</div>
          <div class="devbot-progress-track"><div class="devbot-progress-fill" id="devBotProgress"></div></div>
        </div>
      </div>
      <div class="devbot-table-wrap" id="devBotResultsWrap"></div>
      <div class="devbot-feedback" id="devBotFeedback"></div>
    `;

    document.body.appendChild(launcher);
    document.body.appendChild(panel);

    const runBtn = document.getElementById('devBotRunBtn');
    const closeBtn = document.getElementById('devBotClose');
    const statusEl = document.getElementById('devBotStatus');
    const progressEl = document.getElementById('devBotProgress');
    const resultsWrap = document.getElementById('devBotResultsWrap');
    const feedbackWrap = document.getElementById('devBotFeedback');

    launcher.addEventListener('click', () => panel.classList.toggle('hidden'));
    closeBtn.addEventListener('click', () => panel.classList.add('hidden'));

    let isRunning = false;

    async function startSimulation() {
      if (isRunning) return;
      isRunning = true;
      runBtn.disabled = true;
      resultsWrap.innerHTML = '';
      feedbackWrap.innerHTML = '';
      progressEl.style.width = '0%';

      const profiles = ['RUSH', 'UPGRADE', 'TACTICAL'];
      const totalGames = profiles.length * GAMES_PER_PROFILE;
      let doneGames = 0;
      const summaries = [];
      const t0 = performance.now();

      for (const prof of profiles) {
        const games = [];
        for (let i = 1; i <= GAMES_PER_PROFILE; i++) {
          statusEl.textContent = `Çalışıyor: ${prof} (${i}/${GAMES_PER_PROFILE}) — Toplam ${doneGames}/${totalGames}...`;
          await yieldTick();
          const g = await runSingleGame(prof);
          games.push(g);
          doneGames++;
          progressEl.style.width = `${Math.round((doneGames / totalGames) * 100)}%`;
        }
        summaries.push(aggregateProfile(prof, games));
      }

      const elapsedSec = ((performance.now() - t0) / 1000).toFixed(2);
      const feedback = generateFeedback(summaries);

      // Console table output
      const tableRows = summaries.map(s => ({
        Profil: s.stalledCount > 0 ? `${s.profile} (${s.stalledCount} TAKILDI)` : s.profile,
        'Mk.I Tur': fmt(s.mk1Avg),
        'Mk.II Tur': fmt(s.mk2Avg),
        'Mk.III Tur': fmt(s.mk3Avg),
        'Mk.IV Tur': fmt(s.mk4Avg),
        'Toplam Tur': fmt(s.totalRunsAvg),
        'Kaynak/Tur': fmt(s.collectedPerRunAvg, 2),
        'Kırılan Taş': fmt(s.geodesAvg),
        'Q / E / Sonar': `${fmt(s.qAvg)} / ${fmt(s.eAvg)} / ${fmt(s.sonarAvg)}`,
        'Slot 2 Turu': s.slot2AvgRun !== null ? `${fmt(s.slot2AvgRun)} (%${Math.round(s.slot2Rate * 100)})` : '—'
      }));
      console.table(tableRows);
      console.log('[ORBITWELD DevBot Feedback]', feedback.map(f => f.text));

      // Render HTML report table
      resultsWrap.innerHTML = `
        <table class="devbot-table">
          <thead>
            <tr>
              <th>Profil</th>
              <th>Mk.I</th>
              <th>Mk.II</th>
              <th>Mk.III</th>
              <th>Mk.IV</th>
              <th>Toplam Tur</th>
              <th>Kaynak/Tur</th>
              <th>Kırılan Taş</th>
              <th>Q / E / Sonar</th>
              <th>Slot 2 Turu</th>
            </tr>
          </thead>
          <tbody>
            ${summaries.map(s => `
              <tr>
                <td>${s.profile}${s.stalledCount > 0 ? ` <span class="devbot-tag-stall">[${s.stalledCount} TAKILDI]</span>` : ''}</td>
                <td>${fmt(s.mk1Avg)}</td>
                <td>${fmt(s.mk2Avg)}</td>
                <td>${fmt(s.mk3Avg)}</td>
                <td>${fmt(s.mk4Avg)}</td>
                <td><strong>${fmt(s.totalRunsAvg)}</strong></td>
                <td>${fmt(s.collectedPerRunAvg, 2)}</td>
                <td>${fmt(s.geodesAvg)}</td>
                <td>${fmt(s.qAvg)} / ${fmt(s.eAvg)} / ${fmt(s.sonarAvg)}</td>
                <td>${s.slot2AvgRun !== null ? `${fmt(s.slot2AvgRun)} (%${Math.round(s.slot2Rate * 100)})` : '—'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;

      feedbackWrap.innerHTML = feedback.map(f => `
        <div class="devbot-fb-item ${f.type}">${f.text}</div>
      `).join('');

      statusEl.textContent = `Tamamlandı (${totalGames} tam oyun // ${elapsedSec} sn). console.table() çıktısı yazdırıldı.`;
      window.__DEVBOT_LAST_REPORT__ = { summaries, tableRows, feedback, elapsedSec };
      runBtn.disabled = false;
      isRunning = false;
    }

    runBtn.addEventListener('click', startSimulation);
    window.DevBalanceBot = { startSimulation };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountPanel, { once: true });
  } else {
    mountPanel();
  }
})();

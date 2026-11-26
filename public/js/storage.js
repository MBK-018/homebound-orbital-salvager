// Homebound: Orbital Salvager — Versioned localStorage Persistence (v4) with Deep Merge, Separate Mute & Permanent Badges

window.GameStorage = (() => {
  const STORAGE_KEY = 'homebound_orbital_salvager_v1';
  const MUTE_KEY = 'homebound_orbital_salvager_muted';
  const BADGES_KEY = 'homebound_orbital_salvager_badges';
  const SETTINGS_KEY = 'homebound_orbital_salvager_settings_v1';
  const SAVE_VERSION = 5;

  function detectDefaultLang() {
    try {
      const navLang = String((navigator && (navigator.language || navigator.userLanguage)) || '').toLowerCase();
      return navLang.startsWith('tr') ? 'tr' : 'en';
    } catch (e) {
      return 'en';
    }
  }

  function createDefaultSettings() {
    return {
      lang: detectDefaultLang(),
      masterVolume: 80,
      graphics: 'auto', // 'auto' | 'high' | 'performance'
      screenShake: true,
      haptics: true,
      autoSkipCutscenes: false
    };
  }

  function loadSettings() {
    const def = createDefaultSettings();
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      const out = { ...def };
      if (parsed.lang === 'tr' || parsed.lang === 'en') out.lang = parsed.lang;
      if (typeof parsed.masterVolume === 'number' && !Number.isNaN(parsed.masterVolume)) {
        out.masterVolume = Math.max(0, Math.min(100, Math.round(parsed.masterVolume)));
      }
      if (parsed.graphics === 'auto' || parsed.graphics === 'high' || parsed.graphics === 'performance') {
        out.graphics = parsed.graphics;
      }
      if (typeof parsed.screenShake === 'boolean') out.screenShake = parsed.screenShake;
      if (typeof parsed.haptics === 'boolean') out.haptics = parsed.haptics;
      if (typeof parsed.autoSkipCutscenes === 'boolean') out.autoSkipCutscenes = parsed.autoSkipCutscenes;
      return out;
    } catch (e) {
      return def;
    }
  }

  function saveSettings(settings) {
    try {
      const merged = { ...createDefaultSettings(), ...(settings || {}) };
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged));
    } catch (e) {
      // ignore
    }
  }

  function createDefaultState() {
    return {
      saveVersion: SAVE_VERSION,
      currentPlanet: 'aethel',
      unlockedPlanets: ['aethel'],
      inventory: {
        titanium: 0,
        circuit: 0,
        aethelCrystal: 0,
        navChip: 0,
        magmaAlloy: 0,
        cryoCore: 0,
        neutronAlloy: 0,
        quantumCore: 0,
        umbraAlloy: 0,
        plasmaCell: 0
      },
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
      attachments: {
        drill: 0,
        sonar: 0
      },
      dualAttachmentSlot: false,
      equippedAttachments: [],
      equippedAttachment: null,
      consumables: {
        emergencyRepairKit: 0
      },
      lastPhase: null,
      lastPhasePlanetId: null,
      builtStages: [],
      seenSignals: [],
      seenCutscenes: [],
      victoryAchieved: false,
      muted: false,
      stats: {
        runsCompleted: 0,
        totalCollected: 0,
        qteSuccesses: 0,
        qteFails: 0,
        qteStreak: 0,
        minesHit: 0
      }
    };
  }

  // Isolated in-RAM Sandbox state (NEVER written to localStorage!)
  function createSandboxState() {
    const s = createDefaultState();
    s.isSandbox = true;
    s.unlockedPlanets = ['aethel', 'cryopyre', 'aegis7', 'umbra9'];
    s.currentPlanet = 'aethel';
    for (const matId of Object.keys(s.inventory)) {
      s.inventory[matId] = 999;
    }
    s.consumables.emergencyRepairKit = 3;
    return s;
  }

  function isPlainObject(val) {
    return val !== null && typeof val === 'object' && !Array.isArray(val);
  }

  function deepMerge(defaults, saved) {
    if (!isPlainObject(saved)) return defaults;
    const result = Array.isArray(defaults) ? [...defaults] : { ...defaults };
    for (const key of Object.keys(defaults)) {
      if (!(key in saved) || saved[key] === undefined) continue;
      if (isPlainObject(defaults[key]) && isPlainObject(saved[key])) {
        result[key] = deepMerge(defaults[key], saved[key]);
      } else if (Array.isArray(defaults[key])) {
        result[key] = Array.isArray(saved[key]) ? [...saved[key]] : [...defaults[key]];
      } else {
        result[key] = saved[key];
      }
    }
    return result;
  }

  function load() {
    const def = createDefaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      const merged = deepMerge(def, parsed);

      if (typeof merged.abilities.timeWarp === 'boolean') {
        merged.abilities.timeWarp = merged.abilities.timeWarp ? 1 : 0;
      }
      if (typeof merged.abilities.magneticPulse === 'boolean') {
        merged.abilities.magneticPulse = merged.abilities.magneticPulse ? 1 : 0;
      }
      merged.abilities.timeWarp = Math.max(0, Math.min(3, Number(merged.abilities.timeWarp) || 0));
      merged.abilities.magneticPulse = Math.max(0, Math.min(3, Number(merged.abilities.magneticPulse) || 0));

      // Backward-compatible fallback for v2.0 modular Hook Attachments & Dual Slot
      if (!isPlainObject(merged.attachments)) {
        merged.attachments = { drill: 0, sonar: 0 };
      }
      const registry = (window.GameData && window.GameData.HOOK_ATTACHMENTS) || { drill: { maxLevel: 3 }, sonar: { maxLevel: 3 } };
      for (const [attId, attDef] of Object.entries(registry)) {
        const maxL = attDef.maxLevel || 3;
        merged.attachments[attId] = Math.max(0, Math.min(maxL, Number(merged.attachments[attId]) || 0));
      }
      merged.dualAttachmentSlot = !!merged.dualAttachmentSlot;
      const maxSlots = merged.dualAttachmentSlot ? 2 : 1;

      const rawEquipped = Array.isArray(parsed.equippedAttachments)
        ? parsed.equippedAttachments
        : (typeof merged.equippedAttachment === 'string' ? [merged.equippedAttachment] : []);
      const cleanEquipped = [];
      for (const id of rawEquipped) {
        if (typeof id === 'string' && registry[id] && (merged.attachments[id] || 0) >= 1 && !cleanEquipped.includes(id)) {
          cleanEquipped.push(id);
          if (cleanEquipped.length >= maxSlots) break;
        }
      }
      merged.equippedAttachments = cleanEquipped;
      merged.equippedAttachment = cleanEquipped[0] || null;

      merged.saveVersion = SAVE_VERSION;
      if (!Array.isArray(merged.unlockedPlanets) || merged.unlockedPlanets.length === 0) {
        merged.unlockedPlanets = ['aethel'];
      }
      // Returning players who already completed Mk.III automatically unlock Sector 4 (Umbra-9)
      if (window.GameData && isShipComplete(merged, 'mk3') && !merged.unlockedPlanets.includes('umbra9')) {
        merged.unlockedPlanets.push('umbra9');
      }
      if (!merged.unlockedPlanets.includes(merged.currentPlanet)) {
        merged.currentPlanet = 'aethel';
      }
      if (merged.lastPhase !== 'core' && merged.lastPhase !== 'orbit') {
        merged.lastPhase = null;
      }
      if (!window.GameData || !window.GameData.PLANETS[merged.lastPhasePlanetId]) {
        merged.lastPhasePlanetId = null;
      }
      if (!Array.isArray(merged.seenSignals)) {
        merged.seenSignals = [];
      }
      if (!Array.isArray(merged.seenCutscenes)) {
        merged.seenCutscenes = [];
      }
      return merged;
    } catch (e) {
      console.warn('Kayıt okunamadı, varsayılan durum yükleniyor:', e);
      return def;
    }
  }

  function save(state) {
    // Hard guard: Sandbox state MUST NEVER touch localStorage!
    if (!state || state.isSandbox) return;
    try {
      const payload = { ...state, saveVersion: SAVE_VERSION };
      delete payload.isSandbox;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {
      console.warn('Kayıt yazılamadı:', e);
    }
  }

  function hasSavedGame() {
    try {
      return !!localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return false;
    }
  }

  function reset() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      // ignore
    }
    return createDefaultState();
  }

  // Dedicated independent Mute preference in localStorage
  function getMuted() {
    try {
      const val = localStorage.getItem(MUTE_KEY);
      if (val === '1') return true;
      if (val === '0') return false;
      // Fallback to legacy saved mute if present
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return !!parsed.muted;
      }
      return false;
    } catch (e) {
      return false;
    }
  }

  function setMuted(val) {
    try {
      localStorage.setItem(MUTE_KEY, val ? '1' : '0');
    } catch (e) {
      // ignore
    }
  }

  // Permanent Mission Badges stored independently in localStorage
  function loadBadges() {
    try {
      const raw = localStorage.getItem(BADGES_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function unlockBadge(badgeId) {
    const current = loadBadges();
    if (current.includes(badgeId)) return false;
    current.push(badgeId);
    try {
      localStorage.setItem(BADGES_KEY, JSON.stringify(current));
    } catch (e) {
      // ignore
    }
    return true;
  }

  function resetBadges() {
    try {
      localStorage.removeItem(BADGES_KEY);
    } catch (e) {
      // ignore
    }
  }

  function canAfford(inventory, cost) {
    if (!cost) return false;
    for (const [mat, qty] of Object.entries(cost)) {
      if ((inventory[mat] || 0) < qty) return false;
    }
    return true;
  }

  function spend(inventory, cost) {
    if (!cost) return;
    for (const [mat, qty] of Object.entries(cost)) {
      inventory[mat] = Math.max(0, (inventory[mat] || 0) - qty);
    }
  }

  function getNextShipStage(state) {
    for (const ship of window.GameData.SHIPS) {
      for (let i = 0; i < ship.stages.length; i++) {
        const st = ship.stages[i];
        if (!state.builtStages.includes(st.id)) {
          return {
            ship,
            stage: st,
            stageIndex: i,
            totalStages: ship.stages.length,
            shipCompletedCount: i
          };
        }
      }
    }
    return null;
  }

  function isShipComplete(state, shipId) {
    const ship = window.GameData.SHIPS.find(s => s.id === shipId);
    if (!ship) return false;
    return ship.stages.every(st => state.builtStages.includes(st.id));
  }

  function getMaxAttachmentSlots(state) {
    return (state && state.dualAttachmentSlot) ? 2 : 1;
  }

  function getEquippedAttachments(state) {
    if (!state) return [];
    const maxSlots = getMaxAttachmentSlots(state);
    const registry = (window.GameData && window.GameData.HOOK_ATTACHMENTS) || {};
    const list = Array.isArray(state.equippedAttachments)
      ? state.equippedAttachments
      : (typeof state.equippedAttachment === 'string' ? [state.equippedAttachment] : []);
    const out = [];
    for (const id of list) {
      if (typeof id === 'string' && registry[id] && ((state.attachments && state.attachments[id]) || 0) >= 1 && !out.includes(id)) {
        out.push(id);
        if (out.length >= maxSlots) break;
      }
    }
    return out;
  }

  return {
    STORAGE_KEY,
    MUTE_KEY,
    BADGES_KEY,
    SETTINGS_KEY,
    SAVE_VERSION,
    createDefaultState,
    createSandboxState,
    createDefaultSettings,
    loadSettings,
    saveSettings,
    deepMerge,
    hasSavedGame,
    load,
    save,
    reset,
    getMuted,
    setMuted,
    loadBadges,
    unlockBadge,
    resetBadges,
    canAfford,
    spend,
    getNextShipStage,
    isShipComplete,
    getMaxAttachmentSlots,
    getEquippedAttachments
  };
})();

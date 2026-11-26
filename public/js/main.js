// Homebound: Orbital Salvager — Main App Controller (3 Planets, 3-Level Skills, Warp Transitions & Finale)

(() => {
  let state = window.GameStorage.load();
  let settings = window.GameStorage.loadSettings();
  let isMuted = window.GameStorage.getMuted();
  if (settings.masterVolume <= 0) isMuted = true;
  let selectedShipView = getDefaultShipView();
  let menuStarRaf = null;
  let suppressNextMissionSummary = false;
  let radioSignalTimer = null;
  let badgeToastTimer = null;
  let mobileTrackerOpen = false;
  let resetBadgesConfirming = false;
  let resetBadgesConfirmTimer = null;
  const badgeToastQueue = [];

  function T(key, vars) {
    return window.I18n ? window.I18n.t(key, vars) : key;
  }

  function trUpper(str) {
    return window.I18n ? window.I18n.upper(str) : String(str || '').toLocaleUpperCase('tr-TR');
  }

  function getDefaultShipView() {
    if (window.GameStorage.isShipComplete(state, 'mk3')) return 'mk4';
    if (window.GameStorage.isShipComplete(state, 'mk2')) return 'mk3';
    if (window.GameStorage.isShipComplete(state, 'mk1')) return 'mk2';
    return 'mk1';
  }

  const el = {
    menuView: document.getElementById('menuView'),
    menuStarsCanvas: document.getElementById('menuStarsCanvas'),
    menuSaveInfo: document.getElementById('menuSaveInfo'),
    btnMenuMute: document.getElementById('btnMenuMute'),
    btnMenuContinue: document.getElementById('btnMenuContinue'),
    btnMenuNewGame: document.getElementById('btnMenuNewGame'),
    btnMenuSandbox: document.getElementById('btnMenuSandbox'),
    btnMenuBadges: document.getElementById('btnMenuBadges'),
    btnMenuSettings: document.getElementById('btnMenuSettings'),

    appTopbar: document.getElementById('appTopbar'),
    sandboxBadgeHangar: document.getElementById('sandboxBadgeHangar'),
    activePlanetLabel: document.getElementById('activePlanetLabel'),
    inventoryStrip: document.getElementById('inventoryStrip'),
    btnHangarBadges: document.getElementById('btnHangarBadges'),
    btnMainMenu: document.getElementById('btnMainMenu'),
    btnMute: document.getElementById('btnMute'),
    btnReset: document.getElementById('btnReset'),

    sandboxToolbar: document.getElementById('sandboxToolbar'),
    btnSandboxResetAll: document.getElementById('btnSandboxResetAll'),
    btnSandboxMaxAll: document.getElementById('btnSandboxMaxAll'),
    btnSandboxTestWarp: document.getElementById('btnSandboxTestWarp'),

    hangarView: document.getElementById('hangarView'),
    missionView: document.getElementById('missionView'),

    launchPlanetBadge: document.getElementById('launchPlanetBadge'),
    launchPlanetDesc: document.getElementById('launchPlanetDesc'),
    coreLaunchSub: document.getElementById('coreLaunchSub'),
    orbitLaunchSub: document.getElementById('orbitLaunchSub'),
    btnLaunchCore: document.getElementById('btnLaunchCore'),
    btnLaunchOrbit: document.getElementById('btnLaunchOrbit'),

    shipTitle: document.getElementById('shipTitle'),
    shipDesc: document.getElementById('shipDesc'),
    shipBlueprintContainer: document.getElementById('shipBlueprintContainer'),
    shipStatusFooter: document.getElementById('shipStatusFooter'),
    shipProgressBadge: document.getElementById('shipProgressBadge'),
    shipStageList: document.getElementById('shipStageList'),
    btnSelectMk1: document.getElementById('btnSelectMk1'),
    btnSelectMk2: document.getElementById('btnSelectMk2'),
    btnSelectMk3: document.getElementById('btnSelectMk3'),
    btnSelectMk4: document.getElementById('btnSelectMk4'),

    upgradesGrid: document.getElementById('upgradesGrid'),
    abilitiesGrid: document.getElementById('abilitiesGrid'),
    attachmentSlotBar: document.getElementById('attachmentSlotBar'),
    dualSlotUpgradeContainer: document.getElementById('dualSlotUpgradeContainer'),
    attachmentsSectionHeading: document.getElementById('attachmentsSectionHeading'),
    attachmentsGrid: document.getElementById('attachmentsGrid'),

    refineryPlanetBadge: document.getElementById('refineryPlanetBadge'),
    refineryRecipesGrid: document.getElementById('refineryRecipesGrid'),
    dismantleRecipesGrid: document.getElementById('dismantleRecipesGrid'),
    kitStockBadge: document.getElementById('kitStockBadge'),
    workshopKitContainer: document.getElementById('workshopKitContainer'),

    starMapContainer: document.getElementById('starMapContainer'),
    planetCardsGrid: document.getElementById('planetCardsGrid'),

    gameCanvas: document.getElementById('gameCanvas'),
    hudPlanetPhase: document.getElementById('hudPlanetPhase'),
    hudTimerChip: document.getElementById('hudTimerChip'),
    hudTimerValue: document.getElementById('hudTimerValue'),
    hudClawCapacity: document.getElementById('hudClawCapacity'),
    hudRemainingItems: document.getElementById('hudRemainingItems'),
    sandboxBadgeMission: document.getElementById('sandboxBadgeMission'),
    btnToggleTracker: document.getElementById('btnToggleTracker'),
    btnMissionFullscreen: document.getElementById('btnMissionFullscreen'),
    btnMissionMute: document.getElementById('btnMissionMute'),
    btnPauseMission: document.getElementById('btnPauseMission'),

    pauseOverlay: document.getElementById('pauseOverlay'),
    pauseMainActions: document.getElementById('pauseMainActions'),
    btnPauseResume: document.getElementById('btnPauseResume'),
    btnPauseHangar: document.getElementById('btnPauseHangar'),
    btnPauseSettings: document.getElementById('btnPauseSettings'),
    btnPauseAbort: document.getElementById('btnPauseAbort'),
    pauseAbortConfirm: document.getElementById('pauseAbortConfirm'),
    btnAbortCancel: document.getElementById('btnAbortCancel'),
    btnAbortConfirm: document.getElementById('btnAbortConfirm'),

    buffThermalMemory: document.getElementById('buffThermalMemory'),
    buffThermalTime: document.getElementById('buffThermalTime'),
    buffOvercharge: document.getElementById('buffOvercharge'),
    buffOverchargeCount: document.getElementById('buffOverchargeCount'),
    buffRepairKit: document.getElementById('buffRepairKit'),
    buffRepairKitCount: document.getElementById('buffRepairKitCount'),
    buffBlastArmor: document.getElementById('buffBlastArmor'),
    buffBlastArmorCount: document.getElementById('buffBlastArmorCount'),
    buffEquippedAttachments: document.getElementById('buffEquippedAttachments'),
    hudStormCompass: document.getElementById('hudStormCompass'),
    stormArrowSvg: document.getElementById('stormArrowSvg'),
    stormLabel: document.getElementById('stormLabel'),
    stormDirCode: document.getElementById('stormDirCode'),
    stormLevelText: document.getElementById('stormLevelText'),
    stormBars: document.getElementById('stormBars'),

    hudHazardBox: document.getElementById('hudHazardBox'),
    hudHazardTitle: document.getElementById('hudHazardTitle'),
    hudHazardPct: document.getElementById('hudHazardPct'),
    hudHazardFill: document.getElementById('hudHazardFill'),

    hudEnergyVal: document.getElementById('hudEnergyVal'),
    hudEnergyFill: document.getElementById('hudEnergyFill'),
    btnSkillQ: document.getElementById('btnSkillQ'),
    skillQLabel: document.getElementById('skillQLabel'),
    skillQCost: document.getElementById('skillQCost'),
    btnSkillE: document.getElementById('btnSkillE'),
    skillELabel: document.getElementById('skillELabel'),
    skillECost: document.getElementById('skillECost'),
    btnSkillF: document.getElementById('btnSkillF'),
    skillFLabel: document.getElementById('skillFLabel'),
    skillFCost: document.getElementById('skillFCost'),
    bottomHudSkills: document.querySelector('.bottom-hud-skills'),

    hudShipTracker: document.getElementById('hudShipTracker'),
    trackerTargetName: document.getElementById('trackerTargetName'),
    trackerStageName: document.getElementById('trackerStageName'),
    trackerMaterialList: document.getElementById('trackerMaterialList'),
    trackerReadyBadge: document.getElementById('trackerReadyBadge'),

    qteOverlay: document.getElementById('qteOverlay'),
    qteAlarmTag: document.getElementById('qteAlarmTag'),
    qteBarWrap: document.getElementById('qteBarWrap'),
    qteGreenZone: document.getElementById('qteGreenZone'),
    qteCursor: document.getElementById('qteCursor'),
    qteInsufficientWarn: document.getElementById('qteInsufficientWarn'),
    btnQteStop: document.getElementById('btnQteStop'),

    zoneClearedOverlay: document.getElementById('zoneClearedOverlay'),
    zoneClearedSub: document.getElementById('zoneClearedSub'),
    zoneClearedLoot: document.getElementById('zoneClearedLoot'),
    btnZoneClearedReturn: document.getElementById('btnZoneClearedReturn'),

    finaleOverlay: document.getElementById('finaleOverlay'),
    finaleStatsGrid: document.getElementById('finaleStatsGrid'),
    btnFinaleContinue: document.getElementById('btnFinaleContinue'),
    btnFinaleMenu: document.getElementById('btnFinaleMenu'),

    radioSignalBox: document.getElementById('radioSignalBox'),
    radioSignalFreq: document.getElementById('radioSignalFreq'),
    radioSignalText: document.getElementById('radioSignalText'),

    badgeToast: document.getElementById('badgeToast'),
    badgeToastIcon: document.getElementById('badgeToastIcon'),
    badgeToastName: document.getElementById('badgeToastName'),

    badgesModal: document.getElementById('badgesModal'),
    badgesCountBadge: document.getElementById('badgesCountBadge'),
    badgesGrid: document.getElementById('badgesGrid'),
    btnResetBadges: document.getElementById('btnResetBadges'),
    btnBadgesClose: document.getElementById('btnBadgesClose'),

    settingsModal: document.getElementById('settingsModal'),
    btnSettingsClose: document.getElementById('btnSettingsClose'),
    settingLangGroup: document.getElementById('settingLangGroup'),
    settingVolumeSlider: document.getElementById('settingVolumeSlider'),
    settingVolumeVal: document.getElementById('settingVolumeVal'),
    settingGraphicsGroup: document.getElementById('settingGraphicsGroup'),
    settingGraphicsStatus: document.getElementById('settingGraphicsStatus'),
    settingShakeGroup: document.getElementById('settingShakeGroup'),
    settingHapticsGroup: document.getElementById('settingHapticsGroup'),
    settingAutoSkipGroup: document.getElementById('settingAutoSkipGroup'),

    modalBackdrop: document.getElementById('modalBackdrop'),
    modalEyebrow: document.getElementById('modalEyebrow'),
    modalTitle: document.getElementById('modalTitle'),
    modalBody: document.getElementById('modalBody'),
    modalLoot: document.getElementById('modalLoot'),
    modalActions: document.getElementById('modalActions'),
    btnModalClose: document.getElementById('btnModalClose')
  };

  function hydrateStaticIcons() {
    document.querySelectorAll('[data-icon]').forEach((node) => {
      const name = node.dataset.icon;
      const size = Number(node.dataset.size) || 15;
      node.outerHTML = window.Icons.svg(name, size);
    });
  }

  function init() {
    hydrateStaticIcons();
    if (window.I18n) {
      window.I18n.init(settings.lang);
      window.I18n.onChange(() => refreshAllLocalizedUI());
    }
    window.SoundFX.setMasterVolume(settings.masterVolume);
    window.SoundFX.setMuted(isMuted);
    updateMuteButtons();
    updateFullscreenButton();
    updateBadgeButtons();

    window.SalvageGame.init(el.gameCanvas, () => state, {
      getSettings: () => settings,
      onGraphicsChanged: () => {
        renderSettingsModalState();
      },
      onInventoryChanged: () => {
        renderInventoryStrip();
        renderLiveShipTracker();
      },
      onMissionUpdate: (snap) => {
        updateMissionHUD(snap);
      },
      onPauseChanged: (isPaused, snap) => {
        updatePauseOverlay(isPaused, snap);
      },
      onQTEUpdate: (qteData) => {
        updateQTEOverlay(qteData);
      },
      onQTEResolved: (success) => {
        if (state.isSandbox) return;
        if (!state.stats) state.stats = {};
        if (success) {
          state.stats.qteStreak = (state.stats.qteStreak || 0) + 1;
          if (state.stats.qteStreak >= 3) {
            tryUnlockBadge('flawless_mechanic');
          }
        } else {
          state.stats.qteStreak = 0;
        }
      },
      onBadgeTrigger: (badgeId) => {
        tryUnlockBadge(badgeId);
      },
      onZoneCleared: (info) => {
        updateZoneClearedOverlay(info);
      },
      onMissionEnd: (summary) => {
        handleMissionEnd(summary);
      }
    });

    bindUIEvents();
    if (window.TerminalCutscenes) window.TerminalCutscenes.init();
    registerServiceWorker();
    renderSettingsModalState();
    renderAllHangar();
    showMainMenu();
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    const doRegister = () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    };
    if (document.readyState === 'complete') {
      doRegister();
    } else {
      window.addEventListener('load', doRegister, { once: true });
    }
  }

  function refreshAllLocalizedUI() {
    renderMainMenuState();
    updateMuteButtons();
    updateFullscreenButton();
    updateBadgeButtons();
    renderAllHangar();
    renderSettingsModalState();
    if (el.badgesModal && !el.badgesModal.classList.contains('hidden')) {
      renderBadgesGrid();
    }
    if (el.finaleOverlay && !el.finaleOverlay.classList.contains('hidden')) {
      renderFinaleStats();
    }
    if (window.SalvageGame.isRunning()) {
      const snap = window.SalvageGame.getSnapshot();
      updateMissionHUD(snap);
      updatePauseOverlay(window.SalvageGame.isPaused(), snap);
      renderLiveShipTracker();
    }
  }

  // ==================== ANIMATED MAIN MENU STARFIELD ====================

  function startMenuStarfield() {
    const canvas = el.menuStarsCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const stars = [];

    function resize() {
      const rect = el.menuView.getBoundingClientRect();
      canvas.width = Math.max(300, Math.floor(rect.width || window.innerWidth));
      canvas.height = Math.max(280, Math.floor(rect.height || window.innerHeight));
    }
    resize();

    for (let i = 0; i < 120; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.8 + 0.4,
        vx: -(6 + Math.random() * 18),
        vy: (Math.random() - 0.5) * 4,
        phase: Math.random() * Math.PI * 2,
        hue: Math.random() < 0.16 ? '#2dd4bf' : (Math.random() < 0.14 ? '#f59e0b' : '#cbd5e1')
      });
    }

    let last = performance.now();
    function frame(now) {
      if (!el.menuView.classList.contains('active')) {
        menuStarRaf = null;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.save();
      ctx.strokeStyle = 'rgba(45, 212, 191, 0.08)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(canvas.width * 0.5, canvas.height * 1.15, canvas.width * 0.55, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.06)';
      ctx.beginPath();
      ctx.arc(canvas.width * 0.5, canvas.height * 1.15, canvas.width * 0.44, Math.PI * 1.16, Math.PI * 1.84);
      ctx.stroke();
      ctx.restore();

      for (const s of stars) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.x < -4) {
          s.x = canvas.width + 4;
          s.y = Math.random() * canvas.height;
        }
        if (s.y < -4) s.y = canvas.height + 4;
        if (s.y > canvas.height + 4) s.y = -4;

        const alpha = 0.35 + 0.55 * Math.abs(Math.sin(now * 0.0014 + s.phase));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.hue;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      menuStarRaf = requestAnimationFrame(frame);
    }

    cancelAnimationFrame(menuStarRaf);
    menuStarRaf = requestAnimationFrame(frame);
  }

  function showMainMenu() {
    if (window.SalvageGame.isRunning()) {
      window.SalvageGame.abortMission();
    }
    // Returning to main menu always restores real story state so Sandbox stays isolated in RAM
    state = window.GameStorage.load();
    updateSandboxUI();
    document.body.classList.remove('in-mission');
    el.finaleOverlay.classList.add('hidden');
    el.appTopbar.classList.add('hidden');
    el.hangarView.classList.remove('active');
    el.missionView.classList.remove('active');
    el.menuView.classList.add('active');

    renderMainMenuState();
    updateBadgeButtons();
    startMenuStarfield();
  }

  function renderMainMenuState() {
    const hasSave = window.GameStorage.hasSavedGame();
    el.btnMenuContinue.disabled = !hasSave;

    if (hasSave) {
      const saved = window.GameStorage.load();
      const p = window.GameData.PLANETS[saved.currentPlanet] || window.GameData.PLANETS.aethel;
      const totalBuilt = (saved.builtStages || []).length;
      const clawLvl = saved.upgrades?.multiGrab || 1;
      el.menuSaveInfo.textContent = T('menu_save_info', {
        index: p.index,
        planet: p.name,
        claw: clawLvl,
        built: totalBuilt
      });
      el.menuSaveInfo.classList.remove('hidden');
      el.btnMenuContinue.innerHTML = `${window.Icons.svg('play', 15)}<span>${T('menu_continue')}</span>`;
    } else {
      el.menuSaveInfo.classList.add('hidden');
      el.btnMenuContinue.innerHTML = `${window.Icons.svg('play', 15)}<span>${T('menu_continue_none')}</span>`;
    }
  }

  function enterHangarFromMenu() {
    document.body.classList.remove('in-mission');
    el.menuView.classList.remove('active');
    el.appTopbar.classList.remove('hidden');
    el.missionView.classList.remove('active');
    el.hangarView.classList.add('active');
    updateSandboxUI();
    renderAllHangar();
  }

  // Plays one of the 4 story terminal cutscenes (auto-skipped in Sandbox, if already seen, or if Auto-Skip setting is ON)
  function playStoryCutscene(sceneId, onDone) {
    const done = typeof onDone === 'function' ? onDone : () => {};
    if (state.isSandbox || !window.TerminalCutscenes) {
      done();
      return;
    }
    if (!Array.isArray(state.seenCutscenes)) state.seenCutscenes = [];
    if (state.seenCutscenes.includes(sceneId)) {
      done();
      return;
    }
    if (settings.autoSkipCutscenes) {
      state.seenCutscenes.push(sceneId);
      window.GameStorage.save(state);
      done();
      return;
    }
    window.TerminalCutscenes.play(sceneId, () => {
      if (!state.isSandbox) {
        if (!Array.isArray(state.seenCutscenes)) state.seenCutscenes = [];
        if (!state.seenCutscenes.includes(sceneId)) {
          state.seenCutscenes.push(sceneId);
          window.GameStorage.save(state);
        }
      }
      done();
    });
  }

  function updateSandboxUI() {
    const sb = !!state.isSandbox;
    if (el.sandboxBadgeHangar) el.sandboxBadgeHangar.classList.toggle('hidden', !sb);
    if (el.sandboxBadgeMission) el.sandboxBadgeMission.classList.toggle('hidden', !sb);
    if (el.sandboxToolbar) el.sandboxToolbar.classList.toggle('hidden', !sb);
    if (el.btnReset) el.btnReset.classList.toggle('hidden', sb);
  }

  function toggleMute() {
    const effectivelyMuted = isMuted || settings.masterVolume <= 0;
    if (effectivelyMuted) {
      isMuted = false;
      if (settings.masterVolume <= 0) {
        settings.masterVolume = 70;
        window.GameStorage.saveSettings(settings);
        window.SoundFX.setMasterVolume(settings.masterVolume);
      }
    } else {
      isMuted = true;
    }
    window.SoundFX.setMuted(isMuted);
    window.GameStorage.setMuted(isMuted);
    updateMuteButtons();
    renderSettingsModalState();
  }

  function updateMuteButtons() {
    const effMuted = isMuted || settings.masterVolume <= 0;
    const iconName = effMuted ? 'volumeOff' : 'volumeOn';
    const text = effMuted ? T('sound_off') : T('sound_on');
    const html = `${window.Icons.svg(iconName, 14)}<span>${text}</span>`;
    if (el.btnMute) el.btnMute.innerHTML = html;
    if (el.btnMenuMute) el.btnMenuMute.innerHTML = html;
    if (el.btnMissionMute) {
      el.btnMissionMute.innerHTML = window.Icons.svg(iconName, 15);
      el.btnMissionMute.title = effMuted ? T('sound_unmute_title') : T('sound_mute_title');
    }
  }

  // ==================== CENTRALIZED SETTINGS MODAL ====================

  function openSettingsModal() {
    window.SoundFX.uiClick();
    renderSettingsModalState();
    el.settingsModal.classList.remove('hidden');
  }

  function closeSettingsModal() {
    el.settingsModal.classList.add('hidden');
  }

  function renderSettingsModalState() {
    if (!el.settingsModal) return;

    if (el.settingLangGroup) {
      el.settingLangGroup.querySelectorAll('[data-set-lang]').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.setLang === settings.lang);
      });
    }

    const displayVol = isMuted ? 0 : settings.masterVolume;
    if (el.settingVolumeSlider) {
      el.settingVolumeSlider.value = String(displayVol);
      el.settingVolumeSlider.setAttribute('aria-label', T('set_volume'));
    }
    if (el.settingVolumeVal) el.settingVolumeVal.textContent = `${displayVol}%`;

    if (el.settingGraphicsGroup) {
      el.settingGraphicsGroup.querySelectorAll('[data-set-graphics]').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.setGraphics === settings.graphics);
      });
    }
    if (el.settingGraphicsStatus) {
      const perfActive = window.SalvageGame && typeof window.SalvageGame.isPerfMode === 'function'
        ? window.SalvageGame.isPerfMode()
        : (settings.graphics === 'performance');
      el.settingGraphicsStatus.textContent = perfActive
        ? T('set_gfx_status_perf')
        : T('set_gfx_status_high');
    }

    if (el.settingShakeGroup) {
      el.settingShakeGroup.querySelectorAll('[data-set-shake]').forEach((btn) => {
        btn.classList.toggle('active', (btn.dataset.setShake === '1') === !!settings.screenShake);
      });
    }

    if (el.settingHapticsGroup) {
      el.settingHapticsGroup.querySelectorAll('[data-set-haptics]').forEach((btn) => {
        btn.classList.toggle('active', (btn.dataset.setHaptics === '1') === !!settings.haptics);
      });
    }

    if (el.settingAutoSkipGroup) {
      el.settingAutoSkipGroup.querySelectorAll('[data-set-autoskip]').forEach((btn) => {
        btn.classList.toggle('active', (btn.dataset.setAutoskip === '1') === !!settings.autoSkipCutscenes);
      });
    }
  }

  function isFullscreenActive() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }

  function updateFullscreenButton() {
    if (!el.btnMissionFullscreen) return;
    const active = isFullscreenActive();
    el.btnMissionFullscreen.innerHTML = window.Icons.svg(active ? 'fullscreenExit' : 'fullscreen', 14);
    el.btnMissionFullscreen.title = active ? T('hud_fullscreen_exit') : T('hud_fullscreen_enter');
    el.btnMissionFullscreen.classList.toggle('active-toggle', active);
  }

  function toggleFullscreen() {
    try {
      if (isFullscreenActive()) {
        const exitFn = document.exitFullscreen || document.webkitExitFullscreen;
        if (exitFn) {
          const p = exitFn.call(document);
          if (p && typeof p.catch === 'function') p.catch(() => {});
        }
      } else {
        const root = document.documentElement;
        const reqFn = root.requestFullscreen || root.webkitRequestFullscreen;
        if (reqFn) {
          const p = reqFn.call(root);
          if (p && typeof p.catch === 'function') p.catch(() => {});
        }
      }
    } catch (err) {
      // Fullscreen API may be restricted in some embedded mobile browsers
    }
    setTimeout(updateFullscreenButton, 80);
  }

  function setMobileTrackerOpen(open) {
    mobileTrackerOpen = !!open;
    if (el.hudShipTracker) {
      el.hudShipTracker.classList.toggle('tracker-open', mobileTrackerOpen);
    }
    if (el.btnToggleTracker) {
      el.btnToggleTracker.classList.toggle('active-toggle', mobileTrackerOpen);
    }
  }

  // ==================== ATMOSPHERIC FAMILY RADIO SIGNALS ====================

  function triggerRadioSignal(signalKey) {
    const sig = window.GameData.RADIO_SIGNALS && window.GameData.RADIO_SIGNALS[signalKey];
    if (!sig) return;
    if (!Array.isArray(state.seenSignals)) state.seenSignals = [];
    if (state.seenSignals.includes(signalKey)) return;

    state.seenSignals.push(signalKey);
    window.GameStorage.save(state);

    el.radioSignalFreq.textContent = sig.freq;
    el.radioSignalText.textContent = `"${sig.text}"`;
    el.radioSignalBox.classList.remove('hidden');
    window.SoundFX.radioSignal(sig.clarity);

    clearTimeout(radioSignalTimer);
    radioSignalTimer = setTimeout(() => {
      el.radioSignalBox.classList.add('hidden');
    }, 4000);
  }

  // ==================== MISSION BADGES (6 ACHIEVEMENTS) ====================

  function updateBadgeButtons() {
    const earned = window.GameStorage.loadBadges().length;
    const total = window.GameData.BADGES.length;
    const html = `${window.Icons.svg('trophy', 14)}<span>${T('menu_badges', { earned, total })}</span>`;
    if (el.btnMenuBadges) el.btnMenuBadges.innerHTML = html;
    if (el.btnHangarBadges) el.btnHangarBadges.innerHTML = html;
  }

  function tryUnlockBadge(badgeId) {
    // Sandbox Mode NEVER unlocks badges!
    if (state.isSandbox) return;
    const def = window.GameData.BADGES.find(b => b.id === badgeId);
    if (!def) return;
    const newlyUnlocked = window.GameStorage.unlockBadge(badgeId);
    if (!newlyUnlocked) return;

    updateBadgeButtons();
    badgeToastQueue.push(def);
    if (!badgeToastTimer) {
      showNextBadgeToast();
    }
  }

  function showNextBadgeToast() {
    if (badgeToastQueue.length === 0) {
      badgeToastTimer = null;
      return;
    }
    const def = badgeToastQueue.shift();
    const info = window.I18n ? window.I18n.badgeInfo(def) : def;
    el.badgeToastIcon.innerHTML = window.Icons.svg(def.icon, 20);
    el.badgeToastName.textContent = info.name;
    el.badgeToast.classList.remove('hidden');
    window.SoundFX.badgeUnlock();

    badgeToastTimer = setTimeout(() => {
      el.badgeToast.classList.add('hidden');
      badgeToastTimer = setTimeout(() => {
        badgeToastTimer = null;
        showNextBadgeToast();
      }, 220);
    }, 3000);
  }

  function updateResetBadgesButton() {
    if (!el.btnResetBadges) return;
    const count = window.GameStorage.loadBadges().length;
    if (count === 0) {
      resetBadgesConfirming = false;
      clearTimeout(resetBadgesConfirmTimer);
      el.btnResetBadges.disabled = true;
      el.btnResetBadges.classList.remove('confirming');
      el.btnResetBadges.innerHTML = `${window.Icons.svg('reset', 13)}<span>${T('btn_reset_badges')}</span>`;
      return;
    }
    el.btnResetBadges.disabled = false;
    el.btnResetBadges.classList.toggle('confirming', resetBadgesConfirming);
    el.btnResetBadges.innerHTML = resetBadgesConfirming
      ? `${window.Icons.svg('alert', 13)}<span>${T('btn_reset_badges_confirm')}</span>`
      : `${window.Icons.svg('reset', 13)}<span>${T('btn_reset_badges')}</span>`;
  }

  function renderBadgesGrid() {
    const earnedSet = new Set(window.GameStorage.loadBadges());
    const all = window.GameData.BADGES;
    el.badgesCountBadge.textContent = `${earnedSet.size} / ${all.length}`;

    el.badgesGrid.innerHTML = all.map((b) => {
      const earned = earnedSet.has(b.id);
      const info = window.I18n ? window.I18n.badgeInfo(b) : b;
      return `
        <div class="badge-card ${earned ? 'earned' : ''}">
          <div class="badge-card-icon">${window.Icons.svg(b.icon, 20)}</div>
          <div>
            <div class="badge-card-title">
              <span>${info.name}</span>
              <span class="badge-card-status">${earned ? T('badge_earned') : T('badge_locked')}</span>
            </div>
            <div class="badge-card-desc">${info.desc}</div>
          </div>
        </div>
      `;
    }).join('');

    updateResetBadgesButton();
  }

  function openBadgesModal() {
    window.SoundFX.uiClick();
    resetBadgesConfirming = false;
    clearTimeout(resetBadgesConfirmTimer);
    renderBadgesGrid();
    el.badgesModal.classList.remove('hidden');
  }

  function closeBadgesModal() {
    resetBadgesConfirming = false;
    clearTimeout(resetBadgesConfirmTimer);
    el.badgesModal.classList.add('hidden');
  }

  // ==================== SANDBOX TEST HELPERS ====================

  function sandboxResetAll() {
    window.SoundFX.uiClick();
    const prevPlanet = state.currentPlanet || 'aethel';
    state = window.GameStorage.createSandboxState();
    state.currentPlanet = prevPlanet;
    selectedShipView = 'mk1';
    renderAllHangar();
  }

  function sandboxMaxAll() {
    window.SoundFX.upgradeBuy();
    state.upgrades.multiGrab = 3;
    state.upgrades.winchMotor = 3;
    state.upgrades.thermalCoating = 3;
    state.upgrades.heatShield = 3;
    state.upgrades.blastShield = 3;
    state.abilities.timeWarp = 3;
    state.abilities.magneticPulse = 3;
    state.abilities.thermalMemory = true;
    state.abilities.overchargedQte = true;
    if (!state.attachments) state.attachments = {};
    for (const [attId, attDef] of Object.entries(window.GameData.HOOK_ATTACHMENTS || {})) {
      state.attachments[attId] = attDef.maxLevel || 3;
    }
    state.dualAttachmentSlot = true;
    state.equippedAttachments = ['drill', 'sonar'];
    state.equippedAttachment = 'drill';
    state.consumables.emergencyRepairKit = 3;
    for (const matId of Object.keys(state.inventory)) {
      state.inventory[matId] = 999;
    }
    renderAllHangar();
  }

  function sandboxOpenWarpTestModal() {
    window.SoundFX.uiClick();
    showModal({
      eyebrow: T('modal_sb_warp_eyebrow'),
      title: T('modal_sb_warp_title'),
      body: T('modal_sb_warp_body'),
      actions: [
        {
          label: T('modal_sb_mk1'),
          icon: 'rocket',
          cls: 'btn btn-primary',
          onClick: () => triggerWarpJump('mk1', 'cryopyre')
        },
        {
          label: T('modal_sb_mk2'),
          icon: 'rocket',
          cls: 'btn btn-primary',
          onClick: () => triggerWarpJump('mk2', 'aegis7')
        },
        {
          label: T('modal_sb_mk3'),
          icon: 'rocket',
          cls: 'btn btn-primary',
          onClick: () => triggerWarpJump('mk3', 'umbra9')
        },
        {
          label: T('modal_sb_mk4'),
          icon: 'home',
          cls: 'btn btn-build',
          onClick: () => triggerWarpJump('mk4', 'home')
        },
        {
          label: T('btn_close'),
          cls: 'btn btn-ghost',
          onClick: closeModal
        }
      ]
    });
  }

  function bindUIEvents() {
    el.btnMenuContinue.addEventListener('click', () => {
      if (!window.GameStorage.hasSavedGame()) return;
      window.SoundFX.uiClick();
      state = window.GameStorage.load();
      selectedShipView = getDefaultShipView();
      enterHangarFromMenu();
    });

    el.btnMenuNewGame.addEventListener('click', () => {
      window.SoundFX.uiClick();
      if (window.GameStorage.hasSavedGame()) {
        showModal({
          eyebrow: T('modal_new_eyebrow'),
          title: T('modal_new_title'),
          body: T('modal_new_body'),
          actions: [
            {
              label: T('btn_cancel'),
              cls: 'btn btn-ghost',
              onClick: closeModal
            },
            {
              label: T('modal_new_confirm'),
              cls: 'btn btn-primary',
              onClick: () => {
                state = window.GameStorage.reset();
                window.GameStorage.save(state);
                selectedShipView = 'mk1';
                closeModal();
                playStoryCutscene('intro', () => enterHangarFromMenu());
              }
            }
          ]
        });
      } else {
        state = window.GameStorage.reset();
        window.GameStorage.save(state);
        selectedShipView = 'mk1';
        playStoryCutscene('intro', () => enterHangarFromMenu());
      }
    });

    el.btnMenuSandbox.addEventListener('click', () => {
      window.SoundFX.uiClick();
      state = window.GameStorage.createSandboxState();
      selectedShipView = 'mk1';
      enterHangarFromMenu();
    });

    el.btnMenuBadges.addEventListener('click', openBadgesModal);
    el.btnHangarBadges.addEventListener('click', openBadgesModal);
    el.btnBadgesClose.addEventListener('click', () => {
      window.SoundFX.uiClick();
      closeBadgesModal();
    });
    if (el.btnResetBadges) {
      el.btnResetBadges.addEventListener('click', () => {
        if (window.GameStorage.loadBadges().length === 0) return;
        if (!resetBadgesConfirming) {
          resetBadgesConfirming = true;
          window.SoundFX.uiClick();
          updateResetBadgesButton();
          clearTimeout(resetBadgesConfirmTimer);
          resetBadgesConfirmTimer = setTimeout(() => {
            resetBadgesConfirming = false;
            updateResetBadgesButton();
          }, 4500);
          return;
        }
        clearTimeout(resetBadgesConfirmTimer);
        resetBadgesConfirming = false;
        window.GameStorage.resetBadges();
        window.SoundFX.uiClick();
        updateBadgeButtons();
        renderBadgesGrid();
      });
    }

    // Settings Modal triggers (Main Menu & Pause Menu ONLY)
    if (el.btnMenuSettings) el.btnMenuSettings.addEventListener('click', openSettingsModal);
    if (el.btnPauseSettings) el.btnPauseSettings.addEventListener('click', openSettingsModal);
    if (el.btnSettingsClose) {
      el.btnSettingsClose.addEventListener('click', () => {
        window.SoundFX.uiClick();
        closeSettingsModal();
      });
    }
    if (el.settingsModal) {
      el.settingsModal.addEventListener('click', (e) => {
        if (e.target === el.settingsModal) {
          window.SoundFX.uiClick();
          closeSettingsModal();
        }
      });
    }
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && el.settingsModal && !el.settingsModal.classList.contains('hidden')) {
        e.preventDefault();
        window.SoundFX.uiClick();
        closeSettingsModal();
      }
    });

    // Settings Controls
    if (el.settingLangGroup) {
      el.settingLangGroup.querySelectorAll('[data-set-lang]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const lang = btn.dataset.setLang;
          if (lang !== 'tr' && lang !== 'en') return;
          settings.lang = lang;
          window.GameStorage.saveSettings(settings);
          window.SoundFX.uiClick();
          if (window.I18n) window.I18n.setLang(lang);
        });
      });
    }

    if (el.settingVolumeSlider) {
      el.settingVolumeSlider.addEventListener('input', (e) => {
        const val = Math.max(0, Math.min(100, Number(e.target.value) || 0));
        settings.masterVolume = val;
        window.SoundFX.setMasterVolume(val);
        isMuted = val <= 0;
        window.SoundFX.setMuted(isMuted);
        window.GameStorage.setMuted(isMuted);
        window.GameStorage.saveSettings(settings);
        updateMuteButtons();
        renderSettingsModalState();
      });
      el.settingVolumeSlider.addEventListener('change', () => {
        if (settings.masterVolume > 0 && !isMuted) {
          window.SoundFX.uiClick();
        }
      });
    }

    if (el.settingGraphicsGroup) {
      el.settingGraphicsGroup.querySelectorAll('[data-set-graphics]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const mode = btn.dataset.setGraphics;
          if (!['auto', 'high', 'performance'].includes(mode)) return;
          settings.graphics = mode;
          window.GameStorage.saveSettings(settings);
          window.SoundFX.uiClick();
          if (window.SalvageGame && typeof window.SalvageGame.applyGraphicsSettings === 'function') {
            window.SalvageGame.applyGraphicsSettings();
          }
          renderSettingsModalState();
        });
      });
    }

    if (el.settingShakeGroup) {
      el.settingShakeGroup.querySelectorAll('[data-set-shake]').forEach((btn) => {
        btn.addEventListener('click', () => {
          settings.screenShake = btn.dataset.setShake === '1';
          window.GameStorage.saveSettings(settings);
          window.SoundFX.uiClick();
          renderSettingsModalState();
        });
      });
    }

    if (el.settingHapticsGroup) {
      el.settingHapticsGroup.querySelectorAll('[data-set-haptics]').forEach((btn) => {
        btn.addEventListener('click', () => {
          settings.haptics = btn.dataset.setHaptics === '1';
          window.GameStorage.saveSettings(settings);
          window.SoundFX.uiClick();
          if (settings.haptics && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
            try { navigator.vibrate(15); } catch (err) { /* ignore */ }
          }
          renderSettingsModalState();
        });
      });
    }

    if (el.settingAutoSkipGroup) {
      el.settingAutoSkipGroup.querySelectorAll('[data-set-autoskip]').forEach((btn) => {
        btn.addEventListener('click', () => {
          settings.autoSkipCutscenes = btn.dataset.setAutoskip === '1';
          window.GameStorage.saveSettings(settings);
          window.SoundFX.uiClick();
          renderSettingsModalState();
        });
      });
    }

    el.btnSandboxResetAll.addEventListener('click', sandboxResetAll);
    el.btnSandboxMaxAll.addEventListener('click', sandboxMaxAll);
    el.btnSandboxTestWarp.addEventListener('click', sandboxOpenWarpTestModal);

    el.btnMenuMute.addEventListener('click', toggleMute);
    el.btnMute.addEventListener('click', toggleMute);
    el.btnMissionMute.addEventListener('click', (e) => {
      e.stopPropagation();
      el.btnMissionMute.blur();
      toggleMute();
    });

    if (el.btnMissionFullscreen) {
      el.btnMissionFullscreen.addEventListener('click', (e) => {
        e.stopPropagation();
        el.btnMissionFullscreen.blur();
        window.SoundFX.uiClick();
        toggleFullscreen();
      });
    }
    document.addEventListener('fullscreenchange', updateFullscreenButton);
    document.addEventListener('webkitfullscreenchange', updateFullscreenButton);

    if (el.btnToggleTracker) {
      el.btnToggleTracker.addEventListener('click', (e) => {
        e.stopPropagation();
        el.btnToggleTracker.blur();
        window.SoundFX.uiClick();
        setMobileTrackerOpen(!mobileTrackerOpen);
      });
    }

    el.btnMainMenu.addEventListener('click', () => {
      window.SoundFX.uiClick();
      showMainMenu();
    });

    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.SoundFX.uiClick();
        const tab = btn.dataset.tab;
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b === btn));
        document.querySelectorAll('.tab-panel').forEach(p => {
          p.classList.toggle('active', p.id === `tab-${tab}`);
        });
      });
    });

    [el.btnSelectMk1, el.btnSelectMk2, el.btnSelectMk3, el.btnSelectMk4].forEach((btn) => {
      if (!btn) return;
      btn.addEventListener('click', () => {
        window.SoundFX.uiClick();
        selectedShipView = btn.dataset.ship;
        renderShipyard();
      });
    });

    el.btnLaunchCore.addEventListener('click', () => startPhase('core'));
    el.btnLaunchOrbit.addEventListener('click', () => startPhase('orbit'));

    // 3-in-1 Pause Menu Controls
    el.btnPauseMission.addEventListener('click', () => {
      el.btnPauseMission.blur();
      window.SoundFX.uiClick();
      window.SalvageGame.togglePause();
    });

    el.btnPauseResume.addEventListener('click', () => {
      window.SoundFX.uiClick();
      window.SalvageGame.setPaused(false);
    });

    el.btnPauseHangar.addEventListener('click', () => {
      if (el.btnPauseHangar.disabled) return;
      window.SoundFX.uiClick();
      window.SalvageGame.stopMission(false);
    });

    el.btnPauseAbort.addEventListener('click', () => {
      window.SoundFX.uiClick();
      el.pauseMainActions.classList.add('hidden');
      el.pauseAbortConfirm.classList.remove('hidden');
    });

    el.btnAbortCancel.addEventListener('click', () => {
      window.SoundFX.uiClick();
      el.pauseAbortConfirm.classList.add('hidden');
      el.pauseMainActions.classList.remove('hidden');
    });

    el.btnAbortConfirm.addEventListener('click', () => {
      window.SoundFX.uiClick();
      window.SalvageGame.abortMission();
      renderAllHangar();
      showMainMenu();
    });

    el.btnZoneClearedReturn.addEventListener('click', () => {
      window.SoundFX.uiClick();
      suppressNextMissionSummary = true;
      window.SalvageGame.stopMission(false);
    });

    el.btnSkillQ.addEventListener('click', (e) => {
      e.stopPropagation();
      el.btnSkillQ.blur();
      window.SalvageGame.triggerTimeWarp();
    });

    el.btnSkillE.addEventListener('click', (e) => {
      e.stopPropagation();
      el.btnSkillE.blur();
      window.SalvageGame.triggerMagneticPulse();
    });

    if (el.btnSkillF) {
      el.btnSkillF.addEventListener('click', (e) => {
        e.stopPropagation();
        el.btnSkillF.blur();
        if (window.SalvageGame && typeof window.SalvageGame.triggerSonar === 'function') {
          window.SalvageGame.triggerSonar(false);
        }
      });
    }

    el.btnQteStop.addEventListener('click', () => {
      el.btnQteStop.blur();
      window.SalvageGame.resolveQTE();
    });

    el.qteOverlay.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      window.SalvageGame.resolveQTE();
    });

    el.btnFinaleContinue.addEventListener('click', () => {
      window.SoundFX.uiClick();
      el.finaleOverlay.classList.add('hidden');
      renderAllHangar();
    });

    el.btnFinaleMenu.addEventListener('click', () => {
      window.SoundFX.uiClick();
      showMainMenu();
    });

    el.btnReset.addEventListener('click', () => {
      if (state.isSandbox) return;
      if (window.SalvageGame.isRunning()) {
        window.SalvageGame.abortMission();
      }
      showModal({
        eyebrow: T('modal_reset_eyebrow'),
        title: T('modal_reset_title'),
        body: T('modal_reset_body'),
        actions: [
          {
            label: T('btn_cancel'),
            cls: 'btn btn-ghost',
            onClick: closeModal
          },
          {
            label: T('modal_reset_confirm'),
            cls: 'btn btn-danger-ghost',
            onClick: () => {
              state = window.GameStorage.reset();
              selectedShipView = 'mk1';
              closeModal();
              showMainMenu();
            }
          }
        ]
      });
    });

    el.btnModalClose.addEventListener('click', closeModal);
  }

  function startPhase(selectedPhase) {
    window.SoundFX.uiClick();
    document.body.classList.add('in-mission');
    el.menuView.classList.remove('active');
    el.appTopbar.classList.add('hidden');
    el.hangarView.classList.remove('active');
    el.missionView.classList.add('active');
    el.zoneClearedOverlay.classList.add('hidden');
    el.pauseOverlay.classList.add('hidden');
    el.radioSignalBox.classList.add('hidden');
    clearTimeout(radioSignalTimer);

    el.hudShipTracker.classList.toggle('tracker-bottom', selectedPhase === 'orbit');
    setMobileTrackerOpen(false);
    window.SalvageGame.startMission(selectedPhase);
    renderLiveShipTracker();
  }

  function showHangar() {
    document.body.classList.remove('in-mission');
    el.menuView.classList.remove('active');
    el.appTopbar.classList.remove('hidden');
    el.missionView.classList.remove('active');
    el.hangarView.classList.add('active');
    el.zoneClearedOverlay.classList.add('hidden');
    el.pauseOverlay.classList.add('hidden');
    el.radioSignalBox.classList.add('hidden');
    clearTimeout(radioSignalTimer);
    renderAllHangar();
  }

  function handleMissionEnd(summary) {
    for (const [matId, qty] of Object.entries(summary.collected || {})) {
      if (qty > 0) {
        state.inventory[matId] = (state.inventory[matId] || 0) + qty;
      }
    }
    for (const [matId, qty] of Object.entries(summary.spent || {})) {
      if (qty > 0) {
        state.inventory[matId] = Math.max(0, (state.inventory[matId] || 0) - qty);
      }
    }
    if (summary.kitsUsed > 0 && state.consumables) {
      state.consumables.emergencyRepairKit = Math.max(
        0,
        (state.consumables.emergencyRepairKit || 0) - summary.kitsUsed
      );
    }

    state.lastPhase = summary.phase;
    state.lastPhasePlanetId = summary.planetId;
    state.stats.runsCompleted = (state.stats.runsCompleted || 0) + 1;
    state.stats.totalCollected = (state.stats.totalCollected || 0) + (summary.totalCollected || 0);
    state.stats.qteSuccesses = (state.stats.qteSuccesses || 0) + (summary.qteSuccesses || 0);
    state.stats.qteFails = (state.stats.qteFails || 0) + (summary.qteFails || 0);
    state.stats.minesHit = (state.stats.minesHit || 0) + (summary.minesHit || 0);

    if (!state.isSandbox && summary.planetId === 'aegis7' && (summary.minesHit || 0) === 0) {
      tryUnlockBadge('minefield_master');
    }

    window.GameStorage.save(state);

    if (suppressNextMissionSummary) {
      suppressNextMissionSummary = false;
      if (!el.menuView.classList.contains('active')) {
        showHangar();
      }
      return;
    }

    showHangar();

    const entries = Object.entries(summary.collected || {}).filter(([, v]) => v > 0);
    if (summary.endedNaturally || entries.length > 0) {
      const planetName = window.GameData.PLANETS[summary.planetId]?.name || 'Aethel';
      const phaseName = summary.phase === 'core' ? T('phase_core') : T('phase_orbit');
      showModal({
        eyebrow: T('modal_run_eyebrow', { planet: trUpper(planetName), phase: phaseName }),
        title: summary.endedNaturally ? T('modal_run_timeup') : T('modal_run_returned'),
        body: entries.length > 0 ? T('modal_run_collected') : T('modal_run_empty'),
        loot: entries,
        actions: [
          {
            label: T('modal_run_btn'),
            cls: 'btn btn-primary',
            onClick: closeModal
          }
        ]
      });
    }
  }

  // ==================== WARP TRANSITIONS & HOMEBOUND FINALE ====================

  function triggerWarpJump(shipId, targetId) {
    closeModal();
    window.WarpSequence.play({
      shipId,
      targetId,
      onComplete: () => {
        if (targetId === 'home') {
          state.victoryAchieved = true;
          window.GameStorage.save(state);
          renderAllHangar();
          showFinaleScreen();
        } else if (window.GameData.PLANETS[targetId]) {
          state.currentPlanet = targetId;
          window.GameStorage.save(state);
          renderAllHangar();
          if (targetId === 'umbra9') {
            playStoryCutscene('umbra9_arrival');
          }
        }
      }
    });
  }

  function renderFinaleStats() {
    const st = state.stats || {};
    const totalUpgrades =
      (state.upgrades.multiGrab || 1) +
      (state.upgrades.winchMotor || 1) +
      (state.upgrades.thermalCoating || 0) +
      (state.upgrades.heatShield || 0) +
      (state.upgrades.blastShield || 0);
    const earnedBadges = window.GameStorage.loadBadges().length;
    const totalBadges = window.GameData.BADGES.length;
    const activeLvls = (state.abilities?.timeWarp || 0) + (state.abilities?.magneticPulse || 0);
    const passiveCount = (state.abilities?.thermalMemory ? 1 : 0) + (state.abilities?.overchargedQte ? 1 : 0);
    const totalSkills = activeLvls + passiveCount;

    el.finaleStatsGrid.innerHTML = `
      <div class="finale-stat-box">
        <div class="finale-stat-val">${st.runsCompleted || 0}</div>
        <div class="finale-stat-lbl">${T('stat_runs')}</div>
      </div>
      <div class="finale-stat-box">
        <div class="finale-stat-val">${st.totalCollected || 0}</div>
        <div class="finale-stat-lbl">${T('stat_collected')}</div>
      </div>
      <div class="finale-stat-box">
        <div class="finale-stat-val">${st.qteSuccesses || 0}</div>
        <div class="finale-stat-lbl">${T('stat_qte')}</div>
      </div>
      <div class="finale-stat-box">
        <div class="finale-stat-val">${totalUpgrades} / 15</div>
        <div class="finale-stat-lbl">${T('stat_upgrades')}</div>
      </div>
      <div class="finale-stat-box">
        <div class="finale-stat-val">${earnedBadges} / ${totalBadges}</div>
        <div class="finale-stat-lbl">${T('stat_badges')}</div>
      </div>
      <div class="finale-stat-box">
        <div class="finale-stat-val">${totalSkills} / 8</div>
        <div class="finale-stat-lbl">${T('stat_skills', { active: activeLvls, passive: passiveCount })}</div>
      </div>
    `;
  }

  function showFinaleScreen() {
    if (!state.isSandbox) {
      tryUnlockBadge('homebound');
    }
    renderFinaleStats();
    el.finaleOverlay.classList.remove('hidden');
  }

  // ==================== RENDERING HANGAR ====================

  function renderAllHangar() {
    renderTopPlanetAndInventory();
    renderLaunchBar();
    renderShipyard();
    renderUpgrades();
    renderAbilities();
    renderAttachments();
    renderRefinery();
    renderStarMap();
    renderLiveShipTracker();
  }

  function renderTopPlanetAndInventory() {
    const p = window.GameData.PLANETS[state.currentPlanet];
    const sub = window.I18n ? window.I18n.planetSub(p.id) : p.subtitle;
    el.activePlanetLabel.textContent = `${p.index}. ${trUpper(p.name)} // ${sub}`;
    renderInventoryStrip();
  }

  function renderInventoryStrip() {
    const mats = Object.values(window.GameData.MATERIALS);
    el.inventoryStrip.innerHTML = mats.map((m) => {
      const desc = window.I18n ? window.I18n.matDesc(m.id) : m.desc;
      const short = window.I18n ? window.I18n.matShort(m.id) : m.short;
      return `
        <div class="inv-pill" title="${desc}">
          <span class="inv-dot" style="background:${m.color};box-shadow:0 0 7px ${m.glow}"></span>
          <span class="inv-name">${short}</span>
          <span class="inv-qty" data-mat="${m.id}">${state.inventory[m.id] || 0}</span>
        </div>
      `;
    }).join('');
  }

  function renderLaunchBar() {
    const p = window.GameData.PLANETS[state.currentPlanet];
    el.launchPlanetBadge.textContent = T('active_planet', { index: p.index, planet: trUpper(p.name) });
    el.launchPlanetDesc.textContent = window.I18n ? window.I18n.planetDesc(p.id) : p.description;

    const coreMat = window.I18n ? window.I18n.matName(p.coreUnique) : window.GameData.MATERIALS[p.coreUnique].name;
    const orbitMat = window.I18n ? window.I18n.matName(p.orbitUnique) : window.GameData.MATERIALS[p.orbitUnique].name;
    const samePlanetMemory = !!(state.abilities?.thermalMemory && state.lastPhasePlanetId === p.id);
    const coreThermalHint = samePlanetMemory && state.lastPhase === 'orbit' ? T('launch_thermal_hint') : '';
    const orbitThermalHint = samePlanetMemory && state.lastPhase === 'core' ? T('launch_thermal_hint') : '';

    if (p.id === 'aethel') {
      el.coreLaunchSub.textContent = T('launch_core_aethel', { mat: coreMat, thermal: coreThermalHint });
      el.orbitLaunchSub.textContent = T('launch_orbit_aethel', { mat: orbitMat, thermal: orbitThermalHint });
    } else if (p.id === 'cryopyre') {
      el.coreLaunchSub.textContent = T('launch_core_cryo', { mat: coreMat, thermal: coreThermalHint });
      el.orbitLaunchSub.textContent = T('launch_orbit_cryo', { mat: orbitMat, thermal: orbitThermalHint });
    } else if (p.id === 'umbra9') {
      el.coreLaunchSub.textContent = T('launch_core_umbra', { mat: coreMat });
      el.orbitLaunchSub.textContent = T('launch_orbit_umbra', { mat: orbitMat });
    } else {
      el.coreLaunchSub.textContent = T('launch_core_aegis', { mat: coreMat });
      el.orbitLaunchSub.textContent = T('launch_orbit_aegis', { mat: orbitMat });
    }
  }

  function renderShipyard() {
    const ship = window.GameData.SHIPS.find(s => s.id === selectedShipView) || window.GameData.SHIPS[0];
    const sName = window.I18n ? window.I18n.shipName(ship.id) : ship.name;
    const sDesc = window.I18n ? window.I18n.shipDesc(ship.id) : ship.description;
    el.btnSelectMk1.classList.toggle('active', ship.id === 'mk1');
    el.btnSelectMk2.classList.toggle('active', ship.id === 'mk2');
    el.btnSelectMk3.classList.toggle('active', ship.id === 'mk3');
    if (el.btnSelectMk4) el.btnSelectMk4.classList.toggle('active', ship.id === 'mk4');

    el.shipTitle.textContent = sName;
    el.shipDesc.textContent = sDesc;
    el.shipBlueprintContainer.innerHTML = window.ShipBlueprints.renderShipSVG(ship.id, state.builtStages);

    const builtCount = ship.stages.filter(st => state.builtStages.includes(st.id)).length;
    el.shipProgressBadge.textContent = `${builtCount} / ${ship.stages.length}`;

    const mk1Complete = window.GameStorage.isShipComplete(state, 'mk1');
    const mk2Complete = window.GameStorage.isShipComplete(state, 'mk2');
    const mk3Complete = window.GameStorage.isShipComplete(state, 'mk3');
    const shipLocked = (ship.id === 'mk2' && !mk1Complete)
      || (ship.id === 'mk3' && !mk2Complete)
      || (ship.id === 'mk4' && !mk3Complete);

    if (builtCount === ship.stages.length) {
      const targetLabel = ship.warpTarget === 'cryopyre'
        ? T('ship_jump_cryo')
        : (ship.warpTarget === 'aegis7'
          ? T('ship_jump_aegis')
          : (ship.warpTarget === 'umbra9' ? T('ship_jump_umbra') : T('ship_jump_home')));
      el.shipStatusFooter.innerHTML = `
        <span class="icon-inline" style="color:var(--accent-teal);font-weight:700">${window.Icons.svg('check', 14)}<span>${T('ship_completed', { ship: sName })}</span></span>
        <button class="btn btn-sm btn-build" id="btnShipWarpLaunch">${window.Icons.svg('rocket', 13)}<span>${targetLabel}</span></button>
      `;
      const btnWarp = document.getElementById('btnShipWarpLaunch');
      if (btnWarp) {
        btnWarp.addEventListener('click', () => triggerWarpJump(ship.id, ship.warpTarget));
      }
    } else if (shipLocked) {
      el.shipStatusFooter.innerHTML = ship.id === 'mk2'
        ? `<span class="icon-inline" style="color:var(--accent-amber-hi)">${window.Icons.svg('alert', 14)}<span>${T('ship_lock_mk2')}</span></span>`
        : (ship.id === 'mk3'
          ? `<span class="icon-inline" style="color:var(--accent-amber-hi)">${window.Icons.svg('alert', 14)}<span>${T('ship_lock_mk3')}</span></span>`
          : `<span class="icon-inline" style="color:var(--accent-amber-hi)">${window.Icons.svg('alert', 14)}<span>${T('ship_lock_mk4')}</span></span>`);
    } else {
      el.shipStatusFooter.innerHTML = `<span>${T('ship_build_hint')}</span>`;
    }

    let foundFirstUnbuilt = false;
    el.shipStageList.innerHTML = ship.stages.map((st, idx) => {
      const isBuilt = state.builtStages.includes(st.id);
      const isNext = !isBuilt && !foundFirstUnbuilt && !shipLocked;
      if (!isBuilt && !foundFirstUnbuilt) foundFirstUnbuilt = true;

      const affordable = !isBuilt && !shipLocked && window.GameStorage.canAfford(state.inventory, st.cost);
      const stName = window.I18n ? window.I18n.stageName(st.id, st.name) : st.name;

      const costChips = Object.entries(st.cost).map(([matId, req]) => {
        const mName = window.I18n ? window.I18n.matName(matId) : window.GameData.MATERIALS[matId].name;
        const have = state.inventory[matId] || 0;
        const met = isBuilt || have >= req;
        return `<span class="cost-chip ${met ? 'met' : ''}">${mName}: ${isBuilt ? req : have}/${req}</span>`;
      }).join('');

      let actionHtml = '';
      if (isBuilt) {
        actionHtml = `<span class="stage-status done">${window.Icons.svg('check', 12)}<span>${T('stage_built')}</span></span>`;
      } else if (shipLocked) {
        actionHtml = `<span class="stage-status locked">${T('stage_locked')}</span>`;
      } else if (isNext) {
        actionHtml = `<button class="btn btn-sm ${affordable ? 'btn-build' : ''}" data-build-stage="${st.id}" ${affordable ? '' : 'disabled'}>${affordable ? T('btn_build') : T('btn_missing_mat')}</button>`;
      } else {
        actionHtml = `<span class="stage-status locked">${T('stage_prev_req')}</span>`;
      }

      return `
        <div class="stage-card ${isBuilt ? 'built' : ''} ${isNext ? 'next-stage' : ''}">
          <div class="stage-top">
            <div class="stage-name">${idx + 1}. ${stName}</div>
            ${actionHtml}
          </div>
          <div class="cost-row">${costChips}</div>
        </div>
      `;
    }).join('');

    el.shipStageList.querySelectorAll('[data-build-stage]').forEach((btn) => {
      btn.addEventListener('click', () => buildShipStage(ship, btn.dataset.buildStage));
    });
  }

  function buildShipStage(ship, stageId) {
    const st = ship.stages.find(s => s.id === stageId);
    if (!st || state.builtStages.includes(stageId)) return;
    if (!window.GameStorage.canAfford(state.inventory, st.cost)) return;

    window.GameStorage.spend(state.inventory, st.cost);
    state.builtStages.push(stageId);
    window.SoundFX.shipBuildStage();

    const shipDone = ship.stages.every(s => state.builtStages.includes(s.id));

    if (shipDone && ship.unlocksPlanet && !state.unlockedPlanets.includes(ship.unlocksPlanet)) {
      state.unlockedPlanets.push(ship.unlocksPlanet);
      const nextShipId = ship.id === 'mk1' ? 'mk2' : (ship.id === 'mk2' ? 'mk3' : 'mk4');
      selectedShipView = nextShipId;
      const targetPlanet = window.GameData.PLANETS[ship.unlocksPlanet];
      const sName = window.I18n ? window.I18n.shipName(ship.id) : ship.name;
      window.GameStorage.save(state);
      renderAllHangar();

      const openPlanetModal = () => {
        showModal({
          eyebrow: T('modal_planet_eyebrow'),
          title: T('modal_planet_title', { ship: sName, planet: targetPlanet.name }),
          body: T('modal_planet_body', { ship: sName, planet: targetPlanet.name }),
          actions: [
            {
              label: T('modal_stay'),
              cls: 'btn btn-ghost',
              onClick: closeModal
            },
            {
              label: T('modal_jump_to', { planet: targetPlanet.name }),
              icon: 'rocket',
              cls: 'btn btn-build',
              onClick: () => triggerWarpJump(ship.id, ship.unlocksPlanet)
            }
          ]
        });
      };

      const sceneId = ship.id === 'mk1' ? 'mk1_complete' : (ship.id === 'mk2' ? 'mk2_complete' : null);
      if (sceneId) {
        playStoryCutscene(sceneId, openPlanetModal);
      } else {
        openPlanetModal();
      }
      return;
    }

    if (shipDone && ship.id === 'mk4') {
      window.GameStorage.save(state);
      renderAllHangar();

      playStoryCutscene('mk3_finale', () => {
        state.victoryAchieved = true;
        window.GameStorage.save(state);
        renderAllHangar();
        showFinaleScreen();
      });
      return;
    }

    window.GameStorage.save(state);
    renderAllHangar();
  }

  function renderUpgrades() {
    const list = Object.values(window.GameData.UPGRADES);
    el.upgradesGrid.innerHTML = list.map((upg) => {
      const curLvl = state.upgrades[upg.id] ?? upg.defaultLevel;
      const curCfg = upg.levels.find(l => l.level === curLvl) || upg.levels[0];
      const nextCfg = upg.levels.find(l => l.level === curLvl + 1) || null;
      const maxSteps = upg.maxLevel;
      const affordable = nextCfg ? window.GameStorage.canAfford(state.inventory, nextCfg.cost) : false;

      const uName = window.I18n ? window.I18n.upgradeName(upg.id) : upg.name;
      const curLoc = window.I18n ? window.I18n.upgradeLevel(upg.id, curCfg) : curCfg;
      const nextLoc = nextCfg ? (window.I18n ? window.I18n.upgradeLevel(upg.id, nextCfg) : nextCfg) : null;

      let pipsHtml = '';
      for (let i = 1; i <= maxSteps; i++) {
        pipsHtml += `<span class="pip ${curLvl >= i ? 'filled' : ''}"></span>`;
      }

      let nextHtml = '';
      if (!nextCfg) {
        nextHtml = `<div class="upgrade-next"><span class="stage-status done" style="align-self:flex-start">${window.Icons.svg('check', 12)}<span>${T('upg_max')}</span></span></div>`;
      } else {
        const chips = Object.entries(nextCfg.cost).map(([matId, req]) => {
          const mName = window.I18n ? window.I18n.matName(matId) : window.GameData.MATERIALS[matId].name;
          const have = state.inventory[matId] || 0;
          return `<span class="cost-chip ${have >= req ? 'met' : ''}">${mName}: ${have}/${req}</span>`;
        }).join('');

        nextHtml = `
          <div class="upgrade-next">
            <div class="upgrade-next-label">${T('upg_next', { label: nextLoc.label })}</div>
            <div class="upgrade-desc">${nextLoc.desc}</div>
            <div class="cost-row">${chips}</div>
            <button class="btn btn-sm ${affordable ? 'btn-primary' : ''}" data-buy-upgrade="${upg.id}" ${affordable ? '' : 'disabled'}>
              ${affordable ? T('btn_upgrade') : T('btn_missing_mat')}
            </button>
          </div>
        `;
      }

      const sandboxStepHtml = state.isSandbox ? `
        <div class="sandbox-card-controls">
          <span class="sandbox-card-lbl">${T('sb_test_lvl', { cur: curLvl, max: maxSteps })}</span>
          <div class="sandbox-step-btns">
            <button class="btn-sandbox-step" data-sb-upg="${upg.id}" data-sb-dir="-1" ${curLvl <= upg.defaultLevel ? 'disabled' : ''}>−</button>
            <button class="btn-sandbox-step" data-sb-upg="${upg.id}" data-sb-dir="1" ${curLvl >= maxSteps ? 'disabled' : ''}>+</button>
          </div>
        </div>
      ` : '';

      return `
        <div class="upgrade-card ${upg.id === 'multiGrab' || upg.id === 'blastShield' ? 'highlight-upgrade' : ''}">
          <div class="upgrade-head">
            <div class="upgrade-title">${uName}</div>
            <div class="upgrade-pips">${pipsHtml}</div>
          </div>
          <div class="upgrade-cur">${T('upg_current', { label: curLoc.label })}</div>
          <div class="upgrade-desc">${curLoc.desc}</div>
          ${nextHtml}
          ${sandboxStepHtml}
        </div>
      `;
    }).join('');

    el.upgradesGrid.querySelectorAll('[data-buy-upgrade]').forEach((btn) => {
      btn.addEventListener('click', () => buyUpgrade(btn.dataset.buyUpgrade));
    });

    if (state.isSandbox) {
      el.upgradesGrid.querySelectorAll('[data-sb-upg]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const upg = window.GameData.UPGRADES[btn.dataset.sbUpg];
          if (!upg) return;
          const dir = Number(btn.dataset.sbDir) || 0;
          const cur = state.upgrades[upg.id] ?? upg.defaultLevel;
          const next = Math.max(upg.defaultLevel, Math.min(upg.maxLevel, cur + dir));
          if (next !== cur) {
            state.upgrades[upg.id] = next;
            window.SoundFX.uiClick();
            renderAllHangar();
          }
        });
      });
    }
  }

  function buyUpgrade(upgradeId) {
    const upg = window.GameData.UPGRADES[upgradeId];
    if (!upg) return;
    const curLvl = state.upgrades[upgradeId] ?? upg.defaultLevel;
    const nextCfg = upg.levels.find(l => l.level === curLvl + 1);
    if (!nextCfg || !window.GameStorage.canAfford(state.inventory, nextCfg.cost)) return;

    window.GameStorage.spend(state.inventory, nextCfg.cost);
    state.upgrades[upgradeId] = nextCfg.level;
    window.SoundFX.upgradeBuy();
    window.GameStorage.save(state);
    renderAllHangar();
  }

  // Renders BOTH 3-Level Planet-Gated Active Abilities AND Passive Synergies
  function renderAbilities() {
    const list = Object.values(window.GameData.ABILITIES);
    el.abilitiesGrid.innerHTML = list.map((ab) => {
      const abName = window.I18n ? window.I18n.abilityName(ab.id) : ab.name;
      const abDesc = window.I18n ? window.I18n.abilityDesc(ab.id) : ab.desc;

      if (ab.type === 'active') {
        const curLvl = (state.abilities && state.abilities[ab.id]) || 0;
        const curCfg = curLvl > 0 ? ab.levels[curLvl - 1] : null;
        const nextCfg = curLvl < ab.maxLevel ? ab.levels[curLvl] : null;
        const curLoc = curCfg ? (window.I18n ? window.I18n.abilityLevel(ab.id, curCfg) : curCfg) : null;
        const nextLoc = nextCfg ? (window.I18n ? window.I18n.abilityLevel(ab.id, nextCfg) : nextCfg) : null;

        let pipsHtml = '';
        for (let i = 1; i <= ab.maxLevel; i++) {
          pipsHtml += `<span class="pip ${curLvl >= i ? 'filled' : ''}"></span>`;
        }

        let nextHtml = '';
        if (!nextCfg) {
          nextHtml = `<div class="upgrade-next"><span class="stage-status done" style="align-self:flex-start">${window.Icons.svg('check', 12)}<span>${T('upg_max_lv3')}</span></span></div>`;
        } else {
          const planetUnlocked = state.unlockedPlanets.includes(nextCfg.planetRequired);
          const reqPlanetName = window.GameData.PLANETS[nextCfg.planetRequired]?.name || '';
          const affordable = planetUnlocked && window.GameStorage.canAfford(state.inventory, nextCfg.cost);

          const chips = Object.entries(nextCfg.cost).map(([matId, req]) => {
            const mName = window.I18n ? window.I18n.matName(matId) : window.GameData.MATERIALS[matId].name;
            const have = state.inventory[matId] || 0;
            return `<span class="cost-chip ${have >= req ? 'met' : ''}">${mName}: ${have}/${req}</span>`;
          }).join('');

          nextHtml = `
            <div class="upgrade-next">
              <div class="upgrade-next-label">${T('upg_next', { label: nextLoc.label })}</div>
              <div class="upgrade-desc">${nextLoc.desc}</div>
              <div class="cost-row">${chips}</div>
              ${!planetUnlocked
                ? `<span class="stage-status locked">${window.Icons.svg('lock', 12)}<span>${T('ab_planet_req', { planet: reqPlanetName })}</span></span>`
                : `<button class="btn btn-sm ${affordable ? 'btn-build' : ''}" data-upgrade-ability="${ab.id}" ${affordable ? '' : 'disabled'}>
                    ${curLvl === 0 ? (affordable ? T('ab_unlock_lv1') : T('btn_missing_mat')) : (affordable ? T('ab_upgrade_to', { lvl: nextCfg.level }) : T('btn_missing_mat'))}
                  </button>`
              }
            </div>
          `;
        }

        const sbActiveHtml = state.isSandbox ? `
          <div class="sandbox-card-controls">
            <span class="sandbox-card-lbl">${T('sb_test_lvl', { cur: curLvl, max: ab.maxLevel })}</span>
            <div class="sandbox-step-btns">
              <button class="btn-sandbox-step" data-sb-ab="${ab.id}" data-sb-dir="-1" ${curLvl <= 0 ? 'disabled' : ''}>−</button>
              <button class="btn-sandbox-step" data-sb-ab="${ab.id}" data-sb-dir="1" ${curLvl >= ab.maxLevel ? 'disabled' : ''}>+</button>
            </div>
          </div>
        ` : '';

        return `
          <div class="upgrade-card ${curLvl > 0 ? 'ability-unlocked' : ''}">
            <div class="upgrade-head">
              <div class="upgrade-title">${abName} <span class="ability-tag">${T('ab_key_tag', { key: ab.key })}</span></div>
              <div class="upgrade-pips">${pipsHtml}</div>
            </div>
            <div class="upgrade-cur">${curCfg ? T('ab_current', { label: curLoc.label, cost: curCfg.energyCost }) : T('ab_locked_lv0')}</div>
            <div class="upgrade-desc">${curCfg ? curLoc.desc : abDesc}</div>
            ${nextHtml}
            ${sbActiveHtml}
          </div>
        `;
      }

      // Passive Synergy Card
      const unlocked = !!(state.abilities && state.abilities[ab.id]);
      const affordable = !unlocked && window.GameStorage.canAfford(state.inventory, ab.cost);

      const chips = Object.entries(ab.cost).map(([matId, req]) => {
        const mName = window.I18n ? window.I18n.matName(matId) : window.GameData.MATERIALS[matId].name;
        const have = state.inventory[matId] || 0;
        return `<span class="cost-chip ${unlocked || have >= req ? 'met' : ''}">${mName}: ${unlocked ? req : have}/${req}</span>`;
      }).join('');

      const footerHtml = unlocked
        ? `<div class="upgrade-next"><span class="stage-status done" style="align-self:flex-start">${window.Icons.svg('check', 12)}<span>${T('ab_active_open')}</span></span></div>`
        : `
          <div class="upgrade-next">
            <div class="cost-row">${chips}</div>
            <button class="btn btn-sm ${affordable ? 'btn-build' : ''}" data-unlock-passive="${ab.id}" ${affordable ? '' : 'disabled'}>
              ${affordable ? T('ab_unlock_passive') : T('btn_missing_mat')}
            </button>
          </div>
        `;

      const sbPassiveHtml = state.isSandbox ? `
        <div class="sandbox-card-controls">
          <span class="sandbox-card-lbl">${T('sb_test_state', { state: unlocked ? T('state_open') : T('state_closed') })}</span>
          <div class="sandbox-step-btns">
            <button class="btn-sandbox-step" data-sb-passive="${ab.id}" data-sb-val="0" ${!unlocked ? 'disabled' : ''}>−</button>
            <button class="btn-sandbox-step" data-sb-passive="${ab.id}" data-sb-val="1" ${unlocked ? 'disabled' : ''}>+</button>
          </div>
        </div>
      ` : '';

      return `
        <div class="upgrade-card ${unlocked ? 'ability-unlocked' : ''}">
          <div class="upgrade-head">
            <div class="upgrade-title">${abName}</div>
            <span class="ability-tag passive">${T('ab_passive_tag')}</span>
          </div>
          <div class="upgrade-desc">${abDesc}</div>
          ${footerHtml}
          ${sbPassiveHtml}
        </div>
      `;
    }).join('');

    el.abilitiesGrid.querySelectorAll('[data-upgrade-ability]').forEach((btn) => {
      btn.addEventListener('click', () => upgradeActiveAbility(btn.dataset.upgradeAbility));
    });
    el.abilitiesGrid.querySelectorAll('[data-unlock-passive]').forEach((btn) => {
      btn.addEventListener('click', () => unlockPassive(btn.dataset.unlockPassive));
    });

    if (state.isSandbox) {
      el.abilitiesGrid.querySelectorAll('[data-sb-ab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ab = window.GameData.ABILITIES[btn.dataset.sbAb];
          if (!ab) return;
          const dir = Number(btn.dataset.sbDir) || 0;
          const cur = (state.abilities && state.abilities[ab.id]) || 0;
          const next = Math.max(0, Math.min(ab.maxLevel, cur + dir));
          if (next !== cur) {
            state.abilities[ab.id] = next;
            window.SoundFX.uiClick();
            renderAllHangar();
          }
        });
      });
      el.abilitiesGrid.querySelectorAll('[data-sb-passive]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.sbPassive;
          const next = btn.dataset.sbVal === '1';
          if (!!state.abilities[id] !== next) {
            state.abilities[id] = next;
            window.SoundFX.uiClick();
            renderAllHangar();
          }
        });
      });
    }
  }

  function upgradeActiveAbility(abilityId) {
    const ab = window.GameData.ABILITIES[abilityId];
    if (!ab || ab.type !== 'active') return;
    const curLvl = (state.abilities && state.abilities[abilityId]) || 0;
    const nextCfg = ab.levels[curLvl];
    if (!nextCfg) return;
    if (!state.unlockedPlanets.includes(nextCfg.planetRequired)) return;
    if (!window.GameStorage.canAfford(state.inventory, nextCfg.cost)) return;

    window.GameStorage.spend(state.inventory, nextCfg.cost);
    state.abilities[abilityId] = nextCfg.level;
    window.SoundFX.upgradeBuy();
    window.GameStorage.save(state);
    renderAllHangar();
  }

  function unlockPassive(abilityId) {
    const ab = window.GameData.ABILITIES[abilityId];
    if (!ab || ab.type !== 'passive' || state.abilities[abilityId]) return;
    if (!window.GameStorage.canAfford(state.inventory, ab.cost)) return;

    window.GameStorage.spend(state.inventory, ab.cost);
    state.abilities[abilityId] = true;
    window.SoundFX.upgradeBuy();
    window.GameStorage.save(state);
    renderAllHangar();
  }

  // ==================== MODULAR HOOK ATTACHMENTS (v2.0 + DUAL SLOT) ====================

  function renderAttachments() {
    if (!el.attachmentsGrid || !el.attachmentSlotBar) return;
    if (!state.attachments) state.attachments = { drill: 0, sonar: 0 };

    const registry = window.GameData.HOOK_ATTACHMENTS || {};
    const maxSlots = window.GameStorage.getMaxAttachmentSlots(state);
    const equippedIds = window.GameStorage.getEquippedAttachments(state);
    state.equippedAttachments = [...equippedIds];
    state.equippedAttachment = equippedIds[0] || null;

    if (el.attachmentsSectionHeading) {
      el.attachmentsSectionHeading.textContent = T('sec_attachments', { cur: equippedIds.length, max: maxSlots });
    }

    if (equippedIds.length > 0) {
      el.attachmentSlotBar.classList.remove('is-empty');
      const chipsHtml = equippedIds.map((id) => {
        const def = registry[id];
        const lvl = state.attachments[id] || 1;
        const attName = window.I18n ? window.I18n.attachmentName(id) : def.name;
        return `
          <span class="slot-chip">
            ${window.Icons.svg(def.icon, 14)}
            <span>${T('att_slot_active', { name: attName, lvl })}</span>
            <button type="button" class="slot-chip-x" data-unequip-att="${id}" title="${T('btn_unequip')}">×</button>
          </span>
        `;
      }).join('');
      const emptyChips = maxSlots > equippedIds.length
        ? `<span class="slot-chip empty-slot-chip">+ ${T('btn_equip')} (${equippedIds.length}/${maxSlots})</span>`
        : '';

      el.attachmentSlotBar.innerHTML = `
        <div class="attachment-slot-meta">
          <div class="attachment-slot-icon">${window.Icons.svg(registry[equippedIds[0]].icon, 18)}</div>
          <div>
            <div class="attachment-slot-eyebrow">${T('att_slot_label', { cur: equippedIds.length, max: maxSlots })}</div>
            <div class="slot-chip-list">${chipsHtml}${emptyChips}</div>
          </div>
        </div>
        <button class="btn btn-sm btn-unequip" id="btnSlotUnequipAll" type="button">${T('btn_unequip')}</button>
      `;
      const btnUAll = document.getElementById('btnSlotUnequipAll');
      if (btnUAll) btnUAll.addEventListener('click', () => unequipAttachment(null));
      el.attachmentSlotBar.querySelectorAll('[data-unequip-att]').forEach((btn) => {
        btn.addEventListener('click', () => unequipAttachment(btn.dataset.unequipAtt));
      });
    } else {
      el.attachmentSlotBar.classList.add('is-empty');
      el.attachmentSlotBar.innerHTML = `
        <div class="attachment-slot-meta">
          <div class="attachment-slot-icon">${window.Icons.svg('attachment', 18)}</div>
          <div>
            <div class="attachment-slot-eyebrow">${T('att_slot_label', { cur: 0, max: maxSlots })}</div>
            <div class="attachment-slot-val">${T('att_slot_empty')}</div>
          </div>
        </div>
      `;
    }

    // One-Time Dual Attachment Slot Upgrade Card
    if (el.dualSlotUpgradeContainer && window.GameData.ATTACHMENT_SLOT_UPGRADE) {
      const slotDef = window.GameData.ATTACHMENT_SLOT_UPGRADE;
      const unlocked = !!state.dualAttachmentSlot;
      const affordable = !unlocked && window.GameStorage.canAfford(state.inventory, slotDef.cost);
      const chips = Object.entries(slotDef.cost).map(([matId, req]) => {
        const mName = window.I18n ? window.I18n.matName(matId) : window.GameData.MATERIALS[matId].name;
        const have = state.inventory[matId] || 0;
        return `<span class="cost-chip ${unlocked || have >= req ? 'met' : ''}">${mName}: ${unlocked ? req : have}/${req}</span>`;
      }).join('');

      const sbToggleHtml = state.isSandbox ? `
        <div class="sandbox-step-btns">
          <button class="btn-sandbox-step" id="btnSbDualOff" ${!unlocked ? 'disabled' : ''}>1</button>
          <button class="btn-sandbox-step" id="btnSbDualOn" ${unlocked ? 'disabled' : ''}>2</button>
        </div>
      ` : '';

      el.dualSlotUpgradeContainer.innerHTML = `
        <div class="dual-slot-card ${unlocked ? 'unlocked' : ''}">
          <div class="dual-slot-info">
            <div class="upgrade-title icon-inline">
              ${window.Icons.svg('bolt', 16)}
              <span>${T('att_dual_title')}</span>
              <span class="ability-tag ${unlocked ? '' : 'passive'}">${unlocked ? T('att_dual_unlocked') : T('att_dual_locked')}</span>
            </div>
            <div class="upgrade-desc">${T('att_dual_desc')}</div>
            ${unlocked ? '' : `<div class="cost-row">${chips}</div>`}
          </div>
          <div class="dual-slot-actions">
            ${unlocked
              ? `<span class="stage-status done">${window.Icons.svg('check', 12)}<span>${T('att_dual_unlocked')}</span></span>`
              : `<button class="btn btn-sm ${affordable ? 'btn-build' : ''}" id="btnBuyDualSlot" type="button" ${affordable ? '' : 'disabled'}>${affordable ? T('att_dual_btn') : T('btn_missing_mat')}</button>`
            }
            ${sbToggleHtml}
          </div>
        </div>
      `;

      const btnBuyDual = document.getElementById('btnBuyDualSlot');
      if (btnBuyDual) btnBuyDual.addEventListener('click', buyDualAttachmentSlot);
      const btnSbOff = document.getElementById('btnSbDualOff');
      if (btnSbOff) {
        btnSbOff.addEventListener('click', () => {
          state.dualAttachmentSlot = false;
          state.equippedAttachments = window.GameStorage.getEquippedAttachments(state).slice(0, 1);
          state.equippedAttachment = state.equippedAttachments[0] || null;
          window.SoundFX.uiClick();
          renderAllHangar();
        });
      }
      const btnSbOn = document.getElementById('btnSbDualOn');
      if (btnSbOn) {
        btnSbOn.addEventListener('click', () => {
          state.dualAttachmentSlot = true;
          window.SoundFX.uiClick();
          renderAllHangar();
        });
      }
    }

    const list = Object.values(registry);
    el.attachmentsGrid.innerHTML = list.map((att) => {
      const curLvl = (state.attachments && state.attachments[att.id]) || 0;
      const isEquipped = equippedIds.includes(att.id);
      const curCfg = curLvl > 0 ? att.levels[curLvl - 1] : null;
      const nextCfg = curLvl < att.maxLevel ? att.levels[curLvl] : null;
      const attName = window.I18n ? window.I18n.attachmentName(att.id) : att.name;
      const attDesc = window.I18n ? window.I18n.attachmentDesc(att.id) : att.desc;
      const curLoc = curCfg ? (window.I18n ? window.I18n.attachmentLevel(att.id, curCfg) : curCfg) : null;
      const nextLoc = nextCfg ? (window.I18n ? window.I18n.attachmentLevel(att.id, nextCfg) : nextCfg) : null;

      let pipsHtml = '';
      for (let i = 1; i <= att.maxLevel; i++) {
        pipsHtml += `<span class="pip ${curLvl >= i ? 'filled' : ''}"></span>`;
      }

      const statusBadge = isEquipped
        ? `<span class="ability-tag">${T('att_equipped_tag')}</span>`
        : (curLvl > 0 ? `<span class="ability-tag passive">${T('att_owned_tag')}</span>` : '');

      const equipBtnHtml = curLvl > 0
        ? (isEquipped
          ? `<button class="btn btn-sm btn-unequip" data-unequip-att="${att.id}" type="button">${T('btn_unequip')}</button>`
          : `<button class="btn btn-sm btn-equip" data-equip-att="${att.id}" type="button">${T('btn_equip')}</button>`)
        : '';

      let nextHtml = '';
      if (!nextCfg) {
        nextHtml = `
          <div class="upgrade-next">
            <div class="attachment-action-row">
              <span class="stage-status done">${window.Icons.svg('check', 12)}<span>${T('upg_max_lv3')}</span></span>
              ${equipBtnHtml}
            </div>
          </div>
        `;
      } else {
        const affordable = window.GameStorage.canAfford(state.inventory, nextCfg.cost);
        const chips = Object.entries(nextCfg.cost).map(([matId, req]) => {
          const mName = window.I18n ? window.I18n.matName(matId) : window.GameData.MATERIALS[matId].name;
          const have = state.inventory[matId] || 0;
          return `<span class="cost-chip ${have >= req ? 'met' : ''}">${mName}: ${have}/${req}</span>`;
        }).join('');

        nextHtml = `
          <div class="upgrade-next">
            <div class="upgrade-next-label">${T('upg_next', { label: nextLoc.label })}</div>
            <div class="upgrade-desc">${nextLoc.desc}</div>
            <div class="cost-row">${chips}</div>
            <div class="attachment-action-row">
              <button class="btn btn-sm ${affordable ? 'btn-primary' : ''}" data-buy-att="${att.id}" ${affordable ? '' : 'disabled'}>
                ${curLvl === 0 ? (affordable ? T('btn_buy_att') : T('btn_missing_mat')) : (affordable ? T('ab_upgrade_to', { lvl: nextCfg.level }) : T('btn_missing_mat'))}
              </button>
              ${equipBtnHtml}
            </div>
          </div>
        `;
      }

      const sandboxHtml = state.isSandbox ? `
        <div class="sandbox-card-controls">
          <span class="sandbox-card-lbl">${T('sb_test_lvl', { cur: curLvl, max: att.maxLevel })}</span>
          <div class="sandbox-step-btns">
            <button class="btn-sandbox-step" data-sb-att="${att.id}" data-sb-dir="-1" ${curLvl <= 0 ? 'disabled' : ''}>−</button>
            <button class="btn-sandbox-step" data-sb-att="${att.id}" data-sb-dir="1" ${curLvl >= att.maxLevel ? 'disabled' : ''}>+</button>
          </div>
        </div>
      ` : '';

      return `
        <div class="upgrade-card attachment-card ${isEquipped ? 'is-equipped' : (curLvl > 0 ? 'ability-unlocked' : '')}">
          <div class="upgrade-head">
            <div class="upgrade-title icon-inline">${window.Icons.svg(att.icon, 16)}<span>${attName}</span> ${statusBadge}</div>
            <div class="upgrade-pips">${pipsHtml}</div>
          </div>
          <div class="upgrade-cur">${curLoc ? T('upg_current', { label: curLoc.label }) : T('att_not_owned')}</div>
          <div class="upgrade-desc">${curLoc ? curLoc.desc : attDesc}</div>
          ${nextHtml}
          ${sandboxHtml}
        </div>
      `;
    }).join('');

    el.attachmentsGrid.querySelectorAll('[data-buy-att]').forEach((btn) => {
      btn.addEventListener('click', () => buyOrUpgradeAttachment(btn.dataset.buyAtt));
    });
    el.attachmentsGrid.querySelectorAll('[data-equip-att]').forEach((btn) => {
      btn.addEventListener('click', () => equipAttachment(btn.dataset.equipAtt));
    });
    el.attachmentsGrid.querySelectorAll('[data-unequip-att]').forEach((btn) => {
      btn.addEventListener('click', () => unequipAttachment(btn.dataset.unequipAtt));
    });

    if (state.isSandbox) {
      el.attachmentsGrid.querySelectorAll('[data-sb-att]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const att = registry[btn.dataset.sbAtt];
          if (!att) return;
          const dir = Number(btn.dataset.sbDir) || 0;
          const cur = (state.attachments && state.attachments[att.id]) || 0;
          const next = Math.max(0, Math.min(att.maxLevel, cur + dir));
          if (next !== cur) {
            state.attachments[att.id] = next;
            const eq = window.GameStorage.getEquippedAttachments(state);
            if (next === 0) {
              state.equippedAttachments = eq.filter(id => id !== att.id);
            } else if (cur === 0 && next > 0 && eq.length < maxSlots && !eq.includes(att.id)) {
              state.equippedAttachments = [...eq, att.id];
            } else {
              state.equippedAttachments = eq;
            }
            state.equippedAttachment = state.equippedAttachments[0] || null;
            window.SoundFX.uiClick();
            renderAllHangar();
          }
        });
      });
    }
  }

  function buyDualAttachmentSlot() {
    const slotDef = window.GameData.ATTACHMENT_SLOT_UPGRADE;
    if (!slotDef || state.dualAttachmentSlot) return;
    if (!window.GameStorage.canAfford(state.inventory, slotDef.cost)) return;

    window.GameStorage.spend(state.inventory, slotDef.cost);
    state.dualAttachmentSlot = true;
    window.SoundFX.upgradeBuy();
    window.GameStorage.save(state);
    renderAllHangar();
  }

  function buyOrUpgradeAttachment(attId) {
    const att = window.GameData.HOOK_ATTACHMENTS && window.GameData.HOOK_ATTACHMENTS[attId];
    if (!att) return;
    if (!state.attachments) state.attachments = {};
    const curLvl = state.attachments[attId] || 0;
    const nextCfg = att.levels[curLvl];
    if (!nextCfg || !window.GameStorage.canAfford(state.inventory, nextCfg.cost)) return;

    window.GameStorage.spend(state.inventory, nextCfg.cost);
    state.attachments[attId] = nextCfg.level;
    // Automatically equip on first purchase if an active slot is free
    const eq = window.GameStorage.getEquippedAttachments(state);
    const maxSlots = window.GameStorage.getMaxAttachmentSlots(state);
    if (curLvl === 0 && eq.length < maxSlots && !eq.includes(attId)) {
      state.equippedAttachments = [...eq, attId];
      state.equippedAttachment = state.equippedAttachments[0] || null;
    }
    window.SoundFX.upgradeBuy();
    window.GameStorage.save(state);
    renderAllHangar();
  }

  function equipAttachment(attId) {
    const att = window.GameData.HOOK_ATTACHMENTS && window.GameData.HOOK_ATTACHMENTS[attId];
    if (!att) return;
    const curLvl = (state.attachments && state.attachments[attId]) || 0;
    if (curLvl < 1) return;
    const eq = window.GameStorage.getEquippedAttachments(state);
    if (eq.includes(attId)) return;

    const maxSlots = window.GameStorage.getMaxAttachmentSlots(state);
    if (eq.length < maxSlots) {
      eq.push(attId);
    } else {
      eq[maxSlots - 1] = attId;
    }
    state.equippedAttachments = eq;
    state.equippedAttachment = eq[0] || null;
    window.SoundFX.uiClick();
    window.GameStorage.save(state);
    renderAllHangar();
  }

  function unequipAttachment(attId) {
    const eq = window.GameStorage.getEquippedAttachments(state);
    if (eq.length === 0) return;
    const next = attId ? eq.filter(id => id !== attId) : [];
    state.equippedAttachments = next;
    state.equippedAttachment = next[0] || null;
    window.SoundFX.uiClick();
    window.GameStorage.save(state);
    renderAllHangar();
  }

  function renderRefinery() {
    const p = window.GameData.PLANETS[state.currentPlanet];
    el.refineryPlanetBadge.textContent = T('ref_planet_badge', { planet: trUpper(p.name) });

    const recipes = window.GameData.REFINERY.commonRecipes.map((rec) => {
      const info = window.I18n ? window.I18n.recipeInfo(rec) : rec;
      return { ...rec, name: info.name, desc: info.desc };
    });
    for (const uniqueMatId of p.uniqueMaterials) {
      const mName = window.I18n ? window.I18n.matName(uniqueMatId) : window.GameData.MATERIALS[uniqueMatId].name;
      recipes.push({
        id: `synth_${uniqueMatId}`,
        name: T('ref_synth_name', { mat: mName }),
        desc: T('ref_synth_desc', { planet: p.name, mat: mName }),
        cost: { ...window.GameData.REFINERY.planetSynthesisCost },
        output: { [uniqueMatId]: 1 }
      });
    }

    el.refineryRecipesGrid.innerHTML = recipes.map((rec) => {
      const affordable = window.GameStorage.canAfford(state.inventory, rec.cost);
      const costText = Object.entries(rec.cost)
        .map(([k, v]) => `${v} ${window.I18n ? window.I18n.matName(k) : window.GameData.MATERIALS[k].name}`)
        .join(' + ');
      const outText = Object.entries(rec.output)
        .map(([k, v]) => `${v} ${window.I18n ? window.I18n.matName(k) : window.GameData.MATERIALS[k].name}`)
        .join(' + ');

      const costChips = Object.entries(rec.cost).map(([matId, req]) => {
        const mName = window.I18n ? window.I18n.matName(matId) : window.GameData.MATERIALS[matId].name;
        const have = state.inventory[matId] || 0;
        return `<span class="cost-chip ${have >= req ? 'met' : ''}">${mName}: ${have}/${req}</span>`;
      }).join('');

      return `
        <div class="recipe-card">
          <div class="upgrade-title">${rec.name}</div>
          <div class="recipe-flow">
            <span>${costText}</span>
            <span class="recipe-arrow">${window.Icons.svg('arrowRight', 13)}</span>
            <span class="recipe-output">${outText}</span>
          </div>
          <div class="upgrade-desc">${rec.desc}</div>
          <div class="cost-row">${costChips}</div>
          <button class="btn btn-sm ${affordable ? 'btn-primary' : ''}" data-refine-id="${rec.id}" ${affordable ? '' : 'disabled'}>
            ${affordable ? T('btn_convert') : T('btn_missing_mat')}
          </button>
        </div>
      `;
    }).join('');

    el.refineryRecipesGrid.querySelectorAll('[data-refine-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rec = recipes.find(r => r.id === btn.dataset.refineId);
        if (!rec || !window.GameStorage.canAfford(state.inventory, rec.cost)) return;
        window.GameStorage.spend(state.inventory, rec.cost);
        for (const [matId, qty] of Object.entries(rec.output)) {
          state.inventory[matId] = (state.inventory[matId] || 0) + qty;
        }
        window.SoundFX.refineryCraft();
        window.GameStorage.save(state);
        renderAllHangar();
      });
    });

    const dismantleList = window.GameData.REFINERY.dismantleRecipes;
    el.dismantleRecipesGrid.innerHTML = dismantleList.map((rec) => {
      const info = window.I18n ? window.I18n.recipeInfo(rec) : rec;
      const affordable = window.GameStorage.canAfford(state.inventory, rec.cost);
      const costText = Object.entries(rec.cost)
        .map(([k, v]) => `${v} ${window.I18n ? window.I18n.matName(k) : window.GameData.MATERIALS[k].name}`)
        .join(' + ');
      const outText = Object.entries(rec.output)
        .map(([k, v]) => `${v} ${window.I18n ? window.I18n.matName(k) : window.GameData.MATERIALS[k].name}`)
        .join(' + ');

      const costChips = Object.entries(rec.cost).map(([matId, req]) => {
        const mName = window.I18n ? window.I18n.matName(matId) : window.GameData.MATERIALS[matId].name;
        const have = state.inventory[matId] || 0;
        return `<span class="cost-chip ${have >= req ? 'met' : ''}">${mName}: ${have}/${req}</span>`;
      }).join('');

      return `
        <div class="recipe-card dismantle-card">
          <div class="upgrade-title">${info.name}</div>
          <div class="recipe-flow">
            <span>${costText}</span>
            <span class="recipe-arrow">${window.Icons.svg('arrowRight', 13)}</span>
            <span class="recipe-output">${outText}</span>
          </div>
          <div class="upgrade-desc">${info.desc}</div>
          <div class="cost-row">${costChips}</div>
          <button class="btn btn-sm ${affordable ? 'btn-build' : ''}" data-dismantle-id="${rec.id}" ${affordable ? '' : 'disabled'}>
            ${affordable ? T('btn_dismantle') : T('btn_no_element')}
          </button>
        </div>
      `;
    }).join('');

    el.dismantleRecipesGrid.querySelectorAll('[data-dismantle-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rec = dismantleList.find(r => r.id === btn.dataset.dismantleId);
        if (!rec || !window.GameStorage.canAfford(state.inventory, rec.cost)) return;
        window.GameStorage.spend(state.inventory, rec.cost);
        for (const [matId, qty] of Object.entries(rec.output)) {
          state.inventory[matId] = (state.inventory[matId] || 0) + qty;
        }
        window.SoundFX.refineryCraft();
        window.GameStorage.save(state);
        renderAllHangar();
      });
    });

    const kits = (state.consumables && state.consumables.emergencyRepairKit) || 0;
    const maxKits = window.GameData.REFINERY.maxEmergencyKits;
    const kitCost = window.GameData.REFINERY.emergencyKitCost;
    const canCraftKit = kits < maxKits && window.GameStorage.canAfford(state.inventory, kitCost);

    el.kitStockBadge.textContent = T('kit_stock', { cur: kits, max: maxKits });
    const kitChips = Object.entries(kitCost).map(([matId, req]) => {
      const mName = window.I18n ? window.I18n.matName(matId) : window.GameData.MATERIALS[matId].name;
      const have = state.inventory[matId] || 0;
      return `<span class="cost-chip ${have >= req ? 'met' : ''}">${mName}: ${have}/${req}</span>`;
    }).join('');

    el.workshopKitContainer.innerHTML = `
      <div class="recipe-card kit-card">
        <div class="upgrade-head">
          <div class="upgrade-title">${window.Icons.svg('wrench', 15)}<span>${T('kit_name')}</span></div>
          <span class="stage-status ${kits > 0 ? 'done' : 'locked'}">${kits > 0 ? T('kit_ready', { count: kits }) : T('kit_empty')}</span>
        </div>
        <div class="upgrade-desc">${T('kit_desc')}</div>
        <div class="cost-row">${kitChips}</div>
        <button class="btn btn-sm ${canCraftKit ? 'btn-build' : ''}" id="btnCraftKit" ${canCraftKit ? '' : 'disabled'}>
          ${kits >= maxKits ? T('kit_max') : (canCraftKit ? T('kit_craft') : T('btn_missing_mat'))}
        </button>
      </div>
    `;

    const btnKit = document.getElementById('btnCraftKit');
    if (btnKit) {
      btnKit.addEventListener('click', () => {
        if (kits >= maxKits || !window.GameStorage.canAfford(state.inventory, kitCost)) return;
        window.GameStorage.spend(state.inventory, kitCost);
        state.consumables.emergencyRepairKit = kits + 1;
        window.SoundFX.refineryCraft();
        window.GameStorage.save(state);
        renderAllHangar();
      });
    }
  }

  function renderStarMap() {
    el.starMapContainer.innerHTML = window.ShipBlueprints.renderStarMapSVG(state);

    el.starMapContainer.querySelectorAll('.map-node.clickable').forEach((node) => {
      node.addEventListener('click', () => {
        const pid = node.dataset.planet;
        if (pid === 'home' && window.GameStorage.isShipComplete(state, 'mk4')) {
          triggerWarpJump('mk4', 'home');
        } else if (pid && state.unlockedPlanets.includes(pid) && pid !== state.currentPlanet) {
          travelToPlanet(pid);
        }
      });
    });

    const planets = Object.values(window.GameData.PLANETS);
    el.planetCardsGrid.innerHTML = planets.map((p) => {
      const unlocked = state.unlockedPlanets.includes(p.id);
      const isCurrent = state.currentPlanet === p.id;
      const coreName = window.I18n ? window.I18n.matName(p.coreUnique) : window.GameData.MATERIALS[p.coreUnique].name;
      const orbitName = window.I18n ? window.I18n.matName(p.orbitUnique) : window.GameData.MATERIALS[p.orbitUnique].name;
      const lockText = p.id === 'cryopyre'
        ? T('planet_lock_mk1')
        : (p.id === 'aegis7' ? T('planet_lock_mk2') : T('planet_lock_mk3'));
      const pDesc = window.I18n ? window.I18n.planetDesc(p.id) : p.description;

      return `
        <div class="planet-card ${isCurrent ? 'active-planet' : ''}">
          <div class="planet-card-head">
            <div class="planet-card-title">${p.index}. ${p.name}</div>
            ${isCurrent
              ? `<span class="stage-status done">${window.Icons.svg('target', 12)}<span>${T('planet_active')}</span></span>`
              : unlocked
                ? `<button class="btn btn-sm btn-primary" data-travel="${p.id}">${T('planet_travel')}</button>`
                : `<span class="stage-status locked">${lockText}</span>`
            }
          </div>
          <div class="planet-card-desc">${pDesc}</div>
          <div class="cost-row">
            <span class="cost-chip">${T('planet_core_lbl', { mat: coreName })}</span>
            <span class="cost-chip">${T('planet_orbit_lbl', { mat: orbitName })}</span>
          </div>
        </div>
      `;
    }).join('');

    el.planetCardsGrid.querySelectorAll('[data-travel]').forEach((btn) => {
      btn.addEventListener('click', () => travelToPlanet(btn.dataset.travel));
    });
  }

  function travelToPlanet(planetId) {
    if (!state.unlockedPlanets.includes(planetId)) return;
    const shipId = window.GameStorage.isShipComplete(state, 'mk4')
      ? 'mk4'
      : (window.GameStorage.isShipComplete(state, 'mk3')
        ? 'mk3'
        : (window.GameStorage.isShipComplete(state, 'mk2') ? 'mk2' : 'mk1'));
    triggerWarpJump(shipId, planetId);
  }

  // ==================== LIVE MISSION HUD, PAUSE, QTE & ZONE CLEARED ====================

  function renderLiveShipTracker() {
    const next = window.GameStorage.getNextShipStage(state);
    if (!next) {
      el.trackerTargetName.textContent = T('tracker_all_built');
      el.trackerStageName.textContent = T('tracker_mk3_ready');
      el.trackerMaterialList.innerHTML = '';
      el.trackerReadyBadge.innerHTML = `${window.Icons.svg('check', 13)}<span>${T('tracker_home_ready')}</span>`;
      el.trackerReadyBadge.classList.remove('hidden');
      return;
    }

    const liveInv = window.SalvageGame.isRunning()
      ? window.SalvageGame.getEffectiveInventory()
      : state.inventory;

    el.trackerTargetName.textContent = window.I18n ? window.I18n.shipName(next.ship.id) : next.ship.name;
    const stName = window.I18n ? window.I18n.stageName(next.stage.id, next.stage.name) : next.stage.name;
    el.trackerStageName.textContent = T('tracker_stage', { cur: next.stageIndex + 1, total: next.totalStages, name: stName });

    let allMet = true;
    const rows = Object.entries(next.stage.cost).map(([matId, req]) => {
      const m = window.GameData.MATERIALS[matId];
      const mName = window.I18n ? window.I18n.matName(matId) : m.name;
      const have = liveInv[matId] || 0;
      const done = have >= req;
      if (!done) allMet = false;
      return `
        <div class="tracker-item ${done ? 'completed' : ''}" data-tracker-mat="${matId}">
          <span class="tracker-item-name">
            <span class="inv-dot" style="background:${done ? '#2dd4bf' : m.color}"></span>
            ${mName}
          </span>
          <span class="tracker-item-val">${have}/${req}${done ? ' ' + window.Icons.svg('check', 12) : ''}</span>
        </div>
      `;
    });

    el.trackerMaterialList.innerHTML = rows.join('');
    el.trackerReadyBadge.innerHTML = `${window.Icons.svg('check', 13)}<span>${T('tracker_hangar_ready')}</span>`;
    el.trackerReadyBadge.classList.toggle('hidden', !allMet);
  }

  function updatePauseOverlay(isPaused, snap) {
    if (!isPaused || !snap) {
      el.pauseOverlay.classList.add('hidden');
      el.pauseAbortConfirm.classList.add('hidden');
      el.pauseMainActions.classList.remove('hidden');
      return;
    }

    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }

    el.pauseOverlay.classList.remove('hidden');
    el.pauseAbortConfirm.classList.add('hidden');
    el.pauseMainActions.classList.remove('hidden');

    if (snap.earlyExitLockRemaining > 0 && !snap.zoneCleared) {
      el.btnPauseHangar.disabled = true;
      el.btnPauseHangar.innerHTML = `${window.Icons.svg('lock', 14)}<span>${T('pause_hangar_lock', { sec: Math.ceil(snap.earlyExitLockRemaining) })}</span>`;
    } else {
      el.btnPauseHangar.disabled = false;
      el.btnPauseHangar.innerHTML = `${window.Icons.svg('home', 14)}<span>${T('pause_hangar')}</span>`;
    }
  }

  function updateMissionHUD(snap) {
    el.hudPlanetPhase.textContent = `${trUpper(snap.planetName)} // ${snap.phase === 'core' ? T('phase_core') : T('phase_orbit')}`;

    // Giant Top-Center Timer with red pulse during final 10 seconds!
    el.hudTimerValue.textContent = snap.timerPaused
      ? `${snap.timeRemaining.toFixed(1)}s // ${T('hud_paused_suffix')}`
      : `${snap.timeRemaining.toFixed(1)}s`;
    el.hudTimerChip.classList.toggle('paused', snap.timerPaused);
    el.hudTimerChip.classList.toggle('timer-urgent', !snap.timerPaused && snap.timeRemaining <= 10.0);

    el.hudClawCapacity.textContent = `${snap.caughtCount} / ${snap.capacity}`;
    el.hudRemainingItems.textContent = `${snap.remainingItems}`;

    if (snap.thermalMemoryTimer > 0) {
      el.buffThermalMemory.classList.remove('hidden');
      el.buffThermalTime.textContent = `${snap.thermalMemoryTimer.toFixed(1)}s`;
    } else {
      el.buffThermalMemory.classList.add('hidden');
    }

    if (snap.overchargedShots > 0) {
      el.buffOvercharge.classList.remove('hidden');
      el.buffOverchargeCount.textContent = `${snap.overchargedShots}`;
    } else {
      el.buffOvercharge.classList.add('hidden');
    }

    if (snap.emergencyKits > 0) {
      el.buffRepairKit.classList.remove('hidden');
      el.buffRepairKitCount.textContent = `${snap.emergencyKits}`;
    } else {
      el.buffRepairKit.classList.add('hidden');
    }

    if (snap.planetMines && snap.blastShieldLevel >= 3) {
      el.buffBlastArmor.classList.remove('hidden');
      const ready = snap.blastShieldArmor > 0;
      el.buffBlastArmor.classList.toggle('buff-armor-spent', !ready);
      el.buffBlastArmorCount.textContent = ready ? T('hud_armor_ready') : T('hud_armor_spent');
    } else {
      el.buffBlastArmor.classList.add('hidden');
    }

    if (el.buffEquippedAttachments) {
      const list = Array.isArray(snap.equippedAttachments) ? snap.equippedAttachments : [];
      if (list.length > 0 && window.GameData.HOOK_ATTACHMENTS) {
        const keySig = list.map(a => `${a.id}:${a.level}`).join(',') + ':' + (window.I18n ? window.I18n.getLang() : 'tr');
        if (el.buffEquippedAttachments.dataset.sig !== keySig) {
          el.buffEquippedAttachments.dataset.sig = keySig;
          el.buffEquippedAttachments.innerHTML = list.map((a) => {
            const attDef = window.GameData.HOOK_ATTACHMENTS[a.id];
            if (!attDef) return '';
            const shortName = window.I18n ? window.I18n.attachmentShort(attDef.id) : attDef.shortName;
            const fullName = window.I18n ? window.I18n.attachmentName(attDef.id) : attDef.name;
            const title = T('att_slot_active', { name: fullName, lvl: a.level });
            return `<div class="buff-pill buff-attachment" title="${title}">${window.Icons.svg(attDef.icon, 12)}<strong>${T('hud_att_badge', { short: shortName, lvl: a.level })}</strong></div>`;
          }).join('');
        }
        el.buffEquippedAttachments.classList.remove('hidden');
      } else {
        el.buffEquippedAttachments.classList.add('hidden');
      }
    }

    // Umbra-9 Global 8-Direction & 3-Intensity Storm Compass HUD
    if (el.hudStormCompass) {
      const st = snap.storm;
      if (st && st.active) {
        el.hudStormCompass.classList.remove('hidden', 'storm-lvl-1', 'storm-lvl-2', 'storm-lvl-3');
        el.hudStormCompass.classList.add(`storm-lvl-${st.level}`);
        el.hudStormCompass.classList.toggle('is-shifting', !!st.isTransitioning);
        if (el.stormArrowSvg) {
          el.stormArrowSvg.style.transform = `rotate(${st.angleDeg}deg)`;
        }
        if (el.stormLabel) {
          el.stormLabel.textContent = st.isTransitioning ? T('hud_storm_shift') : T('hud_storm_label');
        }
        if (el.stormDirCode) {
          el.stormDirCode.textContent = T(`storm_dir_${st.dirId}`);
        }
        if (el.stormLevelText) {
          el.stormLevelText.textContent = T(`hud_storm_lvl${st.level}`);
        }
        if (el.stormBars) {
          const bars = el.stormBars.querySelectorAll('i');
          bars.forEach((b, idx) => b.classList.toggle('on', idx < st.level));
        }
      } else {
        el.hudStormCompass.classList.add('hidden');
      }
    }

    const energyInt = Math.floor(snap.energy);
    el.hudEnergyVal.textContent = `${energyInt} / ${snap.maxEnergy}`;
    el.hudEnergyFill.style.width = `${Math.min(100, Math.max(0, snap.energy)).toFixed(1)}%`;

    // 3-Level Active Skill Q
    const compactMobile = window.innerWidth <= 480;
    const qLvl = snap.timeWarpLevel || 0;
    const qCfg = qLvl > 0 ? window.GameData.ABILITIES.timeWarp.levels[qLvl - 1] : null;
    const qActive = snap.timeWarpTimer > 0;
    const qReady = qCfg && snap.energy >= qCfg.energyCost;
    el.btnSkillQ.className = `ability-btn ${!qCfg ? 'locked' : (qActive ? 'active-skill' : (qReady ? 'ready' : 'low-energy'))}`;
    el.skillQLabel.textContent = !qCfg
      ? (compactMobile ? T('hud_skill_q_locked_sm') : T('hud_skill_q_locked'))
      : (qActive ? `${snap.timeWarpTimer.toFixed(1)}s` : (compactMobile ? T('hud_skill_q_lvl_sm', { lvl: qLvl }) : T('hud_skill_q_lvl', { lvl: qLvl })));
    el.skillQCost.textContent = `${qCfg ? qCfg.energyCost : 40}E`;

    // 3-Level Active Skill E
    const eLvl = snap.magneticPulseLevel || 0;
    const eCfg = eLvl > 0 ? window.GameData.ABILITIES.magneticPulse.levels[eLvl - 1] : null;
    const hookAirborne = snap.hookState === 'extending' || snap.hookState === 'retracting';
    const eReady = eCfg && snap.energy >= eCfg.energyCost && hookAirborne;
    el.btnSkillE.className = `ability-btn ${!eCfg ? 'locked' : (eReady ? 'ready' : 'low-energy')}`;
    el.skillELabel.textContent = !eCfg
      ? (compactMobile ? T('hud_skill_e_locked_sm') : T('hud_skill_e_locked'))
      : (compactMobile ? T('hud_skill_e_lvl_sm', { lvl: eLvl }) : T('hud_skill_e_lvl', { lvl: eLvl }));
    el.skillECost.textContent = `${eCfg ? eCfg.energyCost : 35}E`;

    // Modular Hook Attachment Trigger F: Sonar Module (visible only when Sonar is equipped)
    const sonarLvl = snap.sonarLevel || 0;
    if (el.btnSkillF) {
      if (sonarLvl >= 1) {
        const sReady = (snap.sonarCooldown || 0) <= 0.05;
        el.btnSkillF.className = `ability-btn ability-sonar ${sReady ? 'ready' : 'cooling'}`;
        el.skillFLabel.textContent = sReady
          ? T('hud_sonar_ready')
          : T('hud_sonar_cd', { sec: Math.max(0.1, snap.sonarCooldown).toFixed(1) });
        el.skillFCost.textContent = `S${sonarLvl}`;
      } else {
        el.btnSkillF.className = 'ability-btn ability-sonar hidden';
      }
    }
    if (el.bottomHudSkills) {
      el.bottomHudSkills.classList.toggle('has-sonar', sonarLvl >= 1);
    }

    // Bottom-Right Telemetry: Cryo-Pyre Hazard OR Umbra-9 Shadow Storm OR Aegis-7 Minefield OR Aethel Stable
    if (snap.hazardType) {
      el.hudHazardBox.classList.remove('stable', 'mines', 'umbra');
      el.hudHazardBox.classList.toggle('freeze', snap.hazardType === 'freeze');
      el.hudHazardBox.classList.toggle('melt', snap.hazardType === 'melt');
      el.hudHazardBox.classList.toggle('danger', snap.hazardLevel >= 70);

      const lvlSuffix = snap.protectionLevel >= 3 ? ' (-85%)' : '';
      const hIcon = snap.hazardType === 'freeze' ? window.Icons.svg('snowflake', 13) : window.Icons.svg('flame', 13);
      const hText = (snap.hazardType === 'freeze' ? T('hud_freeze') : T('hud_melt')) + lvlSuffix;
      el.hudHazardTitle.innerHTML = `${hIcon}<span>${hText}</span>`;
      const pct = Math.round(snap.hazardLevel);
      el.hudHazardPct.textContent = `${pct}%`;
      el.hudHazardFill.style.width = `${pct}%`;
    } else if (snap.planetDarkness) {
      el.hudHazardBox.classList.remove('stable', 'freeze', 'melt', 'danger', 'mines');
      el.hudHazardBox.classList.add('umbra');
      el.hudHazardTitle.innerHTML = snap.phase === 'core'
        ? `${window.Icons.svg('radar', 13)}<span>${T('hud_umbra_geysers')}</span>`
        : `${window.Icons.svg('radar', 13)}<span>${T('hud_umbra_storm')}</span>`;
      el.hudHazardPct.textContent = T('hud_active_mines', { count: snap.mineCount });
      const maxM = snap.phase === 'core' ? 5 : 3;
      el.hudHazardFill.style.width = `${Math.min(100, Math.round((snap.mineCount / maxM) * 100))}%`;
    } else if (snap.planetMines) {
      el.hudHazardBox.classList.remove('stable', 'freeze', 'melt', 'danger', 'umbra');
      el.hudHazardBox.classList.add('mines');
      el.hudHazardTitle.innerHTML = snap.phase === 'core'
        ? `${window.Icons.svg('mine', 13)}<span>${T('hud_plasma_mines')}</span>`
        : `${window.Icons.svg('bolt', 13)}<span>${T('hud_emp_mines')}</span>`;
      el.hudHazardPct.textContent = T('hud_active_mines', { count: snap.mineCount });
      const maxM = snap.phase === 'core' ? 6 : 3;
      el.hudHazardFill.style.width = `${Math.round((snap.mineCount / maxM) * 100)}%`;
    } else {
      el.hudHazardBox.classList.remove('freeze', 'melt', 'danger', 'mines', 'umbra');
      el.hudHazardBox.classList.add('stable');
      el.hudHazardTitle.innerHTML = `${window.Icons.svg('shield', 13)}<span>${T('hud_atmos_stable')}</span>`;
      el.hudHazardPct.textContent = T('hud_safe');
      el.hudHazardFill.style.width = '100%';
    }
  }

  function updateQTEOverlay(qteData) {
    if (!qteData || !qteData.active) {
      el.qteOverlay.classList.add('hidden');
      return;
    }

    el.qteOverlay.classList.remove('hidden');
    el.qteAlarmTag.innerHTML = qteData.hazardType === 'plasma'
      ? `${window.Icons.svg('mine', 14)}<span>${T('qte_alarm_plasma')}</span>`
      : (qteData.hazardType === 'freeze'
        ? `${window.Icons.svg('snowflake', 14)}<span>${T('qte_alarm_freeze')}</span>`
        : `${window.Icons.svg('flame', 14)}<span>${T('qte_alarm_melt')}</span>`);

    const showInsufficient = !!(qteData.insufficientForHalf || qteData.insufficientForFull);
    el.qteInsufficientWarn.classList.toggle('hidden', !showInsufficient);
    if (showInsufficient) {
      el.qteInsufficientWarn.innerHTML = qteData.insufficientForHalf
        ? `${window.Icons.svg('alert', 14)}<span>${T('qte_warn_half')}</span>`
        : `${window.Icons.svg('alert', 14)}<span>${T('qte_warn_full')}</span>`;
    }

    el.qteGreenZone.style.left = `${(qteData.greenStart * 100).toFixed(1)}%`;
    el.qteGreenZone.style.width = `${((qteData.greenEnd - qteData.greenStart) * 100).toFixed(1)}%`;
    el.qteCursor.style.left = `${(qteData.cursor * 100).toFixed(2)}%`;
  }

  function updateZoneClearedOverlay(info) {
    if (!info) {
      el.zoneClearedOverlay.classList.add('hidden');
      return;
    }
    el.zoneClearedOverlay.classList.remove('hidden');
    el.zoneClearedSub.textContent = T('zone_sub', { sec: info.timeRemaining.toFixed(1) });

    const entries = Object.entries(info.collected || {}).filter(([, v]) => v > 0);
    el.zoneClearedLoot.innerHTML = entries.map(([matId, qty]) => {
      const mName = window.I18n ? window.I18n.matName(matId) : window.GameData.MATERIALS[matId].name;
      return `<span class="cost-chip met">+${qty} ${mName}</span>`;
    }).join('');
  }

  // ==================== MODAL ====================

  function showModal({ eyebrow, title, body, loot = [], actions = [] }) {
    el.modalEyebrow.textContent = eyebrow || 'INFO';
    el.modalTitle.textContent = title || '';
    el.modalBody.textContent = body || '';

    if (loot.length > 0) {
      el.modalLoot.classList.remove('hidden');
      el.modalLoot.innerHTML = loot.map(([matId, qty]) => {
        const mName = window.I18n ? window.I18n.matName(matId) : window.GameData.MATERIALS[matId].name;
        return `<span class="cost-chip met">+${qty} ${mName}</span>`;
      }).join('');
    } else {
      el.modalLoot.classList.add('hidden');
      el.modalLoot.innerHTML = '';
    }

    el.modalActions.innerHTML = '';
    for (const act of actions) {
      const b = document.createElement('button');
      b.className = act.cls || 'btn btn-primary';
      if (act.icon) {
        b.innerHTML = `${window.Icons.svg(act.icon, 14)}<span>${act.label}</span>`;
      } else {
        b.textContent = act.label;
      }
      b.addEventListener('click', act.onClick);
      el.modalActions.appendChild(b);
    }

    el.modalBackdrop.classList.remove('hidden');
  }

  function closeModal() {
    el.modalBackdrop.classList.add('hidden');
  }

  init();
})();

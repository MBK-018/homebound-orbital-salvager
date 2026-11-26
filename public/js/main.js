// Homebound: Orbital Salvager — Main App Controller (3 Planets, 3-Level Skills, Warp Transitions & Finale)

(() => {
  let state = window.GameStorage.load();
  let isMuted = window.GameStorage.getMuted();
  let selectedShipView = getDefaultShipView();
  let menuStarRaf = null;
  let suppressNextMissionSummary = false;
  let radioSignalTimer = null;
  let badgeToastTimer = null;
  let mobileTrackerOpen = false;
  const badgeToastQueue = [];

  function trUpper(str) {
    return String(str || '').toLocaleUpperCase('tr-TR');
  }

  function getDefaultShipView() {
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

    upgradesGrid: document.getElementById('upgradesGrid'),
    abilitiesGrid: document.getElementById('abilitiesGrid'),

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
    btnBadgesClose: document.getElementById('btnBadgesClose'),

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
    window.SoundFX.setMuted(isMuted);
    updateMuteButtons();
    updateFullscreenButton();
    updateBadgeButtons();

    window.SalvageGame.init(el.gameCanvas, () => state, {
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
    renderAllHangar();
    showMainMenu();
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
      state = window.GameStorage.load();
      const p = window.GameData.PLANETS[state.currentPlanet] || window.GameData.PLANETS.aethel;
      const totalBuilt = (state.builtStages || []).length;
      const clawLvl = state.upgrades?.multiGrab || 1;
      el.menuSaveInfo.textContent = `Kayıtlı İlerleme: ${p.index}. ${p.name} // Pençe Sv.${clawLvl} // ${totalBuilt} Gemi Modülü`;
      el.menuSaveInfo.classList.remove('hidden');
      el.btnMenuContinue.innerHTML = `${window.Icons.svg('play', 15)}<span>Devam Et</span>`;
    } else {
      el.menuSaveInfo.classList.add('hidden');
      el.btnMenuContinue.innerHTML = `${window.Icons.svg('play', 15)}<span>Devam Et (Kayıt Yok)</span>`;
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

  // Plays one of the 4 story terminal cutscenes (auto-skipped in Sandbox or if already seen)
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
    isMuted = !isMuted;
    window.SoundFX.setMuted(isMuted);
    window.GameStorage.setMuted(isMuted);
    updateMuteButtons();
  }

  function updateMuteButtons() {
    const iconName = isMuted ? 'volumeOff' : 'volumeOn';
    const text = isMuted ? 'Ses Kapalı' : 'Ses Açık';
    const html = `${window.Icons.svg(iconName, 14)}<span>${text}</span>`;
    if (el.btnMute) el.btnMute.innerHTML = html;
    if (el.btnMenuMute) el.btnMenuMute.innerHTML = html;
    if (el.btnMissionMute) {
      el.btnMissionMute.innerHTML = window.Icons.svg(iconName, 15);
      el.btnMissionMute.title = isMuted ? 'Sesi Aç' : 'Sesi Kapat';
    }
  }

  function isFullscreenActive() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }

  function updateFullscreenButton() {
    if (!el.btnMissionFullscreen) return;
    const active = isFullscreenActive();
    el.btnMissionFullscreen.innerHTML = window.Icons.svg(active ? 'fullscreenExit' : 'fullscreen', 14);
    el.btnMissionFullscreen.title = active ? 'Tam Ekrandan Çık' : 'Tam Ekran';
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
    const html = `${window.Icons.svg('trophy', 14)}<span>Rozetler (${earned}/${total})</span>`;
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
    el.badgeToastIcon.innerHTML = window.Icons.svg(def.icon, 20);
    el.badgeToastName.textContent = def.name;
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

  function openBadgesModal() {
    window.SoundFX.uiClick();
    const earnedSet = new Set(window.GameStorage.loadBadges());
    const all = window.GameData.BADGES;
    el.badgesCountBadge.textContent = `${earnedSet.size} / ${all.length}`;

    el.badgesGrid.innerHTML = all.map((b) => {
      const earned = earnedSet.has(b.id);
      return `
        <div class="badge-card ${earned ? 'earned' : ''}">
          <div class="badge-card-icon">${window.Icons.svg(b.icon, 20)}</div>
          <div>
            <div class="badge-card-title">
              <span>${b.name}</span>
              <span class="badge-card-status">${earned ? 'KAZANILDI' : 'KİLİTLİ'}</span>
            </div>
            <div class="badge-card-desc">${b.desc}</div>
          </div>
        </div>
      `;
    }).join('');

    el.badgesModal.classList.remove('hidden');
  }

  function closeBadgesModal() {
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
    state.consumables.emergencyRepairKit = 3;
    for (const matId of Object.keys(state.inventory)) {
      state.inventory[matId] = 999;
    }
    renderAllHangar();
  }

  function sandboxOpenWarpTestModal() {
    window.SoundFX.uiClick();
    showModal({
      eyebrow: 'SANDBOX TEST ARACI',
      title: 'Warp & Finali Test Et',
      body: 'İstediğin Hiper-Sıçrama sinematiğini veya Eve Dönüş Final ekranını hikayeni etkilemeden doğrudan test edebilirsin:',
      actions: [
        {
          label: 'Mk.I - Cryo-Pyre Warp',
          icon: 'rocket',
          cls: 'btn btn-primary',
          onClick: () => triggerWarpJump('mk1', 'cryopyre')
        },
        {
          label: 'Mk.II - Aegis-7 Warp',
          icon: 'rocket',
          cls: 'btn btn-primary',
          onClick: () => triggerWarpJump('mk2', 'aegis7')
        },
        {
          label: 'Mk.III - Eve Dönüş & Final',
          icon: 'home',
          cls: 'btn btn-build',
          onClick: () => triggerWarpJump('mk3', 'home')
        },
        {
          label: 'Kapat',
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
          eyebrow: 'YENİ OYUN ONAYI',
          title: 'Yeni Oyun Başlatılsın mı?',
          body: 'Mevcut kayıtlı ilerlemen silinecek ve 1. Gezegen (Aethel) üzerinden sıfırdan başlayacaksın.',
          actions: [
            {
              label: 'İptal',
              cls: 'btn btn-ghost',
              onClick: closeModal
            },
            {
              label: 'Evet, Sıfırdan Başla',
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

    [el.btnSelectMk1, el.btnSelectMk2, el.btnSelectMk3].forEach((btn) => {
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
        eyebrow: 'SİSTEM SIFIRLAMA',
        title: 'Tüm İlerlemeyi Sıfırla?',
        body: 'Envanterin, kanca yükseltmelerin, yeteneklerin, tamir kitlerin, gemi aşamaların ve açık gezegenlerin sıfırlanacak.',
        actions: [
          {
            label: 'İptal',
            cls: 'btn btn-ghost',
            onClick: closeModal
          },
          {
            label: 'Evet, Sıfırla',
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
      const phaseName = summary.phase === 'core' ? 'Çekirdek' : 'Yörünge';
      showModal({
        eyebrow: `${trUpper(planetName)} • ${trUpper(phaseName)} SEFERİ`,
        title: summary.endedNaturally ? '45 sn Sefer Süresi Doldu!' : 'Hangara Dönüldü',
        body: entries.length > 0
          ? 'Toplanan tüm malzemeler hangar envanterine ve gemi inşa takibine aktarıldı:'
          : 'Bu seferde yeni malzeme toplanmadı. Kanca açını ayarlayıp tekrar fırlat!',
        loot: entries,
        actions: [
          {
            label: 'Hangarda Devam Et',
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
        }
      }
    });
  }

  function showFinaleScreen() {
    if (!state.isSandbox) {
      tryUnlockBadge('homebound');
    }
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
        <div class="finale-stat-lbl">Tamamlanan Sefer</div>
      </div>
      <div class="finale-stat-box">
        <div class="finale-stat-val">${st.totalCollected || 0}</div>
        <div class="finale-stat-lbl">Toplanan Toplam Kaynak</div>
      </div>
      <div class="finale-stat-box">
        <div class="finale-stat-val">${st.qteSuccesses || 0}</div>
        <div class="finale-stat-lbl">Başarılı QTE Tamiri</div>
      </div>
      <div class="finale-stat-box">
        <div class="finale-stat-val">${totalUpgrades} / 15</div>
        <div class="finale-stat-lbl">Toplam Yükseltme</div>
      </div>
      <div class="finale-stat-box">
        <div class="finale-stat-val">${earnedBadges} / ${totalBadges}</div>
        <div class="finale-stat-lbl">Kazanılan Rozetler</div>
      </div>
      <div class="finale-stat-box">
        <div class="finale-stat-val">${totalSkills} / 8</div>
        <div class="finale-stat-lbl">Açılan Yetenek (${activeLvls} Aktif • ${passiveCount} Pasif)</div>
      </div>
    `;
    el.finaleOverlay.classList.remove('hidden');
  }

  // ==================== RENDERING HANGAR ====================

  function renderAllHangar() {
    renderTopPlanetAndInventory();
    renderLaunchBar();
    renderShipyard();
    renderUpgrades();
    renderAbilities();
    renderRefinery();
    renderStarMap();
    renderLiveShipTracker();
  }

  function renderTopPlanetAndInventory() {
    const p = window.GameData.PLANETS[state.currentPlanet];
    el.activePlanetLabel.textContent = `${p.index}. ${trUpper(p.name)} • ${p.subtitle}`;
    renderInventoryStrip();
  }

  function renderInventoryStrip() {
    const mats = Object.values(window.GameData.MATERIALS);
    el.inventoryStrip.innerHTML = mats.map((m) => `
      <div class="inv-pill" title="${m.desc}">
        <span class="inv-dot" style="background:${m.color};box-shadow:0 0 7px ${m.glow}"></span>
        <span class="inv-name">${m.short}</span>
        <span class="inv-qty" data-mat="${m.id}">${state.inventory[m.id] || 0}</span>
      </div>
    `).join('');
  }

  function renderLaunchBar() {
    const p = window.GameData.PLANETS[state.currentPlanet];
    el.launchPlanetBadge.textContent = `AKTİF GEZEGEN: ${p.index}. ${trUpper(p.name)}`;
    el.launchPlanetDesc.textContent = p.description;

    const coreMat = window.GameData.MATERIALS[p.coreUnique].name;
    const orbitMat = window.GameData.MATERIALS[p.orbitUnique].name;
    const samePlanetMemory = !!(state.abilities?.thermalMemory && state.lastPhasePlanetId === p.id);
    const coreThermalHint = samePlanetMemory && state.lastPhase === 'orbit' ? ' // Termal Hafıza Aktif' : '';
    const orbitThermalHint = samePlanetMemory && state.lastPhase === 'core' ? ' // Termal Hafıza Aktif' : '';

    if (p.id === 'aethel') {
      el.coreLaunchSub.textContent = `45 sn // Titanyum & ${coreMat} (+Atık Kaya 20E)${coreThermalHint}`;
      el.orbitLaunchSub.textContent = `45 sn // Hurda Devre & ${orbitMat} (+Hurda 20E)${orbitThermalHint}`;
    } else if (p.id === 'cryopyre') {
      el.coreLaunchSub.textContent = `45 sn // Titanyum & ${coreMat} // ERİME TEHLİKESİ${coreThermalHint}`;
      el.orbitLaunchSub.textContent = `45 sn // Hurda Devre & ${orbitMat} // DONMA TEHLİKESİ${orbitThermalHint}`;
    } else {
      el.coreLaunchSub.textContent = `45 sn // Titanyum & ${coreMat} // PLAZMA MAYINLARI`;
      el.orbitLaunchSub.textContent = `45 sn // Hurda Devre & ${orbitMat} // EMP MAYINLARI`;
    }
  }

  function renderShipyard() {
    const ship = window.GameData.SHIPS.find(s => s.id === selectedShipView) || window.GameData.SHIPS[0];
    el.btnSelectMk1.classList.toggle('active', ship.id === 'mk1');
    el.btnSelectMk2.classList.toggle('active', ship.id === 'mk2');
    el.btnSelectMk3.classList.toggle('active', ship.id === 'mk3');

    el.shipTitle.textContent = ship.name;
    el.shipDesc.textContent = ship.description;
    el.shipBlueprintContainer.innerHTML = window.ShipBlueprints.renderShipSVG(ship.id, state.builtStages);

    const builtCount = ship.stages.filter(st => state.builtStages.includes(st.id)).length;
    el.shipProgressBadge.textContent = `${builtCount} / ${ship.stages.length}`;

    const mk1Complete = window.GameStorage.isShipComplete(state, 'mk1');
    const mk2Complete = window.GameStorage.isShipComplete(state, 'mk2');
    const shipLocked = (ship.id === 'mk2' && !mk1Complete) || (ship.id === 'mk3' && !mk2Complete);

    if (builtCount === ship.stages.length) {
      const targetLabel = ship.warpTarget === 'cryopyre'
        ? 'Cryo-Pyre\'a Sıçra'
        : (ship.warpTarget === 'aegis7' ? 'Aegis-7\'ye Sıçra' : 'Eve Dönüş Sıçraması Başlat');
      el.shipStatusFooter.innerHTML = `
        <span class="icon-inline" style="color:var(--accent-teal);font-weight:700">${window.Icons.svg('check', 14)}<span>${ship.name} Tamamlandı</span></span>
        <button class="btn btn-sm btn-build" id="btnShipWarpLaunch">${window.Icons.svg('rocket', 13)}<span>${targetLabel}</span></button>
      `;
      const btnWarp = document.getElementById('btnShipWarpLaunch');
      if (btnWarp) {
        btnWarp.addEventListener('click', () => triggerWarpJump(ship.id, ship.warpTarget));
      }
    } else if (shipLocked) {
      el.shipStatusFooter.innerHTML = ship.id === 'mk2'
        ? `<span class="icon-inline" style="color:var(--accent-amber-hi)">${window.Icons.svg('alert', 14)}<span>Önce Aethel'de Kaçış Kapsülü (Mk.I) inşasını tamamla.</span></span>`
        : `<span class="icon-inline" style="color:var(--accent-amber-hi)">${window.Icons.svg('alert', 14)}<span>Önce Cryo-Pyre'da Yıldızlararası Mekik (Mk.II) inşasını tamamla.</span></span>`;
    } else {
      el.shipStatusFooter.innerHTML = `<span>Gemi inşası ağırlıklı olarak Yörünge teknolojileri + Çekirdek zırhı gerektirir.</span>`;
    }

    let foundFirstUnbuilt = false;
    el.shipStageList.innerHTML = ship.stages.map((st, idx) => {
      const isBuilt = state.builtStages.includes(st.id);
      const isNext = !isBuilt && !foundFirstUnbuilt && !shipLocked;
      if (!isBuilt && !foundFirstUnbuilt) foundFirstUnbuilt = true;

      const affordable = !isBuilt && !shipLocked && window.GameStorage.canAfford(state.inventory, st.cost);

      const costChips = Object.entries(st.cost).map(([matId, req]) => {
        const m = window.GameData.MATERIALS[matId];
        const have = state.inventory[matId] || 0;
        const met = isBuilt || have >= req;
        return `<span class="cost-chip ${met ? 'met' : ''}">${m.name}: ${isBuilt ? req : have}/${req}</span>`;
      }).join('');

      let actionHtml = '';
      if (isBuilt) {
        actionHtml = `<span class="stage-status done">${window.Icons.svg('check', 12)}<span>İNŞA EDİLDİ</span></span>`;
      } else if (shipLocked) {
        actionHtml = `<span class="stage-status locked">KİLİTLİ</span>`;
      } else if (isNext) {
        actionHtml = `<button class="btn btn-sm ${affordable ? 'btn-build' : ''}" data-build-stage="${st.id}" ${affordable ? '' : 'disabled'}>${affordable ? 'İNŞA ET' : 'Malzeme Eksik'}</button>`;
      } else {
        actionHtml = `<span class="stage-status locked">Önceki Aşama Gerekli</span>`;
      }

      return `
        <div class="stage-card ${isBuilt ? 'built' : ''} ${isNext ? 'next-stage' : ''}">
          <div class="stage-top">
            <div class="stage-name">${idx + 1}. ${st.name}</div>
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
      const nextShipId = ship.id === 'mk1' ? 'mk2' : 'mk3';
      selectedShipView = nextShipId;
      const targetPlanet = window.GameData.PLANETS[ship.unlocksPlanet];
      window.GameStorage.save(state);
      renderAllHangar();

      const sceneId = ship.id === 'mk1' ? 'mk1_complete' : 'mk2_complete';
      playStoryCutscene(sceneId, () => {
        showModal({
          eyebrow: 'YENİ GEZEGEN ROTASI AÇILDI!',
          title: `${ship.name} Hazır — ${targetPlanet.name} Açıldı!`,
          body: `${ship.name} tamamlandı! Hiper-Sıçrama motorlarını ateşleyerek ${targetPlanet.name} gezegenine geçiş yapabilir veya istediğin zaman Yıldız Haritası'ndan geri dönebilirsin.`,
          actions: [
            {
              label: 'Şimdilik Kal',
              cls: 'btn btn-ghost',
              onClick: closeModal
            },
            {
              label: `${targetPlanet.name}'a Sıçra`,
              icon: 'rocket',
              cls: 'btn btn-build',
              onClick: () => triggerWarpJump(ship.id, ship.unlocksPlanet)
            }
          ]
        });
      });
      return;
    }

    if (shipDone && ship.id === 'mk3') {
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

      let pipsHtml = '';
      for (let i = 1; i <= maxSteps; i++) {
        pipsHtml += `<span class="pip ${curLvl >= i ? 'filled' : ''}"></span>`;
      }

      let nextHtml = '';
      if (!nextCfg) {
        nextHtml = `<div class="upgrade-next"><span class="stage-status done" style="align-self:flex-start">${window.Icons.svg('check', 12)}<span>MAKSİMUM SEVİYE</span></span></div>`;
      } else {
        const chips = Object.entries(nextCfg.cost).map(([matId, req]) => {
          const m = window.GameData.MATERIALS[matId];
          const have = state.inventory[matId] || 0;
          return `<span class="cost-chip ${have >= req ? 'met' : ''}">${m.name}: ${have}/${req}</span>`;
        }).join('');

        nextHtml = `
          <div class="upgrade-next">
            <div class="upgrade-next-label">Sonraki: ${nextCfg.label}</div>
            <div class="upgrade-desc">${nextCfg.desc}</div>
            <div class="cost-row">${chips}</div>
            <button class="btn btn-sm ${affordable ? 'btn-primary' : ''}" data-buy-upgrade="${upg.id}" ${affordable ? '' : 'disabled'}>
              ${affordable ? 'YÜKSELT' : 'Malzeme Eksik'}
            </button>
          </div>
        `;
      }

      const sandboxStepHtml = state.isSandbox ? `
        <div class="sandbox-card-controls">
          <span class="sandbox-card-lbl">TEST SEVİYE (Sv.${curLvl}/${maxSteps})</span>
          <div class="sandbox-step-btns">
            <button class="btn-sandbox-step" data-sb-upg="${upg.id}" data-sb-dir="-1" ${curLvl <= upg.defaultLevel ? 'disabled' : ''}>−</button>
            <button class="btn-sandbox-step" data-sb-upg="${upg.id}" data-sb-dir="1" ${curLvl >= maxSteps ? 'disabled' : ''}>+</button>
          </div>
        </div>
      ` : '';

      return `
        <div class="upgrade-card ${upg.id === 'multiGrab' || upg.id === 'blastShield' ? 'highlight-upgrade' : ''}">
          <div class="upgrade-head">
            <div class="upgrade-title">${upg.name}</div>
            <div class="upgrade-pips">${pipsHtml}</div>
          </div>
          <div class="upgrade-cur">Mevcut: ${curCfg.label}</div>
          <div class="upgrade-desc">${curCfg.desc}</div>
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
      if (ab.type === 'active') {
        const curLvl = (state.abilities && state.abilities[ab.id]) || 0;
        const curCfg = curLvl > 0 ? ab.levels[curLvl - 1] : null;
        const nextCfg = curLvl < ab.maxLevel ? ab.levels[curLvl] : null;

        let pipsHtml = '';
        for (let i = 1; i <= ab.maxLevel; i++) {
          pipsHtml += `<span class="pip ${curLvl >= i ? 'filled' : ''}"></span>`;
        }

        let nextHtml = '';
        if (!nextCfg) {
          nextHtml = `<div class="upgrade-next"><span class="stage-status done" style="align-self:flex-start">${window.Icons.svg('check', 12)}<span>MAKSİMUM SEVİYE (Sv.3)</span></span></div>`;
        } else {
          const planetUnlocked = state.unlockedPlanets.includes(nextCfg.planetRequired);
          const reqPlanetName = window.GameData.PLANETS[nextCfg.planetRequired]?.name || '';
          const affordable = planetUnlocked && window.GameStorage.canAfford(state.inventory, nextCfg.cost);

          const chips = Object.entries(nextCfg.cost).map(([matId, req]) => {
            const m = window.GameData.MATERIALS[matId];
            const have = state.inventory[matId] || 0;
            return `<span class="cost-chip ${have >= req ? 'met' : ''}">${m.name}: ${have}/${req}</span>`;
          }).join('');

          nextHtml = `
            <div class="upgrade-next">
              <div class="upgrade-next-label">Sonraki: ${nextCfg.label}</div>
              <div class="upgrade-desc">${nextCfg.desc}</div>
              <div class="cost-row">${chips}</div>
              ${!planetUnlocked
                ? `<span class="stage-status locked">${window.Icons.svg('lock', 12)}<span>${reqPlanetName} Gezegeni Gerekli</span></span>`
                : `<button class="btn btn-sm ${affordable ? 'btn-build' : ''}" data-upgrade-ability="${ab.id}" ${affordable ? '' : 'disabled'}>
                    ${curLvl === 0 ? (affordable ? 'YETENEĞİ AÇ (Sv.1)' : 'Malzeme Eksik') : (affordable ? `SEVİYE ${nextCfg.level}'E YÜKSELT` : 'Malzeme Eksik')}
                  </button>`
              }
            </div>
          `;
        }

        const sbActiveHtml = state.isSandbox ? `
          <div class="sandbox-card-controls">
            <span class="sandbox-card-lbl">TEST SEVİYE (Sv.${curLvl}/${ab.maxLevel})</span>
            <div class="sandbox-step-btns">
              <button class="btn-sandbox-step" data-sb-ab="${ab.id}" data-sb-dir="-1" ${curLvl <= 0 ? 'disabled' : ''}>−</button>
              <button class="btn-sandbox-step" data-sb-ab="${ab.id}" data-sb-dir="1" ${curLvl >= ab.maxLevel ? 'disabled' : ''}>+</button>
            </div>
          </div>
        ` : '';

        return `
          <div class="upgrade-card ${curLvl > 0 ? 'ability-unlocked' : ''}">
            <div class="upgrade-head">
              <div class="upgrade-title">${ab.name} <span class="ability-tag">TUŞ: ${ab.key}</span></div>
              <div class="upgrade-pips">${pipsHtml}</div>
            </div>
            <div class="upgrade-cur">${curCfg ? `Mevcut: ${curCfg.label} • ${curCfg.energyCost} Enerji` : 'Kilitli (Sv.0)'}</div>
            <div class="upgrade-desc">${curCfg ? curCfg.desc : ab.desc}</div>
            ${nextHtml}
            ${sbActiveHtml}
          </div>
        `;
      }

      // Passive Synergy Card
      const unlocked = !!(state.abilities && state.abilities[ab.id]);
      const affordable = !unlocked && window.GameStorage.canAfford(state.inventory, ab.cost);

      const chips = Object.entries(ab.cost).map(([matId, req]) => {
        const m = window.GameData.MATERIALS[matId];
        const have = state.inventory[matId] || 0;
        return `<span class="cost-chip ${unlocked || have >= req ? 'met' : ''}">${m.name}: ${unlocked ? req : have}/${req}</span>`;
      }).join('');

      const footerHtml = unlocked
        ? `<div class="upgrade-next"><span class="stage-status done" style="align-self:flex-start">${window.Icons.svg('check', 12)}<span>AKTİF / AÇIK</span></span></div>`
        : `
          <div class="upgrade-next">
            <div class="cost-row">${chips}</div>
            <button class="btn btn-sm ${affordable ? 'btn-build' : ''}" data-unlock-passive="${ab.id}" ${affordable ? '' : 'disabled'}>
              ${affordable ? 'SİNERJİYİ AÇ' : 'Malzeme Eksik'}
            </button>
          </div>
        `;

      const sbPassiveHtml = state.isSandbox ? `
        <div class="sandbox-card-controls">
          <span class="sandbox-card-lbl">TEST DURUM (${unlocked ? 'AÇIK' : 'KAPALI'})</span>
          <div class="sandbox-step-btns">
            <button class="btn-sandbox-step" data-sb-passive="${ab.id}" data-sb-val="0" ${!unlocked ? 'disabled' : ''}>−</button>
            <button class="btn-sandbox-step" data-sb-passive="${ab.id}" data-sb-val="1" ${unlocked ? 'disabled' : ''}>+</button>
          </div>
        </div>
      ` : '';

      return `
        <div class="upgrade-card ${unlocked ? 'ability-unlocked' : ''}">
          <div class="upgrade-head">
            <div class="upgrade-title">${ab.name}</div>
            <span class="ability-tag passive">PASİF SİNERJİ</span>
          </div>
          <div class="upgrade-desc">${ab.desc}</div>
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

  function renderRefinery() {
    const p = window.GameData.PLANETS[state.currentPlanet];
    el.refineryPlanetBadge.textContent = `SEÇİLİ GEZEGEN: ${trUpper(p.name)}`;

    const recipes = [...window.GameData.REFINERY.commonRecipes];
    for (const uniqueMatId of p.uniqueMaterials) {
      const m = window.GameData.MATERIALS[uniqueMatId];
      recipes.push({
        id: `synth_${uniqueMatId}`,
        name: `${m.name} Sentezi`,
        desc: `${p.name} gezegenine özgü ${m.name} elementini rafineride üret.`,
        cost: { ...window.GameData.REFINERY.planetSynthesisCost },
        output: { [uniqueMatId]: 1 }
      });
    }

    el.refineryRecipesGrid.innerHTML = recipes.map((rec) => {
      const affordable = window.GameStorage.canAfford(state.inventory, rec.cost);
      const costText = Object.entries(rec.cost)
        .map(([k, v]) => `${v} ${window.GameData.MATERIALS[k].name}`)
        .join(' + ');
      const outText = Object.entries(rec.output)
        .map(([k, v]) => `${v} ${window.GameData.MATERIALS[k].name}`)
        .join(' + ');

      const costChips = Object.entries(rec.cost).map(([matId, req]) => {
        const m = window.GameData.MATERIALS[matId];
        const have = state.inventory[matId] || 0;
        return `<span class="cost-chip ${have >= req ? 'met' : ''}">${m.name}: ${have}/${req}</span>`;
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
            ${affordable ? 'DÖNÜŞTÜR' : 'Malzeme Eksik'}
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
      const affordable = window.GameStorage.canAfford(state.inventory, rec.cost);
      const costText = Object.entries(rec.cost)
        .map(([k, v]) => `${v} ${window.GameData.MATERIALS[k].name}`)
        .join(' + ');
      const outText = Object.entries(rec.output)
        .map(([k, v]) => `${v} ${window.GameData.MATERIALS[k].name}`)
        .join(' + ');

      const costChips = Object.entries(rec.cost).map(([matId, req]) => {
        const m = window.GameData.MATERIALS[matId];
        const have = state.inventory[matId] || 0;
        return `<span class="cost-chip ${have >= req ? 'met' : ''}">${m.name}: ${have}/${req}</span>`;
      }).join('');

      return `
        <div class="recipe-card dismantle-card">
          <div class="upgrade-title">${rec.name}</div>
          <div class="recipe-flow">
            <span>${costText}</span>
            <span class="recipe-arrow">${window.Icons.svg('arrowRight', 13)}</span>
            <span class="recipe-output">${outText}</span>
          </div>
          <div class="upgrade-desc">${rec.desc}</div>
          <div class="cost-row">${costChips}</div>
          <button class="btn btn-sm ${affordable ? 'btn-build' : ''}" data-dismantle-id="${rec.id}" ${affordable ? '' : 'disabled'}>
            ${affordable ? 'PARÇALA' : 'Element Yok'}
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

    el.kitStockBadge.textContent = `Stok: ${kits} / ${maxKits}`;
    const kitChips = Object.entries(kitCost).map(([matId, req]) => {
      const m = window.GameData.MATERIALS[matId];
      const have = state.inventory[matId] || 0;
      return `<span class="cost-chip ${have >= req ? 'met' : ''}">${m.name}: ${have}/${req}</span>`;
    }).join('');

    el.workshopKitContainer.innerHTML = `
      <div class="recipe-card kit-card">
        <div class="upgrade-head">
          <div class="upgrade-title">${window.Icons.svg('wrench', 15)}<span>Acil Tamir Kiti (Tek Kullanımlık)</span></div>
          <span class="stage-status ${kits > 0 ? 'done' : 'locked'}">${kits > 0 ? `${kits} ADET HAZIR` : 'STOK YOK'}</span>
        </div>
        <div class="upgrade-desc">
          Kanca donarak, eriyerek veya Plazma Mayınıyla kırıldığında otomatik devreye girer:
          QTE ve bekleme cezası olmadan kancayı anında tamir eder.
        </div>
        <div class="cost-row">${kitChips}</div>
        <button class="btn btn-sm ${canCraftKit ? 'btn-build' : ''}" id="btnCraftKit" ${canCraftKit ? '' : 'disabled'}>
          ${kits >= maxKits ? 'Maksimum Stok' : (canCraftKit ? 'ACİL TAMİR KİTİ ÜRET' : 'Malzeme Eksik')}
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
        if (pid === 'home' && window.GameStorage.isShipComplete(state, 'mk3')) {
          triggerWarpJump('mk3', 'home');
        } else if (pid && state.unlockedPlanets.includes(pid) && pid !== state.currentPlanet) {
          travelToPlanet(pid);
        }
      });
    });

    const planets = Object.values(window.GameData.PLANETS);
    el.planetCardsGrid.innerHTML = planets.map((p) => {
      const unlocked = state.unlockedPlanets.includes(p.id);
      const isCurrent = state.currentPlanet === p.id;
      const coreName = window.GameData.MATERIALS[p.coreUnique].name;
      const orbitName = window.GameData.MATERIALS[p.orbitUnique].name;
      const lockText = p.id === 'cryopyre' ? 'KİLİTLİ (Mk.I Gerekli)' : 'KİLİTLİ (Mk.II Gerekli)';

      return `
        <div class="planet-card ${isCurrent ? 'active-planet' : ''}">
          <div class="planet-card-head">
            <div class="planet-card-title">${p.index}. ${p.name}</div>
            ${isCurrent
              ? `<span class="stage-status done">${window.Icons.svg('target', 12)}<span>AKTİF KONUM</span></span>`
              : unlocked
                ? `<button class="btn btn-sm btn-primary" data-travel="${p.id}">Bu Gezegene Git</button>`
                : `<span class="stage-status locked">${lockText}</span>`
            }
          </div>
          <div class="planet-card-desc">${p.description}</div>
          <div class="cost-row">
            <span class="cost-chip">Çekirdek: Titanyum, ${coreName}</span>
            <span class="cost-chip">Yörünge: Hurda Devre, ${orbitName}</span>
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
    const shipId = window.GameStorage.isShipComplete(state, 'mk3')
      ? 'mk3'
      : (window.GameStorage.isShipComplete(state, 'mk2') ? 'mk2' : 'mk1');
    triggerWarpJump(shipId, planetId);
  }

  // ==================== LIVE MISSION HUD, PAUSE, QTE & ZONE CLEARED ====================

  function renderLiveShipTracker() {
    const next = window.GameStorage.getNextShipStage(state);
    if (!next) {
      el.trackerTargetName.textContent = 'Tüm Gemiler İnşa Edildi!';
      el.trackerStageName.textContent = 'Hiper-Sıçrama Gemisi (Mk.III) Hazır';
      el.trackerMaterialList.innerHTML = '';
      el.trackerReadyBadge.innerHTML = `${window.Icons.svg('check', 13)}<span>EVE DÖNÜŞ HAZIR</span>`;
      el.trackerReadyBadge.classList.remove('hidden');
      return;
    }

    const liveInv = window.SalvageGame.isRunning()
      ? window.SalvageGame.getEffectiveInventory()
      : state.inventory;

    el.trackerTargetName.textContent = next.ship.name;
    el.trackerStageName.textContent = `Aşama ${next.stageIndex + 1}/${next.totalStages}: ${next.stage.name}`;

    let allMet = true;
    const rows = Object.entries(next.stage.cost).map(([matId, req]) => {
      const m = window.GameData.MATERIALS[matId];
      const have = liveInv[matId] || 0;
      const done = have >= req;
      if (!done) allMet = false;
      return `
        <div class="tracker-item ${done ? 'completed' : ''}" data-tracker-mat="${matId}">
          <span class="tracker-item-name">
            <span class="inv-dot" style="background:${done ? '#2dd4bf' : m.color}"></span>
            ${m.name}
          </span>
          <span class="tracker-item-val">${have}/${req}${done ? ' ' + window.Icons.svg('check', 12) : ''}</span>
        </div>
      `;
    });

    el.trackerMaterialList.innerHTML = rows.join('');
    el.trackerReadyBadge.innerHTML = `${window.Icons.svg('check', 13)}<span>HANGARDA İNŞA HAZIR</span>`;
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
      el.btnPauseHangar.innerHTML = `${window.Icons.svg('lock', 14)}<span>Hangara Dön (${Math.ceil(snap.earlyExitLockRemaining)}s)</span>`;
    } else {
      el.btnPauseHangar.disabled = false;
      el.btnPauseHangar.innerHTML = `${window.Icons.svg('home', 14)}<span>Hangara Dön</span>`;
    }
  }

  function updateMissionHUD(snap) {
    el.hudPlanetPhase.textContent = `${trUpper(snap.planetName)} • ${snap.phase === 'core' ? 'ÇEKİRDEK' : 'YÖRÜNGE'}`;

    // Giant Top-Center Timer with red pulse during final 10 seconds!
    el.hudTimerValue.textContent = snap.timerPaused
      ? `${snap.timeRemaining.toFixed(1)}s • DURDU`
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
      el.buffBlastArmorCount.textContent = ready ? 'HAZIR' : 'TÜKENDİ';
      el.buffBlastArmor.title = ready
        ? 'Patlama Kalkanı Sv.3 (Enerji Zırhı): 1 mayın darbesini tamamen emer'
        : 'Patlama Kalkanı Sv.3 (Enerji Zırhı): Bu turda kullanıldı';
    } else {
      el.buffBlastArmor.classList.add('hidden');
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
      ? (compactMobile ? 'Zaman' : 'Zaman (Kilitli)')
      : (qActive ? `${snap.timeWarpTimer.toFixed(1)}s` : (compactMobile ? `Zaman S${qLvl}` : `Zaman Sv.${qLvl}`));
    el.skillQCost.textContent = `${qCfg ? qCfg.energyCost : 40}E`;

    // 3-Level Active Skill E
    const eLvl = snap.magneticPulseLevel || 0;
    const eCfg = eLvl > 0 ? window.GameData.ABILITIES.magneticPulse.levels[eLvl - 1] : null;
    const hookAirborne = snap.hookState === 'extending' || snap.hookState === 'retracting';
    const eReady = eCfg && snap.energy >= eCfg.energyCost && hookAirborne;
    el.btnSkillE.className = `ability-btn ${!eCfg ? 'locked' : (eReady ? 'ready' : 'low-energy')}`;
    el.skillELabel.textContent = !eCfg
      ? (compactMobile ? 'Manyetik' : 'Manyetik (Kilitli)')
      : (compactMobile ? `Many. S${eLvl}` : `Manyetik Sv.${eLvl}`);
    el.skillECost.textContent = `${eCfg ? eCfg.energyCost : 35}E`;

    // Bottom-Right Telemetry: Cryo-Pyre Hazard OR Aegis-7 Minefield OR Aethel Stable
    if (snap.hazardType) {
      el.hudHazardBox.classList.remove('stable', 'mines');
      el.hudHazardBox.classList.toggle('freeze', snap.hazardType === 'freeze');
      el.hudHazardBox.classList.toggle('melt', snap.hazardType === 'melt');
      el.hudHazardBox.classList.toggle('danger', snap.hazardLevel >= 70);

      const lvlSuffix = snap.protectionLevel >= 3 ? ' (-%85)' : '';
      const hIcon = snap.hazardType === 'freeze' ? window.Icons.svg('snowflake', 13) : window.Icons.svg('flame', 13);
      const hText = (snap.hazardType === 'freeze' ? 'DONMA TEHLİKESİ' : 'ERİME TEHLİKESİ') + lvlSuffix;
      el.hudHazardTitle.innerHTML = `${hIcon}<span>${hText}</span>`;
      const pct = Math.round(snap.hazardLevel);
      el.hudHazardPct.textContent = `${pct}%`;
      el.hudHazardFill.style.width = `${pct}%`;
    } else if (snap.planetMines) {
      el.hudHazardBox.classList.remove('stable', 'freeze', 'melt', 'danger');
      el.hudHazardBox.classList.add('mines');
      el.hudHazardTitle.innerHTML = snap.phase === 'core'
        ? `${window.Icons.svg('mine', 13)}<span>PLAZMA MAYIN TARLASI</span>`
        : `${window.Icons.svg('bolt', 13)}<span>SÜRÜKLENEN EMP MAYINLARI</span>`;
      el.hudHazardPct.textContent = `${snap.mineCount} AKTİF`;
      const maxM = snap.phase === 'core' ? 6 : 3;
      el.hudHazardFill.style.width = `${Math.round((snap.mineCount / maxM) * 100)}%`;
    } else {
      el.hudHazardBox.classList.remove('freeze', 'melt', 'danger', 'mines');
      el.hudHazardBox.classList.add('stable');
      el.hudHazardTitle.innerHTML = `${window.Icons.svg('shield', 13)}<span>ATMOSFER STABİL</span>`;
      el.hudHazardPct.textContent = 'GÜVENLİ';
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
      ? `${window.Icons.svg('mine', 14)}<span>PLAZMA MAYINI KANCAYI KIRDI</span>`
      : (qteData.hazardType === 'freeze'
        ? `${window.Icons.svg('snowflake', 14)}<span>BOŞ KANCA DONARAK KIRILDI</span>`
        : `${window.Icons.svg('flame', 14)}<span>BOŞ KANCA ERİYEREK KIRILDI</span>`);

    const showInsufficient = !!(qteData.insufficientForHalf || qteData.insufficientForFull);
    el.qteInsufficientWarn.classList.toggle('hidden', !showInsufficient);
    if (showInsufficient) {
      el.qteInsufficientWarn.innerHTML = qteData.insufficientForHalf
        ? `${window.Icons.svg('alert', 14)}<span>Malzeme Yetersiz — Ek +1.5 sn Acil Onarım (Aşırı Şarj bonusu devre dışı)</span>`
        : `${window.Icons.svg('alert', 14)}<span>Tam Maliyet İçin Malzeme Yetersiz — Hata halinde Ek +1.5 sn Acil Onarım</span>`;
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
    el.zoneClearedSub.textContent = `Süre ${info.timeRemaining.toFixed(1)}s kala durduruldu. Haritadaki tüm değerli kaynaklar toplandı!`;

    const entries = Object.entries(info.collected || {}).filter(([, v]) => v > 0);
    el.zoneClearedLoot.innerHTML = entries.map(([matId, qty]) => {
      const m = window.GameData.MATERIALS[matId];
      return `<span class="cost-chip met">+${qty} ${m.name}</span>`;
    }).join('');
  }

  // ==================== MODAL ====================

  function showModal({ eyebrow, title, body, loot = [], actions = [] }) {
    el.modalEyebrow.textContent = eyebrow || 'BİLDİRİM';
    el.modalTitle.textContent = title || '';
    el.modalBody.textContent = body || '';

    if (loot.length > 0) {
      el.modalLoot.classList.remove('hidden');
      el.modalLoot.innerHTML = loot.map(([matId, qty]) => {
        const m = window.GameData.MATERIALS[matId];
        return `<span class="cost-chip met">+${qty} ${m.name}</span>`;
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

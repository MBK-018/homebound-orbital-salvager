// Homebound: Orbital Salvager — Narrative Terminal Cutscene Engine (4 Story Checkpoints)

window.TerminalCutscenes = (() => {
  const SCENES_BY_LANG = {
    tr: {
      intro: {
        id: 'intro',
        header: 'ACİL DURUM TELSİZİ // SİNYAL ARANIYOR...',
        steps: [
          {
            type: 'line',
            speaker: 'arthur',
            name: 'A.R.T.H.U.R.',
            text: 'Günaydın efendim. Kötü haberle başlayayım: Ana gemimiz yörüngede yaklaşık dört bin parçaya ayrıldı.'
          },
          {
            type: 'line',
            speaker: 'pilot',
            name: 'PİLOT',
            text: 'İyi haber ne?'
          },
          {
            type: 'line',
            speaker: 'arthur',
            name: 'A.R.T.H.U.R.',
            text: 'Kaskınız hâlâ tek parça ve yerçekimi bizi az önce Aethel adlı gezegene doğru çekmeye başladı. İniş biraz... sert olacak.'
          },
          {
            type: 'glitch',
            duration: 1150,
            label: 'SİNYAL KESİNTİSİ // ATMOSFER GİRİŞİ...',
            nextHeader: 'AETHEL YÖRÜNGESİ // ACİL KURTARMA PLATFORMUNA KENETLENİLDİ'
          },
          {
            type: 'line',
            speaker: 'arthur',
            name: 'A.R.T.H.U.R.',
            text: 'Tebrikler, hayattayız. Elimizde hurda bir kurtarma platformu ve çalışan tek bir mekanik kanca var. Eve dönmek için sıfırdan bir gemi inşa etmemiz gerekecek.'
          },
          {
            type: 'line',
            speaker: 'pilot',
            name: 'PİLOT',
            text: 'Kancayı ısıt Arthur. İşimiz uzun.'
          }
        ]
      },
      mk1_complete: {
        id: 'mk1_complete',
        header: 'YÖRÜNGE ÇIKIŞI // MK.I KAÇIŞ KAPSÜLÜ AKTİF',
        steps: [
          {
            type: 'line',
            speaker: 'pilot',
            name: 'PİLOT',
            text: 'Kapsül uçuyor. Eve rota çiz.'
          },
          {
            type: 'line',
            speaker: 'arthur',
            name: 'A.R.T.H.U.R.',
            text: 'Bu motorla eve ulaşmamız yaklaşık 420 yıl sürer efendim. Ancak yakın sistemde Cryo-Pyre var. Çekirdeği +1400°C magma, yörüngesi -210°C buzul.'
          },
          {
            type: 'line',
            speaker: 'pilot',
            name: 'PİLOT',
            text: 'Yani ya yanacağız ya donacağız.'
          },
          {
            type: 'line',
            speaker: 'arthur',
            name: 'A.R.T.H.U.R.',
            text: 'İkisini aynı gün içinde deneyimleme şansınız yüksek. Ama gelişmiş bir mekik için gereken alaşımlar sadece orada.'
          }
        ]
      },
      mk2_complete: {
        id: 'mk2_complete',
        header: 'RADAR UYARISI // AEGIS-7 FİLO MEZARLIĞI',
        steps: [
          {
            type: 'line',
            speaker: 'arthur',
            name: 'A.R.T.H.U.R.',
            text: 'Uyarı: Aegis-7 yörüngesinde aktif Plazma ve EMP mayınları tespit edildi. Eski bir keşif filosu burada mahsur kalmış.'
          },
          {
            type: 'line',
            speaker: 'pilot',
            name: 'PİLOT',
            text: 'Onlar çıkamamış ama bizim eve dönüş motoru için gereken Kuantum çekirdekleri burada, değil mi?'
          },
          {
            type: 'line',
            speaker: 'arthur',
            name: 'A.R.T.H.U.R.',
            text: 'Maalesef evet. Kancayı mayınlardan uzak tutmanızı önemle rica ediyorum; sigorta poliçeniz patlama hasarını kapsamıyor.'
          }
        ]
      },
      mk3_finale: {
        id: 'mk3_finale',
        header: 'HİPER-SIÇRAMA PROTOKOLÜ // MK.IV HAZIR',
        steps: [
          {
            type: 'line',
            speaker: 'arthur',
            name: 'A.R.T.H.U.R.',
            text: 'Mk.IV Hiper-sıçrama motoru %100 dolu. Gölge Alaşımı ve Plazma Çekirdeği rezonansı dengede; gövdenin bu sıçramaya dayanma ihtimali %64,8.'
          },
          {
            type: 'line',
            speaker: 'pilot',
            name: 'PİLOT',
            text: 'Bana fazlasıyla yeter. Ateşle Arthur.'
          },
          {
            type: 'line',
            speaker: 'arthur',
            name: 'A.R.T.H.U.R.',
            text: 'Sizinle çalışmak her zaman kalp ritmimi zorladı efendim. Eve dönüyoruz.'
          },
          {
            type: 'hyperwarp',
            duration: 2500,
            label: 'HİPER-SIÇRAMA AKTİF // EVE DÖNÜŞ ROTASI KİLİTLENDİ',
            nextHeader: 'DERİN UZAY İLETİŞİMİ // ANA ÜS BAĞLANTISI'
          },
          {
            type: 'line',
            speaker: 'base',
            name: 'ANA ÜS TELSİZİ',
            text: 'Sinyal alındı. Eve hoş geldiniz.'
          }
        ]
      },
      umbra9_arrival: {
        id: 'umbra9_arrival',
        header: 'DERİN SEKTÖR UYARISI // UMBRA-9 GÖLGE FIRTINASI',
        steps: [
          {
            type: 'line',
            speaker: 'arthur',
            name: 'A.R.T.H.U.R.',
            text: 'Optik sensörlerimiz Umbra-9\'un derin karanlık katmanında tamamen körleşti efendim. Şu an kelimenin tam anlamıyla karanlığa kanca sallıyoruz.'
          },
          {
            type: 'line',
            speaker: 'pilot',
            name: 'PİLOT',
            text: 'Sürekli yön değiştiren şu fırtına akıntıları ve dipten yükselen gayzerler de cabası.'
          },
          {
            type: 'line',
            speaker: 'arthur',
            name: 'A.R.T.H.U.R.',
            text: 'Doğru tespit: küresel akıntı kabloyu her yöne saptırabilir, gelgit gayzerleri ise madenleri aşırı ısıtıp fırlatır. Fırtına pusulasını takip edin ve Hangar\'dan Sonar Modülü takın.'
          },
          {
            type: 'line',
            speaker: 'pilot',
            name: 'PİLOT',
            text: 'Anlaşıldı Arthur. Karanlığı aydınlatıp Mk.IV için şu nadir cevherleri toplayalım.'
          }
        ]
      }
    },

    en: {
      intro: {
        id: 'intro',
        header: 'EMERGENCY COMMS // SEARCHING SIGNAL...',
        steps: [
          {
            type: 'line',
            speaker: 'arthur',
            name: 'A.R.T.H.U.R.',
            text: "Good morning, sir. I'll start with the bad news: our flagship just broke into roughly four thousand pieces in orbit."
          },
          {
            type: 'line',
            speaker: 'pilot',
            name: 'PILOT',
            text: "What's the good news?"
          },
          {
            type: 'line',
            speaker: 'arthur',
            name: 'A.R.T.H.U.R.',
            text: 'Your helmet is still in one piece, and gravity has just pulled us toward a planet called Aethel. Landing will be... somewhat rough.'
          },
          {
            type: 'glitch',
            duration: 1150,
            label: 'SIGNAL INTERFERENCE // ATMOSPHERIC ENTRY...',
            nextHeader: 'AETHEL ORBIT // DOCKED AT EMERGENCY SALVAGE RIG'
          },
          {
            type: 'line',
            speaker: 'arthur',
            name: 'A.R.T.H.U.R.',
            text: "Congratulations, we're alive. All we have is a scrap salvage rig and one working mechanical claw. We'll have to build a ship from scratch to get home."
          },
          {
            type: 'line',
            speaker: 'pilot',
            name: 'PILOT',
            text: "Warm up the claw, Arthur. We've got work to do."
          }
        ]
      },
      mk1_complete: {
        id: 'mk1_complete',
        header: 'ORBITAL ESCAPE // MK.I POD ACTIVE',
        steps: [
          {
            type: 'line',
            speaker: 'pilot',
            name: 'PILOT',
            text: "Pod's flying. Plot a course home."
          },
          {
            type: 'line',
            speaker: 'arthur',
            name: 'A.R.T.H.U.R.',
            text: 'At this thrust, reaching home would take roughly 420 years, sir. However, Cryo-Pyre is in a nearby system. +1400°C magma core, -210°C glacial orbit.'
          },
          {
            type: 'line',
            speaker: 'pilot',
            name: 'PILOT',
            text: 'So we either burn or freeze.'
          },
          {
            type: 'line',
            speaker: 'arthur',
            name: 'A.R.T.H.U.R.',
            text: "Odds are high you'll experience both before dinner. Still, the alloys needed for an advanced shuttle only exist there."
          }
        ]
      },
      mk2_complete: {
        id: 'mk2_complete',
        header: 'RADAR ALERT // AEGIS-7 FLEET GRAVEYARD',
        steps: [
          {
            type: 'line',
            speaker: 'arthur',
            name: 'A.R.T.H.U.R.',
            text: 'Warning: Active Plasma and EMP mines detected in Aegis-7 orbit. An old expedition fleet was stranded here.'
          },
          {
            type: 'line',
            speaker: 'pilot',
            name: 'PILOT',
            text: "They didn't make it out, but the Quantum Cores we need for our jump drive are here, right?"
          },
          {
            type: 'line',
            speaker: 'arthur',
            name: 'A.R.T.H.U.R.',
            text: 'Unfortunately, yes. I strongly advise keeping the claw away from the mines; your insurance policy does not cover blast damage.'
          }
        ]
      },
      mk3_finale: {
        id: 'mk3_finale',
        header: 'HYPER-JUMP PROTOCOL // MK.IV READY',
        steps: [
          {
            type: 'line',
            speaker: 'arthur',
            name: 'A.R.T.H.U.R.',
            text: 'Mk.IV hyper-jump drive at 100%. Umbra Alloy and Plasma Core resonance are stable; hull survival probability for this jump is 64.8%.'
          },
          {
            type: 'line',
            speaker: 'pilot',
            name: 'PILOT',
            text: 'More than enough for me. Punch it, Arthur.'
          },
          {
            type: 'line',
            speaker: 'arthur',
            name: 'A.R.T.H.U.R.',
            text: 'Working with you has always tested my pacemaker, sir. Taking us home.'
          },
          {
            type: 'hyperwarp',
            duration: 2500,
            label: 'HYPER-JUMP ENGAGED // RETURN VECTOR LOCKED',
            nextHeader: 'DEEP SPACE COMMS // HOME BASE LINK'
          },
          {
            type: 'line',
            speaker: 'base',
            name: 'HOME BASE COMMS',
            text: 'Signal received. Welcome home.'
          }
        ]
      },
      umbra9_arrival: {
        id: 'umbra9_arrival',
        header: 'DEEP SECTOR ALERT // UMBRA-9 SHADOW STORM',
        steps: [
          {
            type: 'line',
            speaker: 'arthur',
            name: 'A.R.T.H.U.R.',
            text: "Our optical sensors are completely blind inside Umbra-9's deep shadow layer, sir. We are quite literally swinging a claw in the dark."
          },
          {
            type: 'line',
            speaker: 'pilot',
            name: 'PILOT',
            text: 'Not to mention these shifting storm currents and plasma geysers erupting from below.'
          },
          {
            type: 'line',
            speaker: 'arthur',
            name: 'A.R.T.H.U.R.',
            text: 'Precisely: global storm currents bend the cable mid-flight, while tidal geysers superheat and launch ore upward. Watch the storm compass and equip a Sonar Module from the Hangar.'
          },
          {
            type: 'line',
            speaker: 'pilot',
            name: 'PILOT',
            text: "Copy that, Arthur. Let's light up the dark and claim the alloys for Mk.IV."
          }
        ]
      }
    }
  };

  function getScene(sceneId) {
    const lang = window.I18n ? window.I18n.getLang() : 'tr';
    const bank = SCENES_BY_LANG[lang] || SCENES_BY_LANG.en;
    return bank[sceneId] || SCENES_BY_LANG.tr[sceneId] || null;
  }

  function tr(key) {
    return window.I18n ? window.I18n.t(key) : key;
  }

  let overlay = null;
  let card = null;
  let headerEl = null;
  let progressEl = null;
  let speakerBadgeEl = null;
  let speakerIconEl = null;
  let speakerNameEl = null;
  let textEl = null;
  let cursorEl = null;
  let historyEl = null;
  let glitchLayer = null;
  let glitchTextEl = null;
  let warpCanvas = null;
  let hintEl = null;
  let skipBtn = null;

  let active = false;
  let currentScene = null;
  let stepIndex = 0;
  let fullText = '';
  let charIndex = 0;
  let isTyping = false;
  let inEffect = false;
  let typeTimer = null;
  let effectTimer = null;
  let warpRaf = null;
  let onCompleteCb = null;

  function speakerSVG(speaker) {
    if (speaker === 'arthur') {
      return `
        <svg class="tc-wave-svg" viewBox="0 0 28 20" width="24" height="18" fill="none" aria-hidden="true">
          <rect class="tc-bar b1" x="2" y="7" width="3" height="6" fill="currentColor"/>
          <rect class="tc-bar b2" x="7" y="4" width="3" height="12" fill="currentColor"/>
          <rect class="tc-bar b3" x="12.5" y="2" width="3" height="16" fill="currentColor"/>
          <rect class="tc-bar b4" x="18" y="5" width="3" height="10" fill="currentColor"/>
          <rect class="tc-bar b5" x="23" y="7" width="3" height="6" fill="currentColor"/>
        </svg>
      `;
    }
    if (speaker === 'pilot') {
      return `
        <svg class="ui-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M5 13v-2a7 7 0 0 1 14 0v2"/>
          <rect x="3" y="13" width="4" height="6"/>
          <rect x="17" y="13" width="4" height="6"/>
          <path d="M19 19v1a2 2 0 0 1-2 2h-4"/>
        </svg>
      `;
    }
    return `
      <svg class="ui-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9"/>
        <circle cx="12" cy="12" r="5"/>
        <line x1="12" y1="12" x2="18" y2="6"/>
        <circle cx="12" cy="12" r="1.4"/>
      </svg>
    `;
  }

  function init() {
    overlay = document.getElementById('cutsceneOverlay');
    if (!overlay) return;
    card = document.getElementById('cutsceneCard');
    headerEl = document.getElementById('cutsceneHeaderText');
    progressEl = document.getElementById('cutsceneStepCounter');
    speakerBadgeEl = document.getElementById('cutsceneSpeakerBadge');
    speakerIconEl = document.getElementById('cutsceneSpeakerIcon');
    speakerNameEl = document.getElementById('cutsceneSpeakerName');
    textEl = document.getElementById('cutsceneText');
    cursorEl = document.getElementById('cutsceneCursor');
    historyEl = document.getElementById('cutsceneHistory');
    glitchLayer = document.getElementById('cutsceneGlitchBanner');
    glitchTextEl = document.getElementById('cutsceneGlitchText');
    warpCanvas = document.getElementById('cutsceneWarpCanvas');
    hintEl = document.getElementById('cutsceneAdvanceHint');
    skipBtn = document.getElementById('btnCutsceneSkip');

    overlay.addEventListener('pointerdown', (e) => {
      if (!active) return;
      if (e.target && e.target.closest('#btnCutsceneSkip')) return;
      if (!e.isPrimary) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      handleAdvance();
    });

    if (skipBtn) {
      skipBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!active) return;
        skip();
      });
    }

    window.addEventListener('keydown', (e) => {
      if (!active) return;
      if (e.code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        skip();
      } else if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        if (!e.repeat) handleAdvance();
      }
    }, true);
  }

  function countDialogueLines(scene) {
    return scene.steps.filter(s => s.type === 'line').length;
  }

  function currentLineNumber(scene, idx) {
    let n = 0;
    for (let i = 0; i <= idx && i < scene.steps.length; i++) {
      if (scene.steps[i].type === 'line') n++;
    }
    return n;
  }

  function clearTimers() {
    clearTimeout(typeTimer);
    clearTimeout(effectTimer);
    cancelAnimationFrame(warpRaf);
    typeTimer = null;
    effectTimer = null;
    warpRaf = null;
  }

  function play(sceneId, onComplete) {
    const scene = getScene(sceneId);
    if (!scene || !overlay) {
      if (typeof onComplete === 'function') onComplete();
      return;
    }

    clearTimers();
    active = true;
    currentScene = scene;
    stepIndex = 0;
    onCompleteCb = typeof onComplete === 'function' ? onComplete : null;
    isTyping = false;
    inEffect = false;

    if (skipBtn) skipBtn.textContent = tr('tc_skip');
    headerEl.textContent = scene.header;
    historyEl.innerHTML = '';
    glitchLayer.classList.add('hidden');
    warpCanvas.classList.add('hidden');
    card.classList.remove('tc-glitching', 'tc-warping');
    overlay.classList.remove('hidden');

    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }

    if (window.SoundFX && window.SoundFX.terminalSignal) {
      window.SoundFX.terminalSignal('open');
    }

    runStep(0);
  }

  function runStep(idx) {
    if (!active || !currentScene) return;
    if (idx >= currentScene.steps.length) {
      finish();
      return;
    }

    stepIndex = idx;
    const step = currentScene.steps[idx];

    if (step.type === 'glitch') {
      runGlitchStep(step);
    } else if (step.type === 'hyperwarp') {
      runHyperWarpStep(step);
    } else {
      runLineStep(step);
    }
  }

  function runLineStep(step) {
    inEffect = false;
    glitchLayer.classList.add('hidden');
    warpCanvas.classList.add('hidden');
    card.classList.remove('tc-glitching', 'tc-warping');

    const totalLines = countDialogueLines(currentScene);
    const curLine = currentLineNumber(currentScene, stepIndex);
    progressEl.textContent = `${curLine} / ${totalLines}`;

    speakerBadgeEl.className = `tc-speaker-badge speaker-${step.speaker} is-speaking`;
    speakerIconEl.innerHTML = speakerSVG(step.speaker);
    speakerNameEl.textContent = step.name;

    fullText = step.text;
    charIndex = 0;
    isTyping = true;
    textEl.textContent = '';
    cursorEl.classList.remove('hidden');
    hintEl.textContent = tr('tc_hint_complete');

    if (window.SoundFX && window.SoundFX.terminalSignal) {
      window.SoundFX.terminalSignal(step.speaker);
    }

    typeNextChar(step.speaker);
  }

  function typeNextChar(speaker) {
    if (!active || !isTyping) return;
    if (charIndex < fullText.length) {
      const ch = fullText[charIndex];
      charIndex++;
      textEl.textContent = fullText.slice(0, charIndex);

      if (charIndex % 3 === 1 && ch !== ' ' && window.SoundFX && window.SoundFX.terminalTick) {
        window.SoundFX.terminalTick(speaker);
      }

      const delay = (ch === '.' || ch === '?' || ch === '!' || ch === ':') ? 75 : (ch === ',' ? 45 : 22);
      typeTimer = setTimeout(() => typeNextChar(speaker), delay);
    } else {
      completeCurrentLine();
    }
  }

  function completeCurrentLine() {
    clearTimeout(typeTimer);
    typeTimer = null;
    isTyping = false;
    charIndex = fullText.length;
    textEl.textContent = fullText;
    speakerBadgeEl.classList.remove('is-speaking');
    const isLast = stepIndex >= currentScene.steps.length - 1;
    hintEl.textContent = isLast ? tr('tc_hint_finish') : tr('tc_hint_next');
  }

  function pushCurrentLineToHistory() {
    const step = currentScene && currentScene.steps[stepIndex];
    if (!step || step.type !== 'line') return;
    const row = document.createElement('div');
    row.className = `tc-log-item speaker-${step.speaker}`;
    row.innerHTML = `<span class="tc-log-speaker">${step.name}:</span> <span class="tc-log-text">${step.text}</span>`;
    historyEl.appendChild(row);
    // Keep log concise (last 2 entries) so layout never overflows on mobile landscape
    while (historyEl.children.length > 2) {
      historyEl.removeChild(historyEl.firstChild);
    }
  }

  function runGlitchStep(step) {
    inEffect = true;
    isTyping = false;
    clearTimeout(typeTimer);
    speakerBadgeEl.classList.remove('is-speaking');
    card.classList.add('tc-glitching');
    glitchTextEl.textContent = step.label;
    glitchLayer.classList.remove('hidden');
    hintEl.textContent = tr('tc_hint_sync');

    if (window.SoundFX && window.SoundFX.terminalSignal) {
      window.SoundFX.terminalSignal('glitch');
    }

    effectTimer = setTimeout(() => {
      if (!active) return;
      if (step.nextHeader) headerEl.textContent = step.nextHeader;
      card.classList.remove('tc-glitching');
      glitchLayer.classList.add('hidden');
      historyEl.innerHTML = '';
      inEffect = false;
      runStep(stepIndex + 1);
    }, step.duration || 1100);
  }

  function runHyperWarpStep(step) {
    inEffect = true;
    isTyping = false;
    clearTimeout(typeTimer);
    speakerBadgeEl.classList.remove('is-speaking');
    card.classList.add('tc-warping');
    glitchTextEl.textContent = step.label;
    glitchLayer.classList.remove('hidden');
    warpCanvas.classList.remove('hidden');
    hintEl.textContent = tr('tc_hint_warp');

    if (window.SoundFX && window.SoundFX.terminalSignal) {
      window.SoundFX.terminalSignal('warp');
    }

    startLightweightStarWarp(step.duration || 2500, () => {
      if (!active) return;
      if (step.nextHeader) headerEl.textContent = step.nextHeader;
      card.classList.remove('tc-warping');
      glitchLayer.classList.add('hidden');
      warpCanvas.classList.add('hidden');
      historyEl.innerHTML = '';
      inEffect = false;
      runStep(stepIndex + 1);
    });
  }

  function startLightweightStarWarp(durationMs, onDone) {
    const ctx = warpCanvas.getContext('2d');
    const w = Math.max(320, Math.floor(window.innerWidth));
    const h = Math.max(240, Math.floor(window.innerHeight));
    warpCanvas.width = w;
    warpCanvas.height = h;
    const cx = w / 2;
    const cy = h / 2;

    const stars = [];
    for (let i = 0; i < 95; i++) {
      const angle = Math.random() * Math.PI * 2;
      stars.push({
        angle,
        dist: 12 + Math.random() * Math.max(w, h) * 0.45,
        speed: 260 + Math.random() * 520,
        color: i % 4 === 0 ? '#f59e0b' : (i % 3 === 0 ? '#2dd4bf' : '#e5eaf0')
      });
    }

    const start = performance.now();
    let last = start;

    function frame(now) {
      if (!active || !inEffect) return;
      const elapsed = now - start;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const progress = Math.min(1, elapsed / durationMs);
      const accel = 1 + progress * 3.2;

      ctx.fillStyle = 'rgba(10, 12, 16, 0.34)';
      ctx.fillRect(0, 0, w, h);

      for (const s of stars) {
        const prevDist = s.dist;
        s.dist += s.speed * accel * dt;
        const streakLen = Math.min(110, (s.dist - prevDist) * (2.6 + progress * 3.5));
        const x1 = cx + Math.cos(s.angle) * Math.max(4, s.dist - streakLen);
        const y1 = cy + Math.sin(s.angle) * Math.max(4, s.dist - streakLen);
        const x2 = cx + Math.cos(s.angle) * s.dist;
        const y2 = cy + Math.sin(s.angle) * s.dist;

        ctx.strokeStyle = s.color;
        ctx.lineWidth = 1.2 + progress * 1.4;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        if (s.dist > Math.max(w, h) * 0.72) {
          s.dist = 8 + Math.random() * 40;
          s.angle = Math.random() * Math.PI * 2;
        }
      }

      if (progress < 1) {
        warpRaf = requestAnimationFrame(frame);
      } else {
        onDone();
      }
    }

    ctx.fillStyle = '#0a0c10';
    ctx.fillRect(0, 0, w, h);
    warpRaf = requestAnimationFrame(frame);
  }

  function handleAdvance() {
    if (!active || !currentScene) return;
    if (inEffect) {
      // Allow tapping during interlude to skip directly to the next step
      const step = currentScene.steps[stepIndex];
      clearTimers();
      if (step && step.nextHeader) headerEl.textContent = step.nextHeader;
      card.classList.remove('tc-glitching', 'tc-warping');
      glitchLayer.classList.add('hidden');
      warpCanvas.classList.add('hidden');
      historyEl.innerHTML = '';
      inEffect = false;
      runStep(stepIndex + 1);
      return;
    }

    if (isTyping) {
      completeCurrentLine();
      return;
    }

    pushCurrentLineToHistory();
    runStep(stepIndex + 1);
  }

  function skip() {
    if (!active) return;
    if (window.SoundFX && window.SoundFX.uiClick) {
      window.SoundFX.uiClick();
    }
    finish();
  }

  function finish() {
    clearTimers();
    active = false;
    isTyping = false;
    inEffect = false;
    currentScene = null;
    if (overlay) overlay.classList.add('hidden');
    if (warpCanvas) warpCanvas.classList.add('hidden');
    if (glitchLayer) glitchLayer.classList.add('hidden');
    const cb = onCompleteCb;
    onCompleteCb = null;
    if (cb) cb();
  }

  return {
    SCENES: SCENES_BY_LANG,
    init,
    play,
    skip,
    isActive: () => active
  };
})();

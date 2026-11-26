// Homebound: Orbital Salvager — Procedural Web Audio API Synthesizer (Zero External Files)

window.SoundFX = (() => {
  let ctx = null;
  let muted = false;
  let masterVolume = 0.8; // 0..1
  let lastHazardBeep = 0;

  function ensureContext() {
    if (muted || masterVolume <= 0.001) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function setMuted(val) {
    muted = !!val;
  }

  function isMuted() {
    return muted || masterVolume <= 0.001;
  }

  function setMasterVolume(pct) {
    const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
    masterVolume = clamped / 100;
  }

  function getMasterVolume() {
    return Math.round(masterVolume * 100);
  }

  function playTone(freq, endFreq, duration, type = 'sine', volume = 0.14, delay = 0) {
    const c = ensureContext();
    if (!c) return;
    const scaledVol = Math.max(0.0002, volume * masterVolume);
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(scaledVol, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playNoise(duration, filterFreq = 1200, filterType = 'bandpass', volume = 0.12, delay = 0) {
    const c = ensureContext();
    if (!c) return;
    const scaledVol = Math.max(0.0002, volume * masterVolume);
    const now = c.currentTime + delay;
    const sampleRate = c.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const buffer = c.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const src = c.createBufferSource();
    src.buffer = buffer;

    const filter = c.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.value = 1.8;

    const gain = c.createGain();
    gain.gain.setValueAtTime(scaledVol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  return {
    setMuted,
    isMuted,
    setMasterVolume,
    getMasterVolume,

    launchHook(overcharged = false) {
      // Sharp mechanical pneumatic latch + metallic snap + cable zip
      playNoise(0.055, 2900, 'highpass', 0.16, 0);
      playTone(overcharged ? 1500 : 1180, 260, 0.07, 'square', 0.09, 0);
      playTone(overcharged ? 260 : 195, 58, 0.17, 'sawtooth', 0.14, 0.005);
      playNoise(0.14, 1750, 'bandpass', 0.09, 0.02);
      if (overcharged) {
        playTone(760, 1240, 0.15, 'triangle', 0.12, 0.02);
      }
    },

    grabItem(comboIndex = 1, isJunk = false) {
      if (isJunk) {
        playTone(170, 110, 0.12, 'triangle', 0.15);
        playNoise(0.09, 950, 'lowpass', 0.11);
        return;
      }
      // Crisp impact crunch + ascending harmonic latch for Multi-Grab combos
      const baseFreqs = [350, 495, 680];
      const base = baseFreqs[Math.min(comboIndex - 1, 2)] || 350;
      playNoise(0.05, 3000, 'highpass', 0.11, 0);
      playTone(base, base * 1.32, 0.13, 'triangle', 0.16, 0);
      playTone(base * 1.5, base * 1.85, 0.17, 'sine', 0.12, 0.035);
      if (comboIndex >= 2) {
        playTone(base * 2, base * 2.3, 0.22, 'sine', 0.11, 0.075);
      }
    },

    depositMaterial(isRare = false, indexOffset = 0) {
      const delay = indexOffset * 0.085;
      if (isRare) {
        // Bright shimmering crystal / synth arpeggio for rare planet elements
        playTone(587, 659, 0.14, 'sine', 0.13, delay);
        playTone(880, 988, 0.16, 'triangle', 0.13, delay + 0.055);
        playTone(1175, 1397, 0.24, 'sine', 0.14, delay + 0.11);
        playTone(1760, 1975, 0.28, 'sine', 0.07, delay + 0.15);
      } else {
        // Deep, chunky metallic latch thud for common materials (Titanyum / Hurda Devre)
        playTone(175, 92, 0.13, 'triangle', 0.18, delay);
        playTone(430, 520, 0.11, 'square', 0.065, delay + 0.02);
        playNoise(0.05, 1300, 'bandpass', 0.07, delay);
      }
    },

    depositItem(count = 1) {
      for (let i = 0; i < Math.min(count, 3); i++) {
        this.depositMaterial(false, i);
      }
    },

    energyGain() {
      playTone(420, 680, 0.14, 'sine', 0.13, 0);
      playTone(680, 960, 0.16, 'triangle', 0.11, 0.06);
    },

    timeWarp() {
      playTone(640, 180, 0.42, 'sine', 0.16, 0);
      playTone(320, 110, 0.45, 'triangle', 0.12, 0.04);
    },

    magneticPulse() {
      playTone(180, 620, 0.22, 'sawtooth', 0.11, 0);
      playTone(540, 220, 0.26, 'sine', 0.14, 0.08);
      playNoise(0.16, 1600, 'bandpass', 0.08);
    },

    emergencyKitSave() {
      playTone(440, 660, 0.12, 'triangle', 0.15, 0);
      playTone(660, 880, 0.16, 'sine', 0.16, 0.09);
      playTone(880, 1174, 0.24, 'sine', 0.15, 0.18);
    },

    refineryCraft() {
      playTone(280, 420, 0.12, 'triangle', 0.13, 0);
      playTone(420, 560, 0.14, 'sine', 0.13, 0.07);
      playNoise(0.08, 1400, 'bandpass', 0.06, 0.04);
    },

    hazardAlarm(type = 'freeze', intensity = 0.5) {
      const now = performance.now();
      const interval = Math.max(180, 500 - intensity * 300);
      if (now - lastHazardBeep < interval) return;
      lastHazardBeep = now;

      if (type === 'freeze') {
        playTone(1180 + intensity * 260, 920, 0.11, 'sine', 0.08 + intensity * 0.05);
        playTone(1760, 1520, 0.07, 'triangle', 0.04, 0.03);
      } else {
        playTone(180 + intensity * 70, 120, 0.15, 'sawtooth', 0.08 + intensity * 0.05);
        playTone(320, 220, 0.1, 'square', 0.035, 0.02);
      }
    },

    stageOneSlow(type = 'freeze') {
      if (type === 'freeze') {
        playTone(980, 320, 0.35, 'triangle', 0.14);
        playNoise(0.22, 3200, 'highpass', 0.1);
      } else {
        playTone(220, 85, 0.38, 'sawtooth', 0.15);
        playNoise(0.28, 600, 'lowpass', 0.12);
      }
    },

    hookBreak(type = 'freeze') {
      if (type === 'freeze') {
        playNoise(0.32, 3800, 'highpass', 0.22);
        playTone(1450, 260, 0.28, 'sawtooth', 0.15);
        playTone(920, 140, 0.34, 'triangle', 0.14, 0.05);
      } else {
        playNoise(0.4, 900, 'bandpass', 0.22);
        playTone(310, 60, 0.42, 'sawtooth', 0.18);
        playTone(160, 48, 0.38, 'square', 0.12, 0.06);
      }
    },

    qteSuccess() {
      playTone(440, 554, 0.12, 'triangle', 0.15, 0);
      playTone(554, 659, 0.14, 'triangle', 0.15, 0.08);
      playTone(659, 880, 0.24, 'sine', 0.17, 0.16);
    },

    qteFail() {
      playTone(220, 155, 0.2, 'sawtooth', 0.16, 0);
      playTone(155, 95, 0.3, 'sawtooth', 0.16, 0.14);
    },

    upgradeBuy() {
      playTone(330, 440, 0.11, 'sine', 0.14, 0);
      playTone(440, 660, 0.16, 'triangle', 0.15, 0.08);
      playTone(660, 880, 0.2, 'sine', 0.14, 0.16);
    },

    shipBuildStage() {
      playTone(261, 329, 0.15, 'triangle', 0.15, 0);
      playTone(329, 392, 0.15, 'triangle', 0.15, 0.1);
      playTone(392, 523, 0.22, 'sine', 0.17, 0.2);
      playTone(523, 784, 0.35, 'sine', 0.18, 0.32);
    },

    mineExplosion(type = 'plasma') {
      if (type === 'emp') {
        // Electric EMP discharge + descending power-drain hum
        playNoise(0.28, 2200, 'bandpass', 0.2, 0);
        playTone(980, 110, 0.45, 'sawtooth', 0.16, 0);
        playTone(620, 68, 0.5, 'square', 0.11, 0.04);
      } else {
        // Heavy unstable plasma detonation
        playNoise(0.45, 520, 'lowpass', 0.28, 0);
        playTone(170, 34, 0.48, 'sawtooth', 0.22, 0);
        playTone(320, 75, 0.28, 'triangle', 0.15, 0.03);
      }
    },

    shieldAbsorb() {
      playTone(520, 880, 0.18, 'sine', 0.16, 0);
      playTone(880, 1320, 0.26, 'triangle', 0.14, 0.07);
      playNoise(0.12, 3200, 'highpass', 0.08, 0.02);
    },

    metallicRicochet() {
      // Sharp metallic deflection clang when hitting an encrusted asteroid without Drill Bit
      playTone(1380, 680, 0.13, 'triangle', 0.16, 0);
      playTone(2140, 1460, 0.09, 'sine', 0.10, 0.012);
      playNoise(0.065, 3600, 'highpass', 0.11, 0);
    },

    geodeShatter(instantGrab = false) {
      // Heavy rock fracture crunch + crystalline core reveal shimmer
      playNoise(0.22, 720, 'bandpass', 0.22, 0);
      playNoise(0.14, 2400, 'highpass', 0.12, 0.03);
      playTone(155, 58, 0.24, 'sawtooth', 0.17, 0);
      playTone(520, 780, 0.16, 'triangle', 0.13, 0.06);
      if (instantGrab) {
        playTone(780, 1175, 0.20, 'sine', 0.14, 0.11);
        playTone(1175, 1568, 0.22, 'sine', 0.11, 0.16);
      }
    },

    sonarPing(level = 1) {
      // Crisp sci-fi cyan sonar ping + subtle deep echo
      const base = level >= 3 ? 1240 : (level === 2 ? 1140 : 1040);
      playTone(base, base * 0.96, 0.30, 'sine', 0.13, 0);
      playTone(base * 1.5, base * 1.44, 0.16, 'triangle', 0.055, 0.015);
      playTone(base * 0.96, base * 0.92, 0.24, 'sine', 0.055, 0.17);
    },

    geyserWarn() {
      // Low subterranean tremor & pressure hiss before tidal geyser eruption
      playTone(92, 130, 0.34, 'triangle', 0.08, 0);
      playNoise(0.28, 650, 'bandpass', 0.06, 0.04);
    },

    geyserErupt() {
      // Upward plasma/gas geyser roar
      playNoise(0.55, 1150, 'bandpass', 0.17, 0);
      playTone(130, 420, 0.42, 'sawtooth', 0.11, 0);
      playTone(340, 680, 0.28, 'triangle', 0.08, 0.08);
    },

    warpJump() {
      // Rising hyper-engine charge + hyperspace swoosh + arrival chime
      playTone(90, 420, 1.35, 'sawtooth', 0.11, 0);
      playTone(140, 760, 1.55, 'triangle', 0.12, 0.15);
      playNoise(1.4, 900, 'bandpass', 0.09, 0.45);
      playTone(440, 1280, 0.65, 'sine', 0.14, 1.25);
      playNoise(0.55, 2400, 'highpass', 0.14, 1.65);
      // Arrival harmonic chord
      playTone(523, 523, 0.45, 'sine', 0.12, 2.05);
      playTone(659, 659, 0.45, 'sine', 0.11, 2.12);
      playTone(784, 1046, 0.55, 'triangle', 0.12, 2.20);
    },

    rareEventPing() {
      // High-tech sonar/radar rare anomaly alert
      playTone(880, 1320, 0.12, 'sine', 0.13, 0);
      playTone(1320, 1760, 0.16, 'triangle', 0.12, 0.11);
      playTone(1760, 1760, 0.22, 'sine', 0.09, 0.24);
    },

    radioSignal(clarity = 0.5) {
      // Atmospheric radio static burst + carrier squelch (less static at higher clarity)
      const staticVol = Math.max(0.03, (1 - clarity) * 0.16 + 0.03);
      playNoise(0.28, 1900, 'bandpass', staticVol, 0);
      playTone(1040, 1040, 0.06, 'sine', 0.07, 0.02);
      playTone(780, 780, 0.08, 'sine', 0.06, 0.12);
      if (clarity < 0.7) {
        playNoise(0.16, 2600, 'highpass', staticVol * 0.8, 0.24);
      }
    },

    badgeUnlock() {
      // Celebratory achievement fanfare
      playTone(523, 523, 0.10, 'triangle', 0.14, 0);
      playTone(659, 659, 0.10, 'triangle', 0.14, 0.09);
      playTone(784, 784, 0.12, 'triangle', 0.14, 0.18);
      playTone(1046, 1175, 0.30, 'sine', 0.16, 0.28);
    },

    terminalTick(speaker = 'arthur') {
      // Very quiet, non-intrusive synthetic radio/key tick during cutscene typewriter
      if (speaker === 'pilot') {
        playTone(340, 290, 0.022, 'triangle', 0.018);
      } else if (speaker === 'base') {
        playTone(760, 740, 0.024, 'sine', 0.020);
      } else {
        playTone(620, 580, 0.020, 'sine', 0.016);
      }
    },

    terminalSignal(kind = 'open') {
      if (kind === 'glitch') {
        playNoise(0.32, 2100, 'bandpass', 0.09, 0);
        playTone(420, 180, 0.14, 'sawtooth', 0.04, 0.04);
        playTone(880, 880, 0.06, 'sine', 0.04, 0.36);
      } else if (kind === 'warp') {
        playTone(110, 520, 1.4, 'triangle', 0.08, 0);
        playNoise(1.2, 1100, 'bandpass', 0.05, 0.25);
        playTone(523, 784, 0.45, 'sine', 0.08, 1.85);
      } else if (kind === 'base') {
        playTone(880, 880, 0.07, 'sine', 0.06, 0);
        playTone(1175, 1175, 0.12, 'sine', 0.06, 0.09);
      } else if (kind === 'pilot') {
        playTone(520, 440, 0.04, 'sine', 0.035, 0);
      } else if (kind === 'arthur') {
        playTone(740, 820, 0.04, 'sine', 0.032, 0);
      } else {
        playNoise(0.14, 1800, 'bandpass', 0.045, 0);
        playTone(680, 880, 0.07, 'sine', 0.045, 0.03);
      }
    },

    uiClick() {
      playTone(620, 480, 0.05, 'sine', 0.07);
    }
  };
})();

// Homebound: Orbital Salvager — 2.8s Hyper-Warp Transition Canvas Animation

window.WarpSequence = (() => {
  let rafId = null;

  const TARGET_VISUALS = {
    cryopyre: {
      title: '2. GEZEGEN: CRYO-PYRE',
      subtitle: 'Buzul Yörünge & Magma Çekirdeğine Yaklaşılıyor...',
      topColor: '#38bdf8',
      botColor: '#f97316',
      glow: '#38bdf8'
    },
    aegis7: {
      title: '3. GEZEGEN: AEGIS-7',
      subtitle: 'Savaş Enkazı & Mayın Tarlası Yörüngesine Giriliyor...',
      topColor: '#facc15',
      botColor: '#334155',
      glow: '#facc15'
    },
    umbra9: {
      title: '4. GEZEGEN: UMBRA-9',
      subtitle: 'Gölge Fırtınası & Karanlık Sektöre Giriliyor...',
      topColor: '#818cf8',
      botColor: '#0f172a',
      glow: '#818cf8'
    },
    home: {
      title: 'EVE DÖNÜŞ — DÜNYA YÖRÜNGESİ',
      subtitle: 'Hiper-Sıçrama Tamamlandı! Eve Hoş Geldin...',
      topColor: '#38bdf8',
      botColor: '#10b981',
      glow: '#4ade80'
    },
    aethel: {
      title: '1. GEZEGEN: AETHEL',
      subtitle: 'Terk Edilmiş Maden Kolonisine Dönülüyor...',
      topColor: '#c084fc',
      botColor: '#3b0764',
      glow: '#a855f7'
    }
  };

  function drawShipSilhouette(ctx, shipId, cx, cy, scale, thrustPower) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Thruster flame plume
    const flameLen = 28 + thrustPower * 125 + Math.random() * 18;
    const grad = ctx.createLinearGradient(0, 0, -flameLen, 0);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.35, shipId === 'mk4' ? '#34d399' : (shipId === 'mk3' ? '#2dd4bf' : '#38bdf8'));
    grad.addColorStop(0.75, shipId === 'mk4' ? '#818cf8' : (shipId === 'mk3' ? '#facc15' : '#a855f7'));
    grad.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = grad;

    if (shipId === 'mk1') {
      ctx.beginPath();
      ctx.moveTo(-26, -10);
      ctx.lineTo(-26 - flameLen, 0);
      ctx.lineTo(-26, 10);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#94b8d8';
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-26, -16);
      ctx.quadraticCurveTo(18, -22, 46, 0);
      ctx.quadraticCurveTo(18, 22, -26, 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.ellipse(22, 0, 10, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (shipId === 'mk2') {
      ctx.beginPath();
      ctx.moveTo(-34, -18); ctx.lineTo(-34 - flameLen * 0.9, -14); ctx.lineTo(-34, -10);
      ctx.moveTo(-34, 18); ctx.lineTo(-34 - flameLen * 0.9, 14); ctx.lineTo(-34, 10);
      ctx.moveTo(-30, -8); ctx.lineTo(-30 - flameLen * 1.15, 0); ctx.lineTo(-30, 8);
      ctx.fill();

      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-34, -14);
      ctx.lineTo(10, -28);
      ctx.lineTo(62, 0);
      ctx.lineTo(10, 28);
      ctx.lineTo(-34, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(22, -7); ctx.lineTo(48, 0); ctx.lineTo(22, 7); ctx.closePath();
      ctx.fill();
    } else {
      // Mk.III Hyper-Jump Ship
      ctx.beginPath();
      ctx.moveTo(-36, -24); ctx.lineTo(-36 - flameLen, -20); ctx.lineTo(-36, -16);
      ctx.moveTo(-36, 24); ctx.lineTo(-36 - flameLen, 20); ctx.lineTo(-36, 16);
      ctx.moveTo(-34, -10); ctx.lineTo(-34 - flameLen * 1.3, 0); ctx.lineTo(-34, 10);
      ctx.fill();

      // Hyper ring
      ctx.strokeStyle = '#2dd4bf';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(-6, 0, 12, 34, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-36, -14);
      ctx.lineTo(14, -30);
      ctx.lineTo(74, 0);
      ctx.lineTo(14, 30);
      ctx.lineTo(-36, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#2dd4bf';
      ctx.beginPath();
      ctx.moveTo(28, -8); ctx.lineTo(58, 0); ctx.lineTo(28, 8); ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  function play({ shipId = 'mk1', targetId = 'cryopyre', onComplete }) {
    const overlay = document.getElementById('warpOverlay');
    const canvas = document.getElementById('warpCanvas');
    const titleEl = document.getElementById('warpTitle');
    const subEl = document.getElementById('warpSubtitle');
    if (!overlay || !canvas) {
      if (onComplete) onComplete();
      return;
    }

    const cfg = TARGET_VISUALS[targetId] || TARGET_VISUALS.cryopyre;
    if (window.I18n) {
      if (targetId === 'home') {
        titleEl.textContent = window.I18n.t('warp_home_title');
        subEl.textContent = window.I18n.t('warp_home_sub');
      } else {
        const p = window.GameData && window.GameData.PLANETS[targetId];
        titleEl.textContent = p
          ? window.I18n.t('warp_planet_title', { index: p.index, name: window.I18n.upper(p.name) })
          : cfg.title;
        subEl.textContent = window.I18n.t('warp_planet_sub');
      }
    } else {
      titleEl.textContent = cfg.title;
      subEl.textContent = cfg.subtitle;
    }
    overlay.classList.remove('hidden');

    const W = Math.max(640, window.innerWidth);
    const H = Math.max(420, window.innerHeight);
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    // Generate radial warp stars
    const starCount = 190;
    const stars = [];
    for (let i = 0; i < starCount; i++) {
      stars.push({
        angle: Math.random() * Math.PI * 2,
        dist: 12 + Math.random() * Math.max(W, H) * 0.65,
        speed: 140 + Math.random() * 480,
        color: i % 5 === 0 ? cfg.glow : (i % 7 === 0 ? '#c084fc' : '#e2e8f0'),
        width: 1 + Math.random() * 1.8
      });
    }

    window.SoundFX.warpJump();

    const DURATION = 2.8;
    const start = performance.now();
    let prev = start;

    function frame(now) {
      const elapsed = (now - start) / 1000;
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const t = Math.min(1, elapsed / DURATION);

      // Deep space clear
      ctx.fillStyle = '#030612';
      ctx.fillRect(0, 0, W, H);

      const cx = W / 2;
      const cy = H / 2;

      // Warp speed envelope: ramps up 0..0.3, peaks 0.3..0.72, decelerates 0.72..1.0
      let warpFactor = 0;
      if (t < 0.28) warpFactor = t / 0.28;
      else if (t < 0.72) warpFactor = 1.0;
      else warpFactor = Math.max(0.08, 1 - (t - 0.72) / 0.28);

      // Draw stretched warp star lines radiating outward from center
      for (const s of stars) {
        s.dist += s.speed * (0.25 + warpFactor * 3.4) * dt;
        const maxR = Math.hypot(W, H) * 0.7;
        if (s.dist > maxR) {
          s.dist = 8 + Math.random() * 45;
          s.angle = Math.random() * Math.PI * 2;
        }
        const streakLen = 4 + warpFactor * 88 * (s.speed / 420);
        const x1 = cx + Math.cos(s.angle) * s.dist;
        const y1 = cy + Math.sin(s.angle) * s.dist;
        const x2 = cx + Math.cos(s.angle) * Math.max(4, s.dist - streakLen);
        const y2 = cy + Math.sin(s.angle) * Math.max(4, s.dist - streakLen);

        ctx.strokeStyle = s.color;
        ctx.globalAlpha = Math.min(1, 0.35 + warpFactor * 0.65);
        ctx.lineWidth = s.width * (0.8 + warpFactor * 0.6);
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Warp tunnel glow rings during peak
      if (t > 0.22 && t < 0.78) {
        const ringAlpha = Math.sin(((t - 0.22) / 0.56) * Math.PI) * 0.28;
        ctx.strokeStyle = cfg.glow;
        ctx.globalAlpha = ringAlpha;
        ctx.lineWidth = 3;
        for (let r = 0; r < 3; r++) {
          const rad = ((elapsed * 420 + r * 190) % (Math.max(W, H) * 0.65)) + 30;
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      // Phase 1 & 2: Ship ignites engines and accelerates across center
      if (t < 0.74) {
        const shipProgress = t < 0.25 ? 0 : Math.pow((t - 0.25) / 0.49, 2.2);
        const shipX = W * 0.34 + shipProgress * (W * 0.78);
        const shakeY = (Math.random() - 0.5) * (2 + warpFactor * 5);
        drawShipSilhouette(ctx, shipId, shipX, cy + shakeY, 1.35 + warpFactor * 0.2, warpFactor);
      }

      // Phase 3: Destination planet zooms into view!
      if (t > 0.62) {
        const pProg = Math.min(1, (t - 0.62) / 0.34);
        const ease = 1 - Math.pow(1 - pProg, 3);
        const radius = 14 + ease * Math.min(W, H) * 0.20;

        // Atmospheric halo
        const halo = ctx.createRadialGradient(cx, cy, radius * 0.7, cx, cy, radius * 1.65);
        halo.addColorStop(0, cfg.glow + '66');
        halo.addColorStop(1, cfg.glow + '00');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(cx, cy, radius * 1.65, 0, Math.PI * 2);
        ctx.fill();

        const pGrad = ctx.createLinearGradient(cx, cy - radius, cx, cy + radius);
        pGrad.addColorStop(0, cfg.topColor);
        pGrad.addColorStop(1, cfg.botColor);
        ctx.fillStyle = pGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#ffffff';
        ctx.globalAlpha = 0.4;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Brief white warp arrival flash around t = 0.66
      if (t > 0.60 && t < 0.76) {
        const flash = Math.sin(((t - 0.60) / 0.16) * Math.PI) * 0.55;
        ctx.fillStyle = `rgba(224, 242, 254, ${flash.toFixed(3)})`;
        ctx.fillRect(0, 0, W, H);
      }

      if (elapsed < DURATION) {
        rafId = requestAnimationFrame(frame);
      } else {
        cancelAnimationFrame(rafId);
        overlay.classList.add('hidden');
        if (onComplete) onComplete();
      }
    }

    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(frame);
  }

  return { play };
})();

// Homebound: Orbital Salvager — Industrial CAD Blueprint SVG Ships (Mk.I, Mk.II, Mk.III) & Tactical Star Map

window.ShipBlueprints = (() => {
  function blueprintFrame(accent, codeLabel, dimLabel) {
    return `
      <!-- Fine CAD Blueprint Grid & Drafting Guides -->
      <g stroke="${accent}" stroke-opacity="0.11" stroke-width="0.8">
        <line x1="16" y1="30" x2="344" y2="30"/><line x1="16" y1="67" x2="344" y2="67"/>
        <line x1="16" y1="105" x2="344" y2="105"/><line x1="16" y1="143" x2="344" y2="143"/>
        <line x1="16" y1="180" x2="344" y2="180"/>
        <line x1="60" y1="14" x2="60" y2="192"/><line x1="120" y1="14" x2="120" y2="192"/>
        <line x1="180" y1="14" x2="180" y2="192"/><line x1="240" y1="14" x2="240" y2="192"/>
        <line x1="300" y1="14" x2="300" y2="192"/>
      </g>
      <!-- Corner Drafting Brackets -->
      <g stroke="${accent}" stroke-opacity="0.48" stroke-width="1.4" fill="none">
        <polyline points="10,22 10,10 22,10"/>
        <polyline points="338,10 350,10 350,22"/>
        <polyline points="10,188 10,200 22,200"/>
        <polyline points="338,200 350,200 350,188"/>
      </g>
      <!-- Center Axis & Dimension Callout -->
      <line x1="24" y1="105" x2="336" y2="105" stroke="${accent}" stroke-opacity="0.24" stroke-width="0.9" stroke-dasharray="10 5 2 5"/>
      <text x="16" y="22" fill="rgba(138,151,170,0.72)" font-size="8.5" font-family="JetBrains Mono, monospace" letter-spacing="1">${codeLabel}</text>
      <text x="344" y="22" text-anchor="end" fill="${accent}" fill-opacity="0.72" font-size="8.5" font-family="JetBrains Mono, monospace">${dimLabel}</text>
    `;
  }

  function renderShipSVG(shipId, builtStages) {
    if (shipId === 'mk1') {
      const hasHull = builtStages.includes('mk1_hull');
      const hasNav = builtStages.includes('mk1_nav');
      const hasThruster = builtStages.includes('mk1_thruster');
      const doneCount = [hasHull, hasNav, hasThruster].filter(Boolean).length;

      return `
        <svg viewBox="0 0 360 210" class="ship-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Kaçış Kapsülü Mk.I Teknik Plan">
          <defs>
            <linearGradient id="mk1HullGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#94a3b8"/>
              <stop offset="50%" stop-color="#475569"/>
              <stop offset="100%" stop-color="#1e2530"/>
            </linearGradient>
            <radialGradient id="mk1CoreGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#ccfbf1"/>
              <stop offset="55%" stop-color="#2dd4bf"/>
              <stop offset="100%" stop-color="#115e59" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="mk1Flame" x1="1" y1="0.5" x2="0" y2="0.5">
              <stop offset="0%" stop-color="#fef3c7"/>
              <stop offset="45%" stop-color="#f59e0b"/>
              <stop offset="100%" stop-color="#ef4444" stop-opacity="0"/>
            </linearGradient>
          </defs>

          ${blueprintFrame('#2dd4bf', window.I18n ? window.I18n.t('cad_mk1') : 'CAD-01 // KAÇIŞ KAPSÜLÜ', 'L:14.2M')}

          <!-- Stage 3: Thruster & Stabilizer Fins -->
          <g class="ship-part ${hasThruster ? 'built' : 'blueprint'}">
            ${hasThruster ? `
              <polygon points="74,93 18,105 74,117" fill="url(#mk1Flame)" class="thruster-flame"/>
              <polygon points="74,99 36,105 74,111" fill="#fef3c7" fill-opacity="0.7" class="thruster-flame"/>
            ` : ''}
            <path d="M100,82 L74,74 L68,105 L74,136 L100,128 Z"
              fill="${hasThruster ? '#1e2530' : 'none'}"
              stroke="${hasThruster ? '#f59e0b' : 'rgba(138,151,170,0.42)'}"
              stroke-width="1.8" stroke-dasharray="${hasThruster ? 'none' : '5 4'}"/>
            <path d="M122,74 L92,48 L128,63 Z"
              fill="${hasThruster ? '#2c3646' : 'none'}"
              stroke="${hasThruster ? '#cbd5e1' : 'rgba(138,151,170,0.35)'}"
              stroke-width="1.6" stroke-dasharray="${hasThruster ? 'none' : '4 4'}"/>
            <path d="M122,136 L92,162 L128,147 Z"
              fill="${hasThruster ? '#2c3646' : 'none'}"
              stroke="${hasThruster ? '#cbd5e1' : 'rgba(138,151,170,0.35)'}"
              stroke-width="1.6" stroke-dasharray="${hasThruster ? 'none' : '4 4'}"/>
            <line x1="78" y1="86" x2="78" y2="124" stroke="${hasThruster ? '#f59e0b' : 'rgba(138,151,170,0.28)'}" stroke-width="1.4"/>
          </g>

          <!-- Stage 1: Armored Hull & Canopy -->
          <g class="ship-part ${hasHull ? 'built' : 'blueprint'}">
            <path d="M100,72 L182,63 L268,92 L286,105 L268,118 L182,147 L100,138 L94,105 Z"
              fill="${hasHull ? 'url(#mk1HullGrad)' : 'rgba(21,26,35,0.32)'}"
              stroke="${hasHull ? '#e5eaf0' : 'rgba(138,151,170,0.5)'}"
              stroke-width="2" stroke-dasharray="${hasHull ? 'none' : '6 4'}"/>
            <!-- Armored panel ribs -->
            <line x1="140" y1="68" x2="140" y2="142" stroke="${hasHull ? 'rgba(10,12,16,0.65)' : 'rgba(138,151,170,0.24)'}" stroke-width="1.5"/>
            <line x1="192" y1="66" x2="192" y2="144" stroke="${hasHull ? 'rgba(10,12,16,0.65)' : 'rgba(138,151,170,0.24)'}" stroke-width="1.5"/>
            <!-- Tactical Canopy -->
            <path d="M214,88 L254,97 L262,105 L254,113 L214,122 L222,105 Z"
              fill="${hasHull ? '#0f2d32' : 'none'}"
              stroke="${hasHull ? '#2dd4bf' : 'rgba(45,212,191,0.4)'}" stroke-width="1.6"/>
          </g>

          <!-- Stage 2: Orbital Navigation Core -->
          <g class="ship-part ${hasNav ? 'built' : 'blueprint'}">
            ${hasNav ? `<circle cx="166" cy="105" r="24" fill="url(#mk1CoreGlow)"/>` : ''}
            <polygon points="166,89 180,105 166,121 152,105"
              fill="${hasNav ? '#134e4a' : 'none'}"
              stroke="${hasNav ? '#2dd4bf' : 'rgba(45,212,191,0.48)'}"
              stroke-width="1.8" stroke-dasharray="${hasNav ? 'none' : '4 3'}"/>
            <circle cx="166" cy="105" r="4.5" fill="${hasNav ? '#ccfbf1' : 'rgba(45,212,191,0.35)'}"/>
            <line x1="286" y1="105" x2="314" y2="105" stroke="${hasNav ? '#2dd4bf' : 'rgba(45,212,191,0.32)'}" stroke-width="1.5"/>
          </g>

          <text x="16" y="196" fill="rgba(138,151,170,0.8)" font-size="9.5" font-family="JetBrains Mono, monospace">${window.I18n ? window.I18n.t('plan_mk1', { done: doneCount }) : `PLAN: KAÇIŞ KAPSÜLÜ MK.I // ${doneCount}/3 MODÜL`}</text>
        </svg>
      `;
    }

    if (shipId === 'mk2') {
      const hasArmor = builtStages.includes('mk2_armor');
      const hasNav = builtStages.includes('mk2_nav');
      const hasFusion = builtStages.includes('mk2_fusion');
      const doneCount = [hasArmor, hasNav, hasFusion].filter(Boolean).length;

      return `
        <svg viewBox="0 0 360 210" class="ship-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Yıldızlararası Mekik Mk.II Teknik Plan">
          <defs>
            <linearGradient id="mk2HullGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#64748b"/>
              <stop offset="50%" stop-color="#334155"/>
              <stop offset="100%" stop-color="#141923"/>
            </linearGradient>
            <linearGradient id="mk2AmberTrim" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#f59e0b"/>
              <stop offset="100%" stop-color="#fbbf24"/>
            </linearGradient>
            <radialGradient id="mk2FusionGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#fef3c7"/>
              <stop offset="45%" stop-color="#2dd4bf"/>
              <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="mk2WarpBeam" x1="1" y1="0.5" x2="0" y2="0.5">
              <stop offset="0%" stop-color="#e0f2fe"/>
              <stop offset="40%" stop-color="#2dd4bf"/>
              <stop offset="75%" stop-color="#f59e0b"/>
              <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
            </linearGradient>
          </defs>

          ${blueprintFrame('#f59e0b', window.I18n ? window.I18n.t('cad_mk2') : 'CAD-02 // YILDIZLARARASI MEKİK', 'L:26.8M')}

          <!-- Stage 3: Twin Nacelles & Dual-Climate Thrusters -->
          <g class="ship-part ${hasFusion ? 'built' : 'blueprint'}">
            ${hasFusion ? `
              <polygon points="74,56 14,51 74,63" fill="url(#mk2WarpBeam)" class="thruster-flame"/>
              <polygon points="74,147 14,159 74,154" fill="url(#mk2WarpBeam)" class="thruster-flame"/>
              <polygon points="78,94 10,105 78,116" fill="url(#mk2WarpBeam)" class="thruster-flame"/>
            ` : ''}
            <polygon points="74,49 166,49 174,57 166,64 74,64"
              fill="${hasFusion ? '#171d27' : 'none'}" stroke="${hasFusion ? '#2dd4bf' : 'rgba(45,212,191,0.4)'}"
              stroke-width="1.8" stroke-dasharray="${hasFusion ? 'none' : '5 4'}"/>
            <polygon points="74,146 166,146 174,153 166,161 74,161"
              fill="${hasFusion ? '#171d27' : 'none'}" stroke="${hasFusion ? '#2dd4bf' : 'rgba(45,212,191,0.4)'}"
              stroke-width="1.8" stroke-dasharray="${hasFusion ? 'none' : '5 4'}"/>
            <line x1="122" y1="64" x2="138" y2="82" stroke="${hasFusion ? '#94a3b8' : 'rgba(138,151,170,0.4)'}" stroke-width="3.5"/>
            <line x1="122" y1="146" x2="138" y2="128" stroke="${hasFusion ? '#94a3b8' : 'rgba(138,151,170,0.4)'}" stroke-width="3.5"/>
          </g>

          <!-- Stage 1: Thermal Armored Hull & Swept Wings -->
          <g class="ship-part ${hasArmor ? 'built' : 'blueprint'}">
            <path d="M84,84 L160,64 L256,82 L318,105 L256,128 L160,146 L84,126 L74,105 Z"
              fill="${hasArmor ? 'url(#mk2HullGrad)' : 'rgba(21,26,35,0.28)'}"
              stroke="${hasArmor ? 'url(#mk2AmberTrim)' : 'rgba(245,158,11,0.45)'}"
              stroke-width="2.1" stroke-dasharray="${hasArmor ? 'none' : '6 4'}"/>
            <path d="M128,74 L176,34 L224,78 Z"
              fill="${hasArmor ? '#232b38' : 'none'}" stroke="${hasArmor ? '#f59e0b' : 'rgba(245,158,11,0.38)'}"
              stroke-width="1.6" stroke-dasharray="${hasArmor ? 'none' : '5 4'}"/>
            <path d="M128,136 L176,176 L224,132 Z"
              fill="${hasArmor ? '#232b38' : 'none'}" stroke="${hasArmor ? '#f59e0b' : 'rgba(245,158,11,0.38)'}"
              stroke-width="1.6" stroke-dasharray="${hasArmor ? 'none' : '5 4'}"/>
            <line x1="156" y1="68" x2="156" y2="142" stroke="rgba(10,12,16,0.55)" stroke-width="1.4"/>
            <line x1="214" y1="76" x2="214" y2="134" stroke="rgba(10,12,16,0.55)" stroke-width="1.4"/>
          </g>

          <!-- Stage 2: Cryo Route Bridge & Sensor Lance -->
          <g class="ship-part ${hasNav ? 'built' : 'blueprint'}">
            <path d="M232,92 L286,101 L286,109 L232,118 L242,105 Z"
              fill="${hasNav ? '#113c40' : 'none'}"
              stroke="${hasNav ? '#2dd4bf' : 'rgba(45,212,191,0.5)'}" stroke-width="1.8"/>
            <line x1="316" y1="105" x2="342" y2="105" stroke="${hasNav ? '#2dd4bf' : 'rgba(45,212,191,0.4)'}" stroke-width="1.8"/>
            <circle cx="342" cy="105" r="2.8" fill="${hasNav ? '#2dd4bf' : 'none'}" stroke="#2dd4bf" stroke-width="1.2"/>
          </g>

          <!-- Central Fusion Core -->
          <g class="ship-part ${hasFusion ? 'built' : 'blueprint'}">
            ${hasFusion ? `<circle cx="174" cy="105" r="22" fill="url(#mk2FusionGlow)"/>` : ''}
            <polygon points="174,91 186,98 186,112 174,119 162,112 162,98"
              fill="${hasFusion ? '#0f2d32' : 'none'}" stroke="${hasFusion ? '#f59e0b' : 'rgba(245,158,11,0.45)'}"
              stroke-width="2" stroke-dasharray="${hasFusion ? 'none' : '4 3'}"/>
          </g>

          <text x="16" y="196" fill="rgba(138,151,170,0.8)" font-size="9.5" font-family="JetBrains Mono, monospace">${window.I18n ? window.I18n.t('plan_mk2', { done: doneCount }) : `PLAN: YILDIZLARARASI MEKİK MK.II // ${doneCount}/3 MODÜL`}</text>
        </svg>
      `;
    }

    if (shipId === 'mk4') {
      // Mk.IV — Interstellar Return Home Hyper-Jump Vessel (3 stages: mk4_hull, mk4_core, mk4_hyperdrive)
      const hasHull = builtStages.includes('mk4_hull');
      const hasCore = builtStages.includes('mk4_core');
      const hasHyper = builtStages.includes('mk4_hyperdrive');
      const doneCount = [hasHull, hasCore, hasHyper].filter(Boolean).length;

      return `
        <svg viewBox="0 0 360 210" class="ship-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hiper-Sıçrama Gemisi Mk.IV Teknik Plan">
          <defs>
            <linearGradient id="mk4HullGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#c7d2fe"/>
              <stop offset="45%" stop-color="#4338ca"/>
              <stop offset="100%" stop-color="#0f1224"/>
            </linearGradient>
            <linearGradient id="mk4Trim" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#818cf8"/>
              <stop offset="50%" stop-color="#2dd4bf"/>
              <stop offset="100%" stop-color="#fbbf24"/>
            </linearGradient>
            <radialGradient id="mk4CoreGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#ffffff"/>
              <stop offset="35%" stop-color="#34d399"/>
              <stop offset="70%" stop-color="#818cf8"/>
              <stop offset="100%" stop-color="#818cf8" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="mk4Flame" x1="1" y1="0.5" x2="0" y2="0.5">
              <stop offset="0%" stop-color="#ffffff"/>
              <stop offset="32%" stop-color="#34d399"/>
              <stop offset="68%" stop-color="#818cf8"/>
              <stop offset="100%" stop-color="#6366f1" stop-opacity="0"/>
            </linearGradient>
          </defs>

          ${blueprintFrame('#818cf8', window.I18n ? window.I18n.t('cad_mk4') : 'CAD-04 // HİPER-SIÇRAMA GEMİSİ', 'L:58.4M')}

          <!-- Stage 3: Twin Interstellar Hyper-Jump Rings & Tri-Thrusters -->
          <g class="ship-part ${hasHyper ? 'built' : 'blueprint'}">
            ${hasHyper ? `
              <polygon points="68,88 2,105 68,122" fill="url(#mk4Flame)" class="thruster-flame"/>
              <polygon points="84,42 12,38 84,56" fill="url(#mk4Flame)" class="thruster-flame"/>
              <polygon points="84,154 12,172 84,168" fill="url(#mk4Flame)" class="thruster-flame"/>
            ` : ''}
            <ellipse cx="136" cy="105" rx="24" ry="80" fill="none"
              stroke="${hasHyper ? '#818cf8' : 'rgba(129,140,248,0.36)'}"
              stroke-width="${hasHyper ? '4.2' : '2'}" stroke-dasharray="${hasHyper ? 'none' : '7 5'}"/>
            <ellipse cx="154" cy="105" rx="18" ry="68" fill="none"
              stroke="${hasHyper ? '#2dd4bf' : 'rgba(45,212,191,0.34)'}"
              stroke-width="${hasHyper ? '2.6' : '1.5'}" stroke-dasharray="${hasHyper ? 'none' : '5 5'}"/>
            <polygon points="80,38 206,38 218,47 206,56 80,56"
              fill="${hasHyper ? '#101426' : 'none'}" stroke="${hasHyper ? '#34d399' : 'rgba(52,211,153,0.4)'}"
              stroke-width="1.8" stroke-dasharray="${hasHyper ? 'none' : '5 4'}"/>
            <polygon points="80,154 206,154 218,163 206,172 80,172"
              fill="${hasHyper ? '#101426' : 'none'}" stroke="${hasHyper ? '#34d399' : 'rgba(52,211,153,0.4)'}"
              stroke-width="1.8" stroke-dasharray="${hasHyper ? 'none' : '5 4'}"/>
          </g>

          <!-- Stage 1: Shadow-Armored Hyper Hull & Delta Wings -->
          <g class="ship-part ${hasHull ? 'built' : 'blueprint'}">
            <path d="M68,86 L154,60 L276,72 L346,105 L276,138 L154,150 L68,124 L58,105 Z"
              fill="${hasHull ? 'url(#mk4HullGrad)' : 'rgba(21,26,35,0.28)'}"
              stroke="${hasHull ? 'url(#mk4Trim)' : 'rgba(129,140,248,0.45)'}"
              stroke-width="2.3" stroke-dasharray="${hasHull ? 'none' : '6 4'}"/>
            <path d="M132,68 L208,18 L272,74 Z"
              fill="${hasHull ? '#171b33' : 'none'}" stroke="${hasHull ? '#818cf8' : 'rgba(129,140,248,0.38)'}"
              stroke-width="1.8" stroke-dasharray="${hasHull ? 'none' : '5 4'}"/>
            <path d="M132,142 L208,192 L272,136 Z"
              fill="${hasHull ? '#171b33' : 'none'}" stroke="${hasHull ? '#818cf8' : 'rgba(129,140,248,0.38)'}"
              stroke-width="1.8" stroke-dasharray="${hasHull ? 'none' : '5 4'}"/>
            <path d="M254,90 L320,100 L320,110 L254,120 L268,105 Z"
              fill="${hasHull ? '#0f2d32' : 'none'}"
              stroke="${hasHull ? '#2dd4bf' : 'rgba(45,212,191,0.45)'}" stroke-width="1.7"/>
          </g>

          <!-- Stage 2: Plasma Fusion Core -->
          <g class="ship-part ${hasCore ? 'built' : 'blueprint'}">
            ${hasCore ? `<circle cx="198" cy="105" r="32" fill="url(#mk4CoreGlow)"/>` : ''}
            <polygon points="198,84 216,95 216,115 198,126 180,115 180,95"
              fill="${hasCore ? '#0a2926' : 'none'}" stroke="${hasCore ? '#34d399' : 'rgba(52,211,153,0.5)'}"
              stroke-width="2.2" stroke-dasharray="${hasCore ? 'none' : '4 3'}"/>
            <circle cx="198" cy="105" r="7" fill="${hasCore ? '#ffffff' : 'rgba(52,211,153,0.4)'}"/>
            <line x1="216" y1="105" x2="254" y2="105" stroke="${hasCore ? '#34d399' : 'rgba(52,211,153,0.35)'}" stroke-width="2"/>
          </g>

          <text x="16" y="196" fill="rgba(138,151,170,0.8)" font-size="9.5" font-family="JetBrains Mono, monospace">${window.I18n ? window.I18n.t('plan_mk4', { done: doneCount }) : `PLAN: HİPER-SIÇRAMA GEMİSİ MK.IV // ${doneCount}/3 MODÜL`}</text>
        </svg>
      `;
    }

    // Mk.III — Derin Sektör Kruvazörü (4 stages)
    const hasHull = builtStages.includes('mk3_hull');
    const hasNav = builtStages.includes('mk3_nav');
    const hasReactor = builtStages.includes('mk3_reactor');
    const hasWarp = builtStages.includes('mk3_warp');
    const doneCount = [hasHull, hasNav, hasReactor, hasWarp].filter(Boolean).length;

    return `
      <svg viewBox="0 0 360 210" class="ship-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hiper-Sıçrama Gemisi Mk.III Teknik Plan">
        <defs>
          <linearGradient id="mk3HullGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#cbd5e1"/>
            <stop offset="48%" stop-color="#475569"/>
            <stop offset="100%" stop-color="#141923"/>
          </linearGradient>
          <linearGradient id="mk3Trim" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#f59e0b"/>
            <stop offset="50%" stop-color="#2dd4bf"/>
            <stop offset="100%" stop-color="#e5eaf0"/>
          </linearGradient>
          <radialGradient id="mk3ReactorGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="40%" stop-color="#2dd4bf"/>
            <stop offset="75%" stop-color="#f59e0b"/>
            <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="mk3HyperFlame" x1="1" y1="0.5" x2="0" y2="0.5">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="35%" stop-color="#2dd4bf"/>
            <stop offset="72%" stop-color="#f59e0b"/>
            <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
          </linearGradient>
        </defs>

        ${blueprintFrame('#2dd4bf', window.I18n ? window.I18n.t('cad_mk3') : 'CAD-03 // HİPER-SIÇRAMA GEMİSİ', 'L:42.0M')}

        <!-- Stage 4: Quantum Hyper-Jump Ring & Twin Nacelles -->
        <g class="ship-part ${hasWarp ? 'built' : 'blueprint'}">
          ${hasWarp ? `
            <polygon points="74,90 4,105 74,120" fill="url(#mk3HyperFlame)" class="thruster-flame"/>
            <polygon points="88,46 18,41 88,58" fill="url(#mk3HyperFlame)" class="thruster-flame"/>
            <polygon points="88,152 18,169 88,164" fill="url(#mk3HyperFlame)" class="thruster-flame"/>
          ` : ''}
          <ellipse cx="144" cy="105" rx="22" ry="74" fill="none"
            stroke="${hasWarp ? '#2dd4bf' : 'rgba(45,212,191,0.36)'}"
            stroke-width="${hasWarp ? '4' : '2'}" stroke-dasharray="${hasWarp ? 'none' : '7 5'}"/>
          <ellipse cx="144" cy="105" rx="15" ry="66" fill="none"
            stroke="${hasWarp ? '#f59e0b' : 'rgba(245,158,11,0.32)'}" stroke-width="1.5"/>
          <polygon points="86,42 194,42 204,50 194,58 86,58"
            fill="${hasWarp ? '#11161f' : 'none'}" stroke="${hasWarp ? '#2dd4bf' : 'rgba(45,212,191,0.4)'}"
            stroke-width="1.8" stroke-dasharray="${hasWarp ? 'none' : '5 4'}"/>
          <polygon points="86,152 194,152 204,160 194,168 86,168"
            fill="${hasWarp ? '#11161f' : 'none'}" stroke="${hasWarp ? '#2dd4bf' : 'rgba(45,212,191,0.4)'}"
            stroke-width="1.8" stroke-dasharray="${hasWarp ? 'none' : '5 4'}"/>
        </g>

        <!-- Stage 1: Neutron-Reinforced Main Hull & Swept Wings -->
        <g class="ship-part ${hasHull ? 'built' : 'blueprint'}">
          <path d="M74,88 L154,66 L266,76 L338,105 L266,134 L154,144 L74,122 L64,105 Z"
            fill="${hasHull ? 'url(#mk3HullGrad)' : 'rgba(21,26,35,0.28)'}"
            stroke="${hasHull ? 'url(#mk3Trim)' : 'rgba(245,158,11,0.45)'}"
            stroke-width="2.2" stroke-dasharray="${hasHull ? 'none' : '6 4'}"/>
          <path d="M138,72 L202,24 L256,78 Z"
            fill="${hasHull ? '#1d2430' : 'none'}" stroke="${hasHull ? '#f59e0b' : 'rgba(245,158,11,0.38)'}"
            stroke-width="1.8" stroke-dasharray="${hasHull ? 'none' : '5 4'}"/>
          <path d="M138,138 L202,186 L256,132 Z"
            fill="${hasHull ? '#1d2430' : 'none'}" stroke="${hasHull ? '#f59e0b' : 'rgba(245,158,11,0.38)'}"
            stroke-width="1.8" stroke-dasharray="${hasHull ? 'none' : '5 4'}"/>
          <line x1="164" y1="68" x2="164" y2="142" stroke="rgba(10,12,16,0.55)" stroke-width="1.4"/>
          <line x1="226" y1="74" x2="226" y2="136" stroke="rgba(10,12,16,0.55)" stroke-width="1.4"/>
        </g>

        <!-- Stage 2: Quantum Navigation Bridge -->
        <g class="ship-part ${hasNav ? 'built' : 'blueprint'}">
          <path d="M244,90 L308,100 L308,110 L244,120 L256,105 Z"
            fill="${hasNav ? '#0f383d' : 'none'}"
            stroke="${hasNav ? '#2dd4bf' : 'rgba(45,212,191,0.5)'}" stroke-width="1.8"/>
          <line x1="336" y1="105" x2="352" y2="105" stroke="${hasNav ? '#2dd4bf' : 'rgba(45,212,191,0.4)'}" stroke-width="2"/>
        </g>

        <!-- Stage 3: Tri-Planet Fusion Reactor -->
        <g class="ship-part ${hasReactor ? 'built' : 'blueprint'}">
          ${hasReactor ? `<circle cx="192" cy="105" r="28" fill="url(#mk3ReactorGlow)"/>` : ''}
          <polygon points="192,86 208,96 208,114 192,124 176,114 176,96"
            fill="${hasReactor ? '#112c2f' : 'none'}" stroke="${hasReactor ? '#f59e0b' : 'rgba(245,158,11,0.5)'}"
            stroke-width="2" stroke-dasharray="${hasReactor ? 'none' : '4 3'}"/>
          <circle cx="192" cy="105" r="5.5" fill="${hasReactor ? '#ffffff' : 'rgba(45,212,191,0.4)'}"/>
        </g>

        <text x="16" y="196" fill="rgba(138,151,170,0.8)" font-size="9.5" font-family="JetBrains Mono, monospace">${window.I18n ? window.I18n.t('plan_mk3', { done: doneCount }) : `PLAN: HİPER-SIÇRAMA GEMİSİ MK.III // ${doneCount}/4 MODÜL`}</text>
      </svg>
    `;
  }

  function renderStarMapSVG(state) {
    const aethelActive = state.currentPlanet === 'aethel';
    const cryoUnlocked = state.unlockedPlanets.includes('cryopyre');
    const cryoActive = state.currentPlanet === 'cryopyre';
    const aegisUnlocked = state.unlockedPlanets.includes('aegis7');
    const aegisActive = state.currentPlanet === 'aegis7';
    const umbraUnlocked = state.unlockedPlanets.includes('umbra9');
    const umbraActive = state.currentPlanet === 'umbra9';
    const mk4Done = window.GameStorage.isShipComplete(state, 'mk4');

    return `
      <svg viewBox="0 0 920 240" class="starmap-svg" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="aethelPlanet" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#a78bfa"/>
            <stop offset="60%" stop-color="#4c1d95"/>
            <stop offset="100%" stop-color="#141320"/>
          </radialGradient>
          <linearGradient id="cryoPyrePlanet" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2dd4bf"/>
            <stop offset="48%" stop-color="#141923"/>
            <stop offset="55%" stop-color="#7c2d12"/>
            <stop offset="100%" stop-color="#ef4444"/>
          </linearGradient>
          <radialGradient id="aegisPlanet" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#f59e0b"/>
            <stop offset="52%" stop-color="#3a475c"/>
            <stop offset="100%" stop-color="#0f1217"/>
          </radialGradient>
          <radialGradient id="umbraPlanet" cx="35%" cy="35%" r="68%">
            <stop offset="0%" stop-color="#818cf8"/>
            <stop offset="48%" stop-color="#1e1b4b"/>
            <stop offset="100%" stop-color="#050711"/>
          </radialGradient>
          <radialGradient id="homeBeacon" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#99f6e4"/>
            <stop offset="55%" stop-color="#2dd4bf"/>
            <stop offset="100%" stop-color="#0f383d" stop-opacity="0"/>
          </radialGradient>
        </defs>

        <g fill="rgba(229,234,240,0.4)">
          <circle cx="42" cy="34" r="1.2"/><circle cx="110" cy="192" r="1"/><circle cx="194" cy="48" r="1.3"/>
          <circle cx="246" cy="176" r="1.1"/><circle cx="330" cy="32" r="1.2"/><circle cx="415" cy="196" r="1.3"/>
          <circle cx="496" cy="44" r="1"/><circle cx="580" cy="186" r="1.2"/><circle cx="675" cy="52" r="1.2"/>
          <circle cx="765" cy="185" r="1.1"/><circle cx="850" cy="48" r="1.2"/><circle cx="545" cy="95" r="1"/>
        </g>

        <!-- Route 1 -> 2 -->
        <path d="M126,118 Q192,76 244,118" fill="none"
          stroke="${cryoUnlocked ? '#2dd4bf' : 'rgba(138,151,170,0.24)'}" stroke-width="2.2" stroke-dasharray="6 5"/>
        <!-- Route 2 -> 3 -->
        <path d="M312,118 Q376,160 432,118" fill="none"
          stroke="${aegisUnlocked ? '#f59e0b' : 'rgba(138,151,170,0.22)'}" stroke-width="2.2" stroke-dasharray="6 5"/>
        <!-- Route 3 -> 4 (Umbra-9) -->
        <path d="M500,118 Q566,76 622,118" fill="none"
          stroke="${umbraUnlocked ? '#818cf8' : 'rgba(138,151,170,0.2)'}" stroke-width="2.2" stroke-dasharray="6 5"/>
        <!-- Route 4 -> Home -->
        <path d="M690,118 Q752,158 804,118" fill="none"
          stroke="${mk4Done ? '#2dd4bf' : 'rgba(138,151,170,0.2)'}" stroke-width="2.2" stroke-dasharray="6 5"/>

        <!-- Planet 1: Aethel -->
        <g class="map-node clickable" data-planet="aethel">
          ${aethelActive ? `<circle cx="92" cy="118" r="44" fill="none" stroke="#2dd4bf" stroke-width="1.8" stroke-dasharray="7 4"/>` : ''}
          <circle cx="92" cy="118" r="32" fill="url(#aethelPlanet)" stroke="#a78bfa" stroke-width="1.6"/>
          <ellipse cx="92" cy="118" rx="45" ry="10" fill="none" stroke="rgba(167,139,250,0.48)" stroke-width="1.8" transform="rotate(-14 92 118)"/>
          <text x="92" y="178" text-anchor="middle" fill="#e5eaf0" font-size="11.5" font-family="Chakra Petch, sans-serif" font-weight="700">1. AETHEL</text>
          <text x="92" y="194" text-anchor="middle" fill="#a78bfa" font-size="9" font-family="JetBrains Mono, monospace">${window.I18n.t('map_aethel_sub')}</text>
          ${aethelActive ? `<text x="92" y="62" text-anchor="middle" fill="#2dd4bf" font-size="9" font-family="JetBrains Mono, monospace" font-weight="700">${window.I18n.t('map_here')}</text>` : ''}
        </g>

        <!-- Planet 2: Cryo-Pyre -->
        <g class="map-node ${cryoUnlocked ? 'clickable' : 'locked'}" data-planet="cryopyre">
          ${cryoActive ? `<circle cx="278" cy="118" r="44" fill="none" stroke="#f59e0b" stroke-width="1.8" stroke-dasharray="7 4"/>` : ''}
          <circle cx="278" cy="118" r="33" fill="${cryoUnlocked ? 'url(#cryoPyrePlanet)' : '#171d27'}"
            stroke="${cryoUnlocked ? '#f59e0b' : 'rgba(138,151,170,0.32)'}" stroke-width="1.8"/>
          ${!cryoUnlocked ? `<text x="278" y="122" text-anchor="middle" fill="#8a97aa" font-size="9.5" font-family="JetBrains Mono, monospace" font-weight="700">${window.I18n.t('map_locked')}</text>` : ''}
          <text x="278" y="178" text-anchor="middle" fill="${cryoUnlocked ? '#e5eaf0' : '#5d697a'}" font-size="11.5" font-family="Chakra Petch, sans-serif" font-weight="700">2. CRYO-PYRE</text>
          <text x="278" y="194" text-anchor="middle" fill="${cryoUnlocked ? '#2dd4bf' : '#5d697a'}" font-size="9" font-family="JetBrains Mono, monospace">${cryoUnlocked ? window.I18n.t('map_cryo_sub') : window.I18n.t('map_mk1_req')}</text>
          ${cryoActive ? `<text x="278" y="62" text-anchor="middle" fill="#2dd4bf" font-size="9" font-family="JetBrains Mono, monospace" font-weight="700">${window.I18n.t('map_here')}</text>` : ''}
        </g>

        <!-- Planet 3: Aegis-7 -->
        <g class="map-node ${aegisUnlocked ? 'clickable' : 'locked'}" data-planet="aegis7">
          ${aegisActive ? `<circle cx="466" cy="118" r="44" fill="none" stroke="#f59e0b" stroke-width="1.8" stroke-dasharray="7 4"/>` : ''}
          <circle cx="466" cy="118" r="33" fill="${aegisUnlocked ? 'url(#aegisPlanet)' : '#171d27'}"
            stroke="${aegisUnlocked ? '#f59e0b' : 'rgba(138,151,170,0.32)'}" stroke-width="1.8"/>
          ${aegisUnlocked ? `<circle cx="454" cy="108" r="3" fill="#ef4444"/><circle cx="478" cy="126" r="3" fill="#2dd4bf"/>` : `<text x="466" y="122" text-anchor="middle" fill="#8a97aa" font-size="9.5" font-family="JetBrains Mono, monospace" font-weight="700">${window.I18n.t('map_locked')}</text>`}
          <text x="466" y="178" text-anchor="middle" fill="${aegisUnlocked ? '#e5eaf0' : '#5d697a'}" font-size="11.5" font-family="Chakra Petch, sans-serif" font-weight="700">3. AEGIS-7</text>
          <text x="466" y="194" text-anchor="middle" fill="${aegisUnlocked ? '#f59e0b' : '#5d697a'}" font-size="9" font-family="JetBrains Mono, monospace">${aegisUnlocked ? window.I18n.t('map_aegis_sub') : window.I18n.t('map_mk2_req')}</text>
          ${aegisActive ? `<text x="466" y="62" text-anchor="middle" fill="#2dd4bf" font-size="9" font-family="JetBrains Mono, monospace" font-weight="700">${window.I18n.t('map_here')}</text>` : ''}
        </g>

        <!-- Planet 4: Umbra-9 -->
        <g class="map-node ${umbraUnlocked ? 'clickable' : 'locked'}" data-planet="umbra9">
          ${umbraActive ? `<circle cx="656" cy="118" r="44" fill="none" stroke="#2dd4bf" stroke-width="1.8" stroke-dasharray="7 4"/>` : ''}
          <circle cx="656" cy="118" r="33" fill="${umbraUnlocked ? 'url(#umbraPlanet)' : '#171d27'}"
            stroke="${umbraUnlocked ? '#818cf8' : 'rgba(138,151,170,0.32)'}" stroke-width="1.8"/>
          ${umbraUnlocked ? `<path d="M632,114 Q656,104 680,114" fill="none" stroke="#2dd4bf" stroke-width="1.4" opacity="0.8"/><path d="M634,126 Q656,134 678,124" fill="none" stroke="#818cf8" stroke-width="1.3" opacity="0.75"/>` : `<text x="656" y="122" text-anchor="middle" fill="#8a97aa" font-size="9.5" font-family="JetBrains Mono, monospace" font-weight="700">${window.I18n.t('map_locked')}</text>`}
          <text x="656" y="178" text-anchor="middle" fill="${umbraUnlocked ? '#e5eaf0' : '#5d697a'}" font-size="11.5" font-family="Chakra Petch, sans-serif" font-weight="700">4. UMBRA-9</text>
          <text x="656" y="194" text-anchor="middle" fill="${umbraUnlocked ? '#818cf8' : '#5d697a'}" font-size="9" font-family="JetBrains Mono, monospace">${umbraUnlocked ? window.I18n.t('map_umbra_sub') : window.I18n.t('map_mk3_req')}</text>
          ${umbraActive ? `<text x="656" y="62" text-anchor="middle" fill="#2dd4bf" font-size="9" font-family="JetBrains Mono, monospace" font-weight="700">${window.I18n.t('map_here')}</text>` : ''}
        </g>

        <!-- Return Home Warp Beacon -->
        <g class="map-node ${mk4Done ? 'clickable' : ''}" data-planet="home">
          <circle cx="832" cy="118" r="28" fill="url(#homeBeacon)" opacity="${mk4Done ? '0.92' : '0.25'}"/>
          <polygon points="832,96 840,112 856,118 840,124 832,140 824,124 808,118 824,112"
            fill="${mk4Done ? '#2dd4bf' : '#262f3d'}" stroke="${mk4Done ? '#ccfbf1' : '#5d697a'}" stroke-width="1.5"/>
          <text x="832" y="178" text-anchor="middle" fill="${mk4Done ? '#2dd4bf' : '#5d697a'}" font-size="11.5" font-family="Chakra Petch, sans-serif" font-weight="700">${window.I18n.t('map_home')}</text>
          <text x="832" y="194" text-anchor="middle" fill="${mk4Done ? '#99f6e4' : '#5d697a'}" font-size="9" font-family="JetBrains Mono, monospace">${mk4Done ? window.I18n.t('map_home_ready') : window.I18n.t('map_home_req')}</text>
        </g>
      </svg>
    `;
  }

  return {
    renderShipSVG,
    renderStarMapSVG
  };
})();

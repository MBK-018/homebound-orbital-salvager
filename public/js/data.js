// Homebound: Orbital Salvager — Game Data, 3 Planets, Strict Phase-Separated Economy & 3-Level Skills

window.GameData = (() => {
  // Strictly Phase-Separated Resources:
  // Core (downward): titanium + planet core unique (aethelCrystal / magmaAlloy / neutronAlloy)
  // Orbit (upward):  circuit  + planet orbit unique (navChip / cryoCore / quantumCore)
  // Radii enlarged ~25-35% for full-viewport clarity and satisfying Multi-Grab alignment!
  const MATERIALS = {
    titanium: {
      id: 'titanium',
      name: 'Titanyum',
      short: 'Ti',
      color: '#94b8d8',
      glow: '#5ea1e0',
      weight: 1.3,
      radius: 22,
      shape: 'ore',
      phase: 'core',
      common: true,
      metal: true,
      desc: 'Ortak Çekirdek madeni. Yalnızca Çekirdek (aşağı) aşamasında çıkar; kanca ve kalkan yükseltmelerinde kullanılır.'
    },
    circuit: {
      id: 'circuit',
      name: 'Hurda Devre',
      short: 'HD',
      color: '#4de39c',
      glow: '#10b981',
      weight: 0.9,
      radius: 21,
      shape: 'circuit',
      phase: 'orbit',
      common: true,
      metal: true,
      desc: 'Ortak Yörünge elektroniği. Yalnızca Yörünge (yukarı) aşamasında çıkar; gemi inşasında ağırlıklı kullanılır.'
    },
    aethelCrystal: {
      id: 'aethelCrystal',
      name: 'Aethel Kristali',
      short: 'AK',
      color: '#c084fc',
      glow: '#a855f7',
      weight: 1.25,
      radius: 23,
      shape: 'crystal',
      phase: 'core',
      planet: 'aethel',
      metal: false,
      desc: '1. Gezegen (Aethel) Çekirdek kristali. Kanca ve yetenek çekirdekleri için kritik (manyetik alandan etkilenmez).'
    },
    navChip: {
      id: 'navChip',
      name: 'Navigasyon Çipi',
      short: 'NÇ',
      color: '#f472b6',
      glow: '#ec4899',
      weight: 1.0,
      radius: 22,
      shape: 'chip',
      phase: 'orbit',
      planet: 'aethel',
      metal: true,
      desc: '1. Gezegen (Aethel) Yörünge teknolojisi. Kaçış Kapsülü ve yıldız rota bilgisayarları için gereklidir.'
    },
    magmaAlloy: {
      id: 'magmaAlloy',
      name: 'Magma Alaşımı',
      short: 'MA',
      color: '#fb923c',
      glow: '#f97316',
      weight: 2.8,
      radius: 25,
      shape: 'magma',
      phase: 'core',
      planet: 'cryopyre',
      metal: true,
      desc: '2. Gezegen (Cryo-Pyre) Çekirdek alaşımı. Ağır ısı kalkanı ve vinç yükseltmeleri için derin magma katmanından çıkar.'
    },
    cryoCore: {
      id: 'cryoCore',
      name: 'Kriyo-Çekirdek',
      short: 'KÇ',
      color: '#38bdf8',
      glow: '#0ea5e9',
      weight: 2.3,
      radius: 24,
      shape: 'cryo',
      phase: 'orbit',
      planet: 'cryopyre',
      metal: true,
      desc: '2. Gezegen (Cryo-Pyre) Yörünge soğutma çekirdeği. Üst donma katmanında sürüklenir.'
    },
    neutronAlloy: {
      id: 'neutronAlloy',
      name: 'Nötron Alaşımı',
      short: 'NA',
      color: '#facc15',
      glow: '#eab308',
      weight: 4.2,
      radius: 26,
      shape: 'neutron',
      phase: 'core',
      planet: 'aegis7',
      metal: true,
      desc: '3. Gezegen (Aegis-7) Çekirdek ultra yoğun zırh metali. Yüksek torklu vinç olmadan çekmesi çok ağırdır.'
    },
    quantumCore: {
      id: 'quantumCore',
      name: 'Kuantum Çekirdeği',
      short: 'QÇ',
      color: '#2dd4bf',
      glow: '#14b8a6',
      weight: 3.4,
      radius: 25,
      shape: 'quantum',
      phase: 'orbit',
      planet: 'aegis7',
      metal: true,
      desc: '3. Gezegen (Aegis-7) Yörünge sıçrama teknolojisi. EMP mayınları arasında süzülen yoğun çekirdek.'
    },
    umbraAlloy: {
      id: 'umbraAlloy',
      name: 'Gölge Alaşımı',
      short: 'GA',
      color: '#818cf8',
      glow: '#6366f1',
      weight: 5.2,
      radius: 25,
      shape: 'umbra',
      phase: 'core',
      planet: 'umbra9',
      metal: true,
      desc: '4. Gezegen (Umbra-9) ultra ağır karanlık çekirdek alaşımı. Gelgit gayzerleri ve gölge katmanında bulunur.'
    },
    plasmaCell: {
      id: 'plasmaCell',
      name: 'Plazma Çekirdeği',
      short: 'PÇ',
      color: '#34d399',
      glow: '#10b981',
      weight: 4.2,
      radius: 24,
      shape: 'plasmaCell',
      phase: 'orbit',
      planet: 'umbra9',
      metal: true,
      desc: '4. Gezegen (Umbra-9) yoğun fırtına enerji hücresi. Karanlık yörüngede sürüklenir.'
    }
  };

  // Worthless junk pieces converted into +20 Energy by Scrap Converter
  const JUNK_ITEMS = {
    slagRock: {
      id: 'slagRock',
      name: 'Atık Kaya',
      color: '#78716c',
      glow: '#57534e',
      weight: 1.0,
      radius: 21,
      shape: 'rock',
      isJunk: true,
      metal: false,
      energyReward: 20
    },
    spaceScrap: {
      id: 'spaceScrap',
      name: 'Hurda Enkaz',
      color: '#9ca3af',
      glow: '#64748b',
      weight: 1.05,
      radius: 20,
      shape: 'junk',
      isJunk: true,
      metal: true,
      energyReward: 20
    }
  };

  const PLANETS = {
    aethel: {
      id: 'aethel',
      name: 'Aethel',
      subtitle: 'Terk Edilmiş Maden Kolonisi',
      index: 1,
      hazard: false,
      mines: false,
      color: '#a855f7',
      accent: '#ec4899',
      skyTop: '#060814',
      skyBottom: '#13162d',
      surfaceColor: '#25233d',
      crustColors: ['#1e1b33', '#171329', '#110d20'],
      description: 'Stabil atmosfer. Çekirdekte Titanyum ve Aethel Kristali; Yörüngede Hurda Devre ve Navigasyon Çipi bulunur.',
      coreUnique: 'aethelCrystal',
      orbitUnique: 'navChip',
      uniqueMaterials: ['aethelCrystal', 'navChip'],
      coreDeepRatio: 0.62,
      orbitDeepRatio: 0.36,
      roundDuration: 45
    },
    cryopyre: {
      id: 'cryopyre',
      name: 'Cryo-Pyre',
      subtitle: 'Buzul Yörünge & Magma Çekirdeği',
      index: 2,
      hazard: true,
      mines: false,
      color: '#f97316',
      accent: '#38bdf8',
      skyTop: '#040b18',
      skyBottom: '#0c243b',
      surfaceColor: '#2c1f24',
      crustColors: ['#271a20', '#331518', '#45120e'],
      description: 'İkili iklim tehlikesi! Çekirdekte Magma Alaşımı (+1400°C erime), Yörüngede Kriyo-Çekirdek (-210°C donma) bulunur.',
      coreUnique: 'magmaAlloy',
      orbitUnique: 'cryoCore',
      uniqueMaterials: ['magmaAlloy', 'cryoCore'],
      orbitHazardRatio: 0.44,
      coreHazardRatio: 0.56,
      roundDuration: 45
    },
    aegis7: {
      id: 'aegis7',
      name: 'Aegis-7',
      subtitle: 'Savaş Enkazı & Mayın Tarlası',
      index: 3,
      hazard: false,
      mines: true,
      color: '#facc15',
      accent: '#14b8a6',
      skyTop: '#09070d',
      skyBottom: '#1b1624',
      surfaceColor: '#2b262d',
      crustColors: ['#211c24', '#1b141c', '#140c14'],
      description: 'Yüksek tehlikeli eski filo mezarlığı! Çekirdekte Plazma Mayınları ve Nötron Alaşımı; Yörüngede EMP Mayınları ve Kuantum Çekirdeği bulunur.',
      coreUnique: 'neutronAlloy',
      orbitUnique: 'quantumCore',
      uniqueMaterials: ['neutronAlloy', 'quantumCore'],
      coreDeepRatio: 0.60,
      orbitDeepRatio: 0.38,
      roundDuration: 45
    },
    umbra9: {
      id: 'umbra9',
      name: 'Umbra-9',
      subtitle: 'Gölge Fırtınası & Karanlık Sektör',
      index: 4,
      hazard: false,
      mines: true,
      darkness: true,
      storms: true,
      geysers: true,
      color: '#818cf8',
      accent: '#2dd4bf',
      skyTop: '#05060c',
      skyBottom: '#0d1020',
      surfaceColor: '#1b1f2e',
      crustColors: ['#131624', '#0c0e1a', '#06070f'],
      description: 'Karanlık derinlik, 8 yönlü küresel fırtına akıntıları ve gelgit gayzerleri! Sonar Modülü ile karanlığı tara; Gölge Alaşımı ve Plazma Çekirdeği çıkar.',
      coreUnique: 'umbraAlloy',
      orbitUnique: 'plasmaCell',
      uniqueMaterials: ['umbraAlloy', 'plasmaCell'],
      coreDeepRatio: 0.56,
      orbitDeepRatio: 0.42,
      roundDuration: 45
    }
  };

  // Ships & Stages (Ship construction emphasizes Orbit tech + lighter Core hull metals)
  const SHIPS = [
    {
      id: 'mk1',
      name: 'Kaçış Kapsülü (Mk.I)',
      planetRequired: 'aethel',
      unlocksPlanet: 'cryopyre',
      warpTarget: 'cryopyre',
      description: 'Aethel yörüngesinden ayrılıp Cryo-Pyre sistemine sıçramak için kurtarma kapsülü.',
      stages: [
        {
          id: 'mk1_hull',
          name: 'Kapsül İskeleti & Devreleri',
          cost: { circuit: 6, titanium: 4 }
        },
        {
          id: 'mk1_nav',
          name: 'Yörünge Navigasyon Bilgisayarı',
          cost: { circuit: 6, navChip: 4, aethelCrystal: 2 }
        },
        {
          id: 'mk1_thruster',
          name: 'Atmosfer Çıkış İticisi',
          cost: { circuit: 5, navChip: 5, titanium: 4, aethelCrystal: 3 }
        }
      ]
    },
    {
      id: 'mk2',
      name: 'Yıldızlararası Mekik (Mk.II)',
      planetRequired: 'cryopyre',
      unlocksPlanet: 'aegis7',
      warpTarget: 'aegis7',
      description: 'Aethel ve Cryo-Pyre teknolojileriyle Aegis-7 savaş enkazına ulaşan orta sınıf keşif mekiği.',
      stages: [
        {
          id: 'mk2_armor',
          name: 'Termal Zırhlı Gövde',
          cost: { circuit: 8, titanium: 6, magmaAlloy: 3 }
        },
        {
          id: 'mk2_nav',
          name: 'Kriyojenik Rota Çekirdeği',
          cost: { circuit: 8, cryoCore: 5, navChip: 4 }
        },
        {
          id: 'mk2_fusion',
          name: 'Çift İklim İtici & Aegis Tarayıcı',
          cost: { circuit: 8, cryoCore: 6, magmaAlloy: 4, aethelCrystal: 3 }
        }
      ]
    },
    {
      id: 'mk3',
      name: 'Derin Sektör Kruvazörü (Mk.III)',
      planetRequired: 'aegis7',
      unlocksPlanet: 'umbra9',
      warpTarget: 'umbra9',
      description: 'Aegis-7 savaş enkazından elde edilen kuantum teknolojisiyle 4. Gezegen Umbra-9 karanlık sektörüne sıçrayan zırhlı kruvazör.',
      stages: [
        {
          id: 'mk3_hull',
          name: 'Nötron Takviyeli Ana Gövde',
          cost: { circuit: 10, titanium: 8, neutronAlloy: 4 }
        },
        {
          id: 'mk3_nav',
          name: 'Kuantum Rota & Yıldız Haritası',
          cost: { circuit: 10, quantumCore: 5, navChip: 5, cryoCore: 4 }
        },
        {
          id: 'mk3_reactor',
          name: 'Üçlü Gezegen Füzyon Reaktörü',
          cost: { circuit: 9, quantumCore: 5, neutronAlloy: 4, magmaAlloy: 4, aethelCrystal: 4 }
        },
        {
          id: 'mk3_warp',
          name: 'Gölge Sektör Sıçrama Motoru (Umbra-9)',
          cost: { circuit: 10, quantumCore: 6, cryoCore: 5, neutronAlloy: 4 }
        }
      ]
    },
    {
      id: 'mk4',
      name: 'Hiper-Sıçrama Gemisi (Mk.IV)',
      planetRequired: 'umbra9',
      unlocksPlanet: null,
      warpTarget: 'home',
      description: 'Umbra-9 karanlık sektöründen çıkarılan Gölge Alaşımı ve Plazma Çekirdekleriyle inşa edilen, Eve Dönüş hiper-sıçramasını başlatan nihai gemi.',
      stages: [
        {
          id: 'mk4_hull',
          name: 'Gölge Zırhlı Hiper-Gövde',
          cost: { titanium: 14, circuit: 12, umbraAlloy: 5 }
        },
        {
          id: 'mk4_core',
          name: 'Plazma Füzyon Çekirdeği',
          cost: { circuit: 14, titanium: 10, plasmaCell: 5, umbraAlloy: 4 }
        },
        {
          id: 'mk4_hyperdrive',
          name: 'Yıldızlararası Eve Dönüş Motoru',
          cost: { titanium: 14, circuit: 14, umbraAlloy: 6, plasmaCell: 6, quantumCore: 4 }
        }
      ]
    }
  ];

  // Hangar Upgrades (Predominantly Core minerals: Titanium + planet core minerals!)
  const UPGRADES = {
    multiGrab: {
      id: 'multiGrab',
      name: 'Çoklu Pençe (Kanca Kapasitesi)',
      icon: 'claw',
      maxLevel: 3,
      defaultLevel: 1,
      levels: [
        {
          level: 1,
          label: 'Seviye 1 (Kapasite: 1)',
          desc: 'Temas ettiği ilk malzemeyi yakalar ve hemen geri döner.',
          cost: null
        },
        {
          level: 2,
          label: 'Seviye 2 (Kapasite: 2)',
          desc: 'İlk malzemeden sonra aynı hatta ilerleyip 2. malzemeyi de yakalar.',
          cost: { titanium: 3, aethelCrystal: 1 }
        },
        {
          level: 3,
          label: 'Seviye 3 (Kapasite: 3)',
          desc: 'Aynı hat üzerinde peş peşe en fazla 3 malzeme yakalayabilir.',
          cost: { titanium: 6, aethelCrystal: 1, circuit: 2 }
        }
      ]
    },
    winchMotor: {
      id: 'winchMotor',
      name: 'Yüksek Torklu Vinç',
      icon: 'motor',
      maxLevel: 3,
      defaultLevel: 1,
      levels: [
        {
          level: 1,
          label: 'Seviye 1 (Standart)',
          desc: 'Standart fırlatma ve çekme gücü.',
          speedMult: 1.0,
          weightFactor: 1.0,
          cost: null
        },
        {
          level: 2,
          label: 'Seviye 2 (+%38 Tork / -%38 Ağırlık)',
          desc: 'Ağır maden direncini %38 kırar ve çekiş/fırlatma hızını %38 artırır.',
          speedMult: 1.38,
          weightFactor: 0.62,
          cost: { titanium: 5 }
        },
        {
          level: 3,
          label: 'Seviye 3 (+%78 Tork / -%64 Ağırlık)',
          desc: 'Ultra ağır geç oyun madenlerinin direncini %64 kırar; çekiş hızını %78 artırır.',
          speedMult: 1.78,
          weightFactor: 0.36,
          cost: { titanium: 7, magmaAlloy: 1 }
        }
      ]
    },
    thermalCoating: {
      id: 'thermalCoating',
      name: 'Termal Kaplama (Donma Koruması)',
      icon: 'frost',
      maxLevel: 3,
      defaultLevel: 0,
      levels: [
        {
          level: 0,
          label: 'Yok (%0 Direnç)',
          desc: 'Cryo-Pyre yörüngesindeki dondurucu soğuğa karşı koruma yok.',
          fillMultiplier: 1.0,
          removesBoundaryDrag: false,
          cost: null
        },
        {
          level: 1,
          label: 'Seviye 1 (%35 Yavaşlama)',
          desc: 'Donma barının dolum hızını %35 yavaşlatır.',
          fillMultiplier: 0.65,
          removesBoundaryDrag: false,
          cost: { titanium: 3, circuit: 1 }
        },
        {
          level: 2,
          label: 'Seviye 2 (%65 Yavaşlama)',
          desc: 'Yörünge donma barının dolum hızını %65 yavaşlatır.',
          fillMultiplier: 0.35,
          removesBoundaryDrag: false,
          cost: { titanium: 4, magmaAlloy: 1, cryoCore: 1 }
        },
        {
          level: 3,
          label: 'Seviye 3 (%85 Yavaşlama + Sürtünmesiz)',
          desc: 'Donma barını %85 yavaşlatır ve sınır hız kaybını kaldırır.',
          fillMultiplier: 0.15,
          removesBoundaryDrag: true,
          cost: { titanium: 5, magmaAlloy: 2, cryoCore: 2 }
        }
      ]
    },
    heatShield: {
      id: 'heatShield',
      name: 'Isı Kalkanı (Erime Koruması)',
      icon: 'heat',
      maxLevel: 3,
      defaultLevel: 0,
      levels: [
        {
          level: 0,
          label: 'Yok (%0 Direnç)',
          desc: 'Cryo-Pyre magma katmanındaki aşırı ısıya karşı koruma yok.',
          fillMultiplier: 1.0,
          removesBoundaryDrag: false,
          cost: null
        },
        {
          level: 1,
          label: 'Seviye 1 (%35 Yavaşlama)',
          desc: 'Erime barının dolum hızını %35 yavaşlatır.',
          fillMultiplier: 0.65,
          removesBoundaryDrag: false,
          cost: { titanium: 3, aethelCrystal: 1 }
        },
        {
          level: 2,
          label: 'Seviye 2 (%65 Yavaşlama)',
          desc: 'Çekirdek erime barının dolum hızını %65 yavaşlatır.',
          fillMultiplier: 0.35,
          removesBoundaryDrag: false,
          cost: { titanium: 4, magmaAlloy: 2 }
        },
        {
          level: 3,
          label: 'Seviye 3 (%85 Yavaşlama + Sürtünmesiz)',
          desc: 'Erime barını %85 yavaşlatır ve magma sınır sürtünmesini kaldırır.',
          fillMultiplier: 0.15,
          removesBoundaryDrag: true,
          cost: { titanium: 5, magmaAlloy: 2, aethelCrystal: 1 }
        }
      ]
    },
    blastShield: {
      id: 'blastShield',
      name: 'Patlama Kalkanı (Mayın Koruması)',
      icon: 'shield',
      maxLevel: 3,
      defaultLevel: 0,
      levels: [
        {
          level: 0,
          label: 'Yok (Koruma Yok)',
          desc: 'Aegis-7 Plazma ve EMP mayınlarına karşı koruma sağlamaz.',
          cost: null
        },
        {
          level: 1,
          label: 'Seviye 1 (EMP Bastırıcı)',
          desc: 'Yörüngedeki EMP mayınlarının hareket hızını %20 yavaşlatır ve EMP darbesindeki enerji kaybını %50 azaltır.',
          cost: { titanium: 4, circuit: 2 }
        },
        {
          level: 2,
          label: 'Seviye 2 (Darbe Sönümleyici)',
          desc: 'Seviye 1 etkisine ek olarak Plazma mayınına çarpıldığında kanca kırılmaz (QTE tetiklenmez); yalnızca yük düşer ve kanca kısa bir geri tepmeyle döner.',
          cost: { titanium: 5, neutronAlloy: 2, magmaAlloy: 1 }
        },
        {
          level: 3,
          label: 'Seviye 3 (Enerji Zırhı)',
          desc: 'Tur başına 1 kez herhangi bir mayın darbesini (Plazma veya EMP) tamamen emer: kanca kırılmaz, yük düşmez ve enerji gitmez.',
          cost: { titanium: 5, neutronAlloy: 1, quantumCore: 1 }
        }
      ]
    }
  };

  // 3-Level Planet-Gated Active Abilities + Passive Synergies
  const ABILITIES = {
    timeWarp: {
      id: 'timeWarp',
      type: 'active',
      key: 'Q',
      name: 'Zaman Bükücü',
      maxLevel: 3,
      desc: 'Bölüm süre sayacını ve hareketli engelleri yavaşlatırken kanca çekiş hızını artırarak ekstra zaman kazandırır.',
      levels: [
        {
          level: 1,
          planetRequired: 'aethel',
          label: 'Sv.1 (Aethel)',
          energyCost: 24,
          duration: 4.2,
          timerSlowMult: 0.45, // Timer ticks at 45% speed
          hookBoostMult: 1.18,
          orbitSlowMult: 0.40,
          coreSwingMult: 0.50,
          desc: '4.2 sn • 24 Enerji • Süre sayacı %55 yavaşlar, kanca %18 hızlanır.',
          cost: { titanium: 2, circuit: 2 }
        },
        {
          level: 2,
          planetRequired: 'cryopyre',
          label: 'Sv.2 (Cryo-Pyre)',
          energyCost: 20,
          duration: 5.8,
          timerSlowMult: 0.36, // Timer ticks at 36% speed
          hookBoostMult: 1.28,
          orbitSlowMult: 0.30,
          coreSwingMult: 0.40,
          desc: '5.8 sn • 20 Enerji • Süre sayacı %64 yavaşlar, kanca %28 hızlanır.',
          cost: { titanium: 3, cryoCore: 1 }
        },
        {
          level: 3,
          planetRequired: 'aegis7',
          label: 'Sv.3 (Aegis-7)',
          energyCost: 16,
          duration: 7.2,
          timerSlowMult: 0.28, // Timer ticks at 28% speed
          hookBoostMult: 1.38,
          orbitSlowMult: 0.22,
          coreSwingMult: 0.32,
          desc: '7.2 sn • 16 Enerji • Süre sayacı %72 yavaşlar, kanca %38 hızlanır.',
          cost: { titanium: 3, quantumCore: 1 }
        }
      ]
    },
    magneticPulse: {
      id: 'magneticPulse',
      type: 'active',
      key: 'E',
      name: 'Manyetik Darbe',
      maxLevel: 3,
      desc: 'Geniş manyetik alanla yakındaki metalik madenleri kancaya çeker, geri çekişi hızlandırır; Sv.2–3\'te yakındaki 1 metali anında kapar ve ek parça ayıklar.',
      levels: [
        {
          level: 1,
          planetRequired: 'aethel',
          label: 'Sv.1 (Aethel)',
          energyCost: 22,
          radius: 245,
          pullStrength: 360,
          retractBoost: 1.18,
          autoSnatchExtra: 0,
          bonusYieldChance: 0.20,
          desc: '245px menzil • 22 Enerji • Metali çeker, çekiş +%18 hızlanır (%20 +1 parça).',
          cost: { titanium: 2, circuit: 2 }
        },
        {
          level: 2,
          planetRequired: 'cryopyre',
          label: 'Sv.2 (Cryo-Pyre)',
          energyCost: 18,
          radius: 330,
          pullStrength: 480,
          retractBoost: 1.32,
          autoSnatchExtra: 1,
          bonusYieldChance: 0.45,
          desc: '330px menzil • 18 Enerji • Çekiş +%32 + 1 metali anında kapar (%45 +1 bonus).',
          cost: { titanium: 3, magmaAlloy: 1 }
        },
        {
          level: 3,
          planetRequired: 'aegis7',
          label: 'Sv.3 (Aegis-7)',
          energyCost: 15,
          radius: 430,
          pullStrength: 620,
          retractBoost: 1.45,
          autoSnatchExtra: 1,
          bonusYieldChance: 0.70,
          desc: '430px menzil • 15 Enerji • Çekiş +%45 + geniş koniden 1 metal kapar (%70 +1 bonus).',
          cost: { titanium: 3, neutronAlloy: 1 }
        }
      ]
    },
    thermalMemory: {
      id: 'thermalMemory',
      type: 'passive',
      key: 'PASİF',
      name: 'Termal Hafıza',
      duration: 10.0,
      desc: 'Aynı gezegen içinde Çekirdek ↔ Yörünge geçişinde ilk 10 sn boyunca çevresel donma/erime barı %50 daha yavaş dolar.',
      cost: { titanium: 3, magmaAlloy: 1 }
    },
    overchargedQte: {
      id: 'overchargedQte',
      type: 'passive',
      key: 'PASİF',
      name: 'Aşırı Şarjlı QTE',
      charges: 2,
      speedBonus: 0.40,
      desc: 'Kanca kırıldığında yeterli malzemeyle QTE tamiri başarılı olursa, sonraki 2 atışta kanca %40 daha hızlı fırlar.',
      cost: { titanium: 3, circuit: 2 }
    }
  };

  // Modular Hook Attachments Registry (v2.0 Phase 1: Drill Bit — ready for Phase 2 Sonar & Phase 3 Gravity Stabilizer)
  const HOOK_ATTACHMENTS = {
    drill: {
      id: 'drill',
      slot: 'hook',
      icon: 'drill',
      accent: '#f59e0b',
      maxLevel: 3,
      name: 'Kazıcı Uç',
      shortName: 'Kazıcı',
      desc: 'Kabuklu Göktaşlarının sert dış kabuğunu kırarak içlerindeki gizli cevherleri açığa çıkarır; nadir cevherlere +1 bonus miktar ekler.',
      levels: [
        {
          level: 1,
          label: 'Seviye 1 (Temel Matkap)',
          rareChance: 0.40,
          rareBonusYield: 1,
          instantGrabChance: 0.15,
          desc: 'Kabuklu göktaşını tek vuruşta kırar; %40 şansla 2x (+1 bonus) nadir gezegen cevheri çıkarır.',
          cost: { titanium: 3, circuit: 1 }
        },
        {
          level: 2,
          label: 'Seviye 2 (Elmas Uç)',
          rareChance: 0.72,
          rareBonusYield: 1,
          instantGrabChance: 0.35,
          desc: '%72 şansla 2x nadir gezegen cevheri çıkarır ve %35 şansla kırma anında cevheri otomatik yakalar.',
          cost: { titanium: 4, aethelCrystal: 1, circuit: 2 }
        },
        {
          level: 3,
          label: 'Seviye 3 (Plazma Matkap)',
          rareChance: 0.90,
          rareBonusYield: 1,
          instantGrabChance: 0.65,
          desc: '%90 şansla 2x nadir cevher çıkarır ve %65 şansla kabuğu kırarken cevheri anında yakalayıp geri çeker.',
          cost: { titanium: 5, magmaAlloy: 1, aethelCrystal: 1 }
        }
      ]
    },
    sonar: {
      id: 'sonar',
      slot: 'hook',
      icon: 'radar',
      accent: '#2dd4bf',
      maxLevel: 3,
      name: 'Sonar Modülü',
      shortName: 'Sonar',
      desc: 'Kanca platformundan cyan radar dalgası yayarak karanlık bölgedeki gizli madenleri, kabuklu taşları ve mayınları açığa çıkarır (Tuş: F).',
      levels: [
        {
          level: 1,
          label: 'Seviye 1 (Temel Tarayıcı)',
          range: 520,
          revealDuration: 4.0,
          cooldown: 6.5,
          markMines: false,
          desc: 'Orta tarama menzili // 4.0 sn görünürlük // 6.5 sn bekleme süresi.',
          cost: { titanium: 3, circuit: 3, navChip: 1 }
        },
        {
          level: 2,
          label: 'Seviye 2 (Derin Rezonans)',
          range: 900,
          revealDuration: 5.5,
          cooldown: 4.5,
          markMines: false,
          desc: 'Geniş tarama menzili // 5.5 sn görünürlük // 4.5 sn bekleme süresi.',
          cost: { titanium: 5, circuit: 3, cryoCore: 1 }
        },
        {
          level: 3,
          label: 'Seviye 3 (Tam Sektör Radar)',
          range: 1650,
          revealDuration: 7.5,
          cooldown: 3.2,
          markMines: true,
          desc: 'Tüm oyun alanını tarar // 7.5 sn görünürlük // Mayınları belirgin kırmızı çerçeveyle işaretler.',
          cost: { titanium: 6, neutronAlloy: 1, quantumCore: 1 }
        }
      ]
    }
  };

  // One-time late-midgame Hangar upgrade unlocking a 2nd concurrent active attachment slot
  const ATTACHMENT_SLOT_UPGRADE = {
    id: 'dualAttachmentSlot',
    name: 'Çift Kanca Yuvası',
    desc: 'Tek seferlik ağır şasi modifikasyonu: Aynı anda 2 aktif kanca eklentisini (ör. Kazıcı Uç + Sonar Modülü) birlikte kullanmanı sağlar.',
    cost: { titanium: 5, circuit: 4, neutronAlloy: 1, quantumCore: 1 }
  };

  // Refinery Recipes (Guaranteed Net Loss on Synthesis -> Dismantle: 8 Common Cost vs 3-5 Common Yield)
  const REFINERY = {
    commonRecipes: [
      {
        id: 'ti_to_circuit',
        name: 'Devre Sentezi',
        desc: 'Fazla Titanyum cevherini işleyerek elektronik devreye dönüştür.',
        cost: { titanium: 3 },
        output: { circuit: 1 }
      },
      {
        id: 'circuit_to_ti',
        name: 'Titanyum Geri Kazanımı',
        desc: 'Hurda devrelerden yüksek saflıkta Titanyum külçesi çıkar.',
        cost: { circuit: 3 },
        output: { titanium: 1 }
      }
    ],
    dismantleRecipes: [
      {
        id: 'dismantle_aethel',
        name: 'Aethel Kristali Parçalama',
        desc: 'Fazla Aethel Kristalini temel kaynaklara ayrıştır.',
        cost: { aethelCrystal: 1 },
        output: { titanium: 2, circuit: 1 }
      },
      {
        id: 'dismantle_navchip',
        name: 'Navigasyon Çipi Parçalama',
        desc: 'Fazla Navigasyon Çipini temel parçalara ayır.',
        cost: { navChip: 1 },
        output: { titanium: 1, circuit: 2 }
      },
      {
        id: 'dismantle_magma',
        name: 'Magma Alaşımı Parçalama',
        desc: 'Magma Alaşımını ergiterek Titanyum ve devre elde et.',
        cost: { magmaAlloy: 1 },
        output: { titanium: 2, circuit: 2 }
      },
      {
        id: 'dismantle_cryo',
        name: 'Kriyo-Çekirdek Parçalama',
        desc: 'Kriyo-Çekirdek hücresini sökerek temel kaynak elde et.',
        cost: { cryoCore: 1 },
        output: { titanium: 2, circuit: 2 }
      },
      {
        id: 'dismantle_neutron',
        name: 'Nötron Alaşımı Parçalama',
        desc: 'Yoğun Nötron Alaşımını yüksek verimli temel kaynağa böl.',
        cost: { neutronAlloy: 1 },
        output: { titanium: 3, circuit: 2 }
      },
      {
        id: 'dismantle_quantum',
        name: 'Kuantum Çekirdeği Parçalama',
        desc: 'Kuantum Çekirdeğini sökerek Titanyum ve devre geri kazan.',
        cost: { quantumCore: 1 },
        output: { titanium: 2, circuit: 3 }
      },
      {
        id: 'dismantle_umbra',
        name: 'Gölge Alaşımı Parçalama',
        desc: 'Yoğun Gölge Alaşımını yüksek verimli temel kaynaklara ayır.',
        cost: { umbraAlloy: 1 },
        output: { titanium: 3, circuit: 2 }
      },
      {
        id: 'dismantle_plasma',
        name: 'Plazma Çekirdeği Parçalama',
        desc: 'Plazma Çekirdeğini sökerek bol devre ve Titanyum geri kazan.',
        cost: { plasmaCell: 1 },
        output: { titanium: 2, circuit: 3 }
      }
    ],
    planetSynthesisCost: { titanium: 5, circuit: 3 },
    emergencyKitCost: { titanium: 2, circuit: 1 },
    maxEmergencyKits: 3
  };

  const REPAIR_COST_FULL = { titanium: 2, circuit: 2 };
  const REPAIR_COST_HALF = { titanium: 1, circuit: 1 };

  // 6 Persistent Mission Badges (Achievements — disabled in Sandbox Mode; SVG icon keys from window.Icons)
  const BADGES = [
    {
      id: 'triple_hunter',
      icon: 'claw',
      name: 'Üçlü Avcı',
      desc: 'Çoklu Pençe ile tek atışta 3 parça yakala.'
    },
    {
      id: 'flawless_mechanic',
      icon: 'wrench',
      name: 'Kusursuz Tamirci',
      desc: 'Arka arkaya 3 kez QTE tamirini hatasız tamamla.'
    },
    {
      id: 'minefield_master',
      icon: 'shield',
      name: 'Mayın Tarlası Ustası',
      desc: 'Aegis-7 gezegeninde bir turu hiç mayına çarpmadan tamamla.'
    },
    {
      id: 'loot_hunter',
      icon: 'sparkle',
      name: 'Ganimet Avcısı',
      desc: 'Bir Hızlı Kargo Dronu veya Parlayan Kristal Damarı yakala.'
    },
    {
      id: 'full_clear',
      icon: 'gem',
      name: 'Tam Temizlik',
      desc: 'Bir haritadaki tüm toplanabilir malzemeleri süre bitmeden topla.'
    },
    {
      id: 'homebound',
      icon: 'home',
      name: 'Eve Dönüş',
      desc: 'Mk.IV Hiper-Sıçrama Gemisini tamamlayıp Eve Dönüş final ekranına ulaş.'
    }
  ];

  // Atmospheric Family Radio Signals (static clears progressively from Aethel -> Cryo-Pyre -> Aegis-7 -> Home)
  const RADIO_SIGNALS = {
    planet_aethel: {
      clarity: 0.25,
      freq: '114.2 MHz • ZAYIF SİNYAL',
      text: '...bizi duy[...] musun? [...] sinyal çok parazitli [...] Aethel sektöründe yaşam izi [...] dayan, seni bekli[...]'
    },
    ship_mk1: {
      clarity: 0.45,
      freq: '128.6 MHz • SİNYAL YAKALANDI',
      text: '...kapsül motorunu [...] yakaladık! Cryo-Pyre rotasına [...] sakın vazgeçme, buradayız...'
    },
    planet_cryopyre: {
      clarity: 0.60,
      freq: '142.8 MHz • ORTA NETLİK',
      text: 'Sinyal güçlendi... Cryo-Pyre çok soğuk olmalı, [...] kalkanlarına dikkat et. Çocuklar her gece yıldızlara bakıp seni soruyor...'
    },
    ship_mk2: {
      clarity: 0.78,
      freq: '158.4 MHz • GÜÇLÜ SİNYAL',
      text: 'Mekik sıçrama izini radarda gördük! Aegis-7 eski savaş bölgesi, mayınlara dikkat et. Eve çok az kaldı...'
    },
    planet_aegis7: {
      clarity: 0.92,
      freq: '176.0 MHz • NET BAĞLANTI',
      text: 'Sesin artık tertemiz geliyor! Aegis-7 son durak — Hiper-Sıçrama Gemisi\'ni tamamlayıp dön. Evin ışıklarını senin için açık bıraktık.'
    },
    ship_mk3: {
      clarity: 1.0,
      freq: '192.0 MHz • KRİSTAL NETLİK',
      text: 'Hiper-sıçrama kilidi doğrulandı! İniş pistimiz hazır. Eve hoş geldin, sonunda kavuşuyoruz!'
    }
  };

  return {
    MATERIALS,
    JUNK_ITEMS,
    PLANETS,
    SHIPS,
    UPGRADES,
    ABILITIES,
    HOOK_ATTACHMENTS,
    ATTACHMENT_SLOT_UPGRADE,
    REFINERY,
    REPAIR_COST_FULL,
    REPAIR_COST_HALF,
    BADGES,
    RADIO_SIGNALS
  };
})();

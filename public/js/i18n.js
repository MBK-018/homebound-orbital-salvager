// Homebound: Orbital Salvager — Full TR / EN Internationalization (i18n) Dictionary & Helpers

window.I18n = (() => {
  let currentLang = 'en';
  const listeners = [];

  const UI = {
    tr: {
      // Main Menu
      menu_badge: 'DERİN UZAY KURTARMA PROTOKOLÜ // MK.V',
      menu_tagline: 'Üç gezegenin çekirdeğinden nadir madenler, yörüngesinden kayıp gemi teknolojileri çıkar; kancanı, kalkanlarını ve yeteneklerini geliştirerek Eve Dönüş Hiper-Sıçramasını başlat.',
      menu_continue: 'Devam Et',
      menu_continue_none: 'Devam Et (Kayıt Yok)',
      menu_new_game: 'Yeni Oyun',
      menu_sandbox: 'Serbest Mod (Test)',
      menu_badges: 'Rozetler ({earned}/{total})',
      menu_settings: 'Ayarlar',
      menu_save_info: 'Kayıtlı İlerleme: {index}. {planet} // Pençe Sv.{claw} // {built} Gemi Modülü',
      hint_hook: 'Kanca',
      hint_time: 'Zaman Bükücü',
      hint_mag: 'Manyetik Darbe',
      hint_pause: 'Durdur',
      kbd_touch: 'DOKUN',
      kbd_click: 'TIK',

      // Topbar & Common
      sound_on: 'Ses Açık',
      sound_off: 'Ses Kapalı',
      sound_mute_title: 'Sesi Kapat',
      sound_unmute_title: 'Sesi Aç',
      btn_menu: 'Menü',
      btn_reset: 'Sıfırla',
      btn_close: 'Kapat',
      btn_cancel: 'İptal',
      sandbox_badge: 'SANDBOX MODU',
      sandbox_badge_short: 'SANDBOX',
      sandbox_info: 'Hikaye kaydına dokunulmaz (izole RAM oturumu // Rozetler kapalı)',
      sandbox_reset_all: 'Hepsini Sıfırla',
      sandbox_max_all: 'Hepsini Maksimum Yap',
      sandbox_test_warp: 'Warp & Finali Test Et',

      // Hangar Launch & Tabs
      active_planet: 'AKTİF GEZEGEN: {index}. {planet}',
      launch_core_title: 'Çekirdek Aşaması (Aşağıya)',
      launch_orbit_title: 'Yörünge Aşaması (Yukarıya)',
      launch_cta: 'BAŞLAT',
      launch_core_aethel: '45 sn // Titanyum & {mat} (+Atık Kaya 20E){thermal}',
      launch_orbit_aethel: '45 sn // Hurda Devre & {mat} (+Hurda 20E){thermal}',
      launch_core_cryo: '45 sn // Titanyum & {mat} // ERİME TEHLİKESİ{thermal}',
      launch_orbit_cryo: '45 sn // Hurda Devre & {mat} // DONMA TEHLİKESİ{thermal}',
      launch_core_aegis: '45 sn // Titanyum & {mat} // PLAZMA MAYINLARI',
      launch_orbit_aegis: '45 sn // Hurda Devre & {mat} // EMP MAYINLARI',
      launch_core_umbra: '45 sn // Titanyum & {mat} // KARANLIK, FIRTINA & GAYZER',
      launch_orbit_umbra: '45 sn // Hurda Devre & {mat} // KARANLIK, FIRTINA & EMP',
      launch_thermal_hint: ' // Termal Hafıza Aktif',

      tab_shipyard: 'Gemi İnşası',
      tab_upgrades: 'Yükseltmeler & Yetenekler',
      tab_attachments: 'Eklentiler',
      tab_refinery: 'Rafineri & Atölye',
      tab_starmap: 'Yıldız Haritası',

      // Shipyard
      ship_pill_mk1: 'Mk.I Kapsül',
      ship_pill_mk2: 'Mk.II Mekik',
      ship_pill_mk3: 'Mk.III Kruvazör',
      ship_pill_mk4: 'Mk.IV Hiper',
      ship_stages_title: 'İnşa Aşamaları',
      ship_completed: '{ship} Tamamlandı',
      ship_jump_cryo: "Cryo-Pyre'a Sıçra",
      ship_jump_aegis: "Aegis-7'ye Sıçra",
      ship_jump_umbra: "Umbra-9'a Sıçra",
      ship_jump_home: 'Eve Dönüş Sıçraması Başlat',
      ship_lock_mk2: "Önce Aethel'de Kaçış Kapsülü (Mk.I) inşasını tamamla.",
      ship_lock_mk3: "Önce Cryo-Pyre'da Yıldızlararası Mekik (Mk.II) inşasını tamamla.",
      ship_lock_mk4: "Önce Aegis-7'de Derin Sektör Kruvazörü (Mk.III) inşasını tamamla.",
      ship_build_hint: 'Gemi inşası ağırlıklı olarak Yörünge teknolojileri + Çekirdek zırhı gerektirir.',
      stage_built: 'İNŞA EDİLDİ',
      stage_locked: 'KİLİTLİ',
      stage_prev_req: 'Önceki Aşama Gerekli',
      btn_build: 'İNŞA ET',
      btn_missing_mat: 'Malzeme Eksik',

      // Upgrades & Abilities
      sec_upgrades: 'Kanca, Vinç & Çevresel Kalkan Yükseltmeleri (Çekirdek Ağırlıklı)',
      sec_abilities: '3 Seviyeli Aktif Yetenekler & Pasif Sinerjiler',
      upg_current: 'Mevcut: {label}',
      upg_next: 'Sonraki: {label}',
      upg_max: 'MAKSİMUM SEVİYE',
      upg_max_lv3: 'MAKSİMUM SEVİYE (Sv.3)',
      btn_upgrade: 'YÜKSELT',
      ab_key_tag: 'TUŞ: {key}',
      ab_passive_tag: 'PASİF SİNERJİ',
      ab_locked_lv0: 'Kilitli (Sv.0)',
      ab_current: 'Mevcut: {label} // {cost} Enerji',
      ab_planet_req: '{planet} Gezegeni Gerekli',
      ab_unlock_lv1: 'YETENEĞİ AÇ (Sv.1)',
      ab_upgrade_to: "SEVİYE {lvl}'E YÜKSELT",
      ab_active_open: 'AKTİF / AÇIK',
      ab_unlock_passive: 'SİNERJİYİ AÇ',
      sb_test_lvl: 'TEST SEVİYE (Sv.{cur}/{max})',
      sb_test_state: 'TEST DURUM ({state})',
      state_open: 'AÇIK',
      state_closed: 'KAPALI',

      // Hook Attachments (v2.0 Modular System)
      sec_attachments: 'Modüler Kanca Eklentileri ({cur}/{max} Aktif Yuva)',
      att_slot_label: 'AKTİF EKLENTİ YUVALARI ({cur}/{max})',
      att_slot_empty: 'BOŞ YUVA — Görev öncesi satın aldığın eklentileri ücretsiz takabilirsin.',
      att_slot_active: '{name} (Sv.{lvl})',
      att_dual_title: 'Çift Kanca Yuvası (2. Aktif Slot)',
      att_dual_desc: 'Tek seferlik ağır şasi modifikasyonu: Aynı anda 2 aktif kanca eklentisini (ör. Kazıcı Uç + Sonar Modülü) birlikte kullanmanı sağlar.',
      att_dual_unlocked: 'AÇIK // 2 AKTİF YUVA',
      att_dual_locked: 'KİLİTLİ // 1 YUVA',
      att_dual_btn: '2. YUVAYI AÇ',
      att_not_owned: 'Satın Alınmadı (Sv.0)',
      att_equipped_tag: 'TAKILI',
      att_owned_tag: 'ENVANTERDE',
      btn_buy_att: 'SATIN AL (Sv.1)',
      btn_equip: 'TAK',
      btn_unequip: 'ÇIKAR',
      hud_att_badge: '{short} S{lvl}',
      cv_geode_ricochet: '[SEKTİ] Kabuk çok sert — Hangar > Eklentiler sekmesinden Kazıcı Uç tak!',
      cv_geode_arthur_tip: 'A.R.T.H.U.R.: Kabuklu göktaşı standart pençeyle kırılmaz efendim. Hangar\'dan Kazıcı Uç takın.',
      cv_geode_cracked: '[KAZICI] KABUK KIRILDI — {mat} açığa çıktı!',
      cv_geode_instant: '[KAZICI Sv.3] ANINDA YAKALANDI: {mat}',
      cv_geode_float_ricochet: 'KABUK KIRILMADI!',
      cv_geode_float_cracked: 'KABUK KIRILDI!',

      // Refinery & Workshop
      ref_title: 'Malzeme Rafinerisi (Dönüştürme & Sentez)',
      ref_sub: "Fazla ortak malzemeleri dönüştür veya seçili gezegenin özel elementini sentezle. Diğer gezegenlerin özel elementlerini sentezlemek için Yıldız Haritası'ndan ilgili gezegeni seçin.",
      ref_planet_badge: 'SEÇİLİ GEZEGEN: {planet}',
      ref_synth_name: '{mat} Sentezi',
      ref_synth_desc: '{planet} gezegenine özgü {mat} elementini rafineride üret.',
      btn_convert: 'DÖNÜŞTÜR',
      workshop_title: 'Atölye // Sarf Malzemeleri',
      workshop_sub: 'Tehlikeli turlar için tek kullanımlık güvenlik ekipmanı üret.',
      kit_stock: 'Stok: {cur} / {max}',
      kit_name: 'Acil Tamir Kiti (Tek Kullanımlık)',
      kit_ready: '{count} ADET HAZIR',
      kit_empty: 'STOK YOK',
      kit_desc: 'Kanca donarak, eriyerek veya Plazma Mayınıyla kırıldığında otomatik devreye girer: QTE ve bekleme cezası olmadan kancayı anında tamir eder.',
      kit_max: 'Maksimum Stok',
      kit_craft: 'ACİL TAMİR KİTİ ÜRET',
      dismantle_title: 'Parçalama (Geri Dönüşüm)',
      dismantle_sub: 'Fazla bulunan nadir gezegen elementlerini temel kaynaklara (Titanyum & Hurda Devre) ayrıştır.',
      dismantle_badge: 'NADİR -> ORTAK',
      btn_dismantle: 'PARÇALA',
      btn_no_element: 'Element Yok',

      // Star Map
      starmap_title: 'Yıldız Haritası (4 Gezegen + Eve Dönüş)',
      starmap_sub: 'Açık olan gezegenler arasında istediğin zaman geçiş yapıp gelişmiş kancanla eksik elementleri hızla toplayabilirsin.',
      planet_active: 'AKTİF KONUM',
      planet_travel: 'Bu Gezegene Git',
      planet_lock_mk1: 'KİLİTLİ (Mk.I Gerekli)',
      planet_lock_mk2: 'KİLİTLİ (Mk.II Gerekli)',
      planet_lock_mk3: 'KİLİTLİ (Mk.III Gerekli)',
      planet_core_lbl: 'Çekirdek: Titanyum, {mat}',
      planet_orbit_lbl: 'Yörünge: Hurda Devre, {mat}',
      map_locked: 'KİLİTLİ',
      map_here: '[AKTİF KONUM]',
      map_home: 'EVE DÖNÜŞ',
      map_home_ready: 'Sıçramaya Hazır',
      map_home_req: 'Mk.IV Gemi Gerekli',
      map_mk1_req: 'Mk.I Kapsül Gerekli',
      map_mk2_req: 'Mk.II Mekik Gerekli',
      map_mk3_req: 'Mk.III Kruvazör Gerekli',
      map_aethel_sub: 'Kristal & Nav. Çipi',
      map_cryo_sub: 'Magma & Kriyo',
      map_aegis_sub: 'Nötron & Kuantum',
      map_umbra_sub: 'Gölge & Plazma',

      // Mission HUD
      phase_core: 'ÇEKİRDEK',
      phase_orbit: 'YÖRÜNGE',
      hud_claw: 'PENÇE',
      hud_left: 'KALAN',
      hud_paused_suffix: 'DURDU',
      hud_armor_lbl: 'Zırh:',
      hud_armor_ready: 'HAZIR',
      hud_armor_spent: 'TÜKENDİ',
      hud_track: 'Takip',
      hud_pause: 'Durdur',
      hud_energy: 'ENERJİ',
      hud_energy_hint: '(Hurda +20)',
      hud_skill_q_locked: 'Zaman (Kilitli)',
      hud_skill_q_locked_sm: 'Zaman',
      hud_skill_q_lvl: 'Zaman Sv.{lvl}',
      hud_skill_q_lvl_sm: 'Zaman S{lvl}',
      hud_skill_q_active: 'Aktif {sec}s',
      hud_skill_e_locked: 'Manyetik (Kilitli)',
      hud_skill_e_locked_sm: 'Manyetik',
      hud_skill_e_lvl: 'Manyetik Sv.{lvl}',
      hud_skill_e_lvl_sm: 'Many. S{lvl}',
      hud_freeze: 'DONMA TEHLİKESİ',
      hud_melt: 'ERİME TEHLİKESİ',
      hud_plasma_mines: 'PLAZMA MAYIN TARLASI',
      hud_emp_mines: 'SÜRÜKLENEN EMP MAYINLARI',
      hud_active_mines: '{count} AKTİF',
      hud_atmos_stable: 'ATMOSFER STABİL',
      hud_safe: 'GÜVENLİ',
      hud_umbra_storm: 'GÖLGE FIRTINASI // KARANLIK',
      hud_umbra_geysers: 'GÖLGE FIRTINASI // GAYZER',
      hud_storm_label: 'FIRTINA',
      hud_storm_shift: 'YÖN DEĞİŞİYOR',
      hud_storm_lvl1: 'HAFİF',
      hud_storm_lvl2: 'ORTA',
      hud_storm_lvl3: 'ŞİDDETLİ',
      storm_dir_N: 'K',
      storm_dir_NE: 'KD',
      storm_dir_E: 'D',
      storm_dir_SE: 'GD',
      storm_dir_S: 'G',
      storm_dir_SW: 'GB',
      storm_dir_W: 'B',
      storm_dir_NW: 'KB',
      hud_sonar_ready: 'Sonar',
      hud_sonar_cd: '{sec}s',
      cv_umbra_core_warn: 'UMBRA-9 ÇEKİRDEK // [UYARI] KARANLIK, FIRTINA & GAYZER',
      cv_umbra_orbit_warn: 'UMBRA-9 YÖRÜNGE // [UYARI] KARANLIK, FIRTINA & EMP',
      cv_sonar_ping: '[SONAR Sv.{lvl}] RADAR TARAMASI AKTİF ({sec} sn)',
      cv_border_darkness: '[KARANLIK SINIRI] SONAR ÖNERİLİR',
      cv_storm_band: 'FIRTINA KUŞAĞI',
      cv_superheated_float: 'AŞIRI ISINMIŞ (+1 BONUS)',
      cv_superheated_deposit: '+{qty} {mat} (+1 AŞIRI ISINMIŞ!)',
      cv_geyser_warn: 'GAYZER UYARISI!',
      cv_mine_marked: 'MAYIN',
      hud_fullscreen_enter: 'Tam Ekran',
      hud_fullscreen_exit: 'Tam Ekrandan Çık',

      // Live Ship Tracker
      tracker_header: 'GEMİ İNŞA TAKİBİ',
      tracker_all_built: 'Tüm Gemiler İnşa Edildi!',
      tracker_mk3_ready: 'Hiper-Sıçrama Gemisi (Mk.IV) Hazır',
      tracker_home_ready: 'EVE DÖNÜŞ HAZIR',
      tracker_hangar_ready: 'HANGARDA İNŞA HAZIR',
      tracker_stage: 'Aşama {cur}/{total}: {name}',

      // Pause, QTE, Zone Cleared
      pause_badge: 'OYUN DURDURULDU',
      pause_title: 'DURAKLATMA MENÜSÜ',
      pause_sub: 'Sayaç, kanca ve yörünge hareketleri donduruldu. <kbd>ESC</kbd> veya <kbd>P</kbd> ile devam edebilirsin.',
      pause_resume: 'Devam Et',
      pause_hangar_lock: 'Hangara Dön ({sec}s)',
      pause_hangar: 'Hangara Dön',
      pause_abort: 'Turu İptal Et / Ana Menü',
      abort_warn: '<strong>Dikkat:</strong> Bu turda toplanan tüm malzemeler iptal edilecek ve kaydedilmeden Ana Menüye dönülecek!',
      abort_cancel: 'Vazgeç',
      abort_confirm: 'Evet, Turu İptal Et',

      qte_title: 'ACİL KANCA TAMİRİ (QTE)',
      qte_sub: 'Bölüm süresi donduruldu! İmleci <strong>hedef alandayken</strong> <kbd>SPACE</kbd> veya dokunarak durdur; ardından süre akarken makine altında tamir başlar.',
      qte_alarm_plasma: 'PLAZMA MAYINI KANCAYI KIRDI',
      qte_alarm_freeze: 'BOŞ KANCA DONARAK KIRILDI',
      qte_alarm_melt: 'BOŞ KANCA ERİYEREK KIRILDI',
      qte_warn_half: 'Malzeme Yetersiz — Ek +1.5 sn Acil Onarım (Aşırı Şarj bonusu devre dışı)',
      qte_warn_full: 'Tam Maliyet İçin Malzeme Yetersiz — Hata halinde Ek +1.5 sn Acil Onarım',
      qte_rule_good: 'Başarılı: <strong>1 sn</strong> Canlı Tamir // %50 Maliyet',
      qte_rule_bad: 'Hata: <strong>3 sn</strong> Canlı Ceza // Tam Maliyet',
      qte_btn_stop: 'DURDUR [SPACE]',

      zone_badge: 'BÖLGE TAMAMLANDI',
      zone_title: 'Bölge Temizlendi — Tüm Malzemeler Toplandı',
      zone_sub: 'Süre {sec}s kala durduruldu. Haritadaki tüm değerli kaynaklar toplandı!',

      // Warp & Finale
      warp_eyebrow: 'HİPER-SIÇRAMA MOTORU DEVREDE',
      warp_home_title: 'EVE DÖNÜŞ ROTASI',
      warp_home_sub: 'Hiper-sıçrama motoru maksimum güçte... Eve dönüyorsun!',
      warp_planet_title: '{index}. GEZEGEN: {name}',
      warp_planet_sub: 'Yörüngeye yaklaşılıyor...',
      finale_badge: 'HİPER-SIÇRAMA TAMAMLANDI // EVE HOŞ GELDİN',
      finale_title: 'EVE DÖNÜŞ BAŞARILDI!',
      finale_story: "Aethel'in terk edilmiş madenlerinden, Cryo-Pyre'ın dondurucu yörüngesi ve lav denizlerinden, Aegis-7'nin mayınlı savaş enkazından ve Umbra-9'un gölge fırtınalarından sağ çıktın. <strong>Hiper-Sıçrama Gemisi (Mk.IV)</strong> atmosfere süzülürken ufukta evinin mavi ışıkları beliriyor — sonunda ailene ve yuvana kavuştun.",
      finale_continue: 'Oyuna Devam Et',
      finale_menu: 'Ana Menü',
      stat_runs: 'Tamamlanan Sefer',
      stat_collected: 'Toplanan Toplam Kaynak',
      stat_qte: 'Başarılı QTE Tamiri',
      stat_upgrades: 'Toplam Yükseltme',
      stat_badges: 'Kazanılan Rozetler',
      stat_skills: 'Açılan Yetenek ({active} Aktif // {passive} Pasif)',

      // Badges
      badges_eyebrow: 'BAŞARIM KOLEKSİYONU',
      badges_title: 'Görev Rozetleri',
      badges_desc: "Rozetler yalnızca Hikaye Modu'nda kazanılır ve kalıcı olarak saklanır.",
      badge_toast_eyebrow: 'ROZET KAZANILDI',
      badge_earned: 'KAZANILDI',
      badge_locked: 'KİLİTLİ',
      btn_reset_badges: 'Rozetleri Sıfırla',
      btn_reset_badges_confirm: 'Emin misin? Onayla',

      // Modals
      modal_new_eyebrow: 'YENİ OYUN ONAYI',
      modal_new_title: 'Yeni Oyun Başlatılsın mı?',
      modal_new_body: 'Mevcut kayıtlı ilerlemen silinecek ve 1. Gezegen (Aethel) üzerinden sıfırdan başlayacaksın.',
      modal_new_confirm: 'Evet, Sıfırdan Başla',
      modal_reset_eyebrow: 'SİSTEM SIFIRLAMA',
      modal_reset_title: 'Tüm İlerlemeyi Sıfırla?',
      modal_reset_body: 'Envanterin, kanca yükseltmelerin, yeteneklerin, tamir kitlerin, gemi aşamaların ve açık gezegenlerin sıfırlanacak.',
      modal_reset_confirm: 'Evet, Sıfırla',
      modal_planet_eyebrow: 'YENİ GEZEGEN ROTASI AÇILDI',
      modal_planet_title: '{ship} Hazır — {planet} Açıldı!',
      modal_planet_body: "{ship} tamamlandı! Hiper-Sıçrama motorlarını ateşleyerek {planet} gezegenine geçiş yapabilir veya istediğin zaman Yıldız Haritası'ndan geri dönebilirsin.",
      modal_stay: 'Şimdilik Kal',
      modal_jump_to: "{planet}'a Sıçra",
      modal_run_eyebrow: '{planet} // {phase} SEFERİ',
      modal_run_timeup: '45 sn Sefer Süresi Doldu!',
      modal_run_returned: 'Hangara Dönüldü',
      modal_run_collected: 'Toplanan tüm malzemeler hangar envanterine ve gemi inşa takibine aktarıldı:',
      modal_run_empty: 'Bu seferde yeni malzeme toplanmadı. Kanca açını ayarlayıp tekrar fırlat!',
      modal_run_btn: 'Hangarda Devam Et',
      modal_sb_warp_eyebrow: 'SANDBOX TEST ARACI',
      modal_sb_warp_title: 'Warp & Finali Test Et',
      modal_sb_warp_body: 'İstediğin Hiper-Sıçrama sinematiğini veya Eve Dönüş Final ekranını hikayeni etkilemeden doğrudan test edebilirsin:',
      modal_sb_mk1: 'Mk.I - Cryo-Pyre Warp',
      modal_sb_mk2: 'Mk.II - Aegis-7 Warp',
      modal_sb_mk3: 'Mk.III - Umbra-9 Warp',
      modal_sb_mk4: 'Mk.IV - Eve Dönüş & Final',

      // Settings Modal (exact 6 items)
      settings_eyebrow: 'SİSTEM KONFİGÜRASYONU',
      settings_title: 'Ayarlar',
      set_lang: 'Dil / Language',
      set_volume: 'Ana Ses',
      set_graphics: 'Grafik Kalitesi',
      set_gfx_auto: 'OTOMATİK',
      set_gfx_high: 'YÜKSEK',
      set_gfx_perf: 'PERFORMANS',
      set_gfx_status_high: 'Aktif: Yüksek Kalite',
      set_gfx_status_perf: 'Aktif: Performans (Hafif)',
      set_shake: 'Ekran Sarsıntısı',
      set_haptics: 'Dokunmatik Titreşim',
      set_autoskip: 'Ara Sahneleri Atla',
      toggle_on: 'AÇIK',
      toggle_off: 'KAPALI',

      // Cutscene UI
      tc_hint_complete: 'TAMAMLAMAK İÇİN DOKUN / SPACE',
      tc_hint_next: 'SONRAKİ REPLİK İÇİN DOKUN / SPACE',
      tc_hint_finish: 'DEVAM ETMEK İÇİN DOKUN / SPACE',
      tc_hint_sync: 'SİNYAL SENKRONİZE EDİLİYOR...',
      tc_hint_warp: 'HİPER-SIÇRAMA SÜRÜYOR...',
      tc_skip: 'ATLA [ESC]',

      // Canvas In-Game Banners & Floating Texts
      cv_thermal_active: 'TERMAL HAFIZA AKTİF // İlk 10 sn tehlike %50 daha yavaş',
      cv_aegis_core_warn: 'AEGİS-7 ÇEKİRDEK // [UYARI] PLAZMA MAYINLARINA DİKKAT',
      cv_aegis_orbit_warn: 'AEGİS-7 YÖRÜNGE // [UYARI] EMP MAYINLARINA DİKKAT',
      cv_core_start: '{planet} — ÇEKİRDEK KAZISI (45 sn // Yenilenme Yok)',
      cv_orbit_start: '{planet} — YÖRÜNGE TOPLAMA (45 sn // Yenilenme Yok)',
      cv_drone_banner: '[NADİR OLAY] HIZLI KARGO DRONU // +1 {mat} & Tam Enerji',
      cv_shining_float: 'PARLAYAN DAMAR (2x // 6 sn)',
      cv_shining_banner: '[NADİR OLAY] PARLAYAN KRİSTAL DAMARI // 6 sn içinde yakala: 2x Malzeme',
      cv_overcharge_float: 'AŞIRI ŞARJ (+%40 HIZ)',
      cv_tw_locked: "Zaman Bükücü henüz Hangar'dan açılmadı!",
      cv_tw_low: 'Yetersiz Enerji! Zaman Bükücü Sv.{lvl} için {cost} Enerji gerekli.',
      cv_tw_orbit: '[ZAMAN BÜKÜCÜ Sv.{lvl}] Enkazlar {sec} sn %{pct} yavaşladı',
      cv_tw_core: '[ZAMAN BÜKÜCÜ Sv.{lvl}] Salınım {sec} sn %{pct} yavaşladı',
      cv_mp_locked: "Manyetik Darbe henüz Hangar'dan açılmadı!",
      cv_mp_air: 'Manyetik Darbe için kanca havada olmalı!',
      cv_mp_low: 'Yetersiz Enerji! Manyetik Darbe Sv.{lvl} için {cost} Enerji gerekli.',
      cv_mp_hit: '[MANYETİK DARBE Sv.{lvl}] {count} metalik parça kancaya çekildi',
      cv_mp_miss: '[MANYETİK DARBE Sv.{lvl}] Menzilde metalik parça yok',
      cv_armor_float: '[ZIRH] ENERJİ ZIRHI EMİLDİ',
      cv_armor_banner: '[PATLAMA KALKANI Sv.3] Mayın darbesi hasarsız absorbe edildi',
      cv_rocks_destroyed: '{count} Atık Kaya Yok Oldu',
      cv_shield2_float: '[KALKAN] KANCA KORUNDU (Yük Düştü)',
      cv_shield2_banner: '[DARBE SÖNÜMLEYİCİ Sv.{lvl}] Plazma mayını kancayı kıramadı, yük düştü',
      cv_emp_half_float: '[EMP] -%50 ENERJİ // Yük Düştü',
      cv_emp_half_banner: '[EMP BASTIRICI Sv.{lvl}] EMP enerji kaybı %50 azaltıldı, yük düştü',
      cv_emp_zero_float: '[EMP DARBESİ] ENERJİ SIFIRLANDI',
      cv_emp_zero_banner: '[EMP MAYINI] Kanca yükünü düşürdü ve Enerji Barı sıfırlandı',
      cv_kit_float: '[KİT] ACİL TAMİR KİTİ',
      cv_kit_banner: '[ACİL TAMİR KİTİ] Kırılma otomatik olarak onarıldı',
      cv_break_plasma: '[PLAZMA MAYINI] PATLAMA: KANCA KIRILDI',
      cv_break_freeze: '[2. AŞAMA TEHLİKE] BOŞ KANCA DONARAK KIRILDI',
      cv_break_melt: '[2. AŞAMA TEHLİKE] BOŞ KANCA ERİYEREK KIRILDI',
      cv_qte_overcharge: '[QTE BAŞARILI] 1 sn Tamir + 2 Aşırı Şarjlı Atış',
      cv_qte_insuff: '[UYARI] Malzeme Yetersiz // Ek +1.5 sn Acil Onarım ({sec} sn)',
      cv_qte_ok: '[QTE BAŞARILI] Makine tamir ediliyor (1 sn // %50 Tasarruf)',
      cv_qte_fail_insuff: '[QTE HATA] Malzeme Yetersiz // Acil Onarım ({sec} sn)',
      cv_qte_fail: '[QTE HATA] 3 sn Tamir Cezası (Süre akıyor)',
      cv_hook_ready: 'KANCA HAZIR!',
      cv_drone_caught: '[DRON] KARGO DRONU YAKALANDI',
      cv_shining_caught: '[2x PARLAYAN] {mat}',
      cv_multi2: '2x ÇOKLU // {mat}',
      cv_multi3: '3x ÜÇLÜ PENÇE // {mat}',
      cv_drone_deposit: '[DRON] +1 {mat} & TAM ENERJİ',
      cv_shining_deposit: '+{qty} {mat} (2x PARLAYAN!)',
      cv_energy_gain: '+{qty} ENERJİ (Hurda Dönüştürücü)',
      cv_stage1_freeze: '1. AŞAMA DONMA: KANCA YÜKLÜ — KIRILMADI AMA ÇEKİM YAVAŞLADI',
      cv_stage1_melt: '1. AŞAMA ERİME: KANCA YÜKLÜ — KIRILMADI AMA ÇEKİM YAVAŞLADI',
      cv_heavy_slow: 'AĞIR YAVAŞLAMA!',
      cv_speed_normal: 'HIZ NORMALE DÖNDÜ!',
      cv_layer_orbit: '[UZAK YÖRÜNGE] {mat} KATMANI',
      cv_layer_core: '[DERİN KATMAN] {mat} DAMARI',
      cv_border_freeze: '[DONMA SINIRI // -210C] KRİYO-ÇEKİRDEK',
      cv_border_melt: '[ERİME SINIRI // +1400C] MAGMA ALAŞIMI',
      cv_drone_tag: 'KARGO DRONU',
      cv_repairing: 'Tamir Ediliyor... {sec}s',

      // Ship SVG blueprints
      cad_mk1: 'CAD-01 // KAÇIŞ KAPSÜLÜ',
      cad_mk2: 'CAD-02 // YILDIZLARARASI MEKİK',
      cad_mk3: 'CAD-03 // DERİN SEKTÖR KRUVAZÖRÜ',
      cad_mk4: 'CAD-04 // HİPER-SIÇRAMA GEMİSİ',
      plan_mk1: 'PLAN: KAÇIŞ KAPSÜLÜ MK.I // {done}/3 MODÜL',
      plan_mk2: 'PLAN: YILDIZLARARASI MEKİK MK.II // {done}/3 MODÜL',
      plan_mk3: 'PLAN: DERİN SEKTÖR KRUVAZÖRÜ MK.III // {done}/4 MODÜL',
      plan_mk4: 'PLAN: HİPER-SIÇRAMA GEMİSİ MK.IV // {done}/3 MODÜL'
    },

    en: {
      // Main Menu
      menu_badge: 'DEEP SPACE SALVAGE PROTOCOL // MK.V',
      menu_tagline: 'Extract rare minerals from three planetary cores and lost ship tech from orbit; upgrade your claw, shields, and abilities to initiate the ORBITWELD hyper-jump home.',
      menu_continue: 'Continue',
      menu_continue_none: 'Continue (No Save)',
      menu_new_game: 'New Game',
      menu_sandbox: 'Sandbox Mode (Test)',
      menu_badges: 'Badges ({earned}/{total})',
      menu_settings: 'Settings',
      menu_save_info: 'Saved Progress: {index}. {planet} // Claw Lv.{claw} // {built} Ship Modules',
      hint_hook: 'Claw',
      hint_time: 'Time Warp',
      hint_mag: 'Mag. Pulse',
      hint_pause: 'Pause',
      kbd_touch: 'TAP',
      kbd_click: 'CLICK',

      // Topbar & Common
      sound_on: 'Sound On',
      sound_off: 'Muted',
      sound_mute_title: 'Mute Audio',
      sound_unmute_title: 'Unmute Audio',
      btn_menu: 'Menu',
      btn_reset: 'Reset',
      btn_close: 'Close',
      btn_cancel: 'Cancel',
      sandbox_badge: 'SANDBOX MODE',
      sandbox_badge_short: 'SANDBOX',
      sandbox_info: 'Story save untouched (isolated RAM session // Badges disabled)',
      sandbox_reset_all: 'Reset All',
      sandbox_max_all: 'Max All',
      sandbox_test_warp: 'Test Warp & Finale',

      // Hangar Launch & Tabs
      active_planet: 'ACTIVE PLANET: {index}. {planet}',
      launch_core_title: 'Core Phase (Downward)',
      launch_orbit_title: 'Orbit Phase (Upward)',
      launch_cta: 'LAUNCH',
      launch_core_aethel: '45s // Titanium & {mat} (+Slag Rock 20E){thermal}',
      launch_orbit_aethel: '45s // Scrap Circuit & {mat} (+Scrap 20E){thermal}',
      launch_core_cryo: '45s // Titanium & {mat} // MELT HAZARD{thermal}',
      launch_orbit_cryo: '45s // Scrap Circuit & {mat} // FREEZE HAZARD{thermal}',
      launch_core_aegis: '45s // Titanium & {mat} // PLASMA MINES',
      launch_orbit_aegis: '45s // Scrap Circuit & {mat} // EMP MINES',
      launch_core_umbra: '45s // Titanium & {mat} // DARKNESS, STORM & GEYSERS',
      launch_orbit_umbra: '45s // Scrap Circuit & {mat} // DARKNESS, STORM & EMP',
      launch_thermal_hint: ' // Thermal Memory Active',

      tab_shipyard: 'Shipyard',
      tab_upgrades: 'Upgrades & Skills',
      tab_attachments: 'Attachments',
      tab_refinery: 'Refinery & Workshop',
      tab_starmap: 'Star Map',

      // Shipyard
      ship_pill_mk1: 'Mk.I Pod',
      ship_pill_mk2: 'Mk.II Shuttle',
      ship_pill_mk3: 'Mk.III Cruiser',
      ship_pill_mk4: 'Mk.IV Hyper',
      ship_stages_title: 'Build Stages',
      ship_completed: '{ship} Complete',
      ship_jump_cryo: 'Jump to Cryo-Pyre',
      ship_jump_aegis: 'Jump to Aegis-7',
      ship_jump_umbra: 'Jump to Umbra-9',
      ship_jump_home: 'Launch Return Jump',
      ship_lock_mk2: 'Complete the Escape Pod (Mk.I) on Aethel first.',
      ship_lock_mk3: 'Complete the Interstellar Shuttle (Mk.II) on Cryo-Pyre first.',
      ship_lock_mk4: 'Complete the Deep-Sector Cruiser (Mk.III) on Aegis-7 first.',
      ship_build_hint: 'Ship construction primarily requires Orbit tech plus Core armor metals.',
      stage_built: 'BUILT',
      stage_locked: 'LOCKED',
      stage_prev_req: 'Previous Stage Required',
      btn_build: 'BUILD',
      btn_missing_mat: 'Missing Mats',

      // Upgrades & Abilities
      sec_upgrades: 'Claw, Winch & Environmental Shield Upgrades (Core-Focused)',
      sec_abilities: '3-Tier Active Abilities & Passive Synergies',
      upg_current: 'Current: {label}',
      upg_next: 'Next: {label}',
      upg_max: 'MAX LEVEL',
      upg_max_lv3: 'MAX LEVEL (Lv.3)',
      btn_upgrade: 'UPGRADE',
      ab_key_tag: 'KEY: {key}',
      ab_passive_tag: 'PASSIVE SYNERGY',
      ab_locked_lv0: 'Locked (Lv.0)',
      ab_current: 'Current: {label} // {cost} Energy',
      ab_planet_req: 'Requires {planet}',
      ab_unlock_lv1: 'UNLOCK SKILL (Lv.1)',
      ab_upgrade_to: 'UPGRADE TO LV.{lvl}',
      ab_active_open: 'ACTIVE / UNLOCKED',
      ab_unlock_passive: 'UNLOCK SYNERGY',
      sb_test_lvl: 'TEST LEVEL (Lv.{cur}/{max})',
      sb_test_state: 'TEST STATE ({state})',
      state_open: 'ON',
      state_closed: 'OFF',

      // Hook Attachments (v2.0 Modular System)
      sec_attachments: 'Modular Hook Attachments ({cur}/{max} Active Slots)',
      att_slot_label: 'ACTIVE ATTACHMENT SLOTS ({cur}/{max})',
      att_slot_empty: 'EMPTY SLOT — Equip owned attachments for free before launching.',
      att_slot_active: '{name} (Lv.{lvl})',
      att_dual_title: 'Dual Attachment Slot (2nd Active Slot)',
      att_dual_desc: 'One-time heavy chassis upgrade: lets you equip 2 active hook attachments simultaneously (e.g. Drill Bit + Sonar Module).',
      att_dual_unlocked: 'UNLOCKED // 2 ACTIVE SLOTS',
      att_dual_locked: 'LOCKED // 1 SLOT',
      att_dual_btn: 'UNLOCK 2ND SLOT',
      att_not_owned: 'Not Owned (Lv.0)',
      att_equipped_tag: 'EQUIPPED',
      att_owned_tag: 'OWNED',
      btn_buy_att: 'PURCHASE (Lv.1)',
      btn_equip: 'EQUIP',
      btn_unequip: 'UNEQUIP',
      hud_att_badge: '{short} L{lvl}',
      cv_geode_ricochet: '[DEFLECTED] Crust too hard — Equip Drill Bit in Hangar > Attachments!',
      cv_geode_arthur_tip: 'A.R.T.H.U.R.: Standard claws cannot crack encrusted geodes, sir. Equip the Drill Bit in Hangar.',
      cv_geode_cracked: '[DRILL] SHELL CRACKED — {mat} exposed!',
      cv_geode_instant: '[DRILL Lv.3] INSTANT CAPTURE: {mat}',
      cv_geode_float_ricochet: 'SHELL DEFLECTED!',
      cv_geode_float_cracked: 'CRUST CRACKED!',

      // Refinery & Workshop
      ref_title: 'Material Refinery (Convert & Synthesize)',
      ref_sub: "Convert surplus common materials or synthesize the active planet's rare element. Select the corresponding planet on the Star Map to synthesize other planets' unique elements.",
      ref_planet_badge: 'ACTIVE PLANET: {planet}',
      ref_synth_name: '{mat} Synthesis',
      ref_synth_desc: 'Synthesize {planet}\'s unique {mat} in the refinery.',
      btn_convert: 'CONVERT',
      workshop_title: 'Workshop // Consumables',
      workshop_sub: 'Craft single-use safety gear for hazardous runs.',
      kit_stock: 'Stock: {cur} / {max}',
      kit_name: 'Emergency Repair Kit (Single-Use)',
      kit_ready: '{count} READY',
      kit_empty: 'OUT OF STOCK',
      kit_desc: 'Triggers automatically if the claw breaks from freezing, melting, or a Plasma Mine: repairs instantly with no QTE or downtime.',
      kit_max: 'Max Stock',
      kit_craft: 'CRAFT REPAIR KIT',
      dismantle_title: 'Dismantle (Recycle)',
      dismantle_sub: 'Break down surplus rare planetary elements into base materials (Titanium & Scrap Circuit).',
      dismantle_badge: 'RARE -> COMMON',
      btn_dismantle: 'DISMANTLE',
      btn_no_element: 'No Element',

      // Star Map
      starmap_title: 'Star Map (4 Planets + Return Home)',
      starmap_sub: 'Travel freely between unlocked planets anytime to gather missing elements with your upgraded claw.',
      planet_active: 'ACTIVE LOCATION',
      planet_travel: 'Travel Here',
      planet_lock_mk1: 'LOCKED (Mk.I Required)',
      planet_lock_mk2: 'LOCKED (Mk.II Required)',
      planet_lock_mk3: 'LOCKED (Mk.III Required)',
      planet_core_lbl: 'Core: Titanium, {mat}',
      planet_orbit_lbl: 'Orbit: Scrap Circuit, {mat}',
      map_locked: 'LOCKED',
      map_here: '[CURRENT]',
      map_home: 'RETURN HOME',
      map_home_ready: 'Ready to Jump',
      map_home_req: 'Mk.IV Ship Required',
      map_mk1_req: 'Mk.I Pod Required',
      map_mk2_req: 'Mk.II Shuttle Required',
      map_mk3_req: 'Mk.III Cruiser Required',
      map_aethel_sub: 'Crystal & Nav Chip',
      map_cryo_sub: 'Magma & Cryo',
      map_aegis_sub: 'Neutron & Quantum',
      map_umbra_sub: 'Umbra & Plasma',

      // Mission HUD (compact for mobile EN!)
      phase_core: 'CORE',
      phase_orbit: 'ORBIT',
      hud_claw: 'CLAW',
      hud_left: 'LEFT',
      hud_paused_suffix: 'PAUSED',
      hud_armor_lbl: 'Armor:',
      hud_armor_ready: 'READY',
      hud_armor_spent: 'SPENT',
      hud_track: 'Track',
      hud_pause: 'Pause',
      hud_energy: 'ENERGY',
      hud_energy_hint: '(Scrap +20)',
      hud_skill_q_locked: 'Time (Locked)',
      hud_skill_q_locked_sm: 'Time',
      hud_skill_q_lvl: 'Time Lv.{lvl}',
      hud_skill_q_lvl_sm: 'Time L{lvl}',
      hud_skill_q_active: 'Active {sec}s',
      hud_skill_e_locked: 'Mag. (Locked)',
      hud_skill_e_locked_sm: 'Mag.',
      hud_skill_e_lvl: 'Mag. Lv.{lvl}',
      hud_skill_e_lvl_sm: 'Mag. L{lvl}',
      hud_freeze: 'FREEZE RISK',
      hud_melt: 'MELT RISK',
      hud_plasma_mines: 'PLASMA MINEFIELD',
      hud_emp_mines: 'DRIFTING EMP MINES',
      hud_active_mines: '{count} ACTIVE',
      hud_atmos_stable: 'ATMOS STABLE',
      hud_safe: 'SAFE',
      hud_umbra_storm: 'SHADOW STORM // DARKNESS',
      hud_umbra_geysers: 'SHADOW STORM // GEYSERS',
      hud_storm_label: 'STORM',
      hud_storm_shift: 'SHIFTING',
      hud_storm_lvl1: 'MILD',
      hud_storm_lvl2: 'MODERATE',
      hud_storm_lvl3: 'SEVERE',
      storm_dir_N: 'N',
      storm_dir_NE: 'NE',
      storm_dir_E: 'E',
      storm_dir_SE: 'SE',
      storm_dir_S: 'S',
      storm_dir_SW: 'SW',
      storm_dir_W: 'W',
      storm_dir_NW: 'NW',
      hud_sonar_ready: 'Sonar',
      hud_sonar_cd: '{sec}s',
      cv_umbra_core_warn: 'UMBRA-9 CORE // [WARNING] DARKNESS, STORMS & GEYSERS',
      cv_umbra_orbit_warn: 'UMBRA-9 ORBIT // [WARNING] DARKNESS, STORMS & EMP',
      cv_sonar_ping: '[SONAR Lv.{lvl}] RADAR SWEEP ACTIVE ({sec}s)',
      cv_border_darkness: '[DARKNESS ZONE] SONAR RECOMMENDED',
      cv_storm_band: 'STORM SHEAR',
      cv_superheated_float: 'SUPERHEATED (+1 BONUS)',
      cv_superheated_deposit: '+{qty} {mat} (+1 SUPERHEATED!)',
      cv_geyser_warn: 'GEYSER ALERT!',
      cv_mine_marked: 'MINE',
      hud_fullscreen_enter: 'Fullscreen',
      hud_fullscreen_exit: 'Exit Fullscreen',

      // Live Ship Tracker
      tracker_header: 'SHIP BUILD TRACKER',
      tracker_all_built: 'All Ships Complete!',
      tracker_mk3_ready: 'Hyper-Jump Vessel (Mk.IV) Ready',
      tracker_home_ready: 'RETURN JUMP READY',
      tracker_hangar_ready: 'READY IN HANGAR',
      tracker_stage: 'Stage {cur}/{total}: {name}',

      // Pause, QTE, Zone Cleared
      pause_badge: 'GAME PAUSED',
      pause_title: 'PAUSE MENU',
      pause_sub: 'Timer, claw, and orbital drift are frozen. Press <kbd>ESC</kbd> or <kbd>P</kbd> to resume.',
      pause_resume: 'Resume',
      pause_hangar_lock: 'Return to Hangar ({sec}s)',
      pause_hangar: 'Return to Hangar',
      pause_abort: 'Abort Run / Main Menu',
      abort_warn: '<strong>Warning:</strong> All materials collected during this run will be discarded without saving!',
      abort_cancel: 'Cancel',
      abort_confirm: 'Yes, Abort Run',

      qte_title: 'EMERGENCY CLAW REPAIR (QTE)',
      qte_sub: 'Round timer paused! Stop the cursor inside the <strong>target zone</strong> with <kbd>SPACE</kbd> or tap; live repair then runs under the rig.',
      qte_alarm_plasma: 'PLASMA MINE SHATTERED CLAW',
      qte_alarm_freeze: 'EMPTY CLAW FROZE & SNAPPED',
      qte_alarm_melt: 'EMPTY CLAW MELTED & SNAPPED',
      qte_warn_half: 'Insufficient Materials — +1.5s Emergency Repair Penalty (Overcharge disabled)',
      qte_warn_full: 'Insufficient for Full Cost — +1.5s Emergency Repair Penalty on Miss',
      qte_rule_good: 'Success: <strong>1s</strong> Live Repair // 50% Cost',
      qte_rule_bad: 'Miss: <strong>3s</strong> Live Penalty // Full Cost',
      qte_btn_stop: 'STOP [SPACE]',

      zone_badge: 'SECTOR CLEARED',
      zone_title: 'Sector Cleared — All Materials Collected',
      zone_sub: 'Timer stopped with {sec}s remaining. All valuable resources have been secured!',

      // Warp & Finale
      warp_eyebrow: 'HYPER-JUMP DRIVE ENGAGED',
      warp_home_title: 'RETURN HOME COURSE',
      warp_home_sub: 'Hyper-jump drive at maximum output... Heading home!',
      warp_planet_title: 'PLANET {index}: {name}',
      warp_planet_sub: 'Approaching orbit...',
      finale_badge: 'HYPER-JUMP COMPLETE // WELCOME HOME',
      finale_title: 'RETURN HOME ACHIEVED!',
      finale_story: "You survived Aethel's abandoned mines, Cryo-Pyre's frozen orbit and magma depths, Aegis-7's mined fleet graveyard, and Umbra-9's shadow storms. As the <strong>Hyper-Jump Vessel (Mk.IV)</strong> glides through the atmosphere, the blue lights of home appear on the horizon.",
      finale_continue: 'Continue Playing',
      finale_menu: 'Main Menu',
      stat_runs: 'Completed Runs',
      stat_collected: 'Total Salvaged',
      stat_qte: 'QTE Repairs',
      stat_upgrades: 'Total Upgrades',
      stat_badges: 'Badges Earned',
      stat_skills: 'Skills ({active} Active // {passive} Passive)',

      // Badges
      badges_eyebrow: 'ACHIEVEMENT COLLECTION',
      badges_title: 'Mission Badges',
      badges_desc: 'Badges are earned exclusively in Story Mode and saved permanently.',
      badge_toast_eyebrow: 'BADGE UNLOCKED',
      badge_earned: 'EARNED',
      badge_locked: 'LOCKED',
      btn_reset_badges: 'Reset Badges',
      btn_reset_badges_confirm: 'Are you sure? Confirm',

      // Modals
      modal_new_eyebrow: 'NEW GAME CONFIRMATION',
      modal_new_title: 'Start a New Game?',
      modal_new_body: 'Your saved progress will be erased and you will restart from Planet 1 (Aethel).',
      modal_new_confirm: 'Yes, Start Fresh',
      modal_reset_eyebrow: 'SYSTEM RESET',
      modal_reset_title: 'Reset All Progress?',
      modal_reset_body: 'Your inventory, claw upgrades, abilities, repair kits, ship stages, and unlocked planets will be reset.',
      modal_reset_confirm: 'Yes, Reset',
      modal_planet_eyebrow: 'NEW PLANET ROUTE UNLOCKED',
      modal_planet_title: '{ship} Ready — {planet} Unlocked!',
      modal_planet_body: '{ship} is complete! Fire your hyper-jump drive to travel to {planet}, or switch planets anytime from the Star Map.',
      modal_stay: 'Stay Here',
      modal_jump_to: 'Jump to {planet}',
      modal_run_eyebrow: '{planet} // {phase} RUN',
      modal_run_timeup: '45s Run Complete!',
      modal_run_returned: 'Returned to Hangar',
      modal_run_collected: 'All salvaged materials have been transferred to your hangar inventory and ship tracker:',
      modal_run_empty: 'No new materials collected on this run. Line up your angle and launch again!',
      modal_run_btn: 'Continue in Hangar',
      modal_sb_warp_eyebrow: 'SANDBOX TEST TOOL',
      modal_sb_warp_title: 'Test Warp & Finale',
      modal_sb_warp_body: 'Preview any hyper-jump cinematic or the ORBITWELD Finale screen without affecting your story save:',
      modal_sb_mk1: 'Mk.I - Cryo-Pyre Warp',
      modal_sb_mk2: 'Mk.II - Aegis-7 Warp',
      modal_sb_mk3: 'Mk.III - Umbra-9 Warp',
      modal_sb_mk4: 'Mk.IV - Return Home Finale',

      // Settings Modal
      settings_eyebrow: 'SYSTEM CONFIGURATION',
      settings_title: 'Settings',
      set_lang: 'Language / Dil',
      set_volume: 'Master Volume',
      set_graphics: 'Graphics Quality',
      set_gfx_auto: 'AUTO',
      set_gfx_high: 'HIGH',
      set_gfx_perf: 'PERFORMANCE',
      set_gfx_status_high: 'Active: High Quality',
      set_gfx_status_perf: 'Active: Performance (Lite)',
      set_shake: 'Screen Shake',
      set_haptics: 'Haptics',
      set_autoskip: 'Auto-Skip Cutscenes',
      toggle_on: 'ON',
      toggle_off: 'OFF',

      // Cutscene UI
      tc_hint_complete: 'TAP / SPACE TO COMPLETE',
      tc_hint_next: 'TAP / SPACE FOR NEXT LINE',
      tc_hint_finish: 'TAP / SPACE TO CONTINUE',
      tc_hint_sync: 'SYNCHRONIZING SIGNAL...',
      tc_hint_warp: 'HYPER-JUMP IN PROGRESS...',
      tc_skip: 'SKIP [ESC]',

      // Canvas In-Game Banners & Floating Texts
      cv_thermal_active: 'THERMAL MEMORY ACTIVE // Hazard 50% slower for 10s',
      cv_aegis_core_warn: 'AEGIS-7 CORE // [WARNING] WATCH FOR PLASMA MINES',
      cv_aegis_orbit_warn: 'AEGIS-7 ORBIT // [WARNING] WATCH FOR EMP MINES',
      cv_core_start: '{planet} — CORE EXCAVATION (45s // No Respawn)',
      cv_orbit_start: '{planet} — ORBITAL SALVAGE (45s // No Respawn)',
      cv_drone_banner: '[RARE EVENT] FAST CARGO DRONE // +1 {mat} & Full Energy',
      cv_shining_float: 'SHINING VEIN (2x // 6s)',
      cv_shining_banner: '[RARE EVENT] SHINING CRYSTAL VEIN // Catch in 6s for 2x Yield',
      cv_overcharge_float: 'OVERCHARGE (+40% SPEED)',
      cv_tw_locked: 'Time Warp not unlocked in Hangar yet!',
      cv_tw_low: 'Low Energy! Time Warp Lv.{lvl} needs {cost} Energy.',
      cv_tw_orbit: '[TIME WARP Lv.{lvl}] Debris slowed {pct}% for {sec}s',
      cv_tw_core: '[TIME WARP Lv.{lvl}] Swing slowed {pct}% for {sec}s',
      cv_mp_locked: 'Magnetic Pulse not unlocked in Hangar yet!',
      cv_mp_air: 'Claw must be airborne to fire Magnetic Pulse!',
      cv_mp_low: 'Low Energy! Magnetic Pulse Lv.{lvl} needs {cost} Energy.',
      cv_mp_hit: '[MAGNETIC PULSE Lv.{lvl}] Pulled {count} metallic pieces',
      cv_mp_miss: '[MAGNETIC PULSE Lv.{lvl}] No metallic targets in range',
      cv_armor_float: '[ARMOR] IMPACT ABSORBED',
      cv_armor_banner: '[BLAST SHIELD Lv.3] Mine strike completely absorbed',
      cv_rocks_destroyed: '{count} Slag Rocks Vaporized',
      cv_shield2_float: '[SHIELD] CLAW SAVED (Cargo Lost)',
      cv_shield2_banner: '[IMPACT DAMPER Lv.{lvl}] Plasma mine deflected, cargo dropped',
      cv_emp_half_float: '[EMP] -50% ENERGY // Cargo Lost',
      cv_emp_half_banner: '[EMP SUPPRESSOR Lv.{lvl}] EMP drain halved, cargo dropped',
      cv_emp_zero_float: '[EMP BLAST] ENERGY DRAINED',
      cv_emp_zero_banner: '[EMP MINE] Cargo dropped and Energy Bar drained!',
      cv_kit_float: '[KIT] EMERGENCY REPAIR KIT',
      cv_kit_banner: '[REPAIR KIT] Claw fracture repaired automatically',
      cv_break_plasma: '[PLASMA MINE] DETONATION: CLAW SHATTERED',
      cv_break_freeze: '[STAGE 2 HAZARD] EMPTY CLAW FROZE & SNAPPED',
      cv_break_melt: '[STAGE 2 HAZARD] EMPTY CLAW MELTED & SNAPPED',
      cv_qte_overcharge: '[QTE SUCCESS] 1s Repair + 2 Overcharged Shots',
      cv_qte_insuff: '[WARNING] Low Materials // +1.5s Emergency Repair ({sec}s)',
      cv_qte_ok: '[QTE SUCCESS] Repairing rig (1s // 50% Saved)',
      cv_qte_fail_insuff: '[QTE MISS] Low Materials // Emergency Repair ({sec}s)',
      cv_qte_fail: '[QTE MISS] 3s Repair Penalty (Clock running)',
      cv_hook_ready: 'CLAW READY!',
      cv_drone_caught: '[DRONE] CARGO DRONE CAUGHT',
      cv_shining_caught: '[2x SHINING] {mat}',
      cv_multi2: '2x MULTI // {mat}',
      cv_multi3: '3x TRIPLE CLAW // {mat}',
      cv_drone_deposit: '[DRONE] +1 {mat} & FULL ENERGY',
      cv_shining_deposit: '+{qty} {mat} (2x SHINING!)',
      cv_energy_gain: '+{qty} ENERGY (Scrap Converter)',
      cv_stage1_freeze: 'STAGE 1 FREEZE: LOADED CLAW SURVIVED — RETRACT SLOWED',
      cv_stage1_melt: 'STAGE 1 MELT: LOADED CLAW SURVIVED — RETRACT SLOWED',
      cv_heavy_slow: 'HEAVY SLOWDOWN!',
      cv_speed_normal: 'SPEED RESTORED!',
      cv_layer_orbit: '[FAR ORBIT] {mat} LAYER',
      cv_layer_core: '[DEEP LAYER] {mat} VEIN',
      cv_border_freeze: '[FREEZE LINE // -210C] CRYO-CORE ZONE',
      cv_border_melt: '[MELT LINE // +1400C] MAGMA ALLOY ZONE',
      cv_drone_tag: 'CARGO DRONE',
      cv_repairing: 'Repairing... {sec}s',

      // Ship SVG blueprints
      cad_mk1: 'CAD-01 // ESCAPE POD',
      cad_mk2: 'CAD-02 // INTERSTELLAR SHUTTLE',
      cad_mk3: 'CAD-03 // DEEP-SECTOR CRUISER',
      cad_mk4: 'CAD-04 // HYPER-JUMP VESSEL',
      plan_mk1: 'PLAN: ESCAPE POD MK.I // {done}/3 MODULES',
      plan_mk2: 'PLAN: INTERSTELLAR SHUTTLE MK.II // {done}/3 MODULES',
      plan_mk3: 'PLAN: DEEP-SECTOR CRUISER MK.III // {done}/4 MODULES',
      plan_mk4: 'PLAN: HYPER-JUMP VESSEL MK.IV // {done}/3 MODULES'
    }
  };

  // English overrides for GameData entities (TR falls back straight to data.js!)
  const EN_DATA = {
    materials: {
      titanium: { name: 'Titanium', short: 'Ti', desc: 'Common Core ore found only in Core (downward) runs; used for claw and shield upgrades.' },
      circuit: { name: 'Scrap Circuit', short: 'SC', desc: 'Common Orbit electronics found only in Orbit (upward) runs; key for ship construction.' },
      aethelCrystal: { name: 'Aethel Crystal', short: 'AC', desc: 'Planet 1 (Aethel) Core crystal. Non-magnetic; critical for claw and ship cores.' },
      navChip: { name: 'Nav Chip', short: 'NC', desc: 'Planet 1 (Aethel) Orbit tech. Required for Escape Pod and star routing computers.' },
      magmaAlloy: { name: 'Magma Alloy', short: 'MA', desc: 'Planet 2 (Cryo-Pyre) Core alloy extracted from the +1400°C molten layer.' },
      cryoCore: { name: 'Cryo-Core', short: 'CC', desc: 'Planet 2 (Cryo-Pyre) Orbit cooling cell drifting in the -210°C freeze layer.' },
      neutronAlloy: { name: 'Neutron Alloy', short: 'NA', desc: 'Planet 3 (Aegis-7) ultra-dense Core metal guarded by Plasma Mines.' },
      quantumCore: { name: 'Quantum Core', short: 'QC', desc: 'Planet 3 (Aegis-7) hyper-jump tech drifting among EMP Mines.' },
      umbraAlloy: { name: 'Umbra Alloy', short: 'UA', desc: 'Planet 4 (Umbra-9) deep-shadow alloy forged near tidal plasma geysers.' },
      plasmaCell: { name: 'Plasma Core', short: 'PC', desc: 'Planet 4 (Umbra-9) storm-band energy cell drifting in dark orbit.' }
    },
    junk: {
      slagRock: 'Slag Rock',
      spaceScrap: 'Space Scrap'
    },
    planets: {
      aethel: {
        subtitle: 'Abandoned Mining Colony',
        description: 'Stable atmosphere. Core yields Titanium & Aethel Crystal; Orbit yields Scrap Circuit & Nav Chip.'
      },
      cryopyre: {
        subtitle: 'Glacial Orbit & Magma Core',
        description: 'Dual climate hazard! Core holds Magma Alloy (+1400°C melt), Orbit holds Cryo-Core (-210°C freeze).'
      },
      aegis7: {
        subtitle: 'Fleet Graveyard & Minefield',
        description: 'High-risk war wreckage! Core has Plasma Mines & Neutron Alloy; Orbit has EMP Mines & Quantum Core.'
      },
      umbra9: {
        subtitle: 'Shadow Storm & Dark Sector',
        description: 'Deep darkness, 8-direction shifting storm currents, and tidal geysers! Scan with Sonar Module to salvage Umbra Alloy & Plasma Core.'
      }
    },
    ships: {
      mk1: {
        name: 'Escape Pod (Mk.I)',
        description: 'Emergency salvage pod to break Aethel orbit and jump to the Cryo-Pyre system.'
      },
      mk2: {
        name: 'Interstellar Shuttle (Mk.II)',
        description: 'Mid-class exploration shuttle combining Aethel and Cryo-Pyre tech to reach Aegis-7.'
      },
      mk3: {
        name: 'Deep-Sector Cruiser (Mk.III)',
        description: 'Armored quantum cruiser built from Aegis-7 salvage to breach Sector 4: Umbra-9.'
      },
      mk4: {
        name: 'Hyper-Jump Vessel (Mk.IV)',
        description: 'Final interstellar return ship forged from Umbra Alloy and Plasma Cores to launch the hyper-jump home.'
      }
    },
    stages: {
      mk1_hull: 'Pod Frame & Circuits',
      mk1_nav: 'Orbital Navigation Computer',
      mk1_thruster: 'Atmosphere Escape Thruster',
      mk2_armor: 'Thermal Armored Hull',
      mk2_nav: 'Cryogenic Route Core',
      mk2_fusion: 'Dual-Climate Drive & Aegis Scanner',
      mk3_hull: 'Neutron-Reinforced Main Hull',
      mk3_nav: 'Quantum Route & Star Matrix',
      mk3_reactor: 'Tri-Planet Fusion Reactor',
      mk3_warp: 'Shadow-Sector Jump Drive (Umbra-9)',
      mk4_hull: 'Shadow-Armored Hyper Hull',
      mk4_core: 'Plasma Fusion Core',
      mk4_hyperdrive: 'Interstellar Return Hyperdrive'
    },
    upgrades: {
      multiGrab: {
        name: 'Multi-Grab Claw (Capacity)',
        levels: [
          { label: 'Level 1 (Capacity: 1)', desc: 'Grabs the first material contacted and retracts immediately.' },
          { label: 'Level 2 (Capacity: 2)', desc: 'Continues along the same line after the 1st grab to catch a 2nd piece.' },
          { label: 'Level 3 (Capacity: 3)', desc: 'Can skewer and retrieve up to 3 pieces in a single launch.' }
        ]
      },
      winchMotor: {
        name: 'High-Torque Winch',
        levels: [
          { label: 'Level 1 (Standard)', desc: 'Standard launch and retrieval torque.' },
          { label: 'Level 2 (+38% Torque / -38% Weight)', desc: 'Cuts heavy ore drag by 38% and boosts retrieval speed by 38%.' },
          { label: 'Level 3 (+78% Torque / -64% Weight)', desc: 'Cuts ultra-heavy late-game ore drag by 64% and boosts speed by 78%.' }
        ]
      },
      thermalCoating: {
        name: 'Thermal Coating (Freeze Shield)',
        levels: [
          { label: 'None (0% Resist)', desc: 'No protection against Cryo-Pyre\'s freezing upper orbit.' },
          { label: 'Level 1 (35% Slower)', desc: 'Slows Orbit freeze bar fill rate by 35%.' },
          { label: 'Level 2 (65% Slower)', desc: 'Slows Orbit freeze bar fill rate by 65%.' },
          { label: 'Level 3 (85% Slower + Zero Drag)', desc: 'Slows freeze bar by 85% and eliminates boundary speed drag.' }
        ]
      },
      heatShield: {
        name: 'Heat Shield (Melt Shield)',
        levels: [
          { label: 'None (0% Resist)', desc: 'No protection against Cryo-Pyre\'s molten magma core.' },
          { label: 'Level 1 (35% Slower)', desc: 'Slows Core melt bar fill rate by 35%.' },
          { label: 'Level 2 (65% Slower)', desc: 'Slows Core melt bar fill rate by 65%.' },
          { label: 'Level 3 (85% Slower + Zero Drag)', desc: 'Slows melt bar by 85% and removes magma boundary drag.' }
        ]
      },
      blastShield: {
        name: 'Blast Shield (Mine Defense)',
        levels: [
          { label: 'None (No Defense)', desc: 'No protection against Aegis-7 Plasma and EMP mines.' },
          { label: 'Level 1 (EMP Suppressor)', desc: 'Slows orbital EMP mine speed by 20% and reduces EMP energy loss by 50%.' },
          { label: 'Level 2 (Impact Damper)', desc: 'Includes Lv.1 plus Plasma mines no longer break the claw (no QTE); only drops cargo with knockback.' },
          { label: 'Level 3 (Energy Armor)', desc: 'Absorbs 1 mine strike (Plasma or EMP) per run completely: no break, no cargo loss, no energy drain.' }
        ]
      }
    },
    abilities: {
      timeWarp: {
        name: 'Time Warp',
        desc: 'Slows the mission timer and moving hazards while accelerating your claw for free bonus seconds.',
        levels: [
          { label: 'Lv.1 (Aethel)', desc: '4.2s // 24 Energy // Timer 55% slower, claw +18% faster.' },
          { label: 'Lv.2 (Cryo-Pyre)', desc: '5.8s // 20 Energy // Timer 64% slower, claw +28% faster.' },
          { label: 'Lv.3 (Aegis-7)', desc: '7.2s // 16 Energy // Timer 72% slower, claw +38% faster.' }
        ]
      },
      magneticPulse: {
        name: 'Magnetic Pulse',
        desc: 'Pulls metallic salvage from a wide cone, boosts retract speed, auto-snatches 1 extra metal at Lv.2–3, and extracts bonus yield.',
        levels: [
          { label: 'Lv.1 (Aethel)', desc: '245px radius // 22 Energy // Pulls metals, +18% speed (20% +1 yield).' },
          { label: 'Lv.2 (Cryo-Pyre)', desc: '330px radius // 18 Energy // +32% speed + auto-snatches 1 metal (45% +1 yield).' },
          { label: 'Lv.3 (Aegis-7)', desc: '430px radius // 15 Energy // +45% speed + wide auto-snatch (70% +1 yield).' }
        ]
      },
      thermalMemory: {
        name: 'Thermal Memory',
        desc: 'Switching Core <-> Orbit on the same planet slows environmental freeze/melt buildup by 50% for the first 10s.'
      },
      overchargedQte: {
        name: 'Overcharged QTE',
        desc: 'A funded successful QTE repair boosts your next 2 claw launches by +40% speed.'
      }
    },
    attachments: {
      drill: {
        name: 'Drill Bit',
        shortName: 'Drill',
        desc: 'Shatters the hardened crust of Encrusted Asteroids (Geodes) and grants +1 bonus yield (2x) on revealed rare ores.',
        levels: [
          { label: 'Level 1 (Basic Drill)', desc: 'Cracks geodes in 1 strike; 40% chance for 2x (+1 bonus) rare ore, 15% instant grab.' },
          { label: 'Level 2 (Diamond Tip)', desc: '72% chance for 2x rare planetary ore plus 35% instant auto-capture on crack.' },
          { label: 'Level 3 (Plasma Auger)', desc: '90% chance for 2x rare ore plus 65% instant capture and retraction on impact.' }
        ]
      },
      sonar: {
        name: 'Sonar Module',
        shortName: 'Sonar',
        desc: 'Emits an expanding cyan radar pulse from the rig to reveal hidden ores, geodes, and mines inside darkness (Key: F).',
        levels: [
          { label: 'Level 1 (Basic Scanner)', desc: 'Medium scan range // 4.0s reveal duration // 6.5s cooldown.' },
          { label: 'Level 2 (Deep Resonance)', desc: 'Wide scan range // 5.5s reveal duration // 4.5s cooldown.' },
          { label: 'Level 3 (Full Sector Radar)', desc: 'Full-map scan range // 7.5s reveal duration // Marks mines with crisp red warning brackets.' }
        ]
      }
    },
    recipes: {
      ti_to_circuit: { name: 'Circuit Synthesis', desc: 'Refine surplus Titanium ore into electronic scrap circuits.' },
      circuit_to_ti: { name: 'Titanium Recovery', desc: 'Extract high-purity Titanium ingots from scrap circuits.' },
      dismantle_aethel: { name: 'Dismantle Aethel Crystal', desc: 'Break down surplus Aethel Crystal into base resources.' },
      dismantle_navchip: { name: 'Dismantle Nav Chip', desc: 'Salvage base materials from spare Nav Chips.' },
      dismantle_magma: { name: 'Dismantle Magma Alloy', desc: 'Smelt Magma Alloy into Titanium and Scrap Circuits.' },
      dismantle_cryo: { name: 'Dismantle Cryo-Core', desc: 'Disassemble a Cryo-Core cell for base materials.' },
      dismantle_neutron: { name: 'Dismantle Neutron Alloy', desc: 'Split dense Neutron Alloy into high-yield base resources.' },
      dismantle_quantum: { name: 'Dismantle Quantum Core', desc: 'Recover Titanium and circuits from a Quantum Core.' },
      dismantle_umbra: { name: 'Dismantle Umbra Alloy', desc: 'Break down dense Umbra Alloy into high-yield base materials.' },
      dismantle_plasma: { name: 'Dismantle Plasma Core', desc: 'Recover Titanium and circuits from a Plasma Core.' }
    },
    badges: {
      triple_hunter: { name: 'Triple Hunter', desc: 'Catch 3 items in a single Multi-Grab launch.' },
      flawless_mechanic: { name: 'Flawless Mechanic', desc: 'Complete 3 consecutive QTE repairs without missing.' },
      minefield_master: { name: 'Minefield Master', desc: 'Finish a run on Aegis-7 without hitting any mine.' },
      loot_hunter: { name: 'Bounty Hunter', desc: 'Catch a Fast Cargo Drone or a Shining Crystal Vein.' },
      full_clear: { name: 'Full Clear', desc: 'Collect every salvageable item on a map before time runs out.' },
      homebound: { name: 'Return Home', desc: 'Complete Mk.IV and reach the ORBITWELD Finale screen.' }
    }
  };

  function init(lang) {
    currentLang = (lang === 'tr' || lang === 'en') ? lang : 'en';
    applyDocumentLang();
  }

  function applyDocumentLang() {
    try {
      document.documentElement.lang = currentLang;
    } catch (e) {
      // ignore
    }
    hydrateStaticText();
  }

  function hydrateStaticText() {
    if (typeof document === 'undefined') return;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      if (el.dataset.i18nHtml === '1') {
        el.innerHTML = t(key);
      } else {
        el.textContent = t(key);
      }
    });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      el.title = t(el.dataset.i18nTitle);
    });
  }

  function setLang(lang) {
    if (lang !== 'tr' && lang !== 'en') return;
    currentLang = lang;
    applyDocumentLang();
    for (const fn of listeners) {
      try { fn(currentLang); } catch (e) { /* ignore */ }
    }
  }

  function onChange(fn) {
    if (typeof fn === 'function') listeners.push(fn);
  }

  function t(key, vars) {
    const dict = UI[currentLang] || UI.en;
    let str = (key in dict) ? dict[key] : ((key in UI.tr) ? UI.tr[key] : key);
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        str = str.replaceAll(`{${k}}`, String(v));
      }
    }
    return str;
  }

  function upper(str) {
    return String(str || '').toLocaleUpperCase(currentLang === 'tr' ? 'tr-TR' : 'en-US');
  }

  // Entity localization helpers (fall back cleanly to window.GameData Turkish strings)
  function matName(id) {
    if (currentLang === 'en' && EN_DATA.materials[id]) return EN_DATA.materials[id].name;
    return window.GameData?.MATERIALS[id]?.name || id;
  }
  function matShort(id) {
    if (currentLang === 'en' && EN_DATA.materials[id]) return EN_DATA.materials[id].short;
    return window.GameData?.MATERIALS[id]?.short || id;
  }
  function matDesc(id) {
    if (currentLang === 'en' && EN_DATA.materials[id]) return EN_DATA.materials[id].desc;
    return window.GameData?.MATERIALS[id]?.desc || '';
  }
  function junkName(id) {
    if (currentLang === 'en' && EN_DATA.junk[id]) return EN_DATA.junk[id];
    return window.GameData?.JUNK_ITEMS[id]?.name || id;
  }
  function planetSub(id) {
    if (currentLang === 'en' && EN_DATA.planets[id]) return EN_DATA.planets[id].subtitle;
    return window.GameData?.PLANETS[id]?.subtitle || '';
  }
  function planetDesc(id) {
    if (currentLang === 'en' && EN_DATA.planets[id]) return EN_DATA.planets[id].description;
    return window.GameData?.PLANETS[id]?.description || '';
  }
  function shipName(id) {
    if (currentLang === 'en' && EN_DATA.ships[id]) return EN_DATA.ships[id].name;
    return window.GameData?.SHIPS.find(s => s.id === id)?.name || id;
  }
  function shipDesc(id) {
    if (currentLang === 'en' && EN_DATA.ships[id]) return EN_DATA.ships[id].description;
    return window.GameData?.SHIPS.find(s => s.id === id)?.description || '';
  }
  function stageName(stageId, fallback) {
    if (currentLang === 'en' && EN_DATA.stages[stageId]) return EN_DATA.stages[stageId];
    return fallback || stageId;
  }
  function upgradeName(id) {
    if (currentLang === 'en' && EN_DATA.upgrades[id]) return EN_DATA.upgrades[id].name;
    return window.GameData?.UPGRADES[id]?.name || id;
  }
  function upgradeLevel(id, levelCfg) {
    if (currentLang === 'en' && EN_DATA.upgrades[id]) {
      const upg = window.GameData.UPGRADES[id];
      const idx = upg.levels.findIndex(l => l.level === levelCfg.level);
      if (idx >= 0 && EN_DATA.upgrades[id].levels[idx]) {
        return EN_DATA.upgrades[id].levels[idx];
      }
    }
    return { label: levelCfg.label, desc: levelCfg.desc };
  }
  function abilityName(id) {
    if (currentLang === 'en' && EN_DATA.abilities[id]) return EN_DATA.abilities[id].name;
    return window.GameData?.ABILITIES[id]?.name || id;
  }
  function abilityDesc(id) {
    if (currentLang === 'en' && EN_DATA.abilities[id]) return EN_DATA.abilities[id].desc;
    return window.GameData?.ABILITIES[id]?.desc || '';
  }
  function abilityLevel(id, levelCfg) {
    if (currentLang === 'en' && EN_DATA.abilities[id]?.levels) {
      const idx = (levelCfg.level || 1) - 1;
      if (EN_DATA.abilities[id].levels[idx]) return EN_DATA.abilities[id].levels[idx];
    }
    return { label: levelCfg.label, desc: levelCfg.desc };
  }
  function recipeInfo(rec) {
    if (currentLang === 'en' && EN_DATA.recipes[rec.id]) return EN_DATA.recipes[rec.id];
    return { name: rec.name, desc: rec.desc };
  }
  function badgeInfo(b) {
    if (currentLang === 'en' && EN_DATA.badges[b.id]) return EN_DATA.badges[b.id];
    return { name: b.name, desc: b.desc };
  }
  function attachmentName(id) {
    if (currentLang === 'en' && EN_DATA.attachments[id]) return EN_DATA.attachments[id].name;
    return window.GameData?.HOOK_ATTACHMENTS?.[id]?.name || id;
  }
  function attachmentShort(id) {
    if (currentLang === 'en' && EN_DATA.attachments[id]) return EN_DATA.attachments[id].shortName;
    return window.GameData?.HOOK_ATTACHMENTS?.[id]?.shortName || id;
  }
  function attachmentDesc(id) {
    if (currentLang === 'en' && EN_DATA.attachments[id]) return EN_DATA.attachments[id].desc;
    return window.GameData?.HOOK_ATTACHMENTS?.[id]?.desc || '';
  }
  function attachmentLevel(id, levelCfg) {
    if (currentLang === 'en' && EN_DATA.attachments[id]?.levels) {
      const idx = (levelCfg.level || 1) - 1;
      if (EN_DATA.attachments[id].levels[idx]) return EN_DATA.attachments[id].levels[idx];
    }
    return { label: levelCfg.label, desc: levelCfg.desc };
  }

  return {
    init,
    getLang: () => currentLang,
    setLang,
    onChange,
    hydrateStaticText,
    t,
    upper,
    matName,
    matShort,
    matDesc,
    junkName,
    planetSub,
    planetDesc,
    shipName,
    shipDesc,
    stageName,
    upgradeName,
    upgradeLevel,
    abilityName,
    abilityDesc,
    abilityLevel,
    attachmentName,
    attachmentShort,
    attachmentDesc,
    attachmentLevel,
    recipeInfo,
    badgeInfo
  };
})();

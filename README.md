# Homebound: Orbital Salvager

Karanlık bilim kurgu temalı, sıfır dış bağımlılıkla (saf HTML5 Canvas, CSS3, Vanilla JS ve Web Audio API) geliştirilmiş 2D uzay hayatta kalma ve kanca oyunu.

## Özellikler

- **Fazlara Göre Kesin Ayrılmış Kaynak Ekonomisi (3 Gezegen, 45 sn • Yenilenmesiz Harita):**
  - **Çekirdek Aşaması (Aşağıya):** Yalnızca `Titanyum` + gezegenin Çekirdek madeni (`Aethel Kristali`, `Magma Alaşımı`, `Nötron Alaşımı`) ve enerji için `Atık Kaya`. Kanca, vinç ve kalkan yükseltmeleri ağırlıklı olarak Çekirdek madenleri ister.
  - **Yörünge Aşaması (Yukarıya):** Yalnızca `Hurda Devre` + gezegenin Yörünge teknolojisi (`Navigasyon Çipi`, `Kriyo-Çekirdek`, `Kuantum Çekirdeği`) ve enerji için `Hurda Enkaz`. Gemi inşası ağırlıklı olarak Yörünge parçaları gerektirir.
  - **±78° Erişilebilir Kanca Konisi:** Tüm madenler, enkazlar ve mayınlar matematiksel olarak kancanın erişebileceği açı ve güvenli UI sınırları içinde doğar (ölü nokta ve UI çakışması yok).
- **3 Gezegen ve Özel Tehlikeler:**
  1. **Aethel:** Stabil başlangıç gezegeni (`Aethel Kristali` / `Navigasyon Çipi`).
  2. **Cryo-Pyre:** 2 aşamalı Donma (Yörünge) & Erime (Çekirdek) tehlikesi + QTE kanca tamiri ve canlı makine altı tamir barı (`Magma Alaşımı` / `Kriyo-Çekirdek`).
  3. **Aegis-7:** Savaş enkazı ve mayın tarlası — Çekirdekte **Kararsız Plazma Mayınları** (kanca kırar, yakındaki taşları yok eder), Yörüngede **Sürüklenen EMP Mayınları** (yükü düşürür, enerjiyi sıfırlar) (`Nötron Alaşımı` / `Kuantum Çekirdeği`).
- **Yükseltmeler ve Patlama Kalkanı (Sv. 1–3):**
  - `Çoklu Pençe (Sv. 1–3)`, `Yüksek Torklu Vinç (Sv. 1–3)`, `Termal Kaplama (Sv. 1–3)`, `Isı Kalkanı (Sv. 1–3)` ve Aegis-7 için **`Patlama Kalkanı (Sv. 1–3)`** (Sv.1 tehlike halkası, Sv.2 kırılma/EMP azaltma, Sv.3 tur başı 1x tam absorbe enerji zırhı).
- **3 Seviyeli Gezegen Kilitli Aktif Yetenekler & Pasif Sinerjiler:**
  - **`Q` — Zaman Bükücü (Sv. 1–3):** Yörünge enkazlarını ve Çekirdek kanca salınımını yavaşlatır (Aethel → Cryo-Pyre → Aegis-7 ile güçlenir).
  - **`E` — Manyetik Darbe (Sv. 1–3):** Kanca havadayken yakındaki metalik parça ve enkazları çeker *(kristalleri etkilemez)*.
  - **Pasifler:** `Termal Hafıza` (aynı gezegende Çekirdek ↔ Yörünge geçişinde ilk 10 sn -%50 tehlike) ve `Aşırı Şarjlı QTE` (malzemeli başarılı QTE sonrası +2 hızlı atış).
- **Kademeli Gemiler, Hiper-Sıçrama (Warp) Animasyonu ve Final:**
  - `Kaçış Kapsülü (Mk.I)` → `Yıldızlararası Mekik (Mk.II)` → `Hiper-Sıçrama Gemisi (Mk.III)` inşası, her geçişte 2.8 sn prosedürel Canvas **Hiper-Sıçrama animasyonu** + Web Audio motor/warp sesi ve **Eve Dönüş (Home)** final ekranı.
- **Sürümlü Kayıt (`saveVersion: 3`):** `localStorage` üzerinde derin birleştirmeli (deep merge) otomatik kayıt ve geriye dönük göç koruması.

## Kontroller

| Tuş / İşlem | Görev |
| :--- | :--- |
| `Space` / `Sol Tık` | Kancayı fırlat / QTE tamir imlecini durdur |
| `Q` | **Zaman Bükücü** (Sv.1: 40E / Sv.2: 34E / Sv.3: 28E) |
| `E` | **Manyetik Darbe** (Sv.1: 35E / Sv.2: 30E / Sv.3: 25E — kanca havadayken) |
| `Esc` / `P` | **Durdurma Menüsü** (Devam Et / Hangara Dön / Turu İptal Et) |

## Yerel Çalıştırma

```bash
npm start
# veya
node server.js
```

Tarayıcıda aç: `http://localhost:3042` *(özel port için `PORT=8080 node server.js`)*.

## Netlify / Statik Yayınlama

- **Build command:** *(boş bırak)*
- **Publish directory:** `public`

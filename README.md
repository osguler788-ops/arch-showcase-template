# Arch Showcase Template

[English](#english) · [Türkçe](#türkçe)

---

<a name="english"></a>

## English

A **project-agnostic, zero-backend, zero-API interactive architectural presentation template**. Drop in your own renders, floorplan, and 360° panoramas to produce a smooth, mobile-first architectural showcase with auto-angled 3D navigation arrows, macro material inspection, dynamic theming, and an offline-ready PWA.

> **Live Reference Example:** See what a finished project built with this architecture looks like:
> **BARTRA Interactive (Müze Gazhane):** https://bartra-interactive.bartra-gazhane.workers.dev
>
> *This repository itself contains no 3D models, no personal information, no API keys, and no hardcoded server URLs — only clean reusable code and lightweight neutral demo assets.*

### Key Features

- **4-Stage Architectural Flow:** Site Overview → GPU Camera-Dive Transition → Isometric Cutaway → Interactive **3D 360° Virtual Tour**.
- **Auto-Angled N-Node 3D 360° Tour:** Add as many 360° rooms as your project needs (3, 5, 10, 20+). Compass angles for the floating 3D floor arrows are **automatically calculated** from each node's `(x, y)` position on your floorplan — with optional manual `yawDeg` override.
- **Universal Floorplan Map:** No Blender or Python exports required. Supply any `SVG`, `PNG`, or `WebP` floorplan image and place nodes with simple `0–100%` coordinates.
- **Hidden `?setup=1` Coordinate Picker:** Invisible to normal visitors. Open `http://localhost:5173/?setup=1` while authoring, click anywhere on the Overview, Cutaway, or Floorplan, and the exact `{ "x": ..., "y": ... }` JSON snippet is copied straight to your clipboard.
- **Dual-Orientation Mobile & Tablet Support:** Automatically switches to full-bleed `9:16` framing on vertical phones when portrait renders are provided, or falls back smoothly to a balanced horizontal pan viewport for `16:9` renders.
- **Runtime JSON Theming:** Update `project.theme` colors inside `src/data/projectData.json` to rebrand the entire interface without editing CSS.
- **Dynamic Client-Side QR & Lazy-Loaded PWA:** The share QR code is generated dynamically from `window.location.origin`. Heavy `Three.js` / `Photo Sphere Viewer` chunks are lazy-loaded via `React.lazy()` so the initial bundle stays lightweight.

### Quick Start

```bash
npm install
npm run generate-demo   # Optional: regenerates neutral demo assets in public/
npm run dev             # Starts local dev server
```

Build for production:

```bash
npm run build           # Outputs static bundle to dist/
npm run preview         # Previews dist/ locally
```

### Adapt to Your Own Project in 4 Steps

1. **Drop your renders into `raw_renders/`** *(gitignored automatically)*:

| File | Aspect Ratio / Size | Purpose |
| --- | --- | --- |
| `raw_renders/overview.png` | `16:9` (`1920×1080` or `3840×2160`) | Site overview / exterior |
| `raw_renders/overview_portrait.png` | `9:16` (`1080×1920`) *(optional)* | Native portrait mobile overview |
| `raw_renders/cutaway.png` | `16:9` (`1920×1080` or `3840×2160`) | Close-up isometric cutaway |
| `raw_renders/cutaway_portrait.png` | `9:16` (`1080×1920`) *(optional)* | Native portrait mobile cutaway |
| `raw_renders/floorplan.svg` (or `.png`) | Free (`16:10` recommended) | 360° tour floorplan image |
| `raw_renders/panos/<node_id>.png` | `2:1` (`2048×1024` or `4096×2048`) | Equirectangular 360° panoramas |
| `raw_renders/textures/<material_id>.png` | `1:1` (`1024×1024`+) | Macro material textures |

2. **Optimize and auto-link media with one command:**

```bash
npm run optimize-media
```

Panoramas are converted to mobile-GPU-friendly **2048×1024 baseline JPEG**, stills and textures to **WebP**, and `src/data/projectData.json` is automatically updated with cache-busting `?v=<timestamp>` URLs.

3. **Place pins and 360° nodes visually with `?setup=1`:**
   Open `http://localhost:5173/?setup=1`, click points on the overview, cutaway, or floorplan, and paste the copied `{ "x": ..., "y": ... }` coordinates into `src/data/projectData.json`.

4. **Link rooms and customize your theme:**
   In `tourNodes`, simply list connected room IDs in `links`:

```json
{
  "id": "node_02_atrium",
  "number": "02",
  "planPos": { "x": 50, "y": 44 },
  "northOffsetDeg": 0,
  "links": ["node_01_courtyard", "node_03_gallery", "node_05_lounge"]
}
```

Override any individual arrow angle manually if needed: `{ "nodeId": "node_03_gallery", "yawDeg": 270, "pitchDeg": -8 }`.

### Deployment (Static Hosting)

This app is 100% static — deploy `dist/` anywhere for free:

- **GitHub Pages**
- **Vercel** (`Build: npm run build`, `Output: dist`)
- **Netlify** (`Build: npm run build`, `Publish: dist`)
- **Cloudflare Workers / Pages** (`Build: npm run build`, `Output: dist`)

---

<a name="türkçe"></a>

## Türkçe

Herhangi bir mimari, iç mimari veya kentsel tasarım projesini **sunucusuz, API anahtarsız ve yüksek performanslı** bir interaktif web sunumuna dönüştüren yeniden kullanılabilir şablon. Kendi renderlarınızı, kat planınızı ve 360° panoramalarınızı ekleyerek telefon, tablet ve masaüstünde kusursuz çalışan bir sunum oluşturabilirsiniz.

> **Canlı Referans Örnek:** Bu altyapı ile üretilmiş tamamlanmış bir projenin nasıl göründüğünü ve çalıştığını incelemek için:
> **BARTRA Interactive (Müze Gazhane):** https://bartra-interactive.bartra-gazhane.workers.dev
>
> *Bu deponun kendisinde hiçbir 3D model, hiçbir kişisel bilgi, hiçbir API anahtarı ve hiçbir sabit sunucu adresi bulunmaz; yalnızca temiz şablon kodu ve hafif nötr demo görselleri yer alır.*

### Öne Çıkan Özellikler

- **4 Aşamalı Mimari Akış:** Vaziyet Planı → GPU Kamera Yaklaşma Geçişi → İzometrik Kesit → Etkileşimli **3D 360° Sanal Tur**.
- **Otomatik Açılı N-Noktalı 3D 360° Tur:** Projenizin ihtiyacına göre 3, 5, 10 veya 20+ oda noktası ekleyebilirsiniz. Her noktanın kat planı üzerindeki `(x, y)` konumundan komşu odalara **3D yön oklarının açısı otomatik hesaplanır** (istenirse `yawDeg` ile elle de ince ayar yapılabilir).
- **Evrensel Kat Planı Haritası:** Blender veya Python script gerektirmez; herhangi bir `SVG`, `PNG` veya `WebP` kat planı görselini yükleyip `%0–100` koordinatlarla tıklanabilir 360° haritaya dönüştürür.
- **Gizli `?setup=1` Koordinat Seçici:** Normal ziyaretçilere görünmez. Geliştirici `http://localhost:5173/?setup=1` açtığında vaziyet, kesit veya kat planında tıkladığı noktanın `{ "x": ..., "y": ... }` değeri otomatik panoya kopyalanır.
- **Çift Yönlü Mobil & Tablet Uyumu:** Dikey `9:16` render eklendiğinde telefonda yatay kaydırmasız tam ekran açılır; yalnızca yatay `16:9` render varsa dengeli kaydırmalı sahne otomatik devreye girer.
- **Çalışma Zamanı Temalandırma:** `src/data/projectData.json` içindeki `project.theme` renkleri CSS değişkenlerine otomatik uygulanır; CSS düzenlemeden marka kimliğinizi değiştirebilirsiniz.
- **Dinamik QR & Offline-Ready PWA:** Paylaşım QR kodu anlık olarak sitenin bulunduğu domain için (`window.location.origin`) istemci tarafında üretilir. `React.lazy()` ile `Three.js` ve `Photo Sphere Viewer` yalnızca 360° açıldığında yüklenir.

### Hızlı Başlangıç

```bash
npm install
npm run generate-demo   # İsteğe bağlı: public/ içinde nötr demo görselleri üretir
npm run dev             # Yerel geliştirme sunucusunu başlatır
```

Üretim derlemesi:

```bash
npm run build           # Statik çıktıyı dist/ klasörüne üretir
npm run preview         # Üretim çıktısını yerel olarak test eder
```

### Kendi Projenize 4 Adımda Uyarlayın

1. **Renderlarınızı `raw_renders/` klasörüne bırakın** *(otomatik olarak `.gitignore` dışındadır)*:

| Dosya | Oran / Önerilen Boyut | Açıklama |
| --- | --- | --- |
| `raw_renders/overview.png` | `16:9` (`1920×1080` veya `3840×2160`) | Vaziyet planı / dış mekan |
| `raw_renders/overview_portrait.png` | `9:16` (`1080×1920`) *(opsiyonel)* | Dikey telefon vaziyet planı |
| `raw_renders/cutaway.png` | `16:9` (`1920×1080` veya `3840×2160`) | Yakın izometrik kesit |
| `raw_renders/cutaway_portrait.png` | `9:16` (`1080×1920`) *(opsiyonel)* | Dikey telefon kesiti |
| `raw_renders/floorplan.svg` (veya `.png`) | Serbest (`16:10` önerilir) | 360° tur kat planı görseli |
| `raw_renders/panos/<node_id>.png` | `2:1` (`2048×1024` veya `4096×2048`) | Equirectangular 360° panoramalar |
| `raw_renders/textures/<material_id>.png` | `1:1` (`1024×1024`+) | Makro malzeme dokuları |

2. **Görselleri tek komutla optimize edin:**

```bash
npm run optimize-media
```

Panoramalar mobil GPU dostu **2048×1024 baseline JPEG**, diğer görseller **WebP** formatına çevrilir ve `src/data/projectData.json` içindeki yollar `?v=<timestamp>` ile otomatik güncellenir.

3. **Koordinatları `?setup=1` ile kolayca belirleyin:**
   Tarayıcıda `http://localhost:5173/?setup=1` açın, vaziyet, kesit veya kat planı üzerinde istediğiniz noktaya tıklayın ve kopyalanan `{ "x": ..., "y": ... }` değerini `src/data/projectData.json` içine yapıştırın.

4. **Odaları bağlayın ve renk paletinizi ayarlayın:**
   `tourNodes` içindeki `links` dizisine yalnızca komşu nokta `id`lerini yazmanız yeterlidir; 3D ok açıları kat planı konumlarından otomatik hesaplanır.

### Yayınlama (Static Hosting)

Tamamen statiktir; build sonrası oluşan `dist/` klasörünü ücretsiz olarak yayınlayabilirsiniz:

- **GitHub Pages**
- **Vercel** (`Build: npm run build`, `Output: dist`)
- **Netlify** (`Build: npm run build`, `Publish: dist`)
- **Cloudflare Workers / Pages** (`Build: npm run build`, `Output: dist`)

---

## License / Lisans

MIT

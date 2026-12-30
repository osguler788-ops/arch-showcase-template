# raw_renders Klasörü (Git'e Dahil Edilmez)

Kendi projenizin yüksek çözünürlüklü renderlarını bu klasöre bırakıp kök dizinde `npm run optimize-media` komutunu çalıştırın:

- `raw_renders/overview.png` (veya `.jpg`) — `16:9` yatay vaziyet planı (`1920×1080` veya `3840×2160`)
- `raw_renders/overview_portrait.png` *(opsiyonel)* — `9:16` dikey telefon vaziyet (`1080×1920`)
- `raw_renders/cutaway.png` — `16:9` yatay izometrik kesit (`1920×1080` veya `3840×2160`)
- `raw_renders/cutaway_portrait.png` *(opsiyonel)* — `9:16` dikey telefon kesit (`1080×1920`)
- `raw_renders/floorplan.svg` (veya `.png` / `.jpg`) — 360° kat planı görseli
- `raw_renders/panos/<node_id>.png` — `2:1` equirectangular 360° panoramalar (`2048×1024` veya `4096×2048`)
- `raw_renders/textures/<material_id>.png` — makro malzeme dokuları (`1024×1024`+)

`npm run optimize-media` bu dosyaları optimize edip `public/media/` altına yazar ve `src/data/projectData.json` dosyasını otomatik günceller.

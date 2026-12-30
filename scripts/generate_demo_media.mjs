import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const MEDIA_DIR = path.join(ROOT, 'public', 'media');
const PANO_DIR = path.join(MEDIA_DIR, 'panos');
const TEX_DIR = path.join(MEDIA_DIR, 'textures');
const ICON_DIR = path.join(ROOT, 'public', 'icons');

async function svgToWebp(svgString, destPath, width, height, quality = 86) {
  await fs.mkdir(path.dirname(destPath), { recursive: true });
  await sharp(Buffer.from(svgString))
    .resize(width, height)
    .webp({ quality })
    .toFile(destPath);
}

async function svgToPanoJpg(svgString, destPath) {
  await fs.mkdir(path.dirname(destPath), { recursive: true });
  await sharp(Buffer.from(svgString))
    .resize(2048, 1024)
    .jpeg({ quality: 88, progressive: false, mozjpeg: false })
    .toFile(destPath);
}

function buildAppIconSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="96" fill="#0D0B0A"/>
  <rect x="34" y="34" width="444" height="444" rx="74" fill="none" stroke="#C89B54" stroke-opacity="0.45" stroke-width="6"/>
  <path d="M148 370 V236 A108 108 0 0 1 364 236 V370" fill="none" stroke="#E5C27F" stroke-width="22" stroke-linecap="round"/>
  <line x1="124" y1="370" x2="388" y2="370" stroke="#C89B54" stroke-width="14" stroke-linecap="round"/>
  <circle cx="256" cy="238" r="24" fill="#C89B54"/>
</svg>`;
}

function buildOverviewSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080">
  <defs>
    <radialGradient id="glow" cx="62%" cy="64%" r="55%">
      <stop offset="0%" stop-color="#C89B54" stop-opacity="0.22"/>
      <stop offset="55%" stop-color="#182D24" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#0D0B0A" stop-opacity="1"/>
    </radialGradient>
    <pattern id="grid" width="80" height="80" patternUnits="userSpaceOnUse">
      <path d="M 80 0 L 0 0 0 80" fill="none" stroke="#F4EFE6" stroke-opacity="0.06" stroke-width="1.5"/>
    </pattern>
  </defs>
  <rect width="1920" height="1080" fill="#13100E"/>
  <rect width="1920" height="1080" fill="url(#grid)"/>
  <rect width="1920" height="1080" fill="url(#glow)"/>
  <!-- Contour rings -->
  <ellipse cx="980" cy="540" rx="860" ry="430" fill="none" stroke="#C89B54" stroke-opacity="0.12" stroke-width="2"/>
  <ellipse cx="980" cy="540" rx="640" ry="310" fill="none" stroke="#C89B54" stroke-opacity="0.12" stroke-width="2"/>
  <!-- Plaza walkways -->
  <polygon points="180,980 780,140 1740,260 1320,1040" fill="#1B1714" stroke="#F4EFE6" stroke-opacity="0.12" stroke-width="2"/>
  <line x1="560" y1="680" x2="1480" y2="410" stroke="#C89B54" stroke-opacity="0.22" stroke-width="4" stroke-dasharray="14 10"/>
  <!-- Surrounding context volumes -->
  <g fill="#221D19" stroke="#F4EFE6" stroke-opacity="0.22" stroke-width="2">
    <polygon points="640,280 960,210 1050,350 730,420"/>
    <polygon points="730,420 1050,350 1050,415 730,485" fill="#171310"/>
    <polygon points="390,460 660,410 740,560 470,610"/>
    <polygon points="470,610 740,560 740,625 470,675" fill="#171310"/>
    <polygon points="1220,310 1480,270 1560,400 1300,440"/>
  </g>
  <!-- Courtyard trees -->
  <g fill="#1F362C" stroke="#C89B54" stroke-opacity="0.25" stroke-width="1.5">
    <circle cx="880" cy="560" r="36"/>
    <circle cx="980" cy="610" r="28"/>
    <circle cx="1090" cy="520" r="32"/>
    <circle cx="820" cy="700" r="24"/>
  </g>
  <!-- Target Pavilion Volume -->
  <g>
    <polygon points="990,680 1330,610 1490,790 1150,860" fill="#2A2018" stroke="#E5C27F" stroke-width="4"/>
    <polygon points="1150,860 1490,790 1490,855 1150,925" fill="#1C1510" stroke="#C89B54" stroke-width="2.5"/>
    <polygon points="990,680 1150,860 1150,925 990,745" fill="#16110D" stroke="#C89B54" stroke-width="2.5"/>
    <polygon points="1055,695 1310,642 1425,772 1170,825" fill="#C89B54" fill-opacity="0.24" stroke="#E5C27F" stroke-width="2"/>
  </g>
  <!-- Subtle architectural label -->
  <text x="96" y="112" fill="#C89B54" font-family="sans-serif" font-size="22" letter-spacing="8" font-weight="600">DEMO SITE OVERVIEW · 16:9</text>
  <text x="96" y="146" fill="#F4EFE6" fill-opacity="0.55" font-family="sans-serif" font-size="18">Replace raw_renders/overview.png and run npm run optimize-media</text>
</svg>`;
}

function buildCutawaySvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080">
  <defs>
    <radialGradient id="cGlow" cx="50%" cy="52%" r="60%">
      <stop offset="0%" stop-color="#C89B54" stop-opacity="0.26"/>
      <stop offset="65%" stop-color="#182D24" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#0D0B0A" stop-opacity="1"/>
    </radialGradient>
    <pattern id="cGrid" width="60" height="60" patternUnits="userSpaceOnUse">
      <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#F4EFE6" stroke-opacity="0.05" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1920" height="1080" fill="#100D0B"/>
  <rect width="1920" height="1080" fill="url(#cGrid)"/>
  <rect width="1920" height="1080" fill="url(#cGlow)"/>
  <!-- Isometric Floor Slab -->
  <polygon points="320,560 960,210 1600,560 960,910" fill="#1E1915" stroke="#E5C27F" stroke-opacity="0.7" stroke-width="3.5"/>
  <polygon points="320,560 960,910 960,962 320,612" fill="#14100D" stroke="#C89B54" stroke-opacity="0.4" stroke-width="2"/>
  <polygon points="1600,560 960,910 960,962 1600,612" fill="#181310" stroke="#C89B54" stroke-opacity="0.4" stroke-width="2"/>
  <!-- Interior Zoning Blocks -->
  <polygon points="730,360 960,235 1230,382 1000,508" fill="#182D24" fill-opacity="0.88" stroke="#E5C27F" stroke-opacity="0.45" stroke-width="2"/>
  <polygon points="400,545 690,386 960,534 670,692" fill="#2A1F18" fill-opacity="0.92" stroke="#C89B54" stroke-opacity="0.45" stroke-width="2"/>
  <polygon points="1030,520 1280,384 1520,516 1270,652" fill="#3B1D19" fill-opacity="0.78" stroke="#E5C27F" stroke-opacity="0.45" stroke-width="2"/>
  <polygon points="705,710 990,554 1240,690 955,846" fill="#23201D" fill-opacity="0.92" stroke="#F4EFE6" stroke-opacity="0.32" stroke-width="2"/>
  <!-- Cutaway Low Walls -->
  <polyline points="320,560 320,440 960,90 1600,440 1600,560" fill="none" stroke="#C89B54" stroke-opacity="0.45" stroke-width="4"/>
  <line x1="960" y1="90" x2="960" y2="210" stroke="#C89B54" stroke-opacity="0.45" stroke-width="3"/>
  <line x1="990" y1="554" x2="990" y2="480" stroke="#F4EFE6" stroke-opacity="0.24" stroke-width="3"/>
  <line x1="1280" y1="384" x2="1280" y2="310" stroke="#F4EFE6" stroke-opacity="0.24" stroke-width="3"/>
  <!-- Architectural Zone Hints -->
  <text x="96" y="112" fill="#C89B54" font-family="sans-serif" font-size="22" letter-spacing="8" font-weight="600">DEMO ISOMETRIC CUTAWAY · 16:9</text>
  <text x="96" y="146" fill="#F4EFE6" fill-opacity="0.55" font-family="sans-serif" font-size="18">Replace raw_renders/cutaway.png and run npm run optimize-media</text>
</svg>`;
}

function buildFloorplanSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
  <rect width="800" height="500" fill="#0D0B0A"/>
  <!-- Grid -->
  <g stroke="#F4EFE6" stroke-opacity="0.06" stroke-width="1">
    <line x1="100" y1="0" x2="100" y2="500"/><line x1="200" y1="0" x2="200" y2="500"/>
    <line x1="300" y1="0" x2="300" y2="500"/><line x1="400" y1="0" x2="400" y2="500"/>
    <line x1="500" y1="0" x2="500" y2="500"/><line x1="600" y1="0" x2="600" y2="500"/>
    <line x1="700" y1="0" x2="700" y2="500"/>
    <line x1="0" y1="100" x2="800" y2="100"/><line x1="0" y1="200" x2="800" y2="200"/>
    <line x1="0" y1="300" x2="800" y2="300"/><line x1="0" y1="400" x2="800" y2="400"/>
  </g>
  <!-- Courtyard (Exterior) -->
  <rect x="60" y="36" width="680" height="90" rx="6" fill="#15221C" fill-opacity="0.65" stroke="#C89B54" stroke-opacity="0.35" stroke-dasharray="8 6" stroke-width="2"/>
  <text x="400" y="64" text-anchor="middle" fill="#B8AFA1" font-family="sans-serif" font-size="13" letter-spacing="4">GİRİŞ AVLUSU</text>
  <!-- Building Perimeter Walls -->
  <rect x="60" y="136" width="680" height="320" fill="#161310" stroke="#F4EFE6" stroke-opacity="0.55" stroke-width="4"/>
  <!-- Interior Partitions -->
  <line x1="300" y1="136" x2="300" y2="260" stroke="#F4EFE6" stroke-opacity="0.45" stroke-width="3"/>
  <line x1="520" y1="136" x2="520" y2="310" stroke="#F4EFE6" stroke-opacity="0.45" stroke-width="3"/>
  <line x1="60" y1="310" x2="290" y2="310" stroke="#F4EFE6" stroke-opacity="0.45" stroke-width="3"/>
  <line x1="400" y1="310" x2="740" y2="310" stroke="#F4EFE6" stroke-opacity="0.45" stroke-width="3"/>
  <line x1="400" y1="310" x2="400" y2="456" stroke="#F4EFE6" stroke-opacity="0.45" stroke-width="3"/>
  <!-- Entrance Gap -->
  <line x1="355" y1="136" x2="445" y2="136" stroke="#0D0B0A" stroke-width="6"/>
  <!-- Room Labels -->
  <text x="410" y="190" text-anchor="middle" fill="#B8AFA1" font-family="sans-serif" font-size="12" letter-spacing="3">ATRİUM</text>
  <text x="180" y="192" text-anchor="middle" fill="#B8AFA1" font-family="sans-serif" font-size="12" letter-spacing="3">GALERİ SALONU</text>
  <text x="630" y="192" text-anchor="middle" fill="#B8AFA1" font-family="sans-serif" font-size="12" letter-spacing="3">TERAS SALON</text>
  <text x="230" y="425" text-anchor="middle" fill="#B8AFA1" font-family="sans-serif" font-size="12" letter-spacing="3">ATÖLYE</text>
  <text x="570" y="425" text-anchor="middle" fill="#B8AFA1" font-family="sans-serif" font-size="12" letter-spacing="3">LOUNGE</text>
</svg>`;
}

function buildEquirectPanoSvg({ title, subtitle, skyTop, wallHex, floorHex, accentHex }) {
  const dirs = [
    { x: 1024, label: 'K (N)' },
    { x: 1536, label: 'D (E)' },
    { x: 0, label: 'G (S)' },
    { x: 2048, label: 'G (S)' },
    { x: 512, label: 'B (W)' },
  ];
  const gridLines = [];
  for (let x = 0; x <= 2048; x += 128) {
    gridLines.push(`<line x1="${x}" y1="0" x2="${x}" y2="1024" stroke="#F4EFE6" stroke-opacity="0.1" stroke-width="2"/>`);
  }
  for (let y = 128; y < 1024; y += 128) {
    gridLines.push(`<line x1="0" y1="${y}" x2="2048" y2="${y}" stroke="#F4EFE6" stroke-opacity="0.1" stroke-width="2"/>`);
  }
  const compassLabels = dirs
    .map(
      (d) =>
        `<text x="${d.x}" y="470" text-anchor="middle" fill="${accentHex}" font-family="sans-serif" font-size="30" font-weight="700" letter-spacing="3">${d.label}</text>`,
    )
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2048 1024" width="2048" height="1024">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${skyTop}"/>
      <stop offset="48%" stop-color="${wallHex}"/>
      <stop offset="52%" stop-color="#0D0B0A"/>
      <stop offset="100%" stop-color="${floorHex}"/>
    </linearGradient>
    <radialGradient id="spot1" cx="50%" cy="48%" r="34%">
      <stop offset="0%" stop-color="${accentHex}" stop-opacity="0.3"/>
      <stop offset="100%" stop-color="${accentHex}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="2048" height="1024" fill="url(#sky)"/>
  <rect width="2048" height="1024" fill="url(#spot1)"/>
  <!-- Horizon Architectural Wall Strip -->
  <line x1="0" y1="512" x2="2048" y2="512" stroke="${accentHex}" stroke-opacity="0.7" stroke-width="3"/>
  <rect x="240" y="340" width="210" height="172" fill="#0D0B0A" fill-opacity="0.35" stroke="${accentHex}" stroke-opacity="0.4" stroke-width="3"/>
  <rect x="919" y="310" width="210" height="202" fill="#0D0B0A" fill-opacity="0.35" stroke="${accentHex}" stroke-opacity="0.65" stroke-width="3"/>
  <rect x="1590" y="340" width="210" height="172" fill="#0D0B0A" fill-opacity="0.35" stroke="${accentHex}" stroke-opacity="0.4" stroke-width="3"/>
  ${gridLines.join('\n  ')}
  ${compassLabels}
  <text x="1024" y="395" text-anchor="middle" fill="#F4EFE6" font-family="serif" font-size="60" font-weight="600">${title}</text>
  <text x="1024" y="438" text-anchor="middle" fill="#B8AFA1" font-family="sans-serif" font-size="24" letter-spacing="4">${subtitle}</text>
</svg>`;
}

function buildTextureSvg(bg, lineHex, label) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
  <rect width="1024" height="1024" fill="${bg}"/>
  <g stroke="${lineHex}" stroke-opacity="0.22" stroke-width="3">
    ${Array.from({ length: 24 }, (_, i) => `<line x1="0" y1="${i * 44}" x2="1024" y2="${i * 44 + ((i % 3) - 1) * 18}"/>`).join('')}
  </g>
  <text x="512" y="960" text-anchor="middle" fill="#F4EFE6" fill-opacity="0.55" font-family="sans-serif" font-size="26" letter-spacing="6">${label}</text>
</svg>`;
}

async function main() {
  await fs.mkdir(ICON_DIR, { recursive: true });
  await fs.mkdir(PANO_DIR, { recursive: true });
  await fs.mkdir(TEX_DIR, { recursive: true });

  const iconSvg = buildAppIconSvg();
  await fs.writeFile(path.join(ICON_DIR, 'app-icon.svg'), iconSvg, 'utf8');
  await sharp(Buffer.from(iconSvg)).resize(192, 192).png().toFile(path.join(ICON_DIR, 'icon-192.png'));
  await sharp(Buffer.from(iconSvg)).resize(512, 512).png().toFile(path.join(ICON_DIR, 'icon-512.png'));

  await svgToWebp(buildOverviewSvg(), path.join(MEDIA_DIR, 'overview.webp'), 1920, 1080);
  await svgToWebp(buildCutawaySvg(), path.join(MEDIA_DIR, 'cutaway.webp'), 1920, 1080);
  await fs.writeFile(path.join(MEDIA_DIR, 'floorplan.svg'), buildFloorplanSvg(), 'utf8');

  const demoPanos = [
    { file: 'node_01_courtyard.jpg', title: 'Giriş Avlusu', subtitle: 'DEMO 360° · NODE 01', skyTop: '#16241E', wallHex: '#25332C', floorHex: '#15120F', accentHex: '#E5C27F' },
    { file: 'node_02_atrium.jpg', title: 'Merkez Atrium', subtitle: 'DEMO 360° · NODE 02', skyTop: '#171412', wallHex: '#2E261F', floorHex: '#14110E', accentHex: '#C89B54' },
    { file: 'node_03_gallery.jpg', title: 'Galeri Salonu', subtitle: 'DEMO 360° · NODE 03', skyTop: '#241513', wallHex: '#3B221E', floorHex: '#13100E', accentHex: '#E5C27F' },
    { file: 'node_04_studio.jpg', title: 'Atölye &amp; Mutfak', subtitle: 'DEMO 360° · NODE 04', skyTop: '#1A1C1E', wallHex: '#2A2F32', floorHex: '#141617', accentHex: '#D8B16D' },
    { file: 'node_05_lounge.jpg', title: 'Teras Lounge', subtitle: 'DEMO 360° · NODE 05', skyTop: '#12221B', wallHex: '#1E382D', floorHex: '#11100E', accentHex: '#E5C27F' },
  ];

  for (const p of demoPanos) {
    await svgToPanoJpg(buildEquirectPanoSvg(p), path.join(PANO_DIR, p.file));
  }

  await svgToWebp(buildTextureSvg('#3B352E', '#E5C27F', 'TRAVERTINE DEMO'), path.join(TEX_DIR, 'travertine.webp'), 1024, 1024);
  await svgToWebp(buildTextureSvg('#2E1F16', '#C89B54', 'WALNUT DEMO'), path.join(TEX_DIR, 'walnut.webp'), 1024, 1024);
  await svgToWebp(buildTextureSvg('#4A3A21', '#F4EFE6', 'BRUSHED BRASS DEMO'), path.join(TEX_DIR, 'brushed_brass.webp'), 1024, 1024);

  console.log('Generated clean demo assets in public/.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

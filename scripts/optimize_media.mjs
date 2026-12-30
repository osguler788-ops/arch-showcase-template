import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const RAW_DIR = path.join(ROOT, 'raw_renders');
const MEDIA_DIR = path.join(ROOT, 'public', 'media');
const PANO_DIR = path.join(MEDIA_DIR, 'panos');
const TEX_DIR = path.join(MEDIA_DIR, 'textures');
const PROJECT_DATA_PATH = path.join(ROOT, 'src', 'data', 'projectData.json');

async function findExisting(candidates) {
  for (const rel of candidates) {
    const full = path.join(RAW_DIR, rel);
    try {
      await fs.access(full);
      return full;
    } catch {
      // keep searching
    }
  }
  return null;
}

async function optimizeWebp(srcPath, destPath, maxWidth, maxHeight) {
  await fs.mkdir(path.dirname(destPath), { recursive: true });
  await sharp(srcPath)
    .resize({ width: maxWidth, height: maxHeight, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 85, effort: 5 })
    .toFile(destPath);
  const stat = await fs.stat(destPath);
  console.log(`WEBP: ${path.relative(ROOT, destPath)} (${(stat.size / 1024).toFixed(0)} KB)`);
}

async function optimizePanoJpg(srcPath, destPath) {
  await fs.mkdir(path.dirname(destPath), { recursive: true });
  await sharp(srcPath)
    .resize(2048, 1024, { fit: 'cover' })
    .jpeg({ quality: 88, progressive: false, mozjpeg: false })
    .toFile(destPath);
  const stat = await fs.stat(destPath);
  console.log(`PANO (2048x1024 baseline): ${path.relative(ROOT, destPath)} (${(stat.size / 1024).toFixed(0)} KB)`);
}

async function main() {
  const versionStamp = `v${Math.floor(Date.now() / 1000)}`;
  let projectData = null;
  let dirty = false;

  try {
    projectData = JSON.parse(await fs.readFile(PROJECT_DATA_PATH, 'utf8'));
  } catch {
    // skip auto-sync if missing
  }

  // Landscape overview & cutaway
  const overview = await findExisting(['overview.png', 'overview.jpg', 'overview.webp']);
  if (overview) {
    await optimizeWebp(overview, path.join(MEDIA_DIR, 'overview.webp'), 3840, 2160);
    if (projectData) {
      projectData.media.overviewImage = `/media/overview.webp?v=${versionStamp}`;
      dirty = true;
    }
  }

  const cutaway = await findExisting(['cutaway.png', 'cutaway.jpg', 'cutaway.webp']);
  if (cutaway) {
    await optimizeWebp(cutaway, path.join(MEDIA_DIR, 'cutaway.webp'), 3840, 2160);
    if (projectData) {
      projectData.media.cutawayImage = `/media/cutaway.webp?v=${versionStamp}`;
      dirty = true;
    }
  }

  // Optional 9:16 portrait renders for vertical mobile screens
  const overviewPortrait = await findExisting(['overview_portrait.png', 'overview_portrait.jpg']);
  if (overviewPortrait) {
    await optimizeWebp(overviewPortrait, path.join(MEDIA_DIR, 'overview_portrait.webp'), 1440, 2560);
    if (projectData) {
      projectData.media.overviewPortraitImage = `/media/overview_portrait.webp?v=${versionStamp}`;
      projectData.media.hasPortraitOverview = true;
      dirty = true;
    }
  }

  const cutawayPortrait = await findExisting(['cutaway_portrait.png', 'cutaway_portrait.jpg']);
  if (cutawayPortrait) {
    await optimizeWebp(cutawayPortrait, path.join(MEDIA_DIR, 'cutaway_portrait.webp'), 1440, 2560);
    if (projectData) {
      projectData.media.cutawayPortraitImage = `/media/cutaway_portrait.webp?v=${versionStamp}`;
      projectData.media.hasPortraitCutaway = true;
      dirty = true;
    }
  }

  // Floorplan image (SVG copied cleanly, raster converted to WebP)
  const floorplanSvg = await findExisting(['floorplan.svg']);
  const floorplanRaster = await findExisting(['floorplan.png', 'floorplan.jpg']);
  if (floorplanSvg) {
    await fs.mkdir(MEDIA_DIR, { recursive: true });
    await fs.copyFile(floorplanSvg, path.join(MEDIA_DIR, 'floorplan.svg'));
    if (projectData) {
      projectData.media.floorplanImage = `/media/floorplan.svg?v=${versionStamp}`;
      dirty = true;
    }
    console.log('FLOORPLAN: public/media/floorplan.svg copied');
  } else if (floorplanRaster) {
    await optimizeWebp(floorplanRaster, path.join(MEDIA_DIR, 'floorplan.webp'), 1600, 1600);
    if (projectData) {
      projectData.media.floorplanImage = `/media/floorplan.webp?v=${versionStamp}`;
      dirty = true;
    }
  }

  // 360° panoramas inside raw_renders/panos/
  try {
    const rawPanoDir = path.join(RAW_DIR, 'panos');
    const files = await fs.readdir(rawPanoDir);
    for (const file of files) {
      if (!/\.(png|jpg|jpeg|webp)$/i.test(file)) continue;
      const stem = file.replace(/\.[^.]+$/, '');
      const jpgName = `${stem}.jpg`;
      await optimizePanoJpg(path.join(rawPanoDir, file), path.join(PANO_DIR, jpgName));

      if (projectData?.tourNodes) {
        const node = projectData.tourNodes.find(
          (n) => n.id === stem || n.expectedFile?.replace(/\.[^.]+$/, '') === stem,
        );
        if (node) {
          node.panoImage = `/media/panos/${jpgName}?v=${versionStamp}`;
          node.isReady = true;
          dirty = true;
          console.log(`LINKED PANO NODE: ${node.id} -> ${node.panoImage}`);
        }
      }
    }
  } catch {
    // no raw panos directory yet
  }

  // Macro textures inside raw_renders/textures/
  try {
    const rawTexDir = path.join(RAW_DIR, 'textures');
    const files = await fs.readdir(rawTexDir);
    for (const file of files) {
      if (!/\.(png|jpg|jpeg|webp)$/i.test(file)) continue;
      const stem = file.replace(/\.[^.]+$/, '');
      await optimizeWebp(path.join(rawTexDir, file), path.join(TEX_DIR, `${stem}.webp`), 2048, 2048);

      if (projectData?.macroDetails) {
        const mat = projectData.macroDetails.find((m) => m.id === stem);
        if (mat) {
          mat.image = `/media/textures/${stem}.webp?v=${versionStamp}`;
          dirty = true;
        }
      }
    }
  } catch {
    // no raw textures directory yet
  }

  if (dirty && projectData) {
    projectData.media.mediaVersion = versionStamp;
    await fs.writeFile(PROJECT_DATA_PATH, `${JSON.stringify(projectData, null, 2)}\n`, 'utf8');
    console.log(`Synced projectData.json (mediaVersion=${versionStamp})`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

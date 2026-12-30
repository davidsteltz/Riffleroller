#!/usr/bin/env node
/**
 * Standalone Thumbnail Generator Script for Riffleroller Card Artwork
 *
 * Scans card artwork asset folders (`public/assets/aistudio`, `src/assets/images`),
 * writes ~420px wide WebP thumbnails (quality 80) into parallel `thumbs/` subfolders
 * without modifying, resizing, or deleting any original plates, and skips files
 * whose thumbnail is already up to date.
 *
 * Usage:
 *   node scripts/generate-thumbs.mjs
 *   npm run generate-thumbs
 *
 * Requirements:
 *   sharp (devDependencies) — install with `npm install -D sharp` if missing.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

let sharp;
try {
  const sharpModule = await import('sharp');
  sharp = sharpModule.default;
} catch (err) {
  console.error('\n[generate-thumbs] Error: sharp is required to generate card thumbnails.');
  console.error('Please install sharp as a devDependency:');
  console.error('  npm install -D sharp\n');
  process.exit(1);
}

const TARGET_WIDTH = 420;
const WEBP_QUALITY = 80;

const ASSET_DIRECTORIES = [
  {
    sourceDir: path.resolve(projectRoot, 'public/assets/aistudio'),
    thumbsDir: path.resolve(projectRoot, 'public/assets/aistudio/thumbs'),
  },
  {
    sourceDir: path.resolve(projectRoot, 'src/assets/images'),
    thumbsDir: path.resolve(projectRoot, 'src/assets/images/thumbs'),
  },
];

const VALID_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp']);

async function processDirectory({ sourceDir, thumbsDir }) {
  if (!fs.existsSync(sourceDir)) {
    console.log(`[generate-thumbs] Directory not found, skipping: ${path.relative(projectRoot, sourceDir)}`);
    return { scanned: 0, generated: 0, skipped: 0 };
  }

  if (!fs.existsSync(thumbsDir)) {
    fs.mkdirSync(thumbsDir, { recursive: true });
  }

  const entries = fs.readdirSync(sourceDir, { withFileTypes: true });
  let scanned = 0;
  let generated = 0;
  let skipped = 0;

  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const ext = path.extname(entry.name).toLowerCase();
    if (!VALID_EXTENSIONS.has(ext)) continue;

    scanned++;
    const sourcePath = path.join(sourceDir, entry.name);
    const stem = path.basename(entry.name, path.extname(entry.name));
    const thumbName = `${stem}.webp`;
    const thumbPath = path.join(thumbsDir, thumbName);

    try {
      const sourceStat = fs.statSync(sourcePath);
      if (fs.existsSync(thumbPath)) {
        const thumbStat = fs.statSync(thumbPath);
        if (thumbStat.mtimeMs >= sourceStat.mtimeMs && thumbStat.size > 0) {
          skipped++;
          continue;
        }
      }

      await sharp(sourcePath)
        .resize({
          width: TARGET_WIDTH,
          withoutEnlargement: true,
        })
        .webp({ quality: WEBP_QUALITY })
        .toFile(thumbPath);

      generated++;
    } catch (err) {
      console.warn(`[generate-thumbs] Warning: Failed to generate thumbnail for ${entry.name}:`, err.message);
    }
  }

  return { scanned, generated, skipped };
}

async function main() {
  console.log('[generate-thumbs] Scanning card artwork folders for ~420px WebP thumbnails...');
  let totalScanned = 0;
  let totalGenerated = 0;
  let totalSkipped = 0;

  for (const dirConfig of ASSET_DIRECTORIES) {
    const relSource = path.relative(projectRoot, dirConfig.sourceDir);
    const relThumbs = path.relative(projectRoot, dirConfig.thumbsDir);
    console.log(`\n  Checking: ${relSource} -> ${relThumbs}`);
    const res = await processDirectory(dirConfig);
    console.log(`    Scanned: ${res.scanned} | Generated: ${res.generated} | Up-to-date: ${res.skipped}`);
    totalScanned += res.scanned;
    totalGenerated += res.generated;
    totalSkipped += res.skipped;
  }

  console.log(`\n[generate-thumbs] Done! Total scanned: ${totalScanned}, generated: ${totalGenerated}, up-to-date: ${totalSkipped}.\n`);
}

main().catch((err) => {
  console.error('[generate-thumbs] Fatal error:', err);
  process.exit(1);
});

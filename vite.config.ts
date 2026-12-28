import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

interface CatalogAssetRef {
  sourceFile: string;
  lodFile?: string;
  bytes: number;
}

interface CatalogDeckEntry {
  shared: CatalogAssetRef[];
  tableLod: CatalogAssetRef[];
  hero: CatalogAssetRef[];
}

interface DeckLabelMeta {
  label: string;
  subtitle: string;
}

const DECK_LABELS: Record<string, DeckLabelMeta> = {
  standard: {label: 'Lyon', subtitle: 'Standard 52 · House Edition'},
  wonderland: {label: 'Carroll', subtitle: 'Standard 52 · Signature Edition'},
  'thousand-islands': {label: 'River Rat', subtitle: 'Standard 52 · Signature Edition'},
  spanish: {label: 'Majo', subtitle: 'Baraja 48 · House Edition'},
  tarija: {label: 'Chapaco', subtitle: 'Baraja 48 · Signature Edition'},
  euchre: {label: 'Victoria', subtitle: 'Euchre 24 · House Edition'},
  adirondack: {label: 'Barkeater', subtitle: 'Euchre 24 · Signature Edition'},
  tarot: {label: 'Virgil', subtitle: 'Tarot 78 · House Edition'},
  thoth: {label: 'Ferriss', subtitle: 'Tarot 78 · Signature Edition'},
  venetia: {label: 'Bauta', subtitle: 'Tarot 78 · Signature Edition'},
};

function stripExt(name: string): string {
  return name.replace(/\.[^.]+$/, '');
}

function readOfflineCatalog(rootDir: string): Record<string, CatalogDeckEntry> {
  const catalogPath = path.resolve(rootDir, 'src/engine/offlineAssetCatalog.json');
  if (!fs.existsSync(catalogPath)) return {};
  try {
    return JSON.parse(fs.readFileSync(catalogPath, 'utf8')) as Record<string, CatalogDeckEntry>;
  } catch {
    return {};
  }
}

function walkFiles(dir: string, relBase = ''): Array<{rel: string; abs: string; bytes: number}> {
  if (!fs.existsSync(dir)) return [];
  const out: Array<{rel: string; abs: string; bytes: number}> = [];
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    const abs = path.join(dir, entry.name);
    const rel = relBase ? `${relBase}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      out.push(...walkFiles(abs, rel));
    } else if (entry.isFile()) {
      out.push({rel, abs, bytes: fs.statSync(abs).size});
    }
  }
  return out;
}

function computeManifestVersion(payload: unknown): string {
  const hash = crypto
    .createHash('sha256')
    .update(JSON.stringify(payload))
    .digest('hex')
    .slice(0, 12);
  return `rr-${hash}`;
}

function buildProductionOfflineManifest(rootDir: string, distDir: string) {
  const catalog = readOfflineCatalog(rootDir);
  const allDistFiles = walkFiles(distDir);
  const assetFiles = walkFiles(path.join(distDir, 'assets'));

  // Map source basename stem -> built asset entry in dist/assets/
  const deckStemSet = new Set<string>();
  for (const deckEntry of Object.values(catalog)) {
    for (const item of [...deckEntry.shared, ...deckEntry.hero]) {
      deckStemSet.add(stripExt(item.sourceFile));
    }
  }

  const findBuiltAsset = (sourceFile: string) => {
    const stem = stripExt(sourceFile);
    const ext = path.extname(sourceFile);
    const exactMatch = assetFiles.find(
      (f) => f.rel === sourceFile || (f.rel.startsWith(`${stem}-`) && f.rel.endsWith(ext))
    );
    return exactMatch ? {url: `./assets/${exactMatch.rel}`, bytes: exactMatch.bytes} : null;
  };

  const coreAssets: Array<{url: string; bytes: number; key?: string}> = [];
  const seenCore = new Set<string>();
  const addCore = (url: string, bytes: number, key?: string) => {
    if (seenCore.has(url)) return;
    seenCore.add(url);
    coreAssets.push(key ? {url, bytes, key} : {url, bytes});
  };

  const indexFile = allDistFiles.find((f) => f.rel === 'index.html');
  if (indexFile) {
    addCore('./', indexFile.bytes, 'index-root');
    addCore('./index.html', indexFile.bytes, 'index.html');
  }

  for (const file of allDistFiles) {
    if (
      file.rel === 'manifest.webmanifest' ||
      file.rel === 'favicon.svg' ||
      file.rel === 'rr-monogram.svg' ||
      file.rel === 'apple-touch-icon.png' ||
      /^icons\/(favicon-32|icon-192|icon-512|icon-maskable-512|apple-touch-icon-167|apple-touch-icon-152)\.png$/.test(
        file.rel
      )
    ) {
      addCore(`./${file.rel}`, file.bytes, file.rel);
    }
  }

  for (const asset of assetFiles) {
    const rel = asset.rel;
    const isCodeOrFont = /\.(js|css|woff2)$/i.test(rel);
    const isCoreGraphic =
      rel.startsWith('table_baize_felt') ||
      rel.startsWith('rr_') ||
      rel.startsWith('thumb_');
    if (isCodeOrFont || isCoreGraphic) {
      addCore(`./assets/${rel}`, asset.bytes, rel);
    }
  }

  const decks: Record<
    string,
    {
      deckType: string;
      label: string;
      subtitle: string;
      sharedAssets: Array<{url: string; bytes: number; key?: string}>;
      tableLodAssets: Array<{url: string; bytes: number; key?: string}>;
      heroAssets: Array<{url: string; bytes: number; key?: string}>;
      lodAliases: Record<string, string>;
    }
  > = {};

  for (const [deckType, entry] of Object.entries(catalog)) {
    const meta = DECK_LABELS[deckType] ?? {label: deckType, subtitle: deckType};
    const sharedAssets: Array<{url: string; bytes: number; key?: string}> = [];
    const tableLodAssets: Array<{url: string; bytes: number; key?: string}> = [];
    const heroAssets: Array<{url: string; bytes: number; key?: string}> = [];
    const lodAliases: Record<string, string> = {};

    for (const item of entry.shared) {
      const built = findBuiltAsset(item.sourceFile);
      if (built) {
        sharedAssets.push({url: built.url, bytes: built.bytes, key: item.sourceFile});
      }
    }

    for (const item of entry.tableLod) {
      if (!item.lodFile) continue;
      const lodAbs = path.join(distDir, 'table-lod', item.lodFile);
      const lodBytes = fs.existsSync(lodAbs) ? fs.statSync(lodAbs).size : item.bytes;
      const lodUrl = `./table-lod/${item.lodFile}`;
      tableLodAssets.push({url: lodUrl, bytes: lodBytes, key: item.lodFile});
      const builtHero = findBuiltAsset(item.sourceFile);
      if (builtHero) {
        lodAliases[builtHero.url] = lodUrl;
        lodAliases[builtHero.url.replace(/^\.\//, '/')] = lodUrl;
      }
    }

    for (const item of entry.hero) {
      const builtHero = findBuiltAsset(item.sourceFile);
      if (builtHero) {
        heroAssets.push({url: builtHero.url, bytes: builtHero.bytes, key: item.sourceFile});
      }
    }

    decks[deckType] = {
      deckType,
      label: meta.label,
      subtitle: meta.subtitle,
      sharedAssets,
      tableLodAssets,
      heroAssets,
      lodAliases,
    };
  }

  const version = computeManifestVersion({coreAssets, decks});
  return {
    version,
    generatedAt: new Date().toISOString(),
    coreAssets,
    decks,
  };
}

function buildDevOfflineManifest(rootDir: string) {
  const catalog = readOfflineCatalog(rootDir);
  const publicDir = path.join(rootDir, 'public');
  const imgDir = path.join(rootDir, 'src/assets/images');
  const coreAssets: Array<{url: string; bytes: number; key?: string}> = [];
  const seenCore = new Set<string>();
  const addCore = (url: string, bytes: number, key?: string) => {
    if (seenCore.has(url)) return;
    seenCore.add(url);
    coreAssets.push(key ? {url, bytes, key} : {url, bytes});
  };

  const indexPath = path.join(rootDir, 'index.html');
  const indexBytes = fs.existsSync(indexPath) ? fs.statSync(indexPath).size : 10000;
  addCore('./', indexBytes, 'index-root');
  addCore('./index.html', indexBytes, 'index.html');

  for (const rel of [
    'manifest.webmanifest',
    'favicon.svg',
    'rr-monogram.svg',
    'apple-touch-icon.png',
    'icons/favicon-32.png',
    'icons/icon-192.png',
    'icons/icon-512.png',
  ]) {
    const abs = path.join(publicDir, rel);
    if (fs.existsSync(abs)) {
      addCore(`./${rel}`, fs.statSync(abs).size, rel);
    }
  }

  // Self-hosted font WOFF2 subsets referenced by src/styles/self-hosted-fonts.css
  const fontGlobs: Array<{dir: string; match: RegExp}> = [
    {
      dir: 'node_modules/@fontsource-variable/fraunces/files',
      match: /^fraunces-[^-]+(?:-[^-]+)?-full-(normal|italic)\.woff2$/,
    },
    {
      dir: 'node_modules/@fontsource/public-sans/files',
      match: /^public-sans-.+-(400|500|600|700)-normal\.woff2$/,
    },
    {
      dir: 'node_modules/@fontsource/plus-jakarta-sans/files',
      match: /^plus-jakarta-sans-.+-(400|500|600|700)-normal\.woff2$/,
    },
    {
      dir: 'node_modules/@fontsource/jetbrains-mono/files',
      match: /^jetbrains-mono-.+-(400|500|600)-normal\.woff2$/,
    },
    {
      dir: 'node_modules/@fontsource/david-libre/files',
      match: /^david-libre-hebrew-(400|500|700)-normal\.woff2$/,
    },
  ];
  for (const fg of fontGlobs) {
    const absDir = path.join(rootDir, fg.dir);
    if (!fs.existsSync(absDir)) continue;
    for (const fname of fs.readdirSync(absDir)) {
      if (fg.match.test(fname)) {
        const abs = path.join(absDir, fname);
        addCore(`./${fg.dir}/${fname}`, fs.statSync(abs).size, fname);
      }
    }
  }

  // Felt texture, RR monograms, and small back thumbnails
  const feltAbs = path.join(imgDir, 'table_baize_felt_1797437003642.webp');
  if (fs.existsSync(feltAbs)) {
    addCore('./src/assets/images/table_baize_felt_1797437003642.webp', fs.statSync(feltAbs).size);
  }
  if (fs.existsSync(imgDir)) {
    for (const fname of fs.readdirSync(imgDir)) {
      if (fname.startsWith('rr_')) {
        const abs = path.join(imgDir, fname);
        if (fs.statSync(abs).isFile()) {
          addCore(`./src/assets/images/${fname}`, fs.statSync(abs).size, fname);
        }
      }
    }
  }
  const thumbsDir = path.join(imgDir, 'thumbs');
  if (fs.existsSync(thumbsDir)) {
    for (const fname of fs.readdirSync(thumbsDir)) {
      const abs = path.join(thumbsDir, fname);
      if (fs.statSync(abs).isFile()) {
        addCore(`./src/assets/images/thumbs/${fname}`, fs.statSync(abs).size, fname);
      }
    }
  }

  const decks: Record<
    string,
    {
      deckType: string;
      label: string;
      subtitle: string;
      sharedAssets: Array<{url: string; bytes: number; key?: string}>;
      tableLodAssets: Array<{url: string; bytes: number; key?: string}>;
      heroAssets: Array<{url: string; bytes: number; key?: string}>;
      lodAliases: Record<string, string>;
    }
  > = {};

  for (const [deckType, entry] of Object.entries(catalog)) {
    const meta = DECK_LABELS[deckType] ?? {label: deckType, subtitle: deckType};
    const sharedAssets: Array<{url: string; bytes: number; key?: string}> = [];
    const tableLodAssets: Array<{url: string; bytes: number; key?: string}> = [];
    const heroAssets: Array<{url: string; bytes: number; key?: string}> = [];
    const lodAliases: Record<string, string> = {};

    for (const item of entry.shared) {
      const abs = path.join(imgDir, item.sourceFile);
      const bytes = fs.existsSync(abs) ? fs.statSync(abs).size : item.bytes;
      sharedAssets.push({
        url: `./src/assets/images/${item.sourceFile}`,
        bytes,
        key: item.sourceFile,
      });
    }

    for (const item of entry.tableLod) {
      if (!item.lodFile) continue;
      const lodAbs = path.join(publicDir, 'table-lod', item.lodFile);
      const lodBytes = fs.existsSync(lodAbs) ? fs.statSync(lodAbs).size : item.bytes;
      const lodUrl = `./table-lod/${item.lodFile}`;
      tableLodAssets.push({url: lodUrl, bytes: lodBytes, key: item.lodFile});
      const devHeroUrl = `./src/assets/images/${item.sourceFile}`;
      lodAliases[devHeroUrl] = lodUrl;
      lodAliases[`/src/assets/images/${item.sourceFile}`] = lodUrl;
    }

    for (const item of entry.hero) {
      const abs = path.join(imgDir, item.sourceFile);
      const bytes = fs.existsSync(abs) ? fs.statSync(abs).size : item.bytes;
      heroAssets.push({
        url: `./src/assets/images/${item.sourceFile}`,
        bytes,
        key: item.sourceFile,
      });
    }

    decks[deckType] = {
      deckType,
      label: meta.label,
      subtitle: meta.subtitle,
      sharedAssets,
      tableLodAssets,
      heroAssets,
      lodAliases,
    };
  }

  const version = computeManifestVersion({coreAssets, decks});
  return {
    version,
    generatedAt: new Date().toISOString(),
    coreAssets,
    decks,
  };
}

function offlineParlorManifestPlugin(): Plugin {
  return {
    name: 'riffleroller-offline-parlor-manifest',
    configureServer(server) {
      server.middlewares.use('/offline-manifest.json', (_req, res) => {
        const manifest = buildDevOfflineManifest(__dirname);
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.end(JSON.stringify(manifest));
      });
    },
    closeBundle(error?: Error) {
      if (error) return;
      const distDir = path.resolve(__dirname, 'dist');
      if (!fs.existsSync(distDir)) return;
      const manifest = buildProductionOfflineManifest(__dirname, distDir);
      fs.writeFileSync(
        path.join(distDir, 'offline-manifest.json'),
        JSON.stringify(manifest)
      );
    },
  };
}

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      offlineParlorManifestPlugin(),
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    build: {
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (id.includes('node_modules/firebase') || id.includes('node_modules/@firebase')) {
              return 'vendor-firebase';
            }
            return undefined;
          },
        },
      },
    },
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

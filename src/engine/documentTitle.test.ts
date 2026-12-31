import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  APP_FULL_TITLE,
  APP_SHORT_TITLE,
  resolveDocumentTitle,
} from './documentTitle';

test('resolveDocumentTitle returns the full PubWall-style tagline title on root and default tables', () => {
  assert.equal(resolveDocumentTitle('foyer', 'cards'), APP_FULL_TITLE);
  assert.equal(resolveDocumentTitle('table', 'cards'), APP_FULL_TITLE);
  assert.equal(resolveDocumentTitle('table', 'dice'), APP_FULL_TITLE);
  assert.equal(APP_FULL_TITLE, 'Riffleroller — The art of chance.');
});

test('resolveDocumentTitle formats subviews cleanly without Artisan Parlor phrasing', () => {
  assert.equal(resolveDocumentTitle('gallery', 'cards'), 'The Woodblock Gallery — Riffleroller');
  assert.equal(resolveDocumentTitle('privacy', 'cards'), 'Privacy Policy — Riffleroller');
  assert.equal(resolveDocumentTitle('table', 'golf'), '9-Card Golf — Riffleroller');
  assert.equal(resolveDocumentTitle('table', 'euchre'), 'Euchre Parlor Table — Riffleroller');
  assert.equal(resolveDocumentTitle('table', 'truco'), 'Truco Parlor Table — Riffleroller');
  assert.equal(resolveDocumentTitle('table', 'dominoes'), 'Domino Table — Riffleroller');
});

test('index.html and manifest.webmanifest match Riffleroller — The art of chance. consistently', () => {
  const rootDir = path.resolve(process.cwd());
  const html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  const manifest = JSON.parse(
    fs.readFileSync(path.join(rootDir, 'public/manifest.webmanifest'), 'utf8')
  ) as { name?: string; short_name?: string };

  assert.ok(html.includes(`<title>${APP_FULL_TITLE}</title>`));
  assert.ok(html.includes(`<meta property="og:title" content="${APP_FULL_TITLE}" />`));
  assert.ok(html.includes(`<meta name="twitter:title" content="${APP_FULL_TITLE}" />`));
  assert.ok(html.includes(`<meta name="apple-mobile-web-app-title" content="${APP_SHORT_TITLE}" />`));
  assert.equal(/Artisan['’]s Parlor/i.test(html), false);

  assert.equal(manifest.name, APP_FULL_TITLE);
  assert.equal(manifest.short_name, APP_SHORT_TITLE);
});

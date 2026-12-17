import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const readText = (path) => readFile(new URL(path, root), 'utf8');
const readBytes = (path) => readFile(new URL(path, root));

// The brand SVGs wrap a raster artwork as a base64 data URI. A truncated or
// mis-padded data URI still parses as SVG text but renders as a broken image,
// so validate the real binary payload instead of only the markup.
function embeddedPayload(svg) {
  const match = svg.match(/data:image\/(webp|png);base64,([A-Za-z0-9+/=]+)/);
  assert.ok(match, 'SVG must embed a base64 raster payload');
  const base64 = match[2];
  assert.equal(base64.length % 4, 0, 'base64 payload must be padded to a 4-character boundary');
  return Buffer.from(base64, 'base64');
}

function assertValidRiffWebp(buffer) {
  assert.equal(buffer.subarray(0, 4).toString('ascii'), 'RIFF');
  assert.equal(buffer.subarray(8, 12).toString('ascii'), 'WEBP');
  assert.equal(buffer.readUInt32LE(4), buffer.length - 8, 'RIFF size must match the actual byte length');
  const chunkSize = buffer.readUInt32LE(16);
  assert.ok(20 + chunkSize <= buffer.length, 'image chunk must fit inside the file');
}

function assertValidPng(buffer) {
  assert.deepEqual([...buffer.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  assert.equal(buffer.subarray(12, 16).toString('ascii'), 'IHDR');
  const width = buffer.readUInt32BE(16);
  const height = buffer.readUInt32BE(20);
  assert.ok(width > 0 && height > 0, 'PNG must declare real dimensions');
  // Walk the chunk list and confirm the IEND terminator is present.
  let offset = 8;
  let sawData = false;
  while (offset + 8 <= buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.subarray(offset + 4, offset + 8).toString('ascii');
    if (type === 'IDAT') sawData = true;
    offset += 12 + length;
  }
  assert.ok(sawData, 'PNG must contain pixel data');
  assert.equal(offset, buffer.length, 'PNG chunk list must end exactly at end of file');
}

test('brand, app icon and favicon SVGs embed complete decodable artwork', async () => {
  for (const file of ['public/academy-brand.svg', 'public/academy-icon.svg', 'public/favicon.svg']) {
    const svg = await readText(file);
    assert.match(svg, /<svg[^>]+viewBox="0 0 \d+ \d+"/, `${file} declares a viewBox`);
    const payload = embeddedPayload(svg);
    assertValidRiffWebp(payload);
  }
});

test('raster brand assets decode as real PNG files', async () => {
  for (const file of ['public/academy-brand.png', 'public/academy-icon.png', 'public/academy-icon-192.png', 'public/apple-touch-icon.png', 'public/favicon-96.png', 'public/favicon-32.png']) {
    assertValidPng(await readBytes(file));
  }
});

test('index.html, manifest and service worker only reference brand assets that exist', async () => {
  const html = await readText('index.html');
  const iconRefs = [...html.matchAll(/(?:rel="(?:icon|shortcut icon|apple-touch-icon|preload)"[^>]*href|href)="\.\/([^"?]+\.(?:svg|png|webp))(?:\?[^"]*)?"/g)].map((match) => match[1]);
  assert.ok(iconRefs.length >= 4, 'index.html declares favicon and touch icon links');
  for (const ref of new Set(iconRefs)) {
    assert.ok((await stat(new URL(`public/${ref}`, root))).size > 0, `public/${ref} exists`);
  }

  const manifest = JSON.parse(await readText('public/manifest.webmanifest'));
  assert.ok(manifest.icons.length >= 2, 'manifest declares installable icons');
  for (const icon of manifest.icons) {
    const relative = icon.src.replace('/adel-abbady-academy-Public/', '');
    const info = await stat(new URL(`public/${relative}`, root));
    assert.ok(info.size > 0, `manifest icon ${relative} exists`);
  }

  const worker = await readText('public/sw.js');
  for (const asset of ['favicon.svg', 'favicon-96.png', 'favicon-32.png', 'apple-touch-icon.png', 'academy-icon.png', 'academy-icon.svg']) {
    assert.ok(worker.includes(`./${asset}`), `service worker caches ${asset}`);
    assert.ok((await stat(new URL(`public/${asset}`, root))).size > 0, `public/${asset} exists`);
  }
});

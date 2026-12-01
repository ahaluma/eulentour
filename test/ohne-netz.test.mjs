// Prüft, dass der Service Worker alle Dateien des Spiels ablegt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const wurzel = new URL('../', import.meta.url);
const sw = readFileSync(new URL('sw.js', wurzel), 'utf8');
const liste = [...sw.match(/const DATEIEN = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);

function alle(ordner) {
  return readdirSync(new URL(ordner + '/', wurzel), { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? alle(`${ordner}/${e.name}`) : [`${ordner}/${e.name}`]);
}

test('Der Vorrat enthält jede Datei des Spiels', () => {
  const noetig = ['index.html', 'eulentour.webmanifest', ...alle('css'), ...alle('inhalt'), ...alle('js'), ...alle('symbol'), ...alle('schrift').filter((d) => d.endsWith('.woff2'))].sort();
  const fehlt = noetig.filter((d) => !liste.includes(d));
  assert.deepEqual(fehlt, [], 'Diese Dateien fehlen in DATEIEN in sw.js');
});

test('Der Vorrat nennt nur Dateien, die es gibt', () => {
  const weg = liste.filter((d) => d !== './' && !existsSync(new URL(d, wurzel)));
  assert.deepEqual(weg, [], 'Fehlt eine Datei, schlägt das Ablegen im Ganzen fehl');
  assert.equal(new Set(liste).size, liste.length);
});

test('Die Seite meldet den Service Worker an', () => {
  assert.match(readFileSync(new URL('js/start.js', wurzel), 'utf8'), /serviceWorker\.register\('sw\.js'\)/);
  assert.match(readFileSync(new URL('js/quer/rahmen.js', wurzel), 'utf8'), /serviceWorker\.register\('sw\.js'\)/);
  assert.match(readFileSync(new URL('index.html', wurzel), 'utf8'), /src="js\/weiche\.js"/);
});

test('Das Manifest nennt nur Symbole, die es gibt, und die Seite verweist darauf', () => {
  const manifest = JSON.parse(readFileSync(new URL('eulentour.webmanifest', wurzel), 'utf8'));
  for (const s of manifest.icons) assert.ok(existsSync(new URL(s.src, wurzel)), s.src);
  assert.ok(manifest.icons.some((s) => s.sizes === '192x192') && manifest.icons.some((s) => s.sizes === '512x512'));
  const seite = readFileSync(new URL('index.html', wurzel), 'utf8');
  assert.match(seite, /rel="manifest" href="eulentour\.webmanifest"/);
  assert.ok(existsSync(new URL(seite.match(/rel="apple-touch-icon" href="([^"]+)"/)[1], wurzel)));
});

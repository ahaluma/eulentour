// Prüft, dass der Bildschirm beim Spielen an bleibt und danach wieder abdunkeln darf.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Wachhalter } from '../js/quer/wachbleiben.js';

function geraet() {
  const lauscher = {};
  const doc = { visibilityState: 'visible', addEventListener: (art, f) => { lauscher[art] = f; } };
  const sperren = [];
  const nav = { wakeLock: { request: async (art) => {
    assert.equal(art, 'screen');
    const s = { released: false, auf: null, addEventListener: (_, f) => { s.auf = f; }, release: async () => { s.released = true; s.auf?.(); } };
    sperren.push(s);
    return s;
  } } };
  return { doc, nav, sperren, zeige: (sichtbar) => { doc.visibilityState = sichtbar ? 'visible' : 'hidden'; lauscher.visibilitychange?.(); } };
}

test('Beim Spielen bleibt der Bildschirm an, danach nicht mehr', async () => {
  const g = geraet(), w = new Wachhalter(g.nav, g.doc);
  await w.wach();
  assert.equal(g.sperren.length, 1);
  await w.wach();
  assert.equal(g.sperren.length, 1, 'keine zweite Sperre, solange die erste hält');
  await w.frei();
  assert.equal(g.sperren[0].released, true);
});

test('Kommt die Seite zurück, holt der Wachhalter die Sperre neu', async () => {
  const g = geraet(), w = new Wachhalter(g.nav, g.doc);
  await w.wach();
  await g.sperren[0].release(); // das Gerät gibt sie frei, wenn die Seite verschwindet
  g.zeige(false);
  g.zeige(true);
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(g.sperren.length, 2);
  await w.frei();
  g.zeige(true);
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(g.sperren.length, 2, 'nach dem Spiel keine neue Sperre');
});

test('Ohne Wake Lock und bei Ablehnung geht das Spiel einfach weiter', async () => {
  await new Wachhalter({}, { visibilityState: 'visible' }).wach();
  const nein = new Wachhalter({ wakeLock: { request: async () => { throw new Error('NotAllowedError'); } } }, { visibilityState: 'visible' });
  await nein.wach();
  await new Wachhalter(undefined, undefined).wach();
});

// Regel: Mehr als sechs steht nie als Punkte da. Größere Zahlen und die Null sind Ziffern.
import test from 'node:test';
import assert from 'node:assert/strict';
import { punktkarte } from '../js/bilder.js';

const punkte = (svg) => (svg.match(/<circle/g) ?? []).length;
const gitter = (svg) => (svg.match(/<path/g) ?? []).length; // jedes Zehnerfeld hat ein Gitter

test('Bis sechs ein Würfelbild, die Null und alles über sechs eine Ziffer ohne Punkte', () => {
  for (let n = 0; n <= 20; n += 1) {
    const svg = punktkarte(0, 0, n);
    assert.equal(punkte(svg), n >= 1 && n <= 6 ? n : 0, `Punkte bei ${n}`);
    assert.equal(/<text/.test(svg), n < 1 || n > 6, `Ziffer bei ${n}`);
    assert.equal(gitter(svg), 0);
  }
});

test('Auf Wunsch stehen eins bis sechs als Punkte in einer Reihe; über sechs bleibt es die Ziffer', () => {
  assert.equal(gitter(punktkarte(0, 0, 5, 190, true)), 1);
  assert.equal(punkte(punktkarte(0, 0, 8, 190, true)), 0);
});

test('Sobald in einem Kartensatz eine Zahl über sechs ist, zeigen alle Karten Ziffern', async () => {
  const { nurZiffern } = await import('../js/buehne.js');
  assert.equal(nurZiffern([{ punkte: 5 }, { punkte: 6 }, { punkte: 7 }]), true);
  assert.equal(nurZiffern([{ punkte: 0 }, { punkte: 3 }, { punkte: 6 }]), true, 'auch die Null mischt nicht');
  assert.equal(nurZiffern([{ punkte: 1 }, { punkte: 3 }, { punkte: 6 }]), false);
  assert.equal(nurZiffern([{ paar: [0, 3] }, { paar: [1, 2] }]), true);
  assert.equal(nurZiffern([{ paar: [2, 3] }, { paar: [1, 8] }]), true);
  assert.equal(nurZiffern([{ bild: '' }, { bild: '' }]), false);
  const svg = punktkarte(0, 0, 5, 190, false, true);
  assert.equal(punkte(svg), 0);
  assert.match(svg, />5<\/text>/);
});

test('Paarkarte: ist eine Hälfte über sechs, sind beide Hälften Ziffern', async () => {
  const { paarkarte } = await import('../js/bilder.js');
  assert.equal(punkte(paarkarte(0, 0, [3, 7])), 0);
  assert.match(paarkarte(0, 0, [3, 7]), />3<\/text>/);
  assert.match(paarkarte(0, 0, [3, 7]), />7<\/text>/);
  assert.equal(punkte(paarkarte(0, 0, [2, 3], 190, true)), 0);
  assert.equal(punkte(paarkarte(0, 0, [6, 4])), 10);
});

test('Zahlkarte für das Schild der Eule: eine Ziffer, keine Punkte', async () => {
  const { zahlkarte } = await import('../js/bilder.js');
  for (const n of [0, 7, 10, 14]) {
    const bild = zahlkarte(0, 0, n, 150);
    assert.match(bild, new RegExp(`>${n}</text>`));
    assert.equal((bild.match(/<circle/g) ?? []).length, 0);
  }
});

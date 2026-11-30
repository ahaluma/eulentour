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

test('Paarkarte: eine Hälfte über sechs ist eine Ziffer', async () => {
  const { paarkarte } = await import('../js/bilder.js');
  assert.equal(punkte(paarkarte(0, 0, [3, 7])), 3);
  assert.match(paarkarte(0, 0, [3, 7]), />7<\/text>/);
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

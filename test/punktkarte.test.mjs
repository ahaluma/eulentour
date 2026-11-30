// Regel: Ein Würfel zeigt nie mehr als sechs. Größere Zahlen stehen im Zehnerfeld.
import test from 'node:test';
import assert from 'node:assert/strict';
import { punktkarte } from '../js/bilder.js';

const punkte = (svg) => (svg.match(/<circle/g) ?? []).length;
const gitter = (svg) => (svg.match(/<path/g) ?? []).length; // jedes Zehnerfeld hat ein Gitter

test('Bis sechs ein Würfelbild, darüber ein Zehnerfeld, ab elf zwei', () => {
  for (let n = 1; n <= 20; n += 1) {
    const svg = punktkarte(0, 0, n);
    assert.equal(punkte(svg), n, `${n} Punkte`);
    assert.equal(gitter(svg), n <= 6 ? 0 : n <= 10 ? 1 : 2, `Gitter bei ${n}`);
  }
});

test('Auf Wunsch sind auch kleine Zahlen ein Zehnerfeld, damit alle Karten einer Frage gleich aussehen', () => {
  assert.equal(gitter(punktkarte(0, 0, 5, 190, true)), 1);
});

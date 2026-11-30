import test from 'node:test';
import assert from 'node:assert/strict';
import { inhalt, baueInhalt } from '../inhalt/index.js';
import { pruefe } from '../werkzeuge/pruefe-inhalt.mjs';
import { simuliere, KINDER } from '../werkzeuge/simuliere.mjs';

test('Die Inhalte stimmen in sich', () => {
  const { fehler, zahlen } = pruefe(inhalt);
  assert.deepEqual(fehler, []);
  assert.equal(zahlen.faehigkeiten, 39);
  assert.equal(zahlen.fragen, 149);
  assert.equal(zahlen.orte, 7);
});

test('Die Prüfung findet eine Frage ohne Ort und einen Kreis in den Vorstufen', () => {
  const ohneOrt = baueInhalt({ ...inhalt, orte: inhalt.orte.filter((o) => o.id !== 'bauecke') });
  assert.ok(pruefe(ohneOrt).fehler.some((f) => f.includes('hat keinen Ort')));
  const kreis = baueInhalt({
    ...inhalt,
    faehigkeiten: inhalt.faehigkeiten.map((f) => (f.id === 'M1' ? { ...f, vorstufen: ['M7'] } : f)),
  });
  assert.ok(pruefe(kreis).fehler.some((f) => f.includes('Kreis')));
});

test('Kein simuliertes Kind hängt fest, und jedes meistert den Kern', () => {
  for (const kind of KINDER) {
    const e = simuliere(kind, 7);
    assert.equal(e.haengtFest, false, kind.name);
    assert.equal(e.fertig, true, kind.name);
  }
});

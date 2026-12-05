// Die Elternsperre vor dem Eltern-Blick (js/quer/elternsperre.js, docs/elternbereich.md#elternsperre).
import test from 'node:test';
import assert from 'node:assert/strict';
import { sperrAufgabe, geloest, istOffen, OFFEN_MS } from '../js/quer/elternsperre.js';
import { zufallMit } from '../js/quer/werkzeug.js';

test('Die Aufgabe geht über das kleine Einmaleins hinaus', () => {
  const zufall = zufallMit(7);
  for (let i = 0; i < 500; i += 1) {
    const { a, b, loesung } = sperrAufgabe(zufall);
    assert.ok(a >= 12 && a <= 19 && b >= 6 && b <= 9, `${a} mal ${b}`);
    assert.equal(loesung, a * b);
    assert.ok(loesung > 70);
  }
  assert.equal(sperrAufgabe(() => 0).loesung, 72);
  assert.equal(sperrAufgabe(() => 0.999).loesung, 171);
});

test('Nur die richtige Zahl öffnet', () => {
  const a = { a: 14, b: 6, loesung: 84 };
  assert.equal(geloest(a, '84'), true);
  assert.equal(geloest(a, ' 84 '), true);
  for (const falsch of ['', null, undefined, '48', '8', '840', 'acht']) assert.equal(geloest(a, falsch), false, String(falsch));
});

test('Nach dem Lösen bleibt der Eltern-Blick einige Minuten offen', () => {
  const r = {};
  assert.equal(istOffen(r, 1000), false);
  r.elternOffenBis = 1000 + OFFEN_MS;
  assert.equal(istOffen(r, 1000), true);
  assert.equal(istOffen(r, 1000 + OFFEN_MS), false);
});

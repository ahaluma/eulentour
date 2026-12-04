// Begrüßen und Verabschieden: Jede Figur hat ihr eigenes Wort, und kein Wort kommt zweimal vor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ALLGEMEIN, pruefeSatz } from '../js/skript/saetze.js';
import { grussVon, gruessen } from '../js/skript/gruss.js';
import { WAHL, SPIELER, besetze } from '../js/besetzung.js';

test('Jede Figur hat einen eigenen Gruß und einen eigenen Abschied; mehrere Gegenden kommen vor', () => {
  for (const art of ['gruss', 'tschuess']) {
    const worte = ['eule', ...WAHL].map((w) => ALLGEMEIN[grussVon(w, art)]?.[0]);
    for (const [i, s] of worte.entries()) { assert.ok(s, `${art}: ${['eule', ...WAHL][i]}`); assert.deepEqual(pruefeSatz(s), [], s); assert.ok(!s.includes('{name}')); }
    assert.equal(new Set(worte).size, worte.length, `${art}: ${worte}`);
  }
  const alle = Object.entries(ALLGEMEIN).filter(([k]) => /^(gruss|tschuess)\./.test(k)).flatMap(([, l]) => l);
  for (const wort of ['Moin.', 'Servus.', 'Grüezi.', 'Ade.']) assert.ok(alle.includes(wort), wort);
});

test('Die Figur des Spielers grüßt mit dem Wort ihres Tiers; gegrüßt wird nacheinander', async () => {
  besetze('fuchs');
  assert.equal(grussVon(SPIELER), 'gruss.fuchs');
  assert.equal(grussVon(SPIELER, 'tschuess'), 'tschuess.fuchs');
  const gesagt = [];
  await gruessen(async (w, s) => { gesagt.push([w, s]); }, ['baer', null, SPIELER, 'eule']);
  assert.deepEqual(gesagt, [['baer', 'gruss.baer'], [SPIELER, 'gruss.fuchs'], ['eule', 'gruss.eule']]);
  besetze('dino');
});

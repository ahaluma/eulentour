// Die Übersicht für Eltern.
import test from 'node:test';
import assert from 'node:assert/strict';
import { inhalt } from '../inhalt/index.js';
import * as L from '../js/lernstand.js';
import { uebersicht, IN_ALLTAGSSPRACHE, BEREICH_NAME } from '../js/uebersicht.js';

test('Jede Fähigkeit hat einen Satz in Alltagssprache und jeder Bereich einen Namen', () => {
  for (const f of Object.values(inhalt.faehigkeit)) {
    assert.ok(IN_ALLTAGSSPRACHE[f.id], f.id);
    assert.ok(BEREICH_NAME[f.bereich], f.bereich);
  }
  assert.equal(Object.keys(IN_ALLTAGSSPRACHE).length, Object.keys(inhalt.faehigkeit).length);
});

test('Ein neues Kind kann noch nichts; offen ist, was keine Vorstufen hat', () => {
  const u = uebersicht(inhalt, L.neuerStand({ alter: 3 }));
  assert.ok(u.every((b) => b.kann.length === 0 && b.uebt.length === 0));
  assert.ok(u.find((b) => b.bereich === 'zahl').kommt.includes(IN_ALLTAGSSPRACHE.Z1));
});

test('Gemeistertes steht unter „kann“ mit dem größten Zahlenraum, Gespieltes unter „übt“', () => {
  const stand = L.neuerStand({ alter: 4 });
  for (const key of ['Z3@3', 'Z3@5']) L.nimmAn(stand, key);
  L.werte(inhalt, stand, { key: 'Z3@10', perspektive: 'Ma', richtig: true, sitzung: 's1', jetzt: 0 });
  const zahl = uebersicht(inhalt, stand).find((b) => b.bereich === 'zahl');
  assert.ok(zahl.kann.includes(`${IN_ALLTAGSSPRACHE.Z3} (bis 5)`));
  assert.ok(zahl.uebt.includes(`${IN_ALLTAGSSPRACHE.Z3} (bis 10)`));
  assert.ok(!zahl.kann.some((s) => s.includes('(bis 3)') && s.startsWith(IN_ALLTAGSSPRACHE.Z3)));
});

test('Die Übersicht nennt keine Prozente und keine Noten', () => {
  const stand = L.neuerStand({ alter: 5 });
  for (const key of L.alleSchluessel(inhalt)) L.nimmAn(stand, key);
  const text = JSON.stringify(uebersicht(inhalt, stand));
  assert.doesNotMatch(text, /%|Note|Punkte/);
  assert.equal(uebersicht(inhalt, stand).reduce((n, b) => n + b.kann.length, 0), Object.keys(inhalt.faehigkeit).length);
});

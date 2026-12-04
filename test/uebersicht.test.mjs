// Der Lernstand im Eltern-Blick (js/uebersicht.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { inhalt } from '../inhalt/index.js';
import * as L from '../js/lernstand.js';
import { uebersicht, lernstandHtml, IN_ALLTAGSSPRACHE, BEREICH_NAME } from '../js/uebersicht.js';

const neu = () => L.leererStand('Mia', { alter: 5 });
const alle = (u) => [...u.bereiche, u.erstklasse];

test('Jede Fähigkeit hat einen Satz in Alltagssprache und gehört zu einem Bereich oder zur ersten Klasse', () => {
  for (const f of Object.values(inhalt.faehigkeit)) {
    assert.ok(IN_ALLTAGSSPRACHE[f.id], f.id);
    assert.ok(f.klasse || BEREICH_NAME[f.bereich], f.id);
  }
  assert.equal(Object.keys(IN_ALLTAGSSPRACHE).length, Object.keys(inhalt.faehigkeit).length);
});

test('Ein neues Kind kann noch nichts; die erste Klasse ist noch nicht dran', () => {
  const u = uebersicht(inhalt, neu());
  assert.ok(alle(u).every((b) => b.kann.length === 0 && b.uebt.length === 0));
  assert.ok(u.bereiche.find((b) => b.bereich === 'zahl').kommt.includes(IN_ALLTAGSSPRACHE.Z1));
  assert.equal(u.erstklasse.kommt.length, 0);
  assert.match(lernstandHtml(inhalt, neu(), 'Mia'), /Noch nicht gespielt[\s\S]*Bisher ist noch nichts davon dran/);
});

test('Der Stoff der ersten Klasse steht für sich, sobald seine Vorstufen sicher sind', () => {
  const stand = neu();
  for (const key of L.alleVorstufen(inhalt, 'E8')) L.nimmAn(stand, key);
  L.nimmAn(stand, 'R4');
  const u = uebersicht(inhalt, stand);
  assert.ok(u.erstklasse.kommt.includes(IN_ALLTAGSSPRACHE.E8));
  assert.ok(u.bereiche.every((b) => !b.kommt.includes(IN_ALLTAGSSPRACHE.E8)));
  assert.match(lernstandHtml(inhalt, stand, 'Mia'), /Stoff der ersten Klasse<\/h4><p class="leise">Für Kinder, die schon weiter sind/);
});

test('Gemeistertes steht unter „kann“ mit dem größten Zahlenraum, Gespieltes unter „übt“', () => {
  const stand = neu();
  for (const key of ['Z3@3', 'Z3@5']) L.nimmAn(stand, key);
  L.werte(inhalt, stand, { key: 'Z3@10', perspektive: 'Ma', richtig: true, sitzung: 's1', jetzt: 0 });
  const zahl = uebersicht(inhalt, stand).bereiche.find((b) => b.bereich === 'zahl');
  assert.ok(zahl.kann.includes(`${IN_ALLTAGSSPRACHE.Z3} (bis 5)`));
  assert.ok(zahl.uebt.includes(`${IN_ALLTAGSSPRACHE.Z3} (bis 10)`));
});

test('Selbst bemerkte Fehler werden gezählt', () => {
  const stand = neu();
  L.werte(inhalt, stand, { key: 'Z1', perspektive: 'Er', richtig: false, sitzung: 's1', jetzt: 0, art: 'k' });
  assert.equal(uebersicht(inhalt, stand).merktSelbst, 1);
  assert.match(lernstandHtml(inhalt, stand, 'Mia'), /Einmal hat Mia selbst gemerkt/);
});

test('Wer alles kann, sieht alles unter „kann“ und keine Prozente oder Noten', () => {
  const stand = neu();
  for (const key of L.alleSchluessel(inhalt)) L.nimmAn(stand, key);
  const u = uebersicht(inhalt, stand);
  assert.doesNotMatch(JSON.stringify(u) + lernstandHtml(inhalt, stand, 'Mia'), /%|Note|Punkte/);
  assert.equal(alle(u).reduce((n, b) => n + b.kann.length, 0), Object.keys(inhalt.faehigkeit).length);
  assert.equal(u.erstklasse.kann.length, 16);
});

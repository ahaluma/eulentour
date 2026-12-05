// Der Lernstand im Eltern-Blick (js/uebersicht.js), nach der Steuerung (js/steuerung.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { inhalt } from '../inhalt/index.js';
import { modell as m } from '../inhalt/modell/index.js';
import * as L from '../js/lernstand.js';
import { ziele } from '../js/steuerung.js';
import { uebersicht, lernstandHtml, stufeZahl, IN_ALLTAGSSPRACHE, BEREICH_NAME } from '../js/uebersicht.js';

const neu = (alter = 5) => ({ ...L.leererStand('Mia', { alter }), wissen: {}, anker: {} });
const alle = (u) => [...u.bereiche, u.erstklasse];
// Sicher nach der Steuerung: drei richtige Antworten an zwei Tagen.
const sicher = [{ r: 1, p: 'Er', tag: 'a' }, { r: 1, p: 'Er', tag: 'b' }, { r: 1, p: 'Ma', tag: 'b' }];
const mitVorstufen = (id, ja = new Set()) => { ja.add(id); for (const v of m.faehigkeit[id].vorstufen) mitVorstufen(v, ja); return ja; };
const kannSicher = (stand, ids) => { for (const id of ids) stand.wissen[id] = sicher; return stand; };

test('Jede Fähigkeit hat einen Satz in Alltagssprache und gehört zu einem Bereich oder zur ersten Klasse', () => {
  for (const f of Object.values(inhalt.faehigkeit)) {
    assert.ok(IN_ALLTAGSSPRACHE[f.id], f.id);
    assert.ok(f.klasse || BEREICH_NAME[f.bereich], f.id);
    assert.ok(m.mitglieder[f.id]?.length, `${f.id} hat Fähigkeiten im Modell`);
  }
  assert.equal(Object.keys(IN_ALLTAGSSPRACHE).length, Object.keys(inhalt.faehigkeit).length);
});

test('Ohne Alter und Antworten kann ein Kind noch nichts; die erste Klasse ist noch nicht dran', () => {
  const u = uebersicht(inhalt, neu(null));
  assert.ok(alle(u).every((b) => b.kann.length === 0 && b.uebt.length === 0));
  assert.ok(u.bereiche.find((b) => b.bereich === 'zahl').kommt.includes(IN_ALLTAGSSPRACHE.Z1));
  assert.equal(u.erstklasse.kommt.length, 0);
  assert.match(lernstandHtml(inhalt, neu(null), 'Mia'), /Noch nicht gespielt[\s\S]*Bisher ist noch nichts davon dran/);
});

test('Vor dem ersten Spiel steht unter „kann“, was die Steuerung nach dem Alter annimmt, mit Hinweis', () => {
  const u = uebersicht(inhalt, neu(5));
  assert.ok(u.bereiche.find((b) => b.bereich === 'zahl').kann.includes(IN_ALLTAGSSPRACHE.Z2));
  assert.equal(u.angenommen, true);
  assert.match(lernstandHtml(inhalt, neu(5), 'Mia'), /was die Eule nach dem Alter und den ersten Antworten annimmt/);
});

test('„Kommt als Nächstes“ folgt der Reihenfolge der Ziele der Steuerung', () => {
  const stand = neu(5);
  const u = uebersicht(inhalt, stand);
  const z = ziele(m, { alter: 5, anker: {}, wissen: {} });
  const ersteZahl = z.faehigkeiten.map((id) => m.faehigkeit[id].familie).find((f) => inhalt.faehigkeit[f].bereich === 'zahl' && !inhalt.faehigkeit[f].klasse);
  assert.ok(u.bereiche.find((b) => b.bereich === 'zahl').kommt[0].startsWith(IN_ALLTAGSSPRACHE[ersteZahl]));
});

test('Der Stoff der ersten Klasse steht für sich, sobald seine Vorstufen sicher sind', () => {
  const stand = kannSicher(neu(null), [...mitVorstufen('E8')].filter((id) => id !== 'E8'));
  const u = uebersicht(inhalt, stand);
  assert.ok(u.erstklasse.kommt.includes(IN_ALLTAGSSPRACHE.E8) || u.erstklasse.spaeter);
  assert.ok(u.bereiche.every((b) => !b.kommt.includes(IN_ALLTAGSSPRACHE.E8)));
});

test('Sicheres steht unter „kann“ mit dem größten Zahlenraum, Beantwortetes unter „übt“', () => {
  const stand = kannSicher(neu(null), ['Z3-3', 'Z3-5']);
  stand.wissen['Z3-10'] = [{ r: 1, p: 'Ma', tag: 'a' }];
  const zahl = uebersicht(inhalt, stand).bereiche.find((b) => b.bereich === 'zahl');
  assert.ok(zahl.kann.includes(`${IN_ALLTAGSSPRACHE.Z3} (bis 5)`));
  assert.ok(zahl.uebt.includes(`${IN_ALLTAGSSPRACHE.Z3} (bis 10)`));
});

test('Was wackelt, steht unter „übt“ und nicht unter „kann“, auch wenn das Alter es annimmt', () => {
  const stand = neu(6);
  stand.wissen['Z2'] = [{ r: 0, p: 'Er', tag: 'a' }, { r: 0, p: 'Er', tag: 'a' }];
  const zahl = uebersicht(inhalt, stand).bereiche.find((b) => b.bereich === 'zahl');
  assert.ok(!zahl.kann.includes(IN_ALLTAGSSPRACHE.Z2));
  assert.ok(zahl.uebt.includes(IN_ALLTAGSSPRACHE.Z2));
});

test('Die Stufe bei den Zahlen folgt dem, was die Steuerung als gekonnt annimmt, und steht erst nach dem Spielen', () => {
  assert.equal(stufeZahl(neu(null)).name, 'Mengen');
  assert.equal(stufeZahl(kannSicher(neu(null), ['Z6-5'])).name, 'Kleine Zahlen');
  const stand = kannSicher(neu(5), ['Z6-10']);
  assert.equal(stufeZahl(stand).name, 'Zahlen bis zehn');
  assert.ok(lernstandHtml(inhalt, stand, 'Mia').includes('Zählt und vergleicht Mengen bis zehn.'));
  assert.ok(!lernstandHtml(inhalt, neu(5), 'Mia').includes('Gibt und zählt'));
});

test('Selbst bemerkte Fehler werden gezählt', () => {
  const stand = neu();
  L.werte(inhalt, stand, { key: 'Z1', perspektive: 'Er', richtig: false, sitzung: 's1', jetzt: 0, art: 'k' });
  assert.equal(uebersicht(inhalt, stand).merktSelbst, 1);
  assert.match(lernstandHtml(inhalt, stand, 'Mia'), /Einmal hat Mia selbst gemerkt/);
});

test('Wer alles sicher kann, sieht alles unter „kann“ und keine Prozente oder Noten', () => {
  const stand = kannSicher(neu(), m.faehigkeiten.map((f) => f.id));
  const u = uebersicht(inhalt, stand);
  assert.doesNotMatch(JSON.stringify(u) + lernstandHtml(inhalt, stand, 'Mia'), /%|Note|Punkte/);
  assert.equal(alle(u).reduce((n, b) => n + b.kann.length, 0), Object.keys(inhalt.faehigkeit).length);
  assert.equal(u.erstklasse.kann.length, 16);
  assert.equal(u.angenommen, false);
});

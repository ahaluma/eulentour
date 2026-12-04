// Tageszustand und Weltzustand (docs/spielwelt.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../js/lernstand.js';
import * as T from '../js/tageszustand.js';
import { kleineWelt } from './hilfen.mjs';
import { koennen, offene, kindVon, merkeWissen, ziele, wieSteht } from '../js/steuerung.js';
import { modell } from '../inhalt/modell/index.js';

const inhalt = kleineWelt();
const zufallAus = (start) => { let x = start; return () => ((x = (x * 16807) % 2147483647) / 2147483647); };
const neu = () => L.neuerStand({ figur: 'dino', alter: 4 });
const MORGEN = new Date(2026, 11, 1, 9).getTime();

test('Gästezahl: einer im Raum 3, höchstens drei im Raum 5, nie mehr als vier, nie die Figur des Kindes', () => {
  for (let i = 1; i < 300; i += 1) {
    const z = zufallAus(i);
    assert.equal(T.gaesteFuer(3, 'dino', z).length, 1);
    const fuenf = T.gaesteFuer(5, 'dino', z);
    assert.ok(fuenf.length >= 1 && fuenf.length <= 3);
    const zehn = T.gaesteFuer(10, 'baer', z);
    assert.ok(zehn.length >= 1 && zehn.length <= 4);
    assert.ok(!zehn.includes('baer') && !fuenf.includes('dino'));
    assert.equal(new Set(zehn).size, zehn.length);
  }
});

test('Ein neuer Tag beginnt an der Kreuzung, das Kind wählt zuerst', () => {
  const s = neu();
  const tag = T.heute(s, MORGEN, zufallAus(5));
  assert.equal(tag.datum, '2026-12-01');
  assert.equal(tag.platz, 'kreuzung');
  assert.equal(tag.amZug, 'kind');
  assert.equal(s.tag, tag);
  assert.ok(!tag.gaeste.includes('dino'));
});

test('Am selben Tag bleibt der Tag, auch wenn er beendet ist; am nächsten beginnt ein neuer', () => {
  const s = neu();
  const tag = T.heute(s, MORGEN, zufallAus(5));
  tag.gespielt.push('E1');
  tag.beendet = true;
  assert.equal(T.heute(s, MORGEN + 3 * L.STUNDE), tag);
  const morgen = T.heute(s, MORGEN + L.TAG, zufallAus(9));
  assert.notEqual(morgen, tag);
  assert.equal(morgen.datum, '2026-12-02');
  assert.deepEqual(morgen.gespielt, []);
  assert.equal(morgen.beendet, false);
});

test('Wege: Wahlen wechseln, wer am Zug ist; ein Gang ohne Wahl nicht', () => {
  const s = neu();
  const tag = T.heute(s, MORGEN, zufallAus(1));
  T.merkeWeg(tag, s.welt, 'eins', 'kind');
  assert.equal(tag.amZug, 'eule');
  T.merkeWeg(tag, s.welt, 'kreuzung', null);
  assert.equal(tag.amZug, 'eule');
  T.merkeWeg(tag, s.welt, 'zwei', 'eule');
  assert.equal(tag.amZug, 'kind');
  assert.equal(tag.eulenwahlen, 1);
  assert.deepEqual(tag.besucht, ['eins', 'kreuzung', 'zwei']);
  assert.deepEqual(s.welt.kindWahlen, ['eins']);
  assert.equal(s.welt.besuche.eins, 1);
  for (let i = 0; i < 15; i += 1) T.merkeWeg(tag, s.welt, 'zwei', 'kind');
  assert.equal(s.welt.kindWahlen.length, 10, 'nur die letzten zehn Wahlen');
});

test('Die Eule wird nie vor dem zweiten Platz müde, und ohne Zeitlimit nie', () => {
  const s = neu();
  const tag = T.heute(s, MORGEN, zufallAus(1));
  T.zaehleZeit(tag, 60 * 60000);
  assert.equal(T.istMuede(tag, 10 * 60000), false, 'noch kein Platz');
  T.merkeWeg(tag, s.welt, 'eins', 'kind');
  T.merkeWeg(tag, s.welt, 'kreuzung', null);
  assert.equal(T.istMuede(tag, 10 * 60000), false, 'die Kreuzung zählt nicht als Platz');
  T.merkeWeg(tag, s.welt, 'zwei', 'eule');
  assert.equal(T.istMuede(tag, 10 * 60000), true);
  assert.equal(T.istMuede(tag, 0), false, 'Zeitlimit aus');
  assert.equal(T.istMuede(tag, 120 * 60000), false, 'Zeit noch nicht um');
});

test('Ganze Zwillinge sind am selben Tag gesperrt', () => {
  const s = neu();
  const tag = T.heute(s, MORGEN, zufallAus(1));
  assert.deepEqual([...T.ausgeschlossen(inhalt, tag)], []);
  T.merkeVorhaben(tag, inhalt.vorhaben.E1, [{ schritt: 'E1.a', key: 'A', perspektive: 'Ma', r: 1 }]);
  assert.deepEqual([...T.ausgeschlossen(inhalt, tag)], ['N1']);
  assert.deepEqual(tag.geuebt, { A: 'E1' });
  assert.equal(tag.verlauf.length, 1);
  assert.deepEqual([...T.ausgeschlossen(inhalt, T.heute(s, MORGEN + L.TAG, zufallAus(2)))], [], 'am nächsten Tag wieder frei');
});

test('Wartende Fähigkeiten: zählen je Spieltag hoch, eine gewertete Antwort setzt zurück (Paket 0d, nach der Steuerung)', () => {
  const s = neu();
  const gebaut = new Set(modell.vorhaben.map((v) => v.gewand));
  let tag = T.neuerTag(s, MORGEN, zufallAus(1));
  T.merkeWarten(inhalt, s, tag, gebaut);
  const offen = offene(modell, koennen(modell, kindVon(s))).map((f) => f.id).filter((f) => s.welt.wartet[f]);
  assert.ok(offen.length >= 2, 'offene Fähigkeiten warten');
  const [a, b] = offen;
  assert.equal(s.welt.wartet[a], 1);
  tag = T.neuerTag(s, MORGEN + L.TAG, zufallAus(2));
  const q = modell.fragen.find((x) => x.faehigkeit === a).id;
  s.wissen = merkeWissen(modell, s.wissen ?? {}, q, false, tag.datum);
  T.merkeWarten(inhalt, s, tag, gebaut);
  assert.equal(s.welt.wartet[a], undefined, 'heute gefragt');
  assert.equal(s.welt.wartet[b], 2);
  // Ohne gebautes Gewand wartet nichts.
  T.merkeWarten(inhalt, s, tag, new Set());
  assert.deepEqual(s.welt.wartet, {});
});

test('Wartende Fähigkeiten: nur Ziele nah am Alter, nichts, was wackelt (Review der Steuerung)', () => {
  const s = neu();
  s.profil.alter = 3;
  // Zählt schon bis 10: Offen wären auch Fähigkeiten weit über dem Alter (etwa Z20, ab 5½).
  s.anker = { zaehlen: { unten: 2, oben: 3 }, zahlwortreihe: { unten: 2, oben: 3 } };
  const gebaut = new Set(modell.vorhaben.map((v) => v.gewand));
  const ziel = ziele(modell, kindVon(s)).faehigkeiten;
  const tag = T.neuerTag(s, MORGEN, zufallAus(1));
  const q = modell.fragen.find((x) => x.faehigkeit === ziel[0]).id;
  s.wissen = merkeWissen(modell, merkeWissen(modell, {}, q, false, '2026-11-01'), q, false, '2026-11-01');
  assert.equal(wieSteht(s.wissen, ziel[0]), 'wackelt');
  T.merkeWarten(inhalt, s, tag, gebaut);
  for (const f of Object.keys(s.welt.wartet)) {
    assert.ok(ziel.includes(f), `${f} ist kein Ziel`);
    assert.ok(modell.faehigkeit[f].alter <= 3 + 1, `${f} liegt zu weit über dem Alter`);
  }
  assert.equal(s.welt.wartet[ziel[0]], undefined, 'was wackelt, ruht');
  assert.equal(s.welt.wartet.Z20, undefined);
});

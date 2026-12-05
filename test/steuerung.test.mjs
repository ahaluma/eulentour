// Die Steuerung (js/steuerung.js, docs/steuerung.md): Station, Vorhaben, Setup, Frage und Formulierung
// aus Alter und Ankerprobe.
import test from 'node:test';
import assert from 'node:assert/strict';
import { modell as m } from '../inhalt/modell/index.js';
import {
  koennen, ziele, wieSteht, merkeWissen, fragenZu, frageAusFrueher, merkeImStand, ankerStand, ankerStufe, plane, waehleSetup, waehleVorhaben, waehleFrage, formuliere,
  merkeAnker, merkePlan, waehleGelegenheit, werteFuer, HALTEN_TAGE, kindVon, zaehlenGeprueft,
} from '../js/steuerung.js';
import { fertig } from '../js/ankerprobe.js';
import { besuch, zufallAus } from '../werkzeuge/zeige-steuerung.mjs';

const TAG = 864e5;
const zaehlen = m.ankerNach.zaehlen;

test('Ohne Alter und Probe kann das Kind nichts; Ziele sind die Fähigkeiten ohne Vorstufen', () => {
  assert.equal(koennen(m).size, 0);
  const z = ziele(m);
  for (const f of z.faehigkeiten) assert.deepEqual(m.faehigkeit[f].vorstufen, []);
  assert.ok(z.faehigkeiten.includes('Z3-3'));
});

test('Aus dem Alter: Kern, der zwei Jahre darunter liegt, mit allen Vorstufen', () => {
  const kann = koennen(m, { alter: 6 });
  for (const id of kann) {
    const f = m.faehigkeit[id];
    assert.ok(f.kern && f.alter <= 4, id);
    for (const v of f.vorstufen) assert.ok(kann.has(v), `${id} ohne ${v}`);
  }
  assert.ok(kann.has('Z6-5'));
  assert.ok(!kann.has('Z6-10'));
});

test('Die Ankerprobe ist stärker als das Alter, in beide Richtungen', () => {
  // Ein Sechsjähriger, der nicht bis 5 zählen kann: Zählen bis 5 und alles darauf fällt weg.
  const schwach = koennen(m, { alter: 6, anker: { zaehlen: { unten: 0, oben: 1 } } });
  assert.ok(schwach.has('Z6-3'));
  assert.ok(!schwach.has('Z6-5') && !schwach.has('Z6-10') && !schwach.has('Z8-mehr-5'));
  // Eine Dreijährige, die bis 10 zählt: Zählen bis 10 und alle Vorstufen kommen dazu.
  const stark = koennen(m, { alter: 3, anker: { zaehlen: { unten: 2, oben: 3 } } });
  for (const id of ['Z6-10', 'Z4-10', 'Z3-10', 'Z6-5']) assert.ok(stark.has(id), id);
  assert.ok(!stark.has('Z21'));
});

test('Was eine Leiter weiß, gilt auch für die andere', () => {
  // Wer bis 10 zählt, sagt die Zahlwortreihe bis 10; wer nicht bis 20 zählt, kann Z21 auf keiner Leiter.
  const s = ankerStand(m, { zaehlen: { unten: 2, oben: 3 } });
  assert.deepEqual(s.zahlwortreihe, { unten: 2, oben: 3 });
  assert.ok(fertig(s.zahlwortreihe));
  assert.deepEqual(ziele(m, { alter: 4, anker: { zaehlen: { unten: 2, oben: 3 } } }).ankerfragen, []);
});

const antworten = (...r) => r.map(([richtig, tag, p = 'Er']) => ({ r: richtig, p, tag }));

test('Wissensstand: neu, übt, sicher erst an zwei Tagen, wackelt nach zwei Fehlern', () => {
  assert.equal(wieSteht({}, 'Z6-5'), 'neu');
  assert.equal(wieSteht({ 'Z6-5': antworten([1, 'a']) }, 'Z6-5'), 'uebt');
  assert.equal(wieSteht({ 'Z6-5': antworten([1, 'a'], [1, 'a'], [1, 'a']) }, 'Z6-5'), 'uebt');
  assert.equal(wieSteht({ 'Z6-5': antworten([1, 'a'], [0, 'a'], [1, 'b'], [1, 'b']) }, 'Z6-5'), 'sicher');
  assert.equal(wieSteht({ 'Z6-5': antworten([1, 'a'], [1, 'b'], [1, 'b'], [0, 'c'], [0, 'c']) }, 'Z6-5'), 'wackelt');
  let w = {};
  for (let i = 0; i < 12; i++) w = merkeWissen(m, w, 'Z6-5·Er', i % 2 === 0, `t${i}`);
  assert.equal(w['Z6-5'].length, 8);
  assert.deepEqual(w['Z6-5'].at(-1), { r: 0, p: 'Er', tag: 't11' });
});

test('Der Wissensstand ist stärker als Alter und Ankerprobe', () => {
  const sicher = antworten([1, 'a'], [1, 'b'], [1, 'b']);
  const kann = koennen(m, { alter: 3, wissen: { 'Z8-mehr-5': sicher } });
  for (const id of ['Z8-mehr-5', 'Z6-5', 'Z4-5', 'Z3-5']) assert.ok(kann.has(id), id);
  const wackelt = antworten([0, 'a'], [0, 'b']);
  const nicht = koennen(m, { alter: 6, anker: { zaehlen: { unten: 1, oben: 2 } }, wissen: { 'Z6-5': wackelt } });
  assert.ok(!nicht.has('Z6-5') && !nicht.has('Z8-mehr-5'));
});

test('Ziele: Angefangenes zuerst; in einer Fähigkeit zuerst Perspektiven ohne Erfolg', () => {
  const wissen = { 'Z9-mehr-3': antworten([1, 'a'], [0, 'a']) };
  const kind = { alter: 4, anker: { zaehlen: { unten: 1, oben: 2 } }, wissen };
  assert.equal(ziele(m, kind).faehigkeiten[0], 'Z9-mehr-3');
  const vorher = fragenZu(m, 'Z6-3');
  assert.equal(m.frage[vorher[0]].perspektive, 'Er');
  const nachher = fragenZu(m, 'Z6-3', { 'Z6-3': antworten([1, 'a', 'Er']) });
  assert.notEqual(m.frage[nachher[0]].perspektive, 'Er');
  assert.equal(m.frage[nachher.at(-1)].perspektive, 'Er');
});

test('Die Ankerprobe beginnt beim Alter und geht dann eine Stufe hoch oder runter', () => {
  const neu = { unten: -1, oben: 4 };
  assert.equal(ankerStufe(m, zaehlen, neu, 3), 'Z6-3');
  assert.equal(ankerStufe(m, zaehlen, neu, 4), 'Z6-5');
  assert.equal(ankerStufe(m, zaehlen, neu, 5), 'Z6-10');
  assert.equal(ankerStufe(m, zaehlen, neu, 6), 'Z21');
  assert.equal(ankerStufe(m, zaehlen, { unten: 1, oben: 4 }, 4), 'Z6-10'); // bis 5 gekonnt: eins höher
  assert.equal(ankerStufe(m, zaehlen, { unten: -1, oben: 3 }, 6), 'Z6-10'); // bis 20 nicht: eins tiefer
  assert.equal(ankerStufe(m, zaehlen, neu), 'Z6-10'); // ohne Alter: die Mitte wie js/ankerprobe.js
  assert.equal(ankerStufe(m, zaehlen, { unten: 1, oben: 2 }, 4), null);
});

test('Der Starthinweis der Eltern setzt nur den Anfang der Ankerprobe (A59)', () => {
  const neu = { unten: -1, oben: 4 };
  const reihe = m.anker.find((l) => l.id === 'zahlwortreihe');
  // Statt beim Alter beginnt die Probe beim Zahlenraum des Hinweises, auf beiden Leitern.
  assert.equal(ankerStufe(m, zaehlen, neu, 3, 10), 'Z6-10');
  assert.equal(ankerStufe(m, zaehlen, neu, 6, 3), 'Z6-3');
  assert.equal(ankerStufe(m, zaehlen, neu, 4, 20), 'Z21');
  assert.equal(ankerStufe(m, reihe, neu, 3, 5), 'Z3-5');
  assert.equal(ankerStufe(m, zaehlen, neu, null, 5), 'Z6-5');
  // Ohne oder mit unbekanntem Hinweis gilt das Alter.
  assert.equal(ankerStufe(m, zaehlen, neu, 4, null), 'Z6-5');
  assert.equal(ankerStufe(m, zaehlen, neu, 4, 7), 'Z6-5');
  // Danach entscheidet das Kind: eins hoch oder runter wie sonst.
  assert.equal(ankerStufe(m, zaehlen, { unten: -1, oben: 2 }, 3, 10), 'Z6-5');
  assert.equal(ankerStufe(m, zaehlen, { unten: 2, oben: 4 }, 3, 10), 'Z21');
  assert.equal(ankerStufe(m, zaehlen, { unten: 1, oben: 2 }, 3, 10), null);

  // Gekonnt ist durch den Hinweis nichts; nur die erste Ankerfrage ändert sich.
  const stand = { profil: { alter: 3, zaehltBis: 10 }, anker: {}, wissen: {} };
  const kind = kindVon(stand);
  assert.equal(kind.zaehltBis, 10);
  assert.deepEqual([...koennen(m, kind)].sort(), [...koennen(m, { alter: 3 })].sort());
  assert.ok(ziele(m, kind).ankerfragen.includes('Z6-10·Er'));
  assert.ok(ziele(m, { alter: 3 }).ankerfragen.includes('Z6-3·Er'));
  assert.equal(plane(m, kind, { zufall: zufallAus(3) }).ankerfragen[0], 'Z6-10·Er');

  // Sagt das Kind etwas anderes als die Eltern, gilt das Kind.
  stand.anker = merkeAnker(m, stand.anker, 'Z6-10·Er', false);
  assert.equal(ziele(m, kindVon(stand)).ankerfragen[0], 'Z6-5·Er');
  stand.anker = merkeAnker(m, stand.anker, 'Z6-5·Er', false);
  assert.ok(!zaehlenGeprueft(m, stand.anker));
  stand.anker = merkeAnker(m, stand.anker, 'Z6-3·Er', true);
  assert.ok(zaehlenGeprueft(m, stand.anker));
  assert.ok(!koennen(m, kindVon(stand)).has('Z6-5'));
});

test('merkeAnker rückt nur bei Ankerfragen weiter', () => {
  let a = merkeAnker(m, {}, 'Z6-5·Er', true);
  assert.equal(a.zaehlen.unten, 1);
  a = merkeAnker(m, a, 'Z6-10·Er', false);
  assert.ok(fertig(a.zaehlen));
  assert.deepEqual(merkeAnker(m, a, 'Z8-mehr-5·Er', true), ankerStand(m, a));
});

test('Werte einer Stellschraube gehören zum Zahlenraum und liegen im Bereich der Station', () => {
  const enten = { von: 1, bis: 20 };
  assert.deepEqual(werteFuer(enten, 3), [3, 2, 1]);
  assert.deepEqual(werteFuer(enten, 5), [5, 4]);
  assert.deepEqual(werteFuer(enten, 10), [10, 8, 6]);
  assert.deepEqual(werteFuer({ von: 10, bis: 20 }, 5), [10]);
  assert.deepEqual(werteFuer({ werte: [3, 6] }, 5), [6]);
});

// Beispielkinder: Alter und Ankerprobe
const KINDER = [];
for (const alter of [3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5]) {
  KINDER.push({ alter }, { alter, anker: { zaehlen: { unten: -1, oben: 0 } } }, { alter, anker: { zaehlen: { unten: 1, oben: 2 } } },
    { alter, anker: { zaehlen: { unten: 2, oben: 3 } } }, { alter, anker: { zaehlen: { unten: 3, oben: 4 } } });
}

test('Für jedes Beispielkind gibt es einen Plan mit Fragen an das Kind, im Bereich des Setups', () => {
  const zufall = zufallAus(7);
  for (const kind of KINDER) {
    const p = plane(m, kind, { zufall });
    const name = JSON.stringify(kind);
    assert.ok(p.ankerfragen.length + p.fragen.length > 0, `kein Ziel möglich: ${name}`);
    const station = m.station[p.station];
    assert.ok(station.setup.vorhaben.includes(p.vorhaben), name);
    for (const s of station.setup.stellschrauben) {
      const w = p.setup[s.id];
      assert.ok(s.werte ? s.werte.includes(w) : w >= s.von && w <= s.bis, `${name}: ${s.id} ${w}`);
    }
    const z = ziele(m, kind);
    for (const q of p.fragen) assert.ok(z.faehigkeiten.includes(m.frage[q].faehigkeit), `${name}: ${q} ist kein Ziel`);
    assert.equal(p.hoechstens, station.begrenzen.fragen);
  }
});

test('Eine offene Ankerfrage bestimmt den Zahlenraum des Setups', () => {
  const p = plane(m, { alter: 4 }, { zufall: zufallAus(3) });
  assert.ok(p.ankerfragen.includes('Z6-5·Er') || p.ankerfragen.includes('Z3-5·Ma'), p.ankerfragen.join());
  assert.equal(p.raum, 5);
});

test('Ein Besuch nach Plan: nie mehr Fragen als erlaubt, keine zweimal, nur geplante', () => {
  const zufall = zufallAus(11);
  for (const kind of KINDER) {
    const p = plane(m, kind, { zufall });
    const gestellt = besuch(m, p, { zufall });
    assert.ok(gestellt.length <= p.hoechstens, JSON.stringify(kind));
    assert.equal(new Set(gestellt).size, gestellt.length);
    for (const q of gestellt) assert.ok(p.ankerfragen.includes(q) || p.fragen.includes(q), q);
  }
});

test('waehleFrage: Ankerfrage vor Ziel, nichts, wenn die Grenze erreicht ist', () => {
  const plan = { ankerfragen: ['Z6-5·Er'], fragen: ['Z8-mehr-5·Er'], hoechstens: 2 };
  assert.equal(waehleFrage(plan, { fragen: ['Z8-mehr-5·Er', 'Z6-5·Er'] }), 'Z6-5·Er');
  assert.equal(waehleFrage(plan, { fragen: ['Z8-mehr-5·Er', 'Z6-5·Er'] }, { gestellt: ['Z6-5·Er'] }), 'Z8-mehr-5·Er');
  assert.equal(waehleFrage(plan, { fragen: ['Z8-mehr-5·Er'] }, { gestellt: ['a', 'b'] }), null);
  assert.equal(waehleFrage(plan, { fragen: ['Z9-mehr-5·Er'] }), null);
});

test('formuliere: Altersgruppe, Abwechslung, ein Gast fragt nur, wenn einer da ist', () => {
  const q = 'Z6-5·Er';
  const klein = formuliere(m, q, { gruppe: 'klein', zufall: () => 0 });
  assert.ok(m.frage[q].formulierungen.klein.includes(klein.satz));
  const anders = formuliere(m, q, { gruppe: 'klein', zuletzt: klein.satz, zufall: () => 0 });
  assert.notEqual(anders.satz, klein.satz);
  for (let i = 0; i < 20; i++) assert.equal(formuliere(m, q, { gast: false, zufall: Math.random }).fragt, 'eule');
  const pr = formuliere(m, 'Z8-mehr-5·Pr', { gast: true, zufall: () => 0.99 });
  assert.equal(pr.fragt, 'gast');
  assert.ok(['eule', 'gast'].includes(pr.behauptet));
});

test('Das Gedächtnis hält Stellschrauben eine Woche und meidet das letzte Vorhaben und heutige Stationen', () => {
  const zufall = zufallAus(5);
  const kind = { alter: 4.5, anker: { zaehlen: { unten: 2, oben: 3 } } };
  const z = ziele(m, kind);
  const v = m.vorhabenNach.H2;
  const gedaechtnis = { stellschrauben: { 'zuhause.stuehle': { wert: 5, zeit: 0 } } };
  assert.equal(waehleSetup(m, v, z, { gedaechtnis, jetzt: 3 * TAG, zufall }).werte.stuehle, 5);
  const spaeter = new Set();
  for (let i = 0; i < 20; i++) spaeter.add(waehleSetup(m, v, z, { gedaechtnis, jetzt: (HALTEN_TAGE + 1) * TAG, zufall }).werte.stuehle);
  assert.ok(spaeter.size > 1);

  const p = plane(m, kind, { zufall });
  const g = merkePlan(m, {}, p, 0);
  const reihe = waehleVorhaben(m, z, { gedaechtnis: g, zufall });
  assert.ok(reihe.every((x) => x.station !== p.station));
  const morgen = waehleVorhaben(m, z, { gedaechtnis: { ...g, heute: [] }, zufall });
  assert.ok(morgen.every((x) => x.id !== p.vorhaben));
});

test('Gelegenheit am Weg: eine Ankerfrage mit passender Anzahl, nichts, wenn die Probe fertig ist', () => {
  const g = waehleGelegenheit(m, 'kreuzung-teich', { alter: 4 }, { zufall: zufallAus(2) });
  assert.equal(g.frage, 'Z6-5·Er');
  assert.ok(g.anzahl >= 4 && g.anzahl <= 5);
  assert.ok(m.gelegenheit[g.gelegenheit].wo.includes('kreuzung-teich'));
  assert.equal(waehleGelegenheit(m, 'kreuzung-teich', { alter: 4, anker: { zaehlen: { unten: 1, oben: 2 }, zahlwortreihe: { unten: 1, oben: 2 } } }), null);
  assert.equal(waehleGelegenheit(m, 'kreuzung-baumhaus', { alter: 4 }), null);
});

test('Gleicher Zufall, gleicher Plan', () => {
  const kind = { alter: 5, anker: { zaehlen: { unten: 1, oben: 4 } } };
  assert.deepEqual(plane(m, kind, { zufall: zufallAus(9) }), plane(m, kind, { zufall: zufallAus(9) }));
});

test('Antworten aus dem laufenden Spiel: bisheriger Lernschritt und Perspektive ergeben die Frage', () => {
  assert.equal(frageAusFrueher(m, { key: 'Z6@5', perspektive: 'Er' }), 'Z6-5·Er');
  assert.equal(frageAusFrueher(m, { key: 'M3', perspektive: 'Vo' }), 'M3·Vo');
  assert.equal(frageAusFrueher(m, { key: 'Z8@5', perspektive: 'Er', text: 'Wer hat weniger Kekse?' }), 'Z8-weniger-5·Er');
  assert.equal(frageAusFrueher(m, { key: 'Z8@5', perspektive: 'Er', text: 'Haben alle gleich viele?' }), 'Z8-gleich-5·Er');
  assert.equal(frageAusFrueher(m, { key: 'Z8@5', perspektive: 'Er', text: 'Wer hat die meisten?' }), 'Z8-mehr-5·Er');
  assert.equal(frageAusFrueher(m, { key: 'Z1', perspektive: 'Pr', text: 'Stimmt das?' }), 'Z1-mehr·Pr');
  assert.equal(frageAusFrueher(m, { key: 'Z99', perspektive: 'Er' }), null);
});

test('merkeImStand füllt Wissensstand und Ankerprobe des Lernstands', () => {
  const stand = {};
  assert.equal(merkeImStand(m, stand, { key: 'Z6@5', perspektive: 'Er', richtig: true, tag: '2026-12-04' }), 'Z6-5·Er');
  assert.deepEqual(stand.wissen, { 'Z6-5': [{ r: 1, p: 'Er', tag: '2026-12-04' }] });
  assert.equal(stand.anker.zaehlen.unten, 1);
  assert.equal(merkeImStand(m, stand, { key: 'P9', perspektive: 'Er', richtig: true, tag: 'x' }), null);
});

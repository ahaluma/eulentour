// Lernstand Version 2 (docs/umsetzung.md 5.3, Paket 0b): Art und Gewand je Antwort, „sicher in zwei
// Gewändern“, Umzug von Version 1. Die Tests in lernstand.test.mjs bleiben daneben unverändert.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as L from '../js/lernstand.js';
import { tagVon as tagVonBaumhaus } from '../js/baumhaus.js';
import { lade, speichere, ALT } from '../js/speicher.js';
import { inhalt as echterInhalt } from '../inhalt/index.js';
import { waehle } from '../js/auswahl.js';
import { kleineWelt } from './hilfen.mjs';

const inhalt = kleineWelt();
const neu = () => L.neuerStand({ figur: 'dino', alter: 4 });
const beispiel = () => readFileSync(new URL('beispiel-stand-v1.json', import.meta.url), 'utf8');

// Ein Lager wie localStorage, nur im Speicher.
function lager(werte = {}) {
  const m = new Map(Object.entries(werte));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), m };
}

// A ist ein Konzept mit fünf Perspektiven: Ma, Er und Vo sicher reichen zum Meistern.
function fastGemeistert(stand, gewand, gebaut) {
  let w;
  for (const p of ['Ma', 'Er', 'Vo']) {
    for (const s of ['s1', 's1', 's1', 's2']) w = L.werte(inhalt, stand, { key: 'A', perspektive: p, richtig: true, sitzung: s, jetzt: 0, gewand, gebaut });
  }
  return w;
}

test('Ein neuer Stand hat Version 2, Tageszustand und Weltzustand', () => {
  const s = neu();
  assert.equal(s.version, 2);
  assert.equal(s.tag, null);
  assert.deepEqual(s.welt, { bruecke: null, besuche: {}, kindWahlen: [], zuletzt: {}, laeufe: {}, wartet: {} });
});

test('Gewand und Art werden mitgespeichert; ohne Gewand zählt die Antwort als „alt“', () => {
  const s = neu();
  L.werte(inhalt, s, { key: 'A', perspektive: 'Ma', richtig: false, sitzung: 's1', jetzt: 0, gewand: 'E1', art: 'k' });
  L.werte(inhalt, s, { key: 'A', perspektive: 'Ma', richtig: false, sitzung: 's1', jetzt: 0, gewand: 'E1', art: 'h' });
  L.werte(inhalt, s, { key: 'A', perspektive: 'Ma', richtig: true, sitzung: 's1', jetzt: 0 });
  assert.deepEqual(s.stand.A.perspektiven.Ma, [
    { r: 0, s: 's1', g: 'E1', a: 'k' },
    { r: 0, s: 's1', g: 'E1', a: 'h' },
    { r: 1, s: 's1' },
  ]);
  assert.deepEqual([...L.gelungenIn(s, 'A')], ['alt']);
  assert.equal(L.merktSelbst(s, 'A'), 1);
});

test('Mit Hilfe vor dem ersten Versuch wird nicht gewertet (D5)', () => {
  const s = neu();
  const w = L.werte(inhalt, s, { key: 'A', perspektive: 'Ma', richtig: true, sitzung: 's1', jetzt: 0, gewand: 'E1', mitHilfe: true });
  assert.equal(w.gewertet, false);
  assert.equal(s.stand.A, undefined);
});

test('Sind zwei Gewänder gebaut, braucht Meistern richtige Antworten aus beiden (D3)', () => {
  const gebaut = new Set(['E1', 'N1']);
  assert.equal(L.gewaenderNoetig(inhalt, 'A', gebaut), 2);
  const s = neu();
  fastGemeistert(s, 'E1', gebaut);
  assert.equal(L.istGemeistert(s, 'A'), false, 'alles sicher, aber nur in einem Gewand');
  const w = L.werte(inhalt, s, { key: 'A', perspektive: 'Ma', richtig: true, sitzung: 's2', jetzt: 0, gewand: 'N1', gebaut });
  assert.equal(w.ereignis, 'gemeistert');
});

test('Ist nur ein Gewand gebaut, reicht eines (D3)', () => {
  const gebaut = new Set(['E1']);
  assert.equal(L.gewaenderNoetig(inhalt, 'A', gebaut), 1);
  const s = neu();
  assert.equal(fastGemeistert(s, 'E1', gebaut).ereignis, 'gemeistert');
});

test('Ohne Angabe, was gebaut ist, gilt eins: der alte Prototyp meistert wie bisher', () => {
  assert.equal(L.gewaenderNoetig(inhalt, 'A'), 1);
  const s = neu();
  assert.equal(fastGemeistert(s, undefined, undefined).ereignis, 'gemeistert');
});

test('Alte Antworten zählen als Gewand „alt“ und damit als eines von zweien', () => {
  const gebaut = new Set(['E1', 'N1']);
  const s = neu();
  fastGemeistert(s, undefined, gebaut);
  assert.equal(L.istGemeistert(s, 'A'), false);
  L.werte(inhalt, s, { key: 'A', perspektive: 'Er', richtig: true, sitzung: 's2', jetzt: 0, gewand: 'E1', gebaut });
  assert.equal(L.istGemeistert(s, 'A'), true);
});

test('Gewänder mit Gelingen bleiben, auch wenn ältere Antworten herausfallen', () => {
  const s = neu();
  L.werte(inhalt, s, { key: 'A', perspektive: 'Ma', richtig: true, sitzung: 's1', jetzt: 0, gewand: 'N1' });
  for (let i = 0; i < 10; i += 1) L.werte(inhalt, s, { key: 'A', perspektive: 'Ma', richtig: true, sitzung: 's1', jetzt: 0, gewand: 'E1' });
  assert.ok(!s.stand.A.perspektiven.Ma.some((a) => a.g === 'N1'), 'die Antwort selbst ist weg');
  assert.deepEqual([...L.gelungenIn(s, 'A')].sort(), ['E1', 'N1']);
});

test('Selbst korrigiert lässt Gemeistertes stehen und holt es morgen wieder (D6)', () => {
  const s = neu();
  fastGemeistert(s, 'E1');
  const vorher = s.stand.A.wiederholung.stufe;
  const jetzt = 5 * L.TAG;
  const w = L.werte(inhalt, s, { key: 'A', perspektive: 'Vo', richtig: false, sitzung: 's3', jetzt, gewand: 'N1', art: 'k' });
  assert.equal(w.ereignis, 'selbst');
  assert.equal(L.istGemeistert(s, 'A'), true);
  assert.equal(s.stand.A.wiederholung.wackelt, undefined);
  assert.equal(s.stand.A.wiederholung.stufe, vorher);
  assert.equal(s.stand.A.wiederholung.faellig, jetzt + L.TAG);
  assert.equal(L.merktSelbst(s, 'A'), 1);
  // Ein gewöhnlicher Fehler danach wackelt wie bisher (E30).
  assert.equal(L.werte(inhalt, s, { key: 'A', perspektive: 'Vo', richtig: false, sitzung: 's3', jetzt, gewand: 'N1' }).ereignis, 'wackelt');
});

test('Mit Hilfe nach einem falschen Versuch zählt als falsch, wie ein gewöhnlicher Fehler', () => {
  const s = neu();
  fastGemeistert(s, 'E1');
  const w = L.werte(inhalt, s, { key: 'A', perspektive: 'Vo', richtig: false, sitzung: 's3', jetzt: 0, gewand: 'E1', art: 'h' });
  assert.equal(w.ereignis, 'wackelt');
});

test('Der Tag ist die Sitzung: tagVon steht im Lernstand und ist dasselbe wie im Baumhaus', () => {
  const ms = new Date(2026, 11, 1, 9, 30).getTime();
  assert.equal(L.tagVon(ms), '2026-12-01');
  assert.equal(tagVonBaumhaus(ms), L.tagVon(ms));
});

test('Umzug: Version 1 wird Version 2, Antworten bekommen „alt“, Sitzungen bleiben', () => {
  const alt = JSON.parse(beispiel()).profile[0].stand;
  const sitzungen = alt.sitzungen.map((x) => x.id);
  const gemeistert = Object.keys(alt.stand).filter((k) => alt.stand[k].gemeistert);
  const s = L.zieheUm(structuredClone(alt));
  assert.equal(s.version, 2);
  assert.deepEqual(s.sitzungen.map((x) => x.id), sitzungen);
  assert.deepEqual(Object.keys(s.stand).filter((k) => s.stand[k].gemeistert), gemeistert, 'nichts geht verloren');
  for (const e of Object.values(s.stand)) for (const a of Object.values(e.perspektiven).flat()) assert.equal(a.g, 'alt');
  assert.equal(s.tag, null);
  assert.ok(s.welt);
  assert.deepEqual(L.zieheUm(structuredClone(s)), s, 'ein zweiter Umzug ändert nichts');
});

test('Ein echter Stand der Version 1 ist nach dem Laden weiterspielbar', () => {
  const l = lager({ eulentour: beispiel() });
  const daten = lade(l);
  assert.equal(l.m.get(ALT), beispiel(), 'eine Kopie des alten Stands bleibt');
  const kind = daten.profile[0];
  assert.equal(kind.stand.version, 2);
  assert.equal(kind.stand.profil.eingestuft, true);
  assert.equal(kind.stand.profil.baumhaus.tag, '2026-11-27');
  // Der alte Prototyp spielt eine Sitzung weiter.
  const sitzung = L.beginneSitzung(kind.stand, Date.now());
  assert.equal(sitzung, 's4');
  const verlauf = [];
  for (let i = 0; i < 10; i += 1) {
    const wahl = waehle(echterInhalt, kind.stand, echterInhalt.ort.picknick, { sitzung, jetzt: Date.now(), verlauf, zufall: () => 0.5 });
    assert.ok(wahl);
    L.werte(echterInhalt, kind.stand, { key: wahl.key, perspektive: wahl.perspektive, richtig: true, sitzung, jetzt: Date.now(), probe: wahl.art === 'probe' });
    verlauf.push({ key: wahl.key, faehigkeit: wahl.faehigkeit, richtig: true, art: wahl.art });
  }
  // Die neue Welt wertet mit Gewand und Tag als Sitzung.
  L.werte(echterInhalt, kind.stand, { key: 'Z5@3', perspektive: 'An', richtig: true, sitzung: '2026-12-01', jetzt: Date.now(), gewand: 'P1', gebaut: new Set(['P1', 'kekse']) });
  speichere(daten, l);
  const wieder = lade(l);
  assert.equal(wieder.profile[0].stand.sitzungen.length, 4);
  assert.deepEqual(wieder.profile[0].stand.stand['Z5@3'].perspektiven.An.at(-1), { r: 1, s: '2026-12-01', g: 'P1' });
});

test('Was das Laden nicht versteht, bleibt als Kopie erhalten', () => {
  const l = lager({ eulentour: '{kaputt' });
  assert.deepEqual(lade(l).profile, []);
  assert.equal(l.m.get(ALT), '{kaputt');
  const leer = lager();
  lade(leer);
  assert.equal(leer.m.has(ALT), false, 'ohne Stand gibt es nichts zu bewahren');
});

test('Für zwei Gewänder zählen nur Gewänder, in denen der Lernschritt von selbst kommt (Paket 0d)', () => {
  // D kommt in E1 nur als Folgefrage, in E2 nur im Raum 3, in N1 in beiden Räumen.
  const welt = kleineWelt((w) => {
    w.vorhaben.find((v) => v.id === 'E2').raeume = [3];
  });
  assert.deepEqual([...welt.gewaenderJe['D@3']].sort(), ['E2', 'N1']);
  assert.deepEqual([...welt.gewaenderJe['D@5']], ['N1']);
  const alle = new Set(['E1', 'E2', 'N1', 'N2', 'U']);
  assert.equal(L.gewaenderNoetig(welt, 'D@3', alle), 2);
  assert.equal(L.gewaenderNoetig(welt, 'D@5', alle), 1, 'E1 hat D nur als Folgefrage, E2 nur im Raum 3');
  assert.equal(L.gewaenderNoetig(welt, 'D@3', new Set(['E1', 'E2'])), 1);
});

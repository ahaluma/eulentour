// Prüft die Welt als Daten (docs/umsetzung.md, Paket 0a).
import test from 'node:test';
import assert from 'node:assert/strict';
import { inhalt } from '../inhalt/index.js';
import { pruefeWelt } from '../werkzeuge/pruefe-inhalt.mjs';
import { kleineWelt } from './hilfen.mjs';

const fehlerVon = (aendere) => pruefeWelt(kleineWelt(aendere)).fehler;
const vorhaben = (w, id) => w.vorhaben.find((v) => v.id === id);
const schritt = (w, id) => w.vorhaben.flatMap((v) => v.schritte).find((s) => s.id === id);
function meldet(aendere, teil) {
  const fehler = fehlerVon(aendere);
  assert.ok(fehler.some((f) => f.includes(teil)), `erwartet „${teil}“, gemeldet: ${fehler.join(' | ') || 'nichts'}`);
}

test('Die echte Welt stimmt: 24 Vorhaben, sieben Plätze, keine Fehler', () => {
  const { fehler, zahlen, gewaender } = pruefeWelt(inhalt);
  assert.deepEqual(fehler, []);
  assert.equal(zahlen.vorhaben, 24); // 23 und das neue Picknick PK
  assert.equal(zahlen.plaetze, 7);
  for (const f of inhalt.faehigkeiten) assert.ok(gewaender[f.id].length >= 2, f.id);
});

test('Die echte Welt hat die Nachschlagetabellen', () => {
  assert.equal(inhalt.vorhaben.P1.platz, 'picknick');
  assert.equal(inhalt.schritt['P1.holen'].vorhaben, 'P1');
  assert.equal(inhalt.platz.bach.art, 'weg');
  assert.deepEqual([...inhalt.gewaender.Z14].sort(), ['H3', 'T1', 'kekse']);
  // D2: Die vier Keks-Vorhaben teilen sich ein Gewand.
  for (const id of ['P2a', 'P2b', 'P2c', 'P2d']) assert.equal(inhalt.vorhaben[id].gewand, 'kekse');
});

test('Die kleine Welt stimmt', () => {
  assert.deepEqual(pruefeWelt(kleineWelt()).fehler, []);
  assert.deepEqual(pruefeWelt(kleineWelt()).gewaender.A, ['E1', 'N1', 'N2', 'U']);
});

test('Regel 1: jede Frage kommt in einem Schritt vor', () => {
  meldet((w) => { schritt(w, 'N1.a').fragen = ['A·Vo', 'A·Pr']; }, 'A·An kommt in keinem Schritt vor');
});

test('Regel 2: zwei Gewänder je Fähigkeit und je Zahlenraum', () => {
  meldet((w) => { for (const v of w.vorhaben) v.gewand = 'gleich'; }, 'A: braucht mindestens zwei Gewänder');
  meldet((w) => { schritt(w, 'N1.c').raeume = [5]; }, 'C im Zahlenraum 3: braucht mindestens zwei Gewänder');
});

test('Regel 3: Zahl-Fähigkeiten liegen an zwei Plätzen', () => {
  meldet((w) => { schritt(w, 'N1.d').fragen = ['A·Ma']; }, 'D: Kernkonzept braucht mindestens zwei Plätze');
});

test('Regel 4: Folgen zeigen auf Schritte mit nurFolge, und jeder nurFolge-Schritt wird benutzt', () => {
  meldet((w) => { schritt(w, 'E1.c').folge = 'E1.a'; }, 'Folge E1.a ist kein Schritt mit nurFolge');
  meldet((w) => { schritt(w, 'E1.c').folge = 'N1.d'; }, 'Folge N1.d ist kein Schritt mit nurFolge');
  meldet((w) => { delete schritt(w, 'E1.c').folge; }, 'E1.f: nurFolge, aber kein Schritt');
});

test('Regel 5: Zwillinge sind gegenseitig und liegen an verschiedenen Plätzen', () => {
  meldet((w) => { vorhaben(w, 'N1').zwilling = []; }, 'Zwilling N1 nennt E1 nicht zurück');
  meldet((w) => { vorhaben(w, 'E2').zwilling = ['E1']; vorhaben(w, 'E1').zwilling.push('E2'); }, 'am selben Platz');
  meldet((w) => { vorhaben(w, 'E1').zwilling.push('X9'); }, 'Zwilling X9 gibt es nicht');
});

test('Regel 6: Platz, Anlässe, Elterntext, Schritte und IDs', () => {
  meldet((w) => { vorhaben(w, 'E2').platz = 'mond'; }, 'Platz mond gibt es nicht');
  meldet((w) => { vorhaben(w, 'E2').platz = ['eins', 'zwei']; }, 'mehr als einen Platz');
  meldet((w) => { vorhaben(w, 'U').platz = 'eins'; }, 'höchstens eins von beiden');
  meldet((w) => { vorhaben(w, 'E2').anlass = ['Nur einer.']; }, 'mindestens zwei Anlässe');
  meldet((w) => { delete vorhaben(w, 'E2').eltern; }, 'Vorschlag für Eltern fehlt');
  meldet((w) => { vorhaben(w, 'E2').schritte.pop(); }, 'mindestens zwei Schritte');
  meldet((w) => { schritt(w, 'E2.d').id = 'X.d'; }, 'beginnt nicht mit E2');
  meldet((w) => { schritt(w, 'E2.d').id = 'E2.b'; }, 'Schritt E2.b gibt es doppelt');
  meldet((w) => { schritt(w, 'E2.d').baustein = 'zauber'; }, 'unbekannter Baustein');
  meldet((w) => { vorhaben(w, 'N2').anlass = ['{Gast} ist da.', 'Los.']; }, 'es muss kein Gast dabei sein');
  meldet((w) => { vorhaben(w, 'E2').gaeste = [2, 4]; }, 'Im Zahlenraum 3 kommt nur ein Gast');
  meldet((w) => { vorhaben(w, 'E2').gaeste = [1, 6]; }, 'Gästezahl');
});

test('Regel 7: jeder Ort hat drei Vorhaben, Reihenfolgen passen', () => {
  meldet((w) => { w.vorhaben = w.vorhaben.filter((v) => v.id !== 'U'); }, 'Ort eins: braucht mindestens drei Vorhaben');
  meldet((w) => { vorhaben(w, 'E1').reihenfolgen.push(['E1.c', 'N1.a']); }, 'N1.a ist kein Schritt von E1');
  meldet((w) => { vorhaben(w, 'E1').reihenfolgen.push(['E1.c']); }, 'der nötige Schritt E1.a fehlt');
  meldet((w) => { vorhaben(w, 'E1').reihenfolgen.push(['E1.a', 'E1.f']); }, 'E1.f kommt nur als Folge');
});

test('Regel 8: jedes Lernziel hat zwei Gewänder, in denen es von selbst kommt', () => {
  meldet((w) => { w.plaetze.find((p) => p.id === 'zwei').art = 'geheim'; }, 'im Zahlenraum 3: nur 1 Gewänder');
  meldet((w) => {
    vorhaben(w, 'E2').schritte = [vorhaben(w, 'E2').schritte[0], { id: 'E2.x', fragen: ['B·Ma'], baustein: 'verteilen' }];
    vorhaben(w, 'N1').schritte.pop();
  }, 'D im Zahlenraum 3: nur 0 Gewänder, in denen ein Schritt von selbst kommt');
});

test('Raum 20 gibt es nur für Z21', () => {
  meldet((w) => { schritt(w, 'N1.c').raeume = [20]; }, 'Raum 20 gibt es nur für Z21');
});

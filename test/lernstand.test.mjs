import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../js/lernstand.js';
import { kleinerInhalt, antworte } from './hilfen.mjs';

const inhalt = kleinerInhalt();
const neu = () => L.neuerStand({ figur: 'dino', alter: 4 });

test('Vorstufen: kleinerer Zahlenraum und gleicher Zahlenraum der Vorstufe', () => {
  assert.deepEqual(L.vorstufen(inhalt, 'D@3'), ['C@3']);
  assert.deepEqual(L.vorstufen(inhalt, 'D@5'), ['D@3', 'C@5']);
  assert.deepEqual(L.vorstufen(inhalt, 'B'), ['A']);
});

test('Sicher braucht drei von vier richtig und zwei Sitzungen (E14)', () => {
  const s = neu();
  antworte(L, inhalt, s, 'A', 'Ma', ['s1', 's1', 's1']);
  assert.equal(L.istSicher(inhalt, s, 'A', 'Ma'), false, 'nur eine Sitzung');
  assert.equal(L.ruht(inhalt, s, 'A', 'Ma', 's1'), true, 'ruht bis zur nächsten Sitzung');
  assert.equal(L.ruht(inhalt, s, 'A', 'Ma', 's2'), false);
  antworte(L, inhalt, s, 'A', 'Ma', ['s2']);
  assert.equal(L.istSicher(inhalt, s, 'A', 'Ma'), true);
});

test('Bei Ja/Nein gilt vier von fünf (E24)', () => {
  const s = neu();
  antworte(L, inhalt, s, 'A', 'Pr', ['s1', 's1', 's2']);
  assert.equal(L.istSicher(inhalt, s, 'A', 'Pr'), false, 'drei reichen nicht');
  antworte(L, inhalt, s, 'A', 'Pr', ['s2']);
  assert.equal(L.istSicher(inhalt, s, 'A', 'Pr'), true);
});

test('Falsche Antworten verhindern „sicher“', () => {
  const s = neu();
  antworte(L, inhalt, s, 'A', 'Ma', ['s1', 's2']);
  antworte(L, inhalt, s, 'A', 'Ma', ['s2', 's2'], false);
  assert.equal(L.istSicher(inhalt, s, 'A', 'Ma'), false);
});

test('Gemeistert: drei Perspektiven, darunter Vorhersagen oder Anwenden (E10)', () => {
  const s = neu();
  antworte(L, inhalt, s, 'A', 'Ma', ['s1', 's1', 's2']);
  antworte(L, inhalt, s, 'A', 'Er', ['s1', 's1', 's2']);
  antworte(L, inhalt, s, 'A', 'Pr', ['s1', 's1', 's2', 's2']);
  assert.equal(L.istGemeistert(s, 'A'), false, 'ohne Vorhersagen oder Anwenden nicht gemeistert');
  const w = antworte(L, inhalt, s, 'A', 'Vo', ['s1', 's1', 's2'], true, 1000);
  assert.equal(w.ereignis, 'gemeistert');
  assert.equal(s.stand.A.wiederholung.faellig, 1000 + 2 * L.TAG);
});

test('Prüfen zählt nicht allein (E11)', () => {
  const s = neu();
  antworte(L, inhalt, s, 'A', 'Pr', ['s1', 's1', 's2', 's2']);
  antworte(L, inhalt, s, 'A', 'Vo', ['s1', 's1', 's2']);
  antworte(L, inhalt, s, 'A', 'Ma', ['s1', 's1', 's2']);
  assert.equal(L.istGemeistert(s, 'A'), true, 'Ma, Vo und Pr: Prüfen zählt mit zwei anderen');
  const t = neu();
  antworte(L, inhalt, t, 'A', 'Pr', ['s1', 's1', 's2', 's2']);
  antworte(L, inhalt, t, 'A', 'Vo', ['s1', 's1', 's2']);
  assert.equal(L.erfuelltMeisterung(inhalt, t, 'A'), false);
});

test('Abläufe sind gemeistert, wenn alle Perspektiven sicher sind (E25)', () => {
  const s = neu();
  antworte(L, inhalt, s, 'C@3', 'Ma', ['s1', 's1', 's2']);
  assert.equal(L.istGemeistert(s, 'C@3'), false);
  antworte(L, inhalt, s, 'C@3', 'Pr', ['s1', 's1', 's2', 's2']);
  assert.equal(L.istGemeistert(s, 'C@3'), true);
});

test('Offen erst, wenn die Vorstufen gemeistert sind (Konzept 22)', () => {
  const s = neu();
  assert.equal(L.istOffen(inhalt, s, 'A'), true);
  assert.equal(L.istOffen(inhalt, s, 'B'), false);
  L.nimmAn(s, 'A');
  assert.equal(L.istOffen(inhalt, s, 'B'), true);
});

test('Wiederholung: richtig verlängert den Abstand, falsch macht wieder offen (E15)', () => {
  const s = neu();
  for (const p of ['Ma', 'Er', 'Vo']) antworte(L, inhalt, s, 'A', p, ['s1', 's1', 's2']);
  assert.equal(L.istGemeistert(s, 'A'), true);
  let w = L.werte(inhalt, s, { key: 'A', perspektive: 'Vo', richtig: true, sitzung: 's3', jetzt: 5000 });
  assert.equal(w.ereignis, 'bestaetigt');
  assert.equal(s.stand.A.wiederholung.faellig, 5000 + 7 * L.TAG);
  w = L.werte(inhalt, s, { key: 'A', perspektive: 'Vo', richtig: false, sitzung: 's4', jetzt: 9000 });
  assert.equal(w.ereignis, 'zurueck');
  assert.equal(L.istGemeistert(s, 'A'), false);
  assert.equal(L.istSicher(inhalt, s, 'A', 'Vo'), false);
  assert.equal(L.istSicher(inhalt, s, 'A', 'Ma'), true, 'die anderen Perspektiven bleiben sicher');
});

test('Nach der letzten Wiederholung kommt keine mehr', () => {
  const s = neu();
  L.nimmAn(s, 'A');
  for (let i = 0; i < 5; i += 1) L.werte(inhalt, s, { key: 'A', perspektive: 'Ma', richtig: true, sitzung: `s${i}`, jetzt: 0 });
  assert.equal(s.stand.A.wiederholung.faellig, null);
});

test('Mit Hilfe der Eule zählt eine Antwort nicht (Konzept 12)', () => {
  const s = neu();
  const w = L.werte(inhalt, s, { key: 'A', perspektive: 'Ma', richtig: true, sitzung: 's1', jetzt: 0, mitHilfe: true });
  assert.equal(w.gewertet, false);
  assert.equal(s.stand.A, undefined);
});

test('Angenommenes ist sofort zur Wiederholung fällig und fällt bei Fehler zurück', () => {
  const s = neu();
  L.nimmAn(s, 'A');
  assert.equal(s.stand.A.wiederholung.faellig, 0);
  L.werte(inhalt, s, { key: 'A', perspektive: 'Ma', richtig: false, sitzung: 's1', jetzt: 10 });
  assert.equal(L.istGemeistert(s, 'A'), false);
  assert.equal(s.stand.A.angenommen, false);
});

test('Neue Sitzung frühestens eine Stunde nach der letzten', () => {
  const s = neu();
  assert.equal(L.sitzungErlaubt(s, 0), true);
  assert.equal(L.beginneSitzung(s, 0), 's1');
  L.beendeSitzung(s, 600000);
  assert.equal(L.sitzungErlaubt(s, 600000 + L.STUNDE - 1), false);
  assert.equal(L.sitzungErlaubt(s, 600000 + L.STUNDE), true);
});

test('Der Stand lässt sich als JSON speichern und wieder laden', () => {
  const s = neu();
  antworte(L, inhalt, s, 'A', 'Ma', ['s1', 's1', 's2']);
  const kopie = JSON.parse(JSON.stringify(s));
  assert.deepEqual(kopie, s);
  assert.equal(L.istSicher(inhalt, kopie, 'A', 'Ma'), true);
});

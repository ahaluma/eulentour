// Der Verlauf für den Lernbericht (js/verlauf.js) und der Bericht selbst (js/bericht.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { inhalt } from '../inhalt/index.js';
import * as L from '../js/lernstand.js';
import * as S from '../js/schaetzung.js';
import { kennzahlen, datumVon, VERLAUF_TAGE, PAUSE_MS } from '../js/verlauf.js';
import { berichtHtml, berichtKurz, jahre, vonZehn } from '../js/bericht.js';

const T0 = Date.parse('2026-12-01T10:00:00');
const neu = (alter = 4) => {
  const s = L.leererStand('Mia', { alter });
  S.starteSchaetzung(s, alter, T0);
  return s;
};
const ein = (s, jetzt, richtig = true, key = 'Z5@5') => S.rechneEin(inhalt, s, { key, richtig, jetzt, ms: 2000, antwortart: 'karten' });

test('Vor der ersten Antwort gibt es keinen Verlauf; danach einen Anfang und einen Tag', () => {
  const s = neu();
  assert.equal(s.verlauf, undefined);
  ein(s, T0);
  assert.deepEqual(s.verlauf.beginn.s, { zahl: 3.5, muster: 3.5, raum: 3.5, groessen: 3.5, begriffe: 3.5 });
  assert.equal(s.verlauf.tage.length, 1);
  const t = s.verlauf.tage[0];
  assert.equal(t.d, datumVon(T0));
  assert.equal(t.a, 1);
  assert.equal(t.r, 1);
  assert.ok(t.s.zahl > 3.5);
});

test('Ein Eintrag je Tag; Spielzeit nur aus kurzen Lücken', () => {
  const s = neu();
  ein(s, T0);
  ein(s, T0 + 60000, false);
  ein(s, T0 + 60000 + PAUSE_MS + 1); // lange Pause: zählt nicht
  ein(s, T0 + L.TAG);
  assert.equal(s.verlauf.tage.length, 2);
  assert.deepEqual([s.verlauf.tage[0].a, s.verlauf.tage[0].r, s.verlauf.tage[0].zeit], [3, 2, 60000]);
  assert.equal(s.verlauf.tage[1].zeit, 0);
});

test('Der Verlauf bleibt begrenzt', () => {
  const s = neu();
  for (let i = 0; i < VERLAUF_TAGE + 5; i++) ein(s, T0 + i * L.TAG);
  assert.equal(s.verlauf.tage.length, VERLAUF_TAGE);
  assert.equal(s.verlauf.tage.at(-1).d, datumVon(T0 + (VERLAUF_TAGE + 4) * L.TAG));
});

test('Kennzahlen trennen diese Woche und die Woche davor', () => {
  const s = neu();
  for (let i = 0; i < 10; i++) ein(s, T0 + i * L.TAG, i % 2 === 0);
  const k = kennzahlen(inhalt, s, T0 + 9 * L.TAG);
  assert.equal(k.woche.tage, 7);
  assert.equal(k.vorwoche.tage, 3);
  assert.equal(k.gesamt.aufgaben, 10);
  assert.equal(k.woche.richtig + k.vorwoche.richtig, 5);
  assert.equal(k.bereiche.find((b) => b.bereich === 'zahl').verlauf.length, 10);
});

test('Ohne Spiel zeigt der Bericht nur einen Hinweis', () => {
  const s = neu();
  assert.match(berichtHtml(inhalt, s, 'Mia', T0), /Noch keine Spieltage/);
  assert.equal(berichtKurz(inhalt, s, T0), '');
  assert.match(berichtHtml(inhalt, L.leererStand('Mia', { alter: 4 }), 'Mia', T0), /Noch keine Spieltage/);
});

test('Der Bericht zeigt Kacheln und Bilder, aber keine Prozente oder Noten', () => {
  const s = neu();
  for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) ein(s, T0 + i * L.TAG + j * 30000, j % 4 !== 0);
  const html = berichtHtml(inhalt, s, 'Mia', T0 + 5 * L.TAG);
  for (const teil of ['Die letzten 7 Tage', 'Stand je Bereich', 'Entwicklung', 'Aufgaben je Tag', 'Übliche Antwortzeit', 'Alle Zahlen als Tabelle', '8 von 10']) assert.ok(html.includes(teil), teil);
  assert.ok((html.match(/<svg/g) ?? []).length >= 7);
  assert.doesNotMatch(html.replace(/<[^>]+>/g, ''), /%|Note|Punkte/);
});

test('Jahre auf Vierteljahre, Anteile als „von 10“', () => {
  assert.equal(jahre(4), '4');
  assert.equal(jahre(4.3), '4¼');
  assert.equal(jahre(4.49), '4½');
  assert.equal(jahre(4.9), '5');
  assert.equal(vonZehn(7, 9), 8);
  assert.equal(vonZehn(0, 0), 0);
});

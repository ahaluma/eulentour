// Das geheime Baumhaus: Einladung, Reihenfolge der Spiele und die Regeln der Spiele (js/baumhaus.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ladeEin, tagVon, naechstesSpiel, memoryPaare, merkeMemory, eulenzug, restKarten, kugelZiel, merkeKugeln, KUGELN, euleRaet, ketteLaenge, merkePerlen, klauHoechstens, SPIELE } from '../js/baumhaus.js';

function zufallsquelle(start) {
  let a = start * 2654435761;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('Einladung: nach der ersten Sitzung des Tages immer, nach jeder weiteren mit einem Drittel Wahrscheinlichkeit', () => {
  const zufall = zufallsquelle(5);
  const b = {};
  let weitere = 0;
  for (let tag = 1; tag <= 300; tag += 1) {
    const datum = `2026-12-${tag}`;
    assert.equal(ladeEin(b, zufall, datum), true, 'erste Sitzung des Tages');
    for (let i = 0; i < 10; i += 1) weitere += ladeEin(b, zufall, datum) ? 1 : 0;
  }
  const anteil = weitere / 3000;
  assert.ok(anteil > 0.3 && anteil < 0.37, `Anteil ${anteil}`);
  assert.equal(tagVon(new Date(2026, 10, 30, 23, 59).getTime()), '2026-11-30');
  assert.notEqual(tagVon(new Date(2026, 10, 30, 23, 59).getTime()), tagVon(new Date(2026, 11, 1, 0, 1).getTime()));
});

test('Das Baumhaus steht nicht auf der Karte', () => {
  assert.doesNotMatch(readFileSync(new URL('../inhalt/index.js', import.meta.url), 'utf8'), /baumhaus/);
});

test('Jedes Mal ein anderes Spiel, in einer festen Reihenfolge je Kind', () => {
  const b = {};
  const folge = Array.from({ length: 8 }, () => naechstesSpiel(b, zufallsquelle(3)));
  const n = SPIELE.length;
  folge.forEach((name, i) => {
    assert.ok(SPIELE.includes(name));
    if (i >= n) assert.equal(name, folge[i - n]);
    if (i) assert.notEqual(name, folge[i - 1]);
  });
});

test('Memory: leicht mit 3 Paaren, schwer mit 6; Dreijährige spielen immer leicht', () => {
  const b = {};
  assert.equal(memoryPaare(b, 5), 3);
  merkeMemory(b, 'kind');
  assert.equal(memoryPaare(b, 5), 6);
  assert.equal(memoryPaare(b, 3), 3);
  merkeMemory(b, 'gleich');
  assert.equal(memoryPaare(b, 5), 6);
  merkeMemory(b, 'eule');
  assert.equal(memoryPaare(b, 5), 3);
});

test('Die Eule deckt immer zwei verschiedene verdeckte Karten auf und findet ein bekanntes Paar nur manchmal', () => {
  const karten = [1, 2, 3, 1, 2, 3];
  const zufall = zufallsquelle(9);
  let paare = 0;
  for (let i = 0; i < 400; i += 1) {
    const [a, b] = eulenzug(karten, [0, 1, 3, 4, 5], new Set([0, 3]), zufall);
    assert.notEqual(a, b);
    assert.ok([0, 1, 3, 4, 5].includes(a) && [0, 1, 3, 4, 5].includes(b));
    if (karten[a] === karten[b]) paare += 1;
  }
  assert.ok(paare > 150 && paare < 330, `die Eule findet das bekannte Paar ${paare} von 400 Mal`);
});

test('Am Anfang sind zwölf Bälle im Automaten, in drei Farben', () => {
  assert.deepEqual(Object.keys(KUGELN), ['blau', 'rot', 'gelb']);
  assert.equal(Object.values(KUGELN).reduce((a, b) => a + b), 12);
});

test('Kugelautomat: leicht bis 5, schwer bis 10; Dreijährige spielen immer leicht', () => {
  const b = {};
  assert.equal(kugelZiel(b, 5), 5);
  merkeKugeln(b, 'kind');
  assert.equal(kugelZiel(b, 5), 10);
  assert.equal(kugelZiel(b, 3), 5);
  merkeKugeln(b, 'eule');
  assert.equal(kugelZiel(b, 5), 5);
});

test('Die Karten zur Frage nach dem Rest: drei verschiedene Zahlen bis zum Ziel, die richtige ist dabei', () => {
  for (const max of [5, 10]) {
    for (let rest = 1; rest < max; rest += 1) {
      const { zahlen, richtig } = restKarten(rest, max);
      assert.equal(zahlen[richtig], rest);
      assert.equal(new Set(zahlen).size, 3);
      assert.ok(zahlen.every((z) => z >= 1 && z <= max));
    }
  }
});

test('Die Eule rät richtig oder um eins daneben, nie unter eins und nie über das Höchste', () => {
  const zufall = zufallsquelle(4);
  for (let i = 0; i < 500; i += 1) {
    const n = 1 + (i % 9);
    const rat = euleRaet(n, 9, zufall);
    assert.ok(Math.abs(rat - n) <= 1 && rat >= 1 && rat <= 9);
  }
});

test('Perlen klauen: leicht mit 5 Perlen, schwer mit 10; Dreijährige spielen immer leicht', () => {
  const b = {};
  assert.equal(ketteLaenge(b, 5), 5);
  merkePerlen(b, 'kind');
  assert.equal(ketteLaenge(b, 5), 10);
  assert.equal(ketteLaenge(b, 3), 5);
  merkePerlen(b, 'eule');
  assert.equal(ketteLaenge(b, 5), 5);
});

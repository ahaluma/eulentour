// Geschichten aus Bausteinen: wenige Teile, viele Geschichten, nie zweimal dasselbe hintereinander.
import test from 'node:test';
import assert from 'node:assert/strict';
import { GAESTE, GRUENDE, waehleGeschichte, erzaehle, anzahlGeschichten } from '../js/geschichte.js';
import { ding } from '../js/bilder.js';

function zufallsquelle(start) {
  let a = start;
  return () => {
    a = (a * 1664525 + 1013904223) % 4294967296;
    return a / 4294967296;
  };
}

test('Aus fünf Gästen, fünf Gründen und zwei Schlüssen werden 50 Geschichten', () => {
  assert.equal(anzahlGeschichten(), 50);
  const saetze = new Set();
  for (const gast of Object.keys(GAESTE)) for (const grund of Object.keys(GRUENDE)) for (const schluss of [0, 1]) saetze.add(JSON.stringify(erzaehle({ gast, grund, schluss })));
  assert.equal(saetze.size, 60, 'alle sechs Figuren mitgezählt; eine davon ist immer das Kind');
});

test('Der Gast ist nie die Figur des Kindes, und Gast und Grund wechseln von Besuch zu Besuch', () => {
  for (let start = 1; start <= 50; start += 1) {
    const zufall = zufallsquelle(start);
    let letzte = null;
    for (let i = 0; i < 20; i += 1) {
      const g = waehleGeschichte({ figurId: 'katze', letzte, zufall });
      assert.notEqual(g.gast, 'katze');
      assert.ok(GAESTE[g.gast] && GRUENDE[g.grund] && GRUENDE[g.grund].schluss[g.schluss]);
      if (letzte) {
        assert.notEqual(g.gast, letzte.gast);
        assert.notEqual(g.grund, letzte.grund);
      }
      letzte = g;
    }
  }
});

test('Die Sätze stimmen in Artikel und Fürwort und bleiben kurz', () => {
  assert.equal(erzaehle({ gast: 'katze', grund: 'blumen', schluss: 0 }).kurz, 'Gleich kommt die Katze. Sie bringt Blumen mit.');
  assert.equal(erzaehle({ gast: 'einhorn', grund: 'wandern', schluss: 0 }).lang, 'Wir machen ein Picknick! Gleich kommt das Einhorn. Es war lange wandern. Hilfst du mir?');
  assert.equal(erzaehle({ gast: 'roboter', grund: 'ball', schluss: 1 }).ende, 'Der Roboter ist da! Nach den Keksen spielen wir.');
  for (const gast of Object.keys(GAESTE)) for (const grund of Object.keys(GRUENDE)) for (const schluss of [0, 1]) {
    const g = erzaehle({ gast, grund, schluss });
    assert.ok(g.kurz.split(' ').length <= 9, g.kurz);
    assert.ok(g.ende.split(' ').length <= 11, g.ende);
    for (const satz of Object.values(g)) assert.doesNotMatch(String(satz), /undefined/);
  }
});

test('Zu jedem Mitbringsel gibt es ein Bild', () => {
  for (const g of Object.values(GRUENDE)) if (g.ding) assert.match(ding(g.ding, 30), /^</, g.ding);
});

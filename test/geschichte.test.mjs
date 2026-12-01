// Geschichten aus Bausteinen: wenige Teile, viele Geschichten, nie zweimal dasselbe hintereinander.
import test from 'node:test';
import assert from 'node:assert/strict';
import { GAESTE, ORTE, waehleGeschichte, erzaehle, anzahlGeschichten } from '../js/geschichte.js';
import { ORT_SATZ } from '../js/spiel.js';
import { ding } from '../js/bilder.js';

function zufallsquelle(start) {
  let a = start;
  return () => {
    a = (a * 1664525 + 1013904223) % 4294967296;
    return a / 4294967296;
  };
}

test('Eine Engine für alle Orte: Jeder Ort hat Bausteine, und an jedem Ort werden daraus 60 Geschichten', () => {
  assert.deepEqual(Object.keys(ORTE).sort(), Object.keys(ORT_SATZ).sort());
  for (const ort of Object.keys(ORTE)) assert.equal(anzahlGeschichten(ort), 60, ort);
});

const folge = (figurId, start, laenge) => {
  const zufall = zufallsquelle(start);
  const liste = [];
  let letzte = null;
  for (let i = 0; i < laenge; i += 1) {
    letzte = waehleGeschichte({ figurId, letzte, zufall });
    liste.push(letzte);
  }
  return liste;
};

test('Verstecktes Muster: Gäste wiederholen sich alle 5, Gründe alle 6, dasselbe Paar erst nach 30 Besuchen', () => {
  for (let start = 1; start <= 30; start += 1) {
    const g = folge('katze', start, 65);
    for (let i = 0; i < 59; i += 1) {
      assert.notEqual(g[i].gast, 'katze', 'der Gast ist nie die Figur des Kindes');
      assert.equal(g[i + 5].gast, g[i].gast);
      assert.equal(g[i + 6].grund, g[i].grund);
      assert.notEqual(g[i + 1].gast, g[i].gast);
      assert.notEqual(g[i + 1].grund, g[i].grund);
    }
    assert.equal(new Set(g.slice(0, 5).map((x) => x.gast)).size, 5, 'in fünf Besuchen kommt jeder Gast einmal');
    assert.equal(new Set(g.slice(0, 6).map((x) => x.grund)).size, 6);
    assert.equal(new Set(g.slice(0, 30).map((x) => `${x.gast} ${x.grund}`)).size, 30, '30 Besuche, 30 verschiedene Paare');
    assert.equal(`${g[30].gast} ${g[30].grund}`, `${g[0].gast} ${g[0].grund}`);
  }
});

test('Jedes Kind hat seine eigene Reihenfolge, und Schluss und Satzform wechseln ohne Muster', () => {
  const reihen = new Set();
  for (let start = 1; start <= 30; start += 1) reihen.add(folge('hase', start, 5).map((x) => x.gast).join(' '));
  assert.ok(reihen.size > 10, `nur ${reihen.size} verschiedene Reihenfolgen`);
  const g = folge('hase', 3, 60);
  assert.equal(new Set(g.map((x) => x.schluss)).size, 2);
  assert.equal(new Set(g.map((x) => x.form)).size, 2);
});

test('Ein alter oder kaputter Spielstand fängt eine neue Reihenfolge an', () => {
  const g = waehleGeschichte({ figurId: 'hase', letzte: { sitzung: 's1', gast: 'baer', grund: 'hunger', schluss: 0 }, zufall: zufallsquelle(1) });
  assert.equal(g.nr, 0);
  assert.equal(g.gastFolge.length, 5);
  assert.ok(!g.gastFolge.includes('hase'));
});

test('Die Sätze stimmen in Artikel, Fall und Fürwort', () => {
  assert.equal(erzaehle({ gast: 'katze', grund: 'blumen', schluss: 0 }).kurz, 'Gleich kommt die Katze. Sie bringt Blumen mit.');
  assert.equal(erzaehle({ gast: 'katze', grund: 'geburtstag', schluss: 0, form: 1 }).kurz, 'Heute besucht uns die Katze. Sie hat Geburtstag.');
  assert.equal(erzaehle({ gast: 'roboter', grund: 'ball', schluss: 1 }).ende, 'Der Roboter ist da! Nach den Keksen spielen wir.');
  assert.equal(erzaehle({ ort: 'perlen', gast: 'baer', grund: 'oma', schluss: 0 }).kurz, 'Die Kette ist für den Bären. Er besucht seine Oma.');
  assert.equal(erzaehle({ ort: 'bauecke', gast: 'katze', grund: 'teddy', schluss: 0 }).kurz, 'Heute baut die Katze mit. Sie baut für ihren Teddy.');
  assert.equal(erzaehle({ ort: 'teich', gast: 'katze', grund: 'boot', schluss: 1, form: 1 }).ende, 'Schau! Ihr Boot schwimmt weit.');
  assert.equal(erzaehle({ ort: 'tisch', gast: 'einhorn', grund: 'suppe', schluss: 0 }).kurz, 'Gleich kommt das Einhorn zum Essen. Es gibt Suppe.');
});

test('An jedem Ort bleibt jede Geschichte kurz, und kein Platzhalter bleibt stehen', () => {
  for (const [ort, o] of Object.entries(ORTE)) {
    assert.equal(o.kommt.length, 2, ort);
    for (const gast of Object.keys(GAESTE)) for (const grund of Object.keys(o.was)) for (const schluss of [0, 1]) for (const form of [0, 1]) {
      const g = erzaehle({ ort, gast, grund, schluss, form });
      assert.ok(g.kurz.split(' ').length <= 10, g.kurz);
      assert.ok(g.ende.split(' ').length <= 11, g.ende);
      for (const satz of [g.kurz, g.ende]) assert.doesNotMatch(satz, /undefined|[{}]/);
    }
  }
});

test('Am Picknick kommt der Abschluss gleich am Anfang, und der Gast verabschiedet sich', () => {
  assert.deepEqual(Object.entries(ORTE).filter(([, o]) => o.gleich).map(([ort]) => ort), ['picknick']);
  assert.equal(erzaehle({ gast: 'katze', grund: 'hunger', schluss: 0 }).tschuess, 'Die Katze geht nach Hause. Tschüss!');
});

test('Zu jedem Mitbringsel gibt es ein Bild', () => {
  for (const o of Object.values(ORTE)) for (const [, bild] of Object.values(o.was)) if (bild) assert.match(ding(bild, 30), /^</, bild);
});

test('Die Längen der beiden Reihen haben an jedem Ort keinen gemeinsamen Teiler, sonst wiederholen sich Paare zu früh', () => {
  const ggt = (a, b) => (b ? ggt(b, a % b) : a);
  for (const [ort, o] of Object.entries(ORTE)) assert.equal(ggt(Object.keys(GAESTE).length - 1, Object.keys(o.was).length), 1, ort);
});

test('Jeder Ort hat seine eigene Reihenfolge', () => {
  const z = zufallsquelle(7);
  const a = waehleGeschichte({ ort: 'teich', figurId: 'hase', zufall: z });
  assert.equal(a.ort, 'teich');
  assert.ok(Object.keys(ORTE.teich.was).includes(a.grund));
  // Die Geschichte eines anderen Orts setzt die Reihe nicht fort: Die Bausteine passen nicht.
  assert.equal(waehleGeschichte({ ort: 'tisch', figurId: 'hase', letzte: a, zufall: z }).nr, 0);
});

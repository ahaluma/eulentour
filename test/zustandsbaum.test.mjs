// Zustandsbaum eines Vorhabens und die Bilder des Datenmodells (docs/datenmodell.md, docs/modell-bilder.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import { modell } from '../inhalt/modell/index.js';
import zustandsmodelle from '../inhalt/modell/zustaende/index.js';
import pk, { lage } from '../inhalt/modell/zustaende/picknick.js';
import { baum, pruefeBaum, situation, nachfolger, pruefeZustaende } from '../js/zustandsbaum.js';
import { erzeuge, direkteVorstufen } from '../werkzeuge/zeichne-modell.mjs';
import fs from 'node:fs';

test('alle Zustandsmodelle sind ohne Fehler und ohne Lücken', () => {
  assert.deepEqual(pruefeZustaende(modell, zustandsmodelle), { fehler: [], hinweise: [] });
});

test('Picknick: Zusammenführen hält den Baum klein, egal wie groß die Zahlen werden', () => {
  const groessen = pk.proben.map((p) => baum(modell, pk, pk.start(p)));
  const roh = groessen.map((b) => b.roh), knoten = groessen.map((b) => b.knoten.size);
  assert.ok(Math.max(...roh) > 20 * Math.max(...knoten), `roh ${roh}, zusammengeführt ${knoten}`);
  assert.equal(new Set(knoten).size, 1, 'zusammengeführt gleich groß für alle Proben');
  const bild = baum(modell, pk, pk.start(pk.proben[0]), { schluessel: pk.bild });
  assert.ok(bild.knoten.size <= 7);
});

test('Picknick: jeder Weg endet beim Essen, mit höchstens fünf Fragen', () => {
  for (const p of pk.proben) {
    const r = pruefeBaum(modell, pk, baum(modell, pk, pk.start(p)));
    assert.deepEqual(r.fehler, []);
    assert.ok(r.fragen <= 5);
  }
});

test('Picknick: die Situation bestimmt Fragen und Zahlenraum', () => {
  const z = { teil: 'reden', start: 7, tablett: 1, teller: { kind: 3, eule: 3 }, gespraeche: [] };
  assert.equal(lage(z), 'gleichRest');
  const s = situation(modell, pk, z);
  assert.ok(s.ereignisse.includes('PK.gerecht'));
  assert.ok(!s.ereignisse.includes('PK.mehr'), 'wer mehr hat, fragt man nicht, wenn alle gleich viele haben und etwas übrig ist');
  assert.ok(s.fragen.includes('Z6-3·Er'), 'drei auf dem Teller: Zahlenraum 3');
  assert.ok(!s.fragen.includes('Z6-5·Er'));
});

test('Picknick: Geben ändert die Lage, die Antwort nicht', () => {
  const z = { teil: 'reden', start: 5, tablett: 0, teller: { kind: 3, eule: 2 }, gespraeche: [] };
  const geben = nachfolger(pk, z).filter((n) => n.ereignis === 'PK.geben');
  assert.equal(geben.length, 1);
  assert.deepEqual(geben[0].zustand.teller, { kind: 2, eule: 3 });
});

test('Picknick: früher essen geht nur, wenn sonst nichts mehr möglich ist', () => {
  const z = { teil: 'reden', start: 2, tablett: 0, teller: { kind: 1, eule: 1 }, gespraeche: ['PK.teller', 'PK.mehr'] };
  assert.deepEqual(nachfolger(pk, z).map((n) => n.ereignis), ['PK.essen']);
});

test('Abhängigkeitsnetz: nur direkte Pfeile', () => {
  assert.deepEqual(direkteVorstufen(modell, modell.faehigkeit['Z8-mehr-5']).sort(), ['Z6-5', 'Z8-mehr-3']);
});

test('docs/modell-bilder.md ist aktuell', () => {
  const datei = fs.readFileSync(new URL('../docs/modell-bilder.md', import.meta.url), 'utf8');
  assert.equal(datei, erzeuge(), 'neu erzeugen: node werkzeuge/zeichne-modell.mjs');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../js/lernstand.js';
import { nachAlter, neueEinstufung } from '../js/einstufung.js';
import { inhalt } from '../inhalt/index.js';

const neu = (alter) => L.neuerStand({ figur: 'dino', alter });

test('Alter: angenommen wird nur, was zwei Jahre darunter liegt, mit allen Vorstufen (E29)', () => {
  const s = neu(6);
  const angenommen = nachAlter(inhalt, s, 6);
  assert.ok(angenommen.has('Z5@5'));
  assert.ok(!angenommen.has('Z5@10'), 'Anzahl geben bis 10 liegt bei viereinhalb Jahren');
  for (const key of angenommen) {
    for (const v of L.vorstufen(inhalt, key)) assert.ok(angenommen.has(v), `${key} ohne Vorstufe ${v}`);
  }
  assert.equal(nachAlter(inhalt, neu(3), 3).size, 0, 'Dreijährige fangen vorn an');
});

test('Erweiterungen werden nie nach Alter angenommen', () => {
  const angenommen = nachAlter(inhalt, neu(8), 8);
  for (const id of ['Z20', 'Z21', 'R3']) assert.ok(!angenommen.has(id));
});

test('Einstufung springt 3, 5, 8 und fragt dann „Wer hat mehr?“', () => {
  const s = neu(3);
  const e = neueEinstufung(inhalt, s);
  assert.deepEqual(e.naechste(), { frage: 'Z5·Ma', n: 3, raum: 3 });
  e.antwort(true);
  assert.equal(e.naechste().n, 5);
  e.antwort(true);
  assert.equal(e.naechste().n, 8);
  e.antwort(false);
  assert.deepEqual(e.naechste(), { frage: 'Z8·Er', raum: 5 });
  e.antwort(true);
  assert.equal(e.fertig, true);
  assert.equal(e.naechste(), null);
  for (const key of ['Z5@5', 'Z5@3', 'Z4@5', 'Z3@5', 'Z8@5', 'Z6@5', 'Z1']) assert.ok(s.stand[key]?.angenommen, key);
  assert.equal(s.stand['Z5@10'], undefined);
});

test('Einstufung nimmt Annahmen aus dem Alter zurück, wenn das Kind es nicht zeigt', () => {
  const s = neu(7);
  nachAlter(inhalt, s, 7);
  assert.ok(s.stand['Z5@10']?.angenommen);
  assert.ok(s.stand['Z14@5']?.angenommen);
  const e = neueEinstufung(inhalt, s);
  e.antwort(true); // drei
  e.antwort(false); // fünf nicht
  assert.equal(s.stand['Z5@5'], undefined);
  assert.equal(s.stand['Z5@10'], undefined);
  assert.equal(s.stand['Z14@5'], undefined, 'was darauf aufbaut, fällt mit');
  assert.ok(s.stand['Z5@3']?.angenommen);
  assert.ok(s.stand.M1?.angenommen, 'anderes bleibt');
});

test('Wer schon bei drei scheitert, bekommt keine zweite Einstufungsfrage', () => {
  const s = neu(4);
  nachAlter(inhalt, s, 4);
  const e = neueEinstufung(inhalt, s);
  e.antwort(false);
  assert.equal(e.fertig, true);
  assert.equal(s.stand['Z5@3'], undefined);
});

// Das Datenmodell nach docs/modell.md: Aufbau, Prüfung und die Einstufung über Ankerfähigkeiten.
import test from 'node:test';
import assert from 'node:assert/strict';
import { modell, pruefeModell, formulierungen, alleVorstufen } from '../inhalt/modell/index.js';
import { inhalt } from '../inhalt/index.js';
import { alleSchluessel } from '../js/lernstand.js';
import { GRUPPEN } from '../js/sprachgruppe.js';
import { neueProbe, naechsteStufe, merkeAntwort, startwert, fertig } from '../js/ankerprobe.js';

test('das Modell ist in sich stimmig, ohne Fehler und ohne Lücken', () => {
  const { fehler, hinweise } = pruefeModell(modell);
  assert.deepEqual(fehler, []);
  assert.deepEqual(hinweise, []);
});

test('jeder bisherige Lernschritt hat mindestens eine Fähigkeit im neuen Modell', () => {
  for (const key of alleSchluessel(inhalt)) assert.ok(modell.ausFrueher[key]?.length, key);
  for (const f of modell.faehigkeiten) assert.ok(alleSchluessel(inhalt).includes(f.frueher), f.id);
});

test('Zählen bis 5 und Zählen bis 10 sind eigene Fähigkeiten derselben Familie', () => {
  assert.equal(modell.faehigkeit['Z3-5'].familie, 'Z3');
  assert.equal(modell.faehigkeit['Z3-10'].familie, 'Z3');
  assert.ok(modell.faehigkeit['Z3-10'].vorstufen.includes('Z3-5'));
});

test('mehr erkennen und weniger erkennen sind getrennte Fähigkeiten', () => {
  assert.deepEqual(modell.mitglieder.Z1, ['Z1-mehr', 'Z1-weniger']);
  assert.ok(modell.mitglieder.Z8.includes('Z8-gleich-5'));
  // Dazutun braucht „eins mehr“, nicht „eins weniger“
  assert.ok(alleVorstufen(modell, 'Z16-5').has('Z9-mehr-5'));
  assert.ok(!alleVorstufen(modell, 'Z16-5').has('Z9-weniger-5'));
});

test('eine Frage gehört zu genau einer Fähigkeit und einer Perspektive', () => {
  for (const q of modell.fragen) assert.equal(q.id, `${q.faehigkeit}·${q.perspektive}`);
});

test('die Altersgruppen sind dieselben wie in der Sprache, fehlende Fassungen fallen zurück', () => {
  assert.deepEqual(['klein', 'mittel', 'gross', 'schule'], GRUPPEN);
  const q = { formulierungen: { mittel: ['m'], gross: ['g'] } };
  assert.deepEqual(formulierungen(q, 'klein'), ['m']);
  assert.deepEqual(formulierungen(q, 'schule'), ['g']);
});

test('die Prüfung findet Fehler', () => {
  const kaputt = { ...modell, gelegenheiten: [{ ...modell.gelegenheiten[0], hoechstens: 2 }] };
  assert.ok(pruefeModell(kaputt).fehler.some((f) => f.includes('höchstens eine Frage')));
  const kreis = { ...modell, faehigkeit: { ...modell.faehigkeit, 'Z3-3': { ...modell.faehigkeit['Z3-3'], vorstufen: ['Z3-10'] } } };
  assert.ok(pruefeModell({ ...kreis, faehigkeiten: Object.values(kreis.faehigkeit) }).fehler.some((f) => f.includes('im Kreis')));
});

test('Ankerprobe: beginnt in der Mitte und grenzt in wenigen Fragen ein', () => {
  const leiter = modell.ankerNach.zaehlen; // Z6-3, Z6-5, Z6-10, Z21
  for (let kann = -1; kann < leiter.stufen.length; kann++) {
    let p = neueProbe(leiter);
    let fragen = 0;
    while (!fertig(p)) {
      const s = naechsteStufe(leiter, p);
      if (fragen === 0) assert.equal(s, 'Z6-10');
      p = merkeAntwort(leiter, p, s, leiter.stufen.indexOf(s) <= kann);
      fragen++;
    }
    assert.ok(fragen <= 3, `höchstens drei Fragen, waren ${fragen}`);
    assert.deepEqual(startwert(leiter, p).kann, leiter.stufen.slice(0, kann + 1));
  }
});

test('Ankerprobe: Antworten außerhalb der offenen Spanne ändern nichts', () => {
  const leiter = modell.ankerNach.zaehlen;
  const p = merkeAntwort(leiter, neueProbe(leiter), 'Z6-10', true);
  assert.deepEqual(merkeAntwort(leiter, p, 'Z6-3', false), p);
});

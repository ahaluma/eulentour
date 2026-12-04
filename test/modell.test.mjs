// Das Datenmodell nach docs/modell.md: Aufbau, Prüfung und die Einstufung über Ankerfähigkeiten.
import test from 'node:test';
import assert from 'node:assert/strict';
import { modell, pruefeModell, pruefeSatz, formulierungen, alleVorstufen } from '../inhalt/modell/index.js';
import { begriffeIn } from '../inhalt/modell/begriffe.js';
import { datei as stationssaetzeDatei } from '../werkzeuge/verknuepfe-saetze.mjs';
import fs from 'node:fs';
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

test('jede Frage hat je Altersgruppe mindestens zwei Formulierungen, alle für alle Zahlenräume gleich', () => {
  for (const q of modell.fragen) for (const g of GRUPPEN) assert.ok(q.formulierungen[g].length >= 2, `${q.id} ${g}`);
  // Zählen bis 3, 5 und 10 fragen mit denselben Sätzen; schwerer ist nur die Menge
  assert.equal(modell.frage['Z3-3·Ma'].formulierungen, modell.frage['Z3-10·Ma'].formulierungen);
  assert.equal(formulierungen(modell.frage['Z12·Ma'], 'klein')[0], 'Gib jedem gleich viele {D}.');
});

test('alle Formulierungen einer Frage brauchen dieselben Begriffe', () => {
  for (const q of modell.fragen) for (const g of GRUPPEN) for (const satz of q.formulierungen[g]) {
    assert.deepEqual(begriffeIn(modell.begriffe, satz), q.begriffe, `${q.id} ${g}: ${satz}`);
  }
  assert.deepEqual(modell.frage['Z12·Er'].begriffe, ['gleich viele', 'jeder']);
  assert.deepEqual(modell.frage['R2·An'].begriffe, ['zwischen']);
  // „der Weg“ ist kein „weg“
  assert.deepEqual(begriffeIn(modell.begriffe, 'Hier teilt sich der Weg.'), []);
});

test('jede Frage weiß, wer sie stellen darf; beim Prüfen auch, wer behauptet', () => {
  for (const q of modell.fragen) {
    assert.ok(q.fragt.length, q.id);
    if (q.perspektive === 'Pr') assert.ok(q.behauptet.length, q.id);
  }
  // Mit dem Kind zählen kann nur die Eule
  assert.deepEqual(modell.frage['Z3-5·Ma'].fragt, ['eule']);
  assert.deepEqual(modell.frage['Z1-mehr·Er'].fragt, ['eule', 'gast']);
});

test('Satzregeln: Länge je Altersgruppe, keine Laute, keine Anführungszeichen', () => {
  assert.deepEqual(pruefeSatz('Wo sind mehr {D}?', 'klein'), []);
  assert.ok(pruefeSatz('Leg die Stöcke vom kurzen zum langen hin.', 'klein').some((f) => f.includes('Wörter')));
  assert.ok(pruefeSatz('Super! Wo sind mehr?', 'mittel').some((f) => f.includes('Laut')));
  assert.ok(pruefeSatz('Wo ist {X}?', 'mittel').some((f) => f.includes('Platzhalter')));
  assert.ok(pruefeSatz('Sind das nicht mehr?', 'mittel').some((f) => f.includes('verneint')));
});

test('Ereignisse sind mit den echten Sätzen der Stationen verknüpft, die Datei ist aktuell', async () => {
  assert.equal(fs.readFileSync(new URL('../inhalt/modell/stationssaetze.js', import.meta.url), 'utf8'), stationssaetzeDatei());
  assert.ok(Object.keys(modell.saetzeJe).length >= 50);
  assert.ok(modell.saetzeJe['T1.schilf'].includes('teich:schilf.frage'));
  for (const [id, liste] of Object.entries(modell.saetzeJe)) for (const s of liste) {
    const [station, schluessel] = s.split(':');
    const pfad = station === 'erstklasse' ? '../js/stationen/erstklasse-saetze.js' : `../js/stationen/${station}/saetze.js`;
    const saetze = (await import(pfad)).default;
    assert.ok(saetze[schluessel], `${id}: ${s}`);
  }
});

test('die Prüfung findet Fehler', () => {
  const kaputt = { ...modell, gelegenheiten: [{ ...modell.gelegenheiten[0], hoechstens: 2 }] };
  assert.ok(pruefeModell(kaputt).fehler.some((f) => f.includes('höchstens eine Frage')));
  const kreis = { ...modell, faehigkeit: { ...modell.faehigkeit, 'Z3-3': { ...modell.faehigkeit['Z3-3'], vorstufen: ['Z3-10'] } } };
  assert.ok(pruefeModell({ ...kreis, faehigkeiten: Object.values(kreis.faehigkeit) }).fehler.some((f) => f.includes('im Kreis')));
  const ungleich = { ...modell, formulierungenJe: { ...modell.formulierungenJe, 'Z1-mehr·Er': { ...modell.formulierungenJe['Z1-mehr·Er'], klein: ['Wo sind mehr {D}?', 'Wo sind weniger {D}?'] } } };
  assert.ok(pruefeModell(ungleich).fehler.some((f) => f.includes('Begriffe [weniger]')));
  const ohneWer = { ...modell, formulierungenJe: { ...modell.formulierungenJe, 'Z1-mehr·Pr': { ...modell.formulierungenJe['Z1-mehr·Pr'], klein: ['Hier sind mehr. Stimmt das?', 'Hier sind mehr. Stimmt das?'] } } };
  assert.ok(pruefeModell(ohneWer).fehler.some((f) => f.includes('{Wer}')));
  assert.ok(pruefeModell({ ...modell, saetzeJe: { 'X9.nichts': ['teich:a'] } }).fehler.some((f) => f.includes('X9.nichts')));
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

// Paket Q2 des Neubaus: die reinen Regeln des Skript-Ablaufs. Besetzung (wer an einer Stelle dran ist),
// Satzwahl (welche Formulierung kommt) und der Prüfer für Skripte.
import test from 'node:test';
import assert from 'node:assert/strict';
import { inhalt } from '../inhalt/index.js';
import * as L from '../js/lernstand.js';
import { BESETZUNG, besetzung, neuerBesuch, waehleGast, gastAntwort, gastDenkt, GAST_DENKT } from '../js/skript/besetzung.js';
import { ALLGEMEIN, waehleSatz, fuelle, mitAnrede, satz, woerter, pruefeSatz, pruefeSaetze, zahlwort } from '../js/skript/saetze.js';
import { pruefeSkript, pruefeRahmen } from '../js/skript/pruefer.js';
import { rahmen, baueProbe, saetzeRahmen, saetzeSkript } from './probe/skript.mjs';

const lage = (mehr = {}) => ({ gaeste: ['hase', 'baer'], besuch: { ...neuerBesuch(), ...mehr } });
const stelle = { stelle: 'P1.holen', kannGast: true, vormachen: () => {} };
const kind = (mehr = {}) => ({ id: 'P1.holen', wer: 'kind', frage: 'Z5·An', key: 'Z5@5', art: 'neu', vormachen: false, ...mehr });
const eule = { id: 'P1.holen', wer: 'eule', frage: 'Z5·An', key: 'Z5@5' };
const stand = () => L.leererStand('Mia', { alter: 5 });
const fest = (wert) => () => wert;

// ---------- Besetzung

test('Besetzung: alle fünf Werte', () => {
  assert.deepEqual(BESETZUNG, ['eule', 'gast', 'vormachen', 'spieler', 'gastPrueft']);
  assert.equal(besetzung(stelle, eule, stand(), lage(), fest(0.9)), 'eule');
  assert.equal(besetzung(stelle, eule, stand(), lage(), fest(0.34)), 'gast');
  assert.equal(besetzung(stelle, kind({ vormachen: true }), stand(), lage(), fest(0.9)), 'vormachen');
  assert.equal(besetzung(stelle, kind(), stand(), lage(), fest(0)), 'spieler');
  assert.equal(besetzung(stelle, kind({ frage: 'Z5·Pr' }), stand(), lage(), fest(0.49)), 'gastPrueft');
  assert.equal(besetzung(stelle, kind({ frage: 'Z5·Pr' }), stand(), lage(), fest(0.5)), 'spieler');
});

test('Besetzung: ohne Rolle, ohne kannGast oder ohne Gäste macht es die Eule', () => {
  assert.equal(besetzung(stelle, undefined, stand(), lage(), fest(0.9)), 'eule');
  assert.equal(besetzung({ ...stelle, kannGast: false }, eule, stand(), lage(), fest(0)), 'eule');
  assert.equal(besetzung(stelle, eule, stand(), { gaeste: [], besuch: neuerBesuch() }, fest(0)), 'eule');
  assert.equal(besetzung({ ...stelle, kannGast: false }, kind({ frage: 'Z5·Pr' }), stand(), lage(), fest(0)), 'spieler');
});

test('Besetzung: die festen Grenzen', () => {
  // Nie zwei Stellen hintereinander, an denen jemand gefragt wird.
  assert.equal(besetzung(stelle, kind(), stand(), lage({ ebenGefragt: true }), fest(0)), 'eule');
  assert.equal(besetzung(stelle, eule, stand(), lage({ ebenGefragt: true }), fest(0)), 'eule');
  // Höchstens eine Stelle je Lage für den Spieler, höchstens ein Gast je Lage.
  assert.equal(besetzung(stelle, kind(), stand(), lage({ spielerInLage: true }), fest(0.9)), 'eule');
  assert.equal(besetzung(stelle, eule, stand(), lage({ gastInLage: true }), fest(0)), 'eule');
  assert.equal(besetzung(stelle, kind({ frage: 'Z5·Pr' }), stand(), lage({ gastInLage: true }), fest(0)), 'spieler');
  // Wer zuschaut, wird nicht gefragt.
  assert.equal(besetzung(stelle, kind(), stand(), lage({ zuschauen: true }), fest(0.9)), 'eule');
});

test('Besetzung: Vormachen nur für Neues, nur einmal je Besuch und nur, wenn das Skript es kann', () => {
  const s = stand();
  assert.equal(besetzung(stelle, kind({ vormachen: true }), s, lage({ vorgemacht: true }), fest(0.9)), 'spieler');
  assert.equal(besetzung({ ...stelle, vormachen: undefined }, kind({ vormachen: true }), s, lage(), fest(0.9)), 'spieler');
  L.merkeVorgemacht(s, 'Z5@5');
  assert.equal(besetzung(stelle, kind({ vormachen: true }), s, lage(), fest(0.9)), 'spieler');
});

test('Besetzung: eine freie Handlung gehört dem Spieler, solange er nicht zuschaut', () => {
  const frei = { ...stelle, frei: true };
  assert.equal(besetzung(frei, undefined, stand(), lage(), fest(0)), 'spieler');
  assert.equal(besetzung(frei, undefined, stand(), lage({ spielerInLage: true }), fest(0)), 'spieler');
  assert.equal(besetzung(frei, undefined, stand(), lage({ zuschauen: true }), fest(0)), 'eule');
});

test('waehleGast: nie derselbe Gast zweimal, solange ein anderer da ist', () => {
  assert.equal(waehleGast(lage(), fest(0)), 'hase');
  assert.equal(waehleGast(lage(), fest(0.99)), 'baer');
  assert.equal(waehleGast(lage({ gefragt: ['hase'] }), fest(0)), 'baer');
  assert.equal(waehleGast(lage({ gefragt: ['hase', 'baer'] }), fest(0)), 'hase');
  assert.equal(waehleGast({ gaeste: [], besuch: neuerBesuch() }, fest(0)), null);
});

test('ein Gast denkt 2 bis 3,4 Sekunden und irrt in einem von drei Fällen', () => {
  assert.equal(gastDenkt(fest(0)), GAST_DENKT[0]);
  assert.equal(gastDenkt(fest(1)), GAST_DENKT[1]);
  const karten = { antwortart: 'karten', karten: [2, 3, 4], richtig: 3 };
  assert.deepEqual(gastAntwort(karten, fest(0.2)), { wahl: 2, passt: false });
  assert.deepEqual(gastAntwort(karten, fest(0.4)), { wahl: 3, passt: true });
  assert.deepEqual(gastAntwort({ antwortart: 'daumen', richtig: true }, fest(0)), { wahl: false, passt: false });
  assert.deepEqual(gastAntwort({ antwortart: 'tippen', richtig: 'platz:hase', falsch: 'platz:baer' }, fest(0)), { wahl: 'platz:baer', passt: false });
  // Kennt die Frage keine unpassende Antwort, antwortet der Gast passend.
  assert.deepEqual(gastAntwort({ antwortart: 'tippen', richtig: 'platz:hase' }, fest(0)), { wahl: 'platz:hase', passt: true });
  let irrt = 0, a = 7;
  const zufall = () => { a = (a * 1664525 + 1013904223) % 4294967296; return a / 4294967296; };
  for (let i = 0; i < 3000; i += 1) irrt += gastAntwort(karten, zufall).passt ? 0 : 1;
  assert.ok(irrt > 900 && irrt < 1100, String(irrt));
});

// ---------- Satzwahl

test('waehleSatz: erst der einfachste Satz, danach immer ein anderer als beim letzten Mal', () => {
  const s = stand();
  const tabelle = { 'x.bitte': ['eins', 'zwei', 'drei'], 'x.fest': ['nur einer'] };
  assert.equal(waehleSatz('x.bitte', s, fest(0.99), tabelle), 'eins');
  let davor = 'eins', a = 3;
  const zufall = () => { a = (a * 1664525 + 1013904223) % 4294967296; return a / 4294967296; };
  const gesehen = new Set();
  for (let i = 0; i < 40; i += 1) {
    const jetzt = waehleSatz('x.bitte', s, zufall, tabelle);
    assert.notEqual(jetzt, davor);
    gesehen.add(jetzt);
    davor = jetzt;
  }
  assert.equal(gesehen.size, 3);
  assert.equal(s.saetze['x.bitte'].n, 41);
  assert.equal(waehleSatz('x.fest', s, zufall, tabelle), 'nur einer');
  assert.equal(waehleSatz('x.fest', s, zufall, tabelle), 'nur einer');
  assert.throws(() => waehleSatz('x.fehlt', s, zufall, tabelle), /Kein Satz/);
  assert.equal(waehleSatz('allgemein.jetztDu', stand(), zufall), 'Jetzt du.');
});

test('fuelle: Platzhalter für Gast, Ding, Zahl, Kekse und Namen', () => {
  assert.equal(fuelle('{Gast} kommt gleich. Hier, {gast}.', { gast: 'hase' }), 'Der Hase kommt gleich. Hier, der Hase.');
  assert.equal(fuelle('Gib {dem} {k}. Ich sehe {den}.', { gast: 'baer', k: 3 }), 'Gib dem Bären drei Kekse. Ich sehe den Bären.');
  assert.equal(fuelle('Wir brauchen {n} {D}.', { n: 5, ding: 'loeffel' }), 'Wir brauchen fünf Löffel.');
  assert.equal(fuelle('Hallo, {name}.', { name: 'Mia' }), 'Hallo, Mia.');
  assert.equal(zahlwort(12), 'zwölf');
  assert.equal(zahlwort(13), '13');
  assert.throws(() => fuelle('Hier, {gast}.', {}), /fehlt der Wert/);
});

test('die Anrede steht vorn, das erste Wort wird klein, Namen bleiben groß', () => {
  assert.equal(mitAnrede('Wie viele Teller brauchen wir?', 'Mia'), 'Mia, wie viele Teller brauchen wir?');
  assert.equal(mitAnrede('Teller fehlen. Wie viele?', 'Mia'), 'Mia, Teller fehlen. Wie viele?');
  assert.equal(mitAnrede('Hase und Bär sind da. Wie viele sind wir?', 'Mia'), 'Mia, Hase und Bär sind da. Wie viele sind wir?');
  assert.throws(() => mitAnrede('Wie viele?', ''), /Namen/);
  const s = stand();
  assert.equal(satz('probe.holen.An', s, fest(0), saetzeSkript, { anrede: 'Mia' }), 'Mia, wie viele Teller brauchen wir?');
  assert.equal(satz('probe.ichHole', s, fest(0), saetzeSkript, { n: 4 }), 'Ich hole vier Teller.');
});

test('pruefeSatz: Länge, Laute, Lob, verneinte Frage und „oder?“', () => {
  assert.deepEqual(pruefeSatz('Wie viele Teller brauchen wir?'), []);
  assert.equal(woerter('{Gast} kommt gleich, und wir sind dann fünf.'), 8);
  assert.deepEqual(pruefeSatz('Eins zwei drei vier fünf sechs sieben acht neun zehn elf.'), ['mehr als 10 Wörter']);
  assert.deepEqual(pruefeSatz('Eins. Zwei. Drei.'), ['mehr als 2 Sätze']);
  assert.deepEqual(pruefeSatz('Mhm, lecker.'), ['Laut: Mhm']);
  assert.deepEqual(pruefeSatz('Das war richtig.'), ['Lob als Urteil']);
  assert.deepEqual(pruefeSatz('Gut gemacht.'), ['Lob als Urteil']);
  assert.deepEqual(pruefeSatz('Hat der Hase keinen Teller?'), ['verneinte Frage']);
  assert.deepEqual(pruefeSatz('Ich habe keinen Teller.'), []);
  assert.deepEqual(pruefeSatz('Das sind drei, oder?'), ['„oder?“ am Ende']);
  assert.deepEqual(pruefeSatz('Aufrichtig gesagt, es reicht.'), []);
});

test('die Sätze des Ablaufs und des Probeskripts halten alle Regeln', () => {
  assert.deepEqual(pruefeSaetze(ALLGEMEIN), []);
  assert.deepEqual(pruefeSaetze(saetzeRahmen), []);
  assert.deepEqual(pruefeSaetze(saetzeSkript), []);
  assert.deepEqual(pruefeSaetze({ 'x.a': ['Hm, mal sehen.'], 'x.b': [] }).map((m) => m.schluessel), ['x.a', 'x.b']);
});

// ---------- Der Prüfer für Skripte

const mitInhalt = { rahmen, inhalt };
const enthaelt = (maengel, muster) => assert.ok(maengel.some((m) => muster.test(m)), `${muster} fehlt in: ${maengel.join(' | ') || 'keine Mängel'}`);

test('Prüfer: Das Probeskript und sein Rahmen bestehen', () => {
  assert.deepEqual(pruefeRahmen(rahmen), []);
  for (const probe of [{}, { schritt: 'P1.becher' }, { frei: true }, { mitFolge: true }]) assert.deepEqual(pruefeSkript(baueProbe(probe), mitInhalt), []);
});

test('Prüfer: nie zwei Stellen direkt hintereinander', () => {
  const s = baueProbe();
  s.lagen.mitte.splice(2, 0, { ...s.lagen.mitte[1], nr: 2.5 });
  enthaelt(pruefeSkript(s, mitInhalt), /zwei Stellen direkt hintereinander/);
});

test('Prüfer: Regeln für eine Zeile', () => {
  const mit = (aendere) => { const s = baueProbe(); aendere(s.lagen.mitte); return pruefeSkript(s, mitInhalt); };
  enthaelt(mit((z) => { z[0].sagt = 'Der Hase hat Hunger.'; }), /kein Schlüssel, sondern ein Satz/);
  enthaelt(mit((z) => { z[0].sagt = 'probe.gibtEsNicht'; }), /kein Satz für den Schlüssel probe.gibtEsNicht/);
  enthaelt(mit((z) => { delete z[0].reaktion; }), /die Reaktion fehlt/);
  enthaelt(mit((z) => { z[0].wer = 'hase und baer'; }), /nennt keine Figur/);
  enthaelt(mit((z) => { z[0].wer = 'ereignis'; }), /ein Ereignis spricht nicht/);
  enthaelt(mit((z) => { z[0].gleichzeitig = true; }), /unbekanntes Feld „gleichzeitig“/);
  enthaelt(mit((z) => { z[2].nr = 1; }), /die Nummern steigen nicht/);
  enthaelt(mit((z) => { z[0].danach = 'lage.x = 1'; }), /„danach“ ist keine Funktion/);
});

test('Prüfer: Regeln für eine Stelle', () => {
  const mit = (aendere, probe = {}) => { const s = baueProbe(probe); aendere(s.lagen.mitte[1], s); return pruefeSkript(s, mitInhalt); };
  for (const zweig of ['eule', 'a', 'b', 'c', 'd', 'e']) enthaelt(mit((z) => { delete z[zweig]; }), new RegExp(`der Zweig „${zweig}“ fehlt`));
  // Eine freie Handlung braucht nur a, d und e.
  assert.deepEqual(mit((z) => { delete z.b; delete z.c; }, { frei: true }), []);
  enthaelt(mit((z) => { z.stelle = 'P1.gibtEsNicht'; }), /steht nicht im Inhalt/);
  enthaelt(mit((z) => { delete z.frage; }), /„frage“ fehlt/);
  enthaelt(mit((z) => { delete z.gast; }), /„kannGast“ ohne „gast“/);
  enthaelt(mit((z) => { z.bitte = 'Wie viele Teller?'; }), /„bitte“ ist kein Schlüssel/);
  enthaelt(mit((z, s) => { s.saetze = { ...s.saetze, 'probe.holen.An': ['Wie viele Teller brauchen wir?'] }; }), /braucht zwei Formulierungen/);
  enthaelt(mit((z, s) => { delete s.folgen['P1.fehlen'].c; }, { mitFolge: true }), /Folgefrage P1.fehlen: der Zweig „c“ fehlt/);
  enthaelt(mit((z, s) => { s.saetze = { ...s.saetze, 'probe.jeder': ['Super, jeder hat einen Teller.'] }; }), /Satz probe.jeder: Lob als Urteil/);
});

test('Prüfer: Skript und Rahmen passen zusammen', () => {
  enthaelt(pruefeSkript({ ...baueProbe(), ersetzt: ['tisch'] }, mitInhalt), /Der Rahmen hat keinen Teil „tisch“/);
  enthaelt(pruefeSkript({ ...baueProbe(), ersetzt: ['tisch'] }, mitInhalt), /Die Lage „mitte“ gehört zu keinem ersetzten Teil/);
  enthaelt(pruefeSkript({ ...baueProbe(), ersetzt: ['mitte', 'abschied'] }, mitInhalt), /Für den Teil „abschied“ fehlt die Lage/);
  enthaelt(pruefeSkript({ ...baueProbe(), ersetzt: [] }, mitInhalt), /„ersetzt“ nennt keinen Teil/);
  enthaelt(pruefeSkript(baueProbe()), /Ohne Rahmen/);
  const mitStelle = { ...rahmen, teile: [...rahmen.teile, { id: 'extra', zeilen: [baueProbe().lagen.mitte[1]] }] };
  enthaelt(pruefeRahmen(mitStelle), /Der Rahmen hat keine Stelle/);
  enthaelt(pruefeRahmen({ teile: [] }), /keine Teile/);
  enthaelt(pruefeRahmen({ ...rahmen, teile: [...rahmen.teile, rahmen.teile[0]] }), /doppelt/);
});

// Paket Q3 des Neubaus: die Picknickwiese mit ihrem Rahmen und dem Vorhaben P1, gespielt auf der Attrappe.
// Jede Stelle läuft in jedem Zweig, und am Ende hat jeder Teller, Becher und Löffel (rahmen.ende und
// skript.ende werfen sonst).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { inhalt } from '../inhalt/index.js';
import * as L from '../js/lernstand.js';
import { spieleVorhaben } from '../js/skript/ablauf.js';
import { pruefeSkript, pruefeRahmen } from '../js/skript/pruefer.js';
import { pruefeSaetze, pruefeSatz } from '../js/skript/saetze.js';
import { findeLaute } from '../js/sprache.js';
import { GEBAUT, skript, rahmenVon, alleSkripte, alleRahmen } from '../js/stationen/index.js';
import { dreiKarten, aufzaehlung, anlassText } from '../js/stationen/gemeinsam.js';
import { attrappeQuer, lies, kann } from './hilfen.mjs';
// Die Texte unten sind die der mittleren Sprachgruppe.
const mittel = (s) => { s.profil.sprache = 'mittel'; return s; };

const P1 = inhalt.vorhaben.P1;
const GAESTE = ['hase', 'baer', 'igel'];
const LINKS = 'platz:ich:loeffel', RECHTS = 'platz:ich:rechts';
const zufallAus = (werte = []) => { const l = [...werte]; return () => (l.length ? l.shift() : 0.99); };
const kind = (id, frage, mehr = {}) => ({ id, wer: 'kind', frage, key: L.schluessel(frage.split('·')[0], inhalt.faehigkeit[frage.split('·')[0]].zahlenraeume.length ? 5 : null), art: 'neu', vormachen: false, fehlerDerEule: false, ...mehr });
const eule = (id) => ({ id, wer: 'eule', frage: inhalt.schritt[id].fragen[0], key: 'x', art: null });

async function besuch({ antworten = [], rollen = [], zufall = zufallAus(), stand, gaeste = GAESTE, raum = 5, tag } = {}) {
  const s = stand ?? mittel(L.leererStand('Mia', { alter: 5 }));
  const t = tag ?? { datum: '2026-12-01', gespielt: [], geuebt: {}, verlauf: [] };
  const b = attrappeQuer(antworten);
  const sk = skript('P1');
  let lage;
  const mitLage = { ...sk, ende: (l) => { lage = l; sk.ende(l); } };
  const r = await spieleVorhaben({
    inhalt, stand: s, tag: t, vorhaben: P1, rollen: { raum, schritte: rollen }, lauf: { gaeste, anlass: 0 },
    buehne: b, skript: mitLage, rahmen: rahmenVon('picknick'), jetzt: () => 1000, zufall,
  });
  assert.equal(r.ende, 'fertig');
  assert.equal(b.restAntworten(), 0, 'nicht alle Antworten wurden gebraucht');
  return { r, b, lage, stand: s, tag: t, saetze: b.gesprochen.map((g) => lies(g)).filter(Boolean) };
}
const wertung = (x) => x.r.ergebnisse.map((e) => [e.schritt, e.perspektive, e.r, e.art, e.folge]);
const gib = (art, n) => [...Array.from({ length: n }, () => ({ ding: art, ziel: 'eule', ort: null })), { weiter: true }];
const teller = (personen) => personen.map((p) => `platz:${p}`);
const AM_TISCH = [...GAESTE, 'ich', 'eule'];

// ---------- Skript-Prüfer und Sätze

test('P1 und der Rahmen der Wiese bestehen den Skript-Prüfer', () => {
  assert.ok(GEBAUT.has('P1'));
  for (const r of alleRahmen()) assert.deepEqual(pruefeRahmen(r), []);
  for (const s of alleSkripte()) assert.deepEqual(pruefeSkript(s, { rahmen: rahmenVon(inhalt.vorhaben[s.id].platz), inhalt }), []);
  assert.throws(() => skript('P9'), /kein Skript/);
  assert.throws(() => rahmenVon('mond'), /keinen Rahmen/);
});

test('jede saetze.js hält die Regeln: höchstens zehn Wörter, zwei Sätze, kein Laut, kein Lob, keine verneinte Frage', () => {
  const wurzel = new URL('../js/stationen/', import.meta.url);
  const dateien = readdirSync(wurzel, { recursive: true }).filter((d) => String(d).endsWith('saetze.js'));
  assert.ok(dateien.length >= 1);
  return Promise.all(dateien.map(async (d) => {
    const tabelle = (await import(new URL(String(d), wurzel))).default;
    assert.deepEqual(pruefeSaetze(tabelle), [], String(d));
  }));
});

test('kein fertiger Satz steht in einem Skript: Dort stehen nur Schlüssel', () => {
  const wurzel = new URL('../js/stationen/picknick/', import.meta.url);
  const teile = readdirSync(new URL('teile/', wurzel)).map((x) => `teile/${x}`);
  for (const d of [...readdirSync(wurzel).filter((x) => x.endsWith('.js') && !/^saetze(-alter)?\.js$/.test(x)), ...teile]) {
    const text = readFileSync(new URL(d, wurzel), 'utf8').replace(/\/\/.*$/gm, '').replace(/^.*throw new Error.*$/gm, '');
    const saetze = [...text.matchAll(/'([^'\n]*[a-zäöüß]{3,} [^'\n]*[.?!])'/g)].map((m) => m[1]).filter((t) => !t.includes('${'));
    assert.deepEqual(saetze, [], d);
    assert.ok(text.split('\n').length <= 600, `${d} ist zu lang`);
  }
});

test('gemeinsame Hilfen: Karten, Aufzählung, Anlass', () => {
  assert.deepEqual(dreiKarten(5), [4, 5, 6]);
  assert.deepEqual(dreiKarten(1), [1, 2, 3]);
  assert.equal(aufzaehlung(['hase', 'baer', 'igel']), 'der Hase, der Bär und der Igel');
  assert.equal(anlassText(P1.anlass[0], ['hase', 'baer']), 'Der Hase und der Bär haben Hunger. Alle brauchen einen Teller.');
  assert.equal(anlassText(P1.anlass[0], ['hase']), 'Der Hase hat Hunger. Alle brauchen einen Teller.');
  assert.equal(anlassText(P1.anlass[1], ['igel', 'hase']), 'Der Igel hat Geburtstag. Wir decken festlich.');
  assert.equal(anlassText(P1.anlass[0], []), 'Wir haben Hunger. Alle brauchen einen Teller.');
});

// ---------- Grundverlauf

test('Grundverlauf: Ohne jede Berührung läuft der Besuch von der Ankunft bis zum Abschied durch', async () => {
  const x = await besuch();
  assert.deepEqual(x.r.ergebnisse, []);
  assert.equal(x.saetze[0], 'Hallo, Mia.');
  assert.equal(x.saetze.at(-1), 'Tschüss, Mia. Bis zum nächsten Mal.');
  for (const erwartet of ['Hallo, Hase.', 'Der Hase, der Bär und der Igel haben Hunger. Alle brauchen einen Teller.', 'Zuerst decken wir den Tisch.', 'Ich hole die Teller.',
    'Ich nehme fünf Teller.', 'Jeder hat einen Teller.', 'Fünf Teller.', 'Ich hole die Becher.', 'Jetzt hat jeder einen Becher.', 'Der Löffel liegt links neben dem Teller.',
    'Jeder hat Teller, Becher und Löffel.', 'Jetzt gibt es Kekse.', 'Guten Appetit.', 'Das war lecker.', 'Das Geschirr räume ich später weg.']) {
    assert.ok(x.saetze.includes(erwartet), `fehlt: ${erwartet}\n${x.saetze.join(' | ')}`);
  }
  // Jeder hat Teller, Becher und Löffel, die Kekse sind gegessen, nichts kam aus dem Nichts.
  for (const p of AM_TISCH) {
    assert.deepEqual(x.b.liegtAuf(`platz:${p}`).map((d) => d.art).sort(), p === 'ich' ? ['becher', 'teller'] : ['becher', 'loeffel', 'teller'], p);
  }
  assert.deepEqual(x.b.liegtAuf(LINKS).map((d) => d.art), ['loeffel']);
  assert.deepEqual(x.b.vorrat, { teller: 3, becher: 3, loeffel: 3, keks: 85 });
  assert.equal(x.b.offen.dose, true);
  // Jede Figur spricht mit ihrer Stimme, und kein Satz enthält einen Laut.
  assert.deepEqual([...new Set(x.b.gesprochen.map((g) => g.figur))].sort(), ['eule', 'hase']);
  for (const t of x.saetze) assert.deepEqual(findeLaute(t), [], t);
});

test('Grundverlauf mit einem Gast im Zahlenraum 3 und mit einem Gast, der später kommt', async () => {
  const klein = await besuch({ gaeste: ['fuchs', 'igel', 'hase'], raum: 3 });
  assert.deepEqual(klein.lage.da, ['fuchs', 'ich', 'eule']);
  assert.ok(klein.saetze.includes('Ich nehme drei Teller.'));
  assert.ok(klein.saetze.includes('Der Fuchs hat Hunger. Alle brauchen einen Teller.'));
  const spaeter = await besuch({ rollen: [eule('P1.klingel')] });
  assert.deepEqual(spaeter.lage.da, ['hase', 'baer', 'igel', 'ich', 'eule']);
  for (const erwartet of ['Ich nehme vier Teller.', 'Da kommt der Igel.', 'Hallo. Darf ich mitessen?', 'Ja, gern. Setz dich.', 'Wir waren vier.', 'Jetzt sind wir fünf.', 'Hier, Igel.', 'Danke.']) {
    assert.ok(spaeter.saetze.includes(erwartet), `fehlt: ${erwartet}\n${spaeter.saetze.join(' | ')}`);
  }
  assert.ok(!spaeter.saetze.includes('Hallo, Igel.'));
  assert.deepEqual(spaeter.b.liegtAuf('platz:igel').map((d) => d.art).sort(), ['becher', 'loeffel', 'teller']);
});

test('ein anderes Vorhaben als P1: Der Tisch ist schon gedeckt, die Kurzform sagt es', async () => {
  const b = attrappeQuer([]);
  const anderes = { id: 'P2a', ersetzt: ['kekse'], saetze: skript('P1').saetze, lagen: { kekse: rahmenVon('picknick').teile.find((t) => t.id === 'kekse').zeilen } };
  const r = await spieleVorhaben({
    inhalt, stand: mittel(L.leererStand('Mia', { alter: 5 })), tag: { datum: 'x', gespielt: [], geuebt: {}, verlauf: [] }, vorhaben: P1,
    rollen: { raum: 5, schritte: [] }, lauf: { gaeste: GAESTE, anlass: 1 }, buehne: b, skript: anderes, rahmen: rahmenVon('picknick'), zufall: () => 0.99,
  });
  assert.equal(r.ende, 'fertig');
  const s = b.gesprochen.map((g) => g.text);
  assert.ok(s.includes('Der Tisch ist schon gedeckt.'));
  assert.ok(!s.includes('Zuerst decken wir den Tisch.'));
  assert.equal(b.liegtAuf('platz:baer').length, 3);
});

// ---------- P1.holen

test('P1.holen als Karten (Z6 Vo): passend, unpassend mit Nachfrage, auch die unpassend, Stille, daneben', async () => {
  const rollen = [kind('P1.holen', 'Z6·Vo')];
  const a = await besuch({ rollen, antworten: [5] });
  assert.deepEqual(wertung(a), [['P1.holen', 'Vo', 1, undefined, false]]);
  assert.ok(a.saetze.includes('Mia, wie viele Teller brauchen wir?'));
  assert.deepEqual(a.b.rufe('karten')[0][0], [4, 5, 6]);
  const wenig = await besuch({ rollen, antworten: [4, 5] });
  assert.deepEqual(wertung(wenig), [['P1.holen', 'Vo', 0, 'k', false]]);
  assert.ok(wenig.saetze.includes('Vier Teller.') && wenig.saetze.includes('Ich habe keinen Teller.') && wenig.saetze.includes('Ein Teller.'), wenig.saetze.join(' | '));
  const viel = await besuch({ rollen, antworten: [6, 5] });
  assert.deepEqual(wertung(viel), [['P1.holen', 'Vo', 0, 'k', false]]);
  assert.ok(viel.saetze.includes('Ein Teller ist übrig. Ich bringe ihn zurück.'));
  const c = await besuch({ rollen, antworten: [4, 6] });
  assert.deepEqual(wertung(c), [['P1.holen', 'Vo', 0, 'h', false]]);
  assert.ok(c.saetze.includes('Wir sind fünf.'));
  const d = await besuch({ rollen, antworten: [] });
  assert.deepEqual(wertung(d), []);
  assert.ok(d.saetze.includes('Ich zähle mal.'));
  const e = await besuch({ rollen, antworten: [{ daneben: true }, { figur: 'baer' }, 5] });
  assert.deepEqual(wertung(e), [['P1.holen', 'Vo', 1, undefined, false]]);
  const hilfe = await besuch({ rollen, antworten: [{ figur: 'eule' }, { figur: 'eule' }] });
  assert.deepEqual(wertung(hilfe), []);
});

test('P1.holen: Fehlen Teller und erreicht der Spieler die Folgefrage, lautet die Nachfrage „Wie viele fehlen noch?“', async () => {
  const mitFolge = () => { const s = mittel(L.leererStand('Mia', { alter: 5 })); L.eintrag(s, 'Z15@5').gemeistert = true; return kann(s, 'Z15@5'); };
  const rollen = [kind('P1.holen', 'Z6·Vo')];
  const a = await besuch({ rollen, antworten: [4, 1], stand: mitFolge() });
  assert.deepEqual(wertung(a), [['P1.holen', 'Vo', 0, undefined, false], ['P1.fehlen', 'An', 1, undefined, true]]);
  assert.ok(a.saetze.includes('Mia, wie viele Teller fehlen noch?'));
  assert.deepEqual(a.b.rufe('karten')[1][0], [1, 2, 3]);
  const b = await besuch({ rollen, antworten: [4, 3], stand: mitFolge() });
  assert.deepEqual(wertung(b), [['P1.holen', 'Vo', 0, undefined, false], ['P1.fehlen', 'An', 0, undefined, true]]);
  assert.ok(b.saetze.includes('Zwei Teller sind übrig. Ich bringe sie zurück.'));
  const d = await besuch({ rollen, antworten: [4], stand: mitFolge() });
  assert.deepEqual(wertung(d), [['P1.holen', 'Vo', 0, undefined, false]]);
  // Sind Teller übrig, fehlt nichts: Dann fragt die Eule dieselbe Frage noch einmal.
  const viel = await besuch({ rollen, antworten: [6, 5], stand: mitFolge() });
  assert.deepEqual(wertung(viel), [['P1.holen', 'Vo', 0, 'k', false]]);
});

test('P1.holen als Geben (Z5 An): Der Spieler gibt der Eule die Teller, sie verteilt, was sie bekommt', async () => {
  const rollen = [kind('P1.holen', 'Z5·An')];
  const a = await besuch({ rollen, antworten: gib('teller', 5) });
  assert.deepEqual(wertung(a), [['P1.holen', 'An', 1, undefined, false]]);
  assert.ok(a.saetze.includes('Mia, gib mir für jeden einen Teller.'));
  // Weiter gibt es erst nach dem ersten Zug.
  assert.deepEqual(a.b.rufe('ziehe').map((r) => r[2].weiter).slice(0, 2), [false, true]);
  const wenig = await besuch({ rollen, antworten: [...gib('teller', 3), ...gib('teller', 2)] });
  assert.deepEqual(wertung(wenig), [['P1.holen', 'An', 0, 'k', false]]);
  assert.ok(wenig.saetze.includes('Mia, du hast keinen Teller.'));
  const wenigC = await besuch({ rollen, antworten: [...gib('teller', 4), ...gib('teller', 2)] });
  assert.deepEqual(wertung(wenigC), [['P1.holen', 'An', 0, 'h', false]]);
  // Zu viele: Der Tisch stimmt schon, es gibt keine Nachfrage.
  const viel = await besuch({ rollen, antworten: gib('teller', 6) });
  assert.deepEqual(wertung(viel), [['P1.holen', 'An', 0, 'h', false]]);
  assert.equal(viel.b.rufe('ziehe').length, 7);
  assert.ok(viel.saetze.includes('Ein Teller ist übrig. Ich bringe ihn zurück.'));
  const d = await besuch({ rollen, antworten: [] });
  assert.deepEqual(wertung(d), []);
});

test('P1.holen: Vormachen deckt für Spieler und Eule, danach geht es um die Gäste; ein Gast kann gefragt werden', async () => {
  const vor = await besuch({ rollen: [kind('P1.holen', 'Z6·Vo', { vormachen: true })], antworten: [3] });
  assert.deepEqual(wertung(vor), [['P1.holen', 'Vo', 1, undefined, false]]);
  const i = vor.saetze.indexOf('Einen für dich und einen für mich.');
  assert.deepEqual(vor.saetze.slice(i, i + 3), ['Einen für dich und einen für mich.', 'Jetzt du.', 'Mia, wie viele Teller brauchen wir noch?']);
  assert.deepEqual(vor.b.rufe('karten')[0][0], [2, 3, 4]);
  const geben = await besuch({ rollen: [kind('P1.holen', 'Z5·An', { vormachen: true })], antworten: gib('teller', 3) });
  assert.ok(geben.saetze.includes('Mia, gib mir für jeden Gast einen Teller.'));
  assert.deepEqual(wertung(geben), [['P1.holen', 'An', 1, undefined, false]]);
  // Zufall: Gast fragen, welcher, wie lange er denkt, ob er irrt.
  const gast = await besuch({ rollen: [eule('P1.holen')], zufall: zufallAus([0.9, 0.9, 0.1, 0, 0.5, 0.1]) });
  assert.ok(gast.saetze.includes('Hase, wie viele Teller brauchen wir?'));
  assert.ok(gast.saetze.includes('Vier Teller.') && gast.saetze.includes('Wir sind fünf.'));
  assert.deepEqual(wertung(gast), []);
  const gastGut = await besuch({ rollen: [eule('P1.holen')], zufall: zufallAus([0.9, 0.9, 0.1, 0, 0.5, 0.9]) });
  assert.equal(gastGut.b.gesprochen.filter((g) => g.figur === 'hase' && g.text === 'Fünf Teller.').length, 1);
});

// ---------- P1.teller

test('P1.teller (Z4 Ma): jeden Teller einmal antippen, die Eule zählt mit', async () => {
  const rollen = [kind('P1.teller', 'Z4·Ma')];
  const a = await besuch({ rollen, antworten: teller(AM_TISCH) });
  assert.deepEqual(wertung(a), [['P1.teller', 'Ma', 1, undefined, false]]);
  const i = a.saetze.indexOf('Mia, zähl die Teller. Tipp jeden einmal an.');
  assert.deepEqual(a.saetze.slice(i + 1, i + 7), ['Eins.', 'Zwei.', 'Drei.', 'Vier.', 'Fünf.', 'Fünf Teller.']);
  // Einen doppelt angetippt: Das zählen wir noch einmal.
  const doppelt = await besuch({ rollen, antworten: [...teller(['hase', 'hase', 'baer', 'igel', 'ich', 'eule']), ...teller(AM_TISCH)] });
  assert.deepEqual(wertung(doppelt), [['P1.teller', 'Ma', 0, 'k', false]]);
  assert.ok(doppelt.saetze.includes('Den hatten wir schon.') && doppelt.saetze.includes('Das zählen wir noch einmal.'));
  // Mittendrin aufgehört, und beim zweiten Mal wieder.
  const halb = await besuch({ rollen, antworten: teller(['hase', 'baer']) });
  assert.deepEqual(wertung(halb), [['P1.teller', 'Ma', 0, 'h', false]]);
  const d = await besuch({ rollen, antworten: [] });
  assert.deepEqual(wertung(d), []);
  const e = await besuch({ rollen, antworten: [{ daneben: true }, ...teller(AM_TISCH)] });
  assert.deepEqual(wertung(e), [['P1.teller', 'Ma', 1, undefined, false]]);
});

// ---------- P1.becher

test('P1.becher als Karten (Z8 An) und als Geben (Z8 Ma)', async () => {
  const karten = [kind('P1.becher', 'Z8·An')];
  assert.deepEqual(wertung(await besuch({ rollen: karten, antworten: [5] })), [['P1.becher', 'An', 1, undefined, false]]);
  const wenig = await besuch({ rollen: karten, antworten: [4, 5] });
  assert.deepEqual(wertung(wenig), [['P1.becher', 'An', 0, 'k', false]]);
  assert.ok(wenig.saetze.includes('Ich habe keinen Becher.'));
  assert.deepEqual(wertung(await besuch({ rollen: karten, antworten: [6, 4] })), [['P1.becher', 'An', 0, 'h', false]]);
  assert.deepEqual(wertung(await besuch({ rollen: karten, antworten: [] })), []);
  const geben = [kind('P1.becher', 'Z8·Ma')];
  const a = await besuch({ rollen: geben, antworten: gib('becher', 5) });
  assert.deepEqual(wertung(a), [['P1.becher', 'Ma', 1, undefined, false]]);
  assert.ok(a.saetze.includes('Mia, gib mir für jeden Teller einen Becher.'));
  assert.deepEqual(wertung(await besuch({ rollen: geben, antworten: [...gib('becher', 2), ...gib('becher', 3)] })), [['P1.becher', 'Ma', 0, 'k', false]]);
  assert.deepEqual(wertung(await besuch({ rollen: geben, antworten: gib('becher', 6) })), [['P1.becher', 'Ma', 0, 'h', false]]);
});

test('P1.becher als Prüfen (Z8 Pr): Die Eule nennt eine Zahl, die in der Hälfte der Fälle stimmt', async () => {
  const stimmt = [kind('P1.becher', 'Z8·Pr')], fehler = [kind('P1.becher', 'Z8·Pr', { fehlerDerEule: true })];
  const ja = await besuch({ rollen: stimmt, antworten: [true] });
  assert.deepEqual(wertung(ja), [['P1.becher', 'Pr', 1, undefined, false]]);
  assert.ok(ja.saetze.includes('Mia, ich nehme fünf Becher. Reicht das genau?'));
  const nein = await besuch({ rollen: stimmt, antworten: [false] });
  assert.deepEqual(wertung(nein), [['P1.becher', 'Pr', 0, 'h', false]]);
  assert.ok(nein.saetze.includes('Ich zähle nach.') && nein.saetze.includes('Wir sind fünf.'));
  const erkannt = await besuch({ rollen: fehler, antworten: [false] });
  assert.deepEqual(wertung(erkannt), [['P1.becher', 'Pr', 1, undefined, false]]);
  assert.ok(erkannt.saetze.includes('Mia, ich nehme vier Becher. Reicht das genau?') && erkannt.saetze.includes('Dann nehme ich noch einen.'));
  const uebersehen = await besuch({ rollen: fehler, antworten: [true] });
  assert.deepEqual(wertung(uebersehen), [['P1.becher', 'Pr', 0, 'h', false]]);
  assert.ok(uebersehen.saetze.includes('Ich habe keinen Becher.'));
  assert.deepEqual(wertung(await besuch({ rollen: fehler, antworten: [] })), []);
  // Ein Gast macht die Behauptung, der Spieler prüft. Zufall: zweimal Satzwahl, kein Gast bei den Tellern, unter 0,5, dann welcher Gast.
  const gast = await besuch({ rollen: fehler, antworten: [false], zufall: zufallAus([0.9, 0.9, 0.9, 0.2, 0.5]) });
  assert.deepEqual(wertung(gast), [['P1.becher', 'Pr', 1, undefined, false]]);
  assert.equal(gast.b.gesprochen.filter((g) => g.figur === 'baer' && g.text === 'Vier Becher.').length, 1);
  assert.ok(gast.saetze.includes('Mia, stimmt das?'));
});

// ---------- P1.klingel

test('P1.klingel (Z9 An): Noch jemand kommt. Wie viele sind wir jetzt?', async () => {
  const rollen = [kind('P1.klingel', 'Z9·An')];
  const a = await besuch({ rollen, antworten: [5] });
  assert.deepEqual(wertung(a), [['P1.klingel', 'An', 1, undefined, false]]);
  assert.ok(a.saetze.includes('Mia, wie viele sind wir jetzt?') && a.saetze.includes('Dann hole ich einen Teller dazu.'));
  assert.deepEqual(a.b.rufe('karten')[0][0], [4, 5, 6]);
  const gleich = await besuch({ rollen, antworten: [4, 5] });
  assert.deepEqual(wertung(gleich), [['P1.klingel', 'An', 0, 'k', false]]);
  assert.ok(gleich.saetze.includes('Dann hole ich keinen Teller dazu.') && gleich.saetze.includes('Ich habe keinen Teller.'));
  assert.equal(gleich.b.gesprochen.find((g) => g.text === 'Ich habe keinen Teller.').figur, 'igel');
  const viel = await besuch({ rollen, antworten: [6, 4] });
  assert.deepEqual(wertung(viel), [['P1.klingel', 'An', 0, 'h', false]]);
  assert.ok(viel.saetze.includes('Dann hole ich zwei Teller dazu.') && viel.saetze.includes('Ein Teller ist übrig. Ich bringe ihn zurück.'));
  assert.deepEqual(wertung(await besuch({ rollen, antworten: [] })), []);
  assert.deepEqual(wertung(await besuch({ rollen, antworten: [{ figur: 'igel' }, 5] })), [['P1.klingel', 'An', 1, undefined, false]]);
});

// ---------- P1.loeffel

test('P1.loeffel (R3): legen (Ma), zeigen (Er) und prüfen (Pr), der Löffel liegt am Ende immer links', async () => {
  const zug = (ziel) => ({ ding: 'loeffel', ziel, ort: null });
  const ma = [kind('P1.loeffel', 'R3·Ma')];
  const a = await besuch({ rollen: ma, antworten: [zug(LINKS)] });
  assert.deepEqual(wertung(a), [['P1.loeffel', 'Ma', 1, undefined, false]]);
  assert.ok(a.saetze.includes('Mia, leg deinen Löffel links neben deinen Teller.'));
  const rechts = await besuch({ rollen: ma, antworten: [zug(RECHTS)] });
  assert.deepEqual(wertung(rechts), [['P1.loeffel', 'Ma', 0, 'h', false]]);
  assert.ok(rechts.saetze.includes('Bei den anderen liegt er auf der anderen Seite.') && rechts.saetze.includes('Hier ist links.'));
  assert.deepEqual(rechts.b.liegtAuf(LINKS).map((d) => d.art), ['loeffel']);
  assert.deepEqual(wertung(await besuch({ rollen: ma, antworten: [] })), []);
  assert.deepEqual(wertung(await besuch({ rollen: ma, antworten: [{ figur: 'eule' }, { figur: 'eule' }] })), []);
  const er = [kind('P1.loeffel', 'R3·Er')];
  assert.deepEqual(wertung(await besuch({ rollen: er, antworten: [LINKS] })), [['P1.loeffel', 'Er', 1, undefined, false]]);
  assert.deepEqual(wertung(await besuch({ rollen: er, antworten: [RECHTS] })), [['P1.loeffel', 'Er', 0, 'h', false]]);
  assert.deepEqual(wertung(await besuch({ rollen: er, antworten: [{ daneben: true }, LINKS] })), [['P1.loeffel', 'Er', 1, undefined, false]]);
  const pr = [kind('P1.loeffel', 'R3·Pr')], prFehler = [kind('P1.loeffel', 'R3·Pr', { fehlerDerEule: true })];
  assert.deepEqual(wertung(await besuch({ rollen: pr, antworten: [true] })), [['P1.loeffel', 'Pr', 1, undefined, false]]);
  const zweifel = await besuch({ rollen: pr, antworten: [false] });
  assert.deepEqual(wertung(zweifel), [['P1.loeffel', 'Pr', 0, 'h', false]]);
  assert.ok(zweifel.saetze.includes('Ich schaue noch einmal.') && zweifel.saetze.includes('Der Löffel liegt links.'));
  const erkannt = await besuch({ rollen: prFehler, antworten: [false] });
  assert.deepEqual(wertung(erkannt), [['P1.loeffel', 'Pr', 1, undefined, false]]);
  assert.ok(erkannt.saetze.includes('Das ist rechts. Ich lege ihn nach links.'));
  assert.deepEqual(wertung(await besuch({ rollen: prFehler, antworten: [true] })), [['P1.loeffel', 'Pr', 0, 'h', false]]);
  assert.deepEqual(wertung(await besuch({ rollen: prFehler, antworten: [] })), []);
});

// ---------- Mehrere Stellen in einem Besuch

test('drei Schritte des Spielers in einem Besuch, im Zahlenraum 3 und 5, mit jedem Zufall stimmig', async () => {
  const rollen = [kind('P1.holen', 'Z5·An'), kind('P1.becher', 'Z8·Pr', { fehlerDerEule: true }), kind('P1.loeffel', 'R3·Er'), eule('P1.klingel')];
  const x = await besuch({ rollen, antworten: [...gib('teller', 4), false, LINKS] });
  assert.deepEqual(wertung(x).map((w) => w.slice(0, 3)), [['P1.holen', 'An', 1], ['P1.becher', 'Pr', 1], ['P1.loeffel', 'Er', 1]]);
  // Mit beliebigem Zufall (Gäste werden gefragt, irren, behaupten) und beliebigen Antworten bleibt der Tisch stimmig.
  let saat = 5;
  const zufall = () => { saat = (saat * 16807) % 2147483647; return saat / 2147483647; };
  const aus = (liste) => liste[Math.floor(zufall() * liste.length)];
  // Eine Antwort, wie sie die Bühne liefern kann: passend zur Eingabe, oder Stille, daneben, eine Figur.
  const irgendwas = (m, a) => {
    if (zufall() < 0.25) return aus([null, { daneben: true }, { figur: 'eule' }, { figur: 'hase' }]);
    if (m === 'karten') return aus(a[0]);
    if (m === 'daumen') return zufall() < 0.5;
    if (m === 'tippe') return aus(a[0]);
    if (a[2]?.weiter && zufall() < 0.3) return { weiter: true };
    return a[0].length ? { ding: a[0][0].art, ziel: aus(a[1]), ort: null } : { weiter: true };
  };
  for (let lauf = 0; lauf < 150; lauf += 1) {
    const schritte = P1.schritte.filter((s) => !s.nurFolge).map((s) => {
      const frage = s.fragen[Math.floor(zufall() * s.fragen.length)];
      return zufall() < 0.6 ? kind(s.id, frage, { vormachen: zufall() < 0.3, fehlerDerEule: zufall() < 0.5 }) : eule(s.id);
    });
    const stand = mittel(L.leererStand('Mia', { alter: 5 }));
    if (zufall() < 0.5) { L.eintrag(stand, `Z15@${lauf % 2 ? 5 : 3}`).gemeistert = true; kann(stand, `Z15@${lauf % 2 ? 5 : 3}`); }
    const b = attrappeQuer(Array.from({ length: 60 }, () => irgendwas));
    const r = await spieleVorhaben({
      inhalt, stand, tag: { datum: 'x', gespielt: [], geuebt: {}, verlauf: [] }, vorhaben: P1, rollen: { raum: lauf % 2 ? 5 : 3, schritte },
      lauf: { gaeste: GAESTE, anlass: lauf % 2 }, buehne: b, skript: skript('P1'), rahmen: rahmenVon('picknick'), zufall,
    });
    assert.equal(r.ende, 'fertig');
    for (const g of b.gesprochen) assert.deepEqual(pruefeSatz(g.text.replace(/^Mia, /, '')).filter((m) => !m.startsWith('mehr als')), [], g.text);
  }
});

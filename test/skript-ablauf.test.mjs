// Paket Q2 des Neubaus (docs/architektur.md): der Ablauf eines Besuchs ohne Bild. Gespielt
// wird das Probeskript aus test/probe/skript.mjs auf der Attrappe der Bühne.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { inhalt } from '../inhalt/index.js';
import * as L from '../js/lernstand.js';
import { spieleVorhaben, Regelbruch, lagenFuer, alleZeilen } from '../js/skript/ablauf.js';
import { GAST_DENKT } from '../js/skript/besetzung.js';
import { attrappeQuer, lies, kann } from './hilfen.mjs';
import { rahmen, baueProbe } from './probe/skript.mjs';

const GAESTE = ['hase', 'baer', 'igel'];
const P1 = inhalt.vorhaben.P1;
const key = (id, raum = 5) => L.schluessel(id, raum);
const kind = (id, frage, mehr = {}) => ({ id, wer: 'kind', frage, key: key(frage.split('·')[0]), art: 'neu', vormachen: false, fehlerDerEule: false, ...mehr });
const eule = (id, frage) => ({ id, wer: 'eule', frage, key: key(frage.split('·')[0]), art: null, vormachen: false, fehlerDerEule: false });
// Zufall aus einer Liste, danach immer 0,99: Dann wird kein Gast gefragt.
const zufallAus = (werte = []) => { const l = [...werte]; return () => (l.length ? l.shift() : 0.99); };

function besuch({ antworten = [], rolle = kind('P1.holen', 'Z5·An'), zufall = zufallAus(), probe = {}, stand, tag, skript, eigenerRahmen, streng } = {}) {
  const s = stand ?? L.leererStand('Mia', { alter: 5 });
  const t = tag ?? { datum: '2026-12-01', gespielt: [], geuebt: {}, verlauf: [] };
  const b = attrappeQuer(antworten);
  let gesichert = 0;
  const eingaben = {
    inhalt, stand: s, tag: t, vorhaben: P1, rollen: { raum: 5, schritte: rolle ? [rolle] : [] }, lauf: { gaeste: GAESTE, anlass: 0 },
    buehne: b, skript: skript ?? baueProbe(probe), rahmen: eigenerRahmen ?? rahmen, sichere: () => { gesichert += 1; }, jetzt: () => 1000, zufall, streng,
  };
  return { b, stand: s, tag: t, eingaben, gesichert: () => gesichert, spiele: () => spieleVorhaben(eingaben) };
}
const saetze = (b) => b.gesprochen.map((g) => lies(g)).filter(Boolean);
const lageVon = (b) => b.protokoll; // nur zur Klarheit: Die Lage steckt im Skript, nicht in der Bühne

// ---------- Rückgabeform und Grundverlauf

test('ohne Berührung läuft der Besuch ganz durch, die Eule macht alles selbst', async () => {
  const x = besuch({ rolle: eule('P1.holen', 'Z5·An') });
  const r = await x.spiele();
  assert.deepEqual(r, { ende: 'fertig', ergebnisse: [] });
  assert.deepEqual(saetze(x.b), ['Hallo, Mia.', 'Der Hase hat Hunger.', 'Ich hole drei Teller.', 'Jeder hat einen Teller.', 'Danke.', 'Bis bald, Mia.']);
  assert.deepEqual(x.tag.gespielt, ['P1']);
  assert.ok(x.gesichert() >= 1);
  assert.equal(x.stand.profil.gezeigt.schritte['P1.holen'], 1);
  assert.equal(x.b.restAntworten(), 0);
  assert.ok(lageVon(x.b).length > 0);
});

test('die Zeilen kommen in der Reihenfolge des Rahmens, das Vorhaben ersetzt seine Lage', () => {
  const skript = baueProbe();
  assert.deepEqual(alleZeilen(rahmen, skript).map((z) => `${z.lage}:${z.zeile.nr}`), ['ankunft:1', 'mitte:1', 'mitte:2', 'mitte:3', 'mitte:4', 'abschied:1']);
  assert.deepEqual(lagenFuer({ id: 'tisch' }, { ersetzt: ['tisch'], lagen: { 'tisch.holen': [1], kekse: [2], 'tisch.becher': [3] } }).map(([k]) => k), ['tisch.holen', 'tisch.becher']);
  const ohne = { ...skript, ersetzt: [] };
  assert.deepEqual(alleZeilen(rahmen, ohne).map((z) => `${z.lage}:${z.zeile.nr}`), ['ankunft:1', 'mitte:1', 'abschied:1']);
});

test('eine Zeile läuft als tu, sagt, reaktion, danach; jede Figur spricht mit ihrer Stimme', async () => {
  const x = besuch({ rolle: eule('P1.holen', 'Z5·An') });
  await x.spiele();
  const m = x.b.protokoll.map((p) => p.m);
  const hunger = x.b.protokoll.findIndex((p) => p.m === 'sag' && p.a[0] === 'Der Hase hat Hunger.');
  assert.deepEqual(m.slice(hunger - 1, hunger + 2), ['schaue', 'sag', 'geste']);
  const danke = x.b.gesprochen.find((g) => g.text === 'Danke.');
  assert.equal(danke.figur, 'hase');
  assert.notEqual(danke.pitch, x.b.gesprochen[0].pitch);
});

// ---------- Die fünf Zweige und die Wertung

test('Zweig a: passend geantwortet, gewertet mit r 1', async () => {
  const x = besuch({ antworten: [3] });
  const r = await x.spiele();
  assert.deepEqual(r.ergebnisse, [{ schritt: 'P1.holen', key: 'Z5@5', perspektive: 'An', r: 1, art: undefined, folge: false }]);
  assert.ok(saetze(x.b).includes('Mia, wie viele Teller brauchen wir?'));
  assert.deepEqual(x.b.rufe('karten')[0][0], [2, 3, 4]);
  assert.deepEqual(x.stand.stand['Z5@5'].perspektiven.An.map((a) => a.r), [1]);
  assert.deepEqual(x.tag.verlauf.map((v) => [v.key, v.richtig]), [['Z5@5', true]]);
  assert.equal(x.tag.geuebt.Z5, 'P1');
});

test('Zweig b: unpassend, die Folge ist zu sehen, dann genau eine Nachfrage; gelingt sie, ist die Art k', async () => {
  const x = besuch({ antworten: [2, 3] });
  const r = await x.spiele();
  assert.deepEqual(r.ergebnisse, [{ schritt: 'P1.holen', key: 'Z5@5', perspektive: 'An', r: 0, art: 'k', folge: false }]);
  const s = saetze(x.b);
  const erste = s.indexOf('Mia, wie viele Teller brauchen wir?');
  assert.equal(s[erste + 1], 'Ich habe keinen Teller.');
  // Die Nachfrage kommt in anderen Worten und wieder mit dem Namen, die gewählte Karte ist weg.
  assert.ok(['Mia, wie viele Teller hole ich?', 'Mia, sag mir, wie viele Teller wir brauchen.'].includes(s[erste + 2]), s[erste + 2]);
  assert.deepEqual(x.b.rufe('karten').map((a) => a[0]), [[2, 3, 4], [3, 4]]);
  assert.equal(x.stand.stand['Z5@5'].perspektiven.An.length, 1);
});

test('Zweig c: auch die Nachfrage unpassend, die Eule zählt laut und macht den Rest, Art h', async () => {
  const x = besuch({ antworten: [4, 4] });
  let lage;
  const skript = x.eingaben.skript;
  skript.ende = (l) => { lage = l; };
  const r = await x.spiele();
  assert.deepEqual(r.ergebnisse.map((e) => [e.r, e.art]), [[0, 'h']]);
  assert.deepEqual(lage.spur, ['b', 'c']);
  assert.equal(lage.teller, 3);
  assert.equal(x.b.rufe('zaehleLaut').length, 1);
});

test('Zweig d: nichts getan, die Eule macht es selbst, keine Wertung', async () => {
  const x = besuch({ antworten: [] });
  const r = await x.spiele();
  assert.deepEqual(r, { ende: 'fertig', ergebnisse: [] });
  assert.ok(saetze(x.b).includes('Ich zähle mal.'));
  assert.equal(x.tag.ohneAntwort, 1);
  assert.equal(x.stand.stand['Z5@5'], undefined);
});

test('Zweig e: daneben getippt oder eine Figur angetippt, die Bitte kommt einmal in anderen Worten, die Stelle bleibt offen', async () => {
  const x = besuch({ antworten: [{ daneben: true }, { figur: 'baer' }, 3] });
  const r = await x.spiele();
  assert.deepEqual(r.ergebnisse.map((e) => [e.r, e.art]), [[1, undefined]]);
  const bitten = saetze(x.b).filter((t) => t.startsWith('Mia, '));
  assert.equal(bitten.length, 2);
  assert.notEqual(bitten[0], bitten[1]);
  assert.equal(x.b.rufe('karten').length, 3);
  assert.deepEqual(x.b.rufe('schaue').filter((a) => a[1] === 'dino').map((a) => a[0]), ['eule', 'eule', 'baer']);
});

test('die Eule zweimal angetippt: Sie wiederholt die Bitte, dann zählt sie laut vor, ohne Wertung', async () => {
  const x = besuch({ antworten: [{ figur: 'eule' }, { figur: 'eule' }] });
  const r = await x.spiele();
  assert.deepEqual(r.ergebnisse, []);
  assert.equal(saetze(x.b).filter((t) => t.startsWith('Mia, ')).length, 2);
  assert.equal(x.b.rufe('zaehleLaut').length, 1);
  assert.equal(x.tag.ohneAntwort, 0);
});

test('nach jedem Zweig ist die Lage stimmig', async () => {
  for (const antworten of [[3], [2, 3], [2, 2], [4, 4], [], [{ daneben: true }, 2, { figur: 'eule' }, { figur: 'eule' }], [2]]) {
    const x = besuch({ antworten });
    await x.spiele(); // rahmen.ende wirft, wenn Teller fehlen oder übrig sind
  }
});

// ---------- Die Nachfrage als Folgefrage

test('hat der Schritt eine erreichbare Folge, ist sie die Nachfrage und wird für ihre eigene Fähigkeit gewertet', async () => {
  const stand = L.leererStand('Mia', { alter: 5 });
  L.eintrag(stand, 'Z15@5').gemeistert = true;
  kann(stand, 'Z15@5');
  const x = besuch({ antworten: [2, 1], probe: { mitFolge: true }, stand });
  const r = await x.spiele();
  assert.deepEqual(r.ergebnisse, [
    { schritt: 'P1.holen', key: 'Z5@5', perspektive: 'An', r: 0, art: undefined, folge: false },
    { schritt: 'P1.fehlen', key: 'Z15@5', perspektive: 'An', r: 1, art: undefined, folge: true },
  ]);
  assert.ok(saetze(x.b).includes('Mia, wie viele Teller fehlen noch?'));
  assert.deepEqual(x.tag.verlauf.map((v) => v.folge), [false, true]);
});

test('die Folgefrage entfällt, wenn nichts fehlt oder ihre Fähigkeit nicht erreichbar ist', async () => {
  const stand = L.leererStand('Mia', { alter: 5 });
  L.eintrag(stand, 'Z15@5').gemeistert = true;
  kann(stand, 'Z15@5');
  const zuViele = besuch({ antworten: [4, 3], probe: { mitFolge: true }, stand });
  assert.deepEqual((await zuViele.spiele()).ergebnisse.map((e) => [e.schritt, e.art]), [['P1.holen', 'k']]);
  const nichtErreichbar = besuch({ antworten: [2, 3], probe: { mitFolge: true } });
  assert.deepEqual((await nichtErreichbar.spiele()).ergebnisse.map((e) => [e.schritt, e.art]), [['P1.holen', 'k']]);
});

test('auch die Folgefrage unpassend: Die Eule macht den Rest, beide Antworten zählen', async () => {
  const stand = L.leererStand('Mia', { alter: 5 });
  L.eintrag(stand, 'Z15@5').gemeistert = true;
  kann(stand, 'Z15@5');
  const x = besuch({ antworten: [2, 3], probe: { mitFolge: true }, stand });
  const r = await x.spiele();
  assert.deepEqual(r.ergebnisse.map((e) => [e.schritt, e.r, e.folge]), [['P1.holen', 0, false], ['P1.fehlen', 0, true]]);
});

// ---------- Die Besetzung im Spiel

test('gast: Die Eule fragt einen Gast beim Namen, er denkt nach, irrt er, zeigt die Szene die Folge; keine Wertung', async () => {
  // Zufall: Gast fragen (unter 0,35), welcher Gast, wie lange er denkt, ob er irrt (unter einem Drittel).
  const x = besuch({ rolle: eule('P1.holen', 'Z5·An'), zufall: zufallAus([0.1, 0.5, 0.5, 0.1]) });
  let lage;
  x.eingaben.skript.ende = (l) => { lage = l; };
  const r = await x.spiele();
  assert.deepEqual(r.ergebnisse, []);
  assert.ok(saetze(x.b).includes('Bär, wie viele Teller brauchen wir?'));
  const [wer, ms] = x.b.rufe('denkt')[0];
  assert.equal(wer, 'baer');
  assert.ok(ms >= GAST_DENKT[0] && ms <= GAST_DENKT[1]);
  assert.deepEqual(lage.spur, ['gast:baer', 'b', 'c']);
  assert.equal(x.b.rufe('karten').length, 0);
  assert.deepEqual(lage.besuch.gefragt, ['baer']);
});

test('gast: antwortet er passend, läuft Zweig a mit seiner Antwort', async () => {
  const x = besuch({ rolle: eule('P1.holen', 'Z5·An'), zufall: zufallAus([0.1, 0, 0, 0.9]) });
  let lage;
  x.eingaben.skript.ende = (l) => { lage = l; };
  await x.spiele();
  assert.deepEqual(lage.spur, ['gast:hase', 'a']);
});

test('vormachen: Die Eule macht den Schritt zuerst mit anderen Zahlen, dann ist der Spieler dran; nur einmal', async () => {
  const x = besuch({ antworten: [3], rolle: kind('P1.holen', 'Z5·An', { vormachen: true }) });
  const r = await x.spiele();
  const s = saetze(x.b);
  const vor = s.indexOf('Für zwei brauche ich zwei Teller.');
  assert.deepEqual(s.slice(vor, vor + 3), ['Für zwei brauche ich zwei Teller.', 'Jetzt du.', 'Mia, wie viele Teller brauchen wir?']);
  assert.deepEqual(r.ergebnisse.map((e) => e.r), [1]);
  assert.equal(x.stand.stand['Z5@5'].vorgemacht, true);
  const noch = besuch({ antworten: [3], rolle: kind('P1.holen', 'Z5·An', { vormachen: true }), stand: x.stand });
  await noch.spiele();
  assert.ok(!saetze(noch.b).includes('Für zwei brauche ich zwei Teller.'));
});

test('gastPrueft: Ein Gast macht die Behauptung, der Spieler prüft und wird als Pr gewertet', async () => {
  const rolle = kind('P1.becher', 'Z8·Pr', { fehlerDerEule: true });
  // Zufall: unter 0,5 behauptet ein Gast, dann welcher Gast.
  const x = besuch({ antworten: [false], rolle, probe: { schritt: 'P1.becher' }, zufall: zufallAus([0.2, 0.9]) });
  let lage;
  x.eingaben.skript.ende = (l) => { lage = l; };
  const r = await x.spiele();
  assert.deepEqual(r.ergebnisse, [{ schritt: 'P1.becher', key: 'Z8@5', perspektive: 'Pr', r: 1, art: undefined, folge: false }]);
  assert.equal(lage.gedeckt, 'igel');
  assert.ok(saetze(x.b).includes('Mia, hat jeder einen Teller?'));
  assert.equal(x.b.rufe('daumen').length, 1);
  assert.deepEqual(lage.besuch.gefragt, ['igel']);
});

test('Prüfen: Ja zu einem Fehler zeigt die Folge, die Eule macht den Rest, ohne Nachfrage', async () => {
  const rolle = kind('P1.becher', 'Z8·Pr', { fehlerDerEule: true });
  const x = besuch({ antworten: [true], rolle, probe: { schritt: 'P1.becher' } });
  let lage;
  x.eingaben.skript.ende = (l) => { lage = l; };
  const r = await x.spiele();
  assert.deepEqual(r.ergebnisse.map((e) => [e.perspektive, e.r, e.art]), [['Pr', 0, 'h']]);
  assert.deepEqual(lage.spur, ['b', 'c']);
  assert.equal(lage.gedeckt, 'eule');
  assert.equal(x.b.rufe('daumen').length, 1);
});

test('eine freie Handlung gilt immer und wird nie gewertet', async () => {
  const x = besuch({ antworten: ['platz:baer'], rolle: null, probe: { frei: true } });
  const r = await x.spiele();
  assert.deepEqual(r.ergebnisse, []);
  assert.equal(x.b.rufe('tippe').length, 1);
  assert.ok(saetze(x.b).includes('Mia, deck du den Tisch.'));
});

test('ziehenBisWeiter: Jeder Zug wird ausgeführt, Weiter beendet die Antwort', async () => {
  const skript = baueProbe();
  const stelle = skript.lagen.mitte[1];
  stelle.frage = (ctx, lage) => ({ antwortart: 'ziehenBisWeiter', dinge: () => ['teller'], ziele: ['platz:hase', 'platz:baer', 'platz:igel'], n: 3, passt: (w, l) => l.teller === 3, lage });
  stelle.zug = (b, lage) => { lage.teller += 1; };
  const zug = (ziel) => ({ ding: 'teller', ziel });
  const x = besuch({ antworten: [zug('platz:hase'), zug('platz:baer'), zug('platz:igel'), { weiter: true }], skript });
  const r = await x.spiele();
  assert.deepEqual(r.ergebnisse.map((e) => e.r), [1]);
  assert.equal(x.b.rufe('ziehe').length, 4);
});

// ---------- Zuschauen und Abbruch

test('nach drei Stellen ohne Antwort hintereinander läuft der Rest als Zuschauen', async () => {
  const tag = { datum: '2026-12-01', gespielt: [], geuebt: {}, verlauf: [], ohneAntwort: 2 };
  const x = besuch({ antworten: [], tag });
  let lage;
  x.eingaben.skript.ende = (l) => { lage = l; };
  await x.spiele();
  assert.equal(tag.ohneAntwort, 3);
  assert.equal(lage.besuch.zuschauen, true);
  // Eine Antwort setzt die Zählung zurück.
  const y = besuch({ antworten: [3], tag });
  await y.spiele();
  assert.equal(tag.ohneAntwort, 0);
});

test('Abbruch: Geht der Spieler weg oder schläft die Eule ein, endet der Besuch, und das Gewertete bleibt', async () => {
  for (const art of ['weg', 'pause']) {
    const x = besuch({ antworten: [3] });
    const stelle = x.eingaben.skript.lagen.mitte[1];
    const a = stelle.a;
    stelle.a = async (b, lage, f, wahl, mehr) => { await a(b, lage, f, wahl, mehr); };
    // Nach der Wertung, in der nächsten Zeile, meldet die Bühne den Abbruch.
    x.eingaben.skript.lagen.mitte[2].tu = async (b) => { x.b.raus = art; await b.geste('eule', 'nicken'); };
    const r = await x.spiele();
    assert.equal(r.ende, art);
    assert.deepEqual(r.ergebnisse.map((e) => e.r), [1]);
    assert.deepEqual(x.tag.gespielt, ['P1']);
    assert.ok(!saetze(x.b).includes('Bis bald, Mia.'));
  }
});

// ---------- Die Regeln 1 bis 3 beim Laufen

function mitZeile(zeile) {
  const skript = baueProbe();
  skript.lagen.mitte[2] = { nr: 3, wer: 'eule', reaktion: (b) => b.schaue('dino', 'eule'), ...zeile };
  return skript;
}

test('Regel 1: Zwei Figuren in einer Zeile sind ein Fehler', async () => {
  const skript = mitZeile({ tu: async (b) => { await b.geste('eule', 'nicken'); await b.geste('hase', 'nicken'); } });
  await assert.rejects(besuch({ antworten: [3], skript }).spiele(), Regelbruch);
  const fremd = mitZeile({ tu: (b) => b.geste('hase', 'nicken') });
  await assert.rejects(besuch({ antworten: [3], skript: fremd }).spiele(), /zwei Figuren/);
});

test('Regel 2: Die Reaktion fehlt nie und ruft die Bühne auf', async () => {
  await assert.rejects(besuch({ antworten: [3], skript: mitZeile({ reaktion: async () => {} }) }).spiele(), /ruft die Bühne nicht auf/);
  await assert.rejects(besuch({ antworten: [3], skript: mitZeile({ reaktion: undefined }) }).spiele(), /Reaktion fehlt/);
});

test('Regel 3: In der Reaktion erst sehen, dann sagen', async () => {
  const skript = mitZeile({ reaktion: async (b) => { await b.gastSagt('hase', 'probe.danke'); await b.schaue('hase', 'eule'); } });
  await assert.rejects(besuch({ antworten: [3], skript }).spiele(), /vor einem Blick/);
  const gut = mitZeile({ reaktion: async (b) => { await b.schaue('hase', 'eule'); await b.gastSagt('hase', 'probe.danke'); } });
  await besuch({ antworten: [3], skript: gut }).spiele();
});

test('Regel 4: Ein Schlüssel ohne Satz ist ein Fehler, eine Eingabe außerhalb einer Stelle auch', async () => {
  await assert.rejects(besuch({ antworten: [3], skript: mitZeile({ sagt: 'Jeder hat einen Teller.' }) }).spiele(), /Kein Satz für den Schlüssel/);
  await assert.rejects(besuch({ antworten: [3, 1], skript: mitZeile({ tu: (b) => b.karten([1, 2]) }) }).spiele(), /außerhalb einer Stelle/);
});

test('ohne streng wird ein Regelbruch nur gemeldet', async () => {
  const skript = mitZeile({ reaktion: async () => {} });
  const warn = console.warn;
  const gemeldet = [];
  console.warn = (t) => gemeldet.push(t);
  try {
    const r = await besuch({ antworten: [3], skript, streng: false }).spiele();
    assert.equal(r.ende, 'fertig');
  } finally { console.warn = warn; }
  assert.equal(gemeldet.length, 1);
});

test('spieleVorhaben braucht zufall und einen Namen', async () => {
  const x = besuch();
  await assert.rejects(spieleVorhaben({ ...x.eingaben, zufall: undefined }), /zufall/);
  await assert.rejects(spieleVorhaben({ ...x.eingaben, stand: L.neuerStand({ figur: 'hase', alter: 5 }) }), /Namen/);
});

// ---------- Kein Bild

test('der Ablauf braucht kein Bild: js/skript fasst weder DOM noch Bühne an und würfelt nie selbst', () => {
  for (const datei of readdirSync(new URL('../js/skript/', import.meta.url))) {
    const text = readFileSync(new URL(`../js/skript/${datei}`, import.meta.url), 'utf8');
    assert.ok(!/\b(document|window|localStorage)\b/.test(text), `${datei} fasst das DOM an`);
    assert.ok(!/from '\.\.\/quer\//.test(text), `${datei} kennt die Bühne`);
    assert.ok(!/Math\.random/.test(text), `${datei} würfelt selbst`);
    assert.ok(text.split('\n').length <= 600, `${datei} ist zu lang`);
  }
});

// ---------- Die mitlernende Schätzung (js/schaetzung.js)

test('Schätzung: die Antwortzeit läuft ab dem Ende der Bitte, eine Wiederholung startet sie neu', async () => {
  const { starteSchaetzung } = await import('../js/schaetzung.js');
  const stand = L.leererStand('Mia', { alter: 5 });
  starteSchaetzung(stand, 5, 0);
  let uhr = 0;
  const x = besuch({ antworten: [{ daneben: true }, () => { uhr += 2000; return 3; }], stand });
  x.eingaben.jetzt = () => uhr;
  const r = await x.spiele();
  assert.equal(r.ergebnisse[0].r, 1);
  assert.ok(stand.schaetzung.bereiche.zahl.staerke > 4.5);
  assert.equal(stand.schaetzung.bereiche.zahl.n, 1);
  assert.deepEqual(stand.schaetzung.sprache, { bitten: 1, nochmal: 1 });
  // Ohne Schätzung (alter Stand) bleibt alles wie bisher.
  const ohne = besuch({ antworten: [3] });
  await ohne.spiele();
  assert.equal(ohne.stand.schaetzung, undefined);
});

test('Schätzung: Stationen ohne eigene Messung nutzen die Uhr des Besuchs und zählen Begriffe mit', async () => {
  const { starteSchaetzung } = await import('../js/schaetzung.js');
  const { Besuch } = await import('../js/skript/ablauf.js');
  const stand = L.leererStand('Mia', { alter: 5 });
  starteSchaetzung(stand, 5, 0);
  stand.schaetzung.bereiche.zahl.staerke = 6; // Z5 bis 5 ist für sie leicht
  let uhr = 0;
  const x = besuch({ stand });
  const k = new Besuch({ ...x.eingaben, jetzt: () => uhr });
  // Eine Bitte an den Spieler erkennt der Besuch an der Marke {du} im Satz oder an an: 'spieler', nicht am Namen (N163).
  k.saetze = { ...k.saetze, 'x.hunger': ['Der Igel hat Hunger.'], 'x.weniger': ['{du}Gib dem Hasen weniger Kekse als dem Igel.'] };
  assert.equal(k.formuliere('x.hunger').anSpieler, false);
  assert.equal(k.formuliere('x.hunger', { an: 'spieler' }).anSpieler, true);
  const bitte = k.formuliere('x.weniger');
  assert.deepEqual(bitte, { text: 'Gib dem Hasen weniger Kekse als dem Igel.', anSpieler: true });
  assert.equal(k.uhr, undefined);
  k.merkeBitte(bitte.text);
  uhr = 1500; k.merkeEingabe('ziehe');
  uhr = 3000; k.merkeEingabe('ziehe');
  assert.deepEqual(k.zeitDerUhr(), { ms: 3000, antwortart: 'ziehenBisWeiter', zuege: 2 });
  k.werte({ id: 'P1.holen', key: 'Z5@5' }, 'Ma', true);
  assert.equal(k.uhr, null);
  assert.deepEqual(stand.schaetzung.woerter, { weniger: { n: 1, r: 1 } });
  assert.equal(stand.schaetzung.letzte.at(-1).ms, 1500);
});

// ---------- Anrede (N163): „du“ statt des Namens, der Name nur für die Aufmerksamkeit

test('Anrede: Die Eule sagt „du“; den Namen nur nach einem Gast, beim ersten Mal mit Gästen und beim Wiederholen', async () => {
  const { Besuch } = await import('../js/skript/ablauf.js');
  const neu = (gaeste) => {
    const x = besuch();
    const k = new Besuch({ ...x.eingaben, lauf: { gaeste, anlass: 0 } });
    k.saetze = { ...k.saetze, 'x.wie': ['{du}Wie viele Teller brauchen wir?'], 'x.gib': ['Gib mir die Becher.'], 'x.da': ['Der Hase ist da.'], 'x.schau': ['{Schau|Schaut}, Enten.'] };
    return k;
  };
  // Allein mit der Eule: nie der Name, und „Schau“ statt „Schaut“.
  let k = neu([]);
  assert.equal(k.satz('x.schau'), 'Schau, Enten.');
  assert.equal(k.satz('x.wie'), 'Wie viele Teller brauchen wir?');
  assert.equal(k.satz('x.gib', { an: 'spieler' }), 'Gib mir die Becher.');
  // Wiederholt die Eule ihre Bitte, holt sie das Kind mit dem Namen zurück.
  assert.equal(k.satz('x.wie', { mitNamen: true }), 'Mia, wie viele Teller brauchen wir?');
  // Mit Gästen: Die erste Bitte an das Kind trägt den Namen, die nächste nicht mehr.
  k = neu(GAESTE);
  assert.equal(k.satz('x.da'), 'Der Hase ist da.');
  assert.equal(k.satz('x.schau'), 'Schaut, Enten.');
  assert.equal(k.satz('x.wie'), 'Mia, wie viele Teller brauchen wir?');
  assert.equal(k.satz('x.wie'), 'Wie viele Teller brauchen wir?');
  // War eben ein Gast gefragt, fällt der Name wieder. Der Gast selbst wird immer beim Namen gerufen.
  assert.equal(k.satz('x.gib', { an: 'hase' }), 'Hase, gib mir die Becher.');
  assert.equal(k.satz('x.gib', { an: 'spieler' }), 'Mia, gib mir die Becher.');
  assert.equal(k.satz('x.gib', { an: 'spieler' }), 'Gib mir die Becher.');
  // Nach einer Frage an die ganze Runde ebenso.
  k.satz('x.wie', { an: 'gruppe' });
  assert.equal(k.satz('x.wie'), 'Mia, wie viele Teller brauchen wir?');
});

test('Anrede: Kein Satz einer Station ruft das Kind fest beim Namen, außer zum Grüßen', async () => {
  const dateien = readdirSync('js/stationen', { recursive: true }).filter((f) => /saetze[^/]*\.js$/.test(f)).map((f) => `js/stationen/${f}`);
  const fest = [];
  for (const d of [...dateien, 'js/skript/raetsel-saetze.js', 'js/skript/saetze.js']) {
    for (const m of readFileSync(d, 'utf8').matchAll(/'([^'\n]*\{name\}[^'\n]*)'/g)) if (!/^(Hallo|Tschüss|Schön, dass du da bist)/.test(m[1])) fest.push(`${d}: ${m[1]}`);
  }
  assert.deepEqual(fest, []);
});

test('ein freier Schritt zählt nicht, außer er prüft Gekonntes nach (Review der Steuerung)', async () => {
  const ohne = besuch({ antworten: [3], rolle: kind('P1.holen', 'Z5·An', { art: 'frei' }) });
  assert.deepEqual((await ohne.spiele()).ergebnisse, []);
  const mit = besuch({ antworten: [3], rolle: kind('P1.holen', 'Z5·An', { art: 'frei', nachpruefen: true }) });
  const r = await mit.spiele();
  assert.deepEqual(r.ergebnisse.map((e) => [e.key, e.r]), [['Z5@5', 1]]);
  assert.ok(Object.keys(mit.stand.wissen ?? {}).length, 'die Antwort steht im Wissensstand');
});

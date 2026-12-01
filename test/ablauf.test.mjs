// Ablauf eines Vorhabens (docs/umsetzung.md 5.7, Paket 1a), mit der Attrappe aus test/hilfen.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../js/lernstand.js';
import * as T from '../js/tageszustand.js';
import { spieleVorhaben, LUST_SATZ } from '../js/ablauf.js';
import { kleineWelt, attrappe, testSchritte } from './hilfen.mjs';
import { inhalt as echterInhalt } from '../inhalt/index.js';

const inhalt = kleineWelt();
const MORGEN = new Date(2026, 11, 1, 9).getTime();
const gewaender = new Set(['E1', 'E2', 'N1', 'N2', 'U']);

// Spielt E1 mit den gegebenen Schritten (Rollen von Hand, damit jeder Fall genau eintritt).
async function spiele({ schritte, antworten, stand = L.neuerStand({ figur: 'dino', alter: 4 }), vorhaben = inhalt.vorhaben.E1, szene = {} }) {
  const tag = T.heute(stand, MORGEN, () => 0.5);
  const { s, eule, log } = attrappe([...antworten]);
  const r = await spieleVorhaben({
    inhalt, stand, tag, vorhaben, rollen: { raum: 3, schritte }, buehne: s, eule,
    baue: testSchritte(log), szene, gewaender, jetzt: () => MORGEN, zufall: () => 0.5,
  });
  return { ...r, log, stand, tag };
}
const kindA = (mehr = {}) => ({ id: 'E1.a', wer: 'kind', frage: 'A·Ma', key: 'A', art: 'neu', vormachen: false, ...mehr });
const euleC = { id: 'E1.c', wer: 'eule', frage: 'C·Ma', key: 'C@3', art: null };
const antwortenVon = (stand, key, p) => stand.stand[key]?.perspektiven[p] ?? [];

test('Gleich richtig: gewertet mit Gewand, die Eule macht ihren Schritt, der Tag merkt sich das Vorhaben', async () => {
  const r = await spiele({ schritte: [kindA(), euleC], antworten: [true, true] });
  assert.equal(r.ende, 'fertig');
  assert.deepEqual(r.ergebnisse, [{ schritt: 'E1.a', key: 'A', perspektive: 'Ma', r: 1, art: undefined, folge: false }]);
  assert.deepEqual(antwortenVon(r.stand, 'A', 'Ma'), [{ r: 1, s: r.tag.datum, g: 'E1' }]);
  assert.ok(r.log.includes(`sagt: ${LUST_SATZ}`));
  assert.ok(r.log.includes('folge E1.a true'));
  assert.ok(r.log.includes('eule E1.c ausführlich'), 'beim ersten Mal denkt die Eule ausführlich laut');
  assert.equal(antwortenVon(r.stand, 'C@3', 'Ma').length, 0, 'der Schritt der Eule wird nicht gewertet');
  assert.deepEqual(r.tag.gespielt, ['E1']);
  assert.equal(r.tag.geuebt.A, 'E1');
  // Beim zweiten Mal knapp.
  const nochmal = await spiele({ schritte: [euleC], antworten: [true], stand: r.stand });
  assert.ok(nochmal.log.includes('eule E1.c'));
});

test('Falsch mit erreichbarer Folgefrage: beide gewertet, je für ihre Fähigkeit', async () => {
  const stand = L.neuerStand({ figur: 'dino', alter: 4 });
  L.nimmAn(stand, 'C@3', Infinity); // damit ist D@3 offen und die Folgefrage erreichbar
  const r = await spiele({ stand, schritte: [{ id: 'E1.c', wer: 'kind', frage: 'C·Ma', key: 'C@3', art: 'nachpruefung' }], antworten: [true, false, true] });
  assert.deepEqual(r.ergebnisse.map((x) => [x.schritt, x.key, x.perspektive, x.r, x.folge]), [
    ['E1.c', 'C@3', 'Ma', 0, false],
    ['E1.f', 'D@3', 'Er', 1, true],
  ]);
  assert.equal(r.ergebnisse[0].art, undefined, 'keine Art: es ging mit der Folgefrage weiter');
  assert.ok(r.log.indexOf('folge E1.c false') < r.log.indexOf('vor E1.f D·Er'), 'erst die Folge, dann die Folgefrage');
  assert.deepEqual(antwortenVon(r.stand, 'D@3', 'Er').map((a) => a.r), [1]);
  assert.equal(r.tag.verlauf.find((v) => v.key === 'D@3').folge, true);
});

test('Falsch ohne erreichbare Folgefrage und selbst korrigiert: a = k', async () => {
  // D@3 ist nicht offen, weil C@3 nicht gemeistert ist: keine Folgefrage, zweiter Versuch.
  const r = await spiele({ schritte: [{ id: 'E1.c', wer: 'kind', frage: 'C·Ma', key: 'C@3', art: 'neu' }], antworten: [true, false, true] });
  assert.ok(!r.log.some((x) => x.startsWith('vor E1.f')));
  assert.ok(r.log.includes('sagt: Noch mal!'));
  assert.deepEqual(r.ergebnisse.map((x) => [x.key, x.r, x.art]), [['C@3', 0, 'k']]);
  assert.deepEqual(antwortenVon(r.stand, 'C@3', 'Ma'), [{ r: 0, s: r.tag.datum, g: 'E1', a: 'k' }]);
  // Karten: Die falsche Karte tritt beim zweiten Versuch zurück.
  const karten = await spiele({ schritte: [kindA({ frage: 'A·Er' })], antworten: [true, false, true] });
  assert.ok(karten.log.includes('sagt: Schau noch mal.'));
  assert.deepEqual(karten.ergebnisse.map((x) => [x.r, x.art]), [[0, 'k']]);
});

test('Falsch bis zur Lösung: zerlegen, dritter Versuch, lösen; a = h, und danach ist die Lage stimmig', async () => {
  const r = await spiele({ schritte: [kindA(), euleC], antworten: [true, false, false, false] });
  const i = (t) => r.log.indexOf(t);
  assert.ok(i('zerlege E1.a') > 0 && i('loese E1.a') > i('zerlege E1.a'));
  assert.ok(i('eule E1.c ausführlich') > i('loese E1.a'), 'danach geht es mit dem nächsten Schritt weiter');
  assert.deepEqual(r.ergebnisse.map((x) => [x.r, x.art]), [[0, 'h']]);
  assert.equal(r.ende, 'fertig');
  // Nach dem Zerlegen richtig: auch h, aber ohne Lösen.
  const zerlegt = await spiele({ schritte: [kindA()], antworten: [true, false, false, true] });
  assert.ok(!zerlegt.log.includes('loese E1.a'));
  assert.ok(zerlegt.log.indexOf('folge E1.a true') > zerlegt.log.indexOf('zerlege E1.a'), 'nach dem gelungenen dritten Versuch zeigt die Welt die Folge (Paket 1b)');
  assert.deepEqual(zerlegt.ergebnisse.map((x) => [x.r, x.art]), [[0, 'h']]);
  // Daumen: kein zweiter Versuch, die Eule löst gleich.
  const daumen = await spiele({ schritte: [{ id: 'E1.c', wer: 'kind', frage: 'C·Pr', key: 'C@3', art: 'neu' }], antworten: [true, false] });
  assert.ok(daumen.log.includes('loese E1.c'));
  assert.ok(!daumen.log.includes('zerlege E1.c'));
  assert.deepEqual(daumen.ergebnisse.map((x) => [x.r, x.art]), [[0, 'h']]);
});

test('Nach lösen ist die Lage stimmig, auch nach einer falschen Folgefrage', async () => {
  const stand = L.neuerStand({ figur: 'dino', alter: 4 });
  L.nimmAn(stand, 'C@3', Infinity);
  const tag = T.heute(stand, MORGEN, () => 0.5);
  const { s, eule, log } = attrappe([true, false, false]);
  const baue = testSchritte(log);
  let lage;
  await spieleVorhaben({
    inhalt, stand, tag, vorhaben: inhalt.vorhaben.E1, buehne: s, eule, gewaender,
    rollen: { raum: 3, schritte: [{ id: 'E1.c', wer: 'kind', frage: 'C·Ma', key: 'C@3', art: 'nachpruefung' }] },
    baue: (id, ctx) => { lage = ctx.lage; return baue(id, ctx); },
  });
  assert.ok(log.includes('loese E1.f') && log.includes('loese E1.c'));
  assert.equal(lage['E1.c'], 'in Ordnung');
  assert.equal(lage['E1.f'], 'in Ordnung');
});

test('Hilfe vor dem ersten Versuch (zweimal auf die Eule getippt): nicht gewertet', async () => {
  const r = await spiele({ schritte: [kindA()], antworten: [true, { eule: 2, dann: true }] });
  assert.deepEqual(r.ergebnisse, []);
  assert.equal(r.stand.stand.A, undefined);
  // Einmal tippen ist keine Hilfe.
  const einmal = await spiele({ schritte: [kindA()], antworten: [true, { eule: 1, dann: true }] });
  assert.equal(einmal.ergebnisse.length, 1);
});

test('Schritte der Eule und offene Teile werden nicht gewertet; ein offener Teil kommt an seiner Stelle', async () => {
  const welt = kleineWelt((w) => {
    w.vorhaben.find((v) => v.id === 'E1').offen = [{ id: 'E1.wer', satz: 'Wer sitzt wo?', nach: 'E1.a' }, { id: 'E1.schluss', satz: 'Und du?' }];
  });
  const offen = [];
  const szene = {
    offen: { 'E1.wer': async () => offen.push('wer'), 'E1.schluss': async () => offen.push('schluss') },
    ende: async (s, e) => e.sag('Alle essen.'),
  };
  const r = await spiele({ vorhaben: welt.vorhaben.E1, szene, schritte: [kindA(), euleC], antworten: [true, true] });
  assert.deepEqual(offen, ['wer', 'schluss']);
  assert.equal(r.log.at(-1), 'sagt: Alle essen.');
  assert.equal(r.ergebnisse.length, 1);
});

test('Nein auf die Lust-Frage: Die Eule macht alles, das Kind schaut zu, nichts wird gewertet', async () => {
  const r = await spiele({ schritte: [kindA(), euleC], antworten: [false] });
  assert.equal(r.ende, 'fertig');
  assert.ok(r.log.includes('eule E1.a ausführlich') && r.log.includes('eule E1.c ausführlich'));
  assert.deepEqual(r.ergebnisse, []);
  assert.equal(r.stand.stand.A, undefined);
});

test('Abbruch mitten im Schritt: kein weiterer Schritt, keine weitere Wertung', async () => {
  const r = await spiele({ schritte: [kindA(), euleC], antworten: [true, { weg: true }] });
  assert.equal(r.ende, 'weg');
  assert.deepEqual(r.ergebnisse, []);
  assert.ok(!r.log.some((x) => x.startsWith('eule E1.c')));
  // Nach einem gewerteten Schritt bleibt dessen Wertung, danach kommt keine mehr.
  const spaeter = await spiele({ schritte: [kindA(), { id: 'E1.c', wer: 'kind', frage: 'C·Ma', key: 'C@3', art: 'neu' }], antworten: [true, true, { weg: true }] });
  assert.deepEqual(spaeter.ergebnisse.map((x) => x.key), ['A']);
  assert.deepEqual(spaeter.tag.verlauf.map((x) => x.key), ['A']);
});

test('Vormachen genau einmal je neuer Fähigkeit', async () => {
  const r = await spiele({ schritte: [kindA({ vormachen: true })], antworten: [true, true] });
  const i = r.log.indexOf('eule E1.a vormachen ausführlich');
  assert.ok(i >= 0);
  assert.ok(r.log.indexOf('sagt: Jetzt du.') > i && r.log.indexOf('vor E1.a A·Ma') > i);
  assert.equal(r.stand.stand.A.vorgemacht, true);
  assert.deepEqual(r.ergebnisse.map((x) => x.r), [1], 'nach dem Vormachen zählt die Antwort');
  const zweites = await spiele({ stand: r.stand, schritte: [kindA({ vormachen: true })], antworten: [true, true] });
  assert.ok(!zweites.log.some((x) => x.includes('vormachen')));
});

test('Prüfen mit und ohne Fehler der Eule (D13)', async () => {
  const pruefe = (fehlerDerEule, daumenHoch) => spiele({
    schritte: [{ id: 'E1.c', wer: 'kind', frage: 'C·Pr', key: 'C@3', art: 'neu', fehlerDerEule }],
    antworten: [true, daumenHoch],
  });
  const ohne = await pruefe(false, true);
  assert.deepEqual(ohne.ergebnisse.map((x) => x.r), [1]);
  const gemerkt = await pruefe(true, false);
  assert.deepEqual(gemerkt.ergebnisse.map((x) => x.r), [1], 'das Kind merkt den Fehler der Eule');
  const uebersehen = await pruefe(true, true);
  assert.deepEqual(uebersehen.ergebnisse.map((x) => [x.r, x.art]), [[0, 'h']]);
  assert.ok(uebersehen.log.includes('folge E1.c false eule-vertan'), 'die Folge zeigt den Fehler');
  assert.ok(uebersehen.log.includes('loese E1.c'), 'die Eule korrigiert sich');
});

test('Ein freier Schritt wird nie gewertet', async () => {
  const r = await spiele({ schritte: [kindA({ art: 'frei' })], antworten: [true, true] });
  assert.deepEqual(r.ergebnisse, []);
});

test('Keine Folgefrage, wenn die Welt sie nicht stellt (q.mitFolge, Paket 1b)', async () => {
  const stand = L.neuerStand({ figur: 'dino', alter: 4 });
  L.nimmAn(stand, 'C@3', Infinity);
  const tag = T.heute(stand, MORGEN, () => 0.5);
  const { s, eule, log } = attrappe([true, false, true]);
  const baue = testSchritte(log);
  const r = await spieleVorhaben({
    inhalt, stand, tag, vorhaben: inhalt.vorhaben.E1, buehne: s, eule, gewaender, jetzt: () => MORGEN, zufall: () => 0.5,
    rollen: { raum: 3, schritte: [{ id: 'E1.c', wer: 'kind', frage: 'C·Ma', key: 'C@3', art: 'nachpruefung' }] },
    baue: (id, ctx) => ({ ...baue(id, ctx), mitFolge: (lage) => { lage.gefragt = true; return false; } }),
    lauf: { anlass: 0, gaeste: ['baer'] },
  });
  assert.ok(!log.some((x) => x.startsWith('vor E1.f')), 'die Folgefrage wäre erreichbar, aber nichts fehlt');
  assert.ok(log.includes('sagt: Noch mal!'));
  assert.deepEqual(r.ergebnisse.map((x) => [x.key, x.r, x.art]), [['C@3', 0, 'k']]);
});

test('Die Lage beginnt mit Lauf, Raum und den Schritten des Laufs', async () => {
  const stand = L.neuerStand({ figur: 'dino', alter: 4 });
  const tag = T.heute(stand, MORGEN, () => 0.5);
  const { s, eule, log } = attrappe([true]);
  let lage = null;
  await spieleVorhaben({
    inhalt, stand, tag, vorhaben: inhalt.vorhaben.E1, buehne: s, eule, baue: testSchritte(log), gewaender, figurId: 'dino',
    rollen: { raum: 5, schritte: [euleC] }, lauf: { anlass: 1, gaeste: ['hase'] },
    szene: { aufbau: async (b, e, l) => { lage = { ...l }; } },
  });
  assert.deepEqual(lage, { lauf: { anlass: 1, gaeste: ['hase'] }, raum: 5, schritte: ['E1.c'], figurId: 'dino' });
});

test('Einstufung als Vorspann (D11): nur wenn das Kind noch nicht eingestuft ist, und nicht beim Zuschauen', async () => {
  const stand = L.neuerStand({ figur: 'dino', alter: 4 });
  const tag = T.heute(stand, MORGEN, () => 0.5);
  const szene = { einstufung: { 'Z5·Ma': 'P2a.hunger', 'Z8·Er': 'P2a.mehr' } };
  const lauf = async (antworten) => {
    const { s, eule, log } = attrappe(antworten);
    await spieleVorhaben({
      inhalt: echterInhalt, stand, tag, vorhaben: echterInhalt.vorhaben.P2a, buehne: s, eule, baue: testSchritte(log), szene,
      rollen: { raum: 3, schritte: [] }, jetzt: () => MORGEN, zufall: () => 0.5,
    });
    return log;
  };
  const zuschauen = await lauf([false]);
  assert.ok(!zuschauen.some((x) => x.startsWith('vor P2a.hunger')));
  assert.equal(stand.profil.eingestuft, undefined);
  // Gleich die erste Bitte falsch: Die Einstufung ist zu Ende, das Kind fängt ganz vorne an.
  const erst = await lauf([true, false]);
  assert.ok(erst.includes('eule P2a.hunger vormachen'), 'erst macht die Eule es einmal vor');
  assert.ok(erst.includes('vor P2a.hunger Z5·Ma'));
  assert.ok(erst.includes('loese P2a.hunger'));
  assert.equal(stand.profil.eingestuft, true);
  const danach = await lauf([true]);
  assert.ok(!danach.some((x) => x.includes('P2a.hunger')), 'eingestuft: keine Einstufung mehr');
});

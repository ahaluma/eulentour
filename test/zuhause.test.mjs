// Paket Q10, Teil 1 (docs/zuhause-verlauf.md): die Küche mit H3 „Kuchen backen“ und H1 „Essen“.
// Gespielt wird auf der Attrappe, ohne Bild.
import test from 'node:test';
import assert from 'node:assert/strict';
import { inhalt } from '../inhalt/index.js';
import * as L from '../js/lernstand.js';
import { nachAlter } from '../js/einstufung.js';
import { spieleVorhaben } from '../js/skript/ablauf.js';
import { pruefeSatz } from '../js/skript/saetze.js';
import { besetze } from '../js/besetzung.js';
import saetze from '../js/stationen/zuhause/saetze.js';
import { HOLEN, NOCH } from '../js/stationen/zuhause/H3.js';
import { TELLER, LOEFFEL, KUCHEN, ESSEN } from '../js/stationen/zuhause/H1.js';
import { FRAGEN_MAX } from '../js/stationen/zuhause/szene.js';
import { ZUHAUSE, GEBAUT_TAG, JE_BESUCH, ZULETZT, spieleTagQuer } from '../js/quer/tageslauf.js';
import { kuechenstelle, ort, TISCH, KUECHE, PLAETZE } from '../js/quer/kulissen/zuhause.js';
import { feldSeite, Q, BREITE, HOEHE, LEISTE } from '../js/quer/kulissen/kreuzung.js';
import { MASS } from '../js/quer/hausdinge.js';
import { dingBild } from '../js/quer/dinge.js';
import { attrappeQuer } from './hilfen.mjs';

const S = L.SPIELER;
const zufallMit = (saat) => { let a = saat >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const text = (b) => b.gesprochen.map((g) => g.text);
const ZAHLWORT = /\b(eins|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn)\b/iu;

const zufaellig = (saat) => { const z = zufallMit(saat + 99); return (m, a) => {
  if (m === 'karten' || m === 'tippe') { const w = a[0][Math.floor(z() * a[0].length)]; return w && typeof w === 'object' && 'wert' in w ? w.wert : w; }
  if (m === 'daumen') return z() < 0.5;
  if (m === 'ziehe') return z() < 0.2 ? null : { ding: a[0][Math.floor(z() * a[0].length)], ziel: a[1][Math.floor(z() * a[1].length)], ort: null };
  return true;
}; };
const stumm = () => null;

// Ein Besuch. kind: die Schritte des Spielers (ohne Vorsilbe) oder 'alle'. frage: { schritt: 'Z5·An' }.
async function besuch(id, { saat = 1, kind = [], antwort = stumm, gast = 'hase', raum = 5, frage = {}, lage: fest = {} } = {}) {
  const stand = L.leererStand('Mia', { alter: 6 });
  nachAlter(inhalt, stand, 6);
  let lage;
  const rahmen = ZUHAUSE[id].rahmen, vorhaben = inhalt.vorhaben[id], b = attrappeQuer(Array.from({ length: 300 }, () => (m, a) => antwort(m, a, lage)));
  const eigen = kind === 'alle' ? vorhaben.schritte.map((s) => s.id) : kind.map((x) => `${id}.${x}`);
  const schritte = vorhaben.schritte.map((s, i) => {
    const fr = frage[s.id.split('.')[1]] ?? s.fragen[(saat + i) % s.fragen.length], [f, p] = fr.split('·'), fa = inhalt.faehigkeit[f];
    return { id: s.id, wer: eigen.includes(s.id) ? 'kind' : 'eule', frage: fr, key: L.schluessel(f, fa.zahlenraeume.length ? raum : null), art: 'neu', perspektive: p };
  });
  const tag = { datum: '2026-12-02', gespielt: [], geuebt: {}, verlauf: [], gaeste: gast ? [gast] : [] };
  const r = await spieleVorhaben({
    inhalt, stand, tag, vorhaben, rollen: { raum, schritte }, lauf: { gaeste: tag.gaeste }, buehne: b, skript: ZUHAUSE[id].skript, streng: true,
    rahmen: { ...rahmen, anfang: (l, be) => { lage = l; Object.assign(l, fest); rahmen.anfang(l, be); } }, jetzt: () => 1000, zufall: zufallMit(saat),
  });
  return { r, b, lage, t: lage.t, stand, txt: text(b) };
}
const da = (b, art) => b.dinge.filter((d) => d.art === art);

// ---------- Sätze und Darstellung

test('Zuhause: Jeder Satz hält die Regeln; der Name steht nur in Fragen und Bitten', () => {
  for (const [k, liste] of Object.entries(saetze)) for (const s of liste) {
    assert.deepEqual(pruefeSatz(s), [], `${k}: ${s}`);
    if (s.includes('{name}')) assert.match(s, /^\{name\}, .*\?$/u, k);
  }
});

test('Zuhause: Alles liegt im Bild, die Tür ist rechts, der Tisch liegt vor den Figuren', () => {
  const px = feldSeite(800, 360) / Q, k = kuechenstelle('hase', ['baer', 'maus']), b = { L: k.LAYOUT };
  const drin = (o) => { const p = ort(o, b); assert.ok(p, o); assert.ok(p.x - p.rx >= 0 && p.x + p.rx <= BREITE * Q && p.y + p.ry <= (HOEHE - LEISTE) * Q + 1 && p.y - p.ry >= 0, `${o}: ${JSON.stringify(p)}`); return p; };
  for (let j = 0; j < PLAETZE; j += 1) for (const o of [`am:${j}`, `hinter:${j}`, `stuhl:${j}`, `teller:${j}`, `links:${j}`, `rechts:${j}`, `auf:${j}:0`, `auf:${j}:2`, `besteck:${j}`]) drin(o);
  for (let i = 0; i < 10; i += 1) for (const o of [`k:0:${i}`, `k:1:${i}`, `ab:${i}`, `stueck:${i}`]) drin(o);
  for (let i = 0; i < KUECHE.teller; i += 1) drin(`schrank:${i}`);
  for (const o of ['wand:0', 'wand:1', 'mitte', 'tuer', 'tuerbild', 'vor:tuer', 'becken', 'strahl', 'spuele', 'kuehl', 'an:kuehl', 'ofen', 'herd', 'an:ofen', 'an:schrank', 'muell', 'karton:0', 'karton:1', 'ablage', 'rezept', 'schuessel', 'form']) drin(o);
  // Das Zuhause liegt links der Kreuzung: Die Tür ist rechts von allem anderen.
  for (const o of ['am:4', 'becken', 'kuehl', 'schrank:5', 'wand:1']) assert.ok(ort(o, b).x < ort('tuer', b).x, o);
  assert.ok(ort('draussen', b).x > BREITE * Q);
  // Wer am Tisch steht, sieht hinunter auf das, was darauf liegt.
  for (const o of ['teller:1', 'k:0:0', 'ab:0', 'schuessel', 'mitte', 'rezept']) assert.ok(ort(o, b).y > ort('am:1', b).y, o);
  // Rechts vom Teller ist rechts im Bild.
  assert.ok(ort('links:2', b).x < ort('teller:2', b).x && ort('teller:2', b).x < ort('rechts:2', b).x);
  assert.ok(ort('rechts:1', b).x + ort('rechts:1', b).rx <= ort('links:2', b).x - ort('links:2', b).rx + 1, 'Löffel und Serviette der Nachbarn liegen nicht aufeinander');
  // Der Karton hat zwei Reihen zu fünf.
  assert.ok(Math.abs(ort('k:0:5', b).x - ort('k:0:0', b).x) < 1e-6 && ort('k:0:5', b).y > ort('k:0:0', b).y);
  for (const o of ['teller:0', 'ablage', 'stuhl:0']) assert.ok(2 * ort(o, b).rx * px >= 36, o);
  assert.equal(b.L.gaeste.length, 3);
  assert.equal(TISCH.sitz.length, PLAETZE);
  for (const art of Object.keys(MASS)) for (const i of [0, 1, 2]) assert.ok(dingBild(art, i).length > 20, art);
  assert.match(dingBild('rezept', 4), />4<\/text>/);
  assert.equal((dingBild('rezept', 4).match(/<ellipse/g) ?? []).length, 4, 'bis fünf sind die Eier gemalt');
  assert.equal((dingBild('rezept', 26).match(/<ellipse/g) ?? []).length, 0, 'sonst steht nur die Ziffer');
  const bild = k.male(k.LAYOUT);
  assert.ok(bild.welt.length > 1500 && bild.vorn.length > 300);
});

// ---------- H3 Kuchen backen

test('H3 läuft mit jeder Frage durch; am Ende ist der Kuchen gebacken und das Backzeug weggeräumt', async () => {
  let geblieben = 0, gegangen = 0;
  for (const holen of HOLEN) for (const noch of [null, ...NOCH]) for (const art of ['genug', 'knapp', 'zweiter']) for (let saat = 1; saat <= 8; saat += 1) {
    const gast = saat % 4 ? ['baer', 'igel', 'maus', 'katze'][saat % 4] : null, folgt = saat % 3 === 0;
    const { r, b, t, lage, txt } = await besuch('H3', { saat, raum: art === 'zweiter' ? 20 : 10, kind: saat % 2 ? 'alle' : [], gast, antwort: saat % 5 === 1 ? stumm : zufaellig(saat), lage: { holen, noch, knapp: art === 'knapp', zweiter: art === 'zweiter', folgt } });
    const hier = `${holen} ${noch} ${art} ${saat}`;
    assert.equal(r.ende, 'fertig', hier);
    assert.ok(t.gebacken && t.gefragt <= FRAGEN_MAX + 1, hier);
    // Eier, Karton, Rezept und Schüssel sind weg; der Kuchen steht auf dem Tisch.
    for (const art2 of ['ei', 'eikarton', 'rezept', 'schuessel', 'eischale', 'ofenlicht', 'strahl', 'kuchenstueck']) assert.equal(da(b, art2).length, 0, `${hier}: ${art2}`);
    assert.equal(da(b, 'backform').at(-1).ort, 'mitte', hier);
    assert.ok(txt.includes('Zuerst waschen wir uns die Hände.') && txt.includes('Die Uhr klingelt. Der Kuchen ist fertig.'));
    assert.equal(b.rufe('hole').filter((a) => a[0] === 'strahl').length, gast ? 3 : 2, 'jeder wäscht sich die Hände');
    // Genau so viele Eier, wie das Rezept zeigt, kommen in die Schüssel.
    assert.equal(b.rufe('wandle').filter((a) => a[1] === 'eischale').length, t.n, hier);
    if (art === 'knapp') {
      assert.ok(t.K < t.n && txt.includes('Die Eier reichen noch nicht.') && txt.includes('Im Kühlschrank ist noch ein Karton.') && txt.includes('Jetzt haben wir genug.'), hier);
    } else assert.ok(t.K > t.n, hier);
    if (art === 'zweiter') assert.ok(txt.some((s) => /^In beiden Kartons sind \p{L}+ Eier\.$/u.test(s)), hier);
    // Den Ofen fasst nur die Eule an.
    assert.deepEqual([...new Set(b.rufe('trage').map((a) => a[0]))], ['eule']);
    // Folgt das Essen, bleiben alle da und niemand fragt. Sonst fragt die Eule, ob es noch einmal hinausgeht.
    if (folgt) { assert.equal(lage.bleibt, undefined); assert.ok(!txt.includes('Mia, gehen wir noch einmal raus?')); assert.ok(txt.includes('Er ist noch heiß. Wir decken solange den Tisch.')); } else {
      assert.ok(txt.includes('Mia, gehen wir noch einmal raus?') && txt.includes('Für jeden ein Stück.'), hier);
      if (lage.bleibt) { geblieben += 1; assert.equal(txt.at(-1), 'Ich schlafe mich jetzt aus. Bis morgen.'); assert.notEqual(b.wo[S], 'draussen'); if (gast) assert.equal(b.wo[gast], 'draussen'); } else { gegangen += 1; assert.equal(txt.at(-1), 'Dann gehen wir wieder zur Kreuzung.'); for (const w of ['eule', S, ...(gast ? [gast] : [])]) assert.equal(b.wo[w], 'draussen', hier); }
    }
    for (const g of b.gesprochen.filter((x) => x.figur === S)) assert.doesNotMatch(g.text, ZAHLWORT, g.text);
    for (const s of txt.filter((x) => x.includes('Mia'))) assert.match(s, /^Mia, .*\?$/u);
  }
  assert.ok(geblieben > 10 && gegangen > 10, `${geblieben} ${gegangen}`);
});

test('H3: Wer genau so viele Eier holt, wie das Rezept zeigt, braucht keine Hilfe; sonst gleicht der Gast aus', async () => {
  // Der Spieler zieht ein Ei nach dem anderen, bis es genug sind.
  let geholt = 0;
  const genau = (m, a, lage) => { if (m !== 'ziehe') return null; if (a[1][0] !== 'ablage') return null; geholt += 1; return geholt <= lage.t.n ? { ding: a[0][0], ziel: 'ablage', ort: null } : null; };
  let x = await besuch('H3', { saat: 3, raum: 10, kind: ['holen'], frage: { holen: 'Z5·An' }, antwort: genau, lage: { holen: 'holen', knapp: false, folgt: true } });
  assert.ok(x.txt.includes('Mia, holst du so viele Eier aus dem Karton?'));
  assert.ok(!x.txt.includes('Es fehlen noch welche. Ich hole sie.') && !x.txt.includes('Das sind zu viele. Ich lege welche zurück.'));
  assert.equal(x.txt.filter((s) => /^(Eins|Zwei|Drei|Vier|Fünf|Sechs)\.$/.test(s)).length, x.t.n, 'die Eule zählt die geholten Eier');
  // Alle Eier herausgezogen: Es sind zu viele, der Gast legt welche zurück.
  const alle = (m, a) => (m === 'ziehe' && a[1][0] === 'ablage' ? { ding: a[0][0], ziel: 'ablage', ort: null } : null);
  x = await besuch('H3', { saat: 4, raum: 10, kind: ['holen'], frage: { holen: 'Z5·An' }, antwort: alle, lage: { holen: 'holen', knapp: false, folgt: true } });
  assert.ok(x.txt.includes('Das sind zu viele. Ich lege welche zurück.'));
  assert.equal(x.b.rufe('wandle').filter((a) => a[1] === 'eischale').length, x.t.n);
  // Nichts geholt: Es fehlen welche.
  x = await besuch('H3', { saat: 5, raum: 10, kind: ['holen'], frage: { holen: 'Z5·An' }, lage: { holen: 'holen', knapp: false, folgt: true } });
  assert.ok(x.txt.includes('Es fehlen noch welche. Ich hole sie.'));
  // Wer die Ziffer lesen soll, sieht keine gemalten Eier.
  x = await besuch('H3', { saat: 6, raum: 10, kind: ['holen'], frage: { holen: 'Z20·An' }, lage: { knapp: false, folgt: true } });
  assert.equal(x.t.holen, 'ziffer');
  assert.ok(x.b.rufe('hole').find((a) => a[0] === 'rezept')[2].i >= 20);
  assert.ok(x.txt.includes('Mia, wie viele Eier brauchen wir?'));
});

// ---------- H1 Essen

test('H1 läuft mit jeder Frage durch; am Ende ist gegessen, abgeräumt, und der Besuch ist gegangen', async () => {
  const gesehen = new Set();
  for (const tellerWie of TELLER) for (const loeffelWie of LOEFFEL) for (const kuchenWie of KUCHEN) for (let saat = 1; saat <= 9; saat += 1) {
    const gast = ['baer', 'igel', 'maus', 'katze'][saat % 4], essen = ESSEN[saat % 3], raum = saat % 4 === 0 ? 3 : 5, folgt = false;
    const { r, b, t, lage, txt } = await besuch('H1', { saat, raum, kind: saat % 2 ? 'alle' : [], gast, antwort: saat % 5 === 1 ? stumm : zufaellig(saat), lage: { tellerWie, loeffelWie, kuchenWie, essen, folgt, davor: saat % 6 === 0 ? 'H3' : null } });
    const hier = `${tellerWie} ${loeffelWie} ${kuchenWie} ${saat}`;
    assert.equal(r.ende, 'fertig', hier);
    // Im Zahlenraum bis 3 sitzen drei am Tisch. Sonst kommen ein oder zwei Besucher.
    assert.equal(t.P, raum === 3 ? 3 : b.rufe('setzeFigur').length);
    assert.ok(t.P >= 3 && t.P <= PLAETZE && (raum === 3 || t.P >= 4), hier);
    gesehen.add(`P${t.P}`).add(t.essen).add(t.mehr ? 'mehr' : 'angesagt');
    // Für jeden stand ein Teller, ein Löffel rechts und eine Serviette links.
    const stell = b.rufe('schiebe').filter((a) => String(a[1]).startsWith('teller:'));
    assert.equal(new Set(stell.map((a) => a[1])).size, t.P, hier);
    // Am Ende liegt kein Löffel links.
    assert.ok(txt.includes('Jeder Platz hat einen Teller.'), hier);
    for (const art of ['loeffel', 'mundtuch', 'kuchenstueck', 'topf', 'strahl', 'tellervoll']) assert.equal(da(b, art).length, 0, `${hier}: ${art}`);
    assert.equal(b.dinge.filter((d) => d.art === 'teller' && String(d.ort).startsWith('teller:')).length, 0, hier);
    // Alle haben gesessen, jeder auf seinem Platz; der Besuch ist wieder gegangen.
    assert.equal(t.sitzt.length, t.P, hier);
    assert.deepEqual(t.besuch, []);
    if (raum > 3) assert.ok(txt.includes('Es klingelt. Ich mache auf.') && txt.includes('Guten Tag.'), hier); else assert.ok(!txt.includes('Es klingelt. Ich mache auf.'));
    if (t.mehr) assert.ok(txt.includes('Da ist noch jemand mitgekommen.') && txt.some((s) => /^Jetzt brauchen wir \p{L}+ Teller\.$/u.test(s)), hier);
    assert.ok(txt.includes('Guten Appetit.') && txt.includes('Mia, gehen wir noch einmal raus?'), hier);
    // Nach dem Backen kommen sie nicht noch einmal herein und waschen sich nicht noch einmal die Hände.
    if (saat % 6 === 0) { assert.ok(!txt.includes('Zuerst waschen wir uns die Hände.')); assert.equal(t.essen, 'Kuchen'); }
    assert.ok(lage.bleibt === true || lage.bleibt === false);
    assert.ok(t.gefragt <= FRAGEN_MAX + 1, `${hier}: ${t.gefragt}`);
    for (const g of b.gesprochen.filter((x) => x.figur === S)) assert.doesNotMatch(g.text, ZAHLWORT, g.text);
    for (const s of txt.filter((x) => x.includes('Mia'))) assert.match(s, /^Mia, .*\?$/u);
    // Die Besucher reden nicht mit: höchstens Gruß, Dank und Abschied.
    for (const g of b.gesprochen.filter((x) => ![S, 'eule', gast].includes(x.figur))) assert.ok(['Guten Tag.', 'Danke schön. Das schmeckt gut.', 'Danke für das Essen. Auf Wiedersehen.', 'Das war schön bei euch. Auf Wiedersehen.'].includes(g.text), g.text);
  }
  for (const x of ['P3', 'P4', 'P5', 'Suppe', 'Nudeln', 'Kuchen', 'mehr', 'angesagt']) assert.ok(gesehen.has(x), x);
  await assert.rejects(besuch('H1', { gast: null }), /braucht es einen Gast/);
});

test('H1: Wer jedem zwei Stücke gibt, verteilt gerecht; wer die Löffel links hinlegt, sieht sie nach rechts wandern', async () => {
  // Reihum auf die Teller: gerecht.
  let i = 0;
  const reihum = (m, a) => { if (m !== 'ziehe') return null; const w = { ding: a[0][0], ziel: a[1][i % a[1].length], ort: null }; i += 1; return w; };
  let x = await besuch('H1', { saat: 2, kind: ['kuchen'], frage: { kuchen: 'Z12·Ma' }, antwort: reihum, lage: { essen: 'Kuchen', tellerWie: 'ohne', loeffelWie: 'ohne', nb: 1 } });
  assert.equal(x.t.kuchenWie, 'verteilen');
  assert.ok(x.txt.includes('Mia, gibst du jedem gleich viele?') && x.txt.includes('Jeder hat zwei Stücke.'));
  assert.ok(!x.txt.includes('Eins für dich.'), 'die Eule muss nicht noch einmal verteilen');
  // Alles auf einen Teller: Die Eule verteilt noch einmal reihum.
  const einer = (m, a) => (m === 'ziehe' ? { ding: a[0][0], ziel: a[1][0], ort: null } : null);
  x = await besuch('H1', { saat: 2, kind: ['kuchen'], frage: { kuchen: 'Z12·Ma' }, antwort: einer, lage: { essen: 'Kuchen', tellerWie: 'ohne', loeffelWie: 'ohne', nb: 1 } });
  assert.ok(x.txt.includes('Eins für dich.') && x.txt.includes('Jeder hat zwei Stücke.'));
  // Löffel: immer auf die linke Seite gelegt.
  const links = (m, a) => (m === 'ziehe' ? { ding: a[0][0], ziel: a[1].find((z) => z.startsWith('links:')), ort: null } : null);
  x = await besuch('H1', { saat: 3, kind: ['loeffel'], frage: { loeffel: 'R3·Ma' }, antwort: links, lage: { essen: 'Suppe', tellerWie: 'ohne', nb: 1 } });
  assert.equal(x.t.loeffelWie, 'legen');
  assert.equal(x.txt.filter((s) => s === 'Das ist rechts.').length, x.t.P0);
  const zuletzt = {};
  for (const a of x.b.rufe('schiebe')) if (/^(links|rechts):/.test(String(a[1]))) zuletzt[a[0].nr] = a[1];
  assert.ok(Object.values(zuletzt).length === x.t.P0 && Object.values(zuletzt).every((o) => o.startsWith('rechts:')));
  // Stühle: Fehlen welche, kommen sie von der Wand.
  x = await besuch('H1', { saat: 4, kind: ['stuehle'], antwort: zufaellig(4), lage: { essen: 'Nudeln', ohneStuhl: 2, nb: 1, mehr: false } });
  assert.ok(x.txt.includes('Mia, reichen die Stühle für alle?') && x.txt.includes('Dieser Teller hat keinen Stuhl.') && x.txt.includes('Mia, wie viele Stühle fehlen?') && x.txt.includes('Ich hole sie von der Wand.'));
  assert.equal(x.b.rufe('schiebe').filter((a) => String(a[1]).startsWith('stuhl:')).length, 2);
});

// ---------- Der Tag

test('Ein Tag mit Zuhause: Wer das Haus wählt, geht hin; erst backen, dann essen; wer bleibt, beendet den Tag zu Hause', async () => {
  assert.deepEqual(JE_BESUCH.zuhause, [1, 2]);
  assert.deepEqual(ZULETZT.zuhause, ['H1']);
  for (const v of ['H1', 'H3']) assert.ok(GEBAUT_TAG.has(v));
  let geblieben = 0, zurueck = 0, beides = 0;
  for (let saat = 1; saat <= 40; saat += 1) {
    besetze('dino');
    const stand = L.leererStand('Mia', { alter: 6, tier: 'dino' }), z = zufallMit(saat + 7), bleibt = saat % 2 === 0;
    nachAlter(inhalt, stand, 6);
    // Das Kind wählt immer das Haus, solange sein Schild zur Wahl steht.
    const kind = (m, a) => {
      if (m === 'tippe') { const w = a[0].includes('schild:zuhause') ? 'schild:zuhause' : a[0][Math.floor(z() * a[0].length)]; return w && typeof w === 'object' && 'wert' in w ? w.wert : w; }
      if (m === 'karten') return a[0][Math.floor(z() * a[0].length)];
      if (m === 'daumen') return b.gesprochen.at(-1).text === 'Mia, gehen wir noch einmal raus?' ? !bleibt : z() < 0.5;
      if (m === 'ziehe') return { ding: a[0].at(-1), ziel: a[1][Math.floor(z() * a[1].length)], ort: null };
      return true;
    };
    const b = attrappeQuer(Array.from({ length: 2000 }, () => kind));
    let t = Date.parse('2026-12-02T08:00:00Z');
    const stationen = [], zeige = b.zeigeStation;
    b.zeigeStation = async (k) => { stationen.push(k.LAYOUT.id); return zeige(k); };
    const ende = await spieleTagQuer({ inhalt, stand, buehne: b, minuten: 10, jetzt: () => (t += 500), zufall: zufallMit(saat) });
    const d = stand.tag, txt = text(b), hier = `Saat ${saat}: ${d.gespielt} ${ende}`;
    // Der erste Besuch zu Hause: ein oder zwei Vorhaben direkt nacheinander.
    const ab = d.gespielt.findIndex((v) => v.startsWith('H')), daheim = [];
    for (let j = ab; j >= 0 && d.gespielt[j]?.startsWith('H'); j += 1) daheim.push(d.gespielt[j]);
    assert.ok(daheim.length >= 1 && daheim.length <= 2, hier);
    assert.equal(d.besucht[1], 'zuhause', hier);
    assert.ok(txt.includes('Wir gehen nach Hause.'), hier);
    // Gibt es beides, wird erst gebacken und dann der Kuchen gegessen.
    if (daheim.length === 2) { beides += 1; assert.deepEqual(daheim, ['H3', 'H1'], hier); assert.ok(txt.includes('Er ist noch heiß. Wir decken solange den Tisch.') && txt.includes('Es gibt Kuchen. Gleich kommt noch Besuch.') || txt.some((s) => s.startsWith('Kuchen.') || s === 'Es gibt Kuchen.' || s === 'Heute gibt es Kuchen.'), hier); }
    assert.equal(txt.filter((s) => s === 'Mia, gehen wir noch einmal raus?').length >= 1, true, hier);
    if (bleibt) {
      // Der Tag endet zu Hause: kein Abschied an der Kreuzung.
      geblieben += 1;
      assert.equal(ende, 'heim', hier);
      assert.ok(d.beendet && !d.muede);
      assert.equal(b.station, 'zuhause');
      assert.equal(txt.at(-1), 'Ich schlafe mich jetzt aus. Bis morgen.');
      assert.ok(!txt.includes('Dann schlafe ich mich aus.'));
      assert.equal(txt.filter((s) => s === 'Mia, gehen wir noch einmal raus?').length, 1);
    } else {
      // Sie gehen wieder hinaus: Der Tag geht an der Kreuzung weiter.
      zurueck += 1;
      const i = stationen.indexOf('zuhause');
      assert.ok(stationen.slice(i).includes('kreuzung'), hier);
      assert.ok(txt.includes('Dann gehen wir wieder zur Kreuzung.') && txt.includes('Da ist wieder der Wegweiser.'), hier);
      assert.ok(['muede', 'heim'].includes(ende), hier);
    }
    assert.equal(new Set(d.gespielt).size, d.gespielt.length);
    for (const s of txt.filter((x) => x.includes('Mia'))) assert.match(s, /^Mia, .*[?.]$/u);
  }
  assert.ok(geblieben >= 15 && zurueck >= 15 && beides >= 5, `${geblieben} ${zurueck} ${beides}`);
});

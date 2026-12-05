// Paket Q10 (docs/stationen.md): die Küche mit H3 „Kuchen backen“ und H1 „Essen“, das Kinderzimmer mit
// H2 „Aufräumen“ und dem Verstecken.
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
import { KISTEN, BOX, BUCH, LAGE, SUCHEN, versuche } from '../js/stationen/zuhause/H2.js';
import { gemeinsam, STAPEL, OHNE_TIPP_MAX } from '../js/stationen/zuhause/bildspiel.js';
import { FRAGEN_MAX } from '../js/stationen/zuhause/szene.js';
import { ZUHAUSE, GEBAUT_TAG, JE_BESUCH, ZULETZT, spieleTagQuer } from '../js/quer/tageslauf.js';
import { kuechenstelle, zimmerstelle, ort, TISCH, KUECHE, PLAETZE, ZIMMER, VERSTECKE } from '../js/quer/kulissen/zuhause.js';
import { feldSeite, Q, BREITE, HOEHE, LEISTE } from '../js/quer/kulissen/kreuzung.js';
import { MASS, BUECHER, GLAS, SAEFTE, glasNr, menge, standFuer } from '../js/quer/hausdinge.js';
import { dingBild } from '../js/quer/dinge.js';
import { ALLGEMEIN } from '../js/skript/saetze.js';
import { grussVon, merkeGruesse } from '../js/skript/gruss.js';
import { attrappeQuer, lies, raetselBereit } from './hilfen.mjs';
// Diese Tests prüfen die Sätze der mittleren Sprachgruppe, auch bei Kindern unter 4 oder ab 6 (js/sprachgruppe.js).
const mittel = (s) => { s.profil.sprache = 'mittel'; return s; };

const S = L.SPIELER;
const zufallMit = (saat) => { let a = saat >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const text = (b) => b.gesprochen.map((g) => lies(g));
const ZAHLWORT = /\b(eins|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn)\b/iu;

const zufaellig = (saat) => { const z = zufallMit(saat + 99); return (m, a) => {
  if (m === 'karten' || m === 'tippe') { const w = a[0][Math.floor(z() * a[0].length)]; return w && typeof w === 'object' && 'wert' in w ? w.wert : w; }
  if (m === 'daumen') return z() < 0.5;
  if (m === 'ziehe') return z() < 0.2 ? null : { ding: a[0][Math.floor(z() * a[0].length)], ziel: a[1][Math.floor(z() * a[1].length)], ort: null };
  return true;
}; };
const stumm = () => null;

// Ein Besuch. kind: die Schritte des Spielers (ohne Vorsilbe) oder 'alle'. frage: { schritt: 'Z5·An' }.
async function besuch(id, { saat = 1, kind = [], antwort = stumm, gast = 'hase', raum = 5, frage = {}, lage: fest = {}, alter = 6, stand: vorher = null } = {}) {
  const stand = vorher ?? mittel(L.leererStand('Mia', { alter }));
  if (!vorher) nachAlter(inhalt, stand, alter);
  let lage;
  const rahmen = ZUHAUSE[id].rahmen, vorhaben = inhalt.vorhaben[id], b = attrappeQuer(Array.from({ length: 300 }, () => (m, a) => antwort(m, a, lage)));
  // 'alle' meint die Schritte ohne den Stoff der ersten Klasse; den prüft test/erstklasse.test.mjs.
  const erste = (s) => s.fragen.some((fr) => inhalt.faehigkeit[fr.split('·')[0]].klasse === 1);
  const eigen = kind === 'alle' ? vorhaben.schritte.filter((s) => !erste(s)).map((s) => s.id) : kind.map((x) => `${id}.${x}`);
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
const GRUSSWORT = Object.entries(ALLGEMEIN).filter(([k]) => /^(gruss|tschuess)\./.test(k)).flatMap(([, l]) => l);
const da = (b, art) => b.dinge.filter((d) => d.art === art);

// ---------- Sätze und Darstellung

test('Zuhause: Jeder Satz hält die Regeln; der Name steht nur in Fragen und Bitten', () => {
  for (const [k, liste] of Object.entries(saetze)) for (const s of liste) {
    assert.deepEqual(pruefeSatz(s), [], `${k}: ${s}`);
    if (s.includes('{name}')) assert.match(s, /^\{name\}, .*[?.!]$/u, k);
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
    for (const g of b.gesprochen.filter((x) => x.figur === S && !x.antwort)) assert.doesNotMatch(g.text, ZAHLWORT, g.text);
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

test('H3 Zerlegen: Die Eier kommen aus zwei Kartons; am Ende liegen genau so viele da, wie das Rezept zeigt', async () => {
  const { ZERLEGEN, zerlegenFuer } = await import('../js/stationen/zuhause/zerlegen.js');
  assert.deepEqual(['Ma', 'Er', 'Vo', 'Pr'].map(zerlegenFuer), ZERLEGEN);
  for (const wie of ZERLEGEN) for (let saat = 1; saat <= 10; saat += 1) {
    let lagen = null;
    const zieht = (m, a, lage) => {
      lagen = lage;
      if (m === 'ziehe' && a[1][0] === 'ablage') return saat % 4 === 2 && lage.t.ab.length >= 2 ? null : { ding: a[0][saat % 2 ? 0 : a[0].length - 1], ziel: 'ablage', ort: null };
      return zufaellig(saat)(m, a, lage);
    };
    const gast = saat % 3 ? 'igel' : null;
    const raum = [3, 5, 10][saat % 3], x = await besuch('H3', { saat, raum, gast, kind: ['zerlegen'], antwort: saat % 6 === 1 ? stumm : zieht, lage: { zerlegen: wie, folgt: true } });
    const hier = `${wie} ${saat}`, t = x.t;
    assert.equal(x.r.ende, 'fertig', hier);
    assert.ok(t.n >= 3 && t.n <= Math.min(6, raum), hier);
    // Zerlegen gibt es in allen drei Zahlenräumen; gewertet wird im Zahlenraum des Laufs.
    for (const e of x.r.ergebnisse.filter((y) => y.schritt === 'H3.zerlegen')) assert.equal(e.key, `Z14@${raum}`, hier);
    // Genau n Eier wurden aufgeschlagen.
    assert.equal(x.b.rufe('wandle').filter((a) => a[1] === 'eischale').length, t.n, hier);
    assert.ok(x.txt.includes('Im Kühlschrank ist noch ein Karton.') && x.txt.includes('Jetzt haben wir genug.'), hier);
    const frage = { machen: /^Mia, holst du \p{L}+ Eier anders aus den zwei Kartons\?$/u, erkennen: /^Mia, wie viele Eier sind es zusammen\?$/, vorhersagen: /^Mia, wie viele nehmen wir aus dem anderen\?$/, pruefen: /^Mia, stimmt das\?$/ }[wie];
    assert.ok(x.txt.some((s) => frage.test(s)), hier);
    // Was die Eule am Ende über die zwei Teile sagt, stimmt.
    const wort = (w) => ['eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben'].indexOf(w.toLowerCase()) + 1;
    for (const s of x.txt) { const m = /^(\p{L}+) und (\p{L}+) sind zusammen (\p{L}+)\.$/u.exec(s); if (m) assert.equal(wort(m[1]) + wort(m[2]), wort(m[3]), `${hier}: ${s}`); }
    assert.ok(lagen || saat % 6 === 1);
  }
  // Ohne Vorgabe richtet sich die Fassung nach der geplanten Frage; Vorhersagen ist mal „der andere Teil“, mal „andersherum“.
  const fassungen = new Set();
  for (let saat = 1; saat <= 12; saat += 1) {
    const x = await besuch('H3', { saat, kind: ['zerlegen'], frage: { zerlegen: 'Z14·Vo' }, lage: { folgt: true } });
    fassungen.add(x.t.zerlegen);
  }
  assert.deepEqual([...fassungen].sort(), ['tauschen', 'vorhersagen']);
  // Tauschen: erst a und c, dann c und a. Beide Male sind es gleich viele, und die Teile sind verschieden.
  for (let saat = 1; saat <= 10; saat += 1) for (const wahl of ['richtig', 'falsch', null]) {
    const x = await besuch('H3', { saat, raum: saat % 3 ? 10 : 5, kind: ['zerlegen'], alter: 7, antwort: (m, a, lage) => (m === 'karten' ? (wahl === 'richtig' ? lage.t.n : wahl ? lage.t.n + 1 : null) : null), lage: { zerlegen: 'tauschen', folgt: true } });
    const t = x.t, hier = `${saat} ${wahl}`;
    assert.equal(x.r.ende, 'fertig', hier);
    const wort = (w) => ['eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben'].indexOf(w.toLowerCase()) + 1;
    const teile = x.txt.map((s) => /^(\p{L}+) und (\p{L}+) sind zusammen (\p{L}+)\.$/u.exec(s)).filter(Boolean).map((m) => m.slice(1).map(wort));
    assert.equal(teile.length, 2, hier);
    assert.deepEqual(teile[1], [teile[0][1], teile[0][0], t.n], hier);
    assert.notEqual(teile[0][0], teile[0][1], hier);
    assert.ok(x.txt.includes('Mia, wie viele Eier sind es dann zusammen?') && x.txt.includes('Wieder gleich viele. Egal, womit wir anfangen.'), hier);
    assert.equal(x.b.rufe('wandle').filter((a) => a[1] === 'eischale').length, t.n, hier);
    const e = x.r.ergebnisse.filter((g) => g.schritt === 'H3.zerlegen').map((g) => [g.perspektive, g.r]);
    if (wahl && e.length) assert.deepEqual(e, [['Vo', wahl === 'richtig' ? 1 : 0]], hier);
    if (!wahl) assert.deepEqual(e, [], hier);
  }
});

test('H3 Eier: Gleich nach dem Eierzählen fährt die Ansicht wieder hinaus; aufgeschlagen wird in der weiten Ansicht', async () => {
  for (let saat = 1; saat <= 12; saat += 1) for (const kind of [[], ['noch']]) {
    const hier = `${saat} ${kind}`;
    const { r, b } = await besuch('H3', { saat, raum: 10, kind, antwort: zufaellig(saat), lage: { knapp: false, folgt: false } });
    assert.equal(r.ende, 'fertig', hier);
    const p = b.protokoll, erstesAufschlagen = p.findIndex((e) => e.m === 'schiebe' && e.a[1] === 'schuessel');
    assert.ok(erstesAufschlagen > 0, hier);
    const ansichten = p.slice(0, erstesAufschlagen).filter((e) => e.m === 'ansicht').map((e) => e.a[0]);
    assert.deepEqual(ansichten.slice(-2), ['eier', 'weit'], hier);
    assert.equal(b.ansichtName, 'weit', hier);
  }
});

test('H3 Gewicht: Beim Aufräumen ist der Eierkarton schwerer als das Rezept; wer es behauptet, liegt manchmal falsch', async () => {
  for (const schwer of ['tragen', 'pruefen']) for (let saat = 1; saat <= 16; saat += 1) {
    const gast = saat % 3 ? 'baer' : null, recht = saat % 2 === 1, hier = `${schwer} ${saat}`;
    let ziele = null, sagte = null, ohneSchuessel = null;
    const { r, t, txt } = await besuch('H3', { saat, gast, kind: ['schwer'], frage: { schwer: schwer === 'pruefen' ? 'G3·Pr' : 'G3·An' }, antwort: (m, a, lage) => {
      if (schwer === 'tragen' && m === 'tippe' && a[0].length === 2 && lage.t.rezept && a[0].includes(lage.t.rezept)) { ohneSchuessel = !lage.t.schuessel; ziele = a[0]; return recht ? a[0][1] : a[0][0]; }
      if (schwer === 'pruefen' && m === 'daumen' && !sagte) { ohneSchuessel = !lage.t.schuessel; sagte = true; return true; }
      return null;
    } });
    assert.equal(r.ende, 'fertig', hier);
    assert.equal(t.schwer, schwer);
    // Die Schüssel ist schon an der Spüle: Auf dem Tisch liegen nur Rezept und Eierkarton zum Vergleichen.
    assert.equal(ohneSchuessel, true, hier);
    const ich = txt.indexOf('Ich trage das Schwere.');
    assert.ok(ich > 0 && txt.at(-1) !== 'Ich trage das Schwere.', hier);
    if (schwer === 'tragen') {
      assert.ok(ziele && txt[ich + 1] === 'Mia, was ist schwerer zu tragen?', `${hier}: ${txt.slice(ich, ich + 3).join(' | ')}`);
      // Getippt werden können das Rezept und der Karton; richtig ist der Karton.
      assert.equal(ziele[0].art, 'rezept');
      assert.equal(ziele[1].art, 'eikarton');
    } else {
      const behauptung = txt[ich + 1];
      assert.ok(['Der Eierkarton ist schwerer.', 'Das Rezept ist schwerer.'].includes(behauptung), behauptung);
      assert.equal(txt[ich + 2], 'Mia, stimmt das?');
    }
    // Danach sagt die Eule, was schwerer ist, und der Karton wird getragen. Erst dann wird aufgeräumt. Hat die
    // Figur des Spielers schon richtig gesagt, was schwerer ist, sagt die Eule nur noch, warum.
    const k = Math.max(txt.indexOf('Der Eierkarton ist schwerer. Da sind Eier drin.'), txt.indexOf('Da sind Eier drin.'));
    assert.ok(k > ich, hier);
    assert.equal(txt[k + 1], 'Ich trage den Karton mit beiden Händen.');
    assert.ok(txt.indexOf('Die Uhr klingelt. Der Kuchen ist fertig.') > k);
  }
});

test('H3 Dazutun und Wegnehmen selbst machen: Eier dazuholen, bis es genug sind; Eier hineinlegen, bis noch wenige liegen', async () => {
  // Dazuholen: Der Spieler zieht so viele aus dem neuen Karton, wie er mag. Am Ende liegen genau n Eier da.
  let gewertet = 0;
  for (let saat = 1; saat <= 12; saat += 1) for (const wieviel of [0, 1, 2, 9]) {
    const zieht = (m, a, lage) => {
      if (m !== 'ziehe') return zufaellig(saat)(m, a, lage);
      const t = lage.t, schon = t.ab.length - t.K;
      return a[1][0] === 'ablage' && schon < wieviel ? { ding: a[0][0], ziel: 'ablage', ort: null } : null;
    };
    const x = await besuch('H3', { saat, raum: 10, kind: ['neu'], frage: { neu: 'Z16·Ma' }, alter: 7, antwort: zieht, lage: { knapp: true, folgt: true } });
    const t = x.t, d = t.n - t.K, hier = `${saat} ${wieviel}`;
    assert.equal(x.r.ende, 'fertig', hier);
    assert.ok(x.txt.includes(`Mia, holst du Eier dazu, bis es ${['', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs'][t.n]} sind?`), hier);
    assert.equal(x.b.rufe('wandle').filter((a) => a[1] === 'eischale').length, t.n, hier);
    const e = x.r.ergebnisse.filter((g) => g.schritt === 'H3.neu').map((g) => [g.perspektive, g.r]);
    if (!wieviel) assert.deepEqual(e, [], hier); else if (e.length) { gewertet += 1; assert.deepEqual(e, [['Ma', wieviel === d ? 1 : 0]], hier); }
  }
  assert.ok(gewertet > 10);
  // Hineinlegen: Was zu viel liegt, legt der Gast hinein; am Ende sind alle Eier aufgeschlagen.
  for (let saat = 1; saat <= 12; saat += 1) for (const wieviel of [0, 1, 2, 3, 6]) {
    let ziel = null;
    const legt = (m, a, lage) => {
      if (m !== 'ziehe' || a[1][0] !== 'schuessel') return zufaellig(saat)(m, a, lage);
      ziel ??= lage.t.ab.length - wieviel;
      return lage.t.ab.length > ziel ? { ding: a[0][0], ziel: 'schuessel', ort: null } : null;
    };
    const x = await besuch('H3', { saat, raum: 10, kind: ['schuessel'], frage: { schuessel: 'Z17·Ma' }, alter: 7, antwort: legt, lage: { holen: 'ohne', knapp: false, folgt: true } });
    const t = x.t, hier = `${saat} ${wieviel}`;
    assert.equal(x.r.ende, 'fertig', hier);
    assert.equal(x.b.rufe('wandle').filter((a) => a[1] === 'eischale').length, t.n, hier);
    const frage = x.txt.find((s) => /^Mia, legst du Eier hinein, bis noch (\p{L}+) (liegen|liegt)\?$/u.test(s));
    if (t.n < 3) { assert.ok(!frage, hier); continue; }
    assert.ok(frage, hier);
    const m = ['eins', 'zwei', 'drei'].indexOf(/noch (\p{L}+)/u.exec(frage)[1]) + 1;
    const e = x.r.ergebnisse.filter((g) => g.schritt === 'H3.schuessel').map((g) => [g.perspektive, g.r]);
    if (!wieviel) assert.deepEqual(e, [], hier); else if (e.length) { gewertet += 1; assert.deepEqual(e, [['Ma', t.n - Math.min(wieviel, t.n) === m ? 1 : 0]], hier); }
    assert.ok(!x.txt.includes('Mia, wie viele Eier liegen noch da?'), hier);
  }
  assert.ok(gewertet > 25);
});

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
    if (raum > 3) assert.ok(txt.includes('Es klingelt. Ich mache auf.') && b.gesprochen.some((x) => x.figur === t.sitzt.find((w) => ![S, 'eule', gast].includes(w)) && GRUSSWORT.includes(x.text)), hier); else assert.ok(!txt.includes('Es klingelt. Ich mache auf.'));
    // Kommt Besuch, grüßt jeder mit seinem Wort, auch die Figur des Spielers; geht er, verabschiedet sich jeder.
    if (raum > 3) for (const art of ['gruss', 'tschuess']) for (const w of [S, 'eule', gast, ...b.rufe('setzeFigur').map((a) => a[0]).filter((w) => ![S, 'eule', gast].includes(w))]) {
      assert.ok(b.gesprochen.some((x) => x.figur === w && x.text === ALLGEMEIN[grussVon(w, art)][0]), `${hier}: ${w} ${art}`);
    }
    if (t.mehr) assert.ok(txt.includes('Da ist noch jemand mitgekommen.') && txt.some((s) => /^Jetzt brauchen wir \p{L}+ Teller\.$/u.test(s)), hier);
    assert.ok(txt.includes('Guten Appetit.') && txt.includes('Mia, gehen wir noch einmal raus?'), hier);
    // Nach dem Backen kommen sie nicht noch einmal herein und waschen sich nicht noch einmal die Hände.
    if (saat % 6 === 0) { assert.ok(!txt.includes('Zuerst waschen wir uns die Hände.')); assert.equal(t.essen, 'Kuchen'); }
    assert.ok(lage.bleibt === true || lage.bleibt === false);
    assert.ok(t.gefragt <= FRAGEN_MAX + 1, `${hier}: ${t.gefragt}`);
    for (const g of b.gesprochen.filter((x) => x.figur === S && !x.antwort)) assert.doesNotMatch(g.text, ZAHLWORT, g.text);
    for (const s of txt.filter((x) => x.includes('Mia'))) assert.match(s, /^Mia, .*\?$/u);
    // Die Besucher reden nicht mit: höchstens Gruß, Dank und Abschied.
    for (const g of b.gesprochen.filter((x) => ![S, 'eule', gast].includes(x.figur))) assert.ok([...GRUSSWORT, 'Danke schön. Das schmeckt gut.', 'Danke für das Essen.', 'Das war schön bei euch.'].includes(g.text), g.text);
  }
  for (const x of ['P3', 'P4', 'P5', 'Suppe', 'Nudeln', 'Kuchen', 'mehr', 'angesagt']) assert.ok(gesehen.has(x), x);
  await assert.rejects(besuch('H1', { gast: null }), /braucht es einen Gast/);
});

test('H1 Saft: je Besuch eine Fassung; gleich viel Saft bleibt beim Umschütten gleich viel; am Ende sind die Gläser weg', async () => {
  const { SAFT, saftFuer, saftStufe, saftPaare, strichFuer } = await import('../js/stationen/zuhause/saft.js');
  assert.deepEqual(['Er', 'Vo', 'Pr'].map(saftFuer), ['erkennen', 'vorhersagen', 'pruefen']);
  // Die Menge hängt von der Breite ab: Der volle hohe Becher reicht im breiten Glas bis zum untersten Strich.
  assert.equal(strichFuer(standFuer(2, menge(1, 104))), 0);
  assert.ok(Math.abs(menge(0, 76) - menge(2, standFuer(2, menge(0, 76)))) < 1e-6);
  // Die Stufe folgt der Schätzung im Bereich Größen, ohne Schätzung dem Alter.
  assert.deepEqual([3, 5, 6].map((alter) => saftStufe({ profil: { alter } })), [1, 2, 3]);
  assert.equal(saftStufe({ schaetzung: { bereiche: { groessen: { staerke: 5.6 } } }, profil: { alter: 3 } }), 3);
  // Stufe 2: Das breitere Glas hat mehr und steht nicht tiefer. Stufe 3: Der Saft steht im volleren Glas tiefer,
  // oder er steht im schmaleren höher und es ist wirklich mehr. Immer ist der Unterschied deutlich.
  for (const stufe of [2, 3]) {
    const paare = saftPaare(stufe);
    assert.deepEqual(new Set(paare.map((p) => p.art)), new Set(['hoeher', 'breiter']));
    for (const { glaeser: [a, c] } of paare) {
      const [mehr, weniger] = menge(...a) > menge(...c) ? [a, c] : [c, a];
      assert.ok(GLAS.b[a[0]] !== GLAS.b[c[0]] && menge(...mehr) >= 1.5 * menge(...weniger));
      if (stufe === 2) assert.ok(GLAS.b[mehr[0]] > GLAS.b[weniger[0]] && mehr[1] >= weniger[1]);
      else assert.ok((GLAS.b[mehr[0]] > GLAS.b[weniger[0]]) === (mehr[1] < weniger[1]));
    }
  }
  // Das Saftglas ist das durchsichtige Glas mit dem Saft, nicht das Glas mit Kugeln aus der ersten Klasse.
  const { dingBild } = await import('../js/quer/dinge.js');
  assert.ok(dingBild('saftglas', glasNr({ form: 2, stand: 30, farbe: 1 })).includes(SAEFTE[1][0]));
  const inhaltVon = (g) => menge(g.form, g.stand);
  for (const saftWie of SAFT) for (const saftStufe of [1, 2, 3]) for (let saat = 1; saat <= 8; saat += 1) {
    if (saftWie !== 'erkennen' && saftStufe > 1) continue;
    const recht = (m, a, lage) => {
      if (m === 'tippe') { const z = a[0]; if (!lage.t.glaeser.length) return null; return z[0]?.ort ? 0 : lage.t.glaeser.reduce((x, g) => (inhaltVon(g) > inhaltVon(x) ? g : x)).ding; }
      return m === 'daumen' && a.length === 0 ? null : null;
    };
    const x = await besuch('H1', { saat, kind: ['saft'], frage: { saft: 'G4·Er' }, antwort: saat % 3 ? recht : zufaellig(saat), lage: { saftWie, saftStufe, tellerWie: 'ohne', loeffelWie: 'ohne', kuchenWie: 'ohne', folgt: true } });
    const hier = `${saftWie} ${saftStufe} ${saat}`;
    assert.equal(x.r.ende, 'fertig', hier);
    assert.equal(da(x.b, 'saftglas').length, 0, hier);
    assert.equal(x.t.getrunken, saftWie !== 'ohne', hier);
    assert.equal(x.txt.includes('Ich habe Durst.'), saftWie !== 'ohne', hier);
    if (saftWie === 'erkennen') assert.ok(x.txt.includes('Mia, in welchem Glas ist mehr Saft?') && (saat % 3 === 0 || /Hier steht der Saft höher\. Hier ist mehr\.|Das Glas ist viel breiter\. Hier ist mehr\./.test(x.txt)), hier);
    if (saftWie === 'vorhersagen') assert.ok(x.txt.includes('Mia, wie hoch steht er dann?') && x.txt.indexOf('Der Saft steht jetzt tiefer. Das Glas ist breiter.') > x.txt.indexOf('Mia, wie hoch steht er dann?'), hier);
    if (saftWie === 'pruefen') assert.ok(x.txt.includes('Mia, stimmt das?') && x.txt.includes('Es ist gleich viel. Das Glas ist nur breiter.'), hier);
    if (saftWie !== 'ohne') assert.deepEqual(x.b.rufe('ansicht').map((a) => a[0]), ['saft', 'weit'], hier);
  }
  // Ohne Vorgabe richtet sich die Fassung nach der geplanten Frage.
  const x = await besuch('H1', { saat: 2, kind: ['saft'], frage: { saft: 'G4·Pr' }, lage: { folgt: true } });
  assert.equal(x.t.saftWie, 'pruefen');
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

// ---------- H2 Kinderzimmer aufräumen

test('Kinderzimmer: Alles liegt im Bild; die Verstecke liegen hinter Vorhang und Zelt, in der Kiste und unter dem Hochbett', () => {
  const k = zimmerstelle('hase'), b = { L: k.LAYOUT };
  const drin = (o) => { const p = ort(o, b); assert.ok(p, o); assert.ok(p.x - p.rx >= 0 && p.x + p.rx <= BREITE * Q && p.y + p.ry <= (HOEHE - LEISTE) * Q + 1 && p.y - p.ry >= 0, `${o}: ${JSON.stringify(p)}`); return p; };
  for (let i = 0; i < 9; i += 1) drin(`zeug:${i}`);
  for (let i = 0; i < 3; i += 1) for (const o of [`steh:${i}`, `box:${i}`, `loch:${i}`]) drin(o);
  for (let i = 0; i < 4; i += 1) drin(`klotz:${i}`);
  for (let i = 0; i < BUECHER; i += 1) for (const o of [`buch:${i}`, `regal:${i}`]) drin(o);
  for (let i = 0; i < VERSTECKE.length; i += 1) for (const o of [`versteck:${i}`, `in:${i}`]) drin(o);
  for (const o of ['formenbox', 'ball', 'ball:auf', 'ball:unter', 'ball:neben', 'teddy', 'teddy:zwischen', 'teddy:neben', 'teddy:vor', 'tuer', 'tuerbild', 'vor:tuer']) drin(o);
  // Die Zimmertür ist rechts. Die Figuren stehen hinter dem, was am Boden liegt.
  for (const o of ['steh:2', 'box:2', 'regal:4']) assert.ok(ort(o, b).x < ort('tuer', b).x, o);
  for (const o of ['zeug:0', 'klotz:0', 'buch:0', 'formenbox']) assert.ok(ort(o, b).y > ort('steh:0', b).y, o);
  // Das Regal füllt sich von links nach rechts; unter dem Bett liegt tiefer als auf dem Bett.
  assert.ok(ort('regal:0', b).x < ort('regal:4', b).x && ort('ball:unter', b).y > ort('ball:auf', b).y);
  assert.equal(VERSTECKE.length, 4);
  for (const v of VERSTECKE) assert.match(v.wo, /^(hinter|in|neben|unter|vor|zwischen) de[mnr] \p{Lu}\p{L}+$/u);
  assert.equal(ZIMMER.kisten.length, 3);
  const bild = k.male(k.LAYOUT);
  assert.ok(bild.welt.length > 800 && bild.vorn.length > 500);
  assert.equal(b.L.form, 'zimmer');
});

test('H2 läuft mit jeder Frage durch; am Ende ist der Boden frei, die Bücher stehen der Größe nach, es wurde Verstecken gespielt', async () => {
  let n = 0, geblieben = 0, gegangen = 0;
  const gesehen = new Set();
  for (const kistenWie of KISTEN) for (const boxWie of BOX) for (const buchWie of BUCH) for (const lageWie of LAGE) for (const suchen of SUCHEN) {
    n += 1;
    const saat = n, gast = saat % 5 ? ['baer', 'igel', 'maus', 'katze'][saat % 4] : null, folgt = saat % 3 === 0;
    const { r, b, t, lage, txt, stand } = await besuch('H2', { saat, kind: saat % 2 ? 'alle' : [], gast, antwort: saat % 7 === 1 ? stumm : zufaellig(saat), lage: { kistenWie, boxWie, buchWie, lageWie, suchen, folgt, zuerstFrage: saat % 2 === 0 } });
    const hier = `${kistenWie} ${boxWie} ${buchWie} ${lageWie} ${suchen} ${saat}`;
    assert.equal(r.ende, 'fertig', hier);
    // Spielsachen und Klötze sind in Kisten und Box verschwunden; Bücher, Ball und Teddy sind an ihrem Platz.
    for (const art of ['spielzeug', 'klotz']) assert.equal(da(b, art).length, 0, `${hier}: ${art}`);
    assert.deepEqual(da(b, 'buch').sort((x, y) => x.hoch - y.hoch).map((d) => d.ort), [0, 1, 2, 3, 4].map((i) => `regal:${i}`), hier);
    assert.equal(da(b, 'spielball')[0].ort, 'ball:unter', hier);
    assert.equal(da(b, 'teddy')[0].ort, 'teddy:zwischen', hier);
    assert.ok(txt.includes('Jetzt ist der Boden frei.') && txt.includes('Jetzt stehen die Bücher vom kleinsten zum größten.'), hier);
    assert.ok(t.gefragt <= FRAGEN_MAX + 2, `${hier}: ${t.gefragt}`);
    // Gleiches Bild finden: ohne Gast immer; danach sind alle Karten wieder in der Dose.
    if (!gast) assert.ok(t.karten && txt.includes('Ein Bild ist auf beiden Karten.'), hier);
    if (t.karten) assert.equal(da(b, 'bildkarte').length + da(b, 'bildchen').length, 0, hier);
    // Verstecken gibt es nur mit Gast: Eule und Spieler drehen sich weg, der Gast sagt danach, wo er war.
    if (gast) {
      assert.ok(t.gespielt && txt.includes('Wir spielen Verstecken. Ich verstecke mich.'), hier);
      assert.deepEqual(b.rufe('dreheUm').map((a) => a[0]), ['eule', S, 'eule', S], hier);
      assert.ok(b.rufe('geheZu').some((a) => a[0] === gast && a[1] === `in:${t.versteck}`), hier);
      assert.ok(txt.includes(`Ich war ${VERSTECKE[t.versteck].wo}.`), hier);
      assert.deepEqual(txt.filter((s) => /^(Eins|Zwei|Drei)\.$/.test(s)), ['Eins.', 'Zwei.', 'Drei.'], hier);
      assert.ok(txt.includes('Mia, jetzt bist du dran. Versteck dich schnell!'), hier);
      // Niemand findet sofort: Die Eule schaut erst an einer anderen Stelle nach.
      assert.ok(txt.indexOf('Hier ist niemand.') > txt.indexOf('Drei.') && txt.indexOf('Hier ist niemand.') < txt.indexOf(`Ich war ${VERSTECKE[t.versteck].wo}.`), hier);
      assert.ok(b.rufe('fliegeZu').some((a) => /^bei:\d$/.test(a[1]) && a[1] !== `bei:${t.versteck}`), hier);
      gesehen.add(VERSTECKE[t.versteck].wo);
    } else assert.ok(!txt.some((s) => s.includes('Verstecken')), hier);
    // Folgt die Küche, gehen alle hinaus und niemand fragt. Sonst fragt die Eule, ob es noch einmal hinausgeht.
    if (folgt) { assert.equal(lage.bleibt, undefined); assert.ok(!txt.includes('Mia, gehen wir noch einmal raus?'), hier); for (const w of ['eule', S, ...(gast ? [gast] : [])]) assert.equal(b.wo[w], 'draussen', hier); } else {
      assert.ok(txt.includes('Mia, gehen wir noch einmal raus?'), hier);
      if (lage.bleibt) geblieben += 1; else gegangen += 1;
    }
    for (const e of Object.keys(stand.tag?.geuebt ?? {})) gesehen.add(e);
    for (const g of b.gesprochen.filter((x) => x.figur === S && !x.antwort)) assert.doesNotMatch(g.text, ZAHLWORT, g.text);
    for (const s of txt.filter((x) => x.includes('Mia'))) assert.match(s, /^Mia, .*[?.!]$/u);
  }
  assert.ok(geblieben > 10 && gegangen > 10, `${geblieben} ${gegangen}`);
  for (const v of VERSTECKE) assert.ok(gesehen.has(v.wo), v.wo);
});

// Gleiches Bild finden: Das Kind tippt immer das gleiche Bild an (oder ein falsches, oder gar nichts).
const bildKind = (wie) => (m, a, lage) => {
  const sp = lage?.t?.bildspiel;
  if (m !== 'tippe' || !sp || sp.liegt.length < 2) return null;
  const gleich = gemeinsam(sp.liegt[0].bilder, sp.liegt[1].bilder);
  if (wie === 'richtig') return gleich;
  return wie === 'falsch' ? a[0].find((z) => z.wert !== gleich).wert : null;
};

test('Gleiches Bild: Die Eule spielt mit; am Ende zählt sie die Karten, der Sieger bekommt einen Stern an der Tafel', async () => {
  for (const alter of [3, 5, 7]) {
    const { r, b, t, txt, stand } = await besuch('H2', { saat: alter, gast: null, alter, antwort: bildKind('richtig'), lage: { kistenWie: 'ohne', boxWie: 'ohne', buchWie: 'ohne', lageWie: 'ohne', folgt: true } });
    const hier = `${alter} Jahre`, sp = t.bildspiel, anzahl = sp.reihe.ich.length + sp.reihe.eule.length;
    assert.equal(r.ende, 'fertig', hier);
    // Jede Karte des Stapels geht an einen der beiden: Wer immer zuerst das gleiche Bild findet, hat alle.
    assert.ok(STAPEL.includes(anzahl), hier);
    assert.equal(sp.reihe.ich.length, anzahl, hier);
    assert.equal(t.sieger, 'ich', hier);
    assert.ok(txt.includes('Wir spielen um die Wette.') && txt.includes('Du hast mehr Karten. Du hast gewonnen.') && txt.includes('Dein Stern kommt an die Tafel.'), hier);
    // Die Figur des Spielers sagt das Bild, das sie gefunden hat; die Eule fragt nicht mehr.
    assert.ok(b.gesprochen.some((g) => g.figur === S && /^(Der|Die|Das) \p{Lu}\p{L}+!$/u.test(g.text)), hier);
    assert.ok(!txt.some((s) => s.includes('welches Bild ist auf beiden Karten')), hier);
    // Gezählt wird laut, erst die Karten der Eule, dann die des Spielers.
    assert.deepEqual(b.rufe('zaehleLaut').map((a) => a[0].length), [0, anzahl], hier);
    assert.deepEqual(stand.welt.zuhause.tafel, { eule: 0, ich: 1 }, hier);
    assert.equal(da(b, 'bildkarte').length + da(b, 'kartenruecken').length + da(b, 'bildchen').length + da(b, 'kartenstapel').length, 0, hier);
    assert.ok(b.rufe('hole').some((a) => a[0] === 'tafel'), hier);
  }
});

test('Gleiches Bild: Ist das Kind immer zu langsam, gewinnt die Eule; die Sterne bleiben von Besuch zu Besuch', async () => {
  let stand = null;
  for (let i = 0; i < 3; i += 1) {
    const x = await besuch('H2', { saat: 20 + i, gast: null, alter: 5, stand, antwort: bildKind('falsch'), lage: { kistenWie: 'ohne', boxWie: 'ohne', buchWie: 'ohne', lageWie: 'ohne', folgt: true } });
    stand = x.stand;
    assert.equal(x.t.sieger, 'eule');
    assert.ok(x.txt.includes('Ich habe mehr Karten. Diesmal habe ich gewonnen.') && x.txt.includes('Mein Stern kommt an die Tafel.'));
    // Das falsche Bild sagt die Figur des Spielers, und jemand sagt, dass es nur auf einer Karte ist.
    assert.ok(x.txt.some((s) => / ist nur auf einer Karte\.$/.test(s)));
    assert.equal(x.t.merk.tafel.eule, i + 1);
  }
  // Nach drei verlorenen Spielen ist die Eule langsamer als am Anfang.
  assert.ok(stand.welt.zuhause.bild.ms > 8000);
});

test('Gleiches Bild: Tippt das Kind gar nicht, hört die Eule nach ein paar Runden auf, ohne Stern', async () => {
  const { r, t, txt, stand, b } = await besuch('H2', { saat: 3, gast: null, alter: 4, antwort: stumm, lage: { kistenWie: 'ohne', boxWie: 'ohne', buchWie: 'ohne', lageWie: 'ohne', folgt: true } });
  assert.equal(r.ende, 'fertig');
  assert.equal(t.sieger, null);
  assert.equal(t.bildspiel.reihe.eule.length, OHNE_TIPP_MAX);
  assert.ok(txt.includes('Wir spielen ein andermal weiter.') && !txt.includes('Jetzt zählen wir die Karten.'));
  assert.deepEqual(stand.welt.zuhause.tafel, { eule: 0, ich: 0 });
  assert.equal(da(b, 'bildkarte').length + da(b, 'kartenruecken').length + da(b, 'bildchen').length + da(b, 'kartenstapel').length, 0);
});

test('Gleiches Bild: Ist ein Gast da, verabschiedet er sich vor dem Spiel und geht; gespielt wird zu zweit', async () => {
  for (const [saat, folgt] of [[31, false], [32, false], [33, true]]) {
    const { r, b, t, txt } = await besuch('H2', { saat, gast: 'igel', alter: 5, antwort: bildKind('richtig'), lage: { kistenWie: 'ohne', boxWie: 'ohne', buchWie: 'ohne', lageWie: 'ohne', suchen: 'ohne', bildkarten: true, folgt } });
    const hier = `${saat} ${folgt}`;
    assert.equal(r.ende, 'fertig', hier);
    assert.equal(t.ging, 'igel', hier);
    // Erst wird Verstecken gespielt, dann geht der Gast, dann kriechen Eule und Spieler ins Zelt.
    const heim = txt.findIndex((s) => s === 'Ich muss jetzt nach Hause.' || s === 'Ich gehe jetzt heim.');
    assert.ok(heim > txt.indexOf('Wir spielen Verstecken. Ich verstecke mich.'), hier);
    assert.ok(heim < txt.findIndex((s) => s === 'Wir spielen im Zelt.' || s === 'Komm, wir kriechen ins Zelt.'), hier);
    // Er winkt, der Spieler winkt zurück, und er geht vor dem Spiel hinaus, nur einmal.
    assert.ok(b.rufe('geste').some((a) => a[0] === 'igel' && a[1] === 'winken'), hier);
    assert.equal(b.wo.igel, 'draussen', hier);
    const sprichtNach = b.gesprochen.slice(b.gesprochen.findIndex((g) => g.text === 'Ich muss jetzt nach Hause.' || g.text === 'Ich gehe jetzt heim.') + 2);
    assert.ok(!sprichtNach.some((g) => g.figur === 'igel'), hier);
    assert.equal(t.bildspiel.reihe.ich.length + t.bildspiel.reihe.eule.length > 0, true, hier);
    if (!folgt) assert.ok(!txt.includes('Dann gehe ich jetzt nach Hause.'), hier);
  }
});

test('H2: Wer richtig einräumt, braucht keine Hilfe; was falsch liegt, legt der Gast um; das Versteck findet, wer hintippt', async () => {
  // Jedes Ding in seine Kiste, jeder Klotz in sein Loch, jedes Buch an seinen Platz, Ball und Teddy an ihren Ort.
  const recht = (m, a, lage) => {
    const t = lage.t;
    if (m === 'ziehe') {
      const d = a[0][0];
      if (d.art === 'spielzeug') return { ding: d, ziel: `box:${d.sorte}`, ort: null };
      if (d.art === 'klotz') return { ding: d, ziel: `loch:${d.form}`, ort: null };
      if (d.art === 'buch') return { ding: d, ziel: `regal:${d.hoch}`, ort: null };
      return { ding: d, ziel: d.art === 'spielball' ? 'ball:unter' : 'teddy:zwischen', ort: null };
    }
    if (m === 'tippe') { const z = a[0].find((x) => x?.wert === t.versteck); return z ? z.wert : null; }
    return null;
  };
  let x = await besuch('H2', { saat: 2, kind: 'alle', antwort: recht, lage: { kistenWie: 'selbst', boxWie: 'einwerfen', buchWie: 'ordnen', lageWie: 'ball', suchen: 'suchen', zuerstFrage: false, folgt: true } });
  for (const s of ['Mia, räumst du die Spielsachen ein?', 'Mia, steckst du jeden Klotz in sein Loch?', 'Mia, stellst du sie vom kleinsten zum größten?', 'Mia, legst du den Ball unter das Bett?', 'Jetzt liegt der Ball unter dem Bett.', 'Du hast mich gefunden.']) assert.ok(x.txt.includes(s), s);
  // Die Eule fragt mit dem Namen des versteckten Gasts, nicht „unser Gast“.
  assert.ok(x.txt.some((s) => /^Wo ist (der|die|das) \p{L}+\?$/u.test(s)) && x.txt.some((s) => /^Mia, weißt du, wo (der|die|das) \p{L}+ ist\? Zeig es mir\.$/u.test(s)));
  assert.ok(!x.txt.some((s) => s.includes('unser Gast')));
  for (const s of ['Den Rest räumen wir zusammen ein.', 'Hier passt er nicht hinein.', 'Dieses ist kleiner. Es kommt weiter nach links.', 'Hier bin ich.']) assert.ok(!x.txt.includes(s), s);
  assert.ok(!x.txt.some((s) => /\. (Die|Das|Der) kommt zu den \p{L}+\.$/u.test(s)));
  assert.equal(x.b.rufe('packe').filter((a) => a[0].art === 'spielzeug').length, 9);
  // Der gedrehte Klotz dreht sich, bevor er hineinfällt.
  assert.equal(x.b.rufe('wandle').filter((a) => a[1] === 'klotz').length, 2);
  // Der Spieler ist beim Verstecken zurückgekommen.
  assert.equal(x.b.wo[S], 'draussen');
  // Alles in die erste Kiste: Der Gast legt um, was nicht passt.
  const erste = (m, a) => (m === 'ziehe' ? { ding: a[0][0], ziel: a[1][0], ort: null } : null);
  x = await besuch('H2', { saat: 3, kind: ['kisten'], frage: { kisten: 'M1·Ma' }, antwort: erste, lage: { boxWie: 'ohne', buchWie: 'ordnen', lageWie: 'teddy', suchen: 'ohne', zuerstFrage: false, folgt: true } });
  assert.equal(x.t.kistenWie, 'selbst');
  assert.equal(x.txt.filter((s) => /\. (Die|Das|Der) kommt zu den \p{L}+\.$/u.test(s)).length, 6);
  // Die Bücher stehen falsch: Die Eule vergleicht und stellt um. Der Teddy saß falsch: Er kommt zwischen die Kissen.
  assert.ok(x.txt.includes('Dieses ist kleiner. Es kommt weiter nach links.') && x.txt.includes('Jetzt sitzt der Teddy zwischen den Kissen.'));
  // Die Eule rät das Versteck: Der Spieler prüft mit dem Daumen.
  x = await besuch('H2', { saat: 4, antwort: (m) => (m === 'daumen' ? true : null), lage: { suchen: 'raet', zuerstFrage: false, folgt: true } });
  assert.ok(x.txt.some((s) => /^Ich glaube, (der|die|das) \p{L}+ ist /u.test(s)) && x.txt.includes('Mia, stimmt das?'));
  // Ist eine Lage-Frage für diesen Besuch geplant, fragt die Eule beim Verstecken genau danach.
  for (const [schritt, wie] of [['wo', 'suchen'], ['stimmt', 'raet'], ['gesehen', 'hinweis']]) {
    x = await besuch('H2', { saat: 6, kind: [schritt], antwort: (m) => (m === 'daumen' ? true : null), lage: { zuerstFrage: false, folgt: true } });
    assert.equal(x.t.suchen, wie, schritt);
  }
  // Tippt der Spieler auf das Versteck, läuft seine Figur hin. Wer sich selbst versteckt, sagt nichts dazu.
  x = await besuch('H2', { saat: 7, gast: 'igel', antwort: recht, lage: { suchen: 'suchen', zuerstFrage: false, folgt: true } });
  assert.ok(x.b.rufe('geheZu').some((a) => a[0] === S && a[1] === `bei:${x.t.versteck}`));
  assert.ok(!x.txt.includes('Ich verstecke mich hier.'));
  // Tippt er daneben, läuft er dorthin, findet niemanden, und der Gast kommt aus dem richtigen Versteck.
  x = await besuch('H2', { saat: 8, gast: 'igel', antwort: (m, a) => (m === 'tippe' ? 1 : null), lage: { suchen: 'hinweis', versteck: 0, zuerstFrage: false, folgt: true } });
  assert.ok(x.b.rufe('geheZu').some((a) => a[0] === S && a[1] === 'bei:1'));
  assert.ok(x.txt.includes('Hier bin ich.'));
  // Was zuerst aufgeräumt wird, wählt der Spieler: Tippt er ein Buch an, kommen die Bücher gleich nach den Kisten.
  x = await besuch('H2', { saat: 5, antwort: (m, a) => (m === 'tippe' && a[0].length === 5 ? a[0][2] : null), lage: { zuerstFrage: true, folgt: true } });
  assert.ok(x.txt.includes('Mia, was räumen wir zuerst auf?') && x.txt.includes('Damit fangen wir an.'));
  assert.equal(x.t.folge[0], 'buecher');
  // Aus dem Kinderzimmer kommen alle von links in die Küche und waschen sich die Hände.
  for (const id of ['H1', 'H3']) {
    x = await besuch(id, { saat: 6, lage: { davor: 'H2', folgt: id === 'H3' } });
    assert.ok(x.b.rufe('setzeFigur').slice(0, 3).every((a) => a[2].draussen === 'links'), id);
    assert.ok(x.txt.includes('Zuerst waschen wir uns die Hände.'), id);
  }
});

// ---------- Der Tag

test('Ein Tag mit Zuhause: Wer das Haus wählt, geht hin; erst aufräumen oder backen, dann essen; wer bleibt, beendet den Tag zu Hause', async () => {
  const geladen = new Set();
  assert.deepEqual(JE_BESUCH.zuhause, [1, 2]);
  assert.deepEqual(ZULETZT.zuhause, ['H3', 'H1']);
  for (const v of ['H1', 'H2', 'H3']) assert.ok(GEBAUT_TAG.has(v));
  let geblieben = 0, zurueck = 0, beides = 0;
  const paare = new Set();
  for (let saat = 1; saat <= 40; saat += 1) {
    besetze('dino');
    const stand = mittel(L.leererStand('Mia', { alter: 6, tier: 'dino' })), z = zufallMit(saat + 7), bleibt = saat % 2 === 0;
    nachAlter(inhalt, stand, 6);
    // Das Kind wählt immer das Haus, solange sein Schild zur Wahl steht.
    const kind = (m, a) => {
      if (m === 'tippe') { const w = a[0].includes('schild:zuhause') ? 'schild:zuhause' : a[0][Math.floor(z() * a[0].length)]; return w && typeof w === 'object' && 'wert' in w ? w.wert : w; }
      if (m === 'karten') return a[0][Math.floor(z() * a[0].length)];
      if (m === 'daumen') { const s = lies(b.gesprochen.at(-1)); return s === 'Mia, gehen wir noch einmal raus?' ? !bleibt : s === 'Mia, spielst du mit mir im Baumhaus?' ? false : z() < 0.5; }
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
    // Das Zuhause ist das Haus des Spielers: Seine Figur lädt ein, die Eule nimmt an.
    const laedt = b.gesprochen.find((x) => /^Kommt?, wir spielen bei mir zu Hause\.$/.test(x.text));
    if (laedt) assert.ok(laedt.figur === S && txt[txt.indexOf(laedt.text) + 1] === 'Gut. Wir spielen bei dir zu Hause.', hier);
    else assert.ok(txt.includes('Ich möchte bei dir zu Hause spielen.') && txt.includes('Wir spielen bei dir zu Hause.'), hier);
    geladen.add(Boolean(laedt));
    // Gibt es beides, wird erst gebacken und dann der Kuchen gegessen.
    // Gibt es zwei, wird erst aufgeräumt, dann gebacken, und gegessen wird zuletzt.
    if (daheim.length === 2) {
      beides += 1;
      paare.add(daheim.join('>'));
      assert.ok(['H2>H3', 'H2>H1', 'H3>H1'].includes(daheim.join('>')), hier);
      if (daheim[0] === 'H3') assert.ok(txt.includes('Er ist noch heiß. Wir decken solange den Tisch.'), hier);
      if (daheim[0] === 'H2') assert.ok(txt.includes('Jetzt habe ich Hunger.') || txt.some((s) => /^Kommt?, wir gehen in die Küche\.$/.test(s)), hier);
    }
    assert.equal(txt.filter((s) => s === 'Mia, gehen wir noch einmal raus?').length >= 1, true, hier);
    if (bleibt) {
      // Der Tag endet zu Hause: kein Abschied an der Kreuzung.
      geblieben += 1;
      assert.equal(ende, 'heim', hier);
      assert.ok(d.beendet && !d.muede);
      assert.equal(b.station, 'zuhause');
      // Nach dem Abschied lädt die Eule ins Baumhaus ein; hier sagt der Spieler Nein, mit der Stimme seiner Figur.
      assert.deepEqual(txt.slice(-5), ['Ich schlafe mich jetzt aus. Bis morgen.', 'Warte. Ich habe noch ein Geheimnis.', 'Mia, spielst du mit mir im Baumhaus?', 'Nein.', 'Dann ein anderes Mal. Bis morgen.'], hier);
      assert.equal(b.gesprochen.at(-2).figur, S, hier);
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
    // Der Name steht am Anfang eines Satzes (am Picknick auch am Anfang des zweiten).
    for (const s of txt.filter((x) => x.includes('Mia'))) assert.match(s, /(^|\. )Mia, .*[?.!]$/u);
  }
  assert.ok(geblieben >= 15 && zurueck >= 15 && beides >= 5, `${geblieben} ${zurueck} ${beides}`);
  // Seit der Steuerung (docs/steuerung.md) wählt am ersten Tag eines neuen Kindes das Alter allein: H3 hat
  // dann immer mehr Ziele als H1, das zweite Vorhaben nach H2 ist also immer H3. Welche Paare möglich sind,
  // prüft die Reihenfolge oben; hier nur, dass es überhaupt Besuche mit zweien gab.
  assert.ok(paare.size >= 1, [...paare].join());
});

// ---------- Das Begrüßungs-Rätsel (docs/spielwelt.md): Es kann auch kommen, wenn es an der Tür klingelt.
test('H1: Klingelt Besuch und ist heute das Rätsel dran, rät das Kind zuerst seinen eigenen Gruß', async () => {
  let gesehen = 0;
  for (let saat = 1; saat <= 12; saat += 1) {
    const stand = mittel(L.leererStand('Mia', { alter: 6 }));
    nachAlter(inhalt, stand, 6);
    merkeGruesse(stand, zufallMit(saat));
    raetselBereit(stand, { chancen: { tag: '2026-12-02', n: 5 }, selbst: 0 });
    const { r, b, txt } = await besuch('H1', { saat, stand, antwort: (m, a) => (m === 'gesichter' ? a[0][0] : null), lage: { folgt: true } });
    merkeGruesse(null);
    assert.equal(r.ende, 'fertig');
    assert.ok(b.rufe('gesichter').length <= 1, 'höchstens einmal am Tag');
    if (!b.rufe('gesichter').length) continue;
    gesehen += 1;
    assert.ok(txt.includes('Mia, wie grüßt du mich heute?'), txt.join('\n'));
  }
  assert.ok(gesehen > 0, 'wenigstens einmal klingelt Besuch');
});

test('H2 Verstecken: Gesucht wird zwei- bis viermal, meist dreimal; wer sucht, läuft zu jedem Versteck', async () => {
  // Die Verteilung: etwa ein Viertel zwei, die Hälfte drei, ein Viertel vier Versuche.
  const zahl = { 2: 0, 3: 0, 4: 0 };
  for (let i = 0; i < 1000; i += 1) zahl[versuche(() => (i + 0.5) / 1000)] += 1;
  assert.deepEqual(zahl, { 2: 250, 3: 500, 4: 250 });
  const bei = (liste, wer) => liste.filter((a) => a[0] === wer && /^bei:\d$/.test(a[1])).map((a) => a[1]);
  const anzahl = { eule: new Set(), gast: new Set() };
  for (let saat = 1; saat <= 40; saat += 1) {
    // Die Eule sucht allein und findet beim letzten Versuch. Der Spieler versteckt sich danach im Versteck 2.
    const x = await besuch('H2', { saat, gast: 'igel', antwort: (m, a) => (m === 'tippe' ? 2 : null), lage: { suchen: 'ohne', zuerstFrage: false, folgt: true } });
    const eule = bei(x.b.rufe('fliegeZu'), 'eule'), gast = bei(x.b.rufe('geheZu'), 'igel');
    assert.ok(eule.length >= 2 && eule.length <= 4, `${saat}: ${eule}`);
    assert.equal(new Set(eule).size, eule.length, `${saat}: ${eule}`);
    assert.equal(eule.at(-1), `bei:${x.t.versteck}`, `${saat}`);
    assert.equal(x.txt.filter((s) => s === 'Hier ist niemand.').length, eule.length - 1, `${saat}`);
    assert.ok(gast.length >= 2 && gast.length <= 4, `${saat}: ${gast}`);
    assert.equal(new Set(gast).size, gast.length, `${saat}: ${gast}`);
    assert.equal(gast.at(-1), 'bei:2', `${saat}`);
    assert.equal(x.txt.filter((s) => s === 'Hier bist du nicht.').length, gast.length - 1, `${saat}`);
    anzahl.eule.add(eule.length); anzahl.gast.add(gast.length);
  }
  assert.deepEqual([...anzahl.eule].sort(), [2, 3, 4]);
  assert.deepEqual([...anzahl.gast].sort(), [2, 3, 4]);
});

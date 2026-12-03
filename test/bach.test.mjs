// Paket Q7 (docs/bach-verlauf.md): der Bach mit W1 „Brücke bauen“. Gespielt wird auf der Attrappe, ohne Bild.
import test from 'node:test';
import assert from 'node:assert/strict';
import { inhalt } from '../inhalt/index.js';
import * as L from '../js/lernstand.js';
import { nachAlter } from '../js/einstufung.js';
import { spieleVorhaben } from '../js/skript/ablauf.js';
import { pruefeSatz } from '../js/skript/saetze.js';
import saetze from '../js/stationen/bach/saetze.js';
import { heil } from '../js/stationen/bach/W1.js';
import { FASSUNGEN } from '../js/stationen/bach/gelaender.js';
import { FRAGEN_MAX, TEIL, TEILE } from '../js/stationen/bach/szene.js';
import { BACH } from '../js/quer/tageslauf.js';
import { bachstelle, ort, BRUECKE } from '../js/quer/kulissen/bach.js';
import { feldSeite, Q, BREITE, HOEHE, LEISTE } from '../js/quer/kulissen/kreuzung.js';
import { MASS, PFOSTEN, latte, teile } from '../js/quer/bachdinge.js';
import { dingBild } from '../js/quer/dinge.js';
import { attrappeQuer, lies } from './hilfen.mjs';
// Diese Tests prüfen die Sätze der mittleren Sprachgruppe, auch bei Kindern unter 4 oder ab 6 (js/sprachgruppe.js).
const mittel = (s) => { s.profil.sprache = 'mittel'; return s; };

const S = L.SPIELER;
const zufallMit = (saat) => { let a = saat >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const text = (b) => b.gesprochen.map((g) => lies(g));

const zufaellig = (saat) => { const z = zufallMit(saat + 99); return (m, a) => {
  if (m === 'karten' || m === 'tippe') return a[0][Math.floor(z() * a[0].length)];
  if (m === 'daumen') return z() < 0.5;
  if (m === 'ziehe') return { ding: a[0].at(-1), ziel: a[1][Math.floor(z() * a[1].length)], ort: null };
  return true;
}; };
const stumm = () => null;

// Ein Besuch. teil: was kaputt ist. kind: die Schritte des Spielers (ohne Vorsilbe) oder 'alle'.
// antwort: eine Funktion (methode, argumente, lage) oder null.
async function besuch({ teil = null, saat = 1, kind = [], antwort = stumm, gast = 'hase', raum = 5, alter = 7, stand = null, frage = {}, rahmen = BACH.W1.rahmen } = {}) {
  stand ??= mittel(L.leererStand('Mia', { alter }));
  if (!stand.profil.eingestuft) nachAlter(inhalt, stand, alter);
  let lage;
  const vorhaben = inhalt.vorhaben.W1, b = attrappeQuer(Array.from({ length: 300 }, () => (m, a) => antwort(m, a, lage)));
  const eigen = kind === 'alle' ? vorhaben.schritte.map((s) => s.id) : kind.map((x) => `W1.${x}`);
  const schritte = vorhaben.schritte.map((s, i) => {
    const fr = frage[s.id.split('.')[1]] ?? s.fragen[(saat + i) % s.fragen.length], [f, p] = fr.split('·'), fa = inhalt.faehigkeit[f];
    return { id: s.id, wer: eigen.includes(s.id) ? 'kind' : 'eule', frage: fr, key: L.schluessel(f, fa.zahlenraeume.length ? raum : null), art: 'neu', perspektive: p };
  });
  const tag = { datum: '2026-12-02', gespielt: [], geuebt: {}, verlauf: [], gaeste: gast ? [gast] : [] };
  const r = await spieleVorhaben({
    inhalt, stand, tag, vorhaben, rollen: { raum, schritte }, lauf: { gaeste: tag.gaeste }, buehne: b, skript: BACH.W1.skript, streng: true,
    rahmen: { ...rahmen, anfang: (l, be) => { lage = l; if (teil) l.teil = teil; rahmen.anfang(l, be); } }, jetzt: () => 1000, zufall: zufallMit(saat),
  });
  return { r, b, lage, t: lage.t, stand, txt: text(b) };
}

// Wer weiß, was passt: Latten nach dem Plan, Pfosten der Höhe nach, Bretter in das Loch, Zahlen nach der Lage.
const klug = (m, a, lage) => {
  const t = lage.t, g = t.gel;
  if (m === 'ziehe') {
    const [dinge, ziele] = a;
    for (const d of dinge) for (const z of ziele) {
      const [art, x] = String(z).split(':'), i = Number(x);
      if (art === 'latte' && g.kand.find((k) => k.d === d)?.code === g.soll[i]) return { ding: d, ziel: z, ort: null };
      if (art === 'stufe' && t.pfosten.indexOf(d) === i) return { ding: d, ziel: z, ort: null };
      if (art === 'boden') return { ding: d, ziel: z, ort: null };
    }
    return null;
  }
  return null;
};

// ---------- Sätze und Darstellung

test('Bach: Jeder Satz hält die Regeln; der Name steht nur in Fragen und Bitten', () => {
  for (const [k, liste] of Object.entries(saetze)) for (const s of liste) {
    assert.deepEqual(pruefeSatz(s), [], `${k}: ${s}`);
    if (s.includes('{name}')) assert.match(s, /^\{name\}, .*\?$/u, k);
  }
});

test('Bach: Alles liegt im Bild, die Figuren stehen über ihrer Arbeit, und was man trifft, ist groß genug', () => {
  for (const [bretter, latten] of [[8, 8], [16, 8], [8, 6]]) {
    const k = bachstelle('hase', { bretter, latten }), b = { L: k.LAYOUT }, px = feldSeite(800, 360) / Q;
    const drin = (o) => { const p = ort(o, b); assert.ok(p, o); assert.ok(p.x - p.rx >= 0 && p.x + p.rx <= BREITE * Q && p.y + p.ry <= (HOEHE - LEISTE) * Q + 1 && p.y - p.ry >= 0, `${o}: ${JSON.stringify(p)}`); return p; };
    for (let i = 0; i < bretter; i += 1) for (const o of [`boden:${i}`, `boden:${i}:auf`, `boden:${i}:probe`]) drin(o);
    for (let i = 0; i < latten; i += 1) for (const o of [`latte:${i}`, `gelaender:${i}`, `plan:${i}`]) drin(o);
    for (let i = 0; i < 4; i += 1) for (const o of [`stufe:${i}`, `abstieg:${i}`, `gras:${i}`, ...[0, 1, 2, 3].flatMap((h) => [`stufe:${i}:${h}`, `stufe:${i}:auf:${h}`, `gras:${i}:${h}`])]) drin(o);
    for (let i = 0; i < 3; i += 1) for (const o of [`wahl:${i}`, `matte:${i}`, `matte:${i}:0`, `matte:${i}:2`]) drin(o);
    for (let i = 0; i < 6; i += 1) for (const o of [`wirr:${i}`, `ablage:${i}`]) drin(o);
    for (const o of ['kiste', 'an:kiste', 'auf:kiste', 'an:gelaender', 'an:ende', 'an:bruecke', 'mitte', 'wasser', 'ufer:0', 'ufer:1', 'um:kiste', 'vor:treppe', 'drueben']) drin(o);
    // Die Figuren stehen oben am Ufer: Kiste, Latten, Treppe und Boden liegen vor ihnen, also weiter unten im Bild.
    const ufer = ort('ufer:1', b).y;
    for (const o of ['plan:0', 'wahl:0', 'wirr:0', 'matte:0', 'stufe:0', 'boden:0', 'gras:0']) assert.ok(ort(o, b).y > ufer, o);
    // Was der Spieler zieht oder antippt, ist auf einem kleinen Bildschirm mindestens 30 Punkte breit.
    for (const o of ['latte:0', 'wahl:0', 'matte:0', 'wirr:0', 'ablage:0', 'stufe:0']) assert.ok(2 * ort(o, b).rx * px >= 30, o);
    if (bretter === 8) assert.ok(2 * ort('boden:0', b).rx * px >= 36);
    // Geländer und Boden liegen genau über der Brücke.
    assert.equal(ort('boden:0', b).x - ort('boden:0', b).rx, BRUECKE.ab * Q);
    assert.ok(Math.abs(ort(`boden:${bretter - 1}`, b).x + ort(`boden:${bretter - 1}`, b).rx - (BRUECKE.ab + BRUECKE.lang) * Q) < 1);
    assert.ok(ort('latte:0', b).x > BRUECKE.ab * Q && ort(`latte:${latten - 1}`, b).x < (BRUECKE.ab + BRUECKE.lang) * Q);
  }
  // Die Pfosten werden von Platz zu Platz höher, und jede Latte lässt sich malen.
  assert.ok(PFOSTEN.every((h, i) => !i || h > PFOSTEN[i - 1]));
  for (const art of Object.keys(MASS)) assert.ok(dingBild(art, 0).length > 20, art);
  assert.deepEqual(teile(latte(2, 1, 5)), { farbe: 2, kopf: 1, punkte: 5 });
});

// ---------- W1

test('W1 läuft mit jedem kaputten Teil ohne Berührung und mit beliebigen Antworten durch; am Ende ist die Brücke ganz', async () => {
  const fassungen = new Set();
  for (const teil of TEILE) for (let saat = 1; saat <= 60; saat += 1) {
    const kind = saat % 3 === 0 ? [] : 'alle', raum = saat % 5 === 0 ? 20 : [3, 5, 10][saat % 3];
    const { r, b, t, txt } = await besuch({ teil, saat, kind, raum, gast: saat % 4 ? ['hase', 'baer', 'igel', 'fuchs'][saat % 4] : null, antwort: saat % 5 === 1 ? stumm : zufaellig(saat) });
    assert.equal(r.ende, 'fertig', `${teil} ${saat}`);
    assert.equal(t.teil, teil);
    if (teil === 'gelaender') fassungen.add(t.gel.f);
    // Am Ende stehen nur Boden, Geländer, Treppe und die geschlossene Kiste da, und alle sind rechts hinaus.
    const arten = new Set(b.dinge.map((d) => d.art));
    assert.deepEqual([...arten].filter((a) => !['bohle', 'latte', 'stueck', 'pfosten', 'kiste'].includes(a)), [], `${teil} ${saat}: ${[...arten]}`);
    assert.equal(b.dinge.filter((d) => d.art === 'bohle').length, t.n);
    assert.equal(b.dinge.filter((d) => d.art === 'pfosten').length, 4);
    assert.ok(b.dinge.every((d) => !d.traeger));
    for (const w of Object.keys(b.wo)) assert.equal(b.wo[w], 'rechts', w);
    // Der Spieler wird höchstens dreimal gefragt, und seine Figur nennt nie eine Zahl.
    assert.ok(t.gefragt <= FRAGEN_MAX, `${teil} ${saat}: ${t.gefragt}`);
    assert.ok(txt.filter((s) => s.startsWith('Mia, ')).length >= 1, `${teil} ${saat}`);
    for (const g of b.gesprochen.filter((x) => x.figur === S && !x.antwort)) assert.doesNotMatch(g.text, /\b(eins|zwei|drei|vier|fünf|sechs|sieben|acht)\b/iu, g.text);
  }
  assert.deepEqual([...fassungen].sort(), [...FASSUNGEN].sort());
});

test('W1 Geländer: Wer die Latten nach dem Plan einsetzt, hört keine Erklärung; wer nichts tut, sieht die Eule es tun', async () => {
  for (const f of ['nachlegen', 'fortsetzen', 'luecke', 'material', 'formen', 'punkte']) for (let saat = 1; saat <= 8; saat += 1) {
    const frage = { [f]: inhalt.vorhaben.W1.schritte.find((s) => s.id === `W1.${f}`).fragen.find((x) => !x.endsWith('·Pr')) };
    const gut = await besuch({ teil: 'gelaender', saat, kind: [f], frage, antwort: klug });
    assert.equal(gut.t.gel.f, f);
    assert.ok(gut.txt.some((s) => /Jetzt sieht es aus wie auf dem Plan|Das Geländer ist wieder ganz/.test(s)), `${f} ${saat}`);
    assert.ok(!gut.txt.some((s) => /Auf dem Plan ist hier|Dann kommt|Überall, wo|Der Kopf hier|^Nach der/.test(s)), `${f} ${saat}: ${gut.txt.join(' | ')}`);
    assert.ok(gut.r.ergebnisse.every((e) => e.r === 1), JSON.stringify(gut.r.ergebnisse));
    const still = await besuch({ teil: 'gelaender', saat, kind: [f], frage });
    assert.ok(still.txt.some((s) => /Auf dem Plan ist hier|Dann kommt|Überall, wo|Der Kopf hier|^Nach der/.test(s)), `${f} ${saat}`);
    assert.deepEqual(still.r.ergebnisse, []);
    assert.deepEqual(still.t.gel.ist, still.t.gel.soll);
  }
});

test('W1 Geländer: Prüfen, Drehen, zwei Stücke, das wiederkehrende Stück, Sortieren und die wackelnde Latte', async () => {
  for (let saat = 1; saat <= 12; saat += 1) {
    // Der Gast schlägt eine Latte vor. Der Daumen passt genau dann, wenn sie die richtige ist.
    const pr = await besuch({ teil: 'gelaender', saat, kind: ['nachlegen'], frage: { nachlegen: 'M2·Pr' }, antwort: (m) => (m === 'daumen' ? true : null) });
    assert.ok(pr.txt.includes('Die passt.') && pr.txt.includes('Mia, stimmt das?'));
    assert.equal(pr.txt.includes('Ich nehme eine andere.'), pr.r.ergebnisse.some((e) => e.schritt === 'W1.nachlegen' && e.r === 0), `Saat ${saat}`);
    // Drehen: Die Latte wird wirklich gedreht, und man sieht, ob sie passt.
    const dr = await besuch({ teil: 'gelaender', saat, kind: ['drehen'], antwort: (m) => (m === 'daumen' ? true : null) });
    assert.equal(dr.txt.includes('Jetzt passt sie.'), dr.t.gel.dreh.passt);
    assert.equal(dr.txt.includes('Sie passt auch gedreht nicht.'), !dr.t.gel.dreh.passt);
    assert.ok(!dr.b.dinge.some((d) => d.art === 'latteum'));
    // Zwei Stücke füllen die Lücke: zusammen vier Viertel.
    const zu = await besuch({ teil: 'gelaender', saat, kind: ['zusammen'], antwort: saat % 2 ? zufaellig(saat) : stumm });
    assert.equal(zu.b.dinge.filter((d) => d.art === 'stueck').length, 2);
    assert.ok(zu.txt.includes('Die zwei sind zusammen so lang.'));
    // Das Stück, das immer wiederkommt, nennt die Eule am Ende mit seinen Farben.
    const ke = await besuch({ teil: 'gelaender', saat, kind: ['kern'], antwort: zufaellig(saat) });
    assert.ok(ke.txt.includes('Mia, welches Stück kommt immer wieder?'));
    assert.ok(ke.txt.some((s) => /Dann wieder/.test(s)));
    // Sortieren: Am Ende liegt jede Farbe für sich, ob der Spieler es tut oder die Eule.
    const so = await besuch({ teil: 'gelaender', saat, kind: ['sortieren', 'nachlegen'], frage: { nachlegen: 'M2·Ma' }, antwort: saat % 2 ? zufaellig(saat) : stumm });
    assert.ok(so.txt.includes('Mia, legst du gleiche Farben zusammen?'), `Saat ${saat}`);
    assert.ok(so.txt.some((s) => / liegt .* bei |^Die .* zu den /.test(s)));
    // Die wackelnde Latte: Die Eule nennt am Ende, die wievielte es war.
    const wa = await besuch({ teil: 'gelaender', saat, kind: ['wackelt'], antwort: stumm });
    assert.ok(wa.txt.includes('Da wackelt eine.') && wa.txt.some((s) => /^Die \p{L}+ war locker\.$/u.test(s)));
  }
});

test('W1 Boden: zählen, vorhersagen, prüfen, das zu kurze Brett und das Einbauen', async () => {
  for (let saat = 1; saat <= 12; saat += 1) {
    const m = (t) => t.loch.length;
    const er = await besuch({ teil: 'boden', saat, kind: ['messen'], frage: { messen: 'G5·Er' }, antwort: (me, a, l) => (me === 'karten' ? l.t.loch.length : klug(me, a, l)) });
    assert.ok(m(er.t) >= 2 && m(er.t) <= 4 && er.t.loch[0] >= 2 && er.t.loch.at(-1) <= er.t.n - 3);
    assert.ok(er.txt.includes('Mia, wie viele Bretter fehlen?') && !er.txt.includes('Ich zähle die Plätze.'));
    assert.ok(er.txt.includes('Mia, legst du die Bretter hinein?') && !er.txt.includes('Ich lege die Bretter hinein.'));
    const still = await besuch({ teil: 'boden', saat, kind: ['messen'], frage: { messen: 'G5·Er' } });
    assert.ok(still.txt.includes('Ich zähle die Plätze.') && still.txt.includes('Ich lege die Bretter hinein.'));
    const vo = await besuch({ teil: 'boden', saat, kind: ['messen'], frage: { messen: 'G5·Vo' } });
    assert.ok(vo.txt.includes('Ein Brett ist so breit.') && vo.txt.includes('Mia, wie viele passen in das Loch?') && !vo.txt.includes('Mia, legst du die Bretter hinein?'));
    const pr = await besuch({ teil: 'boden', saat, kind: ['messen'], frage: { messen: 'G5·Pr' }, antwort: (me, a, l) => (me === 'daumen' ? true : klug(me, a, l)) });
    assert.ok(pr.txt.some((s) => /^Ich glaube, \p{L}+ Bretter fehlen\.$/u.test(s)) && pr.txt.includes('Mia, stimmt das?'));
    // Das zu kurze Brett fällt durch und liegt am Ende wieder in der Kiste.
    const br = await besuch({ teil: 'boden', saat, kind: ['brett'], antwort: (me, a, l) => (me === 'daumen' ? false : klug(me, a, l)) });
    assert.ok(br.txt.includes('Mia, reicht das über die Balken?'));
    assert.equal(br.txt.includes('Es ist zu kurz.'), br.r.ergebnisse.some((e) => e.schritt === 'W1.brett' && e.r === 1) || (br.txt.includes('Es ist zu kurz.') && !br.r.ergebnisse.some((e) => e.schritt === 'W1.brett')));
  }
});

test('W1 Boden, Weiterzählen: Vorn liegen schon Bretter; jedes neue bekommt die nächste Zahl; am Ende sind es acht', async () => {
  const wort = ['eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht'];
  for (let saat = 1; saat <= 12; saat += 1) for (const p of ['Ma', 'Vo']) {
    const antwort = saat % 4 === 1 ? stumm : saat % 4 === 2 ? zufaellig(saat) : (me, a, l) => (me === 'karten' ? l.t.n : klug(me, a, l));
    const x = await besuch({ teil: 'boden', saat, kind: ['weiter'], frage: { weiter: `Z18·${p}` }, antwort, gast: saat % 3 ? 'hase' : null });
    const hier = `${p} ${saat}`, m = x.t.loch.length, von = 8 - m, txt = x.txt;
    assert.equal(x.r.ende, 'fertig', hier);
    // Das Loch liegt am Ende, davor liegen alle anderen Bretter.
    assert.deepEqual(x.t.loch, Array.from({ length: m }, (_, i) => von + i), hier);
    assert.ok(x.t.bretter.every(Boolean), hier);
    const i0 = txt.findIndex((s) => /^\p{L}+ Bretter liegen schon\.$/u.test(s));
    assert.equal(txt[i0].split(' ')[0].toLowerCase(), wort[von - 1], hier);
    // Niemand zählt von vorn: Die erste Zahl nach dem Anfang ist die nächste.
    const zahlen = txt.slice(i0, txt.indexOf('Zusammen sind es acht Bretter.')).filter((s) => /^\p{L}+\.$/u.test(s)).map((s) => wort.indexOf(s.slice(0, -1).toLowerCase()) + 1).filter(Boolean);
    assert.deepEqual(zahlen, Array.from({ length: m }, (_, i) => von + 1 + i), hier);
    assert.ok(txt.includes('Zusammen sind es acht Bretter.') && txt.includes('Jetzt ist der Boden wieder ganz.'), hier);
    assert.equal(txt.includes('Mia, wie viele sind es zusammen?'), p === 'Vo', hier);
    assert.equal(txt.includes('Mia, legst du die anderen dazu?'), p === 'Ma', hier);
    assert.ok(!txt.includes('Mia, wie viele Bretter fehlen?'), hier);
  }
});

test('W1 Treppe: der Höhe nach hinstellen, vergleichen und prüfen', async () => {
  for (let saat = 1; saat <= 12; saat += 1) {
    const gut = await besuch({ teil: 'treppe', saat, kind: ['treppe'], frage: { treppe: 'G2·Ma' }, antwort: klug });
    assert.ok(gut.txt.includes('Jetzt ist es eine Treppe.') && !gut.txt.includes('Der kleinste zuerst.'));
    assert.ok(!gut.txt.includes('Hier ist der Bauplan.') && !gut.txt.some((s) => s.includes('Kiste')), 'Die Kiste bleibt zu');
    const still = await besuch({ teil: 'treppe', saat, kind: ['treppe'], frage: { treppe: 'G2·Ma' } });
    assert.ok(still.txt.includes('Der kleinste zuerst.') && still.txt.includes('Der größte zuletzt.'));
    const er = await besuch({ teil: 'treppe', saat, kind: ['treppe'], frage: { treppe: 'G2·Er' }, antwort: zufaellig(saat) });
    assert.ok(er.txt.includes('Mia, welcher ist höher?') && er.txt.includes('Der hier ist höher.'));
    const pr = await besuch({ teil: 'treppe', saat, kind: ['treppe'], frage: { treppe: 'G2·Pr' }, antwort: (me) => (me === 'daumen' ? true : null) });
    assert.ok(pr.txt.includes('Fertig.') && pr.txt.includes('Mia, stimmt die Treppe?'));
    assert.equal(pr.txt.includes('Hier geht es wieder nach unten.'), pr.txt.includes('Ich stelle sie um.'));
    for (const x of [gut, still, er, pr]) assert.deepEqual(x.t.stufen, [0, 1, 2, 3]);
  }
});

test('W1 Hinübergehen: das eigene Brett, ein Brett ansteuern und die lange Brücke', async () => {
  for (let saat = 1; saat <= 10; saat += 1) {
    const er = await besuch({ teil: 'treppe', saat, kind: ['bretter'], frage: { bretter: 'Z10·Er' } });
    assert.ok(er.txt.some((s) => /^Ich stehe auf dem \p{L}+ Brett\.$/u.test(s)) && er.txt.includes('Mia, auf welchem stehst du?') && er.txt.includes('Ich zähle die Bretter.'));
    const an = await besuch({ teil: 'treppe', saat, kind: ['bretter'], frage: { bretter: 'Z10·An' }, antwort: zufaellig(saat) });
    assert.ok(an.txt.some((s) => /^Mia, gehst du auf das \p{L}+ Brett\?$/u.test(s)) && an.txt.some((s) => /^(Das ist das|Ich gehe auf das) \p{L}+ Brett\.$/u.test(s)));
    const lang = await besuch({ teil: 'boden', saat, kind: ['lang'], raum: 20, antwort: (me, a, l) => (me === 'daumen' ? true : klug(me, a, l)) });
    assert.equal(lang.t.n, 16);
    assert.ok(lang.txt.includes('Sechzehn Bretter sind es.'));
    assert.equal(lang.txt.includes('Fünfzehn Bretter.'), !lang.txt.includes('Sechzehn Bretter.'));
  }
});

test('W1: Der kaputte Teil richtet sich nach dem, was der Spieler übt, und wechselt', async () => {
  for (const [schritt, teil] of Object.entries(TEIL)) {
    const { t } = await besuch({ kind: [schritt], saat: 3 });
    assert.equal(t.teil, teil, schritt);
  }
  const stand = mittel(L.leererStand('Mia', { alter: 7 }));
  nachAlter(inhalt, stand, 7);
  let davor = null;
  for (let saat = 1; saat <= 8; saat += 1) {
    const { t } = await besuch({ saat, stand });
    assert.notEqual(t.teil, davor);
    davor = t.teil;
  }
  assert.equal(stand.welt.bach.besuche, 8);
});

test('Bach: Ist die Brücke heil, gehen alle ohne Halt und ohne Frage hinüber', async () => {
  for (const gast of ['hase', null]) {
    const { r, b, txt } = await besuch({ rahmen: heil, gast, antwort: zufaellig(1) });
    assert.equal(r.ende, 'fertig');
    assert.equal(txt.length, 2);
    assert.ok(!txt.some((s) => s.startsWith('Mia')));
    assert.equal(b.dinge.filter((d) => d.art === 'latte').length, 8);
    for (const w of Object.keys(b.wo)) assert.equal(b.wo[w], 'rechts');
  }
});

test('W1 Geländer ohne Plan (M4 Anwenden): Eine Latte ist vertauscht; wer sie antippt, sieht sie getauscht; am Ende ist das Geländer ganz', async () => {
  for (let saat = 1; saat <= 24; saat += 1) {
    const gast = saat % 3 ? 'igel' : null;
    const trifft = saat % 2 === 0, antwort = (m, a, lage) => (m === 'tippe' ? (trifft ? lage.t.latten[lage.t.gel.luecken[0]] : lage.t.latten[0]) : null);
    const x = await besuch({ teil: 'gelaender', saat, gast, kind: ['luecke'], frage: { luecke: 'M4·An' }, antwort });
    const g = x.t.gel, i = g.luecken[0], hier = `Saat ${saat}`;
    assert.equal(x.r.ende, 'fertig', hier);
    assert.ok(g.fehler && g.planArt === 'keins' && g.falsch !== g.soll[i] && i >= 2 && i <= 5, hier);
    // Kein Plan, und vorher schaut niemand auf die vertauschte Latte.
    assert.ok(x.txt.includes('Heute ist kein Plan in der Kiste.') && x.txt.includes('Am Geländer stimmt etwas nicht.') && !x.txt.includes('Im Geländer fehlt eine Latte.'), hier);
    assert.ok(!x.b.rufe('schaue').some((a) => a[1] === `latte:${i}`) || x.txt.indexOf('Mia, welche Latte tauschen wir aus?') < x.txt.indexOf('Diese Latte tauschen wir aus.'), hier);
    assert.ok(x.txt.includes('Mia, welche Latte tauschen wir aus?') && x.txt.includes('Diese Latte tauschen wir aus.'), hier);
    assert.ok(g.soll.every((c, j) => g.ist[j] === c), hier);
    const e = x.r.ergebnisse.filter((y) => y.schritt === 'W1.luecke');
    assert.deepEqual(e.map((y) => [y.key, y.r]), [['M4', trifft ? 1 : 0]], hier);
  }
});

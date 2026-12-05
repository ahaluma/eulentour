// Paket Q11 (docs/stationen.md): das Baumhaus mit B1 „erst aufräumen“, B2 „spielen und danach“ und
// den drei Spielen. Gespielt wird auf der Attrappe, ohne Bild.
import test from 'node:test';
import assert from 'node:assert/strict';
import { inhalt } from '../inhalt/index.js';
import * as L from '../js/lernstand.js';
import { nachAlter } from '../js/einstufung.js';
import { spieleVorhaben } from '../js/skript/ablauf.js';
import { pruefeSatz } from '../js/skript/saetze.js';
import { besetze } from '../js/besetzung.js';
import saetze from '../js/stationen/baumhaus/saetze.js';
import kreuzSaetze from '../js/stationen/kreuzung/saetze.js';
import { KISTEN, REGAL } from '../js/stationen/baumhaus/B1.js';
import { SPIELE, FRAGEN_MAX } from '../js/stationen/baumhaus/szene.js';
import { BAUMHAUS, GEBAUT_TAG, spieleTagQuer } from '../js/quer/tageslauf.js';
import { baumhausstelle, ort, BAUM, PLATZ } from '../js/quer/kulissen/baumhaus.js';
import { Q, BREITE, HOEHE, LEISTE } from '../js/quer/kulissen/kreuzung.js';
import { MASS } from '../js/quer/baumhausdinge.js';
import { dingBild } from '../js/quer/dinge.js';
import { attrappeQuer, lies, kann as kannAuch } from './hilfen.mjs';
// Diese Tests prüfen die Sätze der mittleren Sprachgruppe, auch bei Kindern unter 4 oder ab 6 (js/sprachgruppe.js).
const mittel = (s) => { s.profil.sprache = 'mittel'; return s; };

const S = L.SPIELER;
const zufallMit = (saat) => { let a = saat >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const text = (b) => b.gesprochen.map((g) => lies(g));
const ZAHLWORT = /\b(eins|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn)\b/iu;
const LOB = /gewonnen|verloren|richtig|falsch|super|toll|prima|gut gemacht|leider/iu;

const zufaellig = (saat) => { const z = zufallMit(saat + 99); return (m, a) => {
  if (m === 'karten' || m === 'tippe') { if (m === 'tippe' && z() < 0.15) return null; const w = a[0][Math.floor(z() * a[0].length)]; return w && typeof w === 'object' && 'wert' in w ? w.wert : w; }
  if (m === 'daumen') return z() < 0.5;
  if (m === 'ziehe') return z() < 0.2 ? null : { ding: a[0][Math.floor(z() * a[0].length)], ziel: a[1][Math.floor(z() * a[1].length)], ort: null };
  return true;
}; };
const stumm = () => null;

// Ein Besuch im Baumhaus. kind: die Schritte des Spielers (ohne Vorsilbe) oder 'alle'.
async function besuch(id, { saat = 1, kind = [], antwort = stumm, raum = 5, frage = {}, lage: fest = {}, alter = 6, kann = [] } = {}) {
  const stand = mittel(L.leererStand('Mia', { alter }));
  nachAlter(inhalt, stand, alter);
  for (const key of kann) L.nimmAn(stand, key);
  kannAuch(stand, ...kann);
  let lage;
  const rahmen = BAUMHAUS[id].rahmen, vorhaben = inhalt.vorhaben[id], b = attrappeQuer(Array.from({ length: 900 }, () => (m, a) => antwort(m, a, lage, b)));
  const eigen = kind === 'alle' ? vorhaben.schritte.map((s) => s.id) : kind.map((x) => `${id}.${x}`);
  const schritte = vorhaben.schritte.map((s, i) => {
    const fr = frage[s.id.split('.')[1]] ?? s.fragen[(saat + i) % s.fragen.length], [f, p] = fr.split('·'), fa = inhalt.faehigkeit[f];
    return { id: s.id, wer: eigen.includes(s.id) ? 'kind' : 'eule', frage: fr, key: L.schluessel(f, fa.zahlenraeume.length ? raum : null), art: 'neu', perspektive: p };
  });
  const tag = { datum: '2026-12-02', gespielt: [], geuebt: {}, verlauf: [], gaeste: [] };
  const r = await spieleVorhaben({
    inhalt, stand, tag, vorhaben, rollen: { raum, schritte }, lauf: { gaeste: [] }, buehne: b, skript: BAUMHAUS[id].skript, streng: true,
    rahmen: { ...rahmen, anfang: (l, be) => { lage = l; Object.assign(l, fest); rahmen.anfang(l, be); } }, jetzt: () => 1000, zufall: zufallMit(saat),
  });
  return { r, b, lage, t: lage.t, stand, txt: text(b) };
}
const da = (b, art) => b.dinge.filter((d) => d.art === art);
// Was für jeden Besuch gilt: Nur Eule und Spieler sind da, niemand lobt, die Spielerfigur sagt keine Zahl.
function pruefeGespraech(b, txt, hier) {
  assert.deepEqual(b.rufe('setzeFigur').map((a) => a[0]), ['eule', S], hier);
  for (const g of b.gesprochen) assert.doesNotMatch(g.text, LOB, g.text);
  for (const g of b.gesprochen.filter((x) => x.figur === S && !x.antwort)) assert.doesNotMatch(g.text, ZAHLWORT, g.text);
  for (const s of txt.filter((x) => x.includes('Mia'))) assert.match(s, /^Mia, .*\?$/u);
}

// ---------- Sätze und Darstellung

test('Baumhaus: Jeder Satz hält die Regeln; der Name steht nur in Fragen; niemand sagt „gewonnen“', () => {
  for (const [k, liste] of [...Object.entries(saetze), ...Object.entries(kreuzSaetze).filter(([x]) => x.startsWith('bh.'))]) for (const s of liste) {
    assert.deepEqual(pruefeSatz(s), [], `${k}: ${s}`);
    if (s.includes('{name}')) assert.match(s, /^\{name\}, .*\?$/u, k);
    assert.doesNotMatch(s, LOB, k);
  }
  // Liegt der Spieler vorn, sagt die Eule, was geschehen ist. Liegt sie vorn, bleibt sie bescheiden.
  assert.ok(saetze['ku.kind'].some((s) => s.includes('zuerst voll')) && saetze['ku.kind'].some((s) => s.includes('schneller da')));
  assert.ok(saetze['ku.eule'].some((s) => s.includes('Zufall')) && saetze['ku.eule'].some((s) => s.includes('Glück')));
});

test('Baumhaus: Alles liegt im Bild über der Leiste; die Luke ist rechts, das Nest links', () => {
  const k = baumhausstelle(), b = { L: k.LAYOUT };
  const drin = (o) => { const p = ort(o, b); assert.ok(p, o); assert.ok(p.x - p.rx >= 0 && p.x + p.rx <= BREITE * Q && p.y + p.ry <= (HOEHE - LEISTE) * Q + 1 && p.y - p.ry >= 0, `${o}: ${JSON.stringify(p)}`); return p; };
  for (let i = 0; i < 9; i += 1) drin(`zeug:${i}`);
  for (let i = 0; i < 3; i += 1) for (const o of [`box:${i}`, `fach:${i}`]) drin(o);
  for (const o of Object.keys(PLATZ)) drin(`platz:${o}`);
  for (let i = 0; i < 12; i += 1) drin(`auto:${i}`);
  for (const wer of ['eule', 'kind']) {
    for (const o of [`dose:${wer}`, `beutel:${wer}`, `reihe:${wer}`, `stern:${wer}:0`, `stern:${wer}:1`]) drin(o);
    for (let j = 0; j < 10; j += 1) drin(`dose:${wer}:${j}:10`);
    for (let j = 0; j < 5; j += 1) drin(`dose:${wer}:${j}:5`);
    for (let j = 0; j < 6; j += 1) for (const o of [`paar:${wer}:${j}`, `reihe:${wer}:${j}`]) drin(o);
  }
  for (const n of [3, 5, 10]) { drin(`bahn:${n}`); for (let j = 0; j < n; j += 1) drin(`bahn:${n}:${j}`); }
  for (const n of [5, 10]) { drin(`kette:${n}`); for (let j = 0; j < n; j += 1) drin(`kette:${n}:${j}`); }
  for (const cols of [3, 6]) for (let i = 0; i < cols * 2; i += 1) drin(`m:${cols}:${i}`);
  for (const o of ['steh:0', 'steh:1', 'luke', 'fenster', 'kiste', 'automat', 'knopf', 'auswurf']) drin(o);
  assert.ok(ort('platz:unter', b).x < ort('fach:0', b).x && ort('fach:2', b).x < ort('steh:0', b).x && ort('steh:1', b).x < ort('luke', b).x);
  assert.ok(ort('luke:unten', b).y > ort('luke', b).y, 'der Spieler kommt von unten herauf');
  // Zwischen den beiden Kisten ist das mittlere Fach. Die Seite der Eule ist links, die des Spielers rechts.
  assert.ok(ort('fach:0', b).x < ort('fach:1', b).x && ort('fach:1', b).x < ort('fach:2', b).x);
  assert.ok(ort('dose:eule', b).x < BAUM.mitte * Q && ort('dose:kind', b).x > BAUM.mitte * Q);
  // Die Figuren stehen hinter dem Teppich.
  for (const o of ['zeug:0', 'automat', 'm:3:0', 'kette:5']) assert.ok(ort(o, b).y > ort('steh:0', b).y, o);
  for (const art of Object.keys(MASS)) for (const i of [0, 1, 2, 5]) assert.ok(dingBild(art, i).length > 20, art);
  assert.equal((dingBild('mkarte', 4).match(/<circle/g) ?? []).length, 4, 'die Karte zeigt vier Augen');
  assert.equal((dingBild('kugelbahn', 10).match(/<circle/g) ?? []).length, 10);
  const bild = k.male();
  assert.ok(bild.welt.length > 3000 && bild.vorn.length > 500);
  assert.equal(b.L.gaeste.length, 0);
});

// ---------- B1 Erst aufräumen

test('B1 läuft mit jeder Frage und jedem Spiel durch; am Ende ist aufgeräumt, gespielt und der Spieler unten', async () => {
  let n = 0;
  const ausgaenge = new Set();
  for (const kistenWie of KISTEN) for (const regalWie of REGAL) for (const spiel of SPIELE) for (const schwer of [false, true]) {
    n += 1;
    const saat = n, raum = [3, 5, 10][saat % 3];
    const { r, b, t, txt } = await besuch('B1', { saat, raum, kind: saat % 2 ? 'alle' : [], antwort: saat % 6 === 1 ? stumm : zufaellig(saat), lage: { kistenWie, regalWie, spiel, fehlen: spiel === 'kugeln' ? 1 + (saat % (raum >= 10 ? 3 : 1)) : 0, ziel: schwer ? 10 : 5, paare: schwer ? 6 : 3, kette: schwer ? 10 : 5 } });
    const hier = `${kistenWie} ${regalWie} ${spiel} ${schwer} ${saat}`;
    assert.equal(r.ende, 'fertig', hier);
    pruefeGespraech(b, txt, hier);
    assert.ok(txt.includes('Der Boden liegt voll. So können wir hier nicht spielen.') && txt.includes('Die Kisten kommen ins Regal.') && txt.includes('Jetzt ist Platz. Wir spielen.'), hier);
    // Am Ende liegt nichts mehr auf dem Teppich: nur die drei Kisten stehen noch da.
    assert.deepEqual(b.dinge.map((d) => d.art), ['spieltafel', 'spieltafel', 'spieltafel', 'spielekiste', 'spielekiste', 'spielekiste'], hier);
    assert.equal(t.kisten[SPIELE.indexOf(spiel)].ort, `fach:${SPIELE.indexOf(spiel)}`, hier);
    for (const d of t.kisten) assert.ok(/^fach:|^platz:unter$/.test(d.ort), `${hier}: ${d.ort}`);
    assert.ok(['kind', 'eule', 'gleich'].includes(t.ausgang), hier);
    ausgaenge.add(`${spiel}:${t.ausgang}`);
    assert.ok(t.gefragt <= FRAGEN_MAX, `${hier}: ${t.gefragt}`);
    // Der Spieler ist die Leiter hinuntergeklettert, die Eule sitzt im Nest.
    assert.equal(b.wo[S], 'luke:unten', hier);
    assert.equal(b.wo.eule, 'platz:hinter', hier);
    assert.ok(txt.at(-1).endsWith('Bis morgen.'), hier);
    if (spiel === 'kugeln') assert.ok(txt.includes('Die Bahn ist noch nicht voll.') && txt.includes('Mia, wie viele Kugeln fehlen?') && txt.includes('Da liegt noch etwas unter dem Nest.') && txt.includes('Jetzt sind alle Kugeln da.'), hier);
    else assert.ok(!txt.includes('Mia, wie viele Kugeln fehlen?'), hier);
  }
  for (const s of SPIELE) for (const a of ['kind', 'eule']) assert.ok(ausgaenge.has(`${s}:${a}`), `${s}:${a}`);
});

test('B1: Wer richtig einräumt, braucht keine Hilfe; die Kiste kommt unter das Nest oder zwischen die beiden', async () => {
  const recht = (m, a) => {
    if (m !== 'ziehe') return null;
    const d = a[0][0];
    return d.art === 'spielekiste' ? { ding: d, ziel: a[1][0], ort: null } : { ding: d, ziel: `box:${d.sorte}`, ort: null };
  };
  let x = await besuch('B1', { saat: 2, kind: ['kisten', 'regal'], frage: { kisten: 'M1·Ma', regal: 'R1·Ma' }, antwort: recht, lage: { spiel: 'memory' } });
  assert.equal(x.t.kistenWie, 'selbst');
  assert.equal(x.t.regalWie, 'unter');
  for (const s of ['Mia, räumst du alles ein?', 'Mia, schiebst du die Kiste unter das Nest?', 'Jetzt steht die Kiste unter dem Nest.', 'Heute nehmen wir die Karten.']) assert.ok(x.txt.includes(s), s);
  assert.ok(!x.txt.some((s) => /\. (Die|Das|Der) kommt zu den \p{L}+\.$/u.test(s)) && !x.txt.includes('Den Rest räumen wir zusammen ein.'));
  assert.equal(x.b.rufe('packe').filter((a) => String(a[1]).startsWith('box:')).length, 9);
  // Unter dem Nest steht nie die Kiste des Spiels von heute.
  assert.equal(x.t.kisten.filter((d) => d.ort === 'platz:unter').length, 1);
  assert.notEqual(x.t.kisten[1].ort, 'platz:unter');
  // Alles in die erste Kiste: Die Eule legt um, was nicht passt.
  const erste = (m, a) => (m === 'ziehe' ? { ding: a[0][0], ziel: a[1].at(-1), ort: null } : null);
  x = await besuch('B1', { saat: 3, kind: ['kisten', 'regal'], frage: { kisten: 'M1·Ma', regal: 'R2·Ma' }, antwort: erste, lage: { spiel: 'perlen' } });
  assert.equal(x.txt.filter((s) => /\. (Die|Das|Der) kommt zu den \p{L}+\.$/u.test(s)).length, 6);
  assert.equal(x.t.regalWie, 'zwischen');
  assert.ok(x.txt.includes('Mia, stellst du die Kiste zwischen die beiden?') && x.txt.includes('Jetzt steht die Kiste zwischen den beiden anderen.'));
  assert.equal(x.t.kisten[1].ort, 'fach:1');
  // Was gehört in diese Kiste? Der Spieler tippt ein Ding an.
  x = await besuch('B1', { saat: 4, kind: ['kisten'], frage: { kisten: 'M1·Er' }, antwort: (m, a, lage) => (m === 'tippe' ? a[0].find((d) => d.sorte === lage.t.zeigt) ?? null : null), lage: { spiel: 'memory' } });
  assert.equal(x.t.kistenWie, 'was');
  assert.ok(x.txt.includes('Mia, was gehört in diese Kiste?') && !x.txt.some((s) => s.startsWith('In diese Kiste kommen')));
});

// ---------- Die Spiele

test('Kugelautomat: Wer zuerst seine Dose voll hat, ist als Erstes fertig; die Eule sagt es ohne „gewonnen“', async () => {
  const enden = new Set();
  for (let saat = 1; saat <= 30; saat += 1) {
    const ziel = saat % 2 ? 5 : 10, x = await besuch('B1', { saat, antwort: (m, a) => (m === 'tippe' ? a[0][0] : m === 'karten' ? a[0][0] : null), lage: { spiel: 'kugeln', kistenWie: 'ohne', regalWie: 'ohne', fehlen: 0, ziel } });
    // Abwechselnd dreht jeder am Knopf: Der Spieler fängt an, die Eule dreht jedes zweite Mal selbst.
    const dreh = x.b.rufe('wandle').filter((a) => a[1] === 'automat').length, raus = x.b.rufe('schiebe').filter((a) => a[1] === 'auswurf').length;
    assert.equal(dreh, raus, 'je Dreh fällt eine Kugel heraus');
    assert.equal(x.b.rufe('tippe').filter((a) => a[0][0] === 'knopf').length, Math.ceil(dreh / 2), 'der Spieler dreht jedes zweite Mal');
    const blau = x.txt.filter((s) => /^(Blau\. Die ist für dich|Eine blaue\. Die bekommst du)\.$/.test(s)).length, rot = x.txt.filter((s) => /^(Rot\. Die ist für mich|Eine rote\. Die bekomme ich)\.$/.test(s)).length;
    assert.equal(Math.max(blau, rot), ziel, `Saat ${saat}`);
    assert.equal(x.t.ausgang, blau === ziel ? 'kind' : 'eule');
    const ende = x.txt.find((s) => /zuerst voll|schneller da|Zufall|Glück|schneller als du/.test(s));
    assert.ok(ende, `Saat ${saat}`);
    assert.equal(/zuerst voll|schneller da/.test(ende), blau === ziel);
    enden.add(ende);
    assert.ok(x.txt.filter((s) => s === 'Mia, wie viele Kugeln brauchst du noch?').length <= 2);
    assert.ok(x.txt.includes('Mia, drehst du am Knopf?') && x.txt.includes(`Wessen Dose zuerst ${ziel === 5 ? 'fünf' : 'zehn'} Kugeln hat, ist als Erstes fertig.`));
    // Wer leicht vorn lag, spielt beim nächsten Mal schwer.
    assert.equal(x.stand.profil.baumhaus.ziel, x.t.ausgang === 'kind' ? 10 : 5);
  }
  assert.ok(enden.size >= 2, [...enden].join(' | '));
});

test('Memory: Abwechselnd zwei Karten; wer ein Paar findet, bekommt es; am Ende nennt die Eule den Stand', async () => {
  for (let saat = 1; saat <= 20; saat += 1) {
    const paare = saat % 2 ? 3 : 6, x = await besuch('B1', { saat, antwort: saat % 5 ? zufaellig(saat) : stumm, lage: { spiel: 'memory', kistenWie: 'ohne', regalWie: 'ohne', paare } });
    assert.equal(x.b.rufe('hole').filter((a) => a[0] === 'mkarte' && String(a[1]).startsWith('m:')).length, paare * 2);
    const dein = x.txt.filter((s) => s === 'Zwei gleiche. Das Paar gehört dir.').length, mein = x.txt.filter((s) => s === 'Zwei gleiche. Das Paar gehört mir.').length;
    assert.equal(dein + mein, paare, `Saat ${saat}`);
    assert.equal(x.t.ausgang, dein > mein ? 'kind' : dein < mein ? 'eule' : 'gleich');
    assert.ok(x.txt.some((s) => /^Du hast (noch kein Paar|ein Paar|\p{L}+ Paare)\. Ich habe (noch kein Paar|ein Paar|\p{L}+ Paare)\.$/u.test(s)), `Saat ${saat}`);
    // Jede aufgedeckte Karte zeigt ein Würfelbild; was kein Paar ist, wird wieder umgedreht.
    const auf = x.b.rufe('wandle').filter((a) => a[1] === 'mkarte');
    assert.ok(auf.filter((a) => a[2].i > 0).length >= paare * 2 && auf.every((a) => a[2].i >= 0 && a[2].i <= 6));
  }
});

test('Perlen verstecken: zwei Runden; wer es trifft, bekommt einen Stern; die Eule zählt die Perlen zurück', async () => {
  for (let saat = 1; saat <= 24; saat += 1) {
    const kette = saat % 2 ? 5 : 10;
    // Der Spieler weiß immer, wie viele fehlen, und versteckt selbst zwei Perlen.
    let getippt = 0;
    const klug = (m, a, lage, b) => {
      if (m === 'karten') { getippt = 0; return kette - da(b, 'perle').length; }
      if (m === 'ziehe') { getippt += 1; return getippt <= 2 ? { ding: a[0][0], ziel: a[1][0], ort: null } : null; }
      return m === 'daumen' ? true : null;
    };
    const x = await besuch('B1', { saat, antwort: saat % 4 ? klug : stumm, lage: { spiel: 'perlen', kistenWie: 'ohne', regalWie: 'ohne', kette } });
    const hier = `Saat ${saat}`;
    assert.equal(x.txt.filter((s) => s === 'Mia, wie viele Perlen habe ich versteckt?').length, 2, hier);
    assert.ok(x.txt.includes(`An der Kette sind ${kette === 5 ? 'fünf' : 'zehn'} Perlen.`) && x.txt.includes('Jetzt drehe ich mich um.'), hier);
    assert.deepEqual(x.b.rufe('dreheUm').map((a) => a[1]), [true, false, true, false], hier);
    const kind = x.txt.filter((s) => s === 'Der Stern ist für dich.').length, eule = x.txt.filter((s) => s === 'Der Stern ist für mich.').length;
    if (saat % 4) { assert.equal(kind, 2, hier); assert.ok(x.txt.includes('Es waren zwei Perlen.'), hier); } else { assert.equal(kind, 0, hier); assert.equal(eule, 0, hier); assert.equal(x.txt.filter((s) => s === 'Alle Perlen sind noch da.').length, 2, hier); }
    assert.equal(x.t.ausgang, kind > eule ? 'kind' : kind < eule ? 'eule' : 'gleich', hier);
    assert.equal(x.b.rufe('hole').filter((a) => a[0] === 'stern').length, kind + eule, hier);
  }
});

test('Nach jedem Spiel malt die Eule einen Stern an die Tafel des Spiels; bei gleich vielen bekommen beide einen', async () => {
  const gesehen = new Set();
  for (const spiel of SPIELE) for (let saat = 1; saat <= 8; saat += 1) {
    const x = await besuch('B2', { saat, antwort: zufaellig(saat), lage: { spiel } }), i = SPIELE.indexOf(spiel), hier = `${spiel} ${saat}`;
    const tafeln = x.stand.welt.baumhaus.tafeln, a = x.t.ausgang;
    gesehen.add(a);
    assert.deepEqual(tafeln[spiel], { eule: a === 'kind' ? 0 : 1, ich: a === 'eule' ? 0 : 1 }, hier);
    for (const anderes of SPIELE.filter((s) => s !== spiel)) assert.deepEqual(tafeln[anderes], { eule: 0, ich: 0 }, hier);
    // Die Ansicht kommt nah an die Tafel und wieder zurück; die Tafel zeigt danach die neuen Sterne.
    assert.deepEqual(x.b.rufe('ansicht').map((r) => r[0]), [`tafel:${i}`, 'weit'], hier);
    const neu = x.b.rufe('wandle').filter((r) => r[1] === 'spieltafel');
    assert.equal(neu.length, 1, hier);
    assert.deepEqual(neu[0][2].i, { spiel: i, ...tafeln[spiel] }, hier);
    const satz = a === 'gleich' ? /beide|jeden von uns/ : a === 'kind' ? /Dein Stern|male dir/ : /Mein Stern|male mir/;
    assert.ok(x.txt.some((t) => satz.test(t)), hier);
  }
  assert.ok(gesehen.has('kind') && gesehen.has('eule'), [...gesehen].join());
});

test('Die Tafeln hängen nebeneinander an der Wand, über den Köpfen; jede zeigt das Zeichen ihres Spiels', () => {
  const k = baumhausstelle(), b = { L: k.LAYOUT };
  for (let i = 0; i < 3; i += 1) {
    const p = ort(`tafel:${i}`, b);
    assert.ok(p.x - p.rx > ort('fach:2', b).x + 0.6 * Q && p.x + p.rx < ort('fenster', b).x, `tafel:${i}`);
    if (i) assert.ok(ort(`tafel:${i - 1}`, b).x + p.rx < p.x - p.rx, 'die Tafeln überlappen nicht');
    for (const o of [`tafel:${i}:0`, `tafel:${i}:1`, `vorTafel:${i}`]) assert.ok(ort(o, b), o);
    const a = k.ausschnitte(800, 360)[`tafel:${i}`];
    assert.ok(a && a[0] <= p.x - p.rx && a[0] + a[2] >= p.x + p.rx && a[1] <= p.y - p.ry && a[1] + a[3] >= p.y + p.ry, `Ansicht tafel:${i}`);
  }
  const bilder = [0, 1, 2].map((spiel) => dingBild('spieltafel', { spiel, eule: 2, ich: 3 }));
  assert.equal(new Set(bilder).size, 3, 'jede Tafel hat ihr eigenes Zeichen');
  assert.ok(dingBild('automat', 1) !== dingBild('automat', 0), 'der Knopf dreht sich');
});

// ---------- B2 Spielen und danach

test('B2 läuft mit jedem Spiel durch; der Spieler sucht das Spiel aus; danach wird geredet und weggeräumt', async () => {
  let n = 0, gefragt = 0;
  for (const spiel of [...SPIELE, null]) for (const schwer of [false, true]) for (let i = 0; i < 6; i += 1) {
    n += 1;
    const saat = n, raum = [5, 10, 3][saat % 3];
    const { r, b, t, txt } = await besuch('B2', { saat, raum, kind: saat % 3 ? 'alle' : [], antwort: saat % 6 === 1 ? stumm : zufaellig(saat), lage: { spiel, ziel: schwer ? 10 : 5, paare: schwer ? 6 : 3, kette: schwer ? 10 : 5 } });
    const hier = `${spiel} ${schwer} ${saat}`;
    assert.equal(r.ende, 'fertig', hier);
    pruefeGespraech(b, txt, hier);
    assert.ok(txt.includes('Mia, welches Spiel spielen wir?'), hier);
    assert.ok(SPIELE.includes(t.spiel) && (!spiel || t.spiel === spiel), hier);
    assert.deepEqual(b.dinge.map((d) => d.ort), ['tafel:0', 'tafel:1', 'tafel:2', 'fach:0', 'fach:1', 'fach:2'], hier);
    assert.ok(txt.includes('Wir räumen das Spiel in die Kiste.') && txt.includes('Alles ist wieder an seinem Platz.'), hier);
    assert.equal(b.wo[S], 'luke:unten', hier);
    assert.ok(t.gefragt <= FRAGEN_MAX, `${hier}: ${t.gefragt}`);
    gefragt += t.gefragt;
    if (t.spiel === 'memory') assert.ok(txt.includes('Oben liegen meine Paare. Unten liegen deine.'), hier);
    if (t.spiel === 'kugeln') assert.ok(txt.includes('Die Kugeln kommen zurück in die Kugelbahn.'), hier);
  }
  assert.ok(gefragt > 20, String(gefragt));
});

test('B2: Tippt der Spieler eine Kiste an, wird dieses Spiel gespielt; nach dem Spiel fragt die Eule, was man sieht', async () => {
  // Der Spieler wählt das Memory und deckt immer die ersten zwei Karten auf.
  const waehlt = (j) => (m, a) => (m === 'tippe' ? (a[0][0]?.ort?.startsWith?.('fach:') ? j : a[0][0]) : m === 'karten' ? a[0][1] : m === 'daumen' ? true : null);
  let x = await besuch('B2', { saat: 5, kind: ['paare', 'mehr'], antwort: waehlt(1), lage: { paare: 6 } });
  assert.equal(x.t.spiel, 'memory');
  assert.ok(x.txt.includes('Dann spielen wir das.'));
  const { kind, eule } = x.t.rest.paare;
  if (kind.length !== eule.length) {
    assert.ok(x.txt.includes('Mia, wer hat mehr Paare?') && x.txt.includes('Mia, wie viele Paare sind es mehr?'));
    assert.ok(x.txt.includes(kind.length > eule.length ? 'Deine Reihe ist länger.' : 'Meine Reihe ist länger.'));
    assert.ok(x.txt.some((s) => /^(Ein Paar|\p{L}+ Paare) mehr\.$/u.test(s)));
  } else assert.ok(!x.txt.includes('Mia, wer hat mehr Paare?'));
  // Ohne Antwort nimmt die Eule das Spiel, das dran ist.
  x = await besuch('B2', { saat: 6 });
  assert.ok(x.txt.some((s) => /^Ich nehme die (Kugeln|Karten|Perlen)\.$/.test(s)) && !x.txt.includes('Dann spielen wir das.'));
  // Nach dem Kugelautomaten legt der Spieler genau so viele Kugeln in die Bahn, wie die Eule sagt.
  let gezogen = 0;
  const legt = (m, a, lage) => {
    if (m === 'tippe') return a[0][0];
    if (m === 'ziehe') { gezogen += 1; return gezogen <= lage.t.legen ? { ding: a[0][0], ziel: a[1][0], ort: null } : null; }
    return m === 'karten' ? a[0][0] : null;
  };
  let gesehen = 0;
  for (let saat = 1; saat <= 12; saat += 1) {
    gezogen = 0;
    x = await besuch('B2', { saat, kind: ['zurueck', 'fehlt'], antwort: legt, lage: { spiel: 'kugeln', legen: 2, ziel: 5 } });
    if (x.t.rest.dose.kind.length < 2) { assert.ok(!x.txt.some((s) => /legst du/.test(s))); continue; }
    gesehen += 1;
    assert.ok(x.txt.includes('Mia, legst du zwei Kugeln hinein?') && x.txt.includes('In der Bahn liegen zwei Kugeln.') && x.txt.includes('Ich lege meine dazu.'), `Saat ${saat}`);
    assert.equal(x.txt.filter((s) => s === 'In der Bahn liegen zwei Kugeln.').length, 1, 'die Eule muss nicht ausgleichen');
    assert.ok(x.txt.includes('Mia, wie viele Kugeln fehlen noch?') && x.txt.some((s) => /^(Ein Platz ist|\p{L}+ Plätze sind) leer\.$/u.test(s)), `Saat ${saat}`);
  }
  assert.ok(gesehen >= 6);
  // Beim Perlenspiel zählt die erste Antwort für den Lernstand, wenn der Schritt dem Spieler gehört.
  x = await besuch('B2', { saat: 7, kind: ['geklaut'], kann: ['Z17@5'], antwort: (m, a, lage, b) => (m === 'karten' ? 5 - da(b, 'perle').length : null), lage: { spiel: 'perlen', kette: 5 } });
  assert.ok(x.r.ergebnisse.some((e) => e.schritt === 'B2.geklaut'), JSON.stringify(x.r.ergebnisse));
  x = await besuch('B1', { saat: 7, kann: ['Z17@5'], antwort: (m, a, lage, b) => (m === 'karten' ? 5 - da(b, 'perle').length : null), lage: { spiel: 'perlen', kette: 5, kistenWie: 'ohne', regalWie: 'ohne' } });
  assert.equal(x.r.ergebnisse.length, 0, 'im Spiel von B1 zählt nichts');
});

// ---------- Der Tag

test('Ein Tag mit Baumhaus: Geht der Spieler heim, lädt die Eule ein; bei Ja wird im Baumhaus gespielt', async () => {
  for (const v of Object.keys(BAUMHAUS)) assert.ok(!GEBAUT_TAG.has(v), 'das Baumhaus steht an keinem Schild');
  let oben = 0, nein = 0;
  const gespielt = new Set();
  for (let saat = 1; saat <= 30; saat += 1) {
    besetze('dino');
    const stand = mittel(L.leererStand('Mia', { alter: 6, tier: 'dino' })), z = zufallMit(saat + 7), will = saat % 3 !== 0, bleibt = saat % 2 === 0;
    nachAlter(inhalt, stand, 6);
    // Das Kind wählt immer das Haus, solange sein Schild zur Wahl steht.
    const kind = (m, a) => {
      if (m === 'tippe') { const w = a[0].includes('schild:zuhause') ? 'schild:zuhause' : a[0][Math.floor(z() * a[0].length)]; return w && typeof w === 'object' && 'wert' in w ? w.wert : w; }
      if (m === 'karten') return a[0][Math.floor(z() * a[0].length)];
      if (m === 'daumen') { const s = lies(b.gesprochen.at(-1)); return s === 'Mia, spielst du mit mir im Baumhaus?' ? will : s === 'Mia, gehen wir noch einmal raus?' ? !bleibt : z() < 0.5; }
      if (m === 'ziehe') return { ding: a[0].at(-1), ziel: a[1][Math.floor(z() * a[1].length)], ort: null };
      return true;
    };
    const b = attrappeQuer(Array.from({ length: 4000 }, () => kind));
    let t = Date.parse('2026-12-02T08:00:00Z');
    const stationen = [], zeige = b.zeigeStation;
    b.zeigeStation = async (k) => { stationen.push(k.LAYOUT.id); return zeige(k); };
    const ende = await spieleTagQuer({ inhalt, stand, buehne: b, minuten: 10, jetzt: () => (t += 500), zufall: zufallMit(saat) });
    const d = stand.tag, txt = text(b), hier = `Saat ${saat}: ${d.gespielt} ${ende}`;
    assert.ok(['heim', 'muede'].includes(ende), hier);
    if (ende === 'muede') { assert.ok(!txt.includes('Mia, spielst du mit mir im Baumhaus?'), hier); continue; }
    // Am ersten Tag lädt die Eule immer ein, und zwar nach dem Abschied.
    assert.ok(txt.includes('Warte. Ich habe noch ein Geheimnis.') && txt.includes('Mia, spielst du mit mir im Baumhaus?'), hier);
    assert.ok(txt.indexOf('Warte. Ich habe noch ein Geheimnis.') > txt.findIndex((s) => s.endsWith('Bis morgen.')), hier);
    if (will) {
      oben += 1;
      assert.ok(txt.includes('Komm mit. Es ist hinter dem Haus.'), hier);
      assert.equal(stationen.at(-1), 'baumhaus', hier);
      const b12 = d.gespielt.filter((v) => v.startsWith('B'));
      assert.equal(b12.length, 1, hier);
      gespielt.add(b12[0]);
      assert.equal(d.gespielt.at(-1), b12[0], hier);
      assert.equal(stand.welt.zuletzt.baumhaus, b12[0], hier);
      assert.equal(b.wo[S], 'luke:unten', hier);
      assert.ok(txt.at(-1).endsWith('Bis morgen.'), hier);
    } else {
      nein += 1;
      assert.equal(txt.at(-1), 'Dann ein anderes Mal. Bis morgen.', hier);
      assert.ok(!stationen.includes('baumhaus') && !d.gespielt.some((v) => v.startsWith('B')), hier);
    }
    assert.ok(d.beendet);
  }
  assert.ok(oben >= 8 && nein >= 4, `${oben} ${nein}`);
  // Beim zweiten Besuch kommt das andere Vorhaben dran.
  besetze('dino');
  const stand = mittel(L.leererStand('Mia', { alter: 6, tier: 'dino' }));
  nachAlter(inhalt, stand, 6);
  const folge = [];
  for (const tagNr of [2, 3]) {
    const b = attrappeQuer(Array.from({ length: 4000 }, () => (m, a) => (m === 'tippe' ? (a[0].includes('schild:zuhause') ? 'schild:zuhause' : a[0][0]?.wert ?? a[0][0]) : m === 'karten' ? a[0][0] : m === 'daumen' ? (lies(b.gesprochen.at(-1)) === 'Mia, gehen wir noch einmal raus?' ? false : true) : m === 'ziehe' ? null : true)));
    let t = Date.parse(`2026-12-0${tagNr}T08:00:00Z`);
    await spieleTagQuer({ inhalt, stand, buehne: b, minuten: 10, jetzt: () => (t += 500), zufall: zufallMit(tagNr) });
    folge.push(...stand.tag.gespielt.filter((v) => v.startsWith('B')));
  }
  assert.deepEqual([...folge].sort(), ['B1', 'B2'], folge.join());
});

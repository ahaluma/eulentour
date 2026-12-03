// Paket Q8, Teil 1 (docs/spielplatz-verlauf.md): der Spielplatz mit S1 „Rutsche“ und S3 „Hüpfkästchen“.
// Gespielt wird auf der Attrappe, ohne Bild.
import test from 'node:test';
import assert from 'node:assert/strict';
import { inhalt } from '../inhalt/index.js';
import * as L from '../js/lernstand.js';
import { nachAlter } from '../js/einstufung.js';
import { spieleVorhaben } from '../js/skript/ablauf.js';
import { pruefeSatz } from '../js/skript/saetze.js';
import { besetze, WAHL } from '../js/besetzung.js';
import saetze from '../js/stationen/spielplatz/saetze.js';
import { EREIGNISSE } from '../js/stationen/spielplatz/S1.js';
import { FRAGEN, ENDE, wuerfe } from '../js/stationen/spielplatz/S3.js';
import { STUFEN, LANG, stufeFuer, BESTELLEN, MEHR, MUSTER, verkaeufer } from '../js/stationen/spielplatz/S2.js';
import { SORTEN } from '../js/quer/spielplatzdinge.js';
import { BAUTEN, SCHUETTEN, grossGenug } from '../js/stationen/spielplatz/S4.js';
import { schwerer, GROESSE } from '../js/besetzung.js';
import { figurName, gross } from '../js/sprache.js';
import { zurueck } from '../js/stationen/bach/W1.js';
import { FRAGEN_MAX } from '../js/stationen/spielplatz/szene.js';
import { SPIELPLATZ, BACH, GEBAUT_TAG, JE_BESUCH, spieleTagQuer, tagFuerNeubau } from '../js/quer/tageslauf.js';
import { spielplatzstelle, ort, RUTSCHE, BAHN, SCHLANGE_MAX, WEIT_MAX, WIPPE, EISWAGEN } from '../js/quer/kulissen/spielplatz.js';
import { feldSeite, Q, BREITE, HOEHE, LEISTE } from '../js/quer/kulissen/kreuzung.js';
import { MASS } from '../js/quer/spielplatzdinge.js';
import { dingBild } from '../js/quer/dinge.js';
import { attrappeQuer } from './hilfen.mjs';
// Diese Tests prüfen die Sätze der mittleren Sprachgruppe, auch bei Kindern unter 4 oder ab 6 (js/sprachgruppe.js).
const mittel = (s) => { s.profil.sprache = 'mittel'; return s; };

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

// Ein Besuch. kind: die Schritte des Spielers (ohne Vorsilbe) oder 'alle'. frage: { schritt: 'Z11·Pr' }.
async function besuch(id, { saat = 1, kind = [], antwort = stumm, gast = 'hase', raum = 5, frage = {}, lage: fest = {}, rahmen = SPIELPLATZ[id].rahmen } = {}) {
  const stand = mittel(L.leererStand('Mia', { alter: 6 }));
  nachAlter(inhalt, stand, 6);
  let lage;
  const vorhaben = inhalt.vorhaben[id], b = attrappeQuer(Array.from({ length: 300 }, () => (m, a) => antwort(m, a, lage)));
  // 'alle' meint die Schritte ohne den Stoff der ersten Klasse; den prüft test/erstklasse.test.mjs.
  const erste = (s) => s.fragen.some((fr) => inhalt.faehigkeit[fr.split('·')[0]].klasse === 1);
  const eigen = kind === 'alle' ? vorhaben.schritte.filter((s) => !erste(s)).map((s) => s.id) : kind.map((x) => `${id}.${x}`);
  const schritte = vorhaben.schritte.map((s, i) => {
    const fr = frage[s.id.split('.')[1]] ?? s.fragen[(saat + i) % s.fragen.length], [f, p] = fr.split('·'), fa = inhalt.faehigkeit[f];
    return { id: s.id, wer: eigen.includes(s.id) ? 'kind' : 'eule', frage: fr, key: L.schluessel(f, fa.zahlenraeume.length ? raum : null), art: 'neu', perspektive: p };
  });
  const tag = { datum: '2026-12-02', gespielt: [], geuebt: {}, verlauf: [], gaeste: gast ? [gast] : [] };
  const r = await spieleVorhaben({
    inhalt, stand, tag, vorhaben, rollen: { raum, schritte }, lauf: { gaeste: tag.gaeste }, buehne: b, skript: SPIELPLATZ[id].skript, streng: true,
    rahmen: { ...rahmen, anfang: (l, be) => { lage = l; Object.assign(l, fest); rahmen.anfang(l, be); } }, jetzt: () => 1000, zufall: zufallMit(saat),
  });
  return { r, b, lage, t: lage.t, stand, txt: text(b) };
}

// ---------- Sätze und Darstellung

test('Spielplatz: Jeder Satz hält die Regeln; der Name steht nur in Fragen und Bitten', () => {
  for (const [k, liste] of Object.entries(saetze)) for (const s of liste) {
    assert.deepEqual(pruefeSatz(s), [], `${k}: ${s}`);
    if (s.includes('{name}')) assert.match(s, /^\{name\}, .*\?$/u, k);
  }
});

test('Spielplatz: Alles liegt im Bild, die Gruppe steht über dem Gerät, und was man antippt, ist groß genug', () => {
  const px = feldSeite(800, 360) / Q;
  const drin = (b, o) => { const p = ort(o, b); assert.ok(p, o); assert.ok(p.x - p.rx >= 0 && p.x + p.rx <= BREITE * Q && p.y + p.ry <= (HOEHE - LEISTE) * Q + 1 && p.y - p.ry >= 0, `${o}: ${JSON.stringify(p)}`); return p; };
  const r = { L: spielplatzstelle('hase', { form: 'rutsche', kinder: ['baer', 'maus', 'igel'] }).LAYOUT };
  for (let i = 0; i < SCHLANGE_MAX; i += 1) for (const o of [`reihe:${i}`, `stelle:${i}`]) drin(r, o);
  for (let i = 0; i < WEIT_MAX; i += 1) for (const o of [`weit:${i}`, `stelle:weit:${i}`]) drin(r, o);
  for (const o of ['weg:0', 'weg:1', 'leiter', 'leiter:0', 'leiter:2', 'oben', 'unten', 'ab:0', 'ab:1', 'bahn', 'an:rutsche', 'vorbei']) drin(r, o);
  // Die Schlange steht links der Leiter, der Erste direkt davor. Die Gruppe kommt oben links an und sieht hinunter.
  assert.ok(ort('reihe:0', r).x < RUTSCHE.leiter * Q && ort('reihe:1', r).x < ort('reihe:0', r).x);
  for (const o of ['reihe:0', 'leiter', 'bahn', 'unten']) assert.ok(ort(o, r).y > ort('weg:1', r).y, o);
  assert.ok(ort('oben', r).y < ort('unten', r).y && ort('oben', r).x < ort('unten', r).x, 'die Bahn führt nach rechts hinunter');
  assert.equal(r.L.gaeste.length, 4);
  assert.ok(r.L.gaeste[1].s > r.L.gaeste[2].s, 'der Bär steht größer in der Schlange als die Maus');
  for (const o of ['leiter', 'bahn', 'stelle:0']) assert.ok(2 * ort(o, r).rx * px >= 30, o);

  const h = { L: spielplatzstelle('hase', { form: 'huepfen' }).LAYOUT };
  for (let n = 1; n <= BAHN.n; n += 1) for (const o of [`feld:${n}`, `feld:${n}:0`, `feld:${n}:1`, `zahl:${n}`, `stein:${n}:0`, `stein:${n}:1`]) drin(h, o);
  for (const o of ['feld:0:0', 'feld:0:1', 'stein:0:0', 'stein:neben', 'stein:ab', 'an:zaun', 'laub:0', 'laub:1']) drin(h, o);
  // Die Felder liegen lückenlos von links nach rechts, jedes groß genug zum Antippen.
  for (let n = 2; n <= BAHN.n; n += 1) assert.ok(Math.abs(ort(`feld:${n}`, h).x - ort(`feld:${n - 1}`, h).x - BAHN.breit * Q) < 1e-6);
  assert.ok(2 * ort('feld:1', h).rx * px >= 36);
  assert.ok(ort('feld:1', h).y > ort('weg:0', h).y);
  for (const art of Object.keys(MASS)) assert.ok(dingBild(art, 0).length > 20, art);
  for (const form of ['rutsche', 'huepfen']) { const k = spielplatzstelle(null, { form }); assert.ok(k.male(k.LAYOUT).welt.length > 500); }
  assert.match(spielplatzstelle(null, { form: 'huepfen' }).male(h.L).welt, />10<\/text>/);
});

// ---------- S1 Rutsche

test('S1 läuft ohne Berührung und mit beliebigen Antworten durch; am Ende sind Gast und Spieler gerutscht', async () => {
  const gesehen = new Set();
  for (let saat = 1; saat <= 120; saat += 1) {
    const kind = saat % 3 === 0 ? [] : saat % 3 === 1 ? 'alle' : [['erster'], ['anstellen'], ['ruecken', 'gehen'], ['kommen']][saat % 4];
    const gast = saat % 4 ? ['hase', 'baer', 'maus', 'frosch'][saat % 4] : null;
    const { r, b, t, txt } = await besuch('S1', { saat, kind, gast, raum: saat % 2 ? 5 : 3, antwort: saat % 5 === 1 ? stumm : zufaellig(saat), lage: { folgt: saat % 2 === 0 } });
    assert.equal(r.ende, 'fertig', `Saat ${saat}`);
    for (const e of t.ereignisse) gesehen.add(e);
    assert.ok(t.gerutscht >= 1 && t.gerutscht <= 2);
    // Niemand aus der Gruppe steht mehr an; alle sind aus dem Bild gegangen, weiter nach rechts oder zurück nach links.
    const aus = saat % 2 === 0 ? 'rechts' : 'heim';
    assert.equal(b.wo[S], aus, `Saat ${saat}`);
    assert.equal(b.wo.eule, saat % 2 === 0 ? 'rechts' : 'links');
    if (gast) assert.equal(b.wo[gast], aus);
    assert.equal(txt.at(-1).includes('Brücke'), saat % 2 === 1, txt.at(-1));
    // Jedes Spielplatzkind ist entweder noch in der Schlange, gerutscht oder heimgegangen, keines zweimal.
    const kinder = Object.keys(b.wo).filter((w) => !['eule', S, gast].includes(w));
    assert.ok(kinder.length >= 4 && kinder.length <= 6 && t.schlange.length <= SCHLANGE_MAX && !kinder.includes(gast));
    for (const w of t.schlange) assert.match(b.wo[w], /^(reihe|weit):\d$/, `${w}: ${b.wo[w]}`);
    assert.deepEqual(t.schlange.map((w) => b.wo[w]), t.schlange.map((_, i) => `reihe:${i}`), 'die Schlange steht lückenlos');
    for (const w of t.fort) assert.ok(['rechts', 'hinten'].includes(b.wo[w]), `${w}: ${b.wo[w]}`);
    assert.equal(new Set([...t.schlange, ...t.fort, ...t.spaeter]).size, kinder.length);
    // Wer rutscht, klettert zuerst die Leiter hinauf.
    const gleitet = b.rufe('gleite');
    assert.ok(gleitet.length >= 2 && gleitet.every((a) => a[1] === 'unten'));
    // Der Spieler wird höchstens dreimal gefragt, und seine Figur nennt nie eine Zahl.
    assert.ok(t.gefragt <= FRAGEN_MAX, `Saat ${saat}: ${t.gefragt}`);
    for (const g of b.gesprochen.filter((x) => x.figur === S)) assert.doesNotMatch(g.text, ZAHLWORT, g.text);
    for (const s of txt.filter((x) => x.includes('Mia'))) assert.match(s, /^Mia, .*\?$/u);
  }
  assert.deepEqual([...gesehen].sort(), [...EREIGNISSE].sort());
});

test('S1: Wer vorne steht, an welcher Stelle, und die Lücke in der Reihe', async () => {
  // Wer steht vorne? Antippen des Kindes an der Leiter zählt.
  let { t, txt, b } = await besuch('S1', { saat: 3, kind: ['erster'], frage: { erster: 'Z11·Er' }, antwort: (m, a) => (m === 'tippe' && typeof a[0][0] === 'string' && !a[0][0].includes(':') ? a[0][0] : null) });
  assert.ok(txt.includes('Mia, wer steht vorne in der Reihe?') && txt.includes('Vorne steht, wer an der Leiter ist.'));
  // Der Gast nennt seine Stelle; die Eule zählt von der Leiter her nach.
  ({ t, txt } = await besuch('S1', { saat: 4, kind: ['erster'], frage: { erster: 'Z11·Pr' }, antwort: (m) => (m === 'daumen' ? true : null) }));
  const i = txt.findIndex((s) => /^Ich stehe an \p{L}+ Stelle\.$/u.test(s));
  assert.ok(i > 0 && txt[i + 1] === 'Mia, stimmt das?' && txt[i + 2] === 'Ich zähle von der Leiter her.', txt.slice(i, i + 4).join(' | '));
  assert.match(txt.slice(i).find((s) => s.startsWith('Du stehst an')), /^Du stehst an (zweiter|dritter|vierter|fünfter) Stelle\.$/);
  // Stell dich an die dritte Stelle: Der Spieler tippt die Lücke an, und seine Figur steht danach genau dort.
  for (let saat = 1; saat <= 20; saat += 1) {
    let luecke = null;
    ({ t, txt, b } = await besuch('S1', { saat, kind: ['anstellen'], lage: { ereignisse: [] }, antwort: (m, a, lage) => {
      if (m !== 'tippe' || !a[0][0]?.ort?.startsWith('stelle:')) return null;
      luecke = lage.t.schlange.indexOf(null);
      return saat % 2 ? luecke : a[0].at(-1).wert;
    } }));
    assert.ok(luecke >= 1, 'vor der Lücke steht jemand');
    assert.ok(txt.includes('Komm, hier ist Platz.'));
    assert.ok(b.rufe('geheZu').some((a) => a[0] === S && a[1].endsWith(`:${luecke}`)), `Saat ${saat}`);
    const nach = txt[txt.findIndex((s) => s.startsWith('Mia, stellst du dich an die')) + 1];
    assert.equal(nach === 'Ich zähle von der Leiter her.', saat % 2 === 0, nach);
    assert.match(txt.find((s) => s.startsWith('Das ist die')), /^Das ist die (zweite|dritte|vierte|fünfte) Stelle\.$/);
  }
});

test('S1: Zusammenrücken, Dazukommen und Heimgehen stimmen mit dem Bild überein', async () => {
  for (let saat = 1; saat <= 30; saat += 1) for (const e of EREIGNISSE) {
    const { t, txt, b } = await besuch('S1', { saat, kind: [e], lage: { ereignisse: [e] }, antwort: stumm, gast: saat % 3 ? 'fuchs' : null });
    const zahl = (s) => ['eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben'].findIndex((w) => s.toLowerCase().includes(w)) + 1;
    if (e === 'ruecken') {
      assert.ok(txt.includes('Mia, sind es noch gleich viele?'));
      assert.ok(b.rufe('geheZu').some((a) => String(a[1]).startsWith('weit:')), 'vorher stehen alle weit auseinander');
      const s = txt.find((x) => x.startsWith('Es sind immer noch'));
      assert.ok(zahl(s) >= 2, s);
    } else if (e === 'kommen') {
      const s = txt.find((x) => / warten\. (Zwei kommen|Eines kommt) dazu\.$/.test(x)), jetzt = txt.find((x) => x.startsWith('Jetzt warten'));
      assert.ok(s && txt.includes('Mia, wie viele warten jetzt?'), `Saat ${saat}`);
      assert.equal(zahl(jetzt.slice(6)), zahl(s.split('.')[0]) + (s.includes('Zwei kommen') ? 2 : 1), `${s} ${jetzt}`);
      assert.ok(t.spaeter.length < 2);
    } else {
      const s = txt.find((x) => /^(Zwei gehen|Eines geht) nach Hause\.$/.test(x));
      assert.ok(s && txt.includes('Mia, wie viele warten noch?'), `Saat ${saat}`);
      assert.equal(b.rufe('geheZu').filter((a) => a[1] === 'hinten').length, s.startsWith('Zwei') ? 2 : 1);
    }
  }
});

test('S1 Lage: zwischen wen sich der Spieler stellt, wer vor und hinter ihm steht, und was der Gast behauptet', async () => {
  const wen = (w) => figurName(w, 'wen'), wer = (w) => gross(figurName(w));
  for (let saat = 1; saat <= 24; saat += 1) {
    const gast = saat % 3 ? ['hase', 'baer', 'fuchs'][saat % 3] : null, raum = saat % 2 ? 5 : 3;
    // Machen: Ein Kind macht Platz. Die Eule nennt die beiden, zwischen denen die Lücke ist.
    let nachbarn = null;
    let { txt, b } = await besuch('S1', { saat, gast, raum, kind: ['lage'], frage: { lage: 'R2·Ma' }, lage: { ereignisse: [] }, antwort: (m, a, lage) => {
      if (m !== 'tippe' || !a[0][0]?.ort?.startsWith('stelle:')) return null;
      const s = lage.t.schlange, l = s.indexOf(null);
      nachbarn = [s[l - 1] ?? null, s[l + 1]];
      return saat % 4 === 0 ? a[0].find((z) => z.wert !== l)?.wert ?? l : l;
    } });
    assert.ok(nachbarn, `Saat ${saat}`);
    const [vor, hinter] = nachbarn;
    const bitte = vor ? `Mia, stellst du dich zwischen ${wen(vor)} und ${wen(hinter)}?` : `Mia, stellst du dich vor ${wen(hinter)}?`;
    assert.ok(txt.includes(bitte), `${bitte} | ${txt.join(' | ')}`);
    assert.ok(txt.includes(vor ? `Jetzt stehst du zwischen ${wen(vor)} und ${wen(hinter)}.` : `Jetzt stehst du vor ${figurName(hinter, 'wem')}.`));
    assert.ok(!txt.some((x) => x.startsWith('Mia, stellst du dich an die')), 'keine Ordnungszahl');
    // Erkennen: Wer steht vor dir, wer hinter dir? Die Eule zeigt danach auf den Richtigen.
    let reihe = null;
    ({ txt, b } = await besuch('S1', { saat, gast, raum, kind: ['lage'], frage: { lage: 'R2·Er' }, lage: { ereignisse: ['kommen'] }, antwort: (m, a, lage) => {
      if (m !== 'tippe' || typeof a[0][0] !== 'string' || reihe) return null;
      reihe = [...lage.t.schlange];
      return a[0][saat % a[0].length];
    } }));
    const f = txt.findIndex((x) => x === 'Mia, wer steht vor dir?' || x === 'Mia, wer steht hinter dir?');
    assert.ok(f >= 0 && reihe, `Saat ${saat}: ${txt.join(' | ')}`);
    const i = reihe.indexOf(S), gemeint = txt[f].includes('vor') ? reihe[i - 1] : reihe[i + 1];
    assert.ok(gemeint, `Saat ${saat}: niemand ${txt[f]}`);
    assert.equal(txt[f + 1], `${wer(gemeint)} steht ${txt[f].includes('vor') ? 'vor' : 'hinter'} dir.`);
    // Prüfen: Wer direkt vor dem Spieler steht, sagt (oder die Eule sagt), er stehe vor oder hinter ihm.
    reihe = null;
    let gesagt = null;
    ({ txt } = await besuch('S1', { saat, gast, raum, kind: ['lage'], frage: { lage: 'R2·Pr' }, lage: { ereignisse: [] }, antwort: (m, a, lage) => {
      if (m !== 'daumen' || reihe) return null;
      reihe = [...lage.t.schlange];
      return saat % 2 === 0;
    } }));
    const p = txt.indexOf('Mia, stimmt das?');
    assert.ok(p > 0 && reihe, `Saat ${saat}: ${txt.join(' | ')}`);
    gesagt = txt[p - 1];
    const vorn = reihe[reihe.indexOf(S) - 1];
    if (vorn === gast) assert.ok(['Ich stehe vor dir.', 'Ich stehe hinter dir.'].includes(gesagt), gesagt);
    else assert.ok([`${wer(vorn)} steht vor dir.`, `${wer(vorn)} steht hinter dir.`].includes(gesagt), gesagt);
    assert.equal(txt[p + 1], `${wer(vorn)} steht vor dir.`);
  }
});

test('S1: Noch einmal? Bei Ja stellt sich die Figur hinten an und rutscht ein zweites Mal', async () => {
  const ja = await besuch('S1', { saat: 2, antwort: (m) => (m === 'daumen' ? true : null) });
  assert.equal(ja.t.gerutscht, 2);
  assert.ok(ja.txt.includes('Mia, möchtest du noch einmal rutschen?') && ja.txt.includes('Dann stelle ich mich wieder hinten an.'));
  assert.equal((await besuch('S1', { saat: 2, antwort: (m) => (m === 'daumen' ? false : null) })).t.gerutscht, 1);
});

// ---------- S3 Hüpfkästchen

test('S3: Die Würfe führen genau bis zur Zehn, keiner weiter als vier Felder', () => {
  const z = zufallMit(5);
  for (let i = 0; i < 200; i += 1) {
    const w = wuerfe(z);
    assert.ok(w.length >= 3 && w.length <= 4 && w.every((x) => x >= 1 && x <= 4) && w.reduce((a, b) => a + b, 0) === ENDE);
  }
});

test('S3 läuft ohne Berührung und mit beliebigen Antworten durch; am Ende stehen beide auf der Zehn', async () => {
  const gefragt = new Set();
  for (let saat = 1; saat <= 150; saat += 1) {
    const kind = saat % 3 === 0 ? [] : saat % 3 === 1 ? 'alle' : [['zahl'], ['huepfen'], ['wer', 'laub'], ['laub']][saat % 4];
    const gast = saat % 4 ? ['hase', 'baer', 'maus', 'igel'][saat % 4] : null;
    const { r, b, t, txt } = await besuch('S3', { saat, kind, gast, raum: [5, 10, 20][saat % 3], antwort: saat % 5 === 1 ? stumm : zufaellig(saat), lage: { folgt: saat % 2 === 0 }, frage: saat % 7 === 2 ? { wer: 'Z10·An' } : {} });
    assert.equal(r.ende, 'fertig', `Saat ${saat}`);
    for (const f of t.fragen) gefragt.add(f);
    assert.deepEqual(t.pos, { [t.mit]: ENDE, [S]: ENDE });
    assert.equal(t.mit, gast ?? 'eule');
    // Der Stein fliegt nur nach vorn, höchstens vier Felder weit, und liegt am Ende neben der Bahn.
    const wurf = b.rufe('schiebe').filter((a) => a[0].art === 'stein');
    assert.equal(wurf.at(-1)[1], 'stein:ab');
    // Die Kreidereihe der ersten Klasse (E3, E4) bleibt auf dem Boden.
    assert.deepEqual(b.dinge.filter((d) => d.art !== 'zahlfeld').map((d) => `${d.art}@${d.ort}`), ['stein@stein:ab'], 'kein Laub bleibt liegen');
    // Niemand hüpft rückwärts: Jeder Sprung führt auf ein höheres Feld.
    for (const wer of [S, gast].filter(Boolean)) {
      const f = b.rufe('gleite').filter((a) => a[0] === wer).map((a) => Number(a[1].split(':')[1]));
      assert.equal(f.at(-1), ENDE);
      if (!t.fragen.includes('pruefe')) assert.ok(f.every((x, i) => !i || x > f[i - 1]), `${wer}: ${f}`);
    }
    assert.ok(t.gefragt >= (saat % 5 === 1 ? 1 : 2) && t.gefragt <= FRAGEN_MAX, `Saat ${saat}: ${t.gefragt}`);
    for (const g of b.gesprochen.filter((x) => x.figur === S)) if (g.text !== 'Ich bin auf der Zehn.') assert.doesNotMatch(g.text, ZAHLWORT, g.text);
    for (const s of txt.filter((x) => x.includes('Mia'))) assert.match(s, /^Mia, .*\?$/u);
    assert.ok(txt.includes(gast ? 'Jetzt seid ihr beide am Ende.' : 'Jetzt sind wir beide am Ende.'));
    assert.ok(txt.includes('Ich bin auf der Zehn.'));
    assert.equal(b.wo[S], saat % 2 === 0 ? 'rechts' : 'hinten');
  }
  assert.deepEqual([...gefragt].sort(), Object.keys(FRAGEN).filter((f) => !f.startsWith('zehn')).sort(), 'jede Frage kommt vor');
});

test('S3: Jede Frage passt zu dem, was man sieht', async () => {
  const zahl = (s) => ['Eins', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun', 'Zehn'].findIndex((w) => new RegExp(`\\b${w}\\b`, 'i').test(s)) + 1;
  for (let saat = 1; saat <= 25; saat += 1) {
    // Auf welcher Zahl liegt der Stein? Die Eule liest die Zahl des Feldes, auf das der Stein gerade flog.
    let { b, txt, t } = await besuch('S3', { saat, lage: { fragen: ['lesen'] } });
    const liegt = txt.find((s) => s.startsWith('Der Stein liegt auf der'));
    const karten = b.rufe('karten')[0][0];
    assert.ok(karten.includes(zahl(liegt)) && karten.length === 3, `${liegt} ${karten}`);
    assert.ok(b.rufe('schiebe').some((a) => a[1] === `stein:${zahl(liegt)}:1`));
    // Spring auf die Sechs: Wer das Feld antippt, springt hin, ohne dass die Eule es zeigt.
    ({ b, txt, t } = await besuch('S3', { saat, lage: { fragen: ['spring'] }, antwort: (m, a) => (m === 'tippe' && a[0][0]?.ort ? a[0].find((x) => x.wert === Number(globalThis.zielZahl))?.wert ?? null : null) }));
    const ruf = txt.find((s) => s.startsWith('Mia, springst du auf die'));
    assert.ok(ruf && txt.some((s) => s.startsWith('Hier steht die')), 'ohne Antwort zeigt die Eule das Feld');
    assert.ok(b.rufe('gleite').some((a) => a[0] === S && a[1] === `feld:${zahl(ruf)}:1`));
    // Wie viele Felder fehlen noch? Es fehlen so viele, wie bis zur Zehn übrig sind.
    ({ b, txt, t } = await besuch('S3', { saat, lage: { fragen: ['fehlen'] }, gast: saat % 2 ? 'katze' : null }));
    const fehlt = txt.find((s) => /^Es (fehlen noch|fehlt noch)/.test(s));
    assert.ok(txt.includes('Mia, wie viele Felder fehlen noch?') && fehlt, `Saat ${saat}`);
    // Laub: Das Blatt liegt auf einer Zahl, die Karten zeigen sie, und danach weht es fort.
    ({ b, txt, t } = await besuch('S3', { saat, lage: { fragen: ['laub'] } }));
    const unter = txt.find((s) => s.startsWith('Unter dem Blatt steht die'));
    assert.ok(b.rufe('schiebe').some((a) => a[0].art === 'blatt' && a[1] === `zahl:${zahl(unter)}`), unter);
    assert.equal(b.rufe('packe').filter((a) => a[0].art === 'blatt').length, 3);
    // Wer ist weiter? Zur Wahl stehen die beiden Figuren.
    ({ b, txt, t } = await besuch('S3', { saat, lage: { fragen: ['werWeiter'] }, gast: 'fuchs' }));
    assert.ok(b.rufe('tippe').some((a) => a[0].length === 2 && a[0].includes('fuchs') && a[0].includes(S)));
    assert.ok(txt.includes('Du bist weiter.') || txt.includes('Der Fuchs ist weiter.'));
    // Der Gast zählt seine Sprünge, manchmal einen zu viel. Dann hüpft er noch einmal, und die Eule zählt mit.
    ({ b, txt, t } = await besuch('S3', { saat, lage: { fragen: ['pruefe'] }, gast: 'igel' }));
    const war = txt.findIndex((s) => /^Das (waren|war) /.test(s));
    assert.ok(war > 0 && txt[war + 1] === 'Mia, stimmt das?' && txt[war + 2] === 'Ich hüpfe noch einmal.', txt.slice(war, war + 3).join(' | '));
  }
});

// ---------- S2 Eiswagen

test('S2 und S4: Die Orte liegen im Bild, der Verkäufer steht hinter der Theke, der Strich zwischen Katze und Eichhörnchen', () => {
  const drin = (b, o) => { const p = ort(o, b); assert.ok(p, o); assert.ok(p.x - p.rx >= 0 && p.x + p.rx <= BREITE * Q && p.y + p.ry <= (HOEHE - LEISTE) * Q + 1 && p.y - p.ry >= 0, `${o}: ${JSON.stringify(p)}`); return p; };
  const e = { L: spielplatzstelle('hase', { form: 'eis' }).LAYOUT };
  for (let i = 0; i < LANG; i += 1) drin(e, `schlange:${i}`);
  for (let i = 0; i < 6; i += 1) drin(e, `theke:${i}`);
  for (let i = 0; i < 4; i += 1) drin(e, `halter:${i}`);
  for (const o of ['sorte:0', 'sorte:2', 'tafel', 'rolle', 'bank:0', 'bank:2', 'muell', 'hinter', 'weg:0']) drin(e, o);
  assert.ok(ort('hinter', e).y < EISWAGEN.y * Q && ort('hinter', e).x > ort('schlange:0', e).x, 'der Verkäufer steht hinter dem Wagen, die Schlange links davor');
  assert.ok(ort('halter:3', e).x < ort('sorte:0', e).x, 'Waffeln und Sorten überdecken sich nicht');
  const w = { L: spielplatzstelle('hase', { form: 'wippe' }).LAYOUT };
  for (const s of [0, 1]) for (const o of [`ws:${s}:unten`, `ws:${s}:oben`, `ws:${s}:mitte`, `wd:${s}:oben`, `wt:${s}`, `sand:${s}`, `eimer:${s}`, `teil:${s}:3`]) drin(w, o);
  for (let i = 0; i < 6; i += 1) drin(w, `rand:${i}`);
  for (const o of ['latte', 'strich', 'an:latte', 'an:sand', 'form', 'ueber:form', 'haufen', 'bau', 'schaufel', 'wahl:0', 'wahl:2']) drin(w, o);
  assert.ok(ort('ws:0:unten', w).y > ort('ws:0:mitte', w).y && ort('ws:0:mitte', w).y > ort('ws:0:oben', w).y);
  assert.deepEqual(GROESSE.filter(grossGenug), ['baer', 'dino', 'fuchs', 'hase', 'katze']);
  for (const form of ['eis', 'wippe']) { const k = spielplatzstelle(null, { form }); assert.ok(k.male(k.LAYOUT).welt.length > 1500); }
});

const SCHLANGE_SATZ = {
  erster: 'Mia, wer ist der Erste in der Schlange?', zweiter: 'Mia, wer ist der Zweite in der Schlange?', letzter: 'Mia, wer ist der Letzte in der Schlange?',
  vorUns: 'Mia, wie viele stehen vor uns?', hinterUns: 'Mia, wie viele stehen hinter uns?', euleStelle: 'Mia, an welcher Stelle stehe ich?', pruefen: 'Mia, stimmt das?',
};

test('S2 läuft mit jeder Frage durch; am Ende ist alles Eis gegessen und der Wagen fort', async () => {
  for (const stufe of [1, 2, 3]) for (const warten of STUFEN[stufe]) for (const bestellen of BESTELLEN) for (let saat = 1; saat <= 4; saat += 1) {
    const gast = saat % 4 ? ['baer', 'igel', 'maus', 'katze'][saat % 4] : null;
    const { r, b, t, txt } = await besuch('S2', { saat, kind: saat % 2 ? 'alle' : [], gast, antwort: saat === 1 ? stumm : zufaellig(saat), lage: { stufe, fragen: [warten], bestellen, folgt: saat % 2 === 0 } });
    const hier = `${stufe} ${warten} ${bestellen} ${saat}`;
    assert.equal(r.ende, 'fertig', hier);
    // Der Bär verkauft, wenn er nicht schon Gast ist; er steht nie zugleich in der Schlange.
    assert.equal(t.V, gast === 'baer' ? 'igel' : 'baer');
    assert.ok(!t.kinder.includes(t.V) && !t.kinder.includes(gast), hier);
    // Eine lange Schlange ohne Nummern: Eule und Spieler stehen direkt hintereinander, vor und hinter uns stehen Kinder.
    const n = t.vorne.length + t.gruppe.length + t.hinten.length;
    assert.ok(n >= 6 && n <= LANG, `${hier}: ${n}`);
    assert.ok(t.vorne.length >= 2 && t.hinten.length >= 1, hier);
    assert.equal(Math.abs(t.gruppe.indexOf('eule') - t.gruppe.indexOf(S)), 1, hier);
    assert.equal(t.gruppe.length, gast ? 3 : 2);
    assert.ok(!txt.some((x) => /Nummer|bitte\.$/.test(x) && x !== 'Der Nächste, bitte.'), hier);
    assert.equal(txt.filter((x) => x === 'Der Nächste, bitte.').length, t.kinder.length, hier);
    if (SCHLANGE_SATZ[warten]) assert.ok(txt.includes(SCHLANGE_SATZ[warten]), `${hier}: ${txt.join(' | ')}`);
    if (warten === 'stelle') assert.ok(txt.includes('Mia, an welcher Stelle stehst du in der Schlange?'), hier);
    if (warten === 'werAn') assert.ok(txt.some((x) => /^Mia, wer steht an \p{L}+r Stelle\?$/u.test(x)), hier);
    // Eule und Gast wählen ihre Sorte selbst.
    assert.ok(txt.includes(`Ich nehme ${SORTEN[t.wahl.eule]}.`), hier);
    if (gast) assert.ok(txt.includes(`Ich nehme ${SORTEN[t.wahl[gast]]}.`), hier);
    assert.equal(b.dinge.filter((d) => ['eis', 'kugel', 'serviette', 'zettel', 'tafel', 'sorte'].includes(d.art) && !t.kinder.includes(d.traeger)).length, 0, `${hier}: ${b.dinge.map((d) => d.art)}`);
    assert.equal(b.rufe('packe').filter((a) => a[1] === 'muell').length, gast ? 3 : 2);
    assert.equal(b.dinge.find((d) => d.art.startsWith('eiswagen')).ort, 'wagen:aus');
    assert.equal(b.wo[t.V], 'hinter:aus');
    assert.equal(b.wo[S], saat % 2 === 0 ? 'rechts' : 'links');
    assert.ok(t.gefragt <= FRAGEN_MAX, hier);
    for (const g of b.gesprochen.filter((x) => x.figur === S)) assert.doesNotMatch(g.text, ZAHLWORT, g.text);
    for (const x of txt.filter((y) => y.includes('Mia'))) assert.match(x, /^Mia, .*\?$/u);
    if (bestellen === 'waffel') assert.ok(txt.includes('Mia, reichen die Waffeln für alle?') && txt.some((x) => ['Jeder hat eine Waffel.', 'Eine Waffel bleibt übrig.', 'Eine Waffel fehlt noch.'].includes(x)), hier);
    if (bestellen === 'verteilen' || bestellen === 'vorhersagen') assert.ok(txt.some((x) => /^Jetzt hat jeder (eine|zwei)\.$/.test(x)), hier);
    if (bestellen === 'stapel') assert.ok(txt.includes('Mia, welche Kugel kommt als nächste?'), hier);
  }
  besetze('baer');
  assert.equal(verkaeufer('igel'), 'fuchs');
  assert.equal(verkaeufer(null), 'igel');
  besetze('dino');
});

test('S2 Schlange: Am Anfang nur der Erste, der Zweite, der Letzte und wie viele vor uns; mit der Schätzung wird es schwerer', async () => {
  const mit = (staerke) => ({ schaetzung: { bereiche: { zahl: { staerke } } } });
  assert.deepEqual([4, 5, 5.5, 6, 6.5].map((x) => stufeFuer(mit(x))), [1, 1, 2, 3, 3]);
  assert.equal(stufeFuer({ profil: { alter: 4 } }), 1);
  assert.equal(stufeFuer({}), 1);
  const erst = new Set(Object.values(SCHLANGE_SATZ).slice(0, 4)), spaeter = ['Mia, an welcher Stelle stehst du in der Schlange?', 'Mia, an welcher Stelle stehe ich?', 'Mia, wie viele stehen hinter uns?'];
  for (let saat = 1; saat <= 12; saat += 1) {
    const { t, txt } = await besuch('S2', { saat, kind: ['wievielte'], frage: { wievielte: ['Z11·Er', 'Z11·An', 'Z11·Pr'][saat % 3] }, antwort: zufaellig(saat), lage: { stufe: 1, bestellen: 'ohne' } });
    assert.equal(t.fragen.length, 2);
    assert.ok(t.fragen.every((f) => STUFEN[1].includes(f)), t.fragen.join());
    assert.ok(txt.filter((x) => erst.has(x)).length >= 1, txt.join(' | '));
    for (const x of spaeter) assert.ok(!txt.includes(x), x);
    assert.ok(t.vorne.length >= 3 && t.vorne.length <= 4, `${saat}`);
  }
  // Die richtige Antwort auf „Wer ist der Erste?“ ist das Kind ganz vorn, und die Eule sagt, wer dort steht.
  const x = await besuch('S2', { saat: 5, kind: ['wievielte'], antwort: (m, a, l) => (m === 'tippe' && l.t.reihe.includes(a[0][0]) ? l.t.reihe[0] : null), lage: { stufe: 1, fragen: ['erster'], bestellen: 'ohne' } });
  assert.ok(x.txt.some((y) => /^An erster Stelle steht (der|die|das) \p{L}+\.$/u.test(y)), x.txt.join(' | '));
  assert.ok(!x.txt.includes('Ich zähle von vorne.'));
});

test('S2 Unterschied: Der Spieler hat mehr Kugeln; gefragt wird, wie viele mehr; beim Machen haben am Ende beide gleich viele', async () => {
  const wort = ['eine', 'zwei', 'drei'];
  for (const mehrWie of MEHR) for (let saat = 1; saat <= 12; saat += 1) {
    const gast = saat % 4 ? ['baer', 'igel', 'maus', 'katze'][saat % 4] : null;
    const zieht = (m, a, l) => (m === 'ziehe' ? (saat % 3 === 0 && l.t.kugeln.every((x) => x === l.t.kugeln[0]) ? null : { ding: a[0][0], ziel: a[1][0], ort: null }) : zufaellig(saat)(m, a, l));
    const x = await besuch('S2', { saat, kind: ['mehr'], gast, antwort: saat % 5 === 1 ? stumm : zieht, lage: { fragen: [], mehrWie } });
    const hier = `${mehrWie} ${saat}`, t = x.t, txt = x.txt, wie = t.mehrWie;
    assert.equal(x.r.ende, 'fertig', hier);
    assert.equal(t.bestellen, 'mehr', hier);
    assert.equal(wie, mehrWie === 'pruefen' && !gast ? 'erkennen' : mehrWie, hier);
    // Der Spieler bekommt mehr als der andere: Das sagt der Verkäufer, und das zeigen die Waffeln.
    const m = /^Du bekommst (\p{L}+) Kugeln\.$/u.exec(txt.find((s) => s.startsWith('Du bekommst'))), a = wort.indexOf(m[1]) + 1;
    const nur = txt.find((s) => s.startsWith('Ich möchte nur')), c = nur === 'Ich möchte nur eine Kugel.' ? 1 : 2;
    assert.ok(a > c && a <= 3, hier);
    const als = gast ? 'unser Gast' : 'ich';
    if (wie === 'erkennen') assert.ok(txt.includes(`Mia, wie viele Kugeln hast du mehr als ${als}?`), hier);
    if (wie === 'vorhersagen') assert.ok(txt.includes(`Mia, wie viele Kugeln bekommst du mehr als ${als}?`), hier);
    if (wie === 'pruefen') assert.ok(txt.includes('Mia, stimmt das?'), hier);
    if (wie === 'machen') assert.ok(txt.includes('Mia, legst du Kugeln auf diese Waffel?') && txt.includes('Jetzt sind es gleich viele.'), hier);
    else assert.ok(txt.includes(a - c === 1 ? 'Du hast eine Kugel mehr.' : 'Du hast zwei Kugeln mehr.'), hier);
    // Die Frage auf der Bank, wer mehr hat, entfällt dann.
    assert.ok(!txt.includes('Mia, wer hat mehr Kugeln?'), hier);
    assert.equal(x.b.dinge.filter((d) => ['eis', 'kugel'].includes(d.art) && !t.kinder.includes(d.traeger)).length, 0, hier);
    for (const s of txt.filter((y) => y.includes('Mia'))) assert.match(s, /^Mia, .*\?$/u);
  }
  // Die geplante Frage bestimmt die Fassung.
  const x = await besuch('S2', { saat: 2, kind: ['mehr'], frage: { mehr: 'Z19·Vo' }, gast: 'igel' });
  assert.equal(x.t.mehrWie, 'vorhersagen');
});

test('S2 Muster: welche Kugel als nächste kommt, welche in die Lücke gehört, welche vertauscht ist', async () => {
  const FRAGE = { weiter: 'M5·Er', luecke: 'M4·Ma', falsch: 'M4·Er' };
  for (const wie of MUSTER) for (let saat = 1; saat <= 16; saat += 1) {
    const recht = saat % 2 === 1, gast = saat % 3 ? 'hase' : null, hier = `${wie} ${saat}`;
    const { t, txt } = await besuch('S2', { saat, gast, kind: ['muster'], frage: { muster: FRAGE[wie] }, antwort: (m, a, lage) => {
      const mu = lage.t.muster;
      if (!mu) return null;
      if (wie === 'luecke' && m === 'ziehe') return recht ? { ding: a[0][mu.soll[mu.stelle]], ziel: a[1][0] } : saat % 4 === 2 ? null : { ding: a[0].find((_, x) => x !== mu.soll[mu.stelle]), ziel: a[1][0] };
      if (wie === 'weiter' && m === 'tippe') return recht ? lage.t.sorten[mu.soll[6]] : lage.t.sorten[(mu.soll[6] + 1) % 3];
      if (wie === 'falsch' && m === 'tippe' && a[0].length === 7) return recht ? a[0][mu.stelle] : a[0][(mu.stelle + 1) % 7];
      return null;
    } });
    assert.equal(t.bestellen, 'muster', hier);
    const { kern, soll, stelle, falsch } = t.muster;
    // Das Muster hat drei Stücke, und die Reihe wiederholt es.
    assert.equal(kern.length, 3);
    assert.ok(new Set(kern).size >= 2, hier);
    assert.deepEqual(soll, [0, 1, 2, 3, 4, 5, 6].map((j) => kern[j % 3]));
    if (wie === 'weiter') assert.equal(stelle, 6); else assert.ok(stelle >= 3 && stelle <= 5, hier);
    if (wie === 'falsch') assert.notEqual(falsch, soll[stelle]);
    assert.ok(txt.includes({ weiter: 'Mia, welche Kugel kommt als nächste?', luecke: 'Mia, legst du die passende Kugel in die Lücke?', falsch: 'Mia, welche Kugel ist vertauscht?' }[wie]), `${hier}: ${txt.join(' | ')}`);
    // Passt die Antwort, geht es weiter. Sonst spricht der Verkäufer das Muster und nennt die richtige Kugel.
    const muster = `${SORTEN[kern[0]]}, ${SORTEN[kern[1]]}, ${SORTEN[kern[2]]}, ${SORTEN[kern[0]]}, ${SORTEN[kern[1]]}, ${SORTEN[kern[2]]}.`;
    assert.equal(txt.includes(muster), !recht, hier);
    const richtig = SORTEN[soll[stelle]];
    if (!recht) assert.ok(txt.includes({ weiter: `Dann kommt ${richtig}.`, luecke: `In die Lücke kommt ${richtig}.`, falsch: `Hierhin gehört ${richtig}.` }[wie]), hier);
    if (wie === 'luecke') assert.equal(txt.includes('Danke. Jetzt ist die Reihe ganz.'), recht, hier);
    if (wie === 'falsch') assert.ok(txt.includes('Da habe ich mich vertan.'), hier);
    // Danach bekommt jeder eine Kugel, und die Reihe kommt am Ende zurück in den Wagen.
    assert.ok(txt.includes('Eine für dich.'), hier);
  }
});

test('S2: Wer jedem zwei Kugeln gibt, verteilt gerecht; sonst verteilt der Verkäufer reihum', async () => {
  // Gerecht: reihum auf die Waffeln.
  let n = 0;
  const gerecht = await besuch('S2', { saat: 3, kind: ['kugeln'], frage: { kugeln: 'Z12·Ma' }, lage: { fragen: [], bestellen: 'verteilen' }, antwort: (m, a) => (m === 'ziehe' ? { ding: a[0][0], ziel: a[1][(n += 1) % a[1].length], ort: null } : null) });
  assert.deepEqual(gerecht.t.esser.length, 3);
  assert.equal(gerecht.txt.filter((s) => s === 'Eine für dich.').length, 0, 'der Verkäufer muss nicht nachhelfen');
  assert.ok(gerecht.txt.includes('Jetzt hat jeder zwei.'));
  // Alles auf eine Waffel: Der Verkäufer verteilt neu.
  const schief = await besuch('S2', { saat: 3, kind: ['kugeln'], frage: { kugeln: 'Z12·Ma' }, lage: { fragen: [], bestellen: 'verteilen' }, antwort: (m, a) => (m === 'ziehe' ? { ding: a[0][0], ziel: a[1][0], ort: null } : null) });
  assert.equal(schief.txt.filter((s) => s === 'Eine für dich.').length, 3);
  assert.ok(schief.txt.includes('Jetzt hat jeder zwei.'));
});

// ---------- S4 Wippe und Sandkasten

test('S4 läuft mit jedem Paar durch: Die Wippe folgt dem Gewicht, die Messlatte der Größe', async () => {
  let n = 0;
  for (const ich of WAHL) for (const gast of WAHL.filter((x) => x !== ich)) {
    besetze(ich);
    n += 1;
    const wippenFrage = ['Er', 'Vo', 'Pr'][n % 3], sandFrage = ['eimer', 'wieOft', 'ohne'][n % 3];
    const { r, b, t, txt } = await besuch('S4', { saat: n, kind: n % 4 ? 'alle' : [], gast, antwort: n % 5 === 1 ? stumm : zufaellig(n), lage: { wippenFrage, sandFrage, folgt: n % 2 === 0 } });
    const hier = `${ich} mit ${gast}`;
    assert.equal(r.ende, 'fertig', hier);
    // Unten sitzt, wer schwerer ist: der Gast links (1), der Spieler rechts (2).
    const kippt = b.rufe('wandle').filter((a) => a[1] === 'wippe').map((a) => a[2].i);
    assert.equal(kippt[0], 1, 'der Gast setzt sich zuerst, seine Seite geht hinunter');
    assert.equal(kippt[1], schwerer(S, gast) ? 2 : 1, hier);
    assert.equal(kippt.at(-1), 0, 'am Ende steht die Wippe waagrecht');
    assert.ok(kippt.length >= 7, 'es wippt ein paar Mal auf und ab');
    // Die Eule setzt sich auf die leichte Seite.
    assert.ok(b.rufe('fliegeZu').some((a) => a[1] === `wd:${schwerer(S, gast) ? 0 : 1}:oben`), hier);
    if (wippenFrage === 'Pr') assert.ok(txt.includes('Ich bin schwerer als du.') && txt.includes('Mia, stimmt das?'));
    if (n % 4 && txt.includes('Mia, reicht der Kopf bis an den Strich?')) assert.ok(txt.includes(grossGenug(gast) ? 'Der Kopf reicht bis an den Strich.' : 'Bis zum Strich fehlt noch ein Stück.'), hier);
    // Im Sand: Der kleine Eimer schüttet viermal, der große zweimal. Am Ende hat jeder gleich viele Kuchen.
    if (sandFrage === 'wieOft') assert.ok(txt.includes('Zwei Mal. Die Form ist voll.') && txt.includes('Vier Mal. Die Form ist voll.'), hier);
    assert.equal(b.dinge.filter((d) => d.art === 'sandkuchen' && String(d.ort).startsWith('teil:')).length, t.n);
    assert.deepEqual(t.verteilt, [t.n / 2, t.n / 2]);
    for (const [art, o] of [['form', 'form'], ['schaufel', 'schaufel']]) assert.equal(b.dinge.find((d) => d.art === art).ort, o);
    assert.deepEqual(b.dinge.filter((d) => d.art === 'eimer').map((d) => d.ort), ['eimer:0', 'eimer:1']);
    assert.equal(b.dinge.filter((d) => BAUTEN.includes(d.art) && d.ort === 'bau').length, 1);
    assert.ok(t.gefragt <= FRAGEN_MAX + 1, `${hier}: ${t.gefragt}`);
    for (const g of b.gesprochen.filter((x) => x.figur === S)) assert.doesNotMatch(g.text, ZAHLWORT, g.text);
    for (const s of txt.filter((x) => x.includes('Mia'))) assert.match(s, /^Mia, .*\?$/u);
    assert.equal(b.wo[S], n % 2 === 0 ? 'rechts' : 'links');
  }
  besetze('dino');
  assert.deepEqual(SCHUETTEN, [4, 2]);
  await assert.rejects(besuch('S4', { gast: null }), /braucht es einen Gast/);
});

// ---------- Der Tag

test('Der Rückweg über die Brücke: Alle kommen von rechts und gehen nach links hinaus', async () => {
  const stand = mittel(L.leererStand('Mia', { alter: 6 })), b = attrappeQuer([]);
  nachAlter(inhalt, stand, 6);
  const tag = { datum: '2026-12-02', gespielt: [], geuebt: {}, verlauf: [], gaeste: ['hase'] };
  const r = await spieleVorhaben({ inhalt, stand, tag, vorhaben: inhalt.vorhaben.W1, rollen: { raum: 5, schritte: [] }, lauf: { gaeste: ['hase'] }, buehne: b, skript: BACH.W1.skript, rahmen: zurueck, streng: true, jetzt: () => 1000, zufall: zufallMit(1) });
  assert.equal(r.ende, 'fertig');
  assert.deepEqual(b.rufe('setzeFigur').map((a) => a[2].draussen), ['rechts', 'rechts', 'rechts']);
  for (const w of ['eule', S, 'hase']) assert.equal(b.wo[w], 'links');
  // Jeder steigt rechts hinauf und links hinunter: zuerst die Stufen des Abstiegs von unten nach oben.
  const weg = b.rufe('geheZu').filter((a) => a[0] === S).map((a) => a[1]);
  assert.deepEqual(weg.slice(0, 6), ['drueben', 'abstieg:3', 'abstieg:2', 'abstieg:1', 'abstieg:0', 'boden:7:auf']);
  assert.deepEqual(text(b), ['Da ist wieder die Brücke.', 'Dahinter liegt die Wiese.']);
});

test('Ein Tag mit Spielplatz: über die Brücke hin, zwei bis drei Geräte nacheinander, über die Brücke zurück', async () => {
  assert.deepEqual(JE_BESUCH.spielplatz, [2, 3]);
  for (const v of ['S1', 'S2', 'S3', 'S4', 'W1']) assert.ok(GEBAUT_TAG.has(v));
  let mitBruecke = 0, heil = 0;
  const geraete = {};
  for (let saat = 1; saat <= 40; saat += 1) {
    const ich = WAHL[saat % WAHL.length];
    besetze(ich);
    const stand = mittel(L.leererStand('Mia', { alter: 6, tier: ich })), z = zufallMit(saat + 7);
    nachAlter(inhalt, stand, 6);
    // Das Kind wählt immer den Spielplatz, solange sein Schild zur Wahl steht.
    const kind = (m, a) => {
      if (m === 'tippe') { const w = a[0].includes('schild:spielplatz') ? 'schild:spielplatz' : a[0][Math.floor(z() * a[0].length)]; return w && typeof w === 'object' && 'wert' in w ? w.wert : w; }
      if (m === 'karten') return a[0][Math.floor(z() * a[0].length)];
      if (m === 'daumen') return z() < 0.5;
      if (m === 'ziehe') return { ding: a[0].at(-1), ziel: a[1][Math.floor(z() * a[1].length)], ort: null };
      return true;
    };
    const b = attrappeQuer(Array.from({ length: 2000 }, () => kind));
    let t = Date.parse('2026-12-02T08:00:00Z');
    const stationen = [];
    const zeige = b.zeigeStation;
    b.zeigeStation = async (k) => { stationen.push(k.LAYOUT.id + (k.LAYOUT.form ? `:${k.LAYOUT.form}` : '')); return zeige(k); };
    // An jedem dritten Tag ist die Brücke heil: Das Fest auf der Wiese (P5) hat sie heute schon gebraucht.
    if (saat % 3 === 0) tagFuerNeubau(stand, t, zufallMit(saat)).gespielt.push('P5');
    const ende = await spieleTagQuer({ inhalt, stand, buehne: b, minuten: 10, jetzt: () => (t += 500), zufall: zufallMit(saat) });
    assert.ok(['muede', 'heim'].includes(ende), `Saat ${saat}: ${ende}`);
    const d = stand.tag, txt = text(b);
    if (!d.gespielt.some((v) => v.startsWith('S'))) continue;
    // Zwei oder drei der vier Geräte am selben Besuch, direkt nacheinander. Ohne Gast wirft S4 einen Fehler, der Tag wählt es dann nicht.
    const i = stationen.findIndex((s) => s.startsWith('spielplatz')), dort = d.gespielt.filter((v) => v.startsWith('S'));
    let n = 0;
    while (stationen[i + n]?.startsWith('spielplatz')) n += 1;
    assert.ok(n >= 2 && n <= 3 && new Set(stationen.slice(i, i + n)).size === n, `Saat ${saat}: ${stationen}`);
    for (const v of dort) geraete[v] = (geraete[v] ?? 0) + 1;
    // Davor und danach liegt der Bach. Wurde die Brücke repariert, zählt W1 zum Tag, sonst nicht.
    assert.equal(stationen[i - 1], 'bach', `Saat ${saat}: ${stationen}`);
    assert.equal(stationen[i + n], 'bach', `Saat ${saat}: ${stationen}`);
    assert.ok(txt.includes('Da ist wieder die Brücke.'));
    if (d.gespielt.includes('W1')) mitBruecke += 1; else { heil += 1; assert.ok(txt.includes('Die Brücke ist noch heil.') || txt.includes('Kommt, über die Brücke.')); }
    // Nach dem ersten Gerät geht es weiter, nach dem zweiten zurück zur Brücke.
    assert.ok(txt.some((s) => /weiter\.$/.test(s) && s !== 'Schaut, der Eiswagen fährt weiter.'), `Saat ${saat}`);
    assert.equal(txt.filter((s) => /(zurück zur Brücke|Zurück über die Brücke|Zurück zur Brücke|gehen wir zurück)\.$/.test(s)).length, d.besucht.filter((p) => p === 'spielplatz').length, `Saat ${saat}`);
  }
  besetze('dino');
  assert.ok(mitBruecke + heil >= 12, `${mitBruecke} + ${heil}`);
  assert.ok(mitBruecke >= 1 && heil >= 1, `repariert ${mitBruecke}, heil ${heil}`);
  assert.deepEqual(Object.keys(geraete).sort(), ['S1', 'S2', 'S3', 'S4'], JSON.stringify(geraete));
});

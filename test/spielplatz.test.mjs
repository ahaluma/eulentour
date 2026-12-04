// Paket Q8, Teil 1 (docs/stationen.md): der Spielplatz mit S1 „Rutsche“ und S3 „Froschteich“.
// Gespielt wird auf der Attrappe, ohne Bild.
import test from 'node:test';
import assert from 'node:assert/strict';
import { inhalt } from '../inhalt/index.js';
import * as L from '../js/lernstand.js';
import { nachAlter } from '../js/einstufung.js';
import { merkeGruesse } from '../js/skript/gruss.js';
import { spieleVorhaben } from '../js/skript/ablauf.js';
import { pruefeSatz } from '../js/skript/saetze.js';
import { besetze, WAHL } from '../js/besetzung.js';
import saetze from '../js/stationen/spielplatz/saetze.js';
import { EREIGNISSE } from '../js/stationen/spielplatz/S1.js';
import { NAMEN, MUSTER as NAMENS_MUSTER, planeName, merkeName, froschname, phaseVon, ZWEIFEL_AB, AHNUNG_AB } from '../js/froschname.js';
import { FRAGEN, ENDE, STUFEN as STUFEN_F, ORDNUNG, BEREICH, stufeFuer as stufeFrosch } from '../js/stationen/spielplatz/S3.js';
import { STUFEN, LANG, TIERE_MIN, TIERE_MAX, stufeFuer, BESTELLEN, MEHR, MUSTER, verkaeufer } from '../js/stationen/spielplatz/S2.js';
import { SORTEN } from '../js/quer/spielplatzdinge.js';
import { BAUTEN, SCHUETTEN, grossGenug } from '../js/stationen/spielplatz/S4.js';
import { schwerer, GROESSE } from '../js/besetzung.js';
import { figurName, gross } from '../js/sprache.js';
import { zurueck } from '../js/stationen/bach/W1.js';
import { FRAGEN_MAX } from '../js/stationen/spielplatz/szene.js';
import { SPIELPLATZ, BACH, GEBAUT_TAG, JE_BESUCH, spieleTagQuer, tagFuerNeubau } from '../js/quer/tageslauf.js';
import { spielplatzstelle, ort, RUTSCHE, TEICH, SCHLANGE_MAX, WEIT_MAX, WIPPE, EISWAGEN } from '../js/quer/kulissen/spielplatz.js';
import { feldSeite, Q, BREITE, HOEHE, LEISTE } from '../js/quer/kulissen/kreuzung.js';
import { MASS } from '../js/quer/spielplatzdinge.js';
import { dingBild } from '../js/quer/dinge.js';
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

// Ein Besuch. kind: die Schritte des Spielers (ohne Vorsilbe) oder 'alle'. frage: { schritt: 'Z11·Pr' }.
async function besuch(id, { saat = 1, kind = [], antwort = stumm, gast = 'hase', raum = 5, frage = {}, lage: fest = {}, rahmen = SPIELPLATZ[id].rahmen, stand: vorher = null } = {}) {
  const stand = vorher ?? mittel(L.leererStand('Mia', { alter: 6 }));
  if (!vorher) nachAlter(inhalt, stand, 6);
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

  const h = { L: spielplatzstelle('hase', { form: 'frosch' }).LAYOUT };
  for (let n = 0; n <= TEICH.n; n += 1) for (const o of [`blatt:${n}`, `zahl:${n}`, `pip:${n}`, `fliege:${n}`, `summt:${n}`]) drin(h, o);
  for (const o of ['mama', 'wasser:0', 'wasser:1', 'ufer:0', 'ufer:1', 'an:pfahl']) drin(h, o);
  // Die Seerosen liegen in einer geraden Reihe, gleich weit auseinander, jede groß genug zum Antippen; sie überlappen nicht.
  for (let n = 1; n <= TEICH.n; n += 1) {
    assert.ok(Math.abs(ort(`blatt:${n}`, h).x - ort(`blatt:${n - 1}`, h).x - TEICH.breit * Q) < 1e-6);
    assert.equal(ort(`blatt:${n}`, h).y, ort('blatt:0', h).y);
    assert.ok(ort(`blatt:${n - 1}`, h).x + ort(`blatt:${n - 1}`, h).rx <= ort(`blatt:${n}`, h).x - ort(`blatt:${n}`, h).rx);
  }
  assert.ok(2 * ort('blatt:1', h).rx * px >= 36);
  for (const o of ['ufer:0', 'ufer:1']) assert.ok(ort('blatt:0', h).y > ort(o, h).y, 'die Gruppe steht am Ufer über dem Teich');
  for (const art of Object.keys(MASS)) assert.ok(dingBild(art, 0).length > 20, art);
  for (const form of ['rutsche', 'frosch']) { const k = spielplatzstelle(null, { form }); assert.ok(k.male(k.LAYOUT).welt.length > 500); }
  const welt = spielplatzstelle(null, { form: 'frosch' }).male(h.L).welt;
  for (let n = 0; n <= 10; n += 1) assert.match(welt, new RegExp(`>${n}</text>`));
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
    // Die Eule stellt sich mit an, fliegt in der Reihe weiter und rutscht auch.
    assert.ok(txt.includes('Ich stelle mich auch an.'), `Saat ${saat}`);
    assert.ok(gleitet.some((a) => a[0] === 'eule'), `Saat ${saat}: die Eule rutscht nicht`);
    assert.ok(b.rufe('fliegeZu').some((a) => a[0] === 'eule' && /^(reihe|weit):\d$/.test(a[1])), `Saat ${saat}`);
    assert.ok(!b.rufe('fliegeZu').some((a) => a[1] === 'an:rutsche'), 'die Eule sitzt nicht mehr auf dem Pfosten');
    // Der Spieler wird höchstens dreimal gefragt, und seine Figur nennt nie eine Zahl.
    assert.ok(t.gefragt <= FRAGEN_MAX, `Saat ${saat}: ${t.gefragt}`);
    for (const g of b.gesprochen.filter((x) => x.figur === S && !x.antwort)) assert.doesNotMatch(g.text, ZAHLWORT, g.text);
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
  // Das Kind tippt Ja, die Figur des Spielers sagt es, dann zählt die Eule nach.
  assert.ok(i > 0 && txt[i + 1] === 'Mia, stimmt das?' && txt[i + 2] === 'Ja.' && txt[i + 3] === 'Ich zähle von der Leiter her.', txt.slice(i, i + 4).join(' | '));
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
    // Erst sagt die Figur des Spielers, wo sie sich hinstellt.
    const nach = txt[txt.findIndex((s) => s.startsWith('Mia, stellst du dich an die')) + 2];
    assert.equal(nach === 'Ich zähle von der Leiter her.', saat % 2 === 0, nach);
    assert.match(txt.find((s) => s.startsWith('Hier ist die')), /^Hier ist die (erste|zweite|dritte|vierte|fünfte|sechste) Stelle\.$/);
    if (saat % 2 === 0) assert.match(txt.find((s) => s.startsWith('Das ist die')), /^Das ist die (zweite|dritte|vierte|fünfte) Stelle\.$/);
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
    // Die Figur des Spielers sagt, wo sie steht. Bei der falschen Stelle sagt die Eule, wo sie hingehört.
    assert.ok(txt.includes('Hier ist mein Platz.'), `Saat ${saat}`);
    assert.equal(txt.includes(vor ? `Jetzt stehst du zwischen ${wen(vor)} und ${wen(hinter)}.` : `Jetzt stehst du vor ${figurName(hinter, 'wem')}.`), saat % 4 === 0, `Saat ${saat}`);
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
    // Die Figur des Spielers nennt, wen das Kind angetippt hat. Lag es falsch, sagt die Eule, wer es ist.
    assert.match(txt[f + 1], new RegExp(` steht ${txt[f].includes('vor') ? 'vor' : 'hinter'} mir\\.$`));
    assert.equal(txt.includes(`${wer(gemeint)} steht ${txt[f].includes('vor') ? 'vor' : 'hinter'} dir.`), txt[f + 1] !== `${wer(gemeint)} steht ${txt[f].includes('vor') ? 'vor' : 'hinter'} mir.`, `Saat ${saat}`);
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
    // Die Figur des Spielers sagt Ja oder Nein. Nur wenn die Behauptung falsch war oder das Kind sich irrt, sagt die Eule, wie es ist.
    assert.equal(txt[p + 1], saat % 2 === 0 ? 'Ja.' : 'Nein.');
    const stimmt = gesagt.endsWith('vor dir.');
    assert.equal(txt[p + 2] === `${wer(vorn)} steht vor dir.`, !(stimmt && saat % 2 === 0), `Saat ${saat}: ${txt.slice(p, p + 3).join(' | ')}`);
  }
});

test('S1: Noch einmal? Bei Ja stellt sich die Figur hinten an und rutscht ein zweites Mal', async () => {
  const ja = await besuch('S1', { saat: 2, antwort: (m) => (m === 'daumen' ? true : null) });
  assert.equal(ja.t.gerutscht, 2);
  assert.ok(ja.txt.includes('Mia, möchtest du noch einmal rutschen?') && ja.txt.includes('Dann stelle ich mich wieder hinten an.'));
  assert.equal((await besuch('S1', { saat: 2, antwort: (m) => (m === 'daumen' ? false : null) })).t.gerutscht, 1);
});

// ---------- S3 Froschteich

// Antwortet immer passend: Die Station legt vor jeder Frage in t.erwartet ab, was passt.
const passend = (m, a, lage) => {
  const e = lage.t.erwartet;
  if (m === 'daumen') return e;
  if (m === 'karten') return e;
  if (m === 'tippe') return a[0].find((x) => x.wert === e)?.wert ?? null;
  return true;
};
const ZAHLEN = ['Null', 'Eins', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun', 'Zehn'];
const zahlIn = (s) => ZAHLEN.findIndex((w) => new RegExp(`\\b${w}\\b`, 'i').test(s));
// Das Froschbaby heißt in diesen Tests immer Pip, ohne Namens-Rätsel.
const PIP = { name: { heute: 'Pip', vorher: null, raten: null, muster: 'AB', namen: ['Pip', 'Lilo'] } };
const pipSpruenge = (b) => b.rufe('schiebe').filter((a) => a[0].art === 'pip').map((a) => Number(a[1].split(':')[1]));

test('S3: Jede Aufgabe gehört zu einer Stufe und hat einen Bereich; die Stufe folgt der Schätzung', () => {
  assert.deepEqual([...STUFEN_F[1], ...STUFEN_F[2]].sort(), Object.keys(FRAGEN).sort());
  assert.deepEqual([...ORDNUNG].sort(), Object.keys(FRAGEN).sort());
  for (const art of ORDNUNG) assert.ok(BEREICH[art][0] <= BEREICH[art][1] && BEREICH[art][1] < ENDE, art);
  // Jede Perspektive eines Schritts gehört zu genau einer Aufgabe.
  const v = inhalt.vorhaben.S3, paare = Object.values(FRAGEN).flatMap(([s, ...p]) => p.map((q) => `${s}·${q}`));
  assert.equal(new Set(paare).size, paare.length);
  for (const [s, ...p] of Object.values(FRAGEN)) for (const q of p) assert.ok(v.schritte.find((x) => x.id === s).fragen.some((f) => f.endsWith(`·${q}`)), `${s} ${q}`);
  assert.equal(stufeFrosch({ profil: { alter: 4 } }), 1);
  assert.equal(stufeFrosch({ profil: { alter: 6.5 } }), 2);
  assert.equal(stufeFrosch({ profil: { alter: 6.5 }, schaetzung: { bereiche: { zahl: { staerke: 4.8 } } } }), 1, 'die Schätzung geht vor dem Alter');
  assert.equal(stufeFrosch({ profil: { alter: 4.5 }, schaetzung: { bereiche: { zahl: { staerke: 5.9 } } } }), 2);
});

test('S3 läuft ohne Berührung und mit beliebigen Antworten durch; am Ende ist Pip zu Hause und taucht unter', async () => {
  const gefragt = new Set();
  for (let saat = 1; saat <= 160; saat += 1) {
    const stufe = 1 + (saat % 2);
    const kind = saat % 3 === 0 ? [] : saat % 3 === 1 ? 'alle' : [['zahl'], ['huepfen'], ['wer', 'laub'], ['zurueck', 'zehn']][saat % 4];
    const gast = saat % 4 ? ['hase', 'baer', 'maus', 'igel'][saat % 4] : null;
    // Jede fünfte Runde mit zwei festen Aufgaben, damit jede einmal drankommt.
    const j = Math.floor(saat / 5) % ORDNUNG.length, fest = saat % 5 === 3 ? { fragen: [ORDNUNG[j], ORDNUNG[(j + 7) % ORDNUNG.length]] } : {};
    const { r, b, t, txt } = await besuch('S3', { saat, kind, gast, raum: [5, 10][saat % 2], antwort: saat % 5 === 1 ? stumm : zufaellig(saat), lage: { folgt: saat % 2 === 0, stufe, ...fest } });
    assert.equal(r.ende, 'fertig', `Saat ${saat}`);
    for (const f of t.gemacht) gefragt.add(f);
    assert.equal(t.pip, ENDE);
    // Pip hüpft immer genau ein Blatt weit, und am Ende auf die Zehn. Danach taucht er unter.
    const f = pipSpruenge(b);
    assert.ok(f.every((x, i) => Math.abs(x - (i ? f[i - 1] : 0)) === 1), `Saat ${saat}: ${f}`);
    assert.equal(f.at(-1), ENDE);
    assert.equal(b.rufe('packe').filter((a) => ['pip', 'froschmama'].includes(a[0].art)).length, 2);
    assert.deepEqual(b.dinge.filter((d) => d.art !== 'zahlstein').map((d) => d.art), [], 'keine Fliege und kein Blatt bleibt');
    assert.ok(t.gefragt >= 2 && t.gefragt <= FRAGEN_MAX, `Saat ${saat}: ${t.gefragt} ${t.fragen}`);
    assert.deepEqual(t.gemacht, t.fragen, `Saat ${saat}: Jede geplante Aufgabe kommt dran`);
    for (const g of b.gesprochen.filter((x) => x.figur === S && !x.antwort)) assert.doesNotMatch(g.text, ZAHLWORT, g.text);
    for (const s of txt.filter((x) => x.includes('Mia'))) assert.match(s, /^Mia, .*\?$/u);
    // Keine Rechenzeichen und keine Rechenwörter: Sprünge nach vorne und zurück.
    for (const s of txt) assert.doesNotMatch(s, /[+−=]|\b(plus|minus|gleich)\b/iu, s);
    assert.ok(txt.includes(`${t.baby} ist zu Hause. Seine Mama freut sich.`));
    assert.equal(b.wo[S], saat % 2 === 0 ? 'rechts' : 'hinten');
  }
  assert.deepEqual([...gefragt].sort(), Object.keys(FRAGEN).sort(), 'jede Aufgabe kommt vor');
});

test('S3: Das Froschbaby heißt jedes Mal anders; das Muster kommt langsam ans Licht, zweimal vorhergesagt, und es gibt neue', () => {
  const z = zufallMit(7), stand = L.leererStand('Mia', { alter: 5 });
  assert.equal(NAMEN.length, 7);
  // Das erste Muster ist AB. Erst ist die Eule sicher, dann zweifeln die anderen, dann fällt ihnen etwas auf,
  // dann vermuten sie ein Muster. Gefragt wird erst danach.
  const e = froschname(stand, z);
  assert.equal(e.muster, 'AB');
  const gehoert = [], phasen = [];
  for (let i = 0; i < 6; i += 1) {
    const plan = planeName(stand, z);
    assert.equal(plan.raten, null, `Besuch ${i}`);
    assert.equal(plan.vorher, gehoert.at(-1) ?? null);
    gehoert.push(plan.heute);
    phasen.push(plan.phase);
    if (plan.phase === 'verdacht') assert.deepEqual(plan.verlauf, gehoert.slice(-5, -1));
    merkeName(stand, { heute: plan.heute, phase: plan.phase }, z);
  }
  assert.deepEqual(phasen, ['sicher', 'sicher', 'zweifel', 'zweifel', 'ahnung', 'verdacht']);
  assert.equal(phasen.indexOf('zweifel'), ZWEIFEL_AB);
  assert.equal(phasen.indexOf('ahnung'), AHNUNG_AB);
  assert.deepEqual(gehoert, [e.namen[0], e.namen[1], e.namen[0], e.namen[1], e.namen[0], e.namen[1]]);
  // Jetzt wird gefragt. Der Vorschlag ist ein Name aus dem Muster; die Reihe sind die letzten Namen.
  let plan = planeName(stand, z);
  assert.equal(plan.phase, 'raten');
  assert.deepEqual(plan.raten.verlauf, gehoert.slice(-4));
  assert.equal(plan.heute, e.namen[0]);
  assert.ok(e.namen.includes(plan.raten.kandidat));
  assert.equal(plan.raten.faehigkeit, 'M3');
  assert.equal(merkeName(stand, { heute: plan.heute, richtig: true, phase: plan.phase }, z), false);
  plan = planeName(stand, z);
  const alt = [...stand.welt.froschname.namen];
  assert.equal(merkeName(stand, { heute: plan.heute, richtig: true, phase: plan.phase }, z), true, 'zweimal gewusst: geknackt');
  const neu = stand.welt.froschname;
  assert.equal(neu.n, 0);
  assert.equal(neu.runde, 1);
  assert.ok(neu.namen.every((x) => NAMEN.includes(x) && !alt.includes(x)), `${alt} → ${neu.namen}`);
  assert.equal(new Set(neu.namen).size, new Set(NAMENS_MUSTER[neu.muster].folge).size);
  assert.equal(planeName(stand, z).vorher, plan.heute, 'der Name vom letzten Mal bleibt, auch mit neuem Muster');
  // Beim neuen Muster zweifeln alle gleich; ist es zweimal gehört, reicht ein Verdacht, dann wird gefragt.
  const folge = [];
  for (let i = 0; folge.at(-1) !== 'raten' && i < 20; i += 1) {
    const p = planeName(stand, z);
    folge.push(p.phase);
    if (p.phase !== 'raten') merkeName(stand, { heute: p.heute, phase: p.phase }, z);
  }
  const L2 = NAMENS_MUSTER[neu.muster].folge.length;
  assert.deepEqual(folge, [...Array(2 * L2).fill('zweifel'), 'verdacht', 'raten']);
});

test('S3: Ein Stand von früher ohne Phasen: Wer schon gefragt wurde, wird weiter gefragt', () => {
  const z = zufallMit(3), stand = L.leererStand('Mia', { alter: 5 });
  stand.welt = { froschname: { muster: 'AB', namen: ['Pip', 'Lilo'], n: 5, gewusst: 1, zuletzt: 'Lilo' } };
  assert.equal(planeName(stand, z).phase, 'raten');
  stand.welt = { froschname: { muster: 'AB', namen: ['Pip', 'Lilo'], n: 1, gewusst: 0, zuletzt: 'Pip' } };
  assert.equal(phaseVon(froschname(stand, z)), 'sicher');
});

test('S3: Erst ist die Eule sicher, dann zweifeln die anderen, dann vermuten sie ein Muster; erst dann wird gefragt', async () => {
  const AUSGEDACHT = /ausgedacht|Namen gegeben|nenne ihn|So nenne ich/u;
  for (let saat = 1; saat <= 12; saat += 1) {
    // Die ersten Male: Die Eule sagt den Namen, als wüsste sie es genau. Niemand zweifelt.
    let { txt } = await besuch('S3', { saat, lage: { name: { ...PIP.name, phase: 'sicher' }, fragen: ['suche'] } });
    assert.ok(txt.includes('Das ist Pip.') || txt.includes('Er heißt Pip.'));
    assert.ok(txt.includes('Er kann noch nicht sprechen. Er sagt nur Quak.'));
    assert.ok(!txt.some((s) => /wirklich|Woher|Muster/u.test(s)), txt.slice(0, 12).join(' | '));
    // Dann: Heißt er wirklich so? Letztes Mal hieß er anders. Die Eule bleibt dabei.
    ({ txt } = await besuch('S3', { saat, lage: { name: { heute: 'Lilo', vorher: 'Pip', phase: 'zweifel', raten: null, muster: 'AB', namen: ['Pip', 'Lilo'] }, fragen: ['suche'] } }));
    assert.ok(txt.some((s) => s.includes('Letztes Mal hieß er Pip.')), txt.slice(0, 12).join(' | '));
    assert.ok(txt.some((s) => s.includes('Lilo') && /Seerose|Zuhause|Mama|klein/.test(s)), 'der Name gilt im ganzen Besuch');
    assert.ok(!txt.some((s) => AUSGEDACHT.test(s) || s.includes('Muster')));
    // Ein Name kommt wieder.
    ({ txt } = await besuch('S3', { saat, lage: { name: { heute: 'Pip', vorher: 'Lilo', phase: 'ahnung', raten: null, muster: 'AB', namen: ['Pip', 'Lilo'] }, fragen: ['suche'] } }));
    assert.ok(txt.includes('Pip hieß er doch schon einmal.') || txt.includes('Den Namen Pip kenne ich schon.'));
    assert.ok(!txt.some((s) => s.includes('Muster')));
    // Verdacht: Die Eule liest vor, wie sie ihn genannt hat, die anderen vermuten ein Muster. Gefragt wird nicht.
    const verlauf = ['Pip', 'Lilo', 'Pip', 'Lilo'];
    let r = await besuch('S3', { saat, lage: { name: { heute: 'Pip', vorher: 'Lilo', phase: 'verdacht', verlauf, raten: null, muster: 'AB', namen: ['Pip', 'Lilo'] }, fragen: ['suche'] }, antwort: passend });
    assert.ok(r.txt.some((s) => s.includes('Muster')), r.txt.slice(0, 14).join(' | '));
    assert.ok(!r.txt.some((s) => s.startsWith('Mia, heißt er heute')));
    assert.ok(!r.t.nameGefragt);
    // Raten: Wer fragt, fragt das Kind; die anderen sagen das Muster, die Eule gibt nicht zu, dass sie es sich ausdenkt.
    const kandidat = saat % 2 ? 'Pip' : 'Lilo';
    const name = { heute: 'Pip', vorher: 'Lilo', phase: 'raten', verlauf, muster: 'AB', namen: ['Pip', 'Lilo'], raten: { verlauf, kandidat, faehigkeit: 'M3' } };
    r = await besuch('S3', { saat, lage: { name, fragen: ['suche'] }, antwort: passend });
    const i = r.txt.indexOf(`Mia, heißt er heute ${kandidat}?`);
    assert.ok(i > 0, r.txt.slice(0, 14).join(' | '));
    assert.deepEqual(r.txt.slice(i - 4, i), ['Pip.', 'Lilo.', 'Pip.', 'Lilo.']);
    assert.ok(r.txt.includes('Heute heißt er Pip.') && r.txt.includes('Einmal Pip, einmal Lilo. So nennt die Eule ihn.'));
    assert.ok(r.txt.includes('Das hast du dir gemerkt.') || r.txt.includes('Genau so heißt er heute.'), 'passend geantwortet');
    assert.ok(!r.txt.some((s) => AUSGEDACHT.test(s)));
    assert.ok(r.t.nameGefragt);
  }
});

test('S3: Die Aufgaben der Stufe 1 passen zu dem, was man sieht', async () => {
  for (let saat = 1; saat <= 20; saat += 1) {
    // Wo ist die Seerose mit der Sechs? Wer sie antippt, auf den hüpft Pip zu.
    let { b, txt, t } = await besuch('S3', { saat, lage: { ...PIP, fragen: ['suche'] }, antwort: passend });
    const ruf = txt.find((s) => s.startsWith('Mia, wo ist die Seerose mit der'));
    const nach = pipSpruenge(b), ziel = zahlIn(ruf);
    assert.ok(ziel > 0 && nach.includes(ziel), `${ruf} ${nach}`);
    assert.ok(!txt.some((s) => s.startsWith('Hier ist die')), 'wer richtig tippt, dem zeigt niemand das Blatt');
    // Ohne Antwort zeigt die Eule das Blatt.
    ({ txt } = await besuch('S3', { saat, lage: { ...PIP, fragen: ['suche'] } }));
    assert.ok(txt.some((s) => s.startsWith('Hier ist die')));
    // Auf welcher Seerose sitzt Pip? Die Karten zeigen die Zahl, auf der er gelandet ist.
    ({ b, txt, t } = await besuch('S3', { saat, lage: { ...PIP, fragen: ['lesen'] } }));
    const sitzt = zahlIn(txt.find((s) => s.startsWith('Er sitzt jetzt auf der')));
    assert.ok(b.rufe('karten')[0][0].includes(sitzt));
    assert.equal(pipSpruenge(b)[sitzt - 1], sitzt);
    // Größer: Jede getippte Zahl über der von Pip passt, und Pip hüpft hin.
    ({ b, txt, t } = await besuch('S3', { saat, lage: { ...PIP, fragen: ['groesser'] }, antwort: zufaellig(saat) }));
    const frage = txt.find((s) => s.startsWith('Mia, wo ist eine Zahl, die größer ist als'));
    assert.ok(frage, txt.join(' | '));
    assert.ok(b.rufe('tippe')[0][0].every((x) => x.wert < ENDE));
    // Kleiner: Pip hüpft zurück, auf eine kleinere Zahl.
    ({ b, txt, t } = await besuch('S3', { saat, lage: { ...PIP, fragen: ['kleiner'] }, antwort: passend }));
    const vorher = zahlIn(txt.find((s) => s.startsWith('Mia, wo ist eine Zahl, die kleiner ist als')).replace('Mia, ', ''));
    assert.ok(txt.some((s) => /ist kleiner als/.test(s)));
    assert.ok(pipSpruenge(b).includes(vorher - 1));
    // Zählen: Die Eule zählt, hält an, und die nächste Seerose passt.
    ({ b, txt, t } = await besuch('S3', { saat, lage: { ...PIP, fragen: ['zaehlen'] }, antwort: passend }));
    assert.ok(txt.includes('Mia, wohin hüpft Pip jetzt?'));
    // Der Gast zählt und lässt manchmal eine Zahl aus; dann zählt die Eule noch einmal.
    ({ b, txt, t } = await besuch('S3', { saat, lage: { ...PIP, fragen: ['zaehlPr'] }, gast: 'igel' }));
    assert.ok(txt.includes('Mia, stimmt das?'));
    // Laub: Das Blatt liegt auf einer Zahl, die Karten zeigen sie, und danach treibt es fort.
    ({ b, txt, t } = await besuch('S3', { saat, lage: { ...PIP, fragen: ['laub'] } }));
    const unter = zahlIn(txt.find((s) => s.startsWith('Unter dem Blatt ist die')));
    assert.ok(b.rufe('schiebe').some((a) => a[0].art === 'blatt' && a[1] === `zahl:${unter}`));
    assert.ok(b.rufe('karten')[0][0].includes(unter));
  }
});

test('S3: Die Aufgaben der Stufe 2 passen zu dem, was man sieht', async () => {
  for (let saat = 1; saat <= 20; saat += 1) {
    // Nach vorne: Pip sitzt auf p und hüpft n Blätter. Die Karten zeigen p + n, die Eule zählt die Sprünge.
    // Passt die Karte, sagt die Figur des Spielers, wo Pip landet, und die Eule nickt nur.
    let { b, txt } = await besuch('S3', { saat, lage: { ...PIP, fragen: ['vor'] }, antwort: passend });
    const n = ZAHLEN.findIndex((w) => txt.some((s) => s === `Pip, hüpf ${w.toLowerCase()} Blätter nach vorne!`)) ;
    const landet = zahlIn(txt.find((s) => s.startsWith('Er landet auf der')));
    assert.ok(!txt.some((s) => s.startsWith('Er sitzt jetzt auf der')), 'die Eule wiederholt die Antwort nicht');
    const f = [0, ...pipSpruenge(b)], i = f.indexOf(landet);
    assert.ok(n >= 2 && i >= n && f[i - n] === landet - n, `${n} ${landet} ${f}`);
    assert.ok(b.rufe('karten')[0][0].includes(landet));
    // Tippen, wo Pip landet.
    ({ b, txt } = await besuch('S3', { saat, lage: { ...PIP, fragen: ['huepf'] }, antwort: passend }));
    assert.ok(txt.includes('Mia, tippst du an, wo Pip landet?'));
    // Prüfen: Ist Pip einen zu weit gehüpft, hüpft er ein Blatt zurück.
    ({ b, txt } = await besuch('S3', { saat, lage: { ...PIP, fragen: ['pruefe'] } }));
    const zuWeit = txt.includes('Pip ist einen zu weit gehüpft. Er hüpft zurück.'), g = pipSpruenge(b);
    assert.equal(g.some((x, j) => j && x < g[j - 1]), zuWeit);
    // Zurück: Pip landet hinter sich, auf der Zahl der Karten.
    ({ b, txt } = await besuch('S3', { saat, lage: { ...PIP, fragen: ['zurueck'] }, antwort: passend }));
    const zurueck = txt.find((s) => /^Pip, hüpf .* zurück!$/.test(s)), hinten = zahlIn(txt.filter((s) => s.startsWith('Er landet auf der')).at(-1));
    assert.ok(zurueck && b.rufe('karten')[0][0].includes(hinten), `${zurueck} ${hinten}`);
    // Bis zur Fliege: Die Karten zeigen die Zahl der Sprünge.
    ({ b, txt } = await besuch('S3', { saat, lage: { ...PIP, fragen: ['fehlen'] }, antwort: passend }));
    const fl = zahlIn(txt.find((s) => s.startsWith('Die Fliege sitzt auf der')));
    const waren = txt.find((s) => /^Er braucht (\p{L}+ Sprünge|einen Sprung)\.$/u.test(s));
    assert.ok(waren && txt.includes('Mia, wie viele Sprünge braucht Pip bis zur Fliege?'), waren);
    // Bis nach Hause: Es fehlen so viele Sprünge, wie bis zur Zehn übrig sind.
    ({ b, txt } = await besuch('S3', { saat, lage: { ...PIP, fragen: ['zehnEr'] } }));
    assert.ok(txt.includes('Mia, wie viele Sprünge fehlen Pip noch bis nach Hause?'));
    ({ b, txt } = await besuch('S3', { saat, lage: { ...PIP, fragen: ['zehnPr'] }, gast: 'fuchs' }));
    assert.ok(txt.some((s) => /^Pip (fehlen|fehlt) noch/.test(s)) && txt.includes('Mia, stimmt das?'));
    assert.ok(fl > 0);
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
    // Nie alle Tiere: mit Spieler, Gast und Verkäufer fünf bis neun, mit der Eule höchstens zehn Figuren.
    const tiere = t.kinder.length + t.gruppe.length; // die Gruppe ohne Eule, dazu der Verkäufer
    assert.ok(tiere >= TIERE_MIN && tiere <= TIERE_MAX, `${hier}: ${tiere}`);
    assert.equal(Math.abs(t.gruppe.indexOf('eule') - t.gruppe.indexOf(S)), 1, hier);
    assert.equal(t.gruppe.length, gast ? 3 : 2);
    assert.ok(!txt.some((x) => /Nummer|bitte\.$/.test(x) && x !== 'Der Nächste, bitte.'), hier);
    assert.equal(txt.filter((x) => x === 'Der Nächste, bitte.').length, t.kinder.length, hier);
    if (SCHLANGE_SATZ[warten]) assert.ok(txt.includes(SCHLANGE_SATZ[warten]), `${hier}: ${txt.join(' | ')}`);
    if (warten === 'stelle') assert.ok(txt.includes('Mia, an welcher Stelle stehst du in der Schlange?'), hier);
    if (warten === 'werAn') assert.ok(txt.some((x) => /^Mia, wer steht an \p{L}+r Stelle\?$/u.test(x)), hier);
    // Eule und Gast wählen ihre Sorte selbst.
    assert.ok(txt.includes(`Ich nehme ${SORTEN[t.wahl.eule]}.`), hier);
    assert.ok(!txt.some((x) => /sucht sich/.test(x)), hier);
    if (gast) assert.ok(txt.includes(`Ich nehme ${SORTEN[t.wahl[gast]]}.`), hier);
    assert.equal(b.dinge.filter((d) => ['eis', 'kugel', 'serviette', 'zettel', 'tafel', 'sorte'].includes(d.art) && !t.kinder.includes(d.traeger)).length, 0, `${hier}: ${b.dinge.map((d) => d.art)}`);
    assert.equal(b.rufe('packe').filter((a) => a[1] === 'muell').length, gast ? 3 : 2);
    assert.equal(b.dinge.find((d) => d.art.startsWith('eiswagen')).ort, 'wagen:aus');
    assert.equal(b.wo[t.V], 'hinter:aus');
    assert.equal(b.wo[S], saat % 2 === 0 ? 'rechts' : 'links');
    assert.ok(t.gefragt <= FRAGEN_MAX, hier);
    for (const g of b.gesprochen.filter((x) => x.figur === S && !x.antwort)) assert.doesNotMatch(g.text, ZAHLWORT, g.text);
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
    const als = gast ? figurName(gast) : 'ich';
    if (wie === 'erkennen') assert.ok(txt.includes(`Mia, wie viele Kugeln hast du mehr als ${als}?`), hier);
    if (wie === 'vorhersagen') assert.ok(txt.includes(`Mia, wie viele Kugeln bekommst du mehr als ${als}?`), hier);
    if (wie === 'pruefen') assert.ok(txt.includes('Mia, stimmt das?'), hier);
    if (wie === 'machen') assert.ok(txt.includes('Mia, legst du Kugeln auf diese Waffel?') && txt.includes('Jetzt sind es gleich viele.'), hier);
    // Passt die Antwort, hat die Figur des Spielers es schon gesagt, und die Eule nickt nur.
    else assert.ok(txt.includes(a - c === 1 ? 'Du hast eine Kugel mehr.' : 'Du hast zwei Kugeln mehr.') || txt.includes(a - c === 1 ? `Ich ${wie === 'vorhersagen' ? 'bekomme' : 'habe'} eine Kugel mehr.` : `Ich ${wie === 'vorhersagen' ? 'bekomme' : 'habe'} zwei Kugeln mehr.`), hier);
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
    if (n % 4 && txt.includes('Mia, reicht der Kopf bis an den Strich?')) assert.ok(!txt.includes(grossGenug(gast) ? 'Bis zum Strich fehlt noch ein Stück.' : 'Der Kopf reicht bis an den Strich.'), hier);
    // Im Sand: Der kleine Eimer schüttet viermal, der große zweimal. Am Ende hat jeder gleich viele Kuchen.
    if (sandFrage === 'wieOft') assert.ok(txt.includes('Zwei Eimer. Die Form ist voll.') && txt.includes('Vier Eimer. Die Form ist voll.'), hier);
    assert.equal(b.dinge.filter((d) => d.art === 'sandkuchen' && String(d.ort).startsWith('teil:')).length, t.n);
    assert.deepEqual(t.verteilt, [t.n / 2, t.n / 2]);
    for (const [art, o] of [['form', 'form'], ['schaufel', 'schaufel']]) assert.equal(b.dinge.find((d) => d.art === art).ort, o);
    assert.deepEqual(b.dinge.filter((d) => d.art === 'eimer').map((d) => d.ort), ['eimer:0', 'eimer:1']);
    assert.equal(b.dinge.filter((d) => BAUTEN.includes(d.art) && d.ort === 'bau').length, 1);
    assert.ok(t.gefragt <= FRAGEN_MAX + 1, `${hier}: ${t.gefragt}`);
    for (const g of b.gesprochen.filter((x) => x.figur === S && !x.antwort)) assert.doesNotMatch(g.text, ZAHLWORT, g.text);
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
    if (d.gespielt.includes('W1')) mitBruecke += 1; else { heil += 1; assert.ok(txt.includes('Die Brücke ist noch heil.') || txt.some((s) => /^Kommt?, über die Brücke\.$/.test(s))); }
    // Nach dem ersten Gerät geht es weiter, nach dem zweiten zurück zur Brücke.
    assert.ok(txt.some((s) => /weiter\.$/.test(s) && !/^Schaut?, der Eiswagen fährt weiter\.$/.test(s)), `Saat ${saat}`);
    assert.equal(txt.filter((s) => /(zurück zur Brücke|Zurück über die Brücke|Zurück zur Brücke|gehen wir zurück)\.$/.test(s)).length, d.besucht.filter((p) => p === 'spielplatz').length, `Saat ${saat}`);
  }
  besetze('dino');
  assert.ok(mitBruecke + heil >= 12, `${mitBruecke} + ${heil}`);
  assert.ok(mitBruecke >= 1 && heil >= 1, `repariert ${mitBruecke}, heil ${heil}`);
  assert.deepEqual(Object.keys(geraete).sort(), ['S1', 'S2', 'S3', 'S4'], JSON.stringify(geraete));
});

// ---------- Das Begrüßungs-Rätsel (docs/spielwelt.md): Es kann auch am Eiswagen kommen.
test('S2: Ist heute das Rätsel dran, rät das Kind, wie der Verkäufer grüßt, oder wie es ihn selbst grüßt', async () => {
  for (const [selbst, um] of [[0, 'selbst'], [2, 'gast']]) {
    const stand = mittel(L.leererStand('Mia', { alter: 6 }));
    nachAlter(inhalt, stand, 6);
    merkeGruesse(stand, zufallMit(4));
    raetselBereit(stand, { chancen: { tag: '2026-12-02', n: 5 }, selbst });
    if (um === 'gast') delete stand.gruesse.tiere[stand.profil.figur];
    const { r, b, t, txt } = await besuch('S2', { saat: 3, stand, antwort: (m, a) => (m === 'gesichter' ? a[0][0] : null) });
    merkeGruesse(null);
    assert.equal(r.ende, 'fertig');
    assert.equal(b.rufe('gesichter').length, 1, txt.join('\n'));
    assert.ok(txt.includes(um === 'selbst' ? 'Mia, wie grüßt du mich heute?' : `Ist das nicht ${figurName(t.V)}?`) || txt.includes(`Ist das da drüben nicht ${figurName(t.V)}?`), txt.join('\n'));
    assert.equal(stand.gruesse.raetsel.tag, '2026-12-02');
  }
});

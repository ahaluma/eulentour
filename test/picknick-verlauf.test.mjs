// Pakete Q3 neu und Q4 (docs/neubau.md, Abschnitt 13): das Picknick nach dem freigegebenen Verlauf.
// Gespielt wird auf der Attrappe, von der leeren Wiese bis zur leeren Wiese.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inhalt } from '../inhalt/index.js';
import * as L from '../js/lernstand.js';
import { nachAlter } from '../js/einstufung.js';
import { spieleVorhaben } from '../js/skript/ablauf.js';
import { pruefeRahmen } from '../js/skript/pruefer.js';
import { pruefeSatz, fuelle } from '../js/skript/saetze.js';
import rahmen, { VORHABEN, SKRIPT } from '../js/stationen/picknick/verlauf.js';
import saetze from '../js/stationen/picknick/saetze.js';
import { FASSUNGEN, losePicknick, einigenErlaubt, hatteWeniger, anzahl, ESSEN, GRIFF_MS } from '../js/stationen/picknick/besuch.js';
import { PASSEND, GESPRAECHE, lageArt, naechstesGespraech, waehleGespraeche, FRAGEN_MIN, FRAGEN_MAX, GESPRAECHE_MIN, GESPRAECHE_MAX } from '../js/stationen/picknick/gespraech.js';
import { VERTEILEN_MS, HELFEN_MS } from '../js/stationen/picknick/teile/verteilen.js';
import { platzSeite, ausschnitte, anordnung, ort, picknickstelle, waehleForm, FORMEN, LEISTE, Q } from '../js/quer/kulissen/picknick.js';
import { dingBild, DING_MASS } from '../js/quer/dinge.js';
import { schalter } from '../js/quer/werkzeug.js';
import { SCHNITTSTELLE } from '../js/quer/buehne.js';
import { attrappeQuer } from './hilfen.mjs';

const S = L.SPIELER;
const zufallMit = (saat) => { let a = saat >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const TEILE = Object.keys(FASSUNGEN);
const istNeu = (schluessel) => [...TEILE, '6a', '6b', '6c', '6d', '6e', '6f', 'dank', 'voll', 'helfe', 'irrt', 'zaehlen'].includes(schluessel.split('.')[0]);

// Ein Besuch. antworten: was der Spieler bei jedem Handgriff tut (ohne Angabe: nichts). Oder kind: eine
// Funktion (m, a, { b, lage }), die bei jeder Eingabe gefragt wird.
async function besuch({ stand = L.leererStand('Mia', { alter: 5 }), gaeste = ['hase'], saat = 1, antworten = [], kind = null, datum = '2026-12-02' } = {}) {
  const c = {};
  const b = attrappeQuer(kind ? Array.from({ length: 900 }, () => (m, a) => kind(m, a, c)) : antworten);
  c.b = b;
  const tag = { datum, gespielt: [], geuebt: {}, verlauf: [] };
  const r = await spieleVorhaben({
    inhalt, stand, tag, vorhaben: VORHABEN, rollen: { raum: 10, schritte: [] }, lauf: { gaeste, anlass: 0 }, buehne: b, skript: SKRIPT,
    rahmen: { ...rahmen, anfang: (l, be) => { c.lage = l; rahmen.anfang(l, be); } }, jetzt: () => 1000, zufall: zufallMit(saat),
  });
  return { r, b, lage: c.lage, stand, tag };
}

// Ein Kind, das spielt. Beim Verteilen legt es nach einem Plan; bei Fragen antwortet es, wie `fragen` sagt:
// 'zufall' (eine Karte, ein Daumen, ein Ziel nach Zufall), 'nie' oder 'halb' (jede zweite Frage bleibt offen).
// Es schreibt mit: je Eingabe, wie viele Stücke auf Tellern und Tablett liegen und was zuletzt gesagt wurde.
//   plan  'alles' reihum, bis das Tablett leer ist   'runden' reihum, dann Weiter mit Rest
//         'schief' erst vier für sich, dann reihum, dann Weiter   'schiefAlles' ebenso, bis das Tablett leer ist
//         'reicht' reihum, solange es für alle reicht, dann Weiter
//         'schiefEule', 'schiefGast' erst vier für die Eule oder den Gast, dann reihum, dann Weiter
function spielkind({ plan = 'alles', fragen = 'zufall', saat = 1 } = {}) {
  const z = zufallMit(saat * 7919 + 13), buch = { eingaben: [], art: null }, aus = (l) => l[Math.floor(z() * l.length)];
  let zug = 0;
  const kind = (m, a, { b, lage }) => {
    const o = a.at(-1) ?? {}, pk = lage.pk;
    if (o.ms === GRIFF_MS) return m === 'ziehe' ? { ding: a[0][0], ziel: a[1][0], ort: null } : a[0][0];
    const summe = Object.values(pk.auf).flat().filter(Boolean).length;
    if (m === 'ziehe' && (o.ms === VERTEILEN_MS || o.ms === HELFEN_MS) && 'weiter' in o) {
      assert.equal(summe, pk.menge);
      const frei = pk.da.filter((w) => anzahl(lage, w) < 10), runde = Math.floor(zug / pk.da.length);
      const schief = plan.startsWith('schief') && zug < 4;
      const fertig = plan === 'runden' ? runde >= 2 + (saat % 3) : ['schief', 'schiefEule', 'schiefGast'].includes(plan) ? zug >= 4 + pk.da.length
        : plan === 'reicht' ? zug % pk.da.length === 0 && anzahl(lage, 'tablett') < pk.da.length : false;
      if ((fertig && o.weiter) || !frei.length) return o.weiter ? { weiter: true } : null;
      const wer = schief ? (plan === 'schiefEule' ? 'eule' : plan === 'schiefGast' ? pk.gast ?? 'eule' : S) : frei[zug % frei.length];
      zug += 1;
      buch.verteilt = true;
      return { ding: a[0].at(-1), ziel: `teller:${wer}`, ort: null };
    }
    if (buch.verteilt) buch.art ??= lageArt(lage);
    buch.eingaben.push({ m, anSpieler: !o.ms, summe, gesagt: b.gesprochen.length, letzte: b.gesprochen.slice(-2).map((g) => g.text) });
    if (fragen === 'nie' || (fragen === 'halb' && z() < 0.5)) return null;
    if (m === 'karten') return aus(a[0]);
    if (m === 'daumen') return z() < 0.5;
    if (m === 'tippe') return aus(a[0]);
    // Es zieht ein Stück auf den Teller eines anderen, auf dem noch Platz ist.
    const ziele = a[1].filter((t) => t !== `teller:${S}` && anzahl(lage, t.split(':')[1]) < 10);
    return ziele.length ? { ding: aus(a[0]), ziel: aus(ziele), ort: null } : null;
  };
  return { kind, buch };
}

// ---------- Darstellung

test('Ein Platz misst bei 800×360 mindestens 44 Pixel, bei 1280×720 mindestens 80, bei 1024×768 mindestens 78, und alles passt', () => {
  assert.ok(platzSeite(800, 360) >= 44, String(platzSeite(800, 360)));
  assert.ok(platzSeite(1280, 720) >= 80, String(platzSeite(1280, 720)));
  assert.ok(platzSeite(1024, 768) >= 78, String(platzSeite(1024, 768)));
  // Flache Bildschirme bekommen die breite Form, höhere die hohe: immer die, in der ein Platz größer wird.
  assert.equal(waehleForm(800, 360), 'breit');
  assert.equal(waehleForm(844, 390), 'breit');
  assert.equal(waehleForm(1280, 720), 'hoch');
  assert.equal(waehleForm(1024, 768), 'hoch');
  for (const [b, h] of [[800, 360], [1280, 720], [1024, 768], [2400, 800], [640, 360]]) {
    const k = platzSeite(b, h), F = FORMEN[waehleForm(b, h)];
    assert.ok(k * F.breite <= b + 1e-9 && k * F.hoehe <= h + 1e-9, `${b}×${h}`);
    assert.ok(Math.abs(k * F.breite - b) < 1e-9 || Math.abs(k * F.hoehe - h) < 1e-9, 'der größte Wert, der passt');
    for (const form of Object.keys(FORMEN)) assert.ok(platzSeite(b, h, form) <= k + 1e-9, 'keine andere Form wäre größer');
  }
});

test('Beide Ansichten füllen den Bildschirm; die nahe zeigt Teller, Tablett, Figuren und die Leiste, die weite mehr Wiese', () => {
  for (const [b, h] of [[800, 360], [1280, 720], [1024, 768]]) {
    const { nah, weit, seite, leiste, form } = ausschnitte(b, h), F = FORMEN[form];
    for (const a of [nah, weit]) assert.ok(Math.abs(a[2] / a[3] - b / h) < 1e-9, 'Seitenverhältnis des Bildschirms');
    assert.equal(seite, platzSeite(b, h));
    assert.ok(Math.abs(leiste - LEISTE * seite) < 1e-9);
    // Der Inhalt (0 bis Breite, 0 bis Höhe der Form in Plätzen) liegt ganz im nahen Ausschnitt.
    assert.ok(nah[0] <= 1e-9 && nah[0] + nah[2] >= F.breite * Q - 1e-9 && nah[1] <= 1e-9 && nah[1] + nah[3] >= F.hoehe * Q - 1e-9);
    assert.ok(weit[2] > nah[2] * 1.3 && weit[0] < nah[0] && weit[1] < nah[1] && weit[1] + weit[3] >= nah[1] + nah[3]);
  }
});

test('Anordnung hoch: Der Teller des Spielers liegt unter dem Tablett, nichts überdeckt sich, alles liegt im Bild', () => {
  for (const gast of ['hase', null]) {
    const b = { L: anordnung(gast, 'hoch'), sitz: { eule: 'eule', [S]: 'spieler', hase: 0 }, sitzOrt: (s) => (s === 'eule' ? b.L.eule : s === 'spieler' ? b.L.spieler : b.L.gaeste[s]) };
    b.ort = (o) => ort(o, b);
    const feld = (name) => { const p = ort(name, b); return [p.x - p.rx, p.y - p.ry, p.x + p.rx, p.y + p.ry]; };
    const felder = ['teller:eule', ...(gast ? ['teller:hase'] : []), `teller:${S}`, 'tablett'].map(feld);
    for (const [i, a] of felder.entries()) for (const c of felder.slice(i + 1)) assert.ok(a[2] <= c[0] || c[2] <= a[0] || a[3] <= c[1] || c[3] <= a[1], 'zwei Felder überdecken sich');
    const spieler = feld(`teller:${S}`), tablett = feld('tablett');
    assert.ok(spieler[0] === tablett[0] && spieler[1] >= tablett[3]);
    const F = FORMEN.hoch;
    for (const [x0, y0, x1, y1] of felder) assert.ok(x0 >= 0 && y0 >= 0 && x1 <= F.breite * Q && y1 <= (F.hoehe - LEISTE) * Q);
    for (const wer of ['eule', ...(gast ? ['hase'] : []), S]) {
      for (const art of ['becher', 'tuch', 'rucksack']) {
        const p = ort(`${art}:${wer}`, b);
        assert.ok(felder.every(([x0, y0, x1, y1]) => p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1), `${art}:${wer}`);
        assert.ok(p.x > 0 && p.x < F.breite * Q && p.y > 0 && p.y < (F.hoehe - LEISTE) * Q, `${art}:${wer} im Bild`);
      }
    }
  }
  const k = picknickstelle('igel').fuer(1024, 768);
  assert.equal(k.LAYOUT.form, 'hoch');
  assert.equal(k.ARTEN.decke, 'deckehoch');
  assert.equal(picknickstelle('igel').fuer(800, 360).LAYOUT.form, 'breit');
});

test('Anordnung nah: Tablett in der Mitte, links die Teller von Eule und Gast, rechts der des Spielers, nichts überdeckt sich', () => {
  const b = { L: anordnung('hase'), sitz: { eule: 'eule', [S]: 'spieler', hase: 0 }, sitzOrt: (s) => (s === 'eule' ? b.L.eule : s === 'spieler' ? b.L.spieler : b.L.gaeste[s]) };
  b.ort = (o) => ort(o, b);
  const feld = (name) => { const p = ort(name, b); return [p.x - p.rx, p.y - p.ry, p.x + p.rx, p.y + p.ry]; };
  const felder = ['teller:eule', 'teller:hase', `teller:${S}`, 'tablett'].map(feld);
  for (const [i, a] of felder.entries()) for (const c of felder.slice(i + 1)) assert.ok(a[2] <= c[0] || c[2] <= a[0] || a[3] <= c[1] || c[3] <= a[1], 'zwei Felder überdecken sich');
  const [eule, gast, spieler, tablett] = felder;
  assert.ok(eule[2] <= tablett[0] && tablett[2] <= spieler[0] && eule[3] <= gast[1] && eule[0] === gast[0]);
  // Zehn Plätze je Teller in zwei Reihen zu fünf, zwanzig auf dem Tablett in vier Reihen, alle gleich groß.
  const plaetze = [...Array.from({ length: 10 }, (_, i) => ort(`teller:hase:${i}`, b)), ...Array.from({ length: 20 }, (_, i) => ort(`tablett:${i}`, b))];
  assert.ok(plaetze.every((p) => p.rx === Q / 2 && p.ry === Q / 2));
  assert.equal(ort('teller:hase:5', b).x, ort('teller:hase:0', b).x);
  assert.equal(ort('teller:hase:5', b).y - ort('teller:hase:0', b).y, Q);
  assert.equal(ort('tablett:19', b).y - ort('tablett:0', b).y, 3 * Q);
  // Die Sachen jeder Figur liegen auf keinem Teller und nicht auf dem Tablett.
  for (const wer of ['eule', 'hase', S]) {
    for (const art of ['becher', 'tuch', 'rucksack']) {
      const p = ort(`${art}:${wer}`, b);
      assert.ok(felder.every(([x0, y0, x1, y1]) => p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1), `${art}:${wer}`);
    }
  }
  // Ohne Gast liegt der Teller der Eule mittig zur Höhe des Tabletts, wie der des Spielers.
  const ohne = anordnung(null);
  assert.equal(ohne.teller.eule.y, ohne.teller.spieler.y);
  assert.equal(ohne.teller.eule.y + Q, ohne.tablett.y + 2 * Q);
  assert.equal(picknickstelle('igel').LAYOUT.gast, 'igel');
});

test('Die neuen Dinge haben ein Bild und ein Maß; Teller haben zehn Plätze, das Tablett zwanzig', () => {
  for (const art of ['teller10', 'tablett20', 'traube', 'rucksack', 'korb', 'dose2', 'dose2auf', 'flasche', 'tuch', 'knuell', 'rolle', 'decke', 'deckeknick', 'bechervoll']) {
    assert.ok(dingBild(art).length > 50 && !/undefined|NaN/.test(dingBild(art)), art);
    assert.equal(DING_MASS[art].length, 2, art);
  }
  assert.equal(dingBild('teller10').match(/<circle/g).length, 10);
  assert.equal(dingBild('tablett20').match(/<circle/g).length, 20);
  assert.notEqual(dingBild('rucksack', 0), dingBild('rucksack', 1));
  for (const m of ['ansicht', 'hole', 'packe', 'wandle']) assert.ok(SCHNITTSTELLE.includes(m), m);
  assert.equal(schalter('?gaeste=0').ohneGast, true);
  assert.equal(schalter('?gaeste=1').ohneGast, false);
});

// ---------- Sätze

test('Jeder Satz des Picknicks steht wörtlich im freigegebenen Verlauf und hält die Regeln für Sätze', () => {
  // Zahlen stehen im Verlauf als Beispiele (vier, vierzehn, zwei …). Verglichen wird ohne sie und ohne Satzanfang.
  const ZAHLEN = /\b(eins|einen|einer|eine|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf|dreizehn|vierzehn)\b/giu;
  const glatt = (t) => t.replace(ZAHLEN, '#').toLowerCase();
  const verlauf = glatt(readFileSync(new URL('../docs/picknick-verlauf.md', import.meta.url), 'utf8'));
  // Diese Sätze sind Beugungen eines Satzes aus dem Verlauf: für eine andere Zahl, einen anderen Sprecher
  // oder einen länger zurückliegenden Besuch (docs/neubau.md, Entscheidung N71).
  const BEUGUNG = ['6c.ich', 'irrt.ist', 'einigen.C1b', 'frage.gruppe', '6f.jeder', '6c.gleich', '6f.uebrig', '6a.zahl', 'zaehlen.zahl', '6e.immer'];
  const neu = Object.entries(saetze).filter(([k]) => istNeu(k));
  assert.ok(neu.length >= 140, String(neu.length));
  for (const [k, liste] of neu) {
    assert.equal(liste.length, 1, k);
    assert.deepEqual(pruefeSatz(liste[0]), [], k);
    const formen = Object.values(ESSEN).map((Essen) => glatt(fuelle(liste[0], { Essen, ruf: 'Hase', name: '[Spielername]', n: 4, m: 'fünf', d: 'zwei', Z: 'Vier', O: 'Zwei', u: 'zwei', einen: 'einen', einer: 'einer' })));
    if (!BEUGUNG.includes(k)) assert.ok(formen.some((f) => verlauf.includes(f)), `${k}: ${formen[0]}`);
  }
  assert.deepEqual(pruefeRahmen(rahmen), []);
});

// ---------- Der Besuch

test('Ohne Berührung läuft der Besuch von der leeren Wiese bis zur leeren Wiese: mit und ohne Gast, mit Keksen und mit Weintrauben', async () => {
  const gesehen = { keks: 0, traube: 0, mit: 0, ohne: 0 };
  for (let saat = 1; saat <= 60; saat += 1) {
    const gaeste = saat % 3 ? [['hase', 'baer', 'igel', 'fuchs'][saat % 4]] : [];
    const { r, b, lage } = await besuch({ gaeste, saat });
    const ort = `Saat ${saat}`;
    assert.deepEqual(r, { ende: 'fertig', ergebnisse: [] }, ort);
    gesehen[lage.pk.essen] += 1;
    gesehen[gaeste.length ? 'mit' : 'ohne'] += 1;
    assert.ok(lage.pk.menge >= 10 && lage.pk.menge <= 20, ort);
    // Am Anfang die weite Wiese, zum Sitzen nah, zum Wegbringen der Tücher wieder weit.
    assert.deepEqual(b.rufe('ansicht').map((a) => a[0]), ['nah', 'weit'], ort);
    assert.equal(b.ansichtName, 'weit');
    // Auf das Tablett kamen genau so viele Stücke, und am Ende liegt nichts mehr da.
    assert.equal(b.rufe('hole').filter((a) => a[0] === lage.pk.essen).length, lage.pk.menge, ort);
    // Übrig sind nur die Rucksäcke, der Korb und die gerollte Decke, und jemand trägt sie.
    assert.deepEqual(b.dinge.map((d) => d.art).sort(), [...lage.pk.da.map(() => 'rucksack'), 'korb', 'rolle'].sort(), ort);
    assert.ok(b.dinge.every((d) => d.traeger), ort);
    // Niemand ist mehr da: Wer weitergeht, ist rechts hinaus, wer heimgeht, links.
    for (const wer of lage.pk.da) assert.equal(b.wo[wer], wer === lage.pk.gast && lage.pk.heim ? 'links' : 'rechts', `${ort} ${wer}`);
    // Jeder Satz hält die Regeln, der Name des Spielers fällt nie, und niemand spricht zweimal denselben Satz hintereinander.
    for (const g of b.gesprochen) assert.deepEqual(pruefeSatz(g.text), [], g.text);
    // Der Name fällt nur in Fragen und Bitten an den Spieler, nie aus dem Mund seiner eigenen Figur.
    for (const g of b.gesprochen.filter((x) => x.text.includes('Mia'))) assert.ok(g.figur !== S && /Mia, [^.]*[?.]$/u.test(g.text), `${ort}: ${g.text}`);
    assert.ok(b.gesprochen.length >= 18, `${ort}: ${b.gesprochen.length} Sätze`);
    // Die Figur des Spielers spricht mit, mit der Stimme des Dinos.
    assert.ok(b.gesprochen.filter((g) => g.figur === S).length >= 4, ort);
    assert.equal(gaeste.length ? b.gesprochen.some((g) => g.figur === gaeste[0]) : b.gesprochen.every((g) => g.figur === 'eule' || g.figur === S), true, ort);
    // Kekse heißen Kekse, Weintrauben Weintrauben.
    const anderes = lage.pk.essen === 'keks' ? 'Weintrauben' : 'Kekse';
    assert.ok(b.gesprochen.every((g) => !g.text.includes(anderes)), ort);
  }
  assert.ok(Object.values(gesehen).every((n) => n > 5), JSON.stringify(gesehen));
});

test('Zwei Besuche hintereinander zeigen nie dieselbe Fassung eines Teils; Kekse und Weintrauben nie dreimal hintereinander', async () => {
  const stand = L.leererStand('Mia', { alter: 5 });
  let davor = null;
  const essen = [];
  const gezeigt = Object.fromEntries(TEILE.map((t) => [t, new Set()]));
  for (let saat = 1; saat <= 80; saat += 1) {
    const { lage } = await besuch({ stand, saat, gaeste: saat % 4 ? ['igel'] : [] });
    const f = { ...lage.pk.fassung };
    assert.deepEqual(Object.keys(f).sort(), [...TEILE].sort());
    for (const t of TEILE) {
      assert.ok(FASSUNGEN[t].includes(f[t]), `${t}: ${f[t]}`);
      gezeigt[t].add(f[t]);
      // „Einigen“ hängt an der Verteilung: Gibt es dort nur eine passende Fassung, darf sie wiederkommen.
      if (davor && t !== 'einigen') assert.notEqual(f[t], davor[t], `Besuch ${saat}, Teil ${t}`);
    }
    for (const t of TEILE) assert.equal(stand.welt.picknick.fassungen[t], f[t]);
    davor = f;
    essen.push(lage.pk.essen);
  }
  for (let i = 2; i < essen.length; i += 1) assert.ok(!(essen[i] === essen[i - 1] && essen[i] === essen[i - 2]), `dreimal ${essen[i]}`);
  // Jede Fassung kommt vor. Von „Einigen“ hängt es an der Verteilung: Ohne Berührung hilft die Eule und
  // legt reihum, darum gibt es hier A (alle gleich viele) und D (ein Rest).
  for (const t of TEILE) assert.deepEqual([...gezeigt[t]].sort(), t === 'einigen' ? ['A', 'D'] : [...FASSUNGEN[t]], t);
});

test('Wer die Decke trägt, rollt sie aus und am Ende wieder ein; ohne Gast kann niemand nach Hause gehen', async () => {
  for (let saat = 1; saat <= 40; saat += 1) {
    const stand = L.leererStand('Mia', { alter: 5 });
    const pk = losePicknick(stand, saat % 2 ? ['fuchs'] : [], zufallMit(saat));
    assert.equal(pk.traeger, { A: pk.gast ?? 'eule', B: 'eule', C: S }[pk.fassung.decke]);
    assert.equal(pk.heim, pk.fassung.weiter === 'D');
    if (!pk.gast) assert.notEqual(pk.fassung.weiter, 'D');
    assert.deepEqual(pk.da, [...(pk.gast ? [pk.gast] : []), S, 'eule']);
  }
  const { b, lage } = await besuch({ saat: 5 });
  const rolle = b.dinge.find((d) => d.art === 'rolle');
  assert.equal(rolle.traeger, lage.pk.traeger);
});

test('„Einigen“ passt zur Verteilung: gleich viele, einer hat weniger, ein Rest; „Gestern“ nur, wenn es stimmt', () => {
  const lage = (spieler, gast, tablett, letzte = null) => ({ pk: { gast: 'hase', merk: { letzte }, da: ['hase', S, 'eule'], auf: { [S]: Array(spieler).fill(1), hase: Array(gast).fill(1), eule: Array(4).fill(1), tablett: Array(tablett).fill(1) } } });
  const heute = '2026-12-02';
  assert.deepEqual(einigenErlaubt(lage(4, 4, 0), heute), ['A']);
  assert.deepEqual(einigenErlaubt(lage(4, 4, 2), heute), ['A', 'D']);
  const mehr = lage(5, 4, 0);
  assert.deepEqual(einigenErlaubt(mehr, heute), ['B']);
  assert.deepEqual([mehr.pk.einig.wenig, mehr.pk.einig.viel], ['hase', S]);
  // Der Spieler hat heute mehr als die Eule. Gestern hatte er weniger als sie: Dann fällt „Gestern hattest du weniger“.
  const gestern = { tag: '2026-12-01', spieler: 3, eule: 5, gast: 4, gastId: 'hase' };
  const l = lage(5, 4, 1, gestern);
  assert.deepEqual(einigenErlaubt(l, heute), ['B', 'C', 'D']);
  assert.equal(l.pk.einig.damals, 'gestern');
  // Liegt der Besuch länger zurück, heißt es „Letztes Mal“.
  const alt = lage(5, 4, 0, { ...gestern, tag: '2026-11-20' });
  assert.deepEqual(einigenErlaubt(alt, heute), ['B', 'C']);
  assert.equal(alt.pk.einig.damals, 'letztesMal');
  // Hatte er damals nicht weniger, oder hat er heute nicht mehr, entfällt der Satz. Ohne Eintrag auch.
  assert.deepEqual(einigenErlaubt(lage(5, 4, 0, { ...gestern, spieler: 5 }), heute), ['B']);
  assert.deepEqual(einigenErlaubt(lage(3, 4, 0, gestern), heute), ['B']);
  assert.equal(hatteWeniger(null, 'eule', 'hase', heute), null);
  assert.equal(hatteWeniger(gestern, 'eule', 'hase', heute), 'gestern');
  assert.equal(hatteWeniger(gestern, 'hase', 'hase', heute), 'gestern');
  assert.equal(hatteWeniger(gestern, 'igel', 'igel', heute), null, 'ein anderer Gast als damals');
});

test('Die Handgriffe des Spielers: Decke, Rucksack, Teller, Einpacken und Tücher. Tut er nichts, geht es von allein weiter', async () => {
  // Tippt und zieht das Kind immer, wandern alle Tücher durch seine Hand in den Mülleimer.
  // Handgriffe erkennt man an ihrer Wartezeit von fünf Sekunden; auf Fragen antwortet dieses Kind nicht.
  const immer = Array.from({ length: 300 }, () => (m, a) => (a.at(-1)?.ms !== 5000 ? null : m === 'ziehe' ? { ding: a[0][0], ziel: 'muell', ort: null } : a[0][0]));
  let gezogen = 0;
  for (let saat = 1; saat <= 30; saat += 1) {
    const { b, lage } = await besuch({ saat, antworten: immer });
    const f = lage.pk.fassung, tippe = b.rufe('tippe'), ziehe = b.rufe('ziehe');
    // Wartezeit je Handgriff: fünf Sekunden.
    const griff = (a) => a.at(-1)?.ms === 5000;
    const tippeG = tippe.filter(griff), zieheG = ziehe.filter(griff);
    const ziele = tippeG.map((a) => a[0][0]);
    assert.equal(ziele.includes('ecke:0'), f.decke === 'A', `Saat ${saat}`);
    assert.equal(ziele.some((z) => z?.art === 'rolle' || z?.art === 'decke' || z?.art === 'deckeknick'), f.decke === 'C', `Saat ${saat}`);
    assert.ok(ziele.includes(`rucksack:${S}`) && ziele.includes(`teller:${S}`), `Saat ${saat}`);
    assert.equal(ziele.filter((z) => z?.art === 'teller10' || z?.art === 'becher' || z?.art === 'bechervoll').length, 2, 'Teller und Becher einpacken');
    // In Fassung C trägt die Figur die Tücher von sich aus weg, sonst zieht das Kind.
    assert.equal(zieheG.length, f.tuecher === 'C' ? 0 : 3, `Saat ${saat}`);
    if (zieheG.length) {
      gezogen += 1;
      assert.ok(zieheG.every((a) => a[1][0] === 'muell'));
      assert.equal(b.rufe('geheZu').some((a) => a[1] === 'an:muell'), false, 'niemand trägt sie mehr');
      assert.equal(b.gesprochen.some((g) => g.text === 'Ich bringe sie zum Mülleimer.'), false);
      if (f.tuecher === 'A') assert.ok(b.gesprochen.some((g) => g.text === 'Danke.'));
    }
    assert.equal(b.rufe('packe').filter((a) => a[1] === 'muell').length, 3);
  }
  assert.ok(gezogen > 5);
  // Tut das Kind nichts, bringt in Fassung A der Gast die Tücher weg, sonst die Figur des Spielers.
  for (let saat = 1; saat <= 30; saat += 1) {
    const { b, lage } = await besuch({ saat });
    const traeger = b.rufe('geheZu').filter((a) => a[1] === 'an:muell').map((a) => a[0]);
    assert.deepEqual(traeger, [lage.pk.fassung.tuecher === 'A' ? lage.pk.gast : S], `Saat ${saat}`);
    assert.equal(b.rufe('packe').filter((a) => a[1] === 'muell').length, 3);
  }
});

// ---------- Paket Q4: Teilen und Mathegespräch

const PLAENE = ['alles', 'runden', 'schief', 'schiefAlles', 'schiefGast', 'reicht'];

test('Q4: Nach dem Verteilen kommt jede der vier Lagen vor, und es laufen nur Gespräche, die zur Lage passen', async () => {
  const lagen = {}, gezeigt = {}, gewertet = new Set();
  for (let saat = 1; saat <= 240; saat += 1) {
    const { kind, buch } = spielkind({ plan: PLAENE[saat % 6], fragen: ['zufall', 'halb', 'nie'][Math.floor(saat / 6) % 3], saat });
    // Kinder von drei bis sechs Jahren, eingestuft nach dem Alter.
    const stand = L.leererStand('Mia', { alter: 3 + (saat % 4) });
    nachAlter(inhalt, stand, 3 + (saat % 4));
    const { r, lage } = await besuch({ stand, saat, kind, gaeste: saat % 11 === 0 ? [] : ['hase'] });
    assert.equal(r.ende, 'fertig', `Saat ${saat}`);
    const pk = lage.pk;
    assert.ok(buch.art, `Saat ${saat}`);
    lagen[buch.art] = (lagen[buch.art] ?? 0) + 1;
    // Das erste Gespräch passt zur Lage nach dem Verteilen. Spätere können eine neue Lage antreffen.
    assert.ok(PASSEND[buch.art].includes(pk.gespraeche[0].g), `Saat ${saat}: ${buch.art} ${pk.gespraeche[0].g}`);
    assert.ok(pk.gespraeche.length >= GESPRAECHE_MIN && pk.gespraeche.length <= GESPRAECHE_MAX, `Saat ${saat}: ${pk.gespraeche.length}`);
    for (const [i, g] of pk.gespraeche.entries()) if (i) assert.notEqual(g.g, pk.gespraeche[i - 1].g, 'nie dasselbe Gespräch zweimal hintereinander');
    for (const g of pk.gespraeche) (gezeigt[g.g] ??= new Set()).add(g.f);
    // Gewertet wird nur, was der Schritt im Inhalt nennt.
    for (const e of r.ergebnisse) {
      const frage = `${e.key.split('@')[0]}·${e.perspektive}`;
      assert.ok(VORHABEN.schritte.find((x) => x.id === e.schritt).fragen.includes(frage), `Saat ${saat}: ${e.schritt} ${frage}`);
      gewertet.add(`${e.schritt} ${frage}`);
    }
  }
  assert.deepEqual(Object.keys(lagen).sort(), Object.keys(PASSEND).sort());
  for (const [art, n] of Object.entries(lagen)) assert.ok(n >= 8, `${art}: ${n}`);
  // Jedes Gespräch und jede seiner Fassungen kommt vor.
  for (const [g, f] of Object.entries(GESPRAECHE)) assert.deepEqual([...(gezeigt[g] ?? [])].sort(), Object.keys(f), g);
});

test('Q4: Der Spieler wird zwei- bis dreimal gefragt, das erste Mal mit Namen, nie zweimal direkt hintereinander; die Summe stimmt immer', async () => {
  for (let saat = 1; saat <= 240; saat += 1) {
    const fragen = ['zufall', 'halb', 'nie'][Math.floor(saat / 6) % 3];
    const { kind, buch } = spielkind({ plan: PLAENE[saat % 6], fragen, saat });
    const { b, lage } = await besuch({ saat, kind, gaeste: saat % 11 === 0 ? [] : ['hase'] });
    const pk = lage.pk, ort = `Saat ${saat} (${fragen})`;
    assert.ok(pk.gefragt >= FRAGEN_MIN && pk.gefragt <= FRAGEN_MAX, `${ort}: ${pk.gefragt}`);
    // Wartet das Spiel nach einem Tipp daneben noch einmal, ist das dieselbe Frage.
    const anIhn = buch.eingaben.filter((e, i, alle) => e.anSpieler && !(i && alle[i - 1].anSpieler && alle[i - 1].gesagt === e.gesagt));
    assert.equal(anIhn.length, pk.gefragt, ort);
    // Die erste Frage an ihn trägt seinen Namen.
    assert.ok(anIhn[0].letzte.some((t) => t.includes('Mia')), `${ort}: ${anIhn[0].letzte.join(' | ')}`);
    // Zwischen zwei Fragen an ihn sagt jemand etwas, bevor die nächste Frage fällt.
    for (const [i, e] of anIhn.entries()) if (i) assert.ok(e.gesagt - anIhn[i - 1].gesagt >= 2, `${ort}: ${e.letzte.join(' | ')}`);
    // Vor jeder Eingabe, also nach jeder Antwort davor, liegen auf Tellern und Tablett zusammen so viele wie am Anfang.
    for (const e of buch.eingaben) assert.equal(e.summe, pk.menge, ort);
    const l = lage.pk.merk.letzte;
    assert.ok(l.spieler + l.eule + (l.gast ?? 0) <= pk.menge && l.spieler + l.eule + (l.gast ?? 0) >= pk.da.length, ort);
    // Die Figur des Spielers nennt nie eine Zahl als Antwort auf eine Frage an ihn: Sie spricht nur ihre Gesprächszeilen.
    assert.ok(b.gesprochen.every((g) => g.figur !== S || !g.text.includes('Mia')), ort);
  }
});

test('Q4: „Gestern hattest du weniger“ fällt nur, wenn es stimmt', async () => {
  let gefallen = 0;
  for (let saat = 1; saat <= 120; saat += 1) {
    const stand = L.leererStand('Mia', { alter: 5 });
    const eins = spielkind({ plan: saat % 3 ? 'schiefEule' : 'alles', saat }), zwei = spielkind({ plan: saat % 5 ? 'schief' : 'runden', saat: saat + 500 });
    await besuch({ stand, saat, kind: eins.kind, datum: '2026-12-01' });
    const damals = { ...stand.welt.picknick.letzte };
    const { b, lage } = await besuch({ stand, saat: saat + 1000, kind: zwei.kind, datum: saat % 4 === 0 ? '2026-12-05' : '2026-12-02' });
    const heute = stand.welt.picknick.letzte;
    const gestern = b.gesprochen.some((g) => g.text.includes('Gestern hattest du weniger')), letztes = b.gesprochen.some((g) => g.text.includes('Letztes Mal hattest du weniger'));
    if (gestern || letztes) {
      gefallen += 1;
      assert.equal(gestern, saat % 4 !== 0, `Saat ${saat}`);
      assert.ok(damals.spieler < damals.eule && heute.spieler > heute.eule, `Saat ${saat}`);
      assert.equal(lage.pk.fassung.einigen, 'C');
    }
  }
  assert.ok(gefallen >= 3, String(gefallen));
});

test('Q4: Die Auswahl der Gespräche ist rein und hält die Regeln in jeder Lage, mit und ohne Gast, auch bei kleinen Mengen', () => {
  const lage = (n, rest, gast) => ({ pk: { gast, da: [...(gast ? [gast] : []), S, 'eule'], auf: { ...Object.fromEntries(Object.entries(n).map(([w, x]) => [w, Array(x).fill(1)])), tablett: Array(rest).fill(1) } } });
  const LAGEN = {
    gleichLeer: [{ [S]: 4, eule: 4, hase: 4 }, 0], gleichRest: [{ [S]: 4, eule: 4, hase: 4 }, 2],
    mehrRest: [{ [S]: 6, eule: 3, hase: 2 }, 3], mehrLeer: [{ [S]: 7, eule: 3, hase: 4 }, 0],
  };
  for (const [art, [n, rest]] of Object.entries(LAGEN)) {
    for (const gast of ['hase', null]) {
      const m = gast ? n : { [S]: n[S], eule: n.eule };
      const l = lage(m, rest, gast);
      assert.equal(lageArt(l), art);
      for (const klein of [false, true]) {
        for (let saat = 1; saat <= 40; saat += 1) {
          const c = { gast, klein, gefragt: 1 };
          const liste = waehleGespraeche(l, null, zufallMit(saat), c);
          assert.deepEqual(liste, waehleGespraeche(l, null, zufallMit(saat), c), 'dieselbe Saat, dieselbe Wahl');
          const ort = `${art} ${gast} ${klein} ${saat}: ${liste.map((x) => x.g + x.f).join(' ')}`;
          assert.ok(liste.length >= GESPRAECHE_MIN && liste.length <= GESPRAECHE_MAX, ort);
          assert.ok(liste.every((x) => PASSEND[art].includes(x.g)), ort);
          const anIhn = 1 + liste.filter((x) => x.art === 'spieler').length;
          assert.ok(anIhn >= FRAGEN_MIN && anIhn <= FRAGEN_MAX, ort);
          // Ohne Gast kommt keine Fassung vor, die einen Gast braucht.
          if (!gast) assert.ok(liste.every((x) => !GESPRAECHE[x.g][x.f].gast), ort);
        }
      }
    }
  }
  // Wurde der Spieler noch gar nicht gefragt, geht das erste Gespräch mit Namen an ihn.
  for (let saat = 1; saat <= 40; saat += 1) {
    const [n, rest] = LAGEN.mehrRest;
    assert.equal(naechstesGespraech(lage(n, rest, 'hase'), { gefragt: 0, gespielt: [] }, zufallMit(saat), { gast: 'hase' }).art, 'spieler');
  }
  // Die Fassung vom letzten Besuch kommt nicht wieder, solange es eine andere gibt.
  for (let saat = 1; saat <= 40; saat += 1) {
    const [n, rest] = LAGEN.gleichLeer;
    const zuletzt = { '6a': 'A', '6e': 'B' };
    for (const x of waehleGespraeche(lage(n, rest, 'hase'), null, zufallMit(saat), { gast: 'hase', gefragt: 1, zuletzt })) assert.notEqual(x.f, zuletzt[x.g], `${x.g}${x.f}`);
  }
});

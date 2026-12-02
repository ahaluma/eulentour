// Paket Q3 neu (docs/neubau.md, Abschnitt 13): das Picknick nach dem freigegebenen Verlauf, ohne Mathe.
// Gespielt wird auf der Attrappe, von der leeren Wiese bis zur leeren Wiese.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inhalt } from '../inhalt/index.js';
import * as L from '../js/lernstand.js';
import { spieleVorhaben } from '../js/skript/ablauf.js';
import { pruefeRahmen } from '../js/skript/pruefer.js';
import { pruefeSatz, fuelle } from '../js/skript/saetze.js';
import rahmen, { VORHABEN, SKRIPT } from '../js/stationen/picknick/verlauf.js';
import saetze from '../js/stationen/picknick/saetze.js';
import { FASSUNGEN, losePicknick, einigenErlaubt, ESSEN } from '../js/stationen/picknick/besuch.js';
import { platzSeite, ausschnitte, anordnung, ort, picknickstelle, waehleForm, FORMEN, LEISTE, Q } from '../js/quer/kulissen/picknick.js';
import { dingBild, DING_MASS } from '../js/quer/dinge.js';
import { schalter } from '../js/quer/werkzeug.js';
import { SCHNITTSTELLE } from '../js/quer/buehne.js';
import { attrappeQuer } from './hilfen.mjs';

const S = L.SPIELER;
const zufallMit = (saat) => { let a = saat >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const TEILE = Object.keys(FASSUNGEN);
const istNeu = (schluessel) => TEILE.includes(schluessel.split('.')[0]);

// Ein Besuch. antworten: was der Spieler bei jedem Handgriff tut (ohne Angabe: nichts).
async function besuch({ stand = L.leererStand('Mia', { alter: 5 }), gaeste = ['hase'], saat = 1, antworten = [] } = {}) {
  const b = attrappeQuer(antworten);
  const tag = { datum: '2026-12-02', gespielt: [], geuebt: {}, verlauf: [] };
  let lage;
  const r = await spieleVorhaben({
    inhalt, stand, tag, vorhaben: VORHABEN, rollen: { raum: 10, schritte: [] }, lauf: { gaeste, anlass: 0 }, buehne: b, skript: SKRIPT,
    rahmen: { ...rahmen, anfang: (l, be) => { lage = l; rahmen.anfang(l, be); } }, jetzt: () => 1000, zufall: zufallMit(saat),
  });
  return { r, b, lage, stand };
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
  const verlauf = readFileSync(new URL('../docs/picknick-verlauf.md', import.meta.url), 'utf8');
  const neu = Object.entries(saetze).filter(([k]) => istNeu(k));
  assert.ok(neu.length >= 80, String(neu.length));
  for (const [k, liste] of neu) {
    assert.equal(liste.length, 1, k);
    assert.deepEqual(pruefeSatz(liste[0]), [], k);
    // So steht der Satz im Verlauf: mit Keksen oder Weintrauben, dem Hasen als Gast und den Zahlen vier und fünf.
    const formen = Object.values(ESSEN).map((Essen) => fuelle(liste[0], { Essen, ruf: 'Hase', n: 4, m: 'fünf' }));
    assert.ok(formen.some((f) => verlauf.includes(`„${f}“`) || verlauf.includes(f)), `${k}: ${formen[0]}`);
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
    assert.ok(b.gesprochen.every((g) => !g.text.includes('Mia')), ort);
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
    assert.deepEqual(stand.welt.picknick.fassungen, f);
    davor = f;
    essen.push(lage.pk.essen);
  }
  for (let i = 2; i < essen.length; i += 1) assert.ok(!(essen[i] === essen[i - 1] && essen[i] === essen[i - 2]), `dreimal ${essen[i]}`);
  // Jede Fassung kommt vor. Von „Einigen“ gibt es ohne Mathe nur A (alle gleich viele) und D (ein Rest).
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

test('Die Eule verteilt reihum: Jeder bekommt gleich viele, der Rest bleibt auf dem Tablett und kommt in die Dose', async () => {
  for (let saat = 1; saat <= 30; saat += 1) {
    const { b, lage } = await besuch({ saat, gaeste: saat % 2 ? ['baer'] : [] });
    const { menge, da } = lage.pk, je = Math.min(10, Math.floor(menge / da.length)), rest = menge - je * da.length;
    const aufTeller = (wer) => b.rufe('lege').filter((a) => String(a[1]).startsWith(`teller:${wer}:`)).length;
    for (const wer of da) assert.equal(aufTeller(wer), je, `Saat ${saat} ${wer}`);
    assert.equal(b.rufe('packe').filter((a) => a[1] === 'dose').length, rest, `Saat ${saat}`);
    assert.equal(b.rufe('packe').filter((a) => String(a[1]).startsWith('mund:')).length, je * da.length);
    const satz = b.gesprochen.map((g) => g.text);
    if (lage.pk.fassung.einigen === 'D') assert.ok(rest > 0 && satz.includes('Den Rest nehmen wir mit.'));
    else assert.ok(satz.some((t) => /^Jetzt hat jeder \p{L}+\.$/u.test(t)));
  }
});

test('„Einigen“ passt zur Verteilung: gleich viele, einer hat weniger, ein Rest', () => {
  const lage = (spieler, gast, tablett, gestern = false) => ({ pk: { gast: 'hase', gestern, da: ['hase', S, 'eule'], auf: { [S]: Array(spieler).fill(1), hase: Array(gast).fill(1), eule: Array(spieler).fill(1), tablett: Array(tablett).fill(1) } } });
  assert.deepEqual(einigenErlaubt(lage(4, 4, 0)), ['A']);
  assert.deepEqual(einigenErlaubt(lage(4, 4, 2)), ['A', 'D']);
  assert.deepEqual(einigenErlaubt(lage(5, 4, 0)), ['B']);
  assert.deepEqual(einigenErlaubt(lage(5, 4, 1, true)), ['B', 'C', 'D']);
});

test('Die Handgriffe des Spielers: Decke, Rucksack, Teller, Einpacken und Tücher. Tut er nichts, geht es von allein weiter', async () => {
  // Tippt und zieht das Kind immer, wandern alle Tücher durch seine Hand in den Mülleimer.
  const immer = Array.from({ length: 40 }, () => (m, a) => (m === 'ziehe' ? { ding: a[0][0], ziel: 'muell', ort: null } : a[0][0]));
  let gezogen = 0;
  for (let saat = 1; saat <= 30; saat += 1) {
    const { b, lage } = await besuch({ saat, antworten: immer });
    const f = lage.pk.fassung, tippe = b.rufe('tippe'), ziehe = b.rufe('ziehe');
    // Wartezeit je Handgriff: fünf Sekunden.
    for (const a of [...tippe, ...ziehe]) assert.equal(a.at(-1).ms, 5000);
    const ziele = tippe.map((a) => a[0][0]);
    assert.equal(ziele.includes('ecke:0'), f.decke === 'A', `Saat ${saat}`);
    assert.equal(ziele.some((z) => z?.art === 'rolle' || z?.art === 'decke' || z?.art === 'deckeknick'), f.decke === 'C', `Saat ${saat}`);
    assert.ok(ziele.includes(`rucksack:${S}`) && ziele.includes(`teller:${S}`), `Saat ${saat}`);
    assert.equal(ziele.filter((z) => z?.art === 'teller10' || z?.art === 'becher' || z?.art === 'bechervoll').length, 2, 'Teller und Becher einpacken');
    // In Fassung C trägt die Figur die Tücher von sich aus weg, sonst zieht das Kind.
    assert.equal(ziehe.length, f.tuecher === 'C' ? 0 : 3, `Saat ${saat}`);
    if (ziehe.length) {
      gezogen += 1;
      assert.ok(ziehe.every((a) => a[1][0] === 'muell'));
      assert.equal(b.rufe('geheZu').some((a) => a[1] === 'an:muell'), false, 'niemand trägt sie mehr');
      assert.equal(b.gesprochen.some((g) => g.text === 'Ich bringe sie zum Mülleimer.'), false);
      if (f.tuecher === 'A') assert.equal(b.gesprochen.filter((g) => g.text === 'Danke.').length, 1);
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

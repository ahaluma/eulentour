// Der Stoff der ersten Klasse, Teil Alltag (docs/faehigkeiten.md, Abschnitt E): Geld (E10), Uhr (E11),
// Strichliste (E12) und sicher, möglich, unmöglich (E13). Wie in erstklasse.js spielt eine Station eine Szene
// nur, wenn die Auswahl der Welt dem Spieler den Schritt heute gibt. Diese Datei fasst kein DOM an.
import { Z, sagt, nickt, alleSchauen, schautAuf, frage, gastOder } from './teich/szene.js';
import { dreiKarten } from './picknick/gespraech.js';
import { rolle, wertung, behauptung } from './erstklasse.js';
import { ziehe } from './erstklasse-raum.js';

const zw = (n) => Z(n).toLowerCase();
const weg = (k, dinge, wohin, ms = 600) => Promise.all(dinge.map((d, i) => k.b.packe(d, wohin, { ms: ms + 50 * i })));
const ziel = (ort, wert) => ({ ort, wert });
const neben = (o, n, dx) => Array.from({ length: n }, (_, i) => ({ x: o.x + (i - (n - 1) / 2) * dx, y: o.y }));

// ---------- E10: Geld. Münzen zu einem und zwei Euro, ein Schein zu fünf.

// Münzen, die zusammen n Euro sind, höchstens fünf Stück, größte zuerst. Rein bis auf den Zufall.
export function muenzen(n, zufall, hoechstens = 5) {
  const aus = [];
  let rest = n;
  if (rest >= 5 && (rest >= 2 * hoechstens - 1 || zufall() < 0.6)) { aus.push(5); rest -= 5; }
  while (rest > 0) {
    const zwei = rest >= 2 && (aus.length + rest >= hoechstens || zufall() < 0.6);
    aus.push(zwei ? 2 : 1);
    rest -= zwei ? 2 : 1;
  }
  return aus;
}
const summe = (liste) => liste.reduce((a, b) => a + b, 0);

// g: { e10, ort: Mitte der Münzen, orte: drei Plätze für Häufchen, wer: wer verkauft, kasse: wohin das Geld geht,
//      vor: Satz davor, ware: { Was } }
export async function geld(k, g) {
  const p = rolle(k, g.e10);
  if (!p) return false;
  if (g.vor) await sagt(k, 'eule', g.vor);
  await GELD[p](k, g);
  await schautAuf(k);
  return true;
}

async function lege(k, werte, o, dx = 60, s = 1.4) {
  const dinge = [];
  for (const [i, w] of werte.entries()) dinge.push(await k.b.hole('geld', neben(o, werte.length, dx * (w === 5 ? 1.2 : 1))[i], { i: w, s }));
  return dinge;
}
// Zählt die Münzen der Reihe nach zusammen: „zwei, drei, vier“.
async function zaehleGeld(k, dinge, werte) {
  let s = 0;
  for (const [i, d] of dinge.entries()) { s += werte[i]; await k.b.zeigeTipp(d, 300); await sagt(k, 'eule', 'ek.zahl', { Z: Z(s) }); }
}

const GELD = {
  // Wie viel Geld ist das?
  async Er(k, g) {
    const n = 3 + Math.floor(k.zufall() * 8), werte = muenzen(n, k.zufall), dinge = await lege(k, werte, g.ort);
    await alleSchauen(k, dinge[0]);
    const sind = () => sagt(k, 'eule', 'ek.geld.sind', { a: zw(n) });
    await frage(k, {
      fragt: 'eule', satz: 'ek.geld.wieviel', antwort: { art: 'karten', karten: dreiKarten(n, k.zufall, { min: 1, max: 12 }), richtig: n, zaehlen: dinge, sagt: (x) => (x === 1 ? ['antwort.zahl'] : ['ek.geld.sind', { a: zw(x) }]) },
      zaehlt: wertung(k, g.e10, 'Er', n), passt: () => nickt(k), zeige: async () => { await zaehleGeld(k, dinge, werte); await sind(); },
    });
    await weg(k, dinge, g.kasse ?? g.ort);
  },
  // Es kostet n Euro. Welches Häufchen passt genau?
  async Vo(k, g) {
    const n = 3 + Math.floor(k.zufall() * 5), betraege = ziehe([n, n - 1, n + 1], 3, k.zufall), haufen = [], werte = [];
    // Je Häufchen höchstens vier Stück, damit drei nebeneinander passen.
    await sagt(k, g.wer ?? 'eule', 'ek.geld.kostet', { ...g.ware, a: zw(n) });
    for (const [j, b] of betraege.entries()) { werte.push(muenzen(b, k.zufall, 4)); haufen.push(await lege(k, werte[j], g.orte[j], 44, 1.2)); }
    await alleSchauen(k, haufen[1][0]);
    const j = betraege.indexOf(n);
    const passt = async () => { await zaehleGeld(k, haufen[j], werte[j]); await sagt(k, 'eule', 'ek.geld.genau', { a: zw(n) }); };
    await frage(k, {
      fragt: 'eule', satz: 'ek.geld.welche', antwort: { art: 'tippen', ziele: g.orte.map((o, i) => ziel({ ...o, rx: 100, ry: 40 }, i)), richtig: j },
      zaehlt: wertung(k, g.e10, 'Vo', n), passt, zeige: passt,
    });
    await weg(k, haufen.flat(), g.kasse ?? g.ort);
  },
  // Jemand legt Geld hin und sagt, wie viel es ist.
  async Pr(k, g) {
    const n = 3 + Math.floor(k.zufall() * 8), werte = muenzen(n, k.zufall), m = behauptung(n, k.zufall, { min: 2, max: 12 });
    const wer = gastOder(k), dinge = await lege(k, werte, g.ort);
    await alleSchauen(k, dinge[0]);
    await sagt(k, wer, 'ek.geld.sind', { a: zw(m) });
    const zeig = async () => { await zaehleGeld(k, dinge, werte); await sagt(k, 'eule', 'ek.geld.sind', { a: zw(n) }); };
    await frage(k, { fragt: 'eule', satz: 'ek.stimmt', antwort: { art: 'daumen', richtig: m === n }, zaehlt: wertung(k, g.e10, 'Pr', n), passt: m === n ? null : zeig, zeige: zeig });
    await weg(k, dinge, g.kasse ?? g.ort);
  },
};

// ---------- E11: Die Uhr. Volle Stunden von zwei bis zwölf.

const STUNDEN = { 1: 'eine Stunde', 2: 'zwei Stunden' };
// u: { e11, ort: die Uhr an der Wand, dauer: Satz für das Warten }
export async function uhr(k, u) {
  const p = rolle(k, u.e11);
  if (!p) return false;
  const h = 2 + Math.floor(k.zufall() * (p === 'Vo' ? 9 : 11)), d = h <= 10 && k.zufall() < 0.5 ? 2 : 1;
  const ding = await k.b.hole('uhr', u.ort, { i: h, s: u.s ?? 1.2 });
  await alleSchauen(k, ding);
  const ist = (x) => sagt(k, 'eule', 'ek.uhr.ist', { A: Z(x) });
  if (p === 'Er') {
    await frage(k, { fragt: 'eule', satz: 'ek.uhr.wieviel', antwort: { art: 'karten', karten: dreiKarten(h, k.zufall, { min: 2, max: 12 }), richtig: h, sagt: (x) => ['ek.uhr.ist', { A: Z(x) }] }, zaehlt: wertung(k, u.e11, 'Er', h), passt: () => nickt(k), zeige: async () => { await k.b.zeigeTipp(ding, 600); await ist(h); } });
  } else if (p === 'Vo') {
    await ist(h);
    await sagt(k, 'eule', u.dauer, { b: STUNDEN[d] });
    const spaeter = async () => { await k.b.wandle(ding, 'uhr', { i: h + d }); await ist(h + d); };
    await frage(k, { fragt: 'eule', satz: 'ek.uhr.dann', antwort: { art: 'karten', karten: dreiKarten(h + d, k.zufall, { min: 2, max: 12 }), richtig: h + d }, zaehlt: wertung(k, u.e11, 'Vo', h + d), passt: spaeter, zeige: spaeter });
  } else {
    const m = behauptung(h, k.zufall, { min: 2, max: 12 });
    await sagt(k, gastOder(k), 'ek.uhr.ist', { A: Z(m) });
    await frage(k, { fragt: 'eule', satz: 'ek.stimmt', antwort: { art: 'daumen', richtig: m === h }, zaehlt: wertung(k, u.e11, 'Pr', h), passt: m === h ? null : () => ist(h), zeige: () => ist(h) });
  }
  await schautAuf(k);
  return true;
}

// ---------- E12: Strichliste. Für jedes Ding ein Strich, der fünfte quer.

// Wie die Eule eine Strichliste vorliest: „fünf, zehn, elf, zwölf“. Rein.
export function liesStriche(n) {
  const aus = [];
  for (let b = 5; b <= n; b += 5) aus.push(b);
  for (let x = aus.at(-1) ?? 0; x < n;) aus.push((x += 1));
  return aus;
}

// s: { e12, ort: die Tafel, farbe, dazu: Satz, wenn noch welche kommen, vor: Satz davor }
export async function striche(k, s) {
  const p = rolle(k, s.e12);
  if (!p) return false;
  const n = 6 + Math.floor(k.zufall() * 8), f = s.farbe ?? 0;
  if (s.vor) await sagt(k, 'eule', s.vor);
  const tafel = await k.b.hole('strichliste', s.ort, { i: f * 100 + n, s: 1.5 });
  await alleSchauen(k, tafel);
  const lies = async (x) => { await k.b.zeigeTipp(tafel, 400); for (const y of liesStriche(x)) await sagt(k, 'eule', 'ek.zahl', { Z: Z(y) }); };
  const sind = (x) => sagt(k, 'eule', 'ek.striche.sind', { a: zw(x) });
  if (p === 'Er') {
    await frage(k, { fragt: 'eule', satz: 'ek.striche.wieviel', antwort: { art: 'karten', karten: dreiKarten(n, k.zufall, { min: 4, max: 20 }), richtig: n, sagt: (x) => ['ek.striche.sind', { a: zw(x) }] }, zaehlt: wertung(k, s.e12, 'Er', n), passt: () => nickt(k), zeige: async () => { await lies(n); await sind(n); } });
  } else if (p === 'Vo') {
    const d = 2 + Math.floor(k.zufall() * 2);
    await sind(n);
    await sagt(k, 'eule', s.dazu, { a: zw(d) });
    const dazu = async () => { await k.b.wandle(tafel, 'strichliste', { i: f * 100 + n + d }); await lies(n + d); await sind(n + d); };
    await frage(k, { fragt: 'eule', satz: 'ek.striche.dann', antwort: { art: 'karten', karten: dreiKarten(n + d, k.zufall, { min: 4, max: 20 }), richtig: n + d }, zaehlt: wertung(k, s.e12, 'Vo', n + d), passt: dazu, zeige: dazu });
  } else {
    const m = behauptung(n, k.zufall, { min: 4, max: 20 });
    await sagt(k, gastOder(k), 'ek.striche.sind', { a: zw(m) });
    const zeig = async () => { await lies(n); await sind(n); };
    await frage(k, { fragt: 'eule', satz: 'ek.stimmt', antwort: { art: 'daumen', richtig: m === n }, zaehlt: wertung(k, s.e12, 'Pr', n), passt: m === n ? null : zeig, zeige: zeig });
  }
  await weg(k, [tafel], s.ort, 300);
  await schautAuf(k);
  return true;
}

// ---------- E13: sicher, möglich, unmöglich. Kugeln in einem Glas.

const FARBE = { 1: ['rote', 'Rot'], 2: ['blaue', 'Blau'], 3: ['gelbe', 'Gelb'], 4: ['grüne', 'Grün'] };
const glasNr = (liste) => Number(liste.join(''));
// Ein Glas aus sechs Kugeln: nur eine Farbe, oder zwei gemischt. Rein bis auf den Zufall.
export function fuelle(farben, zufall) {
  const [a, b] = farben;
  if (b == null) return Array(6).fill(a);
  const n = 2 + Math.floor(zufall() * 3);
  return ziehe([...Array(n).fill(a), ...Array(6 - n).fill(b)], 6, zufall);
}

// z: { e13, ort: das Glas, orte: drei Plätze für Gläser, vor }
export async function glas(k, z) {
  const p = rolle(k, z.e13);
  if (!p) return false;
  if (z.vor) await sagt(k, 'eule', z.vor);
  await GLAS[p](k, z);
  await schautAuf(k);
  return true;
}

// Die Eule zieht eine Kugel aus dem Glas und zeigt sie.
async function zieheKugel(k, z, inhalt) {
  const c = inhalt[Math.floor(k.zufall() * inhalt.length)], m = await k.b.hole('murmel', z.ort, { i: c, s: 1.6 });
  await k.b.schiebe(m, { x: z.ort.x, y: z.ort.y - 80 }, { ms: 500 });
  await sagt(k, 'eule', 'ek.glas.kam', { a: FARBE[c][0] });
  return m;
}

const GLAS = {
  // Drei Gläser. Aus welchem kommt sicher eine rote?
  async Er(k, z) {
    const [c, d, e] = ziehe([1, 2, 3, 4], 3, k.zufall), inhalte = ziehe([[c], [c, d], [d, e]], 3, k.zufall).map((f) => fuelle(f, k.zufall));
    const glaeser = [];
    for (const [j, inh] of inhalte.entries()) glaeser.push(await k.b.hole('glas', z.orte[j], { i: glasNr(inh), s: 1.6 }));
    await alleSchauen(k, glaeser[1]);
    const j = inhalte.findIndex((inh) => inh.every((x) => x === c));
    const zeig = async () => { await k.b.zeigeTipp(glaeser[j], 700); await sagt(k, 'eule', 'ek.glas.nur', { a: FARBE[c][0] }); };
    await frage(k, { fragt: 'eule', satz: 'ek.glas.sicher', mit: { a: FARBE[c][0] }, antwort: { art: 'tippen', ziele: glaeser.map((d2, i) => ziel(d2, i)), richtig: j }, zaehlt: wertung(k, z.e13, 'Er', 3), passt: zeig, zeige: zeig });
    await weg(k, glaeser, z.ort);
  },
  // Ein Glas. Kann eine blaue herauskommen?
  async Vo(k, z) {
    const [c, d, e] = ziehe([1, 2, 3, 4], 3, k.zufall), inhalt = fuelle(k.zufall() < 0.5 ? [c] : [c, d], k.zufall), frag = k.zufall() < 0.5 ? c : e;
    const g = await k.b.hole('glas', z.ort, { i: glasNr(inhalt), s: 1.6 });
    await alleSchauen(k, g);
    await sagt(k, 'eule', 'ek.glas.ziehe');
    const kann = inhalt.includes(frag);
    const zeig = async () => {
      const m = await zieheKugel(k, z, inhalt);
      await sagt(k, 'eule', kann ? 'ek.glas.kann' : 'ek.glas.keine', { a: FARBE[frag][0] });
      await weg(k, [m], z.ort, 300);
    };
    await frage(k, { fragt: 'eule', satz: 'ek.glas.kannKommen', mit: { a: FARBE[frag][0] }, antwort: { art: 'daumen', richtig: kann }, zaehlt: wertung(k, z.e13, 'Vo', 3), passt: zeig, zeige: zeig });
    await weg(k, [g], z.ort);
  },
  // Jemand sagt: Gleich kommt sicher eine gelbe.
  async Pr(k, z) {
    const [c, d] = ziehe([1, 2, 3, 4], 2, k.zufall), sicher = k.zufall() < 0.5, inhalt = fuelle(sicher ? [c] : [c, d], k.zufall);
    const g = await k.b.hole('glas', z.ort, { i: glasNr(inhalt), s: 1.6 });
    await alleSchauen(k, g);
    await sagt(k, gastOder(k), 'ek.glas.bestimmt', { a: FARBE[c][0] });
    const zeig = () => sagt(k, 'eule', sicher ? 'ek.glas.nur' : 'ek.glas.auch', { a: FARBE[c][0], b: FARBE[d][0] });
    await frage(k, { fragt: 'eule', satz: 'ek.stimmt', antwort: { art: 'daumen', richtig: sicher }, zaehlt: wertung(k, z.e13, 'Pr', 3), passt: zeig, zeige: zeig });
    await weg(k, [g], z.ort);
  },
};

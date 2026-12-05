// T2 „Über den Graben“ nach dem freigegebenen Verlauf (docs/stationen.md): ankommen, die
// Bretter nach der Länge legen, eines hinüberlegen, hinübergehen und drüben weitergehen.
//
// Anlass: Der Weg endet am Graben, drüben geht er weiter. Anfangszustand: Drei Bretter liegen auf dem Stapel;
// alle warten rechts außerhalb des Bildes. Endzustand: Das längste Brett liegt über dem Graben, die anderen
// liegen auf der Wiese, alle sind drüben nach links aus dem Bild gegangen.
import { teichstelle } from '../../quer/kulissen/teich.js';
import { inhalt } from '../../../inhalt/index.js';
import { werteAntwort } from '../picknick/teile/fragen.js';
import { dreiKarten } from '../picknick/gespraech.js';
import saetze from './saetze.js';
import { zahlenreihe } from '../erstklasse.js';
import { kaefer } from '../erstklasse-raum.js';
import { S, Z, neueLage, sagt, nickt, gastOder, alleSchauen, schautAuf, zaehle, zaehltFuer, frage, fragtSpieler, prueft, alleGehen, teil } from './szene.js';

export const VORHABEN = inhalt.vorhaben.T2;
export const SKRIPT = { id: 'T2', ersetzt: [], lagen: {}, saetze: {} };
export const FASSUNGEN = { graben: 'AB', drueben: 'AB' };
export const ORDNEN_MS = 15000;
// So viele Schritte braucht jede Figur über das Brett.
const SCHRITTE = { hase: 5, baer: 3, igel: 5, fuchs: 4 };
const LANG = 2;
// Erste Klasse: Drüben liegen Steine mit den Zahlen elf bis zwanzig, in zwei Reihen zu fünf.
// Erste Klasse (E9): Ein Käfer krabbelt über drei mal drei Steine auf der Wiese jenseits des Grabens.
const KAEFER = { e9: 'T2.kaefer', art: 'zahlstein', s: 1, feld: (c, r) => ({ x: (14.9 + 1.2 * c) * 60, y: (5.45 - 1.15 * r) * 60 }), weg: { x: 22 * 60, y: -1.5 * 60 }, vor: 'ek.weg.steine' };
const steinOrt = (n) => ({ x: (1.0 + ((n - 11) % 5) * 1.15) * 60, y: (n <= 15 ? 3.2 : 4.3) * 60 });

// ---------- Teil 1: Ankommen am Graben

async function ankommen(k, lage) {
  const { b } = k, t = lage.t, f = t.fassung.graben;
  await alleGehen(k, (w, i) => `ufer:${i}`);
  if (t.merk.graben) {
    await alleSchauen(k, 'stapel:1');
    await sagt(k, 'G', 'graben.wieder', {}, 'S');
  }
  await alleSchauen(k, 'drueben:1');
  if (f === 'A') {
    await sagt(k, S, 'graben.A1');
    await sagt(k, 'G', 'graben.A2', {}, null);
    await b.schaue('eule', 'graben');
    await sagt(k, 'eule', 'graben.A3');
    await b.schaue('eule', 'stapel:1');
    await sagt(k, 'eule', 'graben.A4');
  } else {
    await sagt(k, 'G', 'graben.B1', {}, 'S');
    await sagt(k, 'eule', 'graben.B2');
    await b.schaue(S, 'stapel:1');
    await sagt(k, S, 'graben.B3');
  }
  await schautAuf(k);
}

// ---------- Teil 2: Die Bretter ordnen

// Legt ein Brett in eine Reihe. Alle beginnen an derselben Linie.
async function inReihe(b, t, j, i) {
  t.reihen = t.reihen.map((x) => (x === j ? null : x));
  t.reihen[i] = j;
  await b.lege(t.bretter[j], `lage:${i}:${j}`);
}
const geordnet = (r) => r.every((x) => x != null) && (r.every((x, i) => !i || x > r[i - 1]) || r.every((x, i) => !i || x < r[i - 1]));

async function ordnen(k, lage) {
  const { b } = k, t = lage.t;
  // Eule und Gast tragen die Bretter einzeln vom Stapel auf die Wiese. Dort liegen sie durcheinander.
  for (const [i, j] of t.wirr.entries()) {
    const wer = i % 2 && t.gast ? t.gast : 'eule';
    await b.trage(wer, t.bretter[j], 'an:wiese');
    await b.lege(t.bretter[j], `wirr:${i}`);
  }
  if (t.gast) await b.geheZu(t.gast, 'ufer:2');
  await alleSchauen(k, 'wirr:1');
  await sagt(k, 'eule', 'ordnen.sehen');
  const eulelegt = async () => {
    const saetze = ['ordnen.kurz', 'ordnen.dann', 'ordnen.lang'];
    for (let j = 0; j < 3; j += 1) {
      if (t.reihen[j] !== j) await inReihe(b, t, j, j);
      await sagt(k, 'eule', saetze[j]);
    }
  };
  if (!fragtSpieler(k, 'T2.ordnen')) return eulelegt();
  await b.schaue('eule', S);
  await sagt(k, 'eule', 'ordnen.frage');
  t.gefragt += 1;
  await alleSchauen(k, S, 'eule');
  let selbst = true;
  for (let zuege = 0; zuege < 20 && t.reihen.some((x) => x == null); zuege += 1) {
    const frei = [0, 1, 2].filter((i) => t.reihen[i] == null), offen = [0, 1, 2].filter((j) => !t.reihen.includes(j));
    const w = await b.ziehe(offen.map((j) => t.bretter[j]), frei.map((i) => `reihe:${i}`), { ms: ORDNEN_MS });
    if (w?.daneben || w?.figur) continue;
    if (w == null) { selbst = false; break; }
    await inReihe(b, t, t.bretter.indexOf(w.ding), Number(String(w.ziel).split(':')[1]));
  }
  await b.raeumeAntworten();
  await schautAuf(k);
  const passt = selbst && geordnet(t.reihen);
  if (selbst) werteAntwort(k, zaehltFuer(k, 'T2.ordnen', 3), passt);
  if (passt) return sagt(k, 'G', 'ordnen.gut');
  return eulelegt();
}

// ---------- Teil 3: Welches Brett reicht hinüber?

// Das Brett wird wirklich ausprobiert: Die Eule trägt es zum Graben und schiebt es hinüber.
async function probiere(k, t, j) {
  const { b } = k, brett = t.bretter[j];
  await b.trage('eule', brett, 'an:graben');
  await b.lege(brett, `ueber:${j}`);
  await alleSchauen(k, 'graben');
  if (j === LANG) {
    t.bruecke = true;
    return sagt(k, 'eule', 'brett.liegt');
  }
  await sagt(k, 'G', 'brett.zuKurz', {}, 'S');
  await b.lege(brett, `lage:${t.reihen.indexOf(j)}:${j}`);
  await sagt(k, 'eule', 'brett.laenger');
  return probiere(k, t, LANG);
}

async function brett(k, lage) {
  const { b } = k, t = lage.t, rolle = t.kind.get('T2.stock'), p = rolle?.perspektive;
  const zaehlt = (ps) => zaehltFuer(k, 'T2.stock', 3, ([, q]) => ps.includes(q));
  const nimmLaengstes = async () => { await sagt(k, 'eule', 'brett.laengste'); await probiere(k, t, LANG); };
  let wahl = null;
  if (t.gast && p === 'Vo') {
    // Vorhersage: Der Gast zeigt auf ein Brett. Reicht es?
    wahl = k.zufall() < 0.5 ? LANG : Math.floor(k.zufall() * 2);
    await b.zeigeTipp(t.bretter[wahl], 700);
    await sagt(k, t.gast, 'brett.nehme');
    await frage(k, { fragt: 'eule', satz: 'brett.reicht', antwort: { art: 'daumen', richtig: wahl === LANG }, zaehlt: zaehlt(['Vo']) });
  } else if (t.gast && p === 'Pr') {
    wahl = 0;
    await b.schaue(t.gast, t.bretter[0]);
    await sagt(k, t.gast, 'brett.kurze');
    await frage(k, { fragt: 'eule', satz: 'brett.stimmt', antwort: { art: 'daumen', richtig: false }, zaehlt: zaehlt(['Pr']) });
    await sagt(k, prueft(k), 'brett.probieren');
  } else {
    const r = await frage(k, { fragt: 'eule', satz: 'brett.welches', antwort: { art: 'tippen', ziele: t.bretter, richtig: t.bretter[LANG] }, zaehlt: zaehlt(['Ma', 'Er']) });
    if (r.wahl == null) return nimmLaengstes();
    wahl = t.bretter.indexOf(r.wahl);
  }
  await probiere(k, t, wahl);
  await schautAuf(k);
}

// ---------- Teil 4: Hinübergehen. Jeder Schritt hinterlässt eine nasse Fußspur auf dem Brett.

async function hinueber(k, lage) {
  const { b } = k, t = lage.t, erster = t.gast ?? S, n = SCHRITTE[erster] ?? 4;
  await b.fliegeZu('eule', 'drueben:2');
  if (t.gast) await sagt(k, t.gast, 'hinueber.vor');
  else await sagt(k, S, 'hinueber.komme');
  for (let i = 0; i < n; i += 1) {
    await b.geheZu(erster, `spur:${i}:${n}`);
    t.spuren.push(await b.hole('spur', `spur:${i}:${n}`));
  }
  await b.geheZu(erster, t.gast ? 'drueben:1' : 'drueben:0');
  const waren = () => sagt(k, 'eule', 'hinueber.waren', { Z: Z(n) });
  if (fragtSpieler(k, 'T2.schritte') || t.gefragt < 2) {
    await frage(k, {
      fragt: 'eule', satz: 'hinueber.schritte', antwort: { art: 'karten', karten: dreiKarten(n, k.zufall, { min: 2, max: 7 }), richtig: n, zaehlen: [...t.spuren], sagt: 'hinueber.waren' }, zaehlt: zaehltFuer(k, 'T2.schritte', n),
      passt: () => nickt(k), zeige: async () => { await sagt(k, 'eule', 'hinueber.zaehle'); await zaehle(k, 'eule', t.spuren); await waren(); },
    });
  } else await waren();
  if (t.gast) {
    await sagt(k, S, 'hinueber.komme');
    await b.geheZu(S, 'drueben:0');
  }
  t.drueben = true;
}

// ---------- Teil 5: Drüben weitergehen. Das Brett bleibt als Brücke liegen.

async function drueben(k, lage) {
  const { b } = k, t = lage.t, f = t.fassung.drueben;
  if (f === 'A') {
    await sagt(k, S, 'drueben.A1');
    await sagt(k, 'G', 'drueben.A2', {}, null);
    await sagt(k, 'eule', 'drueben.A3');
  } else {
    await sagt(k, 'G', 'drueben.B1');
    await b.schaue(S, 'graben');
    await sagt(k, S, 'drueben.B2');
    await b.geste('eule', 'nicken');
    await sagt(k, 'eule', 'drueben.B3');
  }
  await zahlenreihe(k, { e3: 'T2.zahlen', e4: 'T2.zweier', art: 'zahlstein', ort: steinOrt, satz: 'ek.reihe.graben', zurueck: 'drueben:2' });
  await kaefer(k, KAEFER);
  await alleGehen(k, 'links');
  t.da = [];
  t.merk.graben = true;
}

export default {
  platz: 'teich',
  saetze,

  anfang(lage, besuch) {
    lage.gaeste = lage.gaeste.slice(0, 1);
    const t = lage.t = neueLage(lage, besuch, FASSUNGEN), zufall = besuch.zufall;
    // In dieser Reihenfolge liegen die Bretter durcheinander auf der Wiese: nie schon geordnet.
    const wirr = [[1, 2, 0], [2, 0, 1], [1, 0, 2], [0, 2, 1]];
    Object.assign(t, { bretter: [], wirr: wirr[Math.floor(zufall() * wirr.length)], reihen: [null, null, null], spuren: [], bruecke: false, drueben: false });
  },

  async aufbau(b, lage) {
    const t = lage.t;
    await b.zeigeStation(teichstelle(t.gast, 'graben'));
    await b.setzeFigur('eule', 'eule', { draussen: 'rechts' });
    await b.setzeFigur(S, 'spieler', { draussen: 'rechts' });
    if (t.gast) await b.setzeFigur(t.gast, 0, { draussen: 'rechts' });
    for (let j = 0; j < 3; j += 1) t.bretter.push(await b.hole('brett', `stapel:${2 - j}`, { i: j }));
  },

  teile: [teil('ankommen', ankommen), teil('ordnen', ordnen), teil('brett', brett), teil('hinueber', hinueber), teil('drueben', drueben)],

  ende(lage) {
    const t = lage.t;
    if (!t.bruecke || !t.drueben) throw new Error('Am Ende liegt kein Brett über dem Graben, oder nicht alle sind drüben.');
    if (t.da.length) throw new Error(`Am Ende sind noch am Graben: ${t.da.join(', ')}`);
  },
};

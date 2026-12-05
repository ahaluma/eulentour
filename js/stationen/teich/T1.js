// T1 „Enten füttern“ nach dem freigegebenen Verlauf (docs/stationen.md): ein durchgehender
// Besuch aus sieben Teilen in fester Reihenfolge. Mathe steckt in Teil 2 (erste Frage), Teil 3 und 4 (reicht
// das Brot) und Teil 5 (Ereignisse auf dem Wasser, js/stationen/teich/ereignisse.js).
//
// Anlass: Eule, Spieler und höchstens ein Gast füttern die Enten. Anfangszustand: Die Enten schwimmen weit
// draußen; alle warten rechts außerhalb des Bildes, die Eule mit dem Korb. Endzustand: Die Enten schwimmen
// wieder draußen, das Brotbrett und die Tüte sind weg, niemand ist mehr da.
import { teichstelle } from '../../quer/kulissen/teich.js';
import { daumenBild } from '../../quer/dinge.js';
import { inhalt } from '../../../inhalt/index.js';
import { dreiKarten } from '../picknick/gespraech.js';
import saetze from './saetze.js';
import { zweiSeiten } from '../erstklasse.js';
import { falter } from '../erstklasse-raum.js';
import { striche } from '../erstklasse-alltag.js';
import { S, Z, aus, neueLage, sagt, nickt, gastOder, alleSchauen, schautAuf, zaehle, zaehltFuer, frage, fragtSpieler, prueft, gleichzeitig, alleGehen, teil } from './szene.js';
import { reihe, brote, legeBrot, fuettere, hungrig } from './enten.js';
import { zuschauen, waehleEreignisse } from './ereignisse.js';

export const VORHABEN = inhalt.vorhaben.T1;
export const SKRIPT = { id: 'T1', ersetzt: [], lagen: {}, saetze: {} };
export const FASSUNGEN = { ankommen: 'ABC', erste: 'ABC', weg: 'AB', weiter: 'ABC' };
// So lange wartet das Füttern auf den nächsten Zug, bevor die Eule hilft.
export const FUETTERN_MS = 15000, HELFEN_MS = 4000;
// Wie viele Enten kommen, je nach Zahlenraum des Spielers.
const ENTEN = { 3: [2, 3], 5: [3, 5], 10: [5, 8], 20: [6, 9] };

// ---------- Teil 1: Ankommen, die Enten kommen

async function ankommen(k, lage) {
  const { b } = k, t = lage.t, f = t.fassung.ankommen, G = gastOder(k, f === 'A' ? S : 'eule');
  await alleGehen(k, (w, i) => `ufer:${i}`);
  const tuete = async () => {
    await b.lege(t.korb, 'korb');
    t.tuete = await b.hole('tuete', 'korb');
    await b.lege(t.tuete, 'tuete');
  };
  const kommen = () => reihe(b, t, 'vorn');
  if (f === 'A') {
    await alleSchauen(k, 'ente:weit:1');
    await sagt(k, 'eule', 'ankommen.A1');
    await sagt(k, S, 'ankommen.A2');
    await tuete();
    await sagt(k, 'eule', 'ankommen.A3');
    await kommen();
    await sagt(k, G, 'ankommen.A4');
  } else if (f === 'B') {
    await b.schaue(G, 'eule');
    await sagt(k, G, 'ankommen.B1');
    await b.schaue('eule', 'ente:weit:1');
    await sagt(k, 'eule', 'ankommen.B2');
    await tuete();
    await kommen();
    await sagt(k, S, 'ankommen.B3');
  } else {
    await sagt(k, S, 'ankommen.C1');
    await b.schaue('eule', 'ente:weit:1');
    await sagt(k, 'eule', 'ankommen.C2');
    await tuete();
    await kommen();
    await sagt(k, G, 'ankommen.C3');
  }
  await schautAuf(k);
}

// ---------- Teil 2: Die erste Frage geht immer mit Namen an den Spieler.

async function erste(k, lage) {
  const t = lage.t, f = t.fassung.erste, n = t.enten.length, fragt = f === 'B' ? gastOder(k) : 'eule';
  if (f !== 'A') await sagt(k, fragt, `erste.${f}1`);
  await frage(k, {
    fragt, satz: f === 'A' ? 'erste.A1' : `erste.${f}2`, zaehlt: zaehltFuer(k, 'T1.wieviele', n),
    antwort: { art: 'karten', karten: dreiKarten(n, k.zufall, { max: 10 }), richtig: n, zaehlen: [...t.enten], sagt: ['erste.ich', 'erste.ich1'] },
    passt: () => nickt(k, t.gast && k.zufall() < 0.5 ? t.gast : fragt),
    zeige: () => zaehleEnten(k),
  });
}

// Die Eule zählt alle Enten laut.
export async function zaehleEnten(k, enten = k.lage.t.enten, am = 'zaehlen.sind') {
  await sagt(k, 'eule', 'zaehlen.ich');
  await zaehle(k, 'eule', enten);
  await sagt(k, 'eule', am, { Z: Z(enten.length), n: enten.length });
}

// ---------- Teil 3: Brot bereitlegen. So viele wie Enten, eines weniger oder eines mehr.

async function brot(k, lage) {
  const { b } = k, t = lage.t, n = t.enten.length;
  await b.fliegeZu('eule', 'an:brotbrett');
  t.brett = await b.hole('brotbrett', 'brotbrett');
  // Wie beim Picknick fährt die Ansicht an Brett und Enten heran; nach dem Füttern wieder hinaus.
  await b.ansicht('brot');
  await sagt(k, 'eule', 'brot.jede');
  // Prüfen (Z5): Die Eule sagt, wie viele sie hinlegt. Manchmal legt sie eines zu wenig oder zu viel.
  const pruefen = fragtSpieler(k, 'T1.brot') && t.kind.get('T1.brot').perspektive === 'Pr';
  if (pruefen) await sagt(k, 'eule', 'brot.lege', { Z: Z(n) });
  for (let i = 0; i < n + t.mehr; i += 1) await legeBrot(b, t);
  if (pruefen) {
    // Stimmt etwas nicht, prüft jemand nach: die Eule oder der Gast. Ihren Fehler nennt die Eule selbst.
    const zaehleBrot = async () => {
      const da = brote(t), wer = prueft(k);
      await sagt(k, wer, 'pruef.an');
      await zaehle(k, wer, da);
      await sagt(k, wer, da.length === 1 ? 'brot.sind1' : 'brot.sind', { Z: Z(da.length) });
      await sagt(k, 'eule', t.mehr ? (t.mehr < 0 ? 'brot.wenig' : 'brot.viel') : 'pruef.stimmt');
    };
    await frage(k, { fragt: 'eule', satz: 'brot.genau', mit: { n }, antwort: { art: 'daumen', richtig: t.mehr === 0 }, zaehlt: zaehltFuer(k, 'T1.brot', n, ([, q]) => q === 'Pr'), passt: () => (t.mehr ? zaehleBrot() : nickt(k)), zeige: zaehleBrot });
  } else if (fragtSpieler(k, 'T1.brot')) {
    // Niemand sagt, ob die Antwort passt: Das Füttern zeigt es.
    await frage(k, { fragt: k.zufall() < 0.5 ? 'G' : 'eule', satz: 'brot.frage', antwort: { art: 'daumen', richtig: t.mehr >= 0 }, zaehlt: zaehltFuer(k, 'T1.brot', n, ([, q]) => q !== 'Pr'), passt: () => sagt(k, 'eule', 'brot.sehen') });
  } else if (t.gast) {
    await b.schaue('eule', t.gast);
    await sagt(k, 'eule', 'brot.fragG');
    await b.denkt(t.gast, 900);
    await sagt(k, t.gast, 'brot.glaube', {}, 'E', daumenBild(true));
  }
  await b.schaue(S, 'eule');
  await sagt(k, S, 'brot.moechte');
  await b.geste('eule', 'nicken');
  await sagt(k, 'eule', 'brot.gern');
}

// ---------- Teil 4: Der Spieler füttert. Es gibt kein falsches Füttern.

// Der Spieler zieht Brotstücke zu den Enten, bis das Brett leer ist. Tut er lange nichts, wirft die Eule je
// ein Stück zu den Enten, die noch vorn warten.
async function fuettereAlle(k, t) {
  const { b } = k;
  let hilft = false;
  for (let zuege = 0; zuege < 60 && brote(t).length; zuege += 1) {
    const alleSatt = !hungrig(t).length;
    const w = await b.ziehe(brote(t), t.enten, { ms: hilft ? HELFEN_MS : FUETTERN_MS, weiter: alleSatt });
    if (w?.weiter) break;
    if (w?.daneben || w?.figur) continue;
    if (w == null) {
      if (alleSatt) break;
      if (!hilft) await sagt(k, 'eule', 'fuettern.helfe');
      hilft = true;
      for (const e of hungrig(t)) if (brote(t).length) await fuettere(b, t, brote(t).at(-1), e);
      continue;
    }
    await fuettere(b, t, w.ding, w.ziel);
  }
  await b.raeumeAntworten();
}

async function fuettern(k, lage) {
  const { b } = k, t = lage.t;
  await fuettereAlle(k, t);
  if (hungrig(t).length) {
    // Es fehlt etwas: Vorn warten noch Enten. Die Eule holt so viele Brotstücke aus der Tüte.
    const fehlt = hungrig(t), f = fehlt.length;
    await b.zeigeTipp(fehlt[0], 600);
    await sagt(k, 'eule', 'fuettern.nichts');
    const sagFehlt = () => sagt(k, 'eule', f === 1 ? 'fuettern.fehlt1' : 'fuettern.fehltN', { Z: Z(f) });
    await frage(k, {
      fragt: 'eule', satz: 'fuettern.fehlen', zaehlt: zaehltFuer(k, 'T1.fehlt', t.enten.length), folge: true,
      antwort: { art: 'karten', karten: dreiKarten(f, k.zufall, { max: Math.max(5, f + 2) }), richtig: f, zaehlen: [...fehlt], sagt: ['fuettern.fehltN', 'fuettern.fehlt1'] },
      passt: () => nickt(k), zeige: async () => { await zaehle(k, 'eule', fehlt); await sagFehlt(); },
    });
    await sagt(k, 'eule', 'fuettern.hole');
    t.geholt = true;
    for (let i = 0; i < f; i += 1) await legeBrot(b, t);
    await fuettereAlle(k, t);
    // Wartet danach immer noch eine Ente, füttert die Eule sie selbst aus der Tüte.
    if (hungrig(t).length) await sagt(k, 'eule', 'fuettern.helfe');
    for (const e of hungrig(t)) await fuettere(b, t, await legeBrot(b, t), e);
  }
  const rest = brote(t);
  if (rest.length) {
    await b.schaue(S, 'brotbrett');
    await sagt(k, S, rest.length === 1 ? 'fuettern.uebrig1' : 'fuettern.uebrigN');
    await sagt(k, 'eule', 'fuettern.aufheben');
    await gleichzeitig(k, rest, (d) => b.packe(d, 'tuete'));
    t.brot.fill(null);
    t.rest = true;
  } else if (!t.geholt) {
    await sagt(k, 'G', 'fuettern.jede', {}, S);
    await b.geste('eule', 'nicken');
    await sagt(k, 'eule', 'fuettern.gereicht');
  }
  await b.ansicht('weit');
  await schautAuf(k);
}

// ---------- Teil 6: Die Enten schwimmen weg, die Tüte wird weggeräumt.

async function weg(k, lage) {
  const { b } = k, t = lage.t, f = t.fassung.weg;
  if (f === 'A') {
    await sagt(k, 'eule', t.rest ? 'weg.A1rest' : 'weg.A1');
    await sagt(k, 'G', 'weg.A2', {}, null);
    await reihe(b, t, 'weit');
    await b.geste(S, 'winken');
    await sagt(k, S, 'weg.A3');
  } else {
    await reihe(b, t, 'weit');
    await sagt(k, S, 'weg.B1');
    await sagt(k, 'eule', t.rest ? 'weg.B2rest' : 'weg.B2');
    if (t.gast) await b.geste(t.gast, 'winken');
    await sagt(k, 'G', 'weg.B3', {}, null);
  }
  // Das Brotbrett kommt in den Korb. Die leere Tüte kommt in den Mülleimer, eine mit Rest in den Korb.
  await b.packe(t.brett, 'korb');
  t.brett = null;
  if (t.rest) await b.packe(t.tuete, 'korb');
  else {
    await b.wandle(t.tuete, 'tueteleer');
    await b.trage('eule', t.tuete, 'an:muell');
    await b.packe(t.tuete, 'muell');
  }
  t.tuete = null;
  await b.fliegeZu('eule', 'an:brotbrett');
  await b.nimm('eule', t.korb);
}

// ---------- Erste Klasse (E5, E6): Noch eine Schar landet in zwei Gruppen. Nur wenn der Spieler das heute hat.

const SCHAR = {
  e5: 'T1.doppelt', e6: 'T1.paare', e14: 'T1.gruppen', e15: 'T1.aufteilen', e16: 'T1.rest', art: 'ente', s: 0.5, max: 5, bogen: 120,
  seiten: [5.0, 14.0].map((x) => ({ x: x * 60, y: 5.3 * 60, dx: 1.45 * 60, dy: 0.72 * 60, rx: 3.8 * 60, ry: 1.2 * 60 })),
  kommt: (i) => ({ x: (i % 2 ? 24 : -4) * 60, y: -1.5 * 60 }), geht: (i) => ({ x: (14 + i * 0.4) * 60, y: -3 * 60 }),
  vor: 'ek.teich.vor', nach: 'ek.teich.nach',
};
const schar = (k) => zweiSeiten(k, SCHAR);

// Erste Klasse (E7): Schmetterlinge setzen sich ins Gras am Ufer.
const P = (x, y) => ({ x: x * 60, y: y * 60 });
const FALTER = {
  e7: 'T1.falter', s: 1, orte: [P(7.3, 3.1), P(9.8, 3.1), P(15.4, 3.1)], mitte: P(9.8, 2.6),
  lose: [P(7.3, 3.75), P(9.8, 3.75), P(15.4, 3.75)], kommt: P(23, 0.5), weg: P(24, -1.5),
};

// ---------- Teil 7: Weitergehen. Alle gehen den Weg zurück, den sie gekommen sind.

export async function weiter(k, lage) {
  const { b } = k, t = lage.t, f = t.fassung.weiter;
  if (f === 'A' || (f === 'B' && !t.gast)) await sagt(k, 'eule', 'weiter.A1');
  else if (f === 'B') {
    await b.schaue(t.gast, 'eule');
    await sagt(k, t.gast, 'weiter.B1');
    await sagt(k, 'eule', 'weiter.B2');
  } else {
    await sagt(k, S, 'weiter.C1');
    await sagt(k, 'eule', 'weiter.C2');
  }
  const raus = lage.raus ?? 'rechts';
  await alleGehen(k, raus);
  t.da = [];
}

export default {
  platz: 'teich',
  saetze,

  anfang(lage, besuch) {
    lage.gaeste = lage.gaeste.slice(0, 1); // höchstens ein Gast
    const t = lage.t = neueLage(lage, besuch, FASSUNGEN), zufall = besuch.zufall;
    const [von, bis] = ENTEN[t.raum] ?? ENTEN[5];
    // Brot: so viele wie Enten, eines weniger oder eines mehr, nie wie beim letzten Besuch.
    t.mehr = aus([0, -1, 1].filter((x) => x !== t.merk.brot), zufall);
    t.merk.brot = t.mehr;
    Object.assign(t, { n: von + Math.floor(zufall() * (bis - von + 1)), enten: [], satt: [], brot: Array(10).fill(null), brett: null, tuete: null, korb: null, rest: false, geholt: false });
    t.ereignisse = waehleEreignisse(t, zufall);
  },

  // Der Anfangszustand, ohne dass Zeit vergeht.
  async aufbau(b, lage) {
    const t = lage.t;
    await b.zeigeStation(teichstelle(t.gast));
    await b.setzeFigur('eule', 'eule', { draussen: 'rechts' });
    await b.setzeFigur(S, 'spieler', { draussen: 'rechts' });
    if (t.gast) await b.setzeFigur(t.gast, 0, { draussen: 'rechts' });
    for (let i = 0; i < t.n; i += 1) t.enten.push(await b.hole('ente', `ente:weit:${i}`, { s: 0.7 }));
    t.korb = await b.hole('korb', 'rechts');
    await b.nimm('eule', t.korb, { sofort: true });
  },

  teile: [teil('ankommen', ankommen), teil('erste', erste), teil('brot', brot), teil('fuettern', fuettern), teil('zuschauen', zuschauen), teil('striche', (k) => striche(k, { e12: 'T1.striche', ort: P(14.5, 3.6), farbe: 0, vor: 'ek.striche.enten', dazu: 'ek.striche.entenDazu' })), teil('weg', weg), teil('schar', schar), teil('falter', (k) => falter(k, FALTER)), teil('weiter', weiter)],

  // Der Teich ist wieder wie am Anfang.
  ende(lage) {
    const t = lage.t;
    if (brote(t).length || t.brett || t.tuete) throw new Error('Am Ende liegt noch Brot, das Brett oder die Tüte am Ufer.');
    if (t.da.length) throw new Error(`Am Ende sind noch am Teich: ${t.da.join(', ')}`);
    if (t.kueken?.length) throw new Error('Die Küken sind noch auf dem Wasser.');
  },
};

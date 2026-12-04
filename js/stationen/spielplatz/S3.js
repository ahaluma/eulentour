// S3 „Froschteich“ nach dem Verlauf (docs/stationen.md): ankommen, dem kleinen Frosch Pip
// über die Seerosen nach Hause helfen, ihn mit seiner Mama abtauchen sehen, weitergehen.
//
// Die Geschichte: Am Rand des Spielplatzes liegt ein kleiner Teich. Auf jeder Seerose steht eine Zahl, von null bis
// zehn, damit die Frösche nach Hause finden. Pip ist erst seit ein paar Tagen ein Frosch und kennt die Zahlen noch
// nicht. Er wohnt auf der Zehn, dort wartet seine Mama. Die Kinder sind größer als Pip und können ihm sagen, wohin
// er hüpfen soll. Unterwegs hat Pip Hunger, und Fliegen setzen sich auf die Seerosen.
//
// Die Seerosen sind ein Zahlenstrahl. Es gibt keine Rechenzeichen: „drei Blätter nach vorne“ statt „plus drei“.
//   Stufe 1 (Vorschule): eine Zahl finden und lesen, größer und kleiner, der Reihe nach zählen, Laub auf einer Zahl.
//   Stufe 2 (erste Klasse): Sprünge nach vorne und zurück vorhersagen oder prüfen, wie viele Sprünge noch fehlen.
// Welche Schritte der Spieler bekommt, wählt die Welt nach der mitlernenden Schätzung (js/weltwahl.js). Wie groß
// die Zahlen und Sprünge sind, richtet sich nach der Stufe aus der Schätzung im Bereich Zahl und nach dem Zahlenraum.
//
// Anfangszustand: Pip sitzt auf der Null, seine Mama auf der Zehn, die Gruppe wartet links außerhalb des Bildes.
// Endzustand: Pip war auf der Zehn, beide Frösche sind untergetaucht, keine Fliege und kein Blatt ist mehr da,
// alle sind aus dem Bild gegangen.
import { spielplatzstelle } from '../../quer/kulissen/spielplatz.js';
import { inhalt } from '../../../inhalt/index.js';
import { dreiKarten } from '../picknick/gespraech.js';
import saetze from './saetze.js';
import { zahlenreihe, behauptung } from '../erstklasse.js';
import { planeName, merkeName } from '../../froschname.js';
import { hoere } from '../picknick/teile/fragen.js';
import { werte as trageEin, schluessel } from '../../lernstand.js';
import { lernschritt, merkeImStand } from '../../steuerung.js';
import { modell } from '../../../inhalt/modell/index.js';
import { rechneEin, LANGSAM } from '../../schaetzung.js';
import { S, Z, z, sagt as sagtRoh, nickt, alleSchauen, schautAuf, zaehltFuer, frage, FRAGEN_MAX, teil, neueLage, mische, sagWeiter, geheWeg, alleGehen } from './szene.js';

export const VORHABEN = inhalt.vorhaben.S3;
export const SKRIPT = { id: 'S3', ersetzt: [], lagen: {}, saetze: {} };
export const FASSUNGEN = { ankommen: 'AB', weiter: 'AB' };
// Pips Zuhause: die Seerose mit der Zehn.
export const ENDE = 10;

// Welche Aufgabe zu welchem Schritt und welchen Perspektiven gehört.
export const FRAGEN = {
  suche: ['S3.zahl', 'Ma'], lesen: ['S3.zahl', 'An', 'Er'],
  zaehlen: ['S3.zaehlen', 'Ma'], zaehlPr: ['S3.zaehlen', 'Pr'],
  groesser: ['S3.wer', 'Er'], kleiner: ['S3.wer', 'An'],
  laub: ['S3.laub', 'An'],
  huepf: ['S3.huepfen', 'Ma'], vor: ['S3.huepfen', 'Vo'], pruefe: ['S3.huepfen', 'Pr'],
  fehlen: ['S3.fehlen', 'An'],
  zurueck: ['S3.zurueck', 'Vo', 'An'], zurueckPr: ['S3.zurueck', 'Pr'],
  zehnEr: ['S3.zehn', 'Er'], zehnPr: ['S3.zehn', 'Pr'],
};
// Die Aufgaben der beiden Stufen. Was dem Spieler heute nicht gehört, kommt aus seiner Stufe dazu.
export const STUFEN = {
  1: ['suche', 'lesen', 'zaehlen', 'zaehlPr', 'groesser', 'kleiner', 'laub'],
  2: ['huepf', 'vor', 'pruefe', 'fehlen', 'zurueck', 'zurueckPr', 'zehnEr', 'zehnPr'],
};
const DAZU = { 1: ['suche', 'lesen', 'groesser'], 2: ['vor', 'fehlen', 'zurueck'] };
// In dieser Reihenfolge kommen die Aufgaben dran, so wie Pip über den Teich kommt. BEREICH: Auf diesen Seerosen
// muss Pip vorher sitzen. Steht er dahinter, hüpft er erst auf Zuruf dorthin.
export const ORDNUNG = ['zaehlen', 'zaehlPr', 'suche', 'lesen', 'laub', 'groesser', 'huepf', 'vor', 'pruefe', 'fehlen', 'kleiner', 'zurueck', 'zurueckPr', 'zehnEr', 'zehnPr'];
export const BEREICH = {
  zaehlen: [0, 4], zaehlPr: [0, 4], suche: [0, 6], lesen: [0, 7], laub: [0, 7], groesser: [2, 6], kleiner: [4, 8],
  huepf: [0, 6], vor: [0, 6], pruefe: [0, 6], fehlen: [1, 6], zurueck: [4, 9], zurueckPr: [4, 9], zehnEr: [3, 8], zehnPr: [3, 8],
};
// Im Zahlenraum fünf bleiben Zählen, Zurückhüpfen und Fehlen bei den kleinen Zahlen.
const BEREICH_FUENF = { zaehlen: [0, 2], zaehlPr: [0, 2], fehlen: [1, 3], zurueck: [3, 5], zurueckPr: [3, 5] };
export const bereich = (t, art) => (t.raum < 10 && BEREICH_FUENF[art]) || BEREICH[art];
// Erste Klasse: Am Ende liegen Steine mit den Zahlen bis zwanzig am Ufer.
export const REIHE = ['S3.reihe', 'S3.rueckwaerts'];
const reiheOrt = (n) => ({ x: (2.9 + (n - 10.5) * 1.55) * 60, y: 4.3 * 60 });

// Die Stufe aus der Stärke im Bereich Zahl (js/schaetzung.js), ohne Schätzung aus dem Alter. Ab fünfeinhalb
// Jahren (Dazutun, Wegnehmen, Fehlender Teil im Zahlenraum zehn) kommt die erste Klasse.
export function stufeFuer(stand) {
  const s = stand?.schaetzung?.bereiche?.zahl?.staerke ?? (Number.isFinite(stand?.profil?.alter) ? stand.profil.alter - 0.5 : 4);
  return s < 5.5 ? 1 : 2;
}

// Jeder Satz kennt den Namen, den die Eule dem Froschbaby heute gegeben hat: {baby}.
const sagt = (k, wer, schluessel, mit = {}, ohne) => sagtRoh(k, wer, schluessel, { baby: k.lage.t.baby, ...mit }, ohne);

const wertung = (k, art, n) => zaehltFuer(k, FRAGEN[art][0], n, ([, q]) => FRAGEN[art].slice(1).includes(q));
const karten = (k, n) => dreiKarten(n, k.zufall, { min: 0, max: ENDE });
const zufallZahl = (k, a, b) => a + Math.floor(k.zufall() * (b - a + 1));
const spruenge = (n) => (n === 1 ? ['1', {}] : ['', { zahl: z(n) }]);
const sagSpruenge = (k, wer, schluessel, n) => { const [e, mit] = spruenge(n); return sagt(k, wer, `${schluessel}${e}`, mit); };
// Wer Pip zuruft: der Gast, ohne Gast die Eule.
const rufer = (k) => k.lage.t.gast ?? 'eule';
// Bis zu dieser Zahl sollen die Zahlen einer Aufgabe gehen: der Zahlenraum des Kindes, höchstens aber die Seerosen.
const grenze = (t) => (t.raum < 10 ? 5 : ENDE);

// ---------- Pip hüpft

// Pip hüpft Blatt für Blatt bis zur Seerose bis. zaehlt: 'zahlen' (die Eule nennt die Zahl jedes Blatts),
// 'spruenge' (die Eule zählt die Sprünge) oder null (still).
async function huepfe(k, bis, zaehlt = 'zahlen') {
  const { b } = k, t = k.lage.t, schritt = bis > t.pip ? 1 : -1;
  let n = 0;
  while (t.pip !== bis) {
    t.pip += schritt; n += 1;
    await b.schiebe(t.frosch, `pip:${t.pip}`, { ms: 420, bogen: 46 });
    if (zaehlt === 'zahlen') await sagt(k, 'eule', 'zahl', { Z: Z(t.pip) });
    else if (zaehlt === 'spruenge') await sagt(k, 'eule', 'zahl', { Z: Z(n) });
  }
}

// Eine Fliege kommt angeflogen und setzt sich über eine Seerose. hoch: Sie summt hoch über dem Teich.
async function fliegeKommt(k, n, { hoch = false } = {}) {
  const { b } = k, t = k.lage.t;
  if (!t.fliege) t.fliege = await b.hole('fliege', 'fliege:aus');
  await b.schiebe(t.fliege, hoch ? `summt:${n}` : `fliege:${n}`, { ms: 1100, bogen: 60 });
}
// Pip schnappt die Fliege. Danach ist sie weg.
async function schnapp(k) {
  const { b } = k, t = k.lage.t;
  if (!t.fliege) return;
  await b.wandle(t.frosch, 'pip', { i: 1 });
  await b.packe(t.fliege, `pip:${t.pip}`, { ms: 300 });
  t.fliege = null;
  await b.wandle(t.frosch, 'pip', { i: 0 });
  t.gefangen += 1;
  await sagt(k, 'eule', 'f.schnapp');
}

// Jemand ruft Pip auf eine Seerose, oder eine Fliege lockt ihn dorthin. Pip hüpft, die Eule nennt die Zahlen.
async function aufZuruf(k, bis) {
  const t = k.lage.t;
  if (bis === t.pip) return;
  if (k.zufall() < 0.5 && bis > t.pip) {
    await sagt(k, 'eule', 'f.fliege');
    await fliegeKommt(k, bis);
    await alleSchauen(k, `blatt:${bis}`);
    await huepfe(k, bis);
    await schnapp(k);
  } else {
    await sagt(k, rufer(k), 'f.huepfAuf', { Z: Z(bis) });
    await alleSchauen(k, `blatt:${bis}`);
    await huepfe(k, bis);
  }
}

// Was die Figur des Spielers zu einer Zahl von Sprüngen sagt: „Es fehlen noch drei Sprünge.“
const ichSpruenge = (satz) => (w) => { const [e, mit] = spruenge(w); return [`${satz}${e}`, mit]; };

// Seerosen zum Antippen: von a bis b.
const blaetter = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => ({ ort: `blatt:${a + i}`, wert: a + i }));

// Eine Frage, deren passende Antwort die Tests kennen (t.erwartet).
function fragePip(k, q, erwartet) {
  k.lage.t.erwartet = erwartet;
  return frage(k, { fragt: 'eule', ...q, mit: { baby: k.lage.t.baby, ...q.mit } });
}

// ---------- Die Aufgaben. Jede bekommt p, wo Pip sitzt, und d, wie weit er danach höchstens sitzen soll.

const AUFGABE = {
  // Stufe 1: Wo ist die Seerose mit der Sechs? Der Spieler tippt sie an, Pip hüpft hin.
  async suche(k, t, p, d) {
    const q = zufallZahl(k, p + 1, Math.max(p + 1, Math.min(d, p + 4, Math.max(grenze(t), p + 1))));
    const hin = () => huepfe(k, q);
    await sagt(k, 'eule', 'f.wohin');
    await fragePip(k, {
      satz: 'f.suche', mit: { Z: Z(q) }, antwort: { art: 'tippen', ziele: blaetter(Math.max(0, p - 2), Math.min(ENDE - 1, p + 5)), richtig: q, sagt: (w) => (Number.isInteger(w) ? ['f.ichDa', { Z: Z(w) }] : null) }, zaehlt: wertung(k, 'suche', q), passt: hin,
      zeige: async () => { await k.b.zeigeTipp(`zahl:${q}`, 600); await sagt(k, 'eule', 'f.hier', { Z: Z(q) }); await hin(); },
    }, q);
  },
  // Stufe 1: Eine Fliege lockt Pip ein Stück weiter. Auf welcher Seerose sitzt er jetzt?
  async lesen(k, t, p, d) {
    const q = zufallZahl(k, p + 1, Math.max(p + 1, Math.min(d, p + 3)));
    await sagt(k, 'eule', 'f.fliege');
    await fliegeKommt(k, q);
    await huepfe(k, q, null);
    await schnapp(k);
    const sitzt = async () => { await k.b.zeigeTipp(`zahl:${q}`, 500); await sagt(k, 'eule', 'f.sitzt', { Z: Z(q) }); };
    await fragePip(k, { satz: 'f.lesen', antwort: { art: 'karten', karten: karten(k, q), richtig: q, sagt: 'f.sitzt' }, zaehlt: wertung(k, 'lesen', q), passt: async () => { await k.b.zeigeTipp(`zahl:${q}`, 500); await nickt(k); }, zeige: sitzt }, q);
  },
  // Stufe 1: Pip hüpft der Reihe nach, die Eule zählt mit und hält an. Wohin hüpft er jetzt?
  async zaehlen(k, t, p) {
    await sagt(k, 'eule', 'f.zaehlenMit');
    await huepfe(k, p + 2);
    const q = p + 3, weiter = () => huepfe(k, q);
    await fragePip(k, {
      satz: 'f.weiterZ', antwort: { art: 'tippen', ziele: blaetter(Math.max(0, p), Math.min(ENDE, p + 5)), richtig: q, sagt: (w) => (Number.isInteger(w) ? ['f.ichAuf', { Z: Z(w) }] : null) }, zaehlt: wertung(k, 'zaehlen', q), passt: async () => { await weiter(); await nickt(k); },
      zeige: async () => { await k.b.zeigeTipp(`zahl:${q}`, 600); await sagt(k, 'eule', 'f.dann', { A: Z(q - 1), B: Z(q) }); await weiter(); },
    }, q);
  },
  // Stufe 1: Der Gast zählt, wie Pip hüpft, und verzählt sich manchmal: Er lässt eine Zahl aus.
  async zaehlPr(k, t, p) {
    const wer = rufer(k), irrt = k.zufall() < 0.5, bis = p + 3;
    await sagt(k, wer, 'f.ichZaehle');
    for (let n = p + 1; n <= bis; n += 1) {
      t.pip = n;
      await k.b.schiebe(t.frosch, `pip:${n}`, { ms: 420, bogen: 46 });
      await sagt(k, wer, 'zahl', { Z: Z(irrt && n >= p + 2 ? n + 1 : n) });
    }
    const nochmal = async () => {
      await sagt(k, 'eule', 'f.nochmalZaehlen');
      for (let n = p + 1; n <= bis; n += 1) { await k.b.zeigeTipp(`zahl:${n}`, 350); await sagt(k, 'eule', 'zahl', { Z: Z(n) }); }
    };
    await fragePip(k, { satz: 'stimmt', antwort: { art: 'daumen', richtig: !irrt }, zaehlt: wertung(k, 'zaehlPr', bis), passt: irrt ? nochmal : null, zeige: nochmal }, !irrt);
  },
  // Stufe 1: Vorne summen Fliegen. Wo ist eine Zahl, die größer ist? Pip hüpft auf das Blatt, das der Spieler antippt.
  async groesser(k, t, p, d) {
    const oben = Math.max(p + 1, Math.min(ENDE - 1, d, p + 3));
    await sagt(k, 'eule', 'f.vorne');
    await alleSchauen(k, `blatt:${p}`);
    await fragePip(k, {
      satz: 'f.groesser', mit: { zahl: z(p) }, antwort: { art: 'tippen', ziele: blaetter(Math.max(0, p - 3), oben).filter((x) => x.wert !== p), richtig: (w) => w > p, sagt: (w) => (Number.isInteger(w) ? ['f.istGroesser', { A: Z(w), B: Z(p) }] : null) }, zaehlt: wertung(k, 'groesser', p),
      passt: async (w) => { await nickt(k); await fliegeKommt(k, w); await huepfe(k, w); await schnapp(k); },
      zeige: async () => { await k.b.zeigeTipp(`zahl:${p + 1}`, 600); await sagt(k, 'eule', 'f.istGroesser', { A: Z(p + 1), B: Z(p) }); await fliegeKommt(k, p + 1); await huepfe(k, p + 1); await schnapp(k); },
    }, p + 1);
  },
  // Stufe 1: Hinten summen Fliegen. Wo ist eine Zahl, die kleiner ist? Pip hüpft zurück.
  async kleiner(k, t, p) {
    await sagt(k, 'eule', 'f.hinten');
    await alleSchauen(k, `blatt:${p}`);
    await fragePip(k, {
      satz: 'f.kleiner', mit: { zahl: z(p) }, antwort: { art: 'tippen', ziele: blaetter(Math.max(1, p - 3), Math.min(ENDE - 1, p + 2)).filter((x) => x.wert !== p), richtig: (w) => w < p, sagt: (w) => (Number.isInteger(w) ? ['f.istKleiner', { A: Z(w), B: Z(p) }] : null) }, zaehlt: wertung(k, 'kleiner', p),
      passt: async (w) => { await nickt(k); await fliegeKommt(k, w); await huepfe(k, w); await schnapp(k); },
      zeige: async () => { await k.b.zeigeTipp(`zahl:${p - 1}`, 600); await sagt(k, 'eule', 'f.istKleiner', { A: Z(p - 1), B: Z(p) }); await fliegeKommt(k, p - 1); await huepfe(k, p - 1); await schnapp(k); },
    }, p - 1);
  },
  // Stufe 1: Der Wind weht ein Blatt auf eine Seerose vor Pip. Welche Zahl ist darunter?
  async laub(k, t, p) {
    const { b } = k, q = zufallZahl(k, p + 1, Math.min(ENDE - 1, p + 4));
    await sagt(k, 'eule', 'f.wind');
    t.blatt = await b.hole('blatt', 'wind:0', { i: 0 });
    await b.schiebe(t.blatt, `zahl:${q}`, { ms: 1300, bogen: 60 });
    await alleSchauen(k, `zahl:${q}`);
    await sagt(k, 'G', 'f.laub');
    // Passt die Antwort, hat die Figur des Spielers die Zahl schon gesagt: Das Blatt weht fort, und die Eule nickt.
    const weht = async (gesagt) => { await b.packe(t.blatt, 'wind:1', { ms: 900 }); t.blatt = null; await (gesagt ? nickt(k) : sagt(k, 'eule', 'f.unterIst', { Z: Z(q) })); };
    await fragePip(k, { satz: 'f.unter', antwort: { art: 'karten', karten: karten(k, q), richtig: q, sagt: 'f.unterIst' }, zaehlt: wertung(k, 'laub', q), passt: () => weht(true), zeige: () => weht(false) }, q);
  },

  // Stufe 2: Pip soll ein paar Sprünge nach vorne machen. Der Spieler tippt an, wo Pip landet; die Eule zählt beim
  // Hüpfen ab der Zahl, auf der Pip sitzt, weiter.
  async huepf(k, t, p, d) {
    const n = sprungweite(k, t, p, d), q = p + n;
    await befiehl(k, n, 'vor');
    await fragePip(k, {
      satz: 'f.tippLanden', antwort: { art: 'tippen', ziele: blaetter(p + 1, Math.min(ENDE, p + 6)), richtig: q, sagt: (w) => (Number.isInteger(w) ? ['f.ichLandet', { Z: Z(w) }] : null) }, zaehlt: wertung(k, 'huepf', n),
      passt: async () => { await huepfe(k, q); await nickt(k); }, zeige: async () => { await huepfe(k, q, 'spruenge'); await sagt(k, 'eule', 'f.sitzt', { Z: Z(q) }); },
    }, q);
  },
  // Stufe 2: Wo wird Pip landen? Erst die Karten, dann hüpft er, und die Eule zählt die Sprünge.
  async vor(k, t, p, d) {
    const n = sprungweite(k, t, p, d), q = p + n;
    await befiehl(k, n, 'vor');
    const hin = async () => { await huepfe(k, q, 'spruenge'); await sagt(k, 'eule', 'f.sitzt', { Z: Z(q) }); };
    await fragePip(k, { satz: 'f.landet', antwort: { art: 'karten', karten: karten(k, q), richtig: q, sagt: 'f.ichLandet' }, zaehlt: wertung(k, 'vor', q), passt: async () => { await huepfe(k, q, 'spruenge'); await nickt(k); }, zeige: hin }, q);
  },
  // Stufe 2: Pip ist übermütig und hüpft manchmal einen zu weit. Hat er so viele Sprünge gemacht?
  async pruefe(k, t, p, d) {
    const n = Math.max(2, sprungweite(k, t, p, d - 1)), irrt = k.zufall() < 0.5 && p + n < ENDE;
    await befiehl(k, n, 'vor');
    await huepfe(k, p + n + (irrt ? 1 : 0), null);
    const zurecht = async () => {
      if (!irrt) { await sagSpruenge(k, 'eule', 'f.genau', n); return; }
      await sagt(k, 'eule', 'f.zuWeit');
      await huepfe(k, p + n, null);
    };
    await fragePip(k, { satz: 'f.soVieleSpruenge', mit: { zahl: z(n) }, antwort: { art: 'daumen', richtig: !irrt }, zaehlt: wertung(k, 'pruefe', n), passt: zurecht, zeige: zurecht }, !irrt);
  },
  // Stufe 2: Eine Fliege sitzt weiter vorn. Wie viele Sprünge braucht Pip bis zu ihr?
  async fehlen(k, t, p, d) {
    const n = Math.max(1, Math.min(zufallZahl(k, 2, 4), d - p, grenze(t) - p, ENDE - 1 - p)), q = p + n;
    await fliegeKommt(k, q);
    await sagt(k, 'eule', 'f.fliegeSitzt', { Z: Z(q) });
    const hin = async (gesagt) => { await huepfe(k, q, 'spruenge'); await (gesagt ? nickt(k) : sagSpruenge(k, 'eule', 'f.waren', n)); await schnapp(k); };
    await fragePip(k, { satz: 'f.bisFliege', antwort: { art: 'karten', karten: karten(k, n), richtig: n, sagt: ichSpruenge('f.ichBrauche') }, zaehlt: wertung(k, 'fehlen', q), passt: () => hin(true), zeige: () => hin(false) }, n);
  },
  // Stufe 2: Hinter Pip summt eine Fliege. Er hüpft ein paar Blätter zurück. Wo landet er?
  zurueck: (k, t, p) => zurueckZur(k, t, p, false),
  zurueckPr: (k, t, p) => zurueckZur(k, t, p, true),
  // Stufe 2: Pip ist müde. Wie viele Sprünge fehlen noch bis nach Hause?
  zehnEr: (k, t, p) => bisNachHause(k, t, p, false),
  zehnPr: (k, t, p) => bisNachHause(k, t, p, true),
};

// Wie weit Pip springt: auf Stufe 2 zwei bis vier Blätter, nie über d und nie über die Zehn.
function sprungweite(k, t, p, d) {
  const max = Math.max(1, Math.min(4, d - p, ENDE - p));
  return Math.min(max, zufallZahl(k, 2, 4));
}

// Der Gast ruft Pip zu, wie viele Blätter er hüpfen soll. wohin: 'vor' oder 'zurueck'.
async function befiehl(k, n, wohin) {
  const t = k.lage.t, wer = rufer(k);
  await alleSchauen(k, `blatt:${t.pip}`);
  if (n === 1) await sagt(k, wer, wohin === 'vor' ? 'f.einVor' : 'f.einZurueck');
  else await sagt(k, wer, wohin === 'vor' ? 'f.blaetterVor' : 'f.blaetterZurueck', { zahl: z(n) });
}

async function zurueckZur(k, t, p, pruefen) {
  const n = Math.max(1, Math.min(zufallZahl(k, 2, 4), p - 1)), q = p - n;
  await sagt(k, 'eule', 'f.hintenFliege');
  await fliegeKommt(k, Math.max(1, p - 1), { hoch: true });
  await befiehl(k, n, 'zurueck');
  const hin = async () => { await fliegeKommt(k, q); await huepfe(k, q, 'spruenge'); await schnapp(k); await sagt(k, 'eule', 'f.sitzt', { Z: Z(q) }); };
  if (!pruefen) {
    await fragePip(k, { satz: 'f.landet', antwort: { art: 'karten', karten: karten(k, q), richtig: q, sagt: 'f.ichLandet' }, zaehlt: wertung(k, 'zurueck', p), passt: async () => { await fliegeKommt(k, q); await huepfe(k, q, 'spruenge'); await schnapp(k); await nickt(k); }, zeige: hin }, q);
    return;
  }
  const m = behauptung(q, k.zufall, { min: 0, max: ENDE });
  await sagt(k, t.gast ?? 'eule', 'f.glaube', { Z: Z(m) });
  await fragePip(k, { satz: 'stimmt', antwort: { art: 'daumen', richtig: m === q }, zaehlt: wertung(k, 'zurueckPr', p), passt: hin }, m === q);
}

async function bisNachHause(k, t, p, pruefen) {
  const n = ENDE - p;
  const zeig = async () => {
    for (let f = p + 1; f <= ENDE; f += 1) { await k.b.zeigeTipp(`zahl:${f}`, 350); await sagt(k, 'eule', 'zahl', { Z: Z(f - p) }); }
    await sagSpruenge(k, 'eule', 'f.fehlt', n);
  };
  await sagt(k, 'eule', 'f.muede');
  await alleSchauen(k, 'mama');
  if (!pruefen) {
    await fragePip(k, { satz: 'f.bisHause', antwort: { art: 'karten', karten: karten(k, n), richtig: n, sagt: ichSpruenge('f.fehlt') }, zaehlt: wertung(k, 'zehnEr', n), passt: () => nickt(k), zeige: zeig }, n);
    return;
  }
  const m = behauptung(n, k.zufall, { min: 1, max: ENDE });
  await sagSpruenge(k, t.gast ?? 'eule', 'f.mirScheint', m);
  await fragePip(k, { satz: 'stimmt', antwort: { art: 'daumen', richtig: m === n }, zaehlt: wertung(k, 'zehnPr', n), passt: m === n ? null : zeig, zeige: zeig }, m === n);
}

// ---------- Teil 1: Ankommen

async function ankommen(k) {
  const t = k.lage.t;
  await alleGehen(k, (w, i) => (w === 'eule' ? 'an:pfahl' : `ufer:${i - 1}`));
  await alleSchauen(k, 'pip:0');
  if (t.fassung.ankommen === 'A') {
    await sagt(k, 'G', 'f.ankommen.A1', {}, S);
    await sagt(k, 'eule', 'f.ankommen.A2');
    await sagt(k, 'eule', 'f.ankommen.A3');
  } else {
    await sagt(k, S, 'f.ankommen.B1');
    await sagt(k, 'G', 'f.ankommen.B2', {}, null);
    await sagt(k, 'eule', 'f.ankommen.B3');
  }
  await wieHeisstEr(k);
  await alleSchauen(k, 'mama');
  await sagt(k, 'eule', 'f.zuhause');
  await sagt(k, 'eule', 'f.zahlen');
  await alleSchauen(k, 'pip:0');
  await sagt(k, 'eule', 'f.klein');
  await sagt(k, S, 'f.helfen');
  await schautAuf(k);
}

// Wie heißt das Froschbaby heute (js/froschname.js)? Die Eule nennt ihn jedes Mal anders, nach einem Muster,
// und tut, als wüsste sie es genau. Was die anderen dazu sagen, hängt von der Phase ab: erst nichts, dann
// Zweifel, dann fällt ihnen auf, dass die Namen wiederkommen, dann der Verdacht auf ein Muster. Erst danach
// wird gefragt, ob er heute so heißt. Das Baby kann es nicht sagen, es quakt nur.
// Sätze mit 'G' sagt der Gast, ohne Gast die Figur des Spielers.
async function wieHeisstEr(k) {
  const { b } = k, t = k.lage.t, plan = t.name, phase = plan.phase ?? (plan.raten ? 'raten' : plan.vorher ? 'zweifel' : 'sicher');
  const [a, b2, c] = plan.namen, namen = { a, b: b2 ?? a, c: c ?? a };
  const liesVor = async (verlauf) => {
    await sagt(k, 'eule', 'f.name.zuletzt');
    for (const wer of verlauf) { await b.zeigeTipp('pip:0', 250); await sagt(k, 'eule', 'f.name.einer', { wer }); }
  };
  let richtig = false;
  await b.schaue('eule', S);
  if (phase === 'raten') {
    // Alle vermuten ein Muster. Die Eule liest die letzten Namen vor, gefragt wird das Kind.
    const fragt = t.gast ?? 'eule';
    await sagt(k, 'G', 'f.name.malSehen', {}, S);
    await liesVor(plan.raten.verlauf);
    const kandidat = plan.raten.kandidat, start = k.jetzt?.() ?? 0;
    t.erwartet = kandidat === plan.heute;
    await b.schaue(fragt, S);
    await sagt(k, fragt, 'f.name.frage', { kandidat });
    await alleSchauen(k, S, fragt);
    const wahl = await hoere(k, { art: 'daumen' });
    await b.raeumeAntworten();
    if (wahl != null) {
      richtig = wahl === (kandidat === plan.heute);
      werteName(k, plan.raten.faehigkeit, richtig, { ms: (k.jetzt?.() ?? 0) - start, antwortart: 'daumen' });
    }
    await schautAuf(k);
    await sagt(k, 'eule', 'f.name.heute');
    if (richtig) await sagt(k, fragt, 'f.name.gewusst');
    // Das Muster sagen die anderen; die Eule bleibt dabei, dass er eben so heißt.
    await sagt(k, 'G', `f.name.${plan.muster}`, namen, S);
    await sagt(k, 'eule', 'f.name.mal');
  } else {
    await sagt(k, 'eule', 'f.name.heisst');
    if (phase === 'sicher') {
      await sagt(k, 'G', 'f.name.hallo', {}, S);
    } else if (phase === 'zweifel') {
      // Kennt die Eule seinen Namen wirklich?
      if (plan.vorher && plan.vorher !== plan.heute) {
        await sagt(k, 'G', 'f.name.zweifel', { vorher: plan.vorher }, S);
        await sagt(k, 'eule', 'f.name.sicher');
      } else {
        await sagt(k, 'G', 'f.name.woher', {}, S);
        await sagt(k, 'eule', 'f.name.sieht');
      }
      if (t.gast) await sagt(k, S, 'f.name.fragen');
    } else if (phase === 'ahnung') {
      // Der Name ist nicht neu. Noch denkt niemand an ein Muster.
      await sagt(k, 'G', 'f.name.ahnung', {}, S);
      await sagt(k, 'eule', 'f.name.sicher');
    } else {
      // Verdacht: Die Namen kommen immer wieder. Die Eule liest vor, wie sie ihn zuletzt genannt hat.
      await sagt(k, 'G', 'f.name.immerWieder', {}, S);
      await liesVor(plan.verlauf);
      await sagt(k, 'G', 'f.name.verdacht', {}, S);
      await sagt(k, 'eule', 'f.name.sicher');
      await sagt(k, t.gast ? S : 'eule', 'f.name.aufpassen');
    }
  }
  await b.geste('eule', 'stutzen');
  await sagt(k, 'eule', 'f.name.quak');
  t.geknackt = merkeName(k.stand, { heute: plan.heute, richtig, phase }, k.zufall);
  if (t.geknackt) {
    await sagt(k, 'G', 'f.name.geknackt', {}, S);
    await b.geste('eule', 'huepfen');
    await sagt(k, 'eule', 'f.name.neues');
  }
  t.nameGefragt = Boolean(plan.raten);
}

// Trägt die Antwort zum Namens-Muster in Lernstand und Wissensstand ein, wenn die Fähigkeit gerade offen oder gekonnt ist.
function werteName(k, faehigkeit, richtig, zeit) {
  const { inhalt, stand } = k, key = schluessel(faehigkeit, null);
  if (!inhalt || !lernschritt(stand, key)) return false;
  const jetzt = k.jetzt?.() ?? Date.now();
  merkeImStand(modell, stand, { key, perspektive: 'Pr', richtig, tag: k.tag?.datum });
  const s = rechneEin(inhalt, stand, { key, richtig, art: richtig ? undefined : 'h', ...zeit, jetzt });
  trageEin(inhalt, stand, { key, perspektive: 'Pr', richtig, sitzung: k.tag?.datum, jetzt, gewand: 'S3', art: richtig ? undefined : 'h', langsam: Boolean(richtig && s && s.w <= LANGSAM) });
  return true;
}

// ---------- Teil 2: Pip über die Seerosen helfen

async function spielen(k, lage) {
  const t = lage.t;
  for (const [i, art] of t.fragen.entries()) {
    const [lo, hi] = bereich(t, art);
    if (t.pip > hi || t.gefragt >= FRAGEN_MAX) continue;
    // Pip hüpft auf Zuruf in den Bereich der Aufgabe, nicht weiter als nötig.
    if (t.pip < lo) await aufZuruf(k, zufallZahl(k, lo, Math.min(hi, lo + 1)));
    // Wie weit Pip nach dieser Aufgabe höchstens sitzen soll, damit die nächste noch geht.
    const naechste = t.fragen.slice(i + 1).find((a) => bereich(t, a)[1] >= t.pip);
    const d = naechste ? Math.max(t.pip + 1, bereich(t, naechste)[1]) : ENDE - 1;
    await AUFGABE[art](k, t, t.pip, d);
    t.gemacht.push(art);
    await schautAuf(k);
  }
}

// ---------- Teil 3: Nach Hause. Pip hüpft zur Zehn, dann tauchen er und seine Mama unter.

async function nachHause(k) {
  const { b } = k, t = k.lage.t;
  await sagt(k, rufer(k), 'f.nachHause');
  await alleSchauen(k, 'mama');
  await huepfe(k, ENDE);
  await sagt(k, 'eule', 'f.daheim');
  await sagt(k, 'eule', 'f.danke');
  await zahlenreihe(k, { e3: REIHE[0], e4: REIHE[1], art: 'zahlstein', ort: reiheOrt, satz: 'ek.reihe.teich', zurueck: 'an:pfahl' });
  await sagt(k, 'eule', 'f.abtauchen');
  await sagt(k, t.gast ?? 'eule', 'f.dreiZweiEins');
  await Promise.all([b.packe(t.frosch, 'wasser:0', { ms: 500 }), b.packe(t.mama, 'wasser:1', { ms: 500 })]);
  t.frosch = null; t.mama = null;
  await sagt(k, 'eule', 'f.platsch');
  await schautAuf(k);
}

// ---------- Teil 4: Weitergehen

async function weiter(k) {
  await sagWeiter(k, { id: 'f', A: S, B: 'G' });
  await geheWeg(k, ['hinten']);
}

export default {
  platz: 'spielplatz',
  saetze,

  anfang(lage, besuch) {
    lage.gaeste = lage.gaeste.slice(0, 1);
    const t = lage.t = neueLage(lage, besuch, FASSUNGEN), zufall = besuch.zufall;
    const stufe = lage.stufe ?? stufeFuer(besuch.stand);
    // Die Aufgaben für den Spieler: was ihm heute gehört, dann welche aus seiner Stufe, die immer gehen.
    const eigen = Object.keys(FRAGEN).filter((f) => FRAGEN[f].slice(1).includes(t.kind.get(FRAGEN[f][0])?.perspektive));
    const dazu = mische(DAZU[stufe], zufall).filter((f) => !eigen.includes(f) && !eigen.some((e) => FRAGEN[e][0] === FRAGEN[f][0]));
    // Die Steine am Ende brauchen ihre eigenen Fragen; davor kommen dann entsprechend weniger.
    const spaeter = REIHE.filter((id) => t.kind.has(id)).length, platz = Math.max(2, Math.min(FRAGEN_MAX, eigen.length + spaeter)) - spaeter;
    const fragen = (lage.fragen ?? [...eigen, ...dazu].slice(0, platz)).sort((a, b) => ORDNUNG.indexOf(a) - ORDNUNG.indexOf(b));
    // Wie das Froschbaby heute heißt, plant js/froschname.js; gezählt wird erst beim Ankommen.
    const name = lage.name ?? planeName(besuch.stand, zufall);
    Object.assign(t, { name, baby: name.heute, geknackt: false, nameGefragt: false, stufe, fragen, gemacht: [], pip: 0, frosch: null, mama: null, fliege: null, blatt: null, gefangen: 0, erwartet: null, zuhause: false });
  },

  async aufbau(b, lage) {
    const t = lage.t;
    await b.zeigeStation(spielplatzstelle(t.gast, { form: 'frosch' }));
    await b.setzeFigur('eule', 'eule', { draussen: 'links' });
    await b.setzeFigur(S, 'spieler', { draussen: 'links' });
    if (t.gast) await b.setzeFigur(t.gast, 0, { draussen: 'links' });
    t.frosch = await b.hole('pip', 'pip:0');
    t.mama = await b.hole('froschmama', 'mama');
  },

  teile: [teil('ankommen', ankommen), teil('spielen', spielen), teil('ende', nachHause), teil('weiter', weiter)],

  ende(lage) {
    const t = lage.t;
    if (t.pip !== ENDE) throw new Error('Am Ende ist Pip nicht zu Hause auf der Zehn.');
    if (t.frosch || t.mama) throw new Error('Am Ende sitzen noch Frösche auf den Seerosen.');
    if (t.fliege || t.blatt) throw new Error('Am Ende ist noch eine Fliege oder ein Blatt da.');
    if (t.da.length) throw new Error(`Am Ende sind noch am Teich: ${t.da.join(', ')}`);
  },
};

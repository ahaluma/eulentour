// S2 „Eiswagen“ nach dem freigegebenen Verlauf (docs/stationen.md): Der Eiswagen kommt, anstellen und
// warten, bestellen, auf der Bank essen, weitergehen.
//
// Anlass: Es ist heiß, der Eiswagen kommt. Anfangszustand: Die Gruppe wartet links außerhalb des Bildes, der
// Wagen rechts. Endzustand: Alle haben ihr Eis gegessen, die Servietten sind im Mülleimer, der Wagen ist
// weitergefahren, alle sind aus dem Bild gegangen.
import { spielplatzstelle, EISWAGEN } from '../../quer/kulissen/spielplatz.js';
import { SORTEN, eis } from '../../quer/spielplatzdinge.js';
import { inhalt } from '../../../inhalt/index.js';
import { tier } from '../../besetzung.js';
import { dreiKarten, wertungZaehlen } from '../picknick/gespraech.js';
import { hoere, werteAntwort } from '../picknick/teile/fragen.js';
import saetze from './saetze.js';
import { gruessen, grussVon } from '../../skript/gruss.js';
import { regieVon, spielVon, raetselHier, gruessRaetsel } from '../raetsel.js';
import { zweiSeiten, hatZweiSeiten, rolle } from '../erstklasse.js';
import { geld, glas } from '../erstklasse-alltag.js';
import { figurName } from '../../sprache.js';
import { S, Z, z, sagt, nickt, alleSchauen, schautAuf, zaehle, zaehltFuer, frage, FRAGEN_MAX, teil, neueLage, kinderFuer, stelle, sagWeiter, geheWeg, gleichzeitig, alleGehen, mische } from './szene.js';

export const VORHABEN = inhalt.vorhaben.S2;
export const SKRIPT = { id: 'S2', ersetzt: [], lagen: {}, saetze: {} };
export const FASSUNGEN = { ankommen: 'AB', weiter: 'AB' };
// Was beim Warten in der Schlange gefragt werden kann, nach Stufe. Stufe 1 ist der Anfang: der Erste, der Zweite,
// der Letzte, wie viele vor uns. Die Stufe folgt der mitlernenden Schätzung im Bereich Zahl (js/schaetzung.js).
export const STUFEN = {
  1: ['erster', 'zweiter', 'letzter', 'vorUns'],
  2: ['stelle', 'euleStelle', 'werAn', 'hinterUns', 'letzter', 'vorUns'],
  3: ['stelle', 'werAn', 'pruefen', 'euleStelle', 'hinterUns'],
};
export const WARTEN = [...new Set(Object.values(STUFEN).flat())];
// Welche Frage zu welcher Perspektive von S2.wievielte gehört. vorUns und hinterUns sind Zählen.
const WARTEN_P = { erster: 'Er', zweiter: 'Er', werAn: 'Er', letzter: 'An', stelle: 'An', euleStelle: 'An', pruefen: 'Pr' };
// Die Stufe aus der Stärke im Bereich Zahl; ohne Schätzung aus dem Alter. Ordnungszahlen (Z11) liegen bei fünf Jahren.
export function stufeFuer(stand) {
  const s = stand?.schaetzung?.bereiche?.zahl?.staerke ?? (Number.isFinite(stand?.profil?.alter) ? stand.profil.alter - 0.5 : 4);
  return s < 5.25 ? 1 : s < 6 ? 2 : 3;
}
// So viele stehen vor uns, je Stufe: [wenigstens, höchstens]. Hinter uns steht immer wenigstens einer, höchstens
// HINTEN. Die ganze Schlange hat höchstens LANG Plätze.
const VORNE = { 1: [3, 4], 2: [3, 5], 3: [4, 5] }, HINTEN = 3;
export const LANG = 9;
// So viele Tiere sind am Eiswagen, mit Spieler, Gast und Verkäufer: wenigstens TIERE_MIN, nie alle. Mit der
// Eule sind es höchstens zehn Figuren. Die Zahl ist jedes Mal eine andere.
export const TIERE_MIN = 5, TIERE_MAX = 9;
// Was beim Bestellen gefragt werden kann.
export const BESTELLEN = ['waffel', 'verteilen', 'vorhersagen', 'stapel', 'muster', 'mehr', 'ohne'];
// Muster in der Theke (M4, M5): weiter, Lücke, vertauscht. Die Kerne sind länger als AB.
export const MUSTER = ['weiter', 'luecke', 'falsch'];
const MUSTER_P = { 'M5·Er': 'weiter', 'M4·Ma': 'luecke', 'M4·Er': 'falsch' };
const KERNE = [[0, 0, 1], [0, 1, 1], [0, 1, 2]];
// Unterschied: Der Spieler hat mehr Kugeln als der Gast (ohne Gast: als die Eule). Wie viele mehr?
export const MEHR = ['erkennen', 'vorhersagen', 'pruefen', 'machen'];
const MEHR_P = { erkennen: 'Er', vorhersagen: 'Vo', pruefen: 'Pr', machen: 'Ma' };

// Wer das Eis verkauft: der Bär. Ist er heute Spieler oder Gast, der Igel, sonst der Fuchs.
export const verkaeufer = (gast) => ['baer', 'igel', 'fuchs'].find((v) => v !== tier(S) && v !== gast);

const karten = (k, n) => dreiKarten(n, k.zufall, { min: 1, max: Math.max(5, n + 2) });
const platz = (i) => `schlange:${i}`;

// Alle in der Reihe gehen auf ihren Platz. Die Eule fliegt.
const ruecke = (k) => Promise.all(k.lage.t.reihe.map((w, i) => (w === 'eule' ? k.b.fliegeZu('eule', platz(i)) : k.b.geheZu(w, platz(i)))));

// ---------- Teil 1: Der Eiswagen kommt

async function ankommen(k, lage) {
  const { b } = k, t = lage.t;
  await alleGehen(k, (w, i) => (i ? `weg:${i - 1}` : 'sitz:eule'));
  // Der Verkäufer fährt von rechts herein, hält an und spannt den Schirm auf.
  await Promise.all([b.schiebe(t.wagen, 'wagen', { ms: 2400 }), b.gleite(t.V, 'hinter', { ms: 2400 })]);
  await b.wandle(t.wagen, 'eiswagen');
  for (let i = 0; i < 3; i += 1) t.sorten.push(await b.hole('sorte', `sorte:${i}`, { i }));
  await alleSchauen(k, 'wagen');
  if (t.fassung.ankommen === 'A') {
    await sagt(k, 'G', 'e.ankommen.A1', {}, S);
    if (t.gast) await sagt(k, S, 'e.ankommen.A2');
    await sagt(k, 'eule', 'e.ankommen.A3');
  } else {
    await sagt(k, S, 'e.ankommen.B1');
    await sagt(k, 'G', 'e.ankommen.B2', {}, null);
    await sagt(k, 'eule', 'e.ankommen.B3');
  }
  // Vor uns laufen schon Spielplatzkinder hin.
  t.reihe = [...t.vorne];
  await ruecke(k);
  await schautAuf(k);
}

// ---------- Teil 2: Anstellen und warten

// Der Verkäufer ruft den Nächsten. Wer vorn steht, bekommt sein Eis und geht, alle rücken vor.
async function bediene(k, t) {
  const { b } = k, kind = t.reihe.shift();
  await sagt(k, t.V, 'e.bitte');
  const d = await b.hole('eis', 'halter:1', { i: eis(Math.floor(k.zufall() * 3), 1) });
  await b.nimm(kind, d);
  await sagt(k, kind, 'e.danke');
  await Promise.all([b.geheZu(kind, 'hinten'), ruecke(k)]);
}

// Wer an der Stelle p steht, mit seinem Namen: „An dritter Stelle steht der Hase.“ Spieler und Eule sagen es anders.
const stehtAn = (k, t, p) => {
  const w = t.reihe[p - 1];
  if (w === S) return sagt(k, 'eule', 'e.duStelle', stelle(p));
  if (w === 'eule') return sagt(k, 'eule', 'e.ichStelle', stelle(p));
  return sagt(k, 'eule', 'e.stehtAn', { ...stelle(p), wer: figurName(w) });
};
// Die Eule zählt von vorne bis zur Stelle p, dann sagt sie, wer dort steht.
// Was die Figur des Spielers sagt, wenn das Kind an Stelle p auf x tippt: „An dritter Stelle steht der Hase.“
const sagtStelle = (x, p) => (x === S ? ['e.ichStelle', stelle(p)] : ['e.stehtAn', { ...stelle(p), wer: figurName(x) }]);
const zaehleBis = async (k, t, p) => { await sagt(k, 'eule', 'e.zaehle'); await zaehle(k, 'eule', t.reihe.slice(0, p), 'zahl'); await stehtAn(k, t, p); };
const vorn = (t) => t.reihe.findIndex((w) => t.gruppe.includes(w));
const hinten = (t) => t.reihe.length - 1 - t.reihe.findLastIndex((w) => t.gruppe.includes(w));
const wer = (k, t, p, perspektive = 'Er') => zaehltFuer(k, 'S2.wievielte', p, ([, q]) => q === perspektive);

// Die Fragen in der Schlange. Jede liest die Schlange so, wie sie gerade steht. Gibt false zurück, wenn sie gerade
// nicht passt. Stufe 1: der Erste, der Zweite, der Letzte, wie viele vor uns. Ab Stufe 2 und 3 kommen dazu,
// an welcher Stelle jemand steht, wer an einer Stelle steht, wie viele hinter uns, und ob der Gast richtig zählt.
const IN_DER_SCHLANGE = {
  erster: (k, t) => werStehtAn(k, t, 1, 'e.erster'),
  zweiter: (k, t) => werStehtAn(k, t, 2, 'e.zweiter'),
  async werAn(k, t) {
    const frei = t.reihe.map((_, i) => i + 1).filter((p) => p >= 3);
    return werStehtAn(k, t, frei[Math.floor(k.zufall() * frei.length)], 'e.werAn');
  },
  async letzter(k, t) {
    const p = t.reihe.length, w = t.reihe[p - 1];
    if (t.gruppe.includes(w)) return false;
    const zeig = async () => { await k.b.zeigeTipp(w, 600); await sagt(k, 'eule', 'e.hintenSteht', { wer: figurName(w) }); };
    const sagtHinten = (x) => (x === S ? ['e.hintenIch'] : ['e.hintenSteht', { wer: figurName(x) }]);
    await frage(k, { fragt: 'eule', satz: 'e.letzter', antwort: { art: 'tippen', ziele: [...t.reihe], richtig: w, sagt: sagtHinten }, zaehlt: wer(k, t, p, 'An'), passt: async () => { await k.b.zeigeTipp(w, 600); await nickt(k); }, zeige: zeig });
    return true;
  },
  vorUns: (k, t) => wieViele(k, t, vorn(t), 'e.vorUns', t.reihe.slice(0, vorn(t)), 'e.vorUnsSind'),
  hinterUns: (k, t) => wieViele(k, t, hinten(t), 'e.hinterUns', t.reihe.slice(t.reihe.length - hinten(t)), 'e.hinterUnsSind'),
  stelle: (k, t) => welcheStelle(k, t, S, t.bedient ? 'e.stelleJetzt' : 'e.stelle'),
  euleStelle: (k, t) => welcheStelle(k, t, 'eule', 'e.euleStelle'),
  // Der Gast nennt seine Stelle, manchmal eine daneben. Ohne Gast sagt es die Eule von sich.
  async pruefen(k, t) {
    const w = t.gast ?? 'eule', p = t.reihe.indexOf(w) + 1, irrt = k.zufall() < 0.5, sagtN = irrt ? (p > 1 && k.zufall() < 0.5 ? p - 1 : p + 1) : p;
    await sagt(k, w, 'e.ichStelle', stelle(sagtN));
    await frage(k, { fragt: 'eule', satz: 'stimmt', antwort: { art: 'daumen', richtig: !irrt }, zaehlt: wer(k, t, p, 'Pr'), passt: irrt ? () => zaehleBis(k, t, p) : null, zeige: () => zaehleBis(k, t, p) });
    return true;
  },
};

// Wer steht an der Stelle p? Der Spieler tippt eine Figur in der Schlange an.
async function werStehtAn(k, t, p, satz) {
  if (!p || p > t.reihe.length) return false;
  const w = t.reihe[p - 1];
  await frage(k, {
    fragt: 'eule', satz, mit: stelle(p), antwort: { art: 'tippen', ziele: [...t.reihe], richtig: w, sagt: (x) => sagtStelle(x, p) }, zaehlt: wer(k, t, p),
    passt: async () => { await k.b.zeigeTipp(w, 600); await nickt(k); }, zeige: () => zaehleBis(k, t, p),
  });
  return true;
}

// Wie viele stehen vor uns, wie viele hinter uns? Zahlenkarten, die Wartenden lassen sich antippen.
async function wieViele(k, t, n, satz, dinge, sagN) {
  if (n < 1) return false;
  const sag = () => sagt(k, 'eule', n === 1 ? `${sagN}1` : sagN, { zahl: z(n) });
  await frage(k, {
    fragt: 'eule', satz, antwort: { art: 'karten', karten: karten(k, n), richtig: n, zaehlen: dinge, sagt: (x) => [x === 1 ? `${sagN}1` : sagN, { zahl: z(x) }] }, zaehlt: wertungZaehlen(k, 'S2.wievielte', n), passt: () => nickt(k),
    zeige: async () => { await zaehle(k, 'eule', dinge, 'zahl'); await sag(); },
  });
  return true;
}

// An welcher Stelle steht der Spieler, an welcher die Eule? Zahlenkarten.
async function welcheStelle(k, t, w, satz) {
  const p = t.reihe.indexOf(w) + 1;
  if (p < 2) return false;
  await frage(k, {
    fragt: 'eule', satz, antwort: { art: 'karten', karten: karten(k, p), richtig: p, zaehlen: t.reihe.filter((x) => x !== w), sagt: (x) => sagtStelle(w, x) }, zaehlt: wer(k, t, p, 'An'),
    passt: () => nickt(k), zeige: () => zaehleBis(k, t, p),
  });
  return true;
}

async function warten(k, lage) {
  const { b } = k, t = lage.t;
  // Die Gruppe stellt sich hinten an, Eule und Spieler direkt hintereinander.
  await sagt(k, 'eule', 'e.lang');
  t.reihe.push(...t.gruppe);
  await ruecke(k);
  // Hinter uns kommen noch welche.
  await sagt(k, 'G', 'e.nochWelche', {}, 'eule');
  t.reihe.push(...t.hinten);
  await gleichzeitig(k, t.hinten, (w) => b.geheZu(w, platz(t.reihe.indexOf(w))), 300);
  await schautAuf(k);
  // Fragen beim Warten: eine, solange alle stehen, eine, nachdem der Erste sein Eis hat. Dann rückt die Schlange vor.
  const offen = [...t.fragen];
  const stell = async () => {
    while (offen.length && t.gefragt < FRAGEN_MAX) if (await IN_DER_SCHLANGE[offen.shift()](k, t)) { await schautAuf(k); return; }
  };
  await stell();
  await bediene(k, t);
  t.bedient = true;
  await stell();
  while (!t.gruppe.includes(t.reihe[0])) await bediene(k, t);
  await sagt(k, S, 'e.wirDran');
  await schautAuf(k);
}

// ---------- Teil 3: Bestellen

// Die Sorte der Waffel j: die ihres Essers. Eine Waffel zu viel hat die des Spielers.
const sorteVon = (t, j) => t.wahl[t.esser[j]] ?? t.sorte;

// So viele Kugeln hat jede Waffel jetzt: Das Bild folgt der Zahl.
async function setze(k, t, j, kugeln) {
  t.kugeln[j] = kugeln;
  await k.b.wandle(t.waffeln[j], 'eis', { i: eis(sorteVon(t, j), kugeln) });
}

// Der Verkäufer gibt reihum eine Kugel auf jede Waffel, bis jede so viele hat wie die vollste oder wie ziel.
async function reihum(k, t, ziel, sagen = true) {
  for (let r = 0; r < ziel; r += 1) for (let j = 0; j < t.esser.length; j += 1) {
    if (t.kugeln[j] > r) continue;
    await setze(k, t, j, r + 1);
    if (sagen && r === 0) await sagt(k, t.V, 'e.fuerDich');
  }
}
const jederHat = (k, n) => (n === 1 ? sagt(k, k.lage.t.V, 'e.jederEine') : sagt(k, k.lage.t.V, 'e.jederHat', { zahl: z(n) }));

const BESTELLE = {
  // Reichen die Waffeln für alle? Manchmal ist es eine zu viel oder eine zu wenig.
  async waffel(k, t, P) {
    const { b } = k, n = t.waffeln.length, da = () => sagt(k, 'eule', n > P ? 'e.uebrig' : n < P ? 'e.fehlt' : 'e.reichenJa');
    await frage(k, { fragt: 'eule', satz: 'e.reichen', antwort: { art: 'daumen', richtig: n >= P }, zaehlt: zaehltFuer(k, 'S2.waffel', P), passt: da });
    if (n > P) await b.packe(t.waffeln.pop(), 'hinter');
    if (n < P) { await sagt(k, t.V, 'e.hole'); t.waffeln.push(await b.hole('eis', `halter:${n}`, { i: eis(sorteVon(t, n), 0) })); }
    t.kugeln = t.waffeln.map(() => 0);
    await reihum(k, t, 1);
  },
  // Der Spieler zieht die Kugeln einzeln auf die Waffeln. Was er liegen lässt, verteilt der Verkäufer reihum.
  async verteilen(k, t, P) {
    const { b } = k, K = 2 * P, vorrat = [], ziele = t.waffeln.map((_, j) => `halter:${j}`);
    for (let j = 0; j < K; j += 1) vorrat.push(await b.hole('kugel', `theke:${j}`, { i: sorteVon(t, j % P) }));
    await sagt(k, t.V, 'e.habe', { zahl: z(K) });
    await b.schaue('eule', S);
    await sagt(k, 'eule', 'e.gleich');
    t.gefragt += 1;
    let getan = 0;
    while (vorrat.length) {
      const w = await b.ziehe([...vorrat], ziele, { ms: 8000 });
      const j = ziele.indexOf(w?.ziel);
      if (j < 0 || !vorrat.includes(w.ding)) break;
      vorrat.splice(vorrat.indexOf(w.ding), 1);
      await b.packe(w.ding, ziele[j], { ms: 200 });
      await setze(k, t, j, Math.min(3, t.kugeln[j] + 1));
      getan += 1;
    }
    await b.raeumeAntworten();
    const gleich = !vorrat.length && t.kugeln.every((x) => x === 2);
    if (getan) { k.tag.ohneAntwort = 0; werteAntwort(k, zaehltFuer(k, 'S2.kugeln', 2, ([, q]) => q === 'Ma'), gleich); }
    if (!gleich) {
      // Der Verkäufer verteilt noch einmal reihum, und alle sehen es.
      await gleichzeitig(k, vorrat, (d) => b.packe(d, 'hinter', { ms: 200 }), 60);
      for (let j = 0; j < P; j += 1) await setze(k, t, j, 0);
      await reihum(k, t, 2);
    }
    await jederHat(k, 2);
  },
  // Sechs Kugeln für drei: Wie viele bekommt jeder?
  async vorhersagen(k, t, P) {
    const je = 1 + Math.floor(k.zufall() * 2), K = je * P;
    await sagt(k, t.V, 'e.fuer', { Z: Z(K), zahl: z(P) });
    await frage(k, { fragt: 'eule', satz: 'e.wieViele', antwort: { art: 'karten', karten: karten(k, je), richtig: je }, zaehlt: zaehltFuer(k, 'S2.kugeln', je, ([, q]) => q === 'Vo') });
    await reihum(k, t, je);
    await jederHat(k, je);
  },
  // In der Theke liegen die Kugeln im Muster. Eine fehlt: Welche kommt als nächste?
  async stapel(k, t) {
    const { b } = k, a = Math.floor(k.zufall() * 3), c = (a + 1 + Math.floor(k.zufall() * 2)) % 3, reihe = [];
    for (let j = 0; j < 4; j += 1) reihe.push(await b.hole('kugel', `theke:${j}`, { i: j % 2 ? c : a }));
    const legt = async () => { reihe.push(await b.hole('kugel', 'theke:4', { i: a })); };
    await alleSchauen(k, 'theke:4');
    await sagt(k, t.V, 'e.welche');
    await frage(k, {
      fragt: 'eule', satz: 'e.naechste', antwort: { art: 'tippen', ziele: [t.sorten[a], t.sorten[c]], richtig: t.sorten[a] }, zaehlt: zaehltFuer(k, 'S2.stapel', 2), passt: legt,
      zeige: async () => { await sagt(k, 'eule', 'e.muster', { A: SORTEN[a], a: SORTEN[a], b: SORTEN[c] }); await legt(); },
    });
    t.theke = reihe;
    await reihum(k, t, 1);
  },
  // Der Verkäufer legt sieben Kugeln in einer langen Reihe vorn in die Theke, in einem Muster mit drei Stücken.
  // weiter: Sechs liegen, welche kommt als siebte? luecke: Eine fehlt, der Spieler zieht die passende hinein.
  // falsch: Eine ist vertauscht, der Spieler tippt sie an. Danach gibt es für jeden eine Kugel.
  async muster(k, t) {
    const { b } = k, V = t.V, wie = t.musterWie, farben = mische([0, 1, 2], k.zufall);
    const kern = KERNE[Math.floor(k.zufall() * (wie === 'weiter' ? 3 : KERNE.length))].map((x) => farben[x]), N = 7;
    const soll = Array.from({ length: N }, (_, j) => kern[j % 3]), reihe = [];
    const stelle = wie === 'weiter' ? 6 : 3 + Math.floor(k.zufall() * 3), anders = [0, 1, 2].filter((x) => x !== soll[stelle]);
    const falsch = wie === 'falsch' ? anders[Math.floor(k.zufall() * anders.length)] : null;
    t.muster = { kern, soll, stelle, falsch };
    const lege = async (j, sorte) => { reihe[j] = await b.hole('kugel', `muster:${j}`, { i: sorte, s: 0.9 }); };
    await sagt(k, V, 'e.reihe');
    for (let j = 0; j < N; j += 1) if (j !== stelle || wie === 'falsch') await lege(j, j === stelle ? falsch : soll[j]);
    // So klingt das Muster: Der Verkäufer zeigt die ersten sechs Plätze und sagt den Kern zweimal, dann die gesuchte Kugel.
    const sprich = async () => {
      for (let j = 0; j < 6; j += 1) await b.zeigeTipp(`muster:${j}`, 220);
      await sagt(k, V, 'e.kernZwei', { a: SORTEN[kern[0]], b: SORTEN[kern[1]], c: SORTEN[kern[2]] });
      await sagt(k, V, { weiter: 'e.dannKommt', luecke: 'e.inDieLuecke', falsch: 'e.hierhin' }[wie], { Sorte: SORTEN[soll[stelle]] });
    };
    await alleSchauen(k, 'theke:3');
    const zaehlt = zaehltFuer(k, 'S2.muster', 2, ([f, q]) => MUSTER_P[`${f}·${q}`] === wie);
    if (wie === 'weiter') {
      await b.zeigeTipp('muster:6', 600);
      await frage(k, {
        fragt: 'eule', satz: 'e.naechste', antwort: { art: 'tippen', ziele: [...t.sorten], richtig: t.sorten[soll[6]] }, zaehlt,
        passt: () => lege(6, soll[6]), zeige: async () => { await sprich(); await lege(6, soll[6]); },
      });
    } else if (wie === 'falsch') {
      await sagt(k, 'G', 'e.stimmtNicht', {}, null);
      const zeig = async () => { await b.zeigeTipp(reihe[stelle], 600); await sagt(k, V, 'e.vertan'); };
      await frage(k, { fragt: 'eule', satz: 'e.wo', antwort: { art: 'tippen', ziele: [...reihe], richtig: reihe[stelle] }, zaehlt, passt: zeig, zeige: async () => { await sprich(); await zeig(); } });
      await b.packe(reihe[stelle], 'hinter', { ms: 250 });
      await lege(stelle, soll[stelle]);
    } else {
      // Drei Kugeln liegen auf den Bechern bereit, eine von jeder Sorte. Der Spieler zieht eine in die Lücke.
      await sagt(k, V, 'e.luecke');
      const bereit = [];
      for (let x = 0; x < 3; x += 1) bereit.push(await b.hole('kugel', `sorte:${x}`, { i: x }));
      await b.zeigeTipp(`muster:${stelle}`, 600);
      await b.schaue('eule', S);
      await sagt(k, 'eule', 'e.legstDu');
      t.gefragt += 1;
      const w = await b.ziehe([...bereit], [`muster:${stelle}`], { ms: 12000 });
      await b.raeumeAntworten();
      const ding = w?.ziel === `muster:${stelle}` && bereit.includes(w.ding) ? w.ding : null;
      if (ding) { k.tag.ohneAntwort = 0; werteAntwort(k, zaehlt, ding === bereit[soll[stelle]]); } else k.tag.ohneAntwort = (k.tag.ohneAntwort ?? 0) + 1;
      if (ding === bereit[soll[stelle]]) {
        await b.packe(ding, `muster:${stelle}`, { ms: 200 });
        reihe[stelle] = ding;
        bereit.splice(bereit.indexOf(ding), 1);
        await sagt(k, V, 'e.passt');
      } else {
        // Passt sie nicht, legt der Verkäufer sie zurück, spricht das Muster und nimmt die richtige.
        if (ding) { await b.packe(ding, `muster:${stelle}`, { ms: 200 }); await b.pause(400); await b.packe(ding, `sorte:${bereit.indexOf(ding)}`, { ms: 250 }); }
        await sprich();
        const recht = bereit[soll[stelle]];
        await b.packe(recht, `muster:${stelle}`, { ms: 300 });
        reihe[stelle] = recht;
        bereit.splice(bereit.indexOf(recht), 1);
      }
      await gleichzeitig(k, bereit, (d) => b.packe(d, 'hinter', { ms: 200 }), 60);
    }
    t.theke = reihe;
    await reihum(k, t, 1);
  },
  // Der andere möchte weniger Kugeln als der Spieler. Die Waffeln stehen nebeneinander im Halter: Man sieht, was übersteht.
  async mehr(k, t) {
    const { b } = k, G = t.gast, iS = t.esser.indexOf(S), iO = t.esser.indexOf(G ?? 'eule'), mit = G ? 'G' : 'E', wie = t.mehrWie;
    const [a, c] = [[2, 1], [3, 1], [3, 2]][Math.floor(k.zufall() * 3)], d = a - c, zaehlt = zaehltFuer(k, 'S2.mehr', a, ([, q]) => q === MEHR_P[wie]);
    const fuelle = async () => { for (let j = 0; j < t.esser.length; j += 1) for (let x = 1; x <= (j === iO ? c : a); x += 1) await setze(k, t, j, x); };
    const mehrSind = (n = d) => (n === 1 ? sagt(k, 'eule', 'e.eineMehr') : sagt(k, 'eule', 'e.nMehr', { zahl: z(n) }));
    const zeig = async () => { await b.zeigeTipp(t.waffeln[iO], 500); await b.zeigeTipp(t.waffeln[iS], 500); await mehrSind(); };
    // Hat die Figur des Spielers die Antwort schon gesagt, zeigt die Eule nur auf die Waffeln und nickt.
    const sieh = async () => { await b.zeigeTipp(t.waffeln[iO], 500); await b.zeigeTipp(t.waffeln[iS], 500); await nickt(k); };
    const ichMehr = { sagt: ['e.ichNMehr', 'e.ichEineMehr'] };
    await sagt(k, 'G', c === 1 ? 'e.nur1' : 'e.nurN', { zahl: z(c) });
    await b.schaue(t.V, S);
    await sagt(k, t.V, 'e.duBekommst', { zahl: z(a) });
    if (wie === 'vorhersagen') {
      await frage(k, { fragt: 'eule', satz: `e.bekommstMehr.${mit}`, mit: G ? { gast: G } : {}, antwort: { art: 'karten', karten: karten(k, d), richtig: d, sagt: ['e.ichNBekomme', 'e.ichEineBekomme'] }, zaehlt, passt: async () => { await fuelle(); await sieh(); }, zeige: async () => { await fuelle(); await zeig(); } });
      return;
    }
    await fuelle();
    if (wie === 'erkennen') await frage(k, { fragt: 'eule', satz: `e.hastMehr.${mit}`, mit: G ? { gast: G } : {}, antwort: { art: 'karten', karten: karten(k, d), richtig: d, ...ichMehr }, zaehlt, passt: sieh, zeige: zeig });
    else if (wie === 'pruefen') {
      const meint = k.zufall() < 0.5 ? d : 3 - d;
      await sagt(k, G, meint === 1 ? 'e.eineMehr' : 'e.nMehr', { zahl: z(meint) });
      await frage(k, { fragt: 'eule', satz: 'stimmt', antwort: { art: 'daumen', richtig: meint === d }, zaehlt, passt: meint === d ? sieh : zeig, zeige: zeig });
    } else {
      // Der Spieler legt Kugeln aus der Theke auf die andere Waffel, bis beide gleich viele haben.
      const vorrat = [], ziel = `halter:${iO}`;
      for (let j = 0; j < 2; j += 1) vorrat.push(await b.hole('kugel', `theke:${j}`, { i: sorteVon(t, iO) }));
      await sagt(k, 'eule', 'e.sollGleich');
      await b.zeigeTipp(t.waffeln[iO], 500);
      await b.schaue('eule', S);
      await sagt(k, 'eule', 'e.legstKugeln');
      t.gefragt += 1;
      let getan = 0;
      while (vorrat.length && t.kugeln[iO] < 3) {
        const w = await b.ziehe([...vorrat], [ziel], { ms: getan ? 5000 : 12000 });
        if (w?.ziel !== ziel || !vorrat.includes(w.ding)) break;
        vorrat.splice(vorrat.indexOf(w.ding), 1);
        await b.packe(w.ding, ziel, { ms: 200 });
        await setze(k, t, iO, t.kugeln[iO] + 1);
        getan += 1;
      }
      await b.raeumeAntworten();
      if (getan) { k.tag.ohneAntwort = 0; werteAntwort(k, zaehlt, t.kugeln[iO] === a); } else k.tag.ohneAntwort = (k.tag.ohneAntwort ?? 0) + 1;
      await gleichzeitig(k, vorrat, (x) => b.packe(x, 'hinter', { ms: 200 }), 60);
      if (t.kugeln[iO] > a) { await sagt(k, t.V, 'e.eineZuViel'); await setze(k, t, iO, a); }
      if (t.kugeln[iO] < a) { await mehrSind(a - t.kugeln[iO]); await sagt(k, t.V, 'e.legeDazu'); while (t.kugeln[iO] < a) await setze(k, t, iO, t.kugeln[iO] + 1); }
      await sagt(k, 'eule', 'e.jetztGleich');
    }
  },
  async ohne(k, t) {
    await reihum(k, t, 1);
  },
};

async function bestellen(k, lage) {
  const { b } = k, t = lage.t, P = t.esser.length;
  await b.schaue(t.V, S);
  // Der Verkäufer grüßt, und alle grüßen zurück: jeder mit seinem Wort.
  const sag = (w, s) => sagt(k, w, s);
  // Ist heute das Begrüßungs-Rätsel dran, wird vorher geraten: wie der Verkäufer grüßt, oder wie der Spieler
  // ihn gleich grüßt (../raetsel.js).
  const spiel = spielVon(k), um = raetselHier(spiel, t.V);
  for (const w of [t.V, S, t.gast, 'eule'].filter(Boolean)) {
    if (um === 'gast' && w === t.V) await gruessRaetsel(regieVon(k), { wer: w, spiel });
    else if (um === 'selbst' && w === S) await gruessRaetsel(regieVon(k), { wer: S, gegenueber: t.V, spiel });
    else await sag(w, grussVon(w));
  }
  await sagt(k, t.V, 'e.gutenTag');
  // Jeder wählt seine Sorte selbst, der Reihe nach, wie sie anstehen. Die Eule erklärt nichts, sie sagt nur ihre
  // Sorte, wie der Gast. Der Spieler tippt seine an; es gibt kein Richtig und kein Falsch.
  for (const w of t.gruppe) {
    if (w === S) {
      await b.schaue(t.V, S);
      await sagt(k, t.V, 'e.sorte');
      const wahl = await hoere(k, { art: 'tippen', ziele: t.sorten, sagt: (w) => (t.sorten.includes(w) ? ['e.ichNehme', { Sorte: SORTEN[t.sorten.indexOf(w)] }] : null) });
      await b.raeumeAntworten();
      if (t.sorten.includes(wahl)) { t.sorte = t.sorten.indexOf(wahl); k.tag.ohneAntwort = 0; }
      t.wahl[S] = t.sorte;
      await sagt(k, t.V, 'e.gern', { Sorte: SORTEN[t.sorte] });
    } else {
      await b.zeigeTipp(t.sorten[t.wahl[w]], 400);
      await sagt(k, w, 'e.ichNehme', { Sorte: SORTEN[t.wahl[w]] });
    }
  }
  // Die Waffeln kommen in den Halter.
  const n = t.bestellen === 'waffel' ? P + [-1, 0, 1][Math.floor(k.zufall() * 3)] : P;
  for (let j = 0; j < n; j += 1) t.waffeln.push(await b.hole('eis', `halter:${j}`, { i: eis(sorteVon(t, j), 0) }));
  t.kugeln = t.waffeln.map(() => 0);
  await BESTELLE[t.bestellen](k, t, P);
  // Jeder bekommt sein Eis in die Hand.
  for (const [j, w] of t.esser.entries()) await b.nimm(w, t.waffeln[j]);
  await sagt(k, S, 'e.danke');
  await sagt(k, t.V, 'e.schmecken');
  await schautAuf(k);
}

// ---------- Teil 4: Auf der Bank

async function bank(k, lage) {
  const { b } = k, t = lage.t, G = t.gast, iS = t.esser.indexOf(S), iG = t.esser.indexOf(G);
  // Wir gehen zur Bank. Wer hinter uns stand, rückt vor und bekommt sein Eis.
  t.reihe = t.reihe.filter((w) => !t.gruppe.includes(w));
  await Promise.all([alleGehen(k, (w, i) => `bank:${i}`), ruecke(k)]);
  while (t.reihe.length) await bediene(k, t);
  await sagt(k, 'G', 'e.kalt');
  await sagt(k, S, 'e.meins', { Sorte: SORTEN[t.sorte] });
  // Der Gast hat schon eine Kugel gegessen: Wer hat mehr?
  if (G && t.bestellen !== 'mehr' && t.kugeln[iS] >= 2 && t.gefragt < FRAGEN_MAX) {
    await b.geste(G, 'kauen');
    await setze(k, t, iG, t.kugeln[iG] - 1);
    await sagt(k, G, 'e.duMehr');
    const mehr = t.waffeln[iS];
    await frage(k, { fragt: 'eule', satz: 'e.werMehr', antwort: { art: 'tippen', ziele: [t.waffeln[iG], mehr], richtig: mehr, sagt: 'e.hierMehr' }, zaehlt: null, passt: async () => { await b.zeigeTipp(mehr, 500); await nickt(k); } });
  }
  // Alle essen: Die Kugeln werden weniger, zuletzt verschwindet die Waffel.
  while (t.kugeln.some((x) => x > 0)) {
    await Promise.all(t.esser.map((w) => b.geste(w, 'kauen')));
    await gleichzeitig(k, [...t.kugeln.entries()].filter(([, x]) => x > 0), ([j, x]) => setze(k, t, j, x - 1), 0);
  }
  await gleichzeitig(k, t.esser, (w, j) => b.packe(t.waffeln[j], w, { ms: 300 }), 0);
  t.waffeln = [];
  // Wer am Rand sitzt, wirft die Servietten in den Mülleimer.
  const traegt = G ?? S, tuecher = [];
  for (const w of t.esser) tuecher.push(await b.hole('serviette', w));
  for (const d of tuecher) await b.nimm(traegt, d);
  await b.geheZu(traegt, 'muell');
  await gleichzeitig(k, tuecher, (d) => b.packe(d, 'muell', { ms: 300 }));
  t.gegessen = true;
  await schautAuf(k);
}

// ---------- Erste Klasse (E5, E6): Der Verkäufer hat noch Kugeln übrig und legt sie auf zwei Teller.

const TELLER = [{ x: 3.8 * 60, y: 5.1 * 60 }, { x: 7.8 * 60, y: 5.1 * 60 }];
const UEBRIG = {
  e5: 'S2.doppelt', e6: 'S2.paare', e14: 'S2.gruppen', e15: 'S2.aufteilen', e16: 'S2.rest', art: 'kugel', s: 1, max: 5,
  seiten: TELLER.map((p) => ({ ...p, y: p.y - 6, dx: 0.56 * 60, dy: 0.45 * 60, rx: 1.5 * 60, ry: 0.8 * 60 })),
  kommt: () => ({ x: 12.4 * 60, y: 4.9 * 60 }), geht: () => ({ x: 12.4 * 60, y: 4.9 * 60 }), bogen: 50,
  vor: 'ek.eis.vor', nach: 'ek.eis.nach',
};

async function uebrig(k, lage) {
  if (!hatZweiSeiten(k, UEBRIG)) return;
  const { b } = k, t = lage.t, teller = [];
  for (const p of TELLER) teller.push(await b.hole('teller', p, { s: 1.7 }));
  await zweiSeiten(k, UEBRIG);
  await gleichzeitig(k, teller, (d) => b.packe(d, 'wagen', { ms: 500 }), 100);
  await b.schaue(t.V, S);
}

// ---------- Erste Klasse (E10, E13): das Eis bezahlen, ein Glas mit Kaugummikugeln. Vor der Bank auf dem Boden.

const P = (x, y) => ({ x: x * 60, y: y * 60 });
const VOR_BANK = [P(4.6, 5.9), P(7.6, 5.9), P(10.4, 5.9)];
const bezahlen = (k, lage) => geld(k, { e10: 'S2.bezahlen', ort: VOR_BANK[1], orte: VOR_BANK, wer: lage.t.V, kasse: 'hinter', vor: 'ek.geld.bezahlen', ware: { Was: 'Das Eis' } });
const kaugummi = (k) => glas(k, { e13: 'S2.glas', ort: VOR_BANK[1], orte: VOR_BANK, vor: 'ek.glas.eis' });

// ---------- Teil 5: Weitergehen. Der Verkäufer klappt den Schirm zu und fährt weiter.

async function weiter(k, lage) {
  const { b } = k, t = lage.t;
  // Der Verkäufer verabschiedet sich, und alle verabschieden ihn.
  await b.geste(t.V, 'winken');
  await gruessen((w, s) => sagt(k, w, s), [t.V, S, t.gast, 'eule'], 'tschuess');
  await gleichzeitig(k, [...t.sorten, ...t.theke], (d) => b.packe(d, 'wagen', { ms: 150 }), 60);
  Object.assign(t, { sorten: [], theke: [] });
  await b.wandle(t.wagen, 'eiswagenzu');
  const faehrt = Promise.all([b.schiebe(t.wagen, 'wagen:aus', { ms: 2600 }), b.gleite(t.V, 'hinter:aus', { ms: 2600 })]);
  await alleSchauen(k, 'wagen');
  await sagWeiter(k, { id: 'e', A: S, B: 'G' });
  await faehrt;
  t.fort = true;
  await geheWeg(k, ['links']);
}

export default {
  platz: 'spielplatz',
  saetze,

  anfang(lage, besuch) {
    lage.gaeste = lage.gaeste.slice(0, 1);
    const t = lage.t = neueLage(lage, besuch, FASSUNGEN), zufall = besuch.zufall, V = verkaeufer(t.gast);
    const kugeln = t.kind.get('S2.kugeln')?.perspektive, stufe = lage.stufe ?? stufeFuer(besuch.stand);
    const mehr = t.kind.get('S2.mehr')?.perspektive, mehrWie = lage.mehrWie ?? MEHR.find((w) => MEHR_P[w] === mehr) ?? 'erkennen';
    const muster = t.kind.get('S2.muster'), musterWie = lage.musterWie ?? (muster ? MUSTER_P[muster.frage] : null) ?? 'weiter';
    const bestelle = mehr ? 'mehr' : kugeln === 'Ma' ? 'verteilen' : kugeln ? 'vorhersagen' : muster ? 'muster' : t.kind.has('S2.waffel') ? 'waffel' : t.kind.has('S2.stapel') ? 'stapel' : 'ohne';
    const bestellen = lage.bestellen ?? bestelle;
    // Unsere Gruppe in der Schlange: Eule und Spieler direkt hintereinander, mal die Eule vorn, mal der Spieler.
    // Der Gast steht vor oder hinter den beiden.
    const zwei = zufall() < 0.5 ? ['eule', S] : [S, 'eule'], gruppe = !t.gast ? zwei : zufall() < 0.5 ? [t.gast, ...zwei] : [...zwei, t.gast];
    const von = ([a, c]) => a + Math.floor(zufall() * (c - a + 1));
    // Wie viele Spielplatzkinder heute anstehen: so viele, dass zusammen mit unserer Gruppe und dem Verkäufer
    // TIERE_MIN bis TIERE_MAX Tiere da sind. Vor uns stehen genug für die Fragen, hinter uns wenigstens einer.
    const [vMin, vMax] = VORNE[stufe], wir = gruppe.filter((w) => w !== 'eule').length + 1;
    const frei = kinderFuer(t.gast, LANG, zufall).filter((x) => x !== V);
    const bis = Math.max(vMin + 1, Math.min(frei.length, TIERE_MAX - wir, LANG - gruppe.length));
    const n = von([Math.min(bis, Math.max(vMin + 1, TIERE_MIN - wir)), bis]);
    const h = von([Math.max(1, n - vMax), Math.min(HINTEN, n - vMin)]), v = n - h;
    const kinder = frei.slice(0, n);
    // Die Fragen beim Warten: was dem Spieler heute gehört, zuerst, dann gemischt aus seiner Stufe. Zwei, wenn
    // S2.wievielte heute ihm gehört oder beim Bestellen nichts gefragt wird, sonst eine.
    const pool = mische(STUFEN[stufe], zufall), p = t.kind.get('S2.wievielte')?.perspektive;
    const eigen = p ? pool.filter((f) => WARTEN_P[f] === p) : [];
    const zahl = t.kind.has('S2.wievielte') || bestellen === 'ohne' ? 2 : 1;
    const fragen = lage.fragen ?? [...eigen, ...pool.filter((f) => !eigen.includes(f))];
    // Gast und Eule wählen ihre Sorte selbst.
    const wahl = { eule: Math.floor(zufall() * 3), ...(t.gast ? { [t.gast]: Math.floor(zufall() * 3) } : {}) };
    Object.assign(t, {
      V, stufe, musterWie, kinder, vorne: kinder.slice(0, v), hinten: kinder.slice(v), gruppe, reihe: [], bedient: false,
      fragen: fragen.slice(0, Math.max(zahl, lage.fragen?.length ?? 0)), bestellen, mehrWie: mehrWie === 'pruefen' && !t.gast ? 'erkennen' : mehrWie,
      sorte: Math.floor(zufall() * 3), wahl, esser: [...t.da.slice(1).reverse(), 'eule'], waffeln: [], kugeln: [], sorten: [], theke: [],
      wagen: null, gegessen: false, fort: false,
    });
  },

  async aufbau(b, lage) {
    const t = lage.t, E = EISWAGEN, alle = [...t.kinder, t.V];
    const orte = [...t.kinder.map((_, i) => [E.schlange - i * E.schritt, 7.0]), [E.hinter.x, E.hinter.y]];
    await b.zeigeStation(spielplatzstelle(t.gast, { form: 'eis', kinder: alle, orte }));
    await b.setzeFigur('eule', 'eule', { draussen: 'links' });
    await b.setzeFigur(S, 'spieler', { draussen: 'links' });
    if (t.gast) await b.setzeFigur(t.gast, 0, { draussen: 'links' });
    for (const [i, w] of alle.entries()) await b.setzeFigur(w, i + 1, { draussen: w === t.V ? 'rechts' : 'links' });
    t.wagen = await b.hole('eiswagenzu', 'wagen:aus');
  },

  teile: [teil('ankommen', ankommen), teil('warten', warten), teil('bestellen', bestellen), teil('bank', bank), teil('bezahlen', bezahlen), teil('uebrig', uebrig), teil('glas', kaugummi), teil('weiter', weiter)],

  ende(lage) {
    const t = lage.t;
    if (!t.gegessen || t.waffeln.length) throw new Error('Am Ende hat noch jemand sein Eis in der Hand.');
    if (!t.fort) throw new Error('Am Ende steht der Eiswagen noch da.');
    if (t.da.length) throw new Error(`Am Ende sind noch am Eiswagen: ${t.da.join(', ')}`);
  },
};

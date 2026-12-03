// S1 „Rutsche“ nach dem freigegebenen Verlauf (docs/spielplatz-verlauf.md): ankommen, hinten anstellen, warten
// und vorrücken, rutschen, weitergehen.
//
// Anlass: Alle wollen rutschen. Anfangszustand: Drei oder vier Spielplatzkinder stehen in der Schlange, die
// Gruppe wartet links außerhalb des Bildes. Endzustand: Gast, Spieler und Eule sind gerutscht und aus dem Bild
// gegangen; wer noch wartet, steht weiter in der Schlange.
//
// Die Eule stellt sich mit an, gleich nach dem Spieler, und fragt von ihrem Platz in der Reihe aus. Sie fliegt,
// wo die anderen gehen: beim Vorrücken und auf den Turm der Rutsche.
import { spielplatzstelle, SCHLANGE_MAX } from '../../quer/kulissen/spielplatz.js';
import { inhalt } from '../../../inhalt/index.js';
import { dreiKarten } from '../picknick/gespraech.js';
import { figurName } from '../../sprache.js';
import saetze from './saetze.js';
import { falter, koerper } from '../erstklasse-raum.js';
import { striche } from '../erstklasse-alltag.js';
import { S, Z, z, sagt, nickt, alleSchauen, schautAuf, zaehle, zaehltFuer, frage, fragtSpieler, FRAGEN_MAX, teil, neueLage, mische, kinderFuer, stelle, sagWeiter, geheWeg, alleGehen } from './szene.js';

export const VORHABEN = inhalt.vorhaben.S1;
export const SKRIPT = { id: 'S1', ersetzt: [], lagen: {}, saetze: {} };
export const FASSUNGEN = { ankommen: 'AB', weiter: 'AB' };
// Was beim Warten geschehen kann. Je Besuch zwei davon.
export const EREIGNISSE = ['ruecken', 'kommen', 'gehen'];

const platz = (t, i) => `${t.weit ? 'weit' : 'reihe'}:${i}`;
const tippOrt = (t, i) => (t.weit ? `stelle:weit:${i}` : `stelle:${i}`);
const istKind = (t, w) => w != null && w !== S && w !== t.gast && w !== 'eule';
// Gehen und Fliegen: Die Eule fliegt, alle anderen gehen.
const geh = (k, w, o) => (w === 'eule' ? k.b.fliegeZu(w, o) : k.b.geheZu(w, o));
const karten = (k, n) => dreiKarten(n, k.zufall, { min: 1, max: Math.max(5, n + 2) });

// Alle in der Schlange gehen zugleich auf ihren Platz. Eine Lücke (null) bleibt frei.
const ruecke = (k) => Promise.all(k.lage.t.schlange.map((w, i) => (w ? geh(k, w, platz(k.lage.t, i)) : null)));

// Wer vorn steht, klettert die Leiter hinauf und rutscht hinunter.
async function rutscht(k, wer) {
  const { b } = k, t = k.lage.t;
  t.schlange = t.schlange.filter((x) => x !== wer);
  for (let j = 0; j < 3; j += 1) await b.geheZu(wer, `leiter:${j}`);
  await b.geheZu(wer, 'oben');
  await b.gleite(wer, 'unten', { ms: 1100 });
}

// Das vorderste Spielplatzkind rutscht und läuft weiter zum Sandkasten. Dabei rücken alle einen Platz vor.
async function naechster(k) {
  const { b } = k, t = k.lage.t, kind = t.schlange[0];
  await rutscht(k, kind);
  t.fort.push(kind);
  await Promise.all([b.geheZu(kind, 'rechts'), ruecke(k)]);
}

async function stelltSichAn(k, wer) {
  const t = k.lage.t;
  t.schlange.push(wer);
  await geh(k, wer, platz(t, t.schlange.length - 1));
}

// Die Eule stellt sich als Letzte der Gruppe hinten an.
async function euleStelltSichAn(k) {
  await sagt(k, 'eule', 'r.ichAuch');
  await stelltSichAn(k, 'eule');
}

// ---------- Teil 1: Ankommen. Vorn rutscht gerade eines.

async function ankommen(k, lage) {
  const { b } = k, t = lage.t;
  await alleGehen(k, (w, i) => (i ? `weg:${i - 1}` : 'weg:2'));
  await alleSchauen(k, 'leiter');
  if (t.fassung.ankommen === 'A') {
    await sagt(k, 'G', 'r.ankommen.A1', {}, S);
    if (t.gast) await sagt(k, S, 'r.ankommen.A2');
    await sagt(k, 'eule', 'r.ankommen.A3');
  } else {
    await sagt(k, S, 'r.ankommen.B1');
    await sagt(k, 'eule', 'r.ankommen.B2');
    await sagt(k, 'G', 'r.ankommen.B3', {}, null);
  }
  await sagt(k, t.schlange[0], 'r.dran');
  await naechster(k);
  await schautAuf(k);
}

// ---------- Teil 2: Anstellen

// Wer steht vorne? Der Spieler tippt ein Kind an.
async function werVorne(k, t) {
  const vorn = t.schlange[0];
  const zeig = async () => { await k.b.zeigeTipp(vorn, 600); await sagt(k, 'eule', 'r.vorneIst'); };
  await frage(k, { fragt: 'eule', satz: 'r.vorne', antwort: { art: 'tippen', ziele: [...t.schlange], richtig: vorn, sagt: (w) => ['r.ichVorne', { gast: w }] }, zaehlt: zaehltFuer(k, 'S1.erster', 1, ([, q]) => q === 'Er'), passt: zeig });
  if (t.gast) await stelltSichAn(k, t.gast);
  await sagt(k, S, 'r.hinten');
  await stelltSichAn(k, S);
  await euleStelltSichAn(k);
}

// Der Gast stellt sich an und nennt seine Stelle, manchmal eine daneben. Die Eule zählt von der Leiter her nach.
async function gastNennt(k, t) {
  const { b } = k, G = t.gast;
  await stelltSichAn(k, G);
  const p = t.schlange.length, irrt = k.zufall() < 0.5, sagtN = irrt ? (p > 1 ? p - 1 : p + 1) : p;
  await sagt(k, G, 'r.ichStelle', stelle(sagtN));
  const nach = async () => {
    await sagt(k, 'eule', 'r.zaehle');
    await zaehle(k, 'eule', t.schlange.slice(0, p), 'zahl');
    await b.schaue('eule', G);
    await sagt(k, 'eule', 'r.duStelle', stelle(p));
  };
  await frage(k, { fragt: 'eule', satz: 'stimmt', antwort: { art: 'daumen', richtig: !irrt }, zaehlt: zaehltFuer(k, 'S1.erster', p, ([, q]) => q === 'Pr'), passt: nach });
  await sagt(k, S, 'r.hinten');
  await stelltSichAn(k, S);
  await euleStelltSichAn(k);
}

// Ein Kind macht Platz und winkt. Der Spieler tippt die Stelle an, und seine Figur geht dorthin.
// lage: Die Eule sagt nicht die Stelle, sondern zwischen wem (R2 Machen): „Stellst du dich zwischen den Fuchs
// und den Igel?“ Steht vorn niemand, heißt es „vor den Igel“.
async function stellDichAn(k, t, lage = false) {
  const { b } = k;
  if (t.gast) await stelltSichAn(k, t.gast);
  const n = t.schlange.length, z = n >= 2 ? 2 + Math.floor(k.zufall() * (n - 1)) : 1, winkt = t.schlange[z - 1];
  t.schlange.splice(z - 1, 0, null);
  await ruecke(k);
  await b.geste(winkt, 'winken');
  await sagt(k, winkt, 'r.komm');
  const vor = z >= 2 ? t.schlange[z - 2] : null, wen = (w) => figurName(w, 'wen');
  const dort = () => (vor ? sagt(k, 'eule', 'r.duZwischen', { a: wen(vor), b: wen(winkt) }) : sagt(k, 'eule', 'r.duVor', { gast: winkt }));
  // Passt die Antwort, hat die Figur des Spielers schon gesagt, wohin sie geht: Die Eule nickt nur.
  const geht = async (gesagt = false) => { t.schlange[z - 1] = S; await b.geheZu(S, platz(t, z - 1)); await (gesagt ? nickt(k) : lage ? dort() : sagt(k, 'eule', 'r.dasIst', stelle(z))); };
  const ziele = t.schlange.map((_, i) => ({ ort: tippOrt(t, i), wert: i }));
  if (lage) {
    await frage(k, {
      fragt: 'eule', satz: vor ? 'r.zwischen' : 'r.vor', mit: vor ? { a: wen(vor), b: wen(winkt) } : { gast: winkt }, antwort: { art: 'tippen', ziele, richtig: z - 1, sagt: 'r.ichHier' },
      zaehlt: zaehltFuer(k, 'S1.lage', 2, ([, q]) => q === 'Ma'), passt: () => geht(true),
      zeige: async () => { await b.zeigeTipp(tippOrt(t, z - 1), 600); await geht(); },
    });
    return;
  }
  await frage(k, {
    fragt: 'eule', satz: 'r.stell', mit: stelle(z), antwort: { art: 'tippen', ziele, richtig: z - 1, sagt: (w) => (Number.isInteger(w) ? ['r.hierStelle', stelle(w + 1)] : null) },
    zaehlt: zaehltFuer(k, 'S1.anstellen', z), passt: () => geht(true),
    zeige: async () => {
      await sagt(k, 'eule', 'r.zaehle');
      await zaehle(k, 'eule', t.schlange.slice(0, z).map((w, i) => w ?? tippOrt(t, i)), 'zahl');
      await geht();
    },
  });
}

async function anstellen(k, lage) {
  const t = lage.t, erster = t.kind.get('S1.erster');
  if (fragtSpieler(k, 'S1.anstellen')) { await stellDichAn(k, t); await euleStelltSichAn(k); }
  else if (t.lageWie === 'Ma' && fragtSpieler(k, 'S1.lage')) { await stellDichAn(k, t, true); await euleStelltSichAn(k); }
  else if (erster?.perspektive === 'Pr' && t.gast) await gastNennt(k, t);
  else if (erster) await werVorne(k, t);
  else {
    if (t.gast) await stelltSichAn(k, t.gast);
    await sagt(k, S, 'r.hinten');
    await stelltSichAn(k, S);
    await euleStelltSichAn(k);
  }
  await schautAuf(k);
}

// ---------- Teil 3: Warten. Vorn rutscht eines nach dem anderen, und die Schlange ändert sich.

const EREIGNIS = {
  // Alle standen weit auseinander und rücken eng zusammen. Es sind noch gleich viele.
  async ruecken(k, t) {
    if (!t.weit) return;
    const n = t.schlange.length, eigen = fragtSpieler(k, 'S1.ruecken');
    await sagt(k, 'eule', 'r.eng');
    t.weit = false;
    await ruecke(k);
    await sagt(k, 'G', 'r.weniger', {}, null);
    const nach = async () => { await zaehle(k, 'eule', t.schlange, 'zahl'); await sagt(k, 'eule', 'r.immer', { zahl: z(n) }); };
    if (eigen) await frage(k, { fragt: 'eule', satz: 'r.gleich', antwort: { art: 'daumen', richtig: true }, zaehlt: zaehltFuer(k, 'S1.ruecken', n), passt: nach });
    else { await sagt(k, 'eule', 'r.zaehleNach'); await nach(); }
  },

  // Ein oder zwei Spielplatzkinder kommen und stellen sich hinten an.
  async kommen(k, t) {
    const vorher = t.schlange.length, dazu = t.spaeter.splice(0, Math.min(2, SCHLANGE_MAX - vorher));
    if (!dazu.length) return;
    const eigen = fragtSpieler(k, 'S1.kommen'), n = vorher + dazu.length;
    await alleSchauen(k, 'hinten');
    for (const w of dazu) await stelltSichAn(k, w);
    await sagt(k, 'eule', `r.kommen${dazu.length}${vorher === 1 ? 'e' : ''}`, { Z: Z(vorher) });
    const jetzt = () => sagt(k, 'eule', 'r.jetzt', { zahl: z(n) });
    if (eigen) {
      await frage(k, {
        fragt: 'eule', satz: 'r.wieJetzt', antwort: { art: 'karten', karten: karten(k, n), richtig: n, zaehlen: [...t.schlange], sagt: (w) => (w === 1 ? ['r.jetzt1'] : ['r.jetzt', { zahl: z(w) }]) }, zaehlt: zaehltFuer(k, 'S1.kommen', n), passt: () => nickt(k),
        zeige: async () => { await sagt(k, 'eule', 'zahl', { Z: Z(vorher) }); await zaehle(k, 'eule', dazu, 'zahl', (i) => ({ Z: Z(vorher + i + 1) })); await jetzt(); },
      });
    } else await jetzt();
  },

  // Ein oder zwei Spielplatzkinder werden gerufen und laufen nach Hause. Die anderen rücken auf.
  async gehen(k, t) {
    const { b } = k, kinder = t.schlange.filter((w) => istKind(t, w));
    if (!kinder.length) return;
    const fort = mische(kinder, k.zufall).slice(0, Math.min(kinder.length, 1 + Math.floor(k.zufall() * 2))), eigen = fragtSpieler(k, 'S1.gehen');
    for (const w of fort) { await b.geste(w, 'winken'); t.schlange = t.schlange.filter((x) => x !== w); t.fort.push(w); }
    await Promise.all(fort.map((w) => b.geheZu(w, 'hinten')));
    await ruecke(k);
    const n = t.schlange.length;
    await sagt(k, 'G', `r.gehen${fort.length}`);
    const noch = () => sagt(k, 'eule', 'r.noch', { zahl: z(n) });
    if (eigen) {
      await frage(k, {
        fragt: 'eule', satz: 'r.wieNoch', antwort: { art: 'karten', karten: karten(k, n), richtig: n, zaehlen: [...t.schlange], sagt: (w) => ['r.noch', { zahl: z(w) }] }, zaehlt: zaehltFuer(k, 'S1.gehen', n), passt: () => nickt(k),
        zeige: async () => { await zaehle(k, 'eule', t.schlange, 'zahl'); await noch(); },
      });
    } else await noch();
  },
};

// Lage in der Reihe (R2): Wer steht vor dir, wer hinter dir? Oder jemand sagt es, und der Spieler prüft.
// Erkennen: Der Spieler tippt die Figur an. Prüfen: Der Gast (sonst die Eule über ein Kind) sagt, wo er steht.
async function woInDerReihe(k, t) {
  const { b } = k, i = t.schlange.indexOf(S), vorn = t.schlange[i - 1], hinten = t.schlange[i + 1] ?? null;
  t.lageGefragt = true;
  if (!vorn) return;
  const zeig = async (w) => { await b.zeigeTipp(w, 600); await sagt(k, 'eule', w === vorn ? 'r.stehtVor' : 'r.stehtHinter', { gast: w }); };
  if (t.lageWie === 'Er') {
    // Steht die Eule hinter dem Spieler, fragt sie nicht nach sich selbst.
    const wer = hinten && hinten !== 'eule' && k.zufall() < 0.5 ? hinten : vorn;
    await frage(k, {
      fragt: 'eule', satz: wer === vorn ? 'r.werVor' : 'r.werHinter', antwort: { art: 'tippen', ziele: t.schlange.filter((w) => w && w !== S), richtig: wer, sagt: (w) => [wer === vorn ? 'r.vorMir' : 'r.hinterMir', { gast: w }] },
      zaehlt: zaehltFuer(k, 'S1.lage', 2, ([, q]) => q === 'Er'), passt: async () => { await b.zeigeTipp(wer, 600); await nickt(k); }, zeige: () => zeig(wer),
    });
    return;
  }
  // Prüfen: Wer direkt vor dem Spieler steht, sagt „vor dir“ oder „hinter dir“. Ist es der Gast, sagt er es selbst.
  const recht = k.zufall() < 0.5, satz = recht ? 'r.stehtVor' : 'r.stehtHinter';
  if (vorn === t.gast) await sagt(k, t.gast, recht ? 'r.ichVor' : 'r.ichHinter');
  else { await b.zeigeTipp(vorn, 500); await sagt(k, 'eule', satz, { gast: vorn }); }
  await frage(k, { fragt: 'eule', satz: 'stimmt', antwort: { art: 'daumen', richtig: recht }, zaehlt: zaehltFuer(k, 'S1.lage', 2, ([, q]) => q === 'Pr'), passt: async () => { if (!recht) return zeig(vorn); await b.zeigeTipp(vorn, 600); await nickt(k); }, zeige: () => zeig(vorn) });
}

// An welcher Stelle stehst du jetzt? Die Kinder lassen sich antippen.
async function welcheStelle(k, t) {
  const p = t.schlange.indexOf(S) + 1;
  const bist = () => sagt(k, 'eule', 'r.duJetzt', stelle(p));
  t.stelleGefragt = true;
  await frage(k, {
    fragt: 'eule', satz: 'r.wievielte', antwort: { art: 'karten', karten: karten(k, p), richtig: p, zaehlen: [...t.schlange], sagt: (w) => ['r.ichStelle', stelle(w)] }, zaehlt: zaehltFuer(k, 'S1.erster', p, ([, q]) => q === 'Er'), passt: () => nickt(k),
    zeige: async () => { await sagt(k, 'eule', 'r.zaehle'); await zaehle(k, 'eule', t.schlange.slice(0, p), 'zahl'); await bist(); },
  });
}

async function warten(k, lage) {
  const t = lage.t, offen = [...t.ereignisse];
  for (;;) {
    if (offen.length) { await EREIGNIS[offen.shift()](k, t); await schautAuf(k); }
    if (!t.lageGefragt && (t.lageWie === 'Er' || t.lageWie === 'Pr') && fragtSpieler(k, 'S1.lage') && t.schlange.indexOf(S) > 0) { await woInDerReihe(k, t); await schautAuf(k); }
    if (!istKind(t, t.schlange[0])) { if (offen.length) continue; break; }
    await naechster(k);
    if (!t.stelleGefragt && t.gefragt < Math.min(2, FRAGEN_MAX) && t.schlange.indexOf(S) > 0) await welcheStelle(k, t);
  }
}

// ---------- Teil 4: Rutschen

// Die Figur des Spielers klettert und rutscht von selbst.
async function spielerRutscht(k, t) {
  const { b } = k;
  t.schlange = t.schlange.filter((x) => x !== S);
  for (let j = 0; j < 3; j += 1) await b.geheZu(S, `leiter:${j}`);
  await b.geheZu(S, 'oben');
  await b.gleite(S, 'unten', { ms: 1100 });
  await Promise.all([b.geheZu(S, 'ab:1'), ruecke(k)]);
  t.gerutscht += 1;
}

// Die Eule fliegt auf den Turm, rutscht hinunter und wartet unten bei den anderen.
async function euleRutscht(k, t) {
  const { b } = k;
  t.schlange = t.schlange.filter((x) => x !== 'eule');
  await b.fliegeZu('eule', 'oben');
  await b.gleite('eule', 'unten', { ms: 1100 });
  await Promise.all([b.fliegeZu('eule', 'ab:2'), ruecke(k)]);
  t.euleGerutscht = true;
}

async function rutschen(k, lage) {
  const { b } = k, t = lage.t, G = t.gast;
  let nochmal = false, gefragt = false;
  const gruppeSteht = () => t.schlange.some((w) => w === S || w === 'eule' || (G && w === G));
  while (gruppeSteht()) {
    const vorn = t.schlange[0];
    if (vorn === G) {
      await sagt(k, G, 'r.ichDran');
      await rutscht(k, G);
      await Promise.all([b.geheZu(G, 'ab:0'), ruecke(k)]);
    } else if (vorn === 'eule') {
      await sagt(k, 'eule', 'r.ichDran');
      await euleRutscht(k, t);
    } else if (vorn === S) {
      if (!nochmal) { await b.schaue('eule', S); await sagt(k, 'eule', 'r.duDran'); await sagt(k, S, 'r.klettere'); }
      await spielerRutscht(k, t);
    } else await naechster(k);
    // Sind alle aus der Gruppe unten: Noch einmal? Dann stellt sich die Figur wieder hinten an und rutscht ein zweites Mal.
    if (!gefragt && t.gerutscht && !gruppeSteht()) {
      gefragt = true;
      await b.schaue('eule', S);
      await sagt(k, 'eule', 'r.nochmal');
      const ja = (await b.daumen({ ms: 8000 })) === true;
      await b.raeumeAntworten();
      if (ja) {
        nochmal = true;
        await sagt(k, S, 'r.hintenNochmal');
        await b.geheZu(S, 'vorbei');
        await stelltSichAn(k, S);
      }
    }
  }
  await schautAuf(k);
}

// ---------- Erste Klasse (E7, E8): Schmetterlinge am Zaun, vergessene Spielsachen an der Rutsche.

const P = (x, y) => ({ x: x * 60, y: y * 60 });
const FALTER = {
  e7: 'S1.falter', s: 1, orte: [P(5.4, 2.0), P(7.7, 2.0), P(10.1, 2.0)], mitte: P(7.7, 2.0),
  lose: [P(5.4, 3.4), P(7.7, 3.4), P(10.1, 3.4)], kommt: P(-3, 0.5), weg: P(24, -1.5),
};
const ROLLEN = {
  e8: 'S1.rollen', probe: 'rutsche', s: 1.3, orte: [P(12.3, 7.7), P(13.9, 7.7), P(15.5, 7.7)], weg: P(14, 10.5),
  oben: P(12.4, 4.0), bahn: [P(14.0, 4.6), P(15.6, 5.7), P(16.6, 6.6), P(17.6, 7.0)], vor: 'ek.koerper.spielsachen',
};

// ---------- Teil 5: Weitergehen

async function weiter(k, lage) {
  await sagWeiter(k, { id: 'r', A: 'G', B: S });
  await geheWeg(k, ['vorbei', 'heim']);
}

export default {
  platz: 'spielplatz',
  saetze,

  anfang(lage, besuch) {
    lage.gaeste = lage.gaeste.slice(0, 1);
    const t = lage.t = neueLage(lage, besuch, FASSUNGEN), zufall = besuch.zufall;
    // Was beim Warten geschieht: zuerst, wozu der Spieler heute gefragt wird, dann anderes. Zusammenrücken kommt zuerst.
    const eigen = EREIGNISSE.filter((e) => t.kind.has(`S1.${e}`)), rest = mische(EREIGNISSE.filter((e) => !eigen.includes(e)), zufall);
    t.ereignisse = lage.ereignisse ?? [...eigen, ...rest].slice(0, 2).sort((a, b) => EREIGNISSE.indexOf(a) - EREIGNISSE.indexOf(b));
    // Stehen alle weit auseinander, passen weniger in die Reihe. Kommen beim Warten welche dazu, muss hinter
    // Gast, Spieler und Eule noch Platz sein.
    const weit = t.ereignisse.includes('ruecken'), n = t.raum <= 3 ? 2 : 3 + (!weit && !t.ereignisse.includes('kommen') && zufall() < 0.5 ? 1 : 0), alle = kinderFuer(t.gast, n + 2, zufall);
    // Lage in der Reihe (R2): Machen beim Anstellen, Erkennen und Prüfen beim Warten.
    const lageWie = lage.lageWie ?? t.kind.get('S1.lage')?.perspektive ?? null;
    Object.assign(t, { kinder: alle.slice(0, n), spaeter: alle.slice(n), schlange: alle.slice(0, n), fort: [], weit, gerutscht: 0, stelleGefragt: false, lageWie, lageGefragt: false });
  },

  async aufbau(b, lage) {
    const t = lage.t, alle = [...t.kinder, ...t.spaeter];
    await b.zeigeStation(spielplatzstelle(t.gast, { form: 'rutsche', kinder: alle, weit: t.weit }));
    await b.setzeFigur('eule', 'eule', { draussen: 'links' });
    await b.setzeFigur(S, 'spieler', { draussen: 'links' });
    if (t.gast) await b.setzeFigur(t.gast, 0, { draussen: 'links' });
    for (const [i, w] of alle.entries()) await b.setzeFigur(w, i + 1, { draussen: i >= t.kinder.length ? 'links' : false });
  },

  teile: [teil('ankommen', ankommen), teil('anstellen', anstellen), teil('warten', warten), teil('rutschen', rutschen), teil('falter', (k) => falter(k, FALTER)), teil('rollen', (k) => koerper(k, ROLLEN)), teil('striche', (k) => striche(k, { e12: 'S1.striche', ort: P(5.0, 5.6), farbe: 3, vor: 'ek.striche.rutschen', dazu: 'ek.striche.rutschenDazu' })), teil('weiter', weiter)],

  ende(lage) {
    const t = lage.t;
    if (!t.gerutscht) throw new Error('Am Ende ist der Spieler nicht gerutscht.');
    if (!t.euleGerutscht) throw new Error('Am Ende ist die Eule nicht gerutscht.');
    if (t.schlange.includes(S) || t.schlange.includes('eule') || (t.gast && t.schlange.includes(t.gast)) || t.schlange.includes(null)) throw new Error('Am Ende steht noch jemand aus der Gruppe in der Schlange.');
    if (t.da.length) throw new Error(`Am Ende sind noch an der Rutsche: ${t.da.join(', ')}`);
  },
};

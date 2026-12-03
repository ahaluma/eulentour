// S3 „Hüpfkästchen“ nach dem freigegebenen Verlauf (docs/spielplatz-verlauf.md): ankommen, abwechselnd den
// Stein werfen und zu ihm hüpfen, bis beide auf der Zehn stehen, weitergehen.
//
// Anlass: Jemand hat ein Hüpfkästchen gemalt. Anfangszustand: Der Stein liegt neben der Bahn, die Gruppe wartet
// links außerhalb des Bildes. Endzustand: Beide standen auf der Zehn, der Stein liegt wieder neben der Bahn,
// kein Blatt liegt mehr auf einer Zahl, alle sind aus dem Bild gegangen.
import { spielplatzstelle } from '../../quer/kulissen/spielplatz.js';
import { inhalt } from '../../../inhalt/index.js';
import { gross, figurName } from '../../sprache.js';
import { dreiKarten } from '../picknick/gespraech.js';
import saetze from './saetze.js';
import { zahlenreihe, behauptung } from '../erstklasse.js';
import { S, Z, z, sagt, alleSchauen, schautAuf, zaehltFuer, frage, FRAGEN_MAX, teil, neueLage, mische, sagWeiter, geheWeg, gleichzeitig, alleGehen } from './szene.js';

export const VORHABEN = inhalt.vorhaben.S3;
export const SKRIPT = { id: 'S3', ersetzt: [], lagen: {}, saetze: {} };
export const FASSUNGEN = { ankommen: 'AB', weiter: 'AB' };
export const ENDE = 10;
// Welche Frage zu welchem Schritt und welchen Perspektiven gehört. S3.wuerfel entfällt mit dem Stein. Die Zahl
// unter dem Stein lesen und als Karte finden zählt für Ziffern erkennen und anwenden (Z20).
export const FRAGEN = {
  lesen: ['S3.zahl', 'An', 'Er'], spring: ['S3.zahl', 'Ma'], huepf: ['S3.huepfen', 'Ma'], pruefe: ['S3.huepfen', 'Pr'],
  werWeiter: ['S3.wer', 'Er'], wieViele: ['S3.wer', 'Vo'], fehlen: ['S3.wer', 'An'], laub: ['S3.laub', 'An'],
  zehnEr: ['S3.zehn', 'Er'], zehnPr: ['S3.zehn', 'Pr'],
};
// Erste Klasse: Die lange Reihe bis zwanzig kommt am Ende, wenn beide auf der Zehn stehen.
export const REIHE = ['S3.reihe', 'S3.rueckwaerts'];
const reiheOrt = (n) => ({ x: (2.9 + (n - 10.5) * 1.55) * 60, y: 4.3 * 60 });
// Diese Fragen gehören zu einem Wurf des Spielers.
const BEIM_WURF = ['lesen', 'spring', 'huepf', 'wieViele'];

const wertung = (k, art, n) => zaehltFuer(k, FRAGEN[art][0], n, ([, q]) => FRAGEN[art].slice(1).includes(q));
const karten = (k, n, max = ENDE) => dreiKarten(n, k.zufall, { min: 1, max: Math.max(max, n + 2, 3) });
const felder = (n) => (n === 1 ? ['1', {}] : ['', { zahl: z(n) }]);

// Würfe, die zusammen genau bis zur Zehn führen: drei oder vier, jeder ein bis vier Felder weit.
export function wuerfe(zufall) {
  for (;;) {
    const w = Array.from({ length: 3 + Math.floor(zufall() * 2) }, () => 1 + Math.floor(zufall() * 4));
    if (w.reduce((a, b) => a + b, 0) === ENDE) return w;
  }
}
const summen = (w) => w.map((_, i) => w.slice(0, i + 1).reduce((a, b) => a + b, 0));

// Eine Figur hüpft Feld für Feld. Die Eule fliegt von Feld zu Feld. zaehlt: Die Eule zählt die Sprünge mit.
async function huepfe(k, wer, von, bis, zaehlt = true) {
  const { b } = k, t = k.lage.t;
  for (let f = von + 1; f <= bis; f += 1) {
    if (wer === 'eule') await b.fliegeZu('eule', `feld:${f}:${t.spur[wer]}`);
    else await b.gleite(wer, `feld:${f}:${t.spur[wer]}`, { ms: 450, bogen: 46 });
    if (zaehlt) await sagt(k, 'eule', 'zahl', { Z: Z(f - von) });
  }
}
const sagFelder = (k, wer, schluessel, n) => { const [e, mit] = felder(n); return sagt(k, wer, `${schluessel}${e}`, mit); };

// ---------- Teil 1: Ankommen

async function ankommen(k, lage) {
  const { b } = k, t = lage.t;
  await alleGehen(k, (w, i) => (i ? `weg:${i - 1}` : t.gast ? 'an:zaun' : 'sitz:eule'));
  await alleSchauen(k, 'feld:5');
  if (t.fassung.ankommen === 'A') {
    await sagt(k, 'G', 'h.ankommen.A1', {}, S);
    await sagt(k, 'eule', 'h.ankommen.A2');
    if (t.gast) await sagt(k, S, 'h.ankommen.A3');
  } else {
    await sagt(k, S, 'h.ankommen.B1');
    await alleSchauen(k, t.stein);
    await sagt(k, 'G', 'h.ankommen.B2', {}, null);
    await sagt(k, 'eule', 'h.ankommen.B3');
  }
  // Beide stellen sich vor das erste Feld. Ohne Gast hüpft die Eule mit.
  if (t.mit === 'eule') await b.fliegeZu('eule', 'feld:0:0'); else await b.geheZu(t.mit, 'feld:0:0');
  await b.geheZu(S, 'feld:0:1');
  await b.schiebe(t.stein, 'stein:0:0', { ms: 600 });
  await schautAuf(k);
}

// ---------- Teil 2: Stein werfen und hüpfen

// Was beim Wurf des Spielers gefragt wird, nachdem der Stein gelandet ist.
const NACH_WURF = {
  // Auf welcher Zahl liegt der Stein?
  async lesen(k, t, p, ziel) {
    await frage(k, { fragt: 'eule', satz: 'h.lesen', antwort: { art: 'karten', karten: karten(k, ziel), richtig: ziel }, zaehlt: wertung(k, 'lesen', ziel), passt: async () => { await k.b.zeigeTipp(`zahl:${ziel}`, 500); await sagt(k, 'eule', 'h.liegt', { Z: Z(ziel) }); } });
    await huepfe(k, S, p, ziel);
  },
  // Wie viele Felder sind es bis zum Stein? Danach hüpft die Figur, und die Eule zählt mit.
  async wieViele(k, t, p, ziel) {
    const n = ziel - p;
    await frage(k, { fragt: 'eule', satz: 'h.wieViele', antwort: { art: 'karten', karten: karten(k, n, 5), richtig: n }, zaehlt: wertung(k, 'wieViele', n) });
    await huepfe(k, S, p, ziel);
    await sagFelder(k, 'eule', 'h.sind', n);
  },
  // Der Spieler tippt das erste Feld an, dann hüpft die Figur von selbst weiter, und die Eule zählt mit.
  async huepf(k, t, p, ziel) {
    const { b } = k, vor = (f) => Array.from({ length: ENDE - f }, (_, i) => ({ ort: `feld:${f + 1 + i}`, wert: f + 1 + i }));
    await frage(k, { fragt: 'eule', satz: 'h.huepf', antwort: { art: 'tippen', ziele: vor(p), richtig: p + 1 }, zaehlt: wertung(k, 'huepf', ziel - p) });
    await huepfe(k, S, p, p + 1);
    for (let f = p + 1; f < ziel; f += 1) {
      await b.gleite(S, `feld:${f + 1}:${t.spur[S]}`, { ms: 450, bogen: 46 });
      await sagt(k, 'eule', 'zahl', { Z: Z(f + 1 - p) });
    }
  },
};

// Spring auf die Sechs: Die Eule ruft eine Zahl, der Stein bleibt liegen. Der Spieler tippt das Feld an.
async function spring(k, t, p, ziel) {
  const { b } = k, vor = Array.from({ length: ENDE - p }, (_, i) => ({ ort: `feld:${p + 1 + i}`, wert: p + 1 + i }));
  const springt = () => b.gleite(S, `feld:${ziel}:${t.spur[S]}`, { ms: 700, bogen: 90 });
  await frage(k, {
    fragt: 'eule', satz: 'h.spring', mit: { Z: Z(ziel) }, antwort: { art: 'tippen', ziele: vor, richtig: ziel }, zaehlt: wertung(k, 'spring', ziel), passt: springt,
    zeige: async () => { await b.zeigeTipp(`zahl:${ziel}`, 600); await sagt(k, 'eule', 'h.hier', { Z: Z(ziel) }); await springt(); },
  });
}

// Ein Zug: Wer dran ist, wirft den Stein, hüpft zu ihm, hebt ihn auf und schiebt ihn dem anderen zu.
async function zug(k, wer, art = null) {
  const { b } = k, t = k.lage.t, p = t.pos[wer], ziel = p + t.wurf[wer].shift(), spur = t.spur[wer];
  if (!t.geworfen) { t.geworfen = true; await sagt(k, wer, 'h.ichWerfe'); }
  if (art === 'spring') await spring(k, t, p, ziel);
  else {
    await b.schiebe(t.stein, `stein:${ziel}:${spur}`, { ms: 700, bogen: 110 });
    if (art === 'pruefe') {
      // Der Gast hüpft still und nennt die Zahl seiner Sprünge, manchmal eine zu viel. Dann hüpft er noch einmal.
      const n = ziel - p, irrt = k.zufall() < 0.5;
      await huepfe(k, wer, p, ziel, false);
      await sagFelder(k, wer, 'h.waren', irrt ? n + 1 : n);
      await frage(k, { fragt: 'eule', satz: 'stimmt', antwort: { art: 'daumen', richtig: !irrt }, zaehlt: wertung(k, 'pruefe', n) });
      await sagt(k, wer, 'h.nochmal');
      if (wer === 'eule') await b.fliegeZu('eule', `feld:${p}:${spur}`); else await b.geheZu(wer, `feld:${p}:${spur}`);
      await huepfe(k, wer, p, ziel);
      await sagFelder(k, 'eule', 'h.sind', n);
    } else if (art) await NACH_WURF[art](k, t, p, ziel);
    else await huepfe(k, wer, p, ziel);
  }
  t.pos[wer] = ziel;
  const anderer = wer === S ? t.mit : S, naechster = t.pos[anderer] < ENDE ? anderer : wer;
  if (ziel === ENDE && !t.erster) {
    t.erster = wer;
    await sagt(k, wer, 'h.zehn');
    if (t.pos[anderer] < ENDE) await sagt(k, anderer, 'h.gleich');
  }
  if (t.pos[naechster] < ENDE) await b.schiebe(t.stein, `stein:${t.pos[naechster]}:${t.spur[naechster]}`, { ms: 600 });
}

// Zwischen zwei Runden.
const DAZWISCHEN = {
  // Wer ist weiter? Der Spieler tippt eine Figur an.
  async werWeiter(k, t) {
    if (t.pos[S] === t.pos[t.mit]) return false;
    const vorn = t.pos[S] > t.pos[t.mit] ? S : t.mit;
    const zeig = async () => {
      await k.b.zeigeTipp(`zahl:${t.pos[vorn]}`, 600);
      if (vorn === S) await sagt(k, 'eule', 'h.duWeiter'); else if (vorn === 'eule') await sagt(k, 'eule', 'h.ichWeiter'); else await sagt(k, 'eule', 'h.gastWeiter', { Wer: gross(figurName(vorn)) });
    };
    await frage(k, { fragt: 'eule', satz: 'h.werWeiter', antwort: { art: 'tippen', ziele: [t.mit, S], richtig: vorn }, zaehlt: wertung(k, 'werWeiter', t.pos[vorn]), passt: zeig });
    return true;
  },
  // Wie viele Felder fehlen noch bis zur Zehn?
  async fehlen(k, t) {
    const p = t.pos[S], n = ENDE - p;
    if (p < 6 || n < 1) return false;
    await sagt(k, 'G', 'h.nichtWeit');
    const sag = () => sagFelder(k, 'eule', 'h.fehlt', n).then(() => null);
    await frage(k, {
      fragt: 'eule', satz: 'h.fehlen', antwort: { art: 'karten', karten: karten(k, n, 5), richtig: n }, zaehlt: wertung(k, 'fehlen', n), passt: sag,
      zeige: async () => {
        await sagt(k, 'eule', 'h.zaehle');
        for (let f = p + 1; f <= ENDE; f += 1) { await k.b.zeigeTipp(`zahl:${f}`, 350); await sagt(k, 'eule', 'zahl', { Z: Z(f - p) }); }
        await sag();
      },
    });
    return true;
  },
  // Erste Klasse (E2): Wie viele Felder fehlen bis zur Zehn? Der Gast sagt es, und manchmal irrt er sich.
  zehnEr: (k, t) => bisZehn(k, t, 'Er'),
  zehnPr: (k, t) => bisZehn(k, t, 'Pr'),
  // Der Wind weht Blätter auf die Bahn. Eines deckt eine Zahl zu.
  async laub(k, t) {
    const { b } = k, frei = Array.from({ length: ENDE }, (_, i) => i + 1).filter((f) => f > Math.min(t.pos[S], t.pos[t.mit]) && f < ENDE);
    if (!frei.length) return false;
    const zahl = frei[Math.floor(k.zufall() * frei.length)], blaetter = [];
    await sagt(k, 'eule', 'h.wind');
    for (let i = 0; i < 3; i += 1) blaetter.push(await b.hole('blatt', `wind:${i}`, { i }));
    await Promise.all(blaetter.map((d, i) => b.schiebe(d, i === 2 ? `zahl:${zahl}` : `laub:${i}`, { ms: 1100 + i * 150, bogen: 60 })));
    t.blaetter = blaetter;
    await alleSchauen(k, `zahl:${zahl}`);
    await sagt(k, 'G', 'h.laub');
    // Das Blatt weht weiter, und man sieht die Zahl wieder.
    const weht = async () => {
      await Promise.all(blaetter.map((d, i) => b.packe(d, `wind:${i}`, { ms: 900 })));
      t.blaetter = [];
      await sagt(k, 'eule', 'h.unterIst', { Z: Z(zahl) });
    };
    await frage(k, { fragt: 'eule', satz: 'h.unter', antwort: { art: 'karten', karten: karten(k, zahl), richtig: zahl }, zaehlt: wertung(k, 'laub', zahl), passt: weht });
    return true;
  },
};

async function bisZehn(k, t, p) {
  const pos = t.pos[p === 'Pr' ? t.mit : S], n = ENDE - pos;
  if (pos < 3 || n < 2 || (p === 'Pr' && t.mit === 'eule')) return false;
  const zeig = async () => {
    for (let f = pos + 1; f <= ENDE; f += 1) { await k.b.zeigeTipp(`zahl:${f}`, 350); await sagt(k, 'eule', 'zahl', { Z: Z(f - pos) }); }
    await sagFelder(k, 'eule', 'h.fehlt', n);
  };
  if (p === 'Er') {
    await frage(k, { fragt: 'eule', satz: 'h.bisZehn', antwort: { art: 'karten', karten: karten(k, n, 9), richtig: n }, zaehlt: wertung(k, 'zehnEr', n), passt: () => sagFelder(k, 'eule', 'h.fehlt', n), zeige: zeig });
    return true;
  }
  const m = behauptung(n, k.zufall, { min: 1, max: 9 });
  await sagt(k, t.mit, m === 1 ? 'h.mirFehlt1' : 'h.mirFehlen', { zahl: z(m) });
  await frage(k, { fragt: 'eule', satz: 'stimmt', antwort: { art: 'daumen', richtig: m === n }, zaehlt: wertung(k, 'zehnPr', n), passt: m === n ? null : zeig, zeige: zeig });
  return true;
}

async function spielen(k, lage) {
  const t = lage.t, offen = [...t.fragen];
  const nimm = (pruefe) => { const i = offen.findIndex(pruefe); return i >= 0 && t.gefragt < FRAGEN_MAX ? offen.splice(i, 1)[0] : null; };
  while (t.pos[S] < ENDE || t.pos[t.mit] < ENDE) {
    if (t.pos[t.mit] < ENDE) await zug(k, t.mit, nimm((a) => a === 'pruefe'));
    if (t.pos[S] < ENDE) await zug(k, S, nimm((a) => BEIM_WURF.includes(a)));
    await schautAuf(k);
    if (t.pos[S] >= ENDE && t.pos[t.mit] >= ENDE) break;
    // Zwischen den Runden höchstens eine Frage.
    for (const a of ['zehnEr', 'zehnPr', 'laub', 'werWeiter', 'fehlen']) {
      if (!offen.includes(a) || t.gefragt >= FRAGEN_MAX) continue;
      if (await DAZWISCHEN[a](k, t)) { offen.splice(offen.indexOf(a), 1); await schautAuf(k); break; }
    }
  }
}

// ---------- Teil 3: Am Ende

async function amEnde(k, lage) {
  const t = lage.t;
  await k.b.schaue('eule', S);
  await sagt(k, 'eule', t.mit === 'eule' ? 'h.wirBeide' : 'h.beide');
  await zahlenreihe(k, { e3: REIHE[0], e4: REIHE[1], art: 'zahlfeld', ort: reiheOrt, satz: 'ek.reihe.spielplatz', zurueck: t.mit === 'eule' ? `feld:${ENDE}:${t.spur.eule}` : 'sitz:eule' });
}

// ---------- Teil 4: Weitergehen. Der Stein kommt zurück neben die Bahn.

async function weiter(k, lage) {
  const { b } = k, t = lage.t;
  await b.schiebe(t.stein, 'stein:ab', { ms: 600 });
  t.zurueck = true;
  await sagWeiter(k, { id: 'h', A: S, B: 'G' });
  await geheWeg(k, ['hinten']);
}

export default {
  platz: 'spielplatz',
  saetze,

  anfang(lage, besuch) {
    lage.gaeste = lage.gaeste.slice(0, 1);
    const t = lage.t = neueLage(lage, besuch, FASSUNGEN), zufall = besuch.zufall, mit = t.gast ?? 'eule';
    // Die Würfe beider: Nach jeder Runde stehen sie auf verschiedenen Feldern, einer ist früher am Ende.
    let a, c;
    do { a = wuerfe(zufall); c = wuerfe(zufall); } while (summen(a).some((x, i) => x < ENDE && x === summen(c)[i]) || a.length === c.length);
    // Die Fragen an den Spieler: was ihm heute gehört, dann zwei, die immer gehen.
    const eigen = Object.keys(FRAGEN).filter((f) => FRAGEN[f].slice(1).includes(t.kind.get(FRAGEN[f][0])?.perspektive) && (!['pruefe', 'zehnPr'].includes(f) || t.gast));
    const dazu = mische(['wieViele', 'lesen', 'werWeiter'], zufall).filter((f) => !eigen.includes(f));
    // Die lange Reihe am Ende braucht ihre eigenen Fragen; davor kommen dann entsprechend weniger.
    const spaeter = REIHE.filter((id) => t.kind.has(id)).length, platz = Math.max(2, Math.min(FRAGEN_MAX, eigen.length + spaeter)) - spaeter;
    Object.assign(t, { mit, wurf: { [mit]: a, [S]: c }, pos: { [mit]: 0, [S]: 0 }, spur: { [mit]: 0, [S]: 1 }, fragen: lage.fragen ?? [...eigen, ...dazu].slice(0, platz), stein: null, blaetter: [], erster: null, geworfen: false, zurueck: false });
  },

  async aufbau(b, lage) {
    const t = lage.t;
    await b.zeigeStation(spielplatzstelle(t.gast, { form: 'huepfen' }));
    await b.setzeFigur('eule', 'eule', { draussen: 'links' });
    await b.setzeFigur(S, 'spieler', { draussen: 'links' });
    if (t.gast) await b.setzeFigur(t.gast, 0, { draussen: 'links' });
    t.stein = await b.hole('stein', 'stein:neben');
  },

  teile: [teil('ankommen', ankommen), teil('spielen', spielen), teil('ende', amEnde), teil('weiter', weiter)],

  ende(lage) {
    const t = lage.t;
    if (t.pos[S] !== ENDE || t.pos[t.mit] !== ENDE) throw new Error('Am Ende steht nicht jeder auf der Zehn.');
    if (!t.zurueck || t.blaetter.length) throw new Error('Am Ende liegt der Stein nicht neben der Bahn, oder es liegt noch Laub auf einer Zahl.');
    if (t.da.length) throw new Error(`Am Ende sind noch am Hüpfkästchen: ${t.da.join(', ')}`);
  },
};

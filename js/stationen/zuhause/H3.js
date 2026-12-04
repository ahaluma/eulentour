// H3 „Kuchen backen“ nach dem freigegebenen Verlauf (docs/stationen.md): hereinkommen und Hände waschen,
// Eier nach dem Rezept holen, aufschlagen und rühren, der Kuchen kommt in den Ofen und wieder heraus.
//
// Anlass: Heute wird gebacken. Anfangszustand: Alle warten vor der Tür; auf dem Tisch liegen Rezept, Eierkarton
// und Schüssel. Endzustand: Der Kuchen steht auf dem Tisch, alles Backzeug ist weggeräumt. Folgt das Essen,
// bleiben alle da. Sonst isst jeder ein Stück, und die Eule fragt, ob es noch einmal hinausgeht.
import { kuechenstelle } from '../../quer/kulissen/zuhause.js';
import { inhalt } from '../../../inhalt/index.js';
import { hoere, werteAntwort } from '../picknick/teile/fragen.js';
import saetze from './saetze.js';
import { rolle, wertung, behauptung } from '../erstklasse.js';
import { uhr } from '../erstklasse-alltag.js';
import { dreiKarten } from '../picknick/gespraech.js';
import { zerlegen, zerlegenFuer } from './zerlegen.js';
import { S, Z, z, sagt, nickt, ichSage, gastOder, alleSchauen, schautAuf, zaehle, zaehltFuer, frage, FRAGEN_MAX, teil, neueLage, karten, kommHerein, wasche, schluss, gleichzeitig, alleGehen } from './szene.js';

export const VORHABEN = inhalt.vorhaben.H3;
export const SKRIPT = { id: 'H3', ersetzt: [], lagen: {}, saetze: {} };
export const FASSUNGEN = { ankommen: 'AB' };
// Wie die Eier auf den Tisch kommen, und was danach gefragt werden kann.
export const HOLEN = ['holen', 'ziffer', 'ohne'];
export const NOCH = ['noch', 'pruefen'];

const am = (t) => (w) => `am:${t.da.indexOf(w)}`;
const imKarton = (t, c = 0) => t.kartons[c].eier.filter(Boolean);

// Ein Ei wandert aus dem Karton in die Reihe auf dem Tisch. ding: dieses Ei, sonst das letzte im Karton.
async function hol(k, c = 0, ding = null, ms = 380) {
  const t = k.lage.t, eier = t.kartons[c].eier, j = ding ? eier.indexOf(ding) : eier.findLastIndex(Boolean);
  if (j < 0) return;
  const d = eier[j];
  eier[j] = null;
  await k.b.schiebe(d, `ab:${t.ab.length}`, { ms, bogen: 30 });
  t.ab.push(d);
}
// Das letzte geholte Ei kommt zurück in den ersten Karton.
async function zurueck(k) {
  const t = k.lage.t, eier = t.kartons[0].eier, j = eier.indexOf(null), d = t.ab.pop();
  eier[j] = d;
  await k.b.schiebe(d, `k:0:${j}`, { ms: 380, bogen: 30 });
}
// Die Eule holt einen vollen Karton aus dem Kühlschrank.
async function neuerKarton(k) {
  const { b } = k, t = k.lage.t;
  await sagt(k, 'eule', 'b.neuerKarton');
  await b.fliegeZu('eule', 'an:kuehl');
  const ding = await b.hole('eikarton', 'kuehl');
  await b.schiebe(ding, 'karton:1', { ms: 900, bogen: 40 });
  t.kartons[1] = { ding, eier: Array(10).fill(null) };
  for (let j = 0; j < 10; j += 1) t.kartons[1].eier[j] = await b.hole('ei', `k:1:${j}`);
  await b.fliegeZu('eule', 'am:0');
}

// ---------- Teil 1: Hereinkommen, Hände waschen

async function ankommen(k, lage) {
  const t = lage.t;
  // Aus dem Kinderzimmer kommen sie von links durch den Flur, sonst durch die Haustür.
  if (t.davor === 'H2') await alleGehen(k, am(t));
  else await kommHerein(k, t.da, am(t));
  await alleSchauen(k, 'rezept');
  if (t.fassung.ankommen === 'A') {
    await sagt(k, 'eule', 'b.an.A1');
    await sagt(k, 'G', 'b.an.A2', {}, null);
  } else {
    await sagt(k, S, 'b.an.B1');
    await sagt(k, 'G', 'b.an.B2', {}, S);
    await sagt(k, 'eule', 'b.an.B3');
  }
  await sagt(k, 'eule', 'z.haende');
  await wasche(k, t.da, am(t));
  await schautAuf(k);
}

// ---------- Teil 2: Eier holen

const sagNoch = (k, r, reihe) => (r === 1 ? sagt(k, 'eule', 'b.imKarton1') : reihe && r > 5 ? sagt(k, 'eule', 'b.reiheUnd', { rest: z(r - 5), zahl: z(r) }) : sagt(k, 'eule', 'b.imKarton', { zahl: z(r) }));

// Der Spieler zieht die Eier einzeln aus dem Karton. Was fehlt oder zu viel ist, gleicht der Gast aus.
async function spielerHolt(k, t) {
  const { b } = k, n = t.n;
  await sagt(k, 'eule', 'b.brauchen', { zahl: z(n) });
  await b.schaue('eule', S);
  await sagt(k, 'eule', 'b.holst');
  t.gefragt += 1;
  let getan = 0;
  while (imKarton(t).length) {
    const w = await b.ziehe(imKarton(t), ['ablage'], { ms: getan ? 5000 : 12000 });
    if (w?.ziel !== 'ablage' || !imKarton(t).includes(w.ding)) break;
    await hol(k, 0, w.ding, 200);
    getan += 1;
  }
  await b.raeumeAntworten();
  if (getan) { k.tag.ohneAntwort = 0; werteAntwort(k, zaehltFuer(k, 'H3.holen', n, ([f]) => f === 'Z5'), t.ab.length === n); } else k.tag.ohneAntwort = (k.tag.ohneAntwort ?? 0) + 1;
  if (t.ab.length < n) { await sagt(k, 'G', 'b.zuWenig'); while (t.ab.length < n) await hol(k); }
  if (t.ab.length > n) { await sagt(k, 'G', 'b.zuViel'); while (t.ab.length > n) await zurueck(k); }
}

// Im Karton sind zu wenige: Reichen die Eier? Wie viele fehlen? Ein neuer Karton kommt dazu.
async function knapp(k, t) {
  const n = t.n, K = t.K, d = n - K, hat = (x) => t.kind.has(`H3.${x}`);
  await sagt(k, 'eule', 'b.brauchen', { zahl: z(n) });
  await sagt(k, 'G', 'b.ichHole');
  while (imKarton(t).length) await hol(k);
  await zaehle(k, 'eule', t.ab, 'zahl');
  await sagt(k, 'eule', 'b.braucht', { zahl: z(n), habe: z(K) });
  const nein = () => sagt(k, 'eule', 'b.reichenNein');
  if (hat('reichen')) await frage(k, { fragt: 'eule', satz: 'b.reichen', antwort: { art: 'daumen', richtig: false, sagt: (w) => [w ? 'antwort.ja' : 'b.reichenNein'] }, zaehlt: zaehltFuer(k, 'H3.reichen', n), passt: () => nickt(k), zeige: nein });
  else await nein();
  const fehlen = () => (d === 1 ? sagt(k, 'eule', 'b.fehlt1') : sagt(k, 'eule', 'b.fehlenSind', { zahl: z(d) }));
  if (hat('fehlen') && t.gefragt < FRAGEN_MAX) await frage(k, { fragt: 'eule', satz: 'b.fehlen', antwort: { art: 'karten', karten: karten(k, d), richtig: d, sagt: ichSage('b.fehlenSind', 'b.fehlt1') }, zaehlt: zaehltFuer(k, 'H3.fehlen', d), passt: () => nickt(k), zeige: fehlen, folge: hat('reichen') });
  else await fehlen();
  await neuerKarton(k);
  const sind = () => sagt(k, 'eule', 'b.zusammenSind', { zahl: z(n) });
  // Dazutun, Machen (Z16·Ma): Der Spieler holt so viele aus dem neuen Karton dazu, dass es n sind.
  if (hat('neu') && t.kind.get('H3.neu').perspektive === 'Ma' && t.gefragt < FRAGEN_MAX) {
    await dazuHolen(k, t);
    await sind();
    await sagt(k, 'eule', 'b.genug');
    return;
  }
  await sagt(k, 'eule', d === 1 ? 'b.dazu1' : 'b.dazu', { Z: Z(K), zahl: z(d) });
  for (let j = 0; j < d; j += 1) await hol(k, 1);
  if (hat('neu') && t.gefragt < FRAGEN_MAX) await frage(k, { fragt: 'eule', satz: 'b.zusammen', antwort: { art: 'karten', karten: karten(k, n), richtig: n, zaehlen: [...t.ab], sagt: ichSage('b.zusammenSind') }, zaehlt: zaehltFuer(k, 'H3.neu', n, ([, q]) => q === (t.kind.get('H3.neu').perspektive ?? 'An')), passt: () => nickt(k), zeige: sind });
  else await sind();
  await sagt(k, 'eule', 'b.genug');
}

// Z16·Ma: K Eier liegen da. Der Spieler zieht aus dem neuen Karton so viele dazu, dass es n sind. Was fehlt oder
// zu viel ist, gleicht der Gast aus.
async function dazuHolen(k, t) {
  const { b } = k, n = t.n;
  await sagt(k, 'eule', 'b.hierSind', { zahl: z(t.ab.length) });
  await b.schaue('eule', S);
  await sagt(k, 'eule', 'b.holstDazu', { zahl: z(n) });
  t.gefragt += 1;
  let getan = 0;
  while (imKarton(t, 1).length) {
    const w = await b.ziehe(imKarton(t, 1), ['ablage'], { ms: getan ? 5000 : 12000 });
    if (w?.ziel !== 'ablage' || !imKarton(t, 1).includes(w.ding)) break;
    await hol(k, 1, w.ding, 200);
    getan += 1;
  }
  await b.raeumeAntworten();
  if (getan) { k.tag.ohneAntwort = 0; werteAntwort(k, zaehltFuer(k, 'H3.neu', n, ([, q]) => q === 'Ma'), t.ab.length === n); } else k.tag.ohneAntwort = (k.tag.ohneAntwort ?? 0) + 1;
  if (t.ab.length < n) { await sagt(k, 'G', 'b.zuWenig'); while (t.ab.length < n) await hol(k, 1); }
  if (t.ab.length > n) {
    await sagt(k, 'G', 'b.zuViel');
    const eier = t.kartons[1].eier;
    while (t.ab.length > n) { const d = t.ab.pop(), j = eier.indexOf(null); eier[j] = d; await b.schiebe(d, `k:1:${j}`, { ms: 380, bogen: 30 }); }
  }
}

// Z17·Ma beim Aufschlagen: Der Spieler legt so viele Eier in die Schüssel, dass noch m auf dem Tisch liegen.
// Gibt zurück, ob die Szene gespielt hat.
async function inDieSchuessel(k, t) {
  const { b } = k, alle = t.ab.length, m = 1 + Math.floor(k.zufall() * Math.min(3, alle - 2));
  if (alle < 3) return false;
  await sagt(k, 'eule', 'b.hierSind', { zahl: z(alle) });
  await b.schaue('eule', S);
  await sagt(k, 'eule', m === 1 ? 'b.legstBis1' : 'b.legstBis', { zahl: z(m) });
  t.gefragt += 1;
  let getan = 0;
  const rein = async (d) => {
    t.ab.splice(t.ab.indexOf(d), 1);
    await b.schiebe(d, 'schuessel', { ms: 260, bogen: 40 });
    await b.wandle(d, 'eischale');
    await b.wandle(t.schuessel, 'schuessel', { i: 1 });
    await b.packe(d, 'muell', { ms: 260 });
  };
  while (t.ab.length) {
    const w = await b.ziehe([...t.ab], ['schuessel'], { ms: getan ? 5000 : 12000 });
    if (w?.ziel !== 'schuessel' || !t.ab.includes(w.ding)) break;
    await rein(w.ding);
    getan += 1;
  }
  await b.raeumeAntworten();
  if (getan) { k.tag.ohneAntwort = 0; werteAntwort(k, zaehltFuer(k, 'H3.schuessel', alle, ([, q]) => q === 'Ma'), t.ab.length === m); } else k.tag.ohneAntwort = (k.tag.ohneAntwort ?? 0) + 1;
  // Sind noch zu viele da, legt der Gast sie hinein. Sind es zu wenige, ist das nicht schlimm: Die Eule zählt, was liegt.
  if (t.ab.length > m) { await sagt(k, 'G', 'b.ichLege'); while (t.ab.length > m) await rein(t.ab[0]); }
  await zaehle(k, 'eule', t.ab, 'zahl');
  await (t.ab.length === 1 ? sagt(k, 'eule', 'b.liegt1') : t.ab.length ? sagt(k, 'eule', 'b.liegen', { zahl: z(t.ab.length) }) : null);
  await alleSchauen(k, 'schuessel');
  return true;
}

// Zwei Kartons: Der Spieler tippt die Eier an, die Eule zählt. Was er auslässt, zählt die Eule weiter.
async function zweiKartons(k, t) {
  const { b } = k;
  await neuerKarton(k);
  const rest = [...imKarton(t, 0), ...imKarton(t, 1)], alle = rest.length;
  await b.schaue('eule', S);
  await sagt(k, 'eule', 'b.zaehlMit');
  t.gefragt += 1;
  let i = 0;
  const nenne = async (d) => { rest.splice(rest.indexOf(d), 1); i += 1; await b.zeigeTipp(d, 200); await sagt(k, 'eule', 'zahl', { Z: Z(i) }); };
  while (rest.length) {
    const w = await b.tippe([...rest], { ms: i ? 5000 : 12000 });
    if (!rest.includes(w)) break;
    await nenne(w);
  }
  await b.raeumeAntworten();
  if (i) { k.tag.ohneAntwort = 0; werteAntwort(k, zaehltFuer(k, 'H3.zweiter', alle), !rest.length); }
  while (rest.length) await nenne(rest[0]);
  await sagt(k, 'eule', 'b.alleSind', { zahl: z(alle) });
}

async function eier(k, lage) {
  const t = lage.t, n = t.n;
  // Wie beim Picknick fährt die Ansicht an Kartons und Eier heran; gleich nach dem Eierzählen wieder hinaus.
  await k.b.ansicht('eier');
  await alleSchauen(k, 'rezept');
  await sagt(k, 'eule', 'b.rezept');
  if (t.knapp) { await knapp(k, t); await k.b.ansicht('weit'); await schautAuf(k); return; }
  if (t.zerlegen) { await zerlegen(k, t, neuerKarton); await k.b.ansicht('weit'); await schautAuf(k); return; }
  if (t.holen === 'holen') await spielerHolt(k, t);
  else {
    const braucht = () => sagt(k, 'eule', 'b.brauchen', { zahl: z(n) });
    if (t.holen === 'ziffer') {
      await sagt(k, 'G', 'b.welche', {}, null);
      await frage(k, { fragt: 'eule', satz: 'b.wieViele', antwort: { art: 'karten', karten: karten(k, n), richtig: n, sagt: ichSage('b.brauchen') }, zaehlt: zaehltFuer(k, 'H3.holen', n, ([f]) => f === 'Z20'), passt: () => nickt(k), zeige: braucht });
    } else await braucht();
    await sagt(k, 'G', 'b.ichHole');
    while (t.ab.length < n) await hol(k);
  }
  await zaehle(k, 'eule', t.ab, 'zahl');
  // Wie viele sind noch im Karton?
  const r = imKarton(t).length, reihe = t.kartons[0].eier.slice(0, 5).every(Boolean);
  if (t.noch && r && t.gefragt < FRAGEN_MAX) {
    const zeig = async () => { await zaehle(k, 'eule', imKarton(t), 'zahl'); await sagNoch(k, r, reihe); };
    if (t.noch === 'pruefen' && t.gast) {
      const meint = k.zufall() < 0.5 ? r : r + (r > 1 && k.zufall() < 0.5 ? -1 : 1);
      await sagt(k, t.gast, 'b.sindNoch', { zahl: z(meint) });
      await frage(k, { fragt: 'eule', satz: 'stimmt', antwort: { art: 'daumen', richtig: meint === r }, zaehlt: zaehltFuer(k, 'H3.noch', r, ([, q]) => q === 'Pr'), passt: zeig });
    } else {
      await sagt(k, 'G', 'b.nichtVoll', {}, null);
      await frage(k, { fragt: 'eule', satz: 'b.nochKarton', antwort: { art: 'karten', karten: karten(k, r), richtig: r, zaehlen: imKarton(t), sagt: ichSage('b.imKarton', 'b.imKarton1') }, zaehlt: zaehltFuer(k, 'H3.noch', r, ([, q]) => q === 'Er'), passt: () => nickt(k), zeige: zeig });
    }
  }
  if (t.zweiter && t.gefragt < FRAGEN_MAX) await zweiKartons(k, t);
  await k.b.ansicht('weit');
  await schautAuf(k);
}

// ---------- Teil 3: Aufschlagen und rühren

async function aufschlagen(k, lage) {
  const { b } = k, t = lage.t;
  // Wer die Eier aufschlägt, wählt der Spieler frei. Es gibt kein Richtig und kein Falsch.
  await b.schaue('eule', S);
  await sagt(k, 'eule', 'b.wer');
  const wahl = await hoere(k, { art: 'tippen', ziele: [...t.da], sagt: (w) => (w === S ? null : ['b.duSchlaegst', { gast: w }]) });
  await b.raeumeAntworten();
  if (t.da.includes(wahl)) k.tag.ohneAntwort = 0;
  const wer = t.da.includes(wahl) ? wahl : t.gast ?? S;
  await sagt(k, wer, 'b.ich');
  await alleSchauen(k, 'schuessel');
  const alle = t.ab.length;
  // Aufgeschlagen wird in der weiten Ansicht. Nur für eine Frage zu den Eiern an der Schüssel fährt sie kurz heran.
  let legt = false;
  if (t.kind.has('H3.schuessel') && t.kind.get('H3.schuessel').perspektive === 'Ma' && t.gefragt < FRAGEN_MAX && t.ab.length >= 3) {
    await b.ansicht('eier');
    legt = await inDieSchuessel(k, t);
    await b.ansicht('weit');
  }
  while (t.ab.length) {
    const d = t.ab.shift();
    await b.schiebe(d, 'schuessel', { ms: 320, bogen: 40 });
    await b.wandle(d, 'eischale');
    await b.wandle(t.schuessel, 'schuessel', { i: 1 });
    await b.packe(d, 'muell', { ms: 320 });
    const rest = t.ab.length;
    if (!legt && alle - rest === 2 && rest && t.kind.has('H3.schuessel') && t.gefragt < FRAGEN_MAX) {
      await b.ansicht('eier');
      await sagt(k, 'G', 'b.zweiDrin');
      await frage(k, { fragt: 'eule', satz: 'b.liegenNoch', antwort: { art: 'karten', karten: karten(k, rest), richtig: rest, zaehlen: [...t.ab], sagt: ichSage('b.liegen', 'b.liegt1') }, zaehlt: zaehltFuer(k, 'H3.schuessel', rest, ([, q]) => q === 'An'), passt: () => nickt(k), zeige: () => (rest === 1 ? sagt(k, 'eule', 'b.liegt1') : sagt(k, 'eule', 'b.liegen', { zahl: z(rest) })) });
      await b.ansicht('weit');
      await alleSchauen(k, 'schuessel');
    }
  }
  await sagt(k, 'G', 'b.alleDrin');
  if (t.gast) { await sagt(k, t.gast, 'b.ruehren1'); await b.geste(S, 'nicken'); await sagt(k, S, 'b.ruehren2'); }
  await b.pause(600);
  await b.wandle(t.schuessel, 'schuessel', { i: 2 });
  await sagt(k, 'eule', 'b.ruehren3');
  await schautAuf(k);
}

// ---------- Erste Klasse (E1, E2): Während der Kuchen backt, schauen alle in die Eierkartons.

// Ein Karton aus dem Kühlschrank mit n Eiern kommt auf den Platz des zweiten Kartons.
async function kartonMit(k, n) {
  const { b } = k, t = k.lage.t;
  await b.fliegeZu('eule', 'an:kuehl');
  const ding = await b.hole('eikarton', 'kuehl');
  await b.schiebe(ding, 'karton:1', { ms: 900, bogen: 40 });
  t.kartons[1] = { ding, eier: Array(10).fill(null) };
  for (let j = 0; j < n; j += 1) t.kartons[1].eier[j] = await b.hole('ei', `k:1:${j}`);
  await b.fliegeZu('eule', 'am:0');
}
// Die Eule zeigt auf die leeren Plätze eines Kartons und zählt sie.
async function zaehleLeere(k, c) {
  const leer = k.lage.t.kartons[c].eier.map((d, j) => (d ? null : j)).filter((j) => j != null);
  for (const [i, j] of leer.entries()) { await k.b.zeigeTipp(`k:${c}:${j}`, 300); await sagt(k, 'eule', 'zahl', { Z: Z(i + 1) }); }
}

// E2: Wie viele Plätze sind im Karton noch leer? Erkennen und Prüfen am ersten Karton, Vorhersagen an einem
// Karton aus dem Kühlschrank, den man erst danach sieht.
async function zehnerfreunde(k, t, p) {
  const vorher = p === 'Vo' && !t.kartons[1], r = vorher ? 3 + Math.floor(k.zufall() * 6) : imKarton(t).length, n = 10 - r, c = vorher ? 1 : 0;
  if (r < 1 || n < 1) return;
  const leer = async () => { await sagt(k, 'eule', 'b.leerSind', { A: Z(r), b: z(n) }); };
  if (vorher) {
    await sagt(k, 'eule', 'b.nochEinKarton', { a: z(r) });
    await frage(k, { fragt: 'eule', satz: 'b.passenNoch', antwort: { art: 'karten', karten: dreiKarten(n, k.zufall, { min: 1, max: 9 }), richtig: n }, zaehlt: wertung(k, 'H3.zehn', 'Vo', n) });
    await kartonMit(k, r);
    await zaehleLeere(k, c);
    return leer();
  }
  await alleSchauen(k, 'karton:0');
  if (p === 'Pr') {
    const m = behauptung(n, k.zufall, { min: 1, max: 9 });
    await sagt(k, gastOder(k), 'b.leerMeint', { a: z(m) });
    const zeig = async () => { await zaehleLeere(k, c); await leer(); };
    await frage(k, { fragt: 'eule', satz: 'stimmt', antwort: { art: 'daumen', richtig: m === n }, zaehlt: wertung(k, 'H3.zehn', 'Pr', n), passt: m === n ? () => nickt(k) : zeig, zeige: zeig });
    return;
  }
  await frage(k, { fragt: 'eule', satz: 'b.wieVieleLeer', antwort: { art: 'karten', karten: dreiKarten(n, k.zufall, { min: 1, max: 9 }), richtig: n, sagt: ichSage('b.ichLeer', 'b.ichLeer1') }, zaehlt: wertung(k, 'H3.zehn', 'Er', n), passt: () => nickt(k), zeige: async () => { await zaehleLeere(k, c); await leer(); } });
}

// E1: Ein voller Karton und Eier im anderen: Wie viele sind es? Zehn und noch ein paar, ohne alle zu zählen.
async function zehner(k, t, p) {
  const r = imKarton(t).length, n = 10 + r;
  if (r < 1 || t.kartons[1]) return;
  const sind = () => sagt(k, 'eule', 'b.zehnUnd', { a: z(r), b: z(n) });
  const zaehleWeiter = async () => {
    await b10(k);
    for (const [i, d] of imKarton(t).entries()) { await k.b.zeigeTipp(d, 300); await sagt(k, 'eule', 'zahl', { Z: Z(11 + i) }); }
    await sind();
  };
  await sagt(k, 'eule', 'b.vollerKarton');
  if (p === 'Vo') {
    await alleSchauen(k, 'karton:0');
    await frage(k, { fragt: 'eule', satz: 'b.dannZusammen', antwort: { art: 'karten', karten: dreiKarten(n, k.zufall, { min: 11, max: 20 }), richtig: n }, zaehlt: wertung(k, 'H3.zehner', 'Vo', n) });
    await kartonMit(k, 10);
    return zaehleWeiter();
  }
  await kartonMit(k, 10);
  await alleSchauen(k, 'karton:1');
  if (p === 'Pr') {
    const m = behauptung(n, k.zufall, { min: 11 });
    await sagt(k, gastOder(k), 'b.dasSind', { a: z(m) });
    await frage(k, { fragt: 'eule', satz: 'stimmt', antwort: { art: 'daumen', richtig: m === n }, zaehlt: wertung(k, 'H3.zehner', 'Pr', n), passt: m === n ? () => nickt(k) : zaehleWeiter, zeige: zaehleWeiter });
    return;
  }
  await frage(k, { fragt: 'eule', satz: 'b.zusammenEier', antwort: { art: 'karten', karten: dreiKarten(n, k.zufall, { min: 11, max: 20 }), richtig: n, sagt: (x) => ['b.dasSind', { a: z(x) }] }, zaehlt: wertung(k, 'H3.zehner', 'Er', n), passt: () => nickt(k), zeige: zaehleWeiter });
}
// Der volle Karton: Die Eule zeigt darauf und sagt zehn.
async function b10(k) {
  await k.b.zeigeTipp('karton:1', 500);
  await sagt(k, 'eule', 'zahl', { Z: Z(10) });
}

async function eierImKarton(k, t) {
  const p1 = rolle(k, 'H3.zehner'), p2 = rolle(k, 'H3.zehn');
  if (!p1 && !p2) return;
  await sagt(k, 'eule', 'b.warten');
  await k.b.ansicht('eier');
  if (p2) await zehnerfreunde(k, t, p2);
  if (p1 && rolle(k, 'H3.zehner')) await zehner(k, t, p1);
  await k.b.ansicht('weit');
  await schautAuf(k);
}

// ---------- Gewicht (G3): Der Karton mit den Eiern ist schwerer als das Rezept aus Papier.
// Anwenden: Der Spieler tippt an, was schwerer zu tragen ist. Prüfen: Der Gast (sonst die Eule) sagt es, manchmal
// verkehrt herum. Danach trägt der Gast (sonst der Spieler) den Karton mit beiden Händen zum Kühlschrank.
export const SCHWER = ['tragen', 'pruefen'];

async function schwerer(k, t) {
  const { b } = k, karton = t.kartons[0]?.ding;
  if (!t.schwer || !karton || !t.rezept || t.gefragt >= FRAGEN_MAX) return;
  const traeger = t.gast ?? S;
  await alleSchauen(k, karton);
  await sagt(k, traeger, 'b.schwerTragen');
  const zeig = async () => { await b.zeigeTipp(karton, 600); await sagt(k, 'eule', 'b.kartonSchwer'); };
  // Hat die Figur des Spielers schon gesagt, was schwerer ist, sagt die Eule nur noch, warum.
  const warum = async () => { await b.zeigeTipp(karton, 600); await sagt(k, 'eule', 'b.eierDrin'); };
  const zaehlt = zaehltFuer(k, 'H3.schwer', 2, ([, q]) => q === (t.schwer === 'pruefen' ? 'Pr' : 'An'));
  if (t.schwer === 'pruefen') {
    const recht = k.zufall() < 0.5;
    await sagt(k, gastOder(k), recht ? 'b.kartonIst' : 'b.rezeptIst');
    await frage(k, { fragt: 'eule', satz: 'stimmt', antwort: { art: 'daumen', richtig: recht }, zaehlt, passt: recht ? warum : zeig, zeige: zeig });
  } else {
    await frage(k, { fragt: 'eule', satz: 'b.wasSchwerer', antwort: { art: 'tippen', ziele: [t.rezept, karton], richtig: karton, sagt: (w) => [w === karton ? 'b.kartonIst' : 'b.rezeptIst'] }, zaehlt, passt: warum, zeige: zeig });
  }
  await sagt(k, traeger, 'b.ichTrage');
}

// ---------- Teil 4: In den Ofen und wieder heraus. Den Ofen fasst nur die Eule an.

async function ofen(k, lage) {
  const { b } = k, t = lage.t;
  const form = await b.hole('backform', 'form');
  await b.wandle(form, 'backform', { i: 1 });
  await b.wandle(t.schuessel, 'schuessel', { i: 0 });
  await b.trage('eule', form, 'an:ofen');
  await b.packe(form, 'ofen', { ms: 300 });
  const licht = await b.hole('ofenlicht', 'ofen');
  await b.fliegeZu('eule', 'am:0');
  await sagt(k, 'eule', 'b.ofen1');
  await sagt(k, S, 'b.ofen2');
  await eierImKarton(k, t);
  // Erste Klasse (E11): die Küchenuhr, während der Kuchen bäckt.
  await uhr(k, { e11: 'H3.uhr', ort: { x: 6.3 * 60, y: 1.3 * 60 }, dauer: 'ek.uhr.kuchen' });
  // Aufräumen: Zuerst kommt die Schüssel zum Waschbecken. Dann liegen nur noch Rezept und Eierkarton auf dem
  // Tisch, und die Frage, was schwerer zu tragen ist, hat genau diese zwei Dinge zur Wahl.
  await b.nimm(S, t.schuessel);
  await b.geheZu(S, 'becken');
  await b.packe(t.schuessel, 'spuele', { ms: 300 });
  await b.geheZu(S, 'am:1');
  t.schuessel = null;
  // Gewicht (G3): Die Eule fragt, was schwerer zu tragen ist, der Eierkarton oder das Rezept.
  await schwerer(k, t);
  // Danach kommen Rezept und Eier weg.
  await b.packe(t.rezept, 'an:schrank', { ms: 300 });
  for (const karton of t.kartons.filter(Boolean)) {
    await gleichzeitig(k, karton.eier.filter(Boolean), (d) => b.packe(d, 'kuehl', { ms: 60 }), 40);
    await b.packe(karton.ding, 'kuehl', { ms: 300 });
  }
  t.kartons = [];
  t.rezept = null;
  await b.wandle(licht, 'ofenlicht', { i: 1 });
  await alleSchauen(k, 'ofen');
  await sagt(k, 'G', 'b.ofen3', {}, S);
  await sagt(k, 'eule', 'b.ofen4');
  await b.fliegeZu('eule', 'an:ofen');
  await b.packe(licht, 'ofen', { ms: 100 });
  t.kuchen = await b.hole('backform', 'ofen', { i: 2 });
  await b.trage('eule', t.kuchen, 'am:0');
  await b.lege(t.kuchen, 'mitte');
  t.gebacken = true;
  await alleSchauen(k, 'mitte');
}

// ---------- Teil 5: Der Kuchen kühlt ab

async function abkuehlen(k, lage) {
  const { b } = k, t = lage.t;
  if (t.folgt) { await sagt(k, 'eule', 'b.heissTisch'); await schautAuf(k); return; }
  await sagt(k, 'eule', 'b.heissWarten');
  await b.pause(900);
  await sagt(k, 'eule', 'b.fuerJeden');
  const stuecke = [];
  for (const w of t.da) { const d = await b.hole('kuchenstueck', 'mitte'); await b.nimm(w, d); stuecke.push([w, d]); }
  await Promise.all(t.da.map((w) => b.geste(w, 'kauen')));
  await gleichzeitig(k, stuecke, ([w, d]) => b.packe(d, w, { ms: 250 }), 0);
  await sagt(k, S, 'b.gutGeworden');
  await schautAuf(k);
  await schluss(k);
}

export default {
  platz: 'zuhause',
  saetze,

  anfang(lage, besuch) {
    lage.gaeste = lage.gaeste.slice(0, 1);
    const t = lage.t = neueLage(lage, besuch, FASSUNGEN), zufall = besuch.zufall, hat = (x) => t.kind.has(`H3.${x}`);
    // Die Szenen der ersten Klasse brauchen einen Karton mit einigen Eiern und den Platz für den zweiten.
    const erste = hat('zehner') || hat('zehn');
    const zweiter = lage.zweiter ?? (hat('zweiter') && !erste), eng = lage.knapp ?? ((hat('reichen') || hat('fehlen') || hat('neu')) && !zweiter && !erste);
    // Das Rezept braucht n Eier, im Karton liegen K.
    // Zerlegen: Die Eier kommen aus zwei Kartons. Das geht nicht zugleich mit „zu wenige“, „alle zählen“ oder der ersten Klasse.
    const zer = eng || zweiter || erste ? null : lage.zerlegen ?? (hat('zerlegen') ? zerlegenFuer(t.kind.get('H3.zerlegen').perspektive) : null);
    // Vorhersagen hat zwei Fassungen: der andere Teil, oder dieselben zwei Teile andersherum (tauschen).
    const zerW = zer === 'vorhersagen' && !lage.zerlegen && zufall() < 0.5 ? 'tauschen' : zer;
    const n = zer ? (t.raum <= 3 ? 3 : 4 + Math.floor(zufall() * (t.raum <= 5 ? 2 : 3))) : eng ? 4 + Math.floor(zufall() * 3) : t.raum <= 5 ? 2 + Math.floor(zufall() * 3) : 3 + Math.floor(zufall() * 4);
    const K = eng ? n - 1 - Math.floor(zufall() * Math.min(3, n - 2)) : erste ? Math.min(10, n + 3 + Math.floor(zufall() * 4)) : Math.min(10, n + 1 + Math.floor(zufall() * 6));
    const holen = t.kind.get('H3.holen')?.frage?.startsWith('Z20') ? 'ziffer' : 'holen', noch = t.kind.get('H3.noch');
    Object.assign(t, {
      n, K, knapp: eng, zerlegen: zerW, zweiter: zweiter && !eng, holen: lage.holen ?? holen, noch: lage.noch ?? (noch ? (noch.perspektive === 'Pr' ? 'pruefen' : 'noch') : null),
      schwer: lage.schwer ?? (hat('schwer') ? (t.kind.get('H3.schwer').perspektive === 'Pr' ? 'pruefen' : 'tragen') : null),
      kartons: [], ab: [], rezept: null, schuessel: null, kuchen: null, gebacken: false,
    });
  },

  async aufbau(b, lage) {
    const t = lage.t;
    await b.zeigeStation(kuechenstelle(t.gast));
    t.tuer = await b.hole('tuer', 'tuerbild');
    const draussen = t.davor === 'H2' ? 'links' : 'rechts';
    await b.setzeFigur('eule', 'eule', { draussen });
    await b.setzeFigur(S, 'spieler', { draussen });
    if (t.gast) await b.setzeFigur(t.gast, 0, { draussen });
    for (const i of [0, 1]) await b.hole("stuhl", `wand:${i}`, { i: 1 });
    // Bis fünf zeigt die Karte gemalte Eier. Wer die Ziffer lesen soll, sieht nur die Ziffer.
    t.rezept = await b.hole('rezept', 'rezept', { i: t.n <= 5 && t.holen !== 'ziffer' ? t.n : t.n + 20 });
    t.kartons[0] = { ding: await b.hole('eikarton', 'karton:0'), eier: Array(10).fill(null) };
    for (let j = 0; j < t.K; j += 1) t.kartons[0].eier[j] = await b.hole('ei', `k:0:${j}`);
    t.schuessel = await b.hole('schuessel', 'schuessel');
  },

  teile: [teil('ankommen', ankommen), teil('eier', eier), teil('aufschlagen', aufschlagen), teil('ofen', ofen), teil('abkuehlen', abkuehlen)],

  ende(lage) {
    const t = lage.t;
    if (!t.gebacken) throw new Error('Am Ende ist kein Kuchen gebacken.');
    if (t.ab.length || t.kartons.length) throw new Error('Am Ende liegen noch Eier auf dem Tisch.');
    if (!t.folgt && lage.bleibt == null) throw new Error('Am Ende fehlt die Frage, ob der Spieler zu Hause bleibt.');
  },
};

// T1, Teil 5 „Zuschauen“ (docs/stationen.md): Zwei- oder dreimal geschieht etwas auf dem Wasser. Jedes
// Ereignis ist eine vollständige Handlung: Erst geschieht es, dann sieht es jemand, dann fragt jemand, und am
// Ende sieht man, wie es ist. Gehört der Schritt nicht dem Spieler, ist es ein Gespräch zwischen Eule und Gast.
import { dreiKarten, gastZahl } from '../picknick/gespraech.js';
import { werteAntwort } from '../picknick/teile/fragen.js';
import { S, Z, z, aus, sagt, nickt, alleSchauen, schautAuf, zaehle, zaehltFuer, frage, gleichzeitig, prueft, FRAGEN_MAX } from './szene.js';
import { reihe, lande, fliegWeg, brote, legeBrot } from './enten.js';
import { nenntRegel } from '../../sprachgruppe.js';

// Welche Schritte aus inhalt/welt.js zu welchem Ereignis gehören.
export const EREIGNISSE = {
  landen: ['T1.landen'], schilf: ['T1.schilf'], tauchen: ['T1.tauchen'], buchten: ['T1.mehr', 'T1.zerlegen', 'T1.buchten'],
  kueken: ['T1.kueken', 'T1.auseinander'], schar: ['T1.schar'],
};
const ORDNUNG = ['', 'erste', 'zweite', 'dritte', 'vierte', 'fünfte'];
const GRENZE = { 3: 3, 5: 5, 10: 10, 20: 10 };

// Zwei oder drei Ereignisse für diesen Besuch: zuerst die, in denen der Spieler etwas lernt, dann andere,
// möglichst nicht dieselben wie beim letzten Besuch. Rein bis auf das Merken.
export function waehleEreignisse(t, zufall) {
  const geht = { landen: true, schilf: t.n >= 2, tauchen: t.n >= 2, buchten: t.n >= 3, kueken: true, schar: t.kind.has('T1.schar') };
  const kind = [...t.kind.keys()].map((id) => Object.keys(EREIGNISSE).find((e) => EREIGNISSE[e].includes(id))).filter((e) => e && geht[e]);
  const andere = Object.keys(EREIGNISSE).filter((e) => geht[e] && !kind.includes(e) && e !== 'schar');
  const frisch = andere.filter((e) => !t.merk.ereignisse.includes(e));
  const misch = (l) => l.map((e) => [zufall(), e]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  let wahl = [...new Set([...kind, ...misch(frisch), ...misch(andere.filter((e) => !frisch.includes(e)))])].slice(0, zufall() < 0.5 ? 2 : 3);
  // Küken und Schar kommen nie im selben Besuch und immer zuletzt; was landet oder wegfliegt, zuerst.
  if (wahl.includes('schar')) wahl = wahl.filter((e) => e !== 'kueken');
  const rang = (e) => (e === 'landen' ? 0 : e === 'kueken' || e === 'schar' ? 2 : 1);
  wahl.sort((a, b) => rang(a) - rang(b));
  t.merk.ereignisse = wahl;
  return wahl;
}

const hinten = (b, t) => reihe(b, t, 'hinten');

// ---------- 5a Enten landen oder fliegen weg

async function landen(k, t, schritt) {
  const { b } = k, m = t.enten.length, grenze = GRENZE[t.raum] ?? 10;
  const rolle = t.kind.get('T1.landen'), will = !schritt || !rolle?.frage ? null : rolle.frage.startsWith('Z16');
  // Übt der Spieler gerade das Dazutun, landen Enten; übt er das Wegnehmen, fliegen welche weg.
  let d = k.zufall() < 0.5 ? 1 : 2, plus = m + d <= grenze && (will ?? k.zufall() < 0.6);
  // Es bleiben immer mindestens zwei Enten, und nie werden es mehr, als der Spieler schon zählt.
  if (!plus && m - d < 2) d = 1;
  if (!plus && m - d < 2) plus = true;
  if (plus && m + d > Math.max(grenze, 3)) d = 1;
  const neu = plus ? m + d : m - d;
  const art = !schritt ? null : rolle?.perspektive === 'Vo' && plus ? 'Vo' : rolle?.perspektive === 'Pr' && t.gast ? 'Pr' : 'An';
  const geschieht = async (kreisen = []) => {
    for (let i = 0; i < d; i += 1) await (plus ? lande(b, t, `ente:hinten:${t.enten.length}`, kreisen[i]) : fliegWeg(b, t));
  };
  const zaehlt = (p) => zaehltFuer(k, 'T1.landen', neu, ([id, q]) => id === (plus ? 'Z16' : 'Z17') && q === p);
  const karten = { art: 'karten', karten: dreiKarten(neu, k.zufall, { max: 10 }), richtig: neu };
  const jetzt = () => sagt(k, 'eule', 'landen.jetzt', { n: neu });
  if (art === 'Vo') {
    // Vorhersage: Die Enten kreisen noch. Erst nach der Antwort landen sie, und alle sehen es.
    const kreisen = [];
    for (let i = 0; i < d; i += 1) kreisen.push(await b.hole('enteflug', `himmel:${i}`));
    await alleSchauen(k, 'himmel:0');
    await sagt(k, 'eule', `landen.gleich${d}`);
    const sieh = async (passt) => { await geschieht(kreisen); await (passt ? nickt(k) : zaehleAlle(k, t)); };
    return frage(k, { fragt: 'eule', satz: 'landen.dann', antwort: { ...karten, sagt: ['landen.ichDann', 'antwort.zahl'] }, zaehlt: zaehlt('Vo'), passt: () => sieh(true), zeige: () => sieh(false) });
  }
  await alleSchauen(k, plus ? 'himmel:0' : t.enten.at(-1));
  await sagt(k, 'G', `landen.${plus ? 'plus' : 'minus'}${d}`, {}, 'S');
  await geschieht();
  await schautAuf(k);
  if (art === 'An') return frage(k, { fragt: 'eule', satz: 'landen.frage', antwort: { ...karten, zaehlen: [...t.enten], sagt: ['landen.jetzt', 'antwort.zahl'] }, zaehlt: zaehlt('An'), passt: () => nickt(k), zeige: () => zaehleAlle(k, t) });
  if (art === 'Pr') {
    // Der Gast sagt eine Zahl, manchmal eine daneben. Der Spieler prüft sie.
    const g = gastZahl(neu, k.zufall, { max: 10 });
    if (g.zahl < 2) g.zahl = neu + 1; // „eins“ passt nicht in den Satz
    await sagt(k, t.gast, 'landen.jetzt', { n: g.zahl });
    // Stimmt etwas nicht (die Zahl des Gasts oder die Antwort), prüft jemand nach: die Eule oder der Gast, wer
    // weniger gesagt hat. Ab fünf nennt er zuerst die Regel. Stimmt alles, nickt die Eule nur.
    const nach = async () => {
      const wer = prueft(k);
      await sagt(k, wer, 'pruef.an');
      if (nenntRegel(k.stand)) await sagt(k, wer, `landen.regel${plus ? '' : 'Weg'}${d}`, { A: Z(m) });
      await zaehleAlle(k, t, t.enten, 'zaehlen.sind', wer);
      await sagt(k, wer, g.passt ? 'pruef.stimmt' : 'landen.nicht', { n: neu, m: g.zahl });
    };
    return frage(k, { fragt: 'eule', satz: 'landen.stimmt', antwort: { art: 'daumen', richtig: g.passt }, zaehlt: zaehlt('Pr'), passt: () => (g.passt ? nickt(k) : nach()), zeige: nach });
  }
  return jetzt();
}

async function zaehleAlle(k, t, enten = t.enten, am = 'zaehlen.sind', wer = 'eule') {
  await sagt(k, wer, 'zaehlen.ich');
  await zaehle(k, wer, enten);
  await sagt(k, wer, am, { Z: Z(enten.length) });
}

// ---------- 5b Enten schwimmen ins Schilf

async function schilf(k, t, schritt) {
  const { b } = k, m = t.enten.length, v = 1 + Math.floor(k.zufall() * Math.min(3, m - 1)), weg = t.enten.slice(m - v);
  for (const [i, e] of weg.entries()) await b.schiebe(e, `schilf:${i}`, { ms: 1400 });
  await alleSchauen(k, 'schilf:0');
  await sagt(k, S, 'schilf.wohin');
  await sagt(k, 'eule', 'schilf.waren', { Z: Z(m), B: m - v === 1 ? 'Eine' : Z(m - v) });
  let pruef = null; // nach einer Behauptung, die nicht stimmt: wer prüft und ob sie doch stimmt
  if (schritt && t.kind.get('T1.schilf')?.perspektive === 'Pr') {
    // Prüfen: Jemand vermutet eine Zahl, manchmal eine daneben. Die Enten kommen danach heraus, und man sieht es.
    const g = gastZahl(v, k.zufall, { max: 5 });
    await sagt(k, 'G', g.zahl === 1 ? 'schilf.glaube1' : 'schilf.glaube', { n: g.zahl });
    const r = await frage(k, { fragt: 'eule', satz: 'schilf.stimmt', antwort: { art: 'daumen', richtig: g.passt }, zaehlt: zaehltFuer(k, 'T1.schilf', m, ([, q]) => q === 'Pr') });
    // Stimmt etwas nicht, prüft jemand nach: Ab fünf rechnet er aus, wie viele fehlen, dann zählt er, wer herauskommt.
    if (!g.passt || !r.richtig) {
      pruef = { wer: prueft(k), stimmt: g.passt };
      await sagt(k, pruef.wer, 'pruef.an');
      if (nenntRegel(k.stand)) await sagt(k, pruef.wer, v === 1 ? 'schilf.regel1' : 'schilf.regel', { A: Z(m), B: m - v === 1 ? 'eine' : z(m - v), c: z(v) });
    }
  } else if (schritt) await frage(k, { fragt: 'eule', satz: 'schilf.frage', antwort: { art: 'karten', karten: dreiKarten(v, k.zufall, { max: 5 }), richtig: v }, zaehlt: zaehltFuer(k, 'T1.schilf', m, ([, q]) => q !== 'Pr') });
  else if (t.gast) await sagt(k, t.gast, v === 1 ? 'schilf.glaube1' : 'schilf.glaube', { n: v });
  // In jedem Fall kommen sie eine nach der anderen wieder heraus, und die Eule zählt mit. Wird geprüft, zählt,
  // wer prüft.
  const zaehlt = pruef?.wer ?? 'eule';
  await sagt(k, 'eule', 'schilf.kommen');
  for (const [i, e] of weg.entries()) {
    await b.schiebe(e, `ente:hinten:${m - v + i}`, { ms: 1200 });
    await sagt(k, zaehlt, 'zaehlen.zahl', { Z: Z(i + 1) });
  }
  await sagt(k, zaehlt, v === 1 ? 'schilf.war1' : 'schilf.warN', { Z: Z(v) });
  if (pruef?.stimmt) await sagt(k, zaehlt, 'pruef.stimmt');
  await schautAuf(k);
}

// ---------- 5c Enten tauchen

async function tauchen(k, t, schritt) {
  const { b } = k, c = 2 + Math.floor(k.zufall() * (Math.min(4, t.enten.length) - 1)), wer = t.enten.slice(0, c);
  const tauche = async (ms, zaehlen = false) => {
    for (const e of wer) await b.wandle(e, 'entetaucht');
    if (zaehlen) await zaehle(k, 'eule', wer);
    else await b.pause(ms);
    for (const e of wer) await b.wandle(e, 'ente');
  };
  await alleSchauen(k, wer[0]);
  await sagt(k, 'G', 'tauchen.kruemel', {}, 'S');
  await tauche(900);
  const sind = () => sagt(k, 'eule', 'tauchen.sind', { Z: Z(c) });
  if (!schritt) return sagt(k, S, 'tauchen.wieder');
  return frage(k, {
    fragt: 'eule', satz: 'tauchen.frage', antwort: { art: 'karten', karten: dreiKarten(c, k.zufall, { max: 6 }), richtig: c, sagt: ['tauchen.sind', 'tauchen.ich1'] }, zaehlt: zaehltFuer(k, 'T1.tauchen', c),
    passt: () => nickt(k), zeige: async () => { await sagt(k, 'eule', 'tauchen.nochmal'); await tauche(0, true); await sind(); },
  });
}

// ---------- 5d Zwei Buchten

async function buchten(k, t, schritt) {
  const { b } = k, m = t.enten.length;
  // Vorhersagen (Z1): Die Enten fliegen auf und kreisen über den Buchten, über einer deutlich mehr als über der anderen.
  const fliegen = schritt === 'T1.mehr' && t.kind.get('T1.mehr')?.perspektive === 'Vo';
  const moeglich = Array.from({ length: m - 1 }, (_, i) => i + 1).filter((x) => x !== m - x && (!fliegen || Math.max(x, m - x) >= 2 * Math.min(x, m - x)));
  const a = aus(moeglich, k.zufall), c = m - a, links = t.enten.slice(0, a), rechts = t.enten.slice(a);
  const hier = () => sagt(k, 'eule', a === 1 ? 'buchten.hier1' : 'buchten.hier', { a: z(a) });
  const dort = (wer = 'eule') => sagt(k, wer, c === 1 ? 'buchten.dort1' : 'buchten.dort', { b: z(c) });
  const mehr = a > c ? 'bucht:links' : 'bucht:rechts';
  if (fliegen) {
    await sagt(k, 'G', 'buchten.auf', {}, 'S');
    for (const e of t.enten) await b.wandle(e, 'enteflug');
    for (const [i, e] of links.entries()) await b.schiebe(e, `flug:links:${i}`, { ms: 700 });
    for (const [i, e] of rechts.entries()) await b.schiebe(e, `flug:rechts:${i}`, { ms: 700 });
    await alleSchauen(k, 'flug:links:0');
    await sagt(k, 'eule', 'buchten.gleichLanden');
    const landen = async () => {
      for (const [i, e] of links.entries()) { await b.schiebe(e, `bucht:links:${i}`, { ms: 800 }); await b.wandle(e, 'ente'); }
      for (const [i, e] of rechts.entries()) { await b.schiebe(e, `bucht:rechts:${i}`, { ms: 800 }); await b.wandle(e, 'ente'); }
    };
    await frage(k, {
      fragt: 'eule', satz: 'buchten.werden', antwort: { art: 'tippen', ziele: ['bucht:links', 'bucht:rechts'], richtig: mehr, sagt: 'buchten.ichWerden' }, zaehlt: zaehltFuer(k, 'T1.mehr', m, ([, q]) => q === 'Vo'),
      passt: async () => { await landen(); await b.leuchte(mehr); await nickt(k); },
      zeige: async () => { await landen(); await zaehle(k, 'eule', links); await hier(); await zaehle(k, 'eule', rechts); await dort(); await b.leuchte(mehr); await sagt(k, 'eule', 'buchten.dieseMehr'); },
    });
    await hinten(b, t);
    await schautAuf(k);
    return;
  }
  for (const [i, e] of links.entries()) await b.schiebe(e, `bucht:links:${i}`, { ms: 1000 });
  for (const [i, e] of rechts.entries()) await b.schiebe(e, `bucht:rechts:${i}`, { ms: 1000 });
  await sagt(k, 'G', 'buchten.schaut', {}, 'S');
  if (schritt === 'T1.mehr') {
    await frage(k, {
      fragt: 'eule', satz: 'buchten.mehr', antwort: { art: 'tippen', ziele: ['bucht:links', 'bucht:rechts'], richtig: mehr, sagt: 'buchten.ichMehr' }, zaehlt: zaehltFuer(k, 'T1.mehr', m, ([, q]) => q !== 'Vo'),
      passt: async () => { await b.leuchte(mehr); await nickt(k); },
      zeige: async () => { await zaehle(k, 'eule', links); await hier(); await zaehle(k, 'eule', rechts); await dort(); await b.leuchte(mehr); await sagt(k, 'eule', 'buchten.dieseMehr'); },
    });
  } else if (schritt === 'T1.zerlegen') {
    await b.leuchte('bucht:links');
    await sagt(k, 'eule', a === 1 ? 'buchten.zerlege1' : 'buchten.zerlege', { Z: Z(m), A: Z(a) });
    const zusammen = () => sagt(k, 'eule', 'buchten.zusammen', { A: Z(a), b: z(c), n: m });
    await frage(k, {
      fragt: 'eule', satz: 'buchten.wieDort', antwort: { art: 'karten', karten: dreiKarten(c, k.zufall, { max: 10 }), richtig: c, zaehlen: [...rechts] }, zaehlt: zaehltFuer(k, 'T1.zerlegen', m),
      passt: zusammen, zeige: async () => { await zaehle(k, 'eule', rechts); await zusammen(); },
    });
  } else if (schritt === 'T1.buchten') await gerecht(k, t, links, rechts);
  else {
    await hier();
    await dort(t.gast ?? 'eule');
  }
  await hinten(b, t);
  await schautAuf(k);
}

// Die Eule hat noch Brot: Jede Bucht soll gleich viele Brotstücke bekommen. Der Spieler wirft sie hinein.
async function gerecht(k, t, links, rechts) {
  const { b } = k, p = k.zufall() < 0.5 ? 2 : 4, im = { links: [], rechts: [] };
  await sagt(k, 'eule', 'buchten.noch', { n: p });
  await b.ansicht('buchten');
  for (let i = 0; i < p; i += 1) await legeBrot(b, t);
  await b.schaue('eule', S);
  await sagt(k, 'eule', 'buchten.gerecht');
  t.gefragt += 1;
  await alleSchauen(k, S, 'eule');
  const wirf = async (d, seite) => {
    t.brot[t.brot.indexOf(d)] = null;
    await b.lege(d, `bucht:${seite}:krume:${im[seite].length}`);
    im[seite].push(d);
  };
  let selbst = true;
  while (brote(t).length) {
    const w = await b.ziehe(brote(t), ['bucht:links', 'bucht:rechts'], { ms: 15000 });
    if (w?.daneben || w?.figur) continue;
    if (w == null) {
      // Der Spieler wirft nicht: Die Eule wirft abwechselnd in beide Buchten.
      selbst = false;
      await sagt(k, 'eule', 'buchten.ichGebe');
      for (const d of brote(t)) await wirf(d, im.links.length <= im.rechts.length ? 'links' : 'rechts');
      break;
    }
    await wirf(w.ding, String(w.ziel).split(':')[1]);
  }
  await b.raeumeAntworten();
  await schautAuf(k);
  const gleich = im.links.length === im.rechts.length;
  if (selbst) werteAntwort(k, zaehltFuer(k, 'T1.buchten', p), gleich);
  if (gleich) await sagt(k, 'G', 'buchten.gleich');
  else {
    for (const [seite, satz] of [['links', 'hier'], ['rechts', 'dort']]) {
      await zaehle(k, 'eule', im[seite]);
      const n = im[seite].length;
      if (n) await sagt(k, 'eule', n === 1 ? `buchten.${satz}1` : `buchten.${satz}`, { a: z(n), b: z(n) });
    }
  }
  // Die Enten fressen, was in ihrer Bucht schwimmt.
  await gleichzeitig(k, [['links', links], ['rechts', rechts]].flatMap(([seite, enten]) => im[seite].map((d, i) => [d, enten[i % enten.length]])), ([d, e]) => b.packe(d, e, { ms: 500 }));
  await b.ansicht('weit');
}

// ---------- 5e Die Küken

async function kueken(k, t, schritt) {
  const { b } = k, c = t.raum === 3 ? 3 : 3 + Math.floor(k.zufall() * 3);
  await reihe(b, t, 'weit');
  const mama = await b.hole('entenmama', 'schilf:0');
  await b.schiebe(mama, 'kette:0', { ms: 1800 });
  const kl = [];
  for (let i = 0; i < c; i += 1) {
    kl.push(await b.hole('kueken', 'schilf:1'));
    await b.schiebe(kl[i], `kette:${i + 1}`, { ms: 1500 });
  }
  t.kueken = [mama, ...kl];
  await alleSchauen(k, kl[0]);
  await sagt(k, S, 'kueken.schaut');
  await sagt(k, 'G', 'kueken.hinter');
  if (schritt === 'T1.kueken' || (schritt && !t.kind.has('T1.auseinander'))) {
    const pos = 2 + Math.floor(k.zufall() * (Math.min(c, 5) - 1)), te = ORDNUNG[pos];
    await frage(k, {
      fragt: 'eule', satz: 'kueken.welches', mit: { te }, antwort: { art: 'tippen', ziele: kl, richtig: kl[pos - 1], sagt: () => ['kueken.das', { te }] }, zaehlt: zaehltFuer(k, 'T1.kueken', c),
      passt: async () => { await b.zeigeTipp(kl[pos - 1], 500); await nickt(k); },
      zeige: async () => { for (let i = 0; i < pos; i += 1) { await b.zeigeTipp(kl[i], 400); await sagt(k, 'eule', 'kueken.zeige', { te: ORDNUNG[i + 1] }); } },
    });
  } else await sagt(k, 'eule', 'kueken.sind', { n: c });
  if (t.kind.get('T1.auseinander')?.perspektive === 'Vo' && t.gefragt < FRAGEN_MAX && schritt) {
    // Vorhersagen: Erst die Frage, dann schwimmen die Küken auseinander, und die Eule zählt sie.
    await sagt(k, 'eule', 'kueken.gleichAuseinander');
    const streut = async () => {
      await gleichzeitig(k, kl, (d, i) => b.schiebe(d, `streu:${i}`, { ms: 900 }));
      await zaehle(k, 'eule', kl);
      await sagt(k, 'eule', 'kueken.gleich', { Z: Z(c) });
    };
    await frage(k, { fragt: 'eule', satz: 'kueken.dann', antwort: { art: 'karten', karten: dreiKarten(c, k.zufall, { max: 10 }), richtig: c }, zaehlt: zaehltFuer(k, 'T1.auseinander', c, ([, q]) => q === 'Vo'), passt: streut, zeige: streut });
  } else if (t.kind.has('T1.auseinander') && t.gefragt < FRAGEN_MAX && schritt) {
    // Die Küken schwimmen auseinander. Sind es noch gleich viele?
    await gleichzeitig(k, kl, (d, i) => b.schiebe(d, `streu:${i}`, { ms: 900 }));
    await sagt(k, 'G', 'kueken.mehr');
    // Die Behauptung stimmt nicht, also prüft jemand nach: Ab fünf mit der Regel, dann reiht er die Küken auf und zählt.
    const reiht = async () => {
      const wer = prueft(k);
      await sagt(k, wer, 'pruef.an');
      if (nenntRegel(k.stand)) await sagt(k, wer, 'kueken.regel');
      await gleichzeitig(k, kl, (d, i) => b.schiebe(d, `kette:${i + 1}`, { ms: 900 }));
      await zaehle(k, wer, kl);
      await sagt(k, wer, 'kueken.gleich', { Z: Z(c) });
    };
    await frage(k, { fragt: 'eule', satz: 'kueken.stimmt', antwort: { art: 'daumen', richtig: false }, zaehlt: zaehltFuer(k, 'T1.auseinander', c, ([, q]) => q !== 'Vo'), passt: reiht, zeige: reiht });
  }
  await sagt(k, 'eule', 'kueken.weg');
  await gleichzeitig(k, t.kueken, (d) => b.packe(d, 'schilf:0', { ms: 1400 }), 350);
  t.kueken = [];
  await schautAuf(k);
}

// ---------- 5f Eine große Schar

async function schar(k, t, schritt) {
  const { b } = k, ziel = 11 + Math.floor(k.zufall() * 10);
  for (const [i, e] of t.enten.entries()) await b.schiebe(e, `schar:${i}`, { ms: 700 });
  while (t.enten.length < ziel) await lande(b, t, `schar:${t.enten.length}`);
  await sagt(k, 'G', 'schar.viele', {}, 'S');
  const sind = () => sagt(k, 'eule', 'schar.sind', { Z: Z(ziel) });
  if (!schritt) return sind();
  return frage(k, {
    fragt: 'eule', satz: 'schar.frage', antwort: { art: 'karten', karten: dreiKarten(ziel, k.zufall, { max: 20 }), richtig: ziel, zaehlen: [...t.enten], sagt: 'schar.sind' }, zaehlt: zaehltFuer(k, 'T1.schar', ziel),
    passt: () => nickt(k), zeige: async () => { await zaehle(k, 'eule', t.enten); await sind(); },
  });
}

const SPIELE = { landen, schilf, tauchen, buchten, kueken, schar };

// Teil 5. Vor jedem Ereignis sagt jemand einen Satz ohne Mathe. Der Spieler wird gefragt, wenn der Schritt
// ihm gehört und noch eine Frage frei ist. Hat er bisher weniger als zwei Fragen bekommen, fragt ihn die
// Eule auch ohne das: Zwei- bis dreimal antwortet er in jedem Besuch.
export async function zuschauen(k, lage) {
  const t = lage.t, saetze = ['schauen.1', 'schauen.2', 'schauen.3', 'schauen.4'].map((s) => [k.zufall(), s]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  for (const [i, geplant] of t.ereignisse.entries()) {
    // Für zwei Buchten braucht es drei Enten. Sind inzwischen weniger da, geschieht etwas anderes.
    const e = geplant === 'buchten' && t.enten.length < 3 ? ['schilf', 'tauchen', 'landen'].find((x) => !t.ereignisse.includes(x)) : geplant;
    t.ereignisse[i] = e;
    const spricht = i % 2 || !t.gast ? S : t.gast;
    await k.b.schaue(spricht, t.enten[0]);
    await sagt(k, spricht, saetze[i]);
    const eigen = EREIGNISSE[e].find((id) => t.kind.has(id)), muss = 2 - t.gefragt >= t.ereignisse.length - i;
    const schritt = t.gefragt >= FRAGEN_MAX ? null : eigen ?? (muss ? EREIGNISSE[e][0] : null);
    await SPIELE[e](k, t, schritt);
  }
}

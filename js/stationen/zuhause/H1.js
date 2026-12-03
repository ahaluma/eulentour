// H1 „Essen zu Hause“ nach dem freigegebenen Verlauf (docs/zuhause-verlauf.md): hereinkommen und Hände waschen,
// Tisch decken, es klingelt, alle setzen sich, essen, abräumen.
//
// Anlass: Es gibt Essen, und Besuch kommt. Anfangszustand: Alle warten vor der Tür (nach dem Backen stehen sie
// schon am Tisch); die Teller stehen im Schrank. Endzustand: Der Tisch ist abgeräumt, der Besuch ist gegangen,
// und die Eule hat gefragt, ob es noch einmal hinausgeht.
import { kuechenstelle, PLAETZE } from '../../quer/kulissen/zuhause.js';
import { inhalt } from '../../../inhalt/index.js';
import { hoere, werteAntwort } from '../picknick/teile/fragen.js';
import saetze from './saetze.js';
import { grussVon, gruessen } from '../../skript/gruss.js';
import { regieVon, spielVon, raetselHier, gruessRaetsel } from '../raetsel.js';
import { saft, saftFuer, saftStufe } from './saft.js';
import { uhr } from '../erstklasse-alltag.js';
import { S, Z, z, aus, sagt, nickt, ichSage, alleSchauen, schautAuf, zaehltFuer, frage, FRAGEN_MAX, teil, neueLage, karten, geh, kommHerein, geheHinaus, wasche, schluss, kinderFuer, gleichzeitig, alleGehen } from './szene.js';

export const VORHABEN = inhalt.vorhaben.H1;
export const SKRIPT = { id: 'H1', ersetzt: [], lagen: {}, saetze: {} };
export const FASSUNGEN = { ankommen: 'AB', abraeumen: 'AB' };
export const ESSEN = ['Suppe', 'Nudeln', 'Kuchen'];
// Wie Teller, Löffel und Kuchen auf den Tisch kommen.
export const TELLER = ['holen', 'vorhersagen', 'ohne'], LOEFFEL = ['legen', 'pruefen', 'ohne'], KUCHEN = ['verteilen', 'vorhersagen', 'ohne'];
const TELLER_IM_SCHRANK = 6;

const platz = (t, w) => (w === 'eule' ? 0 : w === S ? 1 : w === t.gast ? 2 : 3 + t.besuch.indexOf(w));
const hinter = (t) => (w) => `hinter:${platz(t, w)}`;
const besucher = (t) => t.besuch[0] ?? undefined;

// Ein Teller kommt aus dem Schrank auf seinen Platz.
async function stelle(k, j, ding = null) {
  const t = k.lage.t, d = ding ?? t.schrank.at(-1);
  t.schrank.splice(t.schrank.indexOf(d), 1);
  await k.b.schiebe(d, `teller:${j}`, { ms: 450, bogen: 40, s: 1 });
  t.teller[j] = d;
}
const freie = (t, n) => Array.from({ length: n }, (_, j) => j).filter((j) => !t.teller[j]);

// Ein Stuhl kommt von der Wand an den Tisch.
async function stuhlDazu(k, j) {
  const { b } = k, t = k.lage.t, d = t.wand.pop();
  await b.wandle(d, 'stuhl');
  await b.schiebe(d, `stuhl:${j}`, { ms: 600 });
  t.stuehle[j] = d;
}

// Eine Figur setzt sich auf ihren Platz. Ihr Stuhl ist dann hinter ihr und nicht mehr zu sehen.
async function setzt(k, w) {
  const t = k.lage.t, j = platz(t, w);
  await geh(k, w, `am:${j}`);
  if (t.stuehle[j]) await k.b.packe(t.stuehle[j], `stuhl:${j}`, { ms: 1 });
  t.stuehle[j] = null;
  t.sitzt.push(w);
}

// ---------- Teil 1: Hereinkommen, Hände waschen

async function ankommen(k, lage) {
  const t = lage.t, mit = { Essen: t.essen }, ohne = t.angesagt ? '' : 'ohne';
  // Aus dem Kinderzimmer kommen sie von links durch den Flur, sonst durch die Haustür.
  if (t.vomZimmer) await alleGehen(k, hinter(t));
  else if (!t.nachBacken) await kommHerein(k, t.da, hinter(t));
  await alleSchauen(k, 'mitte');
  if (t.fassung.ankommen === 'A') {
    await sagt(k, S, 't.an.A1');
    await sagt(k, 'eule', `t.an.A2${ohne}`, mit);
    await sagt(k, 'G', 't.an.A3');
  } else {
    await sagt(k, 'G', 't.an.B1', {}, S);
    await sagt(k, 'eule', `t.an.B2${ohne}`, mit);
    await sagt(k, S, 't.an.B3');
  }
  if (!t.nachBacken) { await sagt(k, 'eule', 'z.haende'); await wasche(k, t.da, hinter(t)); }
  await schautAuf(k);
}

// ---------- Teil 2: Tisch decken: Teller, Stühle, Löffel, Servietten

async function teller(k, t) {
  const { b } = k, n = t.P0;
  if (t.tellerWie === 'holen') {
    await sagt(k, 'eule', 't.schrank');
    await b.schaue('eule', S);
    await sagt(k, 'eule', 't.holstTeller');
    t.gefragt += 1;
    let getan = 0;
    while (freie(t, n).length) {
      const frei = freie(t, n), w = await b.ziehe([...t.schrank], frei.map((j) => `teller:${j}`), { ms: getan ? 5000 : 12000 });
      const j = Number(String(w?.ziel).split(':')[1]);
      if (!w || !t.schrank.includes(w.ding) || !frei.includes(j)) break;
      await stelle(k, j, w.ding);
      getan += 1;
    }
    await b.raeumeAntworten();
    const fehlt = freie(t, n);
    if (getan) { k.tag.ohneAntwort = 0; werteAntwort(k, zaehltFuer(k, 'H1.teller', n, ([f]) => f === 'Z5'), !fehlt.length); } else k.tag.ohneAntwort = (k.tag.ohneAntwort ?? 0) + 1;
    if (fehlt.length) { await b.zeigeTipp(`teller:${fehlt[0]}`, 500); await sagt(k, 'eule', 't.platzLeer'); }
  } else {
    await sagt(k, 'G', 't.ichHoleTeller');
    if (t.tellerWie === 'vorhersagen') await frage(k, { fragt: 'eule', satz: 't.wieVieleTeller', antwort: { art: 'karten', karten: karten(k, n), richtig: n, sagt: ichSage('t.brauchenTeller') }, zaehlt: zaehltFuer(k, 'H1.teller', n, ([f]) => f === 'Z6'), passt: () => nickt(k), zeige: () => sagt(k, 'eule', 't.brauchenTeller', { zahl: z(n) }) });
  }
  for (const j of freie(t, n)) await stelle(k, j);
  await sagt(k, 'eule', 't.jederTeller');
}

async function stuehle(k, t) {
  const { b } = k, d = t.ohneStuhl, n = t.P0;
  if (!t.stuhlFrage) return;
  await alleSchauen(k, `stuhl:${n - 1}`);
  await sagt(k, 'G', 't.fehltWas');
  await frage(k, {
    fragt: 'eule', satz: 't.stuehle', antwort: { art: 'daumen', richtig: d === 0 }, zaehlt: zaehltFuer(k, 'H1.stuehle', n, ([f]) => f === 'Z8'),
    passt: async () => { if (d) { await b.zeigeTipp(`teller:${n - d}`, 500); await sagt(k, 'eule', 't.ohneStuhl'); } else await nickt(k); },
    zeige: async () => { if (d) { await b.zeigeTipp(`teller:${n - d}`, 500); await sagt(k, 'eule', 't.ohneStuhl'); } else await sagt(k, 'eule', 't.stuehleJa'); },
  });
  if (!d) return;
  const fehlen = () => (d === 1 ? sagt(k, 'eule', 't.fehltStuhl') : sagt(k, 'eule', 't.fehlenStuehle', { zahl: z(d) }));
  await frage(k, { fragt: 'eule', satz: 't.wieVieleStuehle', antwort: { art: 'karten', karten: karten(k, d), richtig: d, sagt: ichSage('t.fehlenStuehle', 't.fehltStuhl') }, zaehlt: zaehltFuer(k, 'H1.fehlen', d), passt: () => nickt(k), zeige: fehlen, folge: true });
  await sagt(k, 'G', 't.holeStuehle');
  for (let j = n - d; j < n; j += 1) await stuhlDazu(k, j);
}

async function loeffel(k, t) {
  const { b } = k, n = t.P0, vorrat = [];
  for (let j = 0; j < n; j += 1) vorrat.push(await b.hole('loeffel', `besteck:${j}`));
  const lege = async (d, j, seite = 'rechts') => { vorrat.splice(vorrat.indexOf(d), 1); await b.schiebe(d, `${seite}:${j}`, { ms: 300 }); t.loeffel[j] = d; };
  const frei = () => Array.from({ length: n }, (_, j) => j).filter((j) => !t.loeffel[j]);
  if (t.loeffelWie === 'legen') {
    await sagt(k, 'eule', 't.loeffelRechts');
    await b.schaue('eule', S);
    await sagt(k, 'eule', 't.legstLoeffel');
    t.gefragt += 1;
    let getan = 0, links = 0;
    while (vorrat.length) {
      const w = await b.ziehe([...vorrat], frei().flatMap((j) => [`links:${j}`, `rechts:${j}`]), { ms: getan ? 5000 : 12000 });
      const [seite, x] = String(w?.ziel).split(':'), j = Number(x);
      if (!w || !vorrat.includes(w.ding) || !frei().includes(j)) break;
      await lege(w.ding, j, seite);
      getan += 1;
      if (seite === 'links') { links += 1; await b.schiebe(w.ding, `rechts:${j}`, { ms: 400 }); await sagt(k, 'eule', 't.dasRechts'); }
    }
    await b.raeumeAntworten();
    if (getan) { k.tag.ohneAntwort = 0; werteAntwort(k, zaehltFuer(k, 'H1.loeffel', 2, ([, q]) => q === 'Ma'), !vorrat.length && !links); } else k.tag.ohneAntwort = (k.tag.ohneAntwort ?? 0) + 1;
    for (const j of frei()) await lege(vorrat[0], j);
    return;
  }
  // Der Gast legt die Löffel hin. Beim Prüfen liegt manchmal einer links.
  const falsch = t.loeffelWie === 'pruefen' && k.zufall() < 0.67 ? Math.floor(k.zufall() * n) : -1;
  for (const j of frei()) await lege(vorrat[0], j, j === falsch ? 'links' : 'rechts');
  if (t.loeffelWie !== 'pruefen') { await sagt(k, 'G', 't.ohne1'); return; }
  await sagt(k, 'G', 't.fertig');
  await frage(k, {
    fragt: 'eule', satz: 't.alleRechts', antwort: { art: 'daumen', richtig: falsch < 0 }, zaehlt: zaehltFuer(k, 'H1.loeffel', 2, ([, q]) => q !== 'Ma'),
    passt: async () => {
      if (falsch < 0) { await nickt(k); return; }
      await b.zeigeTipp(t.loeffel[falsch], 500);
      await sagt(k, 'eule', 't.dieserLinks');
      await b.schiebe(t.loeffel[falsch], `rechts:${falsch}`, { ms: 400 });
      await sagt(k, 'eule', 't.jetztRechts');
    },
    zeige: async () => {
      if (falsch < 0) { await sagt(k, 'eule', 't.alleRechtsJa'); return; }
      await b.zeigeTipp(t.loeffel[falsch], 500);
      await sagt(k, 'eule', 't.dieserLinks');
      await b.schiebe(t.loeffel[falsch], `rechts:${falsch}`, { ms: 400 });
      await sagt(k, 'eule', 't.jetztRechts');
    },
  });
}

async function servietten(k, t) {
  const { b } = k;
  if (!t.rundFrage) await sagt(k, S, 't.ohne2');
  for (let j = 0; j < t.P0; j += 1) t.tuecher[j] = await b.hole('mundtuch', `links:${j}`);
  if (!t.rundFrage || t.gefragt >= FRAGEN_MAX) return;
  await sagt(k, 'eule', 't.eckig');
  const zeig = async () => { await b.zeigeTipp(t.teller[1], 600); await sagt(k, 'eule', 't.tellerRund'); };
  await frage(k, { fragt: 'eule', satz: 't.wasRund', antwort: { art: 'tippen', ziele: [...t.teller, ...t.tuecher].filter(Boolean), richtig: (w) => t.teller.includes(w) }, zaehlt: zaehltFuer(k, 'H1.servietten', 2), passt: zeig });
}

async function decken(k, lage) {
  const t = lage.t;
  await sagt(k, 'eule', ['t.wirSind', 't.wirSind1', 't.wirSind2'][t.angesagt]);
  await teller(k, t);
  await stuehle(k, t);
  await loeffel(k, t);
  await servietten(k, t);
  await saft(k, t);
  await schautAuf(k);
}

// ---------- Teil 3: Es klingelt, alle setzen sich

// Für den, der unangemeldet mitkommt, wird noch ein Platz gedeckt.
async function deckeNach(k, t) {
  const { b } = k, j = t.P - 1;
  await stelle(k, j);
  if (!t.stuehle[j]) await stuhlDazu(k, j);
  t.loeffel[j] = await b.hole('loeffel', `rechts:${j}`);
  t.tuecher[j] = await b.hole('mundtuch', `links:${j}`);
}

async function klingel(k, lage) {
  const { b } = k, t = lage.t;
  if (t.besuch.length) {
    await sagt(k, S, 't.klingelt');
    await b.geheZu(S, 'vor:tuer');
    await b.wandle(t.tuer, 'tuer', { i: 1 });
    for (const w of t.besuch) await b.gleite(w, 'tuer', { ms: 1 });
    // Wer kommt, grüßt, und alle grüßen zurück: jeder mit seinem Wort.
    const sag = (w, s) => sagt(k, w, s);
    // Ist heute das Begrüßungs-Rätsel dran, wird vorher geraten: wie der erste Gast grüßt, oder wie der
    // Spieler ihn gleich grüßt (../raetsel.js).
    const spiel = spielVon(k), erster = t.besuch[0], um = raetselHier(spiel, erster);
    for (const w of t.besuch) await (um === 'gast' && w === erster ? gruessRaetsel(regieVon(k), { wer: w, spiel }) : sag(w, grussVon(w)));
    await (um === 'selbst' ? gruessRaetsel(regieVon(k), { wer: S, gegenueber: erster, spiel }) : sag(S, grussVon(S)));
    await sag('eule', grussVon('eule'));
    await sagt(k, 'eule', t.besuch.length > 1 ? 't.kommt' : 't.komm');
    await gruessen(sag, [t.gast]);
    await b.geheZu(S, 'hinter:1');
    await gleichzeitig(k, t.besuch, (w) => b.geheZu(w, 'vor:tuer'), 700);
    await b.wandle(t.tuer, 'tuer', { i: 0 });
    await wasche(k, t.besuch, hinter(t));
    t.da.push(...t.besuch);
    if (t.mehr) {
      await sagt(k, 'G', 't.nochJemand');
      const jetzt = () => sagt(k, 'eule', 't.jetztTeller', { zahl: z(t.P) });
      if (t.kind.has('H1.klingel') && t.gefragt < FRAGEN_MAX) await frage(k, { fragt: 'eule', satz: 't.tellerJetzt', antwort: { art: 'karten', karten: karten(k, t.P), richtig: t.P, sagt: ichSage('t.jetztTeller') }, zaehlt: zaehltFuer(k, 'H1.klingel', t.P), passt: () => nickt(k), zeige: jetzt });
      else await jetzt();
      await deckeNach(k, t);
    }
  }
  // Zwei sitzen schon: Wie viele kommen noch an den Tisch?
  if (t.sitztFrage && t.gefragt < FRAGEN_MAX) {
    await setzt(k, 'eule');
    await setzt(k, t.gast);
    const noch = t.P - 2;
    await sagt(k, 'eule', 't.sitzen', { Z: Z(2) });
    await frage(k, { fragt: 'eule', satz: 't.kommenNoch', antwort: { art: 'karten', karten: karten(k, noch), richtig: noch, zaehlen: t.stuehle.filter(Boolean), sagt: ichSage('t.kommenNochSind', 't.kommtNoch1') }, zaehlt: zaehltFuer(k, 'H1.sitzt', noch), passt: () => nickt(k), zeige: () => (noch === 1 ? sagt(k, 'eule', 't.kommtNoch1') : sagt(k, 'eule', 't.kommenNochSind', { zahl: z(noch) })) });
  } else {
    // Neben wem der Spieler sitzen möchte, ist frei. Eule und Gast sitzen beide neben ihm.
    if (t.neben) {
      await b.schaue('eule', S);
      await sagt(k, 'eule', 't.neben');
      const wahl = await hoere(k, { art: 'tippen', ziele: ['eule', t.gast], sagt: (w) => (w === 'eule' || w === t.gast ? ['t.ichNeben', { gast: w }] : null) });
      await b.raeumeAntworten();
      if (wahl === 'eule' || wahl === t.gast) k.tag.ohneAntwort = 0;
      await sagt(k, wahl === 'eule' ? 'eule' : t.gast, 't.zuMir');
    }
    await sagt(k, 'eule', 't.setzt');
  }
  await gleichzeitig(k, t.da.filter((w) => !t.sitzt.includes(w)), (w) => setzt(k, w));
  await schautAuf(k);
}

// ---------- Teil 4: Essen

// Die Stücke liegen auf den Tellern: Das Bild folgt den Zahlen.
async function gib(k, t, d, j) {
  t.vorrat.splice(t.vorrat.indexOf(d), 1);
  await k.b.schiebe(d, `auf:${j}:${t.stuecke[j].length}`, { ms: 260, bogen: 30 });
  t.stuecke[j].push(d);
}
async function reihum(k, t, je, sagen = true) {
  for (let r = 0; r < je; r += 1) for (let j = 0; j < t.P; j += 1) {
    if (t.stuecke[j].length > r || !t.vorrat.length) continue;
    await gib(k, t, t.vorrat[0], j);
    if (sagen && r === 0) await sagt(k, 'eule', 't.fuerDich');
  }
}
const jederHat = (k, n) => (n === 1 ? sagt(k, 'eule', 't.jederEins') : sagt(k, 'eule', 't.jederHat', { zahl: z(n) }));

async function kuchen(k, t) {
  const { b } = k, P = t.P, je = t.je, K = je * P;
  await b.packe(t.kuchen, 'mitte', { ms: 200 });
  t.kuchen = null;
  for (let i = 0; i < K; i += 1) t.vorrat.push(await b.hole('kuchenstueck', `stueck:${i}`));
  t.stuecke = Array.from({ length: P }, () => []);
  if (t.kuchenWie === 'verteilen') {
    await sagt(k, 'eule', 't.geschnitten', { zahl: z(K) });
    await b.schaue('eule', S);
    await sagt(k, 'eule', 't.gleich');
    t.gefragt += 1;
    let getan = 0;
    while (t.vorrat.length) {
      const w = await b.ziehe([...t.vorrat], t.teller.slice(0, P).map((_, j) => `teller:${j}`), { ms: getan ? 5000 : 12000 });
      const j = Number(String(w?.ziel).split(':')[1]);
      if (!w || !t.vorrat.includes(w.ding) || !(j >= 0 && j < P) || t.stuecke[j].length >= 3) break;
      await gib(k, t, w.ding, j);
      getan += 1;
    }
    await b.raeumeAntworten();
    const gleich = !t.vorrat.length && t.stuecke.every((s) => s.length === je);
    if (getan) { k.tag.ohneAntwort = 0; werteAntwort(k, zaehltFuer(k, 'H1.kuchen', je, ([, q]) => q === 'Ma'), gleich); } else k.tag.ohneAntwort = (k.tag.ohneAntwort ?? 0) + 1;
    if (!gleich) {
      // Die Eule sammelt ein und verteilt noch einmal reihum, und alle sehen es.
      for (const [j, liste] of t.stuecke.entries()) { for (const d of liste) { t.vorrat.push(d); await b.schiebe(d, `stueck:${t.vorrat.length - 1}`, { ms: 160 }); } t.stuecke[j] = []; }
      await reihum(k, t, je);
    }
  } else if (t.kuchenWie === 'vorhersagen') {
    await sagt(k, 'G', 't.fuer', { Z: Z(K), zahl: z(P) });
    await frage(k, { fragt: 'eule', satz: 't.wieVieleJeder', antwort: { art: 'karten', karten: karten(k, je), richtig: je }, zaehlt: zaehltFuer(k, 'H1.kuchen', je, ([, q]) => q === 'Vo') });
    await reihum(k, t, je);
  } else {
    await sagt(k, 'eule', je === 2 ? 't.ohneKuchen' : 't.jederEins');
    await reihum(k, t, je, false);
  }
  if (t.kuchenWie !== 'ohne') await jederHat(k, je);
}

async function essen(k, lage) {
  const { b } = k, t = lage.t, kauen = () => Promise.all(t.da.map((w) => b.geste(w, 'kauen')));
  if (t.essen === 'Kuchen') await kuchen(k, t);
  else {
    // Die Eule holt den Topf vom Herd und gibt jedem eine Kelle.
    await b.fliegeZu('eule', 'an:ofen');
    await b.trage('eule', t.topf, 'am:0');
    await b.lege(t.topf, 'mitte');
    for (let j = 0; j < t.P; j += 1) await b.wandle(t.teller[j], 'tellervoll', { i: ESSEN.indexOf(t.essen) });
  }
  await sagt(k, 'eule', 't.appetit');
  await sagt(k, 'G', 't.appetit');
  await kauen();
  await sagt(k, S, t.essen === 'Kuchen' ? 't.kuchenGut' : `t.warm.${t.essen}`);
  await sagt(k, besucher(t), 't.schmeckt', {}, null);
  await kauen();
  // Die Teller werden leer.
  await gleichzeitig(k, t.stuecke.flat(), (d) => b.packe(d, d, { ms: 120 }), 40);
  t.stuecke = [];
  if (t.essen !== 'Kuchen') for (let j = 0; j < t.P; j += 1) await b.wandle(t.teller[j], 'teller');
  t.gegessen = true;
  await schautAuf(k);
}

// ---------- Teil 5: Abräumen. Der Besuch verabschiedet sich.

async function abraeumen(k, lage) {
  const { b } = k, t = lage.t, G = t.gast;
  // Der Besuch verabschiedet sich, und alle verabschieden ihn: jeder mit seinem Wort.
  const geht = async () => {
    if (!t.besuch.length) return;
    const sag = (w, s) => sagt(k, w, s);
    await gruessen(sag, t.besuch, 'tschuess');
    await b.geste(S, 'winken');
    await gruessen(sag, [S, 'eule', G], 'tschuess');
    await geheHinaus(k, t.besuch);
    t.da = t.da.filter((w) => !t.besuch.includes(w));
    t.besuch = [];
  };
  const raeume = async () => {
    await gleichzeitig(k, [...t.loeffel, ...t.tuecher].filter(Boolean), (d) => b.packe(d, G, { ms: 120 }), 60);
    for (const d of t.teller.filter(Boolean)) await b.nimm(G, d);
    await b.geheZu(G, 'becken');
    await gleichzeitig(k, t.teller.filter(Boolean), (d) => b.packe(d, 'spuele', { ms: 200 }), 80);
    if (t.topf) await b.packe(t.topf, 'herd', { ms: 400 });
    Object.assign(t, { teller: [], loeffel: [], tuecher: [], topf: null });
    await b.geheZu(G, 'am:2');
  };
  if (t.fassung.abraeumen === 'A') {
    await sagt(k, besucher(t), 't.ab.A1', {}, null);
    await geht();
    await sagt(k, G, 't.ab.A3');
    await raeume();
  } else {
    await sagt(k, G, 't.ab.B1');
    await raeume();
    await sagt(k, S, 't.ab.B2');
    await sagt(k, besucher(t), 't.ab.B3', {}, null);
    await geht();
  }
  await schautAuf(k);
  await schluss(k);
}

export default {
  platz: 'zuhause',
  saetze,

  anfang(lage, besuch) {
    lage.gaeste = lage.gaeste.slice(0, 1);
    const t = lage.t = neueLage(lage, besuch, FASSUNGEN), zufall = besuch.zufall, hat = (x) => t.kind.has(`H1.${x}`), p = (x) => t.kind.get(`H1.${x}`);
    if (!t.gast) throw new Error('Zum Essen zu Hause braucht es einen Gast.');
    // Im Zahlenraum bis 3 sitzen drei am Tisch. Sonst kommen ein oder zwei Besucher dazu.
    const nb = t.raum <= 3 ? 0 : lage.nb ?? (hat('klingel') ? 2 : 1 + Math.floor(zufall() * 2)), mehr = nb === 2 && (lage.mehr ?? (hat('klingel') || zufall() < 0.3));
    const P = 3 + nb, P0 = mehr ? P - 1 : P, nachBacken = t.davor === 'H3', vomZimmer = t.davor === 'H2';
    const stuhlFrage = hat('stuehle') || hat('fehlen'), wenig = stuhlFrage ? Math.max(hat('fehlen') && !hat('stuehle') ? 1 : 0, Math.floor(zufall() * (mehr ? 2 : 3))) : 0;
    const essen = nachBacken ? 'Kuchen' : lage.essen ?? (hat('kuchen') ? 'Kuchen' : aus(ESSEN, zufall));
    Object.assign(t, {
      besuch: kinderFuer(t.gast, nb, zufall), P, P0, mehr, angesagt: P0 - 3, nachBacken, vomZimmer, essen,
      tellerWie: lage.tellerWie ?? (hat('teller') ? (p('teller').frage?.startsWith('Z6') ? 'vorhersagen' : 'holen') : t.kind.size ? 'ohne' : 'holen'),
      stuhlFrage, ohneStuhl: lage.ohneStuhl ?? wenig,
      loeffelWie: lage.loeffelWie ?? (hat('loeffel') ? (p('loeffel').perspektive === 'Ma' ? 'legen' : 'pruefen') : 'ohne'),
      rundFrage: lage.rundFrage ?? hat('servietten'), sitztFrage: lage.sitztFrage ?? hat('sitzt'), neben: zufall() < 0.4,
      kuchenWie: lage.kuchenWie ?? (hat('kuchen') ? (p('kuchen').perspektive === 'Ma' ? 'verteilen' : 'vorhersagen') : 'ohne'), je: lage.je ?? 1 + Math.floor(zufall() * 2),
      saftWie: lage.saftWie ?? (hat('saft') ? saftFuer(p('saft').perspektive) : 'ohne'), saftStufe: lage.saftStufe ?? saftStufe(besuch.stand), glaeser: [], getrunken: false,
      schrank: [], teller: [], stuehle: [], wand: [], loeffel: [], tuecher: [], sitzt: [], vorrat: [], stuecke: [], kuchen: null, topf: null, gegessen: false,
    });
    if (t.kuchenWie === 'verteilen') t.je = 2;
    if (P > PLAETZE) throw new Error('Am Tisch ist nicht genug Platz.');
  },

  async aufbau(b, lage) {
    const t = lage.t, draussen = t.nachBacken ? false : t.vomZimmer ? 'links' : 'rechts';
    await b.zeigeStation(kuechenstelle(t.gast, t.besuch));
    t.tuer = await b.hole('tuer', 'tuerbild');
    await b.setzeFigur('eule', 'eule', { draussen });
    await b.setzeFigur(S, 'spieler', { draussen });
    await b.setzeFigur(t.gast, 0, { draussen });
    if (t.nachBacken) for (const w of t.da) await b.gleite(w, hinter(t)(w), { ms: 1 });
    for (const [i, w] of t.besuch.entries()) await b.setzeFigur(w, i + 1, { draussen: 'rechts' });
    for (let i = 0; i < TELLER_IM_SCHRANK; i += 1) t.schrank.push(await b.hole('teller', `schrank:${i}`, { s: 0.6 }));
    for (let j = 0; j < t.P0 - t.ohneStuhl; j += 1) t.stuehle[j] = await b.hole('stuhl', `stuhl:${j}`);
    for (const i of [0, 1]) t.wand.push(await b.hole('stuhl', `wand:${i}`, { i: 1 }));
    if (t.essen === 'Kuchen') t.kuchen = await b.hole('backform', 'mitte', { i: 2 });
    else t.topf = await b.hole('topf', 'herd');
  },

  teile: [teil('ankommen', ankommen), teil('decken', decken), teil('uhr', (k) => uhr(k, { e11: 'H1.uhr', ort: { x: 6.3 * 60, y: 1.3 * 60 }, dauer: 'ek.uhr.essen' })), teil('klingel', klingel), teil('essen', essen), teil('abraeumen', abraeumen)],

  ende(lage) {
    const t = lage.t;
    if (!t.gegessen) throw new Error('Am Ende hat niemand gegessen.');
    if (t.teller.length || t.loeffel.length || t.tuecher.length || t.glaeser.length) throw new Error('Am Ende ist der Tisch nicht abgeräumt.');
    if (t.besuch.length) throw new Error('Am Ende ist der Besuch noch da.');
    if (!t.folgt && lage.bleibt == null) throw new Error('Am Ende fehlt die Frage, ob der Spieler zu Hause bleibt.');
  },
};

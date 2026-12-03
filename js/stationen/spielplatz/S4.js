// S4 „Wippe und Sandkasten“ nach dem freigegebenen Verlauf (docs/spielplatz-verlauf.md): ankommen, wippen, an
// der Messlatte messen, im Sand Kuchen backen, Kuchen verteilen, Sand abklopfen und weitergehen.
//
// Anlass: Die Wippe ist frei. Anfangszustand: Die Wippe steht waagrecht, im Sandkasten liegen Form, zwei Eimer
// und Schaufel, die Gruppe wartet links außerhalb des Bildes. Endzustand: Die Wippe steht waagrecht, Eimer,
// Schaufel und Form liegen an ihrem Platz, die Sandkuchen bleiben stehen, alle sind aus dem Bild gegangen.
import { spielplatzstelle, WIPPE } from '../../quer/kulissen/spielplatz.js';
import { inhalt } from '../../../inhalt/index.js';
import { schwerer, tier, TIERE } from '../../besetzung.js';
import { dreiKarten } from '../picknick/gespraech.js';
import { hoere } from '../picknick/teile/fragen.js';
import saetze from './saetze.js';
import { koerper, kaefer } from '../erstklasse-raum.js';
import { S, Z, z, sagt, nickt, alleSchauen, schautAuf, zaehle, zaehltFuer, frage, fragtSpieler, teil, neueLage, sagWeiter, geheWeg, gleichzeitig, alleGehen } from './szene.js';

export const VORHABEN = inhalt.vorhaben.S4;
export const SKRIPT = { id: 'S4', ersetzt: [], lagen: {}, saetze: {} };
export const FASSUNGEN = { ankommen: 'AB', weiter: 'AB' };
export const BAUTEN = ['sandburg', 'sandberg', 'sandkuchen'];
// So oft schüttet jeder Eimer, bis die Form voll ist: der kleine viermal, der große zweimal.
export const SCHUETTEN = [4, 2];
// Reicht der Kopf bis an den Strich der Messlatte?
export const grossGenug = (wer) => TIERE[tier(wer)].hoehe >= WIPPE.strich;

// Die Wippe kippt: unten ist die Seite 0 (links, der Gast) oder 1 (rechts, der Spieler). Alle, die darauf
// sitzen, gehen mit.
async function kippe(k, unten, ms = 600) {
  const { b } = k, t = k.lage.t, lage = (seite) => (unten == null ? 'mitte' : seite === unten ? 'unten' : 'oben');
  t.unten = unten;
  await Promise.all([
    b.wandle(t.wippe, 'wippe', { i: unten == null ? 0 : unten + 1 }),
    ...t.sitzt.map(([wer, seite]) => (wer === 'eule' ? b.fliegeZu('eule', `wd:${seite}:${lage(seite)}`) : b.gleite(wer, `ws:${seite}:${lage(seite)}`, { ms }))),
  ]);
}

// ---------- Teil 1: Ankommen

async function ankommen(k, lage) {
  const { b } = k, t = lage.t, G = t.gast;
  await alleGehen(k, (w, i) => (i ? `weg:${i - 1}` : 'an:latte'));
  await alleSchauen(k, 'wippe');
  if (t.fassung.ankommen === 'A') { await sagt(k, G, 'w.ankommen.A1'); await sagt(k, S, 'w.ankommen.A2'); } else { await sagt(k, S, 'w.ankommen.B1'); await sagt(k, G, 'w.ankommen.B2'); }
  await schautAuf(k);
}

// ---------- Teil 2: Wippen

async function wippen(k, lage) {
  const { b } = k, t = lage.t, G = t.gast, wie = t.wippenFrage, r = (p) => zaehltFuer(k, 'S4.wippe', 2, ([, q]) => q === p);
  const zeig = async () => { await b.zeigeTipp(`ws:${t.schwer}:unten`, 600); await sagt(k, 'eule', 'w.unten'); };
  // Welche Seite geht hinunter? Beide stehen noch neben der Wippe.
  await b.geheZu(G, 'ws:0:mitte');
  if (wie === 'Vo') await frage(k, { fragt: 'eule', satz: 'w.welche', antwort: { art: 'tippen', ziele: [{ ort: 'wt:0', wert: 0 }, { ort: 'wt:1', wert: 1 }], richtig: t.schwer }, zaehlt: r('Vo') });
  // Der Gast setzt sich: Seine Seite geht hinunter. Dann setzt sich der Spieler, und die schwerere Seite sinkt.
  t.sitzt.push([G, 0]);
  await kippe(k, 0);
  await b.geheZu(S, 'ws:1:oben');
  t.sitzt.push([S, 1]);
  await kippe(k, t.schwer);
  if (wie === 'Vo') await zeig();
  if (wie === 'Er') await frage(k, { fragt: 'eule', satz: 'w.wer', antwort: { art: 'tippen', ziele: [G, S], richtig: t.schwer === 0 ? G : S, sagt: (x) => (x === S ? ['w.ichBin'] : ['w.istSchwerer', { gast: x }]) }, zaehlt: r('Er'), passt: zeig });
  if (wie === 'Pr') {
    await sagt(k, G, 'w.ichSchwerer');
    await frage(k, { fragt: 'eule', satz: 'stimmt', antwort: { art: 'daumen', richtig: t.schwer === 0 }, zaehlt: r('Pr'), passt: zeig });
  }
  // So geht es nicht auf und ab: Die Eule setzt sich auf die leichte Seite dazu.
  await sagt(k, S, 'w.soNicht');
  await sagt(k, 'eule', 'w.dazu');
  t.sitzt.push(['eule', 1 - t.schwer]);
  await b.fliegeZu('eule', `wd:${1 - t.schwer}:oben`);
  // Jetzt wippt es.
  for (let i = 0; i < 4; i += 1) {
    await kippe(k, i % 2 ? t.schwer : 1 - t.schwer, 500);
    if (i === 0) await sagt(k, G, 'w.jetzt');
  }
  // Alle steigen ab.
  await kippe(k, null);
  t.sitzt = [];
  await b.fliegeZu('eule', 'an:latte');
  await schautAuf(k);
}

// ---------- Die Messlatte: Der Gast stellt sich daran. Die Eule zeigt auf den Strich.

async function messen(k, lage) {
  const { b } = k, t = lage.t, G = t.gast, reicht = grossGenug(G);
  await b.geheZu(S, 'ws:1:mitte');
  if (!fragtSpieler(k, 'S4.messlatte')) return;
  await b.geheZu(G, 'latte');
  await sagt(k, G, 'w.gross');
  await alleSchauen(k, 'strich', G);
  await frage(k, { fragt: 'eule', satz: 'w.strich', antwort: { art: 'daumen', richtig: reicht }, zaehlt: zaehltFuer(k, 'S4.messlatte', 2), passt: async () => { await b.zeigeTipp('strich', 700); await nickt(k); }, zeige: async () => { await b.zeigeTipp('strich', 700); await sagt(k, 'eule', reicht ? 'w.reicht' : 'w.reichtNicht'); } });
  await schautAuf(k);
}

// ---------- Teil 3: Im Sand

// Der Gast schüttet mit einem Eimer, bis die Form voll ist. Die Eule zählt mit.
async function fuelle(k, t, e) {
  const { b } = k, n = SCHUETTEN[e];
  for (let i = 1; i <= n; i += 1) {
    await b.schiebe(t.eimer[e], 'haufen', { ms: 350, bogen: 20 });
    await b.schiebe(t.eimer[e], 'ueber:form', { ms: 450, bogen: 40 });
    await b.wandle(t.form, 'form', { i: (4 / n) * i });
    await sagt(k, 'eule', 'zahl', { Z: Z(i) });
  }
  await b.schiebe(t.eimer[e], `eimer:${e}`, { ms: 450, bogen: 30 });
  await sagt(k, 'eule', 'w.mal', { Z: Z(n) });
}
const leere = (k, t) => k.b.wandle(t.form, 'form', { i: 0 });

async function sand(k, lage) {
  const { b } = k, t = lage.t, G = t.gast;
  await alleGehen(k, (w) => (w === 'eule' ? 'an:sand' : w === S ? 'sand:1' : 'sand:0'));
  await sagt(k, G, 'w.backen');
  await sagt(k, 'eule', 'w.voll');
  if (t.sandFrage === 'eimer') {
    // Mit welchem Eimer geht es schneller? Dann füllt der Gast die Form mit diesem Eimer.
    const { wahl } = await frage(k, { fragt: 'eule', satz: 'w.eimer', antwort: { art: 'tippen', ziele: t.eimer, richtig: t.eimer[1] }, zaehlt: zaehltFuer(k, 'S4.eimer', 2) });
    await fuelle(k, t, wahl === t.eimer[0] ? 0 : 1);
  } else if (t.sandFrage === 'wieOft') {
    // Der große Eimer schüttet zweimal. Wie oft muss der kleine?
    await fuelle(k, t, 1);
    await leere(k, t);
    await frage(k, { fragt: 'eule', satz: 'w.wieOft', antwort: { art: 'karten', karten: dreiKarten(SCHUETTEN[0], k.zufall, { min: 1, max: 6 }), richtig: SCHUETTEN[0] }, zaehlt: zaehltFuer(k, 'S4.eimer', SCHUETTEN[0]) });
    await sagt(k, G, 'w.jetztKlein');
    await fuelle(k, t, 0);
  } else await fuelle(k, t, 1);
  // Der Gast stürzt die Form um und hebt sie ab, wieder und wieder: Die Kuchen stehen auf dem Rand.
  for (let i = 0; i < t.n; i += 1) {
    if (i) { await b.schiebe(t.form, 'haufen', { ms: 300, bogen: 20 }); await b.wandle(t.form, 'form', { i: 4 }); }
    await b.schiebe(t.form, `rand:${i}`, { ms: 400, bogen: 40 });
    t.kuchen.push(await b.hole('sandkuchen', `rand:${i}`));
    await leere(k, t);
  }
  await b.schiebe(t.form, 'form', { ms: 400, bogen: 30 });
  // Was möchtest du im Sand bauen? Frei, ohne Richtig und Falsch.
  const bilder = [];
  for (const [i, art] of BAUTEN.entries()) bilder.push(await b.hole(art, `wahl:${i}`, { s: 0.7 }));
  await b.schaue('eule', S);
  await sagt(k, 'eule', 'w.bauen');
  const wahl = await hoere(k, { art: 'tippen', ziele: bilder });
  await b.raeumeAntworten();
  if (bilder.includes(wahl)) k.tag.ohneAntwort = 0;
  const bau = BAUTEN[Math.max(0, bilder.indexOf(wahl))];
  await gleichzeitig(k, bilder, (d) => b.packe(d, 'haufen', { ms: 200 }), 60);
  await b.schiebe(t.schaufel, 'bau', { ms: 500, bogen: 30 });
  t.bau = await b.hole(bau, 'bau');
  await b.schiebe(t.schaufel, 'schaufel', { ms: 500, bogen: 30 });
  await sagt(k, 'eule', 'w.schoen');
  await schautAuf(k);
}

// ---------- Teil 4: Kuchen verteilen

async function verteilen(k, lage) {
  const { b } = k, t = lage.t, G = t.gast, eigen = fragtSpieler(k, 'S4.kuchen'), halb = t.n / 2;
  // Der Gast schiebt die Kuchen zu beiden, manchmal ungleich.
  const schief = eigen && k.zufall() < 0.5, beiG = schief ? halb + 1 : halb, haufen = [t.kuchen.slice(0, beiG), t.kuchen.slice(beiG)];
  const lege = async () => { for (const [seite, liste] of haufen.entries()) for (const [j, d] of liste.entries()) await b.schiebe(d, `teil:${seite}:${j}`, { ms: 300 }); };
  await lege();
  if (!eigen) {
    await sagt(k, G, 'w.fuerDich');
    await sagt(k, S, 'w.nichtEssen');
  } else {
    await sagt(k, G, 'w.jederGleich');
    // Die Eule zählt bei jedem nach. Stimmt es nicht, schiebt der Gast einen Kuchen hinüber.
    const nach = async () => {
      await b.schaue('eule', G);
      await zaehle(k, 'eule', haufen[0], 'zahl');
      await sagt(k, 'eule', 'w.duHast', { zahl: z(haufen[0].length) });
      await zaehle(k, 'eule', haufen[1], 'zahl');
      await sagt(k, 'eule', 'w.ichHabe', { zahl: z(haufen[1].length) });
      if (schief) { await sagt(k, G, 'w.schiebe'); haufen[1].push(haufen[0].pop()); await lege(); }
    };
    await frage(k, { fragt: 'eule', satz: 'stimmt', antwort: { art: 'daumen', richtig: !schief }, zaehlt: zaehltFuer(k, 'S4.kuchen', halb), passt: nach });
  }
  t.verteilt = haufen.map((h) => h.length);
  await schautAuf(k);
}

// ---------- Teil 5: Sand abklopfen, weitergehen

// ---------- Erste Klasse (E8, E9): ein Turm aus Klötzen im Sand, ein Käfer auf Trittsteinen.

const P = (x, y) => ({ x: x * 60, y: y * 60 });
const TURM = {
  e8: 'S4.turm', probe: 'turm', s: 1, orte: [P(4.2, 4.8), P(5.6, 4.8), P(7.0, 4.8)], weg: P(24, 7),
  basis: P(16.3, 6.75), oben: P(16.3, 6.0), runter: P(17.1, 7.1), vor: 'ek.koerper.kloetze',
};
const KAEFER = { e9: 'S4.kaefer', art: 'zahlstein', s: 1, feld: (c, r) => P(4.9 + 1.1 * c, 5.25 - 1.05 * r), weg: P(22, -1.5), vor: 'ek.weg.steine' };

async function weiter(k, lage) {
  const t = lage.t;
  for (const w of t.da.slice(1)) await k.b.geste(w, 'huepfen');
  await sagWeiter(k, { id: 'w', A: S, B: 'G' });
  await geheWeg(k, ['links']);
}

export default {
  platz: 'spielplatz',
  saetze,

  anfang(lage, besuch) {
    lage.gaeste = lage.gaeste.slice(0, 1);
    const t = lage.t = neueLage(lage, besuch, FASSUNGEN), zufall = besuch.zufall;
    if (!t.gast) throw new Error('Zum Wippen braucht es einen Gast.');
    Object.assign(t, {
      // Der Gast sitzt links (0), der Spieler rechts (1). schwer: die Seite, die unten bleibt.
      schwer: schwerer(S, t.gast) ? 1 : 0, wippenFrage: lage.wippenFrage ?? t.kind.get('S4.wippe')?.perspektive ?? 'Er',
      sandFrage: lage.sandFrage ?? (t.kind.has('S4.eimer') ? (zufall() < 0.5 ? 'eimer' : 'wieOft') : 'ohne'),
      n: zufall() < 0.5 ? 4 : 6, sitzt: [], unten: null, wippe: null, form: null, eimer: [], schaufel: null, kuchen: [], bau: null, verteilt: null,
    });
  },

  async aufbau(b, lage) {
    const t = lage.t;
    await b.zeigeStation(spielplatzstelle(t.gast, { form: 'wippe' }));
    await b.setzeFigur('eule', 'eule', { draussen: 'links' });
    await b.setzeFigur(S, 'spieler', { draussen: 'links' });
    await b.setzeFigur(t.gast, 0, { draussen: 'links' });
    t.wippe = await b.hole('wippe', 'wippe');
    t.form = await b.hole('form', 'form');
    for (const i of [0, 1]) t.eimer.push(await b.hole('eimer', `eimer:${i}`, { i }));
    t.schaufel = await b.hole('schaufel', 'schaufel');
  },

  teile: [teil('ankommen', ankommen), teil('wippen', wippen), teil('messen', messen), teil('sand', sand), teil('verteilen', verteilen), teil('turm', (k) => koerper(k, TURM)), teil('kaefer', (k) => kaefer(k, KAEFER)), teil('weiter', weiter)],

  ende(lage) {
    const t = lage.t;
    if (t.unten != null || t.sitzt.length) throw new Error('Am Ende sitzt noch jemand auf der Wippe.');
    if (t.kuchen.length !== t.n || t.verteilt?.[0] !== t.verteilt?.[1]) throw new Error('Am Ende hat nicht jeder gleich viele Sandkuchen.');
    if (t.da.length) throw new Error(`Am Ende sind noch am Sandkasten: ${t.da.join(', ')}`);
  },
};

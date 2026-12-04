// B2 „Baumhaus: spielen und danach“ nach dem freigegebenen Verlauf (docs/stationen.md):
// hinaufklettern, das Spiel aussuchen, spielen, kurz darüber reden, wegräumen und der Abschied.
//
// Anlass: Die Eule lädt zu einem Spiel ein. Anfangszustand: Die drei Kisten stehen im Regal, Eule und Spieler
// sind noch draußen. Endzustand: Es wurde ein Spiel gespielt, die Kiste steht wieder im Regal, der Spieler
// ist die Leiter hinuntergeklettert.
import { inhalt } from '../../../inhalt/index.js';
import { naechstesSpiel, ketteLaenge } from '../../baumhaus.js';
import { hoere, werteAntwort } from '../picknick/teile/fragen.js';
import saetze from './saetze.js';
import { S, Z, z, sagt, nickt, ichSage, alleSchauen, schautAuf, zaehltFuer, frage, FRAGEN_MAX, teil, neueLage, karten, baue, hinauf, holeKiste, raeumeWeg, abschied, SPIELE } from './szene.js';
import { SPIEL, reste } from './spiele.js';

export const VORHABEN = inhalt.vorhaben.B2;
export const SKRIPT = { id: 'B2', ersetzt: [], lagen: {}, saetze: {} };

// ---------- Teil 2: Das Spiel aussuchen. Die Frage ist offen und wird nicht gewertet.

async function wahl(k, lage) {
  const { b } = k, t = lage.t;
  await alleSchauen(k, 'fach:1');
  await b.schaue('eule', S);
  await sagt(k, 'eule', 'w.welches');
  const w = t.fest ? null : await hoere(k, { art: 'tippen', ziele: [0, 1, 2].map((j) => ({ ort: `fach:${j}`, wert: j })), sagt: (j) => (Number.isInteger(j) ? [`w.ich.${j}`] : null) });
  await b.raeumeAntworten();
  const gewaehlt = Number.isInteger(w) && SPIELE[w];
  if (gewaehlt) k.tag.ohneAntwort = 0;
  const spiel = gewaehlt || t.fest || naechstesSpiel(t.haus, k.zufall);
  await holeKiste(k, spiel);
  await sagt(k, 'eule', gewaehlt ? 'w.dann' : `w.ich.${SPIELE.indexOf(spiel)}`);
  await schautAuf(k);
}

// ---------- Teil 3: Das Spiel

async function spiel(k, lage) {
  const t = lage.t;
  // Beim Perlenspiel zählt die erste Antwort auf „Wie viele habe ich versteckt?“ für den Lernstand.
  t.kette ??= ketteLaenge(t.haus, t.alter);
  const zaehlt = t.spiel === 'perlen' && t.kind.has('B2.geklaut') ? zaehltFuer(k, 'B2.geklaut', t.kette) : null;
  t.ausgang = await SPIEL[t.spiel](k, { zaehlt });
  t.gespielt = true;
}

// ---------- Teil 4: Danach

// Nach dem Memory liegen die Paare in zwei Reihen untereinander: Wer hat mehr, und wie viele mehr?
async function nachMemory(k, t) {
  const { b } = k, { kind, eule } = t.rest.paare, mehr = kind.length > eule.length ? 'kind' : 'eule', um = Math.abs(kind.length - eule.length), lang = Math.max(kind.length, eule.length);
  await sagt(k, 'eule', 'd.neben');
  for (const [wer, liste] of [['eule', eule], ['kind', kind]]) for (const [j, d] of liste.entries()) await b.schiebe(d, `reihe:${wer}:${j}`, { ms: 220 });
  if (!um) return;
  const sag = () => sagt(k, 'eule', mehr === 'kind' ? 'd.du' : 'd.ich');
  if (t.kind.has('B2.paare')) await frage(k, { fragt: 'eule', satz: 'd.wer', antwort: { art: 'tippen', ziele: ['eule', 'kind'].map((w) => ({ ort: `reihe:${w}`, wert: w })), richtig: mehr, sagt: (w) => (w === 'kind' || w === 'eule' ? [w === 'kind' ? 'd.ich' : 'd.du'] : null) }, zaehlt: zaehltFuer(k, 'B2.paare', lang), passt: () => nickt(k), zeige: sag });
  else await sag();
  if (!t.kind.has('B2.mehr') || t.gefragt >= FRAGEN_MAX) return;
  const zeig = async () => { for (const d of (mehr === 'kind' ? kind : eule).slice(lang - um)) await b.zeigeTipp(d, 350); await sagt(k, 'eule', um === 1 ? 'd.mehr1' : 'd.mehr', { Z: Z(um) }); };
  const sieh = async () => { for (const d of (mehr === 'kind' ? kind : eule).slice(lang - um)) await b.zeigeTipp(d, 350); await nickt(k); };
  await frage(k, { fragt: 'eule', satz: 'd.wieviele', antwort: { art: 'karten', karten: karten(k, um), richtig: um, sagt: ichSage('d.mehr', 'd.mehr1') }, zaehlt: zaehltFuer(k, 'B2.mehr', lang), passt: sieh, zeige: zeig });
}

// Nach dem Kugelautomaten kommen die Kugeln zurück in die Kugelbahn: Der Spieler legt eine genannte Anzahl
// hinein, die Eule legt ihre dazu, und Plätze bleiben leer.
async function nachKugeln(k, t) {
  const { b, zufall } = k, { dose } = t.rest, mine = dose.kind.length;
  await sagt(k, 'eule', 'd.zurueck');
  if (!t.kind.has('B2.zurueck') || mine < 2) return;
  const n = t.legen ?? Math.max(1, Math.min(mine - 1, 1 + Math.floor(zufall() * 4))), N = n + dose.eule.length >= 5 ? 10 : 5, platz = (j) => `bahn:${N}:${j}`;
  const bahn = t.rest.bahn = await b.hole('kugelbahn', `bahn:${N}`, { i: N }), drin = [], vorrat = [...dose.kind];
  const lege = async (d) => { await b.schiebe(d, platz(drin.length), { ms: 250, bogen: 30 }); drin.push(d); };
  await alleSchauen(k, `bahn:${N}`);
  await b.schaue('eule', S);
  await sagt(k, 'eule', n === 1 ? 'd.legst1' : 'd.legst', { zahl: z(n) });
  t.gefragt += 1;
  while (vorrat.length && drin.length < N - 1) {
    const w = await b.ziehe([...vorrat], [`bahn:${N}`], { ms: drin.length ? 4000 : 12000 });
    if (!w || !vorrat.includes(w.ding) || w.ziel !== `bahn:${N}`) break;
    vorrat.splice(vorrat.indexOf(w.ding), 1);
    await lege(w.ding);
  }
  await b.raeumeAntworten();
  const c = drin.length;
  if (c) { k.tag.ohneAntwort = 0; werteAntwort(k, zaehltFuer(k, 'B2.zurueck', n), c === n); } else k.tag.ohneAntwort = (k.tag.ohneAntwort ?? 0) + 1;
  // Die Eule sagt, was in der Bahn liegt, und gleicht aus.
  await sagt(k, 'eule', c === 0 ? 'd.liegen0' : c === 1 ? 'd.liegen1' : 'd.liegen', { zahl: z(c) });
  while (drin.length < n) await lege(vorrat.shift());
  while (drin.length > n) { const d = drin.pop(); await b.schiebe(d, `dose:kind:${vorrat.length}:${t.rest.ziel}`, { ms: 250, bogen: 30 }); vorrat.push(d); }
  if (c !== n) await sagt(k, 'eule', n === 1 ? 'd.liegen1' : 'd.liegen', { zahl: z(n) });
  await sagt(k, 'eule', 'd.dazu');
  for (const d of dose.eule.slice(0, Math.max(0, N - 1 - n))) await lege(d);
  const leer = N - drin.length;
  if (t.gefragt >= FRAGEN_MAX) return;
  const zeig = async () => { for (let j = drin.length; j < N; j += 1) await b.zeigeTipp(platz(j), 300); await sagt(k, 'eule', leer === 1 ? 'k.leer1' : 'k.leer', { Z: Z(leer) }); };
  const sieh = async () => { for (let j = drin.length; j < N; j += 1) await b.zeigeTipp(platz(j), 300); await nickt(k); };
  await frage(k, { fragt: 'eule', satz: 'd.fehlen', antwort: { art: 'karten', karten: karten(k, leer), richtig: leer, sagt: ichSage('k.leer', 'k.leer1') }, zaehlt: zaehltFuer(k, 'B2.fehlt', N), passt: sieh, zeige: zeig });
}

async function danach(k, lage) {
  const t = lage.t;
  if (t.spiel === 'memory') await nachMemory(k, t);
  if (t.spiel === 'kugeln') await nachKugeln(k, t);
  await sagt(k, 'eule', 'd.weg');
  await raeumeWeg(k, [...reste(t), ...(t.rest.bahn ? [t.rest.bahn] : [])]);
  await sagt(k, S, 'd.platz');
  await schautAuf(k);
}

export default {
  platz: 'baumhaus',
  saetze,

  anfang(lage, besuch) {
    lage.gaeste = [];
    const t = lage.t = neueLage(lage, besuch);
    Object.assign(t, { fest: lage.spiel ?? lage.lauf?.spiel ?? null, legen: lage.legen, ziel: lage.ziel, paareZahl: lage.paare, kette: lage.kette });
  },

  async aufbau(b, lage) {
    await baue(b, lage.t);
    for (let j = 0; j < 3; j += 1) lage.t.kisten.push(await b.hole('spielekiste', `fach:${j}`, { i: j }));
  },

  teile: [teil('hinauf', (k) => hinauf(k)), teil('wahl', wahl), teil('spiel', spiel), teil('danach', danach), teil('abschied', (k) => abschied(k))],

  ende(lage) {
    const t = lage.t;
    if (!t.gespielt || !t.weg) throw new Error('Am Ende wurde nicht gespielt oder nicht weggeräumt.');
    if (!t.unten) throw new Error('Am Ende ist der Spieler noch im Baumhaus.');
  },
};

// B1 „Baumhaus: erst aufräumen“ nach dem freigegebenen Verlauf (docs/stationen.md): hinaufklettern,
// Kugeln, Karten und Perlen in ihre Kisten, die Kisten an ihren Platz, dann ein Spiel und der Abschied.
//
// Anlass: Der Boden des Baumhauses liegt voll. Anfangszustand: Neun Dinge und drei Kisten liegen auf dem
// Teppich, Eule und Spieler sind noch draußen. Endzustand: Alles ist in den Kisten, es wurde ein Spiel
// gespielt und weggeräumt, der Spieler ist die Leiter hinuntergeklettert.
import { inhalt } from '../../../inhalt/index.js';
import { naechstesSpiel } from '../../baumhaus.js';
import { werteAntwort } from '../picknick/teile/fragen.js';
import saetze from './saetze.js';
import { S, Z, sagt, nickt, ichSage, alleSchauen, schautAuf, zaehltFuer, frage, teil, neueLage, karten, baue, hinauf, holeKiste, raeumeWeg, abschied, SPIELE, gleichzeitig } from './szene.js';
import { SPIEL, reste } from './spiele.js';

export const VORHABEN = inhalt.vorhaben.B1;
export const SKRIPT = { id: 'B1', ersetzt: [], lagen: {}, saetze: {} };
// Was beim Aufräumen gefragt werden kann.
export const KISTEN = ['selbst', 'was', 'wohin', 'ohne'], REGAL = ['unter', 'zwischen', 'ohne'];
// Die neun Dinge auf dem Teppich: [Sorte, Bild]. Sorten: 0 Kugel, 1 Karte, 2 Perle.
const ZEUG = [[0, 0], [1, 3], [2, 0], [0, 1], [2, 0], [1, 5], [0, 2], [1, 2], [2, 0]], ART = ['bkugel', 'mkarte', 'perle'];
const sorte = (d) => d.sorte;

// ---------- Teil 2: In die Kisten

async function rein(k, d) {
  const t = k.lage.t;
  t.zeug.splice(t.zeug.indexOf(d), 1);
  await k.b.packe(d, `box:${sorte(d)}`, { ms: 300 });
}

async function kisten(k, lage) {
  const { b } = k, t = lage.t, boxen = [0, 1, 2].map((j) => ({ ort: `box:${j}`, wert: j }));
  await alleSchauen(k, 'zeug:2');
  await sagt(k, 'eule', 'r.voll');
  await sagt(k, S, 'r.erst');
  if (t.kistenWie === 'selbst') {
    await sagt(k, 'eule', 'r.jedes');
    await b.schaue('eule', S);
    await sagt(k, 'eule', 'r.raeumst');
    t.gefragt += 1;
    let getan = 0, falsch = 0;
    while (t.zeug.length) {
      const w = await b.ziehe([...t.zeug], boxen.map((x) => x.ort), { ms: getan ? 5000 : 12000 });
      const j = Number(String(w?.ziel).split(':')[1]);
      if (!w || !t.zeug.includes(w.ding) || !(j >= 0 && j < 3)) break;
      getan += 1;
      if (j !== sorte(w.ding)) {
        // Die Eule nimmt es wieder heraus und legt es in die passende Kiste.
        falsch += 1;
        await b.schiebe(w.ding, `box:${j}`, { ms: 250 });
        await sagt(k, 'eule', `r.falsch.${sorte(w.ding)}`);
      }
      await rein(k, w.ding);
    }
    await b.raeumeAntworten();
    if (getan) { k.tag.ohneAntwort = 0; werteAntwort(k, zaehltFuer(k, 'B1.kisten', 3, ([, q]) => q === 'Ma'), !t.zeug.length && !falsch); } else k.tag.ohneAntwort = (k.tag.ohneAntwort ?? 0) + 1;
    if (t.zeug.length) await sagt(k, 'eule', 'r.rest');
  } else if (t.kistenWie === 'was') {
    const j = t.zeigt, eins = t.zeug.find((d) => sorte(d) === j);
    await b.zeigeTipp(`box:${j}`, 600);
    await frage(k, { fragt: 'eule', satz: 'r.wasGehoert', antwort: { art: 'tippen', ziele: [...t.zeug], richtig: (w) => sorte(w) === j }, zaehlt: zaehltFuer(k, 'B1.kisten', 3, ([, q]) => q === 'Er'), passt: (w) => rein(k, w), zeige: async () => { await sagt(k, 'eule', `r.hinein.${j}`); await rein(k, eins); } });
    await sagt(k, 'eule', 'r.rest');
  } else if (t.kistenWie === 'wohin') {
    const d = t.zeug[0];
    await b.zeigeTipp(d, 500);
    await frage(k, { fragt: 'eule', satz: 'r.welche', antwort: { art: 'tippen', ziele: boxen, richtig: sorte(d), sagt: 'r.ichKiste' }, zaehlt: zaehltFuer(k, 'B1.kisten', 3, ([, q]) => q === 'An'), passt: () => nickt(k), zeige: () => sagt(k, 'eule', `r.zu.${sorte(d)}`) });
    await rein(k, d);
    await sagt(k, 'eule', 'r.rest');
  } else {
    await sagt(k, 'eule', 'r.ohne1');
    await sagt(k, S, 'r.ohne2');
  }
  while (t.zeug.length) await rein(k, t.zeug[0]);
  await schautAuf(k);
}

// ---------- Teil 3: Die Kisten an ihren Platz

async function regal(k, lage) {
  const { b } = k, t = lage.t, stell = (j) => b.schiebe(t.kisten[j], `fach:${j}`, { ms: 600, bogen: 60 });
  await sagt(k, 'eule', 'r.regal');
  if (t.regalWie === 'ohne') { for (const j of [0, 1, 2]) await stell(j); return; }
  // Eine Kiste stellt der Spieler hin: unter das Nest (nie die des Spiels von heute) oder zwischen die beiden anderen.
  const mitte = t.regalWie === 'zwischen', j = mitte ? 1 : [0, 1, 2].filter((x) => x !== SPIELE.indexOf(t.spiel)).at(-1);
  const orte = mitte ? ['fach:1', 'platz:vor', 'platz:hinter'] : ['platz:unter', 'platz:auf', 'platz:neben'], dort = orte[0], kiste = t.kisten[j];
  for (const x of [0, 1, 2]) if (x !== j) await stell(x);
  await b.schaue('eule', S);
  await sagt(k, 'eule', mitte ? 'r.zwischen' : 'r.unter');
  t.gefragt += 1;
  const w = await b.ziehe([kiste], orte, { ms: 12000 });
  await b.raeumeAntworten();
  const hin = orte.includes(w?.ziel) ? w.ziel : null;
  if (hin) { k.tag.ohneAntwort = 0; await b.schiebe(kiste, hin, { ms: 300 }); werteAntwort(k, zaehltFuer(k, 'B1.regal', 3, ([f]) => f === (mitte ? 'R2' : 'R1')), hin === dort); } else k.tag.ohneAntwort = (k.tag.ohneAntwort ?? 0) + 1;
  if (hin !== dort) await b.schiebe(kiste, dort, { ms: 600, bogen: 60 });
  await sagt(k, 'eule', mitte ? 'r.zwischenIst' : 'r.unterIst');
  await schautAuf(k);
}

// ---------- Teil 4: Eine Kugel fehlt. Nur vor dem Kugelautomaten.

async function fehlt(k, t) {
  const { b } = k, N = t.raum, f = t.fehlen, bahn = await b.hole('kugelbahn', `bahn:${N}`, { i: N }), kugeln = [], platz = (j) => `bahn:${N}:${j}`;
  const lege = async (von) => { const d = await b.hole('bkugel', von, { i: kugeln.length % 3 }); await b.schiebe(d, platz(kugeln.length), { ms: 220, bogen: 30 }); kugeln.push(d); };
  await sagt(k, 'eule', 'k.bahn');
  for (let j = 0; j < N - f; j += 1) await lege('kiste');
  await alleSchauen(k, `bahn:${N}`);
  await sagt(k, 'eule', 'k.nichtVoll');
  const zeig = async () => { for (let j = N - f; j < N; j += 1) await b.zeigeTipp(platz(j), 350); await sagt(k, 'eule', f === 1 ? 'k.leer1' : 'k.leer', { Z: Z(f) }); };
  const sieh = async () => { for (let j = N - f; j < N; j += 1) await b.zeigeTipp(platz(j), 350); await nickt(k); };
  await frage(k, { fragt: 'eule', satz: 'k.fehlen', antwort: { art: 'karten', karten: karten(k, f), richtig: f, sagt: ichSage('k.leer', 'k.leer1') }, zaehlt: zaehltFuer(k, 'B1.kugel', N), passt: sieh, zeige: zeig });
  await b.schaue(S, 'platz:unter');
  await sagt(k, S, 'k.unterNest');
  for (let j = 0; j < f; j += 1) await lege('platz:unter');
  await sagt(k, 'eule', 'k.voll');
  await sagt(k, 'eule', 'k.alle');
  await gleichzeitig(k, [...kugeln, bahn], (d) => b.packe(d, 'kiste', { ms: 300 }), 50);
}

// ---------- Teil 5: Ein Spiel

async function spiel(k, lage) {
  const t = lage.t;
  await sagt(k, 'eule', 'r.platz');
  await holeKiste(k, t.spiel);
  await sagt(k, 'eule', `heute.${SPIELE.indexOf(t.spiel)}`);
  if (t.spiel === 'kugeln' && t.fehlen) await fehlt(k, t);
  t.ausgang = await SPIEL[t.spiel](k);
  t.gespielt = true;
  await sagt(k, 'eule', 'd.weg');
  await raeumeWeg(k, reste(t));
  await schautAuf(k);
}

export default {
  platz: 'baumhaus',
  saetze,

  anfang(lage, besuch) {
    lage.gaeste = [];
    const t = lage.t = neueLage(lage, besuch), zufall = besuch.zufall, hat = (x) => t.kind.has(`B1.${x}`), p = (x) => t.kind.get(`B1.${x}`);
    const kistenWie = hat('kisten') ? { Ma: 'selbst', Er: 'was', An: 'wohin' }[p('kisten').perspektive] ?? 'selbst' : 'ohne';
    const regalWie = hat('regal') ? (p('regal').frage?.startsWith('R2') ? 'zwischen' : 'unter') : 'ohne';
    const spiel = lage.spiel ?? lage.lauf?.spiel ?? naechstesSpiel(t.haus, zufall), N = t.raum;
    Object.assign(t, {
      spiel, kistenWie: lage.kistenWie ?? kistenWie, regalWie: lage.regalWie ?? regalWie, zeigt: Math.floor(zufall() * 3), zeug: [],
      // Wie viele Kugeln fehlen: eine, im Zahlenraum bis 10 auch zwei oder drei. 0: Der Teil entfällt.
      fehlen: lage.fehlen ?? (spiel === 'kugeln' && hat('kugel') ? 1 + Math.floor(zufall() * (N >= 10 ? 3 : 1)) : 0),
      ziel: lage.ziel, paareZahl: lage.paare, kette: lage.kette,
    });
  },

  async aufbau(b, lage) {
    const t = lage.t;
    await baue(b, lage.t);
    for (let j = 0; j < 3; j += 1) t.kisten.push(await b.hole('spielekiste', `box:${j}`, { i: j }));
    for (const [i, [s, bild]] of ZEUG.entries()) { const d = await b.hole(ART[s], `zeug:${i}`, { i: bild }); d.sorte = s; t.zeug.push(d); }
  },

  teile: [teil('hinauf', (k) => hinauf(k)), teil('kisten', kisten), teil('regal', regal), teil('spiel', spiel), teil('abschied', (k) => abschied(k))],

  ende(lage) {
    const t = lage.t;
    if (t.zeug.length) throw new Error('Am Ende liegt noch etwas auf dem Boden.');
    if (!t.gespielt || !t.weg) throw new Error('Am Ende wurde nicht gespielt oder nicht weggeräumt.');
    if (!t.unten) throw new Error('Am Ende ist der Spieler noch im Baumhaus.');
  },
};

// „Saft zum Essen“ in der Küche (docs/luecken-verlauf.md): Inhalt vergleichen. Nach dem Tischdecken stellt die
// Eule Gläser auf den Tisch. Je Besuch eine Fassung: erkennen (wo ist mehr), vorhersagen (wie hoch steht der
// Saft im breiten Glas) oder prüfen (ist es nach dem Umschütten weniger). Danach wird der Saft getrunken.
import { S, sagt, zaehltFuer, frage, FRAGEN_MAX, gleichzeitig } from './szene.js';

export const SAFT = ['erkennen', 'vorhersagen', 'pruefen', 'ohne'];
const PERSPEKTIVE = { erkennen: 'Er', vorhersagen: 'Vo', pruefen: 'Pr' };
// Welche Fassung zur geplanten Frage gehört.
export const saftFuer = (perspektive) => Object.keys(PERSPEKTIVE).find((w) => PERSPEKTIVE[w] === perspektive) ?? 'erkennen';

// Ein Glas ist { ding, form, stand, platz }. form: 0 gewöhnlich, 1 hoch und schmal, 2 breit.
async function stelleHin(k, form, stand, platz) {
  const g = { ding: await k.b.hole('glas', `glas:${platz}:${form}`, { i: form * 10 + stand }), form, stand, platz };
  k.lage.t.glaeser.push(g);
  return g;
}
const fuelle = async (k, g, stand) => { g.stand = stand; await k.b.wandle(g.ding, 'glas', { i: g.form * 10 + stand }); };

// Die Eule schüttet um: Das Glas kommt über das andere, wird leer, das andere füllt sich, und es kommt zurück.
async function schuette(k, von, nach, stand) {
  const { b } = k;
  await b.schiebe(von.ding, `giess:${nach.platz}`, { ms: 500, bogen: 30 });
  await fuelle(k, von, 0);
  await fuelle(k, nach, stand);
  await b.pause(300);
  await b.schiebe(von.ding, `glas:${von.platz}:${von.form}`, { ms: 500, bogen: 30 });
}

export async function saft(k, t) {
  const { b } = k, wie = t.saftWie;
  if (wie === 'ohne' || t.gefragt >= FRAGEN_MAX) return;
  const zaehlt = zaehltFuer(k, 'H1.saft', 2, ([, q]) => q === PERSPEKTIVE[wie]);
  await sagt(k, 'G', 'sa.durst');
  await b.ansicht('saft');
  if (wie === 'erkennen') {
    // Zwei gleiche Gläser, verschieden voll.
    const [wenig, viel] = [[1, 3], [2, 3], [1, 2]][Math.floor(k.zufall() * 3)], links = k.zufall() < 0.5;
    const a = await stelleHin(k, 0, links ? viel : wenig, 0), c = await stelleHin(k, 0, links ? wenig : viel, 1), voll = links ? a : c;
    await sagt(k, 'eule', 'sa.hier');
    const zeig = async () => { await b.zeigeTipp(voll.ding, 600); await sagt(k, 'eule', 'sa.hoeher'); };
    await frage(k, { fragt: 'eule', satz: 'sa.mehr', antwort: { art: 'tippen', ziele: [a.ding, c.ding], richtig: voll.ding, sagt: 'sa.ichMehr' }, zaehlt, passt: zeig });
  } else if (wie === 'vorhersagen') {
    // Das hohe schmale Glas ist voll, das breite leer. Wie hoch steht der Saft nach dem Umschütten?
    const hoch = await stelleHin(k, 1, 1, 0), breit = await stelleHin(k, 2, 0, 2);
    await sagt(k, 'eule', 'sa.hier');
    await sagt(k, 'eule', 'sa.schuette');
    await frage(k, {
      fragt: 'eule', satz: 'sa.wieHoch', antwort: { art: 'tippen', ziele: [0, 1, 2].map((j) => ({ ort: `strich:${j}`, wert: j })), richtig: 0, sagt: 'sa.ichBis' }, zaehlt,
      passt: async () => { await schuette(k, hoch, breit, 1); await b.zeigeTipp('strich:0', 600); await sagt(k, 'eule', 'sa.tiefer'); },
    });
  } else {
    // Zwei Gläser sind gleich voll. Eines schüttet die Eule in das breite Glas. Ist es jetzt weniger?
    const a = await stelleHin(k, 0, 3, 0);
    await stelleHin(k, 0, 3, 1);
    const breit = await stelleHin(k, 2, 0, 2), irrt = k.zufall() < 0.6;
    await sagt(k, 'eule', 'sa.gleichVoll');
    await sagt(k, 'eule', 'sa.schuette');
    await schuette(k, a, breit, 1);
    await sagt(k, 'G', irrt ? 'sa.weniger' : 'sa.immerNoch');
    await frage(k, {
      fragt: 'eule', satz: 'stimmt', antwort: { art: 'daumen', richtig: !irrt }, zaehlt,
      passt: async () => { await sagt(k, 'eule', 'sa.zurueck'); await schuette(k, breit, a, 3); await sagt(k, 'eule', 'sa.gleich'); },
    });
  }
  await b.ansicht('weit');
  // Der Gast und der Spieler trinken, was im Glas ist. Die Eule räumt die Gläser weg.
  await sagt(k, 'eule', 'sa.fuerEuch');
  const volle = t.glaeser.filter((g) => g.stand), trinker = [t.gast, S].slice(0, volle.length);
  await gleichzeitig(k, trinker, async (w, i) => { await b.geste(w, 'kauen'); await fuelle(k, volle[i], 0); }, 300);
  await gleichzeitig(k, t.glaeser, (g) => b.packe(g.ding, 'spuele', { ms: 300 }), 120);
  t.glaeser = [];
  t.getrunken = true;
}

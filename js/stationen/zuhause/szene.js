// Was die Besuche im Zuhause gemeinsam haben (docs/zuhause-verlauf.md): die Lage, die Haustür, das
// Händewaschen und die Frage am Ende, ob der Spieler zu Hause bleibt. k ist der Besuch aus
// js/skript/ablauf.js. Diese Datei fasst kein DOM an.
import { SPIELER } from '../../lernstand.js';
import { waehleFassung as waehle } from '../picknick/besuch.js';
import { hoere } from '../picknick/teile/fragen.js';
import { grussVon } from '../../skript/gruss.js';
import { dreiKarten } from '../picknick/gespraech.js';
import { sagt, alleSchauen, schautAuf, gleichzeitig } from '../teich/szene.js';

export { S, Z, z, aus, sagt, nickt, ichSage, gastOder, alleSchauen, schautAuf, zaehle, zaehltFuer, frage, gleichzeitig, alleGehen, FRAGEN_MAX, teil } from '../teich/szene.js';
export { mische, kinderFuer } from '../spielplatz/szene.js';

// Was das Spiel sich über das Zuhause merkt.
export function gedaechtnis(stand) {
  stand.welt.zuhause ??= { fassungen: {} };
  return stand.welt.zuhause;
}

// Die Lage eines Besuchs: wer da ist, was der Spieler gefragt wird und welche Fassung jeder Teil hat.
// folgt: Danach kommt heute zu Hause noch etwas. davor: was eben zu Hause gespielt wurde.
export function neueLage(lage, besuch, fassungen) {
  const gast = lage.gaeste[0] ?? null, merk = gedaechtnis(besuch.stand);
  const kind = new Map(besuch.rollen.schritte.filter((s) => s.wer === 'kind').map((s) => [s.id, { ...s, perspektive: s.perspektive ?? s.frage?.split('·')[1] }]));
  const fassung = Object.fromEntries(Object.entries(fassungen).map(([teil, alle]) => [teil, waehle(merk, teil, [...alle], besuch.zufall)]));
  return {
    gast, da: ['eule', SPIELER, ...(gast ? [gast] : [])], merk, kind, fassung, gefragt: 0, raum: besuch.rollen.raum ?? 5,
    folgt: Boolean(lage.folgt ?? lage.lauf?.folgt), davor: lage.davor ?? besuch.tag?.gespielt?.at(-1) ?? null, tuer: null,
  };
}

export const karten = (k, n) => dreiKarten(n, k.zufall, { min: 1, max: Math.max(5, n + 2) });

// Eine Figur geht an einen Ort; die Eule fliegt.
export const geh = (k, wer, wohin) => (wer === 'eule' ? k.b.fliegeZu('eule', wohin) : k.b.geheZu(wer, wohin));

// Die Haustür zeigt nach draußen, die Zimmertür in den Flur (t.flur).
const tuer = (k, offen) => k.b.wandle(k.lage.t.tuer, 'tuer', { i: offen ? (k.lage.t.flur ? 2 : 1) : 0 });

const DURCH_TUER_MS = 700;

// Die Tür geht auf. Wer kommt, steht erst in der Tür und geht dann an seinen Ort. wohin: (Figur) => Ort.
export async function kommHerein(k, wer, wohin) {
  await tuer(k, true);
  // Durch die Tür passt immer nur einer: Der Nächste kommt, wenn der vorige ein paar Schritte weiter ist.
  await gleichzeitig(k, wer, async (w) => {
    await k.b.gleite(w, 'tuer', { ms: 1 });
    await geh(k, w, wohin(w));
  }, DURCH_TUER_MS);
  await tuer(k, false);
}

// Wer geht, geht zur Tür und hinaus.
export async function geheHinaus(k, wer) {
  await tuer(k, true);
  await gleichzeitig(k, wer, async (w) => {
    await geh(k, w, 'vor:tuer');
    await k.b.gleite(w, 'tuer', { ms: 350 });
    await k.b.gleite(w, 'draussen', { ms: 1 });
  }, DURCH_TUER_MS);
  await tuer(k, false);
}

// Einer nach dem anderen wäscht sich am Becken die Hände und geht an seinen Ort zurück.
export async function wasche(k, wer, wohin) {
  const { b } = k;
  for (const w of wer) {
    await geh(k, w, 'becken');
    const wasser = await b.hole('strahl', 'strahl');
    await b.pause(500);
    await b.packe(wasser, 'spuele', { ms: 120 });
    await geh(k, w, wohin(w));
  }
}

// Nach dem letzten Vorhaben zu Hause fragt die Eule, ob es noch einmal hinausgeht. Bei Nein bleibt der
// Spieler zu Hause, und der Tag endet hier: Der Gast geht heim. Bei Ja oder ohne Antwort gehen alle hinaus.
// Das Ergebnis steht in lage.bleibt; der Tag liest es dort (js/quer/tageslauf.js).
export async function schluss(k) {
  const { b } = k, t = k.lage.t;
  if (t.folgt) return;
  await b.schaue('eule', SPIELER);
  await sagt(k, 'eule', 'z.raus');
  await alleSchauen(k, SPIELER, 'eule');
  const w = await hoere(k, { art: 'daumen' });
  await b.raeumeAntworten();
  await schautAuf(k);
  if (w != null) k.tag.ohneAntwort = 0;
  k.lage.bleibt = w === false;
  if (!k.lage.bleibt) {
    await sagt(k, 'eule', 'z.rausJa');
    await geheHinaus(k, [...t.da.slice(1).reverse(), 'eule']);
    t.da = [];
    return;
  }
  await sagt(k, 'eule', 'z.bleiben');
  if (t.gast) {
    await b.geste(t.gast, 'winken');
    await sagt(k, t.gast, 'z.heim');
    await sagt(k, t.gast, grussVon(t.gast, 'tschuess'));
    await b.geste(SPIELER, 'winken');
    await sagt(k, SPIELER, grussVon(SPIELER, 'tschuess'));
    await sagt(k, 'eule', 'z.bisMorgenGast');
    await geheHinaus(k, [t.gast]);
  }
  await b.geste('eule', 'gaehnen');
  await sagt(k, SPIELER, 'z.schlafGut');
  await sagt(k, 'eule', 'z.bisMorgen');
  t.da = ['eule', SPIELER];
}

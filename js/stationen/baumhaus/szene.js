// Was beide Besuche im Baumhaus gemeinsam haben (docs/stationen.md): die Lage, das Hinaufklettern,
// die Kiste des Spiels und der Abschied. k ist der Besuch aus js/skript/ablauf.js. Diese Datei fasst kein
// DOM an.
import { SPIELER } from '../../lernstand.js';
import { SPIELE } from '../../baumhaus.js';
import { waehleFassung as waehle } from '../picknick/besuch.js';
import { dreiKarten } from '../picknick/gespraech.js';
import { baumhausstelle, TAFELN } from '../../quer/kulissen/baumhaus.js';
import { sagt, schautAuf, gleichzeitig } from '../teich/szene.js';
import { grussVon } from '../../skript/gruss.js';

export { S, Z, z, aus, sagt, nickt, ichSage, alleSchauen, schautAuf, zaehltFuer, frage, gleichzeitig, alleGehen, FRAGEN_MAX, teil } from '../teich/szene.js';
export { mische } from '../spielplatz/szene.js';

// Die drei Spiele in der Reihenfolge ihrer Kisten.
export { SPIELE };
export const FASSUNGEN = { hinauf: 'AB', abschied: 'AB' };

// Was das Spiel sich über das Baumhaus merkt, auch die Sterne an den drei Tafeln: je Spiel { eule, ich }.
export function gedaechtnis(stand) {
  stand.welt.baumhaus ??= { fassungen: {} };
  const merk = stand.welt.baumhaus;
  merk.tafeln ??= {};
  for (const spiel of SPIELE) merk.tafeln[spiel] ??= { eule: 0, ich: 0 };
  return merk;
}

// Was die Tafel eines Spiels zeigt: sein Zeichen und die Sterne der Eule und des Spielers.
export const tafelWert = (t, spiel) => ({ spiel: SPIELE.indexOf(spiel), eule: t.merk.tafeln[spiel].eule, ich: t.merk.tafeln[spiel].ich });

// Die Lage eines Besuchs. Im Baumhaus sind nur Eule und Spieler.
export function neueLage(lage, besuch) {
  const merk = gedaechtnis(besuch.stand);
  const kind = new Map(besuch.rollen.schritte.filter((s) => s.wer === 'kind').map((s) => [s.id, { ...s, perspektive: s.perspektive ?? s.frage?.split('·')[1] }]));
  const fassung = Object.fromEntries(Object.entries(FASSUNGEN).map(([teil, alle]) => [teil, waehle(merk, teil, [...alle], besuch.zufall)]));
  return {
    gast: null, da: ['eule', SPIELER], merk, kind, fassung, gefragt: 0, raum: besuch.rollen.raum ?? 5, haus: (besuch.stand.profil.baumhaus ??= {}), alter: besuch.stand.profil.alter ?? 5,
    kisten: [], tafeln: [], kiste: null, spiel: null, ausgang: null, gespielt: false, weg: false, unten: false,
  };
}

export const karten = (k, n, max = Math.max(5, n + 2)) => dreiKarten(n, k.zufall, { min: 1, max });

// Die Kulisse mit Eule und Spieler. Beide sind noch draußen. An der Wand hängen die drei Tafeln.
export async function baue(b, t) {
  await b.zeigeStation(baumhausstelle());
  for (const [i, spiel] of SPIELE.entries()) t.tafeln.push(await b.hole('spieltafel', `tafel:${i}`, { i: tafelWert(t, spiel), s: TAFELN.s }));
  await b.setzeFigur('eule', 'eule', { draussen: 'rechts' });
  await b.setzeFigur(SPIELER, 'spieler', { draussen: 'rechts' });
}

// Die Eule fliegt durch das Fenster herein, der Spieler klettert die Leiter herauf.
export async function hinauf(k) {
  const { b } = k, t = k.lage.t;
  await Promise.all([
    (async () => { await b.gleite('eule', 'fenster', { ms: 1 }); await b.fliegeZu('eule', 'steh:0'); })(),
    (async () => { await b.gleite(SPIELER, 'luke:unten', { ms: 1 }); await b.gleite(SPIELER, 'luke', { ms: 900 }); await b.geheZu(SPIELER, 'steh:1'); })(),
  ]);
  if (t.fassung.hinauf === 'A') {
    await sagt(k, 'eule', 'an.A1');
    await sagt(k, SPIELER, 'an.A2');
  } else {
    await sagt(k, SPIELER, 'an.B1');
    await sagt(k, 'eule', 'an.B2');
  }
  await schautAuf(k);
}

// Die Eule holt die Kiste des Spiels aus dem Regal auf den Teppich.
export async function holeKiste(k, spiel) {
  const t = k.lage.t, i = SPIELE.indexOf(spiel);
  t.spiel = spiel;
  t.kiste = t.kisten[i];
  await k.b.fliegeZu('eule', 'steh:0');
  await k.b.schiebe(t.kiste, 'kiste', { ms: 700, bogen: 60 });
}

// Alles, was vom Spiel noch daliegt, kommt in seine Kiste, und die Kiste kommt zurück ins Regal.
export async function raeumeWeg(k, dinge) {
  const { b } = k, t = k.lage.t;
  await gleichzeitig(k, dinge, (d) => b.packe(d, 'kiste', { ms: 300 }), 50);
  await b.schiebe(t.kiste, `fach:${SPIELE.indexOf(t.spiel)}`, { ms: 700, bogen: 60 });
  t.weg = true;
}

// Nach jedem Spiel kommt ein Stern an seine Tafel, wie beim „Gleichen Bild“ zu Hause: Die Eule fliegt hin und malt
// ihn in die Spalte dessen, der gewonnen hat. Bei gleich vielen bekommen beide einen. ausgang: 'kind', 'eule', 'gleich'.
export async function sternAnDieTafel(k, ausgang) {
  const { b } = k, t = k.lage.t, spiel = t.spiel, i = SPIELE.indexOf(spiel), werte = t.merk.tafeln[spiel];
  const wer = ausgang === 'kind' ? ['ich'] : ausgang === 'eule' ? ['eule'] : ['eule', 'ich'];
  for (const w of wer) werte[w] += 1;
  k.sichere?.();
  await b.fliegeZu('eule', `vorTafel:${i}`);
  await b.schaue(SPIELER, `tafel:${i}`);
  await b.schaue('eule', `tafel:${i}`);
  await b.ansicht(`tafel:${i}`);
  if (t.tafeln[i]) await b.wandle(t.tafeln[i], 'spieltafel', { i: tafelWert(t, spiel) });
  for (const w of wer) await b.leuchte(`tafel:${i}:${w === 'eule' ? 0 : 1}`);
  await sagt(k, 'eule', wer.length > 1 ? 'ta.beide' : wer[0] === 'eule' ? 'ta.ich' : 'ta.du');
  await b.ansicht('weit');
  await b.fliegeZu('eule', 'steh:0');
  await schautAuf(k);
}

// Der Spieler klettert hinunter, die Eule setzt sich in ihr Nest.
export async function abschied(k) {
  const { b } = k, t = k.lage.t;
  if (t.fassung.abschied === 'A') {
    await sagt(k, 'eule', 'ab.A1');
    await sagt(k, SPIELER, 'ab.A2');
    await sagt(k, SPIELER, grussVon(SPIELER, 'tschuess'));
    await sagt(k, 'eule', 'ab.A3');
  } else {
    await sagt(k, SPIELER, 'ab.B1');
    await sagt(k, SPIELER, grussVon(SPIELER, 'tschuess'));
    await sagt(k, 'eule', 'ab.B2');
  }
  await b.geste(SPIELER, 'winken');
  await Promise.all([
    (async () => { await b.geheZu(SPIELER, 'luke'); await b.gleite(SPIELER, 'luke:unten', { ms: 900 }); })(),
    b.fliegeZu('eule', 'platz:hinter'),
  ]);
  await b.geste('eule', 'gaehnen');
  t.unten = true;
}

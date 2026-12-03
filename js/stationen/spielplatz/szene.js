// Was die Besuche auf dem Spielplatz gemeinsam haben (docs/spielplatz-verlauf.md): die Lage, die Nebenfiguren
// und der Weg hinaus. k ist der Besuch aus js/skript/ablauf.js. Diese Datei fasst kein DOM an.
import { SPIELER } from '../../lernstand.js';
import { andere } from '../../besetzung.js';
import { waehleFassung as waehle } from '../picknick/besuch.js';
import { sagt, gleichzeitig, alleGehen } from '../teich/szene.js';

export { S, Z, z, aus, sagt, nickt, ichSage, gastOder, alleSchauen, schautAuf, zaehle, zaehltFuer, frage, fragtSpieler, gleichzeitig, alleGehen, FRAGEN_MAX, teil } from '../teich/szene.js';
export { ORDNUNG } from '../bach/szene.js';
import { ORDNUNG } from '../bach/szene.js';

// Die Wörter für eine Stelle in der Reihe: { te: 'dritte', ter: 'dritter' }.
export const stelle = (n) => ({ te: ORDNUNG[n], ter: `${ORDNUNG[n]}r` });

// Was das Spiel sich über den Spielplatz merkt.
export function gedaechtnis(stand) {
  stand.welt.spielplatz ??= { fassungen: {} };
  return stand.welt.spielplatz;
}

// Die Lage eines Besuchs: wer da ist, was der Spieler gefragt wird und welche Fassung jeder Teil hat.
// folgt: Danach kommt heute noch ein Gerät; sonst gehen alle zurück zur Brücke.
export function neueLage(lage, besuch, fassungen) {
  const gast = lage.gaeste[0] ?? null, merk = gedaechtnis(besuch.stand);
  const kind = new Map(besuch.rollen.schritte.filter((s) => s.wer === 'kind').map((s) => [s.id, { ...s, perspektive: s.perspektive ?? s.frage?.split('·')[1] }]));
  const fassung = Object.fromEntries(Object.entries(fassungen).map(([teil, alle]) => [teil, waehle(merk, teil, [...alle], besuch.zufall)]));
  return { gast, da: ['eule', SPIELER, ...(gast ? [gast] : [])], merk, kind, fassung, gefragt: 0, raum: besuch.rollen.raum ?? 5, folgt: Boolean(lage.folgt ?? lage.lauf?.folgt) };
}

export function mische(liste, zufall) {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i -= 1) { const j = Math.floor(zufall() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// Die Spielplatzkinder von heute: n der Tiere, die weder Spieler noch Gast sind, jedes Mal andere.
export const kinderFuer = (gast, n, zufall) => mische(andere().filter((x) => x !== gast), zufall).slice(0, n);

// Die letzten Sätze eines Besuchs. A: Der Gast fängt an. B: Der Spieler fängt an.
export async function sagWeiter(k, vor) {
  const t = k.lage.t, z = t.folgt ? '' : 'Z';
  if (t.fassung.weiter === 'A') { await sagt(k, vor.A, `${vor.id}.weiter.A1`, {}, SPIELER); await sagt(k, 'eule', `${vor.id}.weiter.A2${z}`); } else { await sagt(k, vor.B, `${vor.id}.weiter.B1`, {}, SPIELER); await sagt(k, 'eule', `${vor.id}.weiter.B2${z}`); }
}

// Alle gehen aus dem Bild: weiter nach rechts zum nächsten Gerät oder nach links zurück zur Brücke.
export async function geheWeg(k, links) {
  const { b } = k, t = k.lage.t;
  if (t.folgt) {
    await alleGehen(k, 'rechts');
  } else {
    await Promise.all([b.fliegeZu('eule', 'links'), gleichzeitig(k, t.da.slice(1).reverse(), async (w) => { for (const o of links) await b.geheZu(w, o); }, 500)]);
  }
  t.da = [];
}

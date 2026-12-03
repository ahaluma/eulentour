// Was alle Teile des Besuchs an der Brücke gemeinsam haben (docs/bach-verlauf.md): die Lage, die Wörter für
// Farben, Köpfe und Plätze, und die Wege über Treppe und Brücke. k ist der Besuch aus js/skript/ablauf.js.
// Diese Datei fasst kein DOM an.
import { SPIELER } from '../../lernstand.js';
import { gross } from '../../sprache.js';
import { waehleFassung as waehle } from '../picknick/besuch.js';

export { S, Z, z, aus, sagt, nickt, ichSage, gastOder, alleSchauen, schautAuf, zaehle, zaehltFuer, frage, fragtSpieler, gleichzeitig, alleGehen, FRAGEN_MAX, teil } from '../teich/szene.js';

export const FARBE = ['rot', 'blau', 'gelb', 'grün'];
export const KOPF = ['rund', 'spitz', 'eckig'];
export const ORDNUNG = ['', 'erste', 'zweite', 'dritte', 'vierte', 'fünfte', 'sechste', 'siebte', 'achte', 'neunte', 'zehnte'];
// Die Wörter für eine Farbe: { f: 'rot', F: 'Rot', fe: 'rote', fen: 'roten' }.
export const farbwort = (i) => ({ f: FARBE[i], F: gross(FARBE[i]), fe: `${FARBE[i]}e`, fen: `${FARBE[i]}en` });
export const ordnung = (n) => ({ te: ORDNUNG[n], ten: `${ORDNUNG[n]}n` });

// Zu welchem Teil der Brücke ein Schritt gehört. bretter und lang gehören zum Hinübergehen.
export const TEIL = {
  sortieren: 'gelaender', nachlegen: 'gelaender', fortsetzen: 'gelaender', luecke: 'gelaender', material: 'gelaender', kern: 'gelaender',
  formen: 'gelaender', zusammen: 'gelaender', drehen: 'gelaender', punkte: 'gelaender', wackelt: 'gelaender',
  messen: 'boden', brett: 'boden', weiter: 'boden', treppe: 'treppe',
};
export const TEILE = ['boden', 'gelaender', 'treppe'];

// Was das Spiel sich über die Brücke merkt.
export function gedaechtnis(stand) {
  stand.welt.bach ??= { fassungen: {}, teil: null, besuche: 0 };
  return stand.welt.bach;
}

// Die Lage eines Besuchs: wer da ist, was der Spieler gefragt wird und welche Fassung jeder Teil hat.
export function neueLage(lage, besuch, fassungen) {
  const gast = lage.gaeste[0] ?? null, merk = gedaechtnis(besuch.stand);
  const kind = new Map(besuch.rollen.schritte.filter((s) => s.wer === 'kind').map((s) => [s.id, { ...s, perspektive: s.perspektive ?? s.frage?.split('·')[1], faehigkeit: s.frage?.split('·')[0] }]));
  const fassung = Object.fromEntries(Object.entries(fassungen).map(([teil, alle]) => [teil, waehle(merk, teil, [...alle], besuch.zufall)]));
  return { gast, da: ['eule', SPIELER, ...(gast ? [gast] : [])], merk, kind, fassung, gefragt: 0, raum: besuch.rollen.raum ?? 5 };
}

// Welcher Teil heute kaputt ist: einer, an dem der Spieler etwas zu tun hat, sonst irgendeiner. Möglichst
// nicht derselbe wie beim letzten Mal.
export function waehleTeil(t, zufall) {
  const eigen = TEILE.filter((x) => [...t.kind.keys()].some((id) => TEIL[id.split('.')[1]] === x));
  const moeglich = eigen.length ? eigen : TEILE, neu = moeglich.filter((x) => x !== t.merk.teil);
  const wahl = neu.length ? neu : moeglich;
  return wahl[Math.min(wahl.length - 1, Math.floor(zufall() * wahl.length))];
}

// Die Rolle des Spielers an einem Schritt ('messen'), oder null.
export const rolle = (t, schritt) => t.kind.get(`W1.${schritt}`) ?? null;

// Die Eule trägt ein Ding an seinen Platz auf der Brücke: Sie fliegt hin und setzt es ab.
export async function eulelegt(k, ding, ort, sitz) {
  await k.b.trage('eule', ding, sitz);
  await k.b.lege(ding, ort);
}

// Eine Figur geht vom Ufer um die Kiste herum und die Treppe hinauf bis auf die Brücke.
export async function steigeHinauf(k, wer) {
  const { b } = k, t = k.lage.t;
  if (t.oben.has(wer)) return;
  await b.geheZu(wer, 'um:kiste');
  await b.geheZu(wer, 'vor:treppe');
  for (let i = 0; i < 4; i += 1) await b.geheZu(wer, `stufe:${i}:auf:${t.stufen[i]}`);
  await b.geheZu(wer, 'an:bruecke');
  t.oben.add(wer);
}
// Sie geht über die Brücke und rechts die Treppe hinunter.
export async function steigeHinab(k, wer) {
  const { b } = k, t = k.lage.t;
  await steigeHinauf(k, wer);
  await b.geheZu(wer, `boden:${t.n - 1}:auf`);
  for (let i = 0; i < 4; i += 1) await b.geheZu(wer, `abstieg:${i}`);
  await b.geheZu(wer, 'drueben');
  t.oben.delete(wer);
}

// Das Picknick nach dem freigegebenen Verlauf (docs/picknick-verlauf.md, docs/neubau.md Abschnitt 13): was ein
// Besuch auslost, was er sich merkt und die Handgriffe, die in mehreren Teilen vorkommen. Die Lage unter
// lage.pk ist die einzige Wahrheit über die Szene. Diese Datei fasst kein DOM an.
import { SPIELER } from '../../lernstand.js';
import { anrede } from '../../sprache.js';

export const ESSEN = { keks: 'Kekse', traube: 'Weintrauben' };
// Jeder Teil hat mehrere Fassungen. Dieselbe kommt nie in zwei Besuchen hintereinander.
export const FASSUNGEN = {
  ankommen: 'ABCD', decke: 'ABC', auspacken: 'ABC', saft: 'ABC', tablett: 'ABCD', einigen: 'ABCD', appetit: 'ABC', satt: 'ABCD',
  aufraeumen: 'ABC', tuecher: 'ABC', deckeEin: 'AB', weiter: 'ABCD',
};
// So groß liegt ein Stück auf seinem Platz, und so lange wartet ein Handgriff auf den Spieler.
export const STUECK = 1.7;
export const GRIFF_MS = 5000;

const aus = (liste, zufall) => liste[Math.min(liste.length - 1, Math.floor(zufall() * liste.length))];

// Eine Fassung für den Teil: eine erlaubte, aber nicht die vom letzten Besuch. Rein bis auf das Merken.
export function waehleFassung(merk, teil, erlaubt, zufall) {
  const andere = erlaubt.filter((f) => f !== merk.fassungen[teil]);
  const f = aus(andere.length ? andere : erlaubt, zufall);
  merk.fassungen[teil] = f;
  return f;
}

// Was das Spiel sich über das Picknick merkt (Abschnitt 13.5). Die letzte Verteilung kommt mit Paket Q4.
export function gedaechtnis(stand) {
  stand.welt.picknick ??= { letzte: null, fassungen: {}, essen: [] };
  return stand.welt.picknick;
}

// Lost einen Besuch aus: was es gibt, wie viele, wer dabei ist und welche Fassung jeder Teil hat.
// Kekse und Weintrauben wechseln, nie dreimal hintereinander dasselbe. Zehn bis zwanzig Stück.
export function losePicknick(stand, gaeste, zufall) {
  const merk = gedaechtnis(stand), gast = gaeste[0] ?? null;
  const [a, b] = merk.essen.slice(-2);
  const essen = a && a === b ? (a === 'keks' ? 'traube' : 'keks') : aus(['keks', 'traube'], zufall);
  merk.essen = [...merk.essen.slice(-1), essen];
  const fassung = {};
  for (const [teil, alle] of Object.entries(FASSUNGEN)) {
    if (teil === 'einigen') continue; // hängt von der Verteilung ab und wird erst vor dem Essen gewählt
    // Nur ein Gast kann nach Hause gehen.
    fassung[teil] = waehleFassung(merk, teil, [...alle].filter((f) => gast || !(teil === 'weiter' && f === 'D')), zufall);
  }
  // Wer die Decke trägt, folgt aus der Fassung: A der Gast (ohne Gast die Eule), B die Eule, C der Spieler.
  const traeger = { A: gast ?? 'eule', B: 'eule', C: SPIELER }[fassung.decke];
  return {
    essen, menge: 10 + Math.floor(zufall() * 11), gast, traeger, fassung, heim: fassung.weiter === 'D',
    da: [...(gast ? [gast] : []), SPIELER, 'eule'], // in dieser Reihenfolge packt und isst jeder
    ding: { rucksack: {}, teller: {}, becher: {}, tuch: {}, korb: null, tablett: null, dose: null, decke: null },
    auf: { tablett: Array(20).fill(null) }, sitzt: {}, ausgepackt: {}, eingepackt: {}, tuecherWeg: false,
  };
}

// ---------- Die Lage lesen

export const stuecke = (lage, wo) => lage.pk.auf[wo].filter(Boolean);
export const anzahl = (lage, wo) => stuecke(lage, wo).length;
export const farbe = (lage, wer) => lage.pk.da.indexOf(wer);
// Die anderen am Platz, von wer aus gesehen: zuerst der Spieler, dann die Eule, dann der Gast.
export const andere = (lage, wer) => [SPIELER, 'eule', lage.pk.gast].filter((x) => x && x !== wer);
// Die Werte für die Platzhalter in den Sätzen.
export const werte = (lage, mehr = {}) => ({ Essen: ESSEN[lage.pk.essen], ...(lage.pk.gast ? { ruf: anrede(lage.pk.gast) } : {}), ...mehr });

// Welche Fassungen von „Einigen“ zur Verteilung passen (Teil 7 des Verlaufs). Rein.
export function einigenErlaubt(lage) {
  const { gast, gestern } = lage.pk, n = lage.pk.da.map((w) => anzahl(lage, w));
  const gleich = n.every((x) => x === n[0]), wenigerGast = gast && anzahl(lage, gast) < anzahl(lage, SPIELER);
  return [...(gleich ? ['A'] : []), ...(wenigerGast ? ['B'] : []), ...(wenigerGast && gestern ? ['C'] : []), ...(anzahl(lage, 'tablett') ? ['D'] : [])];
}

// ---------- Handgriffe an Dingen. Jeder ändert Bühne und Lage zusammen.

// Ein Handgriff des Spielers: Das Kind tippt das Ziel an. Tippt es daneben, wartet das Spiel noch einmal.
// Nach fünf Sekunden ohne Tipp geht es von allein weiter. Gewertet wird nichts.
export async function griff(b, ziel) {
  for (let i = 0; i < 4; i += 1) {
    const r = await b.tippe([ziel], { ms: GRIFF_MS });
    if (!r?.daneben && !r?.figur) return;
  }
}

// Ein Stück wandert auf den nächsten freien Platz: 'tablett' oder der Teller einer Figur.
export async function legeStueck(b, lage, d, wo) {
  const plaetze = lage.pk.auf[wo], i = plaetze.indexOf(null);
  if (i < 0) throw new Error(`Kein Platz mehr frei: ${wo}`);
  for (const liste of Object.values(lage.pk.auf)) if (liste.includes(d)) liste[liste.indexOf(d)] = null;
  plaetze[i] = d;
  await b.lege(d, wo === 'tablett' ? `tablett:${i}` : `teller:${wo}:${i}`);
}

// Ein Stück verschwindet: im Mund oder in der Dose.
export async function nimmStueck(b, lage, wo, ziel) {
  const plaetze = lage.pk.auf[wo], i = plaetze.findLastIndex(Boolean);
  if (i < 0) return;
  const d = plaetze[i];
  plaetze[i] = null;
  await b.packe(d, ziel, { ms: 280 });
}

// Teller und Becher kommen aus dem Rucksack an ihren Platz.
export async function packeAus(b, lage, wer) {
  const { ding, auf, ausgepackt } = lage.pk;
  ding.teller[wer] = await b.hole('teller10', `rucksack:${wer}`);
  await b.lege(ding.teller[wer], `teller:${wer}`);
  auf[wer] = Array(10).fill(null);
  ding.becher[wer] = await b.hole('becher', `rucksack:${wer}`, { i: farbe(lage, wer) });
  await b.lege(ding.becher[wer], `becher:${wer}`);
  ausgepackt[wer] = true;
}

// Teller und Becher wandern zurück in den Rucksack.
export async function packeEin(b, lage, wer) {
  const { ding, eingepackt } = lage.pk;
  for (const art of ['teller', 'becher']) {
    if (!ding[art][wer]) continue;
    await b.packe(ding[art][wer], `rucksack:${wer}`);
    ding[art][wer] = null;
  }
  eingepackt[wer] = true;
}

// Die Figur trägt alle Tücher, die noch liegen, zum Mülleimer.
export async function bringeTuecherWeg(b, lage, wer) {
  const tuecher = Object.values(lage.pk.ding.tuch).filter(Boolean);
  for (const t of tuecher) await b.nimm(wer, t);
  await b.geheZu(wer, 'an:muell');
  for (const t of tuecher) await b.packe(t, 'muell');
  lage.pk.ding.tuch = {};
  lage.pk.tuecherWeg = true;
  await b.geheZu(wer, `sitz:${wer}`);
}

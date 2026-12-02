// Das Picknick nach dem freigegebenen Verlauf (docs/picknick-verlauf.md, docs/neubau.md Abschnitt 13): was ein
// Besuch auslost, was er sich merkt und die Handgriffe, die in mehreren Teilen vorkommen. Die Lage unter
// lage.pk ist die einzige Wahrheit über die Szene. Diese Datei fasst kein DOM an.
import { SPIELER } from '../../lernstand.js';
import { anrede } from '../../sprache.js';
import { zahlwort } from '../../skript/saetze.js';

export const ESSEN = { keks: 'Kekse', traube: 'Weintrauben' };
// Jeder Teil hat mehrere Fassungen. Dieselbe kommt nie in zwei Besuchen hintereinander.
export const FASSUNGEN = {
  ankommen: 'ABCD', decke: 'ABC', auspacken: 'ABC', saft: 'ABC', tablett: 'ABCD', frage: 'ABCD', verteilen: 'ABC', einigen: 'ABCD', appetit: 'ABC', satt: 'ABCD',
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

// Was das Spiel sich über das Picknick merkt (Abschnitt 13.5).
export function gedaechtnis(stand) {
  stand.welt.picknick ??= { letzte: null, fassungen: {}, essen: [], klein: false };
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
    // Nur ein Gast kann nach Hause gehen, und nur ein Gast stellt die erste Frage in Fassung C oder D.
    const nurMitGast = (f) => (teil === 'weiter' && f === 'D') || (teil === 'frage' && 'CD'.includes(f));
    fassung[teil] = waehleFassung(merk, teil, [...alle].filter((f) => gast || !nurMitGast(f)), zufall);
  }
  // Wer die Decke trägt, folgt aus der Fassung: A der Gast (ohne Gast die Eule), B die Eule, C der Spieler.
  const traeger = { A: gast ?? 'eule', B: 'eule', C: SPIELER }[fassung.decke];
  return {
    essen, menge: 10 + Math.floor(zufall() * 11), gast, traeger, fassung, heim: fassung.weiter === 'D',
    da: [...(gast ? [gast] : []), SPIELER, 'eule'], // in dieser Reihenfolge packt und isst jeder
    ding: { rucksack: {}, teller: {}, becher: {}, tuch: {}, korb: null, tablett: null, dose: null, decke: null },
    auf: { tablett: Array(20).fill(null) }, sitzt: {}, ausgepackt: {}, eingepackt: {}, tuecherWeg: false,
    // Teil 4 bis 6: wie oft der Spieler schon gefragt wurde, ob nur kleine Mengen gefragt werden, welche Gespräche liefen.
    gefragt: 0, klein: false, gespraeche: [],
  };
}

// ---------- Die Lage lesen

export const stuecke = (lage, wo) => lage.pk.auf[wo].filter(Boolean);
export const anzahl = (lage, wo) => stuecke(lage, wo).length;
export const farbe = (lage, wer) => lage.pk.da.indexOf(wer);
// Die anderen am Platz, von wer aus gesehen: zuerst der Spieler, dann die Eule, dann der Gast.
export const andere = (lage, wer) => [SPIELER, 'eule', lage.pk.gast].filter((x) => x && x !== wer);
// Die Werte für die Platzhalter in den Sätzen.
// {einen} und {einer} richten sich nach dem Essen: einen Keks, eine Weintraube.
export const werte = (lage, mehr = {}) => ({
  Essen: ESSEN[lage.pk.essen], einen: lage.pk.essen === 'keks' ? 'einen' : 'eine', einer: lage.pk.essen === 'keks' ? 'einer' : 'eine',
  ...(lage.pk.gast ? { ruf: anrede(lage.pk.gast) } : {}), ...mehr,
});

// „einen“ oder „eine“ für eins, sonst das Zahlwort: „Jeder hat einen“, „Jeder hat vier“.
export const wieViele = (lage, x) => (x === 1 ? werte(lage).einen : zahlwort(x));

// Wie die Stücke gerade verteilt sind: je Figur die Anzahl, der Rest auf dem Tablett und ob alle gleich viele haben.
export function verteilung(lage) {
  const n = Object.fromEntries(lage.pk.da.map((w) => [w, anzahl(lage, w)])), alle = Object.values(n);
  return { n, rest: anzahl(lage, 'tablett'), gleich: alle.every((x) => x === alle[0]), max: Math.max(...alle), min: Math.min(...alle) };
}

// ---------- Was das Spiel sich von der letzten Verteilung merkt (Abschnitt 13.5)

const TAG_MS = 24 * 60 * 60 * 1000;
const tagNr = (datum) => Math.round(Date.parse(`${datum}T00:00:00Z`) / TAG_MS);

// Die Verteilung beim Essen, für den nächsten Besuch.
export function merkeVerteilung(lage, datum) {
  const { gast, essen, merk } = lage.pk;
  merk.letzte = { tag: datum, essen, spieler: anzahl(lage, SPIELER), eule: anzahl(lage, 'eule'), gast: gast ? anzahl(lage, gast) : null, gastId: gast };
}

// Hatte der Spieler beim letzten Besuch weniger als wer? Liefert 'gestern', wenn der Besuch am vorigen
// Kalendertag war, 'letztesMal', wenn er länger zurückliegt (oder am selben Tag war), sonst null. Rein.
export function hatteWeniger(letzte, wer, gast, heute) {
  if (!letzte || !heute) return null;
  const damals = wer === 'eule' ? letzte.eule : wer === gast && letzte.gastId === gast ? letzte.gast : null;
  if (damals == null || !(letzte.spieler < damals)) return null;
  return tagNr(heute) - tagNr(letzte.tag) === 1 ? 'gestern' : 'letztesMal';
}

// Welche Fassungen von „Einigen“ zur Verteilung passen (Teil 7 des Verlaufs), und wer dabei spricht. Rein
// bis auf lage.pk.einig = { wenig, viel, damals }.
//   A alle haben gleich viele   B einer hat weniger und ist zufrieden   D es bleibt ein Rest
//   C der Spieler hat mehr als die Eule, und beim letzten Besuch hatte er weniger als sie
export function einigenErlaubt(lage, heute = lage.pk.heute) {
  const { gast, merk, da } = lage.pk, v = verteilung(lage), s = v.n[SPIELER];
  // Wer weniger hat, sagt, dass er zufrieden ist: am liebsten der Gast oder die Eule zum Spieler.
  const paare = [[gast, SPIELER], ['eule', SPIELER], [SPIELER, gast], [SPIELER, 'eule'], ['eule', gast], [gast, 'eule']];
  const [wenig, viel] = paare.find(([a, b]) => da.includes(a) && da.includes(b) && v.n[a] < v.n[b]) ?? [null, null];
  const damals = gast && s > v.n.eule ? hatteWeniger(merk?.letzte, 'eule', gast, heute) : null;
  lage.pk.einig = { wenig, viel, damals };
  return [...(v.gleich ? ['A'] : ['B']), ...(damals ? ['C'] : []), ...(v.rest ? ['D'] : [])];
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

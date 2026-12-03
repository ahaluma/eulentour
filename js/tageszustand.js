// Tageszustand und Weltzustand der neuen Welt (docs/umsetzung.md 5.4). Rein: kein DOM, kein Speicher.
// stand.tag gilt für einen Kalendertag, stand.welt bleibt über Tage (angelegt in js/lernstand.js).
import { tagVon, neueWelt, istOffen, VERSION_NEUBAU } from './lernstand.js';
import { WAHL } from './besetzung.js';
import { STIMMEN, klingtAnders, klingtAndersAlsKind, TONHOEHE_SPIELER } from './stimmen.js';
import { GAESTE } from './geschichte.js';

export const FIGUREN = Object.keys(GAESTE);
// Der Neubau (docs/tierprofile.md): neun Tiere und das Smiley. Eines ist der Spieler, die anderen kommen als Gast.
export const FIGUREN_NEUBAU = WAHL;
// Wer mit dem Spieler mitkommen kann: jedes andere Tier, dessen Stimme sich in der Tonhöhe klar von seiner abhebt.
// Steht im Profil Junge oder Mädchen, spricht die Figur mit dieser Tonhöhe (js/stimmen.js), dann gilt der Abstand dazu.
export const gaesteNeubau = (spieler, geschlecht = null) => WAHL.filter((t) => t !== spieler
  && (TONHOEHE_SPIELER[geschlecht] ? klingtAndersAlsKind(t, geschlecht) : !STIMMEN[spieler] || klingtAnders(t, spieler)));
export const MAX_GAESTE = 4;
const KIND_WAHLEN = 10;

// Wie viele Gäste ein Zahlenraum verträgt (welt.md „Wer heute dabei ist“): bis 3 einer, bis 5 bis zu drei,
// nie mehr als vier.
export function hoechstensGaeste(raum) {
  if (raum === 3) return 1;
  if (raum === 5) return 3;
  return MAX_GAESTE;
}

// Die Gäste eines Tages: in fester, zufälliger Reihenfolge, nie die Figur des Kindes.
export function gaesteFuer(raum, figurId, zufall = Math.random, figuren = FIGUREN) {
  const andere = mische(figuren.filter((f) => f !== figurId), zufall);
  const hoechstens = Math.min(hoechstensGaeste(raum), andere.length);
  const anzahl = hoechstens <= 1 ? hoechstens : 1 + Math.floor(zufall() * hoechstens);
  return andere.slice(0, anzahl);
}

// Ein neuer Tag beginnt an der Kreuzung. raum: der Zahlenraum, in dem das Kind gerade lernt; er
// bestimmt, wie viele Gäste kommen. Das Kind wählt den ersten Weg (Konzept 5).
export function neuerTag(stand, jetzt, zufall = Math.random, raum = 5) {
  const figuren = stand.version === VERSION_NEUBAU ? gaesteNeubau(stand.profil?.figur, stand.profil?.geschlecht) : FIGUREN;
  const gaeste = gaesteFuer(raum, stand.profil?.figur, zufall, figuren);
  stand.welt ??= neueWelt();
  stand.tag = {
    datum: tagVon(jetzt),
    gaeste,
    anlass: { gast: gaeste[0] ?? null, grund: null }, // der Grund kommt mit Paket 1d aus js/geschichte.js
    platz: 'kreuzung',
    besucht: [],
    gespielt: [],
    geuebt: {},
    amZug: 'kind',
    eulenwahlen: 0,
    spielzeit: 0,
    muede: false,
    beendet: false,
    verlauf: [],
  };
  return stand.tag;
}

// Der Tag von heute: der laufende, auch wenn er schon beendet ist (D14: dann geht es morgen weiter),
// oder ein neuer, wenn der gespeicherte von einem anderen Kalendertag ist.
export function heute(stand, jetzt, zufall = Math.random, raum = 5) {
  if (stand.tag?.datum === tagVon(jetzt)) return stand.tag;
  return neuerTag(stand, jetzt, zufall, raum);
}

// Nach einem Vorhaben. ergebnisse: [{ schritt, key, perspektive, r, art, folge }] wie aus js/skript/ablauf.js;
// folge ist wahr bei der Antwort auf eine Folgefrage.
export function merkeVorhaben(tag, vorhaben, ergebnisse = []) {
  if (!tag.gespielt.includes(vorhaben.id)) tag.gespielt.push(vorhaben.id);
  for (const e of ergebnisse) {
    const faehigkeit = e.key.split('@')[0];
    tag.geuebt[faehigkeit] ??= vorhaben.gewand;
    tag.verlauf.push({ key: e.key, faehigkeit, richtig: Boolean(e.r), art: e.art, gewand: vorhaben.gewand, folge: Boolean(e.folge) });
  }
}

// Am Ende eines Spieltags: Wie viele Spieltage wartet jeder offene Lernschritt schon darauf, ein Schritt
// des Kindes zu sein? Gezählt werden nur Lernschritte, die in einem gebauten Gewand von selbst kommen
// (inhalt.gewaenderJe). js/weltwahl.js holt lange Wartende nach vorn (nachgetragen in Paket 0d: sonst
// kam etwa Z5@3 nie dran, weil ein Schritt mit kleinerer Stufe im Zahlenraum 10 immer den Raum festlegte).
// gebaut: die Menge der gebauten Gewänder.
export function merkeWarten(inhalt, stand, tag, gebaut) {
  const welt = (stand.welt ??= neueWelt());
  const vorher = welt.wartet ?? {};
  const dran = new Set(tag.verlauf.filter((v) => !v.folge).map((v) => v.key));
  const wartet = {};
  for (const [key, gewaender] of Object.entries(inhalt.gewaenderJe ?? {})) {
    if (![...gewaender].some((g) => gebaut.has(g)) || dran.has(key) || !istOffen(inhalt, stand, key)) continue;
    wartet[key] = (vorher[key] ?? 0) + 1;
  }
  welt.wartet = wartet;
  return wartet;
}

// Merkt den Lauf eines Vorhabens für die Abwechslung (D16): das letzte Vorhaben je Platz und den letzten
// Lauf je Vorhaben.
export function merkeLauf(welt, vorhaben, platz, lauf) {
  welt.zuletzt[platz] = vorhaben.id;
  welt.laeufe[vorhaben.id] = { ...lauf };
}

// Ein Weg ist gegangen. wer: 'kind' oder 'eule' hat gewählt, oder null für einen Gang, den niemand
// gewählt hat (etwa zurück über die Kreuzung). Nur eine Wahl wechselt, wer am Zug ist.
export function merkeWeg(tag, welt, platz, wer = null) {
  tag.platz = platz;
  tag.besucht.push(platz);
  welt.besuche[platz] = (welt.besuche[platz] ?? 0) + 1;
  if (wer === 'kind') {
    welt.kindWahlen.push(platz);
    if (welt.kindWahlen.length > KIND_WAHLEN) welt.kindWahlen.splice(0, welt.kindWahlen.length - KIND_WAHLEN);
    tag.amZug = 'eule';
  } else if (wer === 'eule') {
    tag.eulenwahlen += 1;
    tag.amZug = 'kind';
  }
}

export function zaehleZeit(tag, ms) {
  tag.spielzeit += Math.max(0, ms);
}

// Plätze, die an einem Tag als Platz zählen: alles außer der Kreuzung.
export function besuchtePlaetze(tag) {
  return tag.besucht.filter((p) => p !== 'kreuzung').length;
}

// Die Eule wird müde, wenn die Zeit um ist, aber frühestens nach dem zweiten Platz. Ohne Zeitlimit
// (dauer leer oder 0) nie.
export function istMuede(tag, dauer) {
  if (!dauer) return false;
  return tag.spielzeit >= dauer && besuchtePlaetze(tag) >= 2;
}

// Vorhaben, die heute gesperrt sind, weil ihr ganzer Zwilling heute gespielt wurde.
export function ausgeschlossen(inhalt, tag) {
  const weg = new Set();
  for (const id of tag.gespielt) for (const z of inhalt.vorhaben[id]?.zwilling ?? []) weg.add(z);
  return weg;
}

function mische(liste, zufall) {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const k = Math.floor(zufall() * (i + 1));
    [a[i], a[k]] = [a[k], a[i]];
  }
  return a;
}

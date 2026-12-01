// Tageszustand und Weltzustand der neuen Welt (docs/umsetzung.md 5.4). Rein: kein DOM, kein Speicher.
// stand.tag gilt für einen Kalendertag, stand.welt bleibt über Tage (angelegt in js/lernstand.js).
import { tagVon, neueWelt } from './lernstand.js';
import { GAESTE } from './geschichte.js';

export const FIGUREN = Object.keys(GAESTE);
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
export function gaesteFuer(raum, figurId, zufall = Math.random) {
  const andere = mische(FIGUREN.filter((f) => f !== figurId), zufall);
  const hoechstens = Math.min(hoechstensGaeste(raum), andere.length);
  const anzahl = hoechstens <= 1 ? hoechstens : 1 + Math.floor(zufall() * hoechstens);
  return andere.slice(0, anzahl);
}

// Ein neuer Tag beginnt an der Kreuzung. raum: der Zahlenraum, in dem das Kind gerade lernt; er
// bestimmt, wie viele Gäste kommen. Das Kind wählt den ersten Weg (Konzept 5).
export function neuerTag(stand, jetzt, zufall = Math.random, raum = 5) {
  const gaeste = gaesteFuer(raum, stand.profil?.figur, zufall);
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

// Nach einem Vorhaben. ergebnisse: [{ schritt, key, perspektive, r, art }] wie aus js/ablauf.js.
export function merkeVorhaben(tag, vorhaben, ergebnisse = []) {
  if (!tag.gespielt.includes(vorhaben.id)) tag.gespielt.push(vorhaben.id);
  for (const e of ergebnisse) {
    const faehigkeit = e.key.split('@')[0];
    tag.geuebt[faehigkeit] ??= vorhaben.gewand;
    tag.verlauf.push({ key: e.key, faehigkeit, richtig: Boolean(e.r), art: e.art, gewand: vorhaben.gewand });
  }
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

// Prüft ein Skript und seinen Rahmen, ohne sie zu spielen (docs/neubau.md, Abschnitt 5). Die Regeln 1 bis 3
// (eine Figur je Zeile, keine leere Reaktion, erst sehen und dann sagen) sieht man erst beim Laufen: Die
// erzwingt spieleVorhaben in js/skript/ablauf.js. Hier steht, was man am Skript selbst ablesen kann.
import { FIGUREN_NEUBAU } from '../tageszustand.js';
import { SPIELER } from '../besetzung.js';
import { ALLGEMEIN, pruefeSaetze } from './saetze.js';
import { alleZeilen, lagenFuer } from './ablauf.js';

export const ANTWORTARTEN = ['karten', 'daumen', 'tippen', 'ziehen', 'ziehenBisWeiter'];
const WER = ['eule', SPIELER, ...FIGUREN_NEUBAU, 'ereignis'];
const SCHLUESSEL = /^[\p{L}\p{N}]+(\.[\p{L}\p{N}]+)+$/u;
const FELDER_ZEILE = ['nr', 'wer', 'wenn', 'tu', 'sagt', 'mit', 'bild', 'reaktion', 'danach', 'handgriff', 'zugleich'];
const FELDER_STELLE = ['nr', 'stelle', 'wenn', 'kannGast', 'frei', 'frage', 'davor', 'bitte', 'eule', 'vormachen', 'gast', 'zug', 'mitFolge', 'nochmal', 'a', 'b', 'c', 'd', 'e', 'danach'];

const istFn = (x) => typeof x === 'function';

function pruefeZeile(z, saetze, melde) {
  for (const feld of Object.keys(z)) if (!FELDER_ZEILE.includes(feld)) melde(`unbekanntes Feld „${feld}“`);
  if (!istFn(z.wer) && !WER.includes(z.wer)) melde(`„wer“ nennt keine Figur: ${z.wer}`);
  if (z.tu != null && !istFn(z.tu)) melde('„tu“ ist keine Funktion');
  if (!istFn(z.reaktion)) melde('die Reaktion fehlt');
  if (z.danach != null && !istFn(z.danach)) melde('„danach“ ist keine Funktion');
  if (z.sagt != null) {
    if (typeof z.sagt !== 'string' || !SCHLUESSEL.test(z.sagt)) melde(`„sagt“ ist kein Schlüssel, sondern ein Satz: ${z.sagt}`);
    else if (!(z.sagt in saetze)) melde(`kein Satz für den Schlüssel ${z.sagt}`);
    if (z.wer === 'ereignis') melde('ein Ereignis spricht nicht');
  }
}

function pruefeStelle(z, saetze, inhalt, melde, { folge = false } = {}) {
  for (const feld of Object.keys(z)) if (!FELDER_STELLE.includes(feld)) melde(`unbekanntes Feld „${feld}“`);
  const schritt = inhalt?.schritt?.[z.stelle];
  if (inhalt && !schritt) melde(`der Schritt ${z.stelle} steht nicht im Inhalt`);
  if (!istFn(z.frage)) melde('„frage“ fehlt');
  const noetig = [...(folge ? [] : ['eule']), 'a', 'd', 'e', ...(z.frei ? [] : ['b', 'c'])];
  for (const zweig of noetig) if (!istFn(z[zweig])) melde(`der Zweig „${zweig}“ fehlt`);
  if (z.kannGast && !istFn(z.gast)) melde('„kannGast“ ohne „gast“: Man sieht nicht, was der Gast antwortet');
  if (typeof z.bitte !== 'string' || !SCHLUESSEL.test(z.bitte)) return melde(`„bitte“ ist kein Schlüssel: ${z.bitte}`);
  // Zu jeder Perspektive des Schritts gibt es die Bitte in mindestens zwei Formulierungen, denn in Zweig e
  // und bei der Nachfrage sagt die Eule sie in anderen Worten.
  const perspektiven = schritt ? [...new Set(schritt.fragen.map((f) => f.split('·')[1]))] : [null];
  for (const p of perspektiven) {
    const liste = saetze[`${z.bitte}.${p}`] ?? saetze[z.bitte];
    if (!liste) melde(`kein Satz für die Bitte ${z.bitte}${p ? ` (${p})` : ''}`);
    else if (liste.length < 2) melde(`die Bitte ${z.bitte}${p ? ` (${p})` : ''} braucht zwei Formulierungen`);
  }
  return null;
}

// Die Mängel eines Rahmens als Liste von Sätzen. Leer heißt: in Ordnung.
export function pruefeRahmen(rahmen) {
  const maengel = [];
  if (!Array.isArray(rahmen?.teile) || !rahmen.teile.length) return ['Der Rahmen hat keine Teile.'];
  const saetze = { ...ALLGEMEIN, ...(rahmen.saetze ?? {}) };
  const ids = rahmen.teile.map((t) => t.id);
  if (new Set(ids).size !== ids.length) maengel.push('Rahmen: Ein Teil kommt doppelt vor.');
  for (const teil of rahmen.teile) {
    if (!Array.isArray(teil.zeilen)) { maengel.push(`Rahmen ${teil.id}: Die Zeilen fehlen.`); continue; }
    for (const z of teil.zeilen) {
      const melde = (text) => maengel.push(`Rahmen ${teil.id} Zeile ${z.nr ?? '?'}: ${text}`);
      // Ein Gespräch läuft als Ganzes im Skript der Station (docs/neubau.md, Abschnitt 13.4).
      if (z.gespraech) {
        if (!istFn(z.gespraech)) melde('„gespraech“ ist keine Funktion');
        for (const feld of Object.keys(z)) if (!['nr', 'wenn', 'gespraech'].includes(feld)) melde(`unbekanntes Feld „${feld}“`);
        continue;
      }
      if (z.stelle) melde('Der Rahmen hat keine Stelle.');
      else pruefeZeile(z, saetze, melde);
    }
  }
  for (const m of pruefeSaetze(rahmen.saetze ?? {})) maengel.push(`Rahmen Satz ${m.schluessel}: ${m.maengel.join(', ')}${m.satz ? ` („${m.satz}“)` : ''}`);
  return maengel;
}

// Die Mängel eines Skripts als Liste von Sätzen. rahmen: der Rahmen der Station. inhalt: zum Abgleich der
// Schritte; ohne Angabe wird der Abgleich übersprungen.
export function pruefeSkript(skript, { rahmen, inhalt = null } = {}) {
  const maengel = [];
  const name = skript?.id ?? 'Skript';
  if (!rahmen) return [`${name}: Ohne Rahmen lässt sich das Skript nicht prüfen.`];
  const saetze = { ...ALLGEMEIN, ...(rahmen.saetze ?? {}), ...(skript.saetze ?? {}) };
  const teile = rahmen.teile.map((t) => t.id);
  if (!Array.isArray(skript.ersetzt) || !skript.ersetzt.length) maengel.push(`${name}: „ersetzt“ nennt keinen Teil des Rahmens.`);
  for (const teil of skript.ersetzt ?? []) {
    if (!teile.includes(teil)) maengel.push(`${name}: Der Rahmen hat keinen Teil „${teil}“.`);
    else if (!lagenFuer({ id: teil }, skript).length) maengel.push(`${name}: Für den Teil „${teil}“ fehlt die Lage.`);
  }
  for (const [lage, zeilen] of Object.entries(skript.lagen ?? {})) {
    if (!(skript.ersetzt ?? []).some((t) => lage === t || lage.startsWith(`${t}.`))) maengel.push(`${name}: Die Lage „${lage}“ gehört zu keinem ersetzten Teil.`);
    let davor = -Infinity;
    for (const z of zeilen) {
      const melde = (text) => maengel.push(`${name} ${lage} Zeile ${z.nr ?? '?'}: ${text}`);
      if (typeof z.nr !== 'number') melde('die Nummer fehlt');
      else if (z.nr <= davor) melde('die Nummern steigen nicht');
      davor = typeof z.nr === 'number' ? z.nr : davor;
      if (z.stelle) pruefeStelle(z, saetze, inhalt, melde);
      else pruefeZeile(z, saetze, melde);
    }
  }
  for (const [id, z] of Object.entries(skript.folgen ?? {})) {
    pruefeStelle({ ...z, stelle: id }, saetze, inhalt, (text) => maengel.push(`${name} Folgefrage ${id}: ${text}`), { folge: true });
  }
  // Nie zwei Stellen direkt hintereinander: Dazwischen liegt mindestens eine Zeile ohne Stelle.
  const alle = alleZeilen(rahmen, skript);
  alle.forEach(({ lage, zeile }, i) => {
    if (i && zeile.stelle && alle[i - 1].zeile.stelle) maengel.push(`${name} ${lage} Zeile ${zeile.nr ?? '?'}: zwei Stellen direkt hintereinander`);
  });
  for (const m of pruefeSaetze(skript.saetze ?? {})) maengel.push(`${name} Satz ${m.schluessel}: ${m.maengel.join(', ')}${m.satz ? ` („${m.satz}“)` : ''}`);
  return maengel;
}

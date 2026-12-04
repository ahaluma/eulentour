// Die Pausenspiele der Schule (docs/schule.md): Memory und Doppelt, allein und auf Zeit. Hier steht nur, was
// gemischt und gezählt wird; das Bild macht js/schule/schule.js. Rein: Zufall kommt von außen.
import { mische } from './aufgaben.js';

// So viele Bilder gibt es (BILDCHEN in js/quer/hausdinge.js).
export const BILDER = 12;
export const MEMORY_PAARE = 8;
export const DOPPELT = { runden: 10, jeKarte: 6, strafeMs: 2000 };

// Memory: 16 Karten, je zwei mit demselben Bild, gemischt.
export function memoryKarten(zufall, paare = MEMORY_PAARE) {
  const bilder = mische([...Array(BILDER).keys()], zufall).slice(0, paare);
  return mische([...bilder, ...bilder], zufall);
}

// Doppelt: runden + 1 Karten mit je n Bildern. Zwei Karten nacheinander haben genau ein Bild gemeinsam, und
// das gemeinsame Bild wechselt von Runde zu Runde.
export function doppeltKarten(zufall, runden = DOPPELT.runden, n = DOPPELT.jeKarte) {
  const alle = [...Array(BILDER).keys()], folge = [mische(alle, zufall).slice(0, n)];
  let zuletzt = -1;
  while (folge.length < runden + 1) {
    const vor = folge.at(-1), gleich = mische(vor.filter((x) => x !== zuletzt), zufall)[0];
    const neu = mische(alle.filter((x) => !vor.includes(x)), zufall).slice(0, n - 1);
    folge.push(mische([gleich, ...neu], zufall));
    zuletzt = gleich;
  }
  return folge;
}
export const gemeinsam = (a, b) => a.filter((x) => b.includes(x));

// Die Zeit, die zählt: bei Doppelt kostet jeder falsche Tipp zwei Sekunden, damit Raten sich nicht lohnt.
export const doppeltZeit = (ms, fehler) => ms + fehler * DOPPELT.strafeMs;

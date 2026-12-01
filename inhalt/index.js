// Sammelt alle Inhalte und baut die Nachschlagetabellen, die der Rechenkern braucht.
import faehigkeiten from './faehigkeiten.js';
import fragen from './fragen.js';
import woerter from './woerter.js';
import picknick from './orte/picknick.js';
import tisch from './orte/tisch.js';
import spielplatz from './orte/spielplatz.js';
import wuerfelspiel from './orte/wuerfelspiel.js';
import perlen from './orte/perlen.js';
import bauecke from './orte/bauecke.js';
import teich from './orte/teich.js';
import welt from './welt.js';

export function baueInhalt({ faehigkeiten, fragen, orte, woerter = [], welt = null }) {
  const faehigkeit = Object.fromEntries(faehigkeiten.map((f) => [f.id, f]));
  const frage = Object.fromEntries(fragen.map((q) => [`${q.faehigkeit}·${q.perspektive}`, q]));
  const ort = Object.fromEntries(orte.map((o) => [o.id, o]));
  return { faehigkeiten, fragen, orte, woerter, faehigkeit, frage, ort, ...baueWelt(welt) };
}

// Nachschlagetabellen der Welt (docs/umsetzung.md 5.1):
//   welt, platz[id], vorhaben[id], schritt[id] (mit Rückverweis vorhaben: die ID des Vorhabens),
//   gewaender[faehigkeitId]: Menge der Gewänder, in denen die Fähigkeit vorkommt.
export function baueWelt(welt) {
  const platz = {};
  const vorhaben = {};
  const schritt = {};
  const gewaender = {};
  for (const p of welt?.plaetze ?? []) platz[p.id] = p;
  for (const v of welt?.vorhaben ?? []) {
    vorhaben[v.id] = v;
    for (const s of v.schritte) {
      schritt[s.id] = { ...s, vorhaben: v.id };
      for (const name of s.fragen) {
        const id = name.split('·')[0];
        (gewaender[id] ??= new Set()).add(v.gewand);
      }
    }
  }
  return { welt, platz, vorhaben, schritt, gewaender };
}

export const inhalt = baueInhalt({
  faehigkeiten,
  fragen,
  woerter,
  orte: [picknick, tisch, spielplatz, wuerfelspiel, perlen, bauecke, teich],
  welt,
});

export default inhalt;

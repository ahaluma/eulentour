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

export function baueInhalt({ faehigkeiten, fragen, orte, woerter = [] }) {
  const faehigkeit = Object.fromEntries(faehigkeiten.map((f) => [f.id, f]));
  const frage = Object.fromEntries(fragen.map((q) => [`${q.faehigkeit}·${q.perspektive}`, q]));
  const ort = Object.fromEntries(orte.map((o) => [o.id, o]));
  return { faehigkeiten, fragen, orte, woerter, faehigkeit, frage, ort };
}

export const inhalt = baueInhalt({
  faehigkeiten,
  fragen,
  woerter,
  orte: [picknick, tisch, spielplatz, wuerfelspiel, perlen, bauecke, teich],
});

export default inhalt;

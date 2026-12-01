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
  return { faehigkeiten, fragen, orte, woerter, faehigkeit, frage, ort, ...baueWelt(welt, faehigkeit) };
}

// Nachschlagetabellen der Welt (docs/umsetzung.md 5.1):
//   welt, platz[id], vorhaben[id], schritt[id] (mit Rückverweis vorhaben: die ID des Vorhabens),
//   gewaender[faehigkeitId]: Menge der Gewänder, in denen die Fähigkeit vorkommt.
//   gewaenderJe[lernschritt]: Menge der Gewänder, in denen der Lernschritt (Fähigkeit im Zahlenraum, etwa
//     'Z5@3') von selbst kommt: ohne Folgefragen und ohne das geheime Baumhaus (D3, Paket 0d).
export function baueWelt(welt, faehigkeit = {}) {
  const platz = {};
  const vorhaben = {};
  const schritt = {};
  const gewaender = {};
  const gewaenderJe = {};
  for (const p of welt?.plaetze ?? []) platz[p.id] = p;
  for (const v of welt?.vorhaben ?? []) {
    vorhaben[v.id] = v;
    for (const s of v.schritte) {
      schritt[s.id] = { ...s, vorhaben: v.id };
      for (const name of s.fragen) {
        const id = name.split('·')[0];
        (gewaender[id] ??= new Set()).add(v.gewand);
        if (s.nurFolge || platz[v.platz]?.art === 'geheim') continue;
        const raeume = faehigkeit[id]?.zahlenraeume ?? [];
        const keys = raeume.length ? raeume.filter((r) => (s.raeume ?? v.raeume ?? []).includes(r)).map((r) => `${id}@${r}`) : [id];
        for (const k of keys) (gewaenderJe[k] ??= new Set()).add(v.gewand);
      }
    }
  }
  return { welt, platz, vorhaben, schritt, gewaender, gewaenderJe };
}

export const inhalt = baueInhalt({
  faehigkeiten,
  fragen,
  woerter,
  orte: [picknick, tisch, spielplatz, wuerfelspiel, perlen, bauecke, teich],
  welt,
});

export default inhalt;

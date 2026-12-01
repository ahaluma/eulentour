// Alle Vorhaben im Code (docs/umsetzung.md 5.2). GEBAUT nennt die Schritt-IDs, die es im Code gibt;
// js/weltwahl.js wählt nur Vorhaben, deren Schritte alle gebaut sind. baue(schrittId, ctx) baut einen Schritt.
import * as picknick from './picknick.js';

const DATEIEN = [picknick];

export const schritte = Object.assign({}, ...DATEIEN.map((d) => d.schritte));
export const szenen = Object.assign({}, ...DATEIEN.map((d) => d.vorhaben));
export const GEBAUT = new Set(Object.keys(schritte));

export function baue(schrittId, ctx) {
  const bau = schritte[schrittId];
  if (!bau) throw new Error(`Schritt ${schrittId} ist nicht gebaut.`);
  return bau(ctx);
}

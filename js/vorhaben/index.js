// Alle Vorhaben im Code (docs/umsetzung.md 5.2). GEBAUT nennt die Schritt-IDs, die es im Code gibt;
// js/weltwahl.js wählt nur Vorhaben, deren Schritte alle gebaut sind. baue(schrittId, ctx) baut einen Schritt.
import * as kreuzung from './kreuzung.js';
import * as picknick from './picknick.js';

const DATEIEN = [kreuzung, picknick];

export const schritte = Object.assign({}, ...DATEIEN.map((d) => d.schritte));
export const szenen = Object.assign({}, ...DATEIEN.map((d) => d.vorhaben));
export const GEBAUT = new Set(Object.keys(schritte));

export function baue(schrittId, ctx) {
  const bau = schritte[schrittId];
  if (!bau) throw new Error(`Schritt ${schrittId} ist nicht gebaut.`);
  return bau(ctx);
}

// Die Vorhaben, die ganz gebaut sind: eine Szene im Code und alle Schritte in GEBAUT (Paket 1d). Nur sie
// kann js/weltwahl.js wählen (ctx.gebaut).
export function gebauteVorhaben(inhalt) {
  return new Set(inhalt.welt.vorhaben.filter((v) => szenen[v.id] && v.schritte.every((s) => GEBAUT.has(s.id))).map((v) => v.id));
}

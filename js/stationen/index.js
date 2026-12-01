// Sammelt die Skripte aller Stationen (docs/neubau.md, Abschnitt 4). GEBAUT nennt die Vorhaben, die es im
// Neubau schon gibt. Jedes Vorhaben spielt im Rahmen seiner Station.
import picknick from './picknick/rahmen.js';
import P1 from './picknick/P1.js';

const SKRIPTE = { P1 };
const RAHMEN = { picknick };

export const GEBAUT = new Set(Object.keys(SKRIPTE));

export function skript(vorhabenId) {
  const s = SKRIPTE[vorhabenId];
  if (!s) throw new Error(`Für das Vorhaben gibt es noch kein Skript: ${vorhabenId}`);
  return s;
}

export function rahmenVon(platz) {
  const r = RAHMEN[platz];
  if (!r) throw new Error(`Für die Station gibt es noch keinen Rahmen: ${platz}`);
  return r;
}

export const alleSkripte = () => Object.values(SKRIPTE);
export const alleRahmen = () => Object.values(RAHMEN);

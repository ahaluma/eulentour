// Sammelt die Skripte aller Stationen (docs/neubau.md, Abschnitt 4). GEBAUT nennt die Vorhaben, die es im
// Neubau schon gibt. Jedes Vorhaben spielt im Rahmen seiner Station.
import picknick from './picknick/rahmen.js';
import P1 from './picknick/P1.js';
import P2a from './picknick/P2a.js';
import P2b from './picknick/P2b.js';
import P2c from './picknick/P2c.js';
import P2d from './picknick/P2d.js';

const SKRIPTE = { P1, P2a, P2b, P2c, P2d };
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

// Die Lage am Tisch der Picknickwiese und was die Eule dort mit Dingen tut. Rahmen und Skripte der Wiese
// teilen sich diese Hilfen. Die Lage ist die einzige Wahrheit über die Szene (docs/neubau.md, Abschnitt 5).
import { SPIELER } from '../../lernstand.js';

export const GESCHIRR = ['teller', 'becher', 'loeffel'];
export const VORRAT = 8; // so viel steht von jeder Sorte auf dem Tablett: für fünf am Tisch und einige mehr
export const KEKSE = 90; // die Dose ist tief: Sie wird in keinem Besuch leer

// Wer am Tisch sitzt, in der Reihenfolge, in der bedient wird: erst die Gäste, dann der Spieler, zuletzt
// die Eule selbst. Am Tisch sitzen nie mehr, als der Zahlenraum erlaubt.
export function richteEin(lage) {
  const gaeste = [...new Set(lage.gaeste)].slice(0, Math.max(1, (lage.raum ?? 5) - 2));
  Object.assign(lage, {
    gaeste, spaeter: null, da: [...gaeste, SPIELER, 'eule'],
    hat: Object.fromEntries([...gaeste, SPIELER, 'eule'].map((p) => [p, { teller: null, becher: null, loeffel: null, kekse: [] }])),
    traegt: [], vorrat: { teller: VORRAT, becher: VORRAT, loeffel: VORRAT, keks: KEKSE },
  });
  return lage;
}

export const gaesteDa = (lage) => lage.da.filter((p) => p !== SPIELER && p !== 'eule');
// Wem etwas fehlt, in der Reihenfolge, in der bedient wird.
export const ohne = (lage, art) => lage.da.filter((p) => !lage.hat[p][art]);
export const platz = (p) => `platz:${p}`;

// Die Eule steht am Tablett und nimmt n Dinge. Mehr als da ist, kann sie nicht nehmen.
export async function nimm(b, lage, art, n) {
  for (let i = 0; i < n && lage.vorrat[art] > 0; i += 1) {
    lage.traegt.push(await b.nimm('eule', art));
    lage.vorrat[art] -= 1;
  }
}

// Die Eule fliegt zu jedem, dem das Ding fehlt, und legt eines hin, solange sie welche trägt. Mit schaut
// sieht der Bediente kurz auf seinen Platz (nur in einer Stelle: In einer Zeile handelt nur eine Figur).
export async function verteile(b, lage, art, { schaut = false, ausser = [] } = {}) {
  for (const p of ohne(lage, art)) {
    if (!lage.traegt.length) break;
    if (ausser.includes(p)) continue;
    await b.fliegeZu('eule', platz(p));
    const d = lage.traegt.pop();
    await b.lege(d, platz(p));
    lage.hat[p][art] = d;
    if (schaut && p !== 'eule') await b.schaue(p, platz(p));
  }
}

// Was die Eule noch trägt, bringt sie zurück auf das Tablett.
export async function bringeZurueck(b, lage, art) {
  if (!lage.traegt.length) return;
  await b.fliegeZu('eule', `vorrat:${art}`);
  while (lage.traegt.length) {
    await b.lege(lage.traegt.pop(), `vorrat:${art}`);
    lage.vorrat[art] += 1;
  }
}

// Die Eule holt, was noch fehlt, und verteilt es. Was sie zu viel trägt, bringt sie zurück.
export async function holeRest(b, lage, art, wahl = {}) {
  const fehlt = ohne(lage, art).length - lage.traegt.length;
  if (fehlt > 0) {
    await b.fliegeZu('eule', `vorrat:${art}`);
    await nimm(b, lage, art, fehlt);
  }
  await verteile(b, lage, art, wahl);
  await bringeZurueck(b, lage, art);
}

// Wirft, wenn am Tisch etwas fehlt, doppelt liegt oder die Eule noch etwas trägt.
export function pruefeGedeckt(lage) {
  for (const p of lage.da) {
    for (const art of GESCHIRR) if (!lage.hat[p][art]) throw new Error(`Am Ende fehlt: ${art} bei ${p}`);
  }
  if (lage.traegt.length) throw new Error(`Die Eule trägt am Ende noch ${lage.traegt.length} Dinge.`);
}

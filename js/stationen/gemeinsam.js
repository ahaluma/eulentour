// Reine Hilfen für die Skripte aller Stationen: Karten bilden, Namen aufzählen, den Anlass ausfüllen.
// Diese Datei fasst weder DOM noch Bühne noch Lernstand an.
import { figurName, gross } from '../sprache.js';

// Drei Karten um die passende Zahl: meist eine weniger, die passende und eine mehr. Nie unter eins.
export function dreiKarten(n) {
  const start = Math.max(1, n - 1);
  return [start, start + 1, start + 2];
}

// „der Hase“, „der Hase und der Bär“, „der Hase, der Bär und der Igel“
export function aufzaehlung(figuren) {
  const namen = figuren.map((f) => figurName(f));
  if (namen.length <= 1) return namen[0] ?? '';
  return `${namen.slice(0, -1).join(', ')} und ${namen.at(-1)}`;
}

// Der Anlass eines Vorhabens aus inhalt/welt.js mit den Namen der Gäste, die da sind. Ist es einer, heißt
// es „hat“ statt „haben“, ist keiner da, „wir“.
export function anlassText(vorlage, gaeste) {
  let satz = vorlage ?? '';
  if (gaeste.length === 0) satz = satz.replace('{Gaeste} haben', 'Wir haben').replace('{Gast} hat', 'Heute ist');
  if (gaeste.length === 1) satz = satz.replace('{Gaeste} haben', '{Gast} hat');
  return satz.replace('{Gaeste}', gross(aufzaehlung(gaeste))).replace('{Gast}', gaeste.length ? gross(figurName(gaeste[0])) : '');
}

// Wörter und Satzbausteine. Immer dieselben Wörter für dasselbe (E5).
const ZAHL = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf',
  'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn', 'zwanzig'];

export function zahl(n) {
  return ZAHL[n];
}

// „drei Kekse“, aber „einen Keks“ (Wen-Fall) und „ein Keks“ (Wer-Fall).
export function kekse(n, fall = 'wen') {
  if (n === 1) return fall === 'wen' ? 'einen Keks' : 'ein Keks';
  return `${ZAHL[n]} Kekse`;
}

export function gross(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// Dasselbe für die Dinge am Tisch: „einen Teller“, „ein Teller“, „drei Teller“.
const DING = {
  keks: ['einen Keks', 'ein Keks', 'Kekse', 'jeden Keks'],
  stein: ['einen Stein', 'ein Stein', 'Steine', 'jeden Stein'],
  teller: ['einen Teller', 'ein Teller', 'Teller', 'jeden Teller'],
  becher: ['einen Becher', 'ein Becher', 'Becher', 'jeden Becher'],
  loeffel: ['einen Löffel', 'ein Löffel', 'Löffel', 'jeden Löffel'],
  kuchen: ['ein Stück Kuchen', 'ein Stück Kuchen', 'Stücke Kuchen', 'jedes Stück'],
};

export function menge(n, art, fall = 'wen') {
  if (n === 1) return DING[art][fall === 'wen' ? 0 : 1];
  return `${ZAHL[n]} ${DING[art][2]}`;
}

export const mehrere = (art) => DING[art][2];
export const jedes = (art) => DING[art][3];

// ---------- Neubau (docs/neubau.md, Abschnitt 9)

// Laute und Ausrufe, die die Sprachausgabe buchstabiert. Sie kommen in keinem Satz vor.
export const VERBOTENE_LAUTE = ['Mmh', 'Mhm', 'Hm', 'Hmm', 'Psst', 'Pst', 'Aha', 'Oh', 'Oha', 'Ah', 'Tja', 'Puh', 'Uff', 'Ui', 'Hui',
  'Hoppla', 'Ups', 'Juhu', 'Hurra', 'Na', 'Ach', 'Och', 'Huch', 'Wow', 'Ähm'];

const LAUT = new RegExp(`(?<![\\p{L}\\p{N}])(${VERBOTENE_LAUTE.join('|')})(?![\\p{L}\\p{N}])`, 'giu');

// Die verbotenen Laute in einem gesprochenen Satz, in der Schreibweise der Liste.
export function findeLaute(text) {
  return [...String(text).matchAll(LAUT)].map((m) => VERBOTENE_LAUTE.find((l) => l.toLowerCase() === m[1].toLowerCase()));
}

// Die Figuren des Neubaus im Wer-, Wen- und Wem-Fall, dazu das Fürwort.
const FIGUR = {
  eule: ['die Eule', 'die Eule', 'der Eule', 'sie'],
  dino: ['der Dino', 'den Dino', 'dem Dino', 'er'],
  hase: ['der Hase', 'den Hasen', 'dem Hasen', 'er'],
  baer: ['der Bär', 'den Bären', 'dem Bären', 'er'],
  igel: ['der Igel', 'den Igel', 'dem Igel', 'er'],
  fuchs: ['der Fuchs', 'den Fuchs', 'dem Fuchs', 'er'],
};
const FALL = { wer: 0, wen: 1, wem: 2, er: 3 };

export function figurName(figur, fall = 'wer') {
  if (!FIGUR[figur] || !(fall in FALL)) throw new Error(`Unbekannte Figur oder unbekannter Fall: ${figur}, ${fall}`);
  return FIGUR[figur][FALL[fall]];
}

// Der Name ohne Artikel für die Anrede: „Hase, räumst du die Becher weg?“
export const anrede = (figur) => gross(figurName(figur).split(' ')[1]);

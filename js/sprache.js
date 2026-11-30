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

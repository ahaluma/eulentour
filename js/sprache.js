// Wörter und Satzbausteine. Immer dieselben Wörter für dasselbe (E5).
const ZAHL = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf'];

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

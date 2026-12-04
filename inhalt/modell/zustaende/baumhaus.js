// Zustandsmodelle im Baumhaus: erst aufräumen, dann spielen.
import { ablauf, bis, mit } from './ablauf.js';

export default [
  // B1 erst aufräumen. Welt: Kugeln im Automaten.
  ablauf({
    vorhaben: 'B1',
    start: ({ kugeln }) => ({ kugeln }),
    proben: [{ kugeln: 3 }, { kugeln: 5 }, { kugeln: 8 }],
    zahlVon: (w) => w.kugeln,
  }),

  // B2 spielen und danach. Welt: Paare im Memory, Kugeln im Automaten.
  ablauf({
    vorhaben: 'B2',
    start: ({ paare, kugeln }) => ({ paare, kugeln }),
    proben: [{ paare: 3, kugeln: 3 }, { paare: 3, kugeln: 5 }, { paare: 6, kugeln: 8 }],
    zahlVon: (w) => w.kugeln,
    // Wer gewinnt, hat bei drei Paaren höchstens drei, bei sechs Paaren meist vier oder fünf.
    zahl: { 'B2.paare': (w) => (w.paare === 6 ? 5 : 3), 'B2.mehr': (w) => (w.paare === 6 ? 5 : 3) },
    wenn: { 'B2.geklaut': (w) => w.kugeln >= 2 },
    dann: { 'B2.geklaut': (w) => bis(1, Math.min(3, w.kugeln - 1)).map((k) => mit(w, { kugeln: w.kugeln - k })) },
  }),
];

// Zustandsmodell der Kreuzung (K1 „Wer kommt mit?“). Welt: wie viele Freunde da sind (das Kind und die Gäste).
import { ablauf, mit } from './ablauf.js';

export default [
  ablauf({
    vorhaben: 'K1',
    start: ({ gaeste }) => ({ freunde: gaeste + 1 }),
    proben: [{ gaeste: 1 }, { gaeste: 2 }, { gaeste: 3 }, { gaeste: 4 }],
    zahlVon: (w) => w.freunde,
    wenn: { 'K1.kommt': (w) => w.freunde < 5, 'K1.geht': (w) => w.freunde >= 3, 'K1.richtung': () => true },
    dann: { 'K1.kommt': (w) => mit(w, { freunde: w.freunde + 1 }), 'K1.geht': (w) => mit(w, { freunde: w.freunde - 1 }) },
    zahl: { 'K1.kommt': (w) => w.freunde + 1, 'K1.richtung': () => null },
  }),
];

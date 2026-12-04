// Zustandsmodell für Vorhaben, die an jeder Station vorkommen können (U1 „Krümel versteckt sich“).
import { ablauf, mit } from './ablauf.js';

export default [
  ablauf({
    vorhaben: 'U1',
    start: ({ gaeste }) => ({ gaeste, gefunden: false }),
    proben: [{ gaeste: 1 }, { gaeste: 3 }],
    lage: (w) => (w.gefunden ? 'gefunden' : 'versteckt'),
    dann: { 'U1.korb': (w) => mit(w, { gefunden: true }) },
  }),
];

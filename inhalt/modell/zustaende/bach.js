// Zustandsmodell am Bach (W1 „Brücke bauen“). Je Besuch ist ein Teil der Brücke kaputt: Boden, Geländer oder
// Treppe (abschnitt). Welt: wie viele Bretter die Lücke lang ist, wie lang das Muster im Geländer ist.
import { ablauf, mit } from './ablauf.js';

export default [
  ablauf({
    vorhaben: 'W1',
    start: ({ bretter, muster }) => ({ bretter, muster, luecke: true }),
    proben: [{ bretter: 6, muster: 2 }, { bretter: 9, muster: 3 }, { bretter: 14, muster: 2 }],
    lage: (w) => `${w.bretter > 10 ? 'lange' : 'kurze'} Brücke, ${w.muster} Farben${w.luecke ? '' : ', heil'}`,
    passt: (w, f) => (f.familie === 'M3' ? w.muster === 2 : f.familie === 'M5' ? w.muster === 3 : true),
    wenn: { 'W1.lang': (w) => w.bretter >= 11, 'W1.bretter': (w) => !w.luecke },
    dann: { 'W1.brett': (w) => mit(w, { luecke: false }), 'W1.weiter': (w) => mit(w, { luecke: false }) },
    zahl: { 'W1.lang': () => 20 },
  }),
];

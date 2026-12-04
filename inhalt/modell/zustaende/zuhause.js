// Zustandsmodelle zu Hause: Essen, Kinderzimmer aufräumen, Eier für den Kuchen.
import { ablauf, bis, mit } from './ablauf.js';

export default [
  // H1 Essen zu Hause. Welt: wer am Tisch sitzt (Eule, Kind, Gäste) und wie viele Stühle es gibt.
  ablauf({
    vorhaben: 'H1',
    start: ({ gaeste, stuehle }) => ({ leute: gaeste + 1, stuehle }),
    proben: [{ gaeste: 1, stuehle: 2 }, { gaeste: 2, stuehle: 3 }, { gaeste: 3, stuehle: 5 }, { gaeste: 4, stuehle: 4 }],
    zahlVon: (w) => w.leute,
    lage: (w) => `bis ${w.leute <= 3 ? 3 : 5}, ${w.stuehle >= w.leute ? 'genug Stühle' : 'zu wenig Stühle'}`,
    wenn: { 'H1.klingel': (w) => w.leute < 5, 'H1.sitzt': (w) => w.leute >= 2 },
    dann: { 'H1.klingel': (w) => mit(w, { leute: w.leute + 1 }) },
    zahl: { 'H1.klingel': (w) => w.leute + 1 },
  }),

  // H2 Kinderzimmer aufräumen. Welt ohne Zahlen: wo die Sachen liegen.
  ablauf({
    vorhaben: 'H2',
    start: ({ gaeste }) => ({ gast: gaeste > 0, aufgeraeumt: false }),
    proben: [{ gaeste: 0 }, { gaeste: 1 }],
    lage: (w) => (w.aufgeraeumt ? 'aufgeräumt' : 'unordentlich'),
    wenn: { 'H2.wo': (w) => w.gast, 'H2.stimmt': (w) => w.gast, 'H2.gesehen': (w) => w.gast },
    dann: { 'H2.kisten': (w) => mit(w, { aufgeraeumt: true }) },
  }),

  // H3 Eier für den Kuchen. Welt: Eier im Karton (ein voller Karton hat zehn) und in der Schüssel.
  ablauf({
    vorhaben: 'H3',
    start: ({ eier }) => ({ karton: eier, schuessel: 0 }),
    proben: [{ eier: 3 }, { eier: 5 }, { eier: 8 }, { eier: 10 }],
    zahlVon: () => 10,
    lage: (w) => `${w.karton} im Karton`.replace(/^\d+/, (n) => (n >= 6 ? 'viele' : 'wenige')),
    wenn: { 'H3.schuessel': (w) => w.karton >= 3, 'H3.zweiter': (w) => w.karton >= 10, 'H3.zehner': (w) => w.karton >= 5 },
    dann: { 'H3.schuessel': (w) => mit(w, { karton: w.karton - 2, schuessel: w.schuessel + 2 }) },
    zahl: { 'H3.zerlegen': (w) => w.karton, 'H3.zweiter': () => 20 },
  }),
];

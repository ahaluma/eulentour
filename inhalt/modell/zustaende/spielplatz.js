// Zustandsmodelle des Spielplatzes: Anstellen, Eisstand, Froschteich, Wippe und Sandkasten.
import { ablauf, bis, mit } from './ablauf.js';

export default [
  // S1 Anstellen an der Rutsche. Welt: wie viele Kinder in der Schlange stehen.
  ablauf({
    vorhaben: 'S1',
    start: ({ schlange }) => ({ schlange }),
    proben: [{ schlange: 2, gaeste: 0 }, { schlange: 3, gaeste: 1 }, { schlange: 5, gaeste: 2 }],
    zahlVon: (w) => w.schlange,
    wenn: { 'S1.kommen': (w) => w.schlange <= 4, 'S1.gehen': (w) => w.schlange >= 2, 'S1.anstellen': (w) => w.schlange >= 2 },
    dann: {
      'S1.kommen': (w) => [1, 2].filter((k) => w.schlange + k <= 5).map((k) => mit(w, { schlange: w.schlange + k })),
      'S1.gehen': (w) => mit(w, { schlange: w.schlange - 1 }),
    },
    zahl: { 'S1.kommen': (w) => Math.min(5, w.schlange + 1) },
  }),

  // S2 Eisstand. Welt: Länge der Schlange, Eiskugeln, wer mitkommt.
  ablauf({
    vorhaben: 'S2',
    start: ({ schlange, kugeln, gaeste }) => ({ schlange, kugeln, esser: gaeste + 2 }),
    proben: [{ schlange: 3, kugeln: 2, gaeste: 0 }, { schlange: 5, kugeln: 4, gaeste: 1 }, { schlange: 8, kugeln: 6, gaeste: 2 }],
    zahlVon: (w) => w.kugeln,
    lage: (w) => `${w.kugeln <= 3 ? 'wenige' : 'viele'} Kugeln`,
    wenn: { 'S2.mehr': (w) => w.kugeln >= 2 },
    zahl: { 'S2.waffel': (w) => w.esser, 'S2.wievielte': () => null },
  }),

  // S3 Froschteich. Welt: Seerosen mit Zahlen bis 10 oder 20, auf welcher Pip sitzt.
  ablauf({
    vorhaben: 'S3',
    start: ({ seerosen }) => ({ seerosen, pip: 1 }),
    proben: [{ seerosen: 10, gaeste: 0 }, { seerosen: 20, gaeste: 1 }],
    zahlVon: (w) => w.pip,
    lage: (w) => `bis ${w.seerosen}, Pip ${w.pip <= 5 ? 'vorn' : 'hinten'}`,
    wenn: {
      'S3.huepfen': (w) => w.pip + 3 <= 10, 'S3.zurueck': (w) => w.pip >= 4, 'S3.fehlen': (w) => w.pip <= 9,
      'S3.reihe': (w) => w.seerosen === 20, 'S3.rueckwaerts': (w) => w.seerosen === 20,
    },
    dann: {
      'S3.zaehlen': (w) => bis(3, 9).map((p) => mit(w, { pip: p })),
      'S3.huepfen': (w) => mit(w, { pip: w.pip + 3 }),
      'S3.zurueck': (w) => mit(w, { pip: w.pip - 3 }),
    },
    // Bei zehn Seerosen zählt Pip bis fünf mit, bei zwanzig bis zehn.
    zahl: { 'S3.zaehlen': (w) => (w.seerosen === 10 ? 5 : 10), 'S3.fehlen': (w) => (w.seerosen === 10 ? 5 : 10) },
  }),

  // S4 Wippe und Sandkasten. Welt ohne Zahlen: Vergleiche von Gewicht, Inhalt und Länge.
  ablauf({
    vorhaben: 'S4',
    start: ({ gaeste }) => ({ gaeste }),
    proben: [{ gaeste: 1 }, { gaeste: 3 }],
    lage: () => '',
  }),
];

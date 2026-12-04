// Zustandsmodelle am Teich: Enten füttern und über den Graben.
import { ablauf, mit } from './ablauf.js';

export default [
  // T1 Enten füttern. Welt: Enten auf dem Teich und Stücke Brot.
  ablauf({
    vorhaben: 'T1',
    start: ({ enten, brot }) => ({ enten, brot }),
    proben: [{ enten: 3, brot: 3 }, { enten: 4, brot: 3 }, { enten: 5, brot: 4 }, { enten: 8, brot: 8 }, { enten: 9, brot: 6 }, { enten: 15, brot: 10 }],
    zahlVon: (w) => w.enten,
    wenn: {
      'T1.landen': (w) => w.enten >= 2 && w.enten <= 9, 'T1.schilf': (w) => w.enten >= 2 && w.enten <= 10,
      'T1.zerlegen': (w) => w.enten >= 2 && w.enten <= 10, 'T1.buchten': (w) => w.brot >= 2,
      'T1.kueken': (w) => w.enten >= 3, 'T1.schar': (w) => w.enten >= 11,
    },
    dann: {
      'T1.landen': (w) => [-1, 1, 2].map((k) => mit(w, { enten: w.enten + k })),
      'T1.auseinander': (w) => w,
    },
    zahl: { 'T1.schar': () => 20, 'T1.fehlt': (w) => w.enten },
  }),

  // T2 Über den Graben. Welt: wie viele Stöcke daliegen.
  ablauf({
    vorhaben: 'T2',
    start: ({ stoecke }) => ({ stoecke }),
    proben: [{ stoecke: 2, gaeste: 0 }, { stoecke: 4, gaeste: 1 }],
    lage: (w) => `${w.stoecke} Stöcke`,
    wenn: { 'T2.ordnen': (w) => w.stoecke >= 3 },
  }),
];

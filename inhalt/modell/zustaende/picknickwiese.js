// Zustandsmodelle der Picknickwiese außer dem Picknick selbst (picknick.js): Saft, Schmuck, Äpfel.
import { ablauf, bis, mit } from './ablauf.js';

export default [
  // P3 Saft einschenken. Welt: in welchen Bechern der Saft ist und ob er schon umgeschüttet wurde.
  ablauf({
    vorhaben: 'P3',
    start: ({ becher }) => ({ becher, umgeschuettet: false }),
    proben: [{ becher: 'gleich', gaeste: 1 }, { becher: 'schmal und breit', gaeste: 2 }],
    lage: (w) => `${w.becher}${w.umgeschuettet ? ', umgeschüttet' : ''}`,
    wenn: { 'P3.umschuetten': (w) => w.becher === 'schmal und breit', 'P3.weniger': (w) => w.umgeschuettet },
    dann: { 'P3.umschuetten': (w) => mit(w, { umgeschuettet: true }) },
  }),

  // P5 Schmuck fürs Fest. Welt: wie lang das Muster der Girlande ist (zwei oder drei Farben) und wie weit sie ist.
  ablauf({
    vorhaben: 'P5',
    start: ({ muster }) => ({ muster, kette: 'plan' }),
    proben: [{ muster: 2, gaeste: 1 }, { muster: 3, gaeste: 2 }],
    lage: (w) => `${w.muster} Farben, ${w.kette}`,
    passt: (w, f) => (f.familie === 'M3' ? w.muster === 2 : f.familie === 'M5' ? w.muster === 3 : true),
    dann: {
      'P5.nachlegen': (w) => mit(w, { kette: 'angefangen' }),
      'P5.fortsetzen': (w) => mit(w, { kette: 'lang' }),
      'P5.blaetter': (w) => mit(w, { kette: 'mit Blättern' }),
    },
  }),

  // P6 Äpfel pflücken. Welt: Äpfel in der Kiste (eine volle Kiste hat zehn), Äpfel am Baum.
  ablauf({
    vorhaben: 'P6',
    start: ({ aepfel, gaeste }) => ({ kiste: 0, baum: aepfel, gaeste }),
    proben: [{ aepfel: 10, gaeste: 0 }, { aepfel: 14, gaeste: 2 }, { aepfel: 20, gaeste: 1 }],
    zahlVon: () => 10,
    lage: (w) => (w.kiste === 10 ? 'Kiste voll' : w.kiste ? 'Kiste halb' : 'Kiste leer'),
    wenn: {
      'P6.drin': (w) => w.kiste >= 5, 'P6.voll': (w) => w.kiste >= 5 && w.kiste < 10, 'P6.faellt': (w) => w.kiste < 10,
      'P6.wurm': (w) => w.kiste >= 1, 'P6.deckel': (w) => w.baum - w.kiste >= 3, 'P6.zweite': (w) => w.baum >= 20,
      'P6.verteilen': (w) => w.gaeste >= 1,
    },
    dann: {
      'P6.pfluecken': (w) => bis(5, 9).map((k) => mit(w, { kiste: k })),
      'P6.faellt': (w) => mit(w, { kiste: w.kiste + 1 }),
      'P6.wurm': (w) => mit(w, { kiste: w.kiste - 1 }),
      'P6.deckel': (w) => mit(w, { kiste: 10 }),
    },
    zahl: { 'P6.zweite': () => 20 },
  }),
];

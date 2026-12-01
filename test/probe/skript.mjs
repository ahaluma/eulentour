// Ein Probeskript nur für Tests (docs/neubau.md, Paket Q2): ein Rahmen mit Ankunft, Mitte und Abschied
// und ein Skript mit drei Zeilen und einer Stelle. Es geht um Teller: Jeder Gast braucht einen.
// lage.spur merkt, welche Zweige liefen. schritt wählt, zu welchem Schritt des Inhalts die Stelle gehört.

export const saetzeRahmen = {
  'probe.hallo': ['Hallo, {name}.', 'Schön, dass du da bist, {name}.'],
  'probe.kurz': ['Ich decke schnell den Tisch.'],
  'probe.tschuess': ['Bis bald, {name}.'],
};

export const saetzeSkript = {
  'probe.hunger': ['{Gast} hat Hunger.'],
  'probe.holen.An': ['Wie viele Teller brauchen wir?', 'Wie viele Teller hole ich?', 'Sag mir, wie viele Teller wir brauchen.'],
  'probe.holen.Vo': ['Wie viele Teller sind es gleich?', 'Gleich decken wir. Wie viele Teller?'],
  'probe.holen.Pr': ['Hat jeder einen Teller?', 'Schau genau hin. Hat jeder einen Teller?'],
  'probe.holen': ['Deck du den Tisch.', 'Du darfst decken.'],
  'probe.fehlen': ['Wie viele Teller fehlen noch?', 'Wie viele hole ich noch?'],
  'probe.ichHole': ['Ich hole {n} Teller.'],
  'probe.vor': ['Für zwei brauche ich zwei Teller.'],
  'probe.ichZaehle': ['Ich zähle mal.'],
  'probe.keiner': ['Ich habe keinen Teller.'],
  'probe.jeder': ['Jeder hat einen Teller.'],
  'probe.danke': ['Danke.'],
};

export const rahmen = {
  platz: 'probe',
  saetze: saetzeRahmen,
  anfang(lage) {
    Object.assign(lage, { teller: 0, spur: [] });
  },
  async aufbau(b, lage) {
    await b.zeigeStation({ id: 'probe' });
    await b.setzeFigur('eule', 'eule');
    await b.setzeFigur('dino', 'spieler');
    for (const [i, g] of lage.gaeste.entries()) await b.setzeFigur(g, i);
    await b.stelleVorrat('teller', 8);
  },
  teile: [
    { id: 'ankunft', zeilen: [
      { nr: 1, wer: 'eule', tu: (b) => b.geste('eule', 'winken'), sagt: 'probe.hallo', reaktion: (b) => b.geste('dino', 'winken') },
    ] },
    { id: 'mitte', zeilen: [
      {
        nr: 1, wer: 'eule', tu: (b) => b.fliegeZu('eule', 'an:vorrat:teller'), sagt: 'probe.kurz',
        reaktion: (b) => b.schaue('dino', 'eule'), danach: (lage) => { lage.teller = lage.gaeste.length; },
      },
    ] },
    { id: 'abschied', zeilen: [
      { nr: 1, wer: 'eule', sagt: 'probe.tschuess', reaktion: (b) => b.geste('dino', 'winken') },
    ] },
  ],
  ende(lage) {
    if (lage.teller !== lage.gaeste.length) throw new Error(`Am Ende liegen ${lage.teller} Teller für ${lage.gaeste.length} Gäste.`);
  },
};

// Die Stelle: Karten bei An und Vo, Daumen bei Pr, Tippen bei einer freien Handlung.
function stelle(schritt, { frei = false } = {}) {
  const spur = (lage, zweig) => lage.spur.push(zweig);
  return {
    nr: 2, stelle: schritt, kannGast: true, ...(frei ? { frei: true } : {}),
    frage(ctx, lage) {
      const n = ctx.vormachen ? 2 : lage.gaeste.length;
      if (frei) return { antwortart: 'tippen', ziele: lage.gaeste.map((g) => `platz:${g}`), n, ctx };
      if (ctx.perspektive === 'Pr') return { antwortart: 'daumen', richtig: !ctx.fehlerDerEule, n, ctx };
      return { antwortart: 'karten', karten: [n - 1, n, n + 1], richtig: n, n, ctx, mit: { n } };
    },
    davor: async (b, lage, f) => {
      await b.fliegeZu('eule', 'an:vorrat:teller');
      // Beim Prüfen hat schon jemand gedeckt: die Eule oder ein Gast, mit oder ohne Fehler.
      if (f.antwortart === 'daumen') {
        lage.teller = f.richtig ? f.n : f.n - 1;
        lage.gedeckt = f.ctx.behauptet;
      }
    },
    bitte: 'probe.holen',
    eule: async (b, lage, f) => { await b.sag('probe.ichHole', { n: f.n }); lage.teller = f.n; spur(lage, 'eule'); },
    vormachen: async (b, lage) => { await b.sag('probe.vor'); spur(lage, 'vormachen'); },
    gast: async (b, lage, f, gast, wahl) => { await b.gastSagt(gast, null, `zahl:${wahl}`); spur(lage, `gast:${gast}`); },
    a: async (b, lage, f, wahl, mehr) => { lage.teller = f.n; spur(lage, mehr?.zweiter ? 'a2' : 'a'); },
    b: async (b, lage, f, wahl) => {
      if (f.antwortart === 'karten') lage.teller = wahl;
      if (lage.teller < f.n) await b.gastSagt(lage.gaeste.at(-1), 'probe.keiner');
      spur(lage, 'b');
    },
    c: async (b, lage, f) => { await b.zaehleLaut(lage.gaeste.map((g) => `platz:${g}`)); lage.teller = f.n; spur(lage, 'c'); },
    d: async (b, lage, f) => { await b.sag('probe.ichZaehle'); lage.teller = f.n; spur(lage, 'd'); },
    e: async (b, lage, f, was) => { await b.schaue(was.figur ?? 'eule', 'dino'); spur(lage, 'e'); },
    mitFolge: (lage, f) => lage.teller < f.n,
    danach: (lage, f, ergebnis) => { lage.ergebnis = ergebnis; },
  };
}

// Die Folgefrage: Wie viele fehlen noch?
const fehlen = {
  frage(ctx, lage) {
    const fehlt = lage.gaeste.length - lage.teller;
    return { antwortart: 'karten', karten: [fehlt, fehlt + 1, fehlt + 2], richtig: fehlt, n: lage.gaeste.length };
  },
  bitte: 'probe.fehlen',
  a: async (b, lage, f) => { lage.teller = f.n; lage.spur.push('folge:a'); },
  b: async (b, lage) => { lage.spur.push('folge:b'); },
  c: async (b, lage, f) => { lage.teller = f.n; lage.spur.push('folge:c'); },
  d: async (b, lage, f) => { lage.teller = f.n; lage.spur.push('folge:d'); },
  e: async (b, lage) => { lage.spur.push('folge:e'); },
};

export function baueProbe({ schritt = 'P1.holen', frei = false, mitFolge = false } = {}) {
  return {
    id: 'Probe',
    ersetzt: ['mitte'],
    saetze: saetzeSkript,
    lagen: {
      mitte: [
        {
          nr: 1, wer: 'eule', tu: (b) => b.schaue('eule', 'dino'), sagt: 'probe.hunger', mit: (lage) => ({ gast: lage.gaeste[0] }),
          reaktion: (b, lage) => b.geste(lage.gaeste[0], 'nicken'),
        },
        stelle(schritt, { frei }),
        { nr: 3, wer: 'eule', tu: (b) => b.geste('eule', 'nicken'), sagt: 'probe.jeder', reaktion: (b) => b.schaue('dino', 'eule') },
        {
          nr: 4, wer: (lage) => lage.gaeste[0], sagt: 'probe.danke',
          reaktion: async (b) => { await b.geste('eule', 'nicken'); },
          danach: (lage) => { lage.gedankt = true; },
        },
      ],
    },
    ...(mitFolge ? { folgen: { 'P1.fehlen': fehlen } } : {}),
    ende(lage) {
      if (!lage.gedankt) throw new Error('Niemand hat gedankt.');
    },
  };
}

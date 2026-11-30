// Geschichten aus Bausteinen (UX 10): Aus wenigen Teilen entsteht bei jedem Besuch ein anderer Anlass.
// Eine Geschichte hat drei Bausteine: wer kommt (Gast), warum (Grund) und wie es ausgeht (Schluss).
// Am Picknick: 5 Gäste × 5 Gründe × 2 Schlüsse = 50 Geschichten. Neue Bausteine sind je eine Zeile.

// Gast: Name mit Artikel und das Fürwort dazu. Der Gast ist nie die Figur des Kindes.
export const GAESTE = {
  baer: ['der Bär', 'er'],
  hase: ['der Hase', 'er'],
  einhorn: ['das Einhorn', 'es'],
  dino: ['der Dino', 'er'],
  katze: ['die Katze', 'sie'],
  roboter: ['der Roboter', 'er'],
};

// Grund: was die Eule über den Gast sagt, was er dabei hat (Bild) und zwei mögliche Schlüsse.
export const GRUENDE = {
  hunger: { satz: 'hat großen Hunger', ding: null, schluss: ['Jetzt essen wir Kekse.', 'Guten Appetit!'] },
  geburtstag: { satz: 'hat heute Geburtstag', ding: 'geschenk', schluss: ['Alles Gute zum Geburtstag!', 'Wir feiern mit Keksen.'] },
  wandern: { satz: 'war lange wandern', ding: 'rucksack', schluss: ['Jetzt ruhen wir uns aus.', 'Kekse machen wieder stark.'] },
  ball: { satz: 'bringt einen Ball mit', ding: 'ball', schluss: ['Erst essen wir, dann spielen wir Ball.', 'Nach den Keksen spielen wir.'] },
  blumen: { satz: 'bringt Blumen mit', ding: 'blumen', schluss: ['Danke für die Blumen!', 'Die Blumen sind schön.'] },
};

const gross = (text) => text[0].toUpperCase() + text.slice(1);

// Wählt eine Geschichte. Gast und Grund sind andere als beim letzten Mal, damit es neu klingt.
// figurId: die Figur des Kindes; letzte: die Geschichte vom letzten Besuch (oder nichts).
export function waehleGeschichte({ figurId, letzte = null, zufall = Math.random }) {
  const aus = (liste) => liste[Math.floor(zufall() * liste.length)];
  const gast = aus(Object.keys(GAESTE).filter((g) => g !== figurId && g !== letzte?.gast));
  const grund = aus(Object.keys(GRUENDE).filter((g) => g !== letzte?.grund));
  return { gast, grund, schluss: Math.floor(zufall() * GRUENDE[grund].schluss.length) };
}

// Die Sätze einer Geschichte. lang: beim ersten Besuch; kurz: bei jedem weiteren; ende: wenn der Gast da ist.
export function erzaehle({ gast, grund, schluss }) {
  const [name, fuerwort] = GAESTE[gast];
  const warum = `${gross(fuerwort)} ${GRUENDE[grund].satz}.`;
  return {
    lang: `Wir machen ein Picknick! Gleich kommt ${name}. ${warum} Hilfst du mir?`,
    kurz: `Gleich kommt ${name}. ${warum}`,
    ende: `${gross(name)} ist da! ${GRUENDE[grund].schluss[schluss]}`,
    ding: GRUENDE[grund].ding,
  };
}

// Wie viele verschiedene Geschichten ein Kind hören kann.
export const anzahlGeschichten = () => (Object.keys(GAESTE).length - 1) * Object.values(GRUENDE).reduce((n, g) => n + g.schluss.length, 0);

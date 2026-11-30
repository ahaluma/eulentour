// Geschichten aus Bausteinen (UX 10): Aus wenigen Teilen entsteht bei jedem Besuch ein anderer Anlass.
// Eine Geschichte hat drei Bausteine: wer kommt (Gast), warum (Grund) und wie es ausgeht (Schluss).
// Am Picknick: 5 Gäste × 6 Gründe × 2 Schlüsse = 60 Geschichten. Neue Bausteine sind je eine Zeile.
//
// Dahinter steckt ein Muster, das ein Kind mit der Zeit entdecken kann, aber nicht sofort (Muster sind
// selbst Mathe, M3 bis M7): Die Gäste kommen in einer festen Reihenfolge, die sich nach 5 Besuchen
// wiederholt. Die Gründe kommen in einer eigenen festen Reihenfolge, die sich nach 6 Besuchen wiederholt.
// Weil 5 und 6 keinen gemeinsamen Teiler haben, kommt dasselbe Paar erst nach 30 Besuchen wieder.
// Wer nur auf den Gast achtet, findet das Muster nach etwa zehn Besuchen; beide zusammen sind schwer.
// Die Reihenfolgen sind für jedes Kind anders gemischt. Schluss und Satzform sind Zufall.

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
  geburtstag: { satz: 'hat Geburtstag', ding: 'geschenk', schluss: ['Alles Gute zum Geburtstag!', 'Wir feiern mit Keksen.'] },
  wandern: { satz: 'war lange wandern', ding: 'rucksack', schluss: ['Jetzt ruhen wir uns aus.', 'Kekse machen wieder stark.'] },
  ball: { satz: 'bringt einen Ball mit', ding: 'ball', schluss: ['Erst essen wir, dann spielen wir Ball.', 'Nach den Keksen spielen wir.'] },
  blumen: { satz: 'bringt Blumen mit', ding: 'blumen', schluss: ['Danke für die Blumen!', 'Die Blumen sind schön.'] },
  drachen: { satz: 'bringt einen Drachen mit', ding: 'drachen', schluss: ['Nach dem Essen fliegt der Drachen.', 'Der Drachen ist schön bunt.'] },
};

const gross = (text) => text[0].toUpperCase() + text.slice(1);

const mische = (liste, zufall) => {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const k = Math.floor(zufall() * (i + 1));
    [a[i], a[k]] = [a[k], a[i]];
  }
  return a;
};

// Zwei Anfänge für denselben Inhalt, damit der Satzbau das Muster nicht verrät.
const KOMMT = [(name) => `Gleich kommt ${name}.`, (name) => `Heute besucht uns ${name}.`];

// Wählt die Geschichte für den nächsten Besuch. figurId: die Figur des Kindes; letzte: die Geschichte vom
// letzten Besuch (oder nichts). Die beiden Reihenfolgen werden beim ersten Mal gemischt und dann behalten.
export function waehleGeschichte({ figurId, letzte = null, zufall = Math.random }) {
  const gaeste = Object.keys(GAESTE).filter((g) => g !== figurId);
  const gruende = Object.keys(GRUENDE);
  const passt = (folge, alle) => Array.isArray(folge) && folge.length === alle.length && alle.every((x) => folge.includes(x));
  const weiter = letzte && passt(letzte.gastFolge, gaeste) && passt(letzte.grundFolge, gruende);
  const gastFolge = weiter ? letzte.gastFolge : mische(gaeste, zufall);
  const grundFolge = weiter ? letzte.grundFolge : mische(gruende, zufall);
  const nr = weiter ? letzte.nr + 1 : 0;
  const grund = grundFolge[nr % grundFolge.length];
  return {
    nr, gastFolge, grundFolge,
    gast: gastFolge[nr % gastFolge.length], grund,
    schluss: Math.floor(zufall() * GRUENDE[grund].schluss.length),
    form: Math.floor(zufall() * KOMMT.length),
  };
}

// Die Sätze einer Geschichte. lang: beim ersten Besuch; kurz: bei jedem weiteren; ende: wenn der Gast da ist.
export function erzaehle({ gast, grund, schluss, form = 0 }) {
  const [name, fuerwort] = GAESTE[gast];
  const kommt = KOMMT[form](name);
  const warum = `${gross(fuerwort)} ${GRUENDE[grund].satz}.`;
  return {
    lang: `Wir machen ein Picknick! ${kommt} ${warum} Hilfst du mir?`,
    kurz: `${kommt} ${warum}`,
    ende: `${gross(name)} ist da! ${GRUENDE[grund].schluss[schluss]}`,
    ding: GRUENDE[grund].ding,
  };
}

// Ab diesem Besuch (gezählt ab 0) darf das Kind manchmal raten, wer kommt: Dann war jeder Gast schon einmal da.
export const RATEN_AB = 5;

// Drei Gäste zur Wahl: der richtige und zwei andere aus der Reihenfolge des Kindes, gemischt.
export function rateGaeste(g, zufall = Math.random) {
  const andere = mische(g.gastFolge.filter((x) => x !== g.gast), zufall).slice(0, 2);
  const gaeste = mische([g.gast, ...andere], zufall);
  return { gaeste, richtig: gaeste.indexOf(g.gast) };
}

// Wie viele verschiedene Geschichten ein Kind hören kann.
export const anzahlGeschichten = () => (Object.keys(GAESTE).length - 1) * Object.values(GRUENDE).reduce((n, g) => n + g.schluss.length, 0);

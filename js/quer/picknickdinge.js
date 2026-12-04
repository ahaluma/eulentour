// Die Dinge des Picknicks nach dem freigegebenen Verlauf (docs/architektur.md) als SVG-Text.
// Ein Platz auf Teller und Tablett ist 60 Einheiten breit (Q in js/quer/kulissen/picknick.js). Der Nullpunkt
// jedes Dings ist seine Mitte, beim Becher und bei der Flasche der Boden. Diese Datei fasst das DOM nicht an.
const Q = 60;
const RUCKSACK = ['#e0563f', '#3d8bd3', '#3fae4a', '#9b59d0'];

// Die Farben des Tabletts beim Picknick. Jedes Tablett und jeder Eierkarton im Spiel sieht so aus (Brotbrett am
// Teich, Eierkarton beim Backen), damit das Kind überall dasselbe Feld mit Plätzen wiedererkennt.
export const TABLETT = { rand: '#2f7f78', hell: '#cdeee6', dunkel: '#5fb3a6' };

// Ein Feld mit Plätzen: spalten mal reihen Quadrate der Seite q, jedes mit einem Platzhalter.
export function feld(spalten, reihen, rand = TABLETT.rand, hell = TABLETT.hell, dunkel = TABLETT.dunkel, q = Q) {
  const b = spalten * q, h = reihen * q, ecke = Math.round(q * 0.24);
  let plaetze = '';
  for (let i = 0; i < spalten * reihen; i += 1) {
    plaetze += `<circle cx="${-b / 2 + ((i % spalten) + 0.5) * q}" cy="${-h / 2 + (Math.floor(i / spalten) + 0.5) * q}" r="${q * 0.4}" fill="${dunkel}" opacity=".35"/>`;
  }
  return `<rect x="${-b / 2}" y="${-h / 2 + 5}" width="${b}" height="${h}" rx="${ecke}" fill="#0002"/><rect x="${-b / 2 + 2}" y="${-h / 2 + 2}" width="${b - 4}" height="${h - 4}" rx="${ecke}" fill="${hell}" stroke="${rand}" stroke-width="4"/>${plaetze}`;
}

const BECHER_SAFT = '<path d="M-12.5 -30 H12.5 L11 -1 H-11Z" fill="#f6c453" opacity=".9"/><ellipse cx="0" cy="-30" rx="12.5" ry="4" fill="#ffd97a"/>';

// Halbe Breite und Höhe der Decke je Form.
export const DECKE = { breit: [525, 192], hoch: [373.5, 231] };
// knick: Diese Ecke ist noch umgeschlagen (0 unten rechts, 1 oben links). Ohne Angabe liegt die Decke glatt.
function deckeBild(b, h, knick = null) {
  const karo = `<rect x="${-b}" y="${-h}" width="${2 * b}" height="${2 * h}" rx="18" fill="url(#karo)"/><rect x="${-b}" y="${-h}" width="${2 * b}" height="${2 * h}" rx="18" fill="none" stroke="#8f2a22" stroke-width="5"/>`;
  if (knick == null) return karo;
  const v = knick ? -1 : 1, x = v * b, y = v * h, e = 90;
  return `${karo}<path d="M${x + v * 7} ${y + v * 9} H${x - v * (e + 3)} L${x + v * 7} ${y - v * (e + 3)}Z" fill="#6cba55"/><path d="M${x} ${y - v * e} L${x - v * e} ${y} L${x - v * e} ${y - v * e}Z" fill="#f3d9d5" stroke="#8f2a22" stroke-width="5" stroke-linejoin="round"/>`;
}

export const BILD = {
  // Rechteckiger Teller mit zehn Plätzen, zwei Reihen zu fünf.
  teller10: () => feld(5, 2, '#b9ab95', '#fffdf8', '#d9cfbf'),
  // Tablett mit zwanzig Plätzen, vier Reihen zu fünf.
  tablett20: () => feld(5, 4),
  traube: () => '<path d="M0 -12 q3 -6 8 -6" fill="none" stroke="#5a7a2a" stroke-width="2.4" stroke-linecap="round"/><circle r="12.5" fill="#7b4fb5"/><circle r="12.5" fill="none" stroke="#5a3690" stroke-width="2"/><circle cx="-4" cy="-4" r="3.6" fill="#fff" opacity=".55"/>',
  rucksack: (i = 0) => {
    const f = RUCKSACK[i % RUCKSACK.length];
    return `<ellipse cx="0" cy="25" rx="24" ry="5" fill="#0002"/><path d="M-10 -22 q10 -14 20 0" fill="none" stroke="#5a3a22" stroke-width="4" stroke-linecap="round"/><rect x="-20" y="-22" width="40" height="46" rx="12" fill="${f}" stroke="#2b1a10" stroke-opacity=".35" stroke-width="2"/><rect x="-13" y="2" width="26" height="16" rx="5" fill="#fff" opacity=".35"/><path d="M-20 -8 H20" stroke="#2b1a10" stroke-opacity=".3" stroke-width="3"/>`;
  },
  korb: () => '<ellipse cx="0" cy="22" rx="32" ry="5" fill="#0002"/><path d="M-22 -8 q22 -36 44 0" fill="none" stroke="#8b5a2b" stroke-width="5" stroke-linecap="round"/><path d="M-30 -8 H30 L24 22 H-24Z" fill="#d9a05b" stroke="#8b5a2b" stroke-width="3" stroke-linejoin="round"/><path d="M-27 2 H27 M-25 12 H25 M-12 -8 L-10 22 M12 -8 L10 22 M0 -8 V22" stroke="#8b5a2b" stroke-width="2.4" opacity=".7"/>',
  dose2: () => '<ellipse cx="0" cy="20" rx="28" ry="5" fill="#0002"/><rect x="-25" y="-10" width="50" height="30" rx="6" fill="#2f7fd0"/><g fill="#fff" opacity=".9"><circle cx="-12" cy="6" r="3"/><circle cx="0" cy="9" r="3"/><circle cx="12" cy="6" r="3"/></g><ellipse cx="0" cy="-10" rx="27" ry="8" fill="#5aa3e8" stroke="#2f7fd0" stroke-width="3"/><ellipse cx="0" cy="-13" rx="8" ry="3" fill="#2f7fd0"/>',
  dose2auf: () => '<ellipse cx="0" cy="20" rx="28" ry="5" fill="#0002"/><g transform="translate(-30 12) rotate(-16)"><ellipse rx="24" ry="7" fill="#5aa3e8" stroke="#2f7fd0" stroke-width="3"/></g><rect x="-25" y="-10" width="50" height="30" rx="6" fill="#2f7fd0"/><g fill="#fff" opacity=".9"><circle cx="-12" cy="6" r="3"/><circle cx="0" cy="9" r="3"/><circle cx="12" cy="6" r="3"/></g><ellipse cx="0" cy="-10" rx="25" ry="7" fill="#1c4f86"/>',
  flasche: () => '<path d="M-9 0 V-30 Q-9 -38 -4 -42 V-52 H4 V-42 Q9 -38 9 -30 V0Z" fill="#f6c453" opacity=".95" stroke="#c99a1e" stroke-width="2"/><rect x="-5" y="-57" width="10" height="6" rx="2" fill="#e0413a"/><rect x="-9" y="-26" width="18" height="13" fill="#fff"/><circle cx="0" cy="-19.5" r="4" fill="#e0413a"/>',
  tuch: () => '<g transform="rotate(-6)"><rect x="-17" y="-17" width="34" height="34" rx="3" fill="#fffdf8" stroke="#d9cbb3" stroke-width="2.4"/><path d="M-17 -6 H17 M-17 6 H17" stroke="#9ecbe8" stroke-width="3" opacity=".8"/></g>',
  knuell: () => '<path d="M-14 2 L-10 -10 L-2 -14 L8 -11 L14 -3 L12 8 L3 13 L-8 11Z" fill="#fffdf8" stroke="#cdbfa6" stroke-width="2.4" stroke-linejoin="round"/><path d="M-8 -4 L0 0 L-3 8 M2 -9 L5 -1 L11 2" fill="none" stroke="#cdbfa6" stroke-width="2"/>',
  rolle: () => '<ellipse cx="0" cy="14" rx="40" ry="5" fill="#0002"/><rect x="-38" y="-13" width="76" height="26" rx="13" fill="url(#karo)" stroke="#8f2a22" stroke-width="3"/><ellipse cx="34" cy="0" rx="6" ry="11" fill="#fff" opacity=".35"/><path d="M-12 -13 V13 M12 -13 V13" stroke="#5a3a22" stroke-width="3"/>',
  // Die Decke gibt es in zwei Größen, passend zu den zwei Formen der Picknickstelle (js/quer/kulissen/picknick.js).
  decke: () => deckeBild(...DECKE.breit), deckeknick: (i = 0) => deckeBild(...DECKE.breit, i),
  deckehoch: () => deckeBild(...DECKE.hoch), deckehochknick: (i = 0) => deckeBild(...DECKE.hoch, i),
};
// Der Saft im vollen Becher. js/quer/dinge.js legt ihn über das Bild des Bechers.
export const SAFT = BECHER_SAFT;

// Halbe Breite und Höhe, für Ringe und Tippflächen.
export const MASS = {
  teller10: [150, 60], tablett20: [150, 120], traube: [16, 16], rucksack: [24, 28], korb: [34, 26], dose2: [30, 24], dose2auf: [30, 24],
  flasche: [12, 30], tuch: [20, 20], knuell: [18, 18], rolle: [42, 16], decke: DECKE.breit, deckeknick: DECKE.breit, deckehoch: DECKE.hoch, deckehochknick: DECKE.hoch, bechervoll: [20, 26],
};

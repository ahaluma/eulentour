// Die Dinge im Zuhause (docs/zuhause-verlauf.md) als SVG-Text. Der Nullpunkt jedes Bildes ist seine Mitte.
// Ein Feld der Szene ist 60 breit. Diese Datei fasst das DOM nicht an.

const ei = '<ellipse cx="0" cy="5" rx="11" ry="4" fill="#0002"/><path d="M0 -14 Q11 -13 11 1 Q11 12 0 12 Q-11 12 -11 1 Q-11 -13 0 -14Z" fill="#fbf1dc" stroke="#c9a877" stroke-width="2.5"/><path d="M-5 -6 q3 -5 7 -4" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>';
const klein = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="6.5" fill="#fbf1dc" stroke="#c9a877" stroke-width="1.5"/>`;

// Die Rezeptkarte: i Eier. Bis 10 sind sie gemalt, in Reihen zu fünf; ab 20 steht nur die Ziffer (i − 20).
const rezept = (i) => {
  const n = i >= 20 ? i - 20 : i;
  let eier = '';
  if (i < 20) for (let j = 0; j < n; j += 1) eier += klein(-24 + (j % 5) * 12, 16 + Math.floor(j / 5) * 15);
  return `<path d="M-40 -52 H40 V48 H-40Z" fill="#fffaf0" stroke="#c9b48a" stroke-width="3" stroke-linejoin="round"/><path d="M-30 52 L-40 48 H40 L30 52Z" fill="#c9b48a"/>
    <text x="0" y="${i < 20 ? -8 : 14}" text-anchor="middle" font-size="${i < 20 ? 44 : 60}" font-weight="800" fill="#2b1a10" style="font-family:inherit">${n}</text>${eier}`;
};

// Die Schüssel: 0 leer, 1 mit Eiern, 2 mit glattem Teig.
const schuessel = (i) => `<ellipse cx="0" cy="26" rx="44" ry="7" fill="#0002"/><path d="M-52 -14 H52 Q48 28 0 28 Q-48 28 -52 -14Z" fill="#7fb6e6" stroke="#3d7fb8" stroke-width="3" stroke-linejoin="round"/>
  <ellipse cx="0" cy="-14" rx="52" ry="12" fill="${['#eaf4fb', '#fff3c4', '#f6dc8a'][i % 3]}" stroke="#3d7fb8" stroke-width="3"/>${i % 3 === 1 ? '<circle cx="-14" cy="-13" r="7" fill="#f2b23a"/><circle cx="10" cy="-15" r="7" fill="#f2b23a"/>' : ''}`;

// Die Kuchenform: 0 leer, 1 mit Teig, 2 gebacken (der Kuchen ist aufgegangen).
const backform = (i) => `<ellipse cx="0" cy="20" rx="52" ry="7" fill="#0002"/>${i === 2 ? '<path d="M-48 -8 Q-40 -44 0 -44 Q40 -44 48 -8Z" fill="#c98a45" stroke="#8a5a2a" stroke-width="3"/><path d="M-26 -30 q10 -8 22 -4" fill="none" stroke="#e2b06a" stroke-width="4" stroke-linecap="round"/>' : ''}
  <path d="M-54 -10 H54 L46 20 H-46Z" fill="#8e9ba8" stroke="#5f6770" stroke-width="3" stroke-linejoin="round"/>${i === 1 ? '<path d="M-50 -10 H50 L49 -4 H-49Z" fill="#f6dc8a"/>' : ''}`;

// Ein Stuhl hinter dem Tisch: Man sieht nur die Lehne. Der Nullpunkt ist die Tischkante.
const stuhl = '<g stroke="#8a6248" stroke-width="4" stroke-linejoin="round"><path d="M-34 0 V-78 Q-34 -90 -22 -90 H22 Q34 -90 34 -78 V0" fill="none" stroke-width="9" stroke-linecap="round"/><rect x="-30" y="-80" width="60" height="26" rx="8" fill="#d9a066"/><rect x="-30" y="-44" width="60" height="18" rx="6" fill="#d9a066"/></g>';

// Die Haustür: 0 zu, 1 offen (man sieht nach draußen). Der Nullpunkt ist die Schwelle.
const tuer = (i) => (i
  ? '<rect x="-52" y="-196" width="104" height="196" fill="#bfe6f5"/><path d="M-52 -40 Q0 -70 52 -40 V0 H-52Z" fill="#78c460"/><path d="M52 -196 L84 -184 V-8 L52 0Z" fill="#b5713c" stroke="#7d4a22" stroke-width="3" stroke-linejoin="round"/>'
  : '<rect x="-52" y="-196" width="104" height="196" rx="4" fill="#c98548" stroke="#7d4a22" stroke-width="3"/><rect x="-36" y="-180" width="72" height="70" rx="6" fill="none" stroke="#7d4a22" stroke-width="3"/><rect x="-36" y="-94" width="72" height="78" rx="6" fill="none" stroke="#7d4a22" stroke-width="3"/><circle cx="36" cy="-100" r="6" fill="#f2c230" stroke="#a9843c" stroke-width="2"/>');

export const BILD = {
  ei: () => ei,
  eischale: () => '<path d="M-10 4 L-6 -3 L-2 3 L2 -4 L6 3 L10 -2 Q10 12 0 12 Q-10 12 -10 4Z" fill="#fbf1dc" stroke="#c9a877" stroke-width="2.5" stroke-linejoin="round"/>',
  // Der Eierkarton mit zwei Reihen zu fünf Plätzen. Die Eier liegen als eigene Dinge darin.
  eikarton: () => {
    let mulden = '';
    for (let j = 0; j < 10; j += 1) mulden += `<ellipse cx="${-66 + (j % 5) * 33}" cy="${-13 + Math.floor(j / 5) * 33}" rx="13" ry="12" fill="#a99a80"/>`;
    return `<rect x="-90" y="-37" width="180" height="82" rx="12" fill="#c9bba0" stroke="#8f8068" stroke-width="3"/>${mulden}`;
  },
  rezept: (i = 0) => rezept(i),
  schuessel: (i = 0) => schuessel(i),
  backform: (i = 0) => backform(i),
  kuchenstueck: () => '<ellipse cx="0" cy="9" rx="17" ry="4" fill="#0002"/><path d="M-17 8 L15 -12 L17 8Z" fill="#e2b06a" stroke="#8a5a2a" stroke-width="2.5" stroke-linejoin="round"/><path d="M-17 8 L15 -12" stroke="#c98a45" stroke-width="5" stroke-linecap="round"/>',
  topf: () => '<ellipse cx="0" cy="24" rx="44" ry="7" fill="#0002"/><rect x="-42" y="-22" width="84" height="46" rx="8" fill="#d9534f" stroke="#9c3330" stroke-width="3"/><path d="M-42 -8 h-14 M42 -8 h14" stroke="#9c3330" stroke-width="7" stroke-linecap="round"/><ellipse cx="0" cy="-22" rx="42" ry="9" fill="#f6dc8a" stroke="#9c3330" stroke-width="3"/><path d="M14 -24 L40 -58" stroke="#8e9ba8" stroke-width="6" stroke-linecap="round"/>',
  // Ein voller Teller: 0 Suppe, 1 Nudeln.
  tellervoll: (i = 0) => `<ellipse cy="4" rx="50" ry="19" fill="#0003"/><ellipse rx="50" ry="19" fill="#fff" stroke="#b9ab95" stroke-width="3"/>${i % 2
    ? '<ellipse rx="32" ry="11" fill="#f6dc8a"/><path d="M-22 0 q8 -10 16 0 q8 10 16 0 q6 -8 12 -2 M-18 5 q10 -8 20 0 q8 6 16 -2" fill="none" stroke="#d9a53a" stroke-width="3" stroke-linecap="round"/><circle cx="-4" cy="-3" r="4" fill="#d9534f"/><circle cx="12" cy="3" r="4" fill="#d9534f"/>'
    : '<ellipse rx="34" ry="12" fill="#f2a23a"/><circle cx="-10" cy="-2" r="3" fill="#fff3c4"/><circle cx="8" cy="3" r="3" fill="#6fae4a"/><circle cx="16" cy="-4" r="2.5" fill="#fff3c4"/>'}`,
  mundtuch: () => '<rect x="-15" y="-15" width="30" height="30" rx="2" fill="#f7a1b5" stroke="#d9708a" stroke-width="2.5"/><path d="M-15 -15 L15 15" stroke="#d9708a" stroke-width="1.5" opacity=".6"/>',
  // 0: hinter dem Tisch. 1: frei an der Wand, mit Sitz und Beinen.
  stuhl: (i = 0) => (i % 2 ? `${stuhl}<rect x="-36" y="0" width="72" height="13" rx="5" fill="#d9a066" stroke="#8a6248" stroke-width="4"/><path d="M-29 13 V52 M29 13 V52" stroke="#8a6248" stroke-width="8" stroke-linecap="round"/>` : stuhl),
  tuer: (i = 0) => tuer(i),
  // Das Wasser läuft aus dem Hahn.
  strahl: () => '<path d="M0 -26 V22" stroke="#7fc4ea" stroke-width="7" stroke-linecap="round"/><path d="M-12 24 q12 -8 24 0" fill="none" stroke="#7fc4ea" stroke-width="4" stroke-linecap="round"/>',
  // Das Licht im Ofen: 0 der Teig, 1 der fertige Kuchen.
  ofenlicht: (i = 0) => `<rect x="-40" y="-24" width="80" height="48" rx="6" fill="#ffe08a" stroke="#5f6770" stroke-width="3"/>${i % 2
    ? '<path d="M-26 14 Q-22 -16 0 -16 Q22 -16 26 14Z" fill="#c98a45" stroke="#8a5a2a" stroke-width="2.5"/>'
    : '<path d="M-26 14 Q-24 2 0 2 Q24 2 26 14Z" fill="#f6dc8a" stroke="#d9a53a" stroke-width="2.5"/>'}<rect x="-30" y="12" width="60" height="7" rx="3" fill="#8e9ba8"/>`,
};

// Halbe Breite und Höhe, für Ringe und Tippflächen.
export const MASS = {
  ei: [15, 17], eischale: [14, 12], eikarton: [92, 44], rezept: [42, 54], schuessel: [54, 30], backform: [56, 34], kuchenstueck: [20, 16], topf: [58, 40],
  tellervoll: [50, 19], mundtuch: [18, 18], stuhl: [36, 48], tuer: [54, 100], strahl: [14, 26], ofenlicht: [42, 26],
};

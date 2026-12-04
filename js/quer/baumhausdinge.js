// Die Dinge im Baumhaus (docs/stationen.md): Kugelautomat, Memory, Perlen und die drei Kisten.
// Jedes Bild ist SVG-Text um den Nullpunkt. Diese Datei fasst das DOM nicht an.
import { tafelBild } from './tafel.js';
const rand = '#2b1a10';
export const KUGELFARBE = { blau: '#3d8bd3', rot: '#e23b36', gelb: '#f2c230' }, FARBEN = Object.keys(KUGELFARBE);
const kugel = (i = 0, r = 13) => `<circle r="${r}" fill="${Object.values(KUGELFARBE)[i % 3]}" stroke="${rand}" stroke-opacity=".45" stroke-width="2.5"/><circle cx="${-r * 0.35}" cy="${-r * 0.35}" r="${r * 0.28}" fill="#fff" opacity=".6"/>`;
const perle = (r = 12) => `<circle r="${r}" fill="#58b7a8" stroke="#2f7d70" stroke-width="2.5"/><circle cx="${-r * 0.35}" cy="${-r * 0.35}" r="${r * 0.28}" fill="#fff" opacity=".7"/>`;
// Würfelbilder für das Memory: die Augen von eins bis sechs.
const AUGEN = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
const karte = (i = 0) => (i % 7
  ? `<rect x="-22" y="-28" width="44" height="56" rx="7" fill="#fffaf0" stroke="#8a6248" stroke-width="3"/>${AUGEN[i % 7].map(([x, y]) => `<circle cx="${x * 11}" cy="${y * 14}" r="5" fill="#3a4148"/>`).join('')}`
  : '<rect x="-22" y="-28" width="44" height="56" rx="7" fill="#6f8fd0" stroke="#3f5c9a" stroke-width="3"/><path d="M-12 -14 L12 14 M12 -14 L-12 14" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/><circle r="6" fill="#f2c230"/>');
// Die Dose mit Plätzen: i = 0 Spieler mit fünf, 1 Eule mit fünf, 2 Spieler mit zehn, 3 Eule mit zehn.
const dose = (i = 0) => {
  const n = i >= 2 ? 10 : 5, zeilen = n / 5, f = i % 2 ? KUGELFARBE.rot : KUGELFARBE.blau;
  let plaetze = '';
  for (let j = 0; j < n; j += 1) plaetze += `<circle cx="${-60 + (j % 5) * 30}" cy="${(Math.floor(j / 5) - (zeilen - 1) / 2) * 30}" r="12" fill="#fff" opacity=".7"/>`;
  return `<rect x="-82" y="${-zeilen * 15 - 8}" width="164" height="${zeilen * 30 + 16}" rx="14" fill="#eef6fb" stroke="${f}" stroke-width="5"/>${plaetze}`;
};
// Die Kugelbahn mit i Plätzen in einer Reihe.
const bahn = (i = 5) => {
  let plaetze = '';
  for (let j = 0; j < i; j += 1) plaetze += `<circle cx="${(j - (i - 1) / 2) * 33}" cy="0" r="13" fill="#8a6248" opacity=".35"/>`;
  return `<rect x="${-i * 16.5 - 10}" y="-19" width="${i * 33 + 20}" height="38" rx="19" fill="#e9c98f" stroke="#8a6248" stroke-width="3"/>${plaetze}`;
};
// Die Kiste zeigt vorn ihr Spiel: 0 Kugeln, 1 Karten, 2 Perlen.
const kiste = (i = 0) => `<ellipse cx="0" cy="30" rx="50" ry="6" fill="#0002"/><path d="M-50 -26 H50 L45 30 H-45Z" fill="#f6e3c1" stroke="#a9743c" stroke-width="4" stroke-linejoin="round"/><path d="M-50 -26 H50" stroke="#a9743c" stroke-width="7" stroke-linecap="round"/>
  <g transform="translate(0 4) scale(.8)">${[`<g transform="translate(-12 0)">${kugel(0)}</g><g transform="translate(12 0)">${kugel(1)}</g>`, `<g transform="scale(.7)">${karte(5)}</g>`, `<g transform="translate(-12 0)">${perle()}</g><g transform="translate(12 0)">${perle()}</g>`][i % 3]}</g>`;

// Das Zeichen eines Spiels auf dem Schild seiner Tafel, in der Reihenfolge der Kisten: Kugeln, Karten, Perlen.
const ZEICHEN = [
  `<g transform="translate(-9 1)">${kugel(0, 5.5)}</g><g transform="translate(0 -2)">${kugel(1, 5.5)}</g><g transform="translate(9 1)">${kugel(2, 5.5)}</g>`,
  `<g transform="translate(-6 0) rotate(-8) scale(.24)">${karte(3)}</g><g transform="translate(6 0) rotate(8) scale(.24)">${karte(3)}</g>`,
  `<path d="M-15 0 H15" stroke="#8a6248" stroke-width="1.6" stroke-linecap="round"/>${[-10, -3.4, 3.2, 9.8].map((x) => `<g transform="translate(${x} 0)">${perle(3.6)}</g>`).join('')}`,
];

export const BILD = {
  bkugel: (i = 0) => kugel(i), perle: () => perle(), mkarte: (i = 0) => karte(i), kugeldose: (i = 0) => dose(i), kugelbahn: (i = 5) => bahn(i), spielekiste: (i = 0) => kiste(i),
  // Der Automat: eine Glaskugel auf einem Fuß mit Drehknopf und Auswurf. Der Nullpunkt ist die Mitte der Glaskugel.
  // Die Tafel eines Spiels: i = { spiel, eule, ich }, spiel ist die Nummer der Kiste.
  spieltafel: (i = {}) => tafelBild({ eule: i.eule ?? 0, ich: i.ich ?? 0, schild: ZEICHEN[i.spiel ?? 0] }),
  // i: wie oft der Knopf schon gedreht wurde; jedes Mal steht der Griff ein Stück weiter.
  automat: (i = 0) => `<ellipse cx="0" cy="112" rx="62" ry="8" fill="#0002"/><path d="M-46 50 H46 L54 110 H-54Z" fill="#e2574c" stroke="#9c3330" stroke-width="4" stroke-linejoin="round"/><circle r="60" fill="#e8f6fd" fill-opacity=".8" stroke="#8fb4d0" stroke-width="5"/>
    <path d="M-40 -28 Q-20 -50 8 -50" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/><circle cy="76" r="15" fill="#f2c230" stroke="#a9843c" stroke-width="3"/><path d="M-9 76 H9" stroke="#a9843c" stroke-width="5" stroke-linecap="round" transform="rotate(${(i % 4) * 45} 0 76)"/>
    <rect x="-20" y="96" width="40" height="14" rx="5" fill="#3a4148"/>`,
  // Die Schnur der Kette, i Perlen lang.
  schnur: (i = 5) => `<path d="M${-i * 19 - 16} 0 H${i * 19 + 16}" stroke="#8a6248" stroke-width="4" stroke-linecap="round"/><circle cx="${-i * 19 - 16}" r="5" fill="#8a6248"/><circle cx="${i * 19 + 16}" r="5" fill="#8a6248"/>`,
  // Das Tuch deckt die Kette zu, i Perlen breit.
  decktuch: (i = 5) => `<path d="M${-i * 19 - 34} -30 Q0 -40 ${i * 19 + 34} -30 L${i * 19 + 40} 30 Q0 22 ${-i * 19 - 40} 30Z" fill="#b48be0" stroke="#7d5ab0" stroke-width="3" stroke-linejoin="round"/><path d="M${-i * 10} -20 Q0 -10 ${i * 10} -20 M${-i * 12} 8 Q0 0 ${i * 12} 8" fill="none" stroke="#7d5ab0" stroke-width="2" opacity=".6"/>`,
  // Der Beutel: 0 Spieler (blau), 1 Eule (rot).
  beutel: (i = 0) => `<ellipse cx="0" cy="28" rx="30" ry="5" fill="#0002"/><path d="M-14 -20 Q-34 0 -28 22 Q0 34 28 22 Q34 0 14 -20Z" fill="${i % 2 ? '#e88a80' : '#86b6e6'}" stroke="${i % 2 ? '#9c3330' : '#3f6fa8'}" stroke-width="3" stroke-linejoin="round"/><path d="M-16 -20 H16" stroke="#8a6248" stroke-width="6" stroke-linecap="round"/>`,
  stern: () => '<path d="M0 -17 L5 -6 L17 -5 L8 3 L11 15 L0 9 L-11 15 L-8 3 L-17 -5 L-5 -6Z" fill="#f2c230" stroke="#a9843c" stroke-width="2.5" stroke-linejoin="round"/>',
};

// Halbe Breite und Höhe, für Ringe und Tippflächen.
export const MASS = {
  bkugel: [15, 15], perle: [14, 14], mkarte: [24, 30], kugeldose: [84, 36], kugelbahn: [100, 22], spielekiste: [52, 34], automat: [62, 90], spieltafel: [81, 64], schnur: [110, 8], decktuch: [130, 34], beutel: [32, 30], stern: [18, 18],
};

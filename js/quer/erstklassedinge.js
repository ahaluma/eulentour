// Die Dinge für den Stoff der ersten Klasse (docs/faehigkeiten.md, Abschnitt E) als SVG-Text. Der Nullpunkt
// jedes Bildes ist seine Mitte. Diese Datei fasst das DOM nicht an.

const zahl = (i, farbe, groesse = 30) => `<text x="0" y="${Math.round(groesse * 0.36)}" text-anchor="middle" font-size="${groesse}" font-weight="800" fill="${farbe}" style="font-family:inherit">${i}</text>`;

export const BILD = {
  // Ein Feld der langen Kreidereihe auf dem Spielplatz. i: die Zahl darauf.
  zahlfeld: (i = 11) => `<rect x="-30" y="-26" width="60" height="52" rx="6" fill="#ddd6b8" stroke="#fff" stroke-width="4" stroke-dasharray="10 5"/>${zahl(i, '#5a4a3a')}`,
  // Ein flacher Stein am Weg mit einer gemalten Zahl.
  zahlstein: (i = 11) => `<ellipse cx="0" cy="18" rx="30" ry="7" fill="#0002"/><path d="M-30 6 Q-32 -20 -6 -22 Q26 -24 30 -4 Q33 16 4 18 Q-28 20 -30 6Z" fill="#b9c1c8" stroke="#6f7a84" stroke-width="3" stroke-linejoin="round"/>${zahl(i, '#2b1a10', 28)}`,
  // Ein Schmetterling von oben. i = Farbe · 100 + Muster links · 10 + Muster rechts; Muster 0 heißt: Der Flügel fehlt.
  falter: (i = 111) => {
    const f = FARBEN[Math.floor(i / 100) % FARBEN.length], l = Math.floor(i / 10) % 10, r = i % 10;
    return `<ellipse cx="0" cy="34" rx="22" ry="5" fill="#0002"/>${fluegel(l, f, -1)}${fluegel(r, f, 1)}<rect x="-3.5" y="-24" width="7" height="50" rx="3.5" fill="#4a3426"/><path d="M-2 -23 Q-8 -34 -12 -36 M2 -23 Q8 -34 12 -36" stroke="#4a3426" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  },
  // Ein einzelner rechter Flügel. i = Farbe · 100 + Muster.
  fluegel: (i = 1) => fluegel(i % 10, FARBEN[Math.floor(i / 100) % FARBEN.length], 1, -8),
  // Ein Körper zum Spielen: 'kugel', 'wuerfel', 'zylinder' oder 'quader'.
  koerper: (i = 'kugel') => `<ellipse cx="0" cy="24" rx="26" ry="5" fill="#0002"/>${KOERPER[i] ?? KOERPER.kugel}`,
  // Ein Marienkäfer von oben, Kopf nach oben.
  kaefer: () => `<ellipse cx="0" cy="18" rx="14" ry="4" fill="#0002"/><circle cx="0" cy="-12" r="7" fill="#2b1a10"/><ellipse cx="0" cy="3" rx="14" ry="16" fill="#e04434" stroke="#2b1a10" stroke-width="2.5"/><path d="M0 -12 V19" stroke="#2b1a10" stroke-width="2.5"/><circle cx="-7" cy="-2" r="3" fill="#2b1a10"/><circle cx="7" cy="-2" r="3" fill="#2b1a10"/><circle cx="-6" cy="10" r="2.6" fill="#2b1a10"/><circle cx="6" cy="10" r="2.6" fill="#2b1a10"/>`,
};

// Die Farben der Schmetterlinge: Flügel und Muster.
const FARBEN = [['#f2a541', '#7a3e12'], ['#8fc6f0', '#1f4f7a'], ['#f19bc0', '#7a1f4f'], ['#b9e07a', '#3c6015']];
// Die Muster eines rechten Flügels. Der linke ist das Spiegelbild.
const MUSTER = {
  1: '<circle cx="24" cy="-14" r="8"/>',
  2: '<circle cx="16" cy="-20" r="4.5"/><circle cx="31" cy="-10" r="4.5"/>',
  3: '<circle cx="14" cy="-12" r="3.5"/><circle cx="27" cy="-21" r="3.5"/><circle cx="17" cy="17" r="3.5"/>',
  4: '<path d="M10 -6 L36 -18" stroke-width="5" stroke-linecap="round"/><circle cx="15" cy="18" r="5"/>',
};
// Ein Flügel. seite: 1 rechts, -1 links. Muster 0 zeichnet nur den gestrichelten Umriss.
function fluegel(muster, [farbe, punkt], seite, dx = 0) {
  const form = 'M2 -4 C18 -38 48 -30 42 -6 C40 4 18 4 2 0 Z M2 2 C24 4 36 24 20 32 C8 36 2 22 2 2 Z';
  const innen = muster ? `<path d="${form}" fill="${farbe}" stroke="${punkt}" stroke-width="2.5" stroke-linejoin="round"/><g fill="${punkt}" stroke="${punkt}">${MUSTER[muster] ?? ''}</g>`
    : `<path d="${form}" fill="#fff6" stroke="#fff" stroke-width="2.5" stroke-dasharray="6 4"/>`;
  return `<g transform="translate(${dx} 0) scale(${seite} 1)">${innen}</g>`;
}

// Die Körper, je etwa 48 breit.
const KOERPER = {
  kugel: '<circle cx="0" cy="0" r="22" fill="#e8574a" stroke="#8c2c24" stroke-width="3"/><path d="M-22 0 Q0 12 22 0" fill="none" stroke="#fff" stroke-width="4"/><circle cx="-8" cy="-9" r="5" fill="#fff8"/>',
  wuerfel: '<path d="M-20 -10 L-8 -22 L24 -22 L12 -10 Z" fill="#ffd56a" stroke="#8a6414" stroke-width="3" stroke-linejoin="round"/><path d="M12 -10 L24 -22 L24 10 L12 22 Z" fill="#e0b040" stroke="#8a6414" stroke-width="3" stroke-linejoin="round"/><rect x="-20" y="-10" width="32" height="32" fill="#f8c84a" stroke="#8a6414" stroke-width="3" stroke-linejoin="round"/>',
  zylinder: '<path d="M-18 -16 V16 A18 7 0 0 0 18 16 V-16" fill="#5aa7e0" stroke="#1f4f7a" stroke-width="3"/><ellipse cx="0" cy="-16" rx="18" ry="7" fill="#9fd0f5" stroke="#1f4f7a" stroke-width="3"/>',
  quader: '<path d="M-30 -2 L-20 -12 L32 -12 L22 -2 Z" fill="#a8e08a" stroke="#3c6015" stroke-width="3" stroke-linejoin="round"/><path d="M22 -2 L32 -12 L32 8 L22 18 Z" fill="#7cbf5a" stroke="#3c6015" stroke-width="3" stroke-linejoin="round"/><rect x="-30" y="-2" width="52" height="20" fill="#92d070" stroke="#3c6015" stroke-width="3" stroke-linejoin="round"/>',
};

// Halbe Breite und Höhe, für Ringe und Tippflächen.
export const MASS = { zahlfeld: [30, 26], zahlstein: [31, 22], falter: [46, 36], fluegel: [36, 36], koerper: [30, 26], kaefer: [15, 18] };

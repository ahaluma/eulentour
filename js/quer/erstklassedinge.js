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
  // Geld: i = 1 oder 2 (Münze in Euro), 5 (Schein).
  geld: (i = 1) => (i === 5
    ? '<rect x="-30" y="-17" width="60" height="34" rx="4" fill="#b7c9d8" stroke="#5d7487" stroke-width="2.5"/><rect x="-24" y="-11" width="16" height="22" rx="3" fill="#dfe8ef"/><text x="12" y="10" text-anchor="middle" font-size="26" font-weight="800" fill="#2f4658" style="font-family:inherit">5</text>'
    : `<circle r="17" fill="${i === 2 ? '#c9ccd1' : '#e2b748'}" stroke="#6b5a2a" stroke-width="2"/><circle r="11" fill="${i === 2 ? '#e2b748' : '#c9ccd1'}"/><text x="0" y="7" text-anchor="middle" font-size="18" font-weight="800" fill="#3a2e10" style="font-family:inherit">${i}</text>`),
  // Eine Wanduhr. i: die volle Stunde, 1 bis 12.
  uhr: (i = 3) => {
    const w = ((i % 12) * 30 * Math.PI) / 180, zahlen = Array.from({ length: 12 }, (_, j) => {
      const a = ((j + 1) * 30 * Math.PI) / 180;
      return `<text x="${(27 * Math.sin(a)).toFixed(1)}" y="${(-27 * Math.cos(a) + 4).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="800" fill="#3a2a1c" style="font-family:inherit">${j + 1}</text>`;
    }).join('');
    return `<circle r="38" fill="#fffdf6" stroke="#8a5a34" stroke-width="5"/>${zahlen}<path d="M0 0 L0 -28" stroke="#2b1a10" stroke-width="3" stroke-linecap="round"/><path d="M0 0 L${(17 * Math.sin(w)).toFixed(1)} ${(-17 * Math.cos(w)).toFixed(1)}" stroke="#2b1a10" stroke-width="5" stroke-linecap="round"/><circle r="3.5" fill="#2b1a10"/>`;
  },
  // Eine Tafel mit einer Strichliste. i = Farbe · 100 + Anzahl der Striche; jeder fünfte bündelt die vier davor.
  strichliste: (i = 0) => {
    const n = i % 100, farbe = ['#ffffff', '#8a5a34', '#f2c94c', '#6fb3e0', '#e8574a'][Math.floor(i / 100) % 5];
    let striche = '';
    for (let j = 0; j < n; j += 1) {
      const b = Math.floor(j / 5), x = -10 + b * 24 + (j % 5) * 4.5;
      striche += j % 5 === 4 ? `<path d="M${-12 + b * 24} 10 L${10 + b * 24} -8" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>` : `<path d="M${x} -10 V12" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`;
    }
    return `<rect x="-38" y="-20" width="${Math.max(76, 34 + 24 * Math.ceil(Math.max(n, 1) / 5))}" height="40" rx="4" fill="#33513f" stroke="#8a5a34" stroke-width="4"/><circle cx="-26" cy="0" r="7" fill="${farbe}" stroke="#2b1a10" stroke-width="1.5"/>${striche}`;
  },
  // Ein Glas mit Kugeln. i: die Farben als Ziffern, 1 rot, 2 blau, 3 gelb, 4 grün, bis zu sechs Kugeln.
  glas: (i = 111) => {
    const f = String(i).split('').map(Number), lage = [[-11, 16], [0, 16], [11, 16], [-6, 5], [6, 5], [0, -6]];
    const kugeln = f.slice(0, 6).map((c, j) => `<circle cx="${lage[j][0]}" cy="${lage[j][1]}" r="6.5" fill="${KUGELFARBE[c] ?? '#ccc'}" stroke="#0004" stroke-width="1.2"/>`).join('');
    return `<ellipse cx="0" cy="26" rx="22" ry="4" fill="#0002"/><rect x="-14" y="-26" width="28" height="7" rx="2" fill="#c98b4a"/><path d="M-18 -19 H18 V20 Q18 25 13 25 H-13 Q-18 25 -18 20 Z" fill="#dff3ff99" stroke="#7fa7bf" stroke-width="2.5"/>${kugeln}<path d="M-13 -13 V14" stroke="#fff9" stroke-width="3" stroke-linecap="round"/>`;
  },
  // Eine einzelne Kugel aus dem Glas. i wie oben.
  murmel: (i = 1) => `<circle r="9" fill="${KUGELFARBE[i] ?? '#ccc'}" stroke="#0004" stroke-width="1.5"/><circle cx="-3" cy="-3" r="2.5" fill="#fff8"/>`,
};

const KUGELFARBE = { 1: '#e8574a', 2: '#4f8fd8', 3: '#f2c94c', 4: '#6cbf5a' };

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
export const MASS = { zahlfeld: [30, 26], zahlstein: [31, 22], falter: [46, 36], fluegel: [36, 36], koerper: [30, 26], kaefer: [15, 18], geld: [20, 20], uhr: [40, 40], strichliste: [40, 22], glas: [22, 28], murmel: [10, 10] };

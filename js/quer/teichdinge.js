// Die Dinge und Tiere des Teichs (docs/teich-verlauf.md) als SVG-Text. Der Nullpunkt jedes Bildes ist seine
// Mitte, bei Tüte und Korb der Boden. Eine Ente ist etwa 70 breit, ein Platz auf dem Brotbrett 48. Diese
// Datei fasst das DOM nicht an.
export const PLATZ = 48;
// Die drei Bretter am Graben: halbe Länge in Einheiten der Szene.
export const BRETT_LAENGE = [42, 66, 100];

const WELLE = '<path d="M-36 14 q9 -6 18 0 t18 0 t18 0 t18 0" fill="none" stroke="#fff" stroke-width="3" opacity=".7" stroke-linecap="round"/>';
// Eine Ente von der Seite, der Schnabel zeigt nach links. f: [Körper, Flügel, Kopf].
const ente = ([koerper, fluegel, kopf]) => `<ellipse cx="2" cy="14" rx="34" ry="6" fill="#2f7fb0" opacity=".25"/>
  <path d="M-24 6 Q-30 -12 -8 -12 H14 Q30 -12 36 -24 Q38 -4 26 8 Q16 16 -6 16 Q-20 16 -24 6Z" fill="${koerper}"/>
  <path d="M-2 -6 Q12 -10 24 -4 Q16 8 2 8 Q-6 4 -2 -6Z" fill="${fluegel}"/>
  <circle cx="-20" cy="-18" r="12" fill="${kopf}"/><path d="M-30 -18 L-44 -14 L-30 -10Z" fill="#f2a23a"/>
  <circle cx="-23" cy="-21" r="2.6" fill="#2b1a10"/>${WELLE}`;
const FARBE = { ente: ['#fffdf8', '#e7e0d2', '#fffdf8'], mama: ['#b98a5a', '#96693c', '#8a6248'], kueken: ['#ffe27a', '#f2c84a', '#ffe27a'] };
const brett = (halb) => `<rect x="${-halb}" y="-9" width="${2 * halb}" height="24" rx="5" fill="#0002"/><rect x="${-halb}" y="-12" width="${2 * halb}" height="24" rx="5" fill="#c9955c" stroke="#8a6248" stroke-width="3"/><path d="M${-halb + 10} -4 H${halb - 14} M${-halb + 18} 5 H${halb - 8}" stroke="#a9743c" stroke-width="2" opacity=".7"/>`;

export const BILD = {
  ente: () => ente(FARBE.ente), entenmama: () => ente(FARBE.mama),
  kueken: () => `<g transform="scale(.55)">${ente(FARBE.kueken)}</g>`,
  // Beim Tauchen sieht man nur den Schwanz.
  entetaucht: () => `<path d="M-12 12 Q-8 -22 6 -30 Q12 -10 12 12Z" fill="#fffdf8" stroke="#e7e0d2" stroke-width="2"/><ellipse cx="0" cy="13" rx="24" ry="5" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/>`,
  // Im Flug: die Flügel sind ausgebreitet.
  enteflug: () => `<path d="M-24 4 Q-28 -8 -8 -8 H14 Q28 -8 34 -16 Q34 0 24 6 Q14 12 -6 12 Q-20 12 -24 4Z" fill="#fffdf8"/><path d="M-6 -6 Q4 -40 30 -44 Q22 -22 14 -4Z" fill="#e7e0d2"/><circle cx="-20" cy="-12" r="11" fill="#fffdf8"/><path d="M-29 -12 L-42 -9 L-29 -5Z" fill="#f2a23a"/><circle cx="-23" cy="-15" r="2.4" fill="#2b1a10"/>`,
  brot: () => '<path d="M-13 -6 Q-14 -13 -4 -12 Q6 -15 12 -9 Q16 -2 12 8 Q4 13 -8 11 Q-16 6 -13 -6Z" fill="#e9c58f" stroke="#b9853f" stroke-width="2.4"/><path d="M-6 -4 l4 3 M3 1 l5 -2 M-3 6 l3 -1" stroke="#c79a5e" stroke-width="2" stroke-linecap="round"/>',
  // Das Brotbrett: zehn Plätze in zwei Reihen zu fünf.
  brotbrett: () => {
    const b = 5 * PLATZ, h = 2 * PLATZ;
    let p = '';
    for (let i = 0; i < 10; i += 1) p += `<circle cx="${-b / 2 + ((i % 5) + 0.5) * PLATZ}" cy="${-h / 2 + (Math.floor(i / 5) + 0.5) * PLATZ}" r="${PLATZ * 0.38}" fill="#c79a5e" opacity=".35"/>`;
    return `<rect x="${-b / 2}" y="${-h / 2 + 5}" width="${b}" height="${h}" rx="12" fill="#0002"/><rect x="${-b / 2 + 2}" y="${-h / 2 + 2}" width="${b - 4}" height="${h - 4}" rx="12" fill="#e9c58f" stroke="#a9743c" stroke-width="4"/>${p}`;
  },
  tuete: () => '<ellipse cx="0" cy="2" rx="22" ry="5" fill="#0002"/><path d="M-18 0 L-16 -44 L-8 -50 L0 -44 L8 -50 L16 -44 L18 0Z" fill="#d8b98a" stroke="#a9743c" stroke-width="3" stroke-linejoin="round"/><path d="M-10 -26 H10 M-10 -16 H10" stroke="#a9743c" stroke-width="2" opacity=".6"/>',
  tueteleer: () => '<path d="M-20 -4 L-16 -14 L16 -12 L20 -2 L14 4 L-16 5Z" fill="#d8b98a" stroke="#a9743c" stroke-width="3" stroke-linejoin="round"/><path d="M-10 -6 L8 -4" stroke="#a9743c" stroke-width="2" opacity=".6"/>',
  brett: (i = 0) => brett(BRETT_LAENGE[i] ?? BRETT_LAENGE[0]),
  spur: () => '<ellipse cx="0" cy="0" rx="9" ry="6" fill="#5b8fb0" opacity=".75"/><circle cx="-9" cy="-5" r="2.6" fill="#5b8fb0" opacity=".75"/><circle cx="-11" cy="1" r="2.6" fill="#5b8fb0" opacity=".75"/><circle cx="-9" cy="6" r="2.6" fill="#5b8fb0" opacity=".75"/>',
};

// Halbe Breite und Höhe, für Ringe und Tippflächen.
export const MASS = {
  ente: [46, 42], entenmama: [46, 42], kueken: [40, 38], entetaucht: [46, 42], enteflug: [46, 42], brot: [30, 30], brotbrett: [2.5 * PLATZ, PLATZ],
  tuete: [22, 28], tueteleer: [22, 12], brett: [100, 22], spur: [16, 14],
};

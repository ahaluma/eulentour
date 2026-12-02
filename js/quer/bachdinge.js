// Die Dinge an der Brücke über den Bach (docs/bach-verlauf.md) als SVG-Text. Der Nullpunkt jedes Bildes ist
// seine Mitte, bei der Kiste der Boden. Ein Feld der Szene ist 60 breit. Diese Datei fasst das DOM nicht an.

// Eine Latte des Geländers: 44 breit, 96 hoch. Ihr Bild steckt in einer Zahl:
//   Farbe (0 rot, 1 blau, 2 gelb, 3 grün) + 4 · Kopf (0 rund, 1 spitz, 2 eckig) + 12 · Punkte (0 bis 9)
export const LATTE = { b: 44, h: 96 };
export const FARBEN = ['#d9534f', '#3d8bd3', '#f2c230', '#4caf50'];
const RAND = ['#a93b38', '#2a68a6', '#c79a1e', '#35803a'];
export const latte = (farbe, kopf = 0, punkte = 0) => farbe + 4 * kopf + 12 * punkte;
export const teile = (i) => ({ farbe: i % 4, kopf: Math.floor(i / 4) % 3, punkte: Math.floor(i / 12) });

const umriss = (kopf) => {
  const b = LATTE.b / 2, h = LATTE.h / 2;
  if (kopf === 0) return `M${-b} ${h} V${-h + b} A${b} ${b} 0 0 1 ${b} ${-h + b} V${h}Z`;
  if (kopf === 1) return `M${-b} ${h} V${-h + 26} L0 ${-h} L${b} ${-h + 26} V${h}Z`;
  return `M${-b} ${h} V${-h + 6} H${b} V${h}Z`;
};
function latteBild(i, fuellung = null) {
  const { farbe, kopf, punkte } = teile(i);
  let p = '';
  for (let j = 0; j < punkte; j += 1) p += `<circle cx="${j % 2 ? 10 : -10}" cy="${34 - Math.floor(j / 2) * 17}" r="6.5" fill="#fff" stroke="#2b1a10" stroke-opacity=".35" stroke-width="1.5"/>`;
  return `<path d="${umriss(kopf)}" fill="${fuellung ?? FARBEN[farbe]}" stroke="${fuellung ? '#8a7a66' : RAND[farbe]}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M-12 ${LATTE.h / 2 - 8} V-18" stroke="#fff" stroke-width="4" opacity=".25" stroke-linecap="round"/>${p}`;
}

// Die Pfosten der Treppe: Höhe in Einheiten, vom kleinsten zum größten.
export const PFOSTEN = [18, 36, 54, 72];
const PFOSTEN_B = 44;
const pfosten = (h) => `<rect x="${-PFOSTEN_B / 2}" y="${-h / 2}" width="${PFOSTEN_B}" height="${h}" fill="#b98a5a" stroke="#8a6248" stroke-width="3"/>
  <ellipse cx="0" cy="${-h / 2}" rx="${PFOSTEN_B / 2}" ry="7" fill="#d9b382" stroke="#8a6248" stroke-width="3"/><ellipse cx="0" cy="${-h / 2}" rx="9" ry="3" fill="none" stroke="#a9743c" stroke-width="2"/>`;

// Ein Brett des Bodens liegt quer über zwei Balken. i: 0 für acht Bretter, 1 für sechzehn, 2 ein zu kurzes.
export const BOHLE = [{ b: 54, h: 56 }, { b: 26, h: 56 }, { b: 54, h: 26 }];
const bohle = ({ b, h }) => `<rect x="${-b / 2}" y="${-h / 2}" width="${b}" height="${h}" rx="4" fill="#c9955c" stroke="#8a6248" stroke-width="3"/>
  <path d="M${-b / 4} ${-h / 2 + 8} V${h / 2 - 10} M${b / 5} ${-h / 2 + 12} V${h / 2 - 6}" stroke="#a9743c" stroke-width="2" opacity=".7"/>`;

// Die Brückenkiste: 252 breit. Offen steht der Deckel hoch, darin hängt der Bauplan.
export const KISTE = { b: 252, h: 40, deckel: 96 };
const kiste = (offen) => {
  const b = KISTE.b / 2, h = KISTE.h, d = KISTE.deckel;
  const deckel = offen
    ? `<rect x="${-b}" y="${-h - d}" width="${2 * b}" height="${d}" rx="8" fill="#8a6248" stroke="#5f3f25" stroke-width="4"/><rect x="${-b + 8}" y="${-h - d + 8}" width="${2 * b - 16}" height="${d - 16}" rx="4" fill="#fffaf0" stroke="#e7d6b8" stroke-width="3"/>`
    : `<rect x="${-b - 4}" y="${-h - 12}" width="${2 * b + 8}" height="16" rx="6" fill="#8a6248" stroke="#5f3f25" stroke-width="4"/>`;
  return `<ellipse cx="0" cy="3" rx="${b + 8}" ry="9" fill="#0002"/>${deckel}
    <rect x="${-b}" y="${-h}" width="${2 * b}" height="${h}" rx="6" fill="#a9743c" stroke="#5f3f25" stroke-width="4"/>
    <path d="M${-b + 30} ${-h} V0 M${b - 30} ${-h} V0" stroke="#5f3f25" stroke-width="4" opacity=".6"/><rect x="-14" y="${-h + 8}" width="28" height="14" rx="4" fill="#e9c58f" stroke="#5f3f25" stroke-width="3"/>`;
};

export const BILD = {
  latte: (i = 0) => latteBild(i),
  // Klein: auf dem Bauplan und beim Sortieren.
  lattek: (i = 0) => `<g transform="scale(.55)">${latteBild(i)}</g>`,
  // Auf dem Plan nur als Umriss: Man sieht den Kopf, nicht die Farbe.
  lattegrau: (i = 0) => `<g transform="scale(.55)">${latteBild(i, '#d8d2c6')}</g>`,
  // Verkehrt herum: der Kopf zeigt nach unten.
  latteum: (i = 0) => `<g transform="rotate(180)">${latteBild(i)}</g>`,
  // Ein Stück einer durchgebrochenen Latte. i: Farbe + 4 · (Länge in Vierteln − 1).
  stueck: (i = 0) => {
    const f = i % 4, h = (Math.floor(i / 4) + 1) * (LATTE.h / 4), b = LATTE.b / 2;
    return `<rect x="${-b}" y="${-h / 2}" width="${2 * b}" height="${h}" fill="${FARBEN[f]}" stroke="${RAND[f]}" stroke-width="3"/><path d="M${-b} ${-h / 2} l8 5 l8 -5 l8 5 l8 -5 l8 5 l4 -5" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/>`;
  },
  pfosten: (i = 0) => pfosten(PFOSTEN[i] ?? PFOSTEN[0]),
  // Umgefallen: Der Pfosten liegt im Gras.
  pfostenum: (i = 0) => `<g transform="rotate(90)">${pfosten(PFOSTEN[i] ?? PFOSTEN[0])}</g>`,
  bohle: (i = 0) => bohle(BOHLE[i] ?? BOHLE[0]),
  kiste: () => kiste(false), kisteoffen: () => kiste(true),
  // Ein Tuch in einer Farbe: Darauf kommen beim Sortieren die Latten dieser Farbe.
  matte: (i = 0) => `<rect x="-38" y="-26" width="76" height="52" rx="10" fill="${FARBEN[i % 4]}" opacity=".35" stroke="${RAND[i % 4]}" stroke-width="4" stroke-dasharray="10 6"/>`,
  // Ein Zeichen über einer Latte, die der Spieler angetippt hat.
  marke: () => '<path d="M0 12 L-12 -8 H12Z" fill="#ffd23f" stroke="#2b1a10" stroke-opacity=".5" stroke-width="2" stroke-linejoin="round"/>',
};

// Halbe Breite und Höhe, für Ringe und Tippflächen.
export const MASS = {
  latte: [26, 50], lattek: [22, 28], lattegrau: [14, 28], latteum: [26, 50], stueck: [26, 30], pfosten: [22, 36], pfostenum: [36, 22],
  bohle: [28, 30], kiste: [130, 30], kisteoffen: [130, 70], matte: [40, 30], marke: [14, 12],
};

// Die Kulissen der neuen Welt (docs/umsetzung.md 5.6, Paket 1b). Eine Kulisse ist ein Bild hinter allem,
// das über alle Schritte eines Vorhabens stehen bleibt (Buehne.zeigeKulisse). Was das Kind anfasst, steht
// nicht hier, sondern kommt als Platz dazu (Buehne.richtePlatz).
import { FARBEN as F, ding, keks } from './bilder.js';

// Wo auf der Picknickwiese die festen Dinge stehen. Die Plätze für Teller und Becher der Gäste
// rechnet js/vorhaben/picknick.js aus, weil sie von der Zahl der Gäste abhängen.
export const WIESE = {
  kiste: { mitte: [1368, 372], slots: Array.from({ length: 8 }, (_, i) => [1230 + (i % 4) * 92, 330 + Math.floor(i / 4) * 86]) },
  korb: { mitte: [252, 382], slots: Array.from({ length: 8 }, (_, i) => [120 + (i % 4) * 88, 340 + Math.floor(i / 4) * 84]) },
  stapel: { mitte: [800, 745], slots: Array.from({ length: 10 }, (_, i) => [620 + (i % 5) * 90, 700 + Math.floor(i / 5) * 90]) },
};

const apfel = (x, y) => `<g transform="translate(${x} ${y})">${ding('apfel', 22)}</g>`;

// Picknickwiese: Himmel, Wiese, Apfelbaum mit Kiste (oben rechts), Korb (oben links), die Decke in der Mitte.
// Der Apfelbaum hängt voll; er ist für P6 schon im Bild.
export function picknickwiese() {
  return `
    <rect width="1600" height="900" fill="${F.himmel}"/>
    <path d="M0 360 Q400 290 800 340 T1600 310 V900 H0 Z" fill="${F.wieseDunkel}" opacity=".6"/>
    <path d="M0 400 Q500 350 900 390 T1600 380 V900 H0 Z" fill="${F.wiese}"/>
    <g class="apfelbaum">
      <path d="M1470 470 V250" stroke="#8A6248" stroke-width="46" stroke-linecap="round"/>
      <path d="M1470 330 Q1420 280 1390 250 M1470 300 Q1520 260 1540 230" stroke="#8A6248" stroke-width="18" stroke-linecap="round" fill="none"/>
      <circle cx="1470" cy="150" r="130" fill="#7DBB6A"/><circle cx="1370" cy="200" r="90" fill="#8CC67A"/><circle cx="1560" cy="200" r="90" fill="#8CC67A"/>
      ${apfel(1400, 150)}${apfel(1480, 110)}${apfel(1540, 190)}${apfel(1440, 220)}${apfel(1350, 230)}
    </g>
    <g class="kiste">
      <rect x="1176" y="288" width="384" height="190" rx="14" fill="#000" opacity=".1"/>
      <rect x="1180" y="280" width="380" height="186" rx="14" fill="#C9955C" stroke="#8A6248" stroke-width="6"/>
      <path d="M1190 330 H1550 M1190 416 H1550" stroke="#B07F4A" stroke-width="5" opacity=".6"/>
    </g>
    <g class="korb">
      <path d="M90 300 Q252 190 414 300" fill="none" stroke="#B07F4A" stroke-width="16" stroke-linecap="round"/>
      <path d="M70 296 H434 L404 470 Q252 490 100 470 Z" fill="#D9B27C" stroke="#B07F4A" stroke-width="6" stroke-linejoin="round"/>
      <path d="M86 340 H418 M94 390 H410 M100 440 H404" stroke="#B07F4A" stroke-width="4" opacity=".5"/>
    </g>
    <g class="decke">
      <path d="M440 470 H1160 L1290 890 H310 Z" fill="${F.decke}"/>
      <path d="M520 470 L440 890 M680 470 L640 890 M920 470 L960 890 M1080 470 L1160 890 M400 600 H1200 M360 750 H1240" stroke="${F.deckeStreifen}" stroke-width="14" opacity=".8"/>
    </g>`;
}

// ---------- Kreuzung (Paket 1d): vier Wege, in der Mitte der Wegweiser, rechts die Bank für die Gäste

// Die Schilder am Wegweiser: Mitte des Schilds und wohin es zeigt. Das Zuhause oben, der Teich links,
// der Spielplatz rechts, die Picknickwiese unten (welt.md, Die Welt).
export const SCHILD = { b: 250, h: 132 };
export const WEGWEISER = {
  zuhause: { mitte: [800, 150], zeigt: 'oben' },
  teich: { mitte: [612, 300], zeigt: 'links' },
  spielplatz: { mitte: [988, 300], zeigt: 'rechts' },
  picknick: { mitte: [800, 450], zeigt: 'unten' },
};

// Wo die Eule und das Kind stehen (Bühne: eulenbild und kindbild); dort leuchtet es, wenn die Eule zählt.
export const STEHEN = { eule: [155, 700], kind: [1445, 700] };

// Die kleinen Bilder der Orte auf den Schildern, um den Nullpunkt, etwa 150 × 90.
export const ZEICHEN = {
  zuhause: `<path d="M-58 4 L0 -44 L58 4 Z" fill="#E0524A"/><rect x="-44" y="2" width="88" height="48" fill="#F6E3C1"/>
    <rect x="-12" y="18" width="24" height="32" rx="4" fill="#8A6248"/><rect x="-36" y="12" width="18" height="16" fill="#9FD3EA"/><rect x="18" y="12" width="18" height="16" fill="#9FD3EA"/>`,
  teich: `<ellipse cy="14" rx="72" ry="34" fill="#9FD3EA" stroke="#E8D5B5" stroke-width="8"/><g transform="translate(-6 4)">${ding('ente', 24)}</g>`,
  spielplatz: `<path d="M-60 46 V-36 M-36 46 V-36 M-60 -10 H-36 M-60 16 H-36" stroke="#8E9BA8" stroke-width="7" stroke-linecap="round"/>
    <path d="M-36 -32 Q10 -24 26 20 Q34 42 62 46" fill="none" stroke="#F25F5C" stroke-width="14" stroke-linecap="round"/>`,
  picknick: `<path d="M-66 -14 H66 L80 44 H-80 Z" fill="${F.decke}" stroke="${F.deckeStreifen}" stroke-width="6"/>${keks(-26, 14, 20)}${keks(26, 20, 20)}`,
};

// Ein Schild: ein Brett mit Spitze in die Richtung des Wegs. grau: dort ist noch nichts gebaut.
export function schild(platz, { grau = false } = {}) {
  const { mitte: [x, y], zeigt } = WEGWEISER[platz];
  const b = SCHILD.b / 2;
  const h = SCHILD.h / 2;
  const t = 34; // so weit ragt die Spitze heraus
  const umriss = {
    links: `M${-b} 0 L${-b + t} ${-h} H${b} V${h} H${-b + t} Z`,
    rechts: `M${b} 0 L${b - t} ${-h} H${-b} V${h} H${b - t} Z`,
    oben: `M0 ${-h - t / 2} L${b} ${-h + t / 2} V${h} H${-b} V${-h + t / 2} Z`,
    unten: `M0 ${h + t / 2} L${b} ${h - t / 2} V${-h} H${-b} V${h - t / 2} Z`,
  }[zeigt];
  const dx = zeigt === 'links' ? 14 : zeigt === 'rechts' ? -14 : 0;
  // Grau: das Brett in Grautönen, das Bild blass und ohne Farbe („noch im Bau“, welt.md).
  const [holz, rand, bild] = grau ? ['#C8C8C8', '#9A9A9A', ' style="filter: grayscale(1)" opacity=".35"'] : ['#C9955C', '#8A6248', ''];
  return `<g class="wegschild${grau ? ' grau' : ''}" data-platz="${platz}" transform="translate(${x} ${y})">
    <path d="${umriss}" fill="${holz}" stroke="${rand}" stroke-width="6" stroke-linejoin="round"/>
    <path d="${umriss}" fill="${grau ? '#EDEDED' : F.papier}" transform="scale(.86)"/>
    <g transform="translate(${dx} 0)"${bild}>${ZEICHEN[platz]}</g></g>`;
}

// Die Kreuzung. grau: die Plätze, die am Wegweiser grau sind (noch nicht gebaut).
export function kreuzung({ grau = [] } = {}) {
  const leuchten = Object.entries(STEHEN).map(([p, [x, y]]) => `<circle class="schein" data-platz="person:${p}" cx="${x}" cy="${y}" r="150" fill="${F.leuchten}" opacity="0"/>`).join('');
  return `
    <rect width="1600" height="900" fill="${F.himmel}"/>
    <path d="M0 330 Q400 270 800 320 T1600 300 V900 H0 Z" fill="${F.wieseDunkel}" opacity=".6"/>
    <path d="M0 370 Q500 330 900 360 T1600 350 V900 H0 Z" fill="${F.wiese}"/>
    <g class="wege" fill="#EAD9B8">
      <path d="M770 360 H830 L900 640 H700 Z"/>
      <path d="M0 640 Q300 610 700 610 L720 700 Q300 700 0 760 Z"/>
      <path d="M1600 640 Q1300 610 900 610 L880 700 Q1300 700 1600 760 Z"/>
      <path d="M700 620 H900 L1060 900 H540 Z"/>
    </g>
    <g class="bank">
      <rect x="880" y="530" width="420" height="22" rx="8" fill="#B07F4A"/>
      <rect x="880" y="488" width="420" height="16" rx="6" fill="#C9955C"/>
      <path d="M910 552 V600 M1270 552 V600 M910 504 V530 M1270 504 V530" stroke="#8A6248" stroke-width="14" stroke-linecap="round"/>
    </g>
    <rect x="784" y="112" width="32" height="560" rx="10" fill="#8A6248"/>
    <ellipse cx="800" cy="672" rx="60" ry="14" fill="#000" opacity=".12"/>
    ${Object.keys(WEGWEISER).map((p) => schild(p, { grau: grau.includes(p) })).join('')}
    ${leuchten}`;
}

// Die Gäste sitzen auf der Bank, von links nach rechts.
export function aufDerBank(gaeste) {
  return gaeste.map((id, i) => ({ id, x: 965 + i * 88, y: 400, g: 0.55 }));
}

export const KULISSEN = { picknick: picknickwiese, kreuzung };

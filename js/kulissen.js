// Die Kulissen der neuen Welt (docs/umsetzung.md 5.6, Paket 1b). Eine Kulisse ist ein Bild hinter allem,
// das über alle Schritte eines Vorhabens stehen bleibt (Buehne.zeigeKulisse). Was das Kind anfasst, steht
// nicht hier, sondern kommt als Platz dazu (Buehne.richtePlatz).
import { FARBEN as F, ding } from './bilder.js';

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

export const KULISSEN = { picknick: picknickwiese };

// Die Kreidetafel im Kinderzimmer (docs/stationen.md, „Gleiches Bild finden“) als SVG-Text. Der Nullpunkt
// ist ihre Mitte, ein Feld ist 60 breit. Holzrahmen, dunkelgrüne Schieferfläche mit Kreidespuren, unten die Ablage mit
// Kreide und Schwamm. Zwei Spalten: links die Eule, rechts der Spieler, je mit einem runden Bild wie ein Magnet.
// Darunter je gewonnenem Spiel ein Stern aus gelber Kreide, in Reihen zu fünf. Sind es mehr als zehn, kommt jeder
// volle Zehner in einen Sternbeutel, der mit einer Pinnadel an der Tafel steckt. Diese Datei fasst das DOM nicht an.
import { stempel } from './figuren.js';

export const TAFEL_PX = { b: 162, h: 113 };
const BEUTEL_MAX = 8;

// Ein Stern aus Kreide: leicht schief, damit er von Hand gemalt aussieht.
function kreidestern(x, y, r, dreh) {
  let d = '';
  for (let j = 0; j < 10; j += 1) {
    const w = (Math.PI / 5) * j - Math.PI / 2, q = j % 2 ? r * 0.46 : r;
    d += `${j ? 'L' : 'M'}${(Math.cos(w) * q).toFixed(1)} ${(Math.sin(w) * q).toFixed(1)} `;
  }
  return `<g transform="translate(${x} ${y}) rotate(${dreh})"><path d="${d}Z" fill="#f8de62" fill-opacity=".93" stroke="#fffbe0" stroke-width="1.2" stroke-linejoin="round" stroke-opacity=".9"/></g>`;
}

// Ein Sternbeutel: ein kleiner Stoffbeutel mit zehn Sternen, oben zugebunden und mit einer Pinnadel an die Tafel
// gesteckt. Vorn ein Stern und die Zahl 10. Der Nullpunkt ist die Mitte des Beutels.
function sternbeutel(x, y, dreh) {
  return `<g transform="translate(${x} ${y}) rotate(${dreh})">
    <path d="M-4 -6 Q-7.6 -2 -7.2 3 Q-6.8 8.6 0 8.6 Q6.8 8.6 7.2 3 Q7.6 -2 4 -6 Z" fill="#c9a26b" stroke="#7d5a32" stroke-width="1"/>
    <path d="M-5.5 2 q5.5 1.6 11 0" fill="none" stroke="#a8814d" stroke-width=".6" opacity=".8"/>
    <path d="M-4.2 -6.2 L-5.6 -9 L-1.6 -7.6 L0 -9.6 L1.6 -7.6 L5.6 -9 L4.2 -6.2 Z" fill="#d7b37c" stroke="#7d5a32" stroke-width=".8" stroke-linejoin="round"/>
    <path d="M-4.4 -5.8 Q0 -4.4 4.4 -5.8" fill="none" stroke="#c0392b" stroke-width="1.3" stroke-linecap="round"/>
    ${kreidestern(-2.4, 2.4, 3.4, 0).replace('fill-opacity=".93"', 'fill-opacity="1"')}
    <text x="3.4" y="4.4" font-family="Fredoka, Nunito, sans-serif" font-size="5.6" font-weight="700" fill="#5a3d1e" text-anchor="middle">10</text>
    <path d="M0 -8.8 L0.5 -4.6" stroke="#9aa3a8" stroke-width=".8" stroke-linecap="round"/>
    <circle cx="0" cy="-9.8" r="2.3" fill="#e2574c" stroke="#a8352c" stroke-width=".8"/><circle cx="-.7" cy="-10.5" r=".7" fill="#fff" opacity=".7"/>
  </g>`;
}

// Die Sterne einer Spalte mit der Mitte cx: genau n, einer je gewonnenem Spiel. Sind es mehr als zehn, liegt jeder
// volle Zehner in einem Sternbeutel, gepinnt in Reihen zu vier. Die übrigen Sterne stehen einzeln darunter, in
// Reihen zu fünf. Erst ab mehr als acht Beuteln (über 89 Siegen) steht neben einem Beutel die Zahl der Beutel.
export function sternLage(n) {
  const beutel = n > 10 ? Math.floor(n / 10) : 0;
  return { beutel, einzeln: n - beutel * 10 };
}

function sterne(cx, n) {
  const { beutel, einzeln } = sternLage(n);
  let s = '', y = -7, r = 6.6, dy = 13.6;
  if (beutel > BEUTEL_MAX) {
    s += sternbeutel(cx - 12, -6, -4) + `<text x="${cx + 10}" y="-1" font-family="Fredoka, Nunito, sans-serif" font-size="13" font-weight="600" fill="#f3f1ea" fill-opacity=".92" text-anchor="middle">×${beutel}</text>`;
    y = 14;
  } else if (beutel) {
    for (let j = 0; j < beutel; j += 1) s += sternbeutel(cx - 24 + (j % 4) * 16, -8 + Math.floor(j / 4) * 17, ((j * 29) % 13) - 6);
    const reihen = Math.ceil(beutel / 4);
    y = reihen > 1 ? 26 : 12;
    if (reihen > 1) { r = 5; dy = 10.4; }
  }
  for (let j = 0; j < einzeln; j += 1) {
    const x = cx - 27 + (j % 5) * 13.5, yy = y + Math.floor(j / 5) * dy;
    s += kreidestern(x, yy, r, ((j * 37) % 23) - 11);
  }
  return s;
}

// werte: { eule, ich }: die Sterne. Das Bild rechts zeigt die Figur, die gerade spielt. schild: ein kleines Bild
// (SVG-Text um den Nullpunkt, etwa 20 breit), das auf einem Holzschild oben am Rahmen hängt. So sieht man im
// Baumhaus, zu welchem Spiel eine Tafel gehört.
export function tafelBild({ eule = 0, ich = 0, schild = '' } = {}) {
  const { b, h } = TAFEL_PX, x0 = -b / 2, y0 = -h / 2, r = 7;
  const holz = '#a7743f', dunkel = '#6b4422', hell = '#c99a63';
  const maserung = [-48, -20, 14, 40].map((x) => `M${x} ${y0 + 1.6} q8 1.2 16 0`).join(' ') + [-50, 6, 30].map((x) => `M${x} ${-y0 - 4.6} q10 1.4 20 0`).join(' ');
  const flecken = [[-50, -18, 20, 9, 0.05], [24, 22, 28, 10, 0.06], [-14, 30, 18, 6, 0.04], [52, -30, 14, 8, 0.05]]
    .map(([x, y, rx, ry, o]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${o}"/>`).join('');
  const kopf = (cx, wer) => `<g transform="translate(${cx} -34) scale(0.46)"><circle r="31" fill="#d8dde0" stroke="#9aa3a8" stroke-width="3"/>${stempel(wer)}</g><circle cx="${cx + 10}" cy="-45" r="2.6" fill="#e2574c" stroke="#a8352c" stroke-width="1"/>`;
  return `<rect x="${x0 + 4}" y="${y0 + 5}" width="${b}" height="${h}" rx="5" fill="#0003"/>
  <rect x="${x0}" y="${y0}" width="${b}" height="${h}" rx="5" fill="${holz}" stroke="${dunkel}" stroke-width="2.5"/>
  <path d="${maserung}" fill="none" stroke="${dunkel}" stroke-width="1" opacity=".45"/>
  <path d="M${x0 + 2} ${y0 + 2} H${-x0 - 2}" stroke="${hell}" stroke-width="1.6" opacity=".8"/>
  <rect x="${x0 + r}" y="${y0 + r}" width="${b - 2 * r}" height="${h - 2 * r - 4}" rx="2" fill="#2e4a3c" stroke="#1f3329" stroke-width="2"/>
  <rect x="${x0 + r + 2}" y="${y0 + r + 2}" width="${b - 2 * r - 4}" height="${(h - 2 * r - 4) / 2}" rx="2" fill="#fff" opacity=".035"/>
  ${flecken}
  <path d="M-62 -6 q30 -12 54 -2" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".035"/>
  <path d="M0.5 -46 q-1.2 22 0.4 44 q1 20 -0.6 40" fill="none" stroke="#f3f1ea" stroke-width="1.6" stroke-linecap="round" opacity=".75"/>
  <path d="M-68 -19.5 q34 1.4 68 -0.4 q34 -1 68 0.6" fill="none" stroke="#f3f1ea" stroke-width="1.5" stroke-linecap="round" opacity=".7"/>
  ${kopf(-37, 'eule')}${kopf(37, 'ich')}
  ${sterne(-37, eule)}${sterne(37, ich)}
  <rect x="${x0 + 3}" y="${-y0 - 7}" width="${b - 6}" height="7" rx="2" fill="${hell}" stroke="${dunkel}" stroke-width="1.5"/>
  <rect x="-52" y="${-y0 - 10.5}" width="15" height="3.6" rx="1.6" fill="#f6f4ee" stroke="#cfcac0" stroke-width=".6"/>
  <rect x="-33" y="${-y0 - 10.2}" width="11" height="3.4" rx="1.6" fill="#f6dc6a" stroke="#cfb54a" stroke-width=".6" transform="rotate(-4 -27 ${-y0 - 8.5})"/>
  <rect x="34" y="${-y0 - 14}" width="24" height="7.5" rx="2" fill="#7d5a3c" stroke="#55391f" stroke-width="1"/><rect x="34" y="${-y0 - 8.6}" width="24" height="2.6" rx="1" fill="#e9e4da"/>${schild ? holzschild(y0, schild) : ''}`;
}

// Das Holzschild oben in der Mitte des Rahmens, mit einer Schnur an einem Nagel.
function holzschild(y0, bild) {
  return `<path d="M-13 ${y0 - 4} L0 ${y0 - 17} L13 ${y0 - 4}" fill="none" stroke="#6b4422" stroke-width="1.4"/><circle cy="${y0 - 17}" r="2.2" fill="#9aa3a8" stroke="#5f6770" stroke-width=".8"/>
  <rect x="-19" y="${y0 - 8}" width="38" height="20" rx="5" fill="#e9c98f" stroke="#6b4422" stroke-width="2"/><path d="M-15 ${y0 - 3} q7 1 14 0 M2 ${y0 + 8} q6 1 12 0" fill="none" stroke="#b98a5a" stroke-width=".9"/>
  <g transform="translate(0 ${y0 + 2})">${bild}</g>`;
}

// Die Bilder der Schule als SVG-Text (docs/schule.md): Smileys mit Merkmalen, die Lehrerin, das Klassenzimmer,
// der Zahlenstrahl und die Stellentafel. Kein DOM: Die Funktionen liefern nur Text.
import { MITSCHUELER, LEHRERIN } from './klasse.js';

const TINTE = '#3b2416', RAND = '#e0a21c';

// Was ein Smiley auf dem Kopf oder im Gesicht hat. Gezeichnet um den Kopf mit Radius 40 bei 0 0.
const MERKMAL = {
  kappe: { hinten: '', vorn: '<path d="M-38 -14 Q-36 -46 0 -47 Q36 -46 38 -14Z" fill="#3d8bd3"/><path d="M8 -16 Q40 -22 62 -12 Q44 -6 8 -10Z" fill="#2c6aa6"/><circle cx="0" cy="-46" r="4" fill="#2c6aa6"/>' },
  zoepfe: { hinten: '<path d="M-38 0 q-14 22 -6 44 M38 0 q14 22 6 44" stroke="#8a5a3c" stroke-width="12" stroke-linecap="round" fill="none"/><circle cx="-44" cy="44" r="5" fill="#e23b36"/><circle cx="44" cy="44" r="5" fill="#e23b36"/>', vorn: '<path d="M-38 -10 Q-34 -44 0 -42 Q34 -44 38 -10 Q20 -30 0 -28 Q-20 -30 -38 -10Z" fill="#8a5a3c"/>' },
  locken: { hinten: '', vorn: '<g fill="#2b1a10">' + [-30, -15, 0, 15, 30].map((x) => `<circle cx="${x}" cy="${-36 + Math.abs(x) / 4}" r="12"/>`).join('') + '</g>' },
  schleife: { hinten: '', vorn: '<path d="M-36 -16 Q-30 -42 0 -42 Q30 -42 36 -16 Q18 -30 0 -30 Q-18 -30 -36 -16Z" fill="#d9822b"/><path d="M14 -40 l-16 -10 v20Z M14 -40 l16 -10 v20Z" fill="#e23b36"/><circle cx="14" cy="-40" r="5" fill="#b82a26"/>' },
  strubbel: { hinten: '', vorn: '<path d="M-30 -26 l-6 -22 l14 12 l2 -22 l12 18 l6 -22 l8 22 l12 -18 l0 22 l14 -10 l-6 22Z" fill="#c98a3c"/>' },
  stirnband: { hinten: '', vorn: '<path d="M-38 -16 Q0 -30 38 -16 L37 -6 Q0 -20 -37 -6Z" fill="#e23b36"/><path d="M-36 -24 Q-30 -42 0 -42 Q30 -42 36 -24 Q0 -36 -36 -24Z" fill="#2b1a10"/>' },
  zahnluecke: { hinten: '', vorn: '<path d="M-34 -22 Q-28 -42 0 -42 Q28 -42 34 -22 Q16 -34 0 -32 Q-16 -34 -34 -22Z" fill="#e9c46a"/>' },
  brille: { hinten: '', vorn: '<path d="M-34 -20 Q-28 -42 0 -42 Q28 -42 34 -20 Q16 -32 0 -30 Q-16 -32 -34 -20Z" fill="#2b1a10"/>', augen: '<circle cx="-14" cy="-6" r="11" fill="#fff8" stroke="#2b1a10" stroke-width="3.5"/><circle cx="14" cy="-6" r="11" fill="#fff8" stroke="#2b1a10" stroke-width="3.5"/><path d="M-3 -6 h6" stroke="#2b1a10" stroke-width="3"/>' },
  pony: { hinten: '<path d="M-40 -6 Q-46 30 -30 40 M40 -6 Q46 30 30 40" stroke="#5a3a22" stroke-width="10" fill="none" stroke-linecap="round"/>', vorn: '<path d="M-38 -8 Q-36 -44 0 -44 Q36 -44 38 -8 L28 -18 L18 -12 L8 -18 L-2 -12 L-12 -18 L-22 -12 L-30 -18Z" fill="#5a3a22"/>' },
  scheitel: { hinten: '', vorn: '<path d="M-36 -18 Q-30 -44 4 -42 Q32 -40 37 -14 Q24 -32 -8 -30 Q-22 -28 -36 -18Z" fill="#7a4a24"/><path d="M-8 -41 q4 6 2 12" stroke="#5a3418" stroke-width="2" fill="none"/>' },
  dutt: { hinten: '<circle cx="0" cy="-48" r="16" fill="#6b4a32"/>', vorn: '<path d="M-38 -10 Q-36 -44 0 -42 Q36 -44 38 -10 Q20 -32 0 -32 Q-20 -32 -38 -10Z" fill="#6b4a32"/>', augen: '<rect x="-26" y="-16" width="22" height="16" rx="6" fill="#fff6" stroke="#c0392b" stroke-width="3.5"/><rect x="4" y="-16" width="22" height="16" rx="6" fill="#fff6" stroke="#c0392b" stroke-width="3.5"/><path d="M-4 -9 h8" stroke="#c0392b" stroke-width="3"/>' },
};

// Ein Smiley: Kopf, Pulli, Merkmal. Der Mund ist eine eigene Gruppe, damit er beim Reden wackeln kann.
export function smiley({ farbe, pulli, merkmal }) {
  const m = MERKMAL[merkmal] ?? { hinten: '', vorn: '' };
  const mund = merkmal === 'zahnluecke'
    ? '<path d="M-18 10 Q0 30 18 10Z" fill="#6b2416"/><path d="M-15 11 h11 v5 h-11Z M4 11 h11 v5 h-11Z" fill="#fff"/>'
    : '<path d="M-18 10 Q0 28 18 10" fill="none" stroke="#6b2416" stroke-width="5" stroke-linecap="round"/>';
  return `<g class="smiley"><path d="M-46 92 Q-48 40 0 38 Q48 40 46 92Z" fill="${pulli}"/>${m.hinten}
    <circle r="40" fill="${farbe}" stroke="${RAND}" stroke-width="3"/>
    <g class="augen"><ellipse cx="-14" cy="-6" rx="4.5" ry="6" fill="${TINTE}"/><ellipse cx="14" cy="-6" rx="4.5" ry="6" fill="${TINTE}"/></g>${m.augen ?? ''}
    <circle cx="-26" cy="10" r="6" fill="#f6a07a" opacity=".55"/><circle cx="26" cy="10" r="6" fill="#f6a07a" opacity=".55"/>
    <g class="mund">${mund}</g>${m.vorn}</g>`;
}

// Ein Tisch vor dem Smiley.
const tisch = '<rect x="-80" y="48" width="160" height="16" rx="4" fill="#c58b4e" stroke="#9c6a36" stroke-width="3"/><rect x="-72" y="64" width="8" height="40" fill="#9c6a36"/><rect x="64" y="64" width="8" height="40" fill="#9c6a36"/>';
const heftAufTisch = (x) => `<g transform="translate(${x} 46) rotate(-4)"><rect x="-24" y="-8" width="48" height="10" rx="2" fill="#f2f2f2" stroke="#999" stroke-width="1.5"/></g>`;

// Wo die Mitschüler sitzen: hinten sechs, vorn vier und dazwischen der Platz des Spielers.
export const PLAETZE = [
  [140, 452, 0.8], [320, 452, 0.8], [500, 452, 0.8], [680, 452, 0.8], [860, 452, 0.8], [1040, 452, 0.8],
  [160, 640, 1], [380, 640, 1], [820, 640, 1], [1040, 640, 1],
];
export const MEIN_PLATZ = [600, 640, 1];
export const LEHRERIN_PULT = [1390, 520, 1.05], LEHRERIN_TAFEL = [1185, 470, 1.1];
// Der Sitznachbar des Spielers (der vorn neben ihm sitzt).
export const NACHBAR = MITSCHUELER[7].name;

const uhr = (jetzt) => {
  const h = jetzt.getHours() % 12, m = jetzt.getMinutes();
  const wh = ((h + m / 60) / 12) * 360, wm = (m / 60) * 360;
  return `<g transform="translate(1270 110)"><circle r="54" fill="#fff" stroke="#5a3a22" stroke-width="6"/>
    ${[...Array(12).keys()].map((i) => `<path d="M0 -46 v8" transform="rotate(${i * 30})" stroke="#5a3a22" stroke-width="4"/>`).join('')}
    <path d="M0 0 V-26" transform="rotate(${wh})" stroke="#2b1a10" stroke-width="7" stroke-linecap="round"/>
    <path d="M0 0 V-40" transform="rotate(${wm})" stroke="#2b1a10" stroke-width="4" stroke-linecap="round"/><circle r="5" fill="#2b1a10"/></g>`;
};

// Das Klassenzimmer. Die Mitschüler tragen data-name, die Lehrerin id lehrerin, die Tafel einen Textbereich.
export function klassenzimmer(jetzt = new Date()) {
  const kinder = MITSCHUELER.map((m, i) => {
    const [x, y, s] = PLAETZE[i];
    return `<g class="kind" data-name="${m.name}" transform="translate(${x} ${y}) scale(${s})">${smiley(m)}${tisch}${heftAufTisch(-30 + (i % 3) * 20)}</g>`;
  }).join('');
  const [mx, my, ms] = MEIN_PLATZ;
  return `<svg viewBox="0 0 1600 900" class="klassenzimmer" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="1600" height="560" fill="#f1e6cf"/><rect y="540" width="1600" height="22" fill="#d8c4a0"/>
    <rect y="560" width="1600" height="340" fill="#c99a6b"/>${[620, 700, 790, 890].map((y) => `<path d="M0 ${y} H1600" stroke="#b5875a" stroke-width="3"/>`).join('')}
    <g><rect x="40" y="70" width="270" height="320" rx="8" fill="#bfe3ff" stroke="#fff" stroke-width="14"/><path d="M175 70 V390 M40 230 H310" stroke="#fff" stroke-width="10"/>
      <circle cx="110" cy="140" r="26" fill="#fff6"/><path d="M60 330 q40 -40 80 0 q30 -30 60 0 q40 -36 90 0 V384 H48Z" fill="#8fd14f" opacity=".7"/></g>
    <g><rect x="450" y="40" width="680" height="290" rx="10" fill="#8a5a3c"/><rect x="466" y="56" width="648" height="258" rx="4" fill="#2f5d46"/>
      <rect x="470" y="318" width="640" height="14" rx="4" fill="#a87650"/><rect x="560" y="312" width="40" height="8" rx="2" fill="#fff"/>
      <text id="tafeltext" x="500" y="120" fill="#f4f4ec" font-size="46"></text></g>
    ${uhr(jetzt)}
    <g transform="translate(1380 190)"><rect x="-80" y="0" width="190" height="200" rx="6" fill="#fff" stroke="#e0c99a" stroke-width="4"/>
      <text x="15" y="54" text-anchor="middle" font-size="40" fill="#e23b36">1·1</text>
      ${[0, 1, 2].map((r) => `<text x="15" y="${100 + r * 34}" text-anchor="middle" font-size="24" fill="#2f6f9f">${['3·4=12', '6·7=42', '8·9=72'][r]}</text>`).join('')}</g>
    <g class="pult" transform="translate(1390 560)"><rect x="-190" y="0" width="380" height="22" rx="4" fill="#9c6a36"/><rect x="-180" y="22" width="360" height="110" fill="#b07a44"/>
      <g transform="translate(70 -10)"><rect x="-70" y="-110" width="140" height="96" rx="8" fill="#2b2f38"/><rect x="-62" y="-102" width="124" height="80" rx="4" fill="#7fc4f0"/><rect x="-10" y="-14" width="20" height="14" fill="#2b2f38"/><rect x="-40" y="-2" width="80" height="6" rx="3" fill="#2b2f38"/></g></g>
    <g id="lehrerin" class="lehrerin" style="transform:translate(${LEHRERIN_PULT[0]}px,${LEHRERIN_PULT[1]}px) scale(${LEHRERIN_PULT[2]})">${smiley(LEHRERIN)}</g>
    <g class="pultvorn" transform="translate(1390 560)"><rect x="-190" y="0" width="380" height="22" rx="4" fill="#9c6a36"/></g>
    ${kinder}
    <g id="meinPlatz" class="mein" transform="translate(${mx} ${my}) scale(${ms})"><rect x="-44" y="-10" width="88" height="60" rx="10" fill="#7a8796" opacity=".5"/>${tisch}
      <g class="heft" transform="translate(0 40)"><rect x="-46" y="-26" width="92" height="30" rx="4" fill="#3d8bd3" stroke="#2c6aa6" stroke-width="3"/><rect x="-36" y="-20" width="40" height="8" rx="2" fill="#fff"/><path d="M26 -30 l30 -20" stroke="#f2c230" stroke-width="8" stroke-linecap="round"/></g></g>
  </svg>`;
}

// Der Kopf eines Smileys als kleines Bild für Sprechblasen.
export function kopf(name) {
  const m = MITSCHUELER.find((x) => x.name === name) ?? LEHRERIN;
  return `<svg viewBox="-56 -60 112 112" aria-hidden="true"><g transform="scale(1)">${smiley(m).replace(/<path d="M-46 92[^>]*\/>/, '')}</g></svg>`;
}

// Ein Ausschnitt des Zahlenstrahls. Lange Striche bei jedem fünften, Zahlen an den beschrifteten Strichen,
// Pfeile mit Buchstaben von oben.
export function zahlenstrahl({ striche, beschriftet, pfeile }) {
  const b = 1000, x0 = 40, dx = (b - 2 * x0) / striche, y = 110;
  let s = `<path d="M${x0 - 20} ${y} H${b - x0 + 26}" stroke="#2b1a10" stroke-width="4"/><path d="M${b - x0 + 26} ${y} l-12 -8 v16Z" fill="#2b1a10"/>`;
  for (let i = 0; i <= striche; i += 1) {
    const lang = i % 10 === 0 ? 22 : i % 5 === 0 ? 16 : 10;
    s += `<path d="M${x0 + i * dx} ${y - lang} V${y + lang}" stroke="#2b1a10" stroke-width="${i % 5 === 0 ? 4 : 2.5}"/>`;
  }
  for (const [i, wert] of beschriftet) s += `<text x="${x0 + i * dx}" y="${y + 58}" text-anchor="middle" font-size="34" font-weight="700" fill="#2b1a10">${wert}</text>`;
  for (const [i, name] of pfeile) s += `<path d="M${x0 + i * dx} ${y - 66} V${y - 28}" stroke="#c0392b" stroke-width="5"/><path d="M${x0 + i * dx} ${y - 24} l-9 -14 h18Z" fill="#c0392b"/><text x="${x0 + i * dx}" y="${y - 74}" text-anchor="middle" font-size="32" font-weight="800" fill="#c0392b">${name}</text>`;
  return `<svg class="strahl" viewBox="0 0 ${b} 180" role="img" aria-label="Zahlenstrahl">${s}</svg>`;
}

// Die Stellentafel mit Plättchen (h, z, e) oder leer zum Ausprobieren im Kopf.
export function stellentafel({ h = 0, z = 0, e = 0 } = {}) {
  const spalte = (n, x) => [...Array(n).keys()].map((i) => `<circle cx="${x + 24 + (i % 3) * 26}" cy="${62 + Math.floor(i / 3) * 26}" r="10" fill="#2b1a10"/>`).join('');
  return `<svg class="stellen" viewBox="0 0 300 150" role="img" aria-label="Stellentafel"><rect x="2" y="2" width="296" height="146" fill="#fff" stroke="#2b1a10" stroke-width="3"/>
    <rect x="2" y="2" width="296" height="36" fill="#ccc" stroke="#2b1a10" stroke-width="3"/><path d="M100 2 V148 M200 2 V148" stroke="#2b1a10" stroke-width="3"/>
    ${['H', 'Z', 'E'].map((t, i) => `<text x="${50 + i * 100}" y="30" text-anchor="middle" font-size="24" font-weight="800">${t}</text>`).join('')}
    ${spalte(h, 2)}${spalte(z, 102)}${spalte(e, 202)}</svg>`;
}

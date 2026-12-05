// Die Bilder der Schule als SVG-Text (docs/schule.md): die Smileys der Eulenwelt, die Eule als Lehrerin, das Klassenzimmer,
// der Zahlenstrahl und die Stellentafel. Kein DOM: Die Funktionen liefern nur Text.
import { MITSCHUELER } from './klasse.js';
import { FIG, KOPF_Y } from '../quer/figuren.js';

// Ein Mitschüler am Tisch: die Figur aus der Welt der Eule, so verkleinert, dass der Kopf (Radius 58) etwa so
// groß ist wie ein Kopf mit Radius 40 und bei 0 0 sitzt. Beine und Bauch verschwinden hinter dem Tisch.
const SMILEY_MASS = 40 / 58;
export const figurAmTisch = (figur) => `<g class="smiley" transform="scale(${SMILEY_MASS.toFixed(3)}) translate(0 ${KOPF_Y[figur]})">${FIG[figur]()}</g>`;
// Die Eule als Lehrerin: Sie steht, die Füße unten am Pult, der Kopf etwa auf Höhe der Kinder.
const EULE_MASS = 0.5;
const eule = () => `<g transform="translate(0 72) scale(${EULE_MASS})">${FIG.eule()}</g>`;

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
// figur ist das Profilbild des Kindes: Es sitzt selbst an seinem Platz, mit Heft und Bleistift vor sich.
export function klassenzimmer(jetzt = new Date(), figur = null) {
  const kinder = MITSCHUELER.map((m, i) => {
    const [x, y, s] = PLAETZE[i];
    return `<g class="kind" data-name="${m.name}" transform="translate(${x} ${y}) scale(${s})">${figurAmTisch(m.figur)}${tisch}${heftAufTisch(-30 + (i % 3) * 20)}</g>`;
  }).join('');
  const [mx, my, ms] = MEIN_PLATZ;
  return `<svg viewBox="0 0 1600 900" class="klassenzimmer" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><clipPath id="ueberTisch"><rect x="-300" y="-400" width="600" height="452"/></clipPath></defs>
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
    <g id="lehrerin" class="lehrerin" style="transform:translate(${LEHRERIN_PULT[0]}px,${LEHRERIN_PULT[1]}px) scale(${LEHRERIN_PULT[2]})">${eule()}</g>
    <g class="pultvorn" transform="translate(1390 560)"><rect x="-190" y="0" width="380" height="22" rx="4" fill="#9c6a36"/></g>
    ${kinder}
    <g id="meinPlatz" class="mein" transform="translate(${mx} ${my}) scale(${ms})">${figur && FIG[figur] ? `<g clip-path="url(#ueberTisch)">${figurAmTisch(figur)}</g>` : '<rect x="-44" y="-10" width="88" height="60" rx="10" fill="#7a8796" opacity=".5"/>'}${tisch}
      <g class="heft" transform="translate(0 47)"><rect x="-46" y="-14" width="92" height="14" rx="3" fill="#3d8bd3" stroke="#2c6aa6" stroke-width="3"/><rect x="-36" y="-10" width="40" height="5" rx="2" fill="#fff"/><path d="M30 -10 l34 -12" stroke="#f2c230" stroke-width="7" stroke-linecap="round"/></g></g>
  </svg>`;
}

// Der Kopf eines Mitschülers, der Eule oder (mit figur) des Kindes als kleines Bild für Sprechblasen.
export function kopf(name, figur = null) {
  const m = MITSCHUELER.find((x) => x.name === name), f = m?.figur ?? (name === 'Du' && figur && FIG[figur] ? figur : 'eule');
  return `<svg viewBox="${f === 'eule' ? '-110 -110 220 220' : '-80 -80 160 160'}" aria-hidden="true"><g transform="translate(0 ${KOPF_Y[f]})">${FIG[f]()}</g></svg>`;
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

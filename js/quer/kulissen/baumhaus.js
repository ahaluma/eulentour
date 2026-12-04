// Das Baumhaus der Eule (docs/stationen.md). Diese Datei fasst das DOM nicht an.
//
// Alle Orte stehen in Einheiten der Szene, 20 Felder breit und 9 hoch wie an der Kreuzung. Links steht das
// Nest der Eule, daneben das Regal mit drei Fächern. Rechts ist die Luke mit der Leiter. Eule und Spieler
// stehen hinter dem runden Teppich und sehen, was darauf liegt.
import { MASSSTAB } from '../figuren.js';
import { SPIELER } from '../../besetzung.js';
import { Q, BREITE, ausschnitte, kopfHoehe } from './kreuzung.js';

const WAND = 3.7;
const MASS = (wer) => 0.7 * (MASSSTAB[wer] ?? 1);
// Die Mitte des Teppichs, die Stehplätze von Eule und Spieler und die Möbel.
export const BAUM = { mitte: 10.95, steh: [9.7, 12.2], boden: 4.55, fach: [5.3, 6.55, 7.8], kisten: [7.3, 10.95, 14.6], luke: 17.3, nest: 2.2 };
// Wo die Dinge der drei Spiele liegen. Die Seite der Eule ist links, die des Spielers rechts.
export const SEITE = { eule: 6.9, kind: 15.0 };
// Wohin eine Kiste kommen kann, mit dem Lagewort.
// Die drei Tafeln an der Wand zwischen Regal und Fenster, eine je Spiel in der Reihenfolge der Kisten. Sie sind
// halb so groß wie die Tafel im Kinderzimmer (s); für den Stern kommt die Ansicht 'tafel:1' nah heran (f).
export const TAFELN = { x: [9.55, 11.15, 12.75], y: 1.42, s: 0.5, b: 1.35, h: 0.94, f: 3.4 };
export const PLATZ = { unter: [2.2, 4.3], auf: [6.55, 0.72], neben: [15.5, 4.9], zwischen: [6.55, 3.22], vor: [6.55, 4.75], hinter: [2.2, 2.75] };

export function anordnung() {
  const ort = (i) => ({ x: BAUM.steh[i] * Q, y: BAUM.boden * Q }), steh = (wer, i) => ({ ...ort(i), s: MASS(wer), t: ort(i) });
  return {
    id: 'baumhaus', mass: MASS, q: Q, breite: BREITE * Q, hor: WAND * Q, bs: 0.5, vb: ausschnitte(1600, 720).nah.join(' '),
    eule: steh('eule', 0), spieler: steh(SPIELER, 1), gaeste: [], aus: -9 * Q, rechts: 29 * Q,
  };
}

const feld = (x, y, rx = 0.6, ry = 0.5) => ({ x: x * Q, y: y * Q, rx: rx * Q, ry: ry * Q });

// Ein Ort im Baumhaus als { x, y, rx, ry }, oder null, wenn die Bühne ihn selbst kennt.
//   'steh:0'  die Eule, 'steh:1' der Spieler   'luke', 'luke:unten'  oben und unten an der Leiter   'fenster'
//   'zeug:4'  ein Ding auf dem Teppich   'box:1'  eine Kiste auf dem Teppich   'fach:2'  ihr Fach im Regal
//   'platz:unter'  ein Platz für eine Kiste   'kiste'  die Kiste des Spiels von heute
//   'automat', 'knopf', 'auswurf', 'auto:7'  eine Kugel im Glas   'dose:kind', 'dose:kind:3:5'  ein Platz in der Dose mit fünf   'bahn:5', 'bahn:5:2'
//   'm:3:4'  eine Memorykarte bei drei Spalten   'paar:eule:2'  ein gewonnenes Paar   'reihe:kind:1', 'reihe:kind'
//   'kette:5', 'kette:5:2'  die Kette mit fünf Perlen   'beutel:eule'   'stern:kind:1'
//   'tafel:2'  die Tafel des dritten Spiels   'tafel:2:1'  ihre Spalte des Spielers (0: der Eule)   'vorTafel:2'  wo die Eule beim Malen fliegt
export function ort(o) {
  const B = BAUM, [a, x, y] = String(o).split(':'), i = Number(x), j = Number(y);
  if (a === 'steh') return feld(B.steh[i], B.boden, 0.6, 0.3);
  if (a === 'luke') return x === 'unten' ? feld(B.luke, 7.6, 0.6, 0.3) : feld(B.luke, 5.25, 0.6, 0.3);
  if (a === 'fenster') return feld(14.7, 2.6, 0.6, 0.3);
  if (a === 'zeug') return feld(6.6 + (i % 5) * 1.9 + (i >= 5 ? 0.95 : 0), i >= 5 ? 6.3 : 5.55, 0.45, 0.4);
  if (a === 'box') return feld(B.kisten[i], 7.0, 0.9, 0.6);
  if (a === 'fach') return feld(B.fach[i], 3.22, 0.6, 0.55);
  if (a === 'platz') return feld(...PLATZ[x], 0.9, 0.6);
  if (a === 'kiste') return feld(3.4, 6.6, 0.9, 0.6);
  if (a === 'automat') return feld(B.mitte, 5.45, 1.05, 1.5);
  if (a === 'knopf') return feld(B.mitte, 6.72, 0.5, 0.45);
  if (a === 'auswurf') return feld(B.mitte, 7.35, 0.3, 0.3);
  if (a === 'auto') { const zeile = i < 5 ? 0 : i < 9 ? 1 : 2, n = [5, 4, 3][zeile], k = i - [0, 5, 9][zeile]; return feld(B.mitte + (k - (n - 1) / 2) * 0.42, 6.0 - zeile * 0.42, 0.22, 0.22); }
  if (a === 'dose') { const n = Number(String(o).split(':')[3] ?? 5); return y == null ? feld(SEITE[x], 6.2, 1.4, 0.6) : feld(SEITE[x] - 1.0 + (j % 5) * 0.5, 6.2 + (Math.floor(j / 5) - (n / 5 - 1) / 2) * 0.5, 0.25, 0.25); }
  if (a === 'bahn') return y == null ? feld(14.75, 7.3, i * 0.3 + 0.2, 0.35) : feld(14.75 + (j - (i - 1) / 2) * 0.55, 7.3, 0.27, 0.3);
  if (a === 'm') return feld(B.mitte + ((j % i) - (i - 1) / 2) * 1.15, 5.75 + Math.floor(j / i) * 1.2, 0.4, 0.5);
  if (a === 'paar') return feld((x === 'eule' ? 5.6 : 15.35) + (j % 2) * 0.95, 5.5 + Math.floor(j / 2) * 0.75, 0.5, 0.5);
  if (a === 'reihe') return y == null ? feld(B.mitte, x === 'eule' ? 5.8 : 7.0, 3.6, 0.55) : feld(8.0 + j * 1.15, x === 'eule' ? 5.8 : 7.0, 0.5, 0.5);
  if (a === 'kette') return y == null ? feld(B.mitte, 6.4, i * 0.34 + 0.5, 0.5) : feld(B.mitte + (j - (i - 1) / 2) * 0.64, 6.4, 0.3, 0.35);
  if (a === 'beutel') return feld(SEITE[x], 6.3, 0.6, 0.55);
  if (a === 'tafel') { const T = TAFELN, tx = T.x[i]; return y == null ? feld(tx, T.y, T.b / 2, T.h / 2) : feld(tx + (j ? 0.31 : -0.31), T.y + 0.1, 0.31, 0.3); }
  if (a === 'vorTafel') return feld(TAFELN.x[i] + (i === 2 ? 2.5 : -2.5), 3.1, 0.6, 0.3);
  if (a === 'stern') return feld(SEITE[x] - 0.6 + j * 0.6, 7.3, 0.3, 0.3);
  return null;
}

// Automat, Dosen, Bahn, Schnur und Kisten liegen unter den Kugeln, Karten und Perlen.
export const EBENE = { spieltafel: 'sitze', automat: 'kisten', kugeldose: 'kisten', kugelbahn: 'kisten', schnur: 'kisten', spielekiste: 'kisten', beutel: 'kisten' };

const holz = '#b98a5a', holzRand = '#8a6248', boden = '#d2a878';
const dielen = () => { let d = ''; for (let y = WAND + 0.9; y < 9; y += 0.9) d += `M-6000 ${y * Q} H6000 `; return d; };

function wand() {
  const B = BAUM, w = WAND * Q;
  let bretter = '', lichter = '';
  for (let x = -2; x < 24; x += 1.6) bretter += `M${x * Q} -2000 V${w} `;
  for (let i = 0; i < 12; i += 1) { const x = 0.9 + i * 1.62, y = 0.42 + Math.sin(i * 1.05) * 0.1 + 0.18; lichter += `<circle cx="${x * Q}" cy="${y * Q}" r="9" fill="${['#ffe08a', '#f7a8c4', '#9fd8ff'][i % 3]}" stroke="#fff" stroke-width="2"/>`; }
  const buecher = [[4.75, '#d9534f', 46], [5.0, '#3d8bd3', 56], [5.25, '#6fae4a', 40], [5.5, '#f2a23a', 52]].map(([x, f, h]) => `<rect x="${x * Q}" y="${2.38 * Q - h}" width="13" height="${h}" rx="2" fill="${f}" stroke="#2b1a1066" stroke-width="2"/>`).join('');
  return `<rect x="-6000" y="-2000" width="12000" height="${2000 + w}" fill="#e7cfa3"/><path d="${bretter}" stroke="#d3b683" stroke-width="3"/>
  <rect x="-6000" y="${w}" width="12000" height="3000" fill="${boden}"/><path d="${dielen()}" stroke="#bd9160" stroke-width="2"/><path d="M-6000 ${w} H6000" stroke="${holzRand}" stroke-width="8"/>
  <path d="M${0.4 * Q} ${0.45 * Q} Q${10 * Q} ${0.95 * Q} ${19.6 * Q} ${0.45 * Q}" fill="none" stroke="#5f6770" stroke-width="2.5"/>${lichter}
  <rect x="${4.5 * Q}" y="${1.25 * Q}" width="${4.1 * Q}" height="${(WAND + 0.15 - 1.25) * Q}" rx="8" fill="#f1dcb6" stroke="${holzRand}" stroke-width="3"/><path d="M${4.5 * Q} ${2.4 * Q} H${8.6 * Q}" stroke="${holzRand}" stroke-width="6"/>
  ${buecher}<circle cx="${7.0 * Q}" cy="${1.95 * Q}" r="20" fill="#8fc4e8" stroke="#3f6fa8" stroke-width="3"/><path d="M${7.0 * Q - 12} ${1.95 * Q - 4} q8 -10 16 0 q-4 10 -12 8Z" fill="#7fc39a"/><path d="M${7.0 * Q} ${1.95 * Q + 20} v8 M${7.0 * Q - 12} ${2.4 * Q - 3} h24" stroke="${holzRand}" stroke-width="4" stroke-linecap="round"/>
  <path d="M${8.0 * Q} ${2.38 * Q} q-8 -30 4 -50 q10 22 -4 50" fill="#c9b8d8" stroke="#8f7aa8" stroke-width="2"/>
  <rect x="${1.1 * Q}" y="${0.95 * Q}" width="${1.9 * Q}" height="${1.5 * Q}" rx="6" fill="#263a5e" stroke="#fff" stroke-width="7"/><circle cx="${2.25 * Q}" cy="${1.6 * Q}" r="24" fill="#ffe9a8"/><circle cx="${2.42 * Q}" cy="${1.5 * Q}" r="21" fill="#263a5e"/>
  <circle cx="${1.5 * Q}" cy="${1.3 * Q}" r="3" fill="#fff"/><circle cx="${2.75 * Q}" cy="${2.15 * Q}" r="3" fill="#fff"/><circle cx="${1.6 * Q}" cy="${2.1 * Q}" r="2" fill="#fff"/>
  <circle cx="${14.7 * Q}" cy="${1.75 * Q}" r="${1.05 * Q}" fill="#bfe6f5" stroke="${holzRand}" stroke-width="9"/><path d="M${14.7 * Q} ${0.7 * Q} v${2.1 * Q} M${13.65 * Q} ${1.75 * Q} h${2.1 * Q}" stroke="${holzRand}" stroke-width="5"/>
  <path d="M${13.8 * Q} ${1.0 * Q} q18 -6 30 8 q-20 8 -30 -8Z M${15.2 * Q} ${0.95 * Q} q20 0 26 16 q-22 2 -26 -16Z M${13.9 * Q} ${2.3 * Q} q16 -12 30 -2 q-16 12 -30 2Z" fill="#6fae4a" stroke="#4a8a34" stroke-width="2"/>
  <path d="M${16.35 * Q} ${WAND * Q} L${16.75 * Q} ${2.75 * Q} M${16.75 * Q} ${WAND * Q} L${16.75 * Q} ${2.75 * Q} M${17.15 * Q} ${WAND * Q} L${16.75 * Q} ${2.75 * Q}" stroke="#5f6770" stroke-width="4" stroke-linecap="round"/>
  <g transform="translate(${16.75 * Q} ${2.72 * Q}) rotate(-28)"><rect x="-44" y="-9" width="70" height="18" rx="5" fill="#c98548" stroke="#7d4a22" stroke-width="3"/><rect x="-58" y="-12" width="18" height="24" rx="4" fill="#f2c230" stroke="#a9843c" stroke-width="3"/></g>
  <ellipse cx="${B.mitte * Q}" cy="${6.75 * Q}" rx="${5.2 * Q}" ry="${1.75 * Q}" fill="#c7b3e0" stroke="#9c86bd" stroke-width="6"/><ellipse cx="${B.mitte * Q}" cy="${6.75 * Q}" rx="${4.5 * Q}" ry="${1.4 * Q}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="10 12" opacity=".7"/>
  <ellipse cx="${B.luke * Q}" cy="${5.3 * Q}" rx="${0.95 * Q}" ry="${0.36 * Q}" fill="#4a3320" stroke="${holzRand}" stroke-width="5"/>
  <path d="M${(B.luke - 0.5) * Q} ${5.55 * Q} V${3.95 * Q} M${(B.luke + 0.5) * Q} ${5.55 * Q} V${3.95 * Q}" stroke="${holz}" stroke-width="9" stroke-linecap="round"/><path d="M${(B.luke - 0.5) * Q} ${4.35 * Q} h${Q} M${(B.luke - 0.5) * Q} ${4.95 * Q} h${Q}" stroke="${holz}" stroke-width="7" stroke-linecap="round"/>`;
}

// Was vor den Figuren liegt: das Nest der Eule und der Boden vor der Luke. Wer die Leiter heraufkommt,
// taucht hinter diesem Stück Boden auf.
function vorn() {
  const B = BAUM, n = B.nest * Q;
  let zweige = '', d = '';
  for (let i = 0; i < 9; i += 1) zweige += `M${n - 96 + i * 24} ${3.5 * Q + (i % 2) * 8} q14 ${16 + (i % 3) * 6} 34 ${6 - (i % 2) * 10} `;
  for (let y = WAND + 0.9; y < 9; y += 0.9) if (y > 5.3) d += `M${(B.luke - 1.1) * Q} ${y * Q} h${2.2 * Q} `;
  return `<path d="M${n - 84} ${3.95 * Q} V${4.5 * Q} M${n + 84} ${3.95 * Q} V${4.5 * Q}" stroke="${holzRand}" stroke-width="10" stroke-linecap="round"/>
  <path d="M${n - 112} ${3.38 * Q} Q${n} ${3.2 * Q} ${n + 112} ${3.38 * Q} Q${n + 104} ${4.08 * Q} ${n} ${4.08 * Q} Q${n - 104} ${4.08 * Q} ${n - 112} ${3.38 * Q}Z" fill="#b98a5a" stroke="${holzRand}" stroke-width="4" stroke-linejoin="round"/>
  <path d="${zweige}" fill="none" stroke="#8a6248" stroke-width="3" stroke-linecap="round" opacity=".7"/><ellipse cx="${n}" cy="${3.4 * Q}" rx="96" ry="13" fill="#f6efe2" stroke="#d9cbb3" stroke-width="3"/>
  <rect x="${(B.luke - 1.1) * Q}" y="${5.34 * Q}" width="${2.2 * Q}" height="${3.8 * Q}" fill="${boden}"/><path d="${d}" stroke="#bd9160" stroke-width="2"/>
  <path d="M${(B.luke - 0.95) * Q} ${5.32 * Q} Q${B.luke * Q} ${5.72 * Q} ${(B.luke + 0.95) * Q} ${5.32 * Q}" fill="none" stroke="${holzRand}" stroke-width="5"/>`;
}

export function male() {
  return { welt: wand(), sitze: '', vorn: vorn() };
}

// Die weite Ansicht wie an der Kreuzung und je Tafel eine nahe, in der die Tafel groß in der Mitte hängt.
export function baumhausAusschnitte(breite, hoehe) {
  const a = ausschnitte(breite, hoehe), [x0, y0, b, h] = a.nah, nb = b / TAFELN.f, nh = h / TAFELN.f, zwischen = (v, min, max) => Math.max(min, Math.min(max, v));
  for (const [i, x] of TAFELN.x.entries()) a[`tafel:${i}`] = [zwischen(x * Q - nb / 2, x0, x0 + b - nb), zwischen(TAFELN.y * Q - nh / 2, y0, y0 + h - nh), nb, nh];
  return a;
}

export function baumhausstelle() {
  return { id: 'baumhaus', LAYOUT: anordnung(), male, ort, EBENE, kopfHoehe, ausschnitte: baumhausAusschnitte };
}

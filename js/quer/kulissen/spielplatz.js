// Der Spielplatz (docs/spielplatz-verlauf.md). Diese Datei fasst das DOM nicht an.
//
// Alle Orte stehen in Einheiten der Szene. Der Inhalt ist 20 Felder breit und 9 hoch wie an der Kreuzung,
// unten bleibt die Leiste für Karten, Daumen und Weiter frei. Die Gruppe kommt von links, von der Brücke.
// Sie steht oben links auf dem Weg; das Gerät des Besuchs steht groß unten vor ihr. Vier Formen:
//   'rutsche'  die Rutsche mit der Schlange davor      'frosch'   der Teich mit elf Seerosen, null bis zehn
//   'eis'      der Eiswagen, die Bank und der Mülleimer  'wippe'    Wippe, Messlatte und Sandkasten
import { MASSSTAB } from '../figuren.js';
import { SPIELER } from '../../besetzung.js';
import { Q, BREITE, ausschnitte, kopfHoehe } from './kreuzung.js';
import { himmel, blumen } from './teich.js';

export { ausschnitte };
const OBEN = 3.55, HOR = 1.5, ZAUN = 2.55;
// Der Maßstab dieser Kulisse; wie groß ein Tier darin steht, sagt sein Profil (MASSSTAB).
const MASS = (wer) => 0.7 * (MASSSTAB[wer] ?? 1);
const WEG = [1.0, 2.6, 4.2];

// Die Rutsche: Die Schlange steht auf BODEN, der Erste bei VORN. Die Leiter führt auf den Turm, die Bahn nach rechts.
export const RUTSCHE = { boden: 7.0, vorn: 9.0, schritt: 1.5, weit: 1.85, leiter: 10.6, turm: 4.3, oben: 11.65, unten: 17.5, fuss: 7.25, sitz: { x: 13.75, y: 3.3 } };
// So viele passen in die Schlange: eng und weit.
export const SCHLANGE_MAX = 6, WEIT_MAX = 5;
// Der Froschteich: elf Seerosen in einer geraden Reihe, die erste (null) bei AB, jede BREIT weiter, alle auf Y.
// Die Zahl steht vorn auf dem Blatt, der Frosch sitzt dahinter. Die Zehn ist das große Blatt, auf dem Pips Mama
// wartet. Die Gruppe steht oben am Ufer, die Eule sitzt auf dem Pfahl bei SITZ.
export const TEICH = { ab: 1.5, breit: 1.7, n: 10, y: 6.45, rx: 0.76, ry: 0.4, wasser: [0.7, 5.05, 19.3, 7.62], sitz: { x: 10.3, y: 2.6 }, ufer: [1.1, 2.7] };
// Der Eiswagen steht bei WAGEN, seine Theke liegt auf THEKE. Der Verkäufer steht dahinter, die Schlange links davor.
export const EISWAGEN = { x: 14.6, y: 7.2, theke: 5.47, hinter: { x: 15.7, y: 6.45 }, schlange: 11.0, schritt: 1.25, bank: [6.6, 8.2, 9.8], muell: 11.7 };
// Die Wippe steht bei x; die Sitze sind ARM Felder vom Bock entfernt. Die Messlatte hat ihren Strich zwischen
// Katze und Eichhörnchen (docs/tierprofile.md): 177 von 250.
export const WIPPE = { x: 6.0, y: 7.2, arm: 2.3, hoch: 0.85, kipp: 0.37, latte: 10.6, boden: 7.1, strich: 177 };
export const SAND = { x0: 12.9, x1: 19.5, y0: 5.9, y1: 7.55 };
export const blattX = (n) => TEICH.ab + n * TEICH.breit;

// Die Anordnung. form: 'rutsche', 'frosch', 'eis' oder 'wippe'. orte: wo die Kinder stattdessen stehen ([Feld, y]).
// form: wie oben. kinder: die Tiere, die schon auf dem Spielplatz sind; sie
// stehen der Reihe nach in der Schlange (weit: mit Abstand).
export function anordnung(gast = null, { form = 'rutsche', kinder = [], weit = false, orte = null } = {}) {
  const steh = (wer, feld, y = OBEN) => ({ x: feld * Q, y: y * Q, s: MASS(wer), t: { x: feld * Q, y: y * Q } });
  return {
    id: 'spielplatz', form, mass: MASS, q: Q, breite: BREITE * Q, hor: HOR * Q, bs: 0.5, vb: ausschnitte(1600, 720).nah.join(' '),
    eule: steh('eule', 4.2), spieler: steh(SPIELER, WEG[0]),
    gaeste: [steh(gast, WEG[1]), ...kinder.map((k, i) => (orte ? steh(k, ...orte[i]) : steh(k, RUTSCHE.vorn - i * (weit ? RUTSCHE.weit : RUTSCHE.schritt), RUTSCHE.boden)))],
    aus: -9 * Q, rechts: 29 * Q,
  };
}

const feld = (x, y, rx = 0.6, ry = 0.5) => ({ x: x * Q, y: y * Q, rx: rx * Q, ry: ry * Q });

// Ein Ort auf dem Spielplatz als { x, y, rx, ry }, oder null, wenn die Bühne ihn selbst kennt.
//   'weg:0', 'weg:1', 'weg:2'  oben auf dem Weg   'links', 'rechts'  außerhalb des Bildes   'hinten'  links außerhalb, am Boden
// An der Rutsche:
//   'reihe:2'  der dritte Platz der Schlange   'weit:2'  derselbe, wenn alle weit auseinander stehen
//   'stelle:2', 'stelle:weit:2'  der Platz zum Antippen   'leiter:1'  eine Sprosse   'oben', 'unten', 'ab:0' bis 'ab:2'
//   'vorbei' und 'heim'  vorn an der Schlange vorbei und links hinaus
//   'leiter' und 'bahn' zum Antippen   'an:rutsche'  die Eule auf dem Pfosten
// Am Froschteich:
//   'blatt:4'  die Seerose zum Antippen   'zahl:4'  ihre Zahl   'pip:4'  wo Pip darauf sitzt   'mama'  Pips Mama auf der Zehn
//   'fliege:4'  eine Fliege über der Seerose   'fliege:aus'  rechts oben außerhalb   'summt:4'  hoch über der Seerose
//   'wasser:0', 'wasser:1'  wo die Frösche untertauchen   'ufer:0', 'ufer:1'  Gast und Spieler am Ufer
//   'wind:1'  ein Blatt rechts außerhalb   'an:pfahl'  die Eule auf dem Pfahl
export function ort(o, b) {
  const L = b.L, [a, x, y] = String(o).split(':'), i = Number(x), R = RUTSCHE, T = TEICH;
  if (a === 'weg') return feld(WEG[i], OBEN, 0.6, 0.3);
  if (a === 'links') return { x: L.aus, y: OBEN * Q, rx: 40, ry: 20 };
  if (a === 'hinten') return { x: L.aus, y: R.boden * Q, rx: 40, ry: 20 };
  if (a === 'rechts') return { x: L.rechts, y: R.boden * Q, rx: 40, ry: 20 };
  if (a === 'reihe') return feld(R.vorn - i * R.schritt, R.boden, 0.5, 0.3);
  if (a === 'weit') return feld(R.vorn - i * R.weit, R.boden, 0.5, 0.3);
  if (a === 'stelle') return x === 'weit' ? feld(R.vorn - Number(y) * R.weit, R.boden - 1.0, 0.6, 1.15) : feld(R.vorn - i * R.schritt, R.boden - 1.0, 0.6, 1.15);
  if (a === 'leiter') return x == null ? feld(R.leiter, 5.75, 0.55, 1.6) : feld(R.leiter, 6.5 - i * 0.75, 0.4, 0.3);
  if (a === 'oben') return feld(R.oben, R.turm, 0.5, 0.3);
  if (a === 'unten') return feld(R.unten, R.fuss, 0.5, 0.3);
  if (a === 'ab') return [feld(19.0, 6.7, 0.5, 0.3), feld(18.2, 7.3, 0.5, 0.3), feld(16.6, 7.6, 0.5, 0.3)][i];
  if (a === 'vorbei') return feld(9.0, 7.3, 0.5, 0.3);
  if (a === 'heim') return { x: L.aus, y: 7.3 * Q, rx: 40, ry: 20 };
  if (a === 'bahn') return feld(14.9, 5.85, 2.3, 1.3);
  if (a === 'an') return x === 'pfahl' ? { x: T.sitz.x * Q, y: T.sitz.y * Q, rx: 20, ry: 10 } : { x: R.sitz.x * Q, y: R.sitz.y * Q, rx: 20, ry: 10 };
  if (L.form === 'frosch') { const p = teichOrt(a, x, i); if (p) return p; }
  if (L.form === 'eis') { const p = eisOrt(a, x, y, L); if (p) return p; }
  if (L.form === 'wippe') { const p = wippeOrt(a, x, y); if (p) return p; }
  if (a === 'wind') return feld(22 + i, 3.6 + i * 0.5);
  return null;
}

// Am Froschteich, siehe oben.
function teichOrt(a, x, i) {
  const T = TEICH;
  if (a === 'blatt') return feld(blattX(i), T.y, 0.8, 0.75);
  if (a === 'zahl') return feld(blattX(i), T.y + 0.12, 0.42, 0.26);
  if (a === 'pip') return feld(blattX(i) - (i === T.n ? 0.3 : 0), T.y - 0.12, 0.35, 0.3);
  if (a === 'mama') return feld(blattX(T.n) + 0.38, T.y - 0.1, 0.45, 0.35);
  if (a === 'fliege') return x === 'aus' ? feld(21.5, 3.4, 0.3, 0.3) : feld(blattX(i) + 0.2, T.y - 1.4, 0.3, 0.3);
  if (a === 'summt') return feld(blattX(i), 4.45, 0.3, 0.3);
  if (a === 'wasser') return feld(blattX(T.n) + (i ? 0.4 : -0.32), T.y + 0.25, 0.3, 0.2);
  if (a === 'ufer') return feld(T.ufer[i], OBEN + 0.25, 0.6, 0.3);
  return null;
}

// Am Eiswagen:
//   'wagen', 'wagen:aus'  der Wagen, und rechts außerhalb   'hinter', 'hinter:aus'  der Verkäufer hinter der Theke
//   'schlange:1'  ein Platz in der Reihe   'sorte:1'  ein Becher in der Theke   'halter:2'  eine Waffel im Halter
//   'theke:3'  eine Kugel vorn an der Theke   'muster:5'  eine Kugel in der langen Reihe   'tafel', 'rolle'   'bank:1'  ein Platz auf der Bank   'muell'
function eisOrt(a, x, y, L) {
  const E = EISWAGEN, i = Number(x);
  if (a === 'wagen') return x === 'aus' ? { x: L.rechts, y: E.y * Q, rx: 190, ry: 130 } : { x: E.x * Q, y: E.y * Q, rx: 190, ry: 130 };
  if (a === 'hinter') return x === 'aus' ? { x: L.rechts + (E.hinter.x - E.x) * Q, y: E.hinter.y * Q, rx: 40, ry: 20 } : feld(E.hinter.x, E.hinter.y, 0.5, 0.3);
  if (a === 'schlange') return feld(E.schlange - i * E.schritt, 7.0, 0.5, 0.3);
  if (a === 'sorte') return feld(15.0 + i * 0.72, E.theke - 0.22, 0.4, 0.4);
  if (a === 'halter') return feld(12.75 + i * 0.52, E.theke - 0.5, 0.3, 0.55);
  if (a === 'theke') return feld(12.95 + i * 0.6, E.theke + 0.75, 0.28, 0.28);
  // Eine lange Reihe Kugeln vorn an der Theke (Muster): sieben Plätze, enger als 'theke', links vom gemalten Eis.
  if (a === 'muster') return feld(12.75 + i * 0.5, E.theke + 0.75, 0.25, 0.27);
  if (a === 'tafel') return feld(12.0, 4.35, 0.5, 0.45);
  if (a === 'rolle') return feld(12.35, 5.9, 0.35, 0.4);
  if (a === 'bank') return feld(E.bank[i], 3.75, 0.5, 0.3);
  if (a === 'muell') return feld(E.muell, 3.15, 0.4, 0.5);
  return null;
}

// An Wippe und Sandkasten:
//   'wippe'  der Bock   'ws:0:mitte'  der linke Sitz, waagrecht ('unten', 'oben'; 'ws:1:…' der rechte)
//   'wd:0:unten'  wo die Eule sitzt, wenn sie sich links dazusetzt   'wt:0'  der Sitz zum Antippen
//   'latte'  an der Messlatte   'strich'  der rote Strich   'an:latte'  die Eule oben darauf
//   'sand:0'  hinter dem Sandkasten   'form', 'ueber:form', 'haufen', 'bau', 'wahl:1', 'eimer:0', 'schaufel'
//   'rand:2'  ein Kuchen auf dem Rand   'teil:0:1'  ein Kuchen vor dem Gast (teil:1 vor dem Spieler)   'an:sand'
function wippeOrt(a, x, y) {
  const W = WIPPE, i = Number(x), seite = i === 0 ? -1 : 1, hub = { unten: W.kipp, oben: -W.kipp, mitte: 0 };
  if (a === 'wippe') return feld(W.x, W.y, 2.7, 0.6);
  if (a === 'ws') return feld(W.x + seite * W.arm, W.y - W.hoch + hub[y], 0.5, 0.3);
  if (a === 'wd') return feld(W.x + seite * 1.25, W.y - W.hoch + hub[y] * 0.55, 0.4, 0.3);
  if (a === 'wt') return feld(W.x + seite * W.arm, W.y - W.hoch - 0.9, 0.7, 1.2);
  if (a === 'latte') return feld(W.latte + 0.95, W.boden, 0.5, 0.3);
  if (a === 'strich') return { x: W.latte * Q, y: W.boden * Q - 0.7 * W.strich, rx: 30, ry: 12 };
  if (a === 'an' && x === 'latte') return { x: W.latte * Q, y: 3.75 * Q, rx: 20, ry: 10 };
  if (a === 'an' && x === 'sand') return { x: 19.45 * Q, y: 4.95 * Q, rx: 20, ry: 10 };
  if (a === 'sand') return feld(i === 0 ? 14.0 : 16.3, 5.75, 0.5, 0.3);
  if (a === 'form') return feld(14.0, 6.95, 0.55, 0.35);
  if (a === 'ueber') return feld(14.0, 6.45, 0.4, 0.3);
  if (a === 'haufen') return feld(15.3, 7.05, 0.5, 0.3);
  if (a === 'bau') return feld(16.4, 6.8, 0.6, 0.5);
  if (a === 'wahl') return feld(15.2 + i * 1.1, 6.6, 0.5, 0.5);
  if (a === 'eimer') return i === 0 ? feld(17.9, 6.6, 0.4, 0.4) : feld(18.8, 6.65, 0.5, 0.5);
  if (a === 'schaufel') return feld(17.6, 7.15, 0.3, 0.4);
  if (a === 'rand') return feld(13.35 + i * 0.85, 7.35, 0.42, 0.3);
  if (a === 'teil') return feld((i === 0 ? 13.15 : 15.55) + Number(y) * 0.6, 6.35, 0.3, 0.3);
  return null;
}

// Der Wagen steht über den Figuren: So sieht man den Verkäufer hinter der Theke.
export const EBENE = { eiswagen: 'vorn', eiswagenzu: 'vorn', wippe: 'sitze' };

const zaun = () => {
  let s = `<path d="M-6000 ${(ZAUN - 0.55) * Q} H6000 M-6000 ${(ZAUN - 0.2) * Q} H6000" stroke="#c9955c" stroke-width="9"/>`;
  for (let x = -3; x < 30; x += 1.15) s += `<path d="M${x * Q} ${ZAUN * Q} V${(ZAUN - 0.85) * Q} l10 -12 l10 12 V${ZAUN * Q}Z" fill="#e2b77f" stroke="#a9743c" stroke-width="2"/>`;
  return s;
};
const pfahl = (p) => `<path d="M${p.x * Q} ${(ZAUN + 0.1) * Q} V${p.y * Q}" stroke="#8a6248" stroke-width="12" stroke-linecap="round"/><path d="M${p.x * Q - 18} ${p.y * Q} h36" stroke="#8a6248" stroke-width="8" stroke-linecap="round"/>`;

function rutsche() {
  const R = RUTSCHE, lx = R.leiter * Q, ty = R.turm * Q, fy = (R.fuss + 0.1) * Q, x0 = (R.oben - 0.75) * Q, x1 = (R.oben + 0.75) * Q, ux = (R.unten + 0.5) * Q;
  let sprossen = '';
  for (let j = 0; j < 4; j += 1) sprossen += `M${lx - 22} ${(6.55 - j * 0.75) * Q + 30} h44 `;
  return `<ellipse cx="${(R.oben + 3) * Q}" cy="${fy + 8}" rx="${4.4 * Q}" ry="16" fill="#0002"/>
  <g stroke="#8e9ba8" stroke-width="10" stroke-linecap="round"><path d="M${x0 + 6} ${fy} V${ty - 6} M${x1 - 6} ${fy} V${ty - 6}"/></g>
  <path d="M${x1 - 10} ${ty + 6} Q${(R.oben + 3.2) * Q} ${ty + 20} ${(R.unten - 1.2) * Q} ${fy - 34} Q${(R.unten - 0.3) * Q} ${fy - 6} ${ux} ${fy - 8}" fill="none" stroke="#c94a48" stroke-width="30" stroke-linecap="round"/>
  <path d="M${x1 - 10} ${ty + 2} Q${(R.oben + 3.2) * Q} ${ty + 16} ${(R.unten - 1.2) * Q} ${fy - 38} Q${(R.unten - 0.3) * Q} ${fy - 10} ${ux} ${fy - 12}" fill="none" stroke="#f25f5c" stroke-width="20" stroke-linecap="round"/>
  <rect x="${x0 - 6}" y="${ty}" width="${x1 - x0 + 12}" height="14" rx="5" fill="#b98a5a" stroke="#8a6248" stroke-width="3"/>
  <g stroke="#8e9ba8" stroke-width="8" stroke-linecap="round" fill="none"><path d="M${lx - 22} ${fy} V${ty - 4} M${lx + 22} ${fy} V${ty - 4}"/><path d="${sprossen}" stroke-width="7"/></g>
  <path d="M${R.sitz.x * Q} ${ty + 8} V${R.sitz.y * Q}" stroke="#8e9ba8" stroke-width="10" stroke-linecap="round"/><path d="M${R.sitz.x * Q - 18} ${R.sitz.y * Q} h36" stroke="#8e9ba8" stroke-width="8" stroke-linecap="round"/>`;
}

// Eine Seerose mit Zahl: ein rundes Blatt mit einer Kerbe. gross: das Blatt von Pips Familie, mit Blüte.
function seerose(n, gross = false) {
  const T = TEICH, x = blattX(n) * Q, y = T.y * Q, rx = (gross ? 0.84 : T.rx) * Q, ry = (gross ? 0.46 : T.ry) * Q;
  const bluete = gross ? `<g transform="translate(${x + rx * 0.7} ${y - ry * 0.5})"><path d="M0 0 L-9 -16 L-3 -8 L0 -20 L3 -8 L9 -16Z" fill="#ff9ec4" stroke="#d96b98" stroke-width="2" stroke-linejoin="round"/><circle cx="0" cy="-6" r="3.5" fill="#ffd23f"/></g>` : '';
  return `<ellipse cx="${x}" cy="${y + 5}" rx="${rx}" ry="${ry}" fill="#2f7fa8" opacity=".35"/>
    <path d="M${x} ${y} L${x + rx * 0.5} ${y - ry * 0.866} A${rx} ${ry} 0 1 0 ${x + rx * 0.866} ${y - ry * 0.5}Z" fill="#6cbf45" stroke="#3f8a2b" stroke-width="3" stroke-linejoin="round"/>
    <path d="M${x} ${y} L${x - rx * 0.6} ${y + ry * 0.3} M${x} ${y} L${x + rx * 0.1} ${y + ry * 0.8}" stroke="#4f9a35" stroke-width="2" opacity=".6"/>${bluete}
    <text x="${x}" y="${y + ry * 0.5 + 10}" text-anchor="middle" font-size="36" font-weight="800" fill="#fff" stroke="#2f6a1f" stroke-width="5" paint-order="stroke" style="font-family:inherit">${n}</text>`;
}

// Der Teich: Wasser vor dem Ufer, Schilf an den Rändern, die elf Seerosen in einer Reihe.
function teich() {
  const T = TEICH, [x0, y0, x1, y1] = T.wasser.map((v) => v * Q);
  let s = `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="60" fill="#8fd0ec" stroke="#c9b48a" stroke-width="10"/>
  <path d="M${x0 + 80} ${y0 + 40} q30 -8 60 0 M${x0 + 420} ${y1 - 30} q40 -8 80 0 M${x1 - 300} ${y0 + 36} q30 -8 60 0 M${x1 - 640} ${y1 - 26} q30 -8 60 0" stroke="#fff" stroke-width="4" fill="none" opacity=".6" stroke-linecap="round"/>`;
  for (const [x, h] of [[0.85, 70], [1.05, 90], [19.1, 80], [18.9, 64]]) s += `<path d="M${x * Q} ${y0 + 30} q-6 ${-h / 2} 2 ${-h}" stroke="#4f8f3a" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="${x * Q + 2}" cy="${y0 + 30 - h - 12}" rx="6" ry="16" fill="#7a5230"/>`;
  for (let n = 0; n <= T.n; n += 1) s += seerose(n, n === T.n);
  return s;
}

function eisplatz() {
  const E = EISWAGEN, x0 = (E.bank[0] - 0.8) * Q, x1 = (E.bank[2] + 0.8) * Q, y = 3.75 * Q, mx = E.muell * Q;
  return `<g stroke="#8a6248" stroke-width="9" stroke-linecap="round"><path d="M${x0 + 20} ${y + 6} v26 M${x1 - 20} ${y + 6} v26"/></g>
  <rect x="${x0}" y="${y - 6}" width="${x1 - x0}" height="14" rx="6" fill="#c9955c" stroke="#8a6248" stroke-width="3"/><rect x="${x0}" y="${y - 52}" width="${x1 - x0}" height="12" rx="6" fill="#c9955c" stroke="#8a6248" stroke-width="3"/><rect x="${x0}" y="${y - 32}" width="${x1 - x0}" height="12" rx="6" fill="#c9955c" stroke="#8a6248" stroke-width="3"/>
  <path d="M${mx - 20} ${3.2 * Q} H${mx + 20} L${mx + 15} ${3.95 * Q} H${mx - 15}Z" fill="#6f7f8c" stroke="#4c5a66" stroke-width="3" stroke-linejoin="round"/><rect x="${mx - 24}" y="${3.2 * Q - 8}" width="48" height="10" rx="5" fill="#4c5a66"/>
  <path d="M${0.6 * Q} ${6.55 * Q} H${19.4 * Q} V${7.6 * Q} H${0.6 * Q}Z" fill="#ead9b8" opacity=".85"/>`;
}

function wippenplatz() {
  const W = WIPPE, S = SAND, lx = W.latte * Q, ly = W.boden * Q, strich = ly - 0.7 * W.strich;
  let marken = '';
  for (let h = 40; h < 190; h += 30) marken += `M${lx - 9} ${ly - h} h18 `;
  return `<path d="M${2.6 * Q} ${6.9 * Q} H${9.4 * Q} V${7.55 * Q} H${2.6 * Q}Z" fill="#ead9b8" opacity=".85"/>
  <rect x="${lx - 9}" y="${3.75 * Q}" width="18" height="${ly - 3.75 * Q}" rx="5" fill="#fffaf0" stroke="#8a6248" stroke-width="3"/><path d="${marken}" stroke="#8a7a66" stroke-width="3"/>
  <path d="M${lx - 22} ${strich} h44" stroke="#e23b36" stroke-width="8" stroke-linecap="round"/><path d="M${lx - 18} ${3.75 * Q} h36" stroke="#8a6248" stroke-width="8" stroke-linecap="round"/>
  <rect x="${S.x0 * Q}" y="${S.y0 * Q}" width="${(S.x1 - S.x0) * Q}" height="${(S.y1 - S.y0) * Q}" rx="14" fill="#f0dca8" stroke="#a9743c" stroke-width="10"/>
  <path d="M${15.3 * Q - 40} ${7.2 * Q} q40 -46 80 0Z" fill="#e3c88f" stroke="#b9975a" stroke-width="2"/>
  <path d="M${19.45 * Q} ${S.y1 * Q} V${4.95 * Q}" stroke="#a9743c" stroke-width="12" stroke-linecap="round"/><path d="M${19.45 * Q - 18} ${4.95 * Q} h36" stroke="#a9743c" stroke-width="8" stroke-linecap="round"/>`;
}

// Der Hintergrund als SVG-Text: { welt, sitze, vorn }.
export function male(L) {
  const hor = L.hor, rut = L.form === 'rutsche';
  const sand = rut ? `<path d="M${0.6 * Q} ${6.55 * Q} H${19.4 * Q} V${7.6 * Q} H${0.6 * Q}Z" fill="#ead9b8" opacity=".85"/>` : '';
  const welt = `${himmel(hor)}${zaun()}
  <rect x="-6000" y="${(OBEN - 0.4) * Q}" width="${6000 + 4.9 * Q}" height="${0.75 * Q}" rx="20" fill="#ead9b8"/>
  ${blumen(53, (x, y) => y > ZAUN + 0.3 && y < (rut ? 4.4 : 4.9) && x > 5.2 && (rut ? x < 9.4 || x > 13.9 : L.form === 'frosch' ? y < 4.0 : y > 4.1 && x < 12))}
  ${sand}${{ rutsche, frosch: () => pfahl(TEICH.sitz) + teich(), eis: eisplatz, wippe: wippenplatz }[L.form]()}`;
  return { welt, sitze: '', vorn: '' };
}

// Die Kulisse für einen Besuch. gast: die Figur des Gasts oder null.
export function spielplatzstelle(gast = null, masse = {}) {
  return { id: 'spielplatz', LAYOUT: anordnung(gast, masse), male, ort, EBENE, kopfHoehe, ausschnitte };
}

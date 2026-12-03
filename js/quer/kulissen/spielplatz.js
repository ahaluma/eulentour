// Der Spielplatz (docs/spielplatz-verlauf.md). Diese Datei fasst das DOM nicht an.
//
// Alle Orte stehen in Einheiten der Szene. Der Inhalt ist 20 Felder breit und 9 hoch wie an der Kreuzung,
// unten bleibt die Leiste für Karten, Daumen und Weiter frei. Die Gruppe kommt von links, von der Brücke.
// Sie steht oben links auf dem Weg; das Gerät des Besuchs steht groß unten vor ihr. Zwei Formen:
//   'rutsche'  die Rutsche mit der Schlange davor      'huepfen'  das Hüpfkästchen mit zehn Feldern
//   'eis'      der Eiswagen, die Bank und der Mülleimer  'wippe'    Wippe, Messlatte und Sandkasten
import { MASSSTAB } from '../figuren.js';
import { SPIELER } from '../../besetzung.js';
import { Q, BREITE, ausschnitte, kopfHoehe } from './kreuzung.js';
import { himmel, blumen } from './teich.js';

export { ausschnitte };
const OBEN = 3.55, HOR = 1.5, ZAUN = 2.55;
// Der Maßstab dieser Kulisse; wie groß ein Tier darin steht, sagt sein Profil (MASSSTAB).
const MASS = (wer) => 0.7 * (MASSSTAB[wer] ?? 1);
const WEG = [1.0, 2.6];

// Die Rutsche: Die Schlange steht auf BODEN, der Erste bei VORN. Die Leiter führt auf den Turm, die Bahn nach rechts.
export const RUTSCHE = { boden: 7.0, vorn: 9.0, schritt: 1.5, weit: 1.85, leiter: 10.6, turm: 4.3, oben: 11.65, unten: 17.5, fuss: 7.25, sitz: { x: 13.75, y: 3.3 } };
// So viele passen in die Schlange: eng und weit.
export const SCHLANGE_MAX = 6, WEIT_MAX = 5;
// Das Hüpfkästchen: zehn Felder ab AB, jedes BREIT. Hinten hüpft der Gast, vorn der Spieler. Die Zahlen stehen davor.
export const BAHN = { ab: 2.9, breit: 1.55, n: 10, oben: 5.3, unten: 7.0, spur: [6.0, 6.8], zahl: 7.33, sitz: { x: 10.3, y: 2.6 } };
// Der Eiswagen steht bei WAGEN, seine Theke liegt auf THEKE. Der Verkäufer steht dahinter, die Schlange links davor.
export const EISWAGEN = { x: 14.6, y: 7.2, theke: 5.47, hinter: { x: 15.7, y: 6.45 }, schlange: 11.0, schritt: 1.55, bank: [6.6, 8.2, 9.8], muell: 11.7 };
// Die Wippe steht bei x; die Sitze sind ARM Felder vom Bock entfernt. Die Messlatte hat ihren Strich zwischen
// Katze und Eichhörnchen (docs/tierprofile.md): 177 von 250.
export const WIPPE = { x: 6.0, y: 7.2, arm: 2.3, hoch: 0.85, kipp: 0.37, latte: 10.6, boden: 7.1, strich: 177 };
export const SAND = { x0: 12.9, x1: 19.5, y0: 5.9, y1: 7.55 };
const feldX = (n) => BAHN.ab + (n - 0.5) * BAHN.breit;

// Die Anordnung. form: 'rutsche', 'huepfen', 'eis' oder 'wippe'. orte: wo die Kinder stattdessen stehen ([Feld, y]).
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
//   'weg:0', 'weg:1'  oben auf dem Weg   'links', 'rechts'  außerhalb des Bildes   'hinten'  links außerhalb, am Boden
// An der Rutsche:
//   'reihe:2'  der dritte Platz der Schlange   'weit:2'  derselbe, wenn alle weit auseinander stehen
//   'stelle:2', 'stelle:weit:2'  der Platz zum Antippen   'leiter:1'  eine Sprosse   'oben', 'unten', 'ab:0'
//   'vorbei' und 'heim'  vorn an der Schlange vorbei und links hinaus
//   'leiter' und 'bahn' zum Antippen   'an:rutsche'  die Eule auf dem Pfosten
// Am Hüpfkästchen:
//   'feld:4'  ein Feld zum Antippen   'feld:4:1'  wer dort steht (0 hinten, 1 vorn; Feld 0 ist der Anfang)
//   'zahl:4'  die Zahl davor   'stein:4:1'  der Stein auf dem Feld   'stein:neben', 'stein:ab'  neben der Bahn
//   'wind:1'  ein Blatt rechts außerhalb   'laub:1'  ein Blatt im Gras   'an:zaun'  die Eule auf dem Zaun
export function ort(o, b) {
  const L = b.L, [a, x, y] = String(o).split(':'), i = Number(x), R = RUTSCHE, B = BAHN;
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
  if (a === 'ab') return i === 0 ? feld(19.0, 6.7, 0.5, 0.3) : feld(18.2, 7.3, 0.5, 0.3);
  if (a === 'vorbei') return feld(9.0, 7.3, 0.5, 0.3);
  if (a === 'heim') return { x: L.aus, y: 7.3 * Q, rx: 40, ry: 20 };
  if (a === 'bahn') return feld(14.9, 5.85, 2.3, 1.3);
  if (a === 'an') return x === 'zaun' ? { x: B.sitz.x * Q, y: B.sitz.y * Q, rx: 20, ry: 10 } : { x: R.sitz.x * Q, y: R.sitz.y * Q, rx: 20, ry: 10 };
  if (a === 'feld') {
    if (y == null) return feld(feldX(i), (B.oben + B.unten) / 2, B.breit / 2 - 0.04, (B.unten - B.oben) / 2);
    return feld(i === 0 ? 2.0 - Number(y) * 0.35 : feldX(i) - 0.12, B.spur[Number(y)], 0.5, 0.3);
  }
  if (a === 'zahl') return feld(feldX(i), B.zahl, 0.45, 0.3);
  if (a === 'stein') {
    if (x === 'neben') return feld(2.2, 5.0, 0.4, 0.3);
    if (x === 'ab') return feld(18.9, 5.5, 0.4, 0.3);
    return feld(i === 0 ? 2.65 : feldX(i) + 0.42, B.spur[Number(y)] + 0.08, 0.4, 0.3);
  }
  if (L.form === 'eis') { const p = eisOrt(a, x, y, L); if (p) return p; }
  if (L.form === 'wippe') { const p = wippeOrt(a, x, y); if (p) return p; }
  if (a === 'wind') return feld(22 + i, 3.6 + i * 0.5);
  if (a === 'laub') return feld([6.3, 13.2, 16.9][i % 3], [4.6, 4.3, 4.75][i % 3], 0.5, 0.35);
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
export const EBENE = { stein: 'sitze', eiswagen: 'vorn', eiswagenzu: 'vorn', wippe: 'sitze' };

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

function bahn() {
  const B = BAHN, y0 = B.oben * Q, h = (B.unten - B.oben) * Q;
  let s = `<rect x="${1.2 * Q}" y="${(B.oben - 0.35) * Q}" width="${17.9 * Q}" height="${(B.zahl - B.oben + 0.75) * Q}" rx="26" fill="#d9c9a8" opacity=".9"/>`;
  for (let n = 1; n <= B.n; n += 1) {
    const x = (B.ab + (n - 1) * B.breit) * Q;
    s += `<rect x="${x + 3}" y="${y0}" width="${B.breit * Q - 6}" height="${h}" rx="6" fill="#fff" fill-opacity=".28" stroke="#fff" stroke-width="5" stroke-dasharray="14 5" stroke-linecap="round"/>
    <text x="${feldX(n) * Q}" y="${B.zahl * Q + 12}" text-anchor="middle" font-size="34" font-weight="800" fill="#6b5a45" style="font-family:inherit">${n}</text>`;
  }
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
  ${blumen(53, (x, y) => y > ZAUN + 0.3 && y < (rut ? 4.4 : 4.9) && x > 5.2 && (rut ? x < 9.4 || x > 13.9 : L.form === 'huepfen' || (y > 4.1 && x < 12)))}
  ${sand}${{ rutsche, huepfen: () => pfahl(BAHN.sitz) + bahn(), eis: eisplatz, wippe: wippenplatz }[L.form]()}`;
  return { welt, sitze: '', vorn: '' };
}

// Die Kulisse für einen Besuch. gast: die Figur des Gasts oder null.
export function spielplatzstelle(gast = null, masse = {}) {
  return { id: 'spielplatz', LAYOUT: anordnung(gast, masse), male, ort, EBENE, kopfHoehe, ausschnitte };
}

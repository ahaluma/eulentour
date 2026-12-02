// Der Spielplatz (docs/spielplatz-verlauf.md). Diese Datei fasst das DOM nicht an.
//
// Alle Orte stehen in Einheiten der Szene. Der Inhalt ist 20 Felder breit und 9 hoch wie an der Kreuzung,
// unten bleibt die Leiste für Karten, Daumen und Weiter frei. Die Gruppe kommt von links, von der Brücke.
// Sie steht oben links auf dem Weg; das Gerät des Besuchs steht groß unten vor ihr. Zwei Formen:
//   'rutsche'  die Rutsche mit der Schlange davor      'huepfen'  das Hüpfkästchen mit zehn Feldern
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
const feldX = (n) => BAHN.ab + (n - 0.5) * BAHN.breit;

// Die Anordnung. form: 'rutsche' oder 'huepfen'. kinder: die Tiere, die schon auf dem Spielplatz sind; sie
// stehen der Reihe nach in der Schlange (weit: mit Abstand).
export function anordnung(gast = null, { form = 'rutsche', kinder = [], weit = false } = {}) {
  const steh = (wer, feld, y = OBEN) => ({ x: feld * Q, y: y * Q, s: MASS(wer), t: { x: feld * Q, y: y * Q } });
  return {
    id: 'spielplatz', form, mass: MASS, q: Q, breite: BREITE * Q, hor: HOR * Q, bs: 0.5, vb: ausschnitte(1600, 720).nah.join(' '),
    eule: steh('eule', 4.2), spieler: steh(SPIELER, WEG[0]),
    gaeste: [steh(gast, WEG[1]), ...kinder.map((k, i) => steh(k, RUTSCHE.vorn - i * (weit ? RUTSCHE.weit : RUTSCHE.schritt), RUTSCHE.boden))],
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
  if (a === 'wind') return feld(22 + i, 3.6 + i * 0.5);
  if (a === 'laub') return feld([6.3, 13.2, 16.9][i % 3], [4.6, 4.3, 4.75][i % 3], 0.5, 0.35);
  return null;
}

export const EBENE = { stein: 'sitze' };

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

// Der Hintergrund als SVG-Text: { welt, sitze, vorn }.
export function male(L) {
  const hor = L.hor, rut = L.form === 'rutsche';
  const sand = rut ? `<path d="M${0.6 * Q} ${6.55 * Q} H${19.4 * Q} V${7.6 * Q} H${0.6 * Q}Z" fill="#ead9b8" opacity=".85"/>` : '';
  const welt = `${himmel(hor)}${zaun()}
  <rect x="-6000" y="${(OBEN - 0.4) * Q}" width="${6000 + 4.9 * Q}" height="${0.75 * Q}" rx="20" fill="#ead9b8"/>
  ${blumen(53, (x, y) => y > ZAUN + 0.3 && y < (rut ? 4.4 : 4.9) && x > 5.2 && (rut ? x < 9.4 || x > 13.9 : true))}
  ${sand}${rut ? rutsche() : pfahl(BAHN.sitz) + bahn()}`;
  return { welt, sitze: '', vorn: '' };
}

// Die Kulisse für einen Besuch. gast: die Figur des Gasts oder null.
export function spielplatzstelle(gast = null, masse = {}) {
  return { id: 'spielplatz', LAYOUT: anordnung(gast, masse), male, ort, EBENE, kopfHoehe, ausschnitte };
}

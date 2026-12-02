// Der Bach mit der Brücke (docs/bach-verlauf.md). Diese Datei fasst das DOM nicht an.
//
// Alle Orte stehen in Einheiten der Szene. Der Inhalt ist 20 Felder breit und 9 hoch wie an der Kreuzung,
// unten bleibt die Leiste für Karten, Daumen und Weiter frei. Die Gruppe kommt von links, von der Wiese.
// Die Figuren stehen oben am Ufer: Kiste, Treppe und Brücke liegen vor ihnen, so sehen sie, worüber sie reden.
// Die Brücke liegt erhöht: Links führen vier Pfosten als Stufen hinauf, rechts vier hinunter. Das Geländer
// steht hinten, damit die Figuren auf der Brücke es nicht verdecken.
import { MASSSTAB } from '../figuren.js';
import { SPIELER } from '../../besetzung.js';
import { Q, BREITE, ausschnitte, kopfHoehe } from './kreuzung.js';
import { himmel, blumen } from './teich.js';
import { BILD, PFOSTEN, LATTE } from '../bachdinge.js';

export { ausschnitte };
const BODEN = 7.3, OBEN = 3.55, HOR = 1.5;
// Der Maßstab dieser Kulisse; wie groß ein Tier darin steht, sagt sein Profil (MASSSTAB).
const MASS = (wer) => 0.7 * (MASSSTAB[wer] ?? 1);
const UFER = [1.0, 2.6];
// Die Brücke: von AB an LANG Felder lang. Ihr Boden liegt zwischen HINTEN und VORN, die Figuren stehen auf STEG.
export const BRUECKE = { ab: 7.5, lang: 8, hinten: 5.3, vorn: 6.2, steg: 5.85 };
export const BACH = { x: 9.5, b: 4 };
// Die Stufen: Mitte jedes Platzes und die Linie, auf der die Pfosten stehen.
export const STUFEN = { x: [4.85, 5.6, 6.35, 7.1], fuss: 7.45, ab: [15.9, 16.65, 17.4, 18.15] };
const KISTE = { x: 2.45, y: 6.0 };
const SITZ = { x: 0.6, y: 3.35 };
// Rechts neben der Kiste liegt, was aus ihr herausgeholt wurde.
const ABLAGE = { x: 4.95, schritt: 0.9 };

// Die Anordnung. bretter: so viele Bretter hat der Boden. latten: so viele Latten das Geländer.
export function anordnung(gast = null, { bretter = 8, latten = 8 } = {}) {
  const steh = (wer, feld) => ({ x: feld * Q, y: OBEN * Q, s: MASS(wer), t: { x: feld * Q, y: OBEN * Q } });
  return {
    id: 'bach', mass: MASS, q: Q, breite: BREITE * Q, hor: HOR * Q, bs: 0.5, vb: ausschnitte(1600, 720).nah.join(' '), bretter, latten,
    eule: steh('eule', 4.2), spieler: steh(SPIELER, UFER[0]), gaeste: [steh(gast, UFER[1])],
    aus: -9 * Q, rechts: 29 * Q,
  };
}

const feld = (x, y, rx = 0.6, ry = 0.5) => ({ x: x * Q, y: y * Q, rx: rx * Q, ry: ry * Q });

// Ein Ort am Bach als { x, y, rx, ry }, oder null, wenn die Bühne ihn selbst kennt.
//   'boden:3'  das vierte Brett   'boden:3:auf'  wer darauf steht   'boden:3:probe'  ein Brett zur Probe daneben
//   'latte:2'  ein Platz im Geländer   'latte:2:schief'  dieselbe Latte, locker   'gelaender:2'  die Eule darauf
//   'stueck:2:0:3'  ein Stück im Platz 2: ab Viertel 0, drei Viertel lang
//   'kiste', 'auf:kiste' (die Eule auf dem Deckel), 'an:kiste' (auf dem offenen Deckel), 'plan:4' (auf dem Bauplan)
//   'matte:1', 'matte:1:2' (das dritte auf dem Tuch), 'wirr:3', 'wahl:1', 'ablage:2'
//   'gras:1' (ein Pfosten liegt), 'gras:1:2' (Pfosten der Höhe 2 steht dort)
//   'stufe:1' (der Platz), 'stufe:1:2' (Pfosten der Höhe 2 steht dort), 'stufe:1:auf:2' (wer darauf steht)
//   'abstieg:1', 'ufer:1', 'um:kiste', 'vor:treppe', 'drueben', 'an:bruecke', 'an:gelaender', 'an:ende', 'mitte', 'wasser'
export function ort(o, b) {
  const L = b.L, [a, x, y, z] = String(o).split(':'), i = Number(x), B = BRUECKE;
  if (a === 'boden') {
    const breit = B.lang / L.bretter, mx = B.ab + (i + 0.5) * breit;
    if (y === 'auf') return feld(mx, B.steg, 0.4, 0.3);
    if (y === 'probe') return feld(mx, B.hinten - 0.55, breit / 2, 0.47);
    return feld(mx, (B.hinten + B.vorn) / 2, breit / 2, 0.47);
  }
  const lx = B.ab + (B.lang - L.latten) / 2 + i + 0.5, unten = B.hinten * Q;
  if (a === 'latte') return { x: lx * Q + (y === 'schief' ? 8 : 0), y: unten - LATTE.h / 2, rx: 0.45 * Q, ry: LATTE.h / 2 + 4 };
  if (a === 'gelaender') return { x: lx * Q, y: unten - LATTE.h + 4, rx: 20, ry: 10 };
  if (a === 'stueck') { const v = LATTE.h / 4, von = Number(y), len = Number(z); return { x: lx * Q, y: unten - (von + len / 2) * v, rx: 0.45 * Q, ry: (len * v) / 2 }; }
  if (a === 'kiste') return feld(KISTE.x, KISTE.y, 2.1, 0.5);
  if (a === 'plan') return { x: (KISTE.x - (L.latten - 1) * 0.25 + i * 0.5) * Q, y: KISTE.y * Q - 88, rx: 14, ry: 28 };
  if (a === 'matte') return y == null ? feld(1.05 + i * 1.4, 6.65, 0.62, 0.42) : feld(1.05 + i * 1.4 + (Number(y) - 1) * 0.4, 6.6, 0.2, 0.42);
  if (a === 'wirr') return feld(ABLAGE.x + (i % 3) * ABLAGE.schritt, 4.5 + Math.floor(i / 3) * 1.0, 0.4, 0.47);
  if (a === 'wahl') return feld(ABLAGE.x + i * ABLAGE.schritt, 5.2, 0.43, 0.85);
  if (a === 'ablage') return feld(ABLAGE.x + (i % 3) * ABLAGE.schritt, 4.5 + Math.floor(i / 3) * 1.02, 0.45, 0.5);
  if (a === 'gras') return y == null ? feld(4.9 + i * 0.72, 5.8, 0.36, 0.4) : { x: (4.9 + i * 0.72) * Q, y: 6.0 * Q - PFOSTEN[Number(y)] / 2, rx: 0.36 * Q, ry: PFOSTEN[Number(y)] / 2 + 6 };
  if (a === 'stufe') {
    const fuss = STUFEN.fuss * Q, sx = STUFEN.x[i] * Q;
    if (y == null) return { x: sx, y: fuss - 0.65 * Q, rx: 0.375 * Q, ry: 0.7 * Q };
    if (y === 'auf') return { x: sx, y: fuss - PFOSTEN[Number(z)] + 4, rx: 20, ry: 10 };
    return { x: sx, y: fuss - PFOSTEN[Number(y)] / 2, rx: 0.375 * Q, ry: PFOSTEN[Number(y)] / 2 + 6 };
  }
  if (a === 'abstieg') return { x: STUFEN.ab[i] * Q, y: STUFEN.fuss * Q - PFOSTEN[3 - i] + 4, rx: 20, ry: 10 };
  if (a === 'ufer') return feld(UFER[i], OBEN, 0.6, 0.3);
  if (a === 'drueben') return feld(19.0, BODEN, 0.6, 0.3);
  if (a === 'um') return feld(4.75, 3.8, 0.4, 0.3);
  if (a === 'vor') return feld(4.3, 7.35, 0.4, 0.3);
  if (a === 'auf') return { x: (KISTE.x + 1.7) * Q, y: KISTE.y * Q - 50, rx: 20, ry: 10 };
  if (a === 'an') {
    if (x === 'kiste') return { x: (KISTE.x + 1.7) * Q, y: KISTE.y * Q - 134, rx: 20, ry: 10 };
    // Auf den beiden hohen Pfosten an den Enden der Brücke sitzt die Eule, ohne eine Latte zu verdecken.
    if (x === 'gelaender') return { x: (B.ab - SITZ.x) * Q, y: SITZ.y * Q, rx: 20, ry: 10 };
    if (x === 'ende') return { x: (B.ab + B.lang + SITZ.x) * Q, y: SITZ.y * Q, rx: 20, ry: 10 };
    return feld(B.ab + 0.4, B.steg, 0.4, 0.3);
  }
  if (a === 'mitte') return feld(B.ab + B.lang / 2, B.steg, 0.4, 0.3);
  if (a === 'wasser') return feld(BACH.x - 0.3, 7.05, 0.5, 0.3);
  if (a === 'links') return { x: L.aus, y: OBEN * Q, rx: 40, ry: 20 };
  if (a === 'rechts') return { x: L.rechts, y: BODEN * Q, rx: 40, ry: 20 };
  return null;
}

// Was fest zur Brücke gehört, liegt unter den Figuren.
export const EBENE = { bohle: 'sitze', latte: 'sitze', stueck: 'sitze', pfosten: 'sitze', pfostenum: 'sitze', kiste: 'sitze', kisteoffen: 'sitze', matte: 'sitze' };

// Der Hintergrund als SVG-Text: { welt, sitze, vorn }.
export function male(L) {
  const hor = L.hor, B = BRUECKE, x0 = B.ab * Q, x1 = (B.ab + B.lang) * Q, bx = BACH.x * Q, bb = BACH.b * Q;
  const weg = (von, bis) => `<rect x="${von}" y="${(BODEN - 0.35) * Q}" width="${bis - von}" height="${0.9 * Q}" fill="#ead9b8"/>`;
  const stuetze = (x) => `<rect x="${x - 9}" y="${B.vorn * Q}" width="18" height="${1.5 * Q}" fill="#8a6248"/>`;
  let ab = '';
  for (let k = 0; k < 4; k += 1) ab += `<g transform="translate(${STUFEN.ab[k] * Q} ${STUFEN.fuss * Q - PFOSTEN[3 - k] / 2})">${BILD.pfosten(3 - k)}</g>`;
  const welt = `${himmel(hor)}
  <path d="M${bx - 8} ${hor + 0.4 * Q} V9000 H${bx + bb + 8} V${hor + 0.4 * Q}Z" fill="#e8d5b5"/><path d="M${bx} ${hor + 0.3 * Q} V9000 H${bx + bb} V${hor + 0.3 * Q}Z" fill="#8fcbe6"/>
  <path d="M${bx + 40} ${2.6 * Q} v60 M${bx + 150} ${3.3 * Q} v70 M${bx + 90} ${6.8 * Q} v50 M${bx + 190} ${7.1 * Q} v40" stroke="#fff" stroke-width="5" opacity=".5" stroke-linecap="round"/>
  <rect x="-6000" y="${(OBEN - 0.4) * Q}" width="${6000 + 5.2 * Q}" height="${0.75 * Q}" rx="20" fill="#ead9b8"/>${weg(3.9 * Q, 4.7 * Q)}${weg(18.5 * Q, 6000)}
  ${blumen(37, (x, y) => (x < BACH.x - 0.5 && y < 2.6) || (x > BACH.x + BACH.b + 0.5 && y < 6.4 && (y < 2.6 || x > 15.6)))}
  ${[x0 + 14, bx + 20, bx + bb - 20, x1 - 14].map(stuetze).join('')}
  <rect x="${x0}" y="${B.hinten * Q}" width="${x1 - x0}" height="12" fill="#8a6248"/><rect x="${x0}" y="${B.vorn * Q - 8}" width="${x1 - x0}" height="16" rx="4" fill="#8a6248"/>
  <g stroke="#8a6248" stroke-width="9" stroke-linecap="round"><path d="M${x0 - 4} ${B.hinten * Q} V${B.hinten * Q - LATTE.h + 6} M${x1 + 4} ${B.hinten * Q} V${B.hinten * Q - LATTE.h + 6}"/>
  <path d="M${x0 - SITZ.x * Q} ${B.vorn * Q} V${SITZ.y * Q} M${x1 + SITZ.x * Q} ${B.vorn * Q} V${SITZ.y * Q}" stroke-width="12"/><path d="M${x0 - SITZ.x * Q - 16} ${SITZ.y * Q} h32 M${x1 + SITZ.x * Q - 16} ${SITZ.y * Q} h32" stroke-width="8"/>
  <path d="M${x0 - 4} ${B.hinten * Q - 22} H${x1 + 4} M${x0 - 4} ${B.hinten * Q - 62} H${x1 + 4}" stroke-width="7"/></g>${ab}`;
  return { welt, sitze: '', vorn: '' };
}

// Die Kulisse für einen Besuch. gast: die Figur des Gasts oder null.
export function bachstelle(gast = null, masse = {}) {
  return { id: 'bach', LAYOUT: anordnung(gast, masse), male, ort, EBENE, kopfHoehe, ausschnitte };
}

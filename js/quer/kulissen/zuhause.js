// Das Zuhause (docs/zuhause-verlauf.md): die Küche mit dem großen Tisch. Diese Datei fasst das DOM nicht an.
//
// Alle Orte stehen in Einheiten der Szene. Der Inhalt ist 20 Felder breit und 9 hoch wie an der Kreuzung,
// unten bleibt die Leiste für Karten, Daumen und Weiter frei. Das Zuhause liegt links von der Kreuzung: Die
// Gruppe kommt von rechts, die Haustür ist rechts. An der Rückwand stehen Kühlschrank, Ofen, Waschbecken und
// Schrank. Vorn steht der Tisch; die Figuren stehen oder sitzen dahinter und sehen, was darauf liegt.
import { MASSSTAB } from '../figuren.js';
import { SPIELER } from '../../besetzung.js';
import { Q, BREITE, ausschnitte, kopfHoehe } from './kreuzung.js';

export { ausschnitte };
const WAND = 3.7;
const MASS = (wer) => 0.7 * (MASSSTAB[wer] ?? 1);
// Der Tisch und seine fünf Plätze: Eule, Spieler, Gast und bis zu zwei Besucher.
export const TISCH = { x0: 2.6, x1: 17.4, y0: 5.35, y1: 7.5, sitz: [4.4, 7.2, 10.0, 12.8, 15.6], am: 5.55, hinter: 4.6, teller: 5.95, neben: 1.1 };
export const PLAETZE = TISCH.sitz.length;
// Die Rückwand von links nach rechts.
export const KUECHE = { kuehl: 1.6, ofen: 3.8, becken: 6.2, schrank: 8.6, schrankSchritt: 0.65, teller: 6, wand: [0.75, 1.95], tuer: 18.6, boden: 4.5 };
// Die zwei Eierkartons auf dem Tisch (ihre Mitte) und die Reihe der geholten Eier.
export const BACKEN = { karton: [[6.3, 6.15], [9.7, 6.15]], ab: 5.0, schritt: 0.55, rezept: [3.6, 6.2], schuessel: [13.2, 6.35], form: [15.9, 6.4] };

// Die Anordnung. gast und besuch: die Figuren auf den Plätzen 2 bis 4.
export function anordnung(gast = null, besuch = []) {
  const steh = (wer, i) => ({ x: TISCH.sitz[i] * Q, y: TISCH.am * Q, s: MASS(wer), t: { x: TISCH.sitz[i] * Q, y: TISCH.am * Q } });
  return {
    id: 'zuhause', mass: MASS, q: Q, breite: BREITE * Q, hor: WAND * Q, bs: 0.5, vb: ausschnitte(1600, 720).nah.join(' '),
    eule: steh('eule', 0), spieler: steh(SPIELER, 1), gaeste: [steh(gast, 2), ...besuch.map((w, i) => steh(w, 3 + i))],
    aus: -9 * Q, rechts: 29 * Q,
  };
}

const feld = (x, y, rx = 0.6, ry = 0.5) => ({ x: x * Q, y: y * Q, rx: rx * Q, ry: ry * Q });

// Ein Ort in der Küche als { x, y, rx, ry }, oder null, wenn die Bühne ihn selbst kennt.
//   'am:1'  am Tisch auf Platz 1   'hinter:1'  hinter dem Stuhl   'stuhl:1'  der Stuhl   'wand:0'  ein Stuhl an der Wand
//   'teller:1', 'links:1', 'rechts:1'  das Gedeck   'auf:1:0'  ein Kuchenstück auf dem Teller   'mitte'  die Tischmitte
//   'stueck:3'  ein Stück in der Reihe   'besteck:2'  ein Löffel, der noch nicht liegt   'schrank:2'  ein Teller im Schrank
//   'tuer'  in der Tür   'vor:tuer'   'tuerbild'   'draussen'   'becken', 'strahl', 'spuele'   'an:kuehl', 'kuehl'
//   'an:ofen', 'ofen', 'herd'   'an:schrank'   'muell'
//   'k:0:7'  ein Platz im ersten Karton   'karton:1'  der zweite Karton   'ab:3'  ein geholtes Ei   'ablage'  die ganze Reihe
//   'rezept', 'schuessel', 'form'
export function ort(o, b) {
  const T = TISCH, K = KUECHE, B = BACKEN, [a, x, y] = String(o).split(':'), i = Number(x);
  if (a === 'am') return feld(T.sitz[i], T.am, 0.6, 0.3);
  if (a === 'hinter') return feld(T.sitz[i], T.hinter, 0.6, 0.3);
  if (a === 'stuhl') return feld(T.sitz[i], T.y0, 0.6, 0.8);
  if (a === 'wand') return feld(K.wand[i], 5.3, 0.6, 0.8);
  if (a === 'teller') return feld(T.sitz[i], T.teller, 0.85, 0.4);
  if (a === 'links') return feld(T.sitz[i] - T.neben, T.teller + 0.05, 0.3, 0.45);
  if (a === 'rechts') return feld(T.sitz[i] + T.neben, T.teller + 0.05, 0.3, 0.45);
  if (a === 'auf') return feld(T.sitz[i] - 0.3 + Number(y) * 0.6, T.teller - 0.05, 0.3, 0.3);
  if (a === 'mitte') return feld(14.2, 7.05, 1.0, 0.5);
  if (a === 'stueck') return feld(5.5 + i * 0.8, 7.1, 0.35, 0.3);
  if (a === 'besteck') return feld(12.9 + i * 0.6, 7.05, 0.3, 0.45);
  if (a === 'schrank') return feld(K.schrank + i * K.schrankSchritt, 1.7, 0.4, 0.35);
  if (a === 'tuer') return feld(K.tuer, WAND + 0.15, 0.6, 0.3);
  if (a === 'tuerbild') return feld(K.tuer, WAND + 0.02, 0.9, 1.6);
  if (a === 'vor') return feld(K.tuer - 1.2, K.boden, 0.6, 0.3);
  if (a === 'draussen') return { x: b.L.rechts, y: (WAND + 0.15) * Q, rx: 40, ry: 20 };
  if (a === 'becken') return feld(K.becken, K.boden, 0.6, 0.3);
  if (a === 'strahl') return feld(K.becken, 2.55, 0.3, 0.4);
  if (a === 'spuele') return feld(K.becken, 2.8, 0.8, 0.3);
  if (a === 'kuehl') return feld(K.kuehl, 2.4, 0.8, 1.3);
  if (a === 'ofen') return feld(K.ofen, 3.05, 0.7, 0.45);
  if (a === 'herd') return feld(K.ofen, 1.92, 0.7, 0.4);
  if (a === 'an') return feld({ kuehl: K.kuehl + 0.5, ofen: K.ofen, schrank: 10.2 }[x], K.boden, 0.6, 0.3);
  if (a === 'muell') return feld(18.7, 6.9, 0.5, 0.5);
  if (a === 'k') { const [cx, cy] = B.karton[i], j = Number(y); return feld(cx - 1.1 + (j % 5) * B.schritt, cy - 0.217 + Math.floor(j / 5) * B.schritt, 0.26, 0.28); }
  if (a === 'karton') return feld(...B.karton[i], 1.55, 0.75);
  if (a === 'ab') return feld(B.ab + i * B.schritt, 7.0, 0.26, 0.28);
  if (a === 'ablage') return feld(B.ab + 2.5, 7.0, 3.0, 0.4);
  if (a === 'rezept') return feld(...B.rezept, 0.7, 0.9);
  if (a === 'schuessel') return feld(...B.schuessel, 0.9, 0.5);
  if (a === 'form') return feld(...B.form, 0.95, 0.55);
  return null;
}

// Stühle stehen über den Figuren: So sieht man, wer hinter einem Stuhl steht. Die Tür liegt hinter allen.
export const EBENE = { stuhl: 'vorn', tuer: 'sitze', ofenlicht: 'sitze', strahl: 'sitze' };

const holz = '#b98a5a', holzRand = '#8a6248';
const kasten = (x0, y0, x1, y1, f = '#e9d3ad') => `<rect x="${x0 * Q}" y="${y0 * Q}" width="${(x1 - x0) * Q}" height="${(y1 - y0) * Q}" rx="8" fill="${f}" stroke="${holzRand}" stroke-width="3"/>`;

function wand() {
  const K = KUECHE, w = WAND * Q;
  let dielen = '';
  for (let y = WAND + 0.9; y < 9; y += 0.9) dielen += `M-6000 ${y * Q} H6000 `;
  let haken = '';
  for (const x of [16.2, 16.8, 17.4]) haken += `<path d="M${x * Q} ${1.32 * Q} v10 q0 8 8 8" fill="none" stroke="#5f6770" stroke-width="4" stroke-linecap="round"/>`;
  return `<rect x="-6000" y="-2000" width="12000" height="${2000 + w}" fill="#f8ecd4"/><rect x="-6000" y="${w}" width="12000" height="3000" fill="#dcb98a"/>
  <path d="${dielen}" stroke="#c9a474" stroke-width="2"/><path d="M-6000 ${w} H6000" stroke="#c9b48a" stroke-width="10"/>
  ${kasten(0.8, 0.9, 2.4, WAND, '#eef3f6')}<path d="M${0.8 * Q} ${1.9 * Q} H${2.4 * Q}" stroke="#8e9ba8" stroke-width="3"/><path d="M${2.15 * Q} ${1.2 * Q} v24 M${2.15 * Q} ${2.2 * Q} v40" stroke="#8e9ba8" stroke-width="6" stroke-linecap="round"/>
  ${kasten(2.8, 2.3, 4.8, WAND, '#dfe5ea')}<rect x="${(K.ofen - 0.67) * Q}" y="${2.65 * Q}" width="${1.34 * Q}" height="${0.8 * Q}" rx="6" fill="#3a4148" stroke="#5f6770" stroke-width="3"/><path d="M${3.1 * Q} ${2.48 * Q} h${1.4 * Q}" stroke="#5f6770" stroke-width="6" stroke-linecap="round"/>
  <ellipse cx="${3.35 * Q}" cy="${2.3 * Q}" rx="20" ry="5" fill="#3a4148"/><ellipse cx="${4.25 * Q}" cy="${2.3 * Q}" rx="20" ry="5" fill="#3a4148"/>
  ${kasten(5.0, 2.6, 7.4, WAND)}<rect x="${5.45 * Q}" y="${2.6 * Q - 4}" width="${1.5 * Q}" height="16" rx="6" fill="#cfd8de" stroke="#8e9ba8" stroke-width="3"/>
  <path d="M${6.75 * Q} ${2.6 * Q} V${2.05 * Q} Q${6.75 * Q} ${1.85 * Q} ${6.5 * Q} ${1.85 * Q} H${K.becken * Q} v10" fill="none" stroke="#8e9ba8" stroke-width="7" stroke-linecap="round"/>
  ${kasten(8.0, 0.7, 12.4, 2.25, '#fbf6ea')}<path d="M${10.2 * Q} ${0.7 * Q} V${2.25 * Q} M${8.15 * Q} ${2.0 * Q} H${12.25 * Q}" stroke="${holzRand}" stroke-width="3"/>
  ${kasten(8.0, 2.75, 12.4, WAND)}<path d="M${9.4 * Q} ${3.2 * Q} h30 M${10.9 * Q} ${3.2 * Q} h30" stroke="${holzRand}" stroke-width="6" stroke-linecap="round"/>
  <rect x="${13.0 * Q}" y="${0.7 * Q}" width="${2.4 * Q}" height="${1.6 * Q}" rx="6" fill="#bfe6f5" stroke="#fff" stroke-width="8"/><path d="M${14.2 * Q} ${0.7 * Q} v${1.6 * Q} M${13.0 * Q} ${1.5 * Q} h${2.4 * Q}" stroke="#fff" stroke-width="5"/>
  <path d="M${15.95 * Q} ${1.3 * Q} H${17.65 * Q}" stroke="${holz}" stroke-width="10" stroke-linecap="round"/>${haken}
  <rect x="${(K.tuer - 1.0) * Q}" y="${WAND * Q - 206}" width="${2.0 * Q}" height="206" rx="6" fill="${holzRand}"/>
  <circle cx="${(K.tuer + 1.3) * Q}" cy="${2.2 * Q}" r="9" fill="#f2c230" stroke="#a9843c" stroke-width="3"/>`;
}

function tisch() {
  const T = TISCH;
  return `<rect x="${T.x0 * Q}" y="${T.y0 * Q}" width="${(T.x1 - T.x0) * Q}" height="${(T.y1 - T.y0 + 2) * Q}" rx="18" fill="#e8c898" stroke="${holzRand}" stroke-width="5"/>
  <path d="M${(T.x0 + 0.3) * Q} ${(T.y0 + 0.7) * Q} H${(T.x1 - 0.3) * Q} M${(T.x0 + 0.3) * Q} ${(T.y0 + 1.5) * Q} H${(T.x1 - 0.3) * Q}" stroke="#d9b684" stroke-width="2"/>
  <path d="M${18.25 * Q} ${6.55 * Q} H${19.15 * Q} L${19.05 * Q} ${7.5 * Q} H${18.35 * Q}Z" fill="#6f7f8c" stroke="#4c5a66" stroke-width="3" stroke-linejoin="round"/><rect x="${18.2 * Q}" y="${6.55 * Q - 8}" width="${1.0 * Q}" height="10" rx="5" fill="#4c5a66"/>`;
}

// Der Hintergrund als SVG-Text: { welt, sitze, vorn }.
export function male() {
  return { welt: wand(), sitze: '', vorn: tisch() };
}

// Die Kulisse für einen Besuch. gast: die Figur des Gasts oder null. besuch: wer zum Essen kommt.
export function kuechenstelle(gast = null, besuch = []) {
  return { id: 'zuhause', LAYOUT: anordnung(gast, besuch), male, ort, EBENE, kopfHoehe, ausschnitte };
}

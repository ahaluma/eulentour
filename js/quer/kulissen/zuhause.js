// Das Zuhause (docs/zuhause-verlauf.md): die Küche mit dem großen Tisch. Diese Datei fasst das DOM nicht an.
//
// Alle Orte stehen in Einheiten der Szene. Der Inhalt ist 20 Felder breit und 9 hoch wie an der Kreuzung,
// unten bleibt die Leiste für Karten, Daumen und Weiter frei. Das Zuhause liegt links von der Kreuzung: Die
// Gruppe kommt von rechts, die Haustür ist rechts. An der Rückwand stehen Kühlschrank, Ofen, Waschbecken und
// Schrank. Vorn steht der Tisch; die Figuren stehen oder sitzen dahinter und sehen, was darauf liegt.
import { MASSSTAB } from '../figuren.js';
import { SPIELER } from '../../besetzung.js';
import { GLAS } from '../hausdinge.js';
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
// Die Gläser stehen vorn auf dem Tisch, zwischen den Tellern: zwei gewöhnliche und rechts das breite.
export const SAFT = { x: [8.2, 9.0, 11.4], boden: 7.4, giess: 4.9 };
export const BACKEN = { karton: [[6.3, 6.15], [9.7, 6.15]], ab: 5.0, schritt: 0.55, rezept: [3.6, 6.2], schuessel: [13.2, 6.35], form: [15.9, 6.4] };

// Das Kinderzimmer: hinten Bett, Regal und Fenster, rechts die Tür zur Küche. Die Gruppe steht bei STEH;
// vorn liegt der Teppich mit den Spielsachen. VERSTECKE: wo sich jemand verstecken kann, mit dem Lagewort.
export const ZIMMER = { steh: [12.6, 13.8, 14.9], boden: 4.55, kisten: [4.0, 6.6, 9.2], regal: 7.2, buchSchritt: 0.7, loch: [12.1, 13.0, 13.9] };
export const VERSTECKE = [{ wo: 'hinter dem Vorhang', x: 16.3, y: 4.3 }, { wo: 'in der Kiste', x: 18.3, y: 5.75 }, { wo: 'hinter dem Zelt', x: 11.0, y: 4.25 }, { wo: 'hinter dem Bett', x: 3.4, y: 3.75 }];
export const BALL = { auf: [4.9, 2.75], unter: [3.4, 4.0], neben: [6.5, 4.25] }, TEDDY = { zwischen: [2.3, 2.6], neben: [4.3, 2.65], vor: [2.3, 3.2] };

// Die Anordnung. gast und besuch: die Figuren auf den Plätzen 2 bis 4. form: 'kueche' oder 'zimmer'.
export function anordnung(gast = null, besuch = [], form = 'kueche') {
  const zimmer = form === 'zimmer', ort = (i) => (zimmer ? { x: ZIMMER.steh[i] * Q, y: ZIMMER.boden * Q } : { x: TISCH.sitz[i] * Q, y: TISCH.am * Q });
  const steh = (wer, i) => ({ ...ort(i), s: MASS(wer), t: ort(i) });
  return {
    id: 'zuhause', form, mass: MASS, q: Q, breite: BREITE * Q, hor: WAND * Q, bs: 0.5, vb: ausschnitte(1600, 720).nah.join(' '),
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
//   'glas:1:2'  ein Glas der Form 2 auf Platz 1   'giess:2'  über dem Glas auf Platz 2   'strich:0'  ein Strich am breiten Glas
export function ort(o, b) {
  if (b.L.form === 'zimmer') { const p = zimmerOrt(o); if (p) return p; }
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
  if (a === 'glas') return feld(SAFT.x[i], SAFT.boden - GLAS.h[Number(y)] / 2 / Q, 0.5, GLAS.h[Number(y)] / 2 / Q);
  if (a === 'giess') return feld(SAFT.x[i] - 0.5, SAFT.giess, 0.4, 1.0);
  if (a === 'strich') { const g = [0, 54, 88, 120], u = g[i], o = g[i + 1]; return feld(SAFT.x[2], SAFT.boden - (u + o) / 2 / Q, 0.95, (o - u) / 2 / Q); }
  if (a === 'rezept') return feld(...B.rezept, 0.7, 0.9);
  if (a === 'schuessel') return feld(...B.schuessel, 0.9, 0.5);
  if (a === 'form') return feld(...B.form, 0.95, 0.55);
  return null;
}

// Im Kinderzimmer:
//   'steh:1'  wo die Gruppe steht   'zeug:4'  ein Spielzeug auf dem Teppich   'box:1'  eine Kiste
//   'klotz:2'  ein Klotz   'formenbox', 'loch:1'   'buch:3'  ein Buch am Boden   'regal:3'  sein Platz im Regal
//   'ball', 'ball:unter', 'teddy', 'teddy:zwischen'   'versteck:2'  zum Antippen   'in:2'  wer dort steckt   'bei:2'  wer dort nachschaut
function zimmerOrt(o) {
  const Z = ZIMMER, [a, x] = String(o).split(':'), i = Number(x);
  if (a === 'steh') return feld(Z.steh[i], Z.boden, 0.6, 0.3);
  if (a === 'zeug') return feld(3.2 + (i % 5) * 1.5 + (i >= 5 ? 0.7 : 0), i >= 5 ? 6.15 : 5.45, 0.45, 0.4);
  if (a === 'box') return feld(Z.kisten[i], 7.0, 0.95, 0.6);
  if (a === 'klotz') return feld(11.4 + i * 1.1, 5.6, 0.4, 0.4);
  if (a === 'formenbox') return feld(13.0, 6.85, 1.55, 0.65);
  if (a === 'loch') return feld(Z.loch[i], 6.75, 0.42, 0.5);
  if (a === 'buch') return feld(6.9 + i * 0.8, 4.85, 0.3, 0.5);
  if (a === 'regal') return feld(Z.regal + i * Z.buchSchritt, 2.6, 0.32, 0.6);
  if (a === 'ball') return x ? feld(...BALL[x], 0.6, 0.5) : feld(16.0, 5.5, 0.5, 0.5);
  if (a === 'teddy') return x ? feld(...TEDDY[x], 0.6, 0.55) : feld(16.3, 6.6, 0.5, 0.55);
  if (a === 'versteck') { const v = VERSTECKE[i]; return feld(v.x, v.y - 1.3, 0.75, 1.5); }
  if (a === 'in') return feld(VERSTECKE[i].x, VERSTECKE[i].y, 0.6, 0.3);
  // Wer sucht, steht neben dem Versteck und schaut nach.
  if (a === 'bei') { const v = VERSTECKE[i]; return feld(v.x + (v.x > 10 ? -1.5 : 1.5), Math.max(v.y, Z.boden) + 0.35, 0.6, 0.3); }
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

// Die Deko im Kinderzimmer gibt es zweimal: für Mädchen eine Prinzessin und ein Einhorn als Bilder über dem Bett,
// ein Schweinchen und eine Babypuppe im Regal; für Jungen eine Rakete und ein Segelschiff, ein Auto und eine Lok.
// Beide liegen im Bild, css/quer.css blendet je nach data-zimmer am Rahmen eine aus. Alles eigene Figuren.
function deko() {
  const rahmen = (x, y, b, h, f) => `<rect x="${x * Q - b / 2}" y="${y * Q - h / 2}" width="${b}" height="${h}" rx="6" fill="${f}" stroke="#fff" stroke-width="7"/><rect x="${x * Q - b / 2 - 4}" y="${y * Q - h / 2 - 4}" width="${b + 8}" height="${h + 8}" rx="8" fill="none" stroke="#d9c7a4" stroke-width="2"/>`;
  const prinzessin = `<g transform="translate(${2.3 * Q} ${1.2 * Q})"><path d="M-24 44 Q-20 4 0 0 Q20 4 24 44Z" fill="#f2a03a" stroke="#c47a1e" stroke-width="2.5" stroke-linejoin="round"/><path d="M-21 30 Q0 22 21 30" fill="none" stroke="#fde9a8" stroke-width="3"/>
    <path d="M-16 -8 Q-22 -30 0 -32 Q22 -30 16 -8 Q14 6 8 8 H-8 Q-14 6 -16 -8Z" fill="#4a2c1a"/><circle cx="0" cy="-14" r="12" fill="#c98d62"/><path d="M-12 -18 Q0 -30 12 -18 Q4 -22 -12 -18Z" fill="#4a2c1a"/>
    <circle cx="-4" cy="-14" r="1.6" fill="#2b1a10"/><circle cx="4" cy="-14" r="1.6" fill="#2b1a10"/><path d="M-4 -8 Q0 -5 4 -8" fill="none" stroke="#2b1a10" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M-10 -27 L-10 -38 L-5 -32 L0 -40 L5 -32 L10 -38 L10 -27Z" fill="#f2c230" stroke="#a9843c" stroke-width="1.5" stroke-linejoin="round"/><path d="M-9 4 Q0 12 9 4 L7 12 H-7Z" fill="#6fae4a"/></g>`;
  const einhorn = `<g transform="translate(${4.5 * Q} ${1.25 * Q})"><path d="M-30 30 Q0 -6 30 30" fill="none" stroke="#f7a8c4" stroke-width="5"/><path d="M-24 30 Q0 2 24 30" fill="none" stroke="#fbe08a" stroke-width="5"/>
    <path d="M-20 8 Q-22 -4 -8 -4 H8 Q14 -4 16 -14 L22 -24 Q32 -22 32 -10 Q32 -2 24 -2 Q22 10 16 12 V30 H10 V14 H-10 V30 H-16 V14 Q-20 12 -20 8Z" fill="#fff" stroke="#c9b8d8" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M22 -24 L27 -42 L29 -23Z" fill="#f2c230" stroke="#a9843c" stroke-width="1.5" stroke-linejoin="round"/><path d="M16 -14 Q6 -18 8 -4 Q12 -8 16 -14Z M-20 6 Q-32 4 -30 20 Q-24 12 -20 12Z" fill="#b48be0"/><circle cx="25" cy="-13" r="1.8" fill="#2b1a10"/></g>`;
  const schwein = `<g transform="translate(${7.5 * Q} ${1.55 * Q - 20})"><ellipse cx="0" cy="6" rx="19" ry="14" fill="#f4a6b8" stroke="#c97489" stroke-width="2.5"/><path d="M-14 -6 L-18 -16 L-6 -10Z M14 -6 L18 -16 L6 -10Z" fill="#f4a6b8" stroke="#c97489" stroke-width="2.5" stroke-linejoin="round"/>
    <ellipse cx="0" cy="8" rx="8" ry="6" fill="#f9c5d1" stroke="#c97489" stroke-width="2"/><circle cx="-3" cy="8" r="1.6" fill="#c97489"/><circle cx="3" cy="8" r="1.6" fill="#c97489"/><circle cx="-7" cy="-1" r="1.8" fill="#2b1a10"/><circle cx="7" cy="-1" r="1.8" fill="#2b1a10"/></g>`;
  const puppe = `<g transform="translate(${9.4 * Q} ${1.55 * Q - 24})"><path d="M-13 24 Q-15 2 0 2 Q15 2 13 24Z" fill="#bfe3d0" stroke="#7fb89b" stroke-width="2.5" stroke-linejoin="round"/><circle cx="0" cy="-8" r="12" fill="#f3d2b3" stroke="#c9a27c" stroke-width="2"/>
    <path d="M-12 -10 Q-12 -22 0 -22 Q12 -22 12 -10 Q6 -16 0 -16 Q-6 -16 -12 -10Z" fill="#fff" stroke="#c9c2b4" stroke-width="2" stroke-linejoin="round"/><circle cx="-4" cy="-7" r="1.6" fill="#2b1a10"/><circle cx="4" cy="-7" r="1.6" fill="#2b1a10"/><circle cx="0" cy="-2" r="2.6" fill="#f2c230" stroke="#a9843c" stroke-width="1.2"/></g>`;
  const rakete = `<g transform="translate(${2.3 * Q} ${1.25 * Q})"><circle cx="-26" cy="-38" r="2" fill="#fff"/><circle cx="24" cy="-20" r="2.4" fill="#fff"/><circle cx="-22" cy="30" r="1.8" fill="#fff"/><circle cx="26" cy="36" r="1.6" fill="#fff"/>
    <path d="M-6 30 Q0 50 6 30Z" fill="#f2a03a"/><path d="M-12 14 L-22 32 L-10 28Z M12 14 L22 32 L10 28Z" fill="#e2574c" stroke="#a8352c" stroke-width="2" stroke-linejoin="round"/>
    <path d="M0 -40 Q16 -22 12 28 H-12 Q-16 -22 0 -40Z" fill="#fff" stroke="#8e9ba8" stroke-width="2.5" stroke-linejoin="round"/><path d="M0 -40 Q9 -30 10 -22 H-10 Q-9 -30 0 -40Z" fill="#e2574c"/>
    <circle cx="0" cy="-4" r="7" fill="#9fd3f0" stroke="#5f8fc0" stroke-width="2.5"/></g>`;
  const schiff = `<g transform="translate(${4.5 * Q} ${1.25 * Q})"><path d="M-38 24 Q-28 18 -19 24 Q-10 30 0 24 Q10 18 19 24 Q28 30 38 24" fill="none" stroke="#5f9fd0" stroke-width="4" stroke-linecap="round"/>
    <path d="M-28 10 H28 L20 24 H-20Z" fill="#b98a5a" stroke="#8a6248" stroke-width="2.5" stroke-linejoin="round"/><path d="M0 10 V-36" stroke="#8a6248" stroke-width="3"/>
    <path d="M3 -32 L26 6 H3Z" fill="#fff" stroke="#8e9ba8" stroke-width="2" stroke-linejoin="round"/><path d="M-3 -24 L-22 6 H-3Z" fill="#fff" stroke="#8e9ba8" stroke-width="2" stroke-linejoin="round"/><path d="M0 -36 L12 -32 L0 -28Z" fill="#e2574c"/></g>`;
  const auto = `<g transform="translate(${7.5 * Q} ${1.55 * Q - 14})"><path d="M-22 6 V-4 Q-22 -8 -16 -8 L-10 -18 H8 L16 -8 Q22 -8 22 -4 V6Z" fill="#e2574c" stroke="#a8352c" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M-7 -15 H-1 V-8 H-12Z M2 -15 H7 L12 -8 H2Z" fill="#bfe6f5"/><circle cx="-12" cy="7" r="6" fill="#3a4148"/><circle cx="12" cy="7" r="6" fill="#3a4148"/><circle cx="-12" cy="7" r="2.2" fill="#cfd8de"/><circle cx="12" cy="7" r="2.2" fill="#cfd8de"/></g>`;
  const lok = `<g transform="translate(${9.4 * Q} ${1.55 * Q - 16})"><rect x="-20" y="-6" width="26" height="16" rx="3" fill="#4f8fd0" stroke="#2f6aa8" stroke-width="2.5"/><rect x="4" y="-20" width="16" height="30" rx="3" fill="#4f8fd0" stroke="#2f6aa8" stroke-width="2.5"/>
    <rect x="8" y="-15" width="8" height="8" rx="2" fill="#bfe6f5"/><rect x="-16" y="-16" width="7" height="10" fill="#3a4148"/><circle cx="-12" cy="12" r="5" fill="#f2c230" stroke="#a9843c" stroke-width="2"/><circle cx="12" cy="12" r="5" fill="#f2c230" stroke="#a9843c" stroke-width="2"/></g>`;
  return `<g class="deko-maedchen">${rahmen(2.3, 1.25, 84, 112, '#dff1e4')}${prinzessin}${rahmen(4.5, 1.25, 92, 92, '#e6ecfb')}${einhorn}${schwein}${puppe}</g>
  <g class="deko-junge">${rahmen(2.3, 1.25, 84, 112, '#2f4a6b')}${rakete}${rahmen(4.5, 1.25, 92, 92, '#e3f1fb')}${schiff}${auto}${lok}</g>`;
}

function zimmerwand() {
  const K = KUECHE, w = WAND * Q;
  let dielen = '', borde = '';
  for (let y = WAND + 0.9; y < 9; y += 0.9) dielen += `M-6000 ${y * Q} H6000 `;
  for (const y of [1.55, 2.6]) borde += `M${6.85 * Q} ${y * Q} H${10.35 * Q} `;
  return `<rect class="zimmer-wand" x="-6000" y="-2000" width="12000" height="${2000 + w}" fill="#e6f1ea"/><rect x="-6000" y="${w}" width="12000" height="3000" fill="#dcb98a"/>
  <path d="${dielen}" stroke="#c9a474" stroke-width="2"/><path class="zimmer-leiste" d="M-6000 ${w} H6000" stroke="#c3d6c9" stroke-width="10"/>
  ${kasten(6.8, 0.8, 10.4, WAND + 0.15, '#f1dcb6')}<path d="${borde}" stroke="${holzRand}" stroke-width="6"/>${deko()}
  <rect x="${12.7 * Q}" y="${0.6 * Q}" width="${2.6 * Q}" height="${1.7 * Q}" rx="6" fill="#bfe6f5" stroke="#fff" stroke-width="8"/><path d="M${14.0 * Q} ${0.6 * Q} v${1.7 * Q} M${12.7 * Q} ${1.45 * Q} h${2.6 * Q}" stroke="#fff" stroke-width="5"/>
  <path d="M${12.4 * Q} ${0.42 * Q} H${17.0 * Q}" stroke="${holzRand}" stroke-width="7" stroke-linecap="round"/>
  <rect x="${(K.tuer - 1.0) * Q}" y="${WAND * Q - 206}" width="${2.0 * Q}" height="206" rx="6" fill="${holzRand}"/>
  <ellipse cx="${9.8 * Q}" cy="${6.3 * Q}" rx="${7.6 * Q}" ry="${1.45 * Q}" fill="#b7d3e8" stroke="#8fb4d0" stroke-width="6"/><ellipse cx="${9.8 * Q}" cy="${6.3 * Q}" rx="${6.7 * Q}" ry="${1.1 * Q}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="10 12" opacity=".7"/>
`;
}

// Was im Kinderzimmer vor den Figuren liegt: das Bett, der Vorhang und die große Kiste. Dahinter kann man sich verstecken.
function zimmervorn() {
  const v = VERSTECKE, vx = v[0].x * Q, kx = v[1].x * Q, ky = 6.3 * Q;
  let falten = '';
  for (let j = 1; j < 4; j += 1) falten += `M${vx - 34 + j * 17} ${0.5 * Q} V${4.02 * Q} `;
  return `<rect x="${0.75 * Q}" y="${1.8 * Q}" width="16" height="${2.5 * Q}" rx="6" fill="${holz}" stroke="${holzRand}" stroke-width="3"/><rect x="${5.9 * Q}" y="${2.75 * Q}" width="14" height="${1.55 * Q}" rx="6" fill="${holz}" stroke="${holzRand}" stroke-width="3"/>
  <rect x="${0.95 * Q}" y="${2.95 * Q}" width="${5.0 * Q}" height="${0.62 * Q}" rx="10" fill="#8fb8e0" stroke="#5f8fc0" stroke-width="3"/><path d="M${3.9 * Q} ${2.95 * Q} v${0.62 * Q}" stroke="#5f8fc0" stroke-width="3"/>
  <rect x="${1.25 * Q}" y="${2.52 * Q}" width="${0.95 * Q}" height="${0.48 * Q}" rx="12" fill="#fff" stroke="#c9c2b4" stroke-width="3"/><rect x="${2.6 * Q}" y="${2.52 * Q}" width="${0.95 * Q}" height="${0.48 * Q}" rx="12" fill="#fff" stroke="#c9c2b4" stroke-width="3"/>
  <rect class="zimmer-vorhang" x="${vx - 36}" y="${0.5 * Q}" width="72" height="${3.52 * Q}" rx="6" fill="#f2b6a0" stroke="#d98a70" stroke-width="3"/><path class="zimmer-falten" d="${falten}" stroke="#d98a70" stroke-width="2" opacity=".7"/>
  <g transform="translate(${v[2].x * Q} ${4.62 * Q})"><path d="M-8 -168 L6 -150 M8 -168 L-6 -150" stroke="${holzRand}" stroke-width="5" stroke-linecap="round"/><path d="M0 -156 L50 0 H-50Z" fill="#f6d77a" stroke="#c9a23a" stroke-width="4" stroke-linejoin="round"/><path d="M0 -156 L-26 -76 M0 -156 L26 -76" stroke="#c9a23a" stroke-width="2" opacity=".6"/><path d="M-35 -44 H35 M-43 -22 H43" stroke="#e8794a" stroke-width="5" opacity=".8"/><path d="M0 -70 L20 0 H-20Z" fill="#8a5a2c"/></g>
  <rect x="${kx - 50}" y="${ky - 44}" width="100" height="72" rx="8" fill="#c98548" stroke="#7d4a22" stroke-width="4"/><path d="M${kx - 50} ${ky - 22} h100" stroke="#7d4a22" stroke-width="3"/><rect x="${kx - 9}" y="${ky - 28}" width="18" height="14" rx="3" fill="#f2c230" stroke="#a9843c" stroke-width="2"/>`;
}

// Der Hintergrund als SVG-Text: { welt, sitze, vorn }.
export function male(L) {
  return L?.form === 'zimmer' ? { welt: zimmerwand(), sitze: '', vorn: zimmervorn() } : { welt: wand(), sitze: '', vorn: tisch() };
}

// Beim Sortieren kommt der Bereich nah heran, damit das Ziehen leichter fällt. x: die Mitte in Feldern,
// oben: die obere Kante, f: wie stark vergrößert wird. Die Leiste unten bleibt frei.
export const NAH = { kisten: { x: 6.4, oben: 9, f: 1.7 }, box: { x: 12.8, oben: 9, f: 2.1 }, buecher: { x: 8.5, oben: 1.4, f: 1.8 }, saft: { x: 9.4, oben: 9, f: 1.25 } };
export function zimmerAusschnitte(breite, hoehe) {
  const a = ausschnitte(breite, hoehe), [x0, y0, b, h] = a.nah, zwischen = (v, min, max) => Math.max(min, Math.min(max, v));
  for (const [name, n] of Object.entries(NAH)) {
    const nb = b / n.f, nh = h / n.f;
    a[name] = [zwischen(n.x * Q - nb / 2, x0, x0 + b - nb), zwischen(n.oben * Q, y0, y0 + h - nh), nb, nh];
  }
  return a;
}

// Die Kulisse für einen Besuch. gast: die Figur des Gasts oder null. besuch: wer zum Essen kommt.
// Die Kulisse für das Kinderzimmer.
export function zimmerstelle(gast = null) {
  return { id: 'zuhause', LAYOUT: anordnung(gast, [], 'zimmer'), male, ort, EBENE, kopfHoehe, ausschnitte: zimmerAusschnitte };
}
export function kuechenstelle(gast = null, besuch = []) {
  return { id: 'zuhause', LAYOUT: anordnung(gast, besuch), male, ort, EBENE, kopfHoehe, ausschnitte: zimmerAusschnitte };
}

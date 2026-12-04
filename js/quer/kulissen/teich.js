// Der Teich (docs/stationen.md) in zwei Formen: 'teich' für das Entenfüttern (T1) und 'graben' für den
// Weg über den Graben (T2). Diese Datei fasst das DOM nicht an.
//
// Am Teich stehen die Figuren oben am Ufer und schauen auf das Wasser vor ihnen: So sehen sie die Enten, über
// die sie reden. Am Graben stehen sie unten auf dem Weg.
//
// Alle Orte stehen in Einheiten der Szene. Der Inhalt ist 20 Felder breit und 9 hoch wie an der Kreuzung,
// unten bleibt die Leiste für Karten, Daumen und Weiter frei.
import { MASSSTAB } from '../figuren.js';
import { SPIELER } from '../../besetzung.js';
import { Q, BREITE, ausschnitte as alleAusschnitte, kopfHoehe } from './kreuzung.js';
import { PLATZ, BRETT_LAENGE } from '../teichdinge.js';


// Wenn Brot auf dem Brett liegt, kommt die Ansicht nah heran wie beim Picknick: Brett, Enten und Figuren
// bleiben zu sehen, das Brett wird groß genug zum Ziehen. x und mitte: die Mitte in Feldern, f: wie stark
// vergrößert wird. 'brot' beim Füttern, 'buchten' beim gerechten Verteilen (dort braucht es beide Buchten).
export const NAH = { brot: { x: 7.8, mitte: 3.7, f: 1.4 }, buchten: { x: 8.8, mitte: 4.4, f: 1.3 } };
export function ausschnitte(breite, hoehe) {
  const a = alleAusschnitte(breite, hoehe), [x0, y0, b, h] = a.nah, zwischen = (v, min, max) => Math.max(min, Math.min(max, v));
  for (const [name, n] of Object.entries(NAH)) {
    const nb = b / n.f, nh = h / n.f;
    a[name] = [zwischen(n.x * Q - nb / 2, x0, x0 + b - nb), zwischen(n.mitte * Q - nh / 2, y0, y0 + h - nh), nb, nh];
  }
  return a;
}
const BODEN = 7.3, OBEN = 3.55, HOR = 1.5;
// Der Maßstab dieser Kulisse; wie groß ein Tier darin steht, sagt sein Profil (MASSSTAB).
const MASS = (wer) => 0.7 * (MASSSTAB[wer] ?? 1);
const UFER = [1.2, 2.9, 4.6], DRUEBEN = [15.7, 17.3, 18.9];
// Das Wasser des Teichs und der Graben, in Feldern.
export const WASSER = { x: 0.7, y: 4.05, b: 18.6, h: 3.45 };
// Die kleine Insel mit Schilf teilt das Wasser in zwei Buchten.
const ZUNGE = 9.1;
export const GRABEN = { x: 12.2, b: 1.8 };
// Wo das Brett am linken Ufer des Grabens beginnt und wo die Bretter zum Ordnen anfangen.
const BRETT_AB = 11.6 * Q, ORDNEN_AB = 5.4 * Q;
const BROTBRETT = { x: 8.9, y: 2.95 };

// Die Anordnung. form: 'teich' oder 'graben'. Eule, Spieler und Gast stehen am linken Ufer.
export function anordnung(gast = null, form = 'teich') {
  const y = (form === 'graben' ? BODEN : OBEN) * Q;
  const steh = (wer, feld) => { const x = form === 'graben' ? BREITE - feld : feld; return { x: x * Q, y, s: MASS(wer), t: { x: x * Q, y } }; };
  return {
    id: 'teich', mass: MASS, form, q: Q, boden: y, breite: BREITE * Q, hor: HOR * Q, bs: 0.5, vb: ausschnitte(1600, 720).nah.join(' '),
    eule: steh('eule', UFER[0]), spieler: steh(SPIELER, UFER[1]), gaeste: [steh(gast, UFER[2])],
    aus: -9 * Q, rechts: 29 * Q,
  };
}

const feld = (x, y, rx = 0.6, ry = 0.5) => ({ x: x * Q, y: y * Q, rx: rx * Q, ry: ry * Q });
const STREU = [[8, 5.1], [10.6, 6.9], [12.3, 4.8], [14.6, 7.0], [16.6, 5.2]];
const WIRR = [[6.6, 2.4], [9.2, 4.0], [6.9, 5.4]];

// Ein Ort am Teich als { x, y, rx, ry }, oder null, wenn die Bühne ihn selbst kennt.
//   'ente:vorn:3', 'ente:hinten:3', 'ente:weit:3'   die drei Reihen auf dem Wasser
//   'bucht:links:2', 'bucht:rechts:2'  ein Platz in einer Bucht   'bucht:links'  die ganze Bucht
//   'schilf:1'  hinter dem Schilf   'schar:7'  vier Reihen zu fünf   'kette:2', 'streu:2'  Mutter und Küken
//   'luft:1'  über dem Bild   'himmel:1'  am Himmel   'flug:links:2'  in der Luft über einer Bucht   'bucht:links:krume:1'  Brot im Wasser
//    'brotbrett', 'brotbrett:4', 'tuete', 'korb', 'muell', 'an:brotbrett'
//   'wirr:1', 'lage:0:2' (Reihe 0, Brett 2), 'reihe:0', 'stapel:1', 'ueber:2', 'an:graben', 'spur:1:4', 'drueben:0'
//   'ufer:1', 'links', 'rechts'
function ortRoh(o, b) {
  const L = b.L, [a, x, y] = String(o).split(':'), i = Number(x), j = Number(y);
  if (a === 'ente') {
    const n = Number(y);
    if (x === 'vorn') return feld(6.4 + n * 1.25, 4.75);
    if (x === 'hinten') return feld(6.9 + n * 1.2, 5.85);
    return feld(4.4 + (n % 10) * 1.4, 6.65 + Math.floor(n / 10) * 0.5, 0.5, 0.3);
  }
  if (a === 'bucht') {
    const links = x === 'links', ab = links ? 3.1 : 10.6;
    if (y == null) return feld(ab + 2.3, 5.75, 2.9, 1.2);
    if (y === 'krume') return feld(ab + 0.3 + Number(String(o).split(':')[3]) * 0.75, 4.5, 0.4, 0.4);
    return feld(ab + (j % 5) * 1.15, 5.3 + Math.floor(j / 5) * 1.0);
  }
  // Über einer Bucht in der Luft: Dort kreisen Enten, bevor sie landen.
  if (a === 'flug') return feld((x === 'links' ? 3.1 : 10.6) + (j % 5) * 1.15, 1.7 + Math.floor(j / 5) * 0.85);
  if (a === 'schilf') return feld(18.75 + (i % 2) * 0.4, 4.7 + i * 0.6);
  if (a === 'schar') return feld(9.9 + (i % 5) * 1.3, 4.6 + Math.floor(i / 5) * 0.85);
  if (a === 'kette') return feld(8.4 + i * 1.3, 5.3);
  if (a === 'streu') return feld(...STREU[i % STREU.length]);
  if (a === 'luft') return feld(9 + i * 1.4, -2.5);
  if (a === 'himmel') return feld(9.5 + i * 1.7, 0.75);
  if (a === 'brotbrett') return x == null ? { x: BROTBRETT.x * Q, y: BROTBRETT.y * Q, rx: 2.5 * PLATZ, ry: PLATZ } : { x: BROTBRETT.x * Q + ((i % 5) - 2) * PLATZ, y: BROTBRETT.y * Q + (Math.floor(i / 5) - 0.5) * PLATZ, rx: PLATZ / 2, ry: PLATZ / 2 };
  if (a === 'tuete') return feld(11.5, 3.6, 0.4, 0.5);
  if (a === 'korb') return feld(6.0, 3.65, 0.5, 0.4);
  if (a === 'muell') return feld(19.2, 3.2, 0.6, 0.7);
  if (a === 'wirr') return feld(...WIRR[i % WIRR.length], 1.7, 0.4);
  if (a === 'lage') return { x: ORDNEN_AB + BRETT_LAENGE[j], y: (2.3 + i * 1.5) * Q, rx: BRETT_LAENGE[j], ry: 0.4 * Q };
  if (a === 'reihe') return { x: ORDNEN_AB + 100, y: (2.3 + i * 1.5) * Q, rx: 120, ry: 0.7 * Q };
  if (a === 'stapel') return feld(9.4, 7.25 - i * 0.22, 1.7, 0.3);
  if (a === 'ueber') return { x: BRETT_AB + BRETT_LAENGE[i], y: (BODEN + 0.05) * Q, rx: BRETT_LAENGE[i], ry: 0.3 * Q };
  if (a === 'spur') return { x: BRETT_AB + 14 + (i + 0.5) * ((2 * BRETT_LAENGE[2] - 28) / j), y: (BODEN + 0.05) * Q, rx: 16, ry: 14 };
  if (a === 'graben') return feld(GRABEN.x + GRABEN.b / 2, 5.4, GRABEN.b / 2, 1.2);
  if (a === 'drueben') return feld(DRUEBEN[i], BODEN, 0.6, 0.3);
  if (a === 'ufer') return feld(UFER[i], L.boden / Q, 0.6, 0.3);
  if (a === 'an') {
    if (x === 'brotbrett') return feld(12.7, OBEN, 0.6, 0.3);
    if (x === 'graben') return feld(10.9, BODEN, 0.6, 0.3);
    if (x === 'stapel') return feld(7.4, BODEN, 0.6, 0.3);
    if (x === 'muell') return feld(18.1, OBEN, 0.6, 0.3);
    if (x === 'wiese') return feld(4.4, 4.2, 0.6, 0.3); // neben den Brettern, die geordnet werden
  }
  if (a === 'links') return { x: L.aus, y: L.boden, rx: 40, ry: 20 };
  if (a === 'rechts') return { x: L.rechts, y: L.boden, rx: 40, ry: 20 };
  return null;
}

// Am Graben ist alles gespiegelt: Die Gruppe kommt wie am Teich von rechts, und der Graben liegt links.
export function ort(o, b) {
  const r = ortRoh(o, b);
  if (r && b.L.form === 'graben' && !/^(links|rechts)$/.test(String(o))) r.x = BREITE * Q - r.x;
  return r;
}

// Schwimmendes liegt unter den Figuren und hinter dem Schilf, Flaches auf dem Boden.
export const EBENE = { ente: 'faecher', entenmama: 'faecher', kueken: 'faecher', entetaucht: 'faecher', brotbrett: 'sitze', brett: 'sitze', spur: 'faecher' };

export function blumen(saat, frei, gross = 1, n = 80) {
  let s = saat, aus = '';
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647, farben = ['#fff', '#ffd23f', '#ff8fb3', '#b48cff'];
  for (let i = 0; i < n; i += 1) {
    const x = (r() * 44 - 12) * Q, y = HOR * Q + 20 + r() * 9 * Q, g = (0.35 + r() * 0.3) * gross;
    if (!frei(x / Q, y / Q)) continue;
    aus += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${g.toFixed(2)})"><path d="M0 0V-18" stroke="#3f8a33" stroke-width="3"/><g fill="${farben[Math.floor(r() * 4)]}"><circle cx="-6" cy="-20" r="6"/><circle cx="6" cy="-20" r="6"/><circle cx="0" cy="-26" r="6"/><circle cx="0" cy="-14" r="6"/></g><circle cx="0" cy="-20" r="4" fill="#f2b23a"/></g>`;
  }
  return aus;
}
export const himmel = (hor) => `<rect x="-6000" y="-6000" width="12000" height="${hor + 6000}" fill="url(#himmel)"/>
  <circle cx="${3 * Q}" cy="${hor - 0.6 * Q}" r="${Q}" fill="url(#sonne)"/><circle cx="${3 * Q}" cy="${hor - 0.6 * Q}" r="${Q * 0.45}" fill="#ffd23f"/>
  <g class="wolke"><g fill="#fff" transform="translate(0 ${hor - 2.4 * Q}) scale(.5)"><ellipse cx="200" cy="120" rx="80" ry="34"/><ellipse cx="250" cy="100" rx="60" ry="40"/><ellipse cx="150" cy="110" rx="50" ry="30"/></g></g>
  <path d="M-6000 ${hor + 10} Q-300 ${hor - 60} 300 ${hor - 14} T1500 ${hor - 26} T6000 ${hor} V${hor + 60} H-6000Z" fill="#a9d98f"/>
  <rect x="-6000" y="${hor}" width="12000" height="9000" fill="url(#wiese)"/>`;
const halm = (x, y, h) => `<path d="M${x} ${y} q-6 ${-h / 2} 2 ${-h}" stroke="#4f8f3a" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="${x + 2}" cy="${y - h - 12}" rx="6" ry="16" fill="#7a5230"/>`;
const eimer = (x, y) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="2" rx="${0.5 * Q}" ry="8" fill="#0002"/><path d="M-24 0 L-30 -66 H30 L24 0Z" fill="#6f7f8c" stroke="#4c5a66" stroke-width="3" stroke-linejoin="round"/><rect x="-34" y="-74" width="68" height="12" rx="5" fill="#4c5a66"/></g>`;

// Der Hintergrund als SVG-Text: { welt, sitze, vorn }. vorn liegt über den Enten: das Schilf.
export function male(L) {
  const hor = L.hor;
  if (L.form === 'graben') {
    const g = GRABEN, x0 = g.x * Q, x1 = (g.x + g.b) * Q;
    const welt = `<g transform="translate(${BREITE * Q} 0) scale(-1 1)">${himmel(hor)}
    <ellipse cx="${(g.x + g.b / 2) * Q}" cy="${hor + 0.5 * Q}" rx="${3.4 * Q}" ry="${0.8 * Q}" fill="#8fcbe6" stroke="#e8d5b5" stroke-width="8"/>
    <path d="M${x0 - 8} ${hor + 0.6 * Q} V9000 H${x1 + 8} V${hor + 0.6 * Q}Z" fill="#e8d5b5"/><path d="M${x0} ${hor + 0.5 * Q} V9000 H${x1} V${hor + 0.5 * Q}Z" fill="#8fcbe6"/>
    <path d="M${x0 + 30} ${3 * Q} v60 M${x1 - 34} ${4.4 * Q} v70 M${x0 + 50} ${6 * Q} v50" stroke="#fff" stroke-width="5" opacity=".5" stroke-linecap="round"/>
    <g fill="#ead9b8"><rect x="-6000" y="${(BODEN - 0.35) * Q}" width="${6000 + x0 - 8}" height="${0.9 * Q}"/><rect x="${x1 + 8}" y="${(BODEN - 0.35) * Q}" width="6000" height="${0.9 * Q}"/></g>
    ${blumen(11, (x, y) => (x < g.x - 0.4 ? y < 1.9 : x > g.x + g.b + 0.4) && Math.abs(y - BODEN - 0.1) > 0.7)}
    ${blumen(53, (x, y) => x > g.x + g.b + 0.6 && y > 2.6 && y < 6.5, 2.2, 260)}</g>`;
    return { welt, sitze: '', vorn: '' };
  }
  const w = WASSER, x = w.x * Q, y = w.y * Q, b = w.b * Q, h = w.h * Q, zx = ZUNGE * Q, unten = y + h;
  const blatt = (bx, by, dreh) => `<g transform="translate(${bx * Q} ${by * Q}) rotate(${dreh})"><ellipse rx="26" ry="12" fill="#5aa64a"/><path d="M0 0 L20 -8" stroke="#8fcbe6" stroke-width="4"/></g>`;
  const welt = `${himmel(hor)}
  <rect x="${x - 10}" y="${y - 10}" width="${b + 20}" height="${h + 9000}" rx="${1.2 * Q}" fill="#e8d5b5"/>
  <rect x="${x}" y="${y}" width="${b}" height="${h + 9000}" rx="${1.1 * Q}" fill="#8fcbe6"/>
  <path d="M${x + 90} ${y + 60} h70 M${x + 520} ${y + 40} h60 M${x + 760} ${y + 150} h80 M${x + 200} ${y + 170} h50 M${x + 980} ${y + 70} h60" stroke="#fff" stroke-width="5" opacity=".5" stroke-linecap="round"/>
  <ellipse cx="${zx}" cy="${unten - 24}" rx="34" ry="18" fill="#6cba55" stroke="#e8d5b5" stroke-width="6"/>
  ${halm(zx - 8, unten - 22, 30)}${halm(zx + 9, unten - 28, 24)}
  ${blatt(2.0, 6.9, 0)}<circle cx="${2.0 * Q - 6}" cy="${6.9 * Q - 5}" r="7" fill="#ff8fb3"/>${blatt(16.9, 4.6, 180)}
  ${blumen(71, (bx, by) => by < 2.4 || (bx > 13.4 && bx < 17.2 && by < 3.7))}
  ${eimer(19.2 * Q, 3.6 * Q)}`;
  let schilf = '';
  for (let i = 0; i < 9; i += 1) schilf += halm((18.5 + (i % 3) * 0.45 + (i % 2) * 0.1) * Q, (5.2 + Math.floor(i / 3) * 1.05) * Q, 86 + (i % 4) * 12);
  return { welt, sitze: '', vorn: schilf };
}

// Die Kulisse für einen Besuch. gast: die Figur des Gasts oder null. form: 'teich' oder 'graben'.
export function teichstelle(gast = null, form = 'teich') {
  return { id: 'teich', LAYOUT: anordnung(gast, form), male, ort, EBENE, kopfHoehe, ausschnitte };
}

// Das Zuhause (docs/stationen.md): die Küche mit dem großen Tisch. Diese Datei fasst das DOM nicht an.
//
// Alle Orte stehen in Einheiten der Szene. Der Inhalt ist 20 Felder breit und 9 hoch wie an der Kreuzung,
// unten bleibt die Leiste für Karten, Daumen und Weiter frei. Das Zuhause liegt links von der Kreuzung: Die
// Gruppe kommt von rechts, die Haustür ist rechts. An der Rückwand stehen Kühlschrank, Ofen, Waschbecken und
// Schrank. Vorn steht der Tisch; die Figuren stehen oder sitzen dahinter und sehen, was darauf liegt.
import { MASSSTAB } from '../figuren.js';
import { SPIELER } from '../../besetzung.js';
import { GLAS, EI } from '../hausdinge.js';
import { Q, BREITE, ausschnitte, kopfHoehe } from './kreuzung.js';
import { hinten as zimmerHinten, vorn as zimmerVorn } from './kinderzimmer.js';
import { bildPlatz, bildRadius, bildRmax, zweiKarten } from '../bildkarte.js';

export { ausschnitte };
const WAND = 3.7;
const MASS = (wer) => 0.7 * (MASSSTAB[wer] ?? 1);
// Der Tisch und seine fünf Plätze: Eule, Spieler, Gast und bis zu zwei Besucher.
export const TISCH = { x0: 2.6, x1: 17.4, y0: 5.35, y1: 7.5, sitz: [4.4, 7.2, 10.0, 12.8, 15.6], am: 5.55, hinter: 4.6, teller: 5.95, neben: 1.1 };
export const PLAETZE = TISCH.sitz.length;
// Die Rückwand von links nach rechts.
export const KUECHE = { kuehl: 1.6, ofen: 3.8, becken: 6.2, schrank: 8.6, schrankSchritt: 0.65, teller: 6, wand: [0.75, 1.95], tuer: 18.6, boden: 4.5 };
// Die Gläser stehen vorn auf dem Tisch, zwischen den Tellern: zwei nebeneinander und rechts das breite.
export const SAFT = { x: [7.9, 9.4, 11.2], boden: 7.4, giess: 4.9 };
// Beim Backen: Rezept, die zwei Eierkartons (ihre Mitte), die Reihe der geholten Eier davor (ab: das erste Ei,
// y: ihre Höhe) und die Schüssel. Alles bis auf die Form passt in die nahe Ansicht 'eier'. schritt: der Abstand
// zweier Plätze im Karton, so groß wie die Eier (EI in hausdinge.js).
export const BACKEN = { karton: [[7.1, 5.95], [11.15, 5.95]], ab: 4.7, y: 7.25, schritt: (33 * EI) / 60, rezept: [4.4, 6.0], schuessel: [12.6, 7.15], form: [15.9, 6.4] };

// Das Kinderzimmer (Einrichtung in kinderzimmer.js): hinten Hochbett, Regal und Fenster, rechts die Tür zur Küche. Die Gruppe steht bei STEH;
// vorn liegt der Teppich mit den Spielsachen. VERSTECKE: wo sich jemand verstecken kann, mit dem Lagewort.
export const ZIMMER = { steh: [12.6, 13.8, 14.9], boden: 4.55, kisten: [4.0, 6.6, 9.2], regal: 7.2, buchSchritt: 0.7, loch: [12.1, 13.0, 13.9] };
export const VERSTECKE = [{ wo: 'hinter dem Vorhang', x: 16.3, y: 4.3 }, { wo: 'in der Kiste', x: 18.3, y: 5.75 }, { wo: 'hinter dem Zelt', x: 11.0, y: 4.25 }, { wo: 'unter dem Hochbett', x: 1.85, y: 3.9 }];
// Ball und Teddy: auf, unter und neben dem Hochbett; zwischen, neben und vor den Kissen oben auf dem Bett.
// Gleiches Bild finden spielen Eule und Spieler im Zelt. Drinnen ist ein Licht, und die Ansicht ZELT kommt so nah,
// dass nur das Spiel zu sehen ist: Ein Bild aus dem Zeltinneren deckt dann alles andere ab. Darin liegen die zwei
// runden Bildkarten nebeneinander, so groß, wie es der Bildschirm über der Leiste erlaubt (js/quer/bildkarte.js).
// Wer eine Runde gewinnt, legt die Karte klein in seine Reihe: die Eule links, der Spieler rechts, in einem
// Streifen am Rand oder, wenn das größere Karten gibt, oben. Der Stapel liegt unten zwischen den Karten. Die Dose
// steht unten im Regal.
export const ZELT = { x: 11.0, boden: 4.62, mitte: 3.0, f: 2.0 };
export const KARTEN = { dose: [9.85, 3.5], rand: 0.12, mitte: 0.25, stapel: [0.47, 0.5] };
// Die gewonnenen Karten: Radius, Abstand, zwei nebeneinander im Randstreifen. Höchstens neun Karten
// (der größte Stapel in js/stationen/zuhause/bildspiel.js) können bei einem liegen.
export const SIEG = { r: 0.22, schritt: 0.48, je: 2, hoechstens: 9 };
// So groß sind die Bilder gezeichnet: Karte und Kartenrücken mit Radius 70, ein Bild mit Radius 24.
const KARTE_R = 70, BILD_R = 24;

// Wie das Spiel im Zelt auf einem Bildschirm von breite × hoehe Pixeln liegt, in Feldern: Radius r und Mitte der
// zwei Karten, der Stapel und die Plätze der gewonnenen Karten. Rein.
export function zeltSpiel(breite = 1600, hoehe = 720) {
  const a = zimmerAusschnitte(breite, hoehe), [x0, y0, b0, h0] = a.zelt.map((v) => v / Q), leiste = (a.leiste * h0) / hoehe;
  const flaeche = { x: x0, y: y0, b: b0, h: h0 - leiste }, S = SIEG, rand = KARTEN.rand;
  const seite = 2 * S.r + (S.je - 1) * S.schritt + rand;
  const jeReiheOben = Math.max(1, Math.floor((b0 / 2 - rand - 2 * S.r) / S.schritt) + 1);
  const reihenOben = Math.ceil(S.hoechstens / jeReiheOben), oben = 2 * S.r + (reihenOben - 1) * S.schritt + rand;
  const { r, karten, streifen } = zweiKarten(flaeche, { rand, mitte: KARTEN.mitte, seite, oben });
  const unten = flaeche.y + flaeche.h - rand - KARTEN.stapel[1];
  const stapel = [(karten[0][0] + karten[1][0]) / 2, Math.min(karten[0][1] + 0.9 * r, unten)];
  const je = streifen === 'oben' ? jeReiheOben : S.je;
  const sieg = (w, j) => {
    const dx = rand + S.r + (j % je) * S.schritt, y = y0 + rand + S.r + Math.floor(j / je) * S.schritt;
    return [w ? x0 + b0 - dx : x0 + dx, y];
  };
  return { r, karten, stapel, sieg, streifen };
}
// Die Tafel an der Wand zwischen Regal und Fenster (Mitte, Breite, Höhe in Feldern).
export const TAFEL = { x: 11.8, y: 1.16, b: 2.7, h: 1.88 };
const zeltVon = (b) => { const g = b.szene?.getBoundingClientRect?.(); return zeltSpiel(g?.width || 1600, g?.height || 720); };
export const BALL = { auf: [3.65, 1.58], unter: [3.35, 4.0], neben: [6.4, 4.25] }, TEDDY = { zwischen: [2.42, 1.5], neben: [1.15, 1.5], vor: [2.42, 2.0] };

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
  if (b.L.form === 'zimmer') { const p = zimmerOrt(o, b); if (p) return p; }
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
  // Ein Platz im Karton: die Mulde im Bild des Kartons (eikarton in hausdinge.js), die Tippfläche so groß wie das Ei.
  if (a === 'k') { const [cx, cy] = B.karton[i], j = Number(y); return feld(cx + (B.schritt * ((j % 5) - 2)), cy + (B.schritt * (Math.floor(j / 5) - 0.4)), B.schritt / 2, B.schritt * 0.52); }
  if (a === 'karton') return feld(...B.karton[i], 1.55 * EI, 0.75 * EI);
  if (a === 'ab') return feld(B.ab + i * B.schritt, B.y, B.schritt / 2, B.schritt * 0.52);
  if (a === 'ablage') return feld(B.ab + 4.5 * B.schritt, B.y, 5 * B.schritt + 0.3, 0.4);
  if (a === 'glas') return feld(SAFT.x[i], SAFT.boden - GLAS.h[Number(y)] / 2 / Q, Math.max(0.5, GLAS.b[Number(y)] / 2 / Q + 0.1), GLAS.h[Number(y)] / 2 / Q);
  if (a === 'giess') return feld(SAFT.x[i] - 0.5, SAFT.giess, 0.4, 1.0);
  if (a === 'strich') {
    // Die Tippfläche eines Strichs reicht bis zur Mitte zwischen ihm und seinen Nachbarn.
    const s = GLAS.striche, g = [0, ...s.slice(1).map((y, j) => (y + s[j]) / 2), GLAS.h[2]].map((y) => y + GLAS.wand), u = g[i], o = g[i + 1];
    return feld(SAFT.x[2], SAFT.boden - (u + o) / 2 / Q, GLAS.b[2] / 2 / Q + 0.15, (o - u) / 2 / Q);
  }
  if (a === 'rezept') return feld(...B.rezept, 0.7, 0.9);
  if (a === 'schuessel') return feld(...B.schuessel, 0.9, 0.5);
  if (a === 'form') return feld(...B.form, 0.95, 0.55);
  return null;
}

// Im Kinderzimmer:
//   'steh:1'  wo die Gruppe steht   'zeug:4'  ein Spielzeug auf dem Teppich   'box:1'  eine Kiste
//   'klotz:2'  ein Klotz   'formenbox', 'loch:1'   'buch:3'  ein Buch am Boden   'regal:3'  sein Platz im Regal
//   'karte:1'  eine Bildkarte   'bild:1:6:2'  Karte 1 mit sechs Bildern, Platz 2   'dose'  die Kartendose im Regal
//   'stapel'  der Kartenstapel   'sieg:0:3'  die vierte gewonnene Karte der Eule (1: des Spielers)
//   'zelt'  das Zelt   'zelt:0'  wo die Eule hineinkriecht (1: der Spieler)   'zeltlicht'   'zeltinnen'  das Bild von innen
//   'tafel'  die Tafel an der Wand   'tafel:1'  die Spalte des Spielers   'vorTafel'  wo die Eule beim Malen fliegt
//   'ball', 'ball:unter', 'teddy', 'teddy:zwischen'   'versteck:2'  zum Antippen   'in:2'  wer dort steckt   'bei:2'  wer dort nachschaut
function zimmerOrt(o, b) {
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
  // Karten, Bilder und gewonnene Karten sagen auch, wie groß sie dort sind (gross), passend zum Bildschirm.
  if (a === 'karte') { const z = zeltVon(b); return { ...feld(...z.karten[i], z.r, z.r), gross: (z.r * Q) / KARTE_R }; }
  if (a === 'bild') {
    const [, c, n, j] = String(o).split(':').map(Number), z = zeltVon(b), [dx, dy] = bildPlatz(n, j), r = bildRadius(n) * z.r;
    return { ...feld(z.karten[c][0] + dx * z.r, z.karten[c][1] + dy * z.r, r, r), rmax: bildRmax(n) * z.r * Q, gross: (r * Q) / BILD_R };
  }
  if (a === 'dose') return feld(...KARTEN.dose, 0.4, 0.35);
  if (a === 'stapel') return feld(...zeltVon(b).stapel, ...KARTEN.stapel);
  if (a === 'sieg') { const j = Number(String(o).split(':')[2]); return { ...feld(...zeltVon(b).sieg(i, j), SIEG.r, SIEG.r), gross: (SIEG.r * Q) / KARTE_R }; }
  if (a === 'zelt') return x ? feld(ZELT.x + (i ? 0.45 : -0.45), ZELT.boden, 0.6, 0.3) : feld(ZELT.x, ZELT.boden - 1.3, 0.9, 1.3);
  if (a === 'zeltlicht') return feld(ZELT.x, ZELT.boden, 0.9, 1.3);
  if (a === 'zeltinnen') return feld(ZELT.x, ZELT.mitte, 8, 5);
  if (a === 'tafel') return x ? feld(TAFEL.x + (i ? 0.62 : -0.62), TAFEL.y + 0.2, 0.62, 0.6) : feld(TAFEL.x, TAFEL.y, TAFEL.b / 2, TAFEL.h / 2);
  if (a === 'vorTafel') return feld(TAFEL.x - 2.3, 3.2, 0.6, 0.3);
  if (a === 'versteck') { const v = VERSTECKE[i]; return feld(v.x, v.y - 1.3, 0.75, 1.5); }
  if (a === 'in') return feld(VERSTECKE[i].x, VERSTECKE[i].y, 0.6, 0.3);
  // Wer sucht, steht neben dem Versteck und schaut nach.
  if (a === 'bei') { const v = VERSTECKE[i]; return feld(v.x + (v.x > 10 ? -1.5 : 1.5), Math.max(v.y, Z.boden) + 0.35, 0.6, 0.3); }
  return null;
}

// Stühle stehen über den Figuren: So sieht man, wer hinter einem Stuhl steht. Die Tür liegt hinter allen.
export const EBENE = { stuhl: 'vorn', tuer: 'sitze', ofenlicht: 'sitze', strahl: 'sitze', tafel: 'sitze' };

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

function zimmerwand() {
  const K = KUECHE, w = WAND * Q;
  let dielen = '', borde = '';
  for (let y = WAND + 0.9; y < 9; y += 0.9) dielen += `M-6000 ${y * Q} H6000 `;
  for (const y of [1.55, 2.6]) borde += `M${6.85 * Q} ${y * Q} H${10.35 * Q} `;
  return `<rect class="zimmer-wand" x="-6000" y="-2000" width="12000" height="${2000 + w}" fill="#e6f1ea"/><rect x="-6000" y="${w}" width="12000" height="3000" fill="#dcb98a"/>
  <path d="${dielen}" stroke="#c9a474" stroke-width="2"/><path class="zimmer-leiste" d="M-6000 ${w} H6000" stroke="#c3d6c9" stroke-width="10"/>
  ${kasten(6.8, 0.8, 10.4, WAND + 0.15, '#f1dcb6')}<path d="${borde}" stroke="${holzRand}" stroke-width="6"/>
  <rect x="${13.45 * Q}" y="${0.6 * Q}" width="${1.95 * Q}" height="${1.7 * Q}" rx="6" fill="#bfe6f5" stroke="#fff" stroke-width="8"/><path d="M${14.425 * Q} ${0.6 * Q} v${1.7 * Q} M${13.45 * Q} ${1.45 * Q} h${1.95 * Q}" stroke="#fff" stroke-width="5"/>
  <path d="M${13.25 * Q} ${0.42 * Q} H${17.0 * Q}" stroke="${holzRand}" stroke-width="7" stroke-linecap="round"/>
  <rect x="${(K.tuer - 1.0) * Q}" y="${WAND * Q - 206}" width="${2.0 * Q}" height="206" rx="6" fill="${holzRand}"/>
  <ellipse cx="${9.8 * Q}" cy="${6.3 * Q}" rx="${7.6 * Q}" ry="${1.45 * Q}" fill="#b7d3e8" stroke="#8fb4d0" stroke-width="6"/><ellipse cx="${9.8 * Q}" cy="${6.3 * Q}" rx="${6.7 * Q}" ry="${1.1 * Q}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="10 12" opacity=".7"/>
  ${zimmerHinten()}`;
}

// Was im Kinderzimmer vor den Figuren liegt: das Hochbett mit dem Vorhang darunter, der Vorhang am Fenster, das Zelt
// und die große Kiste. Dahinter kann man sich verstecken.
function zimmervorn() {
  const v = VERSTECKE, vx = v[0].x * Q, kx = v[1].x * Q, ky = 6.3 * Q;
  let falten = '';
  for (let j = 1; j < 4; j += 1) falten += `M${vx - 34 + j * 17} ${0.5 * Q} V${4.02 * Q} `;
  return `${zimmerVorn()}
  <rect class="zimmer-vorhang" x="${vx - 36}" y="${0.5 * Q}" width="72" height="${3.52 * Q}" rx="6" fill="#f2b6a0" stroke="#d98a70" stroke-width="3"/><path class="zimmer-falten" d="${falten}" stroke="#d98a70" stroke-width="2" opacity=".7"/>
  <g transform="translate(${v[2].x * Q} ${4.62 * Q})"><path d="M-8 -168 L6 -150 M8 -168 L-6 -150" stroke="${holzRand}" stroke-width="5" stroke-linecap="round"/><path d="M0 -156 L50 0 H-50Z" fill="#f6d77a" stroke="#c9a23a" stroke-width="4" stroke-linejoin="round"/><path d="M0 -156 L-26 -76 M0 -156 L26 -76" stroke="#c9a23a" stroke-width="2" opacity=".6"/><path d="M-35 -44 H35 M-43 -22 H43" stroke="#e8794a" stroke-width="5" opacity=".8"/><path d="M0 -70 L20 0 H-20Z" fill="#8a5a2c"/></g>
  <rect x="${kx - 50}" y="${ky - 44}" width="100" height="72" rx="8" fill="#c98548" stroke="#7d4a22" stroke-width="4"/><path d="M${kx - 50} ${ky - 22} h100" stroke="#7d4a22" stroke-width="3"/><rect x="${kx - 9}" y="${ky - 28}" width="18" height="14" rx="3" fill="#f2c230" stroke="#a9843c" stroke-width="2"/>`;
}

// Der Hintergrund als SVG-Text: { welt, sitze, vorn }.
export function male(L) {
  return L?.form === 'zimmer' ? { welt: zimmerwand(), sitze: '', vorn: zimmervorn() } : { welt: wand(), sitze: '', vorn: tisch() };
}

// Beim Sortieren kommt der Bereich nah heran, damit das Ziehen leichter fällt. Beim Backen kommen die
// Eierkartons so nah heran, dass nur noch der Tisch mit Rezept, Kartons, Eiern und Schüssel zu sehen ist ('eier'),
// damit ein Kinderfinger ein einzelnes Ei trifft. x: die Mitte in Feldern,
// oben: die obere Kante, f: wie stark vergrößert wird. Die Leiste unten bleibt frei.
export const NAH = { kisten: { x: 6.4, oben: 9, f: 1.7 }, box: { x: 12.8, oben: 9, f: 2.1 }, buecher: { x: 8.5, oben: 1.4, f: 1.8 }, saft: { x: 9.4, oben: 9, f: 1.25 }, karten: { x: 9.5, oben: 9, f: 1.45 }, tafel: { x: 11.0, oben: 0, f: 2.3 }, eier: { x: 8.6, oben: 9, f: 2.0 }, zelt: { x: ZELT.x, mitte: ZELT.mitte, f: ZELT.f } };
export function zimmerAusschnitte(breite, hoehe) {
  const a = ausschnitte(breite, hoehe), [x0, y0, b, h] = a.nah, zwischen = (v, min, max) => Math.max(min, Math.min(max, v));
  for (const [name, n] of Object.entries(NAH)) {
    const nb = b / n.f, nh = h / n.f;
    const oben = n.mitte != null ? n.mitte * Q - nh / 2 : n.oben * Q;
    a[name] = [zwischen(n.x * Q - nb / 2, x0, x0 + b - nb), zwischen(oben, y0, y0 + h - nh), nb, nh];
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

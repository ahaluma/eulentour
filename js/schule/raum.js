// Raum und Form der dritten Klasse (docs/schule.md): Symmetrie, Fläche und Umfang durch Kästchenzählen,
// Würfelgebäude und Baupläne, Würfelnetze und Körper. Rein: kein DOM, der Zufall kommt von außen.
import { ganz, aus, mische, zahl } from './bausteine.js';

// ---------- Würfelnetze falten

const ROLLE = {
  e: (o) => ({ ...o, down: o.east, west: o.down, up: o.west, east: o.up }),
  w: (o) => ({ ...o, down: o.west, east: o.down, up: o.east, west: o.up }),
  n: (o) => ({ ...o, down: o.north, south: o.down, up: o.south, north: o.up }),
  s: (o) => ({ ...o, down: o.south, north: o.down, up: o.north, south: o.up }),
};
const GEGEN = { down: 'up', up: 'down', north: 'south', south: 'north', east: 'west', west: 'east' };

// Faltet ein Netz aus sechs Feldern [[x, y]] zu einem Würfel. Liefert je Feld den Index des gegenüberliegenden
// Feldes oder null, wenn es kein Würfelnetz ist.
export function gegenueber(netz) {
  const flaeche = new Map(), start = { down: 'down', up: 'up', north: 'north', south: 'south', east: 'east', west: 'west' };
  const offen = [[0, start]], key = ([x, y]) => `${x},${y}`, index = new Map(netz.map((p, i) => [key(p), i]));
  const schritte = [['e', 1, 0], ['w', -1, 0], ['n', 0, -1], ['s', 0, 1]];
  while (offen.length) {
    const [i, o] = offen.shift();
    if (flaeche.has(i)) continue;
    flaeche.set(i, o.down);
    for (const [r, dx, dy] of schritte) {
      const j = index.get(key([netz[i][0] + dx, netz[i][1] + dy]));
      if (j != null && !flaeche.has(j)) offen.push([j, ROLLE[r](o)]);
    }
  }
  if (flaeche.size !== 6 || new Set(flaeche.values()).size !== 6) return null;
  const feldVon = new Map([...flaeche].map(([i, f]) => [f, i]));
  return netz.map((_, i) => feldVon.get(GEGEN[flaeche.get(i)]));
}

export const NETZE = [
  [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]],
  [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [3, 2]],
  [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [2, 2]],
  [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [3, 2]],
  [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1]],
  [[1, 0], [0, 1], [1, 1], [2, 1], [2, 2], [3, 2]],
  [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]],
];

// ---------- Würfel und Körper

export const KOERPER = { Würfel: [8, 12, 6], Quader: [8, 12, 6], Pyramide: [5, 8, 5], Prisma: [6, 9, 5] };

function wuerfelNetz(zufall, niveau) {
  const netz = aus(zufall, NETZE), zahlen = mische([1, 2, 3, 4, 5, 6], zufall), gg = gegenueber(netz);
  const frage = mische([0, 1, 2, 3, 4, 5], zufall).slice(0, niveau >= 3 ? 2 : 1);
  return { typ: 'koerper', titel: 'Das Netz wird zu einem Würfel gefaltet.', bild: { art: 'netz', felder: netz.map(([x, y], i) => [x, y, zahlen[i]]) },
    teile: frage.map((i) => zahl(`Welche Zahl liegt gegenüber der ${zahlen[i]}?`, zahlen[gg[i]], null, { art: 'netzGegenueber', z: zahlen[i], nachbarn: zahlen.filter((_, j) => j !== i && j !== gg[i]) })) };
}

// Würfelgebäude als Treppe: hinten hoch, vorn niedrig, damit man jeden Würfel sieht.
function gebaeude(zufall, niveau) {
  const b = niveau === 1 ? 2 : 3, t = 2;
  const hoehen = Array.from({ length: t }, (_, y) => Array.from({ length: b }, () => ganz(zufall, 1, niveau === 1 ? 2 : 3)));
  for (let x = 0; x < b; x++) if (hoehen[1][x] > hoehen[0][x]) [hoehen[0][x], hoehen[1][x]] = [hoehen[1][x], hoehen[0][x]];
  const summe = hoehen.flat().reduce((s, h) => s + h, 0), max = Math.max(...hoehen.flat());
  const teile = [zahl('Wie viele Würfel sind es?', summe, null, { art: 'bauplanSumme', hoehen })];
  if (niveau >= 2) teile.push(zahl(`Wie viele Würfel fehlen, damit überall ${max} Würfel übereinander stehen?`, b * t * max - summe, null, { art: 'quaderFehlt', hoehen, max }));
  return { typ: 'koerper', titel: niveau >= 3 ? 'Ein Würfelgebäude. Jede Säule steht auf dem Boden, hinten sind sie höher als vorn.' : 'Der Bauplan von oben zeigt, wie viele Würfel übereinander stehen.',
    bild: { art: niveau >= 3 ? 'gebaeude' : 'bauplan', hoehen }, teile };
}

function koerper(zufall) {
  const name = aus(zufall, ['Würfel', 'Quader', 'Pyramide', 'Prisma']), [ecken, kanten, flaechen] = KOERPER[name];
  return { typ: 'koerper', titel: `Schau dir ${{ Würfel: 'den Würfel', Quader: 'den Quader', Pyramide: 'die Pyramide', Prisma: 'das Prisma' }[name]} an.`, bild: { art: 'koerper', name }, teile: [
    zahl('Wie viele Ecken?', ecken, null, { art: 'koerperZaehlen', name, was: 'Ecken' }),
    zahl('Wie viele Kanten?', kanten, null, { art: 'koerperZaehlen', name, was: 'Kanten' }),
    zahl('Wie viele Flächen?', flaechen, null, { art: 'koerperZaehlen', name, was: 'Flächen' }),
  ] };
}

function augen(zufall) {
  const [a, b] = mische([1, 2, 3, 4, 5, 6], zufall);
  return { typ: 'koerper', titel: 'Auf einem Spielwürfel ergeben gegenüberliegende Seiten zusammen immer 7.', teile: [
    zahl(`Oben liegt die ${a}. Welche Zahl liegt unten?`, 7 - a, null, { art: 'wuerfelSieben', oben: a }),
    zahl(`Vorn liegt die ${b}. Welche Zahl liegt hinten?`, 7 - b, null, { art: 'wuerfelSieben', oben: b }),
  ] };
}

export function wuerfel(zufall, niveau) {
  return [gebaeude(zufall, niveau), wuerfelNetz(zufall, niveau), koerper(zufall), augen(zufall)];
}

// ---------- Symmetrie, Fläche und Umfang

// Eine halbe Figur links der Spiegelachse (Spalte achse) auf einem Gitter. Liefert Felder [[x, y]].
function halbeFigur(zufall, achse, hoehe, anzahl) {
  const felder = new Set([`${achse - 1},${ganz(zufall, 1, hoehe - 2)}`]);
  while (felder.size < anzahl) {
    const [x, y] = aus(zufall, [...felder]).split(',').map(Number), [dx, dy] = aus(zufall, [[-1, 0], [0, 1], [0, -1], [1, 0]]);
    if (x + dx >= 0 && x + dx < achse && y + dy >= 0 && y + dy < hoehe) felder.add(`${x + dx},${y + dy}`);
  }
  return [...felder].map((f) => f.split(',').map(Number));
}

export const FORMEN = { Quadrat: 4, Rechteck: 2, Dreieck: 3, Herz: 1, Sechseck: 6, Raute: 2 };

function symmetrie(zufall, niveau) {
  const achse = 5, hoehe = 6, halb = halbeFigur(zufall, achse, hoehe, niveau === 1 ? 4 : niveau === 2 ? 6 : 8);
  const a = [{ typ: 'formen', titel: 'Die rote Linie ist die Spiegelachse. Ergänze die Figur im Kopf spiegelbildlich.', bild: { art: 'gitter', breite: 10, hoehe, felder: halb, achse }, teile: [
    zahl('Wie viele Kästchen sind dann gefärbt?', 2 * halb.length, null, { art: 'spiegelKaestchen', n: halb.length }),
    ...(niveau >= 2 ? [zahl('Das Kästchen ganz links: Spalte seines Spiegelbilds:', 2 * achse - Math.min(...halb.map(([x]) => x)), null, { art: 'spiegelSpalte', x: Math.min(...halb.map(([x]) => x)) + 1, achse })] : []),
  ] }];
  const form = aus(zufall, Object.keys(FORMEN));
  a.push({ typ: 'formen', titel: `Wie viele Spiegelachsen hat ${form === 'Herz' ? 'das' : form === 'Sechseck' ? 'das regelmäßige' : form === 'Dreieck' ? 'das gleichseitige' : form === 'Quadrat' || form === 'Rechteck' ? 'das' : 'die'} ${form}?`, bild: { art: 'form', name: form }, teile: [zahl('Spiegelachsen', FORMEN[form], null, { art: 'achsenZahl', name: form })] });
  return a;
}

function flaeche(zufall, niveau) {
  const b = ganz(zufall, 3, niveau === 1 ? 6 : 8), h = ganz(zufall, 2, 5);
  const weg = niveau >= 3 ? [ganz(zufall, 1, b - 2), ganz(zufall, 1, h - 1)] : null; // oben rechts fehlt ein Rechteck
  const felder = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) if (!weg || !(x >= b - weg[0] && y < weg[1])) felder.push([x, y]);
  // Bei einer L-Form ist der Rand genauso lang wie beim ganzen Rechteck.
  return { typ: 'formen', titel: 'Ein Kästchen hat 1 cm lange Seiten.', bild: { art: 'gitter', breite: b + 1, hoehe: h + 1, felder, rand: true }, teile: [
    zahl('Wie viele Kästchen ist die Fläche groß?', felder.length, 'Kästchen', { art: 'flaecheZaehlen', b, h, weg }),
    zahl('Wie lang ist der Rand?', 2 * (b + h), 'cm', { art: 'umfangZaehlen', b, h, weg }),
  ] };
}

export function formen(zufall, niveau) {
  return [...symmetrie(zufall, niveau), flaeche(zufall, niveau), flaeche(zufall, Math.max(1, niveau - 1))];
}

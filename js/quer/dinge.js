// Bilder der Dinge, Tabletts, Dose, Karten und Knöpfe als SVG-Text (docs/architektur.md).
// Diese Datei fasst das DOM nicht an. Alle Maße und Farben stammen aus der Eulenwiese quer, die drei runden
// Knöpfe: Ja (grünes Häkchen), Nein (rotes Kreuz) und Weiter.

import { BILD as PICKNICK, MASS as PICKNICK_MASS, SAFT } from './picknickdinge.js';
import { BILD as TEICH, MASS as TEICH_MASS } from './teichdinge.js';
import { BILD as BACH, MASS as BACH_MASS } from './bachdinge.js';
import { BILD as SPIELPLATZ, MASS as SPIELPLATZ_MASS } from './spielplatzdinge.js';
import { BILD as HAUS, MASS as HAUS_MASS } from './hausdinge.js';
import { BILD as BAUM, MASS as BAUM_MASS } from './baumhausdinge.js';
import { BILD as ERSTE, MASS as ERSTE_MASS } from './erstklassedinge.js';

const BILD = { ...PICKNICK, ...TEICH, ...BACH, ...SPIELPLATZ, ...HAUS, ...BAUM, ...ERSTE }, MASS = { ...PICKNICK_MASS, ...TEICH_MASS, ...BACH_MASS, ...SPIELPLATZ_MASS, ...HAUS_MASS, ...BAUM_MASS, ...ERSTE_MASS };

export const FARBEN = {
  tinte: '#2b1a10', ring: '#ffd23f', keksgold: '#f2b23a', karte: '#fffaf0', kartenrand: '#e7d6b8',
  passt: '#3DAA6D', passtNicht: '#D9483F', grau: '#5B6170', weiter: '#3D8BD3', ruft: '#FFD23F', papier: '#FFFDF8',
};

export const DING_NAME = { teller: 'Teller', becher: 'Becher', loeffel: 'Löffel', keks: 'Keks' };
const BECHERFARBEN = ['#2f7fd0', '#f2b23a', '#3fae4a', '#9b59d0', '#ffffff'];

// Ein Ding, Nullpunkt in seiner Mitte (Becher: am Boden). i wählt beim Becher die Farbe.
export function dingBild(art, i = 0) {
  if (art === 'teller') return '<ellipse cy="4" rx="50" ry="19" fill="#0003"/><ellipse rx="50" ry="19" fill="#fff" stroke="#b9ab95" stroke-width="3"/><ellipse rx="32" ry="11" fill="none" stroke="#e3dccf" stroke-width="3"/>';
  if (art === 'becher') {
    const f = BECHERFARBEN[i % BECHERFARBEN.length];
    return `<path d="M-14 -36 H14 L11 0 H-11Z" fill="${f}" stroke="#2b1a10" stroke-opacity=".35" stroke-width="2"/><ellipse cx="0" cy="-36" rx="14" ry="5" fill="#fff" opacity=".7"/><path d="M14 -28 q12 2 10 12 q-2 8 -12 6" fill="none" stroke="${f}" stroke-width="4"/>`;
  }
  if (art === 'loeffel') return '<g transform="rotate(-70)" fill="#e4eaee" stroke="#4f5b63" stroke-width="2"><ellipse cx="0" cy="-26" rx="8" ry="11"/><rect x="-3" y="-15" width="6" height="32" rx="3"/></g>';
  if (art === 'keks') return '<circle r="13" fill="#d89a4a"/><circle r="13" fill="none" stroke="#b97a32" stroke-width="2"/><g fill="#5a3a22"><circle cx="-4" cy="-4" r="2.4"/><circle cx="5" cy="-1" r="2.4"/><circle cx="-1" cy="6" r="2.4"/></g>';
  if (art === 'bechervoll') return dingBild('becher', i) + SAFT;
  if (BILD[art]) return BILD[art](i);
  throw new Error(`Unbekanntes Ding: ${art}`);
}

// Halbe Breite und Höhe eines Dings, für Ringe und Tippflächen.
export const DING_MASS = { teller: [54, 24], becher: [20, 26], loeffel: [30, 16], keks: [18, 18], ...MASS };

// Wo die Kekse auf einem Teller liegen, der Reihe nach.
export const KEKS_ORT = [[-22, -2], [0, -2], [22, -2], [-11, -14], [11, -14], [0, -26], [-22, -26], [22, -26], [-11, -38], [11, -38]];

// ---------- Tabletts im Vorrat

// Mitte und halbe Breite des Tabletts einer Art. tabletts: { art: Breite }, in der Reihenfolge von links.
export function tablettOrt(L, tabletts, luecke, art) {
  const s = L.vorrat.s, arten = Object.keys(tabletts);
  if (!arten.includes(art)) throw new Error(`Kein Tablett für: ${art}`);
  const gesamt = (arten.reduce((a, k) => a + tabletts[k], 0) + luecke * (arten.length - 1)) * s;
  let x = L.vorrat.x - gesamt / 2;
  for (const k of arten) {
    if (k === art) return { x: x + (tabletts[k] * s) / 2, y: L.vorrat.y, hw: (tabletts[k] * s) / 2 };
    x += (tabletts[k] + luecke) * s;
  }
  return null;
}

const TABLETT_FARBE = { teller: ['#cfe8fb', '#5d9bd1'], becher: ['#fde7a6', '#c99a1e'], loeffel: ['#fbd0b9', '#d07a4b'] };
const TABLETT_BILD = { teller: 'translate(2 -22) scale(.3)', becher: 'translate(0 -9) scale(.42)', loeffel: 'translate(4 -22) scale(.5)' };

// Ein Tablett mit Aufkleber: Bild und Wort, damit man sofort sieht, was dorthin gehört. breite in Einheiten
// des Tabletts, der Nullpunkt ist vorn unten in der Mitte.
export function tablettBild(art, breite) {
  const [hell, dunkel] = TABLETT_FARBE[art], h = breite / 2;
  return `<ellipse cy="6" rx="${h + 6}" ry="10" fill="#0002"/>
    <path d="M${-h + 12} -64 H${h - 12} L${h} -44 H${-h}Z" fill="${hell}" stroke="${dunkel}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M${-h + 18} -60 H${h - 18} L${h - 10} -48 H${-h + 10}Z" fill="#fff" opacity=".55"/>
    <rect x="${-h}" y="-44" width="${2 * h}" height="44" rx="6" fill="${hell}" stroke="${dunkel}" stroke-width="4"/>
    <rect x="${-h + 12}" y="-40" width="${2 * h - 24}" height="36" rx="9" fill="#fff" stroke="${dunkel}" stroke-width="2"/>
    <g transform="translate(-30 0) ${TABLETT_BILD[art]}">${dingBild(art, 0)}</g>
    <text x="12" y="-15" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-weight="700" font-size="17" fill="#3b2416">${DING_NAME[art]}</text>`;
}

// ---------- Die Keksdose: zu, bis es Kekse gibt. Geht der Deckel auf, sieht man die Kekse darin.

export function doseBild() {
  const k = (x, y) => `<g transform="translate(${x} ${y}) scale(.9)">${dingBild('keks')}</g>`;
  return `<ellipse cx="0" cy="8" rx="52" ry="12" fill="#0002"/>
    <rect x="-46" y="-36" width="92" height="42" rx="8" fill="#2f7fd0"/>
    <ellipse cx="0" cy="-36" rx="44" ry="11" fill="#1c4f86"/>
    <g class="inhalt">${k(-22, -38)}${k(0, -40)}${k(22, -38)}${k(-10, -34)}${k(12, -34)}</g>
    <g fill="#fff" opacity=".9"><circle cx="-20" cy="-16" r="4"/><circle cx="0" cy="-12" r="4"/><circle cx="20" cy="-16" r="4"/></g>
    <g class="deckel"><ellipse cx="0" cy="-38" rx="48" ry="13" fill="#5aa3e8" stroke="#2f7fd0" stroke-width="3"/><ellipse cx="0" cy="-42" rx="14" ry="5" fill="#2f7fd0"/></g>`;
}

// ---------- Karten: oben das Punktbild, darunter die Ziffer

const PUNKTE = {
  0: [], 1: [[0, 0]], 2: [[-14, -10], [14, 10]], 3: [[-16, -12], [0, 0], [16, 12]], 4: [[-14, -12], [14, -12], [-14, 12], [14, 12]],
  5: [[-16, -12], [16, -12], [0, 0], [-16, 12], [16, 12]], 6: [[-16, -14], [16, -14], [-16, 0], [16, 0], [-16, 14], [16, 14]],
};
// Ab sieben in zwei Reihen wie auf dem Zehnerfeld: oben fünf, darunter der Rest.
for (let n = 7; n <= 10; n += 1) PUNKTE[n] = Array.from({ length: n }, (_, i) => [-26 + (i % 5) * 13, i < 5 ? -9 : 9]);

// Über zehn: Reihen zu je fünf, die ersten zehn stehen etwas abgesetzt über den übrigen.
const reihen = (n) => Array.from({ length: n }, (_, i) => [-24 + 12 * (i % 5), [-21, -10, 5, 16][Math.floor(i / 5)]]);

export function punkteBild(n) {
  const punkte = PUNKTE[n] ?? (n > 10 && n <= 20 ? reihen(n) : null);
  if (!punkte) throw new Error(`Kein Punktbild für ${n}`);
  const r = n > 10 ? 4.4 : n > 6 ? 5.5 : 8;
  return `<svg viewBox="-36 -30 72 60">${punkte.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#d89a4a" stroke="#b97a32" stroke-width="2"/>`).join('')}</svg>`;
}

// ---------- Die drei runden Knöpfe: Ja, Nein, Weiter

export const KNOPF_RADIUS = 70; // im Bild; der Kreis füllt sein Element ganz aus
// Der Abstand der Mittelpunkte von Ja und Nein, als Vielfaches des Radius (im bisherigen Spiel 680 und 920
// bei Radius 92).
export const DAUMEN_ABSTAND = 2.6;

// Ja ist ein Häkchen, Nein ein Kreuz, so wie in den meisten Apps: weiß, so dick wie der Pfeil von Weiter.
const STRICH = 'fill="none" stroke="#fff" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"';
const JA_ZEICHEN = `<path d="M-34 2 L-10 26 L34 -24" ${STRICH}/>`;
const NEIN_ZEICHEN = `<path d="M-26 -26 L26 26 M26 -26 L-26 26" ${STRICH}/>`;
const WEITER_ZEICHEN = '<path d="M-34 0 H18 M0 -30 L34 0 L0 30" fill="none" stroke="#fff" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>';
const kreis = (farbe, zeichen) => `<svg viewBox="${-KNOPF_RADIUS} ${-KNOPF_RADIUS} ${2 * KNOPF_RADIUS} ${2 * KNOPF_RADIUS}"><circle r="${KNOPF_RADIUS}" fill="${farbe}"/><circle r="${KNOPF_RADIUS - 2.5}" fill="none" stroke="#fff" stroke-width="5" opacity=".5"/>${zeichen}</svg>`;

// Ja: grünes Häkchen. Nein: rotes Kreuz. Die Namen daumen… bleiben, weil die Antwortart im Inhalt so heißt.
export const daumenKnopf = (ja) => kreis(ja ? FARBEN.passt : FARBEN.passtNicht, ja ? JA_ZEICHEN : NEIN_ZEICHEN);
// Hält der Spieler inne, leuchtet hinter Weiter ein Kreis auf (.ruft in css/quer.css).
export const weiterKnopf = () => kreis(FARBEN.weiter, WEITER_ZEICHEN);

// ---------- Bilder für die Blasen der Gäste

export const zahlBild = (n) => `<text y="18" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="56" fill="${FARBEN.tinte}">${n}</text>`;
export const daumenBild = (ja) => `<g transform="scale(.42)"><circle r="${KNOPF_RADIUS}" fill="${ja ? FARBEN.passt : FARBEN.passtNicht}"/>${ja ? JA_ZEICHEN : NEIN_ZEICHEN}</g>`;
export const dingImBild = (art, ohne = false) => `<g transform="scale(1.4)">${dingBild(art)}${ohne ? `<path d="M-18 -18 L18 18" stroke="${FARBEN.grau}" stroke-width="6" stroke-linecap="round"/>` : ''}</g>`;
export const punkte3 = '<g fill="#8a7a66"><circle class="punkt" cx="-24" cy="2" r="8"/><circle class="punkt" cx="0" cy="2" r="8"/><circle class="punkt" cx="24" cy="2" r="8"/></g>';

// Ein Würfelbild für vier bis sechs, so wie die Eule es mit den Federn zeigt: Punkte in fester Anordnung.
const WUERFEL = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
export const wuerfelBild = (n) => `<g fill="${FARBEN.tinte}">${(WUERFEL[n] ?? []).map(([x, y]) => `<circle cx="${x * 22}" cy="${y * 22}" r="9"/>`).join('')}</g>`;

// Die Serviette, die einen Teller zudeckt, und die Maus Krümel.
export const servietteBild = '<g transform="rotate(-4)"><rect x="-52" y="-58" width="104" height="72" rx="8" fill="#fffdf8" stroke="#d9cbb3" stroke-width="3"/><path d="M-52 -34 H52 M-52 -10 H52" stroke="#e58a8a" stroke-width="5" opacity=".7"/></g>';
export const mausBild = '<g transform="scale(.6)"><path d="M34 12 q34 6 30 -22" fill="none" stroke="#B7A7A0" stroke-width="5" stroke-linecap="round"/><ellipse cx="0" cy="6" rx="40" ry="26" fill="#9A8F8B"/><circle cx="-12" cy="-22" r="13" fill="#9A8F8B"/><circle cx="-12" cy="-22" r="7" fill="#F5A3B5"/><circle cx="-34" cy="-18" r="13" fill="#9A8F8B"/><circle cx="-34" cy="-18" r="7" fill="#F5A3B5"/><circle cx="-26" cy="2" r="5" fill="#2b1a10"/><circle cx="-41" cy="12" r="4.5" fill="#F27FA8"/></g>';

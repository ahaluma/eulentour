// Die Kreuzung mit dem Wegweiser (docs/neubau.md, Abschnitt 8 und 14). Hier beginnt und endet der Tag, und hier
// wird der Weg gewählt. Diese Datei fasst das DOM nicht an.
//
// Alle Orte stehen in Einheiten der Szene. Der Inhalt ist 20 Felder breit und 9 hoch; ein Feld hat die Seite Q.
// Der Ausschnitt füllt den Bildschirm ganz. Unten bleibt eine Leiste für Karten, Daumen und Weiter frei.
import { KOPF_H, MASSSTAB } from '../figuren.js';
import { SPIELER, tier } from '../../besetzung.js';

export const Q = 60;
export const BREITE = 20, HOEHE = 9, LEISTE = 1.35;
// Die vier Schilder: wo sie hängen und wohin sie zeigen. Links geht es nach Hause und zum Teich, rechts zur
// Wiese und zum Spielplatz.
export const SCHILDER = {
  zuhause: { x: 14.05, y: 1.55, zeigt: 'links' }, teich: { x: 14.05, y: 3.25, zeigt: 'links' },
  picknick: { x: 17.15, y: 1.55, zeigt: 'rechts' }, spielplatz: { x: 17.15, y: 3.25, zeigt: 'rechts' },
};
export const SCHILD = { b: 2.7, h: 1.6 };
const PFOSTEN = 15.6, BODEN = 6.6;
// So groß steht jede Figur in der Reihe.
// Der Maßstab dieser Kulisse; wie groß ein Tier darin steht, sagt sein Profil (MASSSTAB).
const MASS = (wer) => 0.78 * (MASSSTAB[wer] ?? 1);

// Die Seite eines Feldes in Pixeln: der größte Wert, bei dem alles in Breite und Höhe passt. Rein.
export const feldSeite = (breite, hoehe) => Math.min(breite / BREITE, hoehe / HOEHE);

// Der Ausschnitt der Szene für einen Bildschirm, als [x, y, breite, hoehe]. Die Kreuzung hat nur eine
// Ansicht; „weit“ und „nah“ sind gleich. leiste: die Höhe der Leiste in Pixeln. Rein.
export function ausschnitte(breite, hoehe) {
  const k = feldSeite(breite, hoehe), b = (breite / k) * Q, h = (hoehe / k) * Q;
  const alles = [(BREITE * Q - b) / 2, HOEHE * Q - h, b, h];
  return { nah: alles, weit: alles, seite: k, leiste: LEISTE * k };
}

// Die Anordnung. Eule und Spieler stehen links, daneben ist Platz für zwei weitere. Der Gast des Tages wartet
// auf der Bank dahinter (Sitz 0), wer vorbeikommt, bekommt Sitz 1.
export function anordnung(gast = null) {
  const steh = (wer, x) => ({ x: x * Q, y: BODEN * Q, s: MASS(wer), t: { x: x * Q, y: BODEN * Q } });
  return {
    id: 'kreuzung', mass: MASS, q: Q, breite: BREITE * Q, hor: 2.1 * Q, bs: 0.5, vb: ausschnitte(1600, 720).nah.join(' '),
    eule: steh('eule', 3.3), spieler: steh(SPIELER, 5.9),
    gaeste: [{ ...steh(gast, 8.6), y: 5.55 * Q }, steh('baer', 11.2)],
    reihe: [3.3, 5.9, 8.6, 11.2], bank: { x: 8.6 * Q, y: 5.55 * Q },
    aus: -9 * Q, rechts: 29 * Q,
  };
}

// Ein Ort der Kreuzung als { x, y, rx, ry }, oder null, wenn die Bühne ihn selbst kennt.
//   'schild:teich'   ein Schild am Wegweiser      'an:wegweiser'  wo die Eule landet, um darauf zu zeigen
//   'reihe:2'        ein Stehplatz in der Reihe   'weg:links', 'weg:rechts'  die beiden Enden des Wegs
//   'links', 'rechts'  außerhalb des Bildes
export function ort(o, b) {
  const L = b.L, [a, was] = String(o).split(':');
  if (a === 'schild') { const s = SCHILDER[was]; return s ? { x: s.x * Q, y: s.y * Q, rx: (SCHILD.b / 2) * Q, ry: (SCHILD.h / 2) * Q } : null; }
  if (a === 'reihe') return { x: L.reihe[Number(was)] * Q, y: BODEN * Q, rx: 40, ry: 20 };
  if (a === 'weg') return { x: (was === 'links' ? 1.05 : BREITE - 1.05) * Q, y: (BODEN - 0.15) * Q, rx: 0.95 * Q, ry: 0.95 * Q };
  if (a === 'an' && was === 'wegweiser') return { x: 13.3 * Q, y: (BODEN + 0.25) * Q, rx: 40, ry: 20 };
  if (a === 'links') return { x: L.aus, y: BODEN * Q, rx: 40, ry: 20 };
  if (a === 'rechts') return { x: L.rechts, y: BODEN * Q, rx: 40, ry: 20 };
  return null;
}

export const kopfHoehe = (wer) => ({ hase: 250, fuchs: 204, baer: 197 })[tier(wer)] ?? KOPF_H[wer];

// Die kleinen Bilder auf den Schildern, um den Nullpunkt, etwa 100 breit und 60 hoch. Kein Wort.
const ZEICHEN = {
  zuhause: '<path d="M-40 2 L0 -30 L40 2Z" fill="#e0524a"/><rect x="-30" y="0" width="60" height="32" fill="#f6e3c1"/><rect x="-8" y="10" width="16" height="22" rx="3" fill="#8a6248"/><rect x="-25" y="7" width="12" height="11" fill="#9fd3ea"/><rect x="13" y="7" width="12" height="11" fill="#9fd3ea"/>',
  teich: '<ellipse cy="8" rx="46" ry="22" fill="#9fd3ea" stroke="#e8d5b5" stroke-width="5"/><path d="M-12 6 q8 -10 18 0 q-8 8 -18 0z" fill="#fff"/><circle cx="8" cy="-2" r="6" fill="#fff"/><path d="M13 -2 l8 2 -8 3z" fill="#f2a23a"/>',
  picknick: '<path d="M-44 -8 H44 L54 30 H-54Z" fill="#e0524a"/><path d="M-22 -8 L-27 30 M0 -8 V30 M22 -8 L27 30 M-49 11 H49" stroke="#fff" stroke-width="5" opacity=".7"/><circle cx="-14" cy="-16" r="10" fill="#d89a4a" stroke="#b97a32" stroke-width="3"/><circle cx="14" cy="-14" r="10" fill="#d89a4a" stroke="#b97a32" stroke-width="3"/>',
  spielplatz: '<path d="M-40 30 V-26 M-22 30 V-26 M-40 -8 H-22 M-40 10 H-22" stroke="#8e9ba8" stroke-width="5" stroke-linecap="round"/><path d="M-22 -22 Q8 -16 18 12 Q24 28 44 30" fill="none" stroke="#f25f5c" stroke-width="10" stroke-linecap="round"/>',
};

// Ein Schild: ein Brett mit Spitze in die Richtung des Wegs. grau: Dort ist noch nichts gebaut.
function schild(platz, grau) {
  const { x, y, zeigt } = SCHILDER[platz], b = (SCHILD.b / 2) * Q, h = (SCHILD.h / 2) * Q, t = 22, r = zeigt === 'rechts' ? 1 : -1;
  const umriss = `M${r * b} 0 L${r * (b - t)} ${-h} H${-r * b} V${h} H${r * (b - t)}Z`;
  const [holz, rand, innen] = grau ? ['#c8c8c8', '#9a9a9a', '#ededed'] : ['#c9955c', '#8a6248', '#fffdf8'];
  return `<g class="wegschild${grau ? ' grau' : ''}" data-platz="${platz}" transform="translate(${x * Q} ${y * Q})">
    <path d="${umriss}" fill="${holz}" stroke="${rand}" stroke-width="5" stroke-linejoin="round"/><path d="${umriss}" fill="${innen}" transform="scale(.86)"/>
    <g transform="translate(${-r * 8} 0)"${grau ? ' style="filter:grayscale(1)" opacity=".35"' : ''}>${ZEICHEN[platz]}</g></g>`;
}

// Der Hintergrund als SVG-Text: { welt, sitze }. grau: die Plätze, an denen noch nichts gebaut ist.
export function male(L, grau = []) {
  const hor = L.hor, weg = BODEN * Q, bank = L.bank;
  let blumen = '';
  { let s = 37; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const farben = ['#fff', '#ffd23f', '#ff8fb3', '#b48cff'];
    for (let i = 0; i < 70; i += 1) {
      const x = (r() * 44 - 12) * Q, y = hor + 20 + r() * 9 * Q;
      if (y > weg - 1.1 * Q && y < weg + 1.1 * Q) continue; // nicht auf dem Weg
      if (Math.abs(x - PFOSTEN * Q) < 60 || (Math.abs(x - bank.x) < 120 && Math.abs(y - bank.y) < 60)) continue;
      const g = 0.35 + r() * 0.3;
      blumen += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${g.toFixed(2)})"><path d="M0 0V-18" stroke="#3f8a33" stroke-width="3"/><g fill="${farben[Math.floor(r() * 4)]}"><circle cx="-6" cy="-20" r="6"/><circle cx="6" cy="-20" r="6"/><circle cx="0" cy="-26" r="6"/><circle cx="0" cy="-14" r="6"/></g><circle cx="0" cy="-20" r="4" fill="#f2b23a"/></g>`;
    }
  }
  const welt = `
  <rect x="-6000" y="-6000" width="12000" height="${hor + 6000}" fill="url(#himmel)"/>
  <circle cx="${4 * Q}" cy="${hor - 1.1 * Q}" r="${Q * 1.2}" fill="url(#sonne)"/><circle cx="${4 * Q}" cy="${hor - 1.1 * Q}" r="${Q * 0.55}" fill="#ffd23f"/>
  <g class="wolke"><g fill="#fff" transform="translate(0 ${hor - 2.6 * Q}) scale(.5)"><ellipse cx="200" cy="120" rx="80" ry="34"/><ellipse cx="250" cy="100" rx="60" ry="40"/><ellipse cx="150" cy="110" rx="50" ry="30"/></g></g>
  <path d="M-6000 ${hor + 10} Q-300 ${hor - 70} 300 ${hor - 16} T1500 ${hor - 30} T6000 ${hor} V${hor + 60} H-6000Z" fill="#a9d98f"/>
  <rect x="-6000" y="${hor}" width="12000" height="9000" fill="url(#wiese)"/>
  <g fill="#ead9b8"><path d="M-6000 ${weg - 0.75 * Q} H6000 V${weg + 0.75 * Q} H-6000Z"/>
    <path d="M${(PFOSTEN - 1.5) * Q} ${weg - 0.7 * Q} L${(PFOSTEN - 0.25) * Q} ${hor + 6} H${(PFOSTEN + 0.25) * Q} L${(PFOSTEN + 1.5) * Q} ${weg - 0.7 * Q}Z"/></g>
  <path d="M-6000 ${weg - 0.75 * Q} H6000 M-6000 ${weg + 0.75 * Q} H6000" stroke="#d9c49c" stroke-width="4"/>
  ${blumen}
  <g transform="translate(${bank.x} ${bank.y})"><ellipse cy="6" rx="150" ry="12" fill="#0002"/>
    <rect x="-140" y="-34" width="280" height="18" rx="7" fill="#b07f4a"/><rect x="-140" y="-74" width="280" height="14" rx="6" fill="#c9955c"/>
    <path d="M-118 -16 V6 M118 -16 V6 M-118 -60 V-34 M118 -60 V-34" stroke="#8a6248" stroke-width="11" stroke-linecap="round"/></g>
  <ellipse cx="${PFOSTEN * Q}" cy="${(BODEN - 0.75) * Q}" rx="44" ry="10" fill="#0002"/>
  <rect x="${PFOSTEN * Q - 11}" y="${0.45 * Q}" width="22" height="${(BODEN - 1.2) * Q}" rx="8" fill="#8a6248"/>
  ${Object.keys(SCHILDER).map((p) => schild(p, grau.includes(p))).join('')}`;
  return { welt, sitze: '' };
}

// Die Kulisse. grau: die Plätze, an denen noch nichts gebaut ist. gast: wer auf der Bank wartet.
export function kreuzungsstelle(grau = [], gast = null) {
  return { id: 'kreuzung', LAYOUT: anordnung(gast), male: (L) => male(L, grau), ort, kopfHoehe, ausschnitte, grau };
}

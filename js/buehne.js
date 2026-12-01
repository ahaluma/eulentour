// Die Bühne eines Orts (Picknick oder Küchentisch): zeichnet Kulisse, Teller, Vorrat und Dinge und nimmt
// das Tippen entgegen (docs/gestaltung.md, docs/ux-leitfaden.md 2 bis 4).
import { FARBEN as F, figur, ding as dingBild, daumen, weiterknopf, kartenzeichen, punktkarte, bildkarte, paarkarte, kugel, saeckchen } from './bilder.js';
import { zahl } from './sprache.js';

const BESUCH = { picknick: [1010, 222, 0.5], tisch: [1150, 390, 0.8], spielplatz: [820, 170, 0.8], wuerfelspiel: [1150, 390, 0.8], perlen: [1150, 390, 0.8], bauecke: [1130, 175, 0.9], teich: [1000, 180, 0.8] };
// Kugelautomat: zwölf feste Plätze in der Glaskugel (von unten: drei, fünf, vier) und die drei Farben.
const KUGELPLATZ = [[752, 496], [800, 496], [848, 496], [704, 450], [752, 450], [800, 450], [848, 450], [896, 450], [728, 404], [776, 404], [824, 404], [872, 404]];
const KUGELFARBE = { blau: '#3D8BD3', rot: '#E0524A', gelb: '#F6C445' };
const NS = 'http://www.w3.org/2000/svg';
const R = 42; // Radius eines Kekses

function raster(x0, y0, spalten, zeilen, dx, dy) {
  const plaetze = [];
  for (let z = 0; z < zeilen; z += 1) for (let s = 0; s < spalten; s += 1) plaetze.push([x0 + s * dx, y0 + z * dy]);
  return plaetze;
}

// Feste Plätze für Kekse. Die Teller sind Zehnerfelder (zwei Reihen zu je fünf), der Korb fasst zwölf.
const PLATZ = {
  korb: { mitte: [800, 478], slots: raster(550, 436, 6, 2, 100, 88) },
  eule: { mitte: [540, 690], slots: raster(356, 646, 5, 2, 92, 88) },
  kind: { mitte: [1060, 690], slots: raster(876, 646, 5, 2, 92, 88) },
  // Beide Zehnerfelder zusammen: zwanzig Plätze (Zählen bis 20).
  zwanzig: { mitte: [800, 690], slots: [...raster(356, 646, 5, 2, 92, 88), ...raster(876, 646, 5, 2, 92, 88)] },
  // Eine Reihe mit zehn Plätzen und einer Lücke nach dem fünften (Bank, Zaun).
  // Zu dritt: drei kleinere Zehnerfelder für die Eule, den Gast und das Kind.
  eule3: { mitte: [458, 718], g: 0.7, slots: raster(330, 687, 5, 2, 64, 62) },
  gast: { mitte: [800, 718], g: 0.7, slots: raster(672, 687, 5, 2, 64, 62) },
  kind3: { mitte: [1142, 718], g: 0.7, slots: raster(1014, 687, 5, 2, 64, 62) },
  // Zwei durchsichtige Dosen im Baumhaus: zehn Plätze übereinander, von unten nach oben, mit den Zahlen 1 bis 10.
  doseEule: { mitte: [480, 520], g: 0.62, slots: Array.from({ length: 10 }, (_, i) => [480, 770 - i * 55]) },
  doseKind: { mitte: [1120, 520], g: 0.62, slots: Array.from({ length: 10 }, (_, i) => [1120, 770 - i * 55]) },
  // Perlen klauen (Baumhaus): eine Kette mit 5 oder 10 Perlen, ein Beutel beim Kind, einer bei der Eule.
  kette5: { mitte: [800, 470], slots: Array.from({ length: 5 }, (_, i) => [620 + i * 90, 470]) },
  kette10: { mitte: [800, 470], g: 0.66, slots: Array.from({ length: 10 }, (_, i) => [530 + i * 60, 470]) },
  beutelKind: { mitte: [1150, 720], slots: Array.from({ length: 10 }, () => [1150, 700]) },
  beutelEule: { mitte: [430, 720], slots: Array.from({ length: 10 }, () => [430, 700]) },
  // Dieselben Dosen für das leichte Spiel: fünf Plätze, dafür größer.
  dose5Eule: { mitte: [480, 600], g: 0.9, slots: Array.from({ length: 5 }, (_, i) => [480, 762 - i * 82]) },
  dose5Kind: { mitte: [1120, 600], g: 0.9, slots: Array.from({ length: 5 }, (_, i) => [1120, 762 - i * 82]) },
  reihe: { mitte: [800, 690], slots: Array.from({ length: 10 }, (_, i) => [380 + i * 88 + (i >= 5 ? 48 : 0), 690]) },
};
const SCHNABEL = [200, 640];
// Wo die drei am Picknick ihre Kekse essen: vor dem Schnabel der Eule, dem Mund des Gasts und des Kinds.
const MUND = { eule: [158, 668], gast: [800, 598], kind: [1445, 680] };
const FELD = { x0: 360, b: 88, y: 650, h: 96 }; // Hüpfkästchen: zehn Felder in einer geraden Reihe (E19)
const feldMitte = (i) => FELD.x0 + (i - 0.5) * FELD.b;

// Ziehen (UX 2): Auf welchem der Plätze liegt der Punkt? Großzügig gerechnet, mit einem Rand um
// die Plätze herum, damit auch ein ungenaues Loslassen trifft. Bei mehreren gewinnt der nächste.
export function platzBei(x, y, plaetze, rand = 90) {
  let bester = null;
  let weite = Infinity;
  for (const p of plaetze) {
    const xs = PLATZ[p].slots.map((s) => s[0]);
    const ys = PLATZ[p].slots.map((s) => s[1]);
    if (x < Math.min(...xs) - rand || x > Math.max(...xs) + rand || y < Math.min(...ys) - rand || y > Math.max(...ys) + rand) continue;
    const d = Math.hypot(x - PLATZ[p].mitte[0], y - PLATZ[p].mitte[1]);
    if (d < weite) [bester, weite] = [p, d];
  }
  return bester;
}

function gruppe(html, klasse) {
  const g = document.createElementNS(NS, 'g');
  if (klasse) g.setAttribute('class', klasse);
  g.innerHTML = html;
  return g;
}

export class Abbruch extends Error {}

// Kein Satz mischt Punkte und Ziffern: Braucht eine Karte eine Ziffer (null oder über sechs), zeigen alle Karten Ziffern.
const brauchtZiffer = (n) => n < 1 || n > 6;
export const nurZiffern = (karten) => karten.some((k) => (k.punkte != null && brauchtZiffer(k.punkte)) || k.paar?.some(brauchtZiffer));

export class Buehne {
  constructor(svg, { figurId, zweite = false, tuch = null, eule, kulisse = 'picknick' }) {
    this.svg = svg;
    this.eule = eule;
    this.kekse = [];
    this.grundArt = { tisch: 'teller', spielplatz: 'gast', wuerfelspiel: 'stein', perlen: 'perleBlau', teich: 'ente' }[kulisse] ?? 'keks';
    this.artTausch = {}; // geliehene Fragen: andere Dinge an diesem Ort
    this.art = this.grundArt;
    this.wartend = null; // { abbrechen } solange das Kind dran ist
    this.hilfe = null; // der erste Schritt, den die Eule bei Stille vormachen kann (UX 5)
    this.tipp = null; // bei freien Bildern: Nummer des Bilds (oder Liste), mit dem es richtig weitergeht
    this.beiTipp = () => {};
    this.beiEule = () => {};
    this.beiKarte = () => {};
    svg.setAttribute('viewBox', '0 0 1600 900');
    svg.innerHTML = '';
    // Viereckige Teller mit zehn festen Plätzen, zwei Reihen zu je fünf (Zehnerfeld).
    // Am Küchentisch sind es Tischsets in Blau, damit weiße Teller darauf auffallen.
    const amTisch = ['tisch', 'wuerfelspiel', 'perlen'].includes(kulisse);
    // Füllung, Rand und Felder der Teller; am Teich sind es zwei Buchten.
    // Jeder Teller hat seine Farbe: Rot für die Eule, Blau für das Kind, Lila für den Gast.
    // So sieht das Kind sofort, welcher Teller wem gehört. Am Teich sind es zwei gleiche Buchten.
    const FARBE_VON = {
      eule: ['#FDECEA', '#E0524A', '#F8D2CE'], kind: ['#E6F1FC', '#3D8BD3', '#CCE2F7'], gast: ['#F1EAFB', '#8E6BC9', '#E0D3F4'],
    };
    FARBE_VON.eule3 = FARBE_VON.eule;
    FARBE_VON.kind3 = FARBE_VON.kind;
    const farbeVon = (p) => (kulisse === 'teich' ? ['#BFE3F3', '#fff', '#A6D5EC'] : FARBE_VON[p]);
    const randBreite = kulisse === 'teich' ? 4 : 8;
    const teller = (p) => {
      const [x, y] = PLATZ[p].mitte;
      const tellerFarbe = farbeVon(p);
      const felder = PLATZ[p].slots.map(([fx, fy]) => `<circle cx="${fx}" cy="${fy}" r="${R - 2}" fill="${tellerFarbe[2]}" pointer-events="none"/>`).join('');
      return `<rect class="schein" data-platz="${p}" x="${x - 262}" y="${y - 118}" width="524" height="236" rx="50" fill="${F.leuchten}" opacity="0"/>
        <rect x="${x - 240}" y="${y - 88}" width="480" height="192" rx="34" fill="#000" opacity=".08"/>
        <rect class="teller" data-platz="${p}" x="${x - 240}" y="${y - 96}" width="480" height="192" rx="34" fill="${tellerFarbe[0]}" stroke="${tellerFarbe[1]}" stroke-width="${randBreite}"/>${felder}`;
    };
    // Der Gast: ein Kuscheltier, das nicht die Figur des Kindes ist.
    // Wer es ist und was er dabeihat, bestimmt die Geschichte der Sitzung (setzeGast).
    this.gastId = figurId === 'baer' ? 'hase' : 'baer';
    // Der Besuch, der gleich kommt (Anlass der Runde): an jedem Ort an einer freien Stelle, [x, y, Größe].
    this.besuchOrt = BESUCH[kulisse] ?? BESUCH.picknick;
    const neuerBesucher = () => {
      this.besucher = gruppe('', 'besucher');
      this.besucher.style.display = 'none';
      this.besucher.setAttribute('pointer-events', 'none');
      svg.append(this.besucher);
    };
    const kleinerTeller = (p) => {
      const [x, y] = PLATZ[p].mitte;
      const tellerFarbe = farbeVon(p);
      const felder = PLATZ[p].slots.map(([fx, fy]) => `<circle cx="${fx}" cy="${fy}" r="${R * 0.7 - 2}" fill="${tellerFarbe[2]}" pointer-events="none"/>`).join('');
      return `<rect class="schein" data-platz="${p}" x="${x - 180}" y="${y - 80}" width="360" height="160" rx="36" fill="${F.leuchten}" opacity="0"/>
        <rect x="${x - 166}" y="${y - 60}" width="332" height="132" rx="24" fill="#000" opacity=".08"/>
        <rect class="teller" data-platz="${p}" x="${x - 166}" y="${y - 66}" width="332" height="132" rx="24" fill="${tellerFarbe[0]}" stroke="${tellerFarbe[1]}" stroke-width="6"/>${felder}`;
    };
    if (amTisch) {
      svg.append(gruppe(`
        <rect width="1600" height="900" fill="${F.wand}"/>
        <rect x="1320" y="60" width="220" height="210" rx="16" fill="${F.himmel}" stroke="#fff" stroke-width="14"/><path d="M1430 60 V270 M1320 165 H1540" stroke="#fff" stroke-width="10"/>
        <rect y="770" width="1600" height="130" fill="${F.boden}"/>`));
      this.moebel = {
        platte: gruppe(`<rect x="250" y="566" width="1100" height="20" rx="8" fill="#000" opacity=".08"/><path d="M270 560 H1330 Q1350 560 1354 580 L1400 900 H200 L246 580 Q250 560 270 560 Z" fill="${F.holz}"/><path d="M300 600 H1300 M280 840 H1320" stroke="#DCC49C" stroke-width="6" opacity=".6"/>`),
        schrank: gruppe(`<rect x="480" y="372" width="640" height="212" rx="18" fill="#D9BE94"/><rect x="494" y="386" width="612" height="184" rx="8" fill="#F1E2C6"/><rect x="494" y="476" width="612" height="10" fill="#D9BE94"/>`),
        platter: gruppe(`<ellipse cx="800" cy="492" rx="330" ry="118" fill="#000" opacity=".08"/><ellipse cx="800" cy="480" rx="330" ry="118" fill="#C9D3DC"/><ellipse cx="800" cy="476" rx="310" ry="104" fill="#fff"/>`),
        teller: gruppe(teller('eule') + teller('kind')),
        brett: gruppe(`<rect x="310" y="606" width="1010" height="200" rx="30" fill="#000" opacity=".08"/><rect x="310" y="598" width="1010" height="200" rx="30" fill="#8CC6A0" stroke="#6BAA84" stroke-width="6"/>`),
      };
    } else if (kulisse === 'baumhaus') {
      // Eine durchsichtige Dose mit einer Zahl an jedem Platz; seite: auf welcher Seite die Zahlen stehen.
      // Die Schnur einer Kette mit einem Knoten an jedem Ende.
      const schnur = (p) => {
        const s = PLATZ[p].slots;
        const [a, b] = [s[0][0] - 70, s.at(-1)[0] + 70];
        const y = s[0][1];
        return `<path d="M${a} ${y} H${b}" stroke="#8A6248" stroke-width="8" stroke-linecap="round"/><circle cx="${a}" cy="${y}" r="13" fill="#6E4C37"/><circle cx="${b}" cy="${y}" r="13" fill="#6E4C37"/>`;
      };
      const dose = (p, farbe, seite) => {
        const [x] = PLATZ[p].mitte;
        const plaetze = PLATZ[p].slots;
        const halb = R * PLATZ[p].g + 20; // halbe Breite der Dose
        const unten = plaetze[0][1] + halb + 4;
        const oben = plaetze.at(-1)[1] - halb - 4;
        const zahlen = plaetze.map(([, y], i) => `<path d="M${x + seite * halb} ${y} h${seite * 14}" stroke="${F.tinte}" stroke-width="4" opacity=".5"/><text x="${x + seite * (halb + 40)}" y="${y + 12}" text-anchor="middle" font-size="${PLATZ[p].g > 0.8 ? 40 : 32}" font-weight="700" fill="${F.tinte}">${i + 1}</text>`).join('');
        return `<rect class="schein" data-platz="${p}" x="${x - halb - 18}" y="${oben - 18}" width="${2 * halb + 36}" height="${unten - oben + 36}" rx="34" fill="${F.leuchten}" opacity="0"/>
          <rect x="${x - halb}" y="${oben}" width="${2 * halb}" height="${unten - oben}" rx="22" fill="#fff" opacity=".4"/><rect x="${x - halb}" y="${oben}" width="${2 * halb}" height="${unten - oben}" rx="22" fill="none" stroke="#fff" stroke-width="6" opacity=".95"/>
          <path d="M${x - halb + 18} ${oben + 30} V${unten - 30}" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".6"/>
          <rect x="${x - halb - 8}" y="${oben - 12}" width="${2 * halb + 16}" height="22" rx="10" fill="${farbe}"/><rect x="${x - halb - 8}" y="${unten - 10}" width="${2 * halb + 16}" height="16" rx="8" fill="${farbe}"/>${zahlen}`;
      };
      // Das Baumhaus der Eule am Abend: Bretterwand, rundes Fenster mit Mond, eine Laterne, ein Spielteppich.
      const sterne = [[1340, 120], [1452, 104], [1404, 232], [1470, 190], [1350, 214]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#FFF3C4"/>`).join('');
      svg.append(gruppe(`
        <rect width="1600" height="900" fill="#B08A63"/>
        <g stroke="#9C7750" stroke-width="5">${[200, 400, 600, 800, 1000, 1200, 1400].map((x) => `<path d="M${x} 0 V770"/>`).join('')}</g>
        <circle cx="1400" cy="170" r="122" fill="#6E4C37"/><circle cx="1400" cy="170" r="104" fill="#2F3F66"/>${sterne}
        <circle cx="1420" cy="150" r="34" fill="#FFF3C4"/><circle cx="1436" cy="140" r="30" fill="#2F3F66"/>
        <circle cx="330" cy="150" r="230" fill="#FFD23F" opacity=".22"/><circle cx="330" cy="150" r="120" fill="#FFD23F" opacity=".25"/>
        <path d="M330 0 V70" stroke="#6E4C37" stroke-width="8"/><rect x="290" y="70" width="80" height="110" rx="14" fill="#FFE58A" stroke="#6E4C37" stroke-width="10"/><rect x="278" y="60" width="104" height="18" rx="8" fill="#6E4C37"/><rect x="278" y="172" width="104" height="18" rx="8" fill="#6E4C37"/>
        <rect y="770" width="1600" height="130" fill="#8A6248"/><rect y="770" width="1600" height="12" fill="#000" opacity=".12"/>`));
      this.moebel = {
        teppich: gruppe(`<ellipse cx="800" cy="716" rx="640" ry="176" fill="#000" opacity=".1"/><ellipse cx="800" cy="706" rx="640" ry="176" fill="#C0584F"/><ellipse cx="800" cy="706" rx="590" ry="146" fill="none" stroke="#F3C969" stroke-width="10" stroke-dasharray="4 30" stroke-linecap="round"/>`),
        dosen: gruppe(dose('doseEule', '#E0524A', 1) + dose('doseKind', '#3D8BD3', -1)),
        dosen5: gruppe(dose('dose5Eule', '#E0524A', 1) + dose('dose5Kind', '#3D8BD3', -1)),
        schnur5: gruppe(schnur('kette5')),
        schnur10: gruppe(schnur('kette10')),
        beutel: gruppe(`<g transform="translate(1050 560) scale(1)">${saeckchen(true)}</g>`),
      };
    } else if (kulisse === 'bauecke') {
      // Ein Zimmer mit viel Boden und einem Teppich zum Bauen.
      svg.append(gruppe(`
        <rect width="1600" height="900" fill="${F.wand}"/>
        <rect x="1340" y="36" width="200" height="150" rx="16" fill="${F.himmel}" stroke="#fff" stroke-width="14"/><path d="M1440 36 V186 M1340 111 H1540" stroke="#fff" stroke-width="10"/>
        <rect y="200" width="1600" height="700" fill="${F.boden}"/><rect y="200" width="1600" height="14" fill="#000" opacity=".05"/>`));
      this.moebel = {
        teppich: gruppe(`<path d="M360 232 H1240 Q1270 232 1278 260 L1420 850 Q1428 884 1392 884 H208 Q172 884 180 850 L322 260 Q330 232 360 232 Z" fill="#DCEBD3"/><path d="M372 262 H1228 L1372 852 H228 Z" fill="none" stroke="#fff" stroke-width="8" stroke-dasharray="4 26" stroke-linecap="round" opacity=".8"/>`),
      };
    } else if (kulisse === 'teich') {
      // Im Park: eine Wiese, darauf der Teich. Die zwei Buchten sind die Teller.
      svg.append(gruppe(`
        <rect width="1600" height="900" fill="${F.himmel}"/>
        <circle cx="1180" cy="110" r="64" fill="#FFF3C4"/>
        <path d="M0 330 Q400 230 800 310 T1600 280 V900 H0 Z" fill="${F.wieseDunkel}" opacity=".6"/>
        <path d="M0 370 Q500 310 900 360 T1600 340 V900 H0 Z" fill="${F.wiese}"/>`));
      const [x1, x2] = [PLATZ.reihe.slots[0][0] - 60, PLATZ.reihe.slots[9][0] + 60];
      const schilf = (x, y) => `<g transform="translate(${x} ${y})" stroke="#5DB075" stroke-width="8" stroke-linecap="round"><path d="M0 0 V-70 M16 0 V-96 M32 0 V-56"/><ellipse cx="16" cy="-104" rx="7" ry="20" fill="#8A6248" stroke="none"/></g>`;
      this.moebel = {
        teich: gruppe(`<rect x="246" y="384" width="1108" height="456" rx="150" fill="#E8D5B5"/><rect x="262" y="398" width="1076" height="428" rx="138" fill="#9FD3EA"/>
          <path d="M420 440 q30 -14 60 0 M1080 452 q30 -14 60 0 M760 560 q30 -14 60 0 M1180 790 q30 -14 60 0 M380 800 q30 -14 60 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>
          ${schilf(280, 440)}${schilf(1290, 470)}`),
        teller: gruppe(teller('eule') + teller('kind')),
        zaun: gruppe(`${Array.from({ length: 12 }, (_, i) => `<rect x="${x1 + 10 + i * ((x2 - x1 - 40) / 11)}" y="716" width="20" height="110" rx="8" fill="#F1E2C6" stroke="#D9BE94" stroke-width="3"/>`).join('')}
          <rect x="${x1}" y="730" width="${x2 - x1}" height="18" rx="8" fill="#F8EEDC" stroke="#D9BE94" stroke-width="3"/><rect x="${x1}" y="784" width="${x2 - x1}" height="16" rx="8" fill="#F8EEDC" stroke="#D9BE94" stroke-width="3"/>`),
      };
    } else if (kulisse === 'spielplatz') {
      const baum = (x, y, g) => `<g transform="translate(${x} ${y}) scale(${g})"><rect x="-10" y="0" width="20" height="70" fill="#B98F58"/><circle cy="-30" r="56" fill="${F.wieseDunkel}"/><circle cx="-34" cy="0" r="34" fill="${F.wieseDunkel}"/><circle cx="34" cy="0" r="34" fill="${F.wieseDunkel}"/></g>`;
      svg.append(gruppe(`
        <rect width="1600" height="900" fill="${F.himmel}"/>
        <circle cx="1200" cy="110" r="64" fill="#FFF3C4"/>
        ${baum(180, 270, 1.3)}${baum(1250, 300, 1)}${baum(480, 310, 0.8)}
        <path d="M0 370 Q500 320 900 360 T1600 340 V900 H0 Z" fill="${F.wiese}"/>
        <path d="M0 800 Q800 770 1600 800 V900 H0 Z" fill="${F.decke}"/>`));
      const [x1, x2] = [PLATZ.reihe.slots[0][0] - 60, PLATZ.reihe.slots[9][0] + 60];
      this.moebel = {
        bank: gruppe(`<rect x="${x1 + 30}" y="742" width="22" height="70" fill="#A87C48"/><rect x="${x2 - 52}" y="742" width="22" height="70" fill="#A87C48"/><rect x="792" y="742" width="22" height="70" fill="#A87C48"/>
          <rect x="${x1}" y="726" width="${x2 - x1}" height="26" rx="10" fill="#C99A5B"/><rect x="${x1}" y="600" width="${x2 - x1}" height="22" rx="10" fill="#C99A5B" opacity=".55"/>`),
        zaun: gruppe(`${Array.from({ length: 12 }, (_, i) => `<rect x="${x1 + 10 + i * ((x2 - x1 - 40) / 11)}" y="716" width="20" height="110" rx="8" fill="#F1E2C6" stroke="#D9BE94" stroke-width="3"/>`).join('')}
          <rect x="${x1}" y="730" width="${x2 - x1}" height="18" rx="8" fill="#F8EEDC" stroke="#D9BE94" stroke-width="3"/><rect x="${x1}" y="784" width="${x2 - x1}" height="16" rx="8" fill="#F8EEDC" stroke="#D9BE94" stroke-width="3"/>`),
      };
    } else if (kulisse === 'welt') {
      // Neue Welt (Paket 1b): Die Kulisse kommt aus js/kulissen.js (zeigeKulisse), die Plätze von den Bausteinen.
      this.moebel = {};
    } else {
      svg.append(gruppe(`
        <rect width="1600" height="900" fill="${F.himmel}"/>
        <circle cx="1180" cy="110" r="64" fill="#FFF3C4"/>
        <path d="M0 330 Q400 230 800 310 T1600 280 V900 H0 Z" fill="${F.wieseDunkel}" opacity=".6"/>
        <path d="M0 370 Q500 310 900 360 T1600 340 V900 H0 Z" fill="${F.wiese}"/>
        <path d="M330 360 H1270 L1400 880 H200 Z" fill="${F.decke}"/>
        <g stroke="${F.deckeStreifen}" stroke-width="22" opacity=".9"><path d="M560 360 L480 880"/><path d="M800 360 V880"/><path d="M1040 360 L1120 880"/><path d="M290 540 H1310"/></g>`));
      neuerBesucher(); // am Picknick hinter Korb und Tellern: auf dem Hügel hinter der Decke
      this.moebel = {
        schrank: gruppe(`<ellipse cx="800" cy="492" rx="330" ry="118" fill="#000" opacity=".08"/>
          <ellipse cx="800" cy="480" rx="330" ry="118" fill="#B98F58"/><ellipse cx="800" cy="476" rx="306" ry="100" fill="#D9B27C"/>`),
        teller: gruppe(teller('eule') + teller('kind')),
        // Zu dritt: Der Gast sitzt hinter seinem Teller in der Mitte.
        dritt: gruppe(`<g class="gastfigur"></g>${kleinerTeller('eule3')}${kleinerTeller('gast')}${kleinerTeller('kind3')}`),
      };
    }
    this.grundMoebel = { tisch: ['platte', 'schrank', 'teller'], spielplatz: [], wuerfelspiel: ['platte'], perlen: ['platte'], bauecke: ['teppich'], teich: [], baumhaus: ['teppich'], welt: [] }[kulisse] ?? ['schrank', 'teller'];
    this.hinten = gruppe('', 'kulisse');
    this.gaesteBild = gruppe('', 'gaeste');
    svg.prepend(this.hinten);
    svg.append(...Object.values(this.moebel), this.gaesteBild);
    if (!this.besucher) neuerBesucher();
    this.setzeGast(this.gastId);
    this.zeigeMoebel();
    this.eulenbild = gruppe(`<g transform="translate(10 520) scale(1.45)">${figur('eule')}</g>`, 'eulenbild');
    this.kindbild = gruppe('', 'kindbild');
    this.figurWahl = { figurId, zweite, tuch };
    this.bahn = gruppe('', 'bahn');
    this.dinge = gruppe('', 'dinge');
    this.dingbilder = gruppe('', 'dingbilder');
    this.decken = gruppe('', 'decken');
    this.blasen = gruppe('', 'blasen');
    this.loesung = gruppe('', 'loesung');
    this.antworten = gruppe('', 'antworten');
    // Der Weiter-Knopf: oben in der Mitte, am Platz der Daumen und im selben Stil. Beide kommen nie zugleich.
    this.fertig = gruppe(`<circle class="ruf" cx="800" cy="136" r="112" fill="${F.leuchten}" opacity="0"/><g class="pfeil">${weiterknopf(800, 136, 92)}</g>`, 'fertig knopf');
    this.beiFertigBereit = () => {};
    this.fertig.style.display = 'none';
    this.karte = gruppe(kartenzeichen(56, 50, 104), 'knopf');
    svg.append(this.loesung, this.eulenbild, this.kindbild, this.dingbilder, this.bahn, this.dinge, this.decken, this.blasen, this.antworten, this.fertig, this.karte);
    this.dran(false);

    svg.addEventListener('pointerdown', (ev) => {
      if (!ev.isPrimary) return; // nur der erste Finger zählt (UX 2)
      this.beiTipp();
    });
    this.eulenbild.addEventListener('pointerdown', (ev) => ev.isPrimary && !this.eule.spricht && this.beiEule());
    this.karte.addEventListener('pointerdown', (ev) => ev.isPrimary && this.beiKarte());
  }

  warte(ms) {
    return this.eule.warte(ms);
  }

  // ---------- Neue Welt (docs/umsetzung.md 5.6, Paket 1b)

  // Die Kulisse eines Platzes als Bild hinter allem (js/kulissen.js). Sie bleibt über alle Schritte stehen.
  zeigeKulisse(bild) {
    this.hinten.innerHTML = bild;
  }

  // Ein Platz für Dinge, den eine Kulisse oder ein Baustein festlegt: { mitte, slots, g }. Ein Platz, den
  // das Kind antippen soll, zeichnet der Baustein mit class="teller" und einem Schein (data-platz).
  richtePlatz(name, platz) {
    PLATZ[name] = platz;
  }

  // Die Gäste an ihrem festen Platz: [{ id, x, y, g }] (linke obere Ecke der Figur im Raster 200 × 240).
  setzeGaeste(liste) {
    this.gaesteBild.innerHTML = liste.map(({ id, x, y, g = 0.7 }) => `<g class="gastplatz" data-gast="${id}"><circle class="schein" cx="${x + 100 * g}" cy="${y + 130 * g}" r="${125 * g}" fill="${F.leuchten}" opacity="0"/><g transform="translate(${x} ${y}) scale(${g})">${figur(id)}</g></g>`).join('');
  }

  gastBild(id) {
    return this.gaesteBild.querySelector(`[data-gast="${id}"]`);
  }

  // Karten, Daumen und Schild der letzten Frage weg; die Szene bleibt stehen.
  raeumeAntworten() {
    this.antworten.innerHTML = '';
    this.loesung.innerHTML = '';
    this.blasen.innerHTML = '';
    this.gewaehlt = null;
  }

  // Der Gast dieser Sitzung und was er dabeihat (ein Ding aus bilder.js oder nichts).
  setzeGast(id, mitbringsel = null) {
    this.gastId = id;
    const dabei = (x, y, r) => (mitbringsel ? `<g transform="translate(${x} ${y})">${dingBild(mitbringsel, r)}</g>` : '');
    const [x, y, g] = this.besuchOrt;
    this.besucher.innerHTML = `<g transform="translate(${x} ${y}) scale(${g})">${figur(id)}</g>${dabei(x + 236 * g, y + 184 * g, 52 * g)}`;
    const amTeller = this.moebel.dritt?.querySelector('.gastfigur');
    if (amTeller) amTeller.innerHTML = `<g transform="translate(735 524) scale(.65)">${figur(id)}</g>${dabei(900, 640, 34)}`;
  }

  // Der Besuch winkt (an) oder ist nicht zu sehen.
  zeigeBesuch(an = true) {
    this.besucher.style.display = an ? '' : 'none';
  }

  // Das Bild zum Abschluss der Geschichte: Am Picknick sitzen alle drei vor ihren Keksen, sonst winkt der Gast.
  zeigeAbschluss() {
    if (!this.moebel.dritt) return this.zeigeBesuch(true);
    this.zeigeMoebel(['dritt']);
    for (const platz of ['eule3', 'gast', 'kind3']) this.lege(platz, 2, { art: 'keks' });
  }

  // Alle drei essen ihre Kekse (Picknick): Jeder hebt einen Keks an den Mund und beißt dreimal ab,
  // bis er weg ist; dabei knuspert es und Krümel fallen. Die drei essen gleichzeitig, leicht versetzt.
  async esseKekse() {
    const mund = { eule3: MUND.eule, gast: MUND.gast, kind3: MUND.kind };
    const isst = async (platz, versatz) => {
      await this.warte(versatz);
      for (const k of this.auf(platz).reverse()) await this.beisse(k, mund[platz]);
    };
    await Promise.all(Object.keys(mund).map((platz, i) => isst(platz, i * 380)));
    await this.warte(300);
  }

  // Ein Keks wandert an den Mund und wird in drei Bissen kleiner, der vierte isst den Rest. Die Bisse
  // sind Löcher in einer Maske.
  async beisse(k, [x, y]) {
    const nr = (this.bissNr = (this.bissNr ?? 0) + 1);
    const maske = document.createElementNS(NS, 'mask');
    maske.id = `biss-${nr}`;
    maske.setAttribute('maskUnits', 'userSpaceOnUse');
    maske.setAttribute('x', -2 * R);
    maske.setAttribute('y', -2 * R);
    maske.setAttribute('width', 4 * R);
    maske.setAttribute('height', 4 * R);
    maske.innerHTML = `<rect x="${-2 * R}" y="${-2 * R}" width="${4 * R}" height="${4 * R}" fill="#fff"/>`;
    k.el.append(maske);
    k.el.setAttribute('mask', `url(#biss-${nr})`);
    k.platz = null;
    this.dinge.append(k.el);
    k.el.style.transition = `transform ${450 * this.eule.tempo}ms ease-in-out`;
    k.el.style.transform = `translate(${x}px, ${y + R * 0.9}px) scale(0.8)`;
    await this.warte(560);
    for (let biss = 0; biss < 3; biss += 1) {
      // Jeder Biss: ein Bogen aus fünf Löchern quer über den oberen Rand, jedes Mal tiefer.
      const tiefe = -R * 1.0 + biss * R * 0.55;
      maske.insertAdjacentHTML('beforeend', [-0.84, -0.42, 0, 0.42, 0.84].map((dx) => `<circle cx="${dx * R}" cy="${tiefe + Math.abs(dx) * R * 0.2}" r="${R * 0.42}" fill="#000"/>`).join(''));
      k.el.style.transform = `translate(${x}px, ${y + R * 0.9}px) scale(0.8) translateY(-6px)`;
      this.eule.ton('biss');
      this.kruemel(x, y + R * 0.6);
      await this.warte(140);
      k.el.style.transform = `translate(${x}px, ${y + R * 0.9}px) scale(0.8)`;
      await this.warte(480);
    }
    // Der letzte Bissen: der Rest ist auf einmal weg.
    this.eule.ton('biss');
    this.kruemel(x, y + R * 0.6);
    k.el.remove();
    await this.warte(300);
    this.kekse = this.kekse.filter((x) => x !== k);
  }

  // Ein paar Krümel fallen nach unten und verschwinden.
  kruemel(x, y) {
    for (let i = 0; i < 4; i += 1) {
      const el = gruppe(`<circle r="${4 + Math.random() * 4}" fill="${F.keks}"/>`, 'kruemel');
      el.setAttribute('pointer-events', 'none');
      el.style.transform = `translate(${x + (Math.random() - 0.5) * 40}px, ${y}px)`;
      this.dinge.append(el);
      el.getBoundingClientRect();
      el.style.transition = `transform ${600 * this.eule.tempo}ms ease-in, opacity ${600 * this.eule.tempo}ms ease-in`;
      el.style.transform = `translate(${x + (Math.random() - 0.5) * 90}px, ${y + 80 + Math.random() * 50}px)`;
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 700 * this.eule.tempo);
    }
  }

  // Welche Möbel zu sehen sind: 'platte' (Tischplatte), 'schrank' (Vorrat; beim
  // Picknick der Korb), 'platter' (Kuchenplatte), 'teller' (die zwei Zehnerfelder).
  // Ohne Angabe die üblichen des Orts.
  zeigeMoebel(liste = this.grundMoebel) {
    for (const [name, el] of Object.entries(this.moebel)) el.style.display = liste.includes(name) ? '' : 'none';
  }

  // ---------- Dinge zum Zählen (Kekse, Teller, Becher ...)

  auf(platz) {
    return this.kekse.filter((k) => k.platz === platz).sort((a, b) => a.slot - b.slot);
  }

  freierSlot(platz) {
    const belegt = new Set(this.auf(platz).map((k) => k.slot));
    return PLATZ[platz].slots.findIndex((_, i) => !belegt.has(i));
  }

  setze(k, x, y, extra = '') {
    const g = PLATZ[k.platz]?.g; // auf den kleinen Tellern sind auch die Dinge kleiner
    k.el.style.transform = `translate(${x}px, ${y}px) ${g ? `scale(${g})` : ''} ${extra}`;
  }

  // slots: bestimmte Plätze statt der Reihe nach (etwa auseinandergeschoben).
  lege(platz, n = 1, { wackel = 0, zufall = Math.random, slots = null, art = this.art } = {}) {
    art = this.artTausch[art] ?? art;
    const neu = [];
    for (let i = 0; i < n; i += 1) {
      const slot = slots ? slots[i] : this.freierSlot(platz);
      const el = gruppe(`<circle class="schein" r="${R * 1.3}" fill="${F.leuchten}" opacity="0"/>${dingBild(art, R)}<circle class="marke" r="${R * 0.5}" fill="${art === 'keks' ? F.papier : F.fertig}" opacity="0"/><circle r="${R + 6}" fill="transparent"/>`, 'keks');
      const k = { el, platz, slot, art, markiert: false, dx: (zufall() - 0.5) * wackel, dy: (zufall() - 0.5) * wackel };
      const [x, y] = PLATZ[platz].slots[slot];
      el.style.transition = 'none';
      this.setze(k, x + k.dx, y + k.dy);
      this.dinge.append(el);
      this.kekse.push(k);
      neu.push(k);
    }
    return neu;
  }

  async bewege(k, platz, dauer = 380) {
    const slot = this.freierSlot(platz);
    if (slot < 0) return;
    k.platz = platz;
    k.slot = slot;
    k.dx = 0;
    k.dy = 0;
    this.dinge.append(k.el); // nach oben holen
    k.el.style.transition = `transform ${dauer * this.eule.tempo}ms ease-out, opacity 300ms`;
    const [x, y] = PLATZ[platz].slots[slot];
    this.setze(k, x, y);
    await this.warte(dauer);
  }

  // Ein Ding rutscht an seinen eigenen Platz zurück (nach einem Ziehen ins Leere).
  zurueck(k) {
    if (!k.platz) return;
    k.el.style.transition = `transform ${200 * this.eule.tempo}ms ease-out, opacity 300ms`;
    const [x, y] = PLATZ[k.platz].slots[k.slot];
    this.setze(k, x + k.dx, y + k.dy);
  }

  // Ziehen als zweiter Weg (UX 2): Bleibt der Finger nach dem Tipp unten und bewegt sich, folgt
  // das Ding dem Finger. Beim Loslassen meldet beiAblage den Platz darunter (oder null).
  // Das Tippen bleibt, wie es ist; wer nicht zieht, merkt keinen Unterschied.
  // Gibt eine Funktion zurück, die das Ziehen wieder abschaltet.
  ziehbar(k, plaetze, beiAblage) {
    const punkt = (ev) => new DOMPoint(ev.clientX, ev.clientY).matrixTransform(this.svg.getScreenCTM().inverse());
    let los = () => {};
    const unten = (ev) => {
      if (!ev.isPrimary || (this.eule.spricht && !this.eulenTipp)) return;
      los();
      const start = [ev.clientX, ev.clientY];
      let zieht = false;
      const bewegt = (e) => {
        if (!e.isPrimary) return;
        if (!zieht && Math.hypot(e.clientX - start[0], e.clientY - start[1]) < 10) return;
        if (!zieht) {
          zieht = true;
          this.dinge.append(k.el);
          k.el.style.transition = 'none';
        }
        const p = punkt(e);
        this.setze(k, p.x, p.y);
      };
      const hoch = (e) => {
        if (e.type !== 'pointercancel' && !e.isPrimary) return;
        los();
        if (!zieht) return;
        // Ein verwackelter Tipp (kaum Weg) ist kein Ziehen: Das Ding bleibt, wo der Tipp es hingebracht hat.
        const kurz = Math.hypot(e.clientX - start[0], e.clientY - start[1]) < 40;
        const p = e.type === 'pointercancel' || kurz ? null : punkt(e);
        beiAblage(p ? platzBei(p.x, p.y, plaetze) : null);
        this.merkeTat(k.el);
      };
      los = () => {
        window.removeEventListener('pointermove', bewegt);
        window.removeEventListener('pointerup', hoch);
        window.removeEventListener('pointercancel', hoch);
        los = () => {};
      };
      window.addEventListener('pointermove', bewegt);
      window.addEventListener('pointerup', hoch);
      window.addEventListener('pointercancel', hoch);
    };
    k.el.addEventListener('pointerdown', unten);
    return () => {
      los();
      k.el.removeEventListener('pointerdown', unten);
    };
  }

  // Ein Bild auf der Bühne (stelle) tippen oder ziehen. Tipp: melde(null). Zug, den zug.ab annimmt:
  // melde({ dx, dy, x, y }) mit dem Weg und dem Punkt des Loslassens. Sonst rutscht das Bild zurück.
  zieheBild(el, zug, melde) {
    const punkt = (ev) => new DOMPoint(ev.clientX, ev.clientY).matrixTransform(this.svg.getScreenCTM().inverse());
    el.addEventListener('pointerdown', (ev) => {
      if (!ev.isPrimary || !this.wartend || (this.eule.spricht && !this.eulenTipp)) return;
      const start = punkt(ev);
      const weg = (e) => {
        const p = punkt(e);
        return { dx: p.x - start.x, dy: zug.achse === 'x' ? 0 : p.y - start.y, x: p.x, y: p.y };
      };
      let zieht = false;
      const bewegt = (e) => {
        if (!e.isPrimary) return;
        const w = weg(e);
        if (!zieht && Math.hypot(e.clientX - ev.clientX, e.clientY - ev.clientY) < 10) return;
        zieht = true;
        el.setAttribute('transform', `translate(${w.dx} ${w.dy})`);
      };
      const hoch = (e) => {
        if (e.type !== 'pointercancel' && !e.isPrimary) return;
        window.removeEventListener('pointermove', bewegt);
        window.removeEventListener('pointerup', hoch);
        window.removeEventListener('pointercancel', hoch);
        if (!el.isConnected || !this.wartend) return;
        const w = weg(e);
        const weit = zieht && e.type !== 'pointercancel' && Math.hypot(e.clientX - ev.clientX, e.clientY - ev.clientY) >= 40;
        if (zieht && !(weit && zug.ab(w))) {
          el.removeAttribute('transform');
          if (weit || e.type === 'pointercancel') return; // daneben abgelegt: zurück, weiter warten
        }
        this.eule.ton('tipp');
        melde(weit && zieht ? w : null);
        this.merkeTat(el);
      };
      window.addEventListener('pointermove', bewegt);
      window.addEventListener('pointerup', hoch);
      window.addEventListener('pointercancel', hoch);
    });
  }

  // Legt ein gezogenes Ding auf dem Platz ab, wenn dort frei ist; sonst rutscht es zurück.
  legeAb(k, platz) {
    if (platz && platz !== k.platz && this.freierSlot(platz) >= 0) this.bewege(k, platz, 200);
    else this.zurueck(k);
  }

  // Schiebt die Kekse eines Platzes auf andere Plätze desselben Tellers.
  async ordne(platz, slots, dauer = 700) {
    this.auf(platz).forEach((k, i) => {
      k.slot = slots[i];
      k.el.style.transition = `transform ${dauer * this.eule.tempo}ms ease-in-out`;
      this.setze(k, ...PLATZ[platz].slots[k.slot]);
    });
    await this.warte(dauer);
  }

  async gib(von, nach, n) {
    for (let i = 0; i < n; i += 1) {
      const k = this.auf(von).at(-1);
      if (!k) return;
      await this.bewege(k, nach);
    }
  }

  // Die Eule isst n Kekse von einem Platz. Mit ziel verschwinden die Dinge woandershin (Vögel fliegen weg).
  async iss(platz, n, ziel = SCHNABEL) {
    for (let i = 0; i < n; i += 1) {
      const k = this.auf(platz).at(-1);
      if (!k) return;
      k.platz = null;
      this.dinge.append(k.el);
      k.el.style.transition = `transform ${500 * this.eule.tempo}ms ease-in, opacity ${500 * this.eule.tempo}ms`;
      this.setze(k, ziel[0], ziel[1], 'scale(0.2)');
      k.el.style.opacity = '0';
      await this.warte(520);
      k.el.remove();
      this.kekse = this.kekse.filter((x) => x !== k);
    }
  }

  leuchte(k, an = true) {
    k.el.querySelector('.schein').setAttribute('opacity', an ? '.8' : '0');
    k.el.classList.toggle('pulsiert', an);
  }

  leuchteAlle(platz, an = true) {
    for (const k of this.auf(platz)) this.leuchte(k, an);
  }

  leuchtePlatz(platz, an = true) {
    const s = this.svg.querySelector(`.schein[data-platz="${platz}"]`);
    if (!s) return;
    s.setAttribute('opacity', an ? '.75' : '0');
    s.classList.toggle('pulsiert', an);
  }

  markiere(k, an = true) {
    k.markiert = an;
    k.el.querySelector('.marke').setAttribute('opacity', an ? '.85' : '0');
  }

  // Die Eule zählt sichtbar: Jeder Keks leuchtet zu seinem Zahlwort (E18).
  async zaehle(platz, { ab = 0, folge = null } = {}) {
    const liste = this.auf(platz);
    for (let i = 0; i < liste.length; i += 1) {
      this.leuchte(liste[i], true);
      await this.eule.sag(zahl(folge ? folge[i] : ab + i + 1));
      this.leuchte(liste[i], false);
    }
  }

  // Serviette über einem Teller.
  // schild: Punktbild auf dem Versteck, das sagt, wie viele darunter sind.
  decke(platz, an = true, { schild = null } = {}) {
    this.decken.querySelector(`[data-platz="${platz}"]`)?.remove();
    if (!an) return;
    const [x, y] = PLATZ[platz].mitte;
    this.decken.append(gruppe(`
      <rect class="pulsiert" x="${x - 268}" y="${y - 126}" width="536" height="252" rx="56" fill="${F.leuchten}" opacity=".7"/>
      <path d="M${x - 252} ${y + 96} Q${x - 262} ${y - 116} ${x} ${y - 112} Q${x + 262} ${y - 116} ${x + 252} ${y + 96} Q${x + 120} ${y + 124} ${x} ${y + 110} Q${x - 120} ${y + 124} ${x - 252} ${y + 96} Z" fill="#F7F3EA" stroke="#D9D2C3" stroke-width="4"/>
      <path d="M${x - 120} ${y - 80} Q${x - 100} ${y} ${x - 140} ${y + 70} M${x + 100} ${y - 86} Q${x + 88} ${y} ${x + 128} ${y + 70}" fill="none" stroke="#D9D2C3" stroke-width="4" stroke-linecap="round"/>`));
    if (schild != null) this.decken.lastChild.append(gruppe(punktkarte(x - 65, y - 70, schild, 130)));
    this.decken.lastChild.dataset.platz = platz;
  }

  // Sprechblase mit einem Punktbild über der Eule oder dem Kind: zeigt eine Zahl, die jemand behauptet
  // oder gewürfelt hat. So muss die Eule sie nicht in einen langen Satz packen, und sie bleibt stehen.
  blase(n, wer = 'eule') {
    if (wer === 'eule' && this.loesung.innerHTML) return; // dort steht schon die Lösung
    const x = wer === 'eule' ? 150 : 1445;
    this.blasen.innerHTML = `<g class="blase" data-wer="${wer}">${punktkarte(x - 70, 356, n, 140)}<path d="M${x - 18} 494 L${x} 524 L${x + 18} 494 Z" fill="${F.papier}"/></g>`;
  }

  // Die Lösung auf einem Holzschild, das die Eule hochhält: die richtige Karte, der richtige
  // Daumen oder die Anzahl. Es bleibt stehen, während die Eule die Lösung zeigt.
  zeigeLoesung(q) {
    const x = 150;
    const y = 318; // obere Kante der Karte
    const g = 150;
    // Auf dem Schild: eins bis sechs als Würfel, die Null und alles darüber als Ziffer.
    const zahl = (n) => punktkarte(x - g / 2, y, n, g);
    let bild = '';
    if (q.form === 'A3' && q.karten && !q.waehle && q.karten[q.richtig].punkte != null) {
      bild = zahl(q.karten[q.richtig].punkte);
    } else if (q.form === 'A3' && q.karten && !q.waehle) {
      bild = `<g transform="translate(0 ${y - 40})">${this.kartenbild({ ...q.karten[q.richtig], gross: false }, x - g / 2, g, nurZiffern(q.karten))}</g>`;
    } else if (q.form === 'JN') {
      bild = `<rect x="${x - g / 2}" y="${y}" width="${g}" height="${g}" rx="${g * 0.2}" fill="${F.papier}"/>${daumen(x, y + g / 2, 54, q.richtig ? {} : { runter: true, farbe: '#5B6170' })}`;
    } else if (q.form === 'H') {
      const n = q.loesung !== undefined ? q.loesung : q.soll?.(this);
      if (typeof n === 'number' && n >= 0 && n <= 20) bild = zahl(n);
    }
    if (!bild) return false;
    if (this.blasen.querySelector('[data-wer="eule"]')) this.blasen.innerHTML = '';
    const r = 22; // Breite des Holzrahmens
    this.loesung.innerHTML = `<g class="schild"><g transform="rotate(-4 ${x} ${y + g})">
      <rect x="${x - 11}" y="${y + g}" width="22" height="330" rx="9" fill="#A9794B" stroke="#8A6248" stroke-width="4"/>
      <rect x="${x - g / 2 - r}" y="${y - r + 8}" width="${g + 2 * r}" height="${g + 2 * r}" rx="38" fill="#000" opacity=".12"/>
      <rect x="${x - g / 2 - r}" y="${y - r}" width="${g + 2 * r}" height="${g + 2 * r}" rx="38" fill="#C9955C" stroke="#8A6248" stroke-width="5"/>
      <path d="M${x - g / 2 - 4} ${y - 10} h60 M${x + 20} ${y + g + 11} h50" stroke="#B07F4A" stroke-width="5" stroke-linecap="round"/>
      ${bild}
      <rect x="${x - g / 2}" y="${y}" width="${g}" height="${g}" rx="${g * 0.2}" fill="none" stroke="${F.fertig}" stroke-width="7"/>
    </g></g>`;
    return true;
  }

  // Die Eule nickt (richtig) oder schaut nach links und rechts (noch nicht richtig).
  eulenkopf(art) {
    const el = this.eulenbild;
    el.classList.remove('nickt', 'schaut');
    el.getBoundingClientRect(); // damit dieselbe Bewegung zweimal hintereinander neu beginnt
    el.classList.add(art);
    clearTimeout(this.kopfUhr);
    this.kopfUhr = setTimeout(() => el.classList.remove(art), 1400);
  }

  leere() {
    for (const k of this.kekse) k.el.remove();
    this.kekse = [];
    this.decken.innerHTML = '';
    this.blasen.innerHTML = '';
    this.loesung.innerHTML = '';
    this.dingbilder.innerHTML = '';
    this.bahn.innerHTML = '';
    this.steine = {};
    this.antworten.innerHTML = '';
    this.gewaehlt = null;
    this.fertig.style.display = 'none';
    this.art = this.grundArt;
    this.artTausch = {};
    this.tipp = null;
    this.zeigeMoebel();
    for (const s of this.svg.querySelectorAll('.schein[data-platz]')) {
      s.setAttribute('opacity', '0');
      s.classList.remove('pulsiert');
    }
  }

  // ---------- Zeichen

  // „Du bist dran“: Der Boden unter der eigenen Figur leuchtet.
  dran(an) {
    const { figurId, zweite, tuch } = this.figurWahl;
    this.kindbild.innerHTML = `<g transform="translate(1300 520) scale(1.45)" class="${an ? 'hebt' : ''}">${figur(figurId, { zweite, tuch, dran: an })}</g>`;
    if (an) this.eule.ton('dran');
  }

  // ---------- Eingaben. Jede wartet auf das Kind und kann abgebrochen werden.

  warteAuf(einrichten) {
    return new Promise((fertig, abbruch) => {
      const aufraeumen = [];
      const hoere = (el, fn) => {
        const h = (ev) => {
          if (!ev.isPrimary) return;
          // Solange die Eule eine Ansage spricht, zählt kein Tippen. Nur die Eule selbst darf dann tippen.
          if (this.eule.spricht && !this.eulenTipp) return;
          this.eule.ton('tipp');
          fn(ev);
          this.merkeTat(el);
        };
        el.addEventListener('pointerdown', h);
        aufraeumen.push(() => el.removeEventListener('pointerdown', h));
      };
      const ende = (wert) => {
        this.weiterRuft(false);
        aufraeumen.forEach((f) => f());
        this.wartend = null;
        this.hilfe = null;
        fertig(wert);
      };
      this.wartend = {
        abbrechen: () => {
          this.weiterRuft(false);
          aufraeumen.forEach((f) => f());
          this.wartend = null;
          this.hilfe = null;
          abbruch(new Abbruch());
        },
      };
      einrichten(hoere, ende);
    });
  }

  abbrechen() {
    this.wartend?.abbrechen();
  }

  // Der Weiter-Knopf meldet sich: Hat das Kind etwas getan und hält dann kurz inne,
  // pulsiert er und der Pfeil stupst nach rechts. So findet das Kind von selbst zum Fertig-Zeichen.
  merkeTat(el) {
    clearTimeout(this.reifUhr);
    if (this.fertig.style.display === 'none' || el === this.fertig) return;
    this.weiterRuft(false);
    this.reifUhr = setTimeout(() => {
      if (!this.wartend || this.fertig.style.display === 'none') return;
      this.weiterRuft(true);
      this.beiFertigBereit();
    }, Math.max(2500 * this.eule.tempo, 60));
  }

  // Die Eule tippt für das Kind auf Weiter.
  tippeWeiter() {
    this.eulenTipp = true;
    this.fertig.dispatchEvent(new PointerEvent('pointerdown', { isPrimary: true, bubbles: true }));
    this.eulenTipp = false;
  }

  weiterRuft(an) {
    if (!an) clearTimeout(this.reifUhr);
    this.reif = an;
    this.fertig.classList.toggle('ruft', an);
  }

  // Auswahl aus drei (oder zwei) Karten, immer oben in der Mitte (UX 3).
  // weg: eine Karte, die beim zweiten Versuch schon zurückgetreten ist.
  async waehleKarte(karten, weg = null) {
    const g = karten.some((k) => k.gross) ? 270 : 190; // Bilder mit Einzelheiten brauchen Platz
    const abstand = 60;
    const breite = karten.length * g + (karten.length - 1) * abstand;
    this.antworten.innerHTML = '';
    const els = karten.map((karte, i) => {
      const x = 800 - breite / 2 + i * (g + abstand);
      const el = gruppe(this.kartenbild(karte, x, g, nurZiffern(karten)), 'karte knopf');
      this.antworten.append(el);
      if (i === weg) {
        el.setAttribute('opacity', '.2');
        el.setAttribute('pointer-events', 'none');
      }
      return el;
    });
    const i = await this.warteAuf((hoere, ende) => {
      els.forEach((el, j) => j !== weg && hoere(el, () => ende(j)));
      // Hilfe: Eine falsche Karte tritt zurück, es bleiben zwei.
      this.hilfe = async (richtig) => {
        const fort = els.find((el, j) => j !== richtig && j !== weg);
        fort?.setAttribute('opacity', '.2');
        fort?.setAttribute('pointer-events', 'none');
      };
    });
    this.gewaehlt = els[i];
    this.zeigeWahl(els[i]);
    return i;
  }

  // Mehr als sechs zeigt punktkarte als Ziffer; reihe: Punkte in einer Reihe statt als Würfelbild.
  // ziffer: In diesem Kartensatz ist eine Zahl über sechs, dann zeigen alle Karten Ziffern.
  kartenbild(karte, x, g, ziffer = false) {
    if (karte.punkte != null) return punktkarte(x, 40, karte.punkte, g, karte.reihe, ziffer);
    if (karte.paar) return paarkarte(x, 40, karte.paar, g, ziffer);
    return bildkarte(x, 40, karte.bild, g);
  }

  zeigeWahl(el) {
    const r = el.querySelector('.rahmen');
    if (r) {
      r.setAttribute('stroke', F.leuchten);
      r.setAttribute('stroke-opacity', '1');
      r.setAttribute('stroke-width', '12');
    }
  }

  // Die richtige Karte hervorheben (beim Vormachen und nach einem Fehler).
  // Eine falsch gewählte Karte tritt dabei zurück, ohne Rot und ohne Kreuz.
  zeigeKarte(i) {
    const el = this.antworten.children[i];
    if (!el) return;
    if (this.gewaehlt && this.gewaehlt !== el) {
      const r = this.gewaehlt.querySelector('.rahmen');
      r.setAttribute('stroke', F.tinte);
      r.setAttribute('stroke-opacity', '.15');
      r.setAttribute('stroke-width', '3');
      this.gewaehlt.setAttribute('opacity', '.35');
    }
    this.zeigeWahl(el);
  }

  // Karten zeigen, ohne auf eine Antwort zu warten (Vormachen).
  // mitte: Wo die Karten stehen. Eine Karte, die nur etwas zeigt, rückt nach links, wenn oben in der
  // Mitte der Weiter-Knopf gebraucht wird (Hüpfkästchen).
  zeigeKarten(karten, { mitte = 800 } = {}) {
    const g = karten.some((k) => k.gross) ? 270 : 190; // Bilder mit Einzelheiten brauchen Platz
    const abstand = 60;
    const breite = karten.length * g + (karten.length - 1) * abstand;
    this.antworten.innerHTML = '';
    karten.forEach((karte, i) => {
      const x = mitte - breite / 2 + i * (g + abstand);
      this.antworten.append(gruppe(this.kartenbild(karte, x, g), 'karte'));
    });
  }

  // Zeigt beim ersten Mal, wo man antwortet: Karten oder Daumen pulsieren kurz (UX 12).
  zeigeAntworten(dauer = 3600) {
    const els = [...this.antworten.children];
    els.forEach((el) => el.classList.add('pulsiert'));
    setTimeout(() => els.forEach((el) => el.classList.remove('pulsiert')), dauer);
  }

  // Ja oder Nein: Daumen hoch und Daumen runter (UX 4).
  async jaNein() {
    this.antworten.innerHTML = '';
    const ja = gruppe(daumen(680, 136, 92), 'knopf');
    const nein = gruppe(daumen(920, 136, 92, { runter: true, farbe: '#5B6170' }), 'knopf');
    this.antworten.append(ja, nein);
    const antwort = await this.warteAuf((hoere, ende) => {
      hoere(ja, () => ende(true));
      hoere(nein, () => ende(false));
      this.hilfe = async () => [ja, nein].forEach((el) => el.classList.add('pulsiert'));
    });
    [ja, nein].forEach((el) => el.classList.remove('pulsiert'));
    (antwort ? nein : ja).setAttribute('opacity', '.25');
    return antwort;
  }

  // Auswahl aus zwei Seiten: Das Kind tippt auf einen der beiden Teller.
  async waehlePlatz() {
    const plaetze = ['eule', 'kind'];
    plaetze.forEach((p) => this.leuchtePlatz(p, true));
    const wahl = await this.warteAuf((hoere, ende) => {
      for (const p of plaetze) {
        hoere(this.svg.querySelector(`.teller[data-platz="${p}"]`), () => ende(p));
        for (const k of this.auf(p)) hoere(k.el, () => ende(p));
      }
    });
    plaetze.forEach((p) => this.leuchtePlatz(p, false));
    return wahl;
  }

  // Handlung: Ein Tipp auf einen Keks bringt ihn an den anderen Platz, noch ein
  // Tipp bringt ihn zurück. Fertig ist, wenn das Kind auf den Daumen tippt.
  async schiebe(a, b) {
    this.fertig.style.display = '';
    let bewegt = false;
    const aus = [];
    await this.warteAuf((hoere, ende) => {
      for (const k of this.kekse) {
        hoere(k.el, () => {
          if (k.platz !== a && k.platz !== b) return;
          bewegt = true;
          this.bewege(k, k.platz === a ? b : a, 260);
        });
        // Ziehen: Der Tipp hat das Ding schon hinübergeschickt. Wer es dann zieht, legt es dort ab, wo er loslässt.
        aus.push(this.ziehbar(k, [a, b], (platz) => (k.platz === a || k.platz === b) && this.legeAb(k, platz)));
      }
      hoere(this.fertig, () => ende());
      // Hilfe: Die Eule legt einen dazu oder nimmt einen weg, je nachdem, wie viele es werden sollen.
      this.hilfe = async (soll) => {
        const [von, nach] = soll != null && this.auf(b).length > soll ? [b, a] : [a, b];
        const k = this.auf(von).at(-1);
        if (!k) return;
        bewegt = true;
        await this.bewege(k, nach);
      };
    }).finally(() => aus.forEach((f) => f()));
    this.fertig.style.display = 'none';
    await this.warte(300);
    return bewegt;
  }

  // Handlung mit zwei Zielen (UX 2): Der erste Tipp hebt einen Keks an, der
  // zweite Tipp auf einen Teller legt ihn ab. Ein Tipp auf einen Keks, der schon
  // auf einem Teller liegt, bringt ihn zurück.
  async verteile(von, ziele) {
    this.fertig.style.display = '';
    let oben = null;
    const lege = (platz) => {
      this.leuchte(oben, false);
      this.bewege(oben, platz, 260);
      oben = null;
    };
    const aus = [];
    await this.warteAuf((hoere, ende) => {
      for (const k of this.kekse) {
        hoere(k.el, () => {
          if (k.platz === von) {
            if (oben) this.leuchte(oben, false);
            oben = k;
            this.leuchte(k, true);
          } else if (ziele.includes(k.platz)) {
            if (oben) lege(k.platz);
            else this.bewege(k, von, 260);
          }
        });
        // Ziehen: Der Tipp hat das Ding angehoben. Wer es auf einen Teller zieht, legt es dort ab.
        // Wer daneben loslässt, behält es angehoben und kann den Teller noch antippen.
        aus.push(this.ziehbar(k, [von, ...ziele], (platz) => {
          if (k.platz !== von && !ziele.includes(k.platz)) return;
          if (platz && platz !== k.platz && this.freierSlot(platz) >= 0 && oben === k) {
            this.leuchte(k, false);
            oben = null;
          }
          this.legeAb(k, platz);
        }));
      }
      for (const p of ziele) hoere(this.svg.querySelector(`.teller[data-platz="${p}"]`), () => oben && lege(p));
      hoere(this.fertig, () => ende());
      // Hilfe: Die Eule legt das erste Ding ab. wohin(k) nennt den Platz, sonst der erste.
      this.hilfe = async (wohin) => {
        if (oben) this.leuchte(oben, false);
        oben = null;
        const k = this.auf(von)[0];
        if (k) await this.bewege(k, typeof wohin === 'function' ? wohin(k) : ziele[0]);
      };
    }).finally(() => aus.forEach((f) => f()));
    if (oben) this.leuchte(oben, false);
    this.fertig.style.display = 'none';
    await this.warte(300);
  }

  // Zwei große Bilder nebeneinander auf dem Tablett (Becher, Feder und Buch).
  zeigeDinge(bilder) {
    this.stelle(bilder.map((bild, i) => ({ bild, x: [560, 1040][i] - 114, y: 306, g: 1.14 })));
  }

  // Freie Bilder auf der Bühne. Jedes: { bild, x, y (linke obere Ecke), g (Maßstab),
  // b, h (Größe im eigenen Raster), tippbar }. Tippbare Bilder kann waehleDing melden.
  stelle(liste) {
    this.dingbilder.innerHTML = '';
    this.tipp = null; // die Nummern gelten nur für diese Bilder
    for (const { bild, x, y, g = 1, b = 200, h = 240, tippbar = true } of liste) {
      const mx = x + (b * g) / 2;
      const my = y + (h * g) / 2;
      const r = Math.max(b, h) * g * 0.55;
      // Breite Bilder (eine ganze Kette) bekommen einen flachen Schein, damit Reihen sich nicht überdecken.
      const [rx, ry] = b > 1.5 * h ? [(b * g) / 2 + 14, (h * g) / 2 + 10] : [r, r];
      const el = gruppe(`<rect class="schein" x="${mx - rx}" y="${my - ry}" width="${2 * rx}" height="${2 * ry}" rx="${ry}" fill="${F.leuchten}" opacity="0"/><g transform="translate(${x} ${y}) scale(${g})">${bild}</g>${tippbar ? `<rect x="${mx - rx}" y="${my - ry}" width="${2 * rx}" height="${2 * ry}" fill="transparent"/>` : ''}`, tippbar ? 'ding knopf' : 'ding');
      if (!tippbar) el.setAttribute('pointer-events', 'none');
      el.dataset.tippbar = tippbar ? '1' : '';
      this.dingbilder.append(el);
    }
  }

  leuchteDing(i, an = true) {
    const s = this.dingbilder.children[i]?.querySelector('.schein');
    if (!s) return;
    s.setAttribute('opacity', an ? '.75' : '0');
    s.classList.toggle('pulsiert', an);
  }

  // Mehrere Bilder an- und abwählen, fertig mit dem Daumen. Meldet die Nummern der gewählten.
  async waehleMehrere() {
    const els = [...this.dingbilder.children];
    const an = new Set();
    this.fertig.style.display = '';
    await this.warteAuf((hoere, ende) => {
      els.forEach((el, i) => el.dataset.tippbar === '1' && hoere(el, () => {
        if (an.has(i)) an.delete(i);
        else an.add(i);
        this.leuchteDing(i, an.has(i));
      }));
      hoere(this.fertig, () => ende());
      // Hilfe: Die Eule wählt das erste richtige Bild aus, das noch fehlt.
      this.hilfe = Object.assign(async () => {
        const i = [this.tipp].flat().find((k) => k != null && !an.has(k));
        if (i == null) return;
        an.add(i);
        this.leuchteDing(i, true);
      }, { zeigt: true });
    });
    this.fertig.style.display = 'none';
    return [...an].sort((a, b) => a - b);
  }

  // Wartet auf einen Tipp auf eines der tippbaren Bilder und meldet seine Nummer.
  // fertig: Der Daumen ist auch zu sehen; ein Tipp darauf meldet null.
  // weg: das Bild, das beim ersten Versuch falsch gewählt war; es tritt zurück.
  // zug: Die Bilder lassen sich auch ziehen. { achse: 'x' } hält sie in der Zeile; ab(zug) entscheidet beim
  // Loslassen, ob der Zug zählt (sonst rutscht das Bild zurück). Dann meldet waehleDing { i, dx, dy, x, y }.
  // Mit zug zählt ein Tipp erst beim Loslassen, damit der Finger vorher ziehen kann.
  async waehleDing({ leuchten = true, fertig = false, weg = null, zug = null } = {}) {
    const els = [...this.dingbilder.children];
    if (weg != null && els[weg]) {
      els[weg].setAttribute('opacity', '.25');
      els[weg].setAttribute('pointer-events', 'none');
    }
    const tippbar = (el) => el.dataset.tippbar === '1' && el !== els[weg];
    if (leuchten) els.forEach((el, i) => tippbar(el) && this.leuchteDing(i, true));
    if (fertig) this.fertig.style.display = '';
    const wahl = await this.warteAuf((hoere, ende) => {
      els.forEach((el, i) => tippbar(el) && (zug ? this.zieheBild(el, zug, (z) => ende(z ? { i, ...z } : i)) : hoere(el, () => ende(i))));
      if (fertig) hoere(this.fertig, () => ende(null));
      // Hilfe bei einer Handlung: Das Bild, mit dem es richtig weitergeht, leuchtet.
      // Hilfe bei einer Auswahl aus dreien: Ein falsches Bild tritt zurück.
      this.hilfe = Object.assign(async () => [this.tipp].flat().forEach((i) => i != null && this.leuchteDing(i, true)), {
        zeigt: true,
        nimmWeg: async (richtig) => {
          const falsch = els.filter((el, i) => tippbar(el) && i !== richtig);
          const el = falsch[Math.floor(Math.random() * falsch.length)];
          if (!el) return;
          el.setAttribute('opacity', '.25');
          el.setAttribute('pointer-events', 'none');
        },
      });
    });
    this.fertig.style.display = 'none';
    els.forEach((_, i) => this.leuchteDing(i, false));
    return wahl;
  }

  // ---------- Kugelautomat (Baumhaus): eine Glaskugel mit zwölf Bällen, ein Drehknopf, ein Auswurf

  // farben: die Farbe jedes der zwölf Bälle ('blau', 'rot' oder 'gelb').
  zeigeAutomat(farben) {
    const el = gruppe(`<ellipse cx="800" cy="776" rx="170" ry="22" fill="#000" opacity=".14"/>
      <path d="M690 528 H910 L940 700 H660 Z" fill="#C0392B"/><path d="M690 528 H910 L916 562 H684 Z" fill="#A93226"/>
      <rect x="650" y="696" width="300" height="70" rx="16" fill="#8E2A20"/><rect x="740" y="716" width="120" height="50" rx="12" fill="#2F3440"/>
      <circle cx="800" cy="400" r="150" fill="#fff" opacity=".45"/><g class="kugeln"></g>
      <circle cx="800" cy="400" r="150" fill="none" stroke="#fff" stroke-width="8" opacity=".95"/><path d="M700 330 Q720 280 770 262" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".7"/>
      <rect x="760" y="236" width="80" height="26" rx="12" fill="#A93226"/>
      <g class="auswurf"></g>
      <g class="dreh knopf"><circle class="schein" cx="800" cy="622" r="92" fill="${F.leuchten}" opacity="0"/><circle cx="800" cy="628" r="66" fill="#000" opacity=".18"/><circle cx="800" cy="622" r="66" fill="#F6C445" stroke="#D9A21B" stroke-width="6"/>
        <g class="griff"><rect x="782" y="566" width="36" height="112" rx="16" fill="#2F3440"/><circle cx="800" cy="578" r="9" fill="#F6C445"/></g><circle cx="800" cy="622" r="96" fill="transparent"/></g>`, 'automat');
    this.dingbilder.innerHTML = '';
    this.dingbilder.append(el);
    this.automat = el;
    farben.forEach((farbe, i) => this.kugelRein(i, farbe));
  }

  // Ein Ball der Farbe liegt auf Platz i in der Glaskugel.
  kugelRein(i, farbe) {
    const [x, y] = KUGELPLATZ[i];
    this.automat.querySelector(`.kugeln [data-i="${i}"]`)?.remove();
    const el = gruppe(`<g transform="translate(${x} ${y})">${kugel(24, KUGELFARBE[farbe])}</g>`);
    el.dataset.i = i;
    this.automat.querySelector('.kugeln').append(el);
  }

  // Der Ball von Platz i fällt in den Auswurf.
  async kugelRaus(i, farbe) {
    const griff = this.automat.querySelector('.griff');
    griff.setAttribute('transform', 'rotate(90 800 622)');
    this.eule.ton('tipp');
    await this.warte(250);
    this.automat.querySelector(`.kugeln [data-i="${i}"]`)?.remove();
    griff.removeAttribute('transform');
    this.automat.querySelector('.auswurf').innerHTML = `<g transform="translate(800 742)">${kugel(30, KUGELFARBE[farbe])}</g>`;
  }

  kugelWeg() {
    this.automat.querySelector('.auswurf').innerHTML = '';
  }

  // Wartet, bis das Kind am Knopf dreht.
  async waehleAutomat() {
    const knopf = this.automat.querySelector('.dreh');
    const schein = knopf.querySelector('.schein');
    const leuchte = (an) => {
      schein.setAttribute('opacity', an ? '.75' : '0');
      schein.classList.toggle('pulsiert', an);
    };
    leuchte(true);
    return this.warteAuf((hoere, ende) => {
      hoere(knopf, () => ende(true));
      this.hilfe = async () => leuchte(true);
    }).finally(() => leuchte(false));
  }

  // ---------- Perlen klauen (Baumhaus)

  // Ein Tuch über der ganzen Kette, so breit wie die Kette.
  deckeKette(platz, an) {
    this.decken.querySelector(`[data-platz="${platz}"]`)?.remove();
    if (!an) return;
    const s = PLATZ[platz].slots;
    const [a, b] = [s[0][0] - 110, s.at(-1)[0] + 110];
    const y = s[0][1];
    const el = gruppe(`<path d="M${a} ${y + 70} Q${a - 10} ${y - 80} ${(a + b) / 2} ${y - 78} Q${b + 10} ${y - 80} ${b} ${y + 70} Q${(a + b) / 2} ${y + 96} ${a} ${y + 70} Z" fill="#F7F3EA" stroke="#D9D2C3" stroke-width="4"/>
      <path d="M${a + 80} ${y - 50} Q${a + 96} ${y} ${a + 66} ${y + 50} M${b - 80} ${y - 50} Q${b - 96} ${y} ${b - 66} ${y + 50}" fill="none" stroke="#D9D2C3" stroke-width="4" stroke-linecap="round"/>`);
    el.dataset.platz = platz;
    this.decken.append(el);
  }

  // Legt n zufällige Perlen der Kette unsichtbar in einen Beutel und schiebt die übrigen zusammen.
  async klaue(platz, beutel, n, zufall = Math.random) {
    const alle = [...this.auf(platz)];
    for (let i = 0; i < n; i += 1) {
      const k = alle.splice(Math.floor(zufall() * alle.length), 1)[0];
      k.el.style.transition = 'none';
      k.el.style.opacity = '0'; // unter dem Tuch: Man sieht keine Perle wegfliegen
      await this.bewege(k, beutel, 0);
    }
    await this.ordne(platz, this.auf(platz).map((_, i) => i), 400);
  }

  // Die geklauten Perlen kommen aus dem Beutel zurück ans Ende der Kette.
  async gibZurueck(beutel, platz) {
    for (const k of [...this.auf(beutel)]) {
      k.el.style.opacity = '1';
      await this.bewege(k, platz, 300);
    }
  }

  // Das Kind tippt Perlen an; jede wandert in seinen Beutel. Fertig mit dem Weiter-Knopf, sobald es
  // mindestens eine hat. Höchstens so viele, dass eine an der Kette bleibt.
  async klaueSelbst(platz, beutel) {
    const liste = [...this.auf(platz)];
    this.leuchteAlle(platz, true);
    const n = await this.warteAuf((hoere, ende) => {
      let genommen = 0;
      for (const k of liste) {
        hoere(k.el, () => {
          if (k.platz !== platz || this.auf(platz).length <= 1) return;
          this.leuchte(k, false);
          genommen += 1;
          if (genommen === 1) this.fertig.style.display = '';
          this.bewege(k, beutel, 300).then(() => { k.el.style.opacity = '0'; });
        });
      }
      hoere(this.fertig, () => genommen && ende(genommen));
      this.hilfe = async () => this.leuchteAlle(platz, true);
    });
    this.fertig.style.display = 'none';
    this.leuchteAlle(platz, false);
    await this.warte(320);
    await this.ordne(platz, this.auf(platz).map((_, i) => i), 400);
    return n;
  }

  // Die Eule hält sich die Augen zu (sie sieht aus wie schlafend) oder schaut wieder.
  augenZu(zu) {
    this.eulenbild.innerHTML = `<g transform="translate(10 520) scale(1.45)">${figur('eule', { schlaeft: zu })}</g>`;
  }

  // Punkte als Sterne über der Eule und dem Kind.
  zeigeSterne({ eule = 0, kind = 0 }) {
    if (!this.sterne) {
      this.sterne = gruppe('', 'sterne');
      this.sterne.setAttribute('pointer-events', 'none');
      this.svg.append(this.sterne);
    }
    const stern = (x, y) => `<path transform="translate(${x} ${y})" d="M0 -30 L9 -10 L30 -8 L14 6 L19 28 L0 16 L-19 28 L-14 6 L-30 -8 L-9 -10 Z" fill="#FFD23F" stroke="#D9A21B" stroke-width="4" stroke-linejoin="round"/>`;
    const reihe = (n, x0) => Array.from({ length: n }, (_, i) => stern(x0 + i * 70, 440)).join('');
    this.sterne.innerHTML = reihe(eule, 120) + reihe(kind, 1340);
  }

  // ---------- Memory (Baumhaus): verdeckte Karten in einem Raster

  // Legt die Karten verdeckt aus. bilder: das Bild jeder Karte im Raster 200 × 240 (wie der Würfel).
  legeMemory(bilder) {
    const spalten = bilder.length > 6 ? 4 : 3;
    const zeilen = Math.ceil(bilder.length / spalten);
    const g = bilder.length > 6 ? 160 : 190;
    const luecke = 26;
    const x0 = 800 - (spalten * g + (spalten - 1) * luecke) / 2;
    const y0 = 470 - (zeilen * g + (zeilen - 1) * luecke) / 2;
    const m = g / 200;
    this.dingbilder.innerHTML = '';
    this.memory = bilder.map((bild, i) => {
      const x = x0 + (i % spalten) * (g + luecke);
      const y = y0 + Math.floor(i / spalten) * (g + luecke);
      const el = gruppe(`<rect class="schein" x="${x - 4}" y="${y - 4}" width="${g + 8}" height="${g + 8}" rx="${40 * m}" fill="none" stroke="none" stroke-width="12"/>
        <g class="vorn" style="display:none" transform="translate(${x} ${y - 20 * m}) scale(${m})">${bild}</g>
        <g class="hinten"><rect x="${x + 14 * m}" y="${y + 18 * m}" width="${180 * m}" height="${180 * m}" rx="${34 * m}" fill="#000" opacity=".12"/><rect x="${x + 10 * m}" y="${y + 10 * m}" width="${180 * m}" height="${180 * m}" rx="${34 * m}" fill="#6E4C37" stroke="#4E3526" stroke-width="5"/>
          <path d="M${x + 60 * m} ${y + 80 * m} l${40 * m} ${34 * m} l${40 * m} ${-34 * m} M${x + 60 * m} ${y + 118 * m} l${40 * m} ${34 * m} l${40 * m} ${-34 * m}" fill="none" stroke="#F3E3C8" stroke-width="${12 * m}" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/></g>`, 'memokarte knopf');
      this.dingbilder.append(el);
      return el;
    });
  }

  dreheMemory(i, offen) {
    const el = this.memory[i];
    el.querySelector('.vorn').style.display = offen ? '' : 'none';
    el.querySelector('.hinten').style.display = offen ? 'none' : '';
  }

  // Ein gefundenes Paar bleibt offen und bekommt einen Rand in der Farbe dessen, der es gefunden hat.
  nimmMemory(nummern, wer) {
    for (const i of nummern) {
      this.dreheMemory(i, true);
      this.memory[i].querySelector('.schein').setAttribute('stroke', wer === 'kind' ? '#3D8BD3' : '#E0524A');
      this.memory[i].setAttribute('pointer-events', 'none');
    }
  }

  // Wartet, bis das Kind eine der erlaubten verdeckten Karten antippt, und meldet ihre Nummer.
  async waehleMemory(erlaubt) {
    return this.warteAuf((hoere, ende) => {
      for (const i of erlaubt) hoere(this.memory[i], () => ende(i));
      this.hilfe = async () => erlaubt.forEach((i) => this.memory[i].classList.add('pulsiert'));
    }).finally(() => this.memory.forEach((el) => el.classList.remove('pulsiert')));
  }

  // ---------- Hüpfkästchen: eine gerade Bahn von 1 bis 10 mit zwei Spielfiguren (E19)

  // wer: { eule: Feld, kind: Feld }; nur die genannten Figuren stehen auf der Bahn.
  zeigeBahn(wer = {}) {
    const felder = Array.from({ length: 10 }, (_, i) => `<g class="feld" data-feld="${i + 1}"><rect class="schein" x="${FELD.x0 + i * FELD.b - 6}" y="${FELD.y - 6}" width="${FELD.b + 12}" height="${FELD.h + 12}" rx="16" fill="${F.leuchten}" opacity="0"/>
      <rect x="${FELD.x0 + i * FELD.b + 3}" y="${FELD.y + 3}" width="${FELD.b - 6}" height="${FELD.h - 6}" rx="12" fill="${F.papier}" stroke="${F.tinte}" stroke-opacity=".25" stroke-width="4"/>
      <text x="${feldMitte(i + 1)}" y="${FELD.y + FELD.h - 16}" font-size="40" font-weight="700" text-anchor="middle" fill="${F.tinte}" opacity=".45" font-family="system-ui, sans-serif">${i + 1}</text></g>`).join('');
    const { figurId, zweite, tuch } = this.figurWahl;
    this.bahn.innerHTML = `${felder}<path d="M${FELD.x0 + 10 * FELD.b + 26} ${FELD.y + FELD.h} V${FELD.y - 70}" stroke="${F.tinte}" stroke-width="6" stroke-linecap="round"/><path d="M${FELD.x0 + 10 * FELD.b + 29} ${FELD.y - 70} l56 22 l-56 22 Z" fill="#F25F5C"/>`;
    this.steine = {};
    for (const [name, bild, dy] of [['eule', figur('eule'), -34], ['kind', figur(figurId, { zweite, tuch }), 0]]) {
      if (wer[name] == null) continue;
      const el = gruppe(`<ellipse class="schein" cx="0" cy="-70" rx="78" ry="92" fill="${F.leuchten}" opacity="0"/><g transform="translate(-58 -146) scale(.58)">${bild}</g><rect x="-66" y="-150" width="132" height="160" fill="transparent"/>`, 'stein knopf');
      this.bahn.append(el);
      this.steine[name] = { el, feld: wer[name], dy };
      this.stelleStein(name, wer[name], 0);
    }
  }

  // Verdeckt die Felder hinter dem Feld ab (Zahlenbahn im Kopf); ohne Angabe wieder offen.
  deckeBahn(ab = null) {
    this.bahn.querySelector('.tuch')?.remove();
    if (ab == null || ab >= 10) return;
    const x = FELD.x0 + ab * FELD.b;
    this.bahn.querySelector('[data-feld="10"]').after(gruppe(`<rect x="${x - 2}" y="${FELD.y - 8}" width="${(10 - ab) * FELD.b + 6}" height="${FELD.h + 16}" rx="18" fill="#F7F3EA" stroke="#D9D2C3" stroke-width="4"/>`, 'tuch'));
  }

  stelleStein(name, feld, dauer = 300) {
    const st = this.steine[name];
    st.feld = feld;
    st.el.style.transition = `transform ${dauer * this.eule.tempo}ms ease-in-out`;
    st.el.style.transform = `translate(${feldMitte(feld) + (name === 'eule' ? -12 : 12)}px, ${FELD.y + 34 + st.dy}px)`;
  }

  // Die Figur hüpft Feld für Feld; die Eule zählt ab der aktuellen Zahl mit (E27), wenn sagen wahr ist.
  async huepfe(name, schritte, sagen = true) {
    for (let i = 0; i < schritte; i += 1) {
      const feld = Math.min(10, this.steine[name].feld + 1);
      this.stelleStein(name, feld);
      if (sagen) await this.eule.sag(zahl(feld));
      else await this.warte(450);
    }
  }

  leuchteFeld(feld, an = true) {
    const s = this.bahn.querySelector(`[data-feld="${feld}"] .schein`);
    s.setAttribute('opacity', an ? '.8' : '0');
    s.classList.toggle('pulsiert', an);
  }

  leuchteStein(name, an = true) {
    const s = this.steine[name]?.el.querySelector('.schein');
    if (!s) return;
    s.setAttribute('opacity', an ? '.75' : '0');
    s.classList.toggle('pulsiert', an);
  }

  // Auswahl eines Feldes der Bahn: meldet seine Zahl. weg: das Feld, das beim ersten Versuch falsch war.
  // bleiben: die Felder, die bei der Hilfe übrig bleiben; alle anderen treten zurück.
  async waehleFeld({ weg = null, bleiben = null } = {}) {
    const felder = [...this.bahn.querySelectorAll('.feld')];
    const zurueck = (el) => {
      el.setAttribute('opacity', '.3');
      el.setAttribute('pointer-events', 'none');
    };
    felder.forEach((el) => el.classList.add('knopf'));
    if (weg != null) zurueck(felder[weg - 1]);
    const wahl = await this.warteAuf((hoere, ende) => {
      felder.forEach((el, i) => i + 1 !== weg && hoere(el, () => ende(i + 1)));
      this.hilfe = Object.assign(async () => {}, {
        satz: 'Es ist eins von diesen.',
        nimmWeg: async (richtig) => felder.forEach((el, i) => i + 1 !== richtig && !(bleiben ?? [richtig - 1, richtig + 1]).includes(i + 1) && zurueck(el)),
      });
    });
    felder.forEach((el) => {
      el.classList.remove('knopf');
      el.removeAttribute('opacity');
      el.removeAttribute('pointer-events');
    });
    return wahl;
  }

  // Auswahl aus zwei Figuren auf der Bahn.
  async waehleStein() {
    const namen = Object.keys(this.steine);
    namen.forEach((n) => this.leuchteStein(n, true));
    const wahl = await this.warteAuf((hoere, ende) => namen.forEach((n) => hoere(this.steine[n].el, () => ende(n))));
    namen.forEach((n) => this.leuchteStein(n, false));
    return wahl;
  }

  // Handlung: Ein Tipp auf ein Feld weiter vorn lässt die Figur ein Feld hüpfen, ein Tipp
  // auf ein Feld dahinter eines zurück. Die Eule nennt das Feld. Fertig mit dem Daumen.
  async geheAufBahn(name) {
    this.fertig.style.display = '';
    const st = this.steine[name];
    const schritt = (d) => {
      const feld = st.feld + d;
      if (feld < 1 || feld > 10) return;
      this.stelleStein(name, feld, 220);
      this.eule.ruf(zahl(feld));
    };
    await this.warteAuf((hoere, ende) => {
      for (const el of this.bahn.querySelectorAll('.feld')) {
        hoere(el, () => {
          const d = Number(el.dataset.feld) - st.feld;
          if (d !== 0) schritt(Math.sign(d));
        });
      }
      hoere(this.fertig, () => ende());
      this.hilfe = async (soll) => schritt(soll != null && st.feld > soll ? -1 : 1);
    });
    this.fertig.style.display = 'none';
    await this.warte(300);
    return st.feld;
  }

  // Handlung: jedes Ding einmal antippen. beiTipp(k, schonMarkiert) meldet jeden Tipp.
  // Endet von selbst, wenn alle markiert sind, oder wenn bis() wahr wird.
  async tippeAn(platz, beiTipp) {
    const liste = this.auf(platz);
    let doppelt = 0;
    await this.warteAuf((hoere, ende) => {
      const tippe = (k) => {
        if (k.markiert) {
          doppelt += 1;
        } else {
          this.markiere(k, true);
        }
        beiTipp?.(k, liste.filter((x) => x.markiert).length);
        if (liste.every((x) => x.markiert)) ende();
      };
      for (const k of liste) hoere(k.el, () => tippe(k));
      // Hilfe: Die Eule tippt das nächste Ding an.
      this.hilfe = async () => {
        const k = liste.find((x) => !x.markiert);
        if (k) tippe(k);
      };
    });
    return { doppelt };
  }

  // Handlung im Takt: Die Eule zählt im eigenen Tempo, das Kind tippt mit.
  async tippeImTakt(platz, n, takt = 1700) {
    const liste = this.auf(platz);
    let tipps = 0;
    const h = [];
    for (const k of liste) {
      const fn = (ev) => {
        if (!ev.isPrimary) return;
        tipps += 1;
        this.eule.ton('tipp');
        if (!k.markiert) this.markiere(k, true);
      };
      k.el.addEventListener('pointerdown', fn);
      h.push(() => k.el.removeEventListener('pointerdown', fn));
    }
    for (let i = 1; i <= n; i += 1) {
      this.eule.ruf(zahl(i));
      await this.warte(takt);
    }
    await this.warte(800);
    h.forEach((f) => f());
    return { tipps, markiert: liste.filter((k) => k.markiert).length };
  }
}

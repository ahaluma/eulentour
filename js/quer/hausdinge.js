// Die Dinge im Zuhause (docs/stationen.md) als SVG-Text. Der Nullpunkt jedes Bildes ist seine Mitte.
// Ein Feld der Szene ist 60 breit. Diese Datei fasst das DOM nicht an.
import { tafelBild } from './tafel.js';
import { TABLETT } from './picknickdinge.js';

// Eier und Eierkartons sind größer gezeichnet als die übrigen Dinge, damit Kinderfinger ein einzelnes Ei
// sicher treffen. Die Plätze im Karton (BACKEN in kulissen/zuhause.js) rechnen mit demselben Maß.
export const EI = 1.35;
const gross = (svg) => `<g transform="scale(${EI})">${svg}</g>`;

const ei = '<ellipse cx="0" cy="5" rx="11" ry="4" fill="#0002"/><path d="M0 -14 Q11 -13 11 1 Q11 12 0 12 Q-11 12 -11 1 Q-11 -13 0 -14Z" fill="#fbf1dc" stroke="#c9a877" stroke-width="2.5"/><path d="M-5 -6 q3 -5 7 -4" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>';
const klein = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="6.5" fill="#fbf1dc" stroke="#c9a877" stroke-width="1.5"/>`;

// Die Rezeptkarte: i Eier. Bis 10 sind sie gemalt, in Reihen zu fünf; ab 20 steht nur die Ziffer (i − 20).
const rezept = (i) => {
  const n = i >= 20 ? i - 20 : i;
  let eier = '';
  if (i < 20) for (let j = 0; j < n; j += 1) eier += klein(-24 + (j % 5) * 12, 16 + Math.floor(j / 5) * 15);
  return `<path d="M-40 -52 H40 V48 H-40Z" fill="#fffaf0" stroke="#c9b48a" stroke-width="3" stroke-linejoin="round"/><path d="M-30 52 L-40 48 H40 L30 52Z" fill="#c9b48a"/>
    <text x="0" y="${i < 20 ? -8 : 14}" text-anchor="middle" font-size="${i < 20 ? 44 : 60}" font-weight="800" fill="#2b1a10" style="font-family:inherit">${n}</text>${eier}`;
};

// Die Schüssel: 0 leer, 1 mit Eiern, 2 mit glattem Teig.
const schuessel = (i) => `<ellipse cx="0" cy="26" rx="44" ry="7" fill="#0002"/><path d="M-52 -14 H52 Q48 28 0 28 Q-48 28 -52 -14Z" fill="#7fb6e6" stroke="#3d7fb8" stroke-width="3" stroke-linejoin="round"/>
  <ellipse cx="0" cy="-14" rx="52" ry="12" fill="${['#eaf4fb', '#fff3c4', '#f6dc8a'][i % 3]}" stroke="#3d7fb8" stroke-width="3"/>${i % 3 === 1 ? '<circle cx="-14" cy="-13" r="7" fill="#f2b23a"/><circle cx="10" cy="-15" r="7" fill="#f2b23a"/>' : ''}`;

// Die Kuchenform: 0 leer, 1 mit Teig, 2 gebacken (der Kuchen ist aufgegangen).
const backform = (i) => `<ellipse cx="0" cy="20" rx="52" ry="7" fill="#0002"/>${i === 2 ? '<path d="M-48 -8 Q-40 -44 0 -44 Q40 -44 48 -8Z" fill="#c98a45" stroke="#8a5a2a" stroke-width="3"/><path d="M-26 -30 q10 -8 22 -4" fill="none" stroke="#e2b06a" stroke-width="4" stroke-linecap="round"/>' : ''}
  <path d="M-54 -10 H54 L46 20 H-46Z" fill="#8e9ba8" stroke="#5f6770" stroke-width="3" stroke-linejoin="round"/>${i === 1 ? '<path d="M-50 -10 H50 L49 -4 H-49Z" fill="#f6dc8a"/>' : ''}`;

// Ein Stuhl hinter dem Tisch: Man sieht nur die Lehne. Der Nullpunkt ist die Tischkante.
const stuhl = '<g stroke="#8a6248" stroke-width="4" stroke-linejoin="round"><path d="M-34 0 V-78 Q-34 -90 -22 -90 H22 Q34 -90 34 -78 V0" fill="none" stroke-width="9" stroke-linecap="round"/><rect x="-30" y="-80" width="60" height="26" rx="8" fill="#d9a066"/><rect x="-30" y="-44" width="60" height="18" rx="6" fill="#d9a066"/></g>';

// Die Haustür: 0 zu, 1 offen (man sieht nach draußen). Der Nullpunkt ist die Schwelle.
const flur = '<rect x="-52" y="-196" width="104" height="196" fill="#f3dfc0"/><rect x="-52" y="-34" width="104" height="34" fill="#cfa877"/>';
const tuer = (i) => (i === 2 ? `${flur}<path d="M52 -196 L84 -184 V-8 L52 0Z" fill="#b5713c" stroke="#7d4a22" stroke-width="3" stroke-linejoin="round"/>` : i
  ? '<rect x="-52" y="-196" width="104" height="196" fill="#bfe6f5"/><path d="M-52 -40 Q0 -70 52 -40 V0 H-52Z" fill="#78c460"/><path d="M52 -196 L84 -184 V-8 L52 0Z" fill="#b5713c" stroke="#7d4a22" stroke-width="3" stroke-linejoin="round"/>'
  : '<rect x="-52" y="-196" width="104" height="196" rx="4" fill="#c98548" stroke="#7d4a22" stroke-width="3"/><rect x="-36" y="-180" width="72" height="70" rx="6" fill="none" stroke="#7d4a22" stroke-width="3"/><rect x="-36" y="-94" width="72" height="78" rx="6" fill="none" stroke="#7d4a22" stroke-width="3"/><circle cx="36" cy="-100" r="6" fill="#f2c230" stroke="#a9843c" stroke-width="2"/>');

// Spielsachen: i = Sorte + 3 · Farbe. Sorten: 0 Auto, 1 Ball, 2 Kuscheltier.
export const SORTEN = ['Auto', 'Ball', 'Kuscheltier'];
const BUNT = ['#e23b36', '#3d8bd3', '#f2b23a'];
const auto = (f) => `<ellipse cx="0" cy="15" rx="24" ry="4" fill="#0002"/><path d="M-24 8 V-2 Q-24 -6 -18 -6 H-12 L-6 -16 H10 L16 -6 H20 Q24 -6 24 -2 V8Z" fill="${f}" stroke="#2b1a10" stroke-opacity=".45" stroke-width="2.5" stroke-linejoin="round"/><path d="M-4 -12 H8 L11 -6 H-8Z" fill="#dff1fa"/><circle cx="-12" cy="9" r="6.5" fill="#3a4148"/><circle cx="12" cy="9" r="6.5" fill="#3a4148"/>`;
const ballBild = (f, r = 15) => `<ellipse cx="0" cy="${r}" rx="${r}" ry="4" fill="#0002"/><circle r="${r}" fill="${f}" stroke="#2b1a10" stroke-opacity=".45" stroke-width="2.5"/><path d="M${-r} 0 Q0 ${-r * 0.7} ${r} 0" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/>`;
const tierchen = (f) => `<ellipse cx="0" cy="17" rx="16" ry="4" fill="#0002"/><circle cx="-10" cy="-14" r="6" fill="${f}"/><circle cx="10" cy="-14" r="6" fill="${f}"/><ellipse cx="0" cy="6" rx="14" ry="12" fill="${f}" stroke="#2b1a10" stroke-opacity=".4" stroke-width="2"/><circle cx="0" cy="-8" r="12" fill="${f}" stroke="#2b1a10" stroke-opacity=".4" stroke-width="2"/><circle cx="-4" cy="-10" r="2" fill="#2b1a10"/><circle cx="4" cy="-10" r="2" fill="#2b1a10"/><ellipse cx="0" cy="-4" rx="4" ry="3" fill="#fff"/>`;
const TIERFARBE = ['#c9955c', '#b9a6d9', '#8fc9a0'];
const spielzeug = (i) => [auto(BUNT[Math.floor(i / 3) % 3]), ballBild(BUNT[(Math.floor(i / 3) + 1) % 3]), tierchen(TIERFARBE[Math.floor(i / 3) % 3])][i % 3];
// Die Kiste zeigt vorn, was hineingehört.
const spielkiste = (i) => `<ellipse cx="0" cy="30" rx="52" ry="6" fill="#0002"/><path d="M-52 -26 H52 L46 30 H-46Z" fill="#f6e3c1" stroke="#a9743c" stroke-width="4" stroke-linejoin="round"/><path d="M-52 -26 H52" stroke="#a9743c" stroke-width="7" stroke-linecap="round"/><g transform="translate(0 4) scale(.8)">${[auto('#8e9ba8'), ballBild('#8e9ba8'), tierchen('#a9a9a9')][i % 3]}</g>`;
// Klötze: i = Form + 3 · gedreht. Formen: 0 Kreis, 1 Dreieck, 2 Viereck.
export const FORMEN = ['Kreis', 'Dreieck', 'Viereck'];
const form = (i, f, rand) => [`<circle r="17" fill="${f}" stroke="${rand}" stroke-width="3"/>`, `<path d="M0 -18 L19 15 H-19Z" fill="${f}" stroke="${rand}" stroke-width="3" stroke-linejoin="round"/>`, `<rect x="-16" y="-16" width="32" height="32" rx="2" fill="${f}" stroke="${rand}" stroke-width="3"/>`][i % 3];
const klotz = (i) => `<g transform="rotate(${i >= 3 ? [0, 180, 45][i % 3] : 0})">${form(i, ['#e23b36', '#f2b23a', '#3d8bd3'][i % 3], '#2b1a1066')}</g>`;
const formenbox = () => `<ellipse cx="0" cy="34" rx="92" ry="7" fill="#0002"/><rect x="-90" y="-34" width="180" height="68" rx="10" fill="#7fc39a" stroke="#3f8a5c" stroke-width="4"/>${[0, 1, 2].map((j) => `<g transform="translate(${-54 + j * 54} -6)">${form(j, '#2f5f44', '#24493a')}</g>`).join('')}`;
// Bücher: i von klein nach groß. Der Nullpunkt ist unten in der Mitte.
export const BUECHER = 5;
const buch = (i) => { const h = 26 + (i % BUECHER) * 8, f = ['#d9534f', '#3d8bd3', '#6fae4a', '#9b59d0', '#f2a23a'][i % BUECHER]; return `<rect x="-12" y="${-h}" width="24" height="${h}" rx="3" fill="${f}" stroke="#2b1a10" stroke-opacity=".45" stroke-width="2.5"/><path d="M-12 ${-h + 9} h24 M-12 -9 h24" stroke="#fff" stroke-width="2.5" opacity=".7"/>`; };

// Ein Glas aus durchsichtigem Glas mit farbigem Saft. i = Striche · 100000 + Farbe · 10000 + Form · 1000 + Stand.
// Formen: 0 das gewöhnliche, 1 das hohe schmale, 2 das breite, 3 das dicke niedrige. Stand ist die Höhe des
// Saftes in Bildpunkten (0: leer). Die Gläser sind runde Zylinder: Wie viel Saft drin ist, hängt vom Stand und
// vom Quadrat der inneren Breite ab (menge). Striche: das breite Glas zeigt drei Striche zum Antippen.
export const GLAS = { b: [44, 34, 64, 76], h: [84, 120, 96, 70], wand: 3, striche: [24, 52, 80] };
export const SAEFTE = [['#f7a21b', '#d97f06', '#ffc65a'], ['#e0344f', '#a8203a', '#f57a8c'], ['#8e44ad', '#5f2b78', '#b57fd0']];
export const glasNr = ({ form, stand, farbe = 0, striche = false }) => (striche ? 100000 : 0) + farbe * 10000 + form * 1000 + Math.round(stand);
const innen = (f) => GLAS.b[f] - 2 * GLAS.wand;
// Die Menge Saft in Form f bei Stand st, und umgekehrt der Stand für eine Menge.
export const menge = (f, st) => Math.PI * (innen(f) / 2) ** 2 * st;
export const standFuer = (f, m) => m / (Math.PI * (innen(f) / 2) ** 2);
const glas = (i) => {
  const f = Math.floor(i / 1000) % 10, b = GLAS.b[f], h = GLAS.h[f], st = i % 1000, [farbe, dunkel, hell] = SAEFTE[Math.floor(i / 10000) % 10 % SAEFTE.length];
  const u = h / 2, x0 = -b / 2, w = GLAS.wand, ry = Math.max(3, b / 9), oben = u - w - st;
  // Hinten der Glasboden und die Rückwand, dann der Saft, davor das Glas mit Glanz.
  const saft = st ? `<path d="M${x0 + w} ${oben} V${u - w - 4} Q${x0 + w} ${u - w} ${x0 + w + 4} ${u - w} H${b / 2 - w - 4} Q${b / 2 - w} ${u - w} ${b / 2 - w} ${u - w - 4} V${oben}Z" fill="${farbe}" fill-opacity=".9"/>
    <ellipse cx="0" cy="${oben}" rx="${b / 2 - w}" ry="${ry * 0.8}" fill="${hell}" stroke="${dunkel}" stroke-width="2"/>
    <path d="M${x0 + w + 4} ${oben + ry + 3} V${u - w - 6}" stroke="#fff" stroke-opacity=".35" stroke-width="4" stroke-linecap="round"/>` : '';
  const striche = Math.floor(i / 100000) ? GLAS.striche.map((y) => `<path d="M${x0 + 2} ${u - w - y} h16" stroke="#2f6f9f" stroke-width="4" stroke-linecap="round"/>`).join('') : '';
  return `<ellipse cx="0" cy="${u}" rx="${b / 2 + 4}" ry="5" fill="#0002"/>
    <path d="M${x0} ${-u} V${u - 6} Q${x0} ${u} ${x0 + 6} ${u} H${b / 2 - 6} Q${b / 2} ${u} ${b / 2} ${u - 6} V${-u}" fill="#e8f6fd" fill-opacity=".35"/>
    <ellipse cx="0" cy="${u - w}" rx="${b / 2 - w}" ry="${ry * 0.8}" fill="#cfe9f7" fill-opacity=".5"/>${saft}
    <path d="M${x0} ${-u} V${u - 6} Q${x0} ${u} ${x0 + 6} ${u} H${b / 2 - 6} Q${b / 2} ${u} ${b / 2} ${u - 6} V${-u}" fill="none" stroke="#7fb3d5" stroke-width="3" stroke-linejoin="round"/>
    <ellipse cx="0" cy="${-u}" rx="${b / 2}" ry="${ry}" fill="#e8f6fd" fill-opacity=".25" stroke="#7fb3d5" stroke-width="3"/>
    <path d="M${b / 2 - 8} ${-u + ry + 6} V${u - 12}" stroke="#fff" stroke-opacity=".75" stroke-width="4" stroke-linecap="round"/>
    <path d="M${b / 2 - 15} ${-u + ry + 10} V${-u + ry + 30}" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/>${striche}`;
};

// Die Bildkarten aus der Dose im Kinderzimmer: runde Karten, auf jeder ein paar Bilder; genau eines ist auf
// beiden Karten. BILDCHEN nennt die Bilder mit Artikel, so wie die Eule sie sagt.
export const BILDCHEN = ['Der Ball', 'Der Teddy', 'Das Auto', 'Der Stern', 'Die Krone', 'Das Herz', 'Die Sonne', 'Der Apfel', 'Der Fisch', 'Die Blume', 'Der Mond', 'Die Ente'];
const sternform = (r, f, rand) => { let d = ''; for (let j = 0; j < 10; j += 1) { const w = (Math.PI / 5) * j - Math.PI / 2, q = j % 2 ? r * 0.45 : r; d += `${j ? 'L' : 'M'}${(Math.cos(w) * q).toFixed(1)} ${(Math.sin(w) * q).toFixed(1)} `; } return `<path d="${d}Z" fill="${f}" stroke="${rand}" stroke-width="2.5" stroke-linejoin="round"/>`; };
const bildchen = (i) => [
  ballBild('#e23b36', 16),
  tierchen('#b98a5a'),
  auto('#3d8bd3'),
  sternform(20, '#f2c230', '#a9843c'),
  '<path d="M-20 12 V-10 L-10 0 L0 -16 L10 0 L20 -10 V12Z" fill="#f2c230" stroke="#a9843c" stroke-width="2.5" stroke-linejoin="round"/><circle cx="0" cy="3" r="4" fill="#e05a8a"/>',
  '<path d="M0 16 L-17 -1 Q-24 -10 -16 -17 Q-7 -22 0 -11 Q7 -22 16 -17 Q24 -10 17 -1Z" fill="#e2574c" stroke="#a8352c" stroke-width="2.5" stroke-linejoin="round"/>',
  `<g stroke="#e8a21a" stroke-width="4" stroke-linecap="round">${[0, 1, 2, 3, 4, 5, 6, 7].map((j) => { const w = (Math.PI / 4) * j; return `<path d="M${(Math.cos(w) * 15).toFixed(1)} ${(Math.sin(w) * 15).toFixed(1)} L${(Math.cos(w) * 21).toFixed(1)} ${(Math.sin(w) * 21).toFixed(1)}"/>`; }).join('')}</g><circle r="11" fill="#f9d24a" stroke="#e8a21a" stroke-width="2.5"/>`,
  '<path d="M0 -8 Q-16 -16 -16 2 Q-14 18 0 16 Q14 18 16 2 Q16 -16 0 -8Z" fill="#7cc243" stroke="#4f8a26" stroke-width="2.5"/><path d="M0 -8 V-18" stroke="#8a5a2c" stroke-width="3" stroke-linecap="round"/><path d="M1 -14 Q10 -22 14 -14 Q6 -10 1 -14Z" fill="#4f8a26"/>',
  '<path d="M-18 0 Q-4 -16 12 0 Q-4 16 -18 0Z M10 0 L22 -10 V10Z" fill="#f2a03a" stroke="#c47a1e" stroke-width="2.5" stroke-linejoin="round"/><circle cx="-8" cy="-2" r="2.4" fill="#2b1a10"/>',
  `${[0, 1, 2, 3, 4].map((j) => { const w = (Math.PI * 2 / 5) * j - Math.PI / 2; return `<circle cx="${(Math.cos(w) * 10).toFixed(1)}" cy="${(Math.sin(w) * 10).toFixed(1)}" r="8" fill="#f4a6c0" stroke="#c97489" stroke-width="2"/>`; }).join('')}<circle r="6" fill="#f2c230" stroke="#a9843c" stroke-width="2"/>`,
  '<path d="M4 -20 A20 20 0 1 0 18 10 A15 15 0 1 1 4 -20Z" fill="#f6d77a" stroke="#c9a23a" stroke-width="2.5" stroke-linejoin="round"/>',
  '<path d="M-18 4 Q-18 16 0 16 Q16 16 18 2 Q10 6 4 2 Q8 -4 6 -10 Q4 -20 -6 -18 Q-14 -16 -12 -6 Q-10 0 -18 4Z" fill="#f9d24a" stroke="#c9a23a" stroke-width="2.5" stroke-linejoin="round"/><path d="M-12 -10 L-22 -8 L-12 -5Z" fill="#f2a03a" stroke="#c47a1e" stroke-width="1.5" stroke-linejoin="round"/><circle cx="-6" cy="-11" r="2" fill="#2b1a10"/>',
][i % BILDCHEN.length];
// Die Rückseite der Bildkarten: grün mit einem Kreis aus Punkten. Der Stapel zeigt bis zu acht Karten übereinander.
const kartenRuecken = '<ellipse cx="0" cy="66" rx="60" ry="8" fill="#0002"/><circle r="70" fill="#8cc152" stroke="#5f8f2e" stroke-width="6"/><circle r="50" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="2 12" stroke-linecap="round" opacity=".8"/><circle r="22" fill="#b6dd84" stroke="#fff" stroke-width="4"/>';
const kartenstapel = (n) => {
  const lagen = Math.min(8, Math.ceil(n / 2));
  let s = '';
  for (let j = lagen - 1; j >= 1; j -= 1) s += `<circle cy="${j * 5}" r="70" fill="#7fb247" stroke="#5f8f2e" stroke-width="5"/>`;
  return lagen ? s + kartenRuecken : '<ellipse cx="0" cy="66" rx="60" ry="8" fill="#0001"/>';
};
// Das Zelt im Kinderzimmer, wenn drinnen das Licht an ist: Der Stoff leuchtet warm, der Eingang hell.
const zeltlicht = '<ellipse cx="0" cy="-50" rx="90" ry="80" fill="#fff3b0" opacity=".22"/><path d="M0 -156 L50 0 H-50Z" fill="#ffe9a0" opacity=".38"/><path d="M0 -70 L20 0 H-20Z" fill="#ffd86a" opacity=".95"/>';
// Das Zelt von innen, so groß, dass es die ganze nahe Ansicht füllt: Stoffbahnen, die oben zusammenlaufen, eine
// Laterne in der Mitte, die alles warm beleuchtet, und unten eine karierte Decke, auf der gespielt wird.
const zeltinnen = () => {
  let bahnen = '';
  for (let j = -4; j < 4; j += 1) bahnen += `<path d="M0 -420 L${j * 120} 300 H${(j + 1) * 120}Z" fill="${j % 2 ? '#f0c36d' : '#e7ad57'}"/>`;
  let naehte = '';
  for (let j = -4; j <= 4; j += 1) naehte += `M0 -420 L${j * 120} 300 `;
  return `<defs><radialGradient id="zeltschein" cx="0.5" cy="0.32" r="0.55"><stop offset="0" stop-color="#fff8dc" stop-opacity=".85"/><stop offset=".45" stop-color="#ffefb0" stop-opacity=".35"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient>
  <radialGradient id="zeltrand" cx="0.5" cy="0.45" r="0.62"><stop offset=".55" stop-color="#5a3210" stop-opacity="0"/><stop offset="1" stop-color="#5a3210" stop-opacity=".5"/></radialGradient>
  <pattern id="zeltdecke" width="48" height="48" patternUnits="userSpaceOnUse"><rect width="48" height="48" fill="#c4553f"/><rect width="20" height="48" fill="#a8412f" opacity=".55"/><rect width="48" height="20" fill="#a8412f" opacity=".45"/><path d="M34 0 V48 M0 34 H48" stroke="#f2c56f" stroke-width="2" opacity=".7"/></pattern></defs>
  <rect x="-480" y="-300" width="960" height="600" fill="#e7ad57"/>${bahnen}<path d="${naehte}" stroke="#c98a3a" stroke-width="3" opacity=".6"/>
  <path d="M-480 -62 Q0 -84 480 -62 V300 H-480Z" fill="#b98a55"/>
  <rect x="-300" y="-100" width="600" height="270" rx="22" fill="url(#zeltdecke)" stroke="#8f3427" stroke-width="4"/>
  <path d="M0 -420 V-142" stroke="#6b4422" stroke-width="2.5"/><g transform="translate(0 -122)"><path d="M-9 -20 H9 L12 -14 H-12Z" fill="#3a4148"/><rect x="-11" y="-14" width="22" height="26" rx="3" fill="#ffe58a" stroke="#3a4148" stroke-width="3"/><path d="M0 7 Q-5 0 0 -8 Q5 0 0 7Z" fill="#f29a2e"/><rect x="-13" y="12" width="26" height="5" rx="2" fill="#3a4148"/></g>
  <rect x="-480" y="-300" width="960" height="600" fill="url(#zeltschein)"/><rect x="-480" y="-300" width="960" height="600" fill="url(#zeltrand)"/>`;
};
const bildkarte = '<ellipse cx="0" cy="66" rx="60" ry="8" fill="#0002"/><circle r="70" fill="#fffdf6" stroke="#8cc152" stroke-width="6"/><circle r="62" fill="none" stroke="#e3efd2" stroke-width="2"/>';

export const BILD = {
  saftglas: (i = 0) => glas(i),
  spielzeug: (i = 0) => spielzeug(i), spielkiste: (i = 0) => spielkiste(i), klotz: (i = 0) => klotz(i), formenbox, buch: (i = 0) => buch(i),
  spielball: () => ballBild('#f25f5c', 24),
  teddy: () => `<g transform="scale(1.6)">${tierchen('#b98a5a')}</g>`,
  bildkarte: () => bildkarte, kartenruecken: () => kartenRuecken, bildchen: (i = 0) => bildchen(i), kartenstapel: (i = 0) => kartenstapel(i), zeltlicht: () => zeltlicht, zeltinnen, tafel: (i) => tafelBild(i ?? {}),
  ei: () => gross(ei),
  eischale: () => gross('<path d="M-10 4 L-6 -3 L-2 3 L2 -4 L6 3 L10 -2 Q10 12 0 12 Q-10 12 -10 4Z" fill="#fbf1dc" stroke="#c9a877" stroke-width="2.5" stroke-linejoin="round"/>'),
  // Der Eierkarton mit zwei Reihen zu fünf Plätzen, gefärbt wie das Tablett beim Picknick. Die Eier liegen als
  // eigene Dinge darin.
  eikarton: () => {
    let mulden = '';
    for (let j = 0; j < 10; j += 1) mulden += `<ellipse cx="${-66 + (j % 5) * 33}" cy="${-13 + Math.floor(j / 5) * 33}" rx="13.5" ry="12.5" fill="${TABLETT.dunkel}" opacity=".45"/>`;
    return gross(`<rect x="-90" y="-32" width="180" height="82" rx="12" fill="#0002"/><rect x="-89" y="-36" width="178" height="80" rx="12" fill="${TABLETT.hell}" stroke="${TABLETT.rand}" stroke-width="4"/>${mulden}`);
  },
  rezept: (i = 0) => rezept(i),
  schuessel: (i = 0) => schuessel(i),
  backform: (i = 0) => backform(i),
  kuchenstueck: () => '<ellipse cx="0" cy="9" rx="17" ry="4" fill="#0002"/><path d="M-17 8 L15 -12 L17 8Z" fill="#e2b06a" stroke="#8a5a2a" stroke-width="2.5" stroke-linejoin="round"/><path d="M-17 8 L15 -12" stroke="#c98a45" stroke-width="5" stroke-linecap="round"/>',
  topf: () => '<ellipse cx="0" cy="24" rx="44" ry="7" fill="#0002"/><rect x="-42" y="-22" width="84" height="46" rx="8" fill="#d9534f" stroke="#9c3330" stroke-width="3"/><path d="M-42 -8 h-14 M42 -8 h14" stroke="#9c3330" stroke-width="7" stroke-linecap="round"/><ellipse cx="0" cy="-22" rx="42" ry="9" fill="#f6dc8a" stroke="#9c3330" stroke-width="3"/><path d="M14 -24 L40 -58" stroke="#8e9ba8" stroke-width="6" stroke-linecap="round"/>',
  // Ein voller Teller: 0 Suppe, 1 Nudeln.
  tellervoll: (i = 0) => `<ellipse cy="4" rx="50" ry="19" fill="#0003"/><ellipse rx="50" ry="19" fill="#fff" stroke="#b9ab95" stroke-width="3"/>${i % 2
    ? '<ellipse rx="32" ry="11" fill="#f6dc8a"/><path d="M-22 0 q8 -10 16 0 q8 10 16 0 q6 -8 12 -2 M-18 5 q10 -8 20 0 q8 6 16 -2" fill="none" stroke="#d9a53a" stroke-width="3" stroke-linecap="round"/><circle cx="-4" cy="-3" r="4" fill="#d9534f"/><circle cx="12" cy="3" r="4" fill="#d9534f"/>'
    : '<ellipse rx="34" ry="12" fill="#f2a23a"/><circle cx="-10" cy="-2" r="3" fill="#fff3c4"/><circle cx="8" cy="3" r="3" fill="#6fae4a"/><circle cx="16" cy="-4" r="2.5" fill="#fff3c4"/>'}`,
  mundtuch: () => '<rect x="-15" y="-15" width="30" height="30" rx="2" fill="#f7a1b5" stroke="#d9708a" stroke-width="2.5"/><path d="M-15 -15 L15 15" stroke="#d9708a" stroke-width="1.5" opacity=".6"/>',
  // 0: hinter dem Tisch. 1: frei an der Wand, mit Sitz und Beinen.
  stuhl: (i = 0) => (i % 2 ? `${stuhl}<rect x="-36" y="0" width="72" height="13" rx="5" fill="#d9a066" stroke="#8a6248" stroke-width="4"/><path d="M-29 13 V52 M29 13 V52" stroke="#8a6248" stroke-width="8" stroke-linecap="round"/>` : stuhl),
  tuer: (i = 0) => tuer(i),
  // Das Wasser läuft aus dem Hahn.
  strahl: () => '<path d="M0 -26 V22" stroke="#7fc4ea" stroke-width="7" stroke-linecap="round"/><path d="M-12 24 q12 -8 24 0" fill="none" stroke="#7fc4ea" stroke-width="4" stroke-linecap="round"/>',
  // Das Licht im Ofen: 0 der Teig, 1 der fertige Kuchen.
  ofenlicht: (i = 0) => `<rect x="-40" y="-24" width="80" height="48" rx="6" fill="#ffe08a" stroke="#5f6770" stroke-width="3"/>${i % 2
    ? '<path d="M-26 14 Q-22 -16 0 -16 Q22 -16 26 14Z" fill="#c98a45" stroke="#8a5a2a" stroke-width="2.5"/>'
    : '<path d="M-26 14 Q-24 2 0 2 Q24 2 26 14Z" fill="#f6dc8a" stroke="#d9a53a" stroke-width="2.5"/>'}<rect x="-30" y="12" width="60" height="7" rx="3" fill="#8e9ba8"/>`,
};

// Halbe Breite und Höhe, für Ringe und Tippflächen.
export const MASS = {
  spielzeug: [26, 22], spielkiste: [54, 34], klotz: [22, 22], formenbox: [92, 38], buch: [16, 50], spielball: [28, 28], teddy: [30, 34], bildkarte: [70, 70], kartenruecken: [70, 70], bildchen: [24, 24], kartenstapel: [70, 74], zeltlicht: [50, 80], zeltinnen: [480, 300], tafel: [81, 57],
  ei: [15 * EI, 17 * EI], eischale: [14 * EI, 12 * EI], eikarton: [92 * EI, 44 * EI], rezept: [42, 54], schuessel: [54, 30], backform: [56, 34], kuchenstueck: [20, 16], topf: [58, 40],
  saftglas: [40, 62], tellervoll: [50, 19], mundtuch: [18, 18], stuhl: [36, 48], tuer: [54, 100], strahl: [14, 26], ofenlicht: [42, 26],
};

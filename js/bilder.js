// Figuren, Dinge und Zeichen (docs/gestaltung.md). Alles ist Vektorgrafik
// aus wenigen flachen Formen, damit es klein bleibt und auf jedem Handy scharf ist.

export const FARBEN = {
  // Hintergrund: ruhig und blass, damit das Gemeinte auffällt (Konzept 14).
  himmel: '#DCEEF5', wiese: '#CFE5BE', wieseDunkel: '#B9D6A4', holz: '#E8D5B5', wand: '#F6EEDF', boden: '#E3D3BC', set: '#CFE3F2', setFeld: '#B7D3EA', decke: '#F6EBD9', deckeStreifen: '#EBD9BF',
  // Zähldinge und alles, was gemeint ist: kräftig.
  keks: '#C98A4B', keksPunkt: '#6B4226', teller: '#FFFFFF', tellerRand: '#C9D3DC', tellerFeld: '#EEF1F4',
  // Zeichen
  leuchten: '#FFD23F', fertig: '#3DAA6D', weiter: '#3D8BD3', tinte: '#2F3440', papier: '#FFFDF8',
  // Musterfarben: auch bei Rot-Grün-Schwäche unterscheidbar, immer zusammen mit einer Form.
  musterBlau: '#2E7DD1', musterOrange: '#F28C28', musterWeiss: '#FFFFFF',
};

const T = FARBEN.tinte;

function auge(x, y, r = 11) {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${T}"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.32}" fill="#fff"/>`;
}
function augen(y, abstand = 24, r = 11) {
  return auge(100 - abstand, y, r) + auge(100 + abstand, y, r);
}
function laecheln(y, breite = 14) {
  return `<path d="M${100 - breite} ${y} Q100 ${y + breite * 0.9} ${100 + breite} ${y}" fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round"/>`;
}
function wangen(y, abstand = 44, farbe = '#F7A8A8') {
  return `<circle cx="${100 - abstand}" cy="${y}" r="9" fill="${farbe}" opacity=".7"/><circle cx="${100 + abstand}" cy="${y}" r="9" fill="${farbe}" opacity=".7"/>`;
}
function halstuch(y, farbe) {
  return `<path d="M62 ${y} Q100 ${y + 22} 138 ${y} L128 ${y + 14} Q100 ${y + 30} 72 ${y + 14} Z" fill="${farbe}"/><path d="M92 ${y + 20} L100 ${y + 48} L110 ${y + 20} Z" fill="${farbe}"/>`;
}

const ZEICHNUNG = {
  eule: (f) => `
    <ellipse cx="100" cy="158" rx="60" ry="66" fill="${f.koerper}"/>
    <ellipse cx="46" cy="160" rx="18" ry="44" fill="${f.dunkel}" transform="rotate(8 46 160)"/>
    <ellipse cx="154" cy="160" rx="18" ry="44" fill="${f.dunkel}" transform="rotate(-8 154 160)"/>
    <ellipse cx="100" cy="170" rx="38" ry="46" fill="${f.hell}"/>
    <path d="M84 150 l8 8 l8 -8 M100 150 l8 8 l8 -8 M92 170 l8 8 l8 -8" fill="none" stroke="${f.koerper}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    <g class="kopf"><path d="M46 52 L40 16 L78 40 Z M154 52 L160 16 L122 40 Z" fill="${f.dunkel}"/>
    <ellipse cx="100" cy="82" rx="62" ry="54" fill="${f.koerper}"/>
    <circle cx="74" cy="84" r="29" fill="${f.hell}"/><circle cx="126" cy="84" r="29" fill="${f.hell}"/>
    ${f.schlaeft ? `<path d="M62 86 q14 12 28 0 M110 86 q14 12 28 0" fill="none" stroke="${T}" stroke-width="5" stroke-linecap="round"/>` : auge(76, 84, 13) + auge(124, 84, 13)}
    ${f.muede ? `<path d="M45 84 a29 29 0 0 1 58 0 Z M97 84 a29 29 0 0 1 58 0 Z" fill="${f.dunkel}"/><path d="M47 84 H101 M99 84 H153" stroke="${T}" stroke-width="4" stroke-linecap="round"/>` : ''}
    <path d="M90 98 L110 98 L100 116 Z" fill="${f.akzent}"/></g>
    <path d="M70 222 q8 -12 16 0 M114 222 q8 -12 16 0" fill="none" stroke="${f.akzent}" stroke-width="8" stroke-linecap="round"/>`,

  einhorn: (f) => `
    <path d="M150 168 q44 -8 34 40 q-6 22 -26 14 q16 -18 -8 -34 Z" fill="${f.akzent}"/>
    <path d="M158 172 q26 0 22 30" fill="none" stroke="${f.akzent2}" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="100" cy="176" rx="52" ry="48" fill="${f.koerper}"/>
    <rect x="66" y="188" width="26" height="40" rx="12" fill="${f.koerper}"/><rect x="108" y="188" width="26" height="40" rx="12" fill="${f.koerper}"/>
    <rect x="66" y="214" width="26" height="14" rx="6" fill="${f.dunkel}"/><rect x="108" y="214" width="26" height="14" rx="6" fill="${f.dunkel}"/>
    <path d="M100 4 L86 54 L114 54 Z" fill="${f.horn}"/>
    <path d="M93 30 l12 -5 M89 44 l20 -8" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".8"/>
    <path d="M58 58 L52 26 L80 46 Z M142 58 L148 26 L120 46 Z" fill="${f.koerper}"/>
    <path d="M60 50 L57 34 L71 44 Z M140 50 L143 34 L129 44 Z" fill="${f.hell}"/>
    <path d="M52 70 q-34 14 -22 58 q4 16 18 12 q-8 -30 12 -50 Z" fill="${f.akzent}"/>
    <path d="M44 84 q-14 18 -6 40" fill="none" stroke="${f.akzent2}" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="100" cy="92" rx="52" ry="50" fill="${f.koerper}"/>
    <path d="M78 50 q22 -22 44 0 q-22 12 -44 0 Z" fill="${f.akzent}"/>
    <ellipse cx="100" cy="118" rx="32" ry="22" fill="${f.hell}"/>
    <circle cx="90" cy="118" r="3.5" fill="${T}" opacity=".6"/><circle cx="110" cy="118" r="3.5" fill="${T}" opacity=".6"/>
    ${augen(86, 26)}${wangen(104, 46)}`,

  dino: (f) => `
    <path d="M144 190 q52 6 48 -30 q-2 -12 -12 -6 q4 20 -30 12 Z" fill="${f.koerper}"/>
    <path d="M168 150 l8 -14 l8 14 Z" fill="${f.akzent}"/>
    <ellipse cx="100" cy="176" rx="54" ry="50" fill="${f.koerper}"/>
    <ellipse cx="100" cy="184" rx="34" ry="36" fill="${f.hell}"/>
    <rect x="62" y="200" width="28" height="30" rx="13" fill="${f.koerper}"/><rect x="110" y="200" width="28" height="30" rx="13" fill="${f.koerper}"/>
    <ellipse cx="58" cy="160" rx="10" ry="18" fill="${f.dunkel}" transform="rotate(24 58 160)"/><ellipse cx="142" cy="160" rx="10" ry="18" fill="${f.dunkel}" transform="rotate(-24 142 160)"/>
    <path d="M62 44 l12 -24 l12 20 Z M88 34 l12 -26 l12 26 Z M114 40 l12 -20 l12 24 Z" fill="${f.akzent}"/>
    <rect x="44" y="34" width="112" height="100" rx="48" fill="${f.koerper}"/>
    <ellipse cx="100" cy="108" rx="50" ry="28" fill="${f.koerper}"/>
    <circle cx="86" cy="96" r="3.5" fill="${T}" opacity=".6"/><circle cx="114" cy="96" r="3.5" fill="${T}" opacity=".6"/>
    <path d="M70 112 Q100 134 130 112" fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round"/>
    <path d="M82 119 l5 8 l5 -6 Z M108 121 l5 6 l5 -8 Z" fill="#fff"/>
    ${augen(72, 24)}`,

  baer: (f) => `
    <ellipse cx="100" cy="176" rx="56" ry="52" fill="${f.koerper}"/>
    <ellipse cx="100" cy="184" rx="34" ry="36" fill="${f.hell}"/>
    <ellipse cx="50" cy="168" rx="14" ry="30" fill="${f.dunkel}" transform="rotate(14 50 168)"/><ellipse cx="150" cy="168" rx="14" ry="30" fill="${f.dunkel}" transform="rotate(-14 150 168)"/>
    <ellipse cx="74" cy="222" rx="20" ry="12" fill="${f.dunkel}"/><ellipse cx="126" cy="222" rx="20" ry="12" fill="${f.dunkel}"/>
    <circle cx="52" cy="44" r="22" fill="${f.koerper}"/><circle cx="148" cy="44" r="22" fill="${f.koerper}"/>
    <circle cx="52" cy="44" r="11" fill="${f.hell}"/><circle cx="148" cy="44" r="11" fill="${f.hell}"/>
    <ellipse cx="100" cy="88" rx="58" ry="54" fill="${f.koerper}"/>
    <ellipse cx="100" cy="108" rx="28" ry="22" fill="${f.hell}"/>
    <ellipse cx="100" cy="98" rx="10" ry="7" fill="${T}"/>
    <path d="M100 104 v8 M88 114 Q100 124 112 114" fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round"/>
    ${augen(80, 26)}${wangen(102, 46)}`,

  hase: (f) => `
    <ellipse cx="100" cy="182" rx="48" ry="46" fill="${f.koerper}"/>
    <ellipse cx="100" cy="190" rx="28" ry="30" fill="${f.hell}"/>
    <ellipse cx="72" cy="222" rx="22" ry="11" fill="${f.koerper}"/><ellipse cx="128" cy="222" rx="22" ry="11" fill="${f.koerper}"/>
    <ellipse cx="74" cy="42" rx="17" ry="46" fill="${f.koerper}" transform="rotate(-8 74 42)"/><ellipse cx="126" cy="42" rx="17" ry="46" fill="${f.koerper}" transform="rotate(8 126 42)"/>
    <ellipse cx="74" cy="44" rx="8" ry="32" fill="${f.akzent}" transform="rotate(-8 74 44)"/><ellipse cx="126" cy="44" rx="8" ry="32" fill="${f.akzent}" transform="rotate(8 126 44)"/>
    <ellipse cx="100" cy="108" rx="52" ry="46" fill="${f.koerper}"/>
    <ellipse cx="88" cy="124" rx="16" ry="13" fill="${f.hell}"/><ellipse cx="112" cy="124" rx="16" ry="13" fill="${f.hell}"/>
    <path d="M93 114 h14 l-7 9 Z" fill="${f.akzent}"/>
    <rect x="93" y="130" width="14" height="14" rx="3" fill="#fff" stroke="${T}" stroke-width="2"/><path d="M100 130 v14" stroke="${T}" stroke-width="2"/>
    ${augen(100, 26)}`,

  katze: (f) => `
    <path d="M146 196 q46 0 36 -44 q-4 -14 -14 -8 q8 30 -24 30 Z" fill="${f.koerper}"/>
    <path d="M172 150 q6 10 4 22" fill="none" stroke="${f.dunkel}" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="100" cy="180" rx="48" ry="48" fill="${f.koerper}"/>
    <ellipse cx="100" cy="190" rx="28" ry="32" fill="${f.hell}"/>
    <rect x="70" y="196" width="24" height="34" rx="12" fill="${f.koerper}"/><rect x="106" y="196" width="24" height="34" rx="12" fill="${f.koerper}"/>
    <path d="M46 78 L44 22 L92 52 Z M154 78 L156 22 L108 52 Z" fill="${f.koerper}"/>
    <path d="M54 62 L53 38 L74 52 Z M146 62 L147 38 L126 52 Z" fill="${f.akzent}"/>
    <ellipse cx="100" cy="94" rx="58" ry="50" fill="${f.koerper}"/>
    <path d="M88 48 v16 M100 46 v20 M112 48 v16" stroke="${f.dunkel}" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="100" cy="112" rx="24" ry="16" fill="${f.hell}"/>
    <path d="M94 104 h12 l-6 7 Z" fill="${f.akzent}"/>
    <path d="M100 111 v5 M90 118 q5 6 10 -2 q5 8 10 2" fill="none" stroke="${T}" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M48 104 l-22 -5 M48 114 l-22 5 M152 104 l22 -5 M152 114 l22 5" stroke="${T}" stroke-width="2.5" stroke-linecap="round" opacity=".5"/>
    ${augen(88, 28)}`,

  roboter: (f) => `
    <rect x="34" y="150" width="20" height="48" rx="10" fill="${f.dunkel}"/><rect x="146" y="150" width="20" height="48" rx="10" fill="${f.dunkel}"/>
    <rect x="66" y="206" width="26" height="24" rx="8" fill="${f.dunkel}"/><rect x="108" y="206" width="26" height="24" rx="8" fill="${f.dunkel}"/>
    <rect x="50" y="136" width="100" height="80" rx="20" fill="${f.koerper}"/>
    <rect x="68" y="154" width="64" height="40" rx="10" fill="${f.hell}"/>
    <circle cx="84" cy="174" r="8" fill="${f.akzent}"/><rect x="100" y="166" width="22" height="6" rx="3" fill="${f.dunkel}"/><rect x="100" y="178" width="14" height="6" rx="3" fill="${f.dunkel}"/>
    <rect x="96" y="14" width="8" height="26" fill="${f.dunkel}"/><circle cx="100" cy="14" r="10" fill="${f.akzent}"/>
    <rect x="28" y="70" width="14" height="30" rx="6" fill="${f.dunkel}"/><rect x="158" y="70" width="14" height="30" rx="6" fill="${f.dunkel}"/>
    <rect x="38" y="36" width="124" height="96" rx="28" fill="${f.koerper}"/>
    <rect x="52" y="52" width="96" height="64" rx="20" fill="${f.hell}"/>
    ${augen(78, 24)}${laecheln(96, 12)}`,
};

export const FIGUREN = {
  eule: { name: 'Eule', farben: { koerper: '#8A6248', dunkel: '#6E4C37', hell: '#F3E3C8', akzent: '#F2A33A' } },
  einhorn: { name: 'Einhorn', farben: { koerper: '#FFFFFF', dunkel: '#C9B8E8', hell: '#FBE3EC', akzent: '#B58AE0', akzent2: '#6FD0C8', horn: '#F6C445' }, zweite: { akzent: '#F27FA8', akzent2: '#F6C445', dunkel: '#F6BFD2' } },
  dino: { name: 'Dino', farben: { koerper: '#5DB075', dunkel: '#3F8F5B', hell: '#D9F0C4', akzent: '#F28C28' }, zweite: { koerper: '#4AA3C7', dunkel: '#2F82A6', hell: '#D3EEF6', akzent: '#F6C445' } },
  baer: { name: 'Bär', farben: { koerper: '#E3A857', dunkel: '#C98B3C', hell: '#FBE8C6' }, zweite: { koerper: '#F3EFE8', dunkel: '#D8D2C6', hell: '#FFFFFF' } },
  hase: { name: 'Hase', farben: { koerper: '#B9C4D6', dunkel: '#96A3B8', hell: '#F4F6FA', akzent: '#F5A3B5' }, zweite: { koerper: '#D8B48E', dunkel: '#B8946E', hell: '#F8EBDC' } },
  katze: { name: 'Katze', farben: { koerper: '#F08A4B', dunkel: '#C96A2E', hell: '#FCE6D2', akzent: '#F5A3B5' }, zweite: { koerper: '#5B6170', dunkel: '#3F4452', hell: '#E7E9EE' } },
  roboter: { name: 'Roboter', farben: { koerper: '#4FA8C5', dunkel: '#2E7E99', hell: '#E3F4F8', akzent: '#F25F5C' }, zweite: { koerper: '#F2B544', dunkel: '#C98D1F', hell: '#FFF4D6', akzent: '#2E7DD1' } },
};

export const SPIELFIGUREN = ['einhorn', 'dino', 'baer', 'hase', 'katze', 'roboter'];

// Zeichnet eine Figur als Gruppe im Raster 200 × 240.
// zweite: zweite Farbe für Geschwister; tuch: Farbe des Halstuchs; dran: leuchtender Boden.
// muede: halb geschlossene Augen (nur die Eule, Paket 1d: Sie ist ein Nachttier und wird am Tag müde).
export function figur(id, { zweite = false, tuch = null, dran = false, schlaeft = false, muede = false } = {}) {
  const def = FIGUREN[id];
  const farben = { ...def.farben, ...(zweite ? def.zweite : {}), schlaeft, muede };
  const boden = dran
    ? `<ellipse cx="100" cy="228" rx="88" ry="16" fill="${FARBEN.leuchten}" opacity=".85"/>`
    : `<ellipse cx="100" cy="228" rx="64" ry="9" fill="#000" opacity=".1"/>`;
  const tuchHoehe = { einhorn: 136, dino: 132, baer: 136, hase: 148, katze: 138, roboter: 130, eule: 130 }[id];
  return `<g>${boden}${ZEICHNUNG[id](farben)}${tuch ? halstuch(tuchHoehe, tuch) : ''}</g>`;
}

export function figurSvg(id, opt = {}) {
  return `<svg viewBox="0 0 200 240" role="img" aria-label="${FIGUREN[id].name}">${figur(id, opt)}</svg>`;
}

// Der Stempel einer Figur (welt.md, Gäste): ein kleines Bild ihres Kopfes in einem Kreis, um den Nullpunkt.
// Er sitzt auf allem, was ihr gehört, und unterscheidet auch dort, wo Farben zu ähnlich wären (UX 8).
export function stempel(id, r = 30) {
  const rand = FIGUREN[id].farben.dunkel;
  return `<g class="stempel"><circle r="${r}" fill="${FARBEN.papier}" stroke="${rand}" stroke-width="${r * 0.14}"/><svg x="${-r * 0.86}" y="${-r * 0.86}" width="${r * 1.72}" height="${r * 1.72}" viewBox="18 4 164 164">${ZEICHNUNG[id](FIGUREN[id].farben)}</svg></g>`;
}

// ---------- Dinge und Zeichen

export function keks(x, y, r = 30, leuchtet = false) {
  const punkte = [[-0.4, -0.3], [0.35, -0.4], [0.05, 0.1], [-0.35, 0.4], [0.45, 0.35]]
    .map(([dx, dy]) => `<circle cx="${x + dx * r}" cy="${y + dy * r}" r="${r * 0.13}" fill="${FARBEN.keksPunkt}"/>`).join('');
  const schein = leuchtet ? `<circle cx="${x}" cy="${y}" r="${r * 1.35}" fill="${FARBEN.leuchten}" opacity=".7"/>` : '';
  return `${schein}<circle cx="${x}" cy="${y + r * 0.08}" r="${r}" fill="#000" opacity=".12"/><circle cx="${x}" cy="${y}" r="${r}" fill="${FARBEN.keks}"/>${punkte}`;
}

export function teller(x, y, r = 110) {
  return `<ellipse cx="${x}" cy="${y + 6}" rx="${r}" ry="${r * 0.5}" fill="#000" opacity=".08"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.5}" fill="${FARBEN.teller}" stroke="${FARBEN.tellerRand}" stroke-width="4"/><ellipse cx="${x}" cy="${y}" rx="${r * 0.7}" ry="${r * 0.33}" fill="none" stroke="${FARBEN.tellerRand}" stroke-width="2" opacity=".6"/>`;
}

// Zähldinge, um den Nullpunkt gezeichnet und etwa so groß wie ein Keks mit Radius r.
// Ein glänzender Ball in einer Farbe.
export const kugel = (r, farbe) => `<circle cy="${r * 0.08}" r="${r * 0.92}" fill="#000" opacity=".12"/><circle r="${r * 0.92}" fill="${farbe}"/><ellipse cx="${-0.32 * r}" cy="${-0.36 * r}" rx="${0.22 * r}" ry="${0.3 * r}" fill="#fff" opacity=".55"/>`;

// Eine Schüssel von der Seite; das Essen liegt darin (Geschichten am Tisch).
const schuessel = (r) => `<path d="M${-0.92 * r} ${-0.1 * r} H${0.92 * r} Q${0.85 * r} ${0.85 * r} 0 ${0.85 * r} Q${-0.85 * r} ${0.85 * r} ${-0.92 * r} ${-0.1 * r} Z" fill="#fff" stroke="#AEBBC7" stroke-width="${0.08 * r}" stroke-linejoin="round"/><path d="M${-0.6 * r} ${0.4 * r} Q0 ${0.62 * r} ${0.6 * r} ${0.4 * r}" fill="none" stroke="#3D8BD3" stroke-width="${0.1 * r}" stroke-linecap="round"/>`;

const DING = {
  keks: (r) => keks(0, 0, r),
  teller: (r) => `<circle cy="${r * 0.08}" r="${r}" fill="#000" opacity=".12"/><circle r="${r}" fill="#fff" stroke="#AEBBC7" stroke-width="${r * 0.09}"/><circle r="${r * 0.6}" fill="none" stroke="#AEBBC7" stroke-width="${r * 0.06}" opacity=".7"/>`,
  becher: (r, farbe = FARBEN.musterBlau) => `<path d="M${-0.72 * r} ${-0.78 * r} H${0.72 * r} L${0.54 * r} ${0.8 * r} Q0 ${0.98 * r} ${-0.54 * r} ${0.8 * r} Z" fill="${farbe}"/><ellipse cy="${-0.78 * r}" rx="${0.72 * r}" ry="${0.17 * r}" fill="#fff" opacity=".55"/><path d="M${-0.4 * r} ${-0.3 * r} L${-0.32 * r} ${0.5 * r}" stroke="#fff" stroke-width="${r * 0.1}" stroke-linecap="round" opacity=".45"/>`,
  becherOrange: (r) => DING.becher(r, FARBEN.musterOrange),
  loeffel: (r) => `<rect x="${-0.1 * r}" y="${-0.1 * r}" width="${0.2 * r}" height="${1.05 * r}" rx="${0.1 * r}" fill="#8E9BA8"/><ellipse cy="${-0.5 * r}" rx="${0.36 * r}" ry="${0.48 * r}" fill="#A9B5C1" stroke="#8E9BA8" stroke-width="${r * 0.07}"/><ellipse cx="${-0.08 * r}" cy="${-0.58 * r}" rx="${0.12 * r}" ry="${0.2 * r}" fill="#fff" opacity=".5"/>`,
  kuchen: (r) => `<path d="M${-0.85 * r} ${0.55 * r} Q0 ${0.95 * r} ${0.85 * r} ${0.55 * r} L0 ${-0.9 * r} Z" fill="#F3C969" stroke="#D9A441" stroke-width="${r * 0.07}" stroke-linejoin="round"/><path d="M${-0.62 * r} ${0.42 * r} Q0 ${0.72 * r} ${0.62 * r} ${0.42 * r}" fill="none" stroke="#F27FA8" stroke-width="${r * 0.16}" stroke-linecap="round"/><circle cy="${-0.12 * r}" r="${r * 0.15}" fill="#E0465A"/>`,
  vogel: (r) => `<ellipse cy="${0.15 * r}" rx="${0.78 * r}" ry="${0.62 * r}" fill="#4AA3C7"/><circle cx="${-0.38 * r}" cy="${-0.45 * r}" r="${0.42 * r}" fill="#4AA3C7"/><path d="M${0.2 * r} ${0.1 * r} Q${0.95 * r} ${-0.5 * r} ${1.02 * r} ${0.3 * r} Q${0.6 * r} ${0.55 * r} ${0.2 * r} ${0.1 * r} Z" fill="#2F82A6"/><path d="M${-0.78 * r} ${-0.5 * r} L${-1.08 * r} ${-0.38 * r} L${-0.76 * r} ${-0.3 * r} Z" fill="#F2A33A"/><circle cx="${-0.46 * r}" cy="${-0.52 * r}" r="${0.09 * r}" fill="${T}"/><path d="M${-0.2 * r} ${0.75 * r} v${0.2 * r} M${0.2 * r} ${0.75 * r} v${0.2 * r}" stroke="#F2A33A" stroke-width="${0.09 * r}" stroke-linecap="round"/>`,
  stein: (r) => `<circle cy="${r * 0.1}" r="${r * 0.9}" fill="#000" opacity=".14"/><circle r="${r * 0.9}" fill="#F25F5C"/><circle r="${r * 0.62}" fill="none" stroke="#fff" stroke-width="${r * 0.1}" opacity=".55"/>`,
  perleBlau: (r) => `<circle cy="${r * 0.08}" r="${r * 0.9}" fill="#000" opacity=".12"/><circle r="${r * 0.9}" fill="${FARBEN.musterBlau}"/><circle r="${r * 0.2}" fill="#fff" opacity=".8"/>`,
  perleOrange: (r) => `<rect x="${-0.82 * r}" y="${-0.74 * r}" width="${1.64 * r}" height="${1.64 * r}" rx="${0.3 * r}" fill="#000" opacity=".12"/><rect x="${-0.82 * r}" y="${-0.82 * r}" width="${1.64 * r}" height="${1.64 * r}" rx="${0.3 * r}" fill="${FARBEN.musterOrange}"/><circle r="${r * 0.2}" fill="#fff" opacity=".8"/>`,
  perleWeiss: (r) => `<path d="M0 ${-0.98 * r} L${0.95 * r} ${0.72 * r} H${-0.95 * r} Z" fill="#fff" stroke="#8E9BA8" stroke-width="${r * 0.12}" stroke-linejoin="round"/><circle cy="${0.2 * r}" r="${r * 0.18}" fill="#8E9BA8"/>`,
  blattGruen: (r) => `<path d="M0 ${-0.95 * r} Q${0.95 * r} ${-0.2 * r} 0 ${0.95 * r} Q${-0.95 * r} ${-0.2 * r} 0 ${-0.95 * r} Z" fill="#5DB075"/><path d="M0 ${-0.7 * r} V${0.95 * r}" stroke="#3F8F5B" stroke-width="${r * 0.1}" stroke-linecap="round"/>`,
  blattRot: (r) => `<path d="M0 ${-0.6 * r} C${0.5 * r} ${-1.2 * r} ${1.3 * r} ${-0.3 * r} 0 ${0.95 * r} C${-1.3 * r} ${-0.3 * r} ${-0.5 * r} ${-1.2 * r} 0 ${-0.6 * r} Z" fill="#E0485B"/><path d="M0 ${-0.45 * r} V${0.95 * r}" stroke="#B5303F" stroke-width="${r * 0.1}" stroke-linecap="round"/>`,
  hand: (r) => `<circle r="${r * 0.95}" fill="#FFF3C4"/><rect x="${-0.5 * r}" y="${-0.15 * r}" width="${r}" height="${0.8 * r}" rx="${0.3 * r}" fill="#F2A33A"/>${[-0.38, -0.13, 0.12, 0.37].map((x) => `<rect x="${x * r}" y="${-0.72 * r}" width="${0.2 * r}" height="${0.7 * r}" rx="${0.1 * r}" fill="#F2A33A"/>`).join('')}`,
  fuss: (r) => `<circle r="${r * 0.95}" fill="#DCEEF5"/><ellipse cy="${0.15 * r}" rx="${0.4 * r}" ry="${0.6 * r}" fill="#4AA3C7"/>${[-0.36, -0.12, 0.12, 0.36].map((x, i) => `<circle cx="${x * r}" cy="${(-0.62 + Math.abs(i - 1.5) * 0.08) * r}" r="${0.13 * r}" fill="#4AA3C7"/>`).join('')}`,
  // Eine Ente von der Seite, sie schwimmt nach rechts.
  ente: (r, farbe = '#fff', rand = '#AEBBC7') => `<ellipse cx="${-0.1 * r}" cy="${0.3 * r}" rx="${0.85 * r}" ry="${0.52 * r}" fill="${farbe}" stroke="${rand}" stroke-width="${r * 0.08}"/><path d="M${-0.95 * r} ${0.2 * r} L${-0.6 * r} ${-0.2 * r} L${-0.5 * r} ${0.3 * r} Z" fill="${farbe}" stroke="${rand}" stroke-width="${r * 0.08}" stroke-linejoin="round"/><circle cx="${0.45 * r}" cy="${-0.4 * r}" r="${0.42 * r}" fill="${farbe}" stroke="${rand}" stroke-width="${r * 0.08}"/><path d="M${0.8 * r} ${-0.48 * r} L${1.2 * r} ${-0.32 * r} L${0.8 * r} ${-0.2 * r} Z" fill="#F2A33A"/><circle cx="${0.55 * r}" cy="${-0.48 * r}" r="${0.09 * r}" fill="#2F3440"/><path d="M${-0.45 * r} ${0.3 * r} q${0.3 * r} ${0.22 * r} ${0.6 * r} 0" fill="none" stroke="${rand}" stroke-width="${r * 0.08}" stroke-linecap="round"/>`,
  // Was der Besuch dabeihat (Geschichten am Picknick)
  geschenk: (r) => `<rect x="${-0.8 * r}" y="${-0.45 * r}" width="${1.6 * r}" height="${1.3 * r}" rx="${0.12 * r}" fill="#F25F5C"/><rect x="${-0.9 * r}" y="${-0.7 * r}" width="${1.8 * r}" height="${0.42 * r}" rx="${0.1 * r}" fill="#E0524A"/><rect x="${-0.14 * r}" y="${-0.7 * r}" width="${0.28 * r}" height="${1.55 * r}" fill="#FFD23F"/><path d="M0 ${-0.7 * r} C${-0.7 * r} ${-1.3 * r} ${-0.9 * r} ${-0.6 * r} 0 ${-0.7 * r} C${0.7 * r} ${-1.3 * r} ${0.9 * r} ${-0.6 * r} 0 ${-0.7 * r} Z" fill="#FFD23F"/>`,
  rucksack: (r) => `<path d="M${-0.45 * r} ${-0.6 * r} Q0 ${-1.25 * r} ${0.45 * r} ${-0.6 * r}" fill="none" stroke="#3F8F5B" stroke-width="${0.16 * r}"/><rect x="${-0.75 * r}" y="${-0.7 * r}" width="${1.5 * r}" height="${1.6 * r}" rx="${0.4 * r}" fill="#5DB075"/><rect x="${-0.5 * r}" y="${0.05 * r}" width="${r}" height="${0.6 * r}" rx="${0.14 * r}" fill="#3F8F5B"/><rect x="${-0.75 * r}" y="${-0.3 * r}" width="${1.5 * r}" height="${0.14 * r}" fill="#3F8F5B"/>`,
  ball: (r) => `<circle cy="${r * 0.08}" r="${r * 0.9}" fill="#000" opacity=".12"/><circle r="${r * 0.9}" fill="#F25F5C"/><path d="M${-0.9 * r} 0 Q0 ${-0.55 * r} ${0.9 * r} 0" fill="none" stroke="#fff" stroke-width="${0.16 * r}"/><path d="M${-0.9 * r} 0 Q0 ${0.55 * r} ${0.9 * r} 0" fill="none" stroke="#FFD23F" stroke-width="${0.16 * r}"/>`,
  drachen: (r) => `<path d="M0 ${0.55 * r} Q${0.5 * r} ${0.9 * r} ${0.1 * r} ${1.15 * r} T${0.3 * r} ${1.7 * r}" fill="none" stroke="#8A6248" stroke-width="${0.08 * r}" stroke-linecap="round"/><path d="M0 ${-0.95 * r} L${0.7 * r} ${-0.2 * r} L0 ${0.55 * r} L${-0.7 * r} ${-0.2 * r} Z" fill="#3D8BD3"/><path d="M0 ${-0.95 * r} L${0.7 * r} ${-0.2 * r} L0 ${-0.2 * r} Z" fill="#F25F5C"/><path d="M0 ${0.55 * r} L${-0.7 * r} ${-0.2 * r} L0 ${-0.2 * r} Z" fill="#FFD23F"/>`,
  blumen: (r) => `<path d="M0 ${0.9 * r} V${-0.1 * r} M0 ${0.9 * r} L${-0.5 * r} 0 M0 ${0.9 * r} L${0.5 * r} 0" stroke="#3F8F5B" stroke-width="${0.12 * r}" stroke-linecap="round" fill="none"/>${[[0, -0.45, '#F25F5C'], [-0.55, -0.2, '#FFD23F'], [0.55, -0.2, '#B58AE0']].map(([x, y, f]) => `<circle cx="${x * r}" cy="${y * r}" r="${0.34 * r}" fill="${f}"/><circle cx="${x * r}" cy="${y * r}" r="${0.13 * r}" fill="#fff"/>`).join('')}`,
  // Was es am Tisch zu essen gibt: eine Schüssel oder ein Teller mit dem Essen darin.
  suppe: (r) => `${schuessel(r)}<ellipse cy="${-0.1 * r}" rx="${0.78 * r}" ry="${0.2 * r}" fill="#F2A33A"/><path d="M${-0.3 * r} ${-0.5 * r} q${0.12 * r} ${-0.2 * r} 0 ${-0.4 * r} M${0.2 * r} ${-0.5 * r} q${0.12 * r} ${-0.2 * r} 0 ${-0.4 * r}" fill="none" stroke="#AEBBC7" stroke-width="${0.09 * r}" stroke-linecap="round"/>`,
  brei: (r) => `${schuessel(r)}<ellipse cy="${-0.1 * r}" rx="${0.78 * r}" ry="${0.2 * r}" fill="#FBE8C6"/><circle cx="${0.1 * r}" cy="${-0.12 * r}" r="${0.13 * r}" fill="#E0465A"/>`,
  nudeln: (r) => `${schuessel(r)}<path d="M${-0.7 * r} ${-0.1 * r} q${0.2 * r} ${-0.5 * r} ${0.4 * r} 0 t${0.4 * r} 0 t${0.4 * r} 0 M${-0.55 * r} ${-0.2 * r} q${0.3 * r} ${-0.6 * r} ${0.55 * r} ${-0.1 * r} t${0.5 * r} ${-0.05 * r}" fill="none" stroke="#F3C969" stroke-width="${0.15 * r}" stroke-linecap="round"/><circle cx="${0.05 * r}" cy="${-0.42 * r}" r="${0.16 * r}" fill="#E0465A"/>`,
  obstsalat: (r) => `${schuessel(r)}<circle cx="${-0.42 * r}" cy="${-0.2 * r}" r="${0.24 * r}" fill="#E0465A"/><circle cx="${0.02 * r}" cy="${-0.3 * r}" r="${0.26 * r}" fill="#F6C445"/><circle cx="${0.45 * r}" cy="${-0.2 * r}" r="${0.24 * r}" fill="#5DB075"/><circle cx="${-0.2 * r}" cy="${-0.08 * r}" r="${0.18 * r}" fill="#B58AE0"/><circle cx="${0.25 * r}" cy="${-0.06 * r}" r="${0.18 * r}" fill="#F28C28"/>`,
  pfannkuchen: (r) => `<ellipse cy="${0.55 * r}" rx="${0.95 * r}" ry="${0.3 * r}" fill="#fff" stroke="#AEBBC7" stroke-width="${0.07 * r}"/>${[0.4, 0.15, -0.1].map((y) => `<ellipse cy="${y * r}" rx="${0.7 * r}" ry="${0.22 * r}" fill="#E9B45C" stroke="#C98A4B" stroke-width="${0.06 * r}"/>`).join('')}<ellipse cy="${-0.14 * r}" rx="${0.3 * r}" ry="${0.09 * r}" fill="#E0465A"/>`,
  apfel: (r) => `<path d="M0 ${-0.55 * r} q${0.1 * r} ${-0.3 * r} ${0.3 * r} ${-0.4 * r}" fill="none" stroke="#6B4226" stroke-width="${0.1 * r}" stroke-linecap="round"/><circle cx="${-0.3 * r}" cy="${0.1 * r}" r="${0.62 * r}" fill="#E0465A"/><circle cx="${0.3 * r}" cy="${0.1 * r}" r="${0.62 * r}" fill="#E0465A"/><ellipse cx="${-0.4 * r}" cy="${-0.15 * r}" rx="${0.13 * r}" ry="${0.22 * r}" fill="#fff" opacity=".5"/>`,
  kakao: (r) => `<path d="M${0.55 * r} ${-0.2 * r} q${0.5 * r} ${0.3 * r} 0 ${0.65 * r}" fill="none" stroke="#3D8BD3" stroke-width="${0.16 * r}"/><path d="M${-0.7 * r} ${-0.6 * r} H${0.7 * r} L${0.56 * r} ${0.8 * r} Q0 ${0.95 * r} ${-0.56 * r} ${0.8 * r} Z" fill="#3D8BD3"/><ellipse cy="${-0.6 * r}" rx="${0.7 * r}" ry="${0.18 * r}" fill="#8A5A3A"/>`,
  // Die Bälle aus dem Kugelautomaten im Baumhaus: Blau gehört dem Kind, Rot der Eule, Gelb keinem.
  kugelBlau: (r) => kugel(r, '#3D8BD3'),
  kugelRot: (r) => kugel(r, '#E0524A'),
  kugelGelb: (r) => kugel(r, '#F6C445'),
  // Was der Gast am Teich dabeihat.
  fernglas: (r) => `<rect x="${-0.2 * r}" y="${-0.25 * r}" width="${0.4 * r}" height="${0.4 * r}" fill="#2F3440"/>${[-0.48, 0.48].map((x) => `<rect x="${(x - 0.36) * r}" y="${-0.7 * r}" width="${0.72 * r}" height="${1.4 * r}" rx="${0.2 * r}" fill="#4A5160"/><ellipse cx="${x * r}" cy="${0.62 * r}" rx="${0.36 * r}" ry="${0.16 * r}" fill="#9BD3EA"/>`).join('')}`,
  boot: (r) => `<path d="M${-0.05 * r} ${0.25 * r} V${-0.95 * r} L${0.7 * r} ${0.15 * r} Z" fill="#fff" stroke="#AEBBC7" stroke-width="${0.07 * r}" stroke-linejoin="round"/><path d="M${-0.95 * r} ${0.3 * r} H${0.95 * r} L${0.6 * r} ${0.85 * r} H${-0.6 * r} Z" fill="#F25F5C"/>`,
  kescher: (r) => `<path d="M${-0.85 * r} ${0.9 * r} L${0.1 * r} ${-0.1 * r}" stroke="#8A6248" stroke-width="${0.14 * r}" stroke-linecap="round"/><path d="M${-0.1 * r} ${-0.35 * r} Q${0.2 * r} ${0.6 * r} ${0.75 * r} ${0.1 * r} Z" fill="#9BD3EA" opacity=".8"/><ellipse cx="${0.4 * r}" cy="${-0.4 * r}" rx="${0.55 * r}" ry="${0.4 * r}" transform="rotate(25 ${0.4 * r} ${-0.4 * r})" fill="#DCEEF5" stroke="#3D8BD3" stroke-width="${0.12 * r}"/>`,
  lupe: (r) => `<path d="M${0.25 * r} ${0.25 * r} L${0.85 * r} ${0.85 * r}" stroke="#8A6248" stroke-width="${0.22 * r}" stroke-linecap="round"/><circle cx="${-0.2 * r}" cy="${-0.2 * r}" r="${0.62 * r}" fill="#DCEEF5" stroke="#4A5160" stroke-width="${0.14 * r}"/><path d="M${-0.55 * r} ${-0.3 * r} q${0.1 * r} ${-0.3 * r} ${0.35 * r} ${-0.35 * r}" fill="none" stroke="#fff" stroke-width="${0.1 * r}" stroke-linecap="round"/>`,
  schirm: (r) => `<path d="M0 ${-0.3 * r} V${0.7 * r} q0 ${0.25 * r} ${0.25 * r} ${0.25 * r} t${0.25 * r} ${-0.2 * r}" fill="none" stroke="#8A6248" stroke-width="${0.12 * r}" stroke-linecap="round"/><path d="M${-0.95 * r} ${-0.2 * r} Q0 ${-1.5 * r} ${0.95 * r} ${-0.2 * r} Z" fill="#F25F5C"/><path d="M${-0.32 * r} ${-0.2 * r} Q0 ${-1.5 * r} ${0.32 * r} ${-0.2 * r} Z" fill="#FFD23F"/>`,
  stiefel: (r) => `${[-0.5, 0.42].map((x) => `<path d="M${(x - 0.3) * r} ${-0.9 * r} H${(x + 0.2) * r} V${0.3 * r} H${(x + 0.5) * r} Q${(x + 0.75) * r} ${0.3 * r} ${(x + 0.75) * r} ${0.6 * r} V${0.85 * r} H${(x - 0.3) * r} Z" fill="#F6C445" stroke="#D9A441" stroke-width="${0.06 * r}" stroke-linejoin="round"/>`).join('')}`,
  gast: (r) => `<circle cy="${r * 0.08}" r="${r * 0.92}" fill="#000" opacity=".12"/><circle r="${r * 0.92}" fill="#F6C445"/><circle cx="${-0.32 * r}" cy="${-0.15 * r}" r="${r * 0.11}" fill="${T}"/><circle cx="${0.32 * r}" cy="${-0.15 * r}" r="${r * 0.11}" fill="${T}"/><path d="M${-0.36 * r} ${0.25 * r} Q0 ${0.62 * r} ${0.36 * r} ${0.25 * r}" fill="none" stroke="${T}" stroke-width="${r * 0.1}" stroke-linecap="round"/>`,
};

export function ding(art, r = 42, ...farben) {
  return DING[art](r, ...farben);
}

// Ein Ding groß im Raster 200 × 240, für Antwortkarten und große Bilder.
export function dingBild(art, r = 78) {
  return `<g transform="translate(100 120)">${ding(art, r)}</g>`;
}

// Formen in Alltagsdingen (R4), im Raster 200 × 240.
export const FORMDING = {
  Kreis: dingBild('teller', 84),
  Viereck: `<rect x="24" y="44" width="152" height="152" rx="6" fill="#F27FA8"/><rect x="40" y="60" width="120" height="120" fill="none" stroke="#fff" stroke-width="6" opacity=".7"/>`,
  Dreieck: `<path d="M20 196 H180 L100 44 Z" fill="#F3D9A4" stroke="#C98A4B" stroke-width="12" stroke-linejoin="round"/><path d="M52 176 H148 L100 86 Z" fill="#8CC66B" opacity=".75"/>`,
};

// Ein großer Würfel mit n Augen und der Becher, der ihn verdeckt, im Raster 200 × 240.
export function wuerfel(n) {
  return `<rect x="14" y="38" width="180" height="180" rx="34" fill="#000" opacity=".1"/><rect x="10" y="30" width="180" height="180" rx="34" fill="#fff" stroke="${FARBEN.tellerRand}" stroke-width="5"/>${WUERFEL[n].map(([dx, dy]) => `<circle cx="${100 + dx * 48}" cy="${120 + dy * 48}" r="19" fill="${T}"/>`).join('')}`;
}
export const WUERFELBECHER = `<path d="M30 30 H170 L190 214 Q100 236 10 214 Z" fill="#8A6248"/><path d="M30 30 H170 L173 58 Q100 72 27 58 Z" fill="#6E4C37"/><path d="M52 90 L44 190" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".25"/>`;

// Ein Säckchen, prall oder fast leer, im Raster 200 × 240.
export function saeckchen(voll) {
  const b = voll ? 86 : 50;
  const h = voll ? 150 : 84;
  return `<path d="M${100 - b} 226 Q${100 - b - 14} ${226 - h} ${100 - 22} ${226 - h - 14} H${100 + 22} Q${100 + b + 14} ${226 - h} ${100 + b} 226 Q100 240 ${100 - b} 226 Z" fill="#C9B8E8"/><path d="M${100 - 26} ${226 - h - 14} L${100 - 34} ${226 - h - 44} H${100 + 34} L${100 + 26} ${226 - h - 14} Z" fill="#B58AE0"/><rect x="${100 - 30}" y="${226 - h - 20}" width="60" height="12" rx="6" fill="#6E4C37"/>`;
}

// Die Maus, die sich in der Küche versteckt (R1 bis R3). Um den Nullpunkt, etwa 90 breit.
export function maus() {
  return `<path d="M34 12 q34 6 30 -22" fill="none" stroke="#B7A7A0" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="0" cy="6" rx="40" ry="26" fill="#9A8F8B"/><circle cx="-12" cy="-22" r="13" fill="#9A8F8B"/><circle cx="-12" cy="-22" r="7" fill="#F5A3B5"/>
    <circle cx="-34" cy="-18" r="13" fill="#9A8F8B"/><circle cx="-34" cy="-18" r="7" fill="#F5A3B5"/>
    <circle cx="-26" cy="2" r="5" fill="${T}"/><circle cx="-41" cy="12" r="4.5" fill="#F27FA8"/>`;
}

// Viereckiger Teller als Zehnerfeld: zehn feste Plätze in zwei Reihen zu je fünf.
// Meldet das Bild und die Mittelpunkte der Plätze.
export function zehnerteller(x, y, r = 30) {
  const dx = r * 2.2;
  const b = dx * 5 + r * 0.5;
  const h = dx * 2 + r * 0.5;
  const plaetze = [];
  for (let z = 0; z < 2; z += 1) for (let s = 0; s < 5; s += 1) plaetze.push([x + (s - 2) * dx, y + (z - 0.5) * dx]);
  const bild = `<rect x="${x - b / 2}" y="${y - h / 2 + 6}" width="${b}" height="${h}" rx="${r * 0.8}" fill="#000" opacity=".08"/><rect x="${x - b / 2}" y="${y - h / 2}" width="${b}" height="${h}" rx="${r * 0.8}" fill="${FARBEN.teller}" stroke="${FARBEN.tellerRand}" stroke-width="4"/>${plaetze.map(([px, py]) => `<circle cx="${px}" cy="${py}" r="${r - 2}" fill="${FARBEN.tellerFeld}"/>`).join('')}`;
  return { bild, plaetze };
}

// Fertig-Zeichen: ein runder Weiter-Knopf mit Pfeil, gelb wie alles, womit es weitergeht
// (Gestaltung 5), und deutlich anders als die Daumen für Ja und Nein (UX 4).
export function weiterknopf(x, y, r = 70) {
  const s = r / 70;
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <circle r="70" fill="${FARBEN.weiter}"/><circle r="70" fill="none" stroke="#fff" stroke-width="5" opacity=".5"/>
    <path d="M-34 0 H18 M0 -30 L34 0 L0 30" fill="none" stroke="#fff" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/></g>`;
}

// Daumen: hoch heißt ja, runter heißt nein.
export function daumen(x, y, r = 70, { runter = false, farbe = FARBEN.fertig } = {}) {
  const s = r / 70;
  return `<g transform="translate(${x} ${y}) scale(${s}) ${runter ? 'rotate(180)' : ''}">
    <circle r="70" fill="${farbe}"/><circle r="70" fill="none" stroke="#fff" stroke-width="5" opacity=".5"/>
    <rect x="-40" y="-6" width="20" height="42" rx="6" fill="#fff"/>
    <path d="M-14 -4 Q2 -18 4 -44 Q20 -48 20 -24 L18 -8 H36 Q46 -8 44 4 L38 30 Q36 38 26 38 H-14 Z" fill="#fff"/></g>`;
}

// Karte: immer oben links (UX 9).
export function kartenzeichen(x, y, g = 110) {
  return `<g transform="translate(${x} ${y})"><rect width="${g}" height="${g}" rx="${g * 0.24}" fill="${FARBEN.papier}" stroke="${FARBEN.tinte}" stroke-opacity=".15" stroke-width="3"/>
    <path d="M${g * 0.2} ${g * 0.3} l${g * 0.2} -${g * 0.08} l${g * 0.2} ${g * 0.08} l${g * 0.2} -${g * 0.08} v${g * 0.48} l-${g * 0.2} ${g * 0.08} l-${g * 0.2} -${g * 0.08} l-${g * 0.2} ${g * 0.08} Z" fill="${FARBEN.wiese}" stroke="${FARBEN.tinte}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M${g * 0.4} ${g * 0.22} v${g * 0.48} M${g * 0.6} ${g * 0.3} v${g * 0.48}" stroke="${FARBEN.tinte}" stroke-width="3"/>
    <circle cx="${g * 0.52}" cy="${g * 0.46}" r="${g * 0.07}" fill="#F25F5C"/></g>`;
}

// Punktbild als Antwortkarte (E6): bis sechs wie auf dem Würfel, darüber Ziffern.
const WUERFEL = { 0: [], 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };

function kartenrahmen(x, y, g) {
  return `<rect x="${x + 4}" y="${y + 8}" width="${g}" height="${g}" rx="${g * 0.18}" fill="#000" opacity=".1"/><rect class="rahmen" x="${x}" y="${y}" width="${g}" height="${g}" rx="${g * 0.18}" fill="${FARBEN.papier}" stroke="${FARBEN.tinte}" stroke-opacity=".15" stroke-width="3"/>`;
}

// Eine Zahl als Ziffer auf einer Karte: für die Null und für alles über sechs auf dem Schild der Eule.
export function zahlkarte(x, y, n, g = 190) {
  return `${kartenrahmen(x, y, g)}<text x="${x + g / 2}" y="${y + g * 0.76}" font-size="${g * (n > 9 ? 0.62 : 0.78)}" font-weight="700" text-anchor="middle" fill="${FARBEN.tinte}" font-family="system-ui, sans-serif">${n}</text>`;
}

// Regel: Mehr als sechs steht nie als Punkte da, auf keiner Karte. Eins bis sechs sieht aus wie ein
// Würfel, die Null und alles über sechs ist eine Ziffer.
// feld: eins bis sechs als Punkte in einer Reihe statt als Würfelbild (wenn das Würfelbild die Antwort verriete).
// ziffer: Die Karte liegt neben einer Karte über sechs; dann zeigen alle Karten Ziffern.
export function punktkarte(x, y, n, g = 190, feld = false, ziffer = false) {
  if (ziffer || n < 1 || n > 6) return zahlkarte(x, y, n, g);
  if (!feld) {
    const punkte = WUERFEL[n].map(([dx, dy]) => `<circle cx="${x + g / 2 + dx * g * 0.24}" cy="${y + g / 2 + dy * g * 0.24}" r="${g * 0.085}" fill="${FARBEN.tinte}"/>`).join('');
    return kartenrahmen(x, y, g) + punkte;
  }
  const z = g * 0.16; // Seitenlänge eines Kästchens
  const felder = n > 10 ? 2 : 1;
  const zeichne = (i0, y0) => {
    let aus = `<rect x="${x + g * 0.1}" y="${y0}" width="${z * 5}" height="${z * 2}" rx="${z * 0.2}" fill="#fff" stroke="${FARBEN.tinte}" stroke-opacity=".45" stroke-width="2.5"/>
      <path d="M${x + g * 0.1} ${y0 + z} h${z * 5}${[1, 2, 3, 4].map((s) => ` M${x + g * 0.1 + s * z} ${y0} v${z * 2}`).join('')}" stroke="${FARBEN.tinte}" stroke-opacity=".3" stroke-width="2"/>`;
    for (let i = i0; i < Math.min(n, i0 + 10); i += 1) {
      const k = i - i0;
      aus += `<circle cx="${x + g * 0.1 + z * (0.5 + (k % 5))}" cy="${y0 + z * (0.5 + Math.floor(k / 5))}" r="${z * 0.36}" fill="${FARBEN.tinte}"/>`;
    }
    return aus;
  };
  const hoehe = felder * z * 2 + (felder - 1) * z * 0.5;
  const y0 = y + g / 2 - hoehe / 2;
  return kartenrahmen(x, y, g) + zeichne(0, y0) + (felder === 2 ? zeichne(10, y0 + z * 2.5) : '');
}

// Antwortkarte mit zwei Mengen nebeneinander, etwa zwei Teller (Zerlegen).
export function paarkarte(x, y, [a, b], g = 190, ziffer = false) {
  // Auch hier: mehr als sechs (und die Null) als Ziffer, nie als Punkte. Braucht eine Hälfte eine Ziffer, zeigen beide Ziffern.
  const alle = ziffer || [a, b].some((n) => n < 1 || n > 6);
  const haelfte = (n, mx) => (alle || n < 1 || n > 6
    ? `<text x="${mx}" y="${y + g * 0.62}" font-size="${g * (n > 9 ? 0.3 : 0.4)}" font-weight="700" text-anchor="middle" fill="${FARBEN.tinte}" font-family="system-ui, sans-serif">${n}</text>`
    : Array.from({ length: n }, (_, i) => `<circle cx="${mx + g * (i % 2 === 0 ? -0.09 : 0.09)}" cy="${y + g * (0.2 + 0.15 * Math.floor(i / 2))}" r="${g * 0.055}" fill="${FARBEN.tinte}"/>`).join(''));
  return `${kartenrahmen(x, y, g)}<path d="M${x + g / 2} ${y + g * 0.1} V${y + g * 0.9}" stroke="${FARBEN.tinte}" stroke-opacity=".25" stroke-width="3"/>${haelfte(a, x + g * 0.27)}${haelfte(b, x + g * 0.73)}`;
}

// Antwortkarte mit einem Bild, etwa einer Figur. inhalt wird im Raster 200 × 240 gezeichnet.
export function bildkarte(x, y, inhalt, g = 190) {
  const s = (g * 0.8) / 240;
  return `${kartenrahmen(x, y, g)}<g transform="translate(${x + g / 2 - 100 * s} ${y + g * 0.1}) scale(${s})">${inhalt}</g>`;
}

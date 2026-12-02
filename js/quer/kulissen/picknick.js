// Die Picknickstelle nach dem freigegebenen Verlauf (docs/neubau.md, Abschnitt 13.2): erst eine weite Wiese,
// dann nah nur noch Decke, Teller und Tablett. Diese Datei fasst das DOM nicht an.
//
// Alle Orte stehen in Einheiten der Szene. Ein Platz auf Teller oder Tablett ist ein Quadrat mit der Seite Q.
// Die Dinge liegen immer gleich; nur der Ausschnitt (weit oder nah) hängt vom Bildschirm ab.
import { KOPF_H, MASSSTAB } from '../figuren.js';
import { SPIELER, tier } from '../../besetzung.js';

export const Q = 60;
// Die nahe Ansicht in Plätzen. Es gibt zwei Formen, und der Bildschirm bekommt die, in der ein Platz größer wird:
//   breit  für flache Bildschirme (Telefon quer): Figur, Teller, Tablett, Teller, Figur nebeneinander.
//   hoch   für höhere Bildschirme (Tablet, Rechner): links die Teller von Eule und Gast, daneben das Tablett,
//          und der Teller des Spielers liegt unter dem Tablett. So bleiben nur zehn Spalten nebeneinander.
export const FIGUR = 1.3, ZWISCHEN = 0.25, SPALTEN = 15;
// Höhe: Band oben (Korb, Dose, Sprechblasen), die Reihen mit einem Zwischenraum, Band unten, Leiste für
// Karten, Daumen und Weiter.
export const OBEN = 1, REIHEN = 4, UNTEN = 0.95, LEISTE = 1.35;
export const BREITE = SPALTEN + 2 * ZWISCHEN + 2 * FIGUR; // 18,1
export const HOEHE = OBEN + REIHEN + ZWISCHEN + UNTEN + LEISTE; // 7,55
export const FORMEN = {
  breit: { breite: BREITE, hoehe: HOEHE },
  hoch: { breite: 10 + ZWISCHEN + 2 * FIGUR + 0.2, hoehe: OBEN + REIHEN + ZWISCHEN + 2 + 0.25 + LEISTE }, // 13,05 und 8,85
};
// So viel weiter ist die weite Ansicht.
export const WEIT = 1.35;

const seiteIn = (form, breite, hoehe) => Math.min(breite / FORMEN[form].breite, hoehe / FORMEN[form].hoehe);
// Die Form, in der ein Platz auf diesem Bildschirm am größten wird. Rein.
export const waehleForm = (breite, hoehe) => (seiteIn('hoch', breite, hoehe) > seiteIn('breit', breite, hoehe) ? 'hoch' : 'breit');

// Die Seite eines Platzes in Pixeln: der größte Wert, bei dem alles in Breite und Höhe passt. Rein.
export function platzSeite(breite, hoehe, form = waehleForm(breite, hoehe)) {
  return seiteIn(form, breite, hoehe);
}

// Die zwei Ausschnitte der Szene für einen Bildschirm, als [x, y, breite, hoehe]. Beide haben das
// Seitenverhältnis des Bildschirms und füllen ihn ganz. leiste: die Höhe der Leiste in Pixeln. Rein.
export function ausschnitte(breite, hoehe, form = waehleForm(breite, hoehe)) {
  const F = FORMEN[form], k = seiteIn(form, breite, hoehe), b = (breite / k) * Q, h = (hoehe / k) * Q;
  const nah = [(F.breite * Q - b) / 2, (F.hoehe * Q - h) / 2, b, h];
  const weit = [(F.breite * Q - b * WEIT) / 2, nah[1] - h * (WEIT - 1) * 0.9, b * WEIT, h * WEIT];
  return { nah, weit, seite: k, leiste: LEISTE * k, form };
}

const X_LINKS = FIGUR * Q, X_TABLETT = (FIGUR + 5 + ZWISCHEN) * Q, X_RECHTS = (FIGUR + 10 + 2 * ZWISCHEN) * Q;
const MITTE_Y = (OBEN + (REIHEN + ZWISCHEN) / 2) * Q;
// So groß sitzt jede Figur neben ihrem Teller.
// Der Maßstab dieser Kulisse; wie groß ein Tier darin steht, sagt sein Profil (MASSSTAB).
const MASS = (wer) => 0.5 * Math.min(1.04, MASSSTAB[wer] ?? 1); // im Sitzen ist der Bär nicht so viel größer

// Die Anordnung. gast: die Figur des Gasts oder null. Ohne Gast liegt der Teller der Eule mittig.
export function anordnung(gast = null, form = 'breit') {
  const F = FORMEN[form], hoch = form === 'hoch', oben = OBEN * Q, mitte = MITTE_Y - Q;
  const teller = {
    eule: { x: X_LINKS, y: gast ? oben : mitte },
    spieler: hoch ? { x: X_TABLETT, y: oben + (REIHEN + ZWISCHEN) * Q } : { x: X_RECHTS, y: mitte },
    0: { x: X_LINKS, y: oben + (2 + ZWISCHEN) * Q },
  };
  const sitz = (wer, x, y) => ({ x, y, s: MASS(wer), t: { x, y } });
  return {
    id: 'picknick', q: Q, gast, form, breite: F.breite * Q, hor: -1.1 * Q, bs: 0.5, vb: ausschnitte(1600, 900, form).weit.join(' '),
    teller, tablett: { x: X_TABLETT, y: oben + (hoch ? 0 : ZWISCHEN / 2) * Q },
    eule: sitz('eule', 0.65 * Q, teller.eule.y + 2 * Q),
    spieler: sitz(SPIELER, teller.spieler.x + (hoch ? 5.75 : 5.5) * Q, teller.spieler.y + (hoch ? 2.15 : 2.3) * Q),
    gaeste: [sitz(gast, (gast === 'fuchs' ? 0.5 : 0.65) * Q, teller[0].y + 2 * Q)],
    decke: { x: 0.3 * Q, y: -0.15 * Q, b: (F.breite - 0.6) * Q, h: (F.hoehe - LEISTE + 0.2) * Q },
    muell: { x: (F.breite + 1.8) * Q, y: 1.4 * Q }, baum: { x: -1.7 * Q, y: -0.9 * Q, s: 0.3 },
    aus: -16 * Q, rechts: 34 * Q,
  };
}

// Wo die Sachen einer Figur liegen: neben ihrem Teller, bei der Eule im Band oben, beim Gast im Band unten,
// beim Spieler über und unter seinem Teller.
function sachen(L, sitz) {
  const t = L.teller[sitz];
  if (sitz === 'eule') {
    const y = t.y - 0.5 * Q;
    return { rucksack: [t.x + 0.5 * Q, y], becher: [t.x + 1.5 * Q, y + 0.3 * Q], tuch: [t.x + 2.4 * Q, y + 0.05 * Q], korb: [t.x + 3.5 * Q, y + 0.1 * Q], dose: [t.x + 4.5 * Q, y + 0.2 * Q] };
  }
  // In der hohen Form liegen die Sachen des Spielers über seiner Figur, rechts neben dem Tablett.
  if (sitz === 'spieler' && L.form === 'hoch') return { rucksack: [t.x + 5.75 * Q, t.y - 3.3 * Q], becher: [t.x + 5.7 * Q, t.y - 2.0 * Q], tuch: [t.x + 5.7 * Q, t.y - 1.0 * Q] };
  if (sitz === 'spieler') return { rucksack: [t.x + 4.4 * Q, t.y - 0.55 * Q], becher: [t.x + 3.6 * Q, t.y + 2.85 * Q], tuch: [t.x + 2.6 * Q, t.y + 2.55 * Q] };
  const y = t.y + 2.5 * Q;
  return { rucksack: [t.x + 0.5 * Q, y], becher: [t.x + 1.5 * Q, y + 0.3 * Q], tuch: [t.x + 2.4 * Q, y + 0.05 * Q] };
}

// Ein Ort der Picknickstelle als { x, y, rx, ry }, oder null, wenn die Bühne ihn selbst kennt.
//   'teller:hase'  die Mitte ihres Tellers   'teller:hase:3'  der vierte Platz darauf (0 bis 9)
//   'tablett'      die Mitte des Tabletts     'tablett:7'      der achte Platz darauf (0 bis 19)
//   'becher:hase', 'tuch:hase', 'rucksack:hase', 'korb', 'dose'   wo die Sachen liegen
//   'steh:hase'    wo sie steht, bevor die Decke liegt          'mund:hase'  ihr Kopf
//   'decke', 'ecke:0', 'muell', 'links', 'rechts', 'an:tablett', 'an:…'  (wo die Eule steht, um dort etwas zu tun)
export function ort(o, b) {
  const L = b.L, [a, wer, nr] = String(o).split(':'), sitz = b.sitz[wer];
  const platz = (t, i, rx = Q / 2) => ({ x: t.x + ((i % 5) + 0.5) * Q, y: t.y + (Math.floor(i / 5) + 0.5) * Q, rx, ry: rx });
  if (a === 'teller') return nr == null ? { x: L.teller[sitz].x + 2.5 * Q, y: L.teller[sitz].y + Q, rx: 2.5 * Q, ry: Q } : platz(L.teller[sitz], Number(nr));
  // Zum Vergleichen rücken zwei Teller übereinander auf das leere Tablett: 'vergleich:0' oben, 'vergleich:1' unten.
  if (a === 'vergleich') {
    const t = { x: L.tablett.x, y: L.tablett.y + Number(wer) * 2 * Q };
    return nr == null ? { x: t.x + 2.5 * Q, y: t.y + Q, rx: 2.5 * Q, ry: Q } : platz(t, Number(nr));
  }
  // Eng zusammengeschoben auf dem eigenen Teller: 'eng:hase:3'.
  if (a === 'eng') return { x: L.teller[sitz].x + (1.7 + (Number(nr) % 4) * 0.42) * Q, y: L.teller[sitz].y + (0.6 + Math.floor(Number(nr) / 4) * 0.4) * Q, rx: Q / 2, ry: Q / 2 };
  if (a === 'tablett') return wer == null ? { x: L.tablett.x + 2.5 * Q, y: L.tablett.y + 2 * Q, rx: 2.5 * Q, ry: 2 * Q } : platz(L.tablett, Number(wer));
  if (['becher', 'tuch', 'rucksack'].includes(a)) { const [x, y] = sachen(L, sitz)[a]; return { x, y, rx: 0.4 * Q, ry: 0.4 * Q }; }
  if (a === 'korb' || a === 'dose') { const [x, y] = sachen(L, 'eule')[a]; return { x, y, rx: 0.5 * Q, ry: 0.4 * Q }; }
  if (a === 'steh') {
    const p = b.sitzOrt(sitz), nachRechts = sitz === 'spieler';
    return { x: p.x + (nachRechts ? 0.9 : -0.9) * Q, y: p.y - 0.3 * Q, rx: 40, ry: 20 };
  }
  if (a === 'mund') { const f = b.ort(wer); return { x: f.x, y: f.y - f.ry * 0.3, rx: 20, ry: 20 }; }
  if (a === 'decke') return { x: L.decke.x + L.decke.b / 2, y: L.decke.y + L.decke.h / 2, rx: L.decke.b / 2, ry: L.decke.h / 2 };
  // Die Ecke der Decke, die noch umgeschlagen ist: 0 unten rechts beim Spieler, 1 oben links bei der Eule.
  if (a === 'ecke') return { x: L.decke.x + (wer === '0' ? L.decke.b - 40 : 40), y: L.decke.y + (wer === '0' ? L.decke.h - 40 : 40), rx: 50, ry: 50 };
  if (a === 'muell') return { x: L.muell.x, y: L.muell.y - 0.6 * Q, rx: 0.6 * Q, ry: 0.7 * Q };
  if (a === 'links') return { x: L.aus, y: L.eule.y, rx: 40, ry: 20 };
  if (a === 'rechts') return { x: L.rechts, y: L.spieler.y, rx: 40, ry: 20 };
  if (a === 'an') {
    // Die Eule landet neben dem Ort, damit sie ihn nicht verdeckt: links davon, beim Tablett darüber.
    const ziel = String(o).slice(3), p = b.ort(ziel);
    if (ziel === 'tablett') return { x: p.x, y: p.y - 2 * Q + 0.2 * Q, rx: 40, ry: 20 };
    return { x: p.x - 0.7 * Q, y: p.y + 0.45 * Q, rx: 40, ry: 20 };
  }
  return null;
}

// In welcher Ebene der Bühne ein Ding liegt. Flaches liegt unter den Figuren.
export const EBENE = { decke: 'sitze', deckeknick: 'sitze', deckehoch: 'sitze', deckehochknick: 'sitze', teller10: 'faecher', tablett20: 'faecher', tuch: 'faecher', knuell: 'faecher' };

// Wie hoch der Kopf einer Figur wirklich reicht (Ohren), für die Sprechblase.
export const kopfHoehe = (wer) => ({ hase: 250, fuchs: 204, baer: 197 })[tier(wer)] ?? KOPF_H[wer];

// Der Hintergrund als SVG-Text: { welt, sitze }. Die Blumen stehen immer gleich und nie auf der Decke.
export function male(L) {
  const d = L.decke, b = L.baum, m = L.muell;
  let blumen = '';
  { let s = 23; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const farben = ['#fff', '#ffd23f', '#ff8fb3', '#b48cff'];
    for (let i = 0; i < 90; i += 1) {
      const x = (r() * 46 - 14) * Q, y = L.hor + 20 + r() * 16 * Q;
      if (x > d.x - 40 && x < d.x + d.b + 40 && y > d.y - 30 && y < d.y + d.h + 50) continue;
      if (Math.abs(x - m.x) < 70 && Math.abs(y - m.y) < 110) continue;
      const g = 0.35 + r() * 0.3;
      blumen += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${g.toFixed(2)})"><path d="M0 0V-18" stroke="#3f8a33" stroke-width="3"/><g fill="${farben[Math.floor(r() * 4)]}"><circle cx="-6" cy="-20" r="6"/><circle cx="6" cy="-20" r="6"/><circle cx="0" cy="-26" r="6"/><circle cx="0" cy="-14" r="6"/></g><circle cx="0" cy="-20" r="4" fill="#f2b23a"/></g>`;
    }
  }
  const welt = `
  <rect x="-6000" y="-6000" width="12000" height="${L.hor + 6000}" fill="url(#himmel)"/>
  <circle cx="${24 * Q}" cy="${L.hor - 4.2 * Q}" r="${Q * 1.3}" fill="url(#sonne)"/><circle cx="${24 * Q}" cy="${L.hor - 4.2 * Q}" r="${Q * 0.6}" fill="#ffd23f"/>
  <g class="wolke"><g fill="#fff" transform="translate(0 ${L.hor - 5.5 * Q}) scale(.6)"><ellipse cx="200" cy="120" rx="80" ry="34"/><ellipse cx="250" cy="100" rx="60" ry="40"/><ellipse cx="150" cy="110" rx="50" ry="30"/></g></g>
  <path d="M-6000 ${L.hor + 10} Q-300 ${L.hor - 90} 300 ${L.hor - 20} T1500 ${L.hor - 40} T6000 ${L.hor} V${L.hor + 60} H-6000Z" fill="#a9d98f"/>
  <rect x="-6000" y="${L.hor}" width="12000" height="9000" fill="url(#wiese)"/>
  <g transform="translate(${b.x} ${b.y}) scale(${b.s})">
    <path d="M-30 0 Q-20 -120 -40 -260 L40 -260 Q20 -120 34 0Z" fill="#8b5a2b"/>
    <g fill="#4f9a3a"><circle cx="0" cy="-330" r="120"/><circle cx="-110" cy="-270" r="90"/><circle cx="120" cy="-260" r="100"/><circle cx="60" cy="-380" r="90"/></g>
    <g fill="#62b04a"><circle cx="-40" cy="-360" r="70"/><circle cx="90" cy="-310" r="60"/><circle cx="-120" cy="-290" r="44"/></g>
    <ellipse cx="0" cy="6" rx="120" ry="18" fill="#3f8a33" opacity=".35"/>
  </g>
  ${blumen}
  <g transform="translate(${m.x} ${m.y})"><ellipse cx="0" cy="2" rx="${0.5 * Q}" ry="8" fill="#0002"/><path d="M-24 0 L-30 -66 H30 L24 0Z" fill="#6f7f8c" stroke="#4c5a66" stroke-width="3" stroke-linejoin="round"/><path d="M-12 -58 V-8 M0 -58 V-8 M12 -58 V-8" stroke="#4c5a66" stroke-width="3" opacity=".6"/><ellipse cx="0" cy="-66" rx="32" ry="8" fill="#2f3840"/><ellipse cx="0" cy="-66" rx="32" ry="8" fill="none" stroke="#4c5a66" stroke-width="3"/></g>
  <rect class="nahgrund" x="-6000" y="-6000" width="12000" height="12000" fill="#6cba55"/>`;
  return { welt, sitze: '' };
}

// Die Kulisse für einen Besuch. gast: die Figur des Gasts oder null. fuer(breite, hoehe) liefert dieselbe
// Kulisse in der Form, die auf den Bildschirm passt; die Bühne ruft es beim Aufbau.
export function picknickstelle(gast = null, form = 'breit') {
  return {
    id: 'picknick', LAYOUT: anordnung(gast, form), male, ort, EBENE, kopfHoehe,
    // In der hohen Form hat die Decke ein anderes Maß; die Bühne nimmt dann dieses Bild.
    ARTEN: form === 'hoch' ? { decke: 'deckehoch', deckeknick: 'deckehochknick' } : {},
    ausschnitte: (b, h) => ausschnitte(b, h, form),
    fuer: (b, h) => picknickstelle(gast, waehleForm(b, h)),
  };
}

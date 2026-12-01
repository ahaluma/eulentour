// Der Wegweiser an der Kreuzung und was zwischen den Vorhaben auf der Bühne geschieht (docs/umsetzung.md
// 5.8, Paket 1d): das Bild der Kreuzung, die Wahl des Kindes, die Wahl der Eule, der Gang, die müde Eule.
// js/tag.js ruft diese Funktionen; in den Tests stehen an ihrer Stelle Attrappen.
import { kreuzung, aufDerBank, WEGWEISER, SCHILD, ZEICHEN } from './kulissen.js';
import { figur } from './bilder.js';
import { Abbruch } from './buehne.js';
import { STILLE } from './antwort.js';

// Wohin ein Weg führt, als Ende eines Satzes („Wir gehen zur Wiese.“).
export const ZU = { zuhause: 'nach Hause', picknick: 'zur Wiese', teich: 'zum Teich', spielplatz: 'zum Spielplatz', bach: 'zum Bach', kreuzung: 'zur Kreuzung' };
export const WAHL_SATZ = 'Wohin gehen wir?';
export const HEIM_SATZ = 'Tschüss! Bis bald!';
export const MUEDE_SATZE = ['Ich bin ein Nachttier, am Tag schlafe ich.', 'Ich bin langsam müde und muss schlafen.', 'Morgen treffen wir uns wieder.'];

// Das Bild der Kreuzung mit den Gästen auf der Bank. grau: Plätze, die noch nicht gebaut sind.
export function zeigeKreuzung(s, { gaeste = [], grau = [] } = {}) {
  s.zeigeKulisse(kreuzung({ grau }));
  s.setzeGaeste(aufDerBank(gaeste));
}

// Tippflächen über den Schildern: ein leeres Bild in der Größe des Schilds, damit sein Schein leuchtet.
function flaechen(plaetze) {
  return plaetze.map((p) => {
    const [x, y] = WEGWEISER[p].mitte;
    return { bild: '', x: x - SCHILD.b / 2, y: y - SCHILD.h / 2, b: SCHILD.b, h: SCHILD.h, g: 1 };
  });
}

// Wartet, bis das Kind ein Schild antippt. Ein Tipp auf die Eule wiederholt die Frage. Liefert den Platz
// oder null, wenn das Kind die Kreuzung verlässt (Knopf oben links).
async function tippeSchild(s, e, plaetze, satz) {
  s.stelle(flaechen(plaetze));
  s.beiEule = () => e.ruf(satz);
  s.beiKarte = () => s.wartend?.abbrechen();
  s.dran(true);
  let i = null;
  try {
    i = await s.waehleDing();
  } catch (fehler) {
    if (!(fehler instanceof Abbruch)) throw fehler;
  }
  s.dran(false);
  s.stelle([]);
  s.beiEule = () => {};
  return i == null ? null : plaetze[i];
}

// Das Kind wählt (5.8, Schritt 2). wege: [{ platz, gebaut }]; heim: Das Haus oben heißt „heimgehen“, solange
// das Zuhause nicht gebaut ist. Liefert den Platz, 'heim' oder null.
export async function kindWaehlt(s, e, { wege, heim = true, satz = WAHL_SATZ }) {
  const plaetze = wege.filter((w) => w.gebaut).map((w) => w.platz);
  if (heim && !plaetze.includes('zuhause')) plaetze.push('zuhause');
  await e.sag(satz);
  const wahl = await tippeSchild(s, e, plaetze, satz);
  if (wahl === 'zuhause' && heim && !wege.some((w) => w.platz === 'zuhause' && w.gebaut)) return 'heim';
  return wahl;
}

// Die Eule wählt (5.8, Schritt 2): Sie sagt ihren Wunsch und „Nächstes Mal bist du dran.“, ihr Schild
// leuchtet. Bietet sie zwei Wege an (D9), wählt das Kind zwischen beiden; ohne Antwort gilt ihr Wunsch.
export async function euleWaehlt(s, e, { ziel, zweites = null, satz }) {
  if (!zweites) {
    s.stelle(flaechen([ziel]));
    s.leuchteDing(0, true);
    await e.sag(satz);
    s.stelle([]);
    return ziel;
  }
  await e.sag('Ich weiß zwei schöne Wege. Such du aus!');
  const genug = setTimeout(() => s.wartend?.abbrechen(), STILLE.frage);
  const wahl = await tippeSchild(s, e, [ziel, zweites], WAHL_SATZ);
  clearTimeout(genug);
  return wahl ?? ziel;
}

// Der Gang zum nächsten Platz: Die Eule sagt, wohin, dann wird es kurz dunkel.
export async function gehe(s, e, nach) {
  await e.sag(`Wir gehen ${ZU[nach] ?? 'weiter'}.`);
  s.svg?.animate?.([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' });
  await s.warte(420);
}

// Am Ende eines Gangs: Die neue Szene wird wieder hell.
export function hell(svg) {
  for (const a of svg?.getAnimations?.() ?? []) a.cancel();
}

// Die Eule ist müde (5.8, Schritt 6): halb geschlossene Augen, ihr Satz, die Gäste gehen heim.
export async function muede(s, e) {
  s.eulenbild.innerHTML = `<g transform="translate(10 520) scale(1.45)">${figur('eule', { muede: true })}</g>`;
  for (const satz of MUEDE_SATZE) await e.sag(satz);
  s.setzeGaeste([]);
  await e.sag('Tschüss!');
}

// Das Kind geht heim (5.8, Schritt 7): Die Gäste packen ihre Rucksäcke, die Eule verabschiedet sich.
export async function heim(s, e) {
  s.setzeGaeste([]);
  await e.sag(HEIM_SATZ);
}

// Nach dem Heimgehen lädt die Eule manchmal ins Baumhaus ein (E33). Das Kind darf ablehnen; ohne Antwort
// geht es nicht hinein.
export async function einladen(s, e) {
  await e.sag('Ich habe eine Idee. Spielst du mit mir im Baumhaus?');
  const genug = setTimeout(() => s.wartend?.abbrechen(), STILLE.frage);
  let ja = false;
  try {
    ja = await s.jaNein();
  } catch (fehler) {
    if (!(fehler instanceof Abbruch)) throw fehler;
  }
  clearTimeout(genug);
  s.raeumeAntworten?.();
  return ja === true;
}

// Am Zuhause (5.8, Schritt 5): „Bleibst du zu Hause, oder gehen wir noch mal raus?“ Zwei Bilder, ohne
// Wertung: das Haus heißt bleiben, das Schild zur Wiese heißt raus. Ohne Antwort geht es weiter.
export async function bleiben(s, e) {
  const satz = 'Bleibst du zu Hause, oder gehen wir noch mal raus?';
  await e.sag(satz);
  s.stelle([
    { bild: `<g transform="translate(100 120) scale(1.3)">${haus}</g>`, x: 360, y: 260, g: 1.2 },
    { bild: `<g transform="translate(100 120) scale(1.3)">${weg}</g>`, x: 1000, y: 260, g: 1.2 },
  ]);
  const genug = setTimeout(() => s.wartend?.abbrechen(), STILLE.frage);
  let i = null;
  try {
    i = await s.waehleDing();
  } catch (fehler) {
    if (!(fehler instanceof Abbruch)) throw fehler;
  }
  clearTimeout(genug);
  s.stelle([]);
  return i === 0;
}

const haus = ZEICHEN.zuhause;
const weg = '<path d="M-60 50 Q-10 0 10 -10 T60 -50" fill="none" stroke="#EAD9B8" stroke-width="26" stroke-linecap="round"/><circle cx="40" cy="-40" r="16" fill="#FFF3C4"/>';

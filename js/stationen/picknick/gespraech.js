// Welche Gespräche Teil 6 des Picknicks führt, wer gefragt wird und für welche Fähigkeit eine Antwort zählt
// (docs/picknick-verlauf.md Teil 4 bis 6, docs/neubau.md Abschnitt 13.3 und 13.4). Rein: fasst kein DOM an.
import { SPIELER, schluessel, istOffen, istGemeistert } from '../../lernstand.js';
import { verteilung } from './besuch.js';

// Der Spieler wird je Besuch zwei- bis dreimal gefragt (Teil 4 mitgezählt), in zwei bis vier Gesprächen.
export const FRAGEN_MIN = 2, FRAGEN_MAX = 3, GESPRAECHE_MIN = 2, GESPRAECHE_MAX = 4;
// „Nur kleine Mengen“: Dann geht es für den Spieler nur um Mengen bis fünf.
export const KLEIN = 5;
// Ein Gast irrt sich bei einer Frage an die Gruppe in einem von drei Fällen, immer um eins.
export const GAST_IRRT = 1 / 3;
// So lange hat der Spieler bei einer Frage an die Gruppe Zeit, bevor der Gast oder die Eule antwortet.
export const GRUPPE_MS = 6000;

// Welche Gespräche zu welcher Lage nach dem Verteilen passen (Tabelle in Teil 6 des Verlaufs).
export const PASSEND = {
  gleichLeer: ['6a', '6c', '6e'],
  gleichRest: ['6a', '6b', '6f'],
  mehrRest: ['6a', '6b', '6c', '6d'],
  mehrLeer: ['6a', '6c', '6d', '6f'],
};
export const SCHRITT = { '6a': 'PK.teller', '6b': 'PK.rest', '6c': 'PK.mehr', '6d': 'PK.geben', '6e': 'PK.gleich', '6f': 'PK.gerecht' };

export function lageArt(lage) {
  const v = verteilung(lage);
  return `${v.gleich ? 'gleich' : 'mehr'}${v.rest ? 'Rest' : 'Leer'}`;
}

// Jede Fassung jedes Gesprächs. art sagt, wer gefragt wird (Abschnitt 13.4):
//   spieler       Frage mit Namen an den Spieler; zählt zu seinen zwei bis drei Fragen
//   gruppe        Frage ohne Namen; antwortet das Kind nicht, antwortet der Gast (ohne Gast die Eule)
//   spielerFragt  die Figur des Spielers fragt den Gast
//   ohne          das Gespräch läuft unter den Figuren
//   frei          eine Bitte an den Spieler ohne falsche Antwort
// gast: Die Fassung gibt es nur mit Gast. geht(v, c): Passt sie zur Verteilung v? c: { gast, klein }.
const S = SPIELER;
const klein = (c, n) => !c.klein || n <= KLEIN;
// Wer bittet oder gibt: der Gast, ohne Gast die Eule.
export const gegenueber = (c) => c.gast ?? 'eule';
const FASSUNGEN = {
  '6a': {
    A: { art: 'spieler', geht: (v, c) => v.n[S] >= 1 && klein(c, v.n[S]) },
    B: { art: 'spieler', gast: true, geht: (v, c) => v.n[S] >= 1 && klein(c, v.n[S]) },
    C: { art: 'spieler', gast: true, geht: (v, c) => v.n[c.gast] >= 1 && klein(c, v.n[c.gast]) },
    D: { art: 'spielerFragt', gast: true, geht: (v, c) => v.n[c.gast] >= 1 },
    E: { art: 'gruppe', geht: (v) => v.n.eule >= 1 },
  },
  '6b': {
    A: { art: 'spieler', geht: (v, c) => v.rest >= 1 && klein(c, v.rest) },
    B: { art: 'spieler', gast: true, geht: (v, c) => v.rest >= 1 && klein(c, v.rest) },
    C: { art: 'gruppe', geht: (v) => v.rest >= 1 },
    D: { art: 'spieler', gast: true, geht: (v, c) => v.rest >= 1 && klein(c, v.rest) },
  },
  '6c': {
    A: { art: 'spieler', gast: true, geht: (v, c) => v.n[S] !== v.n[c.gast] },
    B: { art: 'spieler', gast: true, geht: (v) => Object.values(v.n).filter((x) => x === v.max).length === 1 },
    C: { art: 'gruppe', geht: () => true },
    // Die Behauptung des Gasts stimmt, wenn er allein am wenigsten hat, und stimmt nicht, wenn ein anderer weniger hat.
    D: { art: 'spieler', gast: true, geht: (v, c) => v.n[c.gast] > v.min || Object.values(v.n).filter((x) => x === v.min).length === 1 },
    E: { art: 'spielerFragt', gast: true, geht: (v, c) => v.n[c.gast] !== v.n.eule },
  },
  '6d': {
    A: { art: 'spieler', geht: (v, c) => v.n[S] - v.n[gegenueber(c)] >= 2 && v.n[gegenueber(c)] < 10 },
    B: { art: 'spieler', gast: true, geht: (v, c) => v.n[c.gast] >= 1 && v.n[c.gast] <= 3 && v.max > v.n[c.gast] && v.rest + v.n[S] >= 2 },
    C: { art: 'ohne', geht: (v, c) => v.n[gegenueber(c)] - v.n[S] >= 2 && v.n[S] < 9 },
    D: { art: 'frei', geht: (v) => v.rest >= 2 && v.rest <= KLEIN },
  },
  '6e': {
    A: { art: 'gruppe', gast: true, geht: (v) => v.n.eule >= 2 && v.n.eule <= 6 },
    B: { art: 'spieler', geht: (v) => v.n.eule >= 2 && v.n.eule <= 6 },
    C: { art: 'spieler', gast: true, geht: (v, c) => v.n[c.gast] >= 2 && v.n[c.gast] <= 6 },
    D: { art: 'spieler', gast: true, geht: (v, c) => v.n[c.gast] >= 3 },
  },
  '6f': {
    // Geht das auf? Entweder wird der Rest verteilt, oder die Teller werden ausgeglichen.
    A: { art: 'spieler', geht: (v) => (v.gleich && v.rest >= 1) || (!v.gleich && v.rest === 0 && v.max - v.min <= 4) },
    B: { art: 'spieler', geht: (v, c) => v.gleich && v.rest >= 1 && v.max >= 1 && klein(c, v.rest) },
    C: { art: 'frei', gast: true, geht: (v) => v.gleich && v.rest >= 2 && v.rest <= 12 },
    D: { art: 'ohne', geht: (v) => v.gleich && v.rest === 1 },
  },
};
export const GESPRAECHE = FASSUNGEN;

const aus = (liste, zufall) => liste[Math.min(liste.length - 1, Math.floor(zufall() * liste.length))];

// Das nächste Gespräch, oder null, wenn Teil 6 zu Ende ist. Rein.
//   bisher  { gefragt, gespielt: ['6a', …] }: so oft wurde der Spieler in diesem Besuch schon gefragt
//   c       { gast, klein, vor, zuletzt }: vor ist die Menge der Schritte, die die Auswahl der Welt für den
//           Spieler vorsieht (rollen); zuletzt nennt je Gespräch die Fassung des letzten Besuchs
export function naechstesGespraech(lage, bisher, zufall, c = {}) {
  const v = verteilung(lage), { gefragt, gespielt } = bisher;
  const frei = GESPRAECHE_MAX - gespielt.length, fehlt = FRAGEN_MIN - gefragt;
  if (frei <= 0) return null;
  // Genug geredet: Nach zwei Gesprächen und zwei Fragen an den Spieler ist bei jedem zweiten Mal Schluss.
  if (gespielt.length >= GESPRAECHE_MIN && fehlt <= 0 && (gefragt >= FRAGEN_MAX || zufall() < 0.5)) return null;
  const moeglich = (gespraeche, { wiederholt = false, alleMengen = false } = {}) => gespraeche.flatMap((g) => Object.entries(FASSUNGEN[g])
    .filter(([f, x]) => (!x.gast || c.gast) && x.geht(v, alleMengen ? { ...c, klein: false } : c)
      && (wiederholt || f !== c.zuletzt?.[g]) && (x.art === 'spieler' ? darfSpieler : !mussSpieler))
    .map(([f, x]) => ({ g, f, art: x.art, schritt: SCHRITT[g] })));
  const passend = PASSEND[lageArt(lage)].filter((g) => !gespielt.includes(g));
  // Die erste Mathefrage eines Besuchs geht immer mit Namen an den Spieler; erst danach kommen andere. Gehen
  // die Gespräche zur Neige, bevor er oft genug gefragt wurde, ist er ebenfalls an der Reihe.
  const mussSpieler = gefragt === 0 || (fehlt > 0 && Math.min(frei, passend.length) <= fehlt), darfSpieler = gefragt < FRAGEN_MAX;
  // In der Reihenfolge des Verlaufs: das erste ist eines der beiden frühesten, dann die, die danach kommen.
  const danach = gespielt.length ? passend.filter((g) => g > gespielt.at(-1)) : passend.slice(0, 2);
  // Passt so nichts, lockert sich eines nach dem anderen: die Reihenfolge, die Fassung vom letzten Besuch,
  // die Grenze für kleine Mengen. Muss der Spieler noch gefragt werden, darf zuletzt ein Gespräch noch
  // einmal kommen, aber nicht dasselbe zweimal hintereinander.
  let wahl = [];
  for (const versuch of [() => moeglich(danach), () => moeglich(passend), () => moeglich(passend, { wiederholt: true }), () => moeglich(passend, { wiederholt: true, alleMengen: true }),
    () => (mussSpieler ? moeglich(PASSEND[lageArt(lage)].filter((g) => g !== gespielt.at(-1)), { wiederholt: true, alleMengen: true }) : [])]) {
    wahl = versuch();
    if (wahl.length) break;
  }
  if (!wahl.length) return null;
  // Solange dem Spieler Fragen fehlen, kommen Fragen an ihn zuerst; dann, was die Auswahl der Welt vorsieht.
  const rang = (x) => (fehlt > 0 && x.art === 'spieler' ? 0 : 2) + (c.vor?.has(x.schritt) ? 0 : 1);
  const bester = Math.min(...wahl.map(rang));
  const gespraech = aus([...new Set(wahl.filter((x) => rang(x) === bester).map((x) => x.g))], zufall);
  return aus(wahl.filter((x) => x.g === gespraech && rang(x) === bester), zufall);
}

// Die Gespräche eines Besuchs, wenn sich die Verteilung dabei nicht ändert. Im Spiel fragt Teil 6 nach
// jedem Gespräch neu (naechstesGespraech), weil Ausgleichen die Lage ändert. Rein.
export function waehleGespraeche(lage, stand, zufall, c = {}) {
  const bisher = { gefragt: c.gefragt ?? 0, gespielt: [] }, liste = [];
  for (;;) {
    const g = naechstesGespraech(lage, bisher, zufall, c);
    if (!g) return liste;
    liste.push(g);
    bisher.gespielt.push(g.g);
    if (g.art === 'spieler') bisher.gefragt += 1;
  }
}

// ---------- Wofür eine Antwort zählt

export const raumVon = (n) => (n <= 3 ? 3 : n <= 5 ? 5 : n <= 10 ? 10 : 20);

// Zählt die Fähigkeit im Lernstand gerade? Nur was offen oder gemeistert ist, wird gewertet, und nichts,
// was heute schon in einem anderen Gewand gewertet wurde.
function zaehlt(k, id, raum) {
  const f = k.inhalt.faehigkeit[id];
  if (f.zahlenraeume.length && !f.zahlenraeume.includes(raum)) return null;
  const key = schluessel(id, f.zahlenraeume.length ? raum : null);
  if (!istOffen(k.inhalt, k.stand, key) && !istGemeistert(k.stand, key)) return null;
  if (k.tag?.geuebt?.[id] && k.tag.geuebt[id] !== k.vorhaben.gewand) return null;
  return key;
}

// Eine Wertung { schritt, key, perspektive } oder null. moeglich: [[Fähigkeit, Perspektive], …]. Es zählt
// die erste Fähigkeit der Reihe, die noch offen ist; ist keine offen, die letzte, wenn sie gemeistert ist.
export function wertung(k, schritt, moeglich, n) {
  const raum = raumVon(n);
  const da = moeglich.map(([id, p]) => ({ id, p, key: zaehlt(k, id, raum) })).filter((x) => x.key);
  const offen = da.find((x) => !istGemeistert(k.stand, x.key)) ?? da.at(-1);
  return offen ? { schritt, key: offen.key, perspektive: offen.p } : null;
}

// „Wie viele sind es?“: Wer richtig antwortet, zeigt Zahlwortreihe, Eins-zu-eins-Zählen und Anzahl zugleich.
// Gewertet wird die unterste Fähigkeit dieser Reihe, die noch offen ist. pr: Der Spieler prüft die Zahl eines
// anderen. an: Es geht um den Teller eines anderen. Über zehn zählt „Zählen bis 20“.
export function wertungZaehlen(k, schritt, n, { pr = false, an = false } = {}) {
  if (n > 10) return wertung(k, schritt, [['Z21', pr ? 'Pr' : 'Ma']], n);
  return wertung(k, schritt, pr ? [['Z3', 'Pr'], ['Z4', 'Pr'], ['Z6', 'Pr']] : [['Z3', 'Ma'], ['Z4', 'Ma'], ['Z6', an ? 'An' : 'Er']], n);
}

// Drei Zahlenkarten: die passende Zahl und zwei Nachbarn (eins oder zwei daneben), aufsteigend. Rein.
export function dreiKarten(n, zufall, { min = 1, max = 20 } = {}) {
  const paare = [[-1, 1], [-2, -1], [1, 2], [-2, 1], [-1, 2]].map((p) => p.map((d) => n + d)).filter((p) => p.every((x) => x >= min && x <= max));
  return [n, ...aus(paare, zufall)].sort((a, b) => a - b);
}

// Was ein Gast auf eine Frage nach einer Zahl sagt: in einem von drei Fällen um eins daneben. Rein.
export function gastZahl(n, zufall, { max = 20 } = {}) {
  if (zufall() >= GAST_IRRT) return { zahl: n, passt: true };
  const daneben = [n - 1, n + 1].filter((x) => x >= 1 && x <= max);
  return { zahl: aus(daneben, zufall), passt: false };
}

// Die Aufgabentypen der Schule (docs/schule.md): Übungsseiten auf dem Stand einer starken dritten Klasse,
// am Hamburger Bildungsplan Mathematik Grundschule ausgerichtet. Jede Aufgabe wird aus dem Zufall neu gebaut.
// Rein: kein DOM, kein Speicher, der Zufall kommt von außen.
//
// Eine Aufgabe: { typ, titel, teile: [{ text, antwort, art, einheit? }], bild? }
//   art 'zahl': eine Zahl eintippen, ein Punkt.
//   art 'alle': alle Lösungen finden (antwort ist eine Liste), so viele Punkte wie Lösungen.
//   bild: { art: 'strahl', … } oder { art: 'schriftlich', zahlen, op? } oder { art: 'tafel', … } für die Zeichnung.

import { ganz, aus, mische, zahl, mit } from './bausteine.js';
import { abziehen, halbschriftlich } from './rechnen.js';
import { zeit, groessen } from './groessen.js';
import { mauern, daten } from './mauern.js';
import { formen, wuerfel } from './raum.js';
import { VORGRIFF_BAUER, hatVorgriff } from './vorgriff.js';
import { glattSeite } from './glatt.js';

export const NIVEAUS = [1, 2, 3];
// Niveau 4 ist der Vorgriff auf Klasse 4 (js/schule/vorgriff.js); es gibt ihn nur bei einigen Typen.
export const maxNiveau = (typ) => (hatVorgriff(typ) ? 4 : 3);

// Die Typen in der Reihenfolge des Schulbuchs. buch: die erste Seite des Kapitels. braucht: was sitzen muss,
// bevor die Lehrerin den Typ neu anschreibt (js/schule/noten.js, planeSeiten).
export const TYPEN = {
  stellen: { name: 'Stellenwerte und Bündeln', buch: 8, start: 3, braucht: [] },
  // ★ Zehner bis 100, ★★ Hunderter bis 1000, ★★★ Tausender bis 10 000: Es geht klein los (js/schule/glatt.js).
  glatt: { name: 'Rechnen mit Zehnern, Hundertern, Tausendern', buch: 14, start: 1, braucht: [] },
  nachbarn: { name: 'Nachbarn, Runden, Mitte', buch: 20, start: 3, braucht: ['stellen'] },
  strahl: { name: 'Zahlenstrahl', buch: 26, start: 2, braucht: ['stellen'] },
  kopf: { name: 'Plus und Minus im Kopf', buch: 34, start: 2, braucht: ['stellen', 'glatt'] },
  schriftlich: { name: 'Schriftlich addieren', buch: 42, start: 2, braucht: ['kopf'] },
  abziehen: { name: 'Schriftlich subtrahieren', buch: 48, start: 1, braucht: ['kopf', 'schriftlich'] },
  einmaleins: { name: 'Mal und Geteilt', buch: 56, start: 2, braucht: [] },
  halbschriftlich: { name: 'Mal und Geteilt mit großen Zahlen', buch: 62, start: 1, braucht: ['einmaleins', 'kopf'] },
  raetsel: { name: 'Zahlenrätsel', buch: 70, start: 2, braucht: ['stellen', 'einmaleins'] },
  alle: { name: 'Alle Möglichkeiten finden', buch: 76, start: 2, braucht: ['stellen'] },
  sach: { name: 'Sachaufgaben', buch: 82, start: 2, braucht: ['kopf', 'einmaleins'] },
  zeit: { name: 'Uhr und Zeit', buch: 88, start: 1, braucht: ['einmaleins', 'kopf'] },
  groessen: { name: 'Gewicht und Länge', buch: 94, start: 1, braucht: ['stellen', 'einmaleins'] },
  mauern: { name: 'Zahlenmauern und Vergleichen', buch: 100, start: 1, braucht: ['kopf'] },
  daten: { name: 'Diagramme und Zufall', buch: 106, start: 1, braucht: ['kopf'] },
  formen: { name: 'Symmetrie und Flächen', buch: 112, start: 1, braucht: ['einmaleins'] },
  koerper: { name: 'Würfel und Körper', buch: 118, start: 1, braucht: ['kopf'] },
};
export const TYP_IDS = Object.keys(TYPEN);
// Der Name über einer Seite. Die Fehlerseite (js/schule/noten.js, FEHLERSEITE) hat keinen Typ aus TYPEN.
export const seitenName = (typ) => TYPEN[typ]?.name ?? (typ === 'fehler' ? 'Aufgaben von neulich' : typ);

export { mische };
const rechne = (x, op, y) => zahl(`${x} ${op} ${y}`, op === '+' ? x + y : x - y, null, { art: op === '+' ? 'plus' : 'minus', x, y });

// ---------- Zahlwörter bis 9999

const EINER = ['', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun'];
const ZEHN_BIS_19 = ['zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
const ZEHNER = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];

function unterHundert(n) {
  if (n === 0) return '';
  if (n === 1) return 'eins';
  if (n < 10) return EINER[n];
  if (n < 20) return ZEHN_BIS_19[n - 10];
  const z = Math.floor(n / 10), e = n % 10;
  return e ? `${EINER[e]}und${ZEHNER[z]}` : ZEHNER[z];
}

export function zahlwort(n) {
  if (n === 0) return 'null';
  const t = Math.floor(n / 1000), h = Math.floor((n % 1000) / 100), r = n % 100;
  return `${t ? `${EINER[t]}tausend` : ''}${h ? `${EINER[h]}hundert` : ''}${unterHundert(r)}`;
}

// ---------- Stellenwerte und Bündeln

function stellen(zufall, niveau) {
  const a = [];
  // Aus Hundertern, Zehnern und Einern die Zahl. Ab Niveau 2 mit Bündeln wie 4H 13Z 2E.
  const teile = [];
  for (let i = 0; i < 3; i += 1) {
    let h = ganz(zufall, 1, 9), z = ganz(zufall, 0, 9), e = ganz(zufall, 0, 9);
    if (niveau >= 2 && i > 0) z = ganz(zufall, 10, 19);
    if (niveau >= 3 && i === 2) { h = ganz(zufall, 10, 16); e = ganz(zufall, 10, 25); }
    const stellen = [[h, 'H'], [z, 'Z'], [e, 'E']].filter(([n]) => n > 0 || niveau < 2);
    // Auf Niveau 3 steht eine Zeile durcheinander, etwa 5E 3H 7Z.
    const reihe = niveau >= 3 && i === 1 ? mische(stellen, zufall) : stellen;
    teile.push(zahl(reihe.map(([n, s]) => `${n}${s}`).join(' '), h * 100 + z * 10 + e, null, { art: 'stellenZahl', h, z, e, reihe: reihe.map(([, st]) => st).join('') }));
  }
  a.push({ typ: 'stellen', titel: 'Schreibe die Zahl. Achte auf die Buchstaben.', teile });
  // Umrechnen.
  const h2 = ganz(zufall, 2, 9), z2 = ganz(zufall, 2, 9) * 10, z3 = ganz(zufall, 2, 9);
  const u = [
    zahl(`${h2} Hunderter = ? Zehner`, h2 * 10, null, { art: 'umrechnen', n: h2, von: 'Hunderter', nach: 'Zehner' }),
    zahl(`${z2} Zehner = ? Hunderter`, z2 / 10, null, { art: 'umrechnen', n: z2, von: 'Zehner', nach: 'Hunderter' }),
    niveau >= 2 ? zahl('10 Hunderter = ? Tausender', 1, null, { art: 'umrechnen', n: 10, von: 'Hunderter', nach: 'Tausender' }) : zahl(`${z3} Zehner = ? Einer`, z3 * 10, null, { art: 'umrechnen', n: z3, von: 'Zehner', nach: 'Einer' }),
  ];
  a.push({ typ: 'stellen', titel: 'Wie viele sind es?', teile: u });
  // Zahlwörter.
  const w = [];
  for (let i = 0; i < 3; i += 1) {
    let n = ganz(zufall, 101, 999);
    if (i === 2 && niveau >= 2) n = ganz(zufall, 1, 9) * 100 + ganz(zufall, 1, 9); // eine Null in der Mitte
    if (i === 1 && niveau >= 3) n = ganz(zufall, 1, 9) * 100 + ganz(zufall, 11, 19);
    w.push(zahl(zahlwort(n), n, null, { art: 'zahlwort', n }));
  }
  a.push({ typ: 'stellen', titel: 'Schreibe die Zahl.', teile: w });
  // Wie viele Zehner oder Hunderter stecken insgesamt in einer Zahl? (Niveau 3), sonst Zerlegen.
  if (niveau >= 3) {
    const n1 = ganz(zufall, 120, 980), n2 = ganz(zufall, 1100, 3900);
    a.push({ typ: 'stellen', titel: 'Wie viele stecken insgesamt darin?', teile: [
      zahl(`Wie viele Zehner hat ${n1} insgesamt?`, Math.floor(n1 / 10), null, { art: 'insgesamt', n: n1, einheit: 'Zehner', wert: 10 }),
      zahl(`Wie viele Hunderter hat ${n2} insgesamt?`, Math.floor(n2 / 100), null, { art: 'insgesamt', n: n2, einheit: 'Hunderter', wert: 100 }),
      zahl(`Wie viele Einer hat ${n1} insgesamt?`, n1, null, { art: 'insgesamt', n: n1, einheit: 'Einer', wert: 1 }),
    ] });
  } else {
    const n = ganz(zufall, 101, 999), h = Math.floor(n / 100) * 100, z = Math.floor((n % 100) / 10) * 10, e = n % 10;
    a.push({ typ: 'stellen', titel: 'Zerlege. Was fehlt?', teile: [zahl(`${n} = ${h} + ? + ${e}`, z, null, { art: 'zerlegen', n, stelle: 'Zehner' }), zahl(`${n} = ? + ${z} + ${e}`, h, null, { art: 'zerlegen', n, stelle: 'Hunderter' }), zahl(`? = ${h} + ${e}`, h + e, null, { art: 'zusammen', teile: [h, e] })] });
  }
  return a;
}

// ---------- Nachbarn, Runden, Mitte: gemischt, damit man genau lesen muss.

const nachbarTeil = (zufall, art) => {
  const n = ganz(zufall, 102, 989);
  const n0 = n % 10 === 0 ? n + 3 : n;
  const teil = (() => { switch (art) {
    case 'vor': return zahl(`Vorgänger von ${n}`, n - 1);
    case 'nach': return zahl(`Nachfolger von ${n}`, n + 1);
    case 'zehnerKlein': return zahl(`kleinerer Nachbarzehner von ${n0}`, Math.floor(n0 / 10) * 10);
    case 'zehnerGross': return zahl(`größerer Nachbarzehner von ${n0}`, Math.ceil(n0 / 10) * 10);
    case 'hundertKlein': return zahl(`kleinerer Nachbarhunderter von ${n0}`, Math.floor(n0 / 100) * 100);
    case 'hundertGross': return zahl(`größerer Nachbarhunderter von ${n0}`, Math.ceil(n0 / 100) * 100);
    case 'rundeZehner': return zahl(`Runde ${n0} auf Zehner.`, Math.round(n0 / 10) * 10);
    case 'rundeHundert': return zahl(`Runde ${n0} auf Hunderter.`, Math.round(n0 / 100) * 100);
    default: throw new Error(`Unbekannt: ${art}`);
  } })();
  return mit({ art, n: art === 'vor' || art === 'nach' ? n : n0 }, teil);
};

function nachbarn(zufall, niveau) {
  const a = [];
  const gruppen = niveau >= 3
    ? [['zehnerKlein', 'hundertGross', 'vor', 'zehnerGross'], ['rundeZehner', 'hundertKlein', 'rundeHundert', 'nach']]
    : niveau === 2 ? [['vor', 'nach', 'zehnerKlein', 'zehnerGross'], ['hundertKlein', 'hundertGross', 'rundeZehner', 'rundeHundert']]
      : [['vor', 'nach', 'vor', 'nach'], ['zehnerKlein', 'zehnerGross', 'rundeZehner', 'rundeZehner']];
  for (const g of gruppen) a.push({ typ: 'nachbarn', titel: niveau >= 3 ? 'Lies genau: Jede Zeile fragt etwas anderes.' : 'Bestimme die Zahl.', teile: mische(g, zufall).map((art) => nachbarTeil(zufall, art)) });
  // Runden mit Grenzfällen: 5 rundet auf.
  const r = [];
  const fuenf = ganz(zufall, 10, 98) * 10 + 5, mitte = ganz(zufall, 1, 9) * 100 + 50, frei = ganz(zufall, 101, 999);
  const runde = (n, art) => zahl(`Runde ${n} auf ${art === 'rundeZehner' ? 'Zehner' : 'Hunderter'}.`, Math.round(n / (art === 'rundeZehner' ? 10 : 100)) * (art === 'rundeZehner' ? 10 : 100), null, { art, n });
  r.push(runde(niveau >= 2 ? fuenf : frei, 'rundeZehner'));
  r.push(runde(frei, 'rundeHundert'));
  r.push(niveau >= 2 ? runde(mitte, 'rundeHundert') : runde(fuenf, 'rundeZehner'));
  a.push({ typ: 'nachbarn', titel: 'Runde. Bei 5 wird aufgerundet.', teile: r });
  // Mitte zwischen zwei Zahlen.
  const m = [];
  for (let i = 0; i < 3; i += 1) {
    const schritt = niveau >= 3 ? aus(zufall, [10, 50, 30, 150]) : aus(zufall, [50, 100, 10]);
    const von = ganz(zufall, 1, 7) * 100 + (niveau >= 3 && i === 2 ? ganz(zufall, 1, 9) * 10 : 0);
    m.push(zahl(`Mitte zwischen ${von} und ${von + 2 * schritt}`, von + schritt, null, { art: 'mitte', von, bis: von + 2 * schritt }));
  }
  a.push({ typ: 'nachbarn', titel: 'Welche Zahl liegt genau in der Mitte?', teile: m });
  return a;
}

// ---------- Zahlenstrahl mit wechselnder Skala

// Ein Ausschnitt eines Zahlenstrahls: 20 Teilstriche, zwei davon beschriftet, an drei Pfeilen fehlen die Zahlen.
// Die Beschriftung ist so gewählt, dass man die Skala selbst ausrechnen muss.
export function strahlAufgabe(zufall, niveau) {
  const schritte = niveau >= 3 ? [2, 5, 20, 25, 50] : niveau === 2 ? [2, 5, 10, 20] : [1, 10];
  const schritt = aus(zufall, schritte), striche = 20;
  const maxStart = Math.max(0, Math.floor((1000 - schritt * striche) / (schritt * 10)));
  const start = ganz(zufall, 0, maxStart) * schritt * 10;
  // Beschriftet: auf Niveau 3 nicht der Anfang, sondern zwei Striche mitten drin.
  const beschriftet = niveau >= 3 ? [5, 10] : [0, 10];
  const frei = mische([...Array(striche + 1).keys()].filter((i) => !beschriftet.includes(i) && i % 5 !== 0), zufall).slice(0, 2);
  const pfeile = [...frei, niveau >= 2 ? 15 : 20].sort((x, y) => x - y);
  const namen = ['A', 'B', 'C'];
  return {
    typ: 'strahl', titel: 'Welche Zahlen gehören zu den Pfeilen? Prüfe zuerst, wie groß ein Schritt ist.',
    bild: { art: 'strahl', start, schritt, striche, beschriftet: beschriftet.map((i) => [i, start + i * schritt]), pfeile: pfeile.map((i, k) => [i, namen[k]]) },
    teile: pfeile.map((i, k) => zahl(`Pfeil ${namen[k]}`, start + i * schritt, null, { art: 'pfeil', start, schritt, i, beschriftet: beschriftet.map((j) => [j, start + j * schritt]), name: namen[k] })),
  };
}

function strahl(zufall, niveau) {
  const a = [strahlAufgabe(zufall, niveau), strahlAufgabe(zufall, Math.max(1, niveau))];
  // Wie groß ist ein Schritt? Beschriftungen ablesen.
  const s = [];
  for (let i = 0; i < 3; i += 1) {
    const schritt = aus(zufall, niveau >= 3 ? [2, 5, 20, 25, 50] : [2, 5, 10]), von = ganz(zufall, 1, 8) * 100, n = aus(zufall, [4, 5, 10]);
    s.push(zahl(`Von ${von} bis ${von + n * schritt} sind es ${zahlwort(n)} Schritte. Wie groß ist ein Schritt?`, schritt, null, { art: 'schritt', von, bis: von + n * schritt, n }));
  }
  a.push({ typ: 'strahl', titel: 'Wie groß ist ein Schritt?', teile: s });
  return a;
}

// ---------- Plus und Minus im Kopf

function kopf(zufall, niveau) {
  const a = [];
  const plus = [], minus = [];
  for (let i = 0; i < 4; i += 1) {
    if (niveau === 1) {
      const x = ganz(zufall, 1, 6) * 100 + ganz(zufall, 1, 9) * 10, y = ganz(zufall, 1, 3) * 100;
      plus.push(rechne(x, '+', y));
      const p = ganz(zufall, 3, 9) * 100 + ganz(zufall, 1, 9) * 10, q = ganz(zufall, 1, 9) * 10;
      minus.push(rechne(p, '−', q));
    } else if (niveau === 2) {
      const x = ganz(zufall, 120, 700), y = ganz(zufall, 12, 89);
      plus.push(rechne(x, '+', y));
      const p = ganz(zufall, 300, 950), q = ganz(zufall, 12, 99);
      minus.push(rechne(p, '−', q));
    } else {
      const x = ganz(zufall, 150, 600), y = ganz(zufall, 101, 380);
      plus.push(rechne(x, '+', y));
      const p = ganz(zufall, 500, 999), q = ganz(zufall, 101, 450);
      minus.push(rechne(p, '−', q));
    }
  }
  a.push({ typ: 'kopf', titel: 'Rechne im Kopf.', teile: plus });
  a.push({ typ: 'kopf', titel: 'Rechne im Kopf.', teile: minus });
  // Ergänzen und Platzhalter.
  const e = [];
  const ziel = niveau >= 2 ? 1000 : ganz(zufall, 3, 9) * 100;
  const n1 = niveau >= 2 ? ganz(zufall, 101, 899) : ziel - ganz(zufall, 1, 9) * 10;
  e.push(zahl(`${n1} + ? = ${ziel}`, ziel - n1, null, { art: 'ergaenzen', x: n1, ziel }));
  const n2 = ganz(zufall, 200, 600), d2 = niveau >= 3 ? ganz(zufall, 101, 299) : ganz(zufall, 11, 89);
  e.push(zahl(`? − ${d2} = ${n2}`, n2 + d2, null, { art: 'umkehrMinus', d: d2, r: n2 }));
  const n3 = ganz(zufall, 400, 900), d3 = niveau >= 3 ? ganz(zufall, 101, 299) : ganz(zufall, 11, 89);
  e.push(zahl(`${n3} − ? = ${n3 - d3}`, d3, null, { art: 'abstand', x: n3, r: n3 - d3 }));
  a.push({ typ: 'kopf', titel: 'Welche Zahl fehlt?', teile: e });
  // Geschickt rechnen: fast volle Hunderter.
  const g = [];
  for (let i = 0; i < 3; i += 1) {
    const fast = ganz(zufall, 1, 6) * 100 - aus(zufall, [1, 2, 3, 5]), x = ganz(zufall, 120, 390);
    g.push(i === 1 ? zahl(`${x + fast} − ${fast}`, x, null, { art: 'geschicktMinus', x: x + fast, y: fast }) : zahl(`${x} + ${fast}`, x + fast, null, { art: 'geschicktPlus', x, y: fast }));
  }
  a.push({ typ: 'kopf', titel: 'Rechne geschickt.', teile: g });
  return a;
}

// ---------- Schriftlich addieren

function schriftlich(zufall, niveau) {
  const a = [];
  for (let i = 0; i < 4; i += 1) {
    const anzahl = niveau >= 3 && i >= 2 ? 3 : 2;
    let zahlen;
    for (;;) {
      zahlen = Array.from({ length: anzahl }, () => ganz(zufall, niveau === 1 ? 101 : 120, niveau === 1 ? 499 : anzahl === 3 ? 399 : 699));
      const summe = zahlen.reduce((s, x) => s + x, 0);
      const uebertrag = [1, 10].some((st) => zahlen.reduce((s, x) => s + (Math.floor(x / st) % 10), 0) >= 10);
      if (summe > 999 && niveau < 3) continue;
      if (niveau === 1 ? !uebertrag : uebertrag) break;
    }
    const summe = zahlen.reduce((s, x) => s + x, 0);
    a.push({ typ: 'schriftlich', titel: 'Rechne schriftlich.', bild: { art: 'schriftlich', zahlen }, teile: [zahl(zahlen.join(' + '), summe, null, { art: 'schriftlich', zahlen })] });
  }
  // Überschlagen: auf Hunderter runden und addieren.
  const x = ganz(zufall, 120, 480), y = ganz(zufall, 120, 480);
  a.push({ typ: 'schriftlich', titel: 'Überschlage zuerst: Runde beide Zahlen auf Hunderter und addiere.', teile: [zahl(`Überschlag für ${x} + ${y}`, Math.round(x / 100) * 100 + Math.round(y / 100) * 100, null, { art: 'ueberschlag', x, y })] });
  return a;
}

// ---------- Mal und Geteilt

function einmaleins(zufall, niveau) {
  const a = [];
  const mal = [];
  for (let i = 0; i < 4; i += 1) {
    const x = ganz(zufall, 3, 9), y = ganz(zufall, 3, 9);
    if (niveau >= 3 && i >= 2) mal.push(zahl(`${x * 10} · ${y}`, x * 10 * y, null, { art: 'malZehner', x, y }));
    else if (niveau >= 2 && i === 3) mal.push(zahl(`${x} · ? = ${x * y}`, y, null, { art: 'malFehlt', x, p: x * y }));
    else mal.push(zahl(`${x} · ${y}`, x * y, null, { art: 'mal', x, y }));
  }
  a.push({ typ: 'einmaleins', titel: 'Rechne.', teile: mal });
  const geteilt = [];
  for (let i = 0; i < 4; i += 1) {
    const x = ganz(zufall, 3, 9), y = ganz(zufall, 3, 9);
    geteilt.push(niveau >= 3 && i >= 2 ? zahl(`${x * y * 10} : ${x}`, y * 10, null, { art: 'geteiltZehner', x, y }) : zahl(`${x * y} : ${x}`, y, null, { art: 'geteilt', x, y }));
  }
  a.push({ typ: 'einmaleins', titel: 'Rechne.', teile: geteilt });
  if (niveau >= 2) {
    // Teilen mit Rest: zwei Felder, Ergebnis und Rest.
    const r = [];
    for (let i = 0; i < 2; i += 1) {
      const d = ganz(zufall, 3, 9), q = ganz(zufall, 3, 9), rest = ganz(zufall, 1, d - 1), n = d * q + rest;
      r.push(zahl(`${n} : ${d} = ? Rest …`, q, null, { art: 'restErgebnis', n, d }), zahl(`${n} : ${d} = ${q} Rest ?`, rest, null, { art: 'rest', n, d, q }));
    }
    a.push({ typ: 'einmaleins', titel: 'Teile mit Rest.', teile: r });
  }
  if (niveau >= 3) {
    // Größere Zahlen zerlegen: 13 · 6 = 10 · 6 + 3 · 6.
    const t = [];
    for (let i = 0; i < 3; i += 1) {
      const x = ganz(zufall, 11, 19), y = ganz(zufall, 3, 8);
      t.push(zahl(`${x} · ${y}`, x * y, null, { art: 'malZerlegen', x, y }));
    }
    a.push({ typ: 'einmaleins', titel: 'Zerlege geschickt und rechne.', teile: t });
  } else {
    const x = ganz(zufall, 3, 9);
    a.push({ typ: 'einmaleins', titel: 'Setze die Reihe fort.', teile: [zahl(`${x}, ${2 * x}, ${3 * x}, ?`, 4 * x, null, { art: 'reihe', a: 3 * x, d: x }), zahl(`${10 * x}, ${9 * x}, ${8 * x}, ?`, 7 * x, null, { art: 'reihe', a: 8 * x, d: -x })] });
  }
  return a;
}

// ---------- Zahlenrätsel: genau lesen

// Ein Rätsel mit Bedingungen an Hunderter, Zehner und Einer. Liefert null, wenn die Ziffern nicht passen.
function stellenRaetsel(zufall, niveau) {
  for (let versuch = 0; versuch < 50; versuch += 1) {
    const h = ganz(zufall, 1, 9);
    const zRegel = aus(zufall, niveau >= 2 ? ['doppelt', 'halb', 'mehr', 'weniger'] : ['fest']);
    const z = { fest: ganz(zufall, 0, 9), doppelt: 2 * h, halb: h / 2, mehr: h + 3, weniger: h - 2 }[zRegel];
    const eRegel = aus(zufall, niveau >= 3 ? ['mehrH', 'wieZ', 'summe', 'wenigerZ'] : ['fest']);
    const e = { fest: ganz(zufall, 0, 9), mehrH: h + 2, wieZ: z, summe: h + z, wenigerZ: z - 1 }[eRegel];
    if (![z, e].every((x) => Number.isInteger(x) && x >= 0 && x <= 9)) continue;
    const zText = { fest: `${z} Zehner`, doppelt: 'doppelt so viele Zehner wie Hunderter', halb: 'halb so viele Zehner wie Hunderter', mehr: '3 Zehner mehr als Hunderter', weniger: '2 Zehner weniger als Hunderter' }[zRegel];
    const eText = { fest: `${e} Einer`, mehrH: '2 Einer mehr als Hunderter', wieZ: 'genauso viele Einer wie Zehner', summe: 'so viele Einer wie Hunderter und Zehner zusammen', wenigerZ: 'einen Einer weniger als Zehner' }[eRegel];
    return zahl(`Die Zahl hat ${h} Hunderter, ${zText} und ${eText}.`, h * 100 + z * 10 + e, null, { art: 'stellenRaetsel', h, z, e, zText, eText });
  }
  return zahl('Die Zahl hat 3 Hunderter, doppelt so viele Zehner wie Hunderter und 2 Einer mehr als Hunderter.', 365, null, { art: 'stellenRaetsel', h: 3, z: 6, e: 5, zText: 'doppelt so viele Zehner wie Hunderter', eText: '2 Einer mehr als Hunderter' });
}

function raetsel(zufall, niveau) {
  const a = [];
  a.push({ typ: 'raetsel', titel: 'Löse die Zahlenrätsel. Lies jeden Satz genau.', teile: [stellenRaetsel(zufall, niveau), stellenRaetsel(zufall, niveau)] });
  // Ich denke mir eine Zahl.
  const d = [];
  const x = ganz(zufall, 120, 700), p = ganz(zufall, 2, 9) * 10;
  d.push(zahl(`Ich denke mir eine Zahl. Wenn ich ${p} dazuzähle, erhalte ich ${x + p}.`, x, null, { art: 'denkePlus', p, s: x + p }));
  const y = ganz(zufall, 3, 9), f = ganz(zufall, 3, 9);
  d.push(zahl(`Ich denke mir eine Zahl und nehme sie mal ${f}. Dann erhalte ich ${y * f}.`, y, null, { art: 'denkeMal', f, s: y * f }));
  if (niveau >= 3) {
    const u = ganz(zufall, 3, 9), v = ganz(zufall, 2, 9) * 10, w = ganz(zufall, 3, 9);
    d.push(zahl(`Ich denke mir eine Zahl, nehme sie mal ${u} und zähle ${v} dazu. Dann erhalte ich ${u * w + v}.`, w, null, { art: 'denkeMalPlus', u, v, s: u * w + v }));
  }
  a.push({ typ: 'raetsel', titel: 'Welche Zahl denke ich mir?', teile: d });
  // Ziffernrätsel: größte und kleinste Zahl aus drei Ziffern.
  const zf = mische([1, 2, 3, 4, 5, 6, 7, 8, 9, 0], zufall).slice(0, 3);
  if (niveau >= 2 && !zf.includes(0)) zf[2] = 0;
  const ab = [...zf].sort((p1, p2) => p1 - p2), gr = Number([...ab].reverse().join(''));
  // Die kleinste dreistellige Zahl beginnt nie mit 0: Die kleinste andere Ziffer kommt nach vorn.
  if (ab[0] === 0) [ab[0], ab[1]] = [ab[1], ab[0]];
  const kl = Number(ab.join(''));
  a.push({ typ: 'raetsel', titel: `Ziffernkarten: ${zf.join(', ')}. Jede Karte genau einmal.`, teile: [zahl('Die größte dreistellige Zahl', gr, null, { art: 'groesste', ziffern: zf }), zahl('Die kleinste dreistellige Zahl', kl, null, { art: 'kleinste', ziffern: zf })] });
  return a;
}

// ---------- Alle Möglichkeiten finden: systematisch probieren

// Alle dreistelligen Zahlen, die man mit n Plättchen in der Stellentafel legen kann.
export function plaettchenZahlen(n) {
  const l = [];
  for (let h = 1; h <= Math.min(9, n); h += 1) for (let z = 0; z <= Math.min(9, n - h); z += 1) { const e = n - h - z; if (e <= 9) l.push(h * 100 + z * 10 + e); }
  return l;
}
// Alle dreistelligen Zahlen aus drei Ziffernkarten, jede genau einmal.
export function ziffernZahlen(ziffern) {
  const [a, b, c] = ziffern, l = new Set();
  for (const [x, y, z] of [[a, b, c], [a, c, b], [b, a, c], [b, c, a], [c, a, b], [c, b, a]]) if (x !== 0) l.add(x * 100 + y * 10 + z);
  return [...l].sort((p, q) => p - q);
}

function alle(zufall, niveau) {
  const a = [];
  const zf = mische([1, 2, 3, 4, 5, 6, 7, 8, 9], zufall).slice(0, 3);
  if (niveau >= 2) zf[ganz(zufall, 0, 2)] = 0;
  const l1 = ziffernZahlen(zf);
  a.push({ typ: 'alle', titel: `Lege mit den Ziffernkarten ${zf.join(', ')} alle dreistelligen Zahlen. Jede Karte genau einmal.`, teile: [{ text: 'Alle Zahlen', antwort: l1, art: 'alle', hilfe: { art: 'alleZiffern', ziffern: zf } }, zahl('Wie viele Möglichkeiten gibt es?', l1.length, null, { art: 'anzahl', liste: l1 })] });
  const n = niveau >= 3 ? 4 : 3, l2 = plaettchenZahlen(n);
  a.push({ typ: 'alle', titel: `Lege mit genau ${n} Plättchen in der Stellentafel alle dreistelligen Zahlen.`, bild: { art: 'tafel' }, teile: [{ text: 'Alle Zahlen', antwort: l2, art: 'alle', hilfe: { art: 'allePlaettchen', n } }, zahl('Wie viele Möglichkeiten gibt es?', l2.length, null, { art: 'anzahl', liste: l2 })] });
  if (niveau >= 2) {
    // Nimm ein Plättchen weg.
    const h = ganz(zufall, 2, 5), z = ganz(zufall, 1, 3), e = ganz(zufall, 1, 3), l3 = [(h - 1) * 100 + z * 10 + e, h * 100 + (z - 1) * 10 + e, h * 100 + z * 10 + e - 1];
    a.push({ typ: 'alle', titel: `In der Stellentafel liegt die Zahl ${h * 100 + z * 10 + e}. Nimm ein Plättchen weg. Welche Zahlen können entstehen?`, bild: { art: 'tafel', h, z, e }, teile: [{ text: 'Alle Zahlen', antwort: l3, art: 'alle', hilfe: { art: 'wegnehmen', h, z, e } }] });
  }
  return a;
}

// ---------- Sachaufgaben: mit einer Angabe zu viel, damit man liest, was gefragt ist

const KINDER = ['Malia', 'Fiete', 'Ida', 'Kerem', 'Lotta', 'Yusuf', 'Pia', 'Emil', 'Jonte', 'Ben'];

function sach(zufall, niveau) {
  const a = [];
  const k = mische(KINDER, zufall);
  // Geld in Cent.
  const heft = ganz(zufall, 6, 14) * 10, stift = ganz(zufall, 5, 19) * 5, euro = niveau >= 2 ? 5 : 3;
  const zuviel = niveau >= 3 ? ` Die Schule ist ${ganz(zufall, 200, 900)} Meter weit weg.` : '';
  a.push({ typ: 'sach', titel: `${k[0]} kauft ein Heft für ${heft} Cent und einen Stift für ${stift} Cent.${zuviel} ${k[0]} bezahlt mit ${euro} Euro.`, teile: [
    zahl('Wie viel kostet alles zusammen?', heft + stift, 'Cent', { art: 'summe', a: heft, b: stift, wichtig: 'zusammen' }), zahl('Wie viel Rückgeld gibt es?', euro * 100 - heft - stift, 'Cent', { art: 'rueckgeld', euro, a: heft, b: stift })] });
  // Mal in Sachen.
  const stueck = ganz(zufall, 3, 9), preis = niveau >= 3 ? ganz(zufall, 11, 19) * 5 : ganz(zufall, 2, 9) * 10;
  a.push({ typ: 'sach', titel: `${k[1]} kauft ${stueck} Sammelkarten. Jede kostet ${preis} Cent.${niveau >= 2 ? ` ${k[2]} kauft nur eine.` : ''}`, teile: [zahl(`Wie viel bezahlt ${k[1]}?`, stueck * preis, 'Cent', { art: 'malSach', stueck, preis, wer: k[1] })] });
  // Längen in Zentimetern.
  const m = ganz(zufall, 1, 3), cm = ganz(zufall, 10, 90), ab = ganz(zufall, 15, 45);
  a.push({ typ: 'sach', titel: `Ein Regal ist ${m} m ${cm} cm hoch. ${k[3]} sägt ${ab} cm ab.`, teile: [zahl('Wie hoch ist das Regal in Zentimetern?', m * 100 + cm, 'cm', { art: 'meterCm', m, cm }), zahl('Wie hoch ist es danach?', m * 100 + cm - ab, 'cm', { art: 'absaegen', hoch: m * 100 + cm, ab })] });
  // Teilen in Sachen.
  const gruppen = ganz(zufall, 3, 6), je = ganz(zufall, 3, 8), rest = niveau >= 3 ? ganz(zufall, 1, gruppen - 1) : 0, gesamt = gruppen * je + rest;
  a.push({ typ: 'sach', titel: `${gesamt} Kinder fahren mit dem Rad zum Schwimmbad. Sie fahren in ${gruppen} gleich großen Gruppen.${rest ? ' Wer übrig bleibt, fährt mit der Lehrerin.' : ''}`, teile: [
    zahl('Wie viele Kinder sind in jeder Gruppe?', je, null, { art: 'gruppen', gesamt, gruppen }), ...(rest ? [zahl('Wie viele fahren mit der Lehrerin?', rest, null, { art: 'gruppenRest', gesamt, gruppen, je })] : [])] });
  return a;
}

const BAUER = { stellen, glatt: glattSeite, nachbarn, strahl, kopf, schriftlich, abziehen, einmaleins, halbschriftlich, raetsel, alle, sach, zeit, groessen, mauern, daten, formen, koerper: wuerfel };

// Eine Übungsseite: die Aufgaben eines Typs auf einem Niveau. Jede Seite hat höchstens fünf Aufgaben.
export function baueSeite(typ, niveau, zufall, nr = TYPEN[typ].buch) {
  if (!BAUER[typ]) throw new Error(`Unbekannter Aufgabentyp: ${typ}`);
  const bauer = niveau >= 4 && VORGRIFF_BAUER[typ] ? VORGRIFF_BAUER[typ] : BAUER[typ];
  const aufgaben = bauer(zufall, Math.min(niveau, 3)).slice(0, 5);
  return { typ, niveau: Math.min(niveau, maxNiveau(typ)), nr, aufgaben };
}

// Höchstpunkte eines Teils.
export const maxPunkte = (teil) => (teil.art === 'alle' ? teil.antwort.length : 1);

// Wertet einen Teil. eingabe: eine Zahl (art 'zahl') oder eine Liste von Zahlen (art 'alle').
// Bei 'alle' zählt jede gefundene Lösung einen Punkt, jede falsche zieht einen ab, nie unter null.
export function werteTeil(teil, eingabe) {
  if (teil.art === 'alle') {
    const l = [...new Set((eingabe ?? []).map(Number))];
    const richtig = l.filter((x) => teil.antwort.includes(x)).length, falsch = l.length - richtig;
    return { punkte: Math.max(0, richtig - falsch), max: teil.antwort.length, fehlt: teil.antwort.filter((x) => !l.includes(x)), falsch: l.filter((x) => !teil.antwort.includes(x)) };
  }
  const ok = eingabe != null && eingabe !== '' && Number(eingabe) === teil.antwort;
  return { punkte: ok ? 1 : 0, max: 1 };
}

// Wertet eine ganze Seite. eingaben[a][t] passt zu seite.aufgaben[a].teile[t].
export function werteSeite(seite, eingaben) {
  let punkte = 0, max = 0;
  const aufgaben = seite.aufgaben.map((auf, a) => {
    const teile = auf.teile.map((t, i) => werteTeil(t, eingaben?.[a]?.[i]));
    const p = teile.reduce((s, x) => s + x.punkte, 0), m = teile.reduce((s, x) => s + x.max, 0);
    punkte += p;
    max += m;
    return { punkte: p, max: m, teile };
  });
  return { punkte, max, aufgaben };
}

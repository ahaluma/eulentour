// Zahlenmauern, Rechendreiecke und Vergleichen sowie Tabellen, Diagramme und Zufall für die dritte Klasse
// (docs/schule.md). Rein: kein DOM, der Zufall kommt von außen.
import { ganz, aus, mische, zahl } from './bausteine.js';

const BUCHSTABEN = 'ABCDEFGH';

// Eine Zahlenmauer: steine[r][i], Reihe 0 unten. Jeder Stein ist die Summe der zwei Steine darunter.
export function baueMauer(unten) {
  const steine = [unten];
  while (steine.at(-1).length > 1) { const r = steine.at(-1); steine.push(r.slice(1).map((x, i) => r[i] + x)); }
  return steine;
}

// Welche Steine sich nacheinander ausrechnen lassen und wie: [{ r, i, wie: 'summe'|'minus', aus: [[r, i], [r, i]] }].
// Liefert null, wenn die Mauer mit den versteckten Steinen nicht lösbar ist.
export function loeseMauer(steine, versteckt) {
  const bekannt = steine.map((reihe, r) => reihe.map((_, i) => !versteckt.some(([vr, vi]) => vr === r && vi === i)));
  const weg = [];
  for (let runde = 0; runde < 12 && weg.length < versteckt.length; runde += 1) {
    for (const [r, i] of versteckt) {
      if (bekannt[r][i]) continue;
      let schritt = null;
      if (r > 0 && bekannt[r - 1][i] && bekannt[r - 1][i + 1]) schritt = { wie: 'summe', aus: [[r - 1, i], [r - 1, i + 1]] };
      else if (r + 1 < steine.length && i < steine[r + 1].length && bekannt[r + 1][i] && bekannt[r][i + 1]) schritt = { wie: 'minus', aus: [[r + 1, i], [r, i + 1]] };
      else if (r + 1 < steine.length && i > 0 && bekannt[r + 1][i - 1] && bekannt[r][i - 1]) schritt = { wie: 'minus', aus: [[r + 1, i - 1], [r, i - 1]] };
      if (schritt) { bekannt[r][i] = true; weg.push({ r, i, ...schritt }); }
    }
  }
  return weg.length === versteckt.length ? weg : null;
}

function mauer(zufall, niveau) {
  const reihen = niveau >= 3 ? 4 : 3, max = niveau === 1 ? 150 : niveau === 2 ? 220 : 110;
  const unten = Array.from({ length: reihen }, () => ganz(zufall, 12, max));
  const steine = baueMauer(unten);
  const alle = steine.flatMap((reihe, r) => reihe.map((_, i) => [r, i]));
  let versteckt, weg;
  for (let v = 0; v < 200; v += 1) {
    const zahl_ = niveau === 1 ? 3 : niveau === 2 ? 3 : 5;
    versteckt = niveau === 1 ? alle.filter(([r]) => r > 0) : mische(alle, zufall).slice(0, zahl_);
    weg = loeseMauer(steine, versteckt);
    if (weg && (niveau === 1 || weg.some((s) => s.wie === 'minus'))) break;
    weg = null;
  }
  if (!weg) { versteckt = alle.filter(([r]) => r > 0); weg = loeseMauer(steine, versteckt); }
  const namen = new Map(weg.map((s, k) => [`${s.r}-${s.i}`, BUCHSTABEN[k]]));
  const wert = ([r, i]) => steine[r][i], name = ([r, i]) => namen.get(`${r}-${i}`) ?? null;
  return {
    typ: 'mauern', titel: 'Zahlenmauer: Jeder Stein ist die Summe der zwei Steine darunter.',
    bild: { art: 'mauer', steine: steine.map((reihe, r) => reihe.map((x, i) => (namen.has(`${r}-${i}`) ? namen.get(`${r}-${i}`) : x))) },
    teile: weg.map((s) => zahl(`Stein ${namen.get(`${s.r}-${s.i}`)}`, steine[s.r][s.i], null, { art: s.wie === 'summe' ? 'mauerSumme' : 'mauerMinus', a: wert(s.aus[0]), b: wert(s.aus[1]), nameA: name(s.aus[0]), nameB: name(s.aus[1]) })),
  };
}

// Rechendreieck: innen drei Zahlen, außen je die Summe der zwei Nachbarn.
function dreieck(zufall, niveau) {
  const [a, b, c] = [0, 1, 2].map(() => ganz(zufall, niveau === 1 ? 12 : 25, niveau === 1 ? 90 : 250));
  const aussen = [a + b, b + c, a + c];
  if (niveau === 1) return { typ: 'mauern', titel: 'Rechendreieck: Außen steht die Summe der zwei Zahlen daneben.', bild: { art: 'dreieck', innen: [a, b, c], aussen: ['A', 'B', 'C'] }, teile: [
    zahl('Feld A', a + b, null, { art: 'dreieckSumme', x: a, y: b }), zahl('Feld B', b + c, null, { art: 'dreieckSumme', x: b, y: c }), zahl('Feld C', a + c, null, { art: 'dreieckSumme', x: a, y: c })] };
  if (niveau === 2) return { typ: 'mauern', titel: 'Rechendreieck: Außen steht die Summe der zwei Zahlen daneben.', bild: { art: 'dreieck', innen: [a, 'A', c], aussen: [aussen[0], 'B', aussen[2]] }, teile: [
    zahl('Feld A', b, null, { art: 'dreieckMinus', s: a + b, x: a }), zahl('Feld B', b + c, null, { art: 'dreieckSumme', x: b, y: c, nx: 'A' })] };
  return { typ: 'mauern', titel: 'Rechendreieck: Außen steht die Summe der zwei Zahlen daneben. Innen fehlt alles.', bild: { art: 'dreieck', innen: ['A', 'B', 'C'], aussen }, teile: [
    zahl('Feld A', a, null, { art: 'dreieckRaetsel', sab: a + b, sbc: b + c, sac: a + c })] };
}

// Vergleichen und Ordnen: Zahlen, die sich nur in der Reihenfolge der Ziffern unterscheiden.
function vergleichen(zufall, niveau) {
  const [x, y, z] = mische([1, 2, 3, 4, 5, 6, 7, 8, 9], zufall);
  const zahlen = mische([...new Set([x * 100 + y * 10 + z, x * 100 + z * 10 + y, y * 100 + x * 10 + z, z * 100 + y * 10 + x, niveau >= 2 ? x * 100 + y : y * 10 + z])], zufall).slice(0, 4);
  const sortiert = [...zahlen].sort((p, q) => p - q), liste = zahlen.join(', ');
  const teile = [
    zahl('Die größte Zahl', sortiert.at(-1), null, { art: 'groessteVon', zahlen }),
    zahl('Die kleinste Zahl', sortiert[0], null, { art: 'kleinsteVon', zahlen }),
  ];
  if (niveau >= 2) teile.push(zahl('Ordne von klein nach groß. Welche Zahl steht an zweiter Stelle?', sortiert[1], null, { art: 'zweiteVon', zahlen }));
  return { typ: 'mauern', titel: `Vergleiche: ${liste}`, teile };
}

export function mauern(zufall, niveau) {
  return [mauer(zufall, niveau), mauer(zufall, Math.max(1, niveau - 1)), dreieck(zufall, niveau), vergleichen(zufall, niveau)];
}

// ---------- Tabellen, Diagramme und Zufall

const TIERE = ['Hunde', 'Katzen', 'Pferde', 'Hasen', 'Vögel'];
const undListe = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} und ${l.at(-1)}` : l[0]);
const KINDER = ['Malia', 'Fiete', 'Ida', 'Kerem', 'Lotta', 'Emil'];

function diagramm(zufall, niveau) {
  const skala = niveau === 1 ? 1 : 2, tiere = mische(TIERE, zufall).slice(0, 4);
  const werte = mische([1, 2, 3, 4, 5, 6, 7, 8, 9].slice(0, niveau === 1 ? 9 : 7), zufall).slice(0, 4).map((x) => x * skala);
  const daten = tiere.map((t, i) => [t, werte[i]]);
  const [a, b] = [...daten].sort((p, q) => q[1] - p[1]);
  const lies = daten[ganz(zufall, 0, 3)];
  return { typ: 'daten', titel: `Die Kinder der 3b haben ihr Lieblingstier genannt.${skala > 1 ? ' Ein Kästchen sind 2 Kinder.' : ''}`, bild: { art: 'saeulen', daten, skala }, teile: [
    zahl(`Wie viele Kinder mögen am liebsten ${lies[0]}?`, lies[1], null, { art: 'ablesen', name: lies[0], wert: lies[1], skala }),
    zahl(`Wie viele Kinder mehr mögen ${a[0]} als ${b[0]}?`, a[1] - b[1], null, { art: 'mehrAls', a: a[1], b: b[1], nameA: a[0], nameB: b[0] }),
    ...(niveau >= 2 ? [zahl('Wie viele Kinder haben abgestimmt?', werte.reduce((s, x) => s + x, 0), null, { art: 'zusammenD', werte })] : []),
  ] };
}

function tabelle(zufall, niveau) {
  const kinder = mische(KINDER, zufall).slice(0, 4);
  const werte = mische([...Array(niveau >= 3 ? 46 : 17).keys()].map((x) => x + 3), zufall).slice(0, 4);
  const zeilen = kinder.map((k, i) => [k, werte[i]]);
  const [m, , , w] = [...zeilen].sort((p, q) => q[1] - p[1]);
  return { typ: 'daten', titel: 'Wie viele Bücher haben die Kinder in diesem Jahr gelesen?', bild: { art: 'tabelle', kopf: ['Kind', 'Bücher'], zeilen }, teile: [
    zahl('Wer am meisten gelesen hat: wie viele Bücher?', m[1], null, { art: 'meiste', werte: zeilen.map((z) => z[1]) }),
    zahl(`Wie viele Bücher weniger hat ${w[0]} gelesen als ${m[0]}?`, m[1] - w[1], null, { art: 'mehrAls', a: m[1], b: w[1], nameA: m[0], nameB: w[0] }),
  ] };
}

const FARBEN = [['rot', 'rote', '#d64545'], ['blau', 'blaue', '#3b7dd8'], ['gelb', 'gelbe', '#f2c230'], ['grün', 'grüne', '#4caf50']];

function zufallKugeln(zufall, niveau) {
  const anzahl = niveau >= 3 ? 3 : 2, farben = mische(FARBEN, zufall).slice(0, anzahl).map((f) => [...f, ganz(zufall, 2, 6)]);
  const [ziel, ...andere] = farben, sonst = andere.reduce((s, f) => s + f[3], 0);
  const teile = [zahl(`Wie viele Kugeln musst du mindestens ziehen, damit sicher eine ${ziel[1]} dabei ist?`, sonst + 1, null, { art: 'sicherZiehen', andere: sonst, farbe: ziel[1] })];
  if (niveau >= 2) teile.push(zahl('Wie viele Kugeln musst du mindestens ziehen, damit sicher zwei mit derselben Farbe dabei sind?', anzahl + 1, null, { art: 'gleicheFarbe', farben: anzahl }));
  return { typ: 'daten', titel: `Im Sack liegen ${undListe(farben.map((f) => `${f[3]} ${f[1]}`))} Kugeln. Du ziehst mit geschlossenen Augen.`, bild: { art: 'kugeln', farben: farben.map((f) => [f[2], f[3]]) }, teile };
}

export function daten(zufall, niveau) {
  return [diagramm(zufall, niveau), tabelle(zufall, niveau), zufallKugeln(zufall, niveau)];
}

// Rechnen mit Zehnern, Hundertern und Tausendern (docs/schule.md#aufgabentypen): volle Zehner, Hunderter und Tausender
// plus, minus, mal und geteilt. Der Kern ist die Analogie: 3 + 4 = 7, also 3 Zehner + 4 Zehner = 7 Zehner = 70.
// Das Niveau bestimmt die Stufe und damit, wie groß die Zahlen werden: ★ nur Zehner bis 100, ★★ Hunderter bis
// 1000 (dazu Zehner über die 100), ★★★ Tausender bis 10 000 (dazu Hunderter über die 1000). So geht es nicht gleich
// mit großen Zahlen los. Rein: kein DOM, der Zufall kommt von außen.
import { ganz, zahl } from './bausteine.js';

// Die Stufe je Niveau und der Name ihrer Einheit. Zehner, Hunderter und Tausender heißen in Ein- und Mehrzahl gleich.
export const STUFE = { 1: 10, 2: 100, 3: 1000 };
export const EINHEIT = { 1: 'Einer', 10: 'Zehner', 100: 'Hunderter', 1000: 'Tausender' };
export const EINHEIT_DAT = { 1: 'Einern', 10: 'Zehnern', 100: 'Hundertern', 1000: 'Tausendern' };

// a Einheiten op b Einheiten, als Zahlen geschrieben: 30 + 40.
const glatt = (a, op, b, g) => {
  const x = a * g, y = b * g;
  return zahl(`${x} ${op} ${y}`, op === '+' ? x + y : x - y, null, { art: 'glatt', x, y, op, g });
};

// Plus ohne Übergang: a + b höchstens 9.
function plusPaar(zufall) {
  const a = ganz(zufall, 1, 8);
  return [a, ganz(zufall, 1, 9 - a)];
}
// Minus ohne Übergang: a größer als b.
function minusPaar(zufall) {
  const a = ganz(zufall, 2, 9);
  return [a, ganz(zufall, 1, a - 1)];
}

export function glattSeite(zufall, niveau) {
  const g = STUFE[Math.min(3, Math.max(1, niveau))], klein = g / 10, N = EINHEIT_DAT[g];
  const a = [];

  // Päckchen: dieselbe kleine Rechnung, Stufe für Stufe größer. Hier sieht man, warum es geht.
  const [p, q] = plusPaar(zufall), [r, s] = minusPaar(zufall);
  const paeckchen = niveau === 1
    ? [glatt(p, '+', q, 1), glatt(p, '+', q, 10), glatt(r, '−', s, 1), glatt(r, '−', s, 10)]
    : niveau === 2
      ? [glatt(p, '+', q, 1), glatt(p, '+', q, 10), glatt(p, '+', q, 100), glatt(r, '−', s, 100)]
      : [glatt(p, '+', q, 100), glatt(p, '+', q, 1000), glatt(r, '−', s, 100), glatt(r, '−', s, 1000)];
  a.push({ typ: 'glatt', titel: 'Rechne. Was fällt dir auf?', teile: paeckchen });

  // Plus mit der Stufe. Ab ★★ geht eine Aufgabe mit der kleineren Stufe über den vollen Hunderter oder Tausender.
  const plus = [];
  for (let i = 0; i < 4; i += 1) {
    if (niveau >= 2 && i === 3) {
      const x = ganz(zufall, 3, 9), y = ganz(zufall, 11 - x, 9);
      plus.push(glatt(x, '+', y, klein));
    } else {
      const [x, y] = plusPaar(zufall);
      plus.push(glatt(x, '+', y, g));
    }
  }
  const titel = niveau >= 2 ? `Rechne mit ${EINHEIT_DAT[klein]} und ${N}.` : `Rechne mit ${N}.`;
  a.push({ typ: 'glatt', titel, teile: plus });

  // Minus, ab ★★ eine Aufgabe zurück über den vollen Hunderter oder Tausender.
  const minus = [];
  for (let i = 0; i < 4; i += 1) {
    if (niveau >= 2 && i === 3) {
      const x = ganz(zufall, 11, 17), y = ganz(zufall, x - 9, 9);
      minus.push(glatt(x, '−', y, klein));
    } else {
      const [x, y] = minusPaar(zufall);
      minus.push(glatt(x, '−', y, g));
    }
  }
  a.push({ typ: 'glatt', titel, teile: minus });

  // Lücken: ergänzen bis zur nächsten Stufe, Abstand, Umkehraufgabe.
  const e = ganz(zufall, 1, 9), [c, d] = minusPaar(zufall), [u, v] = plusPaar(zufall);
  a.push({ typ: 'glatt', titel: 'Welche Zahl fehlt?', teile: [
    zahl(`${e * g} + ? = ${10 * g}`, (10 - e) * g, null, { art: 'glattErgaenzen', x: e * g, ziel: 10 * g, g }),
    zahl(`${c * g} − ? = ${(c - d) * g}`, d * g, null, { art: 'abstand', x: c * g, r: (c - d) * g }),
    zahl(`? − ${u * g} = ${v * g}`, (u + v) * g, null, { art: 'umkehrMinus', d: u * g, r: v * g }),
  ] });

  // Mal und geteilt mit der Stufe: mal die Stufe, ein Vielfaches der Stufe mal eine Zahl, wie oft die Stufe passt,
  // ein Vielfaches der Stufe teilen. Alles bleibt im Einmaleins bis 9.
  const k = ganz(zufall, 2, 9), n = ganz(zufall, 2, 9);
  const m = ganz(zufall, 2, 4), km = ganz(zufall, 2, Math.floor(9 / m));
  const dv = ganz(zufall, 2, 4), qv = ganz(zufall, 2, Math.floor(9 / dv));
  a.push({ typ: 'glatt', titel: `Mal und geteilt mit ${N}.`, teile: [
    zahl(zufall() < 0.5 ? `${k} · ${g}` : `${g} · ${k}`, k * g, null, { art: 'malGlatt', k, m: 1, g }),
    zahl(`${km} · ${m * g}`, km * m * g, null, { art: 'malGlatt', k: km, m, g }),
    zahl(`${n * g} : ${g}`, n, null, { art: 'wieVieleGlatt', n, g }),
    zahl(`${dv * qv * g} : ${dv}`, qv * g, null, { art: 'teilenGlatt', p: dv * qv, d: dv, g }),
  ] });
  return a;
}

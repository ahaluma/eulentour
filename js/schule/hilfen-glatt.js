// Hilfen zum Rechnen mit Zehnern, Hundertern und Tausendern (js/schule/glatt.js), im selben Aufbau wie
// js/schule/hilfen.js. Der Weg ist immer derselbe: in Einheiten denken (30 sind 3 Zehner), mit den kleinen Zahlen
// rechnen, das Ergebnis wieder in Einheiten lesen. Rein: kein DOM.
import { EINHEIT, EINHEIT_DAT } from './glatt.js';

const rechne = (a, op, b) => (op === '+' ? a + b : a - b);

// Ist die Antwort um eine Stelle verrutscht (eine Null zu viel oder zu wenig)?
const nullen = (z, a) => (z === a * 10 || z * 10 === a ? 'Zähl die Nullen nochmal: Wie viele Nullen hat die Einheit?' : null);

export const HILFEN_GLATT = {
  glatt: {
    h1: ({ x, y, g }) => (g === 1
      ? 'Zähl in Einerschritten. Oder nimm eine Aufgabe, die du schon weißt.'
      : `Rechne mit den ${EINHEIT_DAT[g]} wie mit Einern: ${x} sind ${x / g} ${EINHEIT[g]}, ${y} sind ${y / g} ${EINHEIT[g]}.`),
    h2: ({ x, y, op, g }) => (g === 1
      ? `${x} ${op} ${y}: Zähl von ${x} aus ${y} Schritte ${op === '+' ? 'weiter' : 'zurück'}.`
      : `${x / g} ${op} ${y / g} = ${rechne(x / g, op, y / g)}. Wie viel sind ${rechne(x / g, op, y / g)} ${EINHEIT[g]}?`),
    loesung: ({ x, y, op, g }, a) => (g === 1
      ? `${x} ${op} ${y} = ${a}`
      : `${x / g} ${EINHEIT[g]} ${op} ${y / g} ${EINHEIT[g]} = ${a / g} ${EINHEIT[g]} = ${a}`),
    fehler: ({ x, y, op, g }, z, a) => {
      if (g > 1 && z === a / g) return `Das sind ${EINHEIT[g]}: ${z} ${EINHEIT[g]} sind mehr als ${z}.`;
      if (g > 1) { const n = nullen(z, a); if (n) return n; }
      if (Math.abs(z - a) === g) return g === 1 ? 'Fast. Du liegst um eins daneben.' : `Fast. Du liegst um einen ${EINHEIT[g]} daneben. Rechne ${x / g} ${op} ${y / g} nochmal.`;
      return null;
    },
    bild: ({ x, y, op, g }) => (g >= 10 ? { art: 'einheiten', a: x / g, b: y / g, op, g } : null),
  },
  glattErgaenzen: {
    h1: ({ ziel, g }) => `${ziel} sind zehn ${EINHEIT[g]}. Wie viele ${EINHEIT[g]} fehlen noch?`,
    h2: ({ x, g }) => `${x} sind ${x / g} ${EINHEIT[g]}. ${x / g} + ? = 10.`,
    loesung: ({ x, g }, a) => `${x / g} + ${a / g} = 10, also ${a / g} ${EINHEIT[g]} = ${a}`,
    fehler: ({ g }, z, a) => (z === a / g ? `Das sind ${EINHEIT[g]}: ${z} ${EINHEIT[g]} sind mehr als ${z}.` : nullen(z, a)),
    bild: ({ x, ziel }) => ({ art: 'sprung', start: x, op: '+', spruenge: [ziel - x], ziel }),
  },
  malGlatt: {
    h1: ({ k, m, g }) => (m === 1
      ? `Mal ${g} heißt: ${k} ${EINHEIT[g]}. Hänge an ${k} so viele Nullen an, wie ${g} hat.`
      : `${m * g} sind ${m} ${EINHEIT[g]}. Rechne ${k} · ${m} und lies das Ergebnis in ${EINHEIT_DAT[g]}.`),
    h2: ({ k, m, g }) => (m === 1 ? `${k} ${EINHEIT[g]}: eine ${k} und dahinter ${String(g).length - 1} Nullen.` : `${k} · ${m} = ${k * m}. Das sind ${k * m} ${EINHEIT[g]}.`),
    loesung: ({ k, m, g }, a) => (m === 1 ? `${k} · ${g} = ${k} ${EINHEIT[g]} = ${a}` : `${k} · ${m} ${EINHEIT[g]} = ${k * m} ${EINHEIT[g]} = ${a}`),
    fehler: ({ k, m, g }, z, a) => (z === k * m ? `Das sind ${EINHEIT[g]}: Häng die Nullen an.` : z === k + m * g ? 'Das ist plus. Mal heißt: so oft dieselbe Zahl.' : nullen(z, a)),
  },
  wieVieleGlatt: {
    h1: ({ n, g }) => `Wie viele ${EINHEIT[g]} sind ${n * g}? Streich bei ${n * g} so viele Nullen, wie ${g} hat.`,
    h2: ({ n, g }) => `${n * g} = ? · ${g}`,
    loesung: ({ n, g }, a) => `${a} · ${g} = ${n * g}, also ${n * g} : ${g} = ${a}`,
    fehler: ({ n, g }, z, a) => (z === n * g ? 'Das ist die Zahl selbst. Gefragt ist, wie oft die Einheit hineinpasst.' : nullen(z, a)),
  },
  teilenGlatt: {
    h1: ({ p, d, g }) => `${p * g} sind ${p} ${EINHEIT[g]}. Teile die ${EINHEIT[g]} durch ${d}.`,
    h2: ({ p, d, g }) => `${p} : ${d} = ${p / d}. Das sind ${p / d} ${EINHEIT[g]}.`,
    loesung: ({ p, d, g }, a) => `${p} ${EINHEIT[g]} : ${d} = ${p / d} ${EINHEIT[g]} = ${a}`,
    fehler: ({ p, d, g }, z, a) => (z === p / d ? `Das sind ${EINHEIT[g]}: Häng die Nullen wieder an.` : nullen(z, a)),
  },
};

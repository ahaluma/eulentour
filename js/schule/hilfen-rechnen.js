// Hilfen für schriftlich subtrahieren und halbschriftlich mal und geteilt (docs/schule.md#hilfen), im selben
// Aufbau wie js/schule/hilfen.js: h1 der Weg, h2 der erste Schritt mit den echten Zahlen, loesung, fehler, bild.
// Rein: kein DOM.
import { stellenDifferenzen, stellenTeile, teilbareTeile } from './bausteine.js';

function nahDran(x, a) {
  const d = Math.abs(x - a);
  if (d === 1) return 'Fast. Du liegst um eins daneben. Prüfe die Einer nochmal.';
  if (d === 10 || d === 100) return `Fast. Du liegst um ${d} daneben. Prüfe die ${d === 10 ? 'Zehner' : 'Hunderter'}.`;
  return null;
}

export const HILFEN_RECHNEN = {
  abziehen: {
    h1: () => 'Von rechts nach links: erst Einer, dann Zehner, dann Hunderter. Immer oben minus unten. Ist oben zu wenig, tausche 1 aus der nächsten Stelle in 10.',
    h2: ({ x, y }) => {
      const [e, z] = stellenDifferenzen(x, y);
      if (!e.getauscht) return `Einer: ${e.oben} − ${e.unten} = ${e.ziffer}. Jetzt die Zehner.`;
      if (z.vorher === 0) return `Einer: ${e.vorher} − ${e.unten} geht nicht. Bei den Zehnern steht 0, also tausche 1 Hunderter in 10 Zehner und davon 1 Zehner in 10 Einer: ${e.oben} − ${e.unten} = ${e.ziffer}. Bei den Zehnern stehen oben jetzt noch 9.`;
      return `Einer: ${e.vorher} − ${e.unten} geht nicht. Tausche 1 Zehner in 10 Einer: ${e.oben} − ${e.unten} = ${e.ziffer}. Bei den Zehnern ist oben jetzt 1 weniger.`;
    },
    loesung: ({ x, y }, a) => `${stellenDifferenzen(x, y).filter((s, i, l) => i < l.length - 1 || s.oben || s.unten).map((s) => `${s.stelle} ${s.oben} − ${s.unten} = ${s.ziffer}`).join(', ')} → ${a}`,
    fehler: ({ x, y }, z, a) => {
      const l = stellenDifferenzen(x, y);
      const umgedreht = l.reduce((s, p, i) => s + Math.abs(p.vorher - p.unten) * 10 ** i, 0);
      const nichtWeniger = l.reduce((s, p, i) => s + ((p.getauscht ? p.vorher + 10 : p.vorher) - p.unten) * 10 ** i, 0);
      if (z === umgedreht && z !== a) return 'Achtung: Immer oben minus unten. Ist oben zu wenig, wird getauscht, nicht umgedreht.';
      if (z === nichtWeniger && z !== a) return 'Getauscht? Dann ist in der nächsten Stelle oben 1 weniger.';
      if (z === x + y) return 'Das ist plus gerechnet. Hier wird subtrahiert.';
      return nahDran(z, a);
    },
    bild: ({ x, y }) => ({ art: 'abziehen', x, y }),
  },
  ueberschlagMinus: {
    h1: () => 'Überschlag: Runde jede Zahl auf Hunderter und subtrahiere die gerundeten Zahlen.',
    h2: ({ x, y }) => `${x} ≈ ${Math.round(x / 100) * 100}. Jetzt ${y} runden.`,
    loesung: ({ x, y }, a) => `${Math.round(x / 100) * 100} − ${Math.round(y / 100) * 100} = ${a}`,
    fehler: ({ x, y }, z) => (z === x - y ? 'Das ist das genaue Ergebnis. Beim Überschlag rechnest du mit gerundeten Zahlen.' : null),
  },
  malHalb: {
    h1: ({ x, y }) => `Zerlege ${x} in ${stellenTeile(x).join(' + ')}. Nimm jeden Teil mal ${y} und addiere dann.`,
    h2: ({ x, y }) => { const [t, ...rest] = stellenTeile(x); return `${t} · ${y} = ${t * y}. Jetzt noch ${rest.map((r) => `${r} · ${y}`).join(' und ')}.`; },
    loesung: ({ x, y }, a) => { const l = stellenTeile(x); return `${l.map((t) => `${t} · ${y}`).join(' + ')} = ${l.map((t) => t * y).join(' + ')} = ${a}`; },
    fehler: ({ x, y }, z, a) => {
      const l = stellenTeile(x);
      const ziffern = l.map((t) => Number(String(t).replace(/0+$/, '')) * y).join('');
      if (z === Number(l.map((t) => t * y).join('')) || (z === Number(ziffern) && z !== a)) return 'Die Teilergebnisse werden addiert, nicht nebeneinander geschrieben.';
      if (z === l[0] * y + l.slice(1).reduce((s, t) => s + t, 0)) return `Auch ${l.slice(1).join(' und ')} muss mal ${y} genommen werden.`;
      if (z === a + y || z === a - y) return `Fast. Du hast ${y} einmal zu ${z > a ? 'viel' : 'wenig'}.`;
      return nahDran(z, a);
    },
    bild: ({ x, y }) => ({ art: 'malkreuz', op: '·', oben: stellenTeile(x), links: y }),
  },
  geteiltHalb: {
    h1: ({ d }) => `Zerlege die Zahl in Teile, die du leicht durch ${d} teilen kannst: Zahlen aus der ${d}er-Reihe mal 10 oder mal 100. Teile jeden Teil und addiere.`,
    h2: ({ n, d }) => { const [t, ...rest] = teilbareTeile(n, d); return `${n} = ${teilbareTeile(n, d).join(' + ')}. ${t} : ${d} = ${t / d}. Jetzt noch ${rest.map((r) => `${r} : ${d}`).join(' und ')}.`; },
    loesung: ({ n, d }, a) => { const l = teilbareTeile(n, d); return `${l.map((t) => `${t} : ${d}`).join(' + ')} = ${l.map((t) => t / d).join(' + ')} = ${a}`; },
    fehler: ({ n, d }, z) => {
      const [t] = teilbareTeile(n, d);
      if (z === t / d) return 'Das ist erst der erste Teil. Teile auch den Rest und addiere.';
      return z > 0 && z * d !== n ? `Probe: ${z} · ${d} = ${z * d}. Das ist nicht ${n}.` : null;
    },
    bild: ({ n, d }) => ({ art: 'malkreuz', op: ':', oben: teilbareTeile(n, d), links: d }),
  },
};

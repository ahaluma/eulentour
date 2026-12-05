// Hilfen für die Vorgriff-Seiten auf Klasse 4 (docs/schule.md#hilfen), im selben Aufbau wie js/schule/hilfen.js.
import { zahlwortGross } from './vorgriff.js';

const WERT = { HT: 100000, ZT: 10000, T: 1000, H: 100, Z: 10, E: 1 };

export const HILFEN_VORGRIFF = {
  stellenGross: {
    h1: () => 'Jede Stelle hat ihren Wert: HT ist hunderttausend, ZT zehntausend, T tausend, H hundert, Z zehn, E eins. Fehlt eine Stelle, steht dort eine 0.',
    h2: ({ reihe }) => `${reihe.slice(0, 2).map(([z, s]) => `${z} ${s} = ${z * WERT[s]}`).join(', ')}. Jetzt die anderen Stellen dazu.`,
    loesung: ({ reihe }, a) => `${reihe.map(([z, s]) => z * WERT[s]).join(' + ')} = ${a}`,
    fehler: ({ reihe }, x) => (x === Number(reihe.map(([z]) => z).join('')) ? 'Eine Stelle fehlt: Schreib für jede leere Stelle eine 0.' : null),
  },
  zahlwortGross: {
    h1: () => 'Teile das Wort beim „tausend“: Was davor steht, sind die Tausender. Danach kommt der Rest. Fehlen Stellen, schreib 0.',
    h2: ({ n }) => `Vor „tausend“ steht „${zahlwortGross(Math.floor(n / 1000) * 1000).replace(/tausend$/, '')}“ = ${Math.floor(n / 1000)}. Also ${Math.floor(n / 1000)} Tausender, dann der Rest.`,
    loesung: ({ n }, a) => `${Math.floor(n / 1000) * 1000} + ${n % 1000} = ${a}`,
    fehler: ({ n }, x) => (x === Number(`${Math.floor(n / 1000)}${n % 1000}`) ? 'Hinter den Tausendern stehen immer drei Stellen. Fehlt etwas, schreib 0.' : null),
  },
  rundeTausend: {
    h1: () => 'Runden auf Tausender: Schau auf die Hunderter. Bei 0 bis 4 abrunden, bei 5 bis 9 aufrunden.',
    h2: ({ n }) => `${n} liegt zwischen ${Math.floor(n / 1000) * 1000} und ${Math.floor(n / 1000) * 1000 + 1000}. Die Hunderterziffer ist ${Math.floor(n / 100) % 10}.`,
    loesung: ({ n }, a) => `Hunderter ${Math.floor(n / 100) % 10} → ${Math.floor(n / 100) % 10 >= 5 ? 'auf' : 'ab'}runden: ${n} ≈ ${a}`,
    fehler: ({ n }, x) => (x === Math.round(n / 100) * 100 ? 'Das ist auf Hunderter gerundet. Gefragt sind Tausender.' : null),
  },
  plusGross: {
    h1: () => 'Rechne erst mit den Tausendern, dann mit den Hundertern.',
    h2: ({ x, y, op }) => { const t = Math.floor(y / 1000) * 1000, r = op === '+' ? x + t : x - t; return t ? `${x} ${op} ${t} = ${r}. Jetzt noch ${op} ${y - t}.` : `${x} ${op} ${y}: Rechne mit Hundertern, ${x / 100} ${op} ${y / 100}.`; },
    loesung: ({ x, y, op }, a) => { const t = Math.floor(y / 1000) * 1000, r = op === '+' ? x + t : x - t; return t && y - t ? `${x} ${op} ${t} = ${r}, ${r} ${op} ${y - t} = ${a}` : `${x} ${op} ${y} = ${a}`; },
    fehler: ({ x, y, op }, z, a) => (Math.abs(z - a) === 1000 ? 'Fast. Du liegst um 1000 daneben. Prüfe den Übergang bei den Tausendern.' : Math.abs(z - a) === 100 ? 'Fast. Du liegst um 100 daneben.' : null),
    bild: ({ x, y, op }) => ({ art: 'sprung', start: x, op, spruenge: [Math.floor(y / 1000) * 1000, y % 1000].filter((d) => d > 0) }),
  },
  ergaenzenGross: {
    h1: () => 'Ergänze in Schritten: erst bis zum nächsten Tausender, dann bis zum Ziel.',
    h2: ({ x }) => { const t = Math.ceil(x / 1000) * 1000; return t > x ? `${x} + ${t - x} = ${t}. Jetzt bis 10000.` : `${x} ist schon ein Tausender. Wie viele Tausender fehlen bis 10000?`; },
    loesung: ({ x, ziel }, a) => { const t = Math.ceil(x / 1000) * 1000; return t > x && t < ziel ? `${t - x} + ${ziel - t} = ${a}` : `${ziel} − ${x} = ${a}`; },
    fehler: ({ x, ziel }, z) => (z === ziel - x + 1000 || z === ziel - x - 1000 ? 'Fast. Zähle die Tausender nochmal.' : null),
  },
};

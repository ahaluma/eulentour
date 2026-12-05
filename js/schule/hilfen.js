// Die Hilfen der Schule (docs/schule.md#hilfen): Jede Antwort wird sofort geprüft. Nach dem ersten Fehlversuch
// kommt Hilfe 1 (der Weg, ohne Ergebnis), nach dem zweiten Hilfe 2 (der erste Schritt mit den echten Zahlen),
// nach dem dritten die Lösung mit dem kurzen Rechenweg. Die Hilfen stehen nicht bei jeder Aufgabe, sondern je
// Rechenart: Jede Aufgabe trägt in teil.hilfe ihre Rechenart und ihre Zahlen, und die Vorlagen hier setzen sie ein.
// Erkennt das Spiel in der falschen Antwort einen typischen Fehler, ersetzt ein gezielter Satz die Hilfe 1.
// Wo Zahlen allein nicht reichen, kommt ein Bild dazu (js/schule/bilder.js zeichnet es). Rein: kein DOM.
import { HILFEN_RECHNEN } from './hilfen-rechnen.js';
import { HILFEN_GROESSEN } from './hilfen-groessen.js';
import { HILFEN_MAUERN } from './hilfen-mauern.js';
import { HILFEN_RAUM } from './hilfen-raum.js';
import { HILFEN_VORGRIFF } from './hilfen-vorgriff.js';
import { HILFEN_GLATT } from './hilfen-glatt.js';

// Punkte je Teil nach Versuchen: richtig beim 1. Versuch 1, beim 2. ½, beim 3. ¼, nach der Lösung 0.
export const PUNKTE = [1, 0.5, 0.25, 0];
export const VERSUCHE = 3;
export const punkteFuer = (fehlversuche, richtig, max = 1) => (richtig ? max * PUNKTE[Math.min(fehlversuche, 3)] : 0);

const hze = (n) => ({ h: Math.floor(n / 100), z: Math.floor((n % 100) / 10), e: n % 10 });
const wert = { Einer: 1, Zehner: 10, Hunderter: 100, Tausender: 1000 };
const nf = (n) => String(n);

// Zerlegt eine Zahl in die Sprünge eines Rechenstrichs: Hunderter, Zehner, Einer (ohne Nullen).
export function spruenge(y) {
  const { h, z, e } = hze(y), t = Math.floor(y / 1000) * 1000;
  return [t + h * 100, z * 10, e].filter((x) => x > 0);
}

// Eine Kette wie „347 + 200 = 547, 547 + 40 = 587“. Rein.
function kette(x, op, teile) {
  const schritte = [];
  let a = x;
  for (const d of teile) {
    const b = op === '+' ? a + d : a - d;
    schritte.push(`${a} ${op} ${d} = ${b}`);
    a = b;
  }
  return schritte;
}

const strichText = (k) => (k === 1 ? '1 Strich' : `${k} Striche`);
const stelleVon = (d) => (d % 100 === 0 ? 'Hundertern' : d % 10 === 0 ? 'Zehnern' : 'Einern');

// Hilfe 2 für Kopfrechnen: der erste Sprung mit den echten Zahlen, der Rest bleibt offen.
function ersterSprung(x, op, y) {
  const l = spruenge(y), [erster] = kette(x, op, l);
  if (l.length > 1) return `${erster}. Dann weiter: ${l.slice(1).map((d) => `${op} ${d}`).join(', ')}.`;
  const st = stelleVon(y), g = { Hundertern: 100, Zehnern: 10, Einern: 1 }[st], r = op === '+' ? x + y : x - y;
  if (Math.floor(x / (g * 10)) !== Math.floor(r / (g * 10)) && g < 100) {
    const grenze = op === '+' ? Math.ceil((x + 1) / (g * 10)) * g * 10 : Math.floor(x / (g * 10)) * g * 10, d = Math.abs(grenze - x);
    return `Erst bis ${grenze}: ${x} ${op} ${d} = ${grenze}. Dann noch ${op} ${y - d}.`;
  }
  const name = { Hundertern: 'Hunderter', Zehnern: 'Zehner', Einern: 'Einer' }[st];
  return `Nur die ${name} ändern sich: ${Math.floor(x / g) % 10} ${name} ${op} ${y / g} ${name}.`;
}

// Ergänzen in Sprüngen bis zum nächsten Zehner, Hunderter, Ziel: [[von, bis], ...] ohne Nullsprünge.
function ergaenzSchritte(x, ziel) {
  const punkte = [x, Math.min(ziel, Math.ceil(x / 10) * 10), Math.min(ziel, Math.ceil(x / 100) * 100), ziel];
  const l = [];
  for (let i = 1; i < punkte.length; i++) if (punkte[i] > punkte[i - 1]) l.push([punkte[i - 1], punkte[i]]);
  return l;
}

// Die Ziffern beim schriftlichen Addieren: je Stelle Summe, Ziffer und Übertrag.
export function stellenSummen(zahlen) {
  const l = [];
  let u = 0;
  for (let st = 1; st <= 1000; st *= 10) {
    const s = zahlen.reduce((a, x) => a + (Math.floor(x / st) % 10), 0) + u;
    if (st > Math.max(...zahlen) && s === 0) break;
    l.push({ stelle: { 1: 'Einer', 10: 'Zehner', 100: 'Hunderter', 1000: 'Tausender' }[st], summe: s, mitUebertrag: u, ziffer: s % 10, uebertrag: Math.floor(s / 10) });
    u = Math.floor(s / 10);
  }
  return l;
}

// Fehler, die bei vielen Rechenarten vorkommen.
function allgemein(w, eingabe, antwort) {
  if (eingabe == null) return null;
  const d = eingabe - antwort;
  if (Math.abs(d) === 1) return 'Fast. Du liegst um eins daneben. Zähl den letzten Schritt nochmal.';
  if (Math.abs(d) === 10 || Math.abs(d) === 100) return `Fast. Du liegst um ${Math.abs(d)} daneben. Prüfe den Übergang bei den ${Math.abs(d) === 10 ? 'Zehnern' : 'Hundertern'}.`;
  return null;
}

const nachbar = (art) => ({ zehnerKlein: [10, 'kleinere', 'Nachbarzehner'], zehnerGross: [10, 'größere', 'Nachbarzehner'], hundertKlein: [100, 'kleinere', 'Nachbarhunderter'], hundertGross: [100, 'größere', 'Nachbarhunderter'] })[art];

const nachbarHilfe = (art) => ({
  h1: ({ n }) => { const [g, , name] = nachbar(art); return `${name}: die ${g === 10 ? 'Zehnerzahlen' : 'Hunderterzahlen'} direkt vor und nach ${n}. Dabei werden die ${g === 10 ? 'Einer' : 'Zehner und Einer'} zu 0.`; },
  h2: ({ n }) => { const [g, wie] = nachbar(art); return `${n} liegt zwischen ${Math.floor(n / g) * g} und ${Math.ceil(n / g) * g}. Gefragt ist der ${wie}.`; },
  loesung: ({ n }, a) => `${n} liegt zwischen ${Math.floor(n / nachbar(art)[0]) * nachbar(art)[0]} und ${Math.ceil(n / nachbar(art)[0]) * nachbar(art)[0]} → ${a}`,
  fehler: ({ n }, x, a) => {
    const [g, wie, name] = nachbar(art), andereG = g === 10 ? 100 : 10;
    if (x === Math.floor(n / andereG) * andereG || x === Math.ceil(n / andereG) * andereG) return `Lies nochmal: Gefragt ist der ${name}, nicht der Nachbar${g === 10 ? 'hunderter' : 'zehner'}.`;
    if (x === Math.floor(n / g) * g || x === Math.ceil(n / g) * g) return `Das ist der andere Nachbar. Gefragt ist der ${wie}.`;
    return null;
  },
  bild: ({ n }) => { const g = nachbar(art)[0]; return { art: 'strahlKurz', von: Math.floor(n / g) * g, bis: Math.ceil(n / g) * g, punkt: n }; },
});

const rundenHilfe = (g) => ({
  h1: () => `Runden auf ${g === 10 ? 'Zehner' : 'Hunderter'}: Schau auf die ${g === 10 ? 'Einer' : 'Zehner'}. Bei 0 bis 4 abrunden, bei 5 bis 9 aufrunden.`,
  h2: ({ n }) => `${n} liegt zwischen ${Math.floor(n / g) * g} und ${Math.floor(n / g) * g + g}. Die ${g === 10 ? 'Einer' : 'Zehner'}ziffer ist ${Math.floor(n / (g / 10)) % 10}.`,
  loesung: ({ n }, a) => `${g === 10 ? 'Einer' : 'Zehner'} ${Math.floor(n / (g / 10)) % 10} → ${Math.floor(n / (g / 10)) % 10 >= 5 ? 'auf' : 'ab'}runden: ${n} ≈ ${a}`,
  fehler: ({ n }, x) => {
    const andere = g === 10 ? 100 : 10;
    if (x === Math.round(n / andere) * andere && x !== Math.round(n / g) * g) return `Lies nochmal: Gerundet wird auf ${g === 10 ? 'Zehner' : 'Hunderter'}.`;
    if (x === Math.floor(n / g) * g || x === Math.floor(n / g) * g + g) return `Andersherum: Bei ${Math.floor(n / (g / 10)) % 10} wird ${Math.floor(n / (g / 10)) % 10 >= 5 ? 'aufgerundet' : 'abgerundet'}.`;
    return null;
  },
  bild: ({ n }) => ({ art: 'strahlKurz', von: Math.floor(n / g) * g, bis: Math.floor(n / g) * g + g, punkt: n, mitte: true }),
});

export const HILFEN = {
  // ---------- Stellenwerte
  stellenZahl: {
    h1: ({ reihe }) => `Rechne jede Stelle in Einer um: ein H ist hundert, ein Z zehn, ein E eins. Dann alles addieren.${reihe !== 'HZE' && reihe.length === 3 ? ' Achtung, die Reihenfolge ist durcheinander.' : ''}`,
    h2: ({ h, z, e }) => `${h} H = ${h * 100}, ${z} Z = ${z * 10}, ${e} E = ${e}. Jetzt zusammenzählen.`,
    loesung: ({ h, z, e }, a) => `${h * 100} + ${z * 10} + ${e} = ${a}`,
    fehler: ({ h, z, e }, x) => {
      if (x === Number(`${h}${z}${e}`)) return `Nicht einfach hintereinander schreiben: ${z >= 10 ? `${z} Zehner sind mehr als 100` : `${e} Einer sind mehr als 10`}. Bündle zuerst.`;
      const vertauscht = [h * 100 + e * 10 + z, z * 100 + h * 10 + e, e * 100 + z * 10 + h];
      if (vertauscht.includes(x)) return 'Achte auf die Buchstaben H, Z, E: Die Reihenfolge ist durcheinander.';
      return null;
    },
    bild: ({ h, z, e }) => ({ art: 'bloecke', h, z, e }),
  },
  umrechnen: {
    h1: () => 'Bündeln: Zehn Einer ergeben einen Zehner, zehn Zehner einen Hunderter, zehn Hunderter einen Tausender.',
    h2: ({ n, von, nach }) => (wert[von] > wert[nach] ? `1 ${von.replace(/n$/, '')} = ${wert[von] / wert[nach]} ${nach}. Also ${n} · ${wert[von] / wert[nach]}.` : `Je ${wert[nach] / wert[von]} ${von} sind 1 ${nach.replace(/n$/, '')}. Also ${n} : ${wert[nach] / wert[von]}.`),
    loesung: ({ n, von, nach }, a) => (wert[von] > wert[nach] ? `${n} · ${wert[von] / wert[nach]} = ${a}` : `${n} : ${wert[nach] / wert[von]} = ${a}`),
    bild: ({ von, nach }) => ({ art: 'buendeln', von, nach }),
  },
  zahlwort: {
    h1: () => 'Teile das Wort: erst „…hundert“, dann der Rest. Steht kein Zehner da, kommt eine 0 in die Mitte.',
    h2: ({ n }) => { const { h } = hze(n), r = n % 100; return r ? `„${zahlwortTeile(n)[0]}“ = ${h * 100}. Jetzt „${zahlwortTeile(n)[1]}“ = ${r} dazu.` : `Nur „${zahlwortTeile(n)[0]}“: ${h} Hunderter, 0 Zehner, 0 Einer.`; },
    loesung: ({ n }, a) => `${Math.floor(n / 100) * 100} + ${n % 100} = ${a}`,
    fehler: ({ n }, x) => (x === Number(`${Math.floor(n / 100)}${n % 100}`) && n % 100 < 10 ? 'Es fehlt ein Zehner: Bei hundert-drei steht in der Mitte eine 0.' : null),
    bild: ({ n }) => ({ art: 'hze', ...hze(n) }),
  },
  zerlegen: {
    h1: ({ stelle }) => `Zerlege in Hunderter, Zehner und Einer. Gesucht ist der ${stelle === 'Zehner' ? 'Zehner' : 'Hunderter'}-Teil.`,
    h2: ({ n, stelle }) => { const { h, z } = hze(n); return stelle === 'Zehner' ? `${n} hat ${z} Zehner. Wie viel sind ${z} Zehner?` : `${n} hat ${h} Hunderter. Wie viel sind ${h} Hunderter?`; },
    loesung: ({ n, stelle }, a) => { const { h, z } = hze(n); return stelle === 'Zehner' ? `${z} Zehner = ${a}` : `${h} Hunderter = ${a}`; },
    fehler: ({ n, stelle }, x) => { const { h, z } = hze(n); return (stelle === 'Zehner' && x === z) || (stelle === 'Hunderter' && x === h) ? 'Gesucht ist der Wert, nicht die Ziffer: Hänge die Nullen an.' : null; },
    bild: ({ n }) => ({ art: 'bloecke', ...hze(n) }),
  },
  zusammen: {
    h1: () => 'Zähle die Teile zusammen.',
    h2: ({ teile }) => `${teile.join(' + ')}: Hunderter und Einer stehen an verschiedenen Stellen.`,
    loesung: ({ teile }, a) => `${teile.join(' + ')} = ${a}`,
  },
  insgesamt: {
    h1: ({ einheit }) => `Insgesamt ${einheit}: Wie oft passt ${wert[einheit]} in die Zahl? ${einheit === 'Einer' ? 'Jede Zahl besteht ganz aus Einern.' : `Streiche die Stellen rechts von den ${einheit}n weg.`}`,
    h2: ({ n, einheit }) => (einheit === 'Einer' ? `${n} besteht aus lauter Einern. Wie viele sind es?` : `${n} = ${Math.floor(n / wert[einheit]) * wert[einheit]} + ${n % wert[einheit]}. Wie viele ${einheit} sind ${Math.floor(n / wert[einheit]) * wert[einheit]}?`),
    loesung: ({ n, einheit }, a) => (einheit === 'Einer' ? `${n} besteht aus ${n} Einern → ${a}` : `${Math.floor(n / wert[einheit]) * wert[einheit]} : ${wert[einheit]} = ${a}`),
    fehler: ({ n, einheit }, x) => (einheit !== 'Einer' && x === Math.floor(n / wert[einheit]) % 10 ? 'Das ist nur die Ziffer an der Stelle. Gefragt ist, wie viele es insgesamt sind, auch in den Stellen davor.' : null),
    bild: ({ n, einheit }) => (n < 1000 && einheit !== 'Einer' ? { art: 'bloecke', ...hze(n), buendel: einheit } : null),
  },
  // ---------- Nachbarn, Runden, Mitte
  vor: {
    h1: () => 'Der Vorgänger ist die Zahl direkt davor: eins weniger.',
    h2: ({ n }) => `Zähl rückwärts: … ?, ${n}.`,
    loesung: ({ n }, a) => `${n} − 1 = ${a}`,
    fehler: ({ n }, x) => (x === n + 1 ? 'Das ist der Nachfolger. Der Vorgänger kommt davor.' : null),
    bild: ({ n }) => ({ art: 'strahlKurz', von: n - 2, bis: n + 2, punkt: n, einzeln: true }),
  },
  nach: {
    h1: () => 'Der Nachfolger ist die Zahl direkt danach: eins mehr.',
    h2: ({ n }) => `Zähl weiter: ${n}, ?`,
    loesung: ({ n }, a) => `${n} + 1 = ${a}`,
    fehler: ({ n }, x) => (x === n - 1 ? 'Das ist der Vorgänger. Der Nachfolger kommt danach.' : null),
    bild: ({ n }) => ({ art: 'strahlKurz', von: n - 2, bis: n + 2, punkt: n, einzeln: true }),
  },
  zehnerKlein: nachbarHilfe('zehnerKlein'),
  zehnerGross: nachbarHilfe('zehnerGross'),
  hundertKlein: nachbarHilfe('hundertKlein'),
  hundertGross: nachbarHilfe('hundertGross'),
  rundeZehner: rundenHilfe(10),
  rundeHundert: rundenHilfe(100),
  mitte: {
    h1: () => 'Mitte: Abstand ausrechnen, halbieren und zur kleineren Zahl dazuzählen.',
    h2: ({ von, bis }) => `Abstand: ${bis} − ${von} = ${bis - von}. Die Hälfte davon ist ${(bis - von) / 2}.`,
    loesung: ({ von, bis }, a) => `${von} + ${(bis - von) / 2} = ${a}`,
    fehler: ({ von, bis }, x) => (x === (bis - von) / 2 ? 'Das ist der halbe Abstand. Zähl ihn noch zur kleineren Zahl dazu.' : null),
    bild: ({ von, bis }) => ({ art: 'strahlKurz', von, bis, punkt: null, mitte: true }),
  },
  // ---------- Zahlenstrahl
  pfeil: {
    h1: () => 'Erst die Schrittgröße: Abstand der beschrifteten Zahlen geteilt durch die Striche dazwischen. Dann vom nächsten beschrifteten Strich aus zählen.',
    h2: ({ beschriftet: [[i1, w1], [i2, w2]], schritt, i }) => `(${w2} − ${w1}) : ${i2 - i1} = ${schritt}. Pfeil steht ${strichText(Math.abs(i - (Math.abs(i - i1) <= Math.abs(i - i2) ? i1 : i2)))} ${i < (Math.abs(i - i1) <= Math.abs(i - i2) ? i1 : i2) ? 'vor' : 'nach'} ${Math.abs(i - i1) <= Math.abs(i - i2) ? w1 : w2}.`,
    loesung: ({ beschriftet: [[i1, w1], [i2, w2]], schritt, i }, a) => { const [j, w] = Math.abs(i - i1) <= Math.abs(i - i2) ? [i1, w1] : [i2, w2]; return `${w} ${i >= j ? '+' : '−'} ${Math.abs(i - j)} · ${schritt} = ${a}`; },
    fehler: ({ beschriftet: [[i1, w1]], schritt, i }, x, a) => {
      if (Math.abs(x - a) === schritt) return 'Fast. Du bist einen Strich daneben. Zähl die Striche nochmal.';
      for (const s of [1, 10]) if (s !== schritt && x === w1 + (i - i1) * s) return `Ein Schritt ist hier nicht ${s}. Rechne die Schrittgröße zuerst aus.`;
      return null;
    },
    bild: ({ start, schritt, beschriftet, i, name }) => ({ art: 'strahl', start, schritt, striche: 20, beschriftet, pfeile: [[i, name]], zaehle: { von: (Math.abs(i - beschriftet[0][0]) <= Math.abs(i - beschriftet[1][0]) ? beschriftet[0][0] : beschriftet[1][0]), bis: i } }),
  },
  schritt: {
    h1: () => 'Schrittgröße = ganzer Abstand geteilt durch die Zahl der Schritte.',
    h2: ({ von, bis, n }) => `Abstand: ${bis} − ${von} = ${bis - von}. Jetzt durch ${n} teilen.`,
    loesung: ({ von, bis, n }, a) => `(${bis} − ${von}) : ${n} = ${a}`,
    fehler: ({ von, bis }, x) => (x === bis - von ? 'Das ist der ganze Abstand. Teile ihn noch durch die Zahl der Schritte.' : null),
  },
  // ---------- Plus und Minus
  plus: {
    h1: () => 'Zerlege die zweite Zahl in Hunderter, Zehner und Einer und rechne Schritt für Schritt.',
    h2: ({ x, y }) => ersterSprung(x, '+', y),
    loesung: ({ x, y }) => kette(x, '+', spruenge(y)).join(', '),
    fehler: (w, x, a) => allgemein(w, x, a),
    bild: ({ x, y }) => ({ art: 'sprung', start: x, op: '+', spruenge: spruenge(y) }),
  },
  minus: {
    h1: () => 'Zerlege die zweite Zahl in Hunderter, Zehner und Einer und zieh Schritt für Schritt ab.',
    h2: ({ x, y }) => ersterSprung(x, '−', y),
    loesung: ({ x, y }) => kette(x, '−', spruenge(y)).join(', '),
    fehler: (w, x, a) => allgemein(w, x, a),
    bild: ({ x, y }) => ({ art: 'sprung', start: x, op: '−', spruenge: spruenge(y) }),
  },
  ergaenzen: {
    h1: () => 'Ergänzen: Spring vom ersten Wert zum nächsten vollen Zehner, dann zum vollen Hunderter, dann zum Ziel. Zähl die Sprünge zusammen.',
    h2: ({ x, ziel }) => {
      const l = ergaenzSchritte(x, ziel);
      if (l.length === 1) return `${x} und ${ziel} unterscheiden sich nur bei den ${stelleVon(ziel - x)}: Zähl von ${x} in ${stelleVon(ziel - x).replace(/n$/, '')}schritten bis ${ziel}.`;
      return `${l.slice(0, -1).map(([a, b]) => `${a} → ${b} (+${b - a})`).join(', ')}, ${l.at(-1)[0]} → ${ziel} (+ ?). Dann alle Sprünge zusammenzählen.`;
    },
    loesung: ({ x, ziel }, a) => `${ziel} − ${x} = ${a}`,
    fehler: (w, x, a) => allgemein(w, x, a),
    bild: ({ x, ziel }) => ({ art: 'sprung', start: x, op: '+', spruenge: ergaenzSchritte(x, ziel).map(([a, b]) => b - a) }),
  },
  umkehrMinus: {
    h1: () => 'Umkehraufgabe: Was abgezogen wurde, zählst du wieder dazu.',
    h2: ({ d, r }) => `? − ${d} = ${r} heißt: ${r} + ${d} = ?`,
    loesung: ({ d, r }, a) => `${r} + ${d} = ${a}`,
    fehler: ({ d, r }, x) => (x === r - d ? 'Andersherum: Die gesuchte Zahl ist größer als das Ergebnis. Rechne plus.' : null),
  },
  abstand: {
    h1: () => 'Wie viel muss weg, damit das Ergebnis herauskommt? Das ist der Abstand der beiden Zahlen.',
    h2: ({ x, r }) => `${x} − ? = ${r} heißt: ${x} − ${r} = ?`,
    loesung: ({ x, r }, a) => `${x} − ${r} = ${a}`,
    fehler: (w, x, a) => allgemein(w, x, a),
    bild: ({ x, r }) => ({ art: 'sprung', start: r, op: '+', spruenge: [x - r], ziel: x }),
  },
  geschicktPlus: {
    h1: ({ y }) => `${y} ist fast ${Math.ceil(y / 100) * 100}. Rechne mit dem vollen Hunderter und nimm den Rest wieder weg.`,
    h2: ({ x, y }) => `${x} + ${Math.ceil(y / 100) * 100} = ${x + Math.ceil(y / 100) * 100}. Jetzt noch − ${Math.ceil(y / 100) * 100 - y}.`,
    loesung: ({ x, y }, a) => `${x} + ${Math.ceil(y / 100) * 100} − ${Math.ceil(y / 100) * 100 - y} = ${a}`,
    fehler: (w, x, a) => allgemein(w, x, a),
  },
  geschicktMinus: {
    h1: () => 'Schau genau hin: Die erste Zahl ist aus einer anderen Zahl plus der zweiten entstanden.',
    h2: ({ x, y }) => `${x} = ? + ${y}. Was bleibt, wenn ${y} wieder weggeht?`,
    loesung: ({ x, y }, a) => `${x} − ${y} = ${a}`,
    fehler: (w, x, a) => allgemein(w, x, a),
  },
  // ---------- Schriftlich
  schriftlich: {
    h1: () => 'Von rechts nach links: erst Einer, dann Zehner, dann Hunderter. Ist eine Summe 10 oder mehr, schreib die Einerziffer und trag 1 in die nächste Stelle.',
    h2: ({ zahlen }) => { const s = stellenSummen(zahlen)[0]; return `Einer: ${zahlen.map((x) => x % 10).join(' + ')} = ${s.summe}. Schreib ${s.ziffer}${s.uebertrag ? `, Übertrag ${s.uebertrag}` : ''}. Jetzt die Zehner.`; },
    loesung: ({ zahlen }, a) => `${stellenSummen(zahlen).map((s) => `${s.stelle} ${s.summe}`).join(', ')} → ${a}`,
    fehler: ({ zahlen }, x) => {
      const ohne = [1, 10, 100, 1000].reduce((s, st) => s + (zahlen.reduce((a, z) => a + (Math.floor(z / st) % 10), 0) % 10) * st, 0);
      return x === ohne ? 'Übertrag vergessen? Ergibt eine Stelle 10 oder mehr, kommt der Übertrag in die nächste Stelle.' : allgemein(null, x, zahlen.reduce((s, z) => s + z, 0));
    },
    bild: ({ zahlen }) => ({ art: 'schriftlich', zahlen, uebertrag: stellenSummen(zahlen).map((s) => s.uebertrag) }),
  },
  ueberschlag: {
    h1: () => 'Überschlag: Runde jede Zahl auf Hunderter und addiere die gerundeten Zahlen.',
    h2: ({ x, y }) => `${x} ≈ ${Math.round(x / 100) * 100}. Jetzt ${y} runden.`,
    loesung: ({ x, y }, a) => `${Math.round(x / 100) * 100} + ${Math.round(y / 100) * 100} = ${a}`,
    fehler: ({ x, y }, z) => (z === x + y ? 'Das ist das genaue Ergebnis. Beim Überschlag rechnest du mit gerundeten Zahlen.' : null),
  },
  // ---------- Mal und Geteilt
  mal: {
    h1: ({ x, y }) => `Nutze eine leichte Aufgabe: 5 · ${y} oder 10 · ${y}, dann ein paar ${y} dazu oder weg.`,
    h2: ({ x, y }) => {
      if (x === 10) return `10 · ${y}: an ${y} eine 0 anhängen.`;
      if (x === 5) return `10 · ${y} = ${10 * y}. 5 · ${y} ist die Hälfte davon.`;
      if (x === 9) return `10 · ${y} = ${10 * y}. Davon ${y} weg.`;
      if (x <= 2) return `${x} · ${y} = ${Array(x).fill(y).join(' + ')}`;
      const b = x > 5 ? 5 : 2;
      return `${b} · ${y} = ${b * y}. Dazu noch ${x - b} · ${y}.`;
    },
    loesung: ({ x, y }, a) => {
      if (x === 10 || x <= 2) return `${x} · ${y} = ${a}`;
      if (x === 5) return `${10 * y} : 2 = ${a}`;
      if (x === 9) return `${10 * y} − ${y} = ${a}`;
      const b = x > 5 ? 5 : 2;
      return `${b} · ${y} + ${x - b} · ${y} = ${b * y} + ${(x - b) * y} = ${a}`;
    },
    fehler: ({ x, y }, z, a) => (z === a + y || z === a - y ? `Fast. Du hast ${y} einmal zu ${z > a ? 'viel' : 'wenig'}.` : z === x + y ? 'Das ist plus. Mal heißt: so oft dieselbe Zahl.' : null),
    bild: ({ x, y }) => ({ art: 'punkte', reihen: x, spalten: y, teilung: x > 5 ? 5 : x > 2 && x < 5 ? 2 : null }),
  },
  malZehner: {
    h1: ({ x, y }) => `${x * 10} = ${x} · 10. Rechne erst ${x} · ${y}, dann mal 10.`,
    h2: ({ x, y }) => `${x} · ${y} = ${x * y}. Jetzt mal 10.`,
    loesung: ({ x, y }, a) => `${x} · ${y} = ${x * y}, mal 10 = ${a}`,
    fehler: ({ x, y }, z) => (z === x * y ? 'Die 10 fehlt noch: mal 10 heißt, eine 0 anhängen.' : null),
  },
  malFehlt: {
    h1: () => 'Welche Zahl gehört in die Lücke? Das ist eine Geteilt-Aufgabe.',
    h2: ({ x, p }) => `${x} · ? = ${p} heißt: ${p} : ${x} = ?`,
    loesung: ({ x, p }, a) => `${p} : ${x} = ${a}`,
    bild: ({ x, p }) => ({ art: 'punkte', reihen: x, spalten: p / x, verdeckt: true }),
  },
  geteilt: {
    h1: ({ x }) => `Umkehraufgabe: ${x} mal wie viel ergibt die erste Zahl?`,
    h2: ({ x, y }) => { const t = y === 5 ? 10 : 5; return `${x} · ${t} = ${x * t}. Das ist zu ${t > y ? 'viel' : 'wenig'}.`; },
    loesung: ({ x, y }, a) => `${x} · ${a} = ${x * y}, also ${x * y} : ${x} = ${a}`,
    bild: ({ x, y }) => ({ art: 'punkte', reihen: x, spalten: y }),
  },
  geteiltZehner: {
    h1: ({ x, y }) => `${x * y * 10} = ${x * y} Zehner. Teile die Zehner: ${x * y} : ${x}, dann mal 10.`,
    h2: ({ x, y }) => `${x * y} : ${x} = ${y}. Das sind ${y} Zehner.`,
    loesung: ({ x, y }, a) => `${x * y} : ${x} = ${y}, mal 10 = ${a}`,
    fehler: ({ y }, z) => (z === y ? 'Das sind Zehner: mal 10.' : null),
  },
  restErgebnis: {
    h1: ({ d }) => `Suche in der ${d}er-Reihe die größte Zahl, die nicht größer ist als die erste Zahl.`,
    h2: ({ n, d }) => `${d}er-Reihe: … ${[...Array(4).keys()].map((k) => (Math.floor(n / d) - 2 + k) * d).filter((v) => v > 0).join(', ')} …. Welche passt noch unter ${n}?`,
    loesung: ({ n, d }, a) => `${a} · ${d} = ${a * d} ≤ ${n}, ${a + 1} · ${d} = ${(a + 1) * d} > ${n} → ${a}`,
    fehler: ({ n, d }, z) => (z * d > n ? `${z} · ${d} = ${z * d} ist schon größer als ${n}.` : null),
    bild: ({ n, d }) => ({ art: 'punkte', reihen: Math.floor(n / d), spalten: d, rest: n % d }),
  },
  rest: {
    h1: () => 'Rest = erste Zahl minus das, was in die Reihe gepasst hat.',
    h2: ({ d, q }) => `${q} · ${d} = ${q * d}.`,
    loesung: ({ n, d, q }, a) => `${n} − ${q * d} = ${a}`,
    fehler: ({ d }, z) => (z >= d ? `Der Rest muss kleiner als ${d} sein, sonst passt noch einmal ${d} hinein.` : null),
    bild: ({ n, d }) => ({ art: 'punkte', reihen: Math.floor(n / d), spalten: d, rest: n % d }),
  },
  malZerlegen: {
    h1: ({ x }) => `Zerlege ${x} in 10 + ${x - 10}. Rechne beide Teile und addiere.`,
    h2: ({ x, y }) => `10 · ${y} = ${10 * y}. Jetzt ${x - 10} · ${y}.`,
    loesung: ({ x, y }, a) => `10 · ${y} + ${x - 10} · ${y} = ${10 * y} + ${(x - 10) * y} = ${a}`,
    fehler: ({ x, y }, z) => (z === 10 * y + (x - 10) ? `Auch die ${x - 10} muss mal ${y} genommen werden.` : null),
    bild: ({ x, y }) => ({ art: 'punkte', reihen: x, spalten: y, teilung: 10 }),
  },
  reihe: {
    h1: () => 'Wie groß ist der Abstand von einer Zahl zur nächsten? So geht es weiter.',
    h2: ({ d }) => `Der Abstand ist ${Math.abs(d)}, die Reihe wird ${d > 0 ? 'größer' : 'kleiner'}.`,
    loesung: ({ a, d }, r) => `${a} ${d > 0 ? '+' : '−'} ${Math.abs(d)} = ${r}`,
  },
  // ---------- Zahlenrätsel
  stellenRaetsel: {
    h1: () => 'Schreib H, Z und E einzeln auf. Zuerst das, was fest ist, dann die Angaben, die sich darauf beziehen. Lies bei jeder Angabe, worauf sie sich bezieht.',
    h2: ({ h, z, zText }) => `H = ${h}. „${zText}“ → Z = ${z}. Jetzt E aus der letzten Angabe.`,
    loesung: ({ h, z, e }, a) => `H ${h}, Z ${z}, E ${e} → ${a}`,
    fehler: ({ h, z, e }, x) => {
      const t = hze(x);
      if (t.h === h && t.z === z && t.e !== e) return 'H und Z stimmen. Lies die Angabe zu den Einern nochmal genau: worauf bezieht sie sich?';
      if (t.h === h && t.z !== z) return 'Lies die Angabe zu den Zehnern nochmal genau.';
      return null;
    },
    bild: ({ h }) => ({ art: 'hze', h, z: null, e: null }),
  },
  denkePlus: {
    h1: () => 'Rückwärts denken: Was dazugekommen ist, nimmst du wieder weg.',
    h2: ({ p, s }) => `? + ${p} = ${s} heißt: ${s} − ${p} = ?`,
    loesung: ({ p, s }, a) => `${s} − ${p} = ${a}`,
    fehler: ({ p, s }, x) => (x === s + p ? 'Andersherum: Die gedachte Zahl ist kleiner. Rechne minus.' : null),
  },
  denkeMal: {
    h1: () => 'Rückwärts denken: Mal wird zu Geteilt.',
    h2: ({ f, s }) => `? · ${f} = ${s} heißt: ${s} : ${f} = ?`,
    loesung: ({ f, s }, a) => `${s} : ${f} = ${a}`,
  },
  denkeMalPlus: {
    h1: () => 'Rückwärts denken, von hinten: erst das Dazuzählen rückgängig machen, dann das Malnehmen.',
    h2: ({ v, s, u }) => `${s} − ${v} = ${s - v}. Jetzt ${s - v} : ${u}.`,
    loesung: ({ u, v, s }, a) => `(${s} − ${v}) : ${u} = ${a}`,
    fehler: ({ u, v, s }, x) => (x === Math.round(s / u) - v || x * u === s ? 'Die Reihenfolge rückwärts: zuerst minus, dann geteilt.' : null),
  },
  groesste: {
    h1: () => 'Größte Zahl: die größte Ziffer nach vorn, die kleinste nach hinten.',
    h2: ({ ziffern }) => `Ziffern der Größe nach: ${[...ziffern].sort((a, b) => b - a).join(', ')}.`,
    loesung: ({ ziffern }, a) => `${[...ziffern].sort((p, q) => q - p).join(' > ')} → ${a}`,
    bild: ({ ziffern }) => ({ art: 'hze', ...hze(Number([...ziffern].sort((a, b) => b - a).join(''))) }),
  },
  kleinste: {
    h1: () => 'Kleinste Zahl: die kleinste Ziffer nach vorn. Aber eine 0 darf nicht vorne stehen.',
    h2: ({ ziffern }) => `Ziffern der Größe nach: ${[...ziffern].sort((a, b) => a - b).join(', ')}.${ziffern.includes(0) ? ' Die 0 kommt an die zweite Stelle.' : ''}`,
    loesung: ({ ziffern }, a) => `${ziffern.includes(0) ? 'kleinste Ziffer außer 0 vorn, dann der Rest aufsteigend' : [...ziffern].sort((p, q) => p - q).join(' < ')} → ${a}`,
    fehler: ({ ziffern }, x) => (ziffern.includes(0) && x < 100 ? 'Eine Zahl mit 0 vorne ist nicht dreistellig.' : null),
  },
  // ---------- Alle Möglichkeiten
  alleZiffern: {
    h1: () => 'Geh der Reihe nach vor: Lege jede Ziffer einmal nach vorn und tausche dann die beiden anderen. Die 0 darf nicht vorne stehen.',
    h2: ({ ziffern }) => { const v = [...ziffern].filter((x) => x).sort((a, b) => b - a)[0], rest = ziffern.filter((x, i) => i !== ziffern.indexOf(v)); return `Mit ${v} vorne: ${v}${rest[0]}${rest[1]} und ${v}${rest[1]}${rest[0]}. Jetzt die nächste Ziffer nach vorn.`; },
    loesung: (w, a) => a.join(', '),
  },
  allePlaettchen: {
    h1: ({ n }) => `Ordne nach den Hundertern: zuerst alle ${n} Plättchen bei H, dann eins weniger bei H, und so weiter. Bei H muss mindestens eins liegen.`,
    h2: ({ n }) => `H = ${n}: ${n}00. H = ${n - 1}: die übrigen Plättchen auf Z und E verteilen, ${n - 1}10 und ${n - 1}01.`,
    loesung: (w, a) => [...a].sort((x, y) => y - x).join(', '),
    bild: ({ n }) => ({ art: 'plaettchen', zahlen: [n * 100, (n - 1) * 100 + 10, (n - 1) * 100 + 1] }),
  },
  wegnehmen: {
    h1: () => 'Nimm das Plättchen einmal bei H, einmal bei Z und einmal bei E weg. So gibt es höchstens drei Zahlen.',
    h2: ({ h, z, e }) => `Bei H weg: ${(h - 1) * 100 + z * 10 + e}. Jetzt bei Z und bei E.`,
    loesung: (w, a) => a.join(', '),
    bild: ({ h, z, e }) => ({ art: 'plaettchen', zahlen: [h * 100 + z * 10 + e] }),
  },
  anzahl: {
    h1: () => 'Zähle die Zahlen, die du gefunden hast. Hast du wirklich alle?',
    h2: ({ liste }) => `Ordne sie: Wie viele beginnen mit ${Math.floor(liste.at(-1) / 100)}?`,
    loesung: ({ liste }, a) => `${liste.join(', ')} → ${a}`,
  },
  // ---------- Sachaufgaben
  summe: {
    h1: () => 'Lies die Frage: „zusammen“ heißt plus. Nur die Preise zählen.',
    h2: ({ a, b }) => `${a} Cent + ${b} Cent.`,
    loesung: ({ a, b }, r) => `${a} + ${b} = ${r} Cent`,
    fehler: (w, x, r) => allgemein(w, x, r),
  },
  rueckgeld: {
    h1: ({ euro }) => `Rückgeld = bezahlt minus Preis. ${euro} Euro sind ${euro * 100} Cent.`,
    h2: ({ euro, a, b }) => `Preis: ${a} + ${b} = ${a + b} Cent. Jetzt ${euro * 100} − ${a + b}.`,
    loesung: ({ euro, a, b }, r) => `${euro * 100} − ${a + b} = ${r} Cent`,
    fehler: ({ euro, a, b }, x) => (x === euro - (a + b) || x === euro * 100 - a ? 'Rechne alles in Cent und zieh den ganzen Preis ab.' : null),
  },
  malSach: {
    h1: () => 'Jede Karte kostet gleich viel: Anzahl mal Preis. Lies genau, wer wie viele kauft.',
    h2: ({ stueck, preis }) => (preis % 10 ? `${stueck} · ${preis}. Zerlege: ${stueck} · ${preis - (preis % 10)} und ${stueck} · ${preis % 10}.` : `${stueck} · ${preis} = ${stueck} · ${preis / 10} Zehner.`),
    loesung: ({ stueck, preis }, r) => `${stueck} · ${preis} = ${r} Cent`,
    fehler: ({ preis }, x) => (x === preis ? 'Das ist der Preis für eine Karte. Wie viele kauft das Kind?' : null),
  },
  meterCm: {
    h1: () => '1 m = 100 cm.',
    h2: ({ m }) => `${m} m = ${m * 100} cm. Jetzt die Zentimeter dazu.`,
    loesung: ({ m, cm }, r) => `${m * 100} + ${cm} = ${r} cm`,
    fehler: ({ m, cm }, x) => (x === m + cm || x === m * 10 + cm ? '1 Meter sind 100 Zentimeter.' : null),
  },
  absaegen: {
    h1: () => 'Absägen heißt: Es wird kürzer. Rechne minus.',
    h2: ({ hoch, ab }) => `${hoch} − ${ab}.`,
    loesung: ({ hoch, ab }, r) => `${hoch} − ${ab} = ${r} cm`,
    fehler: (w, x, r) => allgemein(w, x, r),
    bild: ({ hoch, ab }) => ({ art: 'sprung', start: hoch, op: '−', spruenge: spruenge(ab) }),
  },
  gruppen: {
    h1: () => 'Gleich große Gruppen: Geteilt rechnen. Steht dort, dass jemand übrig bleibt, gibt es einen Rest.',
    h2: ({ gesamt, gruppen }) => `${gesamt} : ${gruppen}. Welche Zahl mal ${gruppen} kommt an ${gesamt} heran, ohne drüber zu gehen?`,
    loesung: ({ gesamt, gruppen }, r) => `${r} · ${gruppen} = ${r * gruppen}${gesamt > r * gruppen ? `, Rest ${gesamt - r * gruppen}` : ''} → ${r}`,
    bild: ({ gesamt, gruppen }) => ({ art: 'punkte', reihen: gruppen, spalten: Math.floor(gesamt / gruppen), rest: gesamt % gruppen }),
  },
  gruppenRest: {
    h1: () => 'Wer übrig bleibt: der Rest beim Teilen.',
    h2: ({ gruppen, je }) => `${gruppen} · ${je} = ${gruppen * je} Kinder fahren in Gruppen.`,
    loesung: ({ gesamt, gruppen, je }, r) => `${gesamt} − ${gruppen * je} = ${r}`,
    bild: ({ gesamt, gruppen }) => ({ art: 'punkte', reihen: gruppen, spalten: Math.floor(gesamt / gruppen), rest: gesamt % gruppen }),
  },
  ...HILFEN_RECHNEN,
  ...HILFEN_GROESSEN,
  ...HILFEN_MAUERN,
  ...HILFEN_RAUM,
  ...HILFEN_VORGRIFF,
  ...HILFEN_GLATT,
};

// Die Teile eines Zahlworts: „neunhundert“ und „achtundfünfzig“. Rein.
const EINER = ['', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun'];
function zahlwortTeile(n) {
  const h = Math.floor(n / 100);
  return [`${EINER[h]}hundert`, wortRest(n % 100)];
}
const wortRest = (r) => {
  const Z = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];
  const T = ['zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
  if (r === 1) return 'eins';
  if (r < 10) return EINER[r];
  if (r < 20) return T[r - 10];
  return r % 10 ? `${EINER[r % 10]}und${Z[Math.floor(r / 10)]}` : Z[Math.floor(r / 10)];
};

// Was nach f Fehlversuchen zu sehen ist. eingabe: die letzte falsche Antwort (Zahl oder Liste).
//   stufe 1: Hilfe 1 (oder der gezielte Satz zum erkannten Fehler), stufe 2: Hilfe 2, stufe 3: Lösung.
//   Liefert { stufe, text, fehler?, bild? } oder null vor dem ersten Fehlversuch.
export function hilfeNach(teil, fehlversuche, eingabe) {
  if (!fehlversuche) return null;
  const w = teil.hilfe, v = HILFEN[w?.art];
  if (!v) return { stufe: Math.min(3, fehlversuche), text: fehlversuche >= 3 ? `Lösung: ${teil.antwort}` : 'Lies die Aufgabe nochmal genau.' };
  const stufe = Math.min(VERSUCHE, fehlversuche);
  if (stufe >= 3) return { stufe, text: v.loesung(w, teil.antwort), bild: v.bild?.(w) ?? null };
  if (stufe === 2) return { stufe, text: v.h2(w), bild: v.bild?.(w) ?? null };
  const gezielt = teil.art === 'zahl' && eingabe != null ? v.fehler?.(w, Number(eingabe), teil.antwort) : null;
  return { stufe, text: v.h1(w), ...(gezielt ? { fehler: gezielt } : {}) };
}

// Nach einer richtigen Antwort: Hilfe 1 und Hilfe 2 zum Nachlesen des Weges, mit Bild. null ohne Hilfe.
export function wegNachRichtig(teil) {
  const w = teil.hilfe, v = HILFEN[w?.art];
  if (!v) return null;
  return { richtig: true, text: `${v.h1(w)} ${v.h2(w)}`, bild: v.bild?.(w) ?? null };
}

// Prüft eine Antwort. Bei 'alle' muss die Liste genau stimmen; dazu, was fehlt und was nicht passt.
export function pruefe(teil, eingabe) {
  if (teil.art === 'alle') {
    const l = [...new Set((eingabe ?? []).map(Number))];
    const fehlt = teil.antwort.filter((x) => !l.includes(x)), falsch = l.filter((x) => !teil.antwort.includes(x));
    return { richtig: !fehlt.length && !falsch.length, fehlt, falsch };
  }
  return { richtig: eingabe !== '' && eingabe != null && Number(eingabe) === teil.antwort };
}

// Wertet eine Seite nach Versuchen. stand[a][i] = { fehlversuche, richtig } für jeden Teil.
// Liefert { punkte, max, erste, aufgaben: [{ punkte, max, teile: [{ punkte, max, fehlversuche, richtig }] }] };
// erste ist der Anteil der Teile, die beim ersten Versuch stimmten.
export function werteVersuche(seite, stand) {
  let punkte = 0, max = 0, erste = 0, anzahl = 0;
  const aufgaben = seite.aufgaben.map((auf, a) => {
    const teile = auf.teile.map((t, i) => {
      const s = stand?.[a]?.[i] ?? { fehlversuche: 3, richtig: false }, m = t.art === 'alle' ? t.antwort.length : 1;
      anzahl += 1;
      if (s.richtig && !s.fehlversuche) erste += 1;
      return { punkte: punkteFuer(s.fehlversuche, s.richtig, m), max: m, fehlversuche: s.fehlversuche, richtig: s.richtig };
    });
    const p = teile.reduce((x, y) => x + y.punkte, 0), m = teile.reduce((x, y) => x + y.max, 0);
    punkte += p;
    max += m;
    return { punkte: p, max: m, teile };
  });
  return { punkte, max, erste: anzahl ? erste / anzahl : 0, aufgaben };
}

// Hilfen für Zahlenmauern, Rechendreiecke, Vergleichen sowie Tabellen, Diagramme und Zufall (docs/schule.md#hilfen),
// im selben Aufbau wie js/schule/hilfen.js. Rein: kein DOM.

const stein = (wert, name) => (name ? `Stein ${name}` : wert);
const auf = (l) => [...l].sort((p, q) => p - q);
const hunderter = (zahlen, max) => { const h = zahlen.map((z) => Math.floor(z / 100)), g = max ? Math.max(...h) : Math.min(...h); return zahlen.filter((z, i) => h[i] === g); };

export const HILFEN_MAUERN = {
  mauerSumme: {
    h1: () => 'Ein Stein ist die Summe der zwei Steine direkt darunter.',
    h2: ({ a, b, nameA, nameB }) => `Darunter liegen ${stein(a, nameA)} und ${stein(b, nameB)}. Rechne ${stein(a, nameA)} + ${stein(b, nameB)}.`,
    loesung: ({ a, b }, r) => `${a} + ${b} = ${r}`,
    fehler: ({ a, b }, x) => (x === Math.abs(a - b) ? 'Nach oben wird addiert, nicht subtrahiert.' : null),
  },
  mauerMinus: {
    h1: () => 'Kennst du den Stein darüber und den Nachbarn daneben, rechne: oben minus Nachbar.',
    h2: ({ a, b, nameA, nameB }) => `Darüber steht ${stein(a, nameA)}, daneben ${stein(b, nameB)}. Rechne ${stein(a, nameA)} − ${stein(b, nameB)}.`,
    loesung: ({ a, b }, r) => `${a} − ${b} = ${r}`,
    fehler: ({ a, b }, x) => (x === a + b ? 'Hier wird subtrahiert: Der Stein darüber ist schon die Summe.' : null),
  },
  dreieckSumme: {
    h1: () => 'Außen steht die Summe der zwei Zahlen innen daneben.',
    h2: ({ x, y, nx }) => `Rechne ${x} + ${nx ? `Feld ${nx}` : y}.`,
    loesung: ({ x, y }, r) => `${x} + ${y} = ${r}`,
  },
  dreieckMinus: {
    h1: () => 'Innen fehlt eine Zahl: Rechne die Zahl außen minus die bekannte Zahl innen.',
    h2: ({ s, x }) => `${x} + ? = ${s}.`,
    loesung: ({ s, x }, r) => `${s} − ${x} = ${r}`,
    fehler: ({ s, x }, z) => (z === s + x ? 'Innen ist die Zahl kleiner als außen: minus rechnen.' : null),
  },
  dreieckRaetsel: {
    h1: () => 'Zähle die zwei Zahlen außen neben A zusammen. Nimm die Zahl gegenüber von A weg. Dann halbiere.',
    h2: ({ sab, sbc, sac }) => `${sab} + ${sac} = ${sab + sac}. Jetzt ${sbc} weg und dann halbieren.`,
    loesung: ({ sab, sbc, sac }, r) => `(${sab} + ${sac} − ${sbc}) : 2 = ${sab + sac - sbc} : 2 = ${r}`,
    fehler: ({ sab, sbc, sac }, x) => (x === sab + sac - sbc ? 'Fast. Jetzt noch halbieren.' : x > 0 && x < Math.min(sab, sac) ? `Probe: Ist A = ${x}, dann ist B = ${sab - x} und C = ${sac - x}. B + C ist ${sab + sac - 2 * x}, soll aber ${sbc} sein.` : null),
  },
  groessteVon: {
    h1: () => 'Vergleiche zuerst die Hunderter. Sind sie gleich, die Zehner, dann die Einer. Eine Zahl mit weniger Stellen ist kleiner.',
    h2: ({ zahlen }) => `Die meisten Hunderter haben: ${hunderter(zahlen, true).join(' und ')}.`,
    loesung: ({ zahlen }) => auf(zahlen).join(' < '),
    fehler: ({ zahlen }, x) => (zahlen.includes(x) ? 'Diese Zahl ist nicht die größte. Vergleiche zuerst die Hunderter.' : null),
  },
  kleinsteVon: {
    h1: () => 'Vergleiche zuerst die Hunderter. Sind sie gleich, die Zehner, dann die Einer. Eine Zahl mit weniger Stellen ist kleiner.',
    h2: ({ zahlen }) => (zahlen.some((z) => z < 100) ? 'Eine Zahl hat nur zwei Stellen. Welche?' : `Die wenigsten Hunderter haben: ${hunderter(zahlen, false).join(' und ')}.`),
    loesung: ({ zahlen }) => [...auf(zahlen)].reverse().join(' > '),
    fehler: ({ zahlen }, x) => (zahlen.includes(x) ? 'Diese Zahl ist nicht die kleinste. Vergleiche zuerst die Hunderter.' : null),
  },
  zweiteVon: {
    h1: () => 'Ordne alle Zahlen: zuerst die kleinste, dann die nächste. Die zweite ist gefragt.',
    h2: ({ zahlen }) => `Die kleinste ist ${auf(zahlen)[0]}. Welche kommt danach?`,
    loesung: ({ zahlen }, r) => `${auf(zahlen).join(' < ')} → ${r}`,
  },
  ablesen: {
    h1: ({ skala }) => `Lege einen Finger oben auf die Säule und fahre waagrecht nach links zur Zahl.${skala > 1 ? ' Jedes Kästchen zählt zwei Kinder.' : ''}`,
    h2: ({ name, wert, skala }) => (skala > 1 ? `Die Säule ${name} ist ${wert / skala} Kästchen hoch. Jedes zählt ${skala}.` : `Suche die Säule ${name}. Wie hoch geht sie?`),
    loesung: ({ name, wert, skala }, r) => (skala > 1 ? `${name}: ${wert / skala} · ${skala} = ${r}` : `${name}: ${r}`),
    fehler: ({ wert, skala }, x) => (skala > 1 && x === wert / skala ? 'Das sind die Kästchen. Jedes Kästchen zählt 2 Kinder.' : null),
  },
  mehrAls: {
    h1: () => 'Wie viel mehr oder weniger: Rechne die größere Zahl minus die kleinere.',
    h2: ({ a, b, nameA, nameB }) => `${nameA}: ${a}, ${nameB}: ${b}.`,
    loesung: ({ a, b }, r) => `${a} − ${b} = ${r}`,
    fehler: ({ a, b }, x) => (x === a || x === b ? 'Das ist nur eine der Zahlen. Gefragt ist der Unterschied.' : x === a + b ? 'Gefragt ist der Unterschied, also minus.' : null),
  },
  zusammenD: {
    h1: () => 'Alle zusammen: Zähle die Zahlen aller Säulen zusammen.',
    h2: ({ werte }) => `${werte.join(' + ')}. Fang mit den ersten zwei an.`,
    loesung: ({ werte }, r) => `${werte.join(' + ')} = ${r}`,
  },
  meiste: {
    h1: () => 'Suche die größte Zahl in der Spalte.',
    h2: ({ werte }) => `Die Zahlen sind ${werte.join(', ')}. Welche ist die größte?`,
    loesung: ({ werte }, r) => `Die größte von ${werte.join(', ')} → ${r}`,
  },
  sicherZiehen: {
    h1: () => 'Denk an Pech: Du ziehst zuerst alle Kugeln der anderen Farben. Erst dann kommt sicher die richtige.',
    h2: ({ andere }) => `Es gibt ${andere} Kugeln in anderen Farben. Die kannst du alle zuerst erwischen.`,
    loesung: ({ andere }, r) => `${andere} + 1 = ${r}`,
    fehler: ({ andere, farbe }, x) => (x === andere ? `Dann ist mit Pech noch keine ${farbe} dabei. Eine mehr.` : x === 1 ? 'Mit Glück reicht eine. Sicher heißt: auch mit Pech.' : null),
  },
  gleicheFarbe: {
    h1: () => 'Denk an Pech: Jede neue Kugel hat erst eine andere Farbe.',
    h2: ({ farben }) => `Es gibt ${farben} Farben. Nach ${farben} Kugeln kann jede Farbe genau einmal dabei sein.`,
    loesung: ({ farben }, r) => `${farben} + 1 = ${r}`,
    fehler: ({ farben }, x) => (x === 2 ? 'Mit Glück reichen zwei. Sicher heißt: auch mit Pech.' : x === farben ? 'Dann kann noch jede Farbe einmal dabei sein. Eine mehr.' : null),
  },
};

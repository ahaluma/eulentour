// Hilfen für Raum und Form (docs/schule.md#hilfen), im selben Aufbau wie js/schule/hilfen.js. Rein: kein DOM.
import { KOERPER } from './raum.js';

const WAS = { Ecken: 0, Kanten: 1, Flächen: 2 };
const KOERPER_H1 = {
  Ecken: 'Ecken sind die Spitzen, an denen Kanten zusammenstoßen. Zähle erst die Ecken oben, dann unten.',
  Kanten: 'Kanten sind die geraden Linien zwischen zwei Ecken. Zähle oben, unten und die Kanten dazwischen.',
  Flächen: 'Flächen sind die ebenen Seiten. Zähle oben, unten und rundherum. Die verdeckten zählen mit.',
};
const KOERPER_H2 = {
  Würfel: { Ecken: 'Oben 4 Ecken. Und unten?', Kanten: 'Oben 4 Kanten, unten 4 Kanten. Wie viele gehen von oben nach unten?', Flächen: 'Oben 1, unten 1. Wie viele rundherum?' },
  Quader: { Ecken: 'Oben 4 Ecken. Und unten?', Kanten: 'Oben 4 Kanten, unten 4 Kanten. Wie viele gehen von oben nach unten?', Flächen: 'Oben 1, unten 1. Wie viele rundherum?' },
  Pyramide: { Ecken: 'Unten ist ein Quadrat mit 4 Ecken. Und oben?', Kanten: 'Unten 4 Kanten. Wie viele gehen zur Spitze?', Flächen: 'Unten 1 Quadrat. Wie viele Dreiecke rundherum?' },
  Prisma: { Ecken: 'Vorn ist ein Dreieck mit 3 Ecken. Und hinten?', Kanten: 'Vorn 3 Kanten, hinten 3 Kanten. Wie viele verbinden vorn und hinten?', Flächen: 'Vorn 1 Dreieck, hinten 1 Dreieck. Wie viele Rechtecke dazwischen?' },
};
const summe = (hoehen) => hoehen.flat().reduce((s, h) => s + h, 0);

export const HILFEN_RAUM = {
  bauplanSumme: {
    h1: () => 'Im Bauplan steht für jedes Feld, wie viele Würfel übereinander stehen. Zähle alle Zahlen zusammen.',
    h2: ({ hoehen }) => `Hintere Reihe: ${hoehen[0].join(' + ')} = ${hoehen[0].reduce((s, h) => s + h, 0)}. Jetzt die vordere Reihe.`,
    loesung: ({ hoehen }, r) => `${hoehen.flat().join(' + ')} = ${r}`,
    fehler: ({ hoehen }, x) => (x === hoehen.flat().length ? 'Das sind nur die Felder. In manchen stehen mehrere Würfel übereinander.' : null),
    bild: ({ hoehen }) => ({ art: 'bauplan', hoehen }),
  },
  quaderFehlt: {
    h1: () => 'Wie viele Würfel wären es, wenn überall gleich viele stehen? Davon die vorhandenen abziehen. Oder: Zähle je Feld, wie viele fehlen.',
    h2: ({ hoehen, max }) => `Je Feld fehlen: ${hoehen.flat().map((h) => max - h).join(', ')}.`,
    loesung: ({ hoehen, max }, r) => `${hoehen.flat().map((h) => max - h).join(' + ')} = ${r}`,
    fehler: ({ hoehen, max }, x) => (x === hoehen.flat().length * max ? 'Das sind alle Würfel zusammen. Gefragt ist, wie viele fehlen.' : null),
  },
  netzGegenueber: {
    h1: () => 'Im Netz liegen gegenüberliegende Flächen nie direkt nebeneinander. Liegen drei Felder in einer Reihe, sind das erste und das dritte gegenüber.',
    h2: ({ z, nachbarn }) => `Neben der ${z} liegen nach dem Falten ${nachbarn.join(', ')}. Diese sind es also nicht.`,
    loesung: ({ z }, r) => `${z} und ${r} liegen gegenüber → ${r}`,
    fehler: ({ nachbarn }, x) => (nachbarn.includes(x) ? 'Diese Fläche stößt nach dem Falten an die Zahl. Gegenüber liegt keine Nachbarfläche.' : null),
  },
  koerperZaehlen: {
    h1: ({ was }) => KOERPER_H1[was],
    h2: ({ name, was }) => KOERPER_H2[name][was],
    loesung: ({ name, was }, r) => `${name}: ${was} → ${r}`,
    fehler: ({ name, was }, x) => { const k = KOERPER[name]; return k.includes(x) && x !== k[WAS[was]] ? `Das passt zu den ${Object.keys(WAS)[k.indexOf(x)]}. Gefragt sind die ${was}.` : null; },
    bild: ({ name }) => ({ art: 'koerper', name }),
  },
  wuerfelSieben: {
    h1: () => 'Gegenüber ergeben zusammen immer sieben. Was fehlt noch bis sieben?',
    h2: ({ oben }) => `${oben} + ? = 7.`,
    loesung: ({ oben }, r) => `7 − ${oben} = ${r}`,
  },
  spiegelKaestchen: {
    h1: () => 'Beim Spiegeln kommt jedes Kästchen genau einmal auf der anderen Seite dazu.',
    h2: ({ n }) => `Links sind ${n} Kästchen gefärbt. Rechts kommen genauso viele dazu.`,
    loesung: ({ n }, r) => `${n} + ${n} = ${r}`,
    fehler: ({ n }, x) => (x === n ? 'Das ist nur die linke Hälfte. Das Spiegelbild kommt dazu.' : null),
  },
  spiegelSpalte: {
    h1: () => 'Das Spiegelbild liegt genauso weit rechts von der Achse wie das Kästchen links davon.',
    h2: ({ x, achse }) => `Das Kästchen liegt ${achse - x + 1} Kästchen links von der Achse. Zähle ab der Achse genauso viele nach rechts.`,
    loesung: ({ x, achse }, r) => `${achse} + ${achse - x + 1} = ${r}`,
    fehler: ({ x }, z) => (z === x ? 'Das ist die Spalte des Kästchens selbst. Gefragt ist das Spiegelbild.' : null),
  },
  achsenZahl: {
    h1: () => 'Eine Spiegelachse teilt die Figur in zwei gleiche Hälften, die genau aufeinander passen. Probiere senkrecht, waagrecht und schräg.',
    h2: ({ name }) => ({ Quadrat: 'Senkrecht und waagrecht passt es. Und schräg von Ecke zu Ecke?', Rechteck: 'Senkrecht passt es. Waagrecht auch? Von Ecke zu Ecke passt es nicht.', Dreieck: 'Von jeder Ecke zur Mitte der Seite gegenüber.', Herz: 'Nur in eine Richtung passt es.', Sechseck: 'Von Ecke zu Ecke und von Seitenmitte zu Seitenmitte.', Raute: 'Von Ecke zu Ecke. Wie viele solche Linien gibt es?' })[name],
    loesung: ({ name }, r) => `${name} → ${r}`,
    fehler: ({ name }, x) => (name === 'Rechteck' && x === 4 ? 'Beim Rechteck passt es von Ecke zu Ecke nicht.' : name === 'Quadrat' && x === 2 ? 'Beim Quadrat passt es auch schräg.' : null),
    bild: ({ name }) => ({ art: 'form', name, achsen: true }),
  },
  flaecheZaehlen: {
    h1: () => 'Fläche: Zähle alle Kästchen innen. Schneller geht es mit Reihen: Kästchen in einer Reihe mal Anzahl der Reihen.',
    h2: ({ b, h, weg }) => (weg ? `Das ganze Rechteck hätte ${b} · ${h} = ${b * h} Kästchen. Wie viele fehlen in der Ecke?` : `Eine Reihe hat ${b} Kästchen. Es sind ${h} Reihen.`),
    loesung: ({ b, h, weg }, r) => (weg ? `${b * h} − ${weg[0] * weg[1]} = ${r}` : `${b} · ${h} = ${r}`),
    fehler: ({ b, h }, x) => (x === 2 * (b + h) ? 'Das ist der Rand. Gefragt ist die Fläche innen.' : null),
  },
  umfangZaehlen: {
    h1: ({ weg }) => `Rand: Fahre einmal ganz herum und zähle die Kästchenseiten.${weg ? ' Tipp: Bei dieser Form ist der Rand genauso lang wie beim ganzen Rechteck.' : ''}`,
    h2: ({ b, h }) => `Oben und unten je ${b}, links und rechts je ${h}.`,
    loesung: ({ b, h }, r) => `${b} + ${h} + ${b} + ${h} = ${r}`,
    fehler: ({ b, h, weg }, x) => (x === b * h || (weg && x === b * h - weg[0] * weg[1]) ? 'Das ist die Fläche. Gefragt ist der Rand.' : x === b + h ? 'Das sind nur zwei Seiten. Es geht ganz herum.' : null),
  },
};

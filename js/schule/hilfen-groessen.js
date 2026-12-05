// Hilfen für Uhr und Zeit sowie Gewicht und Länge (docs/schule.md#hilfen), im selben Aufbau wie
// js/schule/hilfen.js: h1 der Weg, h2 der erste Schritt mit den echten Zahlen, loesung, fehler, bild. Rein.
import { uhrzeit } from './groessen.js';

const MONATE = [['Januar', 31], ['Februar', 28], ['März', 31], ['April', 30], ['Mai', 31], ['Juni', 30], ['Juli', 31], ['August', 31], ['September', 30], ['Oktober', 31], ['November', 30], ['Dezember', 31]];
const vollStunde = (min) => Math.ceil((min + 1) / 60) * 60;
// Welche Einheit größer ist (nur innerhalb einer Größe verglichen) und wie eine davon heißt.
const RANG = { s: 0, min: 1, h: 2, Tage: 3, Wochen: 4, mm: 0, cm: 1, m: 2, km: 3, g: 0, kg: 1 };
const EINE = { Wochen: 'Woche', Tage: 'Tag' };
const eine = (e) => EINE[e] ?? e;
const gross = (von, nach) => RANG[von] > RANG[nach];

export const HILFEN_GROESSEN = {
  uhrStunde: {
    h1: () => 'Der kleine Zeiger zeigt die Stunde. Steht er zwischen zwei Zahlen, gilt die kleinere: Die nächste Stunde ist noch nicht erreicht.',
    h2: ({ h, m }) => (m ? `Der kleine Zeiger steht zwischen ${h} und ${h % 12 + 1}.` : 'Der große Zeiger steht oben auf der 12. Dann zeigt der kleine Zeiger genau auf die Stunde.'),
    loesung: ({ h, m }, a) => (m ? `Zwischen ${h} und ${h % 12 + 1}: die kleinere → ${a}` : `Genau auf der Zahl → ${a}`),
    fehler: ({ h, m }, x) => (x === h % 12 + 1 && m ? `Der kleine Zeiger ist noch nicht ganz bei ${x}.` : null),
    bild: ({ h, m }) => ({ art: 'uhr', h, m, stunde: true }),
  },
  uhrMinute: {
    h1: () => 'Der große Zeiger zeigt die Minuten. Von einer Zahl zur nächsten sind es fünf Minuten. Zähle in Fünferschritten, oben angefangen.',
    h2: ({ m }) => { const z = Math.floor(m / 5); return z ? `Der große Zeiger ist${m % 5 ? ' etwas' : ''} hinter der ${z}. ${z} · 5 = ${z * 5}.${m % 5 ? ' Dann die kleinen Striche weiterzählen.' : ''}` : `Der große Zeiger ist kurz hinter der 12. Zähle die kleinen Striche.`; },
    loesung: ({ m }, a) => `${Math.floor(m / 5)} · 5 + ${m % 5} = ${a}`,
    fehler: ({ m }, x) => (x === Math.floor(m / 5) || x === Math.round(m / 5) ? 'Das ist die Zahl auf der Uhr. Jede Zahl zählt 5 Minuten.' : x === 60 - m ? 'Das sind die Minuten bis zur vollen Stunde. Gefragt ist, wie viele schon vorbei sind.' : null),
    bild: ({ h, m }) => ({ art: 'uhr', h, m, minuten: true }),
  },
  endeStunde: {
    h1: () => 'Rechne in Schritten: erst bis zur vollen Stunde, dann den Rest dazu.',
    h2: ({ von }) => `Von ${uhrzeit(von)} bis ${uhrzeit(vollStunde(von))} sind es ${vollStunde(von) - von} Minuten.`,
    loesung: ({ von, d }, a) => `${uhrzeit(von)} + ${d} min = ${uhrzeit(von + d)} → ${a}`,
    fehler: ({ von }, x) => (x === Math.floor(von / 60) ? 'Prüfe, ob die volle Stunde überschritten wird.' : null),
  },
  endeMinute: {
    h1: () => 'Rechne in Schritten: erst bis zur vollen Stunde, dann den Rest dazu. Eine Stunde hat 60 Minuten.',
    h2: ({ von }) => `Von ${uhrzeit(von)} bis ${uhrzeit(vollStunde(von))} sind es ${vollStunde(von) - von} Minuten.`,
    loesung: ({ von, d }, a) => `${uhrzeit(von)} + ${d} min = ${uhrzeit(von + d)} → ${a}`,
    fehler: ({ von, d }, x) => (x === (von % 60) + d ? 'Über 60 Minuten geht es nicht: Dann beginnt eine neue Stunde.' : null),
  },
  dauer: {
    h1: () => 'Rechne in Schritten: bis zur vollen Stunde, dann bis zum Ende. Zähle die Minuten zusammen.',
    h2: ({ von, bis }) => (Math.floor(von / 60) === Math.floor(bis / 60) ? `Beides in derselben Stunde: ${bis % 60} − ${von % 60}.` : `Von ${uhrzeit(von)} bis ${uhrzeit(vollStunde(von))} sind es ${vollStunde(von) - von} Minuten. Jetzt bis ${uhrzeit(bis)}.`),
    loesung: ({ von, bis }, a) => (Math.floor(von / 60) === Math.floor(bis / 60) ? `${bis % 60} − ${von % 60} = ${a} min` : `${vollStunde(von) - von} min + ${bis - vollStunde(von)} min = ${a} min`),
    fehler: ({ von, bis }, x) => (x === Math.round((bis / 60 - von / 60) * 100) || x === (Math.floor(bis / 60) * 100 + (bis % 60)) - (Math.floor(von / 60) * 100 + (von % 60)) ? 'Eine Stunde hat 60 Minuten, nicht 100. Rechne bis zur vollen Stunde.' : null),
  },
  umrechnenGroesse: {
    h1: ({ von, nach, f }) => `1 ${eine(gross(von, nach) ? von : nach)} = ${f} ${gross(von, nach) ? nach : von}. ${gross(von, nach) ? 'Von groß nach klein: mal' : 'Von klein nach groß: geteilt durch'} ${f}.`,
    h2: ({ n, von, nach, f }) => (gross(von, nach) ? `${n} · ${f}.` : `${n} : ${f}. Wie oft passt ${f} in ${n}?`),
    loesung: ({ n, von, nach, f }, a) => (gross(von, nach) ? `${n} · ${f} = ${a}` : `${n} : ${f} = ${a}`),
    fehler: ({ n, f }, x) => (x === n * 100 && f !== 100 ? `Achtung: Hier sind es ${f}, nicht 100.` : x === n * 10 && f !== 10 ? `Achtung: Hier sind es ${f}, nicht 10.` : null),
  },
  gemischtGroesse: {
    h1: ({ gross: g, klein, f }) => `1 ${g} = ${f} ${klein}. Rechne die ${g} in ${klein} um und zähle die ${klein} dazu.`,
    h2: ({ a, gross: g, klein, f }) => `${a} ${g} = ${a * f} ${klein}. Jetzt noch die ${klein} dazu.`,
    loesung: ({ a, b, f }, r) => `${a * f} + ${b} = ${r}`,
    fehler: ({ a, b, f }, x) => (x === Number(`${a}${b}`) ? `Nicht einfach hintereinander schreiben: ${a} mal ${f}, dann ${b} dazu.` : x === a * f ? `Die ${b} fehlen noch.` : null),
  },
  zerlegeGroesse: {
    h1: ({ klein, f }) => `Eine Stunde hat ${f} ${klein === 'min' ? 'Minuten' : klein}. Wie oft passen ${f} ${klein} hinein?`,
    h2: ({ f }) => `${f}, ${2 * f}, ${3 * f}: Welche passt noch hinein?`,
    loesung: ({ n, f }, a) => `${a} · ${f} = ${a * f}, Rest ${n - a * f} → ${a}`,
    fehler: ({ n }, x) => (x === Math.floor(n / 100) ? 'Eine Stunde hat 60 Minuten, nicht 100.' : null),
  },
  zerlegeRest: {
    h1: () => 'Rest: Was übrig bleibt, wenn die vollen Stunden weg sind.',
    h2: ({ n, f }) => `${Math.floor(n / f)} h = ${Math.floor(n / f) * f} min.`,
    loesung: ({ n, f }, a) => `${n} − ${Math.floor(n / f) * f} = ${a}`,
    fehler: ({ n }, x) => (x === n % 100 ? 'Eine Stunde hat 60 Minuten, nicht 100.' : null),
  },
  monatsTage: {
    h1: () => 'Die Monate haben 30 oder 31 Tage, der Februar 28 (im Schaltjahr 29). Zähle mit den Knöcheln: Knöchel 31, Tal 30.',
    h2: ({ monate: [i, j] }) => `${MONATE[i][0]} hat ${MONATE[i][1]} Tage. Wie viele hat ${MONATE[j][0]}?`,
    loesung: ({ monate: [i, j] }, a) => `${MONATE[i][1]} + ${MONATE[j][1]} = ${a}`,
  },
  datumWeiter: {
    h1: ({ monat }) => `Zähle erst bis zum Monatsende. Wie viele Tage hat der ${monat}?`,
    h2: ({ tag, tage }) => `Bis zum ${tage}. sind es ${tage - tag} Tage. Die anderen Tage zählen im nächsten Monat.`,
    loesung: ({ tag, dazu, tage }, a) => `${dazu} − ${tage - tag} = ${a}`,
    fehler: ({ tag, dazu }, x) => (x === tag + dazu ? 'So viele Tage hat der Monat nicht. Zähle im nächsten Monat weiter.' : null),
  },
  malSachG: {
    h1: () => 'Gleich viel, mehrmals: Rechne mal.',
    h2: ({ stueck, je }) => `${stueck} · ${je}. Rechne erst ${stueck} · ${je / (je % 100 ? 10 : 100)}.`,
    loesung: ({ stueck, je, einheit }, a) => `${stueck} · ${je} = ${a} ${einheit}`,
    fehler: ({ je }, x) => (x === je ? 'Das ist nur eins davon. Wie viele sind es?' : null),
  },
  malPlusG: {
    h1: () => 'Erst alle Äpfel zusammen, dann den Korb dazu.',
    h2: ({ stueck, je }) => `Die Äpfel wiegen ${stueck} · ${je} = ${stueck * je} g.`,
    loesung: ({ stueck, je, plus }, a) => `${stueck * je} + ${plus} = ${a} g`,
    fehler: ({ stueck, je }, x) => (x === stueck * je ? 'Der Korb fehlt noch.' : null),
  },
  bisZiel: {
    h1: ({ zielText, ziel }) => `${zielText} = ${ziel} m. Wie viel fehlt noch? Ergänze.`,
    h2: ({ ist, ziel }) => `${ist} + ? = ${ziel}.`,
    loesung: ({ ist, ziel }, a) => `${ziel} − ${ist} = ${a} m`,
  },
};

// Die Rechentypen der dritten Klasse, die nach den ersten neun kamen (docs/schule.md): schriftlich subtrahieren
// mit Entbündeln und halbschriftlich mal und geteilt (Zerlegen, Malkreuz). Rein: kein DOM, der Zufall kommt von außen.
import { ganz, aus, zahl, stellenDifferenzen, teilbareTeile } from './bausteine.js';

const tausche = (x, y) => stellenDifferenzen(x, y).filter((s) => s.getauscht).length;
const zehnerNull = (x) => Math.floor(x / 10) % 10 === 0;

// Eine Minusaufgabe mit so vielen Tauschungen, wie das Niveau will. Niveau 3: einmal über die Null (503 − 248).
function minusPaar(zufall, niveau, i) {
  for (let v = 0; v < 200; v += 1) {
    const ueberNull = niveau >= 3 && i === 2, bisTausend = niveau >= 3 && i === 3;
    const x = bisTausend ? 1000 : ueberNull ? ganz(zufall, 2, 9) * 100 + ganz(zufall, 1, 9) : ganz(zufall, niveau === 1 ? 350 : 300, 999);
    const y = ganz(zufall, 101, x - 50);
    const t = tausche(x, y);
    if (niveau === 1 ? t === 0 : niveau === 2 ? t === 1 && !zehnerNull(x) : t >= 2 && (ueberNull ? zehnerNull(x) : true)) return [x, y];
  }
  return niveau === 1 ? [786, 352] : niveau === 2 ? [652, 327] : [503, 248];
}

export function abziehen(zufall, niveau) {
  const a = [];
  for (let i = 0; i < 4; i += 1) {
    const [x, y] = minusPaar(zufall, niveau, i);
    a.push({ typ: 'abziehen', titel: 'Rechne schriftlich. Immer oben minus unten.', bild: { art: 'schriftlich', zahlen: [x, y], op: '−' }, teile: [zahl(`${x} − ${y}`, x - y, null, { art: 'abziehen', x, y })] });
  }
  const x = ganz(zufall, 520, 980), y = ganz(zufall, 120, 480);
  a.push({ typ: 'abziehen', titel: 'Überschlage: Runde beide Zahlen auf Hunderter und subtrahiere.', teile: [zahl(`Überschlag für ${x} − ${y}`, Math.round(x / 100) * 100 - Math.round(y / 100) * 100, null, { art: 'ueberschlagMinus', x, y })] });
  return a;
}

// Ein Faktor zum Zerlegen: Niveau 1 kleine Zehnerzahlen, Niveau 2 bis 99, Niveau 3 auch dreistellig.
function malPaar(zufall, niveau, i) {
  if (niveau >= 3 && i === 2) return [ganz(zufall, 112, 249), ganz(zufall, 2, 4)];
  for (;;) {
    const x = niveau === 1 ? ganz(zufall, 12, 49) : ganz(zufall, 13, 99), y = niveau === 1 ? ganz(zufall, 2, 5) : ganz(zufall, 3, 9);
    if (x % 10) return [x, y];
  }
}

// Eine Geteiltaufgabe, die sich in mindestens zwei Teile zerlegen lässt und ohne Rest aufgeht.
function teilPaar(zufall, niveau, schon = []) {
  for (;;) {
    const d = niveau === 1 ? ganz(zufall, 2, 4) : ganz(zufall, 3, niveau >= 3 ? 9 : 8);
    const q = ganz(zufall, 11, niveau >= 3 ? Math.floor(999 / d) : Math.floor(99 / d));
    const n = q * d;
    if (schon.includes(n) || (niveau >= 2 && q < 12)) continue;
    if (q % 10 && teilbareTeile(n, d).length >= 2 && (niveau > 1 || teilbareTeile(n, d).length === 2)) return [n, d];
  }
}

const SACHEN = [['Packung', 'Packungen', 'Stifte'], ['Kiste', 'Kisten', 'Äpfel'], ['Tüte', 'Tüten', 'Murmeln'], ['Reihe', 'Reihen', 'Stühle']];

export function halbschriftlich(zufall, niveau) {
  const a = [];
  a.push({ typ: 'halbschriftlich', titel: 'Zerlege die große Zahl und rechne.', teile: [0, 1, 2].map((i) => { const [x, y] = malPaar(zufall, niveau, i); return zahl(`${x} · ${y}`, x * y, null, { art: 'malHalb', x, y }); }) });
  const schon = [], teilen = [];
  for (let i = 0; i < 3; i += 1) {
    const [n, d] = teilPaar(zufall, niveau, schon);
    schon.push(n);
    teilen.push(zahl(`${n} : ${d}`, n / d, null, { art: 'geteiltHalb', n, d }));
  }
  a.push({ typ: 'halbschriftlich', titel: 'Teile geschickt: Zerlege in Zahlen, die sich leicht teilen lassen.', teile: teilen });
  const [ein, mehr, was] = aus(zufall, SACHEN), [x, y] = malPaar(zufall, Math.min(niveau, 2), 0);
  a.push({ typ: 'halbschriftlich', titel: `In jeder ${ein} sind ${x} ${was}.`, teile: [zahl(`Wie viele ${was} sind in ${y} ${mehr}?`, x * y, null, { art: 'malHalb', x, y })] });
  const [n, d] = teilPaar(zufall, Math.min(niveau, 2));
  a.push({ typ: 'halbschriftlich', titel: `${n} ${was} werden gerecht auf ${d} ${mehr} verteilt.`, teile: [zahl(`Wie viele ${was} kommen in jede ${ein}?`, n / d, null, { art: 'geteiltHalb', n, d })] });
  if (niveau >= 2) {
    const [n2, d2] = teilPaar(zufall, niveau);
    a.push({ typ: 'halbschriftlich', titel: 'Welche Zahl fehlt?', teile: [zahl(`${d2} · ? = ${n2}`, n2 / d2, null, { art: 'geteiltHalb', n: n2, d: d2 })] });
  }
  return a;
}

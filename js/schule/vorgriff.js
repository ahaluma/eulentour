// Vorgriff auf Klasse 4 (docs/schule.md#übergang-zu-klasse-4): Niveau 4 einiger Typen der dritten Klasse. Dieselben
// Rechenwege, aber im Zahlenraum der vierten Klasse: bis 10 000 und bis 1 000 000. Rein: kein DOM.
import { ganz, aus, mische, zahl } from './bausteine.js';
import { zahlwort } from './aufgaben.js';
import { stellenDifferenzen } from './bausteine.js';

export const VORGRIFF = 4;

// Zahlwörter bis 999 999: „dreiundvierzigtausendfünfhundertzwölf“.
export function zahlwortGross(n) {
  if (n < 1000) return zahlwort(n);
  const t = Math.floor(n / 1000), r = n % 1000;
  const vorne = t === 1 ? 'ein' : zahlwort(t).replace(/eins$/, 'ein');
  return `${vorne}tausend${r ? zahlwort(r) : ''}`;
}

const STELLEN = [['HT', 100000], ['ZT', 10000], ['T', 1000], ['H', 100], ['Z', 10], ['E', 1]];

function stellen4(zufall) {
  const a = [];
  const teile = [];
  for (let i = 0; i < 3; i += 1) {
    const ziffern = STELLEN.map(([, w], k) => (k === 0 && i === 0 ? 0 : ganz(zufall, k < 2 ? 1 : 0, 9)));
    if (i === 2) ziffern[ganz(zufall, 2, 4)] = 0; // eine Lücke in der Mitte
    const reihe = STELLEN.map(([s], k) => [ziffern[k], s]).filter(([z]) => z > 0);
    const n = ziffern.reduce((s, z, k) => s + z * STELLEN[k][1], 0);
    teile.push(zahl(reihe.map(([z, s]) => `${z}${s}`).join(' '), n, null, { art: 'stellenGross', reihe }));
  }
  a.push({ typ: 'stellen', titel: 'Schreibe die Zahl. HT = Hunderttausender, ZT = Zehntausender, T = Tausender.', untereinander: true, teile });
  const w = [];
  for (let i = 0; i < 2; i += 1) {
    const n = i === 0 ? ganz(zufall, 11, 99) * 1000 + ganz(zufall, 101, 999) : ganz(zufall, 101, 999) * 1000 + ganz(zufall, 1, 99);
    w.push(zahl(zahlwortGross(n), n, null, { art: 'zahlwortGross', n }));
  }
  a.push({ typ: 'stellen', titel: 'Schreibe die Zahl.', teile: w });
  const n1 = ganz(zufall, 1100, 9900), n2 = ganz(zufall, 12000, 98000);
  a.push({ typ: 'stellen', titel: 'Wie viele stecken insgesamt darin?', teile: [
    zahl(`Wie viele Hunderter hat ${n1} insgesamt?`, Math.floor(n1 / 100), null, { art: 'insgesamt', n: n1, einheit: 'Hunderter', wert: 100 }),
    zahl(`Wie viele Tausender hat ${n2} insgesamt?`, Math.floor(n2 / 1000), null, { art: 'insgesamt', n: n2, einheit: 'Tausender', wert: 1000 }),
  ] });
  const r = [ganz(zufall, 1001, 9999), ganz(zufall, 10001, 99999)];
  a.push({ typ: 'stellen', titel: 'Runde auf Tausender. Bei 5 wird aufgerundet.', teile: r.map((n) => zahl(`Runde ${n} auf Tausender.`, Math.round(n / 1000) * 1000, null, { art: 'rundeTausend', n })) });
  return a;
}

function kopf4(zufall) {
  const plus = [], minus = [];
  for (let i = 0; i < 3; i += 1) {
    const x = ganz(zufall, 11, 59) * 100, y = ganz(zufall, 11, 39) * 100;
    plus.push(zahl(`${x} + ${y}`, x + y, null, { art: 'plusGross', x, y, op: '+' }));
    const p = ganz(zufall, 50, 99) * 100, q = ganz(zufall, 11, 45) * 100;
    minus.push(zahl(`${p} − ${q}`, p - q, null, { art: 'plusGross', x: p, y: q, op: '−' }));
  }
  const e = [ganz(zufall, 11, 89) * 100, ganz(zufall, 1, 9) * 1000 + ganz(zufall, 1, 9) * 100];
  return [
    { typ: 'kopf', titel: 'Rechne im Kopf mit Tausendern und Hundertern.', teile: plus },
    { typ: 'kopf', titel: 'Rechne im Kopf mit Tausendern und Hundertern.', teile: minus },
    { typ: 'kopf', titel: 'Ergänze bis 10 000.', teile: e.map((x) => zahl(`${x} + ? = 10000`, 10000 - x, null, { art: 'ergaenzenGross', x, ziel: 10000 })) },
  ];
}

function schriftlich4(zufall) {
  const a = [];
  for (let i = 0; i < 4; i += 1) {
    const anzahl = i >= 2 ? 3 : 2;
    let zahlen;
    do zahlen = Array.from({ length: anzahl }, () => ganz(zufall, 1200, anzahl === 3 ? 3200 : 4800)); while (zahlen.reduce((s, x) => s + x, 0) > 9999);
    a.push({ typ: 'schriftlich', titel: 'Rechne schriftlich.', bild: { art: 'schriftlich', zahlen }, teile: [zahl(zahlen.join(' + '), zahlen.reduce((s, x) => s + x, 0), null, { art: 'schriftlich', zahlen })] });
  }
  return a;
}

function abziehen4(zufall) {
  const a = [];
  for (let i = 0; i < 4; i += 1) {
    let x, y;
    do { x = i === 3 ? ganz(zufall, 2, 9) * 1000 + ganz(zufall, 1, 9) : ganz(zufall, 3000, 9999); y = ganz(zufall, 1001, x - 200); } while (stellenDifferenzen(x, y).filter((s) => s.getauscht).length < 2);
    a.push({ typ: 'abziehen', titel: 'Rechne schriftlich. Immer oben minus unten.', bild: { art: 'schriftlich', zahlen: [x, y], op: '−' }, teile: [zahl(`${x} − ${y}`, x - y, null, { art: 'abziehen', x, y })] });
  }
  return a;
}

export const VORGRIFF_BAUER = { stellen: stellen4, kopf: kopf4, schriftlich: schriftlich4, abziehen: abziehen4 };
export const hatVorgriff = (typ) => Boolean(VORGRIFF_BAUER[typ]);

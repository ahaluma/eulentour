// Kleine Bausteine für die Aufgabentypen der Schule (js/schule/aufgaben.js, js/schule/rechnen.js).
// Rein: kein DOM, der Zufall kommt von außen.

export const ganz = (zufall, a, b) => a + Math.floor(zufall() * (b - a + 1));
export const aus = (zufall, l) => l[Math.floor(zufall() * l.length)];
export function mische(l, zufall) {
  const m = [...l];
  for (let i = m.length - 1; i > 0; i -= 1) {
    const j = Math.floor(zufall() * (i + 1));
    [m[i], m[j]] = [m[j], m[i]];
  }
  return m;
}
// hilfe: welche Rechenart dahintersteckt und mit welchen Zahlen (js/schule/hilfen.js baut daraus Hilfe 1, Hilfe 2, Lösung).
export const zahl = (text, antwort, einheit, hilfe) => ({ text, antwort, art: 'zahl', ...(einheit ? { einheit } : {}), ...(hilfe ? { hilfe } : {}) });
export const mit = (hilfe, teil) => ({ ...teil, hilfe });

const STELLEN = { 1: 'Einer', 10: 'Zehner', 100: 'Hunderter', 1000: 'Tausender' };

// Schriftlich subtrahieren mit Entbündeln: je Stelle { stelle, vorher (Ziffer oben), oben (nach dem Tauschen),
// unten, getauscht (10 dazugeholt), ziffer }. Ist oben zu wenig, wird 1 aus der nächsten Stelle in 10 getauscht.
export function stellenDifferenzen(x, y) {
  const l = [];
  let geborgt = 0;
  for (let st = 1; st <= x; st *= 10) {
    const vorher = Math.floor(x / st) % 10, unten = Math.floor(y / st) % 10;
    let oben = vorher - geborgt;
    const getauscht = oben < unten;
    if (getauscht) oben += 10;
    geborgt = getauscht ? 1 : 0;
    l.push({ stelle: STELLEN[st], vorher, oben, unten, getauscht, ziffer: oben - unten });
  }
  return l;
}

// Ein Faktor oder eine Zahl in ihre Stellen zerlegt: 236 → [200, 30, 6], ohne Nullen.
export const stellenTeile = (x) => [1000, 100, 10, 1].map((st) => Math.floor((x % (st * 10)) / st) * st).filter((t) => t > 0);

// Halbschriftlich teilen: n in Teile zerlegen, die sich leicht durch d teilen lassen (Hunderter, Zehner, Rest aus
// der Reihe von d). 636 : 3 → [600, 30, 6], 72 : 4 → [40, 32].
export function teilbareTeile(n, d) {
  const l = [];
  let rest = n;
  for (const g of [100, 10, 1]) {
    const t = Math.floor(rest / (d * g)) * d * g;
    if (t > 0) { l.push(t); rest -= t; }
  }
  return l;
}

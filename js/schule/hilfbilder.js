// Bilder zu den Hilfen (docs/schule.md#hilfen): Hunderterplatten, Zehnerstangen und Einerwürfel, ein kurzer
// Zahlenstrahl, der Rechenstrich mit Sprüngen, die Stellentafel mit Übertrag, das Punktefeld für Mal und Geteilt.
// Jede Funktion liefert SVG als Text. Vor der Lösung (stufe < 3) bleibt der letzte Schritt offen: Dort steht „?“.
// Rein: kein DOM.

import { zahlenstrahl, stellentafel } from './bilder.js';
import { stellenDifferenzen } from './bausteine.js';
import { mauer, dreieck, saeulen, tabelle, kugeln } from './aufgbilder.js';
import { gitter, form, bauplan, gebaeude, netz, koerper } from './raumbilder.js';

const D = '#2b1a10', ROT = '#c0392b', GRUEN = '#2e7d32', BLAU = '#1f5fa8';
const svg = (b, h, inhalt, name) => `<svg class="hbild" viewBox="0 0 ${b} ${h}" role="img" aria-label="${name}">${inhalt}</svg>`;
const text = (x, y, t, { g = 26, f = D, w = 700, a = 'middle' } = {}) => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${g}" font-weight="${w}" fill="${f}">${t}</text>`;

// Hunderterplatte (10 × 10), Zehnerstange (1 × 10), Einerwürfel, Tausenderwürfel.
const platte = (x, y, k = 6) => `<rect x="${x}" y="${y}" width="${10 * k}" height="${10 * k}" fill="#f4c542" stroke="${D}" stroke-width="2"/>`
  + `<path d="${[...Array(9).keys()].map((i) => `M${x + (i + 1) * k} ${y}V${y + 10 * k}M${x} ${y + (i + 1) * k}H${x + 10 * k}`).join('')}" stroke="${D}" stroke-width=".7" opacity=".5"/>`;
const stange = (x, y, k = 6) => `<rect x="${x}" y="${y}" width="${k}" height="${10 * k}" fill="#7fb3e0" stroke="${D}" stroke-width="1.6"/>`
  + `<path d="${[...Array(9).keys()].map((i) => `M${x} ${y + (i + 1) * k}H${x + k}`).join('')}" stroke="${D}" stroke-width=".7" opacity=".5"/>`;
const wuerfel = (x, y, k = 6) => `<rect x="${x}" y="${y}" width="${k}" height="${k}" fill="#e57373" stroke="${D}" stroke-width="1.4"/>`;
const tausender = (x, y) => `<path d="M${x} ${y + 14}h60v60h-60Z M${x} ${y + 14}l14 -14h60l-14 14Z M${x + 60} ${y + 14}l14 -14v60l-14 14Z" fill="#f4c542" stroke="${D}" stroke-width="2"/>`;

// h Hunderter, z Zehner, e Einer als Blöcke, jede Gruppe mit ihrem Wert darunter.
export function bloecke({ h = 0, z = 0, e = 0, buendel = null }) {
  let x = 10, s = '';
  const gruppe = (n, breit, zeichne, wert, name) => {
    if (!n) return;
    const x0 = x;
    for (let i = 0; i < n; i++) { s += zeichne(x, 10, i); x += breit; }
    s += text((x0 + x - breit / 2) / 2 + breit / 4, 104, `${n} ${name} = ${n * wert}`, { g: 18 });
    x += 26;
  };
  gruppe(h, 66, (x0) => platte(x0, 14), 100, 'H');
  gruppe(z, 10, (x0) => stange(x0, 14), 10, 'Z');
  const reihen = Math.ceil(e / 5);
  if (e) { const x0 = x; for (let i = 0; i < e; i++) s += wuerfel(x + Math.floor(i / 5) * 9, 14 + 54 - (i % 5) * 9); x += reihen * 9; s += text(Math.max(x0 + 30, (x0 + x) / 2), 104, `${e} E = ${e}`, { g: 18 }); x += 40; }
  if (buendel) s += text(x, 60, `Bündel: je ${buendel === 'Hunderter' ? '100' : '10'}`, { g: 18, f: BLAU, a: 'start' }), x += 170;
  return svg(Math.max(x, 200), 116, s, 'Hunderter, Zehner und Einer als Blöcke');
}

// 1 von = 10 nach, als Bild.
export function buendeln({ von, nach }) {
  const zeichne = { Tausender: (x) => tausender(x, 8), Hunderter: (x) => platte(x, 14), Zehner: (x) => stange(x, 14), Einer: (x) => wuerfel(x, 68) };
  const breite = { Tausender: 80, Hunderter: 66, Zehner: 10, Einer: 9 };
  const [gross, klein] = breite[von] >= breite[nach] ? [von, nach] : [nach, von];
  let s = zeichne[gross](10), x = 10 + breite[gross] + 12;
  s += text(x + 14, 60, '=', { g: 34 }); x += 40;
  for (let i = 0; i < 10; i++) { s += zeichne[klein](x); x += breite[klein] + (klein === 'Hunderter' ? 0 : 2); }
  s += text(10 + breite[gross] / 2, 100, `1 ${gross.replace(/er$/, 'er')}`, { g: 18 }) + text(x - 5 * breite[klein], 100, `10 ${klein}`, { g: 18 });
  return svg(x + 10, 112, s, `1 ${gross} gleich 10 ${klein}`);
}

// Stellentafel mit Ziffern; null bleibt als leeres Kästchen stehen.
export function hze({ h, z, e }) {
  const zelle = (i, t, w) => `<rect x="${10 + i * 70}" y="44" width="70" height="54" fill="#fff" stroke="${D}" stroke-width="2"/>${text(45 + i * 70, 84, w == null ? '' : w, { g: 34, w: 800, f: BLAU })}`;
  const kopf = ['H', 'Z', 'E'].map((t, i) => `<rect x="${10 + i * 70}" y="10" width="70" height="34" fill="#ddd" stroke="${D}" stroke-width="2"/>${text(45 + i * 70, 36, t, { g: 22, w: 800 })}`).join('');
  return svg(230, 108, kopf + zelle(0, 'H', h) + zelle(1, 'Z', z) + zelle(2, 'E', e), 'Stellentafel');
}

// Ein kurzer Zahlenstrahl von bis, mit Punkt. einzeln: jeder Strich beschriftet. mitte: die Mitte betont.
export function strahlKurz({ von, bis, punkt = null, mitte = false, einzeln = false }) {
  const b = 640, x0 = 40, n = einzeln ? bis - von : 10, dx = (b - 2 * x0) / n, y = 60;
  const xv = (v) => x0 + ((v - von) / (bis - von)) * (b - 2 * x0);
  let s = `<path d="M${x0 - 16} ${y}H${b - x0 + 16}" stroke="${D}" stroke-width="3"/>`;
  for (let i = 0; i <= n; i++) {
    const lang = i === 0 || i === n ? 16 : mitte && i * 2 === n ? 14 : 8;
    s += `<path d="M${x0 + i * dx} ${y - lang}V${y + lang}" stroke="${mitte && i * 2 === n ? BLAU : D}" stroke-width="${lang > 8 ? 3 : 2}"/>`;
    if (einzeln || i === 0 || i === n) s += text(x0 + i * dx, y + 44, einzeln && von + i !== punkt && i !== 0 && i !== n ? '' : von + i * ((bis - von) / n), { g: 22 });
  }
  if (mitte) s += text(x0 + (n / 2) * dx, y - 22, 'Mitte', { g: 16, f: BLAU });
  if (punkt != null) s += `<circle cx="${xv(punkt)}" cy="${y}" r="8" fill="${ROT}"/>${text(xv(punkt), y - 18, punkt, { g: 22, f: ROT, w: 800 })}`;
  return svg(b, 116, s, `Zahlenstrahl von ${von} bis ${bis}`);
}

// Der Zahlenstrahl der Aufgabe mit gezählten Schritten vom nächsten beschrifteten Strich zum Pfeil.
export function strahlGezaehlt({ zaehle, ...strahl }) {
  const x0 = 40, dx = (1000 - 2 * x0) / strahl.striche, y = 110;
  const [a, b] = zaehle.von <= zaehle.bis ? [zaehle.von, zaehle.bis] : [zaehle.bis, zaehle.von];
  let s = '';
  for (let i = a; i < b; i++) s += `<path d="M${x0 + i * dx} ${y - 6} q${dx / 2} -34 ${dx} 0" fill="none" stroke="${GRUEN}" stroke-width="3"/>${text(x0 + (i + 0.5) * dx, y - 32, zaehle.von <= zaehle.bis ? i - a + 1 : b - i, { g: 18, f: GRUEN })}`;
  return zahlenstrahl(strahl).replace('</svg>', `${s}</svg>`).replace('class="strahl"', 'class="strahl hbild"');
}

// Rechenstrich: start, Sprünge mit op. gesucht 'ziel': vor der Lösung steht am Ende „?“; gesucht 'sprung': am letzten Bogen.
export function sprung({ start, op, spruenge, ziel = null }, stufe = 3) {
  const gesucht = ziel != null ? 'sprung' : 'ziel', x0 = 50, y = 84;
  const breite = spruenge.map((d) => 70 + Math.sqrt(d) * 9), summe = breite.reduce((p, q) => p + q, 0), k = Math.min(1, 660 / summe), b = 2 * x0 + summe * k;
  const rechts = op === '+';
  let x = rechts ? x0 : b - x0, wert = start;
  let s = `<path d="M${x0 - 20} ${y}H${b - x0 + 20}" stroke="${D}" stroke-width="3"/>${punkt(x, y, wert)}`;
  spruenge.forEach((d, i) => {
    const w = breite[i] * k, nx = rechts ? x + w : x - w, nwert = rechts ? wert + d : wert - d, letzter = i === spruenge.length - 1, offen = letzter && stufe < 3;
    s += `<path d="M${x} ${y - 4} Q${(x + nx) / 2} ${y - 60} ${nx} ${y - 4}" fill="none" stroke="${GRUEN}" stroke-width="3"/>`;
    s += text((x + nx) / 2, y - 40, offen && gesucht === 'sprung' ? `${op} ?` : `${op}${d}`, { g: 20, f: GRUEN });
    s += punkt(nx, y, offen && gesucht === 'ziel' ? '?' : nwert);
    x = nx; wert = nwert;
  });
  return svg(b, 128, s, 'Rechenstrich');
  function punkt(px, py, t) { return `<path d="M${px} ${py - 10}V${py + 10}" stroke="${D}" stroke-width="3"/>${text(px, py + 36, t, { g: 22 })}`; }
}

// Schriftlich addieren in der Stellentafel; der Übertrag steht klein und rot. Vor der Lösung nur die Einer.
export function schriftlich({ zahlen, uebertrag }, stufe = 3) {
  const summe = zahlen.reduce((a, z) => a + z, 0), stellen = String(summe).length, sp = 54, x0 = 30, b = x0 + (stellen + 1) * sp + 20;
  const zx = (i) => b - 20 - (i + 0.5) * sp; // i = 0 Einer
  const namen = ['E', 'Z', 'H', 'T'];
  let s = [...Array(stellen).keys()].map((i) => text(zx(i), 30, namen[i], { g: 20, w: 800 })).join('');
  zahlen.forEach((z, r) => { s += [...String(z)].reverse().map((c, i) => text(zx(i), 70 + r * 40, c, { g: 30 })).join(''); if (r) s += text(x0 + 4, 70 + r * 40, '+', { g: 30 }); });
  const yl = 82 + (zahlen.length - 1) * 40, sichtbar = stufe >= 3 ? stellen : 1;
  uebertrag.forEach((u, i) => { if (u && i + 1 < stellen && (stufe >= 3 || i === 0)) s += text(zx(i + 1) - 12, yl - 6, u, { g: 18, f: ROT, w: 800 }); });
  s += `<path d="M${x0} ${yl}H${b - 10}" stroke="${D}" stroke-width="3"/>`;
  s += [...String(summe)].reverse().map((c, i) => text(zx(i), yl + 38, i < sichtbar ? c : '', { g: 30, f: BLAU, w: 800 })).join('');
  return svg(b, yl + 52, s, 'Schriftlich addieren mit Übertrag');
}

// Schriftlich subtrahieren mit Entbündeln: Wo getauscht wurde, steht über der Ziffer klein und rot, was oben jetzt
// steht. Vor der Lösung nur die Einer.
export function abziehen({ x, y }, stufe = 3) {
  const l = stellenDifferenzen(x, y), stellen = l.length, sp = 54, x0 = 30, b = x0 + (stellen + 1) * sp + 20;
  const zx = (i) => b - 20 - (i + 0.5) * sp, namen = ['E', 'Z', 'H', 'T'], sichtbar = stufe >= 3 ? stellen : 1;
  let s = l.map((_, i) => text(zx(i), 30, namen[i], { g: 20, w: 800 })).join('');
  l.forEach((p, i) => {
    // Vor der Lösung nur der erste Tausch: Einer bekommen 10, bei den Zehnern ist oben 1 weniger.
    const neu = stufe >= 3 || i === 0 ? p.oben : i === 1 ? p.vorher - (l[0].getauscht ? 1 : 0) : p.vorher;
    const geaendert = neu !== p.vorher;
    s += text(zx(i), 94, i === stellen - 1 && !p.vorher ? '' : p.vorher, { g: 30, f: geaendert ? '#999' : D });
    if (geaendert) s += `<path d="M${zx(i) - 12} ${96}L${zx(i) + 12} ${72}" stroke="${ROT}" stroke-width="2.5"/>${text(zx(i), 58, neu < 0 ? '' : neu, { g: 18, f: ROT, w: 800 })}`;
  });
  s += [...String(y)].reverse().map((c, i) => text(zx(i), 134, c, { g: 30 })).join('') + text(x0 + 4, 134, '−', { g: 30 });
  s += `<path d="M${x0} 146H${b - 10}" stroke="${D}" stroke-width="3"/>`;
  const r = String(x - y).padStart(stellen, ' ');
  s += [...r].reverse().map((c, i) => text(zx(i), 184, i < sichtbar && c !== ' ' ? c : '', { g: 30, f: BLAU, w: 800 })).join('');
  return svg(b, 198, s, 'Schriftlich subtrahieren mit Tauschen');
}

// Malkreuz: oben die Teile, links der andere Faktor (oder der Teiler), in den Feldern die Teilergebnisse.
// Vor der Lösung bleibt das letzte Feld offen.
export function malkreuz({ op, oben, links }, stufe = 3) {
  const w = 96, h = 50, x0 = 10, y0 = 10, b = x0 + w * (oben.length + 1) + 10;
  const zelle = (c, r, t, f = D, fill = '#fff') => `<rect x="${x0 + c * w}" y="${y0 + r * h}" width="${w}" height="${h}" fill="${fill}" stroke="${D}" stroke-width="2"/>${text(x0 + c * w + w / 2, y0 + r * h + 34, t, { g: 26, f })}`;
  let s = zelle(0, 0, op, D, '#ddd') + zelle(0, 1, links, D, '#ddd');
  oben.forEach((t, i) => {
    const wert = op === '·' ? t * links : t / links, offen = stufe < 3 && i === oben.length - 1;
    s += zelle(i + 1, 0, t, D, '#ddd') + zelle(i + 1, 1, offen ? '?' : wert, offen ? ROT : BLAU);
  });
  return svg(b, y0 * 2 + 2 * h, s, op === '·' ? 'Malkreuz' : 'Teilen in Schritten');
}

// Eine Uhr mit Zahlen und Minutenstrichen. stunde: der Bereich zwischen h und h + 1 ist hell; minuten: außen stehen
// die Minuten in Fünferschritten.
export function uhr({ h, m, stunde = false, minuten = false }) {
  const r = 100, c = 130, rad = (g) => ((g - 90) * Math.PI) / 180, pt = (g, l) => [c + l * Math.cos(rad(g)), c + l * Math.sin(rad(g))].map((v) => v.toFixed(1));
  let s = `<circle cx="${c}" cy="${c}" r="${r}" fill="#fff" stroke="${D}" stroke-width="5"/>`;
  if (stunde && m) { const [a, b] = [(h % 12) * 30, (h % 12) * 30 + 30], [x1, y1] = pt(a, r - 4), [x2, y2] = pt(b, r - 4); s += `<path d="M${c} ${c}L${x1} ${y1}A${r - 4} ${r - 4} 0 0 1 ${x2} ${y2}Z" fill="#fde7a8"/>`; }
  for (let i = 0; i < 60; i++) { const [x1, y1] = pt(i * 6, r - (i % 5 ? 6 : 12)), [x2, y2] = pt(i * 6, r - 2); s += `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${D}" stroke-width="${i % 5 ? 1.5 : 3}"/>`; }
  for (let i = 1; i <= 12; i++) { const [x, y] = pt(i * 30, r - 28); s += text(x, Number(y) + 8, i, { g: 22 }); }
  if (minuten) for (let i = 0; i < 12; i++) { const [x, y] = pt(i * 30, r + 18); s += text(x, Number(y) + 6, i * 5, { g: 15, f: BLAU }); }
  const [hx, hy] = pt(((h % 12) + m / 60) * 30, 52), [mx, my] = pt(m * 6, 84);
  s += `<path d="M${c} ${c}L${hx} ${hy}" stroke="${D}" stroke-width="9" stroke-linecap="round"/><path d="M${c} ${c}L${mx} ${my}" stroke="${ROT}" stroke-width="5" stroke-linecap="round"/><circle cx="${c}" cy="${c}" r="7" fill="${D}"/>`;
  return svg(2 * c, 2 * c, s, 'Uhr');
}

// Punktefeld: reihen × spalten, Trennlinie nach teilung Reihen, Rest als rote Punkte darunter.
export function punkte({ reihen, spalten, teilung = null, rest = 0, verdeckt = false }, stufe = 3) {
  const a = 22, x0 = 20, y0 = 16, verdecke = verdeckt && stufe < 3;
  let s = '';
  for (let r = 0; r < reihen; r++) for (let c = 0; c < (verdecke ? 1 : spalten); c++) s += `<circle cx="${x0 + c * a + a / 2}" cy="${y0 + r * a + a / 2}" r="7" fill="${teilung && r >= teilung ? BLAU : D}"/>`;
  if (verdecke) s += [...Array(reihen).keys()].map((r) => text(x0 + a + 16, y0 + r * a + a / 2 + 7, '…?', { g: 18, a: 'start', f: BLAU })).join('');
  if (teilung && teilung < reihen) s += `<path d="M${x0 - 6} ${y0 + teilung * a}H${x0 + spalten * a + 6}" stroke="${ROT}" stroke-width="3" stroke-dasharray="6 4"/>`;
  const h = y0 + reihen * a + (rest ? a + 30 : 10);
  if (rest) s += [...Array(rest).keys()].map((c) => `<circle cx="${x0 + c * a + a / 2}" cy="${y0 + reihen * a + a / 2 + 14}" r="7" fill="${ROT}"/>`).join('') + text(x0 + rest * a + 10, y0 + reihen * a + a / 2 + 20, 'Rest', { g: 18, f: ROT, a: 'start' });
  return svg(Math.max(x0 * 2 + spalten * a, 140), h, s, 'Punktefeld');
}

// Plättchen in der Stellentafel, eine Tafel je Zahl.
export const plaettchen = ({ zahlen }) => zahlen.map((n) => stellentafel({ h: Math.floor(n / 100), z: Math.floor(n / 10) % 10, e: n % 10 })).join('');

// Rechnen mit Einheiten: a Zehnerstangen, Hunderterplatten oder Tausenderwürfel und b davon dazu oder weg (weg:
// rot durchgestrichen). Darunter die Anzahl in Einheiten; vor der Lösung steht das Ergebnis als „?“.
export function einheiten({ a, b, op, g }, stufe = 3) {
  const N = { 10: 'Zehner', 100: 'Hunderter', 1000: 'Tausender' }[g];
  const breit = { 10: 16, 100: 68, 1000: 82 }[g], w = { 10: 6, 100: 60, 1000: 74 }[g], hoch = g === 10 ? 60 : g === 100 ? 60 : 74;
  const zeichne = (x) => (g === 10 ? stange(x, 14) : g === 100 ? platte(x, 14) : tausender(x, 10));
  const ergebnis = op === '+' ? a + b : a - b, y = 14 + hoch + 30;
  let x = 16, s = '';
  const gruppe = (n, weg = 0) => {
    const x0 = x;
    for (let i = 0; i < n; i++) {
      s += zeichne(x);
      if (i >= n - weg) s += `<path d="M${x - 2} ${14 + hoch}L${x + w + 2} 12" stroke="${ROT}" stroke-width="4"/>`;
      x += breit;
    }
    // Schmale Gruppen (wenige Zehnerstangen) bekommen Platz für ihre Beschriftung.
    if (x - x0 < 120) x = x0 + 120;
    s += text((x0 + x - 6) / 2, y, `${n} ${N}`, { g: 20 });
  };
  if (op === '+') {
    gruppe(a);
    x += 14; s += text(x, 14 + hoch / 2 + 10, '+', { g: 34 }); x += 30;
    gruppe(b);
  } else gruppe(a, b);
  x += 14;
  s += text(x, 14 + hoch / 2 + 10, `= ${stufe >= 3 ? `${ergebnis} ${N}` : `? ${N}`}`, { g: 26, f: BLAU, a: 'start' });
  x += 190;
  return svg(Math.max(x, 560), y + 14, s, `${N} als Bild`);
}

// Zeichnet das Bild einer Hilfe (spec aus hilfen.js) passend zur Stufe.
export function hilfeBild(spec, stufe = 3) {
  if (!spec) return '';
  switch (spec.art) {
    case 'bloecke': return bloecke(spec);
    case 'einheiten': return einheiten(spec, stufe);
    case 'buendeln': return buendeln(spec);
    case 'hze': return hze(spec);
    case 'strahlKurz': return strahlKurz(spec);
    case 'strahl': return strahlGezaehlt(spec);
    case 'sprung': return sprung(spec, stufe);
    case 'schriftlich': return schriftlich(spec, stufe);
    case 'punkte': return punkte(spec, stufe);
    case 'abziehen': return abziehen(spec, stufe);
    case 'malkreuz': return malkreuz(spec, stufe);
    case 'uhr': return uhr(spec);
    case 'mauer': return mauer(spec);
    case 'dreieck': return dreieck(spec);
    case 'saeulen': return saeulen(spec);
    case 'tabelle': return tabelle(spec);
    case 'kugeln': return kugeln(spec);
    case 'gitter': return gitter(spec);
    case 'form': return form(spec);
    case 'bauplan': return bauplan(spec);
    case 'gebaeude': return gebaeude(spec);
    case 'netz': return netz(spec);
    case 'koerper': return koerper(spec);
    case 'plaettchen': return plaettchen(spec);
    default: return '';
  }
}

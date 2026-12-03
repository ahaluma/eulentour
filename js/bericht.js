// Der Lernbericht im Eltern-Blick: Kennzahlen und Bilder zum Wissensstand und wie er sich entwickelt.
// Die Zahlen kommen aus js/verlauf.js. Stärken stehen in Jahren, wie die Schätzung (js/schaetzung.js) rechnet,
// und werden auf Vierteljahre gerundet. Anteile stehen als „8 von 10“, nicht als Prozent oder Note.
// Die Bilder sind schlichtes SVG; jedes Zeichen trägt einen Hinweis (title) zum Antippen oder Überfahren.
import { kennzahlen, datumVon, WOCHE } from './verlauf.js';
import { BEREICH_NAME } from './uebersicht.js';
import { TAG } from './lernstand.js';

export const BERICHT_NAME = { ...BEREICH_NAME, begriffe: 'Wörter wie „mehr“ und „hinter“' };
export const SKALA_VON = 2.5, SKALA_BIS = 7.5;
const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const VIERTEL = ['', '¼', '½', '¾'];

// 4.4 → "4½", 3.0 → "3"
export function jahre(x) {
  const v = Math.round(x * 4) / 4, ganz = Math.floor(v);
  return `${ganz}${VIERTEL[Math.round((v - ganz) * 4)]}`;
}
export const datumLang = (d) => `${Number(d.slice(8))}. ${MONATE[Number(d.slice(5, 7)) - 1]}`;
export const datumKurz = (d) => `${Number(d.slice(8))}.${Number(d.slice(5, 7))}.`;
const sek = (ms) => `${(Math.round(ms / 100) / 10).toLocaleString('de-DE')} s`;
export const vonZehn = (r, a) => (a ? Math.round((10 * r) / a) : 0);
const tageZwischen = (a, b) => Math.round((Date.parse(`${b}T12:00:00`) - Date.parse(`${a}T12:00:00`)) / TAG);
const esc = (s) => String(s).replace(/[&<>"]/g, (z) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[z]);

// ---------- Kennzahlen als Kacheln

function vergleich(jetzt, vorher, einheit) {
  if (vorher == null) return '';
  const d = jetzt - vorher;
  if (!d) return `wie in der Woche davor`;
  return `${d > 0 ? '▲' : '▼'} ${Math.abs(d)} ${einheit} ${d > 0 ? 'mehr' : 'weniger'} als in der Woche davor`;
}

export function kacheln(k) {
  const vor = k.vorwoche.tage ? k.vorwoche : null;
  const kachel = (zahl, was, unter) => `<div class="kachel"><b>${zahl}</b><span>${was}</span>${unter ? `<small>${unter}</small>` : ''}</div>`;
  const neu = k.sicher.jetzt - k.sicher.beginn;
  return `<div class="kacheln">${[
    kachel(k.woche.tage, `von ${WOCHE} Tagen gespielt`, `insgesamt ${k.gesamt.tage} ${k.gesamt.tage === 1 ? 'Tag' : 'Tage'}`),
    kachel(k.woche.minuten, 'Minuten Spielzeit', vor ? vergleich(k.woche.minuten, vor.minuten, 'Min.') : 'in den letzten 7 Tagen'),
    kachel(k.woche.aufgaben, 'Aufgaben gelöst', k.woche.aufgaben ? `${vonZehn(k.woche.richtig, k.woche.aufgaben)} von 10 gleich beim ersten Versuch richtig` : 'in den letzten 7 Tagen'),
    kachel(k.sicher.jetzt, 'Lernschritte sicher', neu > 0 ? `▲ ${neu} neu seit ${datumLang(k.beginn)}` : 'seit Beginn des Berichts'),
  ].join('')}</div>`;
}

// ---------- Stand je Bereich: Anfang und jetzt auf einer Leiste in Jahren, dahinter das Alter des Kindes

const xJahr = (j, breite, links = 6, rechts = 6) => links + ((Math.max(SKALA_VON, Math.min(SKALA_BIS, j)) - SKALA_VON) / (SKALA_BIS - SKALA_VON)) * (breite - links - rechts);

export function standJeBereich(k, alter, name) {
  const B = 420, H = 26;
  const band = (h) => (Number.isFinite(alter) ? `<rect class="alter" x="${xJahr(alter, B)}" y="0" width="${xJahr(alter + 1, B) - xJahr(alter, B)}" height="${h}" rx="3"/>` : '');
  const gitter = [3, 4, 5, 6, 7].map((j) => `<line class="gitter" x1="${xJahr(j, B)}" x2="${xJahr(j, B)}" y1="0" y2="${H}"/>`).join('');
  const zeilen = k.bereiche.map((b) => {
    if (b.jetzt == null) return '';
    const wert = b.eingeordnet ? `etwa ${jahre(b.jetzt)} Jahre` : 'wird noch eingeordnet';
    const x0 = b.beginn != null ? xJahr(b.beginn, B) : null, x1 = xJahr(b.jetzt, B);
    const spur = x0 != null && Math.abs(x1 - x0) > 1 ? `<line class="spur" x1="${x0}" x2="${x1}" y1="${H / 2}" y2="${H / 2}"/>` : '';
    const anfang = x0 != null ? `<circle class="anfang" cx="${x0}" cy="${H / 2}" r="5"><title>Am Anfang: etwa ${jahre(b.beginn)} Jahre</title></circle>` : '';
    const jetzt = `<circle class="${b.eingeordnet ? 'jetzt' : 'jetzt offen'}" cx="${x1}" cy="${H / 2}" r="6"><title>Jetzt: ${esc(wert)}</title></circle>`;
    return `<div class="zeile"><span class="name">${esc(BERICHT_NAME[b.bereich])}</span><span class="wert">${wert}</span></div>
      <svg class="leiste" viewBox="0 0 ${B} ${H}" role="img" aria-label="${esc(BERICHT_NAME[b.bereich])}: ${esc(wert)}">${band(H)}${gitter}${spur}${anfang}${jetzt}</svg>`;
  }).join('');
  const achse = `<svg class="leiste achse" viewBox="0 0 ${B} 14" aria-hidden="true">${[3, 4, 5, 6, 7].map((j) => `<text x="${xJahr(j, B)}" y="11">${j}</text>`).join('')}</svg>`;
  const legende = `<div class="legende"><span><i class="punkt anfang"></i>am Anfang</span><span><i class="punkt jetzt"></i>jetzt</span>${Number.isFinite(alter) ? `<span><i class="feld alter"></i>Alter von ${esc(name)}</span>` : ''}</div>`;
  return `<div class="bild stand">${legende}${zeilen}${achse}<p class="leise">Jahre: Was Kinder in diesem Alter meist können. Die Eule beginnt vorsichtig etwas unter dem Alter und lernt mit jeder Antwort dazu.</p></div>`;
}

// ---------- Entwicklung: je Bereich eine kleine Linie über die Spieltage, alle mit derselben Skala

export function entwicklung(k, alter) {
  const mit = k.bereiche.filter((b) => b.verlauf.length);
  if (!mit.length) return '<p class="leise">Sobald gespielt wurde, steht hier die Entwicklung.</p>';
  const alle = mit.flatMap((b) => [...b.verlauf.map((p) => p.s), ...(b.beginn != null ? [b.beginn] : [])]);
  const lo = Math.max(SKALA_VON, Math.floor(Math.min(...alle, alter ?? 9) * 2) / 2 - 0.25);
  const hi = Math.min(SKALA_BIS, Math.ceil(Math.max(...alle, (alter ?? 0) + 1) * 2) / 2 + 0.25);
  const W = 200, H = 90, L = 22, R = 30, O = 8, U = 16;
  const erster = k.beginn ?? mit[0].verlauf[0].d, letzter = k.tage.at(-1)?.d ?? erster;
  const spanne = Math.max(1, tageZwischen(erster, letzter));
  const x = (d) => L + (tageZwischen(erster, d) / spanne) * (W - L - R);
  const y = (j) => O + (1 - (j - lo) / (hi - lo)) * (H - O - U);
  const kaestchen = mit.map((b) => {
    const pkt = [...(b.beginn != null ? [{ d: erster, s: b.beginn, anfang: true }] : []), ...b.verlauf];
    const linie = pkt.map((p, i) => `${i ? 'L' : 'M'}${x(p.d).toFixed(1)},${y(p.s).toFixed(1)}`).join('');
    const ticks = [Math.ceil(lo), Math.floor(hi)].filter((j, i, a) => a.indexOf(j) === i)
      .map((j) => `<line class="gitter" x1="${L}" x2="${W - R}" y1="${y(j)}" y2="${y(j)}"/><text class="achse" x="${L - 4}" y="${y(j) + 4}" text-anchor="end">${j}</text>`).join('');
    const band = Number.isFinite(alter) ? `<rect class="alter" x="${L}" width="${W - L - R}" y="${y(Math.min(hi, alter + 1))}" height="${Math.max(0, y(Math.max(lo, alter)) - y(Math.min(hi, alter + 1)))}"/>` : '';
    const ziele = pkt.map((p) => `<circle class="ziel" cx="${x(p.d)}" cy="${y(p.s)}" r="7"><title>${p.anfang ? 'Anfang' : datumKurz(p.d)}: etwa ${jahre(p.s)} Jahre</title></circle>`).join('');
    const ende = pkt.at(-1);
    const daten = `<text class="achse" x="${L}" y="${H - 3}">${datumKurz(erster)}</text><text class="achse" x="${W - R}" y="${H - 3}" text-anchor="end">${datumKurz(letzter)}</text>`;
    return `<figure><figcaption>${esc(BERICHT_NAME[b.bereich])}</figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(BERICHT_NAME[b.bereich])} von etwa ${jahre(pkt[0].s)} auf etwa ${jahre(ende.s)} Jahre">
      ${band}${ticks}<path class="linie" d="${linie}"/><circle class="jetzt" cx="${x(ende.d)}" cy="${y(ende.s)}" r="4"/>
      <text class="wert" x="${x(ende.d) + 7}" y="${y(ende.s) + 4}">${jahre(ende.s)}</text>${daten}${ziele}</svg></figure>`;
  }).join('');
  const hinweis = k.tage.length < 2 ? '<p class="leise">Nach ein paar Spieltagen wird hier eine Linie daraus.</p>' : '';
  return `<div class="bild vielfach">${kaestchen}</div>${hinweis}`;
}

// ---------- Aufgaben je Tag in den letzten 14 Tagen: gleich richtig und mit zweitem Versuch oder Hilfe

export function aufgabenJeTag(k, jetzt, anzahl = 14) {
  const nach = new Map(k.tage.map((t) => [t.d, t]));
  const tage = Array.from({ length: anzahl }, (_, i) => datumVon(jetzt - (anzahl - 1 - i) * TAG));
  const max = Math.max(5, ...tage.map((d) => nach.get(d)?.a ?? 0));
  const W = 480, H = 150, L = 24, O = 6, U = 18, schritt = (W - L) / anzahl, breit = schritt - 4;
  const y = (n) => O + (1 - n / max) * (H - O - U);
  const oben = Math.ceil(max / 5) * 5 > max ? Math.floor(max / 5) * 5 : max;
  const gitter = [0, oben].map((n) => `<line class="gitter" x1="${L}" x2="${W}" y1="${y(n)}" y2="${y(n)}"/><text class="achse" x="${L - 4}" y="${y(n) + 4}" text-anchor="end">${n}</text>`).join('');
  const balken = tage.map((d, i) => {
    const t = nach.get(d), a = t?.a ?? 0, r = t?.r ?? 0, x0 = L + i * schritt + 2;
    const titel = `<title>${datumKurz(d)}: ${a ? `${a} Aufgaben, ${r} gleich richtig` : 'nicht gespielt'}</title>`;
    const unten = r ? `<path class="richtig" d="${saeule(x0, y(r), breit, y(0) - y(r), true)}"/>` : '';
    const darauf = a - r ? `<path class="andere" d="${saeule(x0, y(a), breit, Math.max(0, y(r) - y(a) - (r ? 2 : 0)), !r)}"/>` : '';
    const label = i % 2 === (anzahl - 1) % 2 ? `<text class="achse" x="${x0 + breit / 2}" y="${H - 4}" text-anchor="middle">${Number(d.slice(8))}.</text>` : '';
    return `<g>${unten}${darauf}${label}<rect class="ziel" x="${x0 - 2}" y="${O}" width="${schritt}" height="${H - O - U}">${titel}</rect></g>`;
  }).join('');
  const legende = '<div class="legende"><span><i class="feld richtig"></i>gleich richtig</span><span><i class="feld andere"></i>mit zweitem Versuch oder Hilfe</span></div>';
  return `<div class="bild">${legende}<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Aufgaben je Tag in den letzten ${anzahl} Tagen">${gitter}${balken}</svg></div>`;
}

// Eine Säule mit runden Ecken nur oben (der Boden sitzt auf der Grundlinie).
function saeule(x, y, b, h, rund) {
  if (h <= 0) return '';
  const r = rund ? Math.min(4, b / 2, h) : 0;
  return `M${x},${y + h}V${y + r}${r ? `Q${x},${y} ${x + r},${y}` : ''}H${x + b - r}${r ? `Q${x + b},${y} ${x + b},${y + r}` : ''}V${y + h}Z`;
}

// ---------- Antwortzeit: die übliche Zeit für eine sichere Antwort über die Spieltage

export function antwortzeit(k, name = 'das Kind') {
  const pkt = k.tempo.verlauf;
  if (!k.tempo.gemessen || pkt.length < 2) return '<p class="leise">Nach ein paar sicheren Antworten steht hier, wie lange sich das Kind meist Zeit nimmt.</p>';
  const W = 480, H = 120, L = 30, R = 40, O = 8, U = 16;
  const max = Math.max(...pkt.map((p) => p.ms)) * 1.15;
  const spanne = Math.max(1, tageZwischen(pkt[0].d, pkt.at(-1).d));
  const x = (d) => L + (tageZwischen(pkt[0].d, d) / spanne) * (W - L - R);
  const y = (ms) => O + (1 - ms / max) * (H - O - U);
  const oben = Math.floor(max / 1000);
  const gitter = [0, oben].map((s) => `<line class="gitter" x1="${L}" x2="${W - R}" y1="${y(s * 1000)}" y2="${y(s * 1000)}"/><text class="achse" x="${L - 4}" y="${y(s * 1000) + 4}" text-anchor="end">${s} s</text>`).join('');
  const linie = pkt.map((p, i) => `${i ? 'L' : 'M'}${x(p.d).toFixed(1)},${y(p.ms).toFixed(1)}`).join('');
  const ende = pkt.at(-1);
  const ziele = pkt.map((p) => `<circle class="ziel" cx="${x(p.d)}" cy="${y(p.ms)}" r="7"><title>${datumKurz(p.d)}: ${sek(p.ms)}</title></circle>`).join('');
  const daten = `<text class="achse" x="${L}" y="${H - 3}">${datumKurz(pkt[0].d)}</text><text class="achse" x="${W - R}" y="${H - 3}" text-anchor="end">${datumKurz(ende.d)}</text>`;
  return `<div class="bild"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Übliche Antwortzeit, zuletzt ${sek(ende.ms)}">${gitter}<path class="linie" d="${linie}"/><circle class="jetzt" cx="${x(ende.d)}" cy="${y(ende.ms)}" r="4"/><text class="wert" x="${x(ende.d) + 7}" y="${y(ende.ms) + 4}">${sek(ende.ms)}</text>${daten}${ziele}</svg></div>
    <p class="leise">Die Zeit, die sich ${esc(name)} für eine sichere Antwort meist nimmt. Wird sie kürzer, sitzt das Wissen fester. Schneller muss es nicht werden.</p>`;
}

// ---------- Alle Zahlen als Tabelle

export function tabelle(k) {
  if (!k.tage.length) return '';
  const kopf = ['Tag', 'Aufgaben', 'gleich richtig', 'Minuten', ...k.bereiche.map((b) => BERICHT_NAME[b.bereich])];
  const zeilen = [...k.tage].reverse().map((t) => [datumKurz(t.d), t.a, t.r, Math.round(t.zeit / 60000), ...k.bereiche.map((b) => (t.s?.[b.bereich] != null ? jahre(t.s[b.bereich]) : '–'))]);
  return `<details class="tabelle"><summary>Alle Zahlen als Tabelle</summary><div class="rollen"><table><tr>${kopf.map((x) => `<th>${esc(x)}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</table></div></details>`;
}

// ---------- Der ganze Bericht

export function berichtHtml(inhalt, stand, name, jetzt = Date.now()) {
  const k = kennzahlen(inhalt, stand, jetzt);
  const alter = stand?.profil?.alter;
  if (!k.tage.length) {
    return `<div class="bericht"><p class="leise">Noch keine Spieltage. Sobald ${esc(name)} spielt, zeigt der Bericht hier jeden Tag, wie es vorangeht.</p></div>`;
  }
  return `<div class="bericht">
    <p class="leise">Seit ${datumLang(k.beginn)} · ${k.gesamt.aufgaben} Aufgaben an ${k.gesamt.tage} ${k.gesamt.tage === 1 ? 'Tag' : 'Tagen'}</p>
    <h3>Die letzten 7 Tage</h3>${kacheln(k)}
    <h3>Stand je Bereich</h3>${standJeBereich(k, alter, name)}
    <h3>Entwicklung</h3>${entwicklung(k, alter)}
    <h3>Aufgaben je Tag</h3>${aufgabenJeTag(k, jetzt)}
    <h3>Übliche Antwortzeit</h3>${antwortzeit(k, name)}
    ${tabelle(k)}
    <p class="leise">Alles bleibt auf diesem Gerät. Die Zahlen sind eine Schätzung aus dem Spiel, kein Test.</p>
  </div>`;
}

// Die Kurzfassung im Eltern-Blick: die Kacheln, wenn schon gespielt wurde.
export function berichtKurz(inhalt, stand, jetzt = Date.now()) {
  const k = kennzahlen(inhalt, stand, jetzt);
  return k.tage.length ? kacheln(k) : '';
}

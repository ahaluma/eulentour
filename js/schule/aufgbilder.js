// Bilder zu den Aufgaben der Zahlenmauern und Daten (docs/schule.md): Zahlenmauer, Rechendreieck,
// Säulendiagramm, Tabelle und ein Sack mit Kugeln. Jede Funktion liefert SVG als Text. Rein: kein DOM.

const D = '#2b1a10', BLAU = '#1f5fa8', ROT = '#c0392b';
const svg = (b, h, inhalt, name) => `<svg class="hbild" viewBox="0 0 ${b} ${h}" role="img" aria-label="${name}">${inhalt}</svg>`;
const text = (x, y, t, { g = 24, f = D, w = 700, a = 'middle' } = {}) => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${g}" font-weight="${w}" fill="${f}">${t}</text>`;
const leer = (t) => typeof t === 'string';

// Zahlenmauer: steine[r][i], Reihe 0 unten. Buchstaben sind gesuchte Steine.
export function mauer({ steine }) {
  const w = 92, h = 46, n = steine[0].length, b = n * w + 20, hoehe = steine.length * h + 20;
  let s = '';
  steine.forEach((reihe, r) => reihe.forEach((t, i) => {
    const x = 10 + i * w + (r * w) / 2, y = hoehe - 10 - (r + 1) * h;
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${leer(t) ? '#fff6d8' : '#f3e1c7'}" stroke="${D}" stroke-width="2.5"/>${text(x + w / 2, y + 32, t, { f: leer(t) ? ROT : D, w: leer(t) ? 800 : 700 })}`;
  }));
  return svg(b, hoehe, s, 'Zahlenmauer');
}

// Rechendreieck: innen drei Zahlen (oben, links unten, rechts unten), außen die Summen dazwischen.
export function dreieck({ innen, aussen }) {
  const P = [[200, 70], [110, 220], [290, 220]];
  const feld = ([x, y], t, innenFeld) => `<rect x="${x - 40}" y="${y - 22}" width="80" height="44" rx="8" fill="${leer(t) ? '#fff6d8' : innenFeld ? '#dcebfa' : '#fff'}" stroke="${D}" stroke-width="2"/>${text(x, y + 9, t, { f: leer(t) ? ROT : innenFeld ? BLAU : D, w: 800 })}`;
  let s = `<path d="M200 20 L40 300 L360 300 Z" fill="#fbf4e6" stroke="${D}" stroke-width="3"/><path d="M200 70 L110 220 L290 220 Z" fill="none" stroke="${D}" stroke-width="1.5" stroke-dasharray="6 5"/>`;
  s += P.map((p, i) => feld(p, innen[i], true)).join('');
  // Außen: zwischen oben und links (A+B), links und rechts (B+C), oben und rechts (A+C).
  s += feld([92, 140], aussen[0], false) + feld([200, 280], aussen[1], false) + feld([308, 140], aussen[2], false);
  return svg(400, 320, s, 'Rechendreieck');
}

// Säulendiagramm mit Kästchen: daten [[name, wert]], skala Kinder je Kästchen.
export function saeulen({ daten, skala }) {
  const k = 26, max = Math.max(...daten.map(([, v]) => v / skala)) + 1, x0 = 50, y0 = 20 + max * k, b = x0 + daten.length * 90 + 10;
  let s = '';
  for (let i = 0; i <= max; i++) s += `<path d="M${x0} ${y0 - i * k}H${b - 10}" stroke="#ccd" stroke-width="1"/>${text(x0 - 10, y0 - i * k + 7, i * skala, { g: 18, a: 'end', w: 600 })}`;
  daten.forEach(([name, v], i) => {
    const x = x0 + 20 + i * 90;
    s += `<rect x="${x}" y="${y0 - (v / skala) * k}" width="52" height="${(v / skala) * k}" fill="${['#e57373', '#7fb3e0', '#f4c542', '#81c784'][i % 4]}" stroke="${D}" stroke-width="2"/>${text(x + 26, y0 + 26, name, { g: 18 })}`;
    for (let j = 1; j < v / skala; j++) s += `<path d="M${x} ${y0 - j * k}h52" stroke="${D}" stroke-width="1" opacity=".45"/>`;
  });
  s += `<path d="M${x0} 10V${y0}H${b - 6}" stroke="${D}" stroke-width="3" fill="none"/>`;
  return svg(b, y0 + 36, s, 'Säulendiagramm');
}

export function tabelle({ kopf, zeilen }) {
  const w = [150, 110], h = 38, b = w[0] + w[1] + 20;
  let s = kopf.map((t, i) => `<rect x="${10 + (i ? w[0] : 0)}" y="10" width="${w[i]}" height="${h}" fill="#ddd" stroke="${D}" stroke-width="2"/>${text(10 + (i ? w[0] : 0) + w[i] / 2, 36, t, { g: 20, w: 800 })}`).join('');
  zeilen.forEach(([name, v], r) => { const y = 10 + (r + 1) * h; s += `<rect x="10" y="${y}" width="${w[0]}" height="${h}" fill="#fff" stroke="${D}" stroke-width="2"/><rect x="${10 + w[0]}" y="${y}" width="${w[1]}" height="${h}" fill="#fff" stroke="${D}" stroke-width="2"/>${text(10 + w[0] / 2, y + 26, name, { g: 20, w: 600 })}${text(10 + w[0] + w[1] / 2, y + 26, v, { g: 20, f: BLAU })}`; });
  return svg(b, 20 + (zeilen.length + 1) * h, s, 'Tabelle');
}

// Ein Sack mit Kugeln: farben [[farbe, anzahl]].
export function kugeln({ farben }) {
  const alle = farben.flatMap(([f, n]) => Array(n).fill(f)), proReihe = 6, r = 14;
  let s = `<path d="M30 60 Q20 230 160 236 Q300 230 290 60 Q160 40 30 60Z" fill="#e8d9bf" stroke="${D}" stroke-width="3"/><path d="M110 46 Q160 20 210 46" fill="none" stroke="${D}" stroke-width="4"/>`;
  alle.forEach((f, i) => { const x = 70 + (i % proReihe) * 36 + (Math.floor(i / proReihe) % 2) * 14, y = 100 + Math.floor(i / proReihe) * 34; s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${D}" stroke-width="1.5"/>`; });
  return svg(320, 250, s, 'Sack mit Kugeln');
}

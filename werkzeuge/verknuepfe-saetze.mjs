// Verknüpft die Ereignisse des Datenmodells mit den echten Sätzen der Stationen (js/stationen/*/saetze.js).
// Gelesen wird der Code der Stationen: Ein Aufruf frage(k, { … }) mit einem festen Satz (satz: 'schluessel')
// und einem festen Ereignis (zaehltFuer(k, 'T1.brot', …) oder einer Hilfsfunktion davor, die es festlegt)
// verbindet beide. Wo Ereignis oder Satz erst beim Spielen feststehen, bleibt die Verknüpfung offen.
//   node werkzeuge/verknuepfe-saetze.mjs           schreibt inhalt/modell/stationssaetze.js neu
//   node werkzeuge/verknuepfe-saetze.mjs --pruefe  meldet, ob die Datei veraltet ist (für Tests)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { modell } from '../inhalt/modell/index.js';

const WURZEL = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const STATIONEN = path.join(WURZEL, 'js/stationen');
const ZIEL = path.join(WURZEL, 'inhalt/modell/stationssaetze.js');

// Der Text eines Aufrufs ab der öffnenden Klammer bis zur passenden schließenden.
function aufruf(text, start) {
  let tiefe = 0;
  for (let i = start; i < text.length; i++) {
    const c = text[i];
    if (c === "'" || c === '"' || c === '`') { const e = text.indexOf(c, i + 1); if (e < 0) break; i = e; continue; }
    if (c === '(' || c === '{' || c === '[') tiefe++;
    else if (c === ')' || c === '}' || c === ']') { tiefe--; if (tiefe === 0) return text.slice(start, i + 1); }
  }
  return text.slice(start);
}

function dateien(ordner) {
  return fs.readdirSync(ordner, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(ordner, d.name);
    if (d.isDirectory()) return dateien(p);
    return d.name.endsWith('.js') && !/saetze/.test(d.name) ? [p] : [];
  });
}

export function verknuepfe(m = modell) {
  const ereignisse = new Set(m.vorhaben.flatMap((v) => v.ereignisse.map((e) => e.id)));
  const je = {};
  for (const datei of dateien(STATIONEN)) {
    const text = fs.readFileSync(datei, 'utf8');
    const ort = path.relative(STATIONEN, datei).split(path.sep);
    const station = ort.length > 1 ? ort[0] : 'erstklasse';
    // Hilfsfunktionen: const zaehlt = … zaehltFuer(k, 'T1.landen' …
    const hilfen = [...text.matchAll(/const (\w+) = [^;\n]*?zaehltFuer\(k, '([^']+)'/g)].map((x) => ({ name: x[1], id: x[2], bei: x.index }));
    for (const x of text.matchAll(/\bfrage\(k, \{/g)) {
      const a = aufruf(text, x.index + 'frage'.length);
      const saetze = [...a.matchAll(/\bsatz: '([^']+)'/g)].map((y) => y[1]);
      const ids = [...a.matchAll(/zaehltFuer\(k, '([^']+)'/g)].map((y) => y[1]);
      for (const y of a.matchAll(/zaehlt: (\w+)\b/g)) {
        const h = hilfen.filter((h) => h.name === y[1] && h.bei < x.index).at(-1);
        if (h) ids.push(h.id);
      }
      for (const id of new Set(ids)) {
        if (!ereignisse.has(id)) continue;
        for (const s of saetze) (je[id] ??= new Set()).add(`${station}:${s}`);
      }
    }
  }
  return Object.fromEntries(Object.keys(je).sort().map((id) => [id, [...je[id]].sort()]));
}

export function datei(m = modell) {
  const v = verknuepfe(m);
  const zeilen = Object.entries(v).map(([id, l]) => `  '${id}': [${l.map((s) => `'${s}'`).join(', ')}],`);
  return `// Erzeugt von werkzeuge/verknuepfe-saetze.mjs, nicht von Hand ändern.
// Ereignis des Datenmodells → die Sätze, mit denen die Station dabei fragt (station:schluessel in
// js/stationen/<station>/saetze.js; „erstklasse“ steht in js/stationen/erstklasse-saetze.js).
// Es fehlen Ereignisse, deren Satz oder Ereignis erst beim Spielen feststeht.
export default {
${zeilen.join('\n')}
};
`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const neu = datei();
  if (process.argv.includes('--pruefe')) {
    const alt = fs.existsSync(ZIEL) ? fs.readFileSync(ZIEL, 'utf8') : '';
    if (alt !== neu) { console.error('inhalt/modell/stationssaetze.js ist veraltet: node werkzeuge/verknuepfe-saetze.mjs'); process.exit(1); }
    console.log('Stationssätze aktuell.');
  } else {
    fs.writeFileSync(ZIEL, neu);
    const v = verknuepfe(), alle = modell.vorhaben.flatMap((x) => x.ereignisse).length;
    console.log(`${Object.keys(v).length} von ${alle} Ereignissen mit Sätzen verknüpft.`);
  }
}

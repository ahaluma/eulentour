// Zeichnet das Datenmodell als Bilder (Mermaid) nach docs/modell-bilder.md:
//   das Abhängigkeitsnetz der Fähigkeiten je Bereich und den Zustandsbaum jedes Zustandsmodells.
//   node werkzeuge/zeichne-modell.mjs           schreibt die Datei neu
//   node werkzeuge/zeichne-modell.mjs --pruefe  meldet, ob die Datei veraltet ist (für Tests)
import fs from 'node:fs';
import { modell, alleVorstufen } from '../inhalt/modell/index.js';
import { BEREICHE } from '../inhalt/modell/perspektiven.js';
import zustandsmodelle from '../inhalt/modell/zustaende/index.js';
import { baum, pruefeBaum } from '../js/zustandsbaum.js';

const ZIEL = new URL('../docs/modell-bilder.md', import.meta.url);
const id = (x) => x.replace(/[^A-Za-z0-9]/g, '_');

// Nur die direkten Kanten, die nicht schon über einen anderen Weg folgen (transitive Reduktion).
export function direkteVorstufen(m, f) {
  return f.vorstufen.filter((v) => !f.vorstufen.some((u) => u !== v && alleVorstufen(m, u).has(v)));
}

export function netz(m, bereich) {
  const drin = m.faehigkeiten.filter((f) => m.familie[f.familie].bereich === bereich);
  const ids = new Set(drin.map((f) => f.id));
  const zeilen = ['```mermaid', 'flowchart LR'];
  const fremd = new Set();
  for (const f of drin) zeilen.push(`  ${id(f.id)}["${f.id}<br/>${f.name}"]`);
  for (const f of drin) for (const v of direkteVorstufen(m, f)) {
    if (!ids.has(v)) fremd.add(v);
    zeilen.push(`  ${id(v)} --> ${id(f.id)}`);
  }
  for (const v of fremd) zeilen.push(`  ${id(v)}["${v}<br/>${m.faehigkeit[v].name}"]:::fremd`);
  zeilen.push('  classDef fremd fill:#eee,stroke:#999,color:#555');
  zeilen.push('```');
  return zeilen.join('\n');
}

export function zustandsbild(m, zm) {
  // Alle Proben zusammen, damit jede Stellschraube einmal zu sehen ist.
  const knoten = new Set(), kanten = [];
  for (const p of zm.proben) {
    const b = baum(m, zm, zm.start(p), { schluessel: zm.bild });
    for (const k of b.knoten.keys()) knoten.add(k);
    kanten.push(...b.kanten);
  }
  const paare = new Map();
  for (const k of kanten) {
    const p = `${k.von}→${k.nach}`;
    (paare.get(p) ?? paare.set(p, { ...k, liste: [] }).get(p)).liste.push(k.ereignis.split('.').pop());
  }
  const zeilen = ['```mermaid', 'flowchart TD'];
  for (const k of knoten) zeilen.push(`  ${id(k)}(["${zm.bildNamen?.[k] ?? k}"])`);
  for (const p of paare.values()) zeilen.push(`  ${id(p.von)} -->|${[...new Set(p.liste)].sort().join(', ')}| ${id(p.nach)}`);
  zeilen.push('```');
  return zeilen.join('\n');
}

export function tabelle(m, zm) {
  const z = ['| Probe | Zustände ohne Zusammenführen | zusammengeführt | im Bild | längster Weg | Fragen auf einem Weg | Fähigkeiten |', '| --- | --- | --- | --- | --- | --- | --- |'];
  for (const p of zm.proben) {
    const b = baum(m, zm, zm.start(p)), r = pruefeBaum(m, zm, b), bild = baum(m, zm, zm.start(p), { schluessel: zm.bild });
    z.push(`| ${Object.entries(p).map(([k, w]) => `${k} ${w}`).join(', ')} | ${b.roh} | ${b.knoten.size} | ${bild.knoten.size} | ${r.tiefe} | höchstens ${r.fragen} | ${r.faehigkeiten.size} |`);
  }
  return z.join('\n');
}

// Eine Zeile je Vorhaben, über alle Proben.
export function uebersicht(m) {
  const z = ['| Vorhaben | Proben | Zustände ohne Zusammenführen (größte Probe) | zusammengeführt | im Bild | längster Weg | Fragen auf einem Weg | Fähigkeiten |', '| --- | --- | --- | --- | --- | --- | --- | --- |'];
  for (const zm of zustandsmodelle) {
    let roh = 0, knoten = 0, tiefe = 0, fragen = 0;
    const faeh = new Set(), bild = new Set();
    for (const p of zm.proben) {
      const b = baum(m, zm, zm.start(p)), r = pruefeBaum(m, zm, b);
      roh = Math.max(roh, b.roh); knoten = Math.max(knoten, b.knoten.size); tiefe = Math.max(tiefe, r.tiefe); fragen = Math.max(fragen, r.fragen);
      for (const f of r.faehigkeiten) faeh.add(f);
      for (const k of baum(m, zm, zm.start(p), { schluessel: zm.bild }).knoten.keys()) bild.add(k);
    }
    const v = m.vorhabenNach[zm.vorhaben];
    z.push(`| [${v.id} ${v.name}](#${`${v.id} ${v.name}`.toLowerCase().replace(/[^a-z0-9äöüß -]/g, '').replace(/ /g, '-')}) | ${zm.proben.length} | ${roh} | ${knoten} | ${bild.size} | ${tiefe} | höchstens ${fragen} | ${faeh.size} |`);
  }
  return z.join('\n');
}

// Welche Fähigkeiten sich in welcher Lage zeigen lassen (über alle Proben).
export function jeLage(m, zm) {
  const lagen = new Map();
  for (const p of zm.proben) for (const n of baum(m, zm, zm.start(p), { schluessel: zm.bild }).knoten.values()) {
    const s = lagen.get(n.schluessel) ?? lagen.set(n.schluessel, new Set()).get(n.schluessel);
    for (const q of n.fragen) s.add(m.frage[q].faehigkeit);
  }
  const z = [`| ${zm.vorhaben === 'PK' ? 'Lage' : 'Stelle'} | Fähigkeiten, die sich zeigen lassen |`, '| --- | --- |'];
  for (const [l, s] of lagen) if (s.size || zm.vorhaben === 'PK') z.push(`| ${zm.bildNamen?.[l] ?? l} | ${[...s].sort().join(', ') || '–'} |`);
  return z.join('\n');
}

export function erzeuge(m = modell) {
  const teile = [
    '# Bilder des Datenmodells',
    '',
    'Erzeugt von `node werkzeuge/zeichne-modell.mjs` aus `inhalt/modell/`. Nicht von Hand ändern. Beschreibung: [Datenmodell](datenmodell.md).',
    '',
    '## Abhängigkeitsnetz der Fähigkeiten',
    '',
    'Ein Pfeil führt von einer Vorstufe zu der Fähigkeit, die sie braucht. Gezeigt sind nur direkte Pfeile: Folgt eine Vorstufe schon über einen anderen Weg, fehlt ihr eigener Pfeil. Grau sind Vorstufen aus einem anderen Bereich.',
  ];
  for (const b of BEREICHE) teile.push('', `### ${b.name}`, '', netz(m, b.id));
  teile.push('', '## Zustandsbäume der Vorhaben', '', uebersicht(m), '',
    'Das Picknick hat ein eigenes Zustandsmodell; sein Bild zeigt Lagen (gleich oder nicht gleich viele auf den Tellern, Rest auf dem Tablett oder nicht). Die übrigen Vorhaben folgen einer festen Reihenfolge (`ablauf.js`); ihr Bild zeigt die Ereignisse, „weiter“ heißt übersprungen. Die Tabelle unter jedem Bild nennt, welche Fähigkeiten sich wo zeigen lassen.');
  for (const zm of zustandsmodelle) {
    const v = m.vorhabenNach[zm.vorhaben];
    teile.push('', `### ${v.id} ${v.name}`, '', zustandsbild(m, zm), '');
    if (zm.vorhaben === 'PK') teile.push('So bleibt der Baum klein: Die genauen Zahlen wachsen mit den Stellschrauben, die zusammengeführten Zustände nicht.', '', tabelle(m, zm), '');
    teile.push(jeLage(m, zm));
  }
  return teile.join('\n') + '\n';
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const text = erzeuge();
  if (process.argv.includes('--pruefe')) {
    const alt = fs.existsSync(ZIEL) ? fs.readFileSync(ZIEL, 'utf8') : '';
    if (alt !== text) { console.error('docs/modell-bilder.md ist veraltet: node werkzeuge/zeichne-modell.mjs'); process.exit(1); }
    console.log('✓ docs/modell-bilder.md ist aktuell.');
  } else {
    fs.writeFileSync(ZIEL, text);
    console.log('docs/modell-bilder.md geschrieben.');
  }
}

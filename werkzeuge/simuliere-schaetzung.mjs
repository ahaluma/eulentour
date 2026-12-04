// Prüft die Startwerte der mitlernenden Schätzung (js/schaetzung.js), bevor Kinder spielen: Simulierte Kinder mit
// bekanntem wahrem Stand beantworten Aufgaben, die Eule wählt wie im Spiel (Ziel: die Hälfte während der
// Einordnung, danach vier von fünf). Gemessen wird, wie weit die Schätzung nach n Antworten vom wahren Stand
// entfernt ist.
//   node werkzeuge/simuliere-schaetzung.mjs        Tabelle auf der Konsole
//   node werkzeuge/simuliere-schaetzung.mjs --md   schreibt zusätzlich docs/berichte/simulation-schaetzung.md
// Das Kind-Modell ist eine Annahme, keine Messung: Antworten folgen derselben Kurve wie die Schätzung, dazu
// Raten bei Karten (ein Drittel) und Ja/Nein (die Hälfte), Flüchtigkeit und eine Antwortzeit, die mit der
// Unsicherheit wächst. Die wahre Stärke weicht je Bereich bis zu einem Jahr vom Alter ab.
import { writeFileSync } from 'node:fs';
import { inhalt } from '../inhalt/index.js';
import { alleSchluessel, leererStand, teile } from '../js/lernstand.js';
import * as S from '../js/schaetzung.js';
import { ANNAHMEN, zufallsquelle } from './kindmodell.mjs';

const BEREICHE = ['zahl', 'muster', 'raum', 'groessen'];
const ANTWORTEN = [0, 3, 5, 10, 20, 40];
const LAEUFE = 40;
const VARIANTEN = [
  { name: 'K = 1 / (1 + 0,1 n)', kAbfall: 0.1 },
  { name: 'K = 1 / (1 + 0,2 n) (Startwert)', kAbfall: 0.2 },
  { name: 'K = 1 / (1 + 0,4 n)', kAbfall: 0.4 },
];
const KINDER = [
  { name: '3 Jahre', alter: 3, tempo: 4500 },
  { name: '4 Jahre', alter: 4, tempo: 3800 },
  { name: '5 Jahre', alter: 5, tempo: 3200 },
  { name: '6 Jahre', alter: 6, tempo: 2600 },
];

const kern = alleSchluessel(inhalt).filter((k) => inhalt.faehigkeit[teile(k).id].kern);
const formen = (key) => {
  const f = inhalt.faehigkeit[teile(key).id];
  return f.perspektiven.map((p) => inhalt.frage[`${f.id}·${p}`]?.antwort).filter(Boolean);
};
const normal = (z) => Math.sqrt(-2 * Math.log(z() || 1e-9)) * Math.cos(2 * Math.PI * z());

function lauf(kind, variante, seed, lernen) {
  const z = zufallsquelle(seed);
  const stand = leererStand('Sim', { alter: kind.alter });
  S.starteSchaetzung(stand, kind.alter, 0);
  const wahr = Object.fromEntries(BEREICHE.map((b) => [b, kind.alter + (z() * 2 - 1)]));
  const fehler = Object.fromEntries(ANTWORTEN.map((n) => [n, []]));
  for (const b of BEREICHE) {
    const keys = kern.filter((k) => inhalt.faehigkeit[teile(k).id].bereich === b);
    fehler[0].push(Math.abs(stand.schaetzung.bereiche[b].staerke - wahr[b]));
    for (let i = 1; i <= ANTWORTEN.at(-1); i += 1) {
      // Die Eule wählt die Aufgabe nahe am Ziel (wie js/weltwahl.js), bei Gleichstand zufällig.
      const zielP = S.ziel(inhalt, stand, keys[0]);
      const key = keys.map((k) => [Math.abs(S.erwartungFuer(inhalt, stand, k) - zielP) + z() * 0.02, k]).sort((x, y) => x[0] - y[0])[0][1];
      const form = formen(key)[Math.floor(z() * formen(key).length)] ?? 'A3';
      const p = S.erwartung(wahr[b], S.schwierigkeit(inhalt, key));
      const sicher = Math.min(p, 1 - ANNAHMEN.flüchtigkeit);
      const richtig = z() < sicher + (1 - sicher) * (ANNAHMEN.raten[form] ?? 0);
      const antwortart = form === 'H' ? 'ziehen' : form === 'JN' ? 'daumen' : 'karten';
      const ms = kind.tempo * (1 + 2 * (1 - p)) * Math.exp(0.3 * normal(z)) * (antwortart === 'ziehen' ? 1.5 : 1);
      S.rechneEin(inhalt, stand, { key, richtig, ms, antwortart, jetzt: 0, kAbfall: variante.kAbfall });
      if (lernen) wahr[b] += 0.01;
      if (fehler[i]) fehler[i].push(Math.abs(stand.schaetzung.bereiche[b].staerke - wahr[b]));
    }
  }
  return fehler;
}

function tabelle(lernen) {
  const zeilen = [];
  for (const v of VARIANTEN) {
    for (const kind of KINDER) {
      const summe = Object.fromEntries(ANTWORTEN.map((n) => [n, []]));
      for (let r = 0; r < LAEUFE; r += 1) {
        const f = lauf(kind, v, 1000 * r + kind.alter, lernen);
        for (const n of ANTWORTEN) summe[n].push(...f[n]);
      }
      const mittel = ANTWORTEN.map((n) => summe[n].reduce((a, x) => a + x, 0) / summe[n].length);
      const treffer = summe[10].filter((x) => x < 0.5).length / summe[10].length;
      zeilen.push({ variante: v.name, kind: kind.name, mittel, treffer });
    }
  }
  return zeilen;
}

const zahl = (x) => x.toFixed(2).replace('.', ',');
function alsMd(titel, zeilen) {
  const kopf = `| Schrittweite | Kind | ${ANTWORTEN.map((n) => (n ? `nach ${n}` : 'am Start')).join(' | ')} | auf ½ Jahr genau nach 10 |\n| --- | --- | ${ANTWORTEN.map(() => '---').join(' | ')} | --- |`;
  const rumpf = zeilen.map((z) => `| ${z.variante} | ${z.kind} | ${z.mittel.map(zahl).join(' | ')} | ${Math.round(z.treffer * 100)} % |`).join('\n');
  return `### ${titel}\n\nMittlere Abweichung der geschätzten von der wahren Stärke in Jahren, je Bereich, nach so vielen Antworten in diesem Bereich (${LAEUFE} Läufe je Kind).\n\n${kopf}\n${rumpf}\n`;
}

const fest = tabelle(false);
const wachsend = tabelle(true);
const text = `# Simulation der mitlernenden Schätzung\n\nErzeugt mit \`node werkzeuge/simuliere-schaetzung.mjs --md\`. Das Kind-Modell ist eine Annahme, keine Messung.\n\n${alsMd('Kind lernt nicht dazu', fest)}\n${alsMd('Kind lernt dazu (ein Hundertstel Jahr je Antwort)', wachsend)}`;
console.log(text);
if (process.argv.includes('--md')) writeFileSync(new URL('../docs/berichte/simulation-schaetzung.md', import.meta.url), text);

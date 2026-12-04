// Zeigt, was die Steuerung (js/steuerung.js, docs/steuerung.md) wählt: für Kinder verschiedenen Alters und
// Könnens ein paar Besuche hintereinander, mit Station, Vorhaben, Setup, Fragen und Formulierung.
// Achtung: Setup, Formulierung und Fragen am Weg laufen im Spiel noch nicht (docs/steuerung.md, „Was noch fehlt“).
// Es antwortet ein ausgedachtes Kind: richtig, wenn der Zahlenraum der Frage höchstens seine Zahl ist und die
// Fähigkeit höchstens ein halbes Jahr über seinem Alter liegt. Jede Antwort geht in den Wissensstand.
//
//   node werkzeuge/zeige-steuerung.mjs            alle Beispielkinder, je sechs Besuche (zwei am Tag)
//   node werkzeuge/zeige-steuerung.mjs 4 10 5     ein Kind: 4 Jahre, zählt bis 10, fünf Besuche
import { modell } from '../inhalt/modell/index.js';
import zustandsmodelle from '../inhalt/modell/zustaende/index.js';
import { situation, nachfolger } from '../js/zustandsbaum.js';
import { plane, waehleFrage, formuliere, merkeAnker, merkeWissen, wieSteht, merkePlan, waehleGelegenheit, ankerStand } from '../js/steuerung.js';

const zm = Object.fromEntries(zustandsmodelle.map((z) => [z.vorhaben, z]));

export function zufallAus(saat = 1) {
  let s = saat;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}

// Ein Besuch nach Plan: läuft das Zustandsmodell vom Start bis zum Ende. In jeder Situation fragt waehleFrage;
// kommt eine Frage, geht es mit dem Ereignis weiter, das sie stellt, sonst mit einem zufälligen.
// Gibt die Fragen an das Kind zurück, in der Reihenfolge des Besuchs.
export function besuch(m, plan, { zufall = Math.random } = {}) {
  const modellV = zm[plan.vorhaben];
  const v = m.vorhabenNach[plan.vorhaben];
  let z = modellV.start(plan.setup);
  const gefragt = [];
  for (let schritt = 0; z.teil !== 'ende' && schritt < 200; schritt++) {
    const nach = nachfolger(modellV, z);
    if (!nach.length) break;
    const q = waehleFrage(plan, situation(m, modellV, z), { gestellt: gefragt });
    const stellt = q && nach.filter((n) => v.ereignisse.find((e) => e.id === n.ereignis)?.fragen.includes(q));
    if (stellt?.length) {
      gefragt.push(q);
      z = stellt[Math.floor(zufall() * stellt.length)].zustand;
    } else z = nach[Math.floor(zufall() * nach.length)].zustand;
  }
  return gefragt;
}

// Das ausgedachte Kind (Zählen bis 20 heißt 20).
const kannAnker = (m, q, bis) => (m.faehigkeit[m.frage[q].faehigkeit].zahlenraum ?? 20) <= bis;
const kann = (m, q, { alter, bis }) => {
  const f = m.faehigkeit[m.frage[q].faehigkeit];
  return f.alter <= alter + 0.5 && (f.zahlenraum ?? 0) <= bis && (f.id !== 'Z21' || bis >= 20);
};

export function zeige({ alter, bis, besuche = 3, saat = 1, schreibe = console.log }) {
  const zufall = zufallAus(saat);
  let anker = {}, wissen = {}, gedaechtnis = {};
  schreibe(`\n## ${alter} Jahre, zählt bis ${bis}`);
  for (let i = 1; i <= besuche; i++) {
    const tag = `Tag ${Math.ceil(i / 2)}`; // zwei Besuche am Tag
    const g = waehleGelegenheit(modell, 'kreuzung-teich', { alter, anker }, { zufall });
    if (g) {
      const richtig = kannAnker(modell, g.frage, bis);
      anker = merkeAnker(modell, anker, g.frage, richtig);
      wissen = merkeWissen(modell, wissen, g.frage, richtig, tag);
      schreibe(`Am Weg: ${g.anzahl} ${g.gelegenheit}, „${g.satz}“ (${g.frage}) → ${richtig ? 'richtig' : 'falsch'}`);
    }
    const plan = plane(modell, { alter, anker, wissen }, { gedaechtnis, jetzt: i * 864e5, zufall });
    const setup = Object.entries(plan.setup).map(([k, w]) => `${k} ${w}`).join(', ');
    schreibe(`Besuch ${i}: ${plan.station} / ${plan.vorhaben} (${setup})`);
    for (const q of besuch(modell, plan, { zufall })) {
      const f = formuliere(modell, q, { gruppe: plan.gruppe, gast: plan.setup.gaeste > 0, zufall });
      const istAnker = plan.ankerfragen.includes(q);
      const richtig = istAnker ? kannAnker(modell, q, bis) : kann(modell, q, { alter, bis });
      if (istAnker) anker = merkeAnker(modell, anker, q, richtig);
      wissen = merkeWissen(modell, wissen, q, richtig, tag);
      const zusatz = ` → ${istAnker ? 'Anker ' : ''}${richtig ? 'richtig' : 'falsch'}`;
      schreibe(`  ${q.padEnd(18)} ${f.fragt}: „${f.satz}“${zusatz}`);
    }
    gedaechtnis = merkePlan(modell, i % 2 ? gedaechtnis : { ...gedaechtnis, heute: [] }, plan, i * 864e5);
    if (i % 2 === 0) gedaechtnis.heute = [];
  }
  const stand = ankerStand(modell, anker);
  schreibe(`Ankerprobe: ${modell.anker.map((l) => `${l.id} kann bis ${l.stufen[stand[l.id].unten] ?? '–'}`).join(', ')}`);
  const je = {};
  for (const f of Object.keys(wissen)) (je[wieSteht(wissen, f)] ??= []).push(f);
  schreibe(`Wissensstand: ${Object.entries(je).map(([k, l]) => `${k} ${l.join(' ')}`).join(' · ')}`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [alter, bis, besuche] = process.argv.slice(2).map(Number);
  console.log('Hinweis: Setup, Formulierung und Fragen am Weg wählt hier die Steuerung (plane). Das Spiel ruft diese Teile noch nicht auf;');
  console.log('es wählt die Schritte des Kindes über js/weltwahl.js. Siehe docs/steuerung.md, „Was noch fehlt“.');
  if (alter) zeige({ alter, bis: bis || 5, besuche: besuche || 6 });
  else for (const [a, b] of [[3, 3], [4, 5], [5, 10], [6, 20]]) zeige({ alter: a, bis: b, besuche: 6 });
}

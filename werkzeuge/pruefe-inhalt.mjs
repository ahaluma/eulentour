// Prüft, ob die Inhalte in sich stimmen. Läuft vor jedem Pull Request.
//   node werkzeuge/pruefe-inhalt.mjs
import { inhalt as standardInhalt } from '../inhalt/index.js';
import { alleSchluessel, vorstufen, teile } from '../js/lernstand.js';

const PERSPEKTIVEN = ['Ma', 'Er', 'Vo', 'Pr', 'An'];
const ANTWORTEN = ['H', 'A3', 'A2', 'JN'];
const BEREICHE = ['zahl', 'muster', 'raum', 'groessen'];
const ARTEN = ['konzept', 'ablauf', 'blick'];

export function pruefe(inhalt) {
  const fehler = [];
  const melde = (text) => fehler.push(text);

  // Fähigkeiten
  const ids = new Set();
  for (const f of inhalt.faehigkeiten) {
    if (ids.has(f.id)) melde(`Fähigkeit ${f.id} gibt es doppelt.`);
    ids.add(f.id);
    if (!BEREICHE.includes(f.bereich)) melde(`${f.id}: unbekannter Bereich ${f.bereich}.`);
    if (!ARTEN.includes(f.art)) melde(`${f.id}: unbekannte Art ${f.art}.`);
    if (!(f.stufe >= 1 && f.stufe <= 5)) melde(`${f.id}: Stufe muss 1 bis 5 sein.`);
    for (const p of f.perspektiven) if (!PERSPEKTIVEN.includes(p)) melde(`${f.id}: unbekannte Perspektive ${p}.`);
    if (typeof f.alter !== 'number') {
      for (const r of f.zahlenraeume) if (typeof f.alter?.[r] !== 'number') melde(`${f.id}: Alter für Zahlenraum ${r} fehlt.`);
    }
    // Kann die Fähigkeit überhaupt gemeistert werden? (E10, E25)
    if (f.art === 'konzept') {
      if (f.perspektiven.length < 3) melde(`${f.id}: braucht mindestens drei Perspektiven.`);
      if (!f.perspektiven.includes('Vo') && !f.perspektiven.includes('An')) melde(`${f.id}: braucht Vorhersagen oder Anwenden.`);
    } else if (f.perspektiven.length < 2) {
      melde(`${f.id}: braucht mindestens zwei Perspektiven.`);
    }
  }

  // Vorstufen: vorhanden und ohne Kreis
  let schluessel = [];
  try {
    schluessel = alleSchluessel(inhalt);
    for (const k of schluessel) {
      for (const v of vorstufen(inhalt, k)) {
        const { id, raum } = teile(v);
        const g = inhalt.faehigkeit[id];
        if (!g) melde(`${k}: Vorstufe ${v} gibt es nicht.`);
        else if (raum ? !g.zahlenraeume.includes(raum) : g.zahlenraeume.length) melde(`${k}: Vorstufe ${v} hat keinen passenden Zahlenraum.`);
      }
    }
    const zustand = new Map();
    const besuche = (k, weg) => {
      if (zustand.get(k) === 'fertig') return;
      if (zustand.get(k) === 'offen') return melde(`Kreis in den Vorstufen: ${[...weg, k].join(' → ')}`);
      zustand.set(k, 'offen');
      for (const v of vorstufen(inhalt, k)) if (inhalt.faehigkeit[teile(v).id]) besuche(v, [...weg, k]);
      zustand.set(k, 'fertig');
    };
    for (const k of schluessel) besuche(k, []);
  } catch (e) {
    melde(e.message);
  }

  // Fragen
  const fragen = new Set();
  for (const q of inhalt.fragen) {
    const name = `${q.faehigkeit}·${q.perspektive}`;
    if (fragen.has(name)) melde(`Frage ${name} gibt es doppelt.`);
    fragen.add(name);
    const f = inhalt.faehigkeit[q.faehigkeit];
    if (!f) melde(`Frage ${name}: Fähigkeit gibt es nicht.`);
    else if (!f.perspektiven.includes(q.perspektive)) melde(`Frage ${name}: Perspektive steht nicht bei der Fähigkeit.`);
    if (!ANTWORTEN.includes(q.antwort)) melde(`Frage ${name}: unbekannte Antwortform ${q.antwort}.`);
    if ((q.perspektive === 'Pr') !== (q.antwort === 'JN')) melde(`Frage ${name}: Ja/Nein gehört genau zu Prüfen (E11).`);
    if (q.perspektive === 'Ma' && q.antwort !== 'H') melde(`Frage ${name}: Machen ist eine Handlung.`);
    if (!q.satz) melde(`Frage ${name}: Satz fehlt.`);
  }
  for (const f of inhalt.faehigkeiten) {
    for (const p of f.perspektiven) if (!fragen.has(`${f.id}·${p}`)) melde(`${f.id}·${p}: Frage fehlt.`);
  }

  // Orte
  const orteJeFrage = new Map();
  const orteJeFaehigkeit = new Map();
  const handlungen = new Set();
  for (const o of inhalt.orte) {
    if (!o.eltern?.satz || !o.eltern?.vorschlag) melde(`Ort ${o.id}: Satz oder Vorschlag für Eltern fehlt (E21).`);
    for (const h of o.handlungen) {
      if (handlungen.has(h.id)) melde(`Handlung ${h.id} gibt es doppelt.`);
      handlungen.add(h.id);
      for (const fk of h.fragen) {
        if (!fragen.has(fk)) melde(`Ort ${o.id}, ${h.id}: Frage ${fk} gibt es nicht.`);
        if (!orteJeFrage.has(fk)) orteJeFrage.set(fk, new Set());
        orteJeFrage.get(fk).add(o.id);
        const id = fk.split('·')[0];
        if (!orteJeFaehigkeit.has(id)) orteJeFaehigkeit.set(id, new Set());
        orteJeFaehigkeit.get(id).add(o.id);
      }
    }
  }
  for (const name of fragen) if (!orteJeFrage.has(name)) melde(`Frage ${name} hat keinen Ort (Konzept 16).`);
  for (const f of inhalt.faehigkeiten) {
    const anzahl = orteJeFaehigkeit.get(f.id)?.size ?? 0;
    if (f.bereich === 'zahl' && anzahl < 2) melde(`${f.id}: Kernkonzept braucht mindestens zwei Orte (E20), hat ${anzahl}.`);
  }

  // Wörter
  for (const w of inhalt.woerter) if (!inhalt.faehigkeit[w.zuerstIn]) melde(`Wortliste: Fähigkeit ${w.zuerstIn} gibt es nicht.`);

  return {
    fehler,
    zahlen: {
      faehigkeiten: inhalt.faehigkeiten.length,
      lernschritte: schluessel.length,
      fragen: inhalt.fragen.length,
      orte: inhalt.orte.length,
      handlungen: handlungen.size,
    },
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { fehler, zahlen } = pruefe(standardInhalt);
  console.log(`${zahlen.faehigkeiten} Fähigkeiten, ${zahlen.lernschritte} Lernschritte, ${zahlen.fragen} Fragen, ${zahlen.orte} Orte, ${zahlen.handlungen} Handlungen.`);
  if (fehler.length) {
    for (const f of fehler) console.error(`✗ ${f}`);
    console.error(`${fehler.length} Fehler.`);
    process.exit(1);
  }
  console.log('✓ Inhalte stimmen.');
}

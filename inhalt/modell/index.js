// Das Datenmodell der Eulentour (docs/modell.md, docs/datenmodell.md).
// Sammelt die Daten, baut Nachschlagetabellen und prüft, ob alles zusammenpasst.
// Das Spiel liest dieses Modell noch nicht; es läuft weiter über inhalt/index.js (siehe docs/datenmodell.md).
//
// Die Laufzeit-Begriffe des Modells, für den späteren Umbau:
//   Zustand    wie die Welt gerade ist: Station, Werte der Stellschrauben, wer da ist, was wo liegt
//   Situation  was aus einem Zustand sichtbar und möglich ist, also auch welche Fragen jetzt gehen
//   Ereignis   was den Zustand ändert. Arten siehe EREIGNIS_ARTEN. Eine Frage und eine Antwort sind
//              Ereignisse wie jedes andere, egal wer fragt oder antwortet.
import faehigkeiten from './faehigkeiten.js';
import familien from './familien.js';
import fragen from './fragen.js';
import perspektiven, { ALTERSGRUPPEN, BEREICHE } from './perspektiven.js';
import stationen, { QUERWEGE, UEBERALL } from './stationen.js';
import vorhaben from './vorhaben.js';
import gedaechtnis from './gedaechtnis.js';
import anker from './anker.js';
import gelegenheiten from './gelegenheiten.js';

export const EREIGNIS_ARTEN = ['handlung', 'frage', 'antwort'];
export const WER = ['eule', 'gast', 'kind', 'nebenfigur'];
const ANTWORTEN = ['H', 'A3', 'A2', 'JN'];
const ARTEN = ['konzept', 'ablauf', 'blick'];
const WOZU = ['richtung', 'glaubwuerdig', 'muster', 'abwechslung'];

const nachId = (liste) => Object.fromEntries(liste.map((x) => [x.id, x]));

export function baueModell(daten) {
  const m = { ...daten };
  m.faehigkeit = nachId(daten.faehigkeiten);
  m.familie = nachId(daten.familien);
  m.frage = nachId(daten.fragen);
  m.perspektive = nachId(daten.perspektiven);
  m.station = nachId(daten.stationen);
  m.vorhabenNach = nachId(daten.vorhaben);
  m.ankerNach = nachId(daten.anker);
  m.gelegenheit = nachId(daten.gelegenheiten);
  m.gedaechtnisNach = nachId(daten.gedaechtnis);
  // Fähigkeit → ihre Fragen; Familie → ihre Fähigkeiten; bisheriger Lernschritt → neue Fähigkeiten
  m.fragenJe = {};
  for (const q of daten.fragen) (m.fragenJe[q.faehigkeit] ??= []).push(q.id);
  m.mitglieder = {};
  for (const f of daten.faehigkeiten) (m.mitglieder[f.familie] ??= []).push(f.id);
  m.ausFrueher = {};
  for (const f of daten.faehigkeiten) (m.ausFrueher[f.frueher] ??= []).push(f.id);
  // Frage → Ereignisse, in denen sie vorkommen kann (die Situation erlaubt sie)
  m.ereignisseJe = {};
  for (const v of daten.vorhaben) for (const e of v.ereignisse) for (const q of e.fragen) (m.ereignisseJe[q] ??= []).push(e.id);
  return m;
}

// Wie eine Frage für eine Altersgruppe klingt: die Liste gleich schwerer Formulierungen.
// Fehlt die Gruppe, gilt ihr Ersatz (klein → mittel, gross → mittel, schule → gross → mittel).
export function formulierungen(frage, gruppe = 'mittel') {
  const ersatz = Object.fromEntries(ALTERSGRUPPEN.map((g) => [g.id, g.ersatz]));
  for (let g = gruppe; g; g = ersatz[g]) if (frage.formulierungen[g]?.length) return frage.formulierungen[g];
  return frage.formulierungen.mittel;
}

// Alle Fähigkeiten, die eine Fähigkeit voraussetzt, auch über mehrere Stufen.
export function alleVorstufen(m, id, gesehen = new Set()) {
  for (const v of m.faehigkeit[id]?.vorstufen ?? []) if (!gesehen.has(v)) { gesehen.add(v); alleVorstufen(m, v, gesehen); }
  return gesehen;
}

// Prüft das Modell. Gibt { fehler, hinweise } zurück: Fehler brechen es, Hinweise sind Lücken im Inhalt.
export function pruefeModell(m) {
  const fehler = [];
  const hinweise = [];
  const doppelt = (liste, was) => {
    const ids = new Set();
    for (const x of liste) { if (ids.has(x.id)) fehler.push(`${was} ${x.id} gibt es doppelt.`); ids.add(x.id); }
  };
  doppelt(m.faehigkeiten, 'Fähigkeit'); doppelt(m.familien, 'Familie'); doppelt(m.fragen, 'Frage');
  doppelt(m.stationen, 'Station'); doppelt(m.vorhaben, 'Vorhaben'); doppelt(m.anker, 'Ankerleiter');
  doppelt(m.gelegenheiten, 'Gelegenheit'); doppelt(m.gedaechtnis, 'Gedächtnis-Eintrag');

  const bereiche = new Set(BEREICHE.map((b) => b.id));
  for (const fa of m.familien) if (!bereiche.has(fa.bereich)) fehler.push(`Familie ${fa.id}: unbekannter Bereich ${fa.bereich}.`);

  // Fähigkeiten
  for (const f of m.faehigkeiten) {
    if (!m.familie[f.familie]) fehler.push(`${f.id}: unbekannte Familie ${f.familie}.`);
    if (!ARTEN.includes(f.art)) fehler.push(`${f.id}: unbekannte Art ${f.art}.`);
    if (typeof f.alter !== 'number') fehler.push(`${f.id}: Startalter fehlt.`);
    for (const p of f.perspektiven) if (!m.perspektive[p]) fehler.push(`${f.id}: unbekannte Perspektive ${p}.`);
    for (const v of f.vorstufen) if (!m.faehigkeit[v]) fehler.push(`${f.id}: unbekannte Vorstufe ${v}.`);
    if (alleVorstufen(m, f.id).has(f.id)) fehler.push(`${f.id}: hängt im Kreis von sich selbst ab.`);
    for (const p of f.perspektiven) if (!m.frage[`${f.id}·${p}`]) fehler.push(`${f.id}: Frage für ${p} fehlt.`);
    // Kann sie gemeistert werden? (wie im bisherigen Lernmodell)
    if (f.art === 'konzept') {
      if (f.perspektiven.length < 3) fehler.push(`${f.id}: braucht mindestens drei Perspektiven.`);
      if (!f.perspektiven.includes('Vo') && !f.perspektiven.includes('An')) fehler.push(`${f.id}: braucht Vorhersagen oder Anwenden.`);
    } else if (f.perspektiven.length < 2) fehler.push(`${f.id}: braucht mindestens zwei Perspektiven.`);
    if (!(m.fragenJe[f.id] ?? []).some((q) => m.ereignisseJe[q])) hinweise.push(`${f.id} (${f.name}): kommt in keinem Ereignis vor.`);
  }
  for (const fa of m.familien) if (!m.mitglieder[fa.id]) fehler.push(`Familie ${fa.id} hat keine Fähigkeit.`);

  // Fragen: genau eine Fähigkeit, eine Perspektive, Formulierungen je Altersgruppe
  const gruppen = new Set(ALTERSGRUPPEN.map((g) => g.id));
  for (const q of m.fragen) {
    const f = m.faehigkeit[q.faehigkeit];
    if (!f) { fehler.push(`Frage ${q.id}: unbekannte Fähigkeit ${q.faehigkeit}.`); continue; }
    if (q.id !== `${q.faehigkeit}·${q.perspektive}`) fehler.push(`Frage ${q.id}: ID muss „Fähigkeit·Perspektive“ sein.`);
    if (!f.perspektiven.includes(q.perspektive)) fehler.push(`Frage ${q.id}: ${q.faehigkeit} hat keine Perspektive ${q.perspektive}.`);
    if (!ANTWORTEN.includes(q.antwort)) fehler.push(`Frage ${q.id}: unbekannte Antwortform ${q.antwort}.`);
    if (!q.formulierungen?.mittel?.length) fehler.push(`Frage ${q.id}: Formulierung für „mittel“ fehlt.`);
    for (const g of Object.keys(q.formulierungen ?? {})) {
      if (!gruppen.has(g)) fehler.push(`Frage ${q.id}: unbekannte Altersgruppe ${g}.`);
      else if (!q.formulierungen[g].length) fehler.push(`Frage ${q.id}: leere Liste für ${g}.`);
    }
  }

  // Stationen, Setups, Stellschrauben
  const imSetup = new Set();
  for (const s of m.stationen) {
    if (!(s.begrenzen?.fragen >= 1)) fehler.push(`Station ${s.id}: begrenzen.fragen fehlt.`);
    const schrauben = new Set();
    for (const st of s.setup?.stellschrauben ?? []) {
      if (schrauben.has(st.id)) fehler.push(`Station ${s.id}: Stellschraube ${st.id} doppelt.`);
      schrauben.add(st.id);
      const hatBereich = Array.isArray(st.werte) ? st.werte.length > 0 : (typeof st.von === 'number' && typeof st.bis === 'number' && st.von <= st.bis);
      if (!hatBereich) fehler.push(`Station ${s.id}: Stellschraube ${st.id} braucht werte oder von ≤ bis.`);
    }
    const schraube = Object.fromEntries((s.setup?.stellschrauben ?? []).map((st) => [st.id, st]));
    for (const vid of s.setup?.vorhaben ?? []) {
      const v = m.vorhabenNach[vid];
      if (!v) { fehler.push(`Station ${s.id}: unbekanntes Vorhaben ${vid}.`); continue; }
      imSetup.add(vid);
      if (v.station !== s.id) fehler.push(`Vorhaben ${vid}: gehört zu ${v.station}, steht aber im Setup von ${s.id}.`);
      for (const r of v.zahlenraeume ?? []) if (!schraube.zahlenraum?.werte.includes(r)) fehler.push(`Vorhaben ${vid}: Zahlenraum ${r} liegt außerhalb des Setups von ${s.id}.`);
      if (v.gaeste && schraube.gaeste && (v.gaeste[0] < schraube.gaeste.von || v.gaeste[1] > schraube.gaeste.bis)) fehler.push(`Vorhaben ${vid}: Gäste ${v.gaeste} liegen außerhalb des Setups von ${s.id}.`);
    }
  }
  for (const q of m.querwege ?? []) for (const k of [q.von, q.nach, q.ueber]) if (!m.station[k]) fehler.push(`Querweg: unbekannte Station ${k}.`);

  // Vorhaben und Ereignisse; Zusammenführen: eine Folgefrage führt an den festen Punkt zurück
  for (const v of m.vorhaben) {
    if (v.ueberall ? !m.ueberall?.includes(v.id) : !imSetup.has(v.id)) fehler.push(`Vorhaben ${v.id}: steht in keinem Setup.`);
    const ids = new Set(v.ereignisse.map((e) => e.id));
    for (const e of v.ereignisse) {
      if (!e.id.startsWith(`${v.id}.`)) fehler.push(`Ereignis ${e.id}: muss mit „${v.id}.“ beginnen.`);
      for (const q of e.fragen) if (!m.frage[q]) fehler.push(`Ereignis ${e.id}: unbekannte Frage ${q}.`);
      if (e.folge) {
        const f = v.ereignisse.find((x) => x.id === e.folge);
        if (!f) fehler.push(`Ereignis ${e.id}: Folge ${e.folge} fehlt.`);
        else if (!f.nurFolge) fehler.push(`Ereignis ${e.id}: Folge ${e.folge} muss nurFolge tragen.`);
        else if (f.folge) fehler.push(`Ereignis ${f.id}: eine Folgefrage hat keine eigene Folge (Zusammenführen).`);
      }
    }
    for (const r of v.reihenfolgen ?? []) for (const id of r) if (!ids.has(id)) fehler.push(`Vorhaben ${v.id}: Reihenfolge nennt unbekanntes Ereignis ${id}.`);
    for (const z of v.zwilling ?? []) if (!m.vorhabenNach[z]) hinweise.push(`Vorhaben ${v.id}: Zwilling ${z} gibt es im neuen Modell nicht (altes Vorhaben).`);
  }

  // Gedächtnis: wenige, bewusst gewählte Dinge, jedes mit einer Regel zum Vergessen
  for (const g of m.gedaechtnis) {
    if (!WOZU.includes(g.wozu)) fehler.push(`Gedächtnis ${g.id}: unbekanntes wozu ${g.wozu}.`);
    const v = g.vergessen;
    if (!(v === 'nie' || v?.behalten >= 1 || v?.tage >= 1)) fehler.push(`Gedächtnis ${g.id}: Regel zum Vergessen fehlt.`);
  }

  // Ankerleitern: jede Stufe eine Fähigkeit mit Frage, von leicht nach schwer
  for (const a of m.anker) {
    if (a.stufen.length < 2) fehler.push(`Anker ${a.id}: braucht mindestens zwei Stufen.`);
    a.stufen.forEach((id, i) => {
      const f = m.faehigkeit[id];
      if (!f) { fehler.push(`Anker ${a.id}: unbekannte Fähigkeit ${id}.`); return; }
      const q = m.frage[a.frage?.[id]];
      if (!q || q.faehigkeit !== id) fehler.push(`Anker ${a.id}: Stufe ${id} braucht eine eigene Frage.`);
      if (i > 0 && f.alter < m.faehigkeit[a.stufen[i - 1]]?.alter) fehler.push(`Anker ${a.id}: ${id} ist leichter als die Stufe davor.`);
    });
  }

  // Gelegenheiten am Weg: höchstens eine Frage, prüfen nur Ankerleitern
  for (const g of m.gelegenheiten) {
    if (g.hoechstens !== 1) fehler.push(`Gelegenheit ${g.id}: höchstens eine Frage.`);
    for (const a of g.anker) if (!m.ankerNach[a]) fehler.push(`Gelegenheit ${g.id}: unbekannte Ankerleiter ${a}.`);
    if (!(g.anzahl?.von >= 1 && g.anzahl.von <= g.anzahl.bis)) fehler.push(`Gelegenheit ${g.id}: anzahl braucht von ≤ bis.`);
    for (const w of g.wo) for (const k of w.split('-')) if (!m.station[k]) fehler.push(`Gelegenheit ${g.id}: unbekannter Weg ${w}.`);
  }
  return { fehler, hinweise };
}

export const modell = baueModell({
  faehigkeiten, familien, fragen, perspektiven, stationen, vorhaben, gedaechtnis, anker, gelegenheiten,
  querwege: QUERWEGE, ueberall: UEBERALL,
});

export default modell;

// Auswahl: Welche Frage kommt als Nächstes? Liest Inhalt und Lernstand und
// schreibt nichts (docs/bauplan.md, Abschnitt 6).
import { RANG, schluessel, istOffen, istSicher, ruht } from './lernstand.js';

export const QUOTE_FENSTER = 10;
export const QUOTE_HOCH = 0.9;
export const QUOTE_NIEDRIG = 0.7;
const WIEDERHOLUNG_ABSTAND = 5; // höchstens eine Wiederholung pro fünf Fragen

// Erfolgsquote über die letzten gewerteten Antworten (Konzept 21, E12).
export function erfolgsquote(verlauf) {
  const gewertet = verlauf.filter((v) => v.gewertet !== false).slice(-QUOTE_FENSTER);
  if (gewertet.length < 5) return null;
  return gewertet.filter((v) => v.richtig).length / gewertet.length;
}

// Schritt 1: alle Fragen, die in diesem Ort jetzt sinnvoll sind.
export function kandidaten(inhalt, stand, ort, { sitzung, jetzt }) {
  const gefunden = new Map();
  for (const h of ort.handlungen) {
    for (const fk of h.fragen) {
      const [id, perspektive] = fk.split('·');
      const f = inhalt.faehigkeit[id];
      const raeume = f.zahlenraeume.length ? f.zahlenraeume : [null];
      for (const raum of raeume) {
        const key = schluessel(id, raum);
        const art = artDerFrage(inhalt, stand, f, key, perspektive, { sitzung, jetzt });
        if (!art) continue;
        const name = `${key}·${perspektive}`;
        if (!gefunden.has(name)) {
          gefunden.set(name, { key, faehigkeit: id, raum, perspektive, art, stufe: f.stufe, handlungen: [] });
        }
        gefunden.get(name).handlungen.push(h.id);
      }
    }
  }
  // Reihenfolge der Perspektiven (E9): Pro Lernschritt bleiben nur die Fragen
  // mit dem niedrigsten Rang, der in diesem Ort gerade möglich ist.
  const liste = [...gefunden.values()];
  const kleinsterRang = new Map();
  for (const k of liste) {
    if (k.art !== 'neu') continue;
    const r = RANG[k.perspektive];
    if (!kleinsterRang.has(k.key) || r < kleinsterRang.get(k.key)) kleinsterRang.set(k.key, r);
  }
  return liste.filter((k) => k.art !== 'neu' || RANG[k.perspektive] === kleinsterRang.get(k.key));
}

function artDerFrage(inhalt, stand, f, key, perspektive, { sitzung, jetzt }) {
  const e = stand.stand[key];
  if (e?.gemeistert) {
    const faellig = e.wiederholung?.faellig;
    return faellig != null && faellig <= jetzt ? 'wiederholung' : null;
  }
  if (!istOffen(inhalt, stand, key)) return null;
  if (istSicher(inhalt, stand, key, perspektive)) return null;
  if (ruht(inhalt, stand, key, perspektive, sitzung)) return null;
  // Anwenden erst, wenn eine andere Perspektive sicher ist (E26).
  if (perspektive === 'An') {
    const andere = f.perspektiven.filter((p) => p !== 'An');
    if (!andere.some((p) => istSicher(inhalt, stand, key, p))) return null;
  }
  return 'neu';
}

// Schritte 2 bis 4: gewichten, nachregeln, Handlung wählen.
// ctx: { sitzung, jetzt, verlauf, handlung, zufall }
export function waehle(inhalt, stand, ort, ctx) {
  const { verlauf = [], handlung = null, zufall = Math.random } = ctx;
  let alle = kandidaten(inhalt, stand, ort, ctx);
  if (!alle.length) return null;

  // Nicht dreimal hintereinander dieselbe Fähigkeit.
  const letzte = verlauf.slice(-2);
  if (letzte.length === 2 && letzte[0].faehigkeit === letzte[1].faehigkeit) {
    const ohne = alle.filter((k) => k.faehigkeit !== letzte[0].faehigkeit);
    if (ohne.length) alle = ohne;
  }

  const wiederholungen = alle.filter((k) => k.art === 'wiederholung');
  const neue = alle.filter((k) => k.art === 'neu');
  const kuerzlichWiederholt = verlauf.slice(-(WIEDERHOLUNG_ABSTAND - 1)).some((v) => v.art === 'wiederholung');

  let auswahl;
  if (wiederholungen.length && (!kuerzlichWiederholt || !neue.length)) {
    auswahl = bester(wiederholungen, (k) => [k.stufe, zufall()]);
  } else if (neue.length) {
    const quote = erfolgsquote(verlauf);
    const gleicheHandlung = (k) => (handlung && k.handlungen.includes(handlung) ? 0 : 1);
    if (quote !== null && quote > QUOTE_HOCH) {
      auswahl = bester(neue, (k) => [-k.stufe, gleicheHandlung(k), zufall()]);
    } else if (quote !== null && quote < QUOTE_NIEDRIG) {
      auswahl = bester(neue, (k) => [RANG[k.perspektive], k.stufe, gleicheHandlung(k), zufall()]);
    } else {
      auswahl = bester(neue, (k) => [k.stufe, gleicheHandlung(k), zufall()]);
    }
  } else {
    return null;
  }

  const naechsteHandlung = handlung && auswahl.handlungen.includes(handlung) ? handlung : auswahl.handlungen[0];
  return { ...auswahl, handlung: naechsteHandlung };
}

function bester(liste, schluesselVon) {
  let best = null;
  let bestWert = null;
  for (const k of liste) {
    const wert = schluesselVon(k);
    if (best === null || vergleiche(wert, bestWert) < 0) {
      best = k;
      bestWert = wert;
    }
  }
  return best;
}

function vergleiche(a, b) {
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1;
  }
  return 0;
}

// Der Ort, zu dem die Eule auf der Karte fliegt: dort gibt es am meisten zu tun.
export function vorschlag(inhalt, stand, ctx) {
  let best = null;
  let bestWert = 0;
  for (const ort of inhalt.orte) {
    const k = kandidaten(inhalt, stand, ort, ctx);
    const wert = k.filter((x) => x.art === 'neu').length * 10 + k.length;
    if (wert > bestWert) {
      best = ort.id;
      bestWert = wert;
    }
  }
  return best;
}

// Auswahl: Welche Frage kommt als Nächstes? Liest Inhalt und Lernstand und
// schreibt nichts (docs/bauplan.md, Abschnitt 6).
import { RANG, schluessel, istOffen, istSicher, ruht, brauchtVormachen } from './lernstand.js';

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
    if (faellig == null || faellig > jetzt) return null;
    return e.angenommen ? 'nachpruefung' : 'wiederholung';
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

// Schnellprobe (E28): offene Fähigkeiten, bei denen das Kind noch keinen Fehler
// gemacht hat, in ihrer schwersten Form, die dieser Ort bietet.
export function proben(inhalt, stand, ort) {
  const gefunden = new Map();
  for (const h of ort.handlungen) {
    for (const fk of h.fragen) {
      const [id, perspektive] = fk.split('·');
      const f = inhalt.faehigkeit[id];
      // Abläufe und Blick-Fähigkeiten haben kein Vorhersagen oder Anwenden;
      // bei ihnen ist Machen oder Erkennen die Probe.
      const schwer = f.art === 'konzept' ? ['Vo', 'An'] : ['Ma', 'Er'];
      if (!schwer.includes(perspektive)) continue;
      // Manche Fragen sind als erste Begegnung zu schwer ("probe": false): Sie kommen erst im normalen Ablauf.
      if (inhalt.frage[fk]?.probe === false) continue;
      for (const raum of f.zahlenraeume.length ? f.zahlenraeume : [null]) {
        const key = schluessel(id, raum);
        if (!istOffen(inhalt, stand, key) || hatFehler(stand, key)) continue;
        const alt = gefunden.get(key);
        if (alt && RANG[alt.perspektive] >= RANG[perspektive]) {
          if (alt.perspektive === perspektive) alt.handlungen.push(h.id);
          continue;
        }
        gefunden.set(key, { key, faehigkeit: id, raum, perspektive, art: 'probe', stufe: f.stufe, handlungen: [h.id] });
      }
    }
  }
  return [...gefunden.values()];
}

function hatFehler(stand, key) {
  return Object.values(stand.stand[key]?.perspektiven ?? {}).some((liste) => liste.some((a) => !a.r));
}

// Schritte 2 bis 4: gewichten, nachregeln, Handlung wählen.
// ctx: { sitzung, jetzt, verlauf, handlung, zufall }
export function waehle(inhalt, stand, ort, ctx) {
  const { verlauf = [], handlung = null, zufall = Math.random } = ctx;
  let alle = kandidaten(inhalt, stand, ort, ctx);
  const quote = erfolgsquote(verlauf);

  // Läuft es sehr gut, darf das Kind zeigen, was es schon kann.
  if (quote !== null && quote > QUOTE_HOCH) {
    const p = proben(inhalt, stand, ort);
    if (p.length) {
      const probe = bester(p, (k) => [-k.stufe, zufall()]);
      return { ...probe, handlung: handlung && probe.handlungen.includes(handlung) ? handlung : probe.handlungen[0] };
    }
  }
  if (!alle.length) return null;

  // Nicht dreimal hintereinander dieselbe Fähigkeit.
  const letzte = verlauf.slice(-2);
  if (letzte.length === 2 && letzte[0].faehigkeit === letzte[1].faehigkeit) {
    const ohne = alle.filter((k) => k.faehigkeit !== letzte[0].faehigkeit);
    if (ohne.length) alle = ohne;
  }

  const wiederholungen = alle.filter((k) => k.art === 'wiederholung');
  const nachpruefungen = alle.filter((k) => k.art === 'nachpruefung');
  const neue = alle.filter((k) => k.art === 'neu');
  const kuerzlichWiederholt = verlauf.slice(-(WIEDERHOLUNG_ABSTAND - 1)).some((v) => v.art === 'wiederholung');
  const kuerzlichGeprueft = verlauf.at(-1)?.art === 'nachpruefung';

  let auswahl;
  if (wiederholungen.length && (!kuerzlichWiederholt || (!neue.length && !nachpruefungen.length))) {
    auswahl = bester(wiederholungen, (k) => [k.stufe, zufall()]);
  } else if (nachpruefungen.length && (!kuerzlichGeprueft || !neue.length)) {
    // Angenommenes wird zügig nachgeprüft, im Wechsel mit Neuem. Die schwerste
    // Form zuerst: Sie sagt am meisten.
    auswahl = bester(nachpruefungen, (k) => [k.stufe, -RANG[k.perspektive], zufall()]);
  } else if (neue.length) {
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
  // Neues macht die Eule einmal vor, bevor sie fragt (E31). Proben, Nachprüfungen
  // und Wiederholungen nicht: Dort soll das Kind zeigen, was es kann.
  const vormachen = auswahl.art === 'neu' && brauchtVormachen(stand, auswahl.key);
  return { ...auswahl, handlung: naechsteHandlung, vormachen };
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
    const wert = (k.filter((x) => x.art === 'neu').length + proben(inhalt, stand, ort).length) * 10 + k.length;
    if (wert > bestWert) {
      best = ort.id;
      bestWert = wert;
    }
  }
  return best;
}

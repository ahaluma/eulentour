// Baustein für Zustandsmodelle von Vorhaben mit fester Reihenfolge (fast alle außer dem Picknick).
// Beschreibung: docs/datenmodell.md#zustände-in-einem-vorhaben
//
// Ein Lauf folgt einer der Reihenfolgen des Vorhabens (inhalt/modell/vorhaben.js). An jeder Stelle wird das
// Ereignis gespielt, wenn es in diesem Zustand geht, oder übersprungen. Begrenzen: höchstens `hoechstens`
// Ereignisse je Lauf (wie im Spiel höchstens fünf Schritte), Ereignisse mit noetig werden nie übersprungen.
// Zusammenführen: Nach einer Frage mit Folgefrage geht es auf zwei Wegen weiter (die Folgefrage kommt oder
// nicht), beide treffen sich an der nächsten Stelle der Reihenfolge. Hat ein Vorhaben Abschnitte (abschnitt,
// etwa die Teile der Brücke), wählt der Anfang einen davon.
//
// Angaben:
//   vorhaben    die ID
//   start(p)    die Welt am Anfang aus den Werten der Stellschrauben, etwa { enten: 5 }
//   proben      Werte der Stellschrauben, mit denen das Werkzeug den Baum abläuft
//   wenn        { ereignisId: (welt) => bool }  Bedingung, sonst immer
//   dann        { ereignisId: (welt) => welt | [welt, …] }  Wirkung, sonst bleibt die Welt
//   zahl        { ereignisId: (welt) => n }  die Zahl der Frage, sonst zahlVon(welt); null ohne Zahlenraum
//   zahlVon     (welt) => n  die Zahl, um die es meistens geht
//   lage        (welt) => Text  wann zwei Welten gleich sind (Zusammenführen); sonst der Zahlenraum von zahlVon
//   passt       (welt, faehigkeit) => bool  schließt Fähigkeiten aus, die die Welt nicht hergibt
import alleVorhaben from '../vorhaben.js';
// Wie js/zustandsbaum.js: der Zahlenraum einer Zahl.
const raumVon = (n) => (n <= 3 ? 3 : n <= 5 ? 5 : n <= 10 ? 10 : 20);

export function ablauf({ vorhaben, start, proben, wenn = {}, dann = {}, zahl = {}, zahlVon = () => null, lage, passt, hoechstens = 5, abschnitte }) {
  const v = alleVorhaben.find((x) => x.id === vorhaben);
  if (!v) throw new Error(`Unbekanntes Vorhaben ${vorhaben}`);
  const alle = v.ereignisse.filter((e) => !e.nurFolge);
  const teile = abschnitte ?? [...new Set(alle.map((e) => e.teil ?? null))];
  // Reihenfolgen je Abschnitt; ohne Angabe die Reihenfolge der Daten. Was eine Reihenfolge nicht nennt, kommt
  // danach in der Reihenfolge der Daten (wie im Spiel, js/weltwahl.js ordnung).
  const reihen = [];
  for (const a of teile) {
    const drin = alle.filter((e) => (e.teil ?? null) === a).map((e) => e.id);
    for (const r of v.reihenfolgen ?? [drin]) {
      const ids = r.filter((id) => drin.includes(id));
      reihen.push({ abschnitt: a, ids: [...ids, ...drin.filter((id) => !ids.includes(id))] });
    }
  }
  const zahlFuer = (id, w) => (id in zahl ? zahl[id](w) : zahlVon(w));
  const lageVon = lage ?? ((w) => { const n = zahlVon(w); return n === null ? '' : `bis ${raumVon(n)}`; });
  const weiter = (z, w) => ({ ...z, welt: w, pos: z.pos + 1 });
  const geht = (e, z) => z.gespielt < hoechstens && (wenn[e.id]?.(z.welt) ?? true);

  const ereignisse = [
    { id: `${v.id}.beginn`, teil: 'anfang', art: 'handlung', wenn: () => true,
      dann: (z) => reihen.map((r, i) => ({ ...z, teil: 'lauf', reihe: i, pos: 0 })) },
    { id: `${v.id}.ende`, teil: 'lauf', art: 'handlung', wenn: (z) => z.pos >= reihen[z.reihe].ids.length,
      dann: (z) => ({ ...z, teil: 'ende' }) },
    // Überspringen, wenn das Ereignis nicht nötig ist oder in dieser Welt nicht geht
    { id: `${v.id}.weiter`, teil: 'lauf', art: 'handlung',
      wenn: (z) => { const id = reihen[z.reihe].ids[z.pos]; if (!id) return false; const e = v.ereignisse.find((x) => x.id === id); return !e.noetig || !geht(e, z); },
      dann: (z) => ({ ...z, pos: z.pos + 1 }) },
  ];
  for (const e of v.ereignisse) {
    const art = e.fragen.length ? 'frage' : 'handlung';
    if (e.nurFolge) {
      ereignisse.push({ id: e.id, teil: 'folge', art, zahl: (z) => zahlFuer(e.id, z.welt), wenn: (z) => z.folge === e.id,
        dann: (z) => ({ ...z, teil: 'lauf', folge: null, gespielt: z.gespielt + 1 }) });
      continue;
    }
    ereignisse.push({
      id: e.id, teil: 'lauf', art, zahl: (z) => zahlFuer(e.id, z.welt),
      wenn: (z) => reihen[z.reihe].ids[z.pos] === e.id && geht(e, z),
      dann: (z) => {
        const neu = [].concat(dann[e.id]?.(z.welt) ?? z.welt).map((w) => ({ ...weiter(z, w), gespielt: z.gespielt + 1 }));
        // Folgefrage: kommt nach einer unpassenden Antwort; beide Wege treffen sich an der nächsten Stelle.
        return e.folge ? neu.flatMap((n) => [n, { ...n, teil: 'folge', folge: e.folge }]) : neu;
      },
    });
  }

  return {
    vorhaben: v.id,
    start: (p) => ({ teil: 'anfang', welt: start(p), reihe: null, pos: 0, gespielt: 0, folge: null }),
    proben,
    ereignisse,
    passt: passt && ((z, f) => passt(z.welt, f)),
    schluessel: (z) => [z.teil, z.reihe, z.pos, z.gespielt, z.folge ?? '', lageVon(z.welt)].join('|'),
    // Für das Bild: wo im Ablauf wir sind, ohne Reihenfolge und Welt
    // (bei mehreren Reihenfolgen oder Abschnitten mit deren Nummer, damit jede als eigene Kette erscheint)
    bild: (z) => {
      if (z.teil === 'anfang' || z.teil === 'ende') return z.teil;
      const r = reihen[z.reihe], nr = reihen.length > 1 ? ` (${z.reihe + 1})` : '';
      const id = z.teil === 'folge' ? z.folge : r.ids[z.pos];
      return `${id?.split('.')[1] ?? 'fertig'}${nr}`;
    },
    hoechstensFragen: hoechstens,
  };
}

// Kleine Helfer für Welten
export const bis = (von, bis) => Array.from({ length: bis - von + 1 }, (_, i) => von + i);
export const mit = (w, aenderung) => ({ ...w, ...aenderung });

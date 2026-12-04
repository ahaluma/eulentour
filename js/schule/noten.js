// Der Stand der Schule (docs/schule.md): Noten je Seite, je Aufgabentyp und gesamt, das Niveau je Typ, die Wahl
// der Seiten für die nächste Stunde und die Rekorde der Pausenspiele. Rein: Zeit und Zufall kommen von außen.
import { TYPEN, TYP_IDS, NIVEAUS } from './aufgaben.js';

export const VERSION_SCHULE = 1;
// So viele Seiten merkt sich das Notenheft, so viele Zeiten je Spiel.
export const SEITEN_MAX = 300, ZEITEN_MAX = 20;
// Die letzten so vielen Seiten eines Typs ergeben seine Note.
export const NOTE_AUS = 5;
// Wann das Niveau steigt oder sinkt (Anteil der Punkte einer Seite).
export const HOCH = 0.9, RUNTER = 0.6;

// Der Notenschlüssel: ab 95 % eine 1, ab 80 % eine 2, ab 65 % eine 3, ab 50 % eine 4, ab 25 % eine 5.
export const SCHLUESSEL = [[0.95, 1], [0.8, 2], [0.65, 3], [0.5, 4], [0.25, 5]];
export function note(punkte, max) {
  if (!max) return null;
  const anteil = punkte / max;
  return SCHLUESSEL.find(([ab]) => anteil >= ab - 1e-9)?.[1] ?? 6;
}
export const NOTENWORT = { 1: 'sehr gut', 2: 'gut', 3: 'befriedigend', 4: 'ausreichend', 5: 'mangelhaft', 6: 'ungenügend' };

// Ein Durchschnitt wie im Zeugnisheft: eine Stelle nach dem Komma.
export const schnitt = (noten) => (noten.length ? Math.round((noten.reduce((s, n) => s + n, 0) / noten.length) * 10) / 10 : null);
export const alsText = (n) => (n == null ? '–' : String(n).replace('.', ','));

export function neueSchule(name, { klasse = 3, angelegt, alter = null, geschlecht = null } = {}) {
  return {
    version: VERSION_SCHULE, name, klasse, angelegt, ...(alter ? { alter } : {}), ...(geschlecht ? { geschlecht } : {}),
    niveau: Object.fromEntries(TYP_IDS.map((t) => [t, TYPEN[t].start])),
    seiten: [], stunden: 0,
    spiele: { memory: { zeiten: [] }, doppelt: { zeiten: [] } },
    leihen: {}, // wer sich etwas leihen wollte und was er bekam: { Fiete: { ja: 1, nein: 0, zuletzt: "ja" } }
  };
}

export const istSchule = (s) => Boolean(s && typeof s === 'object' && s.version === VERSION_SCHULE && typeof s.name === 'string' && s.name && Array.isArray(s.seiten));

// Was die Seiten eines Typs bisher ergeben.
export function typStand(schule, typ) {
  const seiten = schule.seiten.filter((s) => s.typ === typ);
  const letzte = seiten.slice(-NOTE_AUS);
  const mitErste = letzte.filter((s) => s.erste != null);
  return { seiten: seiten.length, note: schnitt(letzte.map((s) => s.note)), erste: mitErste.length ? mitErste.reduce((a, s) => a + s.erste, 0) / mitErste.length : null, niveau: schule.niveau[typ] ?? TYPEN[typ].start, zuletzt: seiten.at(-1)?.datum ?? null };
}

// Die Gesamtnote: der Durchschnitt der Noten aller geübten Typen. So zählt jeder Typ gleich viel, egal wie oft
// er dran war.
export function gesamtNote(schule) {
  return schnitt(TYP_IDS.map((t) => typStand(schule, t).note).filter((n) => n != null));
}

// Die zwei Seiten der Stunde. Zuerst der Typ, der am meisten Übung braucht (schlechteste Note ab 2,5), sonst der
// am längsten nicht geübte. Danach ein Typ, der noch nie dran war, oder der am längsten nicht geübte.
export function waehleSeiten(schule, zufall) {
  const stand = TYP_IDS.map((t, i) => ({ t, i, ...typStand(schule, t) }));
  const geuebt = stand.filter((s) => s.seiten > 0);
  const lange = (l) => [...l].sort((a, b) => (a.zuletzt ?? '').localeCompare(b.zuletzt ?? '') || a.i - b.i);
  const schwach = [...geuebt].filter((s) => s.note >= 2.5).sort((a, b) => b.note - a.note || a.i - b.i)[0];
  const neu = stand.filter((s) => s.seiten === 0);
  const erste = schwach ?? (neu.length && geuebt.length === 0 ? neu[0] : lange(geuebt.length ? geuebt : stand)[0]);
  const rest = stand.filter((s) => s.t !== erste.t);
  const neuRest = rest.filter((s) => s.seiten === 0);
  // Sonst einer der zwei am längsten nicht geübten, damit nichts einschläft.
  const zweite = neuRest[0] ?? lange(rest)[zufall() < 0.5 ? 0 : 1];
  return [erste.t, zweite.t];
}

// Die Seitenzahl im Buch: Kapitel des Typs, weiter hinten auf höherem Niveau, abwechselnd links und rechts.
export const seitenNummer = (schule, typ) => TYPEN[typ].buch + ((schule.niveau[typ] ?? 1) - 1) * 2 + (typStand(schule, typ).seiten % 2);

// Eine fertige Seite ins Notenheft. Danach steigt oder sinkt das Niveau des Typs.
export function verbucheSeite(schule, { typ, nr, niveau, punkte, max, erste }, datum) {
  const n = note(punkte, max);
  schule.seiten.push({ typ, nr, niveau, punkte, max, note: n, datum, ...(erste != null ? { erste: Math.round(erste * 100) / 100 } : {}) });
  if (schule.seiten.length > SEITEN_MAX) schule.seiten.splice(0, schule.seiten.length - SEITEN_MAX);
  const anteil = punkte / max, alt = schule.niveau[typ] ?? TYPEN[typ].start;
  if (anteil >= HOCH) schule.niveau[typ] = Math.min(NIVEAUS.at(-1), alt + 1);
  else if (anteil < RUNTER) schule.niveau[typ] = Math.max(NIVEAUS[0], alt - 1);
  return n;
}

// Ein Pausenspiel. ms: Zeit bis zum Ende, fehler: Fehlversuche (Memory: Züge ohne Paar).
export function verbucheSpiel(schule, spiel, { ms, fehler, zuege }, datum) {
  const s = (schule.spiele[spiel] ??= { zeiten: [] });
  const vorher = s.best ?? null, rekord = vorher == null || ms < vorher.ms;
  if (rekord) s.best = { ms, fehler, datum };
  s.zeiten.push({ ms, fehler, ...(zuege != null ? { zuege } : {}), datum });
  if (s.zeiten.length > ZEITEN_MAX) s.zeiten.splice(0, s.zeiten.length - ZEITEN_MAX);
  s.gespielt = (s.gespielt ?? 0) + 1;
  return { rekord, vorher };
}

export const sekunden = (ms) => `${(Math.round(ms / 100) / 10).toFixed(1).replace('.', ',')} s`;

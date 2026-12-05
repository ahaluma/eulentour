// Der Stand der Schule (docs/schule.md): Noten je Seite, je Aufgabentyp und gesamt, das Niveau je Typ, die Wahl
// der Seiten für die nächste Stunde und die Rekorde der Pausenspiele. Rein: Zeit und Zufall kommen von außen.
import { TYPEN, TYP_IDS, NIVEAUS, maxNiveau } from './aufgaben.js';

export const VERSION_SCHULE = 1;
// So viele Seiten merkt sich das Notenheft, so viele Zeiten je Spiel.
export const SEITEN_MAX = 300, ZEITEN_MAX = 20;
// So viele korrigierte Seiten bleiben mit Aufgaben und Antworten zum Nachschauen (schule.hefte). Eine Seite braucht
// etwa 1,5 bis 2,5 KB; 1000 Seiten (bei zwei Seiten am Tag gut ein Jahr) etwa 2 MB. Wird der Speicher knapp,
// kürzt js/speicher.js die ältesten (speichereNeubau).
export const HEFTE_MAX = 1000;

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

// Ab dieser Note wackelt ein Typ: Er wird zuerst geübt, und nichts Neues baut auf ihm auf, bis er sitzt.
export const WACKELT = 2.5;

// Die zwei Seiten der Stunde in der besten Reihenfolge: erst üben, dann Neues.
//   1. Seite: Was wackelt (schlechteste Note ab 2,5). Wackelt auch eine Grundlage davon, kommt zuerst die
//      Grundlage dran, denn dort liegt meist der Fehler (schriftlich minus wackelt, weil Minus im Kopf wackelt).
//      Wackelt nichts: der am längsten nicht geübte Typ, damit nichts einschläft.
//   2. Seite: Neues in der Reihenfolge des Buchs, aber nur, wenn alle Grundlagen (TYPEN[t].braucht) sitzen.
//      Gibt es nichts Neues: der nächste am längsten nicht geübte Typ.
// Liefert [{ typ, warum }], warum ist 'neu', 'ueben' oder 'wiederholen'. Rein.
export function planeSeiten(schule) {
  const stand = Object.fromEntries(TYP_IDS.map((t, i) => [t, { t, i, ...typStand(schule, t) }]));
  const alle = Object.values(stand), geuebt = alle.filter((s) => s.seiten > 0);
  const wackelt = (s) => s.seiten > 0 && s.note >= WACKELT;
  const sitzt = (t) => stand[t].seiten > 0 && stand[t].note < WACKELT;
  const bereit = (s) => (TYPEN[s.t].braucht ?? []).every(sitzt);
  const lange = (l) => [...l].sort((a, b) => (a.zuletzt ?? '').localeCompare(b.zuletzt ?? '') || a.i - b.i);
  // Die tiefste wackelnde Grundlage eines Typs.
  const grundlage = (s, tiefe = 0) => {
    const g = (TYPEN[s.t].braucht ?? []).map((t) => stand[t]).filter(wackelt).sort((a, b) => b.note - a.note || a.i - b.i)[0];
    return g && tiefe < 5 ? grundlage(g, tiefe + 1) : s;
  };
  const schwach = alle.filter(wackelt).sort((a, b) => b.note - a.note || a.i - b.i)[0];
  const neu = alle.filter((s) => s.seiten === 0 && bereit(s));
  let erste;
  if (schwach) erste = { typ: grundlage(schwach).t, warum: 'ueben' };
  else if (!geuebt.length) erste = { typ: (neu[0] ?? alle[0]).t, warum: 'neu' };
  else erste = { typ: lange(geuebt)[0].t, warum: 'wiederholen' };
  const neuRest = neu.filter((s) => s.t !== erste.typ);
  const zweite = neuRest.length
    ? { typ: neuRest[0].t, warum: 'neu' }
    : { typ: lange(alle.filter((s) => s.t !== erste.typ && (s.seiten > 0 || bereit(s))))[0].t, warum: 'wiederholen' };
  if (stand[zweite.typ].seiten > 0 && wackelt(stand[zweite.typ])) zweite.warum = 'ueben';
  // Höchstens eine Sternseite (Niveau 4) je Stunde: Die zweite wird dann Übung aus Klasse 3.
  const stern = (t) => (schule.niveau[t] ?? 0) >= 4;
  if (stern(erste.typ) && stern(zweite.typ)) {
    const ersatz = lange(alle.filter((s) => s.t !== erste.typ && !stern(s.t) && (s.seiten > 0 || bereit(s))))[0];
    if (ersatz) return [erste, { typ: ersatz.t, warum: ersatz.seiten ? 'wiederholen' : 'neu' }];
  }
  return [erste, zweite];
}

// Nur die Typen der zwei Seiten (für ältere Aufrufer). zufall bleibt für die Form, die Wahl ist fest.
export const waehleSeiten = (schule) => planeSeiten(schule).map((s) => s.typ);

// Die Seitenzahl im Buch: Kapitel des Typs, weiter hinten auf höherem Niveau, abwechselnd links und rechts.
// Sternseiten (Niveau 4) stehen hinten im Buch, ab Seite 200.
export const seitenNummer = (schule, typ) => ((schule.niveau[typ] ?? 1) >= 4 ? 200 + TYPEN[typ].buch : TYPEN[typ].buch + ((schule.niveau[typ] ?? 1) - 1) * 2) + (typStand(schule, typ).seiten % 2);

// Wie weit das Kind für Klasse 4 ist: Typen mit Vorgriff, die auf Niveau 4 sind und dort sitzen (Note 2 oder besser).
export function klasse4Stand(schule) {
  const typen = TYP_IDS.filter((t) => maxNiveau(t) === 4);
  const sitzt = typen.filter((t) => (schule.niveau[t] ?? 0) >= 4 && (typStand(schule, t).note ?? 6) <= 2);
  return { von: typen.length, sitzt: sitzt.length, bereit: sitzt.length === typen.length };
}

// Eine fertige Seite ins Notenheft. Danach steigt oder sinkt das Niveau des Typs.
export function verbucheSeite(schule, { typ, nr, niveau, punkte, max, erste }, datum) {
  const n = note(punkte, max);
  schule.seiten.push({ typ, nr, niveau, punkte, max, note: n, datum, ...(erste != null ? { erste: Math.round(erste * 100) / 100 } : {}) });
  if (schule.seiten.length > SEITEN_MAX) schule.seiten.splice(0, schule.seiten.length - SEITEN_MAX);
  const anteil = punkte / max, alt = schule.niveau[typ] ?? TYPEN[typ].start;
  // Auf Niveau 4 (Vorgriff auf Klasse 4) geht es nur, wenn der Typ insgesamt sitzt (Note 2 oder besser).
  const darfVorgriff = alt < 3 || (typStand(schule, typ).note ?? 6) <= 2;
  if (anteil >= HOCH && darfVorgriff) schule.niveau[typ] = Math.min(maxNiveau(typ), alt + 1);
  else if (anteil < RUNTER) schule.niveau[typ] = Math.max(NIVEAUS[0], alt - 1);
  return n;
}

// Eine korrigierte Seite mit Aufgaben, Antworten und Versuchen ins Heft legen. w aus werteVersuche mit eingaben.
export function verbucheHeft(schule, seite, w, note_, datum) {
  const versuche = w.aufgaben.map((a) => a.teile.map((t) => [t.fehlversuche, t.richtig ? 1 : 0]));
  (schule.hefte ??= []).push({ typ: seite.typ, nr: seite.nr, niveau: seite.niveau, datum, note: note_, punkte: w.punkte, max: w.max, aufgaben: seite.aufgaben, eingaben: w.eingaben, versuche });
  if (schule.hefte.length > HEFTE_MAX) schule.hefte.splice(0, schule.hefte.length - HEFTE_MAX);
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

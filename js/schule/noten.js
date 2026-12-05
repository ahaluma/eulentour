// Der Stand der Schule (docs/schule.md): Noten je Seite, je Aufgabentyp und gesamt, das Niveau je Typ, die Wahl
// der Seiten für die nächste Stunde und die Rekorde der Pausenspiele. Rein: Zeit und Zufall kommen von außen.
import { TYPEN, TYP_IDS, NIVEAUS, maxNiveau, baueSeite } from './aufgaben.js';

export const VERSION_SCHULE = 1;
// So viele Seiten merkt sich das Notenheft, so viele Zeiten je Spiel.
export const SEITEN_MAX = 300, ZEITEN_MAX = 20;
// So viele korrigierte Seiten bleiben mit Aufgaben und Antworten zum Nachschauen (schule.hefte). Eine Seite braucht
// etwa 1,5 bis 2,5 KB; 1000 Seiten (bei zwei bis drei Seiten am Tag gut ein Jahr) etwa 2 MB. Wird der Speicher knapp,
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

// Drei Plätze für offene Seiten (schule.offen), in dieser Reihenfolge an der Tafel: eine normale Seite aus
// Klasse 3, eine Sternseite (Niveau 4, Stoff aus Klasse 4) und eine Fehlerseite mit den Aufgaben, die zuletzt auch
// nach drei Abgaben nicht stimmten. Eine Seite geht erst aus dem Heft, wenn sie ganz abgearbeitet ist: jede Antwort
// grün im ersten Versuch oder nach den drei Abgaben erledigt. Dann legt Frau Eule sofort eine neue auf denselben
// Platz. Eine angefangene Seite bleibt mit allen Antworten liegen, auch über Pause, Stundenende und Schulschluss.
//   Gibt es noch keinen Typ auf Niveau 4, liegt auf dem Sternplatz eine zweite normale Seite.
//   Gibt es keine Aufgabe zum Nachholen, bleibt der Fehlerplatz leer, bis wieder eine dazukommt.
export const PLAETZE = ['normal', 'stern', 'fehler'];
export const OFFENE_SEITEN = PLAETZE.length;
const istStern = (niveau) => (niveau ?? 0) >= 4;
// Eine Fehlerseite hat keinen Typ aus TYPEN: Ihre Aufgaben kommen aus verschiedenen Seiten.
export const FEHLERSEITE = 'fehler';
// So viele Aufgaben stehen höchstens auf einer Fehlerseite (wie auf jeder Seite).
export const FEHLER_MAX = 5;

// Die normale Seite, die Frau Eule zu den offenen dazulegt: die beste aus planeSeiten, die noch nicht offen liegt
// und keine Sternseite ist. Passt keine der beiden, der am längsten nicht geübte Typ, der erlaubt ist.
// Liefert { typ, warum }. Rein.
export function planeNaechste(schule, offen = []) {
  const belegt = new Set(offen.map((s) => s.typ));
  const passt = (t) => !belegt.has(t) && !istStern(schule.niveau[t]);
  const geplant = planeSeiten(schule).find((p) => passt(p.typ));
  if (geplant) return geplant;
  const stand = TYP_IDS.map((t, i) => ({ t, i, ...typStand(schule, t) }));
  const sitzt = (t) => { const x = typStand(schule, t); return x.seiten > 0 && x.note < WACKELT; };
  const moeglich = stand.filter((s) => passt(s.t) && (s.seiten > 0 || (TYPEN[s.t].braucht ?? []).every(sitzt)));
  const s = (moeglich.length ? moeglich : stand.filter((x) => !belegt.has(x.t))).sort((a, b) => (a.zuletzt ?? '').localeCompare(b.zuletzt ?? '') || a.i - b.i)[0];
  return { typ: s.t, warum: !s.seiten ? 'neu' : s.note >= WACKELT ? 'ueben' : 'wiederholen' };
}

// Die Sternseite: ein Typ auf Niveau 4, der nicht schon offen liegt. Was dort wackelt, kommt zuerst (schlechteste
// Note), sonst der am längsten nicht geübte. Liefert { typ, warum } oder null, wenn kein Typ auf Niveau 4 ist. Rein.
export function planeStern(schule, offen = []) {
  const belegt = new Set(offen.map((s) => s.typ));
  const l = TYP_IDS.map((t, i) => ({ t, i, ...typStand(schule, t) })).filter((s) => istStern(schule.niveau[s.t]) && !belegt.has(s.t));
  if (!l.length) return null;
  const wackelt = l.filter((s) => s.note != null && s.note >= WACKELT).sort((a, b) => b.note - a.note || a.i - b.i)[0];
  if (wackelt) return { typ: wackelt.t, warum: 'ueben' };
  const s = l.sort((a, b) => (a.zuletzt ?? '').localeCompare(b.zuletzt ?? '') || a.i - b.i)[0];
  return { typ: s.t, warum: 'wiederholen' };
}

// Die Aufgaben zum Nachholen: aus den korrigierten Seiten (schule.hefte), die neuesten zuerst, jede Aufgabe, in der
// ein Teil auch nach der dritten Abgabe nicht stimmte und die noch auf keiner Fehlerseite stand. Auch die Aufgaben
// einer Fehlerseite zählen: Stimmt eine dort wieder nicht, kommt sie noch einmal. Liefert höchstens max Einträge
// { heft, a } (heft: der Eintrag in schule.hefte, a: Index der Aufgabe). Rein.
export function sammleFehler(schule, max = FEHLER_MAX) {
  const l = [];
  for (const heft of [...(schule.hefte ?? [])].reverse()) {
    for (const [a, teile] of (heft.versuche ?? []).entries()) {
      if (l.length >= max) return l;
      if (heft.nachgeholt?.includes(a) || !heft.aufgaben?.[a]) continue;
      if (teile.some(([, richtig]) => !richtig)) l.push({ heft, a });
    }
  }
  return l;
}

// Baut die Fehlerseite aus sammleFehler und merkt an den Heftseiten, welche Aufgaben jetzt nachgeholt werden.
// Die Aufgaben sind genau die von damals, mit denselben Zahlen. null, wenn es nichts nachzuholen gibt.
function baueFehlerseite(schule, offen) {
  const fehler = sammleFehler(schule);
  if (!fehler.length) return null;
  for (const { heft, a } of fehler) (heft.nachgeholt ??= []).push(a);
  // Die Seitenzahl: hinten im Übungsteil ab Seite 401, jede Fehlerseite eine neue.
  let nr = 401 + (schule.hefte ?? []).filter((h) => h.typ === FEHLERSEITE).length;
  while (offen.some((o) => o.nr === nr)) nr += 1;
  // Das Niveau zeigt nur die Sterne im Heft; über 3 geht es nicht, sonst hielte das Spiel sie für eine Sternseite.
  const niveau = Math.min(3, Math.max(...fehler.map(({ heft }) => heft.niveau ?? 1)));
  return { typ: FEHLERSEITE, niveau, nr, aufgaben: fehler.map(({ heft, a }) => structuredClone(heft.aufgaben[a])), warum: 'fehler' };
}

// Eine normale Seite (oder Sternseite) bauen und gleich mit ihren Aufgaben speichern.
function baueTypSeite(schule, offen, { typ, warum }, zufall) {
  let nr = seitenNummer(schule, typ);
  while (offen.some((o) => o.nr === nr)) nr += 1;
  return { ...baueSeite(typ, schule.niveau[typ] ?? TYPEN[typ].start, zufall, nr), warum };
}

// Offene Seiten von vorher (zwei Seiten ohne Platz) bekommen einen: die Sternseite den Sternplatz, die anderen
// zuerst den normalen Platz, dann den Sternplatz, wo dann eine normale Seite liegt.
function gibPlaetze(offen) {
  const frei = (p) => !offen.some((s) => s.platz === p);
  for (const s of offen) if (!s.platz && s.typ === FEHLERSEITE && frei('fehler')) s.platz = 'fehler';
  for (const s of offen) if (!s.platz && istStern(s.niveau) && frei('stern')) s.platz = 'stern';
  for (const s of offen) if (!s.platz) s.platz = frei('normal') ? 'normal' : frei('stern') ? 'stern' : 'fehler';
}

// Füllt die freien Plätze der offenen Seiten. Jede neue Seite wird gleich gebaut, damit sie mit ihren Aufgaben
// gespeichert ist und ein Kind, das sie anfängt, später genau dort weitermacht. Liefert die neu dazugelegten Seiten
// (für die Tafel). schule.offen bleibt in der Reihenfolge von PLAETZE.
export function fuelleSeiten(schule, zufall) {
  const offen = (schule.offen ??= []);
  gibPlaetze(offen);
  const neu = [];
  for (const platz of PLAETZE) {
    if (offen.some((s) => s.platz === platz)) continue;
    let seite = null;
    if (platz === 'fehler') seite = baueFehlerseite(schule, offen);
    else seite = baueTypSeite(schule, offen, (platz === 'stern' && planeStern(schule, offen)) || planeNaechste(schule, offen), zufall);
    if (!seite) continue;
    seite.platz = platz;
    offen.push(seite);
    neu.push(seite);
  }
  offen.sort((a, b) => PLAETZE.indexOf(a.platz) - PLAETZE.indexOf(b.platz));
  return neu;
}

// Eine ganz abgearbeitete Seite geht aus den offenen Seiten. Mit verbucheSeite und verbucheHeft danach fuelleSeiten.
export function legeWeg(schule, seite) {
  schule.offen = (schule.offen ?? []).filter((s) => s !== seite);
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
  // Eine Fehlerseite steht im Notenheft, ändert aber kein Niveau: Ihre Aufgaben gehören zu verschiedenen Typen.
  if (!TYPEN[typ]) return n;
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

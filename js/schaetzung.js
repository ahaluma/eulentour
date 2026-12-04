// Die mitlernende Schätzung des Wissensstands (Dokument „Eulentour: Der Wissenstest am Spielanfang“).
// Das Alter setzt den Startwert, danach wird die Schätzung mit jeder Antwort genauer. Je Bereich hat das Kind
// eine Stärke in Jahren; jede Aufgabe hat eine Schwierigkeit auf derselben Skala (der Alterswert ihrer
// Fähigkeit aus inhalt/faehigkeiten.js). Das Verfahren folgt Elo wie in Rekentuin (Math Garden).
// Reine Rechenregeln ohne Bildschirm; der Stand liegt in stand.schaetzung und bleibt auf dem Gerät.
import { alleSchluessel, alterVon, vorstufen, teile, istGemeistert, nimmAn, nimmZurueck, TAG } from './lernstand.js';
import { beginneVerlauf, merkeVerlauf } from './verlauf.js';

export const BEREICHE = ['zahl', 'muster', 'raum', 'groessen', 'begriffe'];
export const START_ABSTAND = 0.5;   // Startwert: Alter minus ein halbes Jahr
export const SKALA = 0.5;           // ein halbes Jahr stärker als die Aufgabe heißt etwa 73 Prozent
export const K_ABFALL = 0.2;        // K = 1 / (1 + K_ABFALL · n)
export const EINGEORDNET_AB = 3;    // so viele Antworten je Bereich, dann gilt die Einordnung als fertig
export const ZIEL_EINORDNEN = 0.5;  // während der Einordnung: Aufgaben, die das Kind zur Hälfte schafft
export const ZIEL_UEBEN = 0.8;      // danach: Aufgaben, die es zu etwa 80 Prozent schafft (E12)
export const ANGENOMMEN_ABSTAND = 0.5;
export const PAUSE_TAGE = 7;        // je so viele Tage Pause wird n um ein Fünftel kleiner
export const PAUSE_FAKTOR = 0.8;
export const ZUEGIG = 0.75;         // Wert einer richtigen Antwort ohne gemessene Zeit
export const LANGSAM = 0.5;         // so wenig wert (nach dem ganzen Zeitrahmen): zählt nicht für „sicher“
export const TEMPO_START_MS = { 3: 4000, 4: 3500, 5: 3000, 6: 2500 }; // Schätzung, bis eigene Zeiten da sind
export const TEMPO_PROBEN = 20;
export const ZEIT_FAKTOR = { karten: 1, tippen: 1, daumen: 1, ziehen: 1.5 }; // ziehenBisWeiter: 1 je Zug
// Wie oft ein Kind durch Raten trifft: drei Karten ein Drittel, Daumen die Hälfte, Legen und Ziehen selten.
export const RATEN = { karten: 1 / 3, tippen: 1 / 3, daumen: 0.5, ziehen: 0.1, ziehenBisWeiter: 0.05 };
export const TEMPO_GEWICHT = 0.3;   // wie stark das Tempo eine richtige Antwort auf- oder abwertet

// Die Stufen im Bereich Zahl für den Elternbereich (Grenzen nach Z5 und Z15).
export const STUFEN_ZAHL = [
  { bis: 3.75, name: 'Mengen', satz: 'Vergleicht Mengen und erkennt kleine Mengen auf einen Blick.' },
  { bis: 4.5, name: 'Kleine Zahlen', satz: 'Gibt und zählt Mengen bis fünf.' },
  { bis: 5.5, name: 'Zahlen bis zehn', satz: 'Zählt und vergleicht Mengen bis zehn.' },
  { bis: Infinity, name: 'Zahlbeziehungen', satz: 'Zerlegt Mengen und findet, wie viele fehlen.' },
];

// ---------- Anlegen

export function starteSchaetzung(stand, alter, jetzt = 0) {
  const a = Number.isFinite(alter) ? alter : 4;
  const bereiche = Object.fromEntries(BEREICHE.map((b) => [b, { staerke: a - START_ABSTAND, n: 0, zuletzt: null }]));
  stand.schaetzung = {
    bereiche,
    tempo: { ms: tempoStart(a), proben: [] },
    sprache: { bitten: 0, nochmal: 0 },
    angelegt: jetzt,
  };
  return stand.schaetzung;
}

export function tempoStart(alter) {
  const j = Math.max(3, Math.min(6, Math.floor(alter)));
  return TEMPO_START_MS[j];
}

export const hatSchaetzung = (stand) => Boolean(stand?.schaetzung?.bereiche);

// ---------- Rechnen

// Der Bereich eines Lernschritts (Z5@10 → zahl).
export function bereichVon(inhalt, key) {
  return inhalt.faehigkeit[teile(key).id]?.bereich ?? 'zahl';
}

export const schwierigkeit = (inhalt, key) => alterVon(inhalt, key);

// Wie wahrscheinlich das Kind eine Aufgabe der Schwierigkeit b schafft.
export function erwartung(staerke, b) {
  return 1 / (1 + Math.exp(-(staerke - b) / SKALA));
}

export function erwartungFuer(inhalt, stand, key) {
  const s = stand.schaetzung.bereiche[bereichVon(inhalt, key)];
  return erwartung(s.staerke, schwierigkeit(inhalt, key));
}

export const schrittweite = (n) => 1 / (1 + K_ABFALL * n);

// Der Zeitrahmen T einer Aufgabe: doppelt so lang wie das Tempo des Kindes, mal der Art der Antwort.
export function zeitrahmen(stand, antwortart, zuege = 1) {
  const ms = stand.schaetzung?.tempo?.ms ?? TEMPO_START_MS[4];
  const faktor = antwortart === 'ziehenBisWeiter' ? Math.max(1, zuege) : (ZEIT_FAKTOR[antwortart] ?? 1);
  return 2 * ms * faktor;
}

// Der Wert einer Antwort zwischen 0 und 1 (Abschnitt „Wertung einer Antwort“).
//   richtig  erster Versuch richtig
//   art      'k' selbst korrigiert, 'h' mit Hilfe
//   ms, rahmen  Antwortzeit und Zeitrahmen; ohne Zeit zählt eine richtige Antwort 0,75
export function wertDerAntwort({ richtig, art, ms, rahmen }) {
  if (!richtig) return art === 'k' ? 0.25 : 0;
  if (!Number.isFinite(ms) || !Number.isFinite(rahmen) || rahmen <= 0) return ZUEGIG;
  return 0.5 + 0.5 * Math.max(0, 1 - ms / rahmen);
}

// Die Pause macht die Schätzung unsicherer: je PAUSE_TAGE ohne Antwort wird n um ein Fünftel kleiner.
function pause(e, jetzt) {
  if (e.zuletzt == null || !Number.isFinite(jetzt)) return;
  const wochen = Math.floor((jetzt - e.zuletzt) / (PAUSE_TAGE * TAG));
  if (wochen > 0) e.n *= PAUSE_FAKTOR ** wochen;
}

// Eine Antwort einrechnen. Gibt { bereich, vorher, nachher, w, p } zurück, oder null ohne Schätzung.
//   kAbfall  nur für die Simulation: eine andere Schrittweite ausprobieren
export function rechneEin(inhalt, stand, { key, richtig, art, ms, antwortart, zuege, jetzt, kAbfall = K_ABFALL }) {
  if (!hatSchaetzung(stand)) return null;
  const bereich = bereichVon(inhalt, key);
  const e = stand.schaetzung.bereiche[bereich];
  beginneVerlauf(inhalt, stand, jetzt);
  pause(e, jetzt);
  const p = erwartung(e.staerke, schwierigkeit(inhalt, key));
  const g = RATEN[antwortart] ?? 0;
  const pBeob = g + (1 - g) * p; // so oft ist „richtig“ zu erwarten, Raten eingerechnet
  const w = wertDerAntwort({ richtig, art, ms, rahmen: zeitrahmen(stand, antwortart, zuege) });
  const vorher = e.staerke;
  // Die Richtigkeit verschiebt die Stärke wie bei Elo. Das Tempo wertet eine richtige Antwort auf oder ab,
  // gemessen an der üblichen Zeit des Kindes (dort ist w = 0,75). Selbst korrigiert zählt ein Viertel.
  const r = richtig ? 1 : art === 'k' ? 0.25 : 0;
  const tempo = richtig ? TEMPO_GEWICHT * (w - ZUEGIG) / 0.25 : 0;
  e.staerke += (1 / (1 + kAbfall * e.n)) * (r - pBeob + tempo * (1 - pBeob));
  e.n += 1;
  e.zuletzt = Number.isFinite(jetzt) ? jetzt : e.zuletzt;
  if (richtig && Number.isFinite(ms)) merkeTempo(stand, ms, antwortart, zuege, p);
  merkeLetzte(stand, { richtig, ms, antwortart, zuege });
  passeAnnahmenAn(inhalt, stand, bereich);
  merkeVerlauf(inhalt, stand, { jetzt, richtig });
  return { bereich, vorher, nachher: e.staerke, w, p };
}

// Das Tempo des Kindes: die übliche Zeit seiner sicheren Antworten (Erwartung ab 0,7), je Zug gerechnet.
function merkeTempo(stand, ms, antwortart, zuege, p) {
  if (p < 0.7) return;
  const faktor = antwortart === 'ziehenBisWeiter' ? Math.max(1, zuege ?? 1) : (ZEIT_FAKTOR[antwortart] ?? 1);
  const t = stand.schaetzung.tempo;
  t.proben.push(Math.round(ms / faktor));
  if (t.proben.length > TEMPO_PROBEN) t.proben.splice(0, t.proben.length - TEMPO_PROBEN);
  if (t.proben.length >= 5) t.ms = median(t.proben);
}

function median(liste) {
  const s = [...liste].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

// Sprache: wie oft das Kind die Bitte noch einmal hören wollte.
export function merkeBitte(stand, nochmal = 0) {
  if (!hatSchaetzung(stand)) return;
  const s = (stand.schaetzung.sprache ??= { bitten: 0, nochmal: 0 });
  s.bitten += 1;
  s.nochmal += nochmal;
}

// ---------- Annahmen

// Was mindestens ANGENOMMEN_ABSTAND unter der Stärke liegt, gilt als angenommen, wenn seine Vorstufen es
// auch sind. Fällt die Stärke, wird Angenommenes, das nun zu schwer ist, wieder offen. Erst ab
// EINGEORDNET_AB Antworten im Bereich, damit einzelne Ausreißer nichts umwerfen. Wie nachAlter nur Kern.
export function passeAnnahmenAn(inhalt, stand, bereich) {
  const e = stand.schaetzung.bereiche[bereich];
  if (e.n < EINGEORDNET_AB) return;
  const grenze = e.staerke - ANGENOMMEN_ABSTAND;
  const imBereich = alleSchluessel(inhalt).filter((k) => {
    const f = inhalt.faehigkeit[teile(k).id];
    return f.kern && f.bereich === bereich;
  });
  for (const key of imBereich) {
    if (stand.stand[key]?.angenommen && schwierigkeit(inhalt, key) > grenze) nimmZurueck(stand, key);
  }
  let gewachsen = true;
  while (gewachsen) {
    gewachsen = false;
    for (const key of imBereich) {
      if (istGemeistert(stand, key) || schwierigkeit(inhalt, key) > grenze) continue;
      if (!vorstufen(inhalt, key).every((v) => istGemeistert(stand, v))) continue;
      nimmAn(stand, key);
      gewachsen = true;
    }
  }
}

// ---------- Auswahl

// Welche Erfolgswahrscheinlichkeit die Eule für den Bereich dieses Lernschritts anstrebt.
export function ziel(inhalt, stand, key) {
  const e = stand.schaetzung.bereiche[bereichVon(inhalt, key)];
  return e.n < EINGEORDNET_AB ? ZIEL_EINORDNEN : ZIEL_UEBEN;
}

// Wie weit eine Aufgabe vom Ziel entfernt ist, auf Zehntel gerundet (kleiner ist besser).
export function abstandZumZiel(inhalt, stand, key) {
  if (!hatSchaetzung(stand) || !key) return 0;
  return Math.round(Math.abs(erwartungFuer(inhalt, stand, key) - ziel(inhalt, stand, key)) * 10);
}

export function eingeordnet(stand) {
  return hatSchaetzung(stand) && BEREICHE.filter((b) => b !== 'begriffe').every((b) => stand.schaetzung.bereiche[b].n >= EINGEORDNET_AB);
}

// ---------- Für den Elternbereich

export function stufeZahl(stand) {
  if (!hatSchaetzung(stand)) return null;
  const s = stand.schaetzung.bereiche.zahl.staerke;
  return STUFEN_ZAHL.find((x) => s < x.bis);
}

// ---------- Spielfluss (ruhig, normal, zügig)

// Ein Kind, das zügig und meist richtig antwortet, bekommt kürzere Pausen und Wartezeiten. Wer langsam
// antwortet, bekommt mehr Zeit. Wer oft schnell, aber falsch tippt, ist eher vorschnell als sicher: Für ihn
// wird das Spiel nicht schneller, sondern ruhiger. Die Sprache der Figuren bleibt immer gleich schnell.
export const LETZTE = 10;
export const FLUSS_AB = 5;              // so viele Antworten braucht es, bevor sich der Fluss ändert
export const ZUEGIG_BIS_MS = 2500;      // eigenes Tempo (je Zug) bis hier: zügig
export const RUHIG_AB_MS = 4500;        // ab hier: ruhig
export const VORSCHNELL = 3;            // so viele schnelle Fehler unter den letzten zehn: ruhig
export const FLUSS = {
  ruhig: { pausen: 1.2, warten: 1.3 },
  normal: { pausen: 1, warten: 1 },
  zuegig: { pausen: 0.8, warten: 0.7 },
};

function merkeLetzte(stand, { richtig, ms, antwortart, zuege }) {
  const faktor = antwortart === 'ziehenBisWeiter' ? Math.max(1, zuege ?? 1) : (ZEIT_FAKTOR[antwortart] ?? 1);
  const liste = (stand.schaetzung.letzte ??= []);
  liste.push({ r: richtig ? 1 : 0, ms: Number.isFinite(ms) ? Math.round(ms / faktor) : null });
  if (liste.length > LETZTE) liste.splice(0, liste.length - LETZTE);
}

export function spielfluss(stand) {
  const sch = stand?.schaetzung;
  const letzte = sch?.letzte ?? [];
  if (!sch || letzte.length < FLUSS_AB || (sch.tempo?.proben?.length ?? 0) < 5) return 'normal';
  const tempo = sch.tempo.ms;
  const quote = letzte.filter((a) => a.r).length / letzte.length;
  const vorschnell = letzte.filter((a) => !a.r && a.ms != null && a.ms < tempo / 2).length;
  if (vorschnell >= VORSCHNELL || tempo >= RUHIG_AB_MS) return 'ruhig';
  if (tempo <= ZUEGIG_BIS_MS && quote >= 0.7) return 'zuegig';
  return 'normal';
}

// ---------- Begriffe (eigener Bereich)

// Wörter, die das Kind verstehen muss, um eine Bitte zu verstehen, mit geschätzter Schwierigkeit in Jahren.
// Eine Antwort zählt für den Begriff nur, wenn die Mathematik dahinter für das Kind leicht ist (Erwartung ab
// BEGRIFF_LEICHT). Dann entscheidet das Wort: Gelingt „Wer hat mehr?“, aber nicht „Wer hat weniger?“, fehlt
// das Wort, nicht die Menge. Kommen mehrere Wörter vor, zählt das schwerste.
export const BEGRIFF_LEICHT = 0.75;
export const BEGRIFFE = [
  { wort: 'mehr', muster: /\bmehr\b/i, b: 3.5 },
  { wort: 'weniger', muster: /\bweniger\b/i, b: 4 },
  { wort: 'gleich viele', muster: /\bgleich viele\b/i, b: 4.5 },
  { wort: 'unter', muster: /\bunter\b/i, b: 3.5 },
  { wort: 'neben', muster: /\bneben\b/i, b: 4 },
  { wort: 'vor', muster: /\bvor\b/i, b: 4 },
  { wort: 'hinter', muster: /\bhinter\b/i, b: 4 },
  { wort: 'zwischen', muster: /\bzwischen\b/i, b: 4.5 },
  { wort: 'erste', muster: /\berste[nrs]?\b/i, b: 4.5 },
  { wort: 'letzte', muster: /\bletzte[nrs]?\b/i, b: 4.5 },
  { wort: 'nicht', muster: /\bnicht\b/i, b: 4 },
  { wort: 'länger', muster: /\bl(ä|ae)nger\b|\bl(ä|ae)ngste[nrs]?\b/i, b: 3.5 },
  { wort: 'kürzer', muster: /\bk(ü|ue)rzer\b|\bk(ü|ue)rzeste[nrs]?\b/i, b: 4 },
  { wort: 'schwerer', muster: /\bschwerer\b|\bschwerste[nrs]?\b/i, b: 4 },
  { wort: 'leichter', muster: /\bleichter\b|\bleichteste[nrs]?\b/i, b: 4.5 },
  { wort: 'und dann', muster: /\bund dann\b/i, b: 4.5 },
];

// Das schwerste Begriffswort in einem Satz, oder null.
export function begriffIn(text) {
  if (typeof text !== 'string') return null;
  let best = null;
  for (const x of BEGRIFFE) if (x.muster.test(text) && (!best || x.b > best.b)) best = x;
  return best;
}

// Eine Antwort auch für den Begriff einrechnen, wenn die Mathematik leicht war. p: Erwartung der Mathe-Aufgabe
// vor der Antwort. Gibt den Begriff zurück oder null.
export function rechneBegriff(stand, { text, p, richtig, antwortart, jetzt }) {
  if (!hatSchaetzung(stand) || !(p >= BEGRIFF_LEICHT)) return null;
  const x = begriffIn(text);
  if (!x) return null;
  const e = stand.schaetzung.bereiche.begriffe;
  pause(e, jetzt);
  const g = RATEN[antwortart] ?? 0;
  const pBeob = g + (1 - g) * erwartung(e.staerke, x.b);
  e.staerke += schrittweite(e.n) * ((richtig ? 1 : 0) - pBeob);
  e.n += 1;
  e.zuletzt = Number.isFinite(jetzt) ? jetzt : e.zuletzt;
  const w = ((stand.schaetzung.woerter ??= {})[x.wort] ??= { n: 0, r: 0 });
  w.n += 1;
  w.r += richtig ? 1 : 0;
  return x;
}

// Wörter, die das Kind noch nicht sicher versteht: mindestens zweimal gefragt, höchstens die Hälfte richtig.
export function unsichereWoerter(stand) {
  return Object.entries(stand?.schaetzung?.woerter ?? {}).filter(([, w]) => w.n >= 2 && w.r / w.n <= 0.5).map(([wort]) => wort);
}

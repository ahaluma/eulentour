// Gemeinsame Hilfen aller Bausteine (docs/umsetzung.md 5.6): Zahlen nach Zahlenraum, Zufall, Karten.
// Rein: kein DOM. Umgezogen aus js/orte/picknick.js (Paket 1b); die alten Orte holen sie weiter von dort.
// Dazu die zwei Zustände jedes Bausteins (Paket 1c): Verdeckt (über die Serviette der Bühne) und Kommen und
// Gehen (in der Lage: wer gerade da ist).

export const BEREICH = { 3: [1, 3], 5: [2, 5], 10: [4, 10] };
export const zw = (z, a, b) => a + Math.floor(z() * (b - a + 1));
export const muenze = (z) => z() < 0.5;

export function anzahl(z, raum, { min = 1, max = 10 } = {}) {
  const [a, b] = BEREICH[raum];
  return zw(z, Math.max(a, min), Math.max(Math.max(a, min), Math.min(b, max)));
}

// Drei Karten: die richtige Zahl und zwei typische Fehler (docs/fragen.md).
export function optionen(richtig, typischeFehler = []) {
  const werte = [richtig];
  for (const f of [...typischeFehler, richtig + 1, richtig - 1, richtig + 2, richtig - 2]) {
    if (werte.length === 3) break;
    if (f >= 1 && f <= 10 && !werte.includes(f)) werte.push(f);
  }
  werte.sort((a, b) => a - b);
  return { karten: werte.map((punkte) => ({ punkte })), richtig: werte.indexOf(richtig) };
}

// ---------- Z8 Mengen genau vergleichen: zwei knapp verschiedene Mengen

export function knapp(z, raum, nurEins = false) {
  const a = anzahl(z, raum);
  const [min, max] = BEREICH[raum];
  const moeglich = (nurEins ? [0, 0, 1, -1] : [0, 1, -1, 2, -2]).map((d) => a + d).filter((b) => b >= Math.max(1, min - 1) && b <= max);
  return muenze(z) ? { eule: a, kind: moeglich[zw(z, 0, moeglich.length - 1)] } : { kind: a, eule: moeglich[zw(z, 0, moeglich.length - 1)] };
}

// Wählt Anfang, Veränderung und Ergebnis im Zahlenraum. Das Ergebnis ist mindestens eins.
export function rechnung(z, id, raum) {
  const max = BEREICH[raum][1];
  if (id === 'Z9') {
    const dazu = muenze(z);
    const start = dazu ? zw(z, 1, max - 1) : zw(z, 2, max);
    return { start, k: 1, dazu, ergebnis: start + (dazu ? 1 : -1) };
  }
  if (id === 'Z16') {
    const k = zw(z, 2, Math.max(2, Math.min(5, max - 1)));
    const start = zw(z, 1, max - k);
    return { start, k, dazu: true, ergebnis: start + k };
  }
  const start = zw(z, Math.min(3, max), max);
  const k = zw(z, raum === 3 ? 1 : 2, start - 1);
  return { start, k, dazu: false, ergebnis: start - k };
}

// ---------- Verdeckt: eine Serviette über einem Platz, auf Wunsch mit Schild (Punktbild, wie viele darunter sind)

export const verdecke = (s, platz, schild = null) => s.decke(platz, true, { schild });
export const deckeAuf = (s, platz) => s.decke(platz, false);

// Kurz drunter schauen: aufdecken, warten, wieder zudecken.
export async function luefte(s, platz, ms = 1200) {
  s.decke(platz, false);
  await s.warte(ms);
  s.decke(platz, true);
}

// ---------- Kommen und Gehen: wer gerade da ist (lage.da, in der Reihenfolge der Sitze lage.personen)

export function kommt(lage, wer) {
  lage.personen ??= [];
  lage.da ??= [];
  if (!lage.personen.includes(wer)) lage.personen.push(wer);
  if (!lage.da.includes(wer)) lage.da = lage.personen.filter((p) => p === wer || lage.da.includes(p));
  if (lage.spaeter === wer) lage.spaeter = null;
  return lage;
}

export function geht(lage, wer) {
  lage.da = (lage.da ?? []).filter((p) => p !== wer);
  return lage;
}

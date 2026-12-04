// Die runden Bildkarten von „Gleiches Bild finden“ (Kinderzimmer) und „Doppelt“ (Pause in der Schule). Beide
// Spiele legen ihre Karten und Bilder mit diesen Rechnungen aus, damit sie gleich aussehen: Die zwei Karten
// füllen die freie Fläche so weit wie möglich aus, und die Bilder auf einer Karte sind so groß, wie es geht,
// ohne sich zu berühren. Rein: Alles ist in Einheiten gerechnet, die der Aufrufer hereinreicht.

// Bis wohin die Bilder reichen dürfen, als Anteil des Kartenradius (außen ist der grüne Rand).
export const FLAECHE = 0.94;
// Der kleinste Abstand zwischen zwei Bildern, als Anteil des Kartenradius.
const LUECKE = 0.03;

// Wie groß ein Bild auf einer Karte mit n Bildern ist (Radius, als Anteil des Kartenradius). Vier Bilder liegen
// im Quadrat, sonst eines in der Mitte und die übrigen im Kreis darum.
export function bildRadius(n) {
  if (n <= 4) return (FLAECHE - LUECKE / Math.SQRT2) / (1 + Math.SQRT2);
  // Im Kreis liegen m Bilder im Abstand d von der Mitte. Sie dürfen weder das Bild in der Mitte noch ihre
  // Nachbarn berühren, und außen nicht über FLAECHE hinaus.
  const m = n - 1, nachbar = 2 * Math.sin(Math.PI / m), r = (FLAECHE - LUECKE * Math.max(1, 1 / nachbar)) / (1 + 2 * Math.max(1, 1 / nachbar));
  return r;
}

// Wo Bild j auf einer Karte mit n Bildern liegt, als [x, y] in Kartenradien von der Kartenmitte.
export function bildPlatz(n, j) {
  const r = bildRadius(n);
  if (n <= 4) { const a = r + LUECKE / 2; return [[-a, -a], [a, -a], [-a, a], [a, a]][j]; }
  if (j === 0) return [0, 0];
  const d = FLAECHE - r, w = (Math.PI * 2 / (n - 1)) * (j - 1) - Math.PI / 2;
  return [Math.cos(w) * d, Math.sin(w) * d];
}

// Wie groß die Tippfläche eines Bildes höchstens sein darf: die halbe Strecke zum nächsten Bild auf der Karte
// (in Kartenradien). Sonst deckt die Fläche des Nachbarn das Bild zu, und ein Tipp auf das gleiche Bild zählt
// als ein anderes.
export function bildRmax(n) {
  let d = Infinity;
  for (let i = 0; i < n; i += 1) for (let j = i + 1; j < n; j += 1) {
    const [a, b] = [bildPlatz(n, i), bildPlatz(n, j)];
    d = Math.min(d, Math.hypot(a[0] - b[0], a[1] - b[1]));
  }
  return d / 2;
}

// Für HTML: Bild j als Lage in Prozent der quadratischen Kartenfläche (links, oben: die Mitte des Bildes;
// breite: sein Durchmesser).
export function bildProzent(n, j) {
  const [x, y] = bildPlatz(n, j);
  return { links: 50 + x * 50, oben: 50 + y * 50, breite: bildRadius(n) * 100 };
}

// Zwei Karten nebeneinander, so groß wie möglich, in der Fläche { x, y, b, h }. rand: Abstand zum Rand der
// Fläche, mitte: Abstand zwischen den Karten. seite und oben: Platz, den etwas anderes braucht (etwa die
// gewonnenen Karten), entweder als Streifen links und rechts oder als Streifen oben. Es gewinnt, was die
// größeren Karten gibt. Bleibt in der Breite Platz übrig, rücken die Karten etwas auseinander (bis zu 0,6 r), damit
// dazwischen etwas liegen kann. Liefert { r, karten: [[x, y], [x, y]], streifen: 'seite' | 'oben' | null }.
export function zweiKarten({ x, y, b, h }, { rand = 0, mitte = 0, seite = 0, oben = 0 } = {}) {
  const lege = (links, rechts, hoch, streifen) => {
    const breit = b - links - rechts - 2 * rand - mitte, r = Math.max(0, Math.min((hoch - 2 * rand) / 2, breit / 4));
    const cy = y + (h - hoch) + hoch / 2, cx = x + links + (b - links - rechts) / 2, d = r + (mitte + Math.min(breit - 4 * r, 0.6 * r)) / 2;
    return { r, karten: [[cx - d, cy], [cx + d, cy]], streifen };
  };
  const wahl = [lege(seite, seite, h, seite ? 'seite' : null)];
  if (oben) wahl.push(lege(0, 0, h - oben, 'oben'));
  return wahl.reduce((a, c) => (c.r > a.r + 1e-9 ? c : a));
}

// Die Dinge für den Stoff der ersten Klasse (docs/faehigkeiten.md, Abschnitt E) als SVG-Text. Der Nullpunkt
// jedes Bildes ist seine Mitte. Diese Datei fasst das DOM nicht an.

const zahl = (i, farbe, groesse = 30) => `<text x="0" y="${Math.round(groesse * 0.36)}" text-anchor="middle" font-size="${groesse}" font-weight="800" fill="${farbe}" style="font-family:inherit">${i}</text>`;

export const BILD = {
  // Ein Feld der langen Kreidereihe auf dem Spielplatz. i: die Zahl darauf.
  zahlfeld: (i = 11) => `<rect x="-30" y="-26" width="60" height="52" rx="6" fill="#ddd6b8" stroke="#fff" stroke-width="4" stroke-dasharray="10 5"/>${zahl(i, '#5a4a3a')}`,
  // Ein flacher Stein am Weg mit einer gemalten Zahl.
  zahlstein: (i = 11) => `<ellipse cx="0" cy="18" rx="30" ry="7" fill="#0002"/><path d="M-30 6 Q-32 -20 -6 -22 Q26 -24 30 -4 Q33 16 4 18 Q-28 20 -30 6Z" fill="#b9c1c8" stroke="#6f7a84" stroke-width="3" stroke-linejoin="round"/>${zahl(i, '#2b1a10', 28)}`,
};

// Halbe Breite und Höhe, für Ringe und Tippflächen.
export const MASS = { zahlfeld: [30, 26], zahlstein: [31, 22] };

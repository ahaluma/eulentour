// Die Dinge auf dem Spielplatz (docs/spielplatz-verlauf.md) als SVG-Text. Der Nullpunkt jedes Bildes ist seine
// Mitte. Ein Feld der Szene ist 60 breit. Diese Datei fasst das DOM nicht an.

export const BILD = {
  // Der flache Stein für das Hüpfkästchen.
  stein: () => `<ellipse cx="0" cy="5" rx="17" ry="6" fill="#0002"/><path d="M-16 2 Q-17 -9 -4 -10 Q12 -12 16 -2 Q18 7 2 8 Q-14 9 -16 2Z" fill="#9aa3ad" stroke="#5f6770" stroke-width="3" stroke-linejoin="round"/>
    <path d="M-8 -4 Q0 -8 8 -5" fill="none" stroke="#fff" stroke-width="3" opacity=".5" stroke-linecap="round"/>`,
  // Ein Blatt, das der Wind bringt. i: die Farbe.
  blatt: (i = 0) => {
    const f = ['#e08a2c', '#c9502e', '#d9b02f'][i % 3];
    return `<g transform="rotate(${[-20, 25, 60][i % 3]})"><path d="M-30 0 Q-12 -26 26 -6 Q34 0 26 6 Q-12 26 -30 0Z" fill="${f}" stroke="#8a4a1c" stroke-width="3" stroke-linejoin="round"/>
      <path d="M-30 0 H22 M-8 0 l10 -10 M-8 0 l10 10 M6 0 l8 -7 M6 0 l8 7" fill="none" stroke="#8a4a1c" stroke-width="2" stroke-linecap="round"/></g>`;
  },
};

// Halbe Breite und Höhe, für Ringe und Tippflächen.
export const MASS = { stein: [24, 18], blatt: [32, 22] };

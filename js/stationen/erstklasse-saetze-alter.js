// Die Sätze zum Stoff der ersten Klasse in den Sprachgruppen „klein“ (unter 4) und „gross“ (ab 6), siehe
// js/sprachgruppe.js. Bitten und Fragen an das Kind fehlen hier mit Absicht: Sie sind überall gleich.
export const KLEIN = {
  'ek.reihe.teich': ['{Schau|Schaut}, hier sind Steine mit Zahlen.', 'Die Reihe geht weiter.'],
  'ek.reihe.spielplatz': ['{Schau|Schaut}, hier sind mehr Zahlen.', 'Die Reihe geht weiter.'],
  'ek.reihe.graben': ['{Schau|Schaut}, Steine mit Zahlen.', 'Auf den Steinen sind Zahlen.'],
  'ek.reihe.bis': ['Elf, zwölf, bis zwanzig.'],
  'ek.blatt': ['Ein Blatt liegt auf der Reihe.'],
  'ek.zwischen': ['Ich suche zwischen {a} und {b}.'],
  'ek.zwischenIst': ['Zwischen {a} und {b}: die {c}.'],
  'ek.zweier': ['Jetzt hüpfen wir große Sprünge.'],
  'ek.gr.sind': ['{A} Gruppen mit {b}. Das sind {c}.'],
  'ek.falter.anders': ['Die Punkte sind verschieden.'],
  'ek.koerper.kloetze': ['Hier sind Bauklötze. Wir bauen.'],
  'ek.weg.kaefer': ['Ein Käfer krabbelt über Steine.'],
  'ek.weg.war': ['Erst {a} geradeaus. Dann nach {seite}.'],
  'ek.striche.enten': ['Jede Ente bekommt einen Strich.'],
  'ek.striche.rutschen': ['Jedes Rutschen gibt einen Strich.'],
  'ek.glas.eis': ['Der Eismann hat ein Glas.'],
  'ek.glas.ziehe': ['Ich ziehe eine Kugel. Augen zu.'],
  'ek.glas.kann': ['Eine {a} kann kommen.'],
  'ek.glas.keine': ['Eine {a} kommt nie.'],
};

export const GROSS = {
  'ek.reihe.bis': ['Elf, zwölf, und so weiter bis zwanzig. Die Reihe ist lang.'],
  'ek.zweier': ['Jetzt hüpfen wir auf jedes zweite Feld. So kommen wir schneller voran.'],
  'ek.gr.sind': ['{A} Gruppen, immer {b}. Zusammen sind es {c}. Das ist schneller als einzeln zählen.'],
  'ek.weg.kaefer': ['Ein Käfer will über die Steine krabbeln. Wir merken uns seinen Weg.'],
  'ek.glas.ziehe': ['Ich ziehe gleich eine Kugel, ohne hinzuschauen. Das ist Glückssache.'],
  'ek.glas.kann': ['Eine {a} kann herauskommen, denn im Glas ist mindestens eine.'],
  'ek.glas.keine': ['Eine {a} kommt nie heraus. Im Glas ist ja keine.'],
};

// Ab 6 Jahren: wie eine Sachgeschichte. Begründen, kleine Fakten, Fachwörter mit Erklärung, trockener Humor.
// Fehlt hier ein Satz, gilt die Fassung von GROSS.
export const SCHULE = {
  'ek.reihe.bis': ['Elf, zwölf, und so weiter bis zwanzig. Nach der Zehn ist jede Zahl zehn und noch etwas.'],
  'ek.zweier': ['Jetzt hüpfen wir auf jedes zweite Feld. In Zweierschritten ist man doppelt so schnell.'],
  'ek.gr.sind': ['{A} Gruppen, immer {b}. Zusammen sind es {c}. In Gruppen zählt man schneller als einzeln.'],
  'ek.weg.kaefer': ['Ein Käfer will über die Steine krabbeln. Wir merken uns seinen Weg, Schritt für Schritt.'],
  'ek.glas.ziehe': ['Ich ziehe gleich eine Kugel, ohne hinzuschauen. Was kommt, ist Zufall.'],
  'ek.glas.kann': ['Eine {a} kann herauskommen, weil im Glas mindestens eine ist.'],
  'ek.glas.keine': ['Eine {a} kommt nie heraus. Was nicht im Glas ist, kann man nicht ziehen.'],
};

// Vier Sprachgruppen nach dem Alter des Kindes (docs/sprache.md). Die Gruppe kommt nur aus dem Alter,
// nie aus der Mathe-Einstufung. Vorbild sind die Sendungen, die Kinder in diesem Alter am liebsten schauen.
//
//   klein   unter 4 Jahren   wie Peppa Wutz, Sandmännchen, Sendung mit dem Elefanten
//   mittel  4 Jahre          wie Paw Patrol, Sesamstraße (die Sätze in saetze.js)
//   gross   5 Jahre          wie Bluey, Sendung mit der Maus
//   schule  ab 6 Jahren      wie die Sachgeschichten der Maus, Wissen macht Ah!, Checker
//
// Fehlt einem Satz die Fassung „schule“, gilt die von „gross“, sonst die aus saetze.js.
//
// Die Bitten an das Kind (die Mathe-Aufgaben) sind in allen Gruppen wörtlich gleich. Nur das Gespräch
// drumherum ändert sich: Ankommen, Erzählen, Erklären, Rückmeldung, Abschied.

export const GRUPPEN = ['klein', 'mittel', 'gross', 'schule'];

// Ohne Alter gilt die mittlere Gruppe: Das sind die Sätze, die das Spiel bisher hatte.
export function sprachgruppe(alter) {
  if (typeof alter !== 'number' || Number.isNaN(alter)) return 'mittel';
  if (alter < 4) return 'klein';
  if (alter < 5) return 'mittel';
  if (alter < 6) return 'gross';
  return 'schule';
}

// Eltern (und Tests) können die Gruppe im Profil festlegen: profil.sprache. Sonst entscheidet das Alter.
export const gruppeVon = (stand) => (GRUPPEN.includes(stand?.profil?.sprache) ? stand.profil.sprache : sprachgruppe(stand?.profil?.alter));
// Beim Prüfen denkt die Eule ab fünf Jahren laut, was herauskommen müsste („Eine ist dazugekommen. Dann müssten es
// eins mehr sein.“). Jüngere Kinder hören nur, wie sie nachzählt (docs/sprache.md, „Prüfen statt glauben“).
export const nenntRegel = (stand) => ['gross', 'schule'].includes(gruppeVon(stand));

// Regeln je Gruppe. woerter: höchstens so viele Wörter je Satz (der Name zählt nicht).
// saetze: höchstens so viele Sätze am Stück. kurz: Zwei Sätze sind in der kleinen Gruppe nur erlaubt,
// wenn beide zusammen höchstens so viele Wörter haben („Blau. Die ist für dich.“).
// nebensatz: ob „weil“, „wenn“, „dass“ und Relativsätze vorkommen dürfen.
// tempo: Faktor auf das Sprechtempo jeder Figur (js/stimmen.js), damit die Stimmen verschieden bleiben.
// pause: zusätzliche Stille nach jedem Satz in Millisekunden.
export const REGELN = {
  klein: { woerter: 6, saetze: 2, kurz: 7, nebensatz: false, tempo: 0.85, pause: 500 },
  mittel: { woerter: 10, saetze: 2, kurz: Infinity, nebensatz: true, tempo: 1, pause: 0 },
  gross: { woerter: 12, saetze: 3, kurz: Infinity, nebensatz: true, tempo: 1.04, pause: 0 },
  schule: { woerter: 14, saetze: 3, kurz: Infinity, nebensatz: true, tempo: 1.1, pause: 0 },
};

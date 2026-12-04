// Gelegenheiten am Weg: Teil der Landschaft zwischen Wegweiser und Station. Die Figuren nutzen eine Gelegenheit
// für höchstens eine beiläufige Frage. Das misst Ankerfähigkeiten unsichtbar und stellt die Stellschrauben der
// nächsten Station ein. Beschreibung: docs/modell.md und docs/datenmodell.md
//
//   wo            an welchen Wegen sie stehen kann: 'kreuzung-<station>' oder ein Querweg 'picknick-spielplatz'
//   anzahl        Stellschraube: wie viele zu sehen sind (der Lernstand wählt, das Gedächtnis hält es glaubwürdig)
//   anker         welche Ankerleitern sie prüfen kann
//   hoechstens    höchstens so viele Fragen je Begegnung (immer 1)
//   satz          wie eine Figur beiläufig fragt (Grundfassung, mittlere Altersgruppe)
export default [
  {
    id: 'schafe', name: 'Schafe auf der Weide',
    wo: ['kreuzung-picknick', 'kreuzung-zuhause', 'picknick-spielplatz'],
    anzahl: { von: 2, bis: 20 }, anker: ['zaehlen'], hoechstens: 1,
    satz: 'Schau mal, Schafe! Wie viele sind das?',
  },
  {
    id: 'voegel', name: 'Vögel auf dem Zaun',
    wo: ['kreuzung-spielplatz', 'kreuzung-teich', 'picknick-spielplatz'],
    anzahl: { von: 2, bis: 10 }, anker: ['zaehlen', 'zahlwortreihe'], hoechstens: 1,
    satz: 'Da sitzen Vögel auf dem Zaun. Zählst du sie?',
  },
  {
    id: 'kuehe', name: 'Kühe am Bach',
    wo: ['kreuzung-teich', 'kreuzung-zuhause', 'picknick-spielplatz'],
    anzahl: { von: 2, bis: 20 }, anker: ['zaehlen'], hoechstens: 1,
    satz: 'Die Kühe sind heute am Bach. Wie viele sind es?',
  },
];

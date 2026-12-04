// Stationen: die Orte der Spielwelt. Jede Station bietet ein Setup, in dem ein oder mehrere Vorhaben möglich sind.
// Beschreibung: docs/modell.md und docs/datenmodell.md
//
// Eine Station:
//   id, name, art      kreuzung | ort | weg | geheim (wie inhalt/welt.js)
//   wunsch             was die Eule am Wegweiser sagt, wenn sie hierhin möchte
//   begrenzen          fragen: höchstens so viele gewertete Fragen an das Kind je Besuch (kontrolliertes Wachstum)
//   setup              was bereitsteht, mit seinen Stellschrauben
//
// Eine Stellschraube:
//   id, was
//   von, bis | werte   der Bereich, den die Station vorgibt
//   lernstand: true    der Lernstand stellt sie ein, damit passende Fragen möglich werden
//   gedaechtnis: true  das Gedächtnis der Welt hält sie glaubwürdig (sie springt nicht ohne Grund von Tag zu Tag)

const zahlenraum = (werte) => ({ id: 'zahlenraum', was: 'Größe der Mengen, um die es geht', werte, lernstand: true });
const gaeste = (von, bis) => ({ id: 'gaeste', was: 'Gäste, die mitkommen', von, bis, gedaechtnis: true });

export default [
  {
    id: 'kreuzung', name: 'Kreuzung', art: 'kreuzung',
    begrenzen: { fragen: 3 },
    setup: {
      id: 'kreuzung', name: 'Bank und Wegweiser',
      stellschrauben: [zahlenraum([3, 5]), gaeste(1, 4)],
      vorhaben: ['K1'],
    },
  },
  {
    id: 'picknick', name: 'Picknickwiese', art: 'ort',
    wunsch: ['Lass uns zur Wiese gehen. Ich habe Kekse dabei.', 'Ich möchte zur Wiese. Da ist so viel Platz.'],
    begrenzen: { fragen: 3 },
    setup: {
      id: 'picknick', name: 'Decke, Tablett und Apfelbaum',
      stellschrauben: [
        zahlenraum([3, 5, 10, 20]),
        gaeste(0, 4),
        { id: 'stuecke', was: 'Kekse auf dem Tablett', von: 1, bis: 20, lernstand: true },
        { id: 'becher', was: 'Form der Saftbecher', werte: ['gleich', 'schmal und breit'] },
        { id: 'aepfel', was: 'Äpfel am Baum', von: 10, bis: 20, lernstand: true },
        { id: 'muster', was: 'Länge des Musters der Girlande', von: 2, bis: 3, lernstand: true },
      ],
      vorhaben: ['PK', 'P3', 'P5', 'P6'],
    },
  },
  {
    id: 'spielplatz', name: 'Spielplatz', art: 'ort',
    wunsch: ['Ich möchte rutschen.', 'Lass uns zum Spielplatz gehen. Ich möchte hüpfen.'],
    begrenzen: { fragen: 3 },
    setup: {
      id: 'spielplatz', name: 'Rutsche, Eisstand, Froschteich, Wippe',
      stellschrauben: [
        zahlenraum([3, 5, 10]),
        gaeste(0, 4),
        { id: 'schlange', was: 'Kinder in der Reihe an der Rutsche oder am Eisstand', von: 2, bis: 10, lernstand: true },
        { id: 'kugeln', was: 'Eiskugeln', von: 1, bis: 10, lernstand: true },
        { id: 'seerosen', was: 'Seerosen mit Zahlen im Froschteich', werte: [10, 20], lernstand: true },
      ],
      vorhaben: ['S1', 'S2', 'S3', 'S4'],
    },
  },
  {
    id: 'teich', name: 'Teich', art: 'ort',
    wunsch: ['Ich möchte zum Teich. Die Enten warten bestimmt.', 'Lass uns zum Teich gehen. Ich habe Brot dabei.'],
    begrenzen: { fragen: 3 },
    setup: {
      id: 'teich', name: 'Teich mit zwei Buchten, Schilf und Graben',
      stellschrauben: [
        zahlenraum([3, 5, 10, 20]),
        gaeste(0, 4),
        { id: 'enten', was: 'Enten auf dem Teich', von: 1, bis: 20, lernstand: true, gedaechtnis: true },
        { id: 'brot', was: 'Stücke Brot', von: 1, bis: 10, lernstand: true },
        { id: 'stoecke', was: 'Stöcke für den Graben', von: 2, bis: 5 },
      ],
      vorhaben: ['T1', 'T2'],
    },
  },
  {
    id: 'bach', name: 'Bach', art: 'weg',
    begrenzen: { fragen: 3 },
    setup: {
      id: 'bach', name: 'Bach mit kaputter Brücke',
      stellschrauben: [
        gaeste(0, 4),
        { id: 'bretter', was: 'Bretter der Brücke', von: 4, bis: 20, lernstand: true },
        { id: 'muster', was: 'Länge des Musters im Geländer', von: 2, bis: 3, lernstand: true },
      ],
      vorhaben: ['W1'],
    },
  },
  {
    id: 'zuhause', name: 'Zuhause', art: 'ort',
    wunsch: ['Ich möchte nach Hause. Ich habe Hunger.', 'Lass uns nach Hause gehen. Da ist es gemütlich.'],
    begrenzen: { fragen: 3 },
    setup: {
      id: 'zuhause', name: 'Küche und Kinderzimmer',
      stellschrauben: [
        zahlenraum([3, 5, 10, 20]),
        gaeste(0, 4),
        { id: 'eier', was: 'Eier im Karton', von: 1, bis: 10, lernstand: true, gedaechtnis: true },
        { id: 'stuehle', was: 'Stühle am Tisch', von: 2, bis: 6, gedaechtnis: true },
      ],
      vorhaben: ['H1', 'H2', 'H3'],
    },
  },
  {
    id: 'baumhaus', name: 'Baumhaus', art: 'geheim',
    begrenzen: { fragen: 2 },
    setup: {
      id: 'baumhaus', name: 'Das geheime Baumhaus der Eule',
      stellschrauben: [
        zahlenraum([3, 5, 10]),
        gaeste(0, 0),
        { id: 'paare', was: 'Paare im Memory', werte: [3, 6], lernstand: true, gedaechtnis: true },
        { id: 'kugeln', was: 'Kugeln im Automaten', von: 5, bis: 10, lernstand: true },
      ],
      vorhaben: ['B1', 'B2'],
    },
  },
];

// Wege: Jeder Ort hängt an der Kreuzung. Querwege verbinden zwei Orte direkt über eine Wegstation.
export const QUERWEGE = [{ von: 'picknick', nach: 'spielplatz', ueber: 'bach' }];

// Vorhaben, die an jeder Station vorkommen können (ueberall: true in vorhaben.js).
export const UEBERALL = ['U1'];

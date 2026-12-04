// Perspektiven: wie eine Fähigkeit gefragt wird. Eine Frage gehört zu genau einer Fähigkeit und einer Perspektive.
// rang: Reihenfolge beim Lernen (0 zuerst). Beschreibung: docs/datenmodell.md
export default [
  { id: 'Ma', name: 'Machen', was: 'selbst handeln', rang: 0 },
  { id: 'Er', name: 'Erkennen', was: 'eine Lage beurteilen', rang: 0 },
  { id: 'Vo', name: 'Vorhersagen', was: 'sagen, was gleich passiert, bevor es passiert', rang: 1 },
  { id: 'Pr', name: 'Prüfen', was: 'eine Behauptung einer Figur beurteilen', rang: 1 },
  { id: 'An', name: 'Anwenden', was: 'dasselbe in einer neuen Lage', rang: 2 },
];

// Altersgruppen bestimmen, WIE eine Frage klingt (Stil, Wortwahl, Satzlänge, Begriffe, Tempo).
// Dieselben Gruppen wie js/sprachgruppe.js. ersatz: welche Gruppe gilt, wenn eine Formulierung fehlt.
export const ALTERSGRUPPEN = [
  { id: 'klein', alter: 'unter 4', ersatz: 'mittel' },
  { id: 'mittel', alter: '4', ersatz: null },
  { id: 'gross', alter: '5', ersatz: 'mittel' },
  { id: 'schule', alter: 'ab 6', ersatz: 'gross' },
];

export const BEREICHE = [
  { id: 'zahl', name: 'Zahl und Menge' },
  { id: 'muster', name: 'Muster' },
  { id: 'raum', name: 'Raum und Form' },
  { id: 'groessen', name: 'Größen und Messen' },
];

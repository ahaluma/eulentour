// Ankerfähigkeiten: Fähigkeiten, die sich mit wenigen Fragen prüfen lassen. Eine Leiter ordnet sie von leicht
// nach schwer. Die Einstufung beginnt in der Mitte und springt hoch oder runter (js/ankerprobe.js).
// Das Ergebnis ist ein vorläufiger Startwert. Beschreibung: docs/modell.md und docs/datenmodell.md
//
//   stufen  Fähigkeiten von leicht nach schwer; wer eine Stufe kann, kann die darunter
//   frage   je Stufe die Frage, mit der sie geprüft wird (eine Antwort, wenig Raten)
export default [
  {
    id: 'zaehlen', name: 'Zählen: wie viele sind es?',
    stufen: ['Z6-3', 'Z6-5', 'Z6-10', 'Z21'],
    frage: { 'Z6-3': 'Z6-3·Er', 'Z6-5': 'Z6-5·Er', 'Z6-10': 'Z6-10·Er', Z21: 'Z21·Ma' },
  },
  {
    id: 'zahlwortreihe', name: 'Zahlwortreihe: weiter aufsagen',
    stufen: ['Z3-3', 'Z3-5', 'Z3-10', 'Z21'],
    frage: { 'Z3-3': 'Z3-3·Ma', 'Z3-5': 'Z3-5·Ma', 'Z3-10': 'Z3-10·Ma', Z21: 'Z21·Ma' },
  },
];

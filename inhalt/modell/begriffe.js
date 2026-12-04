// Begriffe: Wörter, die ein Kind verstehen muss, um eine Frage zu verstehen (Mathe-Wortliste, inhalt/woerter.js,
// und die Begriffe der Schätzung, docs/lernmodell.md#begriffe). Eine Frage trägt die Begriffe, die in ihren
// Formulierungen vorkommen; alle Formulierungen einer Frage brauchen dieselben, sonst wären sie nicht gleich schwer.
//   muster   woran man den Begriff in einem Satz erkennt
//   seit     die Fähigkeit, in der das Wort eingeführt wird (Familie)
//   alter    Schwierigkeit des Worts in Jahren, wo die Schätzung sie kennt
export default [
  { id: 'mehr', muster: /\bmehr\b/i, seit: 'Z1', alter: 3.5 },
  { id: 'weniger', muster: /\bweniger\b/i, seit: 'Z1', alter: 4 },
  { id: 'wie viele', muster: /\bwie viele\b/i, seit: 'Z6' },
  { id: 'gleich viele', muster: /\bgleich viele\b/i, seit: 'Z8', alter: 4.5 },
  { id: 'genauso viele', muster: /\bgenauso viele\b/i, seit: 'Z2' },
  { id: 'dazu', muster: /\bdazu\b/i, seit: 'Z16' },
  { id: 'weg', muster: /\bweg\b/, seit: 'Z17' },
  { id: 'übrig', muster: /\bübrig\b/i, seit: 'Z17' },
  { id: 'zusammen', muster: /\bzusammen\b/i, seit: 'Z14' },
  { id: 'fehlt', muster: /\bfehl(t|en)\b/i, seit: 'M4' },
  { id: 'jeder', muster: /\bjede[rsmn]?\b/i, seit: 'Z12' },
  { id: 'erste', muster: /\berste[rnms]?\b/i, seit: 'Z11', alter: 4.5 },
  { id: 'zweite', muster: /\bzweite[rnms]?\b/i, seit: 'Z11' },
  { id: 'dritte', muster: /\bdritte[rnms]?\b/i, seit: 'Z11' },
  { id: 'letzte', muster: /\bletzte[rnms]?\b/i, seit: 'Z11', alter: 4.5 },
  { id: 'als Nächstes', muster: /\bals Nächstes\b/i, seit: 'M3' },
  { id: 'unter', muster: /\bunter (den|dem|die|das|der)\b/i, seit: 'R1', alter: 3.5 },
  { id: 'neben', muster: /\bneben\b/i, seit: 'R1', alter: 4 },
  { id: 'vor', muster: /\bvor (den|dem|die|das|der|dir|ihm|ihr)\b/i, seit: 'R2', alter: 4 },
  { id: 'hinter', muster: /\bhinter\b/i, seit: 'R2', alter: 4 },
  { id: 'zwischen', muster: /\bzwischen\b/i, seit: 'R2', alter: 4.5 },
  { id: 'links', muster: /\blinks\b/i, seit: 'R3' },
  { id: 'rechts', muster: /\brechts\b/i, seit: 'R3' },
  { id: 'Kreis', muster: /\bKreis\b/, seit: 'R4' },
  { id: 'Dreieck', muster: /\bDreiecke?n?\b/, seit: 'R4' },
  { id: 'Quadrat', muster: /\bQuadrate?\b/, seit: 'R4' },
  { id: 'länger', muster: /\blänger\b/i, seit: 'G1', alter: 3.5 },
  { id: 'kürzer', muster: /\bkürzer\b/i, seit: 'G1', alter: 4 },
  { id: 'schwerer', muster: /\bschwerer\b/i, seit: 'G3', alter: 4 },
  { id: 'leichter', muster: /\bleichter\b/i, seit: 'G3', alter: 4.5 },
  { id: 'nicht', muster: /\bnicht\b/i, alter: 4 },
];

// Die Begriffe in einem Satz, sortiert.
export function begriffeIn(liste, satz) {
  return liste.filter((b) => b.muster.test(satz)).map((b) => b.id).sort();
}

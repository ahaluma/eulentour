// Welche Figuren eine Frage stellen dürfen, und bei Prüfen-Fragen, wer die Behauptung aufstellt.
// Die fragende Figur sorgt für Abwechslung (docs/modell.md, Punkt 10). Im Satz steht dafür {Wer}.
// Beschreibung: docs/datenmodell.md#fragen
//   fragt      wer die Frage an das Kind richtet
//   behauptet  bei Prüfen: wer etwas behauptet, das das Kind beurteilt (kann sich irren)

// Grundregel je Perspektive
export const JE_PERSPEKTIVE = {
  Ma: { fragt: ['eule', 'gast'] },
  Er: { fragt: ['eule', 'gast'] },
  Vo: { fragt: ['eule', 'gast'] },
  Pr: { fragt: ['eule', 'gast'], behauptet: ['eule', 'gast'] },
  An: { fragt: ['eule', 'gast'] },
};

// Ausnahmen je Familie und Perspektive
export const AUSNAHMEN = {
  // Mitzählen: Die Eule zählt im Takt, das Kind tippt mit; das kann nur die Eule führen.
  'Z3·Ma': { fragt: ['eule'] }, 'Z4·Ma': { fragt: ['eule'] }, 'Z21·Ma': { fragt: ['eule'] }, 'Z18·Ma': { fragt: ['eule'] },
  // Kurz zeigen und verdecken: Die Eule hält das Bild.
  'Z2·Er': { fragt: ['eule'] }, 'Z13·Er': { fragt: ['eule'] },
  // Ein Gast irrt sich beim Zählen nicht absichtlich vor dem Kind; vorzählen und sich verzählen tut die Eule.
  'Z3·Pr': { fragt: ['eule'], behauptet: ['eule'] }, 'Z4·Pr': { fragt: ['eule'], behauptet: ['eule'] }, 'Z21·Pr': { fragt: ['eule'], behauptet: ['eule'] },
  // Muster vormachen, messen und Uhr lesen: Die Eule baut, misst und liest vor.
  'M2·Ma': { fragt: ['eule'] }, 'G5·Ma': { fragt: ['eule'] },
};

export const FIGUREN = ['eule', 'gast'];

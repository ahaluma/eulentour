// Einstufung über Ankerfähigkeiten (docs/modell.md, Punkt 11; Leitern in inhalt/modell/anker.js).
// Man beginnt in der Mitte der Leiter und springt hoch oder runter, bis die Grenze feststeht. Wer eine Stufe
// kann, kann die darunter. Das Ergebnis ist ein vorläufiger Startwert.
//
// Der Stand einer Probe ist klein, damit das Gedächtnis der Welt ihn über Tage halten kann (Eintrag „anker“):
//   { unten, oben }  unten: höchste Stufe, die das Kind kann (-1: keine), oben: niedrigste, die es nicht kann
//                    (Länge der Leiter: keine). Die Grenze steht fest, wenn oben − unten = 1.
// Jede Antwort kann von überall kommen: aus einer Station oder einer Gelegenheit am Weg.

export function neueProbe(leiter) {
  return { unten: -1, oben: leiter.stufen.length };
}

export function fertig(probe) {
  return probe.oben - probe.unten <= 1;
}

// Die Stufe, die als Nächstes gefragt wird: die Mitte zwischen den Grenzen. null, wenn die Grenze feststeht.
export function naechsteStufe(leiter, probe) {
  if (fertig(probe)) return null;
  return leiter.stufen[Math.floor((probe.unten + probe.oben + 1) / 2)];
}

// Trägt eine Antwort ein. Eine Antwort zu einer Stufe außerhalb der offenen Spanne ändert nichts.
export function merkeAntwort(leiter, probe, faehigkeit, richtig) {
  const i = leiter.stufen.indexOf(faehigkeit);
  if (i < 0 || i <= probe.unten || i >= probe.oben) return probe;
  return richtig ? { ...probe, unten: i } : { ...probe, oben: i };
}

// Der vorläufige Startwert: die Stufen, die das Kind kann, und die, die als Nächstes dran ist.
export function startwert(leiter, probe) {
  return {
    kann: leiter.stufen.slice(0, probe.unten + 1),
    naechste: leiter.stufen[probe.unten + 1] ?? null,
    sicher: fertig(probe),
  };
}

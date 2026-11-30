// Einstufung: schnell und ohne Testgefühl den Startpunkt finden
// (Konzept 21 und 24, E13, docs/bauplan.md Abschnitt 5).
import {
  alleSchluessel, alterVon, vorstufen, alleVorstufen, alleAbhaengigen,
  nimmAn, nimmZurueck, schluessel, teile,
} from './lernstand.js';

// Schritt 1: Das Alter setzt den Startwert. Angenommen wird nur, was mindestens
// zwei Jahre unter dem Alter liegt (E29) und dessen Vorstufen ebenfalls angenommen sind.
export const ALTER_ABSTAND = 2;
export function nachAlter(inhalt, stand, alter) {
  const angenommen = new Set();
  let gewachsen = true;
  while (gewachsen) {
    gewachsen = false;
    for (const key of alleSchluessel(inhalt)) {
      if (angenommen.has(key)) continue;
      const f = inhalt.faehigkeit[teile(key).id];
      if (!f.kern || alterVon(inhalt, key) > alter - ALTER_ABSTAND) continue;
      if (!vorstufen(inhalt, key).every((v) => angenommen.has(v))) continue;
      angenommen.add(key);
      gewachsen = true;
    }
  }
  for (const key of angenommen) nimmAn(stand, key);
  return angenommen;
}

// Schritt 2: zwei kurze Handlungen im Picknick.
// Erst „Gib der Eule n Kekse“ mit n = 3, 5, 8, dann „Wer hat mehr?“.
const GIB = [
  { n: 3, raum: 3 },
  { n: 5, raum: 5 },
  { n: 8, raum: 10 },
];

export function neueEinstufung(inhalt, stand) {
  let stufe = 0;
  let geschafft = -1; // Index in GIB
  let phase = 'gib';

  function schliesseGibAb() {
    GIB.forEach(({ raum }, i) => {
      const key = schluessel('Z5', raum);
      if (i <= geschafft) {
        nimmAn(stand, key);
        for (const v of alleVorstufen(inhalt, key)) nimmAn(stand, v);
      } else {
        nimmZurueck(stand, key);
        for (const a of alleAbhaengigen(inhalt, key)) nimmZurueck(stand, a);
      }
    });
    phase = geschafft >= 0 ? 'mehr' : 'fertig';
  }

  return {
    get fertig() {
      return phase === 'fertig';
    },
    naechste() {
      if (phase === 'gib') return { frage: 'Z5·Ma', n: GIB[stufe].n, raum: GIB[stufe].raum };
      if (phase === 'mehr') return { frage: 'Z8·Er', raum: GIB[geschafft].raum };
      return null;
    },
    antwort(richtig) {
      if (phase === 'gib') {
        if (richtig) {
          geschafft = stufe;
          if (stufe < GIB.length - 1) stufe += 1;
          else schliesseGibAb();
        } else {
          schliesseGibAb();
        }
        return;
      }
      if (phase === 'mehr') {
        const key = schluessel('Z8', GIB[geschafft].raum);
        if (richtig) {
          nimmAn(stand, key);
          for (const v of alleVorstufen(inhalt, key)) nimmAn(stand, v);
        } else {
          nimmZurueck(stand, key);
          for (const a of alleAbhaengigen(inhalt, key)) nimmZurueck(stand, a);
        }
        phase = 'fertig';
      }
    },
  };
}

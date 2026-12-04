// Zustandsmodell des Picknicks (Vorhaben PK). Beschreibung: docs/datenmodell.md#zustände-in-einem-vorhaben
// Nachgebaut nach dem laufenden Picknick (js/stationen/picknick/gespraech.js): erste Frage, freies Verteilen,
// zwei bis vier Gespräche über die Verteilung, essen.
//
// Zustand (klein, nur was für Fragen zählt):
//   teil      wo im Vorhaben wir sind; ein Wechsel des Teils ist ein Treffpunkt
//   start     Stück auf dem Tablett am Anfang (Stellschraube „stuecke“)
//   tablett   Stück, die noch auf dem Tablett liegen
//   teller    Stück je Teller: kind, eule und, wenn ein Gast da ist, gast
//   gespraeche  welche Gespräche schon waren (jedes höchstens einmal)
//
// Ein Ereignis:
//   id        wie in inhalt/modell/vorhaben.js
//   teil      in welchem Teil es vorkommt
//   art       frage | handlung
//   wenn(z)   Bedingung: Ist das Ereignis in diesem Zustand möglich? (die Situation)
//   dann(z)   Wirkung: der neue Zustand, oder eine Liste möglicher neuer Zustände (das Kind wählt frei).
//             Die Wirkung hängt nie von der Antwort ab: Nach jeder Antwort geht es am selben Punkt weiter
//             (Zusammenführen).
//   notausgang  das Ereignis geht auch, wenn wenn(z) nicht gilt, aber sonst nichts mehr möglich ist
//   zahl(z)   die Zahl, um die es in der Frage geht; sie bestimmt den Zahlenraum der Fragen

export const GESPRAECHE = [2, 4]; // mindestens, höchstens so viele Gespräche nach dem Verteilen (Begrenzen)

const teller = (z) => Object.values(z.teller);
const gleich = (z) => teller(z).every((x) => x === teller(z)[0]);
const max = (z) => Math.max(...teller(z));
const min = (z) => Math.min(...teller(z));
const neu = (z, aenderung) => ({ ...z, teller: { ...z.teller }, gespraeche: [...z.gespraeche], ...aenderung });

// Die Lage nach dem Verteilen, wie im Spiel (lageArt): gleich oder nicht, Rest oder nicht.
export function lage(z) {
  return `${gleich(z) ? 'gleich' : 'mehr'}${z.tablett ? 'Rest' : 'Leer'}`;
}

// Alle Arten, die Stücke auf die Teller zu legen. Das Kind verteilt frei; es gibt keine falsche Verteilung.
function verteilungen(z) {
  const wer = Object.keys(z.teller), ergebnis = [];
  const lege = (i, uebrig, teller) => {
    if (i === wer.length) { ergebnis.push(neu(z, { teil: 'reden', tablett: uebrig, teller })); return; }
    for (let k = 0; k <= uebrig; k++) lege(i + 1, uebrig - k, { ...teller, [wer[i]]: k });
  };
  lege(0, z.tablett, {});
  return ergebnis.filter((x) => x.tablett < z.tablett); // mindestens ein Stück liegt auf einem Teller
}

const gespraech = (id, wenn, dann = (z) => z, zahl = max) => ({
  id, teil: 'reden', art: 'frage', zahl,
  wenn: (z) => !z.gespraeche.includes(id) && z.gespraeche.length < GESPRAECHE[1] && wenn(z),
  dann: (z) => { const n = neu(dann(z)); n.gespraeche = [...z.gespraeche, id]; return n; },
});

export default {
  vorhaben: 'PK',
  start: ({ stuecke, gaeste }) => ({
    teil: 'anfang', start: stuecke, tablett: stuecke,
    teller: gaeste ? { kind: 0, eule: 0, gast: 0 } : { kind: 0, eule: 0 }, gespraeche: [],
  }),
  // Proben für das Werkzeug: Werte aus dem Bereich der Stellschrauben (inhalt/modell/stationen.js).
  proben: [{ stuecke: 4, gaeste: 0 }, { stuecke: 6, gaeste: 1 }, { stuecke: 9, gaeste: 1 }, { stuecke: 12, gaeste: 0 }, { stuecke: 15, gaeste: 1 }],
  // Wann zwei Zustände für die Welt derselbe sind (Zusammenführen): Die genauen Zahlen auf den Tellern
  // zählen nicht, nur die Lage, wer da ist, was schon besprochen wurde und wie oft das Kind dran war.
  // Die Reihenfolge der Gespräche zählt nicht, nur welche schon waren.
  schluessel: (z) => [z.teil, z.teil === 'anfang' || z.teil === 'verteilen' ? '' : lage(z), 'gast' in z.teller ? 'gast' : 'ohne', [...z.gespraeche].sort().join('+')].join('|'),
  // Gröber, für das Bild: nur Teil und Lage.
  bild: (z) => (z.teil === 'reden' ? lage(z) : z.teil),
  bildNamen: {
    anfang: 'Anfang: Tablett voll', verteilen: 'Kind verteilt frei', ende: 'Essen',
    gleichLeer: 'gleich viele, Tablett leer', gleichRest: 'gleich viele, Rest auf dem Tablett',
    mehrLeer: 'nicht gleich viele, Tablett leer', mehrRest: 'nicht gleich viele, Rest auf dem Tablett',
  },
  // Höchstens so viele Fragen auf einem Weg: die erste Frage und die Gespräche. Davon gehen beim Laufen
  // höchstens begrenzen.fragen der Station an das Kind, die übrigen an die Runde.
  hoechstensFragen: 1 + GESPRAECHE[1],
  ereignisse: [
    { id: 'PK.menge', teil: 'anfang', art: 'frage', zahl: (z) => z.start,
      wenn: (z) => !(z.start >= 11 && z.start <= 19), dann: (z) => neu(z, { teil: 'verteilen' }) },
    { id: 'PK.zehner', teil: 'anfang', art: 'frage', zahl: (z) => z.start,
      wenn: (z) => z.start >= 11 && z.start <= 19, dann: (z) => neu(z, { teil: 'verteilen' }) },
    { id: 'PK.verteilen', teil: 'verteilen', art: 'handlung', wenn: () => true, dann: verteilungen },
    gespraech('PK.teller', (z) => max(z) >= 1),
    gespraech('PK.rest', (z) => z.tablett >= 1, undefined, (z) => z.tablett),
    gespraech('PK.mehr', (z) => !(gleich(z) && z.tablett > 0)),
    // Einer bekommt eines dazu: vom Tablett, sonst von dem, der am meisten hat. Die Lage ändert sich.
    gespraech('PK.geben', (z) => !gleich(z), (z) => {
      const n = neu(z), arm = Object.keys(n.teller).find((w) => n.teller[w] === min(z));
      if (n.tablett) n.tablett -= 1;
      else n.teller[Object.keys(n.teller).find((w) => n.teller[w] === max(z))] -= 1;
      n.teller[arm] += 1;
      return n;
    }, (z) => max(z) + 1),
    gespraech('PK.gleich', (z) => gleich(z) && z.tablett === 0 && max(z) >= 2),
    // Gerecht teilen: Alle bekommen gleich viele, was nicht aufgeht, bleibt auf dem Tablett.
    gespraech('PK.gerecht', (z) => (gleich(z) && z.tablett > 0) || (!gleich(z) && z.tablett === 0), (z) => {
      const n = neu(z), wer = Object.keys(n.teller), alle = z.tablett + teller(z).reduce((a, b) => a + b, 0);
      for (const w of wer) n.teller[w] = Math.floor(alle / wer.length);
      n.tablett = alle % wer.length;
      return n;
    }, () => null),
    // Genug geredet. notausgang: geht auch früher, wenn sonst nichts mehr möglich ist (nie eine Sackgasse).
    { id: 'PK.essen', teil: 'reden', art: 'handlung', notausgang: true, wenn: (z) => z.gespraeche.length >= GESPRAECHE[0],
      dann: (z) => neu(z, { teil: 'ende' }) },
  ],
};

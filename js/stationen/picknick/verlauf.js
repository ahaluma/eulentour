// Das Picknick nach dem freigegebenen Verlauf (docs/picknick-verlauf.md, docs/neubau.md Abschnitt 13): ein
// durchgehender Besuch aus Teilen in fester Reihenfolge, von der leeren Wiese bis zur leeren Wiese. Jeder
// Teil hat mehrere Fassungen. Paket Q3 baut die Teile ohne Mathe; zwischen Tablett und Essen verteilt die
// Eule reihum. Teil 4 bis 6 (erste Frage, der Spieler verteilt, Gespräch) kommen mit Paket Q4 an die Stelle
// von „teilen“.
//
// Anlass: Eule, Spieler und höchstens ein Gast machen Picknick. Anfangszustand: eine leere Wiese mit Baum
// und Mülleimer; alle warten links außerhalb des Bildes, jeder mit Rucksack, die Eule mit dem Korb, einer
// mit der gerollten Decke. Endzustand: Die Wiese ist leer wie am Anfang, alles ist eingepackt, die Tücher
// sind im Mülleimer, niemand ist mehr da.
import { picknickstelle } from '../../quer/kulissen/picknick.js';
import { SPIELER } from '../../lernstand.js';
import saetze from './saetze.js';
import { losePicknick, gedaechtnis, anzahl } from './besuch.js';
import { ankommen, decke } from './teile/ankommen.js';
import { auspacken, tablett } from './teile/auspacken.js';
import { teilen, essen } from './teile/essen.js';
import { aufraeumen, weiter } from './teile/aufraeumen.js';

export const VORHABEN = { id: 'PK', platz: 'picknick', gewand: 'picknick', schritte: [] };
// Solange das Picknick keine Fragen hat, bringt das Vorhaben nichts Eigenes mit.
export const SKRIPT = { id: 'PK', ersetzt: [], lagen: {}, saetze: {} };

export default {
  platz: 'picknick',
  saetze,

  anfang(lage, besuch) {
    lage.gaeste = lage.gaeste.slice(0, 1); // höchstens ein Gast
    lage.pk = losePicknick(besuch.stand, lage.gaeste, besuch.zufall);
    Object.assign(lage.pk, { merk: gedaechtnis(besuch.stand), zufall: besuch.zufall });
  },

  // Der Anfangszustand, ohne dass Zeit vergeht: Alle warten links außerhalb des Bildes mit ihren Sachen.
  async aufbau(b, lage) {
    const { da, ding, gast, traeger } = lage.pk;
    await b.zeigeStation(picknickstelle(gast));
    await b.setzeFigur('eule', 'eule', { draussen: true });
    await b.setzeFigur(SPIELER, 'spieler', { draussen: true });
    if (gast) await b.setzeFigur(gast, 0, { draussen: true });
    for (const [i, wer] of da.entries()) {
      ding.rucksack[wer] = await b.hole('rucksack', 'links', { i });
      await b.nimm(wer, ding.rucksack[wer], { sofort: true });
    }
    ding.korb = await b.hole('korb', 'links');
    await b.nimm('eule', ding.korb, { sofort: true });
    ding.decke = await b.hole('rolle', 'links');
    await b.nimm(traeger, ding.decke, { sofort: true });
  },

  teile: [ankommen, decke, auspacken, tablett, teilen, essen, aufraeumen, weiter],

  // Die Wiese ist leer wie am Anfang.
  ende(lage) {
    const { ding, da, tuecherWeg } = lage.pk;
    const liegt = ['tablett', ...da].filter((wo) => anzahl(lage, wo));
    if (liegt.length) throw new Error(`Am Ende liegt noch etwas: ${liegt.join(', ')}`);
    if (!tuecherWeg) throw new Error('Am Ende liegen noch Tücher auf der Wiese.');
    if (ding.tablett || ding.dose) throw new Error('Tablett oder Dose sind nicht im Korb.');
    for (const wer of da) if (ding.teller[wer] || ding.becher[wer]) throw new Error(`${wer} hat nicht eingepackt.`);
  },
};

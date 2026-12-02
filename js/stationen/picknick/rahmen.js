// Der Rahmen der Picknickwiese (docs/neubau.md, Abschnitt 5): Er trägt jeden Besuch von der Ankunft bis zum
// Abschied. Jede Lage steht hier in einer Kurzform, in der die Eule alles selbst tut. Das gewählte Vorhaben
// ersetzt eine davon durch seine ausführlichen Lagen.
//
// Anlass: Die Eule lädt zum Picknick ein. Anfangszustand: Eule und Spieler sitzen an der Decke, die Gäste
// sind noch nicht da, Geschirr steht auf den Tabletts, die Keksdose ist zu. Deckt heute niemand den Tisch
// (ein anderes Vorhaben als P1), hat die Eule schon gedeckt. Endzustand: Alle sitzen, jeder hat Teller,
// Becher und Löffel, die Kekse sind gegessen, die Dose ist offen.
import { wiese } from '../../quer/kulissen/wiese.js';
import { SPIELER } from '../../lernstand.js';
import { anlassText } from '../gemeinsam.js';
import saetze from './saetze.js';
import { GESCHIRR, VORRAT, KEKSE, richteEin, gaesteDa, platz, nimm, verteile, pruefeGedeckt } from './tisch.js';

const ersterGast = (lage) => gaesteDa(lage)[0];
const alle = (liste, tu) => Promise.all(liste.map(tu));

// Ein Gast kommt herein und wird begrüßt. Der erste grüßt zurück.
function ankunftVon(i) {
  const gast = (lage) => lage.kommen[i];
  return [
    {
      nr: 3 + 2 * i, wer: 'ereignis', wenn: gast,
      tu: (b, lage) => b.geheZu(gast(lage), `sitz:${gast(lage)}`),
      reaktion: (b, lage) => b.schaue('eule', gast(lage)),
    },
    {
      nr: 4 + 2 * i, wer: 'eule', wenn: gast, sagt: 'wiese.halloGast', mit: (lage) => ({ gast: gast(lage) }),
      reaktion: async (b, lage) => {
        await b.geste(gast(lage), 'winken');
        if (i === 0) await b.gastSagt(gast(lage), 'wiese.halloZurueck');
        await b.schaue('eule');
      },
    },
  ];
}

export default {
  platz: 'picknick',
  kulisse: wiese,
  saetze,

  anfang(lage, besuch) {
    richteEin(lage);
    lage.gedeckt = !(besuch.skript.ersetzt ?? []).includes('tisch');
    lage.anlassVorlage = besuch.vorhaben.anlass?.[lage.lauf?.anlass ?? 0] ?? '';
  },

  // Der Anfangszustand, ohne dass Zeit vergeht.
  async aufbau(b, lage) {
    await b.zeigeStation(wiese);
    await b.setzeFigur('eule', 'eule');
    await b.setzeFigur(SPIELER, 'spieler');
    for (const [i, g] of lage.gaeste.entries()) await b.setzeFigur(g, i, { draussen: true });
    lage.kommen = gaesteDa(lage);
    for (const art of GESCHIRR) await b.stelleVorrat(art, VORRAT);
    await b.stelleVorrat('keks', KEKSE);
    if (!lage.gedeckt) return;
    for (const p of lage.da) {
      for (const art of GESCHIRR) {
        const d = await b.nimm('eule', art, { sofort: true });
        await b.lege(d, platz(p), { sofort: true });
        lage.hat[p][art] = d;
        lage.vorrat[art] -= 1;
      }
    }
  },

  teile: [
    { id: 'ankunft', zeilen: [
      { nr: 1, wer: 'eule', tu: (b) => b.geste('eule', 'winken'), sagt: 'wiese.hallo', reaktion: (b) => b.geste(SPIELER, 'winken') },
      { nr: 2, wer: 'eule', wenn: (lage) => lage.kommen.length, sagt: 'wiese.besuch', reaktion: (b) => b.schaue(SPIELER, 'aus') },
      ...[0, 1, 2].flatMap(ankunftVon),
      {
        nr: 9, wer: 'eule', wenn: (lage) => lage.anlassVorlage, tu: (b) => b.schaue('eule', SPIELER),
        sagt: 'wiese.anlass', mit: (lage) => ({ anlass: anlassText(lage.anlassVorlage, gaesteDa(lage)) }),
        reaktion: async (b, lage) => {
          await b.schaue(SPIELER, 'eule');
          if (ersterGast(lage)) await b.geste(ersterGast(lage), 'nicken');
        },
      },
    ] },

    // Kurzform: Die Eule hat schon gedeckt.
    { id: 'tisch', zeilen: [
      {
        nr: 1, wer: 'eule', tu: (b) => b.schaue('eule', platz(SPIELER)), sagt: 'wiese.gedeckt',
        reaktion: (b) => b.schaue(SPIELER, platz(SPIELER)),
      },
    ] },

    // Kurzform: Die Eule gibt jedem einen Keks, alle essen.
    { id: 'kekse', zeilen: [
      {
        nr: 1, wer: 'eule', tu: (b) => b.fliegeZu('eule', 'dose'), sagt: 'wiese.kekse',
        reaktion: async (b, lage) => {
          if (ersterGast(lage)) await b.geste(ersterGast(lage), 'huepfen');
          await b.schaue(SPIELER, 'dose');
        },
      },
      {
        nr: 2, wer: 'eule',
        tu: async (b, lage) => {
          await b.oeffne('dose');
          await nimm(b, lage, 'keks', lage.da.length);
        },
        sagt: 'wiese.einerJeden',
        reaktion: (b, lage) => alle([SPIELER, ...gaesteDa(lage)], (g) => b.schaue(g, 'eule')),
        danach: (lage) => { lage.doseOffen = true; },
      },
      {
        nr: 3, wer: 'eule',
        tu: async (b, lage) => {
          for (const p of lage.da) {
            await b.fliegeZu('eule', platz(p));
            const d = lage.traegt.pop();
            await b.lege(d, platz(p));
            lage.hat[p].kekse.push(d);
          }
          await b.fliegeZu('eule', 'sitz:eule');
        },
        reaktion: (b, lage) => alle(lage.da.filter((p) => p !== 'eule'), (p) => b.schaue(p, platz(p))),
      },
      {
        nr: 4, wer: 'eule', sagt: 'wiese.appetit',
        reaktion: (b, lage) => alle(lage.da, (p) => b.iss(p)),
        danach: (lage) => { for (const p of lage.da) lage.hat[p].kekse = []; },
      },
      {
        nr: 5, wer: ersterGast, wenn: ersterGast, tu: (b, lage) => b.schaue(ersterGast(lage), 'eule'), sagt: 'wiese.lecker',
        reaktion: (b) => b.geste('eule', 'nicken'),
      },
    ] },

    // Kurzform: Das Geschirr bleibt stehen, bis jemand aufräumt.
    { id: 'aufraeumen', zeilen: [
      {
        nr: 1, wer: 'eule', tu: (b) => b.schaue('eule', platz(SPIELER)), sagt: 'wiese.spaeter',
        reaktion: (b) => b.schaue(SPIELER, 'eule'),
      },
    ] },

    { id: 'abschied', zeilen: [
      {
        nr: 1, wer: 'eule', tu: (b) => b.geste('eule', 'winken'), sagt: 'wiese.tschuess',
        reaktion: (b, lage) => alle([SPIELER, ...gaesteDa(lage)], (p) => b.geste(p, 'winken')),
      },
    ] },
  ],

  ende(lage) {
    pruefeGedeckt(lage);
    for (const p of lage.da) if (lage.hat[p].kekse.length) throw new Error(`Am Ende liegen noch Kekse bei ${p}.`);
  },
};

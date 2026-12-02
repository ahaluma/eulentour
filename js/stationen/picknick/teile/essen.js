// Teil 7 des Verlaufs: einigen und essen. Welche Einigung passt, steht nach Teil 6 fest
// (js/stationen/picknick/teile/reden.js).
import { SPIELER } from '../../../lernstand.js';
import { griff, anzahl, nimmStueck, wieViele } from '../besuch.js';
import { fassungen, still, teil } from './bau.js';

// Wer isst, wischt sich danach mit dem Papiertuch ab und legt es zerknüllt auf die Decke.
async function iss(b, lage, wer) {
  while (anzahl(lage, wer)) await nimmStueck(b, lage, wer, `mund:${wer}`);
  await b.geste(wer, 'kauen');
  const tuch = lage.pk.ding.tuch[wer];
  await b.nimm(wer, tuch);
  await b.wandle(tuch, 'knuell');
  await b.lege(tuch, `tuch:${wer}`);
}

// Die Eule packt den Rest vom Tablett in die Dose und macht sie zu.
async function packeRestEin(b, lage) {
  await b.schaue('eule', 'dose');
  while (anzahl(lage, 'tablett')) await nimmStueck(b, lage, 'tablett', 'dose');
  await b.wandle(lage.pk.ding.dose, 'dose2');
}

const hat = (wer) => (lage) => anzahl(lage, wer === 'G' ? lage.pk.gast : SPIELER);

export const essen = teil('essen', [
  ...fassungen('einigen', {
    A: [{ wer: 'G', ohne: 'E', mit: (lage) => ({ n: wieViele(lage, hat('S')(lage)) }) }, { wer: 'S' }],
    // Wer weniger hat, ist zufrieden; wer mehr hat, bedankt sich.
    B: [{ wer: (lage) => lage.pk.einig.wenig, mit: (lage) => ({ n: wieViele(lage, anzahl(lage, lage.pk.einig.wenig)), m: wieViele(lage, anzahl(lage, lage.pk.einig.viel)) }) }, { wer: (lage) => lage.pk.einig.viel }],
    // „Gestern“ nur, wenn der letzte Besuch am vorigen Tag war und der Spieler damals weniger hatte; sonst „Letztes Mal“.
    C: [
      { wer: 'E', wenn: (lage) => lage.pk.einig.damals === 'gestern', mit: (lage) => ({ m: wieViele(lage, hat('S')(lage)) }) },
      { wer: 'E', satz: 'einigen.C1b', wenn: (lage) => lage.pk.einig.damals === 'letztesMal', mit: (lage) => ({ m: wieViele(lage, hat('S')(lage)) }) },
      { wer: 'G', satz: 'einigen.C2' },
    ],
    D: [{ wer: 'E' }, { wer: 'S' }],
  }),
  ...fassungen('appetit', { A: [{ wer: 'E' }], B: [{ wer: 'E' }], C: [{ wer: 'G', ohne: 'S' }] }),
  still('G', iss),
  // Das Kind tippt auf seinen Teller, damit seine Figur isst.
  still('S', async (b, lage, ich) => { await griff(b, `teller:${ich}`); await iss(b, lage, ich); }, { handgriff: true }),
  still('E', iss),
  still('E', packeRestEin),
  ...fassungen('satt', { A: [{ wer: 'S' }], B: [{ wer: 'G', ohne: 'S' }], C: [{ wer: 'S' }], D: [{ wer: 'E' }] }),
]);

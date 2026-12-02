// Teil 1 und Teil 2 des Verlaufs: ankommen, Platz finden, Decke ausbreiten, hinsetzen. Alles in der weiten
// Ansicht, ohne Mathe. Am Ende sitzen alle, und die Ansicht fährt nah heran.
import { SPIELER } from '../../../lernstand.js';
import { griff } from '../besuch.js';
import { fassungen, still, figur, teil } from './bau.js';

const kommt = (wer) => still(wer, (b, lage, ich) => b.geheZu(ich, `steh:${ich}`));

// Die Rolle wird zur Decke. knick: Diese Ecke ist noch umgeschlagen (0 beim Spieler, 1 bei der Eule).
async function rolleAus(b, lage, wer, knick = null) {
  const d = lage.pk.ding.decke;
  await b.geheZu(wer, 'decke');
  await b.lege(d, 'decke');
  await b.wandle(d, knick == null ? 'decke' : 'deckeknick', { i: knick ?? 0 });
  await b.geheZu(wer, `steh:${wer}`);
}

async function zieheGlatt(b, lage, wer, ecke) {
  await b.geheZu(wer, `ecke:${ecke}`);
  await b.wandle(lage.pk.ding.decke, 'decke');
  await b.geheZu(wer, `steh:${wer}`);
}

async function setzDich(b, lage, wer) {
  const { ding, sitzt } = lage.pk;
  await b.geheZu(wer, `sitz:${wer}`);
  await b.lege(ding.rucksack[wer], `rucksack:${wer}`);
  if (wer === 'eule') await b.lege(ding.korb, 'korb');
  sitzt[wer] = true;
}
const setztSich = (wer) => still(wer, setzDich, { wenn: (lage) => !lage.pk.sitzt[figur(lage, wer)] });

export const ankommen = teil('ankommen', [
  kommt('E'), kommt('S'), kommt('G'),
  ...fassungen('ankommen', {
    A: [{ wer: 'G', ohne: 'E' }, { wer: 'S' }, { wer: 'E' }],
    B: [{ wer: 'S' }, { wer: 'E' }, { wer: 'G' }],
    C: [{ wer: 'E' }, { wer: 'G' }, { wer: 'S' }],
    D: [{ wer: 'S' }, { wer: 'G' }, { wer: 'E' }],
  }),
]);

export const decke = teil('decke', [
  ...fassungen('decke', {
    // Der Gast rollt aus (ohne Gast die Eule), der Spieler zieht eine Ecke glatt: Das Kind tippt sie an.
    A: [
      { wer: 'G', ohne: 'E', tu: (b, lage, ich) => rolleAus(b, lage, ich, 0) },
      { wer: 'S', handgriff: true, tu: async (b, lage, ich) => { await griff(b, 'ecke:0'); await zieheGlatt(b, lage, ich, 0); } },
    ],
    B: [{ wer: 'E', tu: rolleAus }, { wer: 'G', tu: setzDich }],
    // Der Spieler hat die Decke: Das Kind tippt auf die Rolle, und sie rollt sich aus.
    C: [
      { wer: 'S', handgriff: true, tu: async (b, lage, ich) => { await griff(b, lage.pk.ding.decke); await rolleAus(b, lage, ich, 1); } },
      { wer: 'E', tu: (b, lage, ich) => zieheGlatt(b, lage, ich, 1) },
    ],
  }),
  setztSich('G'), setztSich('S'), setztSich('E'),
  still('ereignis', (b) => b.ansicht('nah'), { reaktion: (b) => b.schaue(SPIELER, 'decke') }),
]);

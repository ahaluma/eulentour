// Teil 7 des Verlaufs: einigen und essen. Davor steht in Paket Q3 die Kurzform des Teilens: Die Eule
// verteilt reihum, ohne Fragen. Teil 4 bis 6 (erste Frage, der Spieler verteilt, Gespräch) kommen mit Q4.
import { SPIELER } from '../../../lernstand.js';
import { griff, anzahl, stuecke, legeStueck, nimmStueck, einigenErlaubt, waehleFassung } from '../besuch.js';
import { zahlwort } from '../../../skript/saetze.js';
import { fassungen, still, teil } from './bau.js';

// Reihum je ein Stück auf jeden Teller, solange es für alle reicht. Was dann noch liegt, bleibt als Rest.
async function verteileReihum(b, lage) {
  const { da } = lage.pk;
  await b.geste('eule', 'winken');
  while (anzahl(lage, 'tablett') >= da.length && da.every((wer) => anzahl(lage, wer) < 10)) {
    for (const wer of da) await legeStueck(b, lage, stuecke(lage, 'tablett').at(-1), wer);
  }
}

export const teilen = teil('teilen', [{
  ...still('E', verteileReihum, { reaktion: (b) => b.schaue(SPIELER, `teller:${SPIELER}`) }),
  // Jetzt steht fest, worüber man sich einigt.
  danach: (lage) => { lage.pk.fassung.einigen = waehleFassung(lage.pk.merk, 'einigen', einigenErlaubt(lage), lage.pk.zufall); },
}]);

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
    A: [{ wer: 'G', ohne: 'E', mit: (lage) => ({ n: hat('S')(lage) }) }, { wer: 'S' }],
    B: [{ wer: 'G', mit: (lage) => ({ n: hat('G')(lage), m: zahlwort(hat('S')(lage)) }) }, { wer: 'S' }],
    C: [{ wer: 'E', mit: (lage) => ({ m: zahlwort(hat('S')(lage)) }) }, { wer: 'G' }],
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

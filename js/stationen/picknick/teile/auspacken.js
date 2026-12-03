// Der Rest von Teil 2 und Teil 3 des Verlaufs: auspacken, Saft einschenken, das Tablett füllen, jedem ein
// Papiertuch. Nahe Ansicht, ohne Mathe. Am Ende liegen zehn bis zwanzig Stück auf dem Tablett.
import { SPIELER } from '../../../lernstand.js';
import { STUECK, packeAus, legeStueck, farbe } from '../besuch.js';
import { fassungen, still, alle, teil } from './bau.js';

const spielerPacktAus = { wer: 'S', tu: packeAus };
const packtAus = (wer) => ({ wer, tu: packeAus });
const nochNicht = (lage) => lage.pk.da.filter((w) => !lage.pk.ausgepackt[w]);

async function schenkeEin(b, lage) {
  const flasche = await b.hole('flasche', 'korb');
  await b.nimm('eule', flasche);
  for (const wer of lage.pk.da) {
    await b.fliegeZu('eule', `an:becher:${wer}`);
    await b.wandle(lage.pk.ding.becher[wer], 'bechervoll', { i: farbe(lage, wer) });
  }
  await b.fliegeZu('eule', 'sitz:eule');
  await b.packe(flasche, 'korb');
}

export const auspacken = teil('auspacken', [
  ...fassungen('auspacken', {
    A: [packtAus('G'), spielerPacktAus],
    B: [spielerPacktAus, packtAus('G')],
    C: [packtAus('E'), spielerPacktAus],
  }),
  alle(packeAus, { wer: nochNicht }),
  ...fassungen('saft', {
    // Erst der Spieler, dann der Gast: Ohne Gast bleibt kein „Ich auch“ ohne Vorgänger stehen.
    A: [{ wer: 'E' }, { wer: 'S' }, { wer: 'G' }],
    B: [{ wer: 'E' }, { wer: 'S' }],
    C: [{ wer: 'G', ohne: 'S' }, { wer: 'E' }],
  }),
  still('E', schenkeEin, { reaktion: (b, lage) => b.geste(lage.pk.gast ?? SPIELER, 'nicken') }),
]);

async function stelleTablettHin(b, lage) {
  const { ding } = lage.pk;
  await b.schaue('eule', 'korb');
  ding.tablett = await b.hole('tablett20', 'korb');
  await b.lege(ding.tablett, 'tablett');
  ding.dose = await b.hole('dose2', 'korb');
  await b.lege(ding.dose, 'dose');
}

const oeffnet = { wer: 'E', tu: (b, lage) => b.wandle(lage.pk.ding.dose, 'dose2auf') };

// Die Eule legt die Stücke nacheinander auf das Tablett, Reihe für Reihe von links nach rechts.
async function fuelleTablett(b, lage) {
  await b.fliegeZu('eule', 'an:dose');
  for (let i = 0; i < lage.pk.menge; i += 1) await legeStueck(b, lage, await b.hole(lage.pk.essen, 'dose', { s: STUECK }), 'tablett');
  await b.fliegeZu('eule', 'sitz:eule');
}

async function verteileTuecher(b, lage) {
  const { ding, da } = lage.pk;
  for (const wer of da) ding.tuch[wer] = await b.hole('tuch', 'korb');
  for (const wer of da) await b.nimm('eule', ding.tuch[wer]);
  for (const wer of da) {
    await b.fliegeZu('eule', `an:tuch:${wer}`);
    await b.lege(ding.tuch[wer], `tuch:${wer}`);
  }
  await b.fliegeZu('eule', 'sitz:eule');
}

const schautAufsTablett = (b) => b.schaue(SPIELER, 'tablett');

export const tablett = teil('tablett', [
  still('E', stelleTablettHin, { reaktion: schautAufsTablett }),
  ...fassungen('tablett', {
    A: [oeffnet, { wer: 'S' }],
    B: [oeffnet, { wer: 'G', ohne: 'S' }, { wer: 'S', wenn: (lage) => lage.pk.gast }],
    C: [{ wer: 'G', ohne: 'S' }, oeffnet, { wer: 'S' }],
    D: [{ wer: 'S' }, oeffnet, { wer: 'G' }],
  }),
  still('E', fuelleTablett, { reaktion: schautAufsTablett }),
  still('E', verteileTuecher),
]);

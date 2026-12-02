// Teil 8 und Teil 9 des Verlaufs: aufräumen und weitergehen, ohne Mathe. Jeder packt seine Sachen ein, die
// Tücher kommen in den Mülleimer, die Decke wird eingerollt. Am Ende ist die Wiese leer wie am Anfang.
import { SPIELER } from '../../../lernstand.js';
import { packeEin, bringeTuecherWeg } from '../besuch.js';
import { fassungen, zeile, still, alle, teil } from './bau.js';

const packtEin = (wer) => ({ wer, tu: packeEin });

// Die Eule packt Tablett und Dose in den Korb, dazu ihren Teller und Becher.
const eulePacktEin = {
  wer: 'E',
  tu: async (b, lage) => {
    const { ding } = lage.pk;
    await b.schaue('eule', 'korb');
    await b.packe(ding.tablett, 'korb');
    await b.packe(ding.dose, 'korb');
    ding.tablett = ding.dose = null;
    await packeEin(b, lage, 'eule');
  },
};

const spielerPacktEin = packtEin('S');

const in_ = (f) => (lage) => lage.pk.fassung.tuecher === f;
const liegenNoch = (lage) => !lage.pk.tuecherWeg;
const traegtWeg = (f, wer, ohne = null) => still(wer, bringeTuecherWeg, { ohne, wenn: (lage) => in_(f)(lage) && liegenNoch(lage) });

async function stehAuf(b, lage, wer) {
  const { ding } = lage.pk;
  await b.geheZu(wer, `steh:${wer}`);
  await b.nimm(wer, ding.rucksack[wer]);
  if (wer === 'eule') await b.nimm(wer, ding.korb);
}

// Wer die Decke mitgebracht hat, rollt sie zusammen und nimmt sie wieder mit.
async function rolleEin(b, lage, wer) {
  const d = lage.pk.ding.decke;
  await b.geheZu(wer, 'decke');
  await b.wandle(d, 'rolle');
  await b.nimm(wer, d);
  await b.geheZu(wer, `steh:${wer}`);
}

export const aufraeumen = teil('aufraeumen', [
  ...fassungen('aufraeumen', {
    A: [eulePacktEin, packtEin('G'), spielerPacktEin],
    B: [packtEin('G'), spielerPacktEin, eulePacktEin],
    C: [spielerPacktEin, eulePacktEin, packtEin('G')],
  }),
  still('ereignis', (b) => b.ansicht('weit'), { reaktion: (b) => b.schaue(SPIELER, 'muell') }),
  // A: Die Eule fragt in die Runde. Der Gast bringt die Tücher weg, ohne Gast die Figur des Spielers.
  zeile('tuecher', 'A', 1, { wer: 'E' }),
  zeile('tuecher', 'A', 2, { wer: 'G', ohne: 'S', wenn: liegenNoch }),
  traegtWeg('A', 'G', 'S'),
  zeile('tuecher', 'A', 3, { wer: 'E' }),
  // B: Der Gast sieht die Tücher, der Spieler weiß, wohin, und trägt sie hin.
  zeile('tuecher', 'B', 1, { wer: 'G', ohne: 'E' }),
  zeile('tuecher', 'B', 2, { wer: 'S' }),
  traegtWeg('B', 'S'),
  // C: Die Figur des Spielers bringt sie von sich aus weg.
  zeile('tuecher', 'C', 1, { wer: 'S' }),
  traegtWeg('C', 'S'),
  zeile('tuecher', 'C', 2, { wer: 'E' }),
  alle(stehAuf),
  // Wer die Decke mitgebracht hat, rollt sie ein.
  ...fassungen('deckeEin', { A: [{ wer: (lage) => lage.pk.traeger, tu: rolleEin }], B: [{ wer: (lage) => lage.pk.traeger, tu: rolleEin }] }),
]);

export const weiter = teil('weiter', [
  ...fassungen('weiter', {
    A: [{ wer: 'G', ohne: 'E' }, { wer: 'S' }],
    B: [{ wer: 'E' }, { wer: 'S' }],
    C: [{ wer: 'S' }, { wer: 'E' }],
    // Der Gast geht nach Hause, die anderen gehen weiter.
    D: [{ wer: 'G' }, { wer: 'S' }, { wer: 'E' }],
  }),
  // Wer heimgeht, läuft nach links aus dem Bild, wer weitergeht, nach rechts. Niemand bleibt zurück.
  alle((b, lage, ich) => b.geheZu(ich, ich === lage.pk.gast && lage.pk.heim ? 'links' : 'rechts')),
]);

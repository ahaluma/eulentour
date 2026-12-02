// Teil 8 und Teil 9 des Verlaufs: aufräumen und weitergehen, ohne Mathe. Jeder packt seine Sachen ein, die
// Tücher kommen in den Mülleimer, die Decke wird eingerollt. Am Ende ist die Wiese leer wie am Anfang.
import { SPIELER } from '../../../lernstand.js';
import { GRIFF_MS, griff, packeEin, bringeTuecherWeg } from '../besuch.js';
import { fassungen, zeile, still, teil } from './bau.js';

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

// Das Kind tippt Teller und Becher an, und sie wandern in den Rucksack.
const spielerPacktEin = {
  wer: 'S', handgriff: true,
  tu: async (b, lage, ich) => {
    const { ding, eingepackt } = lage.pk;
    for (const art of ['teller', 'becher']) {
      await griff(b, ding[art][ich]);
      await b.packe(ding[art][ich], `rucksack:${ich}`);
      ding[art][ich] = null;
    }
    eingepackt[ich] = true;
  },
};

// Das Kind zieht die Tücher zum Mülleimer. Hört es auf, bleibt der Rest liegen.
async function zieheTuecher(b, lage) {
  const { tuch } = lage.pk.ding;
  for (let daneben = 0; daneben < 3;) {
    const offen = Object.keys(tuch).filter((wer) => tuch[wer]);
    if (!offen.length) break;
    const zug = await b.ziehe(offen.map((wer) => tuch[wer]), ['muell'], { ms: GRIFF_MS });
    if (!zug) break;
    if (!zug.ding) { daneben += 1; continue; }
    await b.packe(zug.ding, 'muell');
    tuch[offen.find((wer) => tuch[wer] === zug.ding)] = null;
    lage.pk.kindZog = true;
  }
  lage.pk.tuecherWeg = !Object.values(tuch).some(Boolean);
}
const in_ = (f) => (lage) => lage.pk.fassung.tuecher === f;
const liegenNoch = (lage) => !lage.pk.tuecherWeg;
const kindZieht = (f) => still('ereignis', zieheTuecher, { handgriff: true, wenn: in_(f), reaktion: (b) => b.schaue('eule', 'muell') });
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
  // A: Die Eule fragt in die Runde. Zieht das Kind die Tücher nicht alle, bringt der Gast sie weg.
  zeile('tuecher', 'A', 1, { wer: 'E' }),
  kindZieht('A'),
  zeile('tuecher', 'A', 2, { wer: 'G', ohne: 'S', wenn: liegenNoch }),
  traegtWeg('A', 'G', 'S'),
  zeile('tuecher', 'A', 3, { wer: 'E', wenn: (lage) => lage.pk.kindZog }),
  // B: Der Gast sieht die Tücher, der Spieler weiß, wohin. Zieht das Kind nicht, trägt seine Figur sie hin.
  zeile('tuecher', 'B', 1, { wer: 'G', ohne: 'E' }),
  zeile('tuecher', 'B', 2, { wer: 'S' }),
  kindZieht('B'),
  traegtWeg('B', 'S'),
  // C: Die Figur des Spielers bringt sie von sich aus weg.
  zeile('tuecher', 'C', 1, { wer: 'S' }),
  traegtWeg('C', 'S'),
  zeile('tuecher', 'C', 2, { wer: 'E' }),
  still('G', stehAuf), still('S', stehAuf), still('E', stehAuf),
  // Wer die Decke mitgebracht hat, rollt sie ein.
  ...fassungen('deckeEin', { A: [{ wer: (lage) => lage.pk.traeger, tu: rolleEin }], B: [{ wer: (lage) => lage.pk.traeger, tu: rolleEin }] }),
]);

const geht = (wer, wohin) => still(wer, (b, lage, ich) => b.geheZu(ich, typeof wohin === 'function' ? wohin(lage) : wohin));

export const weiter = teil('weiter', [
  ...fassungen('weiter', {
    A: [{ wer: 'G', ohne: 'E' }, { wer: 'S' }],
    B: [{ wer: 'E' }, { wer: 'S' }],
    C: [{ wer: 'S' }, { wer: 'E' }],
    // Der Gast geht nach Hause, die anderen gehen weiter.
    D: [{ wer: 'G' }, { wer: 'S' }, { wer: 'E' }],
  }),
  // Wer heimgeht, läuft nach links aus dem Bild, wer weitergeht, nach rechts. Niemand bleibt zurück.
  geht('G', (lage) => (lage.pk.heim ? 'links' : 'rechts')),
  geht('E', 'rechts'),
  geht('S', 'rechts'),
]);

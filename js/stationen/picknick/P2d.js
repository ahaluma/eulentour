// P2d Zwei Teller für später (docs/skripte/P2.md). Die Eule stellt zwei Teller vorn auf die Decke. Auf ihnen
// liegen zusammen immer gleich viele Kekse, nur anders verteilt. Vier Lagen: anders legen, wie viele kommen
// auf den anderen, die Eule rechnet zusammen, wie viele sind es zusammen.
//
// Anlass: Zwei Freunde kommen später, für sie werden Kekse zurückgelegt. Anfangszustand: Alle sitzen am
// gedeckten Tisch, die Dose ist zu. Endzustand: Auf den zwei Tellern für später liegen zusammen so viele
// Kekse wie gedacht, die Eule sagt, dass sie stehen bleiben. Alle am Tisch haben einen Keks gegessen.
import { SPIELER } from '../../lernstand.js';
import { zahlwort } from '../../skript/saetze.js';
import { gross } from '../../sprache.js';
import saetze from './saetze.js';
import {
  EXTRA, anzahl, ersterGast, zahlVon, stelleAuf, zaehle, richte, rundeZeilen, karten, daumen, geben, keksStelle,
} from './kekse.js';

const [A, B] = EXTRA;
const KEKS = { ding: 'keks' };
const schautEule = (b) => b.schaue(SPIELER, 'eule');
const worte = (a, b) => ({ a: zahlwort(a), A: gross(zahlwort(a)), b: zahlwort(b) });

// So viele Kekse werden zurückgelegt. Beim ersten Mal wird die Zahl gewählt.
function menge(ctx, lage) {
  lage.spaeter ??= zahlVon(ctx.zufall, 3, Math.max(3, Math.min(ctx.raum ?? 5, 8)));
  return lage.spaeter;
}

// Eine Zerlegung, die anders ist als die, die gerade liegt.
function andere(lage, n, zufall) {
  const alt = anzahl(lage, A);
  const a = zahlVon(zufall, 1, n - 1);
  return a === alt ? (a % (n - 1)) + 1 : a;
}

const lege = (b, lage, a, n) => richte(b, lage, { [A]: a, [B]: n - a });

// Die Eule zählt erst den einen Teller, dann beim anderen weiter.
async function zaehleBeide(b, lage) {
  const bis = await zaehle(b, lage, A);
  await zaehle(b, lage, B, bis);
}

// ---------- Anders legen (Z14 Ma)

const anders = keksStelle({
  nr: 2, stelle: 'P2d.anders', bitte: 'P2d.anders',
  form(ctx, lage) {
    const n = menge(ctx, lage), a = zahlVon(ctx.zufall, 1, n - 1), neu = (a % (n - 1)) + 1;
    // Die Eule legt ihre Aufteilung und sagt sie.
    const vor = async (b, l) => {
      await lege(b, l, a, n);
      await b.sag('P2d.und', worte(a, n - a));
    };
    const sagWie = (b, l) => b.sag('P2d.und', worte(anzahl(l, A), anzahl(l, B)));
    const zeig = async (b, l, f, { laut }) => {
      const passt = anzahl(l, A) + anzahl(l, B) === n && anzahl(l, A) !== a;
      if (!passt) await lege(b, l, neu, n);
      if (laut) await zaehleBeide(b, l);
      await sagWie(b, l);
      await b.sag('P2d.auch', { n, ...KEKS });
    };
    if (ctx.wer !== 'spieler') return { eigen: 'P2d.gehtAnders', zeig, vor };
    return geben([A, B], () => ({ [A]: neu, [B]: n - neu }), {
      zurueck: true, mit: { n, ...KEKS }, zeig, vor, tat: sagWie,
      passt: (wahl, l) => anzahl(l, A) + anzahl(l, B) === n && anzahl(l, A) !== a,
    });
  },
});

// ---------- Wie viele kommen auf den anderen Teller? (Z14 Vo)

const andereStelle = keksStelle({
  nr: 2, stelle: 'P2d.andere', bitte: 'P2d.andere', kannGast: true,
  form(ctx, lage) {
    const n = menge(ctx, lage), m = zahlVon(ctx.zufall, 1, n - 1);
    const vor = async (b, l) => {
      await lege(b, l, m, m);
      await b.sag('P2d.hier', { n: m, ...KEKS });
    };
    const zeig = async (b, l, f, { laut }) => {
      await lege(b, l, m, n);
      if (laut) await zaehleBeide(b, l);
      await b.sag('P2d.sindZusammen', { n, ...KEKS });
    };
    if (ctx.wer === 'eule') return { eigen: 'P2d.sollen', mit: { n }, zeig, vor };
    return karten(n - m, { bitte: 'P2d.andere.Vo', mit: { n }, zeig, vor, tat: (b, l, f, wahl) => stelleAuf(b, l, B, wahl) });
  },
});

// ---------- Die Eule rechnet zusammen (Z14 Pr) und fragt, wie viele es zusammen sind (Z14 Er)

function zusammenForm(ctx, lage, pruefen) {
  const n = menge(ctx, lage);
  const a = andere(lage, n, ctx.zufall);
  const vor = (b, l) => lege(b, l, a, n);
  const zeig = async (b, l, f, { laut }) => {
    if (laut) await zaehleBeide(b, l);
    await b.sag('P2d.sindZusammen', { n, ...KEKS });
  };
  if (ctx.wer === 'eule') return { zeig, vor };
  if (pruefen && ctx.wer === 'spieler') {
    const gesagt = ctx.fehlerDerEule ? n + 1 : n;
    return daumen(gesagt === n, { mit: { ...worte(a, n - a), n: gesagt }, zeig, vor });
  }
  return karten(n, { bitte: 'P2d.zusammen.Er', zeig, vor, tat: (b) => b.leuchte(A) });
}

const sagt = keksStelle({ nr: 2, stelle: 'P2d.sagt', bitte: 'P2d.sagt', kannGast: true, form: (ctx, lage) => zusammenForm(ctx, lage, true) });
const zusammen = keksStelle({ nr: 2, stelle: 'P2d.zusammen', bitte: 'P2d.zusammen', kannGast: true, form: (ctx, lage) => zusammenForm(ctx, lage, false) });

// ---------- Das Skript

const zuTellern = (nr, sagtWas) => ({ nr, wer: 'eule', tu: (b) => b.fliegeZu('eule', A), sagt: sagtWas, reaktion: (b) => b.schaue(SPIELER, A) });

export default {
  id: 'P2d',
  ersetzt: ['kekse'],
  saetze,

  anfang(lage) {
    Object.assign(lage, { extra: {}, spaeter: null, tellerSpaeter: [] });
  },

  lagen: {
    'kekse.anders': [
      {
        nr: 1, wer: 'eule', sagt: 'P2d.zweiTeller',
        // Sie holt zwei Teller vom Tablett und stellt sie vorn auf die Decke.
        tu: async (b, lage) => {
          await b.fliegeZu('eule', 'vorrat:teller');
          for (let i = 0; i < 2; i += 1) lage.tellerSpaeter.push(await b.nimm('eule', 'teller'));
          lage.vorrat.teller -= 2;
          for (const [i, wo] of EXTRA.entries()) {
            await b.fliegeZu('eule', wo);
            await b.lege(lage.tellerSpaeter[i], wo);
          }
        },
        reaktion: (b, lage) => (ersterGast(lage) ? b.schaue(ersterGast(lage), A) : b.schaue(SPIELER, A)),
      },
      anders,
      zuTellern(3, 'P2d.vieleWege'),
    ],
    'kekse.andere': [zuTellern(1, 'P2d.nochmal'), andereStelle, { nr: 3, wer: 'eule', tu: (b) => b.schaue('eule', SPIELER), sagt: 'P2d.passt', reaktion: schautEule }],
    'kekse.sagt': [zuTellern(1, 'P2d.umlegen'), sagt, { nr: 3, wer: 'eule', tu: (b) => b.schaue('eule', SPIELER), sagt: 'P2d.immer', reaktion: schautEule }],
    'kekse.zusammen': [
      zuTellern(1, 'P2d.nochEinmal'),
      zusammen,
      {
        nr: 3, wer: 'eule', tu: (b) => b.fliegeZu('eule', 'sitz:eule'), sagt: 'P2d.fuerSpaeter',
        reaktion: (b, lage) => (ersterGast(lage) ? b.geste(ersterGast(lage), 'nicken') : b.schaue(SPIELER, 'eule')),
      },
    ],
    'kekse.runde': rundeZeilen(1),
  },

  ende(lage) {
    if (lage.traegt.length) throw new Error(`Die Eule trägt am Ende noch ${lage.traegt.length} Dinge.`);
    if (lage.tellerSpaeter.length !== 2) throw new Error('Die zwei Teller für später stehen nicht da.');
    const da = anzahl(lage, A) + anzahl(lage, B);
    if (da !== lage.spaeter) throw new Error(`Für später liegen ${da} Kekse da, gedacht waren ${lage.spaeter}.`);
  },
};

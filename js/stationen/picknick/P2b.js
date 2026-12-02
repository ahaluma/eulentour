// P2b Naschen und Nachschub (docs/skripte/P2.md). Vier Lagen: einer kommt dazu, die Eule nascht, Nachschub
// aus der Dose, weiterzählen unter der Serviette. Zum Schluss bekommt jeder einen Keks, und alle essen.
//
// Anlass: Die Eule nascht, und in der Dose ist Nachschub. Anfangszustand: Alle sitzen am gedeckten Tisch, die
// Dose ist zu, kein Keks liegt auf einem Teller. Endzustand: Alle Kekse auf den Tellern sind gegessen, keine
// Serviette liegt mehr über einem Teller, die Eule trägt nichts.
import { SPIELER } from '../../lernstand.js';
import saetze from './saetze.js';
import { platz } from './tisch.js';
import {
  anzahl, haufen, ersterGast, zahlVon, hole, stelleAuf, zaehle, sagWieViele, essZeile, rundeZeilen,
  karten, daumen, geben, zaehlen, keksStelle,
} from './kekse.js';

const KEKS = { ding: 'keks' };
const schautEule = (b) => b.schaue(SPIELER, 'eule');
const zurDose = (nr, sagt) => ({ nr, wer: 'eule', tu: (b) => b.fliegeZu('eule', 'dose'), sagt, reaktion: schautEule });

// ---------- Kekse kommen dazu: einer (Z9) oder mehrere (Z16)

// Der Spieler hat m Kekse, k kommen dazu, dann sind es n.
function dazu(ctx, lage, einer) {
  const p = ctx.perspektive, z = ctx.zufall, max = Math.max(3, Math.min(ctx.raum ?? 5, 8));
  const k = einer ? 1 : zahlVon(z, 2, Math.min(3, max - 1)), m = zahlVon(z, 1, max - k), n = m + k;
  const mit = { n, k, ...KEKS };
  const anfang = async (b, l) => {
    await stelleAuf(b, l, SPIELER, m);
    await sagWieViele(b, l, SPIELER);
  };
  const legeDazu = async (b, l) => {
    await b.sag(einer ? 'P2b.einerDazu' : 'P2b.nDazu', { k });
    await stelleAuf(b, l, SPIELER, n);
  };
  const zeig = async (b, l, f, { laut }) => {
    if (anzahl(l, SPIELER) < n && f.art !== 'geben') await legeDazu(b, l);
    else await stelleAuf(b, l, SPIELER, n);
    if (laut) await zaehle(b, l, SPIELER);
    await b.sag('kekse.sind', mit);
  };
  const beides = async (b, l) => {
    await anfang(b, l);
    await legeDazu(b, l);
  };
  if (ctx.wer === 'eule') return { zeig, vor: anfang };
  if (ctx.wer === 'spieler' && p === 'Ma') {
    return geben([SPIELER], () => ({ [SPIELER]: n }), { bitte: einer ? 'P2b.einer.Ma' : 'P2b.dazu.Ma', mit, zeig, vor: anfang, tat: (b, l) => sagWieViele(b, l, SPIELER) });
  }
  if (ctx.wer === 'spieler' && p === 'Pr') {
    const gesagt = ctx.fehlerDerEule ? n + 1 : n;
    return daumen(gesagt === n, { bitte: 'P2b.jetzt.Pr', mit: { n: gesagt, ...KEKS }, zeig, vor: beides });
  }
  // Vorhersagen: Die Eule hält die Kekse schon, legt sie aber erst nach der Antwort dazu.
  if (ctx.wer === 'spieler' && p === 'Vo') {
    return karten(n, {
      bitte: 'P2b.jetzt.Vo', mit: { k }, zeig, tat: (b) => b.leuchte(platz(SPIELER)),
      vor: async (b, l) => {
        await anfang(b, l);
        await hole(b, l, k);
      },
    });
  }
  return karten(n, { bitte: 'P2b.jetzt.Er', zeig, vor: beides, tat: (b) => b.leuchte(platz(SPIELER)) });
}

const einer = keksStelle({ nr: 2, stelle: 'P2b.einer', bitte: 'P2b.einer', kannGast: true, form: (ctx, lage) => dazu(ctx, lage, true) });
const mehrere = keksStelle({ nr: 2, stelle: 'P2b.dazu', bitte: 'P2b.dazu', kannGast: true, form: (ctx, lage) => dazu(ctx, lage, false) });

// ---------- Die Eule nascht (Z17): Von ihren n Keksen isst sie k, m bleiben

const nascht = keksStelle({
  nr: 2, stelle: 'P2b.nascht', bitte: 'P2b.nascht', kannGast: true,
  form(ctx, lage) {
    const p = ctx.perspektive, z = ctx.zufall, max = Math.max(3, Math.min(ctx.raum ?? 5, 8));
    const k = zahlVon(z, 1, 2), n = zahlVon(z, k + 1, max), m = n - k;
    const anfang = async (b, l) => {
      await stelleAuf(b, l, 'eule', n);
      await sagWieViele(b, l, 'eule');
      await b.fliegeZu('eule', 'sitz:eule');
    };
    const iss = async (b, l) => {
      const weg = anzahl(l, 'eule') - m;
      if (weg <= 0) return;
      await b.sag('P2b.ichNasche', { k: weg });
      await b.iss('eule', weg);
      haufen(l, 'eule').splice(-weg);
    };
    const zeig = async (b, l, f, { laut }) => {
      if (f.art === 'geben') await stelleAuf(b, l, 'eule', m);
      else await iss(b, l);
      if (laut) await zaehle(b, l, 'eule');
      await b.sag('P2b.nochDa', { n: m, ...KEKS });
    };
    const beides = async (b, l) => {
      await anfang(b, l);
      await iss(b, l);
    };
    if (ctx.wer === 'eule') return { zeig, vor: anfang };
    if (ctx.wer === 'spieler' && p === 'Ma') {
      // Der Spieler nimmt Kekse vom Teller der Eule zurück in die Dose.
      return {
        art: 'geben', antwortart: 'ziehenBisWeiter', zurueck: true, mit: { n: m, ...KEKS }, zeig, vor: anfang,
        soll: () => ({ eule: m }), dinge: (l) => haufen(l, 'eule'), ziele: ['dose'],
        passt: (wahl, l) => anzahl(l, 'eule') === m, nochmal: (l) => anzahl(l, 'eule') >= m,
        tat: (b, l) => sagWieViele(b, l, 'eule'),
      };
    }
    if (ctx.wer === 'spieler' && p === 'Pr') {
      const gesagt = ctx.fehlerDerEule ? m + 1 : m;
      return daumen(gesagt === m, { mit: { n: gesagt, ...KEKS }, zeig, vor: beides });
    }
    if (ctx.wer === 'spieler' && p === 'Vo') return karten(m, { mit: { k }, zeig, vor: anfang, tat: (b) => b.leuchte(platz('eule')) });
    return karten(m, { bitte: 'P2b.nascht.Er', zeig, vor: beides, tat: (b) => b.leuchte(platz('eule')) });
  },
});

// ---------- Weiterzählen (Z18): m Kekse liegen unter der Serviette, k kommen dazu

const dose = keksStelle({
  nr: 2, stelle: 'P2b.dose', bitte: 'P2b.dose',
  form(ctx, lage) {
    const z = ctx.zufall, m = zahlVon(z, 2, 4), k = zahlVon(z, 1, 3), n = m + k;
    const neue = (l) => haufen(l, SPIELER).slice(m);
    // Erst m Kekse, die Serviette darüber, dann k dazu: Die schauen vorn heraus.
    const vor = async (b, l) => {
      await stelleAuf(b, l, SPIELER, m);
      await b.decke(platz(SPIELER));
      await b.sag('P2b.darunter', { n: m, ...KEKS });
      await stelleAuf(b, l, SPIELER, n);
      await b.decke(platz(SPIELER), true, { frei: k });
      await b.sag('P2b.dazuGelegt', { k });
    };
    const zeig = async (b, l, f, { laut }) => {
      if (laut) {
        for (const [i, d] of neue(l).entries()) {
          await b.zeigeTipp(d);
          await b.sag('kekse.zahl', { n: m + i + 1 });
        }
      }
      await b.decke(platz(SPIELER), false);
      await b.sag('P2b.zusammen', { n, ...KEKS });
    };
    if (ctx.wer !== 'spieler') return { zeig, vor };
    if (ctx.perspektive === 'Ma') {
      return zaehlen(SPIELER, {
        ab: m, mit: { n: m }, zeig, vor, ziele: neue,
        fertig: (l) => l.gezaehlt.length >= k, passt: (wahl, l) => l.doppelt === 0 && l.gezaehlt.length === k,
      });
    }
    return karten(n, { mit: { n: m }, zeig, vor, tat: (b) => b.leuchte(platz(SPIELER)) });
  },
});

// ---------- Das Skript

export default {
  id: 'P2b',
  ersetzt: ['kekse'],
  saetze,

  anfang(lage) {
    lage.extra = {};
  },

  lagen: {
    'kekse.einer': [zurDose(1, 'P2b.an'), einer, essZeile(3, () => [SPIELER])],
    'kekse.nascht': [zurDose(1, 'P2b.nascht.an'), nascht, { ...essZeile(3, () => ['eule']), sagt: 'P2b.rest' }],
    'kekse.dazu': [zurDose(1, 'P2b.nachschub'), mehrere, essZeile(3, () => [SPIELER])],
    'kekse.dose': [
      zurDose(1, 'P2b.dose.an'),
      dose,
      {
        nr: 3, wer: 'eule', tu: (b) => b.fliegeZu('eule', 'sitz:eule'), sagt: 'P2b.genug',
        reaktion: (b, lage) => (ersterGast(lage) ? b.geste(ersterGast(lage), 'nicken') : b.schaue(SPIELER, 'eule')),
      },
    ],
    'kekse.runde': rundeZeilen(1),
  },

  ende(lage) {
    if (lage.traegt.length) throw new Error(`Die Eule trägt am Ende noch ${lage.traegt.length} Kekse.`);
  },
};

// P2c Kekse vor Krümel verstecken (docs/skripte/P2.md). Vier Lagen: Die Kekse des Spielers kommen unter die
// Serviette, ein paar schauen heraus, die Eule nimmt sie zu sich, und ein kurzer Blick unter die Serviette.
// Die Kekse bleiben von Lage zu Lage liegen. Zum Schluss ist Krümel weg, jeder bekommt einen Keks, alle essen.
//
// Anlass: Die Maus Krümel schleicht um die Decke. Anfangszustand: Alle sitzen am gedeckten Tisch, die Dose
// ist zu, kein Keks liegt auf einem Teller. Endzustand: Keine Serviette liegt mehr über einem Teller, alle
// Kekse auf den Tellern sind gegessen, die Eule trägt nichts.
import { SPIELER } from '../../lernstand.js';
import saetze from './saetze.js';
import { platz } from './tisch.js';
import {
  anzahl, ersterGast, zahlVon, stelleAuf, nimmVon, legeAuf, zaehle, rundeZeilen, karten, daumen, keksStelle,
} from './kekse.js';

const KEKS = { ding: 'keks' };
const TELLER = platz(SPIELER);
const schautEule = (b) => b.schaue(SPIELER, 'eule');
const schautTeller = (b) => b.schaue(SPIELER, TELLER);

// So viele Kekse hat der Spieler in diesem Besuch. Beim ersten Mal wird die Zahl gewählt.
function menge(ctx, lage) {
  lage.versteckt ??= zahlVon(ctx.zufall, 3, Math.max(3, Math.min(ctx.raum ?? 5, 8)));
  return lage.versteckt;
}

// Die Kekse liegen beim Spieler, offen oder unter der Serviette.
async function lege(b, lage, n, zu) {
  if (lage.beiEule) {
    await nimmVon(b, lage, 'eule', anzahl(lage, 'eule'));
    await legeAuf(b, lage, SPIELER);
    lage.beiEule = false;
  }
  await stelleAuf(b, lage, SPIELER, n);
  await b.fliegeZu('eule', TELLER);
  await b.decke(TELLER, zu);
}

const kurzAuf = async (b) => {
  await b.decke(TELLER, false);
  await b.zeigeTipp(TELLER, 1200);
  await b.decke(TELLER, true);
};

// ---------- Unter die Serviette (Z6): Wie viele liegen darunter?

const drunter = keksStelle({
  nr: 3, stelle: 'P2c.drunter', bitte: 'P2c.drunter', kannGast: true,
  form(ctx, lage) {
    const n = menge(ctx, lage);
    // Die Eule legt die Kekse hin, zählt sie und deckt sie zu. Beim Prüfen kann sie sich um einen verzählen.
    const gesagt = ctx.wer === 'spieler' && ctx.perspektive === 'Pr' && ctx.fehlerDerEule ? n - 1 : n;
    const vor = async (b, l) => {
      await lege(b, l, n, false);
      await zaehle(b, l, SPIELER);
      await b.decke(TELLER, true);
    };
    const zeig = async (b, l, f, { laut }) => {
      await b.decke(TELLER, false);
      if (laut) await zaehle(b, l, SPIELER);
      await b.sag('kekse.sind', { n, ...KEKS });
      await b.decke(TELLER, true);
    };
    if (ctx.wer === 'eule') return { zeig, vor };
    if (gesagt !== n || (ctx.wer === 'spieler' && ctx.perspektive === 'Pr')) return daumen(gesagt === n, { mit: { n: gesagt, ...KEKS }, zeig, vor });
    return karten(n, { bitte: 'P2c.drunter.Vo', zeig, vor, tat: kurzAuf });
  },
});

// ---------- Ein paar schauen heraus (Z15): Wie viele sind noch versteckt?

const schauen = keksStelle({
  nr: 2, stelle: 'P2c.schauen', bitte: 'P2c.schauen', kannGast: true,
  form(ctx, lage) {
    const n = menge(ctx, lage), frei = zahlVon(ctx.zufall, 1, n - 1), h = n - frei;
    const mit = { n, ...KEKS };
    const vor = async (b, l) => {
      await lege(b, l, n, true);
      await b.sag('P2c.duHast', mit);
      await b.decke(TELLER, true, { frei });
    };
    const zeig = async (b, l, f, { laut }) => {
      await b.decke(TELLER, false);
      if (laut) await zaehle(b, l, SPIELER);
      await b.sag('P2c.warenVersteckt', { n: h, ...KEKS });
      await b.decke(TELLER, true);
    };
    if (ctx.wer === 'eule') return { zeig, vor };
    if (ctx.wer === 'spieler' && ctx.perspektive === 'Pr') {
      const gesagt = ctx.fehlerDerEule ? h + 1 : h;
      return daumen(gesagt === h, { mit: { n: gesagt, ...KEKS }, zeig, vor });
    }
    return karten(h, { bitte: 'P2c.schauen.Vo', zeig, vor, tat: (b) => b.leuchte(TELLER) });
  },
});

// ---------- Die Kekse wandern zur Eule (Z7): Sind es noch gleich viele?

const verrutscht = keksStelle({
  nr: 2, stelle: 'P2c.verrutscht', bitte: 'P2c.verrutscht', kannGast: true,
  form(ctx, lage) {
    const n = menge(ctx, lage), mit = { n, ...KEKS };
    const offen = async (b, l) => {
      await lege(b, l, n, false);
      await b.sag('P2c.duHast', mit);
    };
    const zuMir = async (b, l) => {
      if (l.beiEule) return;
      await nimmVon(b, l, SPIELER, n);
      await legeAuf(b, l, 'eule');
      l.beiEule = true;
    };
    const beides = async (b, l) => {
      await offen(b, l);
      await zuMir(b, l);
    };
    const zeig = async (b, l, f, { laut }) => {
      await zuMir(b, l);
      if (laut) await zaehle(b, l, 'eule');
      await b.sag('P2c.immerNoch', mit);
    };
    if (ctx.wer === 'eule') return { eigen: 'P2c.zuMir', zeig, vor: offen };
    if (ctx.wer === 'spieler' && ctx.perspektive === 'Pr') {
      const gesagt = ctx.fehlerDerEule ? n + 1 : n;
      return daumen(gesagt === n, { mit: { n: gesagt, ...KEKS }, zeig, vor: beides });
    }
    // Vorhersagen: Die Frage kommt, bevor die Eule die Kekse zu sich nimmt.
    if (ctx.wer === 'spieler' && ctx.perspektive === 'Vo') return karten(n, { zeig, vor: offen, tat: (b) => b.leuchte(TELLER) });
    return karten(n, { bitte: 'P2c.verrutscht.Er', zeig, vor: beides, tat: (b) => b.leuchte(platz('eule')) });
  },
});

// ---------- Kurz gelüftet (Z2): ein, zwei oder drei Kekse auf einen Blick

const lueften = keksStelle({
  nr: 2, stelle: 'P2c.lueften', bitte: 'P2c.lueften', kannGast: true,
  form(ctx, lage) {
    const n = zahlVon(ctx.zufall, 1, 3);
    // Erst die Serviette, dann die Kekse darunter: So sieht man sie nur beim kurzen Lüften.
    const vor = async (b, l) => {
      await b.fliegeZu('eule', TELLER);
      await b.decke(TELLER, true);
      await stelleAuf(b, l, SPIELER, n);
      await b.fliegeZu('eule', TELLER);
      await b.sag('P2c.schauGenau');
      await kurzAuf(b);
    };
    const zeig = async (b, l, f, { laut }) => {
      await b.decke(TELLER, false);
      if (laut) await zaehle(b, l, SPIELER);
      await b.sag('kekse.sind', { n, ...KEKS });
    };
    if (ctx.wer === 'eule') return { zeig, vor };
    return { ...karten(n), karten: [1, 2, 3], zeig, vor, tat: kurzAuf };
  },
});

// ---------- Das Skript

const kruemel = (nr) => ({
  nr, wer: 'ereignis', tu: (b) => b.husche(),
  reaktion: async (b, lage) => {
    await b.geste('eule', 'stutzen');
    if (ersterGast(lage)) await b.schaue(ersterGast(lage), 'dose');
  },
});

export default {
  id: 'P2c',
  ersetzt: ['kekse'],
  saetze,

  anfang(lage) {
    Object.assign(lage, { extra: {}, versteckt: null, beiEule: false });
  },

  lagen: {
    'kekse.drunter': [
      kruemel(1),
      { nr: 2, wer: 'eule', tu: (b) => b.fliegeZu('eule', 'dose'), sagt: 'P2c.kruemel', reaktion: schautEule },
      drunter,
      { nr: 4, wer: 'eule', tu: (b) => b.schaue('eule', TELLER), sagt: 'P2c.sicher', reaktion: schautTeller },
    ],
    'kekse.schauen': [
      { nr: 1, wer: 'eule', tu: (b) => b.fliegeZu('eule', TELLER), sagt: 'P2c.rutscht', reaktion: schautTeller },
      schauen,
      { nr: 3, wer: 'eule', tu: (b) => b.schaue('eule', TELLER), sagt: 'P2c.wiederZu', reaktion: schautTeller },
    ],
    'kekse.verrutscht': [
      kruemel(1),
      verrutscht,
      {
        nr: 3, wer: 'eule', tu: (b) => b.fliegeZu('eule', 'sitz:eule'), sagt: 'P2c.beiMir',
        reaktion: (b, lage) => (ersterGast(lage) ? b.geste(ersterGast(lage), 'nicken') : b.schaue(SPIELER, 'eule')),
      },
    ],
    'kekse.lueften': [
      { nr: 1, wer: 'eule', tu: (b) => b.schaue('eule', SPIELER), sagt: 'P2c.nochWelche', reaktion: schautEule },
      lueften,
      { nr: 3, wer: 'eule', tu: (b) => b.fliegeZu('eule', 'sitz:eule'), sagt: 'P2c.weg', reaktion: schautEule },
    ],
    'kekse.runde': rundeZeilen(1),
  },

  ende(lage) {
    if (lage.traegt.length) throw new Error(`Die Eule trägt am Ende noch ${lage.traegt.length} Kekse.`);
  },
};

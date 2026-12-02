// P2a Kekse für alle (docs/skripte/P2.md). Das Vorhaben ersetzt die Kurzform „kekse“ des Rahmens durch fünf
// Lagen: Die Eule hat Hunger, sie zeigt eine Zahl mit den Federn, wer hat mehr, gerecht teilen, gleich viele.
// In jeder Lage werden die Kekse am Ende gegessen, so beginnt die nächste mit leeren Tellern.
//
// Anlass: Die Dose ist voll, jeder soll etwas bekommen. Anfangszustand: Alle sitzen am gedeckten Tisch, die
// Dose ist zu, auf keinem Teller liegt ein Keks. Endzustand: Die Dose ist offen, alle Kekse, die auf einem
// Teller lagen, sind gegessen, die Eule trägt nichts.
//
// Beim allerersten Besuch läuft hier die Einstufung als Vorspann: Die Eule bittet um drei, dann um fünf, dann
// um acht Kekse und fragt, wer mehr hat. Das sind Bitten wie alle anderen, gewertet wird nichts.
import { SPIELER } from '../../lernstand.js';
import { neueEinstufung } from '../../einstufung.js';
import { wuerfelBild } from '../../quer/dinge.js';
import { zahlwort } from '../../skript/saetze.js';
import saetze from './saetze.js';
import { gaesteDa, platz } from './tisch.js';
import {
  anzahl, ersterGast, zahlVon, haufen, hole, legeAuf, gib, stelleAuf, zaehle, richte, sagWieViele, essZeile,
  karten, daumen, tippen, geben, zaehlen, keksStelle,
} from './kekse.js';

const KEKS = { ding: 'keks' };
const teilt = (lage) => ersterGast(lage) ?? 'eule'; // mit wem der Spieler teilt
const bekommt = (lage) => gaesteDa(lage).at(-1) ?? SPIELER; // wem die Eule mit den Federn Kekse verspricht
const teile = (frage) => (frage ?? '·').split('·');
const stufeBei = (lage, frage) => lage.stufe?.naechste()?.frage === frage;
// Für die Einstufung zählt nur, was der Spieler selbst getan hat. Stille sagt nichts über sein Können.
const geantwortet = (ergebnis) => ergebnis.wer === 'spieler' && ['a', 'b', 'c'].includes(ergebnis.zweig);

// ---------- Die Eule hat Hunger (Z5 geben, Z3 und Z4 zählen)

function hunger(ctx, lage) {
  const [id, p] = teile(ctx.frage);
  const stufe = ctx.wer === 'spieler' && stufeBei(lage, 'Z5·Ma') ? lage.stufe.naechste() : null;
  const max = Math.max(3, Math.min(ctx.raum ?? 5, 8));
  const n = stufe ? stufe.n : zahlVon(ctx.zufall, id === 'Z5' ? 2 : 3, max);
  lage.hungerN = n;
  const mit = { n, ...KEKS };
  const zeig = async (b, l, f, { laut }) => {
    await stelleAuf(b, l, 'eule', n);
    if (laut) await zaehle(b, l, 'eule');
    await b.sag('kekse.sind', mit);
  };
  const lege = (b, l) => stelleAuf(b, l, 'eule', n);
  if (ctx.wer !== 'spieler') return { n, eigen: 'P2a.ichNehme', mit, zeig };
  if (id === 'Z5' && p === 'Ma') {
    return geben(['eule'], () => ({ eule: n }), {
      mit, zeig, folge: (l) => anzahl(l, 'eule') < n,
      tat: (b, l) => sagWieViele(b, l, 'eule'),
    });
  }
  if (id === 'Z5') {
    const m = !ctx.fehlerDerEule ? n : n > 2 ? n - 1 : n + 1;
    return daumen(m === n, { mit, zeig, vor: (b, l) => stelleAuf(b, l, 'eule', m) });
  }
  if (p === 'Ma') return zaehlen('eule', { bitte: 'P2a.zaehl', zeig, vor: lege });
  // Die Eule zählt selbst. Mit Fehler lässt sie ein Zahlwort aus (Z3) oder zählt einen Keks doppelt (Z4).
  const fehler = Boolean(ctx.fehlerDerEule);
  return daumen(!fehler, {
    bitte: id === 'Z3' ? 'P2a.gezaehlt' : 'P2a.jeden', zeig,
    vor: async (b, l) => {
      await lege(b, l);
      const liste = haufen(l, 'eule');
      for (const [i, d] of liste.entries()) {
        await b.zeigeTipp(d);
        await b.sag('kekse.zahl', { n: fehler && id === 'Z3' && i === n - 1 ? n + 1 : i + 1 });
      }
      if (fehler && id === 'Z4') {
        await b.zeigeTipp(liste[0]);
        await b.sag('kekse.zahl', { n: n + 1 });
      }
    },
  });
}

const hungerStelle = (nr) => keksStelle({
  nr, stelle: 'P2a.hunger', bitte: 'P2a.hunger', form: hunger,
  // Einstufung: Gelingt es, bittet die Eule beim nächsten Mal um mehr.
  danach: (lage, f, ergebnis) => {
    if (!geantwortet(ergebnis) || !stufeBei(lage, 'Z5·Ma')) return;
    lage.stufe.antwort(ergebnis.zweig === 'a');
    lage.nochHunger = ergebnis.zweig === 'a' && stufeBei(lage, 'Z5·Ma');
  },
});

// Die Folgefrage: Auf dem Teller der Eule liegen zu wenige. Wie viele fehlen noch?
const noch = keksStelle({
  bitte: 'P2a.noch',
  form(ctx, lage) {
    const n = lage.hungerN, fehlt = n - anzahl(lage, 'eule');
    return karten(fehlt, {
      mit: { n, ...KEKS },
      tat: (b, l, f, wahl) => gib(b, l, 'eule', wahl),
      zeig: async (b, l, f, { laut }) => {
        await stelleAuf(b, l, 'eule', n);
        if (laut) await zaehle(b, l, 'eule');
        await b.sag('kekse.sind', { n, ...KEKS });
      },
    });
  },
});

// Die Zeilen einer Hunger-Lage. runde 0 läuft immer, die weiteren nur in der Einstufung.
function hungerLage(runde) {
  const wenn = runde ? { wenn: (lage) => lage.nochHunger } : {};
  return [
    {
      nr: 1, wer: 'eule', ...wenn, sagt: runde ? 'P2a.nochHunger' : 'P2a.hunger.an',
      tu: async (b) => {
        await b.fliegeZu('eule', 'dose');
        await b.oeffne('dose');
      },
      reaktion: (b) => b.schaue(SPIELER, 'dose'),
      danach: (lage) => { lage.doseOffen = true; },
    },
    { ...hungerStelle(2), ...wenn },
    { ...essZeile(3, () => ['eule']), ...wenn, sagt: 'P2a.ichEsse' },
  ];
}

// ---------- Mit den Federn zeigen (Z13)

const federn = keksStelle({
  nr: 3, stelle: 'P2a.federn', bitte: 'P2a.federn', kannGast: true,
  form(ctx, lage) {
    const n = zahlVon(ctx.zufall, 4, 5), wem = bekommt(lage);
    const bild = (b, ms) => b.zeigeBild('eule', wuerfelBild(n), ms);
    const zeig = async (b, l, f, { laut }) => {
      if (laut) await bild(b, 2600);
      await b.sag('P2a.punkte', { n });
      await gib(b, l, wem, n);
    };
    const vor = (b) => bild(b, 1500);
    if (ctx.wer === 'eule') return { n, zeig, vor };
    if (ctx.perspektive === 'Pr' && ctx.wer === 'spieler') {
      const m = ctx.fehlerDerEule ? n + 1 : n;
      return daumen(m === n, { mit: { n: m }, zeig, vor });
    }
    return karten(n, { bitte: 'P2a.federn.Er', zeig, vor, tat: (b) => bild(b, 2600) });
  },
});

// ---------- Wer hat mehr? (Z1 deutlich verschieden, Z8 knapp)

const mehr = keksStelle({
  nr: 2, stelle: 'P2a.mehr', bitte: 'P2a.mehr',
  form(ctx, lage) {
    const [id, p] = teile(ctx.frage), z = ctx.zufall;
    let klein, gross;
    if (id === 'Z8') {
      gross = zahlVon(z, 2, Math.max(3, Math.min(ctx.raum ?? 5, 7)));
      klein = gross - 1;
    } else {
      klein = zahlVon(z, 1, 3);
      gross = klein * 2 + zahlVon(z, 0, 1);
    }
    const selbst = ctx.wer === 'spieler';
    // Beim Prüfen sagt die Eule „Ich habe mehr“. Beim Machen hat sie die kleine Menge.
    const euleMehr = selbst && p === 'Pr' ? !ctx.fehlerDerEule : selbst && p === 'Ma' ? false : z() < 0.5;
    const e = euleMehr ? gross : klein, s = euleMehr ? klein : gross;
    const beide = async (b, l) => {
      await stelleAuf(b, l, 'eule', e);
      await stelleAuf(b, l, SPIELER, Math.max(s, anzahl(l, SPIELER)));
    };
    const zeig = async (b, l, f, { laut }) => {
      await beide(b, l);
      if (laut) {
        await sagWieViele(b, l, SPIELER);
        await sagWieViele(b, l, 'eule');
      }
      await b.sag(anzahl(l, SPIELER) > e ? 'P2a.duMehr' : 'P2a.ichMehr');
    };
    if (!selbst) return { eigen: 'P2a.werMehr', zeig };
    const richtig = s > e ? SPIELER : 'eule';
    if (p === 'Vo') return tippen([SPIELER, 'eule'], richtig, { mit: { a: zahlwort(s), b: zahlwort(e) }, zeig });
    if (p === 'Pr') return daumen(e > s, { zeig, vor: beide });
    if (p === 'Ma') {
      return geben([SPIELER], (l) => ({ [SPIELER]: Math.max(anzahl(l, SPIELER), e + 1) }), {
        zeig, nochmal: () => true,
        vor: (b, l) => stelleAuf(b, l, 'eule', e),
        passt: (wahl, l) => anzahl(l, SPIELER) > e,
        tat: (b, l) => sagWieViele(b, l, 'eule'),
      });
    }
    return tippen([SPIELER, 'eule'], richtig, { zeig, vor: beide });
  },
  // Einstufung: die zweite Bitte.
  danach: (lage, f, ergebnis) => {
    if (geantwortet(ergebnis) && stufeBei(lage, 'Z8·Er')) lage.stufe.antwort(ergebnis.zweig === 'a');
  },
});

// ---------- Gerecht teilen (Z12): Der Spieler und ein Gast, sonst die Eule, bekommen gleich viele

const gerecht = keksStelle({
  nr: 2, stelle: 'P2a.gerecht', bitte: 'P2a.gerecht',
  form(ctx, lage) {
    const p = ctx.perspektive, wem = teilt(lage), k = zahlVon(ctx.zufall, 2, 3);
    const ich = wem === 'eule' ? '.ich' : '', mit = { n: k, g: zahlwort(2 * k), ...(ich ? {} : { gast: wem }) };
    const hoch = (l) => Math.max(anzahl(l, SPIELER), anzahl(l, wem), 1);
    const sagBeide = async (b, l) => {
      await sagWieViele(b, l, SPIELER);
      await sagWieViele(b, l, wem);
    };
    // Abwechselnd einer für jeden, bis beide k haben.
    const verteile = async (b, l) => {
      for (let i = Math.min(anzahl(l, SPIELER), anzahl(l, wem)); i < k; i += 1) {
        for (const wo of [SPIELER, wem]) if (anzahl(l, wo) <= i) await stelleAuf(b, l, wo, i + 1);
      }
      await richte(b, l, { [SPIELER]: k, [wem]: k });
    };
    const zeig = async (b, l, f, { laut }) => {
      if (f.art === 'geben') await richte(b, l, f.soll(l));
      else await verteile(b, l);
      if (laut) await sagBeide(b, l);
      await b.sag('P2a.jederHat', { k: anzahl(l, SPIELER) });
    };
    if (ctx.wer !== 'spieler') return { eigen: 'P2a.ichTeile', zeig };
    if (p === 'Ma') {
      return geben([SPIELER, wem], (l) => ({ [SPIELER]: hoch(l), [wem]: hoch(l) }), {
        bitte: `P2a.gerecht.Ma${ich}`, mit, zeig, nochmal: () => true, tat: sagBeide,
      });
    }
    // Die Eule hat schon verteilt, einer hat einen weniger.
    const ungleich = async (b, l) => {
      await stelleAuf(b, l, SPIELER, k);
      await stelleAuf(b, l, wem, k - 1);
    };
    if (p === 'Er') return tippen([SPIELER, wem], wem, { zeig, vor: ungleich });
    if (p === 'Pr') {
      return daumen(!ctx.fehlerDerEule, { zeig, vor: ctx.fehlerDerEule ? ungleich : (b, l) => richte(b, l, { [SPIELER]: k, [wem]: k }) });
    }
    // Vorhersagen: Die Eule hält die Kekse schon, verteilt aber erst nach der Antwort.
    return karten(k, { bitte: `P2a.gerecht.Vo${ich}`, mit, zeig, vor: (b, l) => hole(b, l, 2 * k), tat: (b) => b.leuchte('eule') });
  },
});

// ---------- Gleich viele (Z19): Der Spieler hat mehr als die Eule

const gleich = keksStelle({
  nr: 2, stelle: 'P2a.gleich', bitte: 'P2a.gleich',
  form(ctx, lage) {
    const p = ctx.perspektive, z = ctx.zufall;
    const d = zahlVon(z, 1, 2), s = zahlVon(z, d + 1, Math.max(d + 1, Math.min(ctx.raum ?? 5, 6))), e = s - d;
    const beide = async (b, l) => {
      await stelleAuf(b, l, SPIELER, s);
      await stelleAuf(b, l, 'eule', Math.max(e, anzahl(l, 'eule')));
    };
    // Sie sagt den Unterschied, holt sich die fehlenden, und beide haben gleich viele.
    const zeig = async (b, l, f, { laut }) => {
      await beide(b, l);
      if (laut) {
        await sagWieViele(b, l, SPIELER);
        await sagWieViele(b, l, 'eule');
      }
      const fehlt = s - anzahl(l, 'eule');
      if (fehlt > 0) await b.sag('P2a.duHastMehr', { k: fehlt });
      await stelleAuf(b, l, 'eule', s);
      await b.sag('P2a.gleichViele');
    };
    if (ctx.wer !== 'spieler') return { zeig, vor: beide };
    if (p === 'Ma') {
      return geben(['eule'], () => ({ eule: s }), { zeig, vor: beide, tat: (b, l) => sagWieViele(b, l, 'eule') });
    }
    if (p === 'Pr') {
      const m = ctx.fehlerDerEule ? d + 1 : d;
      return daumen(m === d, { mit: { k: m }, zeig, vor: beide });
    }
    if (p === 'Vo') return karten(d, { mit: { a: zahlwort(s), b: zahlwort(e) }, zeig });
    return karten(d, { zeig, vor: beide, tat: (b) => b.leuchte(platz(SPIELER)) });
  },
});

// ---------- Das Skript

const schautEule = (b) => b.schaue(SPIELER, 'eule');

export default {
  id: 'P2a',
  ersetzt: ['kekse'],
  saetze,

  // Wer noch nicht eingestuft ist, wird beim Hunger und bei „Wer hat mehr?“ als Spieler gefragt, ohne Wertung.
  anfang(lage, besuch) {
    lage.extra = {};
    if (besuch.stand.profil.eingestuft) return;
    lage.stufe = neueEinstufung(besuch.inhalt, besuch.stand);
    lage.profil = besuch.stand.profil;
    const vor = { 'P2a.hunger': 'Z5·Ma', 'P2a.mehr': 'Z8·Er' };
    const andere = besuch.rollen.schritte.filter((s) => !(s.id in vor)).map((s) => ({ ...s, wer: 'eule' }));
    besuch.rollen = { ...besuch.rollen, schritte: [...andere, ...Object.entries(vor).map(([id, frage]) => ({ id, wer: 'kind', frage, key: null, art: 'frei' }))] };
  },

  lagen: {
    'kekse.hunger': hungerLage(0),
    'kekse.hunger2': hungerLage(1),
    'kekse.hunger3': hungerLage(2),

    'kekse.federn': [
      {
        nr: 1, wer: 'eule', wenn: ersterGast, tu: (b, lage) => b.schaue('eule', bekommt(lage)),
        sagt: 'P2a.federn.an', mit: (lage) => ({ gast: bekommt(lage) }), reaktion: (b, lage) => b.geste(bekommt(lage), 'huepfen'),
      },
      {
        nr: 2, wer: 'eule', wenn: (lage) => !ersterGast(lage), tu: (b) => b.schaue('eule', SPIELER),
        sagt: 'P2a.federn.du', reaktion: schautEule,
      },
      federn,
      { ...essZeile(4, (lage) => [bekommt(lage)]), tu: (b, lage) => b.schaue('eule', bekommt(lage)) },
    ],

    'kekse.mehr': [
      { nr: 1, wer: 'eule', tu: (b) => b.fliegeZu('eule', 'dose'), sagt: 'P2a.wirZwei', reaktion: schautEule },
      mehr,
      essZeile(3, () => [SPIELER, 'eule']),
    ],

    'kekse.gerecht': [
      { nr: 1, wer: 'eule', tu: (b) => b.fliegeZu('eule', 'dose'), sagt: 'P2a.gerecht.an', reaktion: schautEule },
      gerecht,
      essZeile(3),
    ],

    'kekse.gleich': [
      { nr: 1, wer: 'eule', tu: (b) => b.fliegeZu('eule', 'dose'), sagt: 'P2a.nochRunde', reaktion: schautEule },
      gleich,
      essZeile(3),
      {
        nr: 4, wer: 'eule', tu: (b) => b.fliegeZu('eule', 'sitz:eule'), sagt: 'P2a.satt',
        reaktion: (b, lage) => (ersterGast(lage) ? b.geste(ersterGast(lage), 'nicken') : b.schaue(SPIELER, 'eule')),
      },
    ],
  },

  folgen: { 'P2a.noch': noch },

  ende(lage) {
    if (lage.traegt.length) throw new Error(`Die Eule trägt am Ende noch ${lage.traegt.length} Kekse.`);
    if (lage.stufe?.fertig) lage.profil.eingestuft = true;
  },
};

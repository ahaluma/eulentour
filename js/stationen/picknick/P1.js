// P1 Decken für alle (docs/skripte/P1.md). Das Vorhaben ersetzt die Kurzform „tisch“ des Rahmens durch fünf
// Lagen: Teller holen, Teller zählen, Becher, noch jemand kommt, Löffel. Jede Lage hat eine Stelle, an der
// statt der Eule der Spieler dran sein kann.
//
// Anlass: Alle haben Hunger und brauchen einen Teller. Anfangszustand: Eule, Spieler und Gäste sitzen, die
// Decke ist leer, Teller, Becher und Löffel stehen auf ihren Tabletts. Kommt heute noch jemand, wartet der
// letzte Gast draußen. Endzustand: Jeder am Tisch hat einen Teller, einen Becher und einen Löffel, der
// Löffel liegt links vom Teller, die Eule trägt nichts mehr.
import { SPIELER } from '../../lernstand.js';
import { zahlBild } from '../../quer/dinge.js';
import { dreiKarten } from '../gemeinsam.js';
import saetze from './saetze.js';
import { gaesteDa, ohne, platz, nimm, verteile, bringeZurueck, holeRest, pruefeGedeckt } from './tisch.js';

const ersterGast = (lage) => gaesteDa(lage)[0];
const tablett = (art) => `vorrat:${art}`;
const LINKS = `platz:${SPIELER}:loeffel`, RECHTS = `platz:${SPIELER}:rechts`;

// Tippt der Spieler etwas anderes an, schaut ihn die Figur an (Zweig e).
const schautHer = (b, lage, f, was) => b.schaue(was.figur && was.figur !== SPIELER ? was.figur : 'eule', SPIELER);

// Jemandem fehlt etwas: Sein Platz leuchtet, und der Betroffene sagt es. Fehlt es nur dem Spieler oder
// der Eule, sagt es die Eule.
async function zeigeFehlende(b, lage, art) {
  const leer = ohne(lage, art);
  if (!leer.length) return;
  for (const p of leer) await b.leuchte(platz(p));
  const gast = leer.find((p) => gaesteDa(lage).includes(p));
  if (gast) {
    await b.geste(gast, 'huepfen');
    await b.gastSagt(gast, 'P1.kein', '', { ding: art });
  } else if (leer.includes(SPIELER)) await b.sag('P1.duKein', { ding: art });
  else await b.sag('P1.kein', { ding: art });
}

// Etwas ist übrig: Die Eule sagt es und bringt es zurück.
async function zeigeUebrige(b, lage, art) {
  const n = lage.traegt.length;
  if (!n) return;
  await b.geste('eule', 'stutzen');
  await b.sag(n === 1 ? 'P1.uebrig' : 'P1.uebrigN', { ding: art, n });
  await bringeZurueck(b, lage, art);
}

// Die Eule verteilt, was sie trägt. Man sieht, was fehlt oder übrig ist. Fehlt etwas, fliegt sie zurück
// zum Tablett: Dort braucht sie die Antwort auf die Nachfrage.
async function verteileUndZeige(b, lage, art) {
  await verteile(b, lage, art, { schaut: true });
  await zeigeUebrige(b, lage, art);
  if (ohne(lage, art).length) {
    await zeigeFehlende(b, lage, art);
    await b.fliegeZu('eule', tablett(art));
  }
}

// Die Eule zählt alle am Tisch laut und holt, was fehlt.
async function zaehleUndHole(b, lage, art) {
  await b.zaehleLaut(lage.da);
  await b.sag('P1.wirSind', { n: lage.da.length });
  await holeRest(b, lage, art, { schaut: true });
}

// ---------- Eine Stelle, an der es um die Anzahl geht: Teller holen, Becher holen
//
// formen: je Perspektive eine von drei Formen.
//   karten   „Wie viele Teller brauchen wir?“ Drei Karten, die Eule holt so viele.
//   geben    „Gib mir für jeden einen Teller.“ Der Spieler tippt Teller auf dem Tablett an oder zieht sie
//            zur Eule, dann Weiter. Die Eule verteilt, was sie bekommen hat.
//   pruefen  Die Eule oder ein Gast nennt eine Zahl, die Eule nimmt so viele. Daumen.
function anzahlStelle({ nr, schritt, art, formen, kartenBitte }) {
  const bitte = schritt; // 'P1.holen' und 'P1.becher' sind zugleich die Schlüssel der Bitten
  return {
    nr, stelle: schritt, kannGast: true, bitte,
    frage(ctx, lage) {
      const n = ohne(lage, art).length;
      const form = ctx.wer === 'spieler' ? (formen[ctx.perspektive] ?? 'karten') : 'karten';
      // Hat die Eule schon für sich und den Spieler gedeckt, fragt sie nach dem, was noch fehlt.
      const noch = lage.vorgemacht === art ? '.noch' : '';
      if (form === 'geben') {
        return {
          form, n, antwortart: 'ziehenBisWeiter', bitte: noch ? `${bitte}.${ctx.perspektive}.noch` : undefined,
          dinge: (l) => (l.vorrat[art] > 0 ? [{ art, von: tablett(art) }] : []), ziele: ['eule'],
          passt: (wahl, l) => l.traegt.length === ohne(l, art).length,
        };
      }
      if (form === 'pruefen') {
        const m = !ctx.fehlerDerEule ? n : n >= 2 ? n - 1 : n + 1;
        const gast = ctx.behauptet === 'eule' ? null : ctx.behauptet;
        return { form, n, m, gast, antwortart: 'daumen', richtig: !ctx.fehlerDerEule, mit: { n: m, ding: art, gast }, bitte: gast ? `${bitte}.PrGast` : undefined };
      }
      return { form, n, antwortart: 'karten', karten: dreiKarten(n), richtig: n, bitte: `${kartenBitte}${noch}`, ausfuehrlich: ctx.ausfuehrlich };
    },
    // Beim Prüfen nennt erst jemand die Zahl, und die Eule nimmt so viele.
    davor: async (b, lage, f) => {
      if (f.form !== 'pruefen') return;
      if (f.gast) await b.gastSagt(f.gast, 'P1.zahlDinge', zahlBild(f.m), { n: f.m, ding: art });
      await nimm(b, lage, art, f.m);
    },
    eule: async (b, lage, f) => {
      if (f.ausfuehrlich) {
        await b.zaehleLaut(lage.da);
        await b.sag('P1.wirSind', { n: lage.da.length });
      }
      await b.sag('P1.ichNehme', { n: f.n, ding: art });
      await nimm(b, lage, art, f.n);
      await verteile(b, lage, art, { schaut: true });
    },
    // Die Eule deckt für den Spieler und für sich. Danach geht es um die Gäste.
    vormachen: async (b, lage) => {
      await nimm(b, lage, art, 2);
      await b.sag('P1.vor');
      await verteile(b, lage, art, { schaut: true, ausser: gaesteDa(lage) });
      await b.fliegeZu('eule', tablett(art));
      lage.vorgemacht = art;
    },
    gast: (b, lage, f, gast, wahl) => b.gastSagt(gast, 'P1.zahlDinge', zahlBild(wahl), { n: wahl, ding: art }),
    zug: async (b, lage) => {
      lage.traegt.push(await b.nimm('eule', art));
      lage.vorrat[art] -= 1;
    },
    // Passend: Die Eule tut genau das Gesagte, es geht auf.
    a: async (b, lage, f, wahl, mehr) => {
      if (f.form === 'karten') {
        const holt = mehr?.zweiter ? ohne(lage, art).length : wahl;
        if (holt) await b.sag('P1.zahlDinge', { n: holt, ding: art });
        await nimm(b, lage, art, holt);
      } else if (f.form === 'pruefen' && lage.traegt.length < f.n) {
        await b.sag('P1.nochEiner');
        await nimm(b, lage, art, f.n - lage.traegt.length);
      } else if (f.form === 'pruefen' && lage.traegt.length > f.n) {
        await b.sag('P1.zuViel');
      }
      await verteile(b, lage, art, { schaut: true });
      await bringeZurueck(b, lage, art);
    },
    // Unpassend: Die Eule tut genau das Gesagte. Man sieht, was fehlt oder übrig ist.
    b: async (b, lage, f, wahl) => {
      if (f.form === 'karten') {
        await b.sag('P1.zahlDinge', { n: wahl, ding: art });
        await nimm(b, lage, art, wahl);
      }
      if (f.form === 'pruefen' && f.richtig) {
        await b.sag('P1.nachzaehlen');
        return;
      }
      await verteileUndZeige(b, lage, art);
    },
    c: (b, lage) => zaehleUndHole(b, lage, art),
    d: async (b, lage) => {
      await b.sag('wiese.ichZaehle');
      await zaehleUndHole(b, lage, art);
    },
    e: schautHer,
    // Die Folgefrage „Wie viele fehlen noch?“ gibt es nur, wenn wirklich etwas fehlt.
    mitFolge: (lage, f) => {
      lage.fehltArt = art;
      return f.form !== 'pruefen' && ohne(lage, art).length > 0;
    },
    // Hat der Spieler der Eule zu viele gegeben, stimmt der Tisch schon: Es gibt nichts mehr zu fragen.
    nochmal: (lage, f) => f.form !== 'geben' || ohne(lage, art).length > 0,
  };
}

// ---------- Die Folgefrage: Wie viele fehlen noch?

const fehlen = {
  bitte: 'P1.fehlen',
  frage(ctx, lage) {
    const art = lage.fehltArt, n = ohne(lage, art).length;
    return { art, n, antwortart: 'karten', karten: dreiKarten(n), richtig: n, mit: { ding: art } };
  },
  a: async (b, lage, f, wahl) => {
    await b.sag('P1.zahlDinge', { n: wahl, ding: f.art });
    await nimm(b, lage, f.art, wahl);
    await verteile(b, lage, f.art, { schaut: true });
  },
  b: async (b, lage, f, wahl) => {
    await b.sag('P1.zahlDinge', { n: wahl, ding: f.art });
    await nimm(b, lage, f.art, wahl);
    await verteile(b, lage, f.art, { schaut: true });
    await zeigeUebrige(b, lage, f.art);
    await zeigeFehlende(b, lage, f.art);
  },
  c: async (b, lage, f) => {
    const leer = ohne(lage, f.art);
    if (leer.length) await b.zaehleLaut(leer.map(platz));
    await holeRest(b, lage, f.art, { schaut: true });
  },
  d: async (b, lage, f) => {
    await b.sag('wiese.ichZaehle');
    await b.zaehleLaut(ohne(lage, f.art).map(platz));
    await holeRest(b, lage, f.art, { schaut: true });
  },
  e: schautHer,
};

// ---------- Teller zählen (Z4): jeden Teller einmal antippen, die Eule zählt mit

const teller = (lage) => lage.da.map(platz);

const zaehlen = {
  nr: 2, stelle: 'P1.teller', bitte: 'P1.teller',
  frage(ctx, lage) {
    Object.assign(lage, { gezaehlt: [], doppelt: 0 });
    const n = lage.da.length;
    return {
      n, antwortart: 'tippen', ziele: teller,
      fertig: (l) => l.gezaehlt.length >= n,
      passt: (wahl, l) => l.doppelt === 0 && l.gezaehlt.length === n,
    };
  },
  zug: async (b, lage, f, wahl) => {
    if (lage.gezaehlt.includes(wahl)) {
      lage.doppelt += 1;
      await b.sag('P1.schon');
      return;
    }
    lage.gezaehlt.push(wahl);
    await b.sag('P1.zahl', { n: lage.gezaehlt.length });
  },
  eule: async (b, lage, f) => {
    await b.zaehleLaut(teller(lage));
    await b.sag('P1.zahlDinge', { n: f.n, ding: 'teller' });
  },
  a: (b, lage, f) => b.sag('P1.zahlDinge', { n: f.n, ding: 'teller' }),
  b: async (b, lage) => {
    await b.geste('eule', 'stutzen');
    await b.sag('P1.nochmalZaehlen');
    Object.assign(lage, { gezaehlt: [], doppelt: 0 });
  },
  c: async (b, lage, f) => {
    await b.zaehleLaut(teller(lage));
    await b.sag('P1.zahlDinge', { n: f.n, ding: 'teller' });
  },
  d: async (b, lage, f) => {
    await b.sag('wiese.ichZaehle');
    await b.zaehleLaut(teller(lage));
    await b.sag('P1.zahlDinge', { n: f.n, ding: 'teller' });
  },
  e: schautHer,
};

// ---------- Noch jemand kommt (Z9): Wie viele sind wir jetzt?

const kommt = (lage) => lage.spaeter;
const neuer = (lage) => lage.neu;

const klingel = {
  nr: 6, stelle: 'P1.klingel', wenn: neuer, kannGast: true, bitte: 'P1.klingel',
  frage(ctx, lage) {
    const n = lage.da.length;
    return { n, antwortart: 'karten', karten: [n - 1, n, n + 1], richtig: n };
  },
  // Die Eule holt so viele Teller dazu, wie die Antwort mehr sagt als vorher am Tisch saßen.
  eule: async (b, lage, f) => {
    await b.sag('P1.jetztSind', { n: f.n });
    await holeRest(b, lage, 'teller', { schaut: true });
  },
  gast: (b, lage, f, gast, wahl) => b.gastSagt(gast, 'P1.zahl', zahlBild(wahl), { n: wahl }),
  a: async (b, lage, f, wahl, mehr) => {
    if (!mehr?.zweiter || ohne(lage, 'teller').length) await b.sag('P1.einerDazu');
    await holeRest(b, lage, 'teller', { schaut: true });
  },
  b: async (b, lage, f, wahl) => {
    const dazu = wahl - (f.n - 1);
    await b.sag(dazu === 0 ? 'P1.keinerDazu' : 'P1.nDazu', { n: dazu, ding: 'teller' });
    if (dazu > 0) {
      await b.fliegeZu('eule', tablett('teller'));
      await nimm(b, lage, 'teller', dazu);
      await verteile(b, lage, 'teller', { schaut: true });
      await zeigeUebrige(b, lage, 'teller');
    }
    await zeigeFehlende(b, lage, 'teller');
    await b.fliegeZu('eule', 'sitz:eule');
  },
  c: (b, lage) => zaehleUndHole(b, lage, 'teller'),
  d: async (b, lage) => {
    await b.sag('wiese.ichZaehle');
    await zaehleUndHole(b, lage, 'teller');
  },
  e: schautHer,
  mitFolge: () => false,
};

// ---------- Der Löffel des Spielers (R3): links neben den Teller

const loeffel = {
  nr: 4, stelle: 'P1.loeffel', bitte: 'P1.loeffel',
  frage(ctx) {
    const form = ctx.wer === 'spieler' ? ctx.perspektive : 'eule';
    if (form === 'Ma') return { form, antwortart: 'ziehen', dinge: [{ art: 'loeffel', von: tablett('loeffel') }], ziele: [LINKS, RECHTS], richtig: LINKS };
    if (form === 'Pr') return { form, antwortart: 'daumen', richtig: !ctx.fehlerDerEule, seite: ctx.fehlerDerEule ? RECHTS : LINKS };
    return { form, antwortart: 'tippen', ziele: [LINKS, RECHTS], richtig: LINKS };
  },
  // Außer wenn der Spieler ihn selbst vom Tablett nimmt, bringt die Eule den Löffel zum Platz des Spielers.
  // Beim Prüfen legt sie ihn schon hin, links oder aus Versehen rechts.
  davor: async (b, lage, f) => {
    if (f.form === 'Ma') return;
    await nimm(b, lage, 'loeffel', 1);
    await b.fliegeZu('eule', platz(SPIELER));
    if (f.form === 'Pr') await lege(b, lage, f.seite);
  },
  eule: async (b, lage) => {
    await b.sag('P1.deinLoeffel');
    await lege(b, lage, LINKS);
  },
  a: async (b, lage, f, wahl) => {
    if (f.form === 'Ma') await legeVomSpieler(b, lage, wahl);
    else if (f.form === 'Pr' && lage.loeffelSeite === RECHTS) {
      await b.sag('P1.dasIstRechts');
      await lege(b, lage, LINKS);
    } else if (f.form !== 'Pr') await lege(b, lage, wahl);
    await b.schaue(SPIELER, LINKS);
  },
  // Der Löffel liegt rechts, bei allen anderen links. Oder er liegt links, und der Spieler meint, das passe nicht.
  b: async (b, lage, f, wahl) => {
    if (f.form === 'Ma') await legeVomSpieler(b, lage, wahl);
    else if (f.form !== 'Pr') await lege(b, lage, wahl);
    if (lage.loeffelSeite === LINKS) {
      await b.sag('P1.ichSchaue');
      return;
    }
    await b.geste('eule', 'stutzen');
    await b.schaue('eule', 'platz:eule:loeffel');
    await b.sag('P1.andereSeite');
  },
  c: async (b, lage) => {
    await bringe(b, lage);
    await b.zeigeTipp(LINKS);
    if (lage.loeffelSeite === LINKS) {
      await b.sag('P1.liegtLinks');
      return;
    }
    await b.sag('P1.linksIstHier');
    await lege(b, lage, LINKS);
  },
  d: async (b, lage) => {
    await bringe(b, lage);
    await b.sag('P1.deinLoeffel');
    await lege(b, lage, LINKS);
  },
  e: schautHer,
};

// Liegt der Löffel noch auf dem Tablett, bringt ihn die Eule zum Platz des Spielers.
async function bringe(b, lage) {
  if (lage.traegt.length || lage.hat[SPIELER].loeffel) return;
  await nimm(b, lage, 'loeffel', 1);
  await b.fliegeZu('eule', platz(SPIELER));
}

// Die Eule legt den Löffel des Spielers auf eine Seite seines Tellers, oder sie legt ihn um.
async function lege(b, lage, seite) {
  const d = lage.hat[SPIELER].loeffel ?? lage.traegt.pop();
  if (lage.loeffelSeite !== seite) await b.lege(d, seite);
  lage.hat[SPIELER].loeffel = d;
  lage.loeffelSeite = seite;
}

// Der Spieler hat den Löffel vom Tablett auf eine Seite seines Tellers gezogen oder getippt.
async function legeVomSpieler(b, lage, wahl) {
  const d = await b.nimm(SPIELER, 'loeffel');
  lage.vorrat.loeffel -= 1;
  await b.lege(d, wahl.ziel, wahl.ort ? { von: wahl.ort } : {});
  lage.hat[SPIELER].loeffel = d;
  lage.loeffelSeite = wahl.ziel;
}

// ---------- Das Skript

export default {
  id: 'P1',
  ersetzt: ['tisch'],
  saetze,

  // Kommt heute noch jemand (P1.klingel) und sind mindestens zwei Gäste eingeladen, wartet der letzte draußen.
  anfang(lage, besuch) {
    const klingelt = besuch.rollen.schritte.some((s) => s.id === 'P1.klingel');
    if (klingelt && lage.gaeste.length >= 2) {
      lage.spaeter = lage.gaeste.at(-1);
      lage.da = lage.da.filter((p) => p !== lage.spaeter);
    }
  },

  lagen: {
    'tisch.holen': [
      {
        nr: 1, wer: 'eule', tu: (b) => b.schaue('eule', platz(SPIELER)), sagt: 'P1.decken',
        reaktion: (b, lage) => (ersterGast(lage) ? b.geste(ersterGast(lage), 'nicken') : b.schaue(SPIELER, 'eule')),
      },
      {
        nr: 2, wer: 'eule', sagt: 'P1.ichHole', mit: () => ({ ding: 'teller' }),
        tu: (b) => b.fliegeZu('eule', tablett('teller')),
        reaktion: (b) => b.schaue(SPIELER, tablett('teller')),
      },
      anzahlStelle({ nr: 3, schritt: 'P1.holen', art: 'teller', formen: { Vo: 'karten', An: 'geben' }, kartenBitte: 'P1.holen.Vo' }),
      {
        nr: 4, wer: 'eule', tu: (b) => b.fliegeZu('eule', 'sitz:eule'), sagt: 'P1.jederHat', mit: () => ({ ding: 'teller' }),
        reaktion: (b) => b.schaue(SPIELER, platz(SPIELER)),
      },
    ],

    'tisch.teller': [
      {
        nr: 1, wer: 'eule', tu: (b) => b.schaue('eule', platz(SPIELER)), sagt: 'P1.fuerJeden',
        reaktion: (b) => b.schaue(SPIELER, 'eule'),
      },
      zaehlen,
      {
        nr: 3, wer: 'eule', sagt: 'P1.ichHole', mit: () => ({ ding: 'becher' }),
        tu: (b) => b.fliegeZu('eule', tablett('becher')),
        reaktion: (b) => b.schaue(SPIELER, tablett('becher')),
      },
    ],

    'tisch.becher': [
      anzahlStelle({ nr: 2, schritt: 'P1.becher', art: 'becher', formen: { An: 'karten', Ma: 'geben', Pr: 'pruefen' }, kartenBitte: 'P1.becher.An' }),
      {
        nr: 3, wer: 'eule', tu: (b) => b.fliegeZu('eule', 'sitz:eule'), sagt: 'P1.jederHat', mit: () => ({ ding: 'becher' }),
        reaktion: (b, lage) => (ersterGast(lage) ? b.geste(ersterGast(lage), 'nicken') : b.schaue(SPIELER, 'eule')),
      },
    ],

    // Die Überraschung „Gast kommt“ nach dem Leitfaden für Skripte.
    'tisch.klingel': [
      {
        nr: 1, wer: 'ereignis', wenn: kommt, tu: (b, lage) => b.geheZu(lage.spaeter, 'mitte'),
        reaktion: async (b, lage) => {
          await b.schaue('eule', lage.spaeter);
          await b.schaue(SPIELER, lage.spaeter);
        },
      },
      {
        nr: 2, wer: 'eule', wenn: kommt, tu: (b) => b.geste('eule', 'winken'), sagt: 'P1.daKommt', mit: (lage) => ({ gast: lage.spaeter }),
        reaktion: (b, lage) => b.geste(lage.spaeter, 'huepfen'),
      },
      {
        nr: 3, wer: kommt, wenn: kommt, sagt: 'P1.darfIch',
        reaktion: async (b) => {
          await b.geste('eule', 'nicken');
          await b.sag('P1.setzDich');
        },
      },
      {
        nr: 4, wer: kommt, wenn: kommt, tu: (b, lage) => b.geheZu(lage.spaeter, `sitz:${lage.spaeter}`),
        reaktion: (b, lage) => b.schaue(ersterGast(lage), lage.spaeter),
        danach: (lage) => {
          lage.da = [...gaesteDa(lage), lage.spaeter, SPIELER, 'eule'];
          lage.neu = lage.spaeter;
          lage.spaeter = null;
        },
      },
      {
        nr: 5, wer: 'eule', wenn: neuer, tu: (b, lage) => b.schaue('eule', platz(lage.neu)), sagt: 'P1.wirWaren', mit: (lage) => ({ n: lage.da.length - 1 }),
        reaktion: (b, lage) => b.schaue(lage.neu, platz(lage.neu)),
      },
      klingel,
      {
        nr: 7, wer: 'eule', wenn: neuer, sagt: 'P1.hier', mit: (lage) => ({ gast: lage.neu }),
        tu: async (b, lage) => {
          await b.fliegeZu('eule', tablett('becher'));
          await nimm(b, lage, 'becher', 1);
          await verteile(b, lage, 'becher');
        },
        reaktion: async (b, lage) => {
          await b.schaue(lage.neu, platz(lage.neu));
          await b.gastSagt(lage.neu, 'wiese.danke');
        },
      },
    ],

    'tisch.loeffel': [
      {
        nr: 1, wer: 'eule', tu: (b) => b.fliegeZu('eule', tablett('loeffel')), sagt: 'P1.nochLoeffel',
        reaktion: (b, lage) => (ersterGast(lage) ? b.geste(ersterGast(lage), 'nicken') : b.schaue(SPIELER, 'eule')),
      },
      {
        nr: 2, wer: 'eule', sagt: 'P1.loeffelLinks',
        tu: async (b, lage) => {
          await nimm(b, lage, 'loeffel', lage.da.length - 1);
          await verteile(b, lage, 'loeffel', { ausser: [SPIELER] });
        },
        reaktion: (b, lage) => Promise.all(gaesteDa(lage).map((g) => b.schaue(g, platz(g)))),
      },
      {
        nr: 3, wer: 'eule', tu: (b) => b.fliegeZu('eule', tablett('loeffel')), sagt: 'P1.deinerFehlt',
        reaktion: (b) => b.schaue(SPIELER, platz(SPIELER)),
      },
      loeffel,
      {
        nr: 5, wer: 'eule', tu: (b) => b.fliegeZu('eule', 'sitz:eule'), sagt: 'P1.fertig',
        reaktion: async (b, lage) => {
          await b.schaue(SPIELER, platz(SPIELER));
          if (ersterGast(lage)) await b.geste(ersterGast(lage), 'nicken');
        },
      },
    ],
  },

  folgen: { 'P1.fehlen': fehlen },

  ende(lage) {
    pruefeGedeckt(lage);
    if (lage.loeffelSeite !== LINKS) throw new Error('Der Löffel des Spielers liegt nicht links.');
    if (lage.spaeter) throw new Error(`${lage.spaeter} wartet noch draußen.`);
  },
};

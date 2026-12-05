// Was die vier Keks-Vorhaben P2a bis P2d teilen: wo Kekse liegen, was die Eule mit ihnen tut, und die Zweige
// a bis e einer Stelle, an der es um Kekse geht. Die Lage ist die einzige Wahrheit: Kekse liegen bei einer
// Person (lage.hat[p].kekse) oder auf einem Teller für später (lage.extra['extra:0']).
import { SPIELER } from '../../lernstand.js';
import { zahlBild } from '../../quer/dinge.js';
import rahmen from './rahmen.js';
import { gaesteDa, platz } from './tisch.js';

export const EXTRA = ['extra:0', 'extra:1'];
export const VOLL = 10; // so viele Kekse haben auf einem Teller Platz
const istPerson = (wo) => !wo.startsWith('extra:');
export const ortVon = (wo) => (istPerson(wo) ? platz(wo) : wo);
export const haufen = (lage, wo) => (istPerson(wo) ? lage.hat[wo].kekse : ((lage.extra ??= {})[wo] ??= []));
export const anzahl = (lage, wo) => haufen(lage, wo).length;
export const ersterGast = (lage) => gaesteDa(lage)[0] ?? null;
export const alle = (liste, tu) => Promise.all(liste.map(tu));

// Eine Zahl von min bis max, beide eingeschlossen.
export const zahlVon = (zufall, min, max) => min + Math.min(Math.max(0, max - min), Math.floor(zufall() * (max - min + 1)));
// Drei Karten um n, nie unter null.
export const kartenUm = (n, min = 1) => { const a = Math.max(min, n - 1); return [a, a + 1, a + 2]; };

// ---------- Was die Eule tut

// Die Eule fliegt zur Dose, macht sie auf und nimmt n Kekse.
export async function hole(b, lage, n) {
  if (n <= 0) return;
  await b.fliegeZu('eule', 'dose');
  await b.oeffne('dose');
  lage.doseOffen = true;
  for (let i = 0; i < n; i += 1) {
    lage.traegt.push(await b.nimm('eule', 'keks'));
    lage.vorrat.keks -= 1;
  }
}

// Sie legt n der Kekse, die sie trägt, auf einen Teller.
export async function legeAuf(b, lage, wo, n = lage.traegt.length) {
  if (n <= 0) return;
  await b.fliegeZu('eule', ortVon(wo));
  for (let i = 0; i < n && lage.traegt.length; i += 1) {
    const d = lage.traegt.pop();
    await b.lege(d, ortVon(wo));
    haufen(lage, wo).push(d);
  }
}

export async function gib(b, lage, wo, n) {
  await hole(b, lage, n);
  await legeAuf(b, lage, wo, n);
}

// Sie nimmt n Kekse von einem Teller.
export async function nimmVon(b, lage, wo, n) {
  if (n <= 0) return;
  await b.fliegeZu('eule', ortVon(wo));
  for (let i = 0; i < n && anzahl(lage, wo); i += 1) {
    const d = haufen(lage, wo).pop();
    await b.nimm('eule', d);
    lage.traegt.push(d);
  }
}

// Was sie trägt, kommt zurück in die Dose.
export async function zurueck(b, lage) {
  if (!lage.traegt.length) return;
  await b.fliegeZu('eule', 'dose');
  while (lage.traegt.length) {
    await b.lege(lage.traegt.pop(), 'dose');
    lage.vorrat.keks += 1;
  }
}

// Sie sorgt dafür, dass auf dem Teller genau n liegen: holt dazu oder bringt zurück.
export async function stelleAuf(b, lage, wo, n) {
  const ist = anzahl(lage, wo);
  if (n > ist) {
    await hole(b, lage, n - ist - lage.traegt.length);
    await legeAuf(b, lage, wo, n - ist);
  } else if (n < ist) {
    await nimmVon(b, lage, wo, ist - n);
    await zurueck(b, lage);
  }
}

// Sie zählt die Kekse auf einem Teller laut, einen nach dem anderen. ab: so viele sind schon gezählt.
export async function zaehle(b, lage, wo, ab = 0) {
  const liste = haufen(lage, wo);
  for (const [i, d] of liste.entries()) {
    await b.zeigeTipp(d);
    await b.sag('kekse.zahl', { n: ab + i + 1 });
  }
  return ab + liste.length;
}

// Wer Kekse hat, isst sie auf. Für eine Reaktion: Dort dürfen mehrere zugleich handeln.
export async function esst(b, lage, wer = lage.da) {
  const hungrig = wer.filter((p) => anzahl(lage, p));
  await alle(hungrig, (p) => b.iss(p));
  for (const p of hungrig) lage.hat[p].kekse = [];
}

// ---------- Was der Spieler tut

// Ein Zug des Spielers beim Ziehen: ein Keks aus der Dose auf einen Teller, von einem Teller zurück in die
// Dose oder von Teller zu Teller. wahl: { ding, ziel, ort } mit ziel = 'dose', eine Person oder 'extra:0'.
export async function zugVomSpieler(b, lage, wahl) {
  let d = wahl.ding;
  if (typeof d === 'string') {
    d = await b.nimm(SPIELER, 'keks');
    lage.vorrat.keks -= 1;
  } else {
    for (const wo of [...lage.da, ...EXTRA]) {
      const i = haufen(lage, wo).indexOf(d);
      if (i >= 0) haufen(lage, wo).splice(i, 1);
    }
  }
  const von = wahl.ort ? { von: wahl.ort } : {};
  if (wahl.ziel === 'dose') {
    await b.lege(d, 'dose', von);
    lage.vorrat.keks += 1;
  } else {
    await b.lege(d, ortVon(wahl.ziel), von);
    haufen(lage, wahl.ziel).push(d);
  }
}

export const ausDose = [{ art: 'keks', von: 'dose' }];
export const zielAuf = (wo) => ({ ort: ortVon(wo), wert: wo });
const schautHer = (b, lage, f, was) => b.schaue(was.figur && was.figur !== SPIELER ? was.figur : 'eule', SPIELER);

// ---------- Die Formen einer Frage
//
// Jede Frage (das Ergebnis von form(ctx, lage)) trägt selbst, was zu ihr gehört:
//   vor(b, lage, f)       was vor der Bitte geschieht (die Eule legt hin, deckt zu, behauptet etwas)
//   zeig(b, lage, f, { laut })  löst die Frage auf: Die Eule tut, was die Sache klärt, und sagt, was man sieht.
//                         Danach stimmt die Lage, in jedem Zweig. Mit laut zählt sie dabei vor.
//   tat(b, lage, f, wahl) Zweig b: was man nach einer unpassenden Antwort sieht (sonst ein Hinweis)
//   eigen                 der Satz, mit dem die Eule den Schritt als ihre eigene Tat beginnt
// Die Hilfen unten bauen die üblichen Formen. Was fehlt, ergänzt das Skript.

export const karten = (n, mehr = {}) => ({ art: 'karten', antwortart: 'karten', karten: kartenUm(n, mehr.min ?? 1), richtig: n, ...mehr });
export const daumen = (stimmt, mehr = {}) => ({ art: 'daumen', antwortart: 'daumen', richtig: Boolean(stimmt), ...mehr });
export const tippen = (ziele, richtig, mehr = {}) => ({ art: 'tippen', antwortart: 'tippen', ziele: ziele.map(zielAuf), richtig, falsch: ziele.find((z) => z !== richtig), ...mehr });

// Geben: Der Spieler zieht Kekse, bis er Weiter drückt. soll(lage): { wo: anzahl } für jedes Ziel, so wie es
// am Ende stimmt. zurueck: Kekse dürfen von den Zielen auch wieder in die Dose.
export function geben(ziele, soll, mehr = {}) {
  return {
    art: 'geben', antwortart: 'ziehenBisWeiter', orte: ziele, soll,
    dinge: (l) => [...(l.vorrat.keks > 0 && ziele.some((wo) => anzahl(l, wo) < VOLL) ? ausDose : []), ...(mehr.zurueck ? ziele.flatMap((wo) => haufen(l, wo)) : [])],
    ziele: [...ziele.map(zielAuf), ...(mehr.zurueck ? ['dose'] : [])],
    passt: (wahl, l) => Object.entries(soll(l)).every(([wo, n]) => anzahl(l, wo) === n),
    // Liegen irgendwo schon mehr, als es sein sollen, hilft Weiterziehen nicht: keine Nachfrage.
    nochmal: (l) => Boolean(mehr.zurueck) || Object.entries(soll(l)).every(([wo, n]) => anzahl(l, wo) <= n),
    ...mehr,
  };
}

// Zählen: Der Spieler tippt jeden Keks einmal an, seine Figur sagt die Zahl dazu. ab: Von dort wird weitergezählt.
export function zaehlen(wo, mehr = {}) {
  return {
    art: 'zaehlen', antwortart: 'tippen', wo, ab: 0,
    ziele: (l) => haufen(l, wo),
    fertig: (l) => l.gezaehlt.length >= anzahl(l, wo),
    passt: (wahl, l) => l.doppelt === 0 && l.gezaehlt.length === anzahl(l, wo),
    ...mehr,
  };
}

// Die Zweige einer Keks-Stelle. def: { nr, stelle, bitte, kannGast, wenn, form(ctx, lage), danach }.
export function keksStelle(def) {
  const { form, ...rest } = def;
  return {
    ...rest,
    frage(ctx, lage) {
      const f = form(ctx, lage);
      if (f.art === 'zaehlen') Object.assign(lage, { gezaehlt: [], doppelt: 0 });
      f.gefragt = ctx.wer !== 'eule';
      return f;
    },
    // Bevor sie jemanden fragt, setzt sich die Eule: So verdeckt sie nicht, worum es geht.
    davor: async (b, lage, f) => {
      await f.vor?.(b, lage, f);
      if (f.gefragt) await b.fliegeZu('eule', 'sitz:eule');
    },
    eule: async (b, lage, f) => {
      if (f.eigen) await b.sag(f.eigen, f.mit);
      await f.zeig(b, lage, f, { laut: true, selbst: true });
    },
    gast: (b, lage, f, gast, wahl) => (f.art === 'daumen'
      ? b.gastSagt(gast, wahl ? 'kekse.ja' : 'kekse.nein')
      : b.gastSagt(gast, 'kekse.zahl', zahlBild(wahl), { n: wahl })),
    zug: async (b, lage, f, wahl) => {
      if (f.art !== 'zaehlen') return zugVomSpieler(b, lage, wahl);
      if (lage.gezaehlt.includes(wahl)) {
        lage.doppelt += 1;
        return b.sag('kekse.schon');
      }
      lage.gezaehlt.push(wahl);
      return b.gastSagt(SPIELER, 'kekse.zahl', '', { n: f.ab + lage.gezaehlt.length });
    },
    // Passend: Die Eule tut, was die Sache zeigt. Hat sie sich geirrt, wird geprüft: „Das prüfen wir.“ sagt die
    // Eule oder ein Gast (js/skript/redeanteil.js), dann zählt sie nach.
    a: async (b, lage, f, wahl) => {
      const irrtum = f.art === 'daumen' && !f.richtig;
      if (irrtum) {
        await b.sag('pruef.an');
        await b.sag('kekse.ichZaehleNach');
      }
      await f.zeig(b, lage, f, { laut: irrtum, wahl });
    },
    // Unpassend: Man sieht, was die Antwort bedeutet, oder die Eule lenkt den Blick noch einmal hin.
    b: async (b, lage, f, wahl) => {
      await b.geste('eule', 'stutzen');
      if (f.art === 'zaehlen') {
        await b.sag('kekse.nochmalZaehlen');
        Object.assign(lage, { gezaehlt: [], doppelt: 0 });
      } else if (f.tat) await f.tat(b, lage, f, wahl);
    },
    // Nach einer unpassenden Antwort auf eine Behauptung wird geprüft, wie oben.
    c: async (b, lage, f) => {
      if (f.art === 'daumen') await b.sag('pruef.an');
      await f.zeig(b, lage, f, { laut: true });
    },
    d: async (b, lage, f) => {
      await b.sag('wiese.ichZaehle');
      await f.zeig(b, lage, f, { laut: true });
    },
    e: schautHer,
    mitFolge: (lage, f) => Boolean(f.folge?.(lage)),
    nochmal: (lage, f) => (f.nochmal ? f.nochmal(lage) : true),
  };
}

// Die Eule richtet alle Ziele so her, wie es stimmt.
export async function richte(b, lage, soll) {
  for (const [wo, n] of Object.entries(soll)) await stelleAuf(b, lage, wo, n);
  await zurueck(b, lage);
}

// Die Eule sagt, wie viele Kekse bei jemandem liegen: „Du hast drei Kekse.“ „Der Hase hat keinen Keks.“
export function sagWieViele(b, lage, wo) {
  const n = anzahl(lage, wo), art = wo === SPIELER ? 'du' : wo === 'eule' ? 'ich' : 'gast';
  return b.sag(`kekse.${art}${n ? 'Hat' : 'Keinen'}`, { k: n || 1, ...(art === 'gast' ? { gast: wo } : {}) });
}

// Eine Zeile, in der alle essen, die Kekse haben.
export const essZeile = (nr, wer = (lage) => lage.da) => ({
  nr, wer: 'eule', tu: (b) => b.schaue('eule', SPIELER), sagt: 'kekse.appetit',
  reaktion: async (b, lage) => {
    await b.schaue(SPIELER, platz(SPIELER));
    await esst(b, lage, wer(lage));
  },
});

// Zum Schluss bekommt jeder am Tisch einen Keks, und alle essen auf, was auf ihren Tellern liegt. Die Zeilen
// sind die Kurzform des Rahmens, davor fliegt die Eule zur Dose. nr: die Nummer der ersten Zeile.
export const rundeZeilen = (nr) => [
  {
    nr, wer: 'eule', tu: (b) => b.fliegeZu('eule', 'dose'), sagt: 'kekse.zumSchluss',
    reaktion: (b) => b.schaue(SPIELER, 'dose'),
  },
  ...rahmen.teile.find((t) => t.id === 'kekse').zeilen.slice(1).map((z, i) => ({ ...z, nr: nr + 1 + i })),
];

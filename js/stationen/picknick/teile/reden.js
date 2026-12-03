// Teil 6 des Verlaufs: das Gespräch über die Verteilung. Das Spiel wählt nach jedem Gespräch das nächste, das
// zur Lage passt (js/stationen/picknick/gespraech.js). Kein Stück kommt dazu oder geht verloren: Nach jeder
// Antwort ergeben Teller und Tablett zusammen die Anfangsmenge.
import { SPIELER } from '../../../lernstand.js';
import { zahl, anrede } from '../../../sprache.js';
import { anzahl, stuecke, legeStueck, verteilung, einigenErlaubt, waehleFassung, merkeVerteilung, wieViele } from '../besuch.js';
import { naechstesGespraech, gegenueber, dreiKarten, wertung, wertungZaehlen, SCHRITT } from '../gespraech.js';
import { teil } from './bau.js';
import { frage, sagt, zaehle, hoere, werteAntwort, schauen, Z } from './fragen.js';
import { zahlBild } from '../../../quer/dinge.js';

const S = SPIELER;
const n = (lage, wer) => anzahl(lage, wer);
const teller = (wer) => `teller:${wer}`;
const nachbarn = (x, max = 10) => [x - 1, x + 1].filter((y) => y >= 1 && y <= max);

// ---------- 6a Wie viele hast du?

// Jemand bestätigt, was man sieht. Die Zahl hat die Figur des Spielers schon gesagt, darum wiederholt sie
// niemand: Liegen die Stücke in zwei Reihen, sagt er „Zwei oben, zwei unten.“, sonst nickt er.
async function bestaetige(k, wer, wo) {
  const plaetze = k.lage.pk.auf[wo], oben = plaetze.slice(0, 5).filter(Boolean).length, unten = plaetze.slice(5).filter(Boolean).length;
  if (wo !== 'tablett' && oben && unten) await sagt(k, wer, '6a.reihen', { O: Z(oben), u: zahl(unten) });
  else await k.b.geste(wer, 'nicken');
}

// Was die Figur des Spielers sagt, wenn sie sagt, wie viele bei jemandem liegen: „Auf meinem Teller liegen vier.“
const ichSage = (viele) => [viele, 'antwort.zahl'];

// Wer nachzählt, tippt jedes Stück an und zählt laut. Nach einer unpassenden Antwort sagt er es vorher an.
const zaehltNach = (k, wo) => async (wahl, wer) => {
  if (wahl != null) await sagt(k, wer, '6a.nach');
  await zaehle(k, wer, stuecke(k.lage, wo));
  if (wahl == null) await sagt(k, wer, ...(n(k.lage, wo) === 1 ? ['irrt.ist'] : ['irrt.sind', { n: n(k.lage, wo) }]));
};

async function g6a(k, lage, f) {
  const { b } = k, G = lage.pk.gast;
  if (f === 'D') {
    await b.schaue(S, G);
    await sagt(k, S, '6a.D1');
    await b.schaue(G, teller(G));
    await sagt(k, G, '6a.D2', { n: wieViele(lage, n(lage, G)) });
    return b.geste('eule', 'nicken');
  }
  const wo = f === 'C' ? G : f === 'E' ? 'eule' : S, fragt = 'BC'.includes(f) ? G : 'eule', x = n(lage, wo);
  // Es zählt, wem der Teller gehört; beim Teller des Spielers, wer gefragt hat.
  const zaehlt = wo === S ? fragt : wo;
  return frage(k, {
    fragt, satz: `6a.${f}1`, an: f === 'E' ? 'gruppe' : 'spieler', zaehlt,
    antwort: { art: 'karten', karten: dreiKarten(x, k.zufall, { max: 12 }), richtig: x, zaehlen: stuecke(lage, wo), sagt: ichSage({ A: '6a.ichHabe', B: '6a.aufMeinem' }[f] ?? '6a.duHast') },
    wertung: wertungZaehlen(k, SCHRITT['6a'], x, { an: wo !== S }), wertungPr: wertungZaehlen(k, SCHRITT['6a'], x, { pr: true }),
    passt: () => bestaetige(k, zaehlt, wo), zeige: zaehltNach(k, wo),
    gast: { sagt: (z) => sagt(k, G, '6a.zahl', { Z: Z(z) }, zahlBild(z)), irrbar: nachbarn(x) },
  });
}

// ---------- 6b Wie viele liegen noch auf dem Tablett?

async function g6b(k, lage, f) {
  const G = lage.pk.gast, x = n(lage, 'tablett'), fragt = 'BD'.includes(f) ? G : 'eule';
  if (f === 'D') {
    await k.b.schaue(S, 'tablett');
    await sagt(k, S, '6b.D1');
  }
  return frage(k, {
    fragt, satz: f === 'D' ? '6b.D2' : `6b.${f}1`, an: f === 'C' ? 'gruppe' : 'spieler', zaehlt: fragt,
    antwort: { art: 'karten', karten: dreiKarten(x, k.zufall), richtig: x, zaehlen: stuecke(lage, 'tablett'), sagt: ichSage('6b.gast') },
    wertung: wertungZaehlen(k, SCHRITT['6b'], x), wertungPr: wertungZaehlen(k, SCHRITT['6b'], x, { pr: true }),
    passt: () => bestaetige(k, fragt, 'tablett'), zeige: zaehltNach(k, 'tablett'),
    gast: { sagt: (z) => (z === 1 ? sagt(k, G, '6a.zahl', { Z: Z(z) }, zahlBild(z)) : sagt(k, G, '6b.gast', { n: z }, zahlBild(z))), irrbar: nachbarn(x, 20) },
  });
}

// ---------- 6c Wer hat mehr?

// Zwei Teller rücken nebeneinander, und man sieht es Platz für Platz. Liegt noch etwas auf dem Tablett,
// bleiben sie liegen und leuchten nacheinander auf. Wer weniger hat, sagt es; hat der Spieler weniger, der andere.
async function vergleiche(k, a, c) {
  const { b, lage } = k, pk = lage.pk;
  const [viel, wenig] = n(lage, a) >= n(lage, c) ? [a, c] : [c, a], d = n(lage, viel) - n(lage, wenig);
  const ruecke = (wer, ort) => Promise.all([
    b.lege(pk.ding.teller[wer], ort ?? teller(wer)),
    ...pk.auf[wer].map((s, i) => (s ? b.lege(s, `${ort ?? teller(wer)}:${i}`) : null)),
  ]);
  const frei = !anzahl(lage, 'tablett');
  if (frei) {
    await ruecke(viel, 'vergleich:0');
    await ruecke(wenig, 'vergleich:1');
  } else {
    await b.leuchte(teller(viel));
    await b.leuchte(teller(wenig));
  }
  if (!d) await sagt(k, 'eule', '6c.gleich', { n: wieViele(lage, n(lage, viel)) });
  else if (wenig !== S) {
    await b.schaue(wenig, viel);
    await sagt(k, wenig, '6c.mehr', { n: wieViele(lage, n(lage, viel)), m: wieViele(lage, n(lage, wenig)), d: wieViele(lage, d) });
  } else {
    await b.schaue(viel, S);
    await sagt(k, viel, '6c.ich', { n: wieViele(lage, n(lage, viel)), m: wieViele(lage, n(lage, wenig)), d: wieViele(lage, d) });
  }
  if (frei) {
    await ruecke(viel, null);
    await ruecke(wenig, null);
  }
}

// Grob (einer hat mindestens doppelt so viele) zählt für „Mengen grob vergleichen“, sonst für das genaue Vergleichen.
const wertungMehr = (k, lage, a, c, p) => {
  const [x, y] = [n(lage, a), n(lage, c)].sort((u, v) => v - u);
  return wertung(k, SCHRITT['6c'], [[x >= 2 * y && y >= 1 ? 'Z1' : 'Z8', p]], Math.max(x, 1));
};

async function g6c(k, lage, f) {
  const { b } = k, G = lage.pk.gast, v = verteilung(lage), da = lage.pk.da;
  const meist = da.find((w) => v.n[w] === v.max), wenigst = [...da].reverse().find((w) => v.n[w] === v.min);
  if (f === 'E') {
    await b.schaue(S, G);
    await sagt(k, S, '6c.E1');
    return vergleiche(k, G, 'eule');
  }
  if (f === 'A' || f === 'B') {
    // Die Figur des Spielers sagt, wen das Kind antippt: „Ich habe mehr.“ „Hase hat die meisten.“
    const sagtMehr = (w) => { const wer = String(w).split(':')[1], art = f === 'A' ? 'Mehr' : 'Meisten'; return wer === S ? [`6c.ich${art}`] : wer === 'eule' ? [`6c.eule${art}`] : [`6c.er${art}`, { ruf: anrede(wer) }]; };
    const ziele = (f === 'A' ? [S, G] : da).map(teller), paar = f === 'A' ? [S, G] : [meist, meist === S ? wenigst : S];
    const richtig = teller(f === 'A' ? (v.n[S] > v.n[G] ? S : G) : meist);
    return frage(k, {
      fragt: f === 'A' ? 'eule' : G, satz: `6c.${f}1`, an: 'spieler', antwort: { art: 'tippen', ziele, richtig, sagt: sagtMehr },
      wertung: wertungMehr(k, lage, ...paar, 'Er'), passt: () => vergleiche(k, ...paar), zeige: () => vergleiche(k, ...paar),
    });
  }
  const paar = f === 'D' ? [G, G === wenigst ? meist : wenigst] : [meist, wenigst];
  if (f === 'D') {
    await b.schaue(G, teller(G));
    await sagt(k, G, '6c.D1');
  }
  // C fragt die Gruppe, ob alle gleich viele haben; D lässt den Spieler die Behauptung des Gasts prüfen.
  const richtig = f === 'C' ? v.gleich : v.n[G] === v.min && da.filter((w) => v.n[w] === v.min).length === 1;
  return frage(k, {
    fragt: 'eule', satz: f === 'C' ? '6c.C1' : 'irrt.stimmt', an: f === 'C' ? 'gruppe' : 'spieler', antwort: { art: 'daumen', richtig },
    wertung: wertungMehr(k, lage, ...paar, 'Pr'), passt: () => vergleiche(k, ...paar), zeige: () => vergleiche(k, ...paar),
    gast: { sagt: () => vergleiche(k, ...paar) },
  });
}

// ---------- 6d Ausgleichen

// Der Spieler zieht ein Stück vom Tablett oder vom eigenen Teller auf einen Teller. Liefert, woher und wohin,
// oder null, wenn nichts kam. Auf einen vollen Teller passt nichts: Das Stück rutscht zurück.
async function zieheEins(k, lage, { ms, weiter = false, nurTablett = false } = {}) {
  const { b } = k, pk = lage.pk;
  for (let i = 0; i < 4; i += 1) {
    const dinge = [...stuecke(lage, 'tablett'), ...(nurTablett ? [] : stuecke(lage, S))];
    if (!dinge.length) return null;
    const w = await b.ziehe(dinge, pk.da.map(teller), { ...(ms ? { ms } : {}), weiter });
    if (w == null || w.weiter) return null;
    if (w.daneben || w.figur) continue;
    const von = pk.auf.tablett.includes(w.ding) ? 'tablett' : S, zu = String(w.ziel).split(':')[1];
    if (zu === von || anzahl(lage, zu) >= 10) {
      await b.rutscheZurueck(w.ding);
      if (zu !== von) await sagt(k, zu, 'voll.A1');
      continue;
    }
    await legeStueck(b, lage, w.ding, zu);
    return { von, zu };
  }
  return null;
}

// Eine Figur gibt ein Stück vom eigenen Teller.
const gib = (k, lage, von, zu) => legeStueck(k.b, lage, stuecke(lage, von).at(-1), zu);

async function g6d(k, lage, f) {
  const { b } = k, pk = lage.pk, G = pk.gast, X = gegenueber(pk);
  if (f === 'C') {
    await b.schaue(X, S);
    await sagt(k, X, '6d.C1');
    // Manchmal vorher als Vorhersage: „Wenn ich dir einen gebe, wie viele hast du dann?“
    if (pk.gefragt >= 1 && pk.gefragt < 3 && k.zufall() < 0.5) {
      const dann = n(lage, S) + 1;
      return frage(k, {
        fragt: X, satz: '6d.wenn', an: 'spieler', zaehlt: X, antwort: { art: 'karten', karten: dreiKarten(dann, k.zufall, { max: 12 }), richtig: dann, sagt: ichSage('6d.dannHabe') },
        wertung: wertung(k, SCHRITT['6d'], [['Z9', 'Vo']], dann),
        passt: async () => { await gib(k, lage, X, S); await bestaetige(k, X, S); },
        zeige: async (wahl, wer) => { await gib(k, lage, X, S); await zaehltNach(k, S)(wahl, wer); },
      });
    }
    await gib(k, lage, X, S);
    return sagt(k, S, 'dank.A1');
  }
  if (f === 'D') {
    await b.schaue('eule', 'tablett');
    await sagt(k, 'eule', '6d.D1', { n: n(lage, 'tablett') });
    await schauen(k, S);
    // Frei: Der Spieler verteilt den Rest, wie er mag.
    while (anzahl(lage, 'tablett') && await zieheEins(k, lage, { nurTablett: true, ms: 8000 }));
    return b.raeumeAntworten();
  }
  // A: Der Gast (ohne Gast die Eule) bittet um eines. B: Die Eule bittet um zwei für den Gast.
  const bekommt = f === 'A' ? X : G, soll = f === 'A' ? 1 : 2, vorher = n(lage, bekommt);
  const fragt = f === 'A' ? X : 'eule';
  await b.schaue(fragt, S);
  await sagt(k, fragt, `6d.${f}1`, { m: wieViele(lage, vorher) });
  pk.gefragt += 1;
  await schauen(k, S);
  let vonTeller = 0, zuege = 0;
  for (; zuege < soll; zuege += 1) {
    const z = await zieheEins(k, lage, { ms: zuege ? 8000 : undefined });
    if (!z) break;
    if (z.von === S) vonTeller += 1;
  }
  await b.raeumeAntworten();
  const dazu = n(lage, bekommt) - vorher;
  if (zuege) {
    k.tag.ohneAntwort = 0;
    werteAntwort(k, wertung(k, SCHRITT['6d'], [[f === 'A' ? 'Z9' : 'Z5', 'Ma']], f === 'A' ? vorher + 1 : 2), dazu === soll);
  }
  if (dazu > 0) await sagt(k, bekommt, 'dank.A1');
  // Kam nichts an, nimmt sich die Figur selbst ein Stück vom Tablett. Vom Teller eines anderen nimmt niemand.
  else if (anzahl(lage, 'tablett') && n(lage, bekommt) < 10) {
    await sagt(k, bekommt, '6d.nehme');
    await gib(k, lage, 'tablett', bekommt);
  }
  // Danach oft eine Frage zur neuen Lage.
  if (!dazu || k.zufall() < 0.3) return null;
  if (vonTeller && pk.gefragt < 3 && n(lage, S) >= 1) {
    const x = n(lage, S);
    return frage(k, {
      fragt: 'eule', satz: '6d.jetzt', an: 'spieler', antwort: { art: 'karten', karten: dreiKarten(x, k.zufall, { max: 12 }), richtig: x, zaehlen: stuecke(lage, S), sagt: ichSage('6a.ichHabe') },
      wertung: wertung(k, SCHRITT['6d'], [[vonTeller === 1 ? 'Z9' : 'Z17', 'Er']], x + vonTeller),
      passt: () => bestaetige(k, 'eule', S), zeige: zaehltNach(k, S),
    });
  }
  const paar = [S, bekommt];
  return frage(k, {
    fragt: 'eule', satz: '6d.gleich', an: 'gruppe', antwort: { art: 'daumen', richtig: n(lage, S) === n(lage, bekommt) },
    wertung: wertungMehr(k, lage, ...paar, 'Pr'), passt: () => vergleiche(k, ...paar), zeige: () => vergleiche(k, ...paar),
    gast: { sagt: () => vergleiche(k, ...paar) },
  });
}

// ---------- 6e Anders hingelegt

// Die Plätze, auf denen x Stücke weit auseinander über beide Reihen liegen.
export const verstreut = (x) => Array.from({ length: x }, (_, i) => (x === 1 ? 0 : Math.round((i * 9) / (x - 1))));

async function g6e(k, lage, f) {
  const { b } = k, pk = lage.pk, G = pk.gast, wer = 'AB'.includes(f) ? 'eule' : G, da = stuecke(lage, wer), x = da.length;
  await b.schaue(wer, teller(wer));
  if (f === 'D') {
    // Der Gast schiebt alle eng zusammen. Nach dem Zählen liegen sie wieder auf ihren Plätzen.
    for (const [i, d] of da.entries()) await b.lege(d, `eng:${wer}:${i}`);
  } else {
    const plaetze = verstreut(x), neu = Array(10).fill(null);
    for (const [i, d] of da.entries()) neu[plaetze[i]] = d;
    pk.auf[wer] = neu;
    for (const [i, d] of [...da.entries()].reverse()) await b.lege(d, `teller:${wer}:${plaetze[i]}`);
  }
  if (f === 'C' || f === 'D') await sagt(k, wer, `6e.${f}1`);
  // Es sind nicht mehr und nicht weniger geworden. Danach zählt, wem der Teller gehört, laut nach.
  const zaehltLaut = async () => {
    await zaehle(k, wer, stuecke(lage, wer));
    await sagt(k, wer, '6e.immer', { n: x });
    if (f === 'D') for (const [i, d] of pk.auf[wer].entries()) if (d) await b.lege(d, `teller:${wer}:${i}`);
  };
  return frage(k, {
    fragt: 'eule', satz: { A: '6e.A1', B: '6e.B1', C: 'irrt.stimmt', D: '6e.D2' }[f], an: f === 'A' ? 'gruppe' : 'spieler',
    antwort: { art: 'daumen', richtig: false }, wertung: wertung(k, SCHRITT['6e'], [['Z7', 'Pr']], x),
    passt: zaehltLaut, zeige: zaehltLaut,
    gast: { sagt: async () => { await sagt(k, G, '6e.A2', { n: x }); await zaehltLaut(); } },
  });
}

// ---------- 6f Gerecht teilen und der Rest

// Die Eule verteilt den Rest reihum, solange er für alle reicht.
async function verteileRest(k, lage) {
  const { da } = lage.pk;
  await k.b.geste('eule', 'winken');
  while (anzahl(lage, 'tablett') >= da.length && da.every((w) => anzahl(lage, w) < 10)) {
    for (const w of da) await gib(k, lage, 'tablett', w);
  }
}

// Wer am meisten hat, gibt dem, der am wenigsten hat, bis keiner mehr als eines mehr hat.
async function gleicheAus(k, lage) {
  let gesagt = false;
  for (let i = 0; i < 20; i += 1) {
    const v = verteilung(lage);
    if (v.max - v.min < 2) return;
    const von = lage.pk.da.find((w) => v.n[w] === v.max), zu = lage.pk.da.find((w) => v.n[w] === v.min);
    await k.b.schaue(von, zu);
    if (!gesagt && zu === S) await sagt(k, von, '6d.C1');
    gesagt = true;
    await gib(k, lage, von, zu);
  }
}

// Was am Ende zu sehen ist: Jeder hat gleich viele, oder es bleibt etwas übrig.
async function sagErgebnis(k, lage) {
  const v = verteilung(lage), uebrig = v.rest || (v.gleich ? 0 : lage.pk.da.filter((w) => v.n[w] === v.max).length);
  if (!uebrig) await sagt(k, 'eule', '6f.jeder', { n: wieViele(lage, v.min) });
  else if (uebrig === 1) await sagt(k, 'eule', '6f.D1');
  else await sagt(k, 'eule', '6f.uebrig', { Z: Z(uebrig) });
}

async function g6f(k, lage, f) {
  const { b } = k, pk = lage.pk, G = pk.gast, v = verteilung(lage), p = pk.da.length;
  if (f === 'D') {
    await b.schaue('eule', 'tablett');
    return sagt(k, 'eule', '6f.D1');
  }
  if (f === 'C') {
    await b.schaue(G, 'tablett');
    await sagt(k, G, '6f.C1', { Z: Z(v.rest) });
    // Das Kind kann sie auf einen Teller ziehen. Sonst sagt seine Figur, dass sie zurückkommen.
    let gezogen = 0;
    while (anzahl(lage, 'tablett') && await zieheEins(k, lage, { nurTablett: true, ms: 6000 })) gezogen += 1;
    await b.raeumeAntworten();
    if (!gezogen) await sagt(k, S, '6f.C2');
    return null;
  }
  if (f === 'B') {
    return frage(k, {
      fragt: 'eule', satz: '6f.B1', mit: { n: wieViele(lage, v.min) }, an: 'spieler',
      antwort: { art: 'karten', karten: dreiKarten(v.rest, k.zufall), richtig: v.rest, zaehlen: stuecke(lage, 'tablett') },
      wertung: wertung(k, SCHRITT['6f'], [['Z12', 'An']], v.rest),
      passt: () => bestaetige(k, 'eule', 'tablett'), zeige: zaehltNach(k, 'tablett'),
    });
  }
  // A: Geht es auf, wenn jeder gleich viele bekommen soll? Danach wird es ausprobiert.
  const mitRest = v.rest > 0, alle = Object.values(v.n).reduce((a, x) => a + x, 0);
  await b.schaue(G ?? 'eule', 'tablett');
  await sagt(k, G ?? 'eule', '6f.A1');
  const probiere = async () => {
    await (mitRest ? verteileRest(k, lage) : gleicheAus(k, lage));
    await sagErgebnis(k, lage);
  };
  return frage(k, {
    fragt: 'eule', satz: '6f.A2', an: 'spieler', antwort: { art: 'daumen', richtig: (mitRest ? v.rest : alle) % p === 0 },
    wertung: wertung(k, SCHRITT['6f'], [['Z12', 'Pr']], 5), passt: probiere, zeige: probiere,
  });
}

// ---------- Teil 6 als Ganzes

const SPIELE = { '6a': g6a, '6b': g6b, '6c': g6c, '6d': g6d, '6e': g6e, '6f': g6f };

async function rede(k, lage) {
  const pk = lage.pk, gespielt = [];
  const c = { gast: pk.gast, klein: pk.klein, zuletzt: { ...pk.merk.fassungen }, vor: new Set(k.rollen.schritte.filter((s) => s.wer === 'kind').map((s) => s.id)) };
  for (;;) {
    const g = naechstesGespraech(lage, { gefragt: pk.gefragt, gespielt }, k.zufall, c);
    if (!g) break;
    pk.merk.fassungen[g.g] = g.f;
    pk.gespraeche.push(g);
    await SPIELE[g.g](k, lage, g.f);
    await k.b.raeumeAntworten();
    gespielt.push(g.g);
  }
  // Jetzt steht fest, worüber man sich einigt. Erst danach merkt sich das Spiel die Verteilung von heute,
  // damit „Gestern hattest du weniger“ sich auf den letzten Besuch bezieht.
  pk.fassung.einigen = waehleFassung(pk.merk, 'einigen', einigenErlaubt(lage, k.tag.datum), pk.zufall);
  merkeVerteilung(lage, k.tag.datum);
}

export const reden = teil('reden', [{ gespraech: rede }]);

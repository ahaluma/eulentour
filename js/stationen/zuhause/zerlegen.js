// „Eier aus zwei Kartons“ beim Backen (docs/luecken-verlauf.md): Zerlegen. Das Rezept braucht n Eier, und sie
// kommen aus zwei Kartons. Je Besuch eine Fassung: machen (anders holen als die Eule), erkennen (wie viele sind
// es zusammen), vorhersagen (wie viele aus dem anderen Karton) oder prüfen (stimmt, was der Gast sagt).
// Am Ende liegen genau n Eier in der Reihe auf dem Tisch.
import { werteAntwort } from '../picknick/teile/fragen.js';
import { S, Z, z, sagt, ichSage, zaehle, zaehltFuer, frage, karten } from './szene.js';

export const ZERLEGEN = ['machen', 'erkennen', 'vorhersagen', 'pruefen'];
// tauschen: eine zweite Fassung für Vorhersagen. Erst drei und zwei, dann andersherum zwei und drei: Wie viele
// sind es dann? Es sind wieder gleich viele (Tauschaufgabe ohne Zeichen, docs/plusminus-verlauf.md).
const PERSPEKTIVE = { machen: 'Ma', erkennen: 'Er', vorhersagen: 'Vo', pruefen: 'Pr', tauschen: 'Vo' };
export const zerlegenFuer = (perspektive) => ZERLEGEN.find((w) => PERSPEKTIVE[w] === perspektive) ?? 'machen';

const imKarton = (t, c) => t.kartons[c].eier.filter(Boolean);
// Die Eier aus dem zweiten Karton liegen mit einer Lücke daneben: So sieht man die zwei Teile.
const platz = (t, c) => t.ab.length + (c === 1 && t.teile ? 1 : 0);

// Ein Ei kommt aus Karton c in die Reihe. Woher es kam, merkt sich die Lage.
async function hol(k, c, ding = null, ms = 380) {
  const t = k.lage.t, eier = t.kartons[c].eier, j = ding ? eier.indexOf(ding) : eier.findLastIndex(Boolean);
  if (j < 0) return;
  const d = eier[j];
  eier[j] = null;
  await k.b.schiebe(d, `ab:${platz(t, c)}`, { ms, bogen: 30 });
  t.ab.push(d);
  t.woher.set(d, [c, j]);
}
// Das letzte geholte Ei kommt an seinen Platz im Karton zurück.
async function zurueck(k) {
  const t = k.lage.t, d = t.ab.pop(), [c, j] = t.woher.get(d);
  t.kartons[c].eier[j] = d;
  t.woher.delete(d);
  await k.b.schiebe(d, `k:${c}:${j}`, { ms: 320, bogen: 30 });
}
const aus = (t, c) => t.ab.filter((d) => t.woher.get(d)[0] === c).length;
const sind = (k, a, c, n) => sagt(k, 'eule', 'ze.sind', { Z: Z(a), zahl: z(c), summe: z(n) });

// neuerKarton: Die Eule holt den zweiten Karton aus dem Kühlschrank (js/stationen/zuhause/H3.js).
export async function zerlegen(k, t, neuerKarton) {
  const { b } = k, n = t.n, wie = t.zerlegen, zaehlt = zaehltFuer(k, 'H3.zerlegen', n, ([, q]) => q === PERSPEKTIVE[wie]);
  Object.assign(t, { woher: new Map(), teile: true });
  await neuerKarton(k);
  await sagt(k, 'eule', 'b.brauchen', { zahl: z(n) });
  // a aus dem ersten Karton, c aus dem zweiten.
  let a = 1 + Math.floor(k.zufall() * (n - 1));
  // Beim Tauschen müssen die zwei Teile verschieden sein, sonst sieht man nichts.
  if (wie === 'tauschen' && a * 2 === n) a -= 1;
  const c = n - a;
  if (wie === 'machen') {
    // Die Eule zeigt eine Art und legt die Eier zurück. Der Spieler holt sie anders.
    const a0 = n - 1;
    await sagt(k, 'eule', 'ze.nehme', { zahl: z(a0) });
    for (let i = 0; i < a0; i += 1) await hol(k, 0);
    await sagt(k, 'eule', 'ze.und', { zahl: z(1) });
    await hol(k, 1);
    await sagt(k, 'eule', 'ze.zurueck');
    while (t.ab.length) await zurueck(k);
    await b.schaue('eule', S);
    await sagt(k, 'eule', 'ze.anders', { zahl: z(n) });
    t.gefragt += 1;
    t.teile = false;
    let getan = 0;
    while (t.ab.length < n) {
      const da = [...imKarton(t, 0), ...imKarton(t, 1)], w = await b.ziehe(da, ['ablage'], { ms: getan ? 5000 : 12000 });
      if (w?.ziel !== 'ablage' || !da.includes(w.ding)) break;
      await hol(k, t.kartons[0].eier.includes(w.ding) ? 0 : 1, w.ding, 200);
      getan += 1;
    }
    await b.raeumeAntworten();
    if (getan) { k.tag.ohneAntwort = 0; werteAntwort(k, zaehlt, t.ab.length === n && aus(t, 0) !== a0); } else k.tag.ohneAntwort = (k.tag.ohneAntwort ?? 0) + 1;
    if (t.ab.length < n) { await sagt(k, 'G', 'b.zuWenig'); while (t.ab.length < n) await hol(k, aus(t, 1) ? 0 : 1); }
    const x = aus(t, 0), y = aus(t, 1);
    if (x && y) await sind(k, x, y, n); else await sagt(k, 'eule', 'b.zusammenSind', { zahl: z(n) });
  } else if (wie === 'erkennen') {
    // Zwei Teile liegen da. Wie viele sind es zusammen?
    await sagt(k, 'G', 'ze.ausBeiden');
    for (let i = 0; i < a; i += 1) await hol(k, 0);
    for (let i = 0; i < c; i += 1) await hol(k, 1);
    const zeig = async () => { await zaehle(k, 'eule', t.ab, 'zahl'); await sind(k, a, c, n); };
    await frage(k, { fragt: 'eule', satz: 'ze.zusammen', antwort: { art: 'karten', karten: karten(k, n), richtig: n, zaehlen: [...t.ab], sagt: ichSage('b.zusammenSind') }, zaehlt, passt: () => sind(k, a, c, n), zeige: zeig });
  } else if (wie === 'vorhersagen') {
    // Ein Teil liegt da. Der andere entsteht erst nach der Antwort.
    await sagt(k, 'eule', 'ze.nehme', { zahl: z(a) });
    for (let i = 0; i < a; i += 1) await hol(k, 0);
    await frage(k, {
      fragt: 'eule', satz: 'ze.anderen', antwort: { art: 'karten', karten: karten(k, c), richtig: c }, zaehlt,
      passt: async () => { for (let i = 0; i < c; i += 1) await hol(k, 1); await sind(k, a, c, n); },
    });
  } else if (wie === 'tauschen') {
    // Erst a aus dem ersten und c aus dem zweiten Karton. Dann andersherum: c und a. Wie viele sind es dann?
    await sagt(k, 'G', 'ze.ausBeiden');
    for (let i = 0; i < a; i += 1) await hol(k, 0);
    for (let i = 0; i < c; i += 1) await hol(k, 1);
    await sind(k, a, c, n);
    await sagt(k, 'eule', 'ze.andersherum');
    while (t.ab.length) await zurueck(k);
    await sagt(k, 'eule', 'ze.nehme', { zahl: z(c) });
    await sagt(k, 'eule', 'ze.und', { zahl: z(a) });
    const zeig = async () => {
      for (let i = 0; i < c; i += 1) await hol(k, 0);
      for (let i = 0; i < a; i += 1) await hol(k, 1);
      await zaehle(k, 'eule', t.ab, 'zahl');
      await sind(k, c, a, n);
    };
    await frage(k, { fragt: 'eule', satz: 'ze.dann', antwort: { art: 'karten', karten: karten(k, n), richtig: n, sagt: ichSage('b.zusammenSind') }, zaehlt, passt: async () => { for (let i = 0; i < c; i += 1) await hol(k, 0); for (let i = 0; i < a; i += 1) await hol(k, 1); await sind(k, c, a, n); }, zeige: zeig });
    await sagt(k, 'eule', 'ze.gleich');
  } else {
    // Der Gast holt die Eier und sagt, wie viele es sind. Manchmal ist eines zu viel.
    const mehr = k.zufall() < 0.6 ? 1 : 0;
    await sagt(k, 'G', 'ze.ausBeiden');
    for (let i = 0; i < a; i += 1) await hol(k, 0);
    for (let i = 0; i < c + mehr; i += 1) await hol(k, 1);
    await sagt(k, 'G', 'ze.meint', { Z: Z(a), zahl: z(c + mehr), summe: z(n) });
    await frage(k, {
      fragt: 'eule', satz: 'stimmt', antwort: { art: 'daumen', richtig: !mehr }, zaehlt,
      passt: async () => {
        await zaehle(k, 'eule', t.ab, 'zahl');
        await sind(k, a, c + mehr, n + mehr);
        if (mehr) { await sagt(k, 'eule', 'ze.zuViel'); await zurueck(k); }
      },
    });
  }
  t.teile = false;
  await sagt(k, 'eule', 'b.genug');
}

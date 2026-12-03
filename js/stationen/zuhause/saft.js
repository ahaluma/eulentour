// „Saft zum Essen“ in der Küche (docs/luecken-verlauf.md): Inhalt vergleichen. Nach dem Tischdecken stellt die
// Eule Gläser auf den Tisch. Je Besuch eine Fassung: erkennen (wo ist mehr), vorhersagen (wie hoch steht der
// Saft im breiten Glas) oder prüfen (ist es nach dem Umschütten weniger). Danach wird der Saft getrunken.
import { S, sagt, zaehltFuer, frage, FRAGEN_MAX, gleichzeitig } from './szene.js';
import { GLAS, SAEFTE, glasNr, menge, standFuer } from '../../quer/hausdinge.js';

export const SAFT = ['erkennen', 'vorhersagen', 'pruefen', 'ohne'];
const PERSPEKTIVE = { erkennen: 'Er', vorhersagen: 'Vo', pruefen: 'Pr' };
// Welche Fassung zur geplanten Frage gehört.
export const saftFuer = (perspektive) => Object.keys(PERSPEKTIVE).find((w) => PERSPEKTIVE[w] === perspektive) ?? 'erkennen';

// Wie schwer „Wo ist mehr?“ ist, folgt der mitlernenden Schätzung im Bereich Größen (js/schaetzung.js), ohne
// Schätzung dem Alter. Stufe 1: zwei gleiche Gläser, verschieden voll. Stufe 2: verschieden breite Gläser, und
// im breiteren steht der Saft gleich hoch oder höher. Stufe 3: Der Saft steht im schmaleren Glas höher; mal ist
// trotzdem im breiten mehr, mal wirklich im schmalen.
export function saftStufe(stand) {
  const s = stand?.schaetzung?.bereiche?.groessen?.staerke ?? (Number.isFinite(stand?.profil?.alter) ? stand.profil.alter - 0.5 : 4);
  return s < 4.5 ? 1 : s < 5.5 ? 2 : 3;
}

// Gläser für „Wo ist mehr?“, für Stufe 2 und 3. Ein Paar ist [Form, Stand] links und rechts. Es zählt die Menge
// (Stand mal Grundfläche). Damit das Bild nicht täuscht, ist der Unterschied deutlich: mindestens das Anderthalbfache,
// und auch die Fläche im Bild (Stand mal Breite) ist beim volleren Glas klar größer.
const STAENDE = [20, 28, 36, 44, 52, 60, 70, 80, 92, 104];
export function saftPaare(stufe) {
  const paare = [], glaeser = [];
  for (let f = 0; f < GLAS.b.length; f += 1) for (const st of STAENDE) if (st <= GLAS.h[f] - 14) glaeser.push([f, st]);
  for (const [fa, sa] of glaeser) for (const [fb, sb] of glaeser) {
    if (GLAS.b[fa] === GLAS.b[fb]) continue;
    const [mehr, weniger] = menge(fa, sa) > menge(fb, sb) ? [[fa, sa], [fb, sb]] : [[fb, sb], [fa, sa]];
    if (menge(...mehr) < 1.5 * menge(...weniger) || flaeche(...mehr) < 1.2 * flaeche(...weniger)) continue;
    const breiter = GLAS.b[mehr[0]] > GLAS.b[weniger[0]], hoeher = mehr[1] - weniger[1];
    if (stufe === 2 && breiter && hoeher >= 0) paare.push({ glaeser: [[fa, sa], [fb, sb]], art: hoeher ? 'hoeher' : 'breiter' });
    if (stufe === 3 && breiter && hoeher <= -16) paare.push({ glaeser: [[fa, sa], [fb, sb]], art: 'breiter' });
    if (stufe === 3 && !breiter && hoeher >= 16) paare.push({ glaeser: [[fa, sa], [fb, sb]], art: 'hoeher' });
  }
  return paare;
}
const flaeche = (f, st) => (GLAS.b[f] - 2 * GLAS.wand) * st;

// Ein Glas ist { ding, form, stand, platz }. form: 0 gewöhnlich, 1 hoch und schmal, 2 breit, 3 dick (hausdinge.js).
// stand ist die Höhe des Saftes, farbe die Sorte des Saftes, striche die Striche am breiten Glas.
async function stelleHin(k, form, stand, platz, striche = false) {
  const farbe = k.lage.t.saftFarbe ?? 0;
  const g = { ding: await k.b.hole('saftglas', `glas:${platz}:${form}`, { i: glasNr({ form, stand, farbe, striche }) }), form, stand, platz, striche };
  k.lage.t.glaeser.push(g);
  return g;
}
const fuelle = async (k, g, stand) => { g.stand = stand; await k.b.wandle(g.ding, 'saftglas', { i: glasNr({ ...g, farbe: k.lage.t.saftFarbe ?? 0 }) }); };
// Wie viel Saft in einem Glas ist.
export const inhalt = (g) => menge(g.form, g.stand);

// Die Eule schüttet um: Das Glas kommt über das andere, wird leer, das andere füllt sich mit derselben Menge, und
// es kommt zurück.
async function schuette(k, von, nach) {
  const { b } = k, m = inhalt(von) + inhalt(nach);
  await b.schiebe(von.ding, `giess:${nach.platz}`, { ms: 500, bogen: 30 });
  await fuelle(k, von, 0);
  await fuelle(k, nach, standFuer(nach.form, m));
  await b.pause(300);
  await b.schiebe(von.ding, `glas:${von.platz}:${von.form}`, { ms: 500, bogen: 30 });
}

// Welcher Strich am breiten Glas der Höhe am nächsten ist, auf der der Saft aus dem hohen Glas steht.
export const strichFuer = (stand) => GLAS.striche.reduce((n, y, j) => (Math.abs(y - stand) < Math.abs(GLAS.striche[n] - stand) ? j : n), 0);

export async function saft(k, t) {
  const { b } = k, wie = t.saftWie;
  if (wie === 'ohne' || t.gefragt >= FRAGEN_MAX) return;
  t.saftFarbe ??= Math.floor(k.zufall() * SAEFTE.length);
  const zaehlt = zaehltFuer(k, 'H1.saft', 2, ([, q]) => q === PERSPEKTIVE[wie]);
  await sagt(k, 'G', 'sa.durst');
  await b.ansicht('saft');
  if (wie === 'erkennen') {
    // Stufe 1: zwei gleiche Gläser, verschieden voll. Sonst verschieden breite Gläser (saftPaare).
    const stufe = t.saftStufe ?? 1, links = k.zufall() < 0.5;
    let paar, art = 'hoeher';
    if (stufe === 1) {
      const [wenig, viel] = [[30, 76], [52, 76], [30, 52]][Math.floor(k.zufall() * 3)];
      paar = links ? [[0, viel], [0, wenig]] : [[0, wenig], [0, viel]];
    } else {
      const alle = saftPaare(stufe);
      // In Stufe 3 ist es mal im breiten, mal im schmalen Glas mehr: erst die Art, dann das Paar.
      const arten = [...new Set(alle.map((p) => p.art))], gewollt = arten[Math.floor(k.zufall() * arten.length)], passend = alle.filter((p) => p.art === gewollt);
      ({ glaeser: paar, art } = passend[Math.floor(k.zufall() * passend.length)]);
      if (links) paar = [paar[1], paar[0]];
    }
    const a = await stelleHin(k, ...paar[0], 0), c = await stelleHin(k, ...paar[1], 1), voll = inhalt(a) > inhalt(c) ? a : c;
    await sagt(k, 'eule', 'sa.hier');
    const zeig = async () => { await b.zeigeTipp(voll.ding, 600); await sagt(k, 'eule', art === 'breiter' ? 'sa.breiter' : 'sa.hoeher'); };
    await frage(k, { fragt: 'eule', satz: 'sa.mehr', antwort: { art: 'tippen', ziele: [a.ding, c.ding], richtig: voll.ding, sagt: 'sa.ichMehr' }, zaehlt, passt: zeig });
  } else if (wie === 'vorhersagen') {
    // Das hohe schmale Glas ist voll, das breite leer. Wie hoch steht der Saft nach dem Umschütten?
    const hoch = await stelleHin(k, 1, 104, 0), breit = await stelleHin(k, 2, 0, 2, true), richtig = strichFuer(standFuer(2, inhalt(hoch)));
    await sagt(k, 'eule', 'sa.hier');
    await sagt(k, 'eule', 'sa.schuette');
    await frage(k, {
      fragt: 'eule', satz: 'sa.wieHoch', antwort: { art: 'tippen', ziele: GLAS.striche.map((_, j) => ({ ort: `strich:${j}`, wert: j })), richtig, sagt: 'sa.ichBis' }, zaehlt,
      passt: async () => { await schuette(k, hoch, breit); await b.zeigeTipp(`strich:${richtig}`, 600); await sagt(k, 'eule', 'sa.tiefer'); },
    });
  } else {
    // Zwei Gläser sind gleich voll. Eines schüttet die Eule in das breite Glas. Ist es jetzt weniger?
    const a = await stelleHin(k, 0, 76, 0);
    await stelleHin(k, 0, 76, 1);
    const breit = await stelleHin(k, 2, 0, 2), irrt = k.zufall() < 0.6;
    await sagt(k, 'eule', 'sa.gleichVoll');
    await sagt(k, 'eule', 'sa.schuette');
    await schuette(k, a, breit);
    await sagt(k, 'G', irrt ? 'sa.weniger' : 'sa.immerNoch');
    await frage(k, {
      fragt: 'eule', satz: 'stimmt', antwort: { art: 'daumen', richtig: !irrt }, zaehlt,
      passt: async () => { await sagt(k, 'eule', 'sa.zurueck'); await schuette(k, breit, a); await sagt(k, 'eule', 'sa.gleich'); },
    });
  }
  await b.ansicht('weit');
  // Der Gast und der Spieler trinken, was im Glas ist. Die Eule räumt die Gläser weg.
  await sagt(k, 'eule', 'sa.fuerEuch');
  const volle = t.glaeser.filter((g) => g.stand), trinker = [t.gast, S].slice(0, volle.length);
  await gleichzeitig(k, trinker, async (w, i) => { await b.geste(w, 'kauen'); await fuelle(k, volle[i], 0); }, 300);
  await gleichzeitig(k, t.glaeser, (g) => b.packe(g.ding, 'spuele', { ms: 300 }), 120);
  t.glaeser = [];
  t.getrunken = true;
}

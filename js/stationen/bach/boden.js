// Teil 3a des Besuchs an der Brücke (docs/bach-verlauf.md): Im Boden fehlen Bretter. Messen, das passende
// Brett wählen, einbauen. Auf der Brücke arbeitet die Eule, denn sie kann zum Loch fliegen. Der Gast holt
// die Bretter aus der Kiste und reicht sie an. Diese Datei fasst kein DOM an.
import { werteAntwort } from '../picknick/teile/fragen.js';
import { dreiKarten } from '../picknick/gespraech.js';
import { S, Z, sagt, nickt, ichSage, alleSchauen, schautAuf, zaehle, zaehltFuer, frage, fragtSpieler, rolle, eulelegt } from './szene.js';

// Das Loch: zwei bis vier Bretter nebeneinander in der Mitte. Die ersten und letzten beiden bleiben heil.
export function plane(t, zufall) {
  const m = 2 + Math.floor(zufall() * 3), von = 2 + Math.floor(zufall() * (t.n - m - 3));
  t.loch = Array.from({ length: m }, (_, i) => von + i);
  t.bo = { kurz: null, p: rolle(t, 'messen')?.perspektive ?? 'Er', weiter: null };
  // Weiterzählen: Die Bretter fehlen am Ende der Brücke. So liegen alle anderen davor, und die Eule zählt von dort weiter.
  if (rolle(t, 'weiter') && t.n === 8) { t.loch = Array.from({ length: m }, (_, i) => t.n - m + i); t.bo.weiter = rolle(t, 'weiter').perspektive === 'Vo' ? 'Vo' : 'Ma'; }
}

// Die Eule öffnet die Kiste, der Gast holt die Bretter heraus und legt sie ins Gras.
export async function auspacken(k) {
  const { b } = k, t = k.lage.t;
  await sagt(k, 'eule', 'kiste.bretter');
  await sagt(k, 'G', 'kiste.hole', {}, null);
  for (let j = 0; j < t.loch.length; j += 1) {
    const d = await b.hole('bohle', 'kiste', { i: t.n === 16 ? 1 : 0 });
    await b.lege(d, `ablage:${j}`);
    t.lose.push(d);
  }
  if (fragtSpieler(k, 'W1.brett') && !t.bo.weiter) {
    t.bo.kurz = await b.hole('bohle', 'kiste', { i: 2 });
    await b.lege(t.bo.kurz, `ablage:${t.loch.length}`);
  }
}

// Ein Brett kommt in das Loch und gehört dann zum Boden.
async function baueEin(k, d, i, wer = null) {
  const { b } = k, t = k.lage.t;
  if (wer === 'eule') await eulelegt(k, d, `boden:${i}`, `boden:${i}:probe`);
  else await b.lege(d, `boden:${i}`);
  t.bretter[i] = d;
  t.lose = t.lose.filter((x) => x !== d);
}
const frei = (t) => t.loch.filter((i) => !t.bretter[i]);

// Wie viele Bretter fehlen? Je nach Perspektive zählen, vorhersagen oder die Zahl des Gasts prüfen.
async function messen(k) {
  const { b } = k, t = k.lage.t, m = t.loch.length, plaetze = t.loch.map((i) => `boden:${i}`), p = t.bo.p;
  const zaehlt = (ps) => zaehltFuer(k, 'W1.messen', m, ([, q]) => ps.includes(q));
  const fehlen = () => sagt(k, 'eule', 'boden.fehlenN', { Z: Z(m) });
  const zaehleVor = async () => { await sagt(k, 'eule', 'boden.zaehle'); await zaehle(k, 'eule', plaetze, 'zahl'); await fehlen(); };
  const karten = { art: 'karten', karten: dreiKarten(m, k.zufall, { min: 1, max: 6 }), richtig: m, zaehlen: plaetze };
  await alleSchauen(k, plaetze[0]);
  if (p === 'Ma') return;
  if (p === 'Vo') {
    // Ein Brett liegt zur Probe am Loch. Wie viele passen hinein? Danach legt die Eule sie nebeneinander.
    const probe = t.lose[0];
    await eulelegt(k, probe, `boden:${t.loch[0]}:probe`, 'an:gelaender');
    await sagt(k, 'eule', 'boden.breit');
    await frage(k, { fragt: 'eule', satz: 'boden.passen', antwort: karten, zaehlt: zaehlt(['Vo']) });
    await baueEin(k, probe, t.loch[0]);
    for (const i of frei(t)) await baueEin(k, t.lose[0], i, 'eule');
    await sagt(k, 'eule', 'boden.passenN', { Z: Z(m) });
    return;
  }
  if (p === 'Pr' && t.gast) {
    const n = k.zufall() < 0.5 ? m : m + (k.zufall() < 0.5 ? -1 : 1);
    await sagt(k, t.gast, 'boden.glaube', { n });
    await frage(k, { fragt: 'eule', satz: 'stimmt', antwort: { art: 'daumen', richtig: n === m }, zaehlt: zaehlt(['Pr']), passt: () => (n === m ? nickt(k) : zaehleVor()), zeige: zaehleVor });
    return;
  }
  await frage(k, { fragt: 'eule', satz: 'boden.fehlen', antwort: { ...karten, sagt: ['boden.fehlenN', 'boden.fehlt1'] }, zaehlt: zaehlt(['Er']), passt: () => nickt(k), zeige: zaehleVor });
}

// Reicht das Brett über die Balken? Der Gast hält eines hoch, die Eule legt es auf: Es reicht, oder es fällt
// zwischen den Balken durch.
async function welchesBrett(k) {
  const { b } = k, t = k.lage.t, kurz = k.zufall() < 0.5, d = kurz ? t.bo.kurz : t.lose[0], i = frei(t)[0];
  const haelt = t.gast ?? 'eule';
  await b.nimm(haelt, d);
  await sagt(k, haelt, 'boden.nehme');
  await frage(k, { fragt: 'eule', satz: 'boden.reicht', antwort: { art: 'daumen', richtig: !kurz }, zaehlt: zaehltFuer(k, 'W1.brett', t.loch.length) });
  await eulelegt(k, d, `boden:${i}`, `boden:${i}:probe`);
  await alleSchauen(k, `boden:${i}`);
  if (!kurz) {
    t.bretter[i] = d;
    t.lose = t.lose.filter((x) => x !== d);
    return sagt(k, 'eule', 'boden.reichtJa');
  }
  await b.pause(500);
  await b.schiebe(d, 'wasser', { ms: 700 });
  await sagt(k, 'G', 'boden.zuKurz', {}, S);
  await sagt(k, 'eule', 'boden.langes');
  await baueEin(k, t.lose[0], i, 'eule');
  return sagt(k, 'eule', 'boden.reichtJa');
}

// Der Spieler zieht die Bretter in das Loch. Was er liegen lässt, legt die Eule hinein.
async function einbauen(k) {
  const { b } = k, t = k.lage.t;
  await b.fliegeZu('eule', 'an:gelaender');
  await b.schaue('eule', S);
  await sagt(k, 'eule', 'boden.lege');
  await alleSchauen(k, S, 'eule');
  let selbst = true;
  for (let zuege = 0; zuege < 20 && frei(t).length; zuege += 1) {
    const w = await b.ziehe([...t.lose], frei(t).map((i) => `boden:${i}`));
    if (w?.daneben || w?.figur) continue;
    if (w == null) { selbst = false; break; }
    await baueEin(k, w.ding, Number(String(w.ziel).split(':')[1]));
  }
  await b.raeumeAntworten();
  selbst = selbst && !frei(t).length;
  if (t.bo.p === 'Ma') werteAntwort(k, zaehltFuer(k, 'W1.messen', t.loch.length, ([, q]) => q === 'Ma'), selbst);
  if (!selbst) {
    await sagt(k, 'eule', 'boden.legeG');
    for (const i of frei(t)) await baueEin(k, t.lose[0], i, 'eule');
  }
}

// Weiterzählen: Vorn liegen schon Bretter. Jedes neue Brett bekommt die nächste Zahl, niemand zählt von vorn.
async function zaehleWeiter(k) {
  const { b } = k, t = k.lage.t, m = t.loch.length, von = t.n - m, zaehlt = zaehltFuer(k, 'W1.weiter', t.n, ([, q]) => q === t.bo.weiter);
  const dazu = async (d, i, wer) => { await baueEin(k, d, i, wer); await sagt(k, 'eule', 'zahl', { Z: Z(t.n - frei(t).length) }); };
  await b.fliegeZu('eule', 'an:gelaender');
  await alleSchauen(k, `boden:${von - 1}`);
  await sagt(k, 'eule', 'boden.schon', { Z: Z(von) });
  if (t.bo.weiter === 'Vo') {
    await sagt(k, 'eule', 'boden.nochHier', { Z: Z(m) });
    await frage(k, { fragt: 'eule', satz: 'boden.zusammen', antwort: { art: 'karten', karten: dreiKarten(t.n, k.zufall, { min: 1, max: 10 }), richtig: t.n, sagt: ichSage('boden.ichZusammen') }, zaehlt });
    await sagt(k, 'eule', 'boden.zaehleWeiter', { Z: Z(von) });
  } else {
    await sagt(k, 'eule', 'boden.gleich');
    await b.schaue('eule', S);
    await sagt(k, 'eule', 'boden.dazu');
    t.gefragt += 1;
    await alleSchauen(k, S, 'eule');
    let getan = 0;
    for (let zuege = 0; zuege < 20 && frei(t).length; zuege += 1) {
      // Das nächste Brett kommt immer an den nächsten freien Platz.
      const w = await b.ziehe([...t.lose], [`boden:${frei(t)[0]}`], { ms: getan ? 6000 : 12000 });
      if (w?.daneben || w?.figur) continue;
      if (w == null) break;
      await dazu(w.ding, frei(t)[0]);
      getan += 1;
    }
    await b.raeumeAntworten();
    if (getan) { k.tag.ohneAntwort = 0; werteAntwort(k, zaehlt, !frei(t).length); } else k.tag.ohneAntwort = (k.tag.ohneAntwort ?? 0) + 1;
  }
  for (const i of frei(t)) await dazu(t.lose[0], i, 'eule');
  await sagt(k, 'eule', 'boden.zusammenN', { zahl: Z(t.n).toLowerCase() });
}

export async function repariere(k) {
  const t = k.lage.t;
  if (t.bo.weiter) {
    await zaehleWeiter(k);
    await schautAuf(k);
    await alleSchauen(k, `boden:${t.loch[0]}`);
    return sagt(k, S, 'boden.ganz');
  }
  await messen(k);
  if (t.bo.kurz && frei(t).length) await welchesBrett(k);
  if (frei(t).length) await einbauen(k);
  await schautAuf(k);
  await alleSchauen(k, `boden:${t.loch[0]}`);
  await sagt(k, S, 'boden.ganz');
}

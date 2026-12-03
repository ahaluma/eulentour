// Teil 3b des Besuchs an der Brücke (docs/bach-verlauf.md): Im Geländer fehlen Latten. Je nach Lernstand kommt
// eine von neun Fassungen. In jeder zieht der Spieler Latten in die Lücken oder tippt eine an. Auf der Brücke
// arbeitet die Eule, denn sie kann hinfliegen. Der Gast holt die Latten aus der Kiste. Diese Datei fasst kein
// DOM an.
//
// t.gel: { f, p, N, soll, plan, planArt, planBis, luecken, kand, ist }
//   soll[i]  die Latte, die am Ende an Platz i steht (als Zahl, siehe js/quer/bachdinge.js)
//   plan[i]  was der Bauplan an Platz i zeigt (bei „Andere Farben“ die alte Farbe)
//   kand     was aus der Kiste kommt: [{ code, art, d, wo }]
import { latte, teile } from '../../quer/bachdinge.js';
import { werteAntwort } from '../picknick/teile/fragen.js';
import { dreiKarten } from '../picknick/gespraech.js';
import { S, Z, aus, sagt, nickt, alleSchauen, schautAuf, zaehltFuer, frage, fragtSpieler, rolle, eulelegt, farbwort, ordnung, KOPF, gleichzeitig } from './szene.js';

export const FASSUNGEN = ['nachlegen', 'fortsetzen', 'luecke', 'material', 'kern', 'formen', 'zusammen', 'drehen', 'punkte'];
const FARBIG = new Set(['nachlegen', 'fortsetzen', 'luecke', 'material', 'kern']);
// Bei diesen Fassungen kann der Gast eine Latte vorschlagen, und der Spieler prüft sie.
const PRUEFBAR = new Set(['nachlegen', 'fortsetzen', 'luecke', 'formen', 'punkte']);
const KERNE = [[0, 1], [0, 0, 1], [0, 1, 1], [0, 1, 2]];
// Die Stücke einer durchgebrochenen Latte, in Vierteln. Die ersten beiden sind zusammen eine ganze Latte.
const STUECKE = [[1, 3, 2], [2, 2, 3], [2, 2, 1], [3, 1, 1]];

const mische = (liste, zufall) => { const a = [...liste]; for (let i = a.length - 1; i > 0; i -= 1) { const j = Math.floor(zufall() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// n verschiedene Plätze zwischen von und bis, aufsteigend.
const plaetze = (n, von, bis, zufall) => mische(Array.from({ length: bis - von + 1 }, (_, i) => von + i), zufall).slice(0, n).sort((a, b) => a - b);

// Ein heiles Geländer: rot und blau oder zwei andere Farben, immer abwechselnd.
export function heil(t, zufall) {
  const farben = mische([0, 1, 2, 3], zufall);
  t.gel = { f: null, N: 8, soll: Array.from({ length: 8 }, (_, i) => latte(farben[i % 2])), luecken: [], kand: [], planArt: 'keins', farben, kern: [0, 1] };
}

// Legt fest, wie das Geländer aussieht, was fehlt und was in der Kiste liegt.
export function plane(t, zufall) {
  const eigen = FASSUNGEN.filter((f) => rolle(t, f)), f = eigen.length ? aus(eigen, zufall) : 'nachlegen';
  const r = rolle(t, f), p = r?.perspektive ?? 'Ma', farben = mische([0, 1, 2, 3], zufall), koepfe = mische([0, 1, 2], zufall);
  let kern = f === 'fortsetzen' && r?.faehigkeit !== 'M5' ? KERNE[0] : zufall() < 0.5 ? KERNE[0] : aus(KERNE.slice(1), zufall);
  const g = t.gel = { f, p, N: 8, planArt: 'ganz', planBis: 8, kand: [], farben, kern, pruefen: p === 'Pr' && !!t.gast && PRUEFBAR.has(f) };
  const fremd = farben[new Set(kern).size]; // eine Farbe, die im Muster nicht vorkommt
  const farbe = (i) => latte(farben[kern[i % kern.length]]);
  const dazu = (codes, art = 'latte') => { for (const code of codes) g.kand.push({ code, art, d: null, wo: null }); };
  if (f === 'nachlegen' || f === 'kern') {
    g.soll = Array.from({ length: 8 }, (_, i) => farbe(i));
    g.luecken = plaetze(2 + Math.floor(zufall() * 2), 1, 7, zufall);
    dazu(mische([...g.luecken.map((i) => g.soll[i]), latte(fremd)].slice(0, 3), zufall));
  } else if (f === 'fortsetzen') {
    g.soll = Array.from({ length: 8 }, (_, i) => farbe(i));
    g.luecken = kern.length === 2 ? [6, 7] : [5, 6, 7];
    Object.assign(g, { planArt: 'anfang', planBis: g.luecken[0] });
    dazu(mische(kern.length === 2 ? [g.soll[6], g.soll[7], latte(fremd)] : g.luecken.map((i) => g.soll[i]), zufall));
  } else if (f === 'luecke' && p === 'An') {
    // Anwenden (M4): kein Bauplan. Eine Latte sitzt falsch, man sieht es nur am Muster selbst.
    g.soll = Array.from({ length: 8 }, (_, i) => farbe(i));
    g.luecken = [2 + Math.floor(zufall() * 4)];
    const i = g.luecken[0], andere = [...new Set(kern)].map((c) => latte(farben[c])).filter((c) => c !== g.soll[i]);
    // Neben der Kiste liegt nichts bereit, sonst verriete die Farbe die Stelle. Die Eule holt die richtige Latte erst danach.
    Object.assign(g, { planArt: 'keins', fehler: true, falsch: andere[0] });
  } else if (f === 'luecke') {
    g.soll = Array.from({ length: 8 }, (_, i) => farbe(i));
    g.luecken = [3 + Math.floor(zufall() * 3)];
    Object.assign(g, { planArt: 'anfang', planBis: 3 });
    const andere = [...new Set(kern)].map((c) => latte(farben[c])).filter((c) => c !== g.soll[g.luecken[0]]);
    dazu(mische([g.soll[g.luecken[0]], andere[0], latte(fremd)], zufall));
  } else if (f === 'material') {
    // Die erste Farbe ist alle. Statt ihrer kommt eine neue, und eine Latte der zweiten Farbe fehlt auch.
    kern = g.kern = [0, 1, 1];
    g.N = 6;
    g.plan = Array.from({ length: 6 }, (_, i) => latte(farben[kern[i % 3]]));
    g.soll = g.plan.map((c, i) => (kern[i % 3] === 0 ? latte(farben[2]) : c));
    g.luecken = [0, 3, zufall() < 0.5 ? 2 : 4].sort((a, b) => a - b);
    Object.assign(g, { alt: farben[0], neu: farben[2] });
    dazu(mische(g.luecken.map((i) => g.soll[i]), zufall));
  } else if (f === 'formen' || f === 'drehen') {
    g.soll = Array.from({ length: 8 }, (_, i) => latte(farben[0], koepfe[kern[i % kern.length]]));
    g.planArt = 'koepfe';
    g.luecken = [2 + Math.floor(zufall() * 5)];
    const passend = g.soll[g.luecken[0]], kopf = teile(passend).kopf;
    if (f === 'drehen') {
      const passt = zufall() < 0.5;
      g.dreh = { passt };
      dazu([passt ? passend : latte(farben[0], (kopf + 1) % 3)], 'latteum');
    } else dazu(mische([0, 1, 2].map((x) => latte(farben[0], x)), zufall));
  } else if (f === 'zusammen') {
    g.kern = KERNE[0];
    g.soll = Array.from({ length: 8 }, (_, i) => latte(farben[i % 2], 2));
    g.luecken = [2 + Math.floor(zufall() * 5)];
    const c = teile(g.soll[g.luecken[0]]).farbe, laengen = aus(STUECKE, zufall);
    g.paar = laengen.slice(0, 2);
    for (const len of mische(laengen, zufall)) g.kand.push({ code: c + 4 * (len - 1), art: 'stueck', len, d: null, wo: null });
  } else {
    // punkte: Jede Latte trägt so viele Punkte wie ihr Platz.
    g.soll = Array.from({ length: 8 }, (_, i) => latte(farben[0], 0, i + 1));
    g.planArt = 'keins';
    g.luecken = [2 + Math.floor(zufall() * 5)];
    const v = g.luecken[0] + 1;
    dazu(mische([v - 1, v, v + 1].map((x) => latte(farben[0], 0, x)), zufall));
  }
  g.plan ??= g.soll;
  g.ist = g.soll.map((c, i) => (g.luecken.includes(i) ? (g.fehler ? g.falsch : null) : c));
}

// ---------- Teil 2: Die Kiste. Der Bauplan hängt im Deckel, der Gast holt die Latten heraus.

export async function auspacken(k) {
  const { b } = k, t = k.lage.t, g = t.gel;
  for (let i = 0; i < g.N; i += 1) {
    if (g.planArt === 'keins' || (g.planArt === 'anfang' && i >= g.planBis)) continue;
    t.plan.push(await b.hole(g.planArt === 'koepfe' ? 'lattegrau' : 'lattek', `plan:${i}`, { i: g.plan[i] }));
  }
  await alleSchauen(k, 'kiste');
  if (g.fehler) await sagt(k, 'eule', 'gel.keinPlan');
  else if (g.planArt === 'keins') await sagt(k, 'eule', 'gel.punkte');
  else await sagt(k, 'eule', 'kiste.plan');
  if (g.planArt === 'koepfe') await sagt(k, 'eule', 'gel.koepfe');
  await sagt(k, 'G', 'kiste.hole', {}, null);
  const farben = new Set(g.kand.map((x) => teile(x.code).farbe));
  if (FARBIG.has(g.f) && !g.fehler && farben.size <= 3 && fragtSpieler(k, 'W1.sortieren')) return sortiere(k, [...farben]);
  for (const [j, x] of g.kand.entries()) {
    x.d = await b.hole(x.art, 'kiste', { i: x.code });
    x.wo = j;
    await b.lege(x.d, `wahl:${j}`);
    t.lose.push(x.d);
  }
  return null;
}

// Die Latten liegen durcheinander im Gras. Der Spieler legt gleiche Farben auf ein Tuch.
async function sortiere(k, farben) {
  const { b } = k, t = k.lage.t, g = t.gel;
  // Sechs Latten: die gebrauchten und so viele weitere, dass von jeder Farbe höchstens drei da sind.
  const alle = g.kand.map((x) => ({ x, farbe: teile(x.code).farbe }));
  for (let i = 0; alle.length < 6 && i < 12; i += 1) {
    const c = farben[i % farben.length];
    if (alle.filter((a) => a.farbe === c).length < 3) alle.push({ x: null, farbe: c });
  }
  for (const [c, farbe] of farben.entries()) t.lose.push(await b.hole('matte', `matte:${c}`, { i: farbe }));
  for (const [i, a] of mische(alle, k.zufall).entries()) {
    a.d = await b.hole('lattek', 'kiste', { i: latte(a.farbe) });
    a.auf = null;
    await b.lege(a.d, `wirr:${i}`);
    t.lose.push(a.d);
  }
  const voll = (c) => alle.filter((a) => a.auf === c).length;
  const leg = async (a, c) => { a.auf = null; const j = voll(c); a.auf = c; await b.lege(a.d, `matte:${c}:${j}`); };
  await alleSchauen(k, 'wirr:1');
  await sagt(k, 'eule', 'sort.wirr');
  await b.schaue('eule', S);
  await sagt(k, 'eule', 'sort.frage');
  t.gefragt += 1;
  await alleSchauen(k, S, 'eule');
  let selbst = false;
  for (let zuege = 0; zuege < 20 && alle.some((a) => a.auf == null); zuege += 1) {
    const frei = farben.map((_, c) => c).filter((c) => voll(c) < 3);
    const w = await b.ziehe(alle.filter((a) => a.auf == null).map((a) => a.d), frei.map((c) => `matte:${c}`));
    if (w?.daneben || w?.figur) continue;
    if (w == null) break;
    selbst = true;
    await leg(alle.find((a) => a.d === w.ding), Number(String(w.ziel).split(':')[1]));
  }
  await b.raeumeAntworten();
  await schautAuf(k);
  const passt = alle.every((a) => a.auf != null && farben[a.auf] === a.farbe);
  if (selbst) werteAntwort(k, zaehltFuer(k, 'W1.sortieren', 6), passt);
  if (passt) await sagt(k, 'G', 'sort.gut', farbwort(farben[0]));
  else {
    // Erst kommt herunter, was auf einem fremden Tuch liegt. Dann legt die Eule jede Latte zu ihrer Farbe.
    const um = alle.filter((a) => a.auf == null || farben[a.auf] !== a.farbe);
    for (const a of um) a.auf = null;
    const gesagt = new Set();
    for (const a of um) {
      await leg(a, farben.indexOf(a.farbe));
      if (!gesagt.has(a.farbe)) await sagt(k, 'eule', 'sort.zu', farbwort(a.farbe));
      gesagt.add(a.farbe);
    }
  }
  // Was gebraucht wird, kommt neben die Kiste. Dort ist es so groß wie im Geländer.
  for (const [j, x] of g.kand.entries()) {
    x.d = alle.find((a) => a.x === x).d;
    x.wo = j;
    await b.wandle(x.d, x.art, { i: x.code });
    await b.lege(x.d, `wahl:${j}`);
  }
}

// ---------- Teil 3b: Das Geländer

const wortFuer = (g, i) => farbwort(teile(g.plan[i]).farbe);
const frei = (g) => g.luecken.filter((i) => g.ist[i] == null);
const lose = (g) => g.kand.filter((x) => x.wo != null);

// Eine Latte kommt an ihren Platz im Geländer. wer: 'eule' trägt sie hin, sonst liegt sie schon dort.
async function setze(k, x, i, wer = null) {
  const t = k.lage.t, g = t.gel;
  if (wer === 'eule') await eulelegt(k, x.d, `latte:${i}`, `gelaender:${i}`);
  else await k.b.lege(x.d, `latte:${i}`);
  x.wo = null;
  x.in = i;
  g.ist[i] = x.code;
  t.latten[i] = x.d;
  t.lose = t.lose.filter((d) => d !== x.d);
}
// Eine Latte kommt aus dem Geländer zurück neben die Kiste.
async function nimmHeraus(k, x) {
  const t = k.lage.t, g = t.gel, j = [0, 1, 2, 3].find((n) => !g.kand.some((y) => y.wo === n));
  g.ist[x.in] = null;
  t.latten[x.in] = null;
  x.in = null;
  x.wo = j;
  t.lose.push(x.d);
  await k.b.lege(x.d, `wahl:${j}`);
}

// Die Eule erklärt, was an Platz i gehört, und setzt es ein. Liegt die Latte nicht bereit, holt sie eine aus der Kiste.
async function eulesetzt(k, i, erklaert = true) {
  const { b } = k, t = k.lage.t, g = t.gel;
  const drin = g.kand.find((x) => x.in === i);
  if (drin && drin.code === g.soll[i]) return;
  if (erklaert) await erklaere(k, i);
  if (drin) await nimmHeraus(k, drin);
  let x = lose(g).find((y) => y.code === g.soll[i] && y.art === 'latte');
  if (!x) {
    x = { code: g.soll[i], art: 'latte', d: await b.hole('latte', 'kiste', { i: g.soll[i] }), wo: null };
    g.kand.push(x);
  }
  await setze(k, x, i, 'eule');
}

// Woran man sieht, was an Platz i gehört: am Plan, am Muster davor oder an den Punkten.
async function erklaere(k, i) {
  const { b } = k, g = k.lage.t.gel;
  if (g.f === 'fortsetzen' || g.f === 'luecke') {
    // Das Muster spricht sie nur einmal von vorn mit, danach geht es einfach weiter.
    const ab = g.erklaert ? i : Math.max(0, i - 4);
    g.erklaert = true;
    for (let j = ab; j < i; j += 1) {
      await b.zeigeTipp(`latte:${j}`, 350);
      await sagt(k, 'eule', 'gel.wort', farbwort(teile(g.soll[j]).farbe));
    }
    await b.zeigeTipp(`latte:${i}`, 350);
    return sagt(k, 'eule', 'gel.dann', wortFuer(g, i));
  }
  if (g.f === 'punkte') {
    for (let j = 0; j < i; j += 1) {
      await b.zeigeTipp(`latte:${j}`, 300);
      await sagt(k, 'eule', 'zahl', { Z: Z(j + 1) });
    }
    return sagt(k, 'eule', 'gel.nachIst', { Z: Z(i), Y: Z(i + 1) });
  }
  await b.zeigeTipp(`plan:${i}`, 600);
  await b.zeigeTipp(`latte:${i}`, 600);
  if (g.f === 'formen' || g.f === 'drehen') return sagt(k, 'eule', 'gel.kopfHier', { kopf: KOPF[teile(g.soll[i]).kopf] });
  if (g.f === 'material' && teile(g.plan[i]).farbe === g.alt) {
    if (g.erklaert) return null;
    g.erklaert = true;
    return sagt(k, 'eule', 'gel.ueberall', farbwort(g.alt));
  }
  return sagt(k, 'eule', 'gel.planHier', wortFuer(g, i));
}

// Die Frage zur Fassung: Jemand sagt, was los ist, dann fragt die Eule mit Namen.
async function fragt(k) {
  const { b } = k, t = k.lage.t, g = t.gel, i = g.luecken[0];
  await b.fliegeZu('eule', 'an:gelaender');
  await alleSchauen(k, `latte:${i}`);
  let satz = 'gel.welche', mit = {};
  if (g.f === 'fortsetzen') {
    await b.zeigeTipp(`plan:${g.planBis - 1}`, 600);
    await sagt(k, 'eule', 'gel.planHoert');
    satz = 'gel.weiter';
  } else if (g.f === 'luecke') {
    await b.zeigeTipp(`latte:${i}`, 600);
    await sagt(k, 'G', 'gel.stimmtNicht');
    satz = 'gel.gehoert';
  } else if (g.f === 'material') {
    await sagt(k, 'G', 'gel.keine', farbwort(g.alt));
    await sagt(k, 'eule', 'gel.nehmen', farbwort(g.neu));
    [satz, mit] = ['gel.wohin', farbwort(g.neu)];
  } else if (g.f === 'formen') {
    await b.zeigeTipp(`plan:${i}`, 700);
    satz = 'gel.kopf';
  } else if (g.f === 'punkte') [satz, mit] = ['gel.nach', { Z: Z(i) }];
  await b.schaue('eule', S);
  await sagt(k, 'eule', satz, mit);
  t.gefragt += 1;
  await alleSchauen(k, S, 'eule');
}

const schluss = (k) => sagt(k, 'G', ['ganz', 'koepfe'].includes(k.lage.t.gel.planArt) && k.lage.t.gel.f !== 'material' ? 'gel.wiePlan' : 'gel.ganz');
const wofuer = (k, pr) => zaehltFuer(k, `W1.${k.lage.t.gel.f === 'kern' ? 'nachlegen' : k.lage.t.gel.f}`, 5, ([, q]) => (q === 'Pr') === pr);

// Der Spieler zieht die Latten in die Lücken. Was nicht passt oder fehlt, erklärt die Eule und setzt es ein.
async function spielerFuellt(k) {
  const { b } = k, t = k.lage.t, g = t.gel;
  await fragt(k);
  let selbst = false;
  for (let zuege = 0; zuege < 20 && frei(g).length && lose(g).length; zuege += 1) {
    const w = await b.ziehe(lose(g).map((x) => x.d), frei(g).map((i) => `latte:${i}`));
    if (w?.daneben || w?.figur) continue;
    if (w == null) break;
    selbst = true;
    await setze(k, g.kand.find((x) => x.d === w.ding), Number(String(w.ziel).split(':')[1]));
  }
  await b.raeumeAntworten();
  await schautAuf(k);
  const passt = g.luecken.every((i) => g.ist[i] === g.soll[i]);
  if (selbst) werteAntwort(k, wofuer(k, false), passt);
  if (!passt) for (const i of g.luecken) await eulesetzt(k, i);
  await alleSchauen(k, `latte:${g.luecken[0]}`);
  await schluss(k);
}

// Der Gast schlägt eine Latte vor, die Eule hält sie in die Lücke. Stimmt das?
async function gastSchlaegtVor(k) {
  const { b } = k, t = k.lage.t, g = t.gel, i = g.luecken[0];
  const gut = lose(g).find((x) => x.code === g.soll[i]), andere = lose(g).filter((x) => x.code !== g.soll[i]);
  const x = andere.length && k.zufall() < 0.5 ? aus(andere, k.zufall) : gut, passt = x.code === g.soll[i];
  await b.fliegeZu('eule', 'an:gelaender');
  if (g.f === 'fortsetzen') await sagt(k, 'eule', 'gel.planHoert');
  await b.nimm(t.gast, x.d);
  await setze(k, x, i, 'eule');
  await alleSchauen(k, `latte:${i}`);
  await sagt(k, t.gast, 'gel.passt');
  await frage(k, { fragt: 'eule', satz: 'stimmt', antwort: { art: 'daumen', richtig: passt }, zaehlt: wofuer(k, true) });
  if (passt) await erklaere(k, i);
  else {
    await erklaere(k, i);
    await sagt(k, t.gast, 'gel.andere');
    await eulesetzt(k, i, false);
  }
  if (frei(g).length) await sagt(k, 'eule', 'gel.rest');
  for (const j of frei(g)) await eulesetzt(k, j, false);
  await schluss(k);
}

// Welches Stück kommt immer wieder? Der Spieler tippt die Latten des Stücks an, dann Weiter.
async function kern(k) {
  const { b } = k, t = k.lage.t, g = t.gel, n = g.kern.length, marken = new Map();
  await b.schaue('eule', S);
  await sagt(k, 'eule', 'gel.kern');
  t.gefragt += 1;
  await alleSchauen(k, S, 'eule');
  const ziele = t.latten.slice(0, 6);
  let selbst = false;
  for (let zuege = 0; zuege < 6; zuege += 1) {
    const w = await b.tippe(ziele, { weiter: selbst });
    if (w == null || w.weiter) break;
    if (w.daneben || w.figur) continue;
    selbst = true;
    const i = t.latten.indexOf(w);
    if (!marken.has(i)) marken.set(i, await b.hole('marke', `gelaender:${i}`));
  }
  await b.raeumeAntworten();
  const passt = marken.size === n && [...marken.keys()].every((i) => i < n);
  if (selbst) werteAntwort(k, zaehltFuer(k, 'W1.kern', 5), passt);
  await gleichzeitig(k, [...marken.values()], (m) => b.packe(m, 'an:gelaender', { ms: 200 }));
  await schautAuf(k);
  for (let i = 0; i < n; i += 1) await b.zeigeTipp(t.latten[i], 450);
  const w = g.kern.map((c) => farbwort(g.farben[c]));
  if (n === 2) await sagt(k, 'eule', 'gel.kern2', { A: w[0].F, a: w[0].f, b: w[1].f });
  else await sagt(k, 'eule', 'gel.kern3', { A: w[0].F, b: w[1].f, c: w[2].f });
}

// Eine Latte liegt verkehrt herum. Passt sie, wenn man sie dreht?
async function drehen(k) {
  const { b } = k, t = k.lage.t, g = t.gel, i = g.luecken[0], x = g.kand[0], halter = t.gast ?? 'eule';
  await b.fliegeZu('eule', 'an:gelaender');
  await b.zeigeTipp(x.d, 600);
  await sagt(k, 'G', 'gel.passtNicht');
  await frage(k, { fragt: 'eule', satz: 'gel.drehen', antwort: { art: 'daumen', richtig: g.dreh.passt }, zaehlt: zaehltFuer(k, 'W1.drehen', 5) });
  await b.nimm(halter, x.d);
  await b.wandle(x.d, 'latte', { i: x.code });
  x.art = 'latte';
  await setze(k, x, i, 'eule');
  await alleSchauen(k, `latte:${i}`);
  if (g.dreh.passt) await sagt(k, 'G', 'gel.gedreht');
  else {
    await sagt(k, 'G', 'gel.auchNicht');
    await erklaere(k, i);
    await sagt(k, 'eule', 'gel.andere');
    await eulesetzt(k, i, false);
  }
  await schluss(k);
}

// Eine Latte ist durchgebrochen. Welche zwei Stücke sind zusammen so lang?
async function zusammen(k) {
  const { b } = k, t = k.lage.t, g = t.gel, i = g.luecken[0];
  let drin = [];
  const leg = async (x) => {
    const von = drin.reduce((a, y) => a + y.len, 0);
    drin.push(x);
    x.wo = null;
    await b.lege(x.d, `stueck:${i}:${von}:${x.len}`);
  };
  await b.fliegeZu('eule', 'an:gelaender');
  await b.zeigeTipp(`latte:${i}`, 600);
  await sagt(k, 'G', 'gel.gebrochen');
  await b.schaue('eule', S);
  await sagt(k, 'eule', 'gel.stuecke');
  t.gefragt += 1;
  await alleSchauen(k, S, 'eule');
  for (let zuege = 0; zuege < 8 && drin.length < 2; zuege += 1) {
    const w = await b.ziehe(lose(g).map((x) => x.d), [`latte:${i}`]);
    if (w?.daneben || w?.figur) continue;
    if (w == null) break;
    await leg(g.kand.find((x) => x.d === w.ding));
  }
  await b.raeumeAntworten();
  await schautAuf(k);
  const passt = drin.length === 2 && drin[0].len + drin[1].len === 4;
  if (drin.length) werteAntwort(k, zaehltFuer(k, 'W1.zusammen', 5), passt);
  if (!passt) {
    await sagt(k, 'eule', 'gel.probiere');
    for (const [j, x] of drin.entries()) { x.wo = [0, 1, 2].find((n) => !g.kand.some((y) => y.wo === n)) ?? j; await b.lege(x.d, `wahl:${x.wo}`); }
    drin = [];
    const zwei = [];
    for (const len of g.paar) zwei.push(lose(g).find((x) => x.len === len && !zwei.includes(x)));
    for (const x of zwei) { await b.trage('eule', x.d, `gelaender:${i}`); await leg(x); }
  }
  for (const x of drin) t.lose = t.lose.filter((d) => d !== x.d);
  t.latten[i] = drin.map((x) => x.d);
  g.ist[i] = g.soll[i];
  await alleSchauen(k, `latte:${i}`);
  await sagt(k, 'G', 'gel.zusammen');
  await schluss(k);
}

// Nach dem Einbauen wackelt eine Latte. Die wievielte ist das?
async function wackelt(k) {
  const { b } = k, t = k.lage.t, g = t.gel;
  const fest = [1, 2, 3, 4, 5].filter((i) => t.latten[i]?.length !== 2), w = aus(fest, k.zufall), d = t.latten[w], n = w + 1;
  const wackle = async () => { for (let i = 0; i < 3; i += 1) { await b.schiebe(d, `latte:${w}:schief`, { ms: 140 }); await b.schiebe(d, `latte:${w}`, { ms: 140 }); } };
  await wackle();
  await alleSchauen(k, `latte:${w}`);
  await sagt(k, S, 'gel.wackelt');
  const drueckt = async () => { await b.fliegeZu('eule', `gelaender:${w}`); await sagt(k, 'eule', 'gel.locker', ordnung(n)); };
  await frage(k, {
    fragt: 'eule', satz: 'gel.wievielte', antwort: { art: 'karten', karten: dreiKarten(n, k.zufall, { min: 1, max: g.N }), richtig: n, zaehlen: t.latten.slice(0, g.N).flat(), sagt: (x) => ['gel.ichTe', ordnung(x)] },
    zaehlt: zaehltFuer(k, 'W1.wackelt', n), passt: async () => { await b.fliegeZu('eule', `gelaender:${w}`); await nickt(k); },
    zeige: async () => {
      await wackle();
      for (let i = 0; i <= w; i += 1) { await b.zeigeTipp(`latte:${i}`, 350); await sagt(k, 'eule', 'gel.te', ordnung(i + 1)); }
      await drueckt();
    },
  });
}

// Ohne Bauplan: Eine Latte sitzt falsch. Der Spieler tippt sie an, die Eule tauscht sie aus.
async function falscheLatte(k) {
  const { b } = k, t = k.lage.t, g = t.gel, i = g.luecken[0];
  await b.fliegeZu('eule', 'an:gelaender');
  await alleSchauen(k, 'latte:0');
  await sagt(k, 'G', 'gel.falschDrin');
  const tausche = async () => {
    await b.zeigeTipp(`latte:${i}`, 500);
    await sagt(k, 'eule', 'gel.dieHier');
    await erklaere(k, i);
    await b.packe(t.latten[i], 'kiste', { ms: 300 });
    t.latten[i] = null;
    g.ist[i] = null;
    await eulesetzt(k, i, false);
  };
  await frage(k, {
    fragt: 'eule', satz: 'gel.welcheFalsch', antwort: { art: 'tippen', ziele: t.latten.slice(0, g.N), richtig: t.latten[i] },
    zaehlt: zaehltFuer(k, 'W1.luecke', 5, ([, q]) => q === 'An'), passt: tausche, zeige: tausche,
  });
  await schluss(k);
}

export async function repariere(k) {
  const t = k.lage.t, g = t.gel;
  if (g.fehler) await falscheLatte(k);
  else if (g.f === 'drehen') await drehen(k);
  else if (g.f === 'zusammen') await zusammen(k);
  else if (g.pruefen) await gastSchlaegtVor(k);
  else await spielerFuellt(k);
  if (g.f === 'kern') await kern(k);
  if (fragtSpieler(k, 'W1.wackelt')) await wackelt(k);
  await schautAuf(k);
}

// Ist das Geländer am Ende ganz?
export const ganz = (t) => t.gel.soll.every((c, i) => t.gel.ist?.[i] === c || !t.gel.luecken.includes(i));

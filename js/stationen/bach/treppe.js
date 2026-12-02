// Teil 3c des Besuchs an der Brücke (docs/bach-verlauf.md): Die vier Pfosten der Treppe liegen im Gras. Sie
// kommen der Höhe nach an ihre Plätze. Diese Datei fasst kein DOM an.
import { werteAntwort } from '../picknick/teile/fragen.js';
import { S, aus, sagt, alleSchauen, schautAuf, zaehltFuer, frage, rolle } from './szene.js';

// In dieser Reihenfolge liegen die Pfosten im Gras: nie schon der Höhe nach.
const WIRR = [[2, 0, 3, 1], [1, 3, 0, 2], [3, 1, 2, 0], [2, 3, 0, 1]];

export function plane(t, zufall) {
  t.stufen = [null, null, null, null];
  t.tr = { wirr: aus(WIRR, zufall), p: rolle(t, 'treppe')?.perspektive ?? 'Ma', gras: [] };
}

// Die Pfosten liegen umgefallen im Gras. t.pfosten[h] ist der Pfosten der Höhe h.
export async function baue(b, t) {
  for (const [g, h] of t.tr.wirr.entries()) {
    t.pfosten[h] = await b.hole('pfostenum', `gras:${g}`, { i: h });
    t.tr.gras[h] = g;
  }
}

// Der Gast stellt die Pfosten im Gras auf: Jetzt sieht man, wie hoch jeder ist.
export async function auspacken(k) {
  const { b } = k, t = k.lage.t;
  await b.fliegeZu('eule', 'an:gelaender');
  await alleSchauen(k, 'gras:1');
  await sagt(k, 'eule', 'kiste.pfosten');
  await sagt(k, 'G', 'kiste.aufstellen');
  for (const [g, h] of t.tr.wirr.entries()) {
    await b.wandle(t.pfosten[h], 'pfosten', { i: h });
    await b.lege(t.pfosten[h], `gras:${g}:${h}`);
  }
}

// Ein Pfosten kommt auf einen Platz der Treppe.
async function stelle(k, h, platz) {
  const t = k.lage.t;
  t.stufen = t.stufen.map((x) => (x === h ? null : x));
  t.stufen[platz] = h;
  await k.b.lege(t.pfosten[h], `stufe:${platz}:${h}`);
}
const stimmt = (t) => t.stufen.every((h, i) => h === i);

// Die Eule stellt die Treppe richtig hin und sagt dazu, was sie tut.
async function eulestellt(k) {
  const { b } = k, t = k.lage.t, satz = ['treppe.kleinste', 'treppe.dann', 'treppe.dann', 'treppe.groesste'];
  for (let j = 0; j < 4; j += 1) {
    if (t.stufen[j] !== j) {
      // Steht dort ein anderer, kommt er zurück ins Gras.
      const alt = t.stufen[j];
      if (alt != null) { t.stufen[j] = null; await b.lege(t.pfosten[alt], `gras:${t.tr.gras[alt]}:${alt}`); }
      await stelle(k, j, j);
    } else await b.zeigeTipp(t.pfosten[j], 400);
    await sagt(k, 'eule', satz[j]);
  }
}

// Der Spieler zieht die Pfosten auf die vier Plätze.
async function spielerstellt(k) {
  const { b } = k, t = k.lage.t;
  await sagt(k, 'eule', 'treppe.klein');
  await b.schaue('eule', S);
  await sagt(k, 'eule', 'treppe.stell');
  t.gefragt += 1;
  await alleSchauen(k, S, 'eule');
  let selbst = false;
  for (let zuege = 0; zuege < 20 && t.stufen.includes(null); zuege += 1) {
    const lose = [0, 1, 2, 3].filter((h) => !t.stufen.includes(h)), freie = [0, 1, 2, 3].filter((j) => t.stufen[j] == null);
    const w = await b.ziehe(lose.map((h) => t.pfosten[h]), freie.map((j) => `stufe:${j}`));
    if (w?.daneben || w?.figur) continue;
    if (w == null) break;
    selbst = true;
    await stelle(k, t.pfosten.indexOf(w.ding), Number(String(w.ziel).split(':')[1]));
  }
  await b.raeumeAntworten();
  await schautAuf(k);
  if (selbst) werteAntwort(k, zaehltFuer(k, 'W1.treppe', 4, ([, q]) => q === 'Ma' || q === 'An'), stimmt(t));
  if (stimmt(t)) return sagt(k, 'G', 'treppe.ist');
  await eulestellt(k);
  return sagt(k, 'G', 'treppe.ist');
}

// Für Kinder am Anfang: Welcher von zwei Pfosten ist höher? Danach baut die Eule die Treppe.
async function vergleiche(k) {
  const { b } = k, t = k.lage.t, a = Math.floor(k.zufall() * 2), c = 2 + Math.floor(k.zufall() * 2);
  const paar = k.zufall() < 0.5 ? [a, c] : [c, a];
  for (const h of paar) await b.zeigeTipp(t.pfosten[h], 500);
  await sagt(k, 'G', 'treppe.welcherG', {}, null);
  await frage(k, { fragt: 'eule', satz: 'treppe.welcher', antwort: { art: 'tippen', ziele: paar.map((h) => t.pfosten[h]), richtig: t.pfosten[c] }, zaehlt: zaehltFuer(k, 'W1.treppe', 4, ([, q]) => q === 'Er') });
  // Die Eule stellt beide nebeneinander: Jetzt sieht man es.
  const [g1, g2] = [t.tr.gras[a], t.tr.gras[c]], nachbar = g1 < 3 ? g1 + 1 : g1 - 1;
  if (g2 !== nachbar) {
    const dort = t.tr.gras.indexOf(nachbar);
    t.tr.gras[dort] = g2;
    t.tr.gras[c] = nachbar;
    await b.lege(t.pfosten[dort], `gras:${g2}:${dort}`);
    await b.lege(t.pfosten[c], `gras:${nachbar}:${c}`);
  }
  await b.zeigeTipp(t.pfosten[c], 600);
  await sagt(k, 'eule', 'treppe.hoeher');
  await sagt(k, 'eule', 'treppe.klein');
  await eulestellt(k);
  await sagt(k, 'G', 'treppe.ist');
}

// Der Gast baut die Treppe, manchmal mit zwei vertauschten Pfosten. Stimmt sie? Dann steigt er hinauf.
async function pruefe(k) {
  const { b } = k, t = k.lage.t, irrt = k.zufall() < 0.5, tausch = 1 + Math.floor(k.zufall() * 2);
  const folge = [0, 1, 2, 3];
  if (irrt) [folge[tausch], folge[tausch + 1]] = [folge[tausch + 1], folge[tausch]];
  await b.geheZu(t.gast, 'um:kiste');
  await b.geheZu(t.gast, 'vor:treppe');
  for (let j = 0; j < 4; j += 1) await stelle(k, folge[j], j);
  await sagt(k, t.gast, 'treppe.fertig');
  await frage(k, { fragt: 'eule', satz: 'treppe.stimmt', antwort: { art: 'daumen', richtig: !irrt }, zaehlt: zaehltFuer(k, 'W1.treppe', 4, ([, q]) => q === 'Pr') });
  // Er steigt hinauf. Stimmt sie nicht, geht es an einer Stelle wieder nach unten.
  const bis = irrt ? tausch + 1 : 3;
  for (let j = 0; j <= bis; j += 1) await b.geheZu(t.gast, `stufe:${j}:auf:${t.stufen[j]}`);
  if (irrt) {
    await sagt(k, t.gast, 'treppe.runter');
    await b.geheZu(t.gast, 'vor:treppe');
    await sagt(k, 'eule', 'treppe.stelleUm');
    const [x, y] = [t.stufen[tausch], t.stufen[tausch + 1]];
    t.stufen[tausch] = null; t.stufen[tausch + 1] = null;
    await stelle(k, y, tausch);
    await stelle(k, x, tausch + 1);
  } else await b.geheZu(t.gast, 'vor:treppe');
  await sagt(k, t.gast, 'treppe.ist');
  await b.geheZu(t.gast, 'um:kiste');
  await b.geheZu(t.gast, 'ufer:1');
}

export async function repariere(k) {
  const t = k.lage.t, p = t.tr.p;
  if (p === 'Pr' && t.gast) await pruefe(k);
  else if (p === 'Er') await vergleiche(k);
  else await spielerstellt(k);
  await schautAuf(k);
}

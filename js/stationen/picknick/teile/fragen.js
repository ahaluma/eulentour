// Wie im Picknick gefragt wird (docs/neubau.md, Abschnitt 13.4): eine Frage an den Spieler (mit „du“, den Namen
// setzt der Besuch nur für die Aufmerksamkeit ein), eine Frage an die ganze Runde, und was folgt, wenn die Antwort passt, nicht passt oder ausbleibt.
// k ist der Besuch aus js/skript/ablauf.js. Niemand urteilt: Wer unsicher ist, zählt nach, und alle sehen es.
import { SPIELER } from '../../../lernstand.js';
import { gross, zahl } from '../../../sprache.js';
import { werte, andere, stuecke } from '../besuch.js';
import { GRUPPE_MS, GAST_IRRT } from '../gespraech.js';
import { sagtAntwort } from '../../../skript/antwort.js';
import { zahlBild, daumenBild } from '../../../quer/dinge.js';

const BILDER = { zahl: zahlBild, daumen: daumenBild };

// Eine Figur sagt einen Satz aus js/stationen/picknick/saetze.js. bild: Der Satz eines Gasts beantwortet eine
// Rechenfrage, die Blase zeigt die Antwort (js/quer/blasen.js).
export function sagt(k, wer, schluessel, mit = {}, bild = '') {
  const w = werte(k.lage, mit);
  return wer === 'eule' ? k.b.sag(schluessel, w) : k.b.gastSagt(wer, schluessel, bild, w);
}

export const Z = (n) => gross(zahl(n) ?? String(n));

// Eine Figur zählt laut: Sie zeigt auf jedes Stück und nennt seine Zahl.
export async function zaehle(k, wer, dinge) {
  for (const [i, d] of dinge.entries()) {
    await k.b.zeigeTipp(d, 350);
    await sagt(k, wer, 'zaehlen.zahl', { Z: Z(i + 1) });
  }
}

// Alle schauen jemanden oder etwas an.
export async function schauen(k, ziel, ausser = null) {
  for (const w of k.lage.pk.da) if (w !== ziel && w !== ausser) await k.b.schaue(w, ziel);
}

// Wartet auf die Antwort des Spielers. Tippt er daneben oder auf eine Figur, wartet das Spiel noch einmal.
// Kommt eine Antwort, sagt die Figur des Spielers sie (js/skript/antwort.js).
//   antwort  { art: 'karten', karten, zaehlen: [Stücke zum Antippen] } | { art: 'daumen' } | { art: 'tippen', ziele }, dazu sagt
// Liefert den Wert oder null, wenn nichts kam.
export async function hoere(k, antwort, ms) {
  const { b } = k, o = ms ? { ms } : {};
  for (let i = 0; i < 4; i += 1) {
    let w;
    if (antwort.art === 'karten') w = await b.karten(antwort.karten, { ...o, zaehlen: antwort.zaehlen ?? [] });
    else if (antwort.art === 'daumen') w = await b.daumen(o);
    else w = await b.tippe(antwort.ziele, o);
    if (w == null) return null;
    if (!(w.daneben || w.figur)) {
      await b.raeumeAntworten();
      await sagtAntwort(b, antwort, w, BILDER);
      return w;
    }
  }
  return null;
}

// Trägt die Antwort in den Lernstand ein, wenn sie für eine Fähigkeit zählt.
//   zeit  { ms, antwortart }: wie lange der Spieler brauchte (js/schaetzung.js)
export function werteAntwort(k, w, richtig, zeit = {}) {
  if (w) k.werte({ id: w.schritt, key: w.key }, w.perspektive, richtig, richtig ? undefined : 'h', false, zeit);
}

// Eine Frage. q:
//   fragt, satz, mit   wer fragt, mit welchem Satz
//   an                 'spieler' (mit „du“, 15 Sekunden) oder 'gruppe' (an alle, 6 Sekunden)
//   antwort            wie bei hoere, dazu richtig
//   wertung, wertungPr wofür die Antwort zählt; wertungPr gilt, wenn der Spieler die Zahl des Gasts prüft
//   passt(wahl)        die Antwort passt: Jemand bestätigt, was man sieht
//   zeige(wahl, wer)   sie passt nicht oder bleibt aus: wer zählt nach (wahl ist dann null)
//   gast               nur bei 'gruppe': { sagt(zahl), irrbar: [falsche Werte] }: so antwortet der Gast
// Liefert { wahl, richtig, gefragt }: gefragt heißt, die Frage ging an den Spieler.
export async function frage(k, q) {
  const { b, lage, zufall } = k, pk = lage.pk, anSpieler = q.an !== 'gruppe';
  await b.schaue(q.fragt, anSpieler ? SPIELER : 'tablett');
  await sagt(k, q.fragt, q.satz, { ...q.mit, an: anSpieler ? 'spieler' : 'gruppe' });
  if (anSpieler) {
    pk.gefragt += 1;
    await schauen(k, SPIELER);
  }
  const start = k.jetzt();
  const wahl = await hoere(k, q.antwort, anSpieler ? undefined : GRUPPE_MS);
  if (wahl != null) {
    k.tag.ohneAntwort = 0;
    const richtig = wahl === q.antwort.richtig;
    werteAntwort(k, q.wertung, richtig, { ms: k.jetzt() - start, antwortart: q.antwort.art });
    if (richtig) await q.passt(wahl);
    else await q.zeige(wahl, q.zaehlt ?? q.fragt);
    await b.raeumeAntworten();
    return { wahl, richtig, gefragt: anSpieler };
  }
  await b.raeumeAntworten();
  if (anSpieler) {
    k.tag.ohneAntwort = (k.tag.ohneAntwort ?? 0) + 1;
    await q.zeige(null, q.zaehlt ?? q.fragt);
    return { wahl: null, richtig: false, gefragt: true };
  }
  // Niemand hat getippt: Der Gast antwortet, ohne Gast die Eule selbst.
  const gast = pk.gast;
  if (!gast || !q.gast) {
    await q.zeige(null, q.zaehlt ?? 'eule');
    return { wahl: null, richtig: false, gefragt: false };
  }
  await b.denkt(gast, 1200);
  const irrt = q.gast.irrbar?.length && pk.gefragt < 3 && zufall() < GAST_IRRT;
  if (!irrt) {
    await q.gast.sagt(q.antwort.richtig);
    await b.geste('eule', 'nicken');
    return { wahl: null, richtig: false, gefragt: false };
  }
  // Der Gast irrt sich. Die Eule fragt den Spieler, und danach zählt der Gast selbst nach.
  await q.gast.sagt(q.gast.irrbar[Math.min(q.gast.irrbar.length - 1, Math.floor(zufall() * q.gast.irrbar.length))]);
  await b.schaue('eule', SPIELER);
  await b.sag('irrt.stimmt', werte(lage, { an: 'spieler' }));
  pk.gefragt += 1;
  await schauen(k, SPIELER, 'eule');
  const daumen = await hoere(k, { art: 'daumen' });
  if (daumen != null) werteAntwort(k, q.wertungPr, daumen === false);
  await b.raeumeAntworten();
  await q.zeige(null, gast);
  return { wahl: daumen, richtig: daumen === false, gefragt: true };
}

// Die Stücke auf einem Teller oder dem Tablett, in der Reihenfolge ihrer Plätze.
export const auf = (lage, wo) => stuecke(lage, wo);
export { andere };

// Was beide Besuche am Teich gemeinsam haben (docs/stationen.md): die Lage, das Sprechen, das Fragen und
// das Zählen. k ist der Besuch aus js/skript/ablauf.js. Diese Datei fasst kein DOM an.
import { SPIELER } from '../../lernstand.js';
import { gross, zahl } from '../../sprache.js';
import { hoere, werteAntwort } from '../picknick/teile/fragen.js';
import { wertung } from '../picknick/gespraech.js';
import { waehleFassung as waehle } from '../picknick/besuch.js';
import { zugleich } from '../../skript/zugleich.js';
import { pruefer } from '../../skript/redeanteil.js';
import { gastFragt } from '../../gruendlich.js';

export const S = SPIELER;
export const Z = (n) => gross(zahl(n) ?? String(n));
export const z = (n) => zahl(n) ?? String(n);
export const aus = (liste, zufall) => liste[Math.min(liste.length - 1, Math.floor(zufall() * liste.length))];

// Was das Spiel sich über den Teich merkt.
export function gedaechtnis(stand) {
  stand.welt.teich ??= { fassungen: {}, ereignisse: [], brot: null, graben: false };
  return stand.welt.teich;
}

// Die Lage eines Besuchs: wer da ist, was der Spieler gefragt wird und welche Fassung jeder Teil hat.
export function neueLage(lage, besuch, fassungen) {
  const gast = lage.gaeste[0] ?? null, merk = gedaechtnis(besuch.stand);
  const kind = new Map(besuch.rollen.schritte.filter((s) => s.wer === 'kind').map((s) => [s.id, { ...s, perspektive: s.perspektive ?? s.frage?.split('·')[1] }]));
  const fassung = Object.fromEntries(Object.entries(fassungen).map(([teil, alle]) => [teil, waehle(merk, teil, [...alle], besuch.zufall)]));
  return { gast, da: ['eule', S, ...(gast ? [gast] : [])], merk, kind, fassung, gefragt: 0, raum: besuch.rollen.raum ?? 5 };
}

// Eine Figur sagt einen Satz aus saetze.js. wer: 'eule', der Spieler, der Gast oder ein Kürzel E, S, G.
// Ohne Gast sagt die Eule den Satz des Gasts, es sei denn, ohne nennt jemand anderen (null: Der Satz entfällt).
// bild: Der Satz beantwortet eine Rechenfrage, die Blase zeigt die Antwort (js/quer/blasen.js).
export function sagt(k, wer, schluessel, mit = {}, ohne = 'E', bild = '') {
  const t = k.lage.t, f = (w) => (w === 'E' ? 'eule' : w === 'S' ? S : w === 'G' ? t.gast : w);
  const figur = f(wer) ?? f(ohne);
  if (!figur) return null;
  return figur === 'eule' ? k.b.sag(schluessel, mit) : k.b.gastSagt(figur, schluessel, bild, mit);
}
// Wer gefragt hat, nickt: Die Figur des Spielers hat die Antwort schon gesagt, niemand wiederholt sie.
export const nickt = (k, wer = 'eule') => k.b.geste(wer, 'nicken');
// Der Satz, mit dem die Figur des Spielers eine Zahl sagt: viele für zwei und mehr, eins für genau eins
// (ohne eigenen Satz nur die Zahl: „Eins.“).
// Platzhalter {zahl}, {Z} und {n} stehen für die gewählte Zahl (antwort.sagt in js/stationen/picknick/teile/fragen.js).
export const ichSage = (viele, eins = 'antwort.zahl') => (x) => [x === 1 ? eins : viele, { zahl: z(x), Z: Z(x), n: x }];
// Wer eine Behauptung prüft, die nicht stimmt: die Eule oder der Gast, wer bisher weniger gesagt hat.
export const prueft = (k) => pruefer(k.rede ?? {}, k.lage.t.gast ? [k.lage.t.gast] : []);
// „Das prüfen wir.“ Prüft die Eule, fragt ein ungeduldiger Gast einmal, warum, und sie erinnert an ihr Ei
// (js/gruendlich.js).
export async function pruefAn(k, wer) {
  await sagt(k, wer, 'pruef.an');
  const g = k.lage.t.gast;
  if (wer !== 'eule' || !gastFragt(k.stand, g)) return;
  await k.b.schaue(g, 'eule');
  await sagt(k, g, 'grund.warum');
  await k.b.schaue('eule', g);
  await sagt(k, 'eule', 'grund.ei');
}
// Wer einen Satz des Gasts sagt: der Gast, sonst die Eule oder wen ohne nennt.
export const gastOder = (k, ohne = 'eule') => k.lage.t.gast ?? ohne;

export async function alleSchauen(k, ziel, ausser = null) {
  for (const w of k.lage.t.da) if (w !== ziel && w !== ausser) await k.b.schaue(w, ziel);
}
export async function schautAuf(k) {
  for (const w of k.lage.t.da) await k.b.schaue(w);
}

// Eine Figur zählt laut: Sie zeigt auf jedes und nennt seine Zahl. satz: der Schlüssel für die Zahl.
export async function zaehle(k, wer, dinge, satz = 'zaehlen.zahl', wert = (i) => ({ Z: Z(i + 1) })) {
  for (const [i, d] of dinge.entries()) {
    await k.b.zeigeTipp(d, 350);
    await sagt(k, wer, satz, wert(i));
  }
}

// Wofür eine Antwort zählt: die Varianten des Schritts aus inhalt/welt.js, auf Wunsch nur manche. Gewertet wird nur, was im Lernstand offen oder gemeistert ist.
// nur: ([Fähigkeit, Perspektive]) => zählt diese Variante hier?
export function zaehltFuer(k, schritt, n, nur = null) {
  const s = k.vorhaben.schritte.find((x) => x.id === schritt);
  const moeglich = s.fragen.map((f) => f.split('·')).filter((v) => !nur || nur(v));
  return moeglich.length ? wertung(k, schritt, moeglich, n) : null;
}

// Eine Frage mit Namen an den Spieler: Alle schauen ihn an und warten. Passt die Antwort, bestätigt jemand,
// was man sieht. Passt sie nicht oder bleibt sie aus, zeigt es jemand. Niemand urteilt.
//   q: { fragt, satz, mit, antwort: { art, …, richtig }, zaehlt, passt(wahl), zeige(wahl), folge }
export async function frage(k, q) {
  const { b } = k, t = k.lage.t, fragt = q.fragt === 'G' ? gastOder(k) : q.fragt;
  await b.schaue(fragt, S);
  await sagt(k, fragt, q.satz, { ...q.mit, an: 'spieler' });
  if (!q.folge) t.gefragt += 1; // eine Folgefrage zählt nicht zu den zwei bis drei Fragen des Besuchs
  await alleSchauen(k, S, fragt);
  const wahl = await hoere(k, q.antwort);
  await b.raeumeAntworten();
  const richtig = wahl != null && (typeof q.antwort.richtig === 'function' ? q.antwort.richtig(wahl) : wahl === q.antwort.richtig);
  if (wahl != null) {
    k.tag.ohneAntwort = 0;
    werteAntwort(k, q.zaehlt, richtig);
  } else k.tag.ohneAntwort = (k.tag.ohneAntwort ?? 0) + 1;
  await schautAuf(k);
  await (richtig ? q.passt?.(wahl) : (q.zeige ?? q.passt)?.(wahl));
  return { wahl, richtig };
}

// Gehört der Schritt heute dem Spieler, und ist noch eine Frage frei? Höchstens drei Fragen je Besuch.
export const FRAGEN_MAX = 3;
export const fragtSpieler = (k, schritt) => k.lage.t.kind.has(schritt) && k.lage.t.gefragt < FRAGEN_MAX;

// Mehrere tun etwas zur selben Zeit (js/skript/zugleich.js): b.packe, b.geheZu und Ähnliches, nie ein Satz.
export const gleichzeitig = (k, liste, tu, versatz) => zugleich(k.b, liste, tu, versatz);
// Alle gehen zur selben Zeit los: Die Eule fliegt, die anderen laufen. wohin: ein Ort oder (wer, i) => Ort.
export const alleGehen = (k, wohin, wer = k.lage.t.da) => zugleich(k.b, wer, (w, i) => {
  const o = typeof wohin === 'function' ? wohin(w, i) : wohin;
  return o == null ? null : w === 'eule' ? k.b.fliegeZu(w, o) : k.b.geheZu(w, o);
});

export const teil = (id, gespraech) => ({ id, zeilen: [{ nr: 1, gespraech }] });

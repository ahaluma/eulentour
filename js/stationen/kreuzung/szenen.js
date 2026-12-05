// Was an der Kreuzung geschieht, wenn gerade kein Vorhaben läuft, und was K1 davon mitbenutzt: aufbauen,
// ankommen, der Morgen, zählen, weggehen. Jede Funktion bekommt r = { b, sagt(wer, schluessel, mit) } und
// kr, die Lage der Kreuzung. kr ist die einzige Wahrheit über die Szene:
//   da      wer in der Reihe steht, von links        gast     der Gast des Tages oder null
//   wartet  der Gast sitzt noch auf der Bank         p        wer in K1 vorbeikommt, oder null
// Diese Datei fasst kein DOM an.
import { SPIELER } from '../../lernstand.js';
import { anrede, gross, zahl } from '../../sprache.js';
import { kreuzungsstelle, SCHILDER } from '../../quer/kulissen/kreuzung.js';
import { zugleich } from '../../skript/zugleich.js';
import { grussVon } from '../../skript/gruss.js';
import { raetselHier, gruessRaetsel } from '../raetsel.js';
import { erzaehltGeschichte, gastFragt } from '../../gruendlich.js';

export const FASSUNGEN = { morgen: 'ABC', gast: 'AB', kommt: 'AB' };
export const neueLage = (gast = null) => ({ da: [], gast, wartet: false, p: null });
export const Z = (n) => gross(zahl(n) ?? String(n));
// Die Werte für die Platzhalter.
export const werte = (kr, mehr = {}) => ({ ...(kr.gast ? { ruf: anrede(kr.gast) } : {}), ...(kr.p ? { p: anrede(kr.p) } : {}), ...mehr });

// Eine Fassung für den Teil: nicht die vom letzten Mal. merk: stand.welt.kreuzung.
export function waehleFassung(merk, teil, zufall) {
  const alle = [...FASSUNGEN[teil]], andere = alle.filter((f) => f !== merk.fassungen[teil]);
  const f = andere[Math.min(andere.length - 1, Math.floor(zufall() * andere.length))];
  merk.fassungen[teil] = f;
  return f;
}
export function gedaechtnis(stand) {
  stand.welt.kreuzung ??= { fassungen: {} };
  return stand.welt.kreuzung;
}

// Der Anfangszustand, ohne dass Zeit vergeht: die leere Kreuzung. Eule und Spieler warten links außerhalb
// des Bildes. Der Gast sitzt am Morgen schon auf der Bank; später am Tag kommt er mit den anderen.
export async function baue(b, kr, grau = [], { morgen = false } = {}) {
  await b.zeigeStation(kreuzungsstelle(grau, kr.gast));
  await b.setzeFigur('eule', 'eule', { draussen: true });
  await b.setzeFigur(SPIELER, 'spieler', { draussen: true });
  Object.assign(kr, { da: [], wartet: Boolean(kr.gast) && morgen, p: null });
  if (kr.gast) await b.setzeFigur(kr.gast, 0, { draussen: !kr.wartet });
}

const schauen = async (b, kr, ziel, ausser = null) => {
  for (const w of [...kr.da, ...(kr.wartet ? [kr.gast] : [])]) if (w !== ziel && w !== ausser) await b.schaue(w, ziel);
};
export const alleSchauen = (r, kr, ziel, ausser) => schauen(r.b, kr, ziel, ausser);
// Alle schauen wieder geradeaus.
export async function schautAuf(r, kr) {
  for (const w of kr.da) await r.b.schaue(w);
}

// Eule und Spieler kommen von links, die Eule fliegt voraus. Ein Gast, der nicht auf der Bank wartet, kommt mit.
export async function kommtAn(r, kr) {
  const { b } = r;
  await Promise.all([b.fliegeZu('eule', 'reihe:0'), b.geheZu(SPIELER, 'reihe:1')]);
  kr.da = ['eule', SPIELER];
  if (kr.gast && !kr.wartet) await stelltSichDazu(r, kr, kr.gast);
}

export async function stelltSichDazu(r, kr, wer) {
  await r.b.geheZu(wer, `reihe:${kr.da.length}`);
  kr.da.push(wer);
  if (wer === kr.gast) kr.wartet = false;
}

// Der Morgen: Begrüßung, und der Gast auf der Bank kommt dazu. spiel: Mit Lernstand und Inhalt
// ({ inhalt, stand, datum, jetzt, zufall }) kann hier das Begrüßungs-Rätsel des Tages kommen (../raetsel.js).
export async function morgen(r, kr, merk, zufall, spiel = null) {
  const { b, sagt } = r, S = SPIELER, G = kr.gast, w = () => werte(kr);
  const f = waehleFassung(merk, 'morgen', zufall);
  const [erster, zweiter] = f === 'B' ? [S, 'eule'] : ['eule', S];
  // Erst grüßen sich beide, jeder mit seinem Wort. Dann beginnt das Gespräch.
  await b.schaue(erster, zweiter);
  await b.schaue(zweiter, erster);
  for (const x of [erster, zweiter]) await sagt(x, x === 'eule' ? 'morgen.gruss' : grussVon(x), w());
  await sagt(erster, `morgen.${f}1`, w());
  await sagt(zweiter, `morgen.${f}2`, w());
  // Am ersten Morgen erzählt die Eule, warum sie lieber zweimal hinschaut (js/gruendlich.js).
  if (spiel?.stand && erzaehltGeschichte(spiel.stand)) await nestgeschichte(r);
  if (!G || !kr.wartet) return;
  const um = raetselHier(spiel && { ...spiel, zufall }, G);
  // Der Spieler grüßt den Gast, oder er rät erst, wie er ihn heute grüßt.
  const spielerGruesst = () => (um === 'selbst' ? gruessRaetsel(r, { wer: S, gegenueber: G, spiel: { ...spiel, zufall } }) : sagt(S, grussVon(S), w()));
  if (um === 'gast') {
    await gruessRaetsel(r, { wer: G, spiel: { ...spiel, zufall } });
    await sagt('eule', 'gast.A2', w());
    await b.schaue(S, G);
    await sagt(S, grussVon(S), w());
    await stelltSichDazu(r, kr, G);
    await schautAuf(r, kr);
    return;
  }
  const g = waehleFassung(merk, 'gast', zufall);
  if (g === 'A') {
    await b.geste(G, 'winken');
    await sagt(G, grussVon(G), w());
    await sagt(G, 'gast.A1', w());
    await schauen(b, kr, G);
    await sagt('eule', 'gast.A2', w());
    await spielerGruesst();
  } else {
    await schauen(b, kr, G);
    await sagt('eule', 'gast.B1', w());
    await b.geste(G, 'winken');
    await sagt(G, grussVon(G), w());
    await sagt('eule', 'gast.B4', w());
    await spielerGruesst();
    await sagt(G, 'gast.B2', w());
    await b.geste(S, 'nicken');
    await sagt(S, 'gast.B3', w());
  }
  await stelltSichDazu(r, kr, G);
  await schautAuf(r, kr);
}

// Die Nestgeschichte: Die Eule hat einmal ein Ei übersehen. Seitdem schaut sie lieber zweimal hin.
export async function nestgeschichte(r) {
  await r.b.schaue('eule', SPIELER);
  for (const s of ['grund.nest1', 'grund.nest2', 'grund.nest3']) await r.sagt('eule', s);
  await r.b.geste(SPIELER, 'nicken');
}

// Die Eule will etwas prüfen. Ein ungeduldiger Gast fragt einmal, warum, und sie erinnert an ihr Ei.
export async function gastFragtWarum(r, kr, stand) {
  const G = kr.gast;
  if (!G || !kr.da.includes(G) || !gastFragt(stand, G)) return;
  await r.b.schaue(G, 'eule');
  await r.sagt(G, 'grund.warum', werte(kr));
  await r.b.schaue('eule', G);
  await r.sagt('eule', 'grund.ei', werte(kr));
}

// Eine Figur zählt laut, wer da ist: Sie zeigt auf jeden und nennt seine Zahl. ohne: Den lässt sie aus.
export async function zaehleUns(r, kr, wer, ohne = null) {
  const alle = kr.da.filter((x) => x !== ohne);
  for (const [i, x] of alle.entries()) {
    await r.b.zeigeTipp(x, 350);
    await r.sagt(wer, 'zaehlen.zahl', { Z: Z(i + 1) });
  }
  return alle.length;
}

// Alle verlassen die Kreuzung in die Richtung, in die das Schild zeigt. Die Eule fliegt voraus.
export async function gehtLos(r, kr, nach) {
  const seite = SCHILDER[nach]?.zeigt ?? 'rechts';
  await zugleich(r.b, kr.da, (wer) => (wer === 'eule' ? r.b.fliegeZu('eule', seite) : r.b.geheZu(wer, seite)));
  kr.da = [];
}

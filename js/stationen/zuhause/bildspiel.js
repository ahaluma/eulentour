// „Gleiches Bild finden“ im Kinderzimmer (docs/zuhause-verlauf.md): Die Eule spielt mit. Eule und Spieler kriechen
// ins Zelt, drinnen geht ein Licht an, und die Ansicht kommt so nah, dass nur das Spiel zu sehen ist. Im Stapel
// liegen 5, 7 oder 9 Bildkarten; vorher weiß man nicht, wie viele. Je zwei Karten liegen offen nebeneinander, genau
// ein Bild ist auf beiden. Wer es
// zuerst findet, bekommt die ältere Karte; die neue rückt nach, und vom Stapel kommt die nächste. Die letzte Runde
// bringt beide Karten. Am Ende zählt die Eule die Karten, und wer mehr hat, bekommt einen Stern an der Tafel.
//
// Die Eule ist so schnell, dass das Kind etwa sechs von zehn Spielen gewinnt: Nach jeder Runde, die das Kind gewinnt,
// wird sie etwas schneller, nach jeder, die sie gewinnt, langsamer. Manchmal nennt sie ein falsches Bild. Wie schnell
// sie zuletzt war, merkt sich das Spiel für den nächsten Besuch. Gewertet wird nichts.
import { BILDCHEN } from '../../quer/hausdinge.js';
import { KARTE_S, BILD_S } from '../../quer/kulissen/zuhause.js';
import { S, sagt, alleSchauen, schautAuf, mische } from './szene.js';

// So viele Karten können im Stapel liegen. Immer ungerade, damit es kein Unentschieden gibt.
export const STAPEL = [5, 7, 9];
// Wie lange die Eule zum Finden braucht (Millisekunden) und wie sie sich anpasst.
export const EULE = { min: 1800, max: 20000, schneller: 0.86, langsamer: 1.15, ohneTipp: 1.4, irrt: 0.15 };
// So viele Runden ohne einen einzigen Tipp, dann hört die Eule auf.
export const OHNE_TIPP_MAX = 3;

const aus = (l, zufall) => l[Math.min(l.length - 1, Math.floor(zufall() * l.length))];
const zwischen = (v, min, max) => Math.max(min, Math.min(max, v));
export const bilderJeKarte = (alter) => (alter <= 4 ? 4 : 6);
export const eulenStart = (alter) => (alter < 4 ? 12000 : alter < 5 ? 9500 : alter < 6 ? 8000 : 6500);

// Was sich das Spiel merkt: wie schnell die Eule ist, wie oft gespielt wurde und die Sterne.
export function bildGedaechtnis(merk, alter) {
  merk.bild ??= { ms: eulenStart(alter), spiele: 0 };
  merk.tafel ??= { eule: 0, ich: 0 };
  return merk.bild;
}

// Wie viele Karten im Stapel liegen: zufällig 5, 7 oder 9.
export const stapelGroesse = (zufall) => aus(STAPEL, zufall);

// anzahl Karten mit je n Bildern. Je zwei Karten, die nacheinander kommen, haben genau ein Bild gemeinsam. Das
// gemeinsame Bild wechselt von Runde zu Runde.
export function kartenFolge(zufall, n, anzahl) {
  const alle = BILDCHEN.map((_, i) => i), folge = [mische(alle, zufall).slice(0, n)];
  let zuletzt = -1;
  while (folge.length < anzahl) {
    const vor = folge.at(-1), gleich = mische(vor.filter((x) => x !== zuletzt), zufall)[0];
    const neu = mische(alle.filter((x) => !vor.includes(x)), zufall).slice(0, n - 1);
    folge.push(mische([gleich, ...neu], zufall));
    zuletzt = gleich;
  }
  return folge;
}
export const gemeinsam = (a, b) => a.find((x) => b.includes(x));

// Die Zeit der Eule für die nächste Runde. kind: Das Kind hat die Runde gewonnen. tipp: Es hat überhaupt getippt.
// vorsprung: Karten des Kindes minus Karten der Eule.
export function naechsteZeit(ms, { kind, tipp, vorsprung = 0 }) {
  let f = kind ? EULE.schneller : tipp ? EULE.langsamer : EULE.ohneTipp;
  if (vorsprung >= 3) f *= 0.92;
  if (vorsprung <= -2) f *= 1.2;
  return Math.round(zwischen(ms * f, EULE.min, EULE.max));
}

// Eine Runde der Eule: wann sie ein Bild nennt und ob sie sich dabei irrt. Liegt sie vorn, irrt sie öfter.
export function eulenRunde(ms, zufall, vorsprung = 0) {
  const irrt = vorsprung <= -1 ? 0.3 : vorsprung >= 3 ? 0.08 : EULE.irrt;
  return { ms: Math.round(ms * (0.8 + 0.45 * zufall())), irrt: zufall() < irrt };
}

const MINI = 0.26;

// Eine Karte kommt vom Stapel auf Platz c und zeigt ihre Bilder. Liefert { karte, dinge, bilder }.
async function legeKarte(k, c, bilder) {
  const { b } = k, n = bilder.length;
  const karte = await b.hole('kartenruecken', 'stapel', { s: 0.4 });
  await b.schiebe(karte, `karte:${c}`, { ms: 400, bogen: 40, s: KARTE_S });
  await b.wandle(karte, 'bildkarte', { i: 0 });
  const dinge = [];
  for (let j = 0; j < n; j += 1) dinge.push(await b.hole('bildchen', `bild:${c}:${n}:${j}`, { i: bilder[j], s: BILD_S(n) }));
  return { karte, dinge, bilder };
}

// Die neue Karte rückt auf Platz 0.
async function rueckeNach(k, kt) {
  const n = kt.bilder.length;
  await Promise.all([k.b.schiebe(kt.karte, 'karte:0', { ms: 400, bogen: 20 }), ...kt.dinge.map((d, j) => k.b.schiebe(d, `bild:0:${n}:${j}`, { ms: 400, bogen: 20 }))]);
}

// Der Sieger der Runde bekommt die Karte: Die Bilder verschwinden, sie dreht sich um und kommt in seine Reihe.
async function gibKarte(k, sp, wer, kt) {
  const { b } = k, w = wer === 'eule' ? 0 : 1, c = sp.liegt.indexOf(kt);
  for (const d of kt.dinge) await b.packe(d, `karte:${c}`, { ms: 80 });
  await b.wandle(kt.karte, 'kartenruecken');
  await b.schiebe(kt.karte, `sieg:${w}:${sp.reihe[wer].length}`, { ms: 450, bogen: 50, s: MINI });
  sp.reihe[wer].push(kt.karte);
}

// Das Kind sucht, bis die Zeit der Eule um ist. Liefert true, wenn es das gleiche Bild antippt.
async function kindSucht(k, sp, runde, ms) {
  const { b } = k;
  let rest = ms;
  for (let v = 0; v < 8 && rest > 0 && runde.falsch < 3; v += 1) {
    const t0 = k.jetzt(), w = await b.tippe(runde.ziele, { ms: Math.max(rest, 800), leise: true });
    rest -= k.jetzt() - t0;
    if (w == null) break;
    if (!Number.isInteger(w)) continue;
    runde.tipp = true;
    await b.raeumeAntworten();
    if (w === runde.gleich) return true;
    // Ein Bild, das nur auf einer Karte ist: Die Figur des Spielers sagt es, jemand sagt, wo es ist.
    runde.falsch += 1;
    await sagt(k, S, 'k.ruf', { Was: BILDCHEN[w] });
    await sagt(k, 'G', 'k.nur', { Was: BILDCHEN[w] });
    rest = Math.max(rest, 2500);
  }
  await b.raeumeAntworten();
  return false;
}

// Eine Runde: Beide suchen das Bild, das auf beiden Karten ist. Liefert 'ich' oder 'eule'.
async function runde(k, sp, [a, b2]) {
  const { b, zufall } = k, n = a.bilder.length, gleich = gemeinsam(a.bilder, b2.bilder);
  const ziele = [], orte = [];
  for (const [c, kt] of [a, b2].entries()) for (let j = 0; j < n; j += 1) {
    ziele.push({ ort: `bild:${c}:${n}:${j}`, wert: kt.bilder[j] });
    if (kt.bilder[j] === gleich) orte.push(`bild:${c}:${n}:${j}`);
  }
  const r = { ziele, gleich, tipp: false, falsch: 0 }, vorsprung = sp.reihe.ich.length - sp.reihe.eule.length;
  const eule = eulenRunde(sp.ms, zufall, vorsprung);
  let kind = await kindSucht(k, sp, r, eule.ms);
  // Die Eule nennt ein Bild. Irrt sie sich, hat das Kind noch einmal Zeit.
  if (!kind && eule.irrt) {
    const falsch = aus(ziele.filter((z) => z.wert !== gleich), zufall);
    await b.zeigeTipp(falsch.ort, 350);
    await sagt(k, 'eule', 'k.ruf', { Was: BILDCHEN[falsch.wert] });
    await sagt(k, 'eule', 'k.irrt', { Was: BILDCHEN[falsch.wert] });
    kind = await kindSucht(k, sp, r, Math.max(4000, eule.ms * 0.6));
  }
  for (const o of orte) await b.zeigeTipp(o, 300);
  const wer = kind ? 'ich' : 'eule';
  await sagt(k, kind ? S : 'eule', 'k.ruf', { Was: BILDCHEN[gleich] });
  await sagt(k, 'eule', kind ? 'k.duSchneller' : 'k.ichSchneller');
  sp.ohneTipp = r.tipp ? 0 : sp.ohneTipp + 1;
  if (r.tipp) k.tag.ohneAntwort = 0;
  sp.ms = naechsteZeit(sp.ms, { kind, tipp: r.tipp, vorsprung: vorsprung + (kind ? 1 : -1) });
  return wer;
}
// Die Karten kommen weg, das Licht geht aus, alle kriechen wieder aus dem Zelt.
async function hinausAusDemZelt(k, sp) {
  const { b } = k;
  for (const d of [...sp.reihe.eule, ...sp.reihe.ich]) await b.packe(d, 'stapel', { ms: 150 });
  await b.packe(sp.innen, 'zeltinnen', { ms: 1 });
  await b.ansicht('weit');
  await b.packe(sp.licht, 'zeltlicht', { ms: 1 });
  await Promise.all([b.fliegeZu('eule', 'steh:0'), b.geheZu(S, 'steh:1')]);
}

// Der Stern kommt an die Tafel: Die Eule fliegt hin und malt ihn in die Spalte des Siegers.
async function stern(k, wer) {
  const { b } = k, t = k.lage.t;
  t.merk.tafel[wer] += 1;
  k.sichere?.();
  await b.ansicht('weit');
  await b.fliegeZu('eule', 'vorTafel');
  await alleSchauen(k, 'tafel');
  if (t.tafel) await b.wandle(t.tafel, 'tafel', { i: tafelWert(t) });
  await b.ansicht('tafel');
  await b.leuchte(`tafel:${wer === 'eule' ? 0 : 1}`);
  await sagt(k, 'eule', wer === 'eule' ? 'k.sternIch' : 'k.sternDu');
  await b.ansicht('weit');
  await b.fliegeZu('eule', 'steh:0');
}

// Was die Tafel zeigt: die Sterne der Eule und des Spielers.
export const tafelWert = (t) => ({ eule: t.merk.tafel?.eule ?? 0, ich: t.merk.tafel?.ich ?? 0 });

// Das ganze Spiel. Liefert den Sieger oder null, wenn das Kind nicht mitgespielt hat.
export async function bildspiel(k, t) {
  const { b, zufall } = k, merk = bildGedaechtnis(t.merk, t.alter), n = bilderJeKarte(t.alter);
  const anzahl = t.stapel ?? stapelGroesse(zufall), folge = kartenFolge(zufall, n, anzahl);
  const sp = { ms: merk.ms, reihe: { eule: [], ich: [] }, ohneTipp: 0, liegt: [], stapel: true, licht: null, innen: null };
  t.bildspiel = sp;
  await alleSchauen(k, 'dose');
  await sagt(k, 'eule', 'k.dose');
  // Ins Zelt: Eule und Spieler kriechen hinein, drinnen geht das Licht an, und die Ansicht kommt nah heran.
  await sagt(k, 'eule', 'k.zelt');
  await Promise.all([b.fliegeZu('eule', 'zelt:0'), b.geheZu(S, 'zelt:1')]);
  sp.licht = await b.hole('zeltlicht', 'zeltlicht');
  await b.pause(900);
  await b.ansicht('zelt');
  sp.innen = await b.hole('zeltinnen', 'zeltinnen');
  const stapel = await b.hole('kartenstapel', 'stapel', { i: anzahl, s: 0.4 });
  sp.liegt = [await legeKarte(k, 0, folge[0])];
  await sagt(k, 'eule', 'k.regel');
  await sagt(k, 'eule', 'k.wette');
  await sagt(k, 'eule', 'k.wer');
  let ende = null;
  for (let i = 1; i < anzahl; i += 1) {
    await b.wandle(stapel, 'kartenstapel', { i: anzahl - i - 1 });
    if (i === anzahl - 1) { await b.packe(stapel, 'stapel', { ms: 100 }); sp.stapel = false; }
    sp.liegt.push(await legeKarte(k, 1, folge[i]));
    if (i === 1) await sagt(k, 'eule', 'k.los');
    const wer = await runde(k, sp, sp.liegt);
    await gibKarte(k, sp, wer, sp.liegt[0]);
    if (i === anzahl - 1) await gibKarte(k, sp, wer, sp.liegt[1]);
    else { await rueckeNach(k, sp.liegt[1]); sp.liegt = [sp.liegt[1]]; }
    if (sp.ohneTipp >= OHNE_TIPP_MAX) { ende = 'still'; break; }
  }
  merk.ms = sp.ms;
  // Hat das Kind lange nicht getippt, hört die Eule auf: kein Zählen und kein Stern.
  if (ende === 'still') {
    k.tag.ohneAntwort = (k.tag.ohneAntwort ?? 0) + 1;
    await sagt(k, 'eule', 'k.spaeter');
    for (const kt of sp.liegt) { for (const d of kt.dinge) await b.packe(d, 'stapel', { ms: 100 }); await b.packe(kt.karte, 'stapel', { ms: 250 }); }
    if (sp.stapel) await b.packe(stapel, 'stapel', { ms: 100 });
    await hinausAusDemZelt(k, sp);
    return null;
  }
  // Punkte zählen: Die Eule zählt erst ihre Karten, dann die des Spielers.
  await sagt(k, 'eule', 'k.zaehlen');
  await sagt(k, 'eule', 'k.meineSind');
  await b.zaehleLaut(sp.reihe.eule);
  await sagt(k, 'eule', 'k.deineSind');
  await b.zaehleLaut(sp.reihe.ich);
  const sieger = sp.reihe.ich.length > sp.reihe.eule.length ? 'ich' : 'eule';
  if (sieger === 'ich') await sagt(k, 'eule', 'k.duMehr'); else { await sagt(k, 'eule', 'k.ichMehr'); await sagt(k, 'eule', 'k.naechstes'); }
  merk.spiele += 1;
  await sagt(k, 'eule', 'k.weg');
  await hinausAusDemZelt(k, sp);
  if (sieger === 'ich') await b.geste(S, 'huepfen');
  await stern(k, sieger);
  await schautAuf(k);
  return sieger;
}

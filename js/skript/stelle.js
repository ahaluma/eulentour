// Eine Stelle: eine Zeile, an der statt der Eule der Spieler oder ein Gast dran sein kann (docs/architektur.md,
// Abschnitt 6). Die Besetzung entscheidet, wer dran ist; danach läuft einer der Zweige a bis e des Skripts.
// k ist der Besuch aus js/skript/ablauf.js: Bühne (k.b), Lage, Lernstand, Rollen, Wertung.
import { merkeVorgemacht, schluessel } from '../lernstand.js';
import { lernschritt } from '../steuerung.js';
import { merkeBitte } from '../schaetzung.js';
import { besetzung, waehleGast, gastAntwort, gastDenkt, STILL_BIS_ZUSCHAUEN } from './besetzung.js';

// So oft darf der Spieler an einer Stelle etwas anderes tun (Zweig e), bevor die Eule es selbst macht.
export const ANDERS_MAX = 4;

export async function spieleStelle(k, z) {
  const { lage, stand, zufall } = k, besuch = lage.besuch;
  const rolle = k.rollen.schritte.find((s) => s.id === z.stelle);
  let wer = besetzung(z, rolle, stand, lage, zufall);
  if (wer === 'vormachen') {
    await macheVor(k, z, rolle);
    wer = besetzung(z, rolle, stand, lage, zufall);
  }
  let ergebnis;
  if (wer === 'eule') ergebnis = await alsEule(k, z, rolle);
  else if (wer === 'gast') ergebnis = await alsGast(k, z, rolle);
  else ergebnis = await alsSpieler(k, z, rolle, wer === 'gastPrueft' ? waehleGast(lage, zufall) : null);
  besuch.ebenGefragt = wer !== 'eule';
  z.danach?.(lage, ergebnis.f, ergebnis);
  return ergebnis;
}

// Der Zusammenhang, mit dem ein Skript seine Frage baut. Rein: Das Skript sieht weder Lernstand noch Auswahl.
function kontext(k, z, rolle, mehr = {}) {
  const frage = rolle?.frage ?? k.inhalt.schritt?.[z.stelle]?.fragen?.[0] ?? null;
  return {
    frage, perspektive: frage?.split('·')[1] ?? null, raum: k.rollen.raum, wer: 'eule', behauptet: 'eule', gast: null,
    fehlerDerEule: false, vormachen: false, nachfrage: false, ausfuehrlich: false, zufall: k.zufall, ...mehr,
  };
}

// Die Bitte gibt es je Perspektive ('P1.holen.An') oder für alle ('P1.holen'). Eine freie Handlung hat keine Perspektive.
// Die Frage kann eine eigene Bitte nennen (f.bitte), wenn die Lage andere Worte braucht.
function bitteVon(k, z, perspektive, f = null) {
  if (f?.bitte) return f.bitte;
  const mit = `${z.bitte}.${perspektive}`;
  return !z.frei && mit in k.saetze ? mit : z.bitte;
}

// ---------- Die Eule macht es selbst

async function alsEule(k, z, rolle) {
  const { b, lage } = k;
  const gezeigt = ((k.stand.profil.gezeigt ??= {}).schritte ??= {});
  const mal = gezeigt[z.stelle] ?? 0;
  const f = z.frage(kontext(k, z, rolle, { ausfuehrlich: mal === 0 }), lage);
  await z.davor?.(b, lage, f);
  await z.eule(b, lage, f);
  gezeigt[z.stelle] = mal + 1;
  return { wer: 'eule', zweig: 'eule', f };
}

// Die Eule macht denselben Schritt zuerst mit anderen Zahlen als ihre eigene Tat. Danach ist der Spieler dran.
async function macheVor(k, z, rolle) {
  const { b, lage } = k;
  const f = z.frage(kontext(k, z, rolle, { vormachen: true, ausfuehrlich: true }), lage);
  await z.vormachen(b, lage, f);
  merkeVorgemacht(k.stand, rolle.key);
  lage.besuch.vorgemacht = true;
  k.sichere();
  await b.sag('allgemein.jetztDu');
}

// ---------- Die Eule fragt einen Gast beim Namen

async function alsGast(k, z, rolle) {
  const { b, lage, zufall } = k, besuch = lage.besuch;
  const gast = waehleGast(lage, zufall);
  const ctx = kontext(k, z, rolle, { wer: 'gast', gast });
  const f = z.frage(ctx, lage);
  besuch.gastInLage = true;
  besuch.gefragt.push(gast);
  await z.davor?.(b, lage, f);
  await b.sag(bitteVon(k, z, ctx.perspektive, f), { ...f.mit, an: gast });
  await b.denkt(gast, gastDenkt(zufall));
  const { wahl, passt } = gastAntwort(f, zufall);
  await z.gast?.(b, lage, f, gast, wahl);
  if (passt) await z.a(b, lage, f, wahl, { wer: gast });
  else {
    // Ein Gast bekommt keine Nachfrage: Man sieht die Folge, dann zählt die Eule und macht den Rest.
    await z.b(b, lage, f, wahl, { wer: gast });
    await z.c(b, lage, f);
  }
  return { wer: 'gast', gast, zweig: passt ? 'a' : 'c', wahl, f };
}

// ---------- Der Spieler ist dran

const passt = (f, wahl, lage) => {
  if (typeof f.passt === 'function') return Boolean(f.passt(wahl, lage));
  const wert = f.antwortart === 'ziehen' ? wahl?.ziel : wahl;
  return wert === f.richtig;
};

// Zwei Möglichkeiten: Eine Nachfrage wäre nur das Gegenteil der ersten Antwort.
const nurZwei = (f) => !f.fertig && (f.antwortart === 'daumen' || (f.antwortart === 'karten' && f.karten.length < 3)
  || (['tippen', 'ziehen'].includes(f.antwortart) && Array.isArray(f.ziele) && f.ziele.length < 3));

// Zeigt die Eingabe und liefert die Wahl: einen Wert, null nach der Wartezeit, { daneben } oder { figur }.
// Eine Antwort aus mehreren Zügen (ziehenBisWeiter, oder f.fertig bei Tippen und Ziehen): Jeder Zug wird
// sofort ausgeführt (z.zug). Sie endet mit Weiter, wenn f.fertig(lage) gilt, oder wenn der Spieler nach
// mindestens einem Zug innehält. Dann kommt { weiter: true }, und f.passt(wahl, lage) liest die Lage.
async function frageEin(k, z, f, ohne) {
  const { b, lage } = k;
  const liste = (x) => (typeof x === 'function' ? x(lage) : x);
  const bisWeiter = f.antwortart === 'ziehenBisWeiter';
  const einmal = () => {
    if (f.antwortart === 'karten') return b.karten(ohne != null && f.karten.length > 2 ? f.karten.filter((n) => n !== ohne) : f.karten);
    if (f.antwortart === 'daumen') return b.daumen();
    if (f.antwortart === 'tippen') return b.tippe(liste(f.ziele));
    if (f.antwortart === 'ziehen') return b.ziehe(liste(f.dinge), liste(f.ziele));
    if (bisWeiter) return b.ziehe(liste(f.dinge), liste(f.ziele), { weiter: (f.zuege ?? 0) > 0 });
    throw new Error(`Unbekannte Antwortart: ${f.antwortart}`);
  };
  if (!bisWeiter && !f.fertig) return einmal();
  for (;;) {
    const w = await einmal();
    if (w === null) return f.zuege ? { weiter: true } : null;
    if (w.daneben || w.figur || w.weiter) return w;
    f.zuege = (f.zuege ?? 0) + 1;
    await z.zug?.(b, lage, f, w);
    if (f.fertig?.(lage)) return { weiter: true };
  }
}

// Hört zu, bis eine Antwort da ist. Tut der Spieler etwas anderes, läuft Zweig e, und die Eule wiederholt
// ihre Bitte einmal in anderen Worten. Liefert { art: 'antwort', wahl, passt }, { art: 'd' } nach der
// Wartezeit oder { art: 'hilfe' }, wenn der Spieler die Eule zum zweiten Mal antippt.
async function hoere(k, z, f, bitte, { ohne } = {}) {
  const { b, lage } = k;
  let anders = 0, eule = 0, wiederholt = false;
  // Die Uhr der Schätzung (js/schaetzung.js) läuft ab dem Ende der Bitte und beginnt nach jeder Wiederholung neu.
  let start = k.jetzt(), nochmal = 0;
  for (;;) {
    const wahl = await frageEin(k, z, f, ohne);
    if (wahl === null) return { art: 'd' };
    if (wahl?.daneben || wahl?.figur) {
      anders += 1;
      if (wahl.figur === 'eule' && (eule += 1) >= 2) return { art: 'hilfe' };
      if (anders > ANDERS_MAX) return { art: 'd' };
      await z.e(b, lage, f, wahl);
      if (!wiederholt || wahl.figur === 'eule') {
        await b.sag(bitte, { ...f.mit, an: 'spieler', mitNamen: true });
        start = k.jetzt();
        nochmal += 1;
      }
      wiederholt = true;
      continue;
    }
    return { art: 'antwort', wahl, passt: passt(f, wahl, lage), ms: k.jetzt() - start, nochmal };
  }
}

async function alsSpieler(k, z, rolle, gast) {
  const { b, lage, tag } = k, besuch = lage.besuch;
  const frei = Boolean(z.frei);
  const ctx = kontext(k, z, rolle, { wer: 'spieler', gast, behauptet: gast ?? 'eule', fehlerDerEule: Boolean(rolle?.fehlerDerEule) });
  const f = z.frage(ctx, lage);
  const fertig = (zweig, mehr = {}) => ({ wer: 'spieler', zweig, gast, f, ...mehr });
  if (!frei) besuch.spielerInLage = true;
  if (gast) {
    besuch.gastInLage = true;
    besuch.gefragt.push(gast);
  }
  await z.davor?.(b, lage, f);
  const bitte = bitteVon(k, z, ctx.perspektive, f);
  await b.sag(bitte, { ...f.mit, an: 'spieler' });
  const erste = await hoere(k, z, f, bitte);

  // Zweig d: nichts getan. Nach drei Stellen ohne Antwort läuft der Besuch als Zuschauen zu Ende.
  if (erste.art === 'd') {
    tag.ohneAntwort = (tag.ohneAntwort ?? 0) + 1;
    if (tag.ohneAntwort >= STILL_BIS_ZUSCHAUEN) besuch.zuschauen = true;
    await z.d(b, lage, f);
    return fertig('d');
  }
  tag.ohneAntwort = 0;
  // Zweimal die Eule angetippt: Sie zählt laut vor, der Schritt wird nicht gewertet.
  if (erste.art === 'hilfe') {
    await (frei ? z.d : z.c)(b, lage, f);
    return fertig('hilfe');
  }
  const { wahl } = erste;
  // Ein freier Schritt zählt nicht, außer er prüft Gekonntes nach (nachpruefen, js/weltwahl.js).
  const zaehlt = !frei && rolle?.wer === 'kind' && rolle.key && (rolle.art !== 'frei' || rolle.nachpruefen);
  const zeit = { ms: erste.ms, antwortart: f.antwortart, zuege: f.zuege };
  if (zaehlt) merkeBitte(k.stand, erste.nochmal);
  const wertung = (richtig, art) => { if (zaehlt) k.werte(rolle, ctx.perspektive, richtig, art, false, zeit); };
  // Eine freie Handlung gilt immer. Zweig a: Die Eule tut genau das Gesagte, es geht auf.
  if (frei || erste.passt) {
    await z.a(b, lage, f, wahl, {});
    wertung(true);
    return fertig('a', { wahl, r: 1 });
  }
  // Zweig b: Die Eule tut genau das Gesagte, man sieht die Folge. Die erste Antwort zählt immer.
  await z.b(b, lage, f, wahl, {});
  // Ohne Nachfrage: bei zwei Möglichkeiten, oder wenn das Skript sagt, dass es nichts mehr zu fragen gibt
  // (z.nochmal), weil die Lage nach b schon stimmt.
  if (nurZwei(f) || z.nochmal?.(lage, f, wahl) === false) {
    await z.c(b, lage, f);
    wertung(false, 'h');
    return fertig('c', { wahl, r: 0 });
  }
  // Genau eine Nachfrage. Stellt die Welt gerade eine Folgefrage, und erreicht der Spieler ihre Fähigkeit,
  // ist sie die Nachfrage und wird für ihre eigene Fähigkeit gewertet.
  const folge = (z.mitFolge?.(lage, f, wahl) ?? true) ? folgefrage(k, rolle ?? { id: z.stelle }) : null;
  if (folge) {
    wertung(false);
    const nach = await stelleFolgefrage(k, folge);
    return fertig('b', { wahl, r: 0, folge: nach });
  }
  // Sonst dieselbe Stelle noch einmal, in anderen Worten und mit der Folge vor Augen. Der Spieler hat eben
  // geantwortet und schaut her: Die Eule sagt „du“, ohne Namen (N163).
  await b.raeumeAntworten();
  await b.sag(bitte, { ...f.mit, an: 'spieler' });
  const zweite = await hoere(k, z, f, bitte, { ohne: f.antwortart === 'karten' ? wahl : undefined });
  if (zweite.art === 'antwort' && zweite.passt) {
    await z.a(b, lage, f, zweite.wahl, { zweiter: true });
    wertung(false, 'k');
    return fertig('b', { wahl: zweite.wahl, r: 0, art: 'k' });
  }
  // Zweig c: Die Eule zählt laut, zeigt auf jedes Ding und macht den Rest.
  await (zweite.art === 'd' ? z.d : z.c)(b, lage, f);
  wertung(false, 'h');
  return fertig('c', { wahl, r: 0, art: 'h' });
}

// ---------- Die Nachfrage als Folgefrage (docs/lernmodell.md)

// Die Folgefrage eines Schritts, wenn das Skript sie kennt und der Spieler ihre Fähigkeit erreicht: offen
// oder gemeistert, im Raum des Laufs, und nicht heute schon in einem anderen Gewand gewertet.
export function folgefrage(k, rolle) {
  const { inhalt, stand, tag, vorhaben, rollen, skript } = k;
  const id = inhalt.schritt?.[rolle.id]?.folge;
  const s = id ? inhalt.schritt[id] : null;
  if (!s || !skript.folgen?.[id]) return null;
  for (const frage of s.fragen) {
    const f = inhalt.faehigkeit[frage.split('·')[0]];
    if (f.zahlenraeume.length && !f.zahlenraeume.includes(rollen.raum)) continue;
    const key = schluessel(f.id, f.zahlenraeume.length ? rollen.raum : null);
    if (!lernschritt(stand, key)) continue;
    if (tag.geuebt?.[f.id] && tag.geuebt[f.id] !== vorhaben.gewand) continue;
    return { id, frage, key };
  }
  return null;
}

// Die Folgefrage als eigene Stelle: einmal gefragt, ohne weitere Nachfrage.
async function stelleFolgefrage(k, folge) {
  const { b, lage } = k;
  const z = k.skript.folgen[folge.id];
  const rolle = { id: folge.id, wer: 'kind', frage: folge.frage, key: folge.key, art: 'folge' };
  const ctx = kontext(k, { ...z, stelle: folge.id }, rolle, { wer: 'spieler', nachfrage: true });
  const f = z.frage(ctx, lage);
  await b.raeumeAntworten();
  await z.davor?.(b, lage, f);
  const bitte = bitteVon(k, z, ctx.perspektive, f);
  await b.sag(bitte, { ...f.mit, an: 'spieler' });
  const antwort = await hoere(k, z, f, bitte);
  let ergebnis;
  if (antwort.art !== 'antwort') {
    await (antwort.art === 'd' ? z.d : z.c)(b, lage, f);
    ergebnis = { zweig: antwort.art, f };
  } else if (antwort.passt) {
    await z.a(b, lage, f, antwort.wahl, {});
    k.werte(rolle, ctx.perspektive, true, undefined, true);
    ergebnis = { zweig: 'a', wahl: antwort.wahl, r: 1, f };
  } else {
    await z.b(b, lage, f, antwort.wahl, {});
    await z.c(b, lage, f);
    k.werte(rolle, ctx.perspektive, false, undefined, true);
    ergebnis = { zweig: 'c', wahl: antwort.wahl, r: 0, f };
  }
  z.danach?.(lage, f, ergebnis);
  return ergebnis;
}

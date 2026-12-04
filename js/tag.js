// Ablauf eines Tages in der neuen Welt (docs/spielwelt.md): morgens an der Kreuzung, dann
// abwechselnd die Wahl des Kindes und der Eule, an jedem Platz ein Vorhaben, bis das Kind heimgeht oder die
// Eule müde wird. Die Regeln (welcher Gang als Nächstes kommt) sind rein und getestet; was auf der Bühne
// geschieht, gibt der Aufrufer mit (js/quer/tageslauf.js; in Tests Attrappen).
import { heute, merkeWeg, merkeLauf, merkeWarten, zaehleZeit, istMuede, gaesteFuer } from './tageszustand.js';
import { waehleVorhaben, waehleWeg, kindWege, wegUeber, brueckeKaputt, gebauteGewaender } from './weltwahl.js';
import { neueWelt } from './lernstand.js';
import { lernschritt } from './steuerung.js';
import { waehleGeschichte } from './geschichte.js';
import { ladeEin, tagVon } from './baumhaus.js';

// Der Zahlenraum, in dem das Kind gerade lernt: Er bestimmt, wie viele Gäste kommen (wie in
// werkzeuge/simuliere-welt.mjs). Bis es „Anzahl geben bis 3“ kann, 3; bis „bis 5“, 5; sonst 10 (Steuerung).
export function tagesRaum(stand) {
  if (lernschritt(stand, 'Z5@3') !== 'gekonnt') return 3;
  if (lernschritt(stand, 'Z5@5') !== 'gekonnt') return 5;
  return 10;
}

// Der Tag von heute. Ein neuer bekommt seinen Anlass aus js/geschichte.js: Der Gast der Geschichte steht
// vorn, die anderen Gäste kommen nach gaesteFuer dazu. So bleibt das versteckte Muster der Gäste
// (die feste Reihenfolge je Kind) erhalten. Die Geschichte von gestern steht in stand.welt.geschichte.
export function beginneTag(stand, jetzt, zufall = Math.random) {
  const datum = tagVon(jetzt);
  if (stand.tag?.datum === datum) return stand.tag;
  const raum = tagesRaum(stand);
  const tag = heute(stand, jetzt, zufall, raum);
  stand.welt ??= neueWelt();
  const g = waehleGeschichte({ ort: 'picknick', figurId: stand.profil?.figur, letzte: stand.welt.geschichte ?? null, zufall });
  stand.welt.geschichte = g;
  const andere = gaesteFuer(raum, stand.profil?.figur, zufall).filter((x) => x !== g.gast);
  tag.gaeste = [g.gast, ...andere].slice(0, Math.max(1, tag.gaeste.length));
  tag.anlass = { gast: g.gast, grund: g.grund, schluss: g.schluss, form: g.form };
  return tag;
}

// Ist der Tag schon angefangen? Dann geht er am Wegweiser weiter, ohne Morgen.
export const angefangen = (tag) => tag.besucht.length > 0 || tag.gespielt.length > 0;

// Welche Plätze am Wegweiser grau sind: Orte ohne gebautes Vorhaben. Das Haus bleibt farbig: Solange das
// Zuhause nicht gebaut ist, heißt es „heimgehen“ (5.8, Schritt 2).
export function grauePlaetze(inhalt, stand, tag, ctx) {
  return kindWege(inhalt, stand, { ...tag, platz: null }, ctx).filter((w) => !w.gebaut && w.platz !== 'zuhause').map((w) => w.platz);
}

// Der nächste Gang (5.8, Schritte 2 und 6). Liefert
//   { art: 'kind', wege }          das Kind wählt am Wegweiser (wege wie kindWege, nur mit Vorhaben)
//   { art: 'eule', ziel, zweites, satz }   die Eule wählt (waehleWeg)
//   { art: 'zurueck' }             zur Kreuzung, ohne Wahl
//   { art: 'nichts' }              es gibt heute nirgends mehr ein Vorhaben
// Zwischenstand von Schritt 1: Gebaut sind nur Kreuzung und Wiese. Damit der Platz trotzdem wechselt
// (Regel 6), führt jeder zweite Weg über die Kreuzung zurück zur Wiese: Nach einem Vorhaben auf der Wiese
// geht es zur Kreuzung (dort kann K1 laufen), dann wieder zur Wiese. Dieses Hin und Her verschwindet von
// selbst mit Schritt 2, sobald von der Wiese aus ein zweiter Ort gebaut ist.
export function naechsterGang(inhalt, stand, tag, ctx) {
  const wege = kindWege(inhalt, stand, tag, ctx).map((w) => ({ ...w, gebaut: w.gebaut && Boolean(waehleVorhaben(inhalt, stand, tag, w.platz, ctx)) }));
  const moeglich = wege.filter((w) => w.gebaut);
  if (!moeglich.length) return tag.platz !== 'kreuzung' ? { art: 'zurueck' } : { art: 'nichts' };
  if (tag.amZug === 'kind') return { art: 'kind', wege };
  const w = waehleWeg(inhalt, stand, tag, ctx);
  if (!w) return tag.platz !== 'kreuzung' ? { art: 'zurueck' } : { art: 'nichts' };
  return { art: 'eule', ...w };
}

// Im Elternmodus (frei) wählt immer der Spieler. Ist heute überall alles gespielt, beginnt die Runde von vorn:
// Die gespielten Vorhaben des Tages werden vergessen, damit es keine Grenze gibt.
export function freiWeiter(inhalt, stand, tag, ctx) {
  tag.amZug = 'kind';
  const offen = () => kindWege(inhalt, stand, tag, ctx).some((w) => w.gebaut && waehleVorhaben(inhalt, stand, tag, w.platz, ctx));
  if (!offen()) tag.gespielt = [];
}

// Spielt einen Tag. Eingaben:
//   inhalt, stand, eule, sichere, zufall
//   jetzt            () => Zeit in ms
//   neueBuehne(kulisse) baut die Bühne für einen Platz ('welt' oder die Kulisse der Szene)
//   einstellungen    { minuten, zeitlimit }: ohne Zeitlimit wird die Eule nie müde
//   gebaut           die gebauten Vorhaben (GEBAUT_TAG in js/quer/tageslauf.js)
//   kind, figurId    Bild und Figur des Kindes
//   ui               der Wegweiser (js/stationen/kreuzung/wegweiser.js; in Tests eine Attrappe)
//   spiele           spielt ein Vorhaben und liefert { ende }
//   szenen           { Vorhaben: { kulisse? } }
//   mehrere          { platz: [min, max] }: An diesem Platz gibt es je Besuch so viele Vorhaben nacheinander.
//                    Folgt noch eines, steht lauf.folgt
//   zuletzt          { platz: [Vorhaben] }: Folgt an diesem Platz noch eines, kommen diese erst danach, in dieser Reihenfolge
//   ueber            (von, nach) => Wegstation oder null; ohne Angabe gelten die Querwege des Inhalts
//   wahl             was die Auswahl zusätzlich wissen soll (ctx in js/weltwahl.js)
//   frei             Eltern spielen selbst (Elternmodus): kein Zeitlimit, die Eule wird nie müde, der Spieler
//                    wählt jeden Weg selbst, und ist überall alles gespielt, geht es von vorn los. Am Ende lädt
//                    die Eule immer ins Baumhaus ein.
// Liefert 'heim', 'baumhaus' (heim, und die Eule lädt ein), 'muede', 'weg' (das Kind hat die Szene
// verlassen) oder 'pause' (lange Stille). Bei 'weg' und 'pause' bleibt der Tag offen und geht beim nächsten
// Mal am Wegweiser weiter.
export async function spieleTag(eingaben) {
  const {
    inhalt, stand, eule: e, neueBuehne, einstellungen = {}, sichere = () => {}, jetzt = () => Date.now(), zufall = Math.random,
    gebaut, kind = '', figurId = null, ui, spiele, szenen, baue = null,
    mehrere = {}, zuletzt = {}, ueber: ueberWeg = (a, b) => wegUeber(inhalt, a, b), wahl = {}, frei = false,
  } = eingaben;
  const dauer = frei || einstellungen.zeitlimit === false ? 0 : (einstellungen.minuten ?? 10) * 60000;
  const tag = beginneTag(stand, jetzt(), zufall);
  stand.welt ??= neueWelt();
  if (tag.beendet) return tag.muede ? 'muede' : 'heim';
  sichere();
  const gewaender = gebauteGewaender(inhalt, gebaut);
  const ctx = () => ({ ...wahl, sitzung: tag.datum, jetzt: jetzt(), zufall, gebaut });
  const grau = grauePlaetze(inhalt, stand, tag, ctx());
  let s = null;
  let anDerKreuzung = false;

  // Eine neue Bühne; nach einem Gang wird es wieder hell (wegweiser.gehe blendet aus).
  const buehne = (kulisse) => {
    s = neueBuehne(kulisse);
    ui.hell?.(s.svg);
    return s;
  };
  const zeigeKreuzung = () => {
    if (anDerKreuzung) return;
    buehne('welt');
    ui.zeigeKreuzung(s, { gaeste: tag.gaeste, grau });
    anDerKreuzung = true;
  };

  // Ein Vorhaben an einem Platz. nur: dieses Vorhaben, wenn es geht (D11: P2a mit der Einstufung).
  const spieleAm = async (platz, nur = null, noch = 0) => {
    // Soll hier noch eines folgen, kommt zuerst, was nicht ans Ende gehört (erst backen, dann essen).
    const spaeter = noch > 0 ? zuletzt[platz] ?? [] : [];
    // Die Reihe ist geordnet: Was weiter hinten steht, kommt später.
    let vorher = null;
    for (let i = 0; i < spaeter.length && !vorher; i += 1) vorher = waehleVorhaben(inhalt, stand, tag, platz, { ...ctx(), gebaut: new Set([...gebaut].filter((v) => !spaeter.slice(i).includes(v))) });
    const w = (nur && waehleVorhaben(inhalt, stand, tag, platz, { ...ctx(), gebaut: new Set([nur]) })) || vorher || waehleVorhaben(inhalt, stand, tag, platz, ctx());
    if (!w) return 'fertig';
    // Folgt an diesem Platz gleich noch ein Vorhaben?
    const folgt = noch > 0 && Boolean(waehleVorhaben(inhalt, stand, { ...tag, gespielt: [...tag.gespielt, w.vorhaben.id] }, platz, ctx()));
    const szene = szenen[w.vorhaben.id];
    buehne(szene.kulisse ?? 'welt');
    anDerKreuzung = false;
    const start = jetzt();
    const r = await spiele({
      inhalt, stand, tag, vorhaben: w.vorhaben, rollen: w.rollen, lauf: { ...w.lauf, grau, folgt }, buehne: s, eule: e, baue, szene,
      gewaender, sichere, jetzt, zufall, kind, figurId,
    });
    zaehleZeit(tag, jetzt() - start);
    merkeLauf(stand.welt, w.vorhaben, platz, w.lauf);
    if (w.vorhaben.platz === 'kreuzung') anDerKreuzung = true; // die Szene von K1 ist die Kreuzung
    sichere();
    if (r.ende === 'fertig' && folgt) return spieleAm(platz, null, noch - 1);
    return r.ende;
  };

  const gehe = async (nach, wer) => {
    // Unterwegs vielleicht die Brücke (5.8, Schritt 3): nur, wenn ihr Vorhaben gebaut ist.
    const ueber = ueberWeg(tag.platz, nach);
    if (ueber && gebaut.has('W1') && brueckeKaputt(inhalt, stand, tag, ctx())) {
      await ui.gehe(s, e, ueber);
      merkeWeg(tag, stand.welt, ueber, null);
      const r = await spieleAm(ueber);
      if (r !== 'fertig') return r;
    }
    await ui.gehe(s, e, nach);
    merkeWeg(tag, stand.welt, nach, wer);
    sichere();
    return 'fertig';
  };

  // Der Tag endet: heim oder müde (5.8, Schritte 6 und 7).
  const schluss = async (wie) => {
    if (wie === 'muede') await ui.muede(s, e);
    else await ui.heim(s, e);
    tag.beendet = true;
    tag.muede = wie === 'muede';
    merkeWarten(inhalt, stand, tag, gewaender);
    sichere();
    const eingeladen = wie === 'heim' && (ladeEin((stand.profil.baumhaus ??= {}), zufall, tag.datum) || frei);
    sichere();
    return eingeladen && (await ui.einladen(s, e)) ? 'baumhaus' : wie;
  };

  // Ein angefangener Tag geht am Wegweiser weiter: Das Kind steht wieder an der Kreuzung.
  if (angefangen(tag) && tag.platz !== 'kreuzung') merkeWeg(tag, stand.welt, 'kreuzung', null);

  // 1. Der Morgen an der Kreuzung (nur an einem neuen Tag).
  if (!angefangen(tag)) {
    merkeWeg(tag, stand.welt, 'kreuzung', null);
    if (waehleVorhaben(inhalt, stand, tag, 'kreuzung', ctx())) {
      const r = await spieleAm('kreuzung');
      if (r !== 'fertig') return r;
    } else {
      zeigeKreuzung();
      await e.sag();
    }
  }

  if (!s) zeigeKreuzung();

  // 2. bis 8. Wege und Vorhaben im Wechsel, bis das Kind heimgeht oder die Eule müde wird.
  for (;;) {
    if (istMuede(tag, dauer)) return schluss('muede');
    if (frei) freiWeiter(inhalt, stand, tag, ctx());
    const gang = naechsterGang(inhalt, stand, tag, ctx());
    if (gang.art === 'nichts') return schluss('muede');
    if (gang.art === 'zurueck') {
      const r1 = await gehe('kreuzung', null);
      if (r1 !== 'fertig') return r1;
      anDerKreuzung = false;
      zeigeKreuzung();
      if (!tag.gespielt.includes('K1') && waehleVorhaben(inhalt, stand, tag, 'kreuzung', ctx())) {
        const r = await spieleAm('kreuzung');
        if (r !== 'fertig') return r;
      }
      continue;
    }
    zeigeKreuzung();
    let ziel;
    const wer = gang.art;
    if (wer === 'kind') {
      ziel = await ui.kindWaehlt(s, e, { wege: gang.wege, heim: true });
      if (ziel == null) return 'weg';
      if (ziel === 'heim') return schluss('heim');
    } else ziel = await ui.euleWaehlt(s, e, gang);
    const r1 = await gehe(ziel, wer);
    if (r1 !== 'fertig') return r1;
    const [min, max] = mehrere[ziel] ?? [1, 1];
    const r = await spieleAm(ziel, null, min - 1 + Math.floor(zufall() * (max - min + 1)));
    if (r !== 'fertig') return r;
    // Am Zuhause fragt die Eule, ob das Kind bleibt (5.8, Schritt 5).
    if (ziel === 'zuhause' && (await ui.bleiben(s, e))) return schluss('heim');
  }
}

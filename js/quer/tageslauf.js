// Ein ganzer Tag im Neubau (docs/neubau.md, Abschnitt 8 und Paket Q5): Die Regeln aus js/tag.js treiben ihn,
// die Kreuzung und die gebauten Stationen geben ihm das Bild. Gebaut sind die Kreuzung mit K1, das
// Picknick, der Teich, die Brücke über den Bach, der Spielplatz und die Küche zu Hause.
import { beginneTag, angefangen, spieleTag } from '../tag.js';
import { gaesteFuer, gaesteNeubau, merkeLauf } from '../tageszustand.js';
import { spieleVorhaben } from '../skript/ablauf.js';
import { spielfluss, FLUSS } from '../schaetzung.js';
import { takt } from './werkzeug.js';
import picknick, { VORHABEN as PK, SKRIPT as PK_SKRIPT } from '../stationen/picknick/verlauf.js';
import kreuzung, { SKRIPT as K1_SKRIPT } from '../stationen/kreuzung/K1.js';
import enten, { SKRIPT as T1_SKRIPT } from '../stationen/teich/T1.js';
import graben, { SKRIPT as T2_SKRIPT } from '../stationen/teich/T2.js';
import bruecke, { heil, zurueck, SKRIPT as W1_SKRIPT } from '../stationen/bach/W1.js';
import rutsche, { SKRIPT as S1_SKRIPT } from '../stationen/spielplatz/S1.js';
import huepfen, { SKRIPT as S3_SKRIPT } from '../stationen/spielplatz/S3.js';
import eiswagen, { SKRIPT as S2_SKRIPT } from '../stationen/spielplatz/S2.js';
import wippe, { SKRIPT as S4_SKRIPT } from '../stationen/spielplatz/S4.js';
import backen, { SKRIPT as H3_SKRIPT } from '../stationen/zuhause/H3.js';
import essen, { SKRIPT as H1_SKRIPT } from '../stationen/zuhause/H1.js';
import aufraeumen, { SKRIPT as H2_SKRIPT } from '../stationen/zuhause/H2.js';
import erstAufraeumen, { SKRIPT as B1_SKRIPT } from '../stationen/baumhaus/B1.js';
import spielenUndDanach, { SKRIPT as B2_SKRIPT } from '../stationen/baumhaus/B2.js';
import { waehleVorhaben } from '../weltwahl.js';
import { Wegweiser } from '../stationen/kreuzung/wegweiser.js';
import { merkeGruesse } from '../skript/gruss.js';

// Die Besuche am Teich nach ihrem Verlauf (docs/teich-verlauf.md).
export const TEICH = { T1: { rahmen: enten, skript: T1_SKRIPT }, T2: { rahmen: graben, skript: T2_SKRIPT } };
// Die Brücke über den Bach (docs/bach-verlauf.md). Sie liegt auf dem Weg zum Spielplatz, hin und zurück.
export const BACH = { W1: { rahmen: bruecke, skript: W1_SKRIPT } };
// Der Spielplatz (docs/spielplatz-verlauf.md): Je Besuch gibt es zwei bis drei Vorhaben nacheinander.
export const SPIELPLATZ = { S1: { rahmen: rutsche, skript: S1_SKRIPT }, S2: { rahmen: eiswagen, skript: S2_SKRIPT }, S3: { rahmen: huepfen, skript: S3_SKRIPT }, S4: { rahmen: wippe, skript: S4_SKRIPT } };
// Das Zuhause (docs/zuhause-verlauf.md): ein oder zwei Vorhaben je Besuch. Erst wird aufgeräumt, dann gebacken,
// und das Essen kommt immer zuletzt.
export const ZUHAUSE = { H1: { rahmen: essen, skript: H1_SKRIPT }, H2: { rahmen: aufraeumen, skript: H2_SKRIPT }, H3: { rahmen: backen, skript: H3_SKRIPT } };
// Das Baumhaus (docs/baumhaus-verlauf.md) steht an keinem Schild: Die Eule lädt am Ende des Tages dorthin ein.
export const BAUMHAUS = { B1: { rahmen: erstAufraeumen, skript: B1_SKRIPT }, B2: { rahmen: spielenUndDanach, skript: B2_SKRIPT } };
export const JE_BESUCH = { spielplatz: [2, 3], zuhause: [1, 2] };
export const ZULETZT = { zuhause: ['H3', 'H1'] };
export const GEBAUT_TAG = new Set(['K1', PK.id, ...Object.keys(TEICH), ...Object.keys(BACH), ...Object.keys(SPIELPLATZ), ...Object.keys(ZUHAUSE)]);
// An einem von vier Tagen kommt kein Gast mit.
export const OHNE_GAST = 0.25;

// Der Tag von heute. Ein neuer Tag bekommt höchstens einen Gast aus den Figuren des Neubaus (Abschnitt 13.1).
export function tagFuerNeubau(stand, jetzt, zufall) {
  const tag = beginneTag(stand, jetzt, zufall);
  if (!tag.neubau) {
    const ich = stand.profil?.figur ?? 'dino', gast = gaesteFuer(3, ich, zufall, gaesteNeubau(ich, stand.profil?.geschlecht))[0];
    Object.assign(tag, { neubau: true, gaeste: zufall() < OHNE_GAST || !gast ? [] : [gast], anlass: null });
  }
  return tag;
}

// Spielt den Tag weiter, bis er endet oder unterbrochen wird. Lädt die Eule am Ende ins Baumhaus ein und der
// Spieler kommt mit, gehört der Besuch dort noch dazu. Liefert 'heim', 'muede', 'weg' oder 'pause'
// wie spieleTag. frei: Eltern spielen selbst (spieleTag in js/tag.js), ohne Zeitlimit und mit freier Wahl. Bei 'weg' und 'pause' bleibt der Tag offen und geht beim nächsten Aufruf am Wegweiser weiter.
export async function spieleTagQuer({ inhalt, stand, buehne, minuten = 10, frei = false, sichere = () => {}, jetzt = () => Date.now(), zufall }) {
  const tag = tagFuerNeubau(stand, jetzt(), zufall);
  merkeGruesse(stand, zufall); // die Tiere wechseln ihre Grüße nach ihrem Muster (js/grussmuster.js)
  const weg = new Wegweiser({ buehne, stand, tag, zufall, morgen: !angefangen(tag), inhalt, jetzt });
  const gemeinsam = { inhalt, stand, buehne, sichere, jetzt, zufall, streng: false };
  // drueben: Die Gruppe ist auf dem Spielplatz. letztes: was zuletzt gespielt wurde.
  let drueben = false, letztes = null;
  // Der Spielfluss (ruhig, normal, zügig) gilt je Vorhaben, damit er nie mitten in einem Gespräch wechselt.
  const passeFlussAn = () => Object.assign(takt, FLUSS[spielfluss(stand)]);
  passeFlussAn();
  const spiele = async (o) => {
    passeFlussAn();
    if (o.vorhaben.id === PK.id) {
      letztes = PK.id;
      let lage = null;
      const rahmen = { ...picknick, anfang: (l, besuch) => { lage = l; picknick.anfang(l, besuch); } };
      const r = await spieleVorhaben({ ...gemeinsam, tag, vorhaben: PK, rollen: { ...o.rollen, raum: 10 }, lauf: { anlass: 0, gaeste: tag.gaeste.slice(0, 1) }, skript: PK_SKRIPT, rahmen, gebaut: o.gewaender });
      // Geht der Gast nach dem Picknick heim, sind Eule und Spieler für den Rest des Tages allein.
      if (r.ende === 'fertig' && lage?.pk.heim) tag.gaeste = [];
      return r;
    }
    const id = o.vorhaben.id, verlauf = TEICH[id] ?? BACH[id] ?? SPIELPLATZ[id] ?? ZUHAUSE[id];
    if (verlauf) {
      const besuch = (rahmen, wo = tag, vorhaben = o.vorhaben, rollen = o.rollen) => spieleVorhaben({ ...gemeinsam, tag: wo, vorhaben, rollen, lauf: { ...o.lauf, gaeste: tag.gaeste.slice(0, 1) }, skript: verlauf.skript, rahmen, gebaut: o.gewaender });
      // Über die heile Brücke gehen alle ohne Halt. Das ist kein Vorhaben und zählt nicht zum Tag.
      const quere = (rahmen) => spieleVorhaben({ ...gemeinsam, tag: { datum: tag.datum, gespielt: [], geuebt: {}, verlauf: [], gaeste: tag.gaeste }, vorhaben: inhalt.vorhaben.W1, rollen: { raum: 5, schritte: [] }, lauf: { gaeste: tag.gaeste.slice(0, 1) }, skript: W1_SKRIPT, rahmen });
      if (ZUHAUSE[id]) {
        // Zu Hause fragt die Eule am Ende, ob es noch einmal hinausgeht. Die Antwort steht in der Lage.
        letztes = id;
        let lage = null;
        const r = await besuch({ ...verlauf.rahmen, anfang: (l, b) => { lage = l; verlauf.rahmen.anfang(l, b); } });
        if (r.ende === 'fertig') weg.daheim = Boolean(lage?.bleibt);
        return r;
      }
      if (!SPIELPLATZ[id]) { letztes = id; return besuch(verlauf.rahmen); }
      // Der Weg zum Spielplatz führt über die Brücke. Wurde sie nicht eben repariert, ist sie heil.
      if (!drueben && letztes !== 'W1') { const q = await quere(heil); if (q.ende !== 'fertig') return q; }
      drueben = true;
      letztes = id;
      const r = await besuch(verlauf.rahmen);
      // Nach dem letzten Gerät geht es über die Brücke zurück.
      if (r.ende === 'fertig' && !o.lauf.folgt) { drueben = false; const q = await quere(zurueck); if (q.ende !== 'fertig') return { ...r, ende: q.ende }; }
      return r;
    }
    letztes = id;
    const r = await spieleVorhaben({ ...gemeinsam, tag, vorhaben: o.vorhaben, rollen: o.rollen, lauf: { ...o.lauf, gaeste: tag.gaeste.slice(0, 1), kr: weg.kr }, skript: K1_SKRIPT, rahmen: kreuzung, gebaut: o.gewaender });
    if (r.ende === 'fertig') weg.uebernimm();
    return r;
  };
  const ende = await spieleTag({
    inhalt, stand, eule: { sag: () => weg.sagMorgen() }, neueBuehne: () => buehne, einstellungen: { minuten }, sichere, jetzt, zufall,
    gebaut: GEBAUT_TAG, ui: weg, spiele, szenen: Object.fromEntries([...GEBAUT_TAG].map((v) => [v, {}])), baue: null,
    mehrere: JE_BESUCH, zuletzt: ZULETZT, ueber: (von, nach) => (nach === 'spielplatz' ? 'bach' : null), wahl: { nurUnterwegs: true }, frei,
  });
  if (ende === 'weg' || ende === 'pause') await weg.pause();
  if (ende === 'heim' || ende === 'muede' || ende === 'baumhaus') await weg.gehHeim();
  if (ende !== 'baumhaus') return ende;
  // Der Spieler kommt mit ins Baumhaus: erst aufräumen und spielen, oder spielen und danach reden.
  const w = waehleVorhaben(inhalt, stand, tag, 'baumhaus', { sitzung: tag.datum, jetzt: jetzt(), zufall, gebaut: new Set(Object.keys(BAUMHAUS)) });
  if (w) {
    const { rahmen, skript } = BAUMHAUS[w.vorhaben.id];
    await spieleVorhaben({ ...gemeinsam, tag, vorhaben: w.vorhaben, rollen: w.rollen, lauf: { ...w.lauf, gaeste: [] }, skript, rahmen });
    merkeLauf(stand.welt, w.vorhaben, 'baumhaus', w.lauf);
    sichere();
  }
  return 'heim';
}

// Ein ganzer Tag im Neubau (docs/neubau.md, Abschnitt 8 und Paket Q5): Die Regeln aus js/tag.js treiben ihn,
// die Kreuzung und die gebauten Stationen geben ihm das Bild. Gebaut sind die Kreuzung mit K1, das
// Picknick und der Teich; alle anderen Schilder sind grau.
import { SPIELER } from '../lernstand.js';
import { beginneTag, angefangen, spieleTag } from '../tag.js';
import { gaesteFuer, FIGUREN_NEUBAU } from '../tageszustand.js';
import { spieleVorhaben } from '../skript/ablauf.js';
import picknick, { VORHABEN as PK, SKRIPT as PK_SKRIPT } from '../stationen/picknick/verlauf.js';
import kreuzung, { SKRIPT as K1_SKRIPT } from '../stationen/kreuzung/K1.js';
import enten, { SKRIPT as T1_SKRIPT } from '../stationen/teich/T1.js';
import graben, { SKRIPT as T2_SKRIPT } from '../stationen/teich/T2.js';
import bruecke, { SKRIPT as W1_SKRIPT } from '../stationen/bach/W1.js';
import { Wegweiser } from '../stationen/kreuzung/wegweiser.js';

// Die Besuche am Teich nach ihrem Verlauf (docs/teich-verlauf.md).
export const TEICH = { T1: { rahmen: enten, skript: T1_SKRIPT }, T2: { rahmen: graben, skript: T2_SKRIPT } };
// Die Brücke über den Bach (docs/bach-verlauf.md). Auf dem Weg des Tages liegt sie erst, wenn es den Spielplatz gibt.
export const BACH = { W1: { rahmen: bruecke, skript: W1_SKRIPT } };
export const GEBAUT_TAG = new Set(['K1', PK.id, ...Object.keys(TEICH)]);
// An einem von vier Tagen kommt kein Gast mit.
export const OHNE_GAST = 0.25;

// Der Tag von heute. Ein neuer Tag bekommt höchstens einen Gast aus den Figuren des Neubaus (Abschnitt 13.1).
export function tagFuerNeubau(stand, jetzt, zufall) {
  const tag = beginneTag(stand, jetzt, zufall);
  if (!tag.neubau) {
    const gast = gaesteFuer(3, SPIELER, zufall, FIGUREN_NEUBAU)[0] ?? 'hase';
    Object.assign(tag, { neubau: true, gaeste: zufall() < OHNE_GAST ? [] : [gast], anlass: null });
  }
  return tag;
}

// Spielt den Tag weiter, bis er endet oder unterbrochen wird. Liefert 'heim', 'muede', 'weg' oder 'pause'
// wie spieleTag. Bei 'weg' und 'pause' bleibt der Tag offen und geht beim nächsten Aufruf am Wegweiser weiter.
export async function spieleTagQuer({ inhalt, stand, buehne, minuten = 10, sichere = () => {}, jetzt = () => Date.now(), zufall }) {
  const tag = tagFuerNeubau(stand, jetzt(), zufall);
  const weg = new Wegweiser({ buehne, stand, tag, zufall, morgen: !angefangen(tag) });
  const gemeinsam = { inhalt, stand, buehne, sichere, jetzt, zufall, streng: false };
  const spiele = async (o) => {
    if (o.vorhaben.id === PK.id) {
      let lage = null;
      const rahmen = { ...picknick, anfang: (l, besuch) => { lage = l; picknick.anfang(l, besuch); } };
      const r = await spieleVorhaben({ ...gemeinsam, tag, vorhaben: PK, rollen: { ...o.rollen, raum: 10 }, lauf: { anlass: 0, gaeste: tag.gaeste.slice(0, 1) }, skript: PK_SKRIPT, rahmen, gebaut: o.gewaender });
      // Geht der Gast nach dem Picknick heim, sind Eule und Spieler für den Rest des Tages allein.
      if (r.ende === 'fertig' && lage?.pk.heim) tag.gaeste = [];
      return r;
    }
    const teich = TEICH[o.vorhaben.id];
    if (teich) return spieleVorhaben({ ...gemeinsam, tag, vorhaben: o.vorhaben, rollen: o.rollen, lauf: { ...o.lauf, gaeste: tag.gaeste.slice(0, 1) }, skript: teich.skript, rahmen: teich.rahmen, gebaut: o.gewaender });
    const r = await spieleVorhaben({ ...gemeinsam, tag, vorhaben: o.vorhaben, rollen: o.rollen, lauf: { ...o.lauf, gaeste: tag.gaeste.slice(0, 1), kr: weg.kr }, skript: K1_SKRIPT, rahmen: kreuzung, gebaut: o.gewaender });
    if (r.ende === 'fertig') weg.uebernimm();
    return r;
  };
  const ende = await spieleTag({
    inhalt, stand, eule: { sag: () => weg.sagMorgen() }, neueBuehne: () => buehne, einstellungen: { minuten }, sichere, jetzt, zufall,
    gebaut: GEBAUT_TAG, ui: weg, spiele, szenen: { K1: {}, [PK.id]: {}, T1: {}, T2: {} }, baue: null,
  });
  if (ende === 'weg' || ende === 'pause') await weg.pause();
  return ende;
}

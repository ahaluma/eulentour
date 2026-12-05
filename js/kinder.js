// Mehrere Kinder je Gerät (docs/elternbereich.md#kinder). Ein Eintrag in daten.profile ist entweder ein Kind der
// Eulenwelt { stand } oder ein Schulkind { schule, stand? }. Beim Schulkind ist stand sein eigener Lernstand in der
// Eulenwelt (die Vorschule): getrennt vom Notenheft, damit beides für sich gemessen wird. minuten ist die Spielzeit
// des Kindes in der Eulenwelt. Rein: kein DOM, kein Speicher.
import { leererStand, istNeubauStand } from './lernstand.js';
import { nachAlter } from './einstufung.js';
import { starteSchaetzung } from './schaetzung.js';
import { istSchule } from './schule/noten.js';

export const KINDER_MAX = 6;

// Ein Schulkind ohne Profilbild (schule.figur) bekommt in der Eulenwelt ein Tier, das zum Geschlecht passt. Ohne Angabe das
// Smiley, wie die Kinder im Klassenzimmer.
export const TIER_FUER_SCHULKIND = { maedchen: 'katze', junge: 'fuchs' };
export const tierFuerSchulkind = (geschlecht) => TIER_FUER_SCHULKIND[geschlecht] ?? 'smiley';

// Die Aufgaben der Vorschule beginnen für ein Schulkind auf der Stufe von Sechsjährigen, und die Eule spricht
// wie mit Schulkindern (Sprachgruppe „schule“).
export const VORSCHUL_ALTER = 6;

export const istSchulkind = (kind) => Boolean(kind?.schule);
export const nameVon = (kind) => kind?.schule?.name ?? kind?.stand?.profil.name ?? '';
export const geschlechtVon = (kind) => (istSchulkind(kind) ? kind.schule.geschlecht : kind?.stand?.profil.geschlecht) ?? null;
export const alterVon = (kind) => (istSchulkind(kind) ? kind.schule.alter : kind?.stand?.profil.alter) ?? null;
// Die Figur, mit der das Kind auf der Startseite steht. Beim Schulkind ist es sein Profilbild (schule.figur);
// gibt es noch keins, das Tier nach dem Geschlecht.
export const figurVon = (kind) => (istSchulkind(kind) ? kind.schule.figur ?? kind.stand?.profil.figur : kind?.stand?.profil.figur) ?? tierFuerSchulkind(geschlechtVon(kind));

// Was von einem gelesenen Eintrag brauchbar ist, oder null.
export function pruefeKind(kind) {
  if (!kind || typeof kind !== 'object') return null;
  if (istSchule(kind.schule)) {
    const { stand, ...rest } = kind;
    return istNeubauStand(stand) ? { ...rest, stand } : rest;
  }
  return istNeubauStand(kind.stand) && !kind.schule ? kind : null;
}

// Alle brauchbaren Kinder eines gelesenen Stands. Ein Schulkind aus der Zeit mit einem Kind je Gerät
// (daten.schule) kommt als eigenes Kind dazu.
export function kinderAus(daten) {
  const alt = istSchule(daten?.schule) ? [{ schule: daten.schule }] : [];
  return [...(Array.isArray(daten?.profile) ? daten.profile : []), ...alt].map(pruefeKind).filter(Boolean).slice(0, KINDER_MAX);
}

// Der Lernstand eines Schulkinds in der Eulenwelt. Er entsteht beim ersten Besuch dort.
export function vorschulStand(inhalt, kind, heute = new Date()) {
  if (kind.stand) return kind.stand;
  const stand = leererStand(kind.schule.name, { alter: VORSCHUL_ALTER, tier: kind.schule.figur ?? tierFuerSchulkind(kind.schule.geschlecht), angelegt: heute.toISOString().slice(0, 10) });
  if (kind.schule.geschlecht) stand.profil.geschlecht = kind.schule.geschlecht;
  stand.profil.sprache = 'schule';
  stand.profil.schulkind = true;
  nachAlter(inhalt, stand, VORSCHUL_ALTER);
  starteSchaetzung(stand, VORSCHUL_ALTER, heute.getTime());
  kind.stand = stand;
  return stand;
}

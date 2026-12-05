// Eine eigene Stimme je Figur (docs/architektur.md). Sie entsteht nur aus Tonhöhe und Sprechtempo,
// damit es auch auf Geräten mit einer einzigen deutschen Stimme klappt. Die Werte stehen nur hier.
import { mitSpieler } from './besetzung.js';

export const STIMMEN = mitSpieler({
  baer: { pitch: 0.5, rate: 0.7 },
  frosch: { pitch: 0.6, rate: 1.25 },
  fuchs: { pitch: 0.75, rate: 1.05 },
  eule: { pitch: 1.0, rate: 0.85 },
  dino: { pitch: 1.25, rate: 1.0 },
  katze: { pitch: 1.25, rate: 0.7 },
  eichhoernchen: { pitch: 1.4, rate: 1.3 },
  igel: { pitch: 1.5, rate: 0.8 },
  hase: { pitch: 1.8, rate: 1.15 },
  maus: { pitch: 2.0, rate: 0.95 },
  smiley: { pitch: 0.75, rate: 0.8 },
  // Die neun anderen Smileys, in die Lücken zwischen den Tieren gesetzt.
  schlafmuetze: { pitch: 0.25, rate: 0.6 },
  koch: { pitch: 0.25, rate: 0.9 },
  zauberer: { pitch: 0.25, rate: 1.2 },
  pirat: { pitch: 0.5, rate: 1.0 },
  astronautin: { pitch: 0.5, rate: 1.45 },
  sportlerin: { pitch: 1.25, rate: 1.5 },
  koenigin: { pitch: 1.5, rate: 1.05 },
  taucherin: { pitch: 1.75, rate: 0.6 },
  clown: { pitch: 2.0, rate: 1.4 },
});

// Zwanzig Stimmen aus einer: Je zwei Figuren liegen in der Tonhöhe oder im Tempo mindestens so weit auseinander.
// Wer miteinander spricht (Spieler und Gast), unterscheidet sich immer in der Tonhöhe.
export const ABSTAND_TONHOEHE = 0.25;
export const ABSTAND_TEMPO = 0.2;
const weit = (a, b, mass) => Math.abs(a - b) > mass - 1e-9;
export const verschieden = (a, b) => weit(STIMMEN[a].pitch, STIMMEN[b].pitch, ABSTAND_TONHOEHE) || weit(STIMMEN[a].rate, STIMMEN[b].rate, ABSTAND_TEMPO);
export const klingtAnders = (a, b) => weit(STIMMEN[a].pitch, STIMMEN[b].pitch, ABSTAND_TONHOEHE);

// Ein Aufruf ohne Figur oder mit einer unbekannten Figur ist ein Fehler.
export function stimmeVon(figur) {
  const stimme = STIMMEN[figur];
  if (!stimme) throw new Error(`Keine Stimme für die Figur: ${figur}`);
  return stimme;
}

// Die Figur des Spielers spricht wie ein Junge oder ein Mädchen, je nach Geschlecht im Profil (Eltern-Blick).
// Hat das Gerät eine passende deutsche Stimme (männlich oder weiblich, am Namen erkannt), nimmt die Figur diese
// mit TONHOEHE_EIGENE. Sonst bleibt die eine Stimme des Geräts, und nur die Tonhöhe macht den Unterschied:
// TONHOEHE_SPIELER, tief für einen Jungen, hoch für ein Mädchen. Das Tempo bleibt das des Tiers.
// Ohne Angabe im Profil spricht die Figur mit der Stimme ihres Tiers wie bisher.
export const TONHOEHE_SPIELER = { junge: 0.5, maedchen: 1.65 };
export const TONHOEHE_EIGENE = { junge: 0.95, maedchen: 1.2 };

// Bekannte deutsche Stimmen (Apple, Microsoft) und Wörter für das Geschlecht im Namen.
const STIMMNAMEN = {
  junge: /(^|[^a-zäöü])(male|männlich|mann|man|markus|yannick|martin|viktor|hans|reed|rocko|eddy|grandpa|opa|stefan|conrad|florian|killian|kasper|ralf|bernd|christoph|jonas|jan|klaus)([^a-zäöü]|$)/i,
  maedchen: /(^|[^a-zäöü])(female|weiblich|frau|woman|anna|petra|helena|hedda|katja|marlene|vicki|sandy|shelley|grandma|oma|amala|louisa|seraphina|elke|klarissa|maja|tanja|gisela|ingrid|leni)([^a-zäöü]|$)/i,
};

// Eine deutsche Stimme des Geräts, die nach Junge oder Mädchen klingt, sonst null. Lokale Stimmen zuerst.
export function waehleSpielerstimme(stimmen, geschlecht) {
  const muster = STIMMNAMEN[geschlecht];
  if (!muster) return null;
  const passend = (stimmen ?? []).filter((s) => /^de([-_]|$)/i.test(s.lang ?? '') && muster.test(`${s.name ?? ''} ${s.voiceURI ?? ''}`));
  return passend.find((s) => s.localService) ?? passend[0] ?? null;
}

// Die Gäste müssen auch zur Stimme eines Jungen oder Mädchens in der Tonhöhe Abstand halten.
export const klingtAndersAlsKind = (figur, geschlecht) => !TONHOEHE_SPIELER[geschlecht] || weit(STIMMEN[figur].pitch, TONHOEHE_SPIELER[geschlecht], ABSTAND_TONHOEHE);

// Die eine Stimme des Geräts für alle Figuren: die erste lokale deutsche, sonst die erste deutsche.
export function waehleGeraetestimme(stimmen) {
  const deutsch = (stimmen ?? []).filter((s) => /^de([-_]|$)/i.test(s.lang ?? ''));
  return deutsch.find((s) => s.localService) ?? deutsch[0] ?? null;
}

// Eine eigene Stimme je Figur (docs/neubau.md, Abschnitt 9). Sie entsteht nur aus Tonhöhe und Sprechtempo,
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
});

// Elf Stimmen aus einer: Je zwei Figuren liegen in der Tonhöhe oder im Tempo mindestens so weit auseinander.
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

// Die eine Stimme des Geräts für alle Figuren: die erste lokale deutsche, sonst die erste deutsche.
export function waehleGeraetestimme(stimmen) {
  const deutsch = (stimmen ?? []).filter((s) => /^de([-_]|$)/i.test(s.lang ?? ''));
  return deutsch.find((s) => s.localService) ?? deutsch[0] ?? null;
}

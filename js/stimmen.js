// Eine eigene Stimme je Figur (docs/neubau.md, Abschnitt 9). Sie entsteht nur aus Tonhöhe und Sprechtempo,
// damit es auch auf Geräten mit einer einzigen deutschen Stimme klappt. Die Werte stehen nur hier.
export const STIMMEN = {
  eule: { pitch: 1.0, rate: 0.85 },
  baer: { pitch: 0.5, rate: 0.7 },
  fuchs: { pitch: 0.75, rate: 1.05 },
  dino: { pitch: 1.25, rate: 1.0 },
  igel: { pitch: 1.5, rate: 0.8 },
  hase: { pitch: 1.8, rate: 1.15 },
};

// Je zwei Figuren liegen in der Tonhöhe mindestens so weit auseinander.
export const ABSTAND_TONHOEHE = 0.25;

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

// Speichert alles nur auf dem Gerät (Konzept 31).
const NAME = 'eulentour';

export function leer() {
  return { version: 1, profile: [], einstellungen: { minuten: 10, untertitel: false, zeitlimit: true, lautstaerke: 1 } };
}

export function lade(lager = globalThis.localStorage) {
  try {
    const daten = JSON.parse(lager.getItem(NAME));
    if (daten?.version === 1) return { ...leer(), ...daten, einstellungen: { ...leer().einstellungen, ...daten.einstellungen } };
  } catch {
    // Unlesbarer Stand: neu beginnen.
  }
  return leer();
}

export function speichere(daten, lager = globalThis.localStorage) {
  try {
    lager.setItem(NAME, JSON.stringify(daten));
  } catch {
    // Kein Speicher (privater Modus): Das Spiel läuft weiter, merkt sich aber nichts.
  }
}

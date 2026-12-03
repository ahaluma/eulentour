// Speichert alles nur auf dem Gerät (Konzept 31).
import { zieheUm, istNeubauStand, VERSION_NEUBAU } from './lernstand.js';

const NAME = 'eulentour';
// Unter diesem Namen bleibt eine Kopie, wenn das Laden etwas nicht versteht (docs/umsetzung.md, Abschnitt 8).
export const ALT = 'eulentour-alt';

export function leer() {
  return { version: 1, profile: [], einstellungen: { minuten: 10, untertitel: false, zeitlimit: true, lautstaerke: 1 } };
}

// Lädt die Daten und bringt jeden Lernstand auf die aktuelle Version (zieheUm). Was es nicht versteht,
// wirft es nicht weg: Es legt den Text unverändert unter ALT ab, bevor es neu beginnt.
export function lade(lager = globalThis.localStorage) {
  let text = null;
  try {
    text = lager.getItem(NAME);
    if (text == null) return leer();
    const daten = JSON.parse(text);
    if (daten?.version === 1 && Array.isArray(daten.profile)) {
      if (daten.profile.some((p) => p?.stand?.version !== 2)) bewahre(lager, text);
      for (const p of daten.profile) zieheUm(p.stand);
      return { ...leer(), ...daten, einstellungen: { ...leer().einstellungen, ...daten.einstellungen } };
    }
  } catch {
    // Unlesbarer Stand: unten bewahren und neu beginnen.
  }
  if (text != null) bewahre(lager, text);
  return leer();
}

function bewahre(lager, text) {
  try {
    lager.setItem(ALT, text);
  } catch {
    // Kein Platz: Das Spiel läuft trotzdem weiter.
  }
}

export function speichere(daten, lager = globalThis.localStorage) {
  try {
    lager.setItem(NAME, JSON.stringify(daten));
  } catch {
    // Kein Speicher (privater Modus): Das Spiel läuft weiter, merkt sich aber nichts.
  }
}

// ---------- Neubau (docs/neubau.md, Abschnitt 7): eigener Schlüssel, der alte wird nie gelesen.

export const NAME_NEUBAU = 'eulentour-v3';

export function leerNeubau() {
  return { version: VERSION_NEUBAU, profile: [], eltern: null, einstellungen: { ...leer().einstellungen } };
}

// Lädt nur Stände der Version 3. Alles andere zählt wie „kein Stand“: Der Neubau beginnt leer.
export function ladeNeubau(lager = globalThis.localStorage) {
  try {
    const daten = JSON.parse(lager.getItem(NAME_NEUBAU) ?? 'null');
    if (daten?.version !== VERSION_NEUBAU || !Array.isArray(daten.profile)) return leerNeubau();
    return {
      ...leerNeubau(),
      profile: daten.profile.filter((p) => istNeubauStand(p?.stand)),
      // Der Spielstand der Eltern (Elternmodus) liegt getrennt vom Kind und zählt nie für dessen Lernstand.
      eltern: istNeubauStand(daten.eltern?.stand) ? daten.eltern : null,
      einstellungen: { ...leerNeubau().einstellungen, ...daten.einstellungen },
    };
  } catch {
    return leerNeubau();
  }
}

export function speichereNeubau(daten, lager = globalThis.localStorage) {
  try {
    lager.setItem(NAME_NEUBAU, JSON.stringify(daten));
  } catch {
    // Kein Speicher: Das Spiel läuft weiter, merkt sich aber nichts.
  }
}

// Speichert alles nur auf dem Gerät (Konzept 31).
import { zieheUm, istNeubauStand, VERSION_NEUBAU } from './lernstand.js';
import { kinderAus } from './kinder.js';
import { istSchule } from './schule/noten.js';

const NAME = 'eulentour';
// Unter diesem Namen bleibt eine Kopie, wenn das Laden etwas nicht versteht (docs/architektur.md).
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

// ---------- Neubau (docs/architektur.md): eigener Schlüssel, der alte wird nie gelesen.

export const NAME_NEUBAU = 'eulentour-v3';

export function leerNeubau() {
  return { version: VERSION_NEUBAU, profile: [], eltern: null, elternSchule: null, einstellungen: { ...leer().einstellungen } };
}

// Lädt nur Stände der Version 3. Alles andere zählt wie „kein Stand“: Der Neubau beginnt leer.
export function ladeNeubau(lager = globalThis.localStorage) {
  try {
    return pruefeNeubau(JSON.parse(lager.getItem(NAME_NEUBAU) ?? 'null')) ?? leerNeubau();
  } catch {
    return leerNeubau();
  }
}

// Was von einem gelesenen Stand brauchbar ist, oder null, wenn er nicht zur Version 3 gehört.
function pruefeNeubau(daten) {
  if (daten?.version !== VERSION_NEUBAU || !Array.isArray(daten.profile)) return null;
  return {
    ...leerNeubau(),
    // Mehrere Kinder, jedes ein Kind der Eulenwelt oder ein Schulkind (js/kinder.js).
    profile: kinderAus(daten),
    // Der Spielstand der Eltern (Elternmodus) liegt getrennt vom Kind und zählt nie für dessen Lernstand.
    eltern: istNeubauStand(daten.eltern?.stand) ? daten.eltern : null,
    // Das Notenheft der Eltern, wenn sie selbst in der Schule spielen; zählt für kein Kind.
    elternSchule: istSchule(daten.elternSchule) ? daten.elternSchule : null,
    einstellungen: { ...leerNeubau().einstellungen, ...daten.einstellungen },
  };
}

// Halbiert die gespeicherten Schulseiten zum Nachschauen (schule.hefte) aller Kinder, die ältesten zuerst.
// Liefert, ob etwas gekürzt wurde. Noten und Lernstand bleiben.
export function kuerzeHefte(daten) {
  let gekuerzt = false;
  for (const p of Array.isArray(daten?.profile) ? daten.profile : []) {
    const h = p?.schule?.hefte;
    if (Array.isArray(h) && h.length > 10) { h.splice(0, Math.ceil(h.length / 2)); gekuerzt = true; }
  }
  return gekuerzt;
}

export function speichereNeubau(daten, lager = globalThis.localStorage) {
  // Ist der Speicher voll, gehen zuerst die ältesten Schulseiten zum Nachschauen, dann wird es nochmal versucht.
  for (let versuch = 0; versuch < 6; versuch += 1) {
    try {
      lager.setItem(NAME_NEUBAU, JSON.stringify(daten));
      return;
    } catch {
      if (!kuerzeHefte(daten)) return; // Kein Speicher: Das Spiel läuft weiter, merkt sich aber nichts.
    }
  }
}

// „Konto löschen“ im Eltern-Blick: alles, was die Eulentour auf dem Gerät abgelegt hat, auch die Kopie
// unter ALT und den Stand des alten Spiels. Danach ist das Gerät wie neu.
export function loescheAlles(lager = globalThis.localStorage) {
  for (const name of [NAME_NEUBAU, NAME, ALT]) {
    try {
      lager.removeItem(name);
    } catch {
      // Kein Zugriff auf den Speicher: Dann liegt dort auch nichts.
    }
  }
}

// ---------- Sicherung als Datei: Der Browser kann seinen Speicher leeren (Safari nach einigen Wochen ohne
// Besuch, „Browserdaten löschen“). Eine Datei auf dem Gerät übersteht das und zieht mit auf ein neues Gerät.

export const SICHERUNG = 'eulentour-sicherung';

export function sicherungText(daten, jetzt = new Date()) {
  return JSON.stringify({ art: SICHERUNG, gesichert: jetzt.toISOString(), daten });
}

// Liest eine Sicherungsdatei. null, wenn sie nicht von der Eulentour stammt oder kein Kind enthält.
export function leseSicherung(text) {
  try {
    const datei = JSON.parse(text);
    if (datei?.art !== SICHERUNG) return null;
    const daten = pruefeNeubau(datei.daten);
    return daten?.profile.length ? daten : null;
  } catch {
    return null;
  }
}

// Lernstand: Was ein Kind sicher kann, was in Übung ist und was gemeistert ist.
// Reine Rechenregeln ohne Bildschirm und ohne Speicher (docs/bauplan.md, Abschnitt 4).

export const VERSION = 1;
export const TAG = 24 * 60 * 60 * 1000;
export const STUNDE = 60 * 60 * 1000;
export const WIEDERHOLUNG_TAGE = [2, 7, 21, 60];
export const RANG = { Ma: 0, Er: 0, Vo: 1, Pr: 1, An: 2 };
const GEMERKTE_ANTWORTEN = 8;

// ---------- Schlüssel: Fähigkeit und Zahlenraum, etwa "Z14@5" oder "M3"

export function schluessel(id, raum) {
  return raum ? `${id}@${raum}` : id;
}

export function teile(key) {
  const [id, raum] = key.split('@');
  return { id, raum: raum ? Number(raum) : null };
}

export function alleSchluessel(inhalt) {
  return inhalt.faehigkeiten.flatMap((f) =>
    f.zahlenraeume.length ? f.zahlenraeume.map((r) => schluessel(f.id, r)) : [f.id],
  );
}

export function alterVon(inhalt, key) {
  const { id, raum } = teile(key);
  const alter = inhalt.faehigkeit[id].alter;
  return typeof alter === 'number' ? alter : alter[raum];
}

// Vorstufen eines Lernschritts. Der kleinere Zahlenraum derselben Fähigkeit
// gehört immer dazu (E4).
export function vorstufen(inhalt, key) {
  const { id, raum } = teile(key);
  const f = inhalt.faehigkeit[id];
  if (!f) throw new Error(`Unbekannte Fähigkeit: ${id}`);
  const liste = [];
  if (raum) {
    const i = f.zahlenraeume.indexOf(raum);
    if (i < 0) throw new Error(`${id} hat keinen Zahlenraum ${raum}`);
    if (i > 0) liste.push(schluessel(id, f.zahlenraeume[i - 1]));
  }
  for (const v of f.vorstufen) {
    if (v.includes('@')) {
      liste.push(v);
      continue;
    }
    const g = inhalt.faehigkeit[v];
    if (!g) throw new Error(`${id}: unbekannte Vorstufe ${v}`);
    if (!g.zahlenraeume.length) liste.push(v);
    else if (raum && g.zahlenraeume.includes(raum)) liste.push(schluessel(v, raum));
    else throw new Error(`${id}: Vorstufe ${v} braucht einen Zahlenraum, etwa "${v}@5"`);
  }
  return liste;
}

export function alleVorstufen(inhalt, key, gesehen = new Set()) {
  for (const v of vorstufen(inhalt, key)) {
    if (!gesehen.has(v)) {
      gesehen.add(v);
      alleVorstufen(inhalt, v, gesehen);
    }
  }
  return gesehen;
}

// Alle Lernschritte, die direkt oder über Umwege auf key aufbauen.
export function alleAbhaengigen(inhalt, key) {
  const gefunden = new Set();
  let gewachsen = true;
  const alle = alleSchluessel(inhalt);
  while (gewachsen) {
    gewachsen = false;
    for (const k of alle) {
      if (gefunden.has(k) || k === key) continue;
      if (vorstufen(inhalt, k).some((v) => v === key || gefunden.has(v))) {
        gefunden.add(k);
        gewachsen = true;
      }
    }
  }
  return gefunden;
}

// ---------- Stand eines Kindes

export function neuerStand(profil) {
  return { version: VERSION, profil, sitzungen: [], stand: {} };
}

export function eintrag(stand, key) {
  if (!stand.stand[key]) {
    stand.stand[key] = { perspektiven: {}, gemeistert: false, angenommen: false, wiederholung: null };
  }
  return stand.stand[key];
}

export function istGemeistert(stand, key) {
  return Boolean(stand.stand[key]?.gemeistert);
}

// Offen heißt: noch nicht gemeistert, aber alle Vorstufen sind es (Konzept 22).
export function istOffen(inhalt, stand, key) {
  return !istGemeistert(stand, key) && vorstufen(inhalt, key).every((v) => istGemeistert(stand, v));
}

// Wie viele der letzten Antworten richtig sein müssen. Bei zwei Möglichkeiten
// gelingt Raten zur Hälfte, deshalb ist die Schwelle strenger (E24).
export function schwelle(inhalt, id, perspektive) {
  const antwort = inhalt.frage[`${id}·${perspektive}`]?.antwort;
  return antwort === 'JN' || antwort === 'A2' ? { von: 5, braucht: 4 } : { von: 4, braucht: 3 };
}

function genugRichtige(inhalt, e, id, perspektive) {
  const antworten = e?.perspektiven[perspektive] ?? [];
  const { von, braucht } = schwelle(inhalt, id, perspektive);
  return antworten.slice(-von).filter((a) => a.r).length >= braucht;
}

function sitzungenMitRichtigen(e, perspektive) {
  return new Set((e?.perspektiven[perspektive] ?? []).filter((a) => a.r).map((a) => a.s));
}

// Sicher: genug Richtige, und nicht alle aus derselben Sitzung (E14).
export function istSicher(inhalt, stand, key, perspektive) {
  const e = stand.stand[key];
  const { id } = teile(key);
  return genugRichtige(inhalt, e, id, perspektive) && sitzungenMitRichtigen(e, perspektive).size >= 2;
}

// Ruht: Es fehlt nur noch eine richtige Antwort in einer späteren Sitzung.
// Heute weiterzufragen brächte nichts.
export function ruht(inhalt, stand, key, perspektive, sitzung) {
  const e = stand.stand[key];
  const { id } = teile(key);
  if (!genugRichtige(inhalt, e, id, perspektive)) return false;
  const sitzungen = sitzungenMitRichtigen(e, perspektive);
  return sitzungen.size === 1 && sitzungen.has(sitzung);
}

// Gemeistert (E10, E11, E25).
export function erfuelltMeisterung(inhalt, stand, key) {
  const { id } = teile(key);
  const f = inhalt.faehigkeit[id];
  const sicher = (p) => f.perspektiven.includes(p) && istSicher(inhalt, stand, key, p);
  const ohnePruefen = f.perspektiven.filter((p) => p !== 'Pr' && sicher(p)).length;
  const andereNoetig = Math.min(2, f.perspektiven.length - 1);
  const pruefenZaehlt = sicher('Pr') && ohnePruefen >= andereNoetig;
  const anzahl = ohnePruefen + (pruefenZaehlt ? 1 : 0);
  if (f.art !== 'konzept') return anzahl === f.perspektiven.length;
  return anzahl >= 3 && (sicher('Vo') || sicher('An'));
}

// Eine Antwort werten. Gibt zurück, was sich dadurch geändert hat.
export function werte(inhalt, stand, { key, perspektive, richtig, sitzung, jetzt, mitHilfe = false, probe = false }) {
  // Hat die Eule den ersten Schritt vorgemacht, zählt die Antwort nicht (Konzept 12).
  if (mitHilfe) return { gewertet: false, ereignis: null };
  const e = eintrag(stand, key);
  const antwort = { r: richtig ? 1 : 0, s: sitzung };

  // Schnellprobe (E28): Die schwerste Form gleich beim ersten Mal richtig.
  // Die Fähigkeit gilt als angenommen und wird in der nächsten Sitzung nachgeprüft.
  if (probe && richtig && !e.gemeistert) {
    nimmAn(stand, key, jetzt + STUNDE);
    return { gewertet: true, ereignis: 'angenommen' };
  }

  if (e.gemeistert) {
    // Wiederholung einer gemeisterten oder angenommenen Fähigkeit (E15).
    if (richtig) {
      // Nach einem Wackler bleibt der Abstand gleich, sonst wächst er.
      const stufe = e.wiederholung?.wackelt ? e.wiederholung.stufe : (e.wiederholung?.stufe ?? -1) + 1;
      const tage = WIEDERHOLUNG_TAGE[stufe];
      e.angenommen = false;
      e.wiederholung = { stufe, faellig: tage ? jetzt + tage * TAG : null };
      merke(e, perspektive, antwort);
      return { gewertet: true, ereignis: 'bestaetigt' };
    }
    // Zweite Chance (E30): Der erste Fehler bei etwas wirklich Gemeistertem
    // kann ein Vertipper sein. Die Fähigkeit kommt bald noch einmal.
    if (!e.angenommen && !e.wiederholung?.wackelt) {
      e.wiederholung = { stufe: e.wiederholung?.stufe ?? 0, faellig: jetzt, wackelt: true };
      return { gewertet: true, ereignis: 'wackelt' };
    }
    e.gemeistert = false;
    e.angenommen = false;
    e.wiederholung = null;
    e.vorgemacht = false; // die Eule zeigt es noch einmal (E31)
    e.perspektiven[perspektive] = [antwort];
    return { gewertet: true, ereignis: 'zurueck' };
  }

  merke(e, perspektive, antwort);
  if (erfuelltMeisterung(inhalt, stand, key)) {
    e.gemeistert = true;
    e.wiederholung = { stufe: 0, faellig: jetzt + WIEDERHOLUNG_TAGE[0] * TAG };
    return { gewertet: true, ereignis: 'gemeistert' };
  }
  return { gewertet: true, ereignis: null };
}

// ---------- Vormachen (E31)

// Die Eule macht jede neue Fähigkeit einmal vor, bevor sie zum ersten Mal fragt.
export function brauchtVormachen(stand, key) {
  const e = stand.stand[key];
  return !e?.gemeistert && !e?.vorgemacht;
}

export function merkeVorgemacht(stand, key) {
  eintrag(stand, key).vorgemacht = true;
}

function merke(e, perspektive, antwort) {
  const liste = (e.perspektiven[perspektive] ??= []);
  liste.push(antwort);
  if (liste.length > GEMERKTE_ANTWORTEN) liste.splice(0, liste.length - GEMERKTE_ANTWORTEN);
}

// ---------- Annahmen aus der Einstufung

// Als sicher annehmen, ohne dass das Kind es gezeigt hat. Die Fähigkeit kommt
// sofort einmal als Wiederholung; misslingt sie, wird sie offen.
export function nimmAn(stand, key, faellig = 0) {
  const e = eintrag(stand, key);
  if (e.gemeistert) return;
  e.gemeistert = true;
  e.angenommen = true;
  e.wiederholung = { stufe: -1, faellig };
}

export function nimmZurueck(stand, key) {
  if (stand.stand[key]?.angenommen) delete stand.stand[key];
}

// ---------- Sitzungen

// Eine neue Sitzung beginnt, wenn seit dem Ende der letzten eine Stunde vergangen ist.
export function sitzungErlaubt(stand, jetzt) {
  const letzte = stand.sitzungen.at(-1);
  return !letzte || letzte.ende == null || jetzt - letzte.ende >= STUNDE;
}

export function beginneSitzung(stand, jetzt) {
  const id = `s${stand.sitzungen.length + 1}`;
  stand.sitzungen.push({ id, start: jetzt, ende: null });
  return id;
}

export function beendeSitzung(stand, jetzt) {
  const letzte = stand.sitzungen.at(-1);
  if (letzte && letzte.ende == null) letzte.ende = jetzt;
}

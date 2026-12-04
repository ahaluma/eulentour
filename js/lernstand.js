// Lernstand: Was ein Kind sicher kann, was in Übung ist und was gemeistert ist.
// Reine Rechenregeln ohne Bildschirm und ohne Speicher (docs/architektur.md).

import { TIERE } from './besetzung.js';

export const VERSION = 2;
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
  return { version: VERSION, profil, sitzungen: [], stand: {}, tag: null, welt: neueWelt() };
}

// Der Neubau (docs/architektur.md) beginnt immer mit einem leeren Stand der Version 3. Es gibt
// keine Migration: Ein Stand mit anderer Version gilt für den Neubau als „kein Stand“ (istNeubauStand).
// Das alte Spiel bleibt bis Paket Q12 bei VERSION 2 und zieheUm.
export const VERSION_NEUBAU = 3;
export { SPIELER } from './besetzung.js';
export const BEWEGUNGEN = ['tippen', 'ziehen', 'karten', 'daumen', 'weiter'];

export function leererStand(name, { alter = null, angelegt = null, tier = 'dino' } = {}) {
  if (!TIERE[tier]) throw new Error(`Dieses Tier steht nicht zur Wahl: ${tier}`);
  const sauber = typeof name === 'string' ? name.trim() : '';
  if (!sauber) throw new Error('Der Lernstand braucht den Namen des Spielers.');
  return {
    version: VERSION_NEUBAU,
    profil: { name: sauber, figur: tier, alter, angelegt, eingestuft: false, gezeigt: { schritte: {}, bewegungen: {} } },
    saetze: {},
    sitzungen: [], stand: {}, tag: null, welt: neueWelt(),
    // Für die Steuerung (js/steuerung.js, docs/steuerung.md): die letzten Antworten je Fähigkeit des neuen
    // Datenmodells und der Stand der Ankerprobe. Beide beginnen leer; ältere Stände bekommen sie beim ersten Eintrag.
    wissen: {}, anker: {},
  };
}

export function istNeubauStand(stand) {
  return Boolean(stand && typeof stand === 'object' && stand.version === VERSION_NEUBAU && stand.profil?.name);
}

// Eine Bedienung wurde vorgemacht (tippen, ziehen, karten, daumen, weiter).
export function merkeBewegung(stand, bewegung) {
  if (!BEWEGUNGEN.includes(bewegung)) throw new Error(`Unbekannte Bewegung: ${bewegung}`);
  ((stand.profil.gezeigt ??= {}).bewegungen ??= {})[bewegung] = true;
}

export const kenntBewegung = (stand, bewegung) => Boolean(stand.profil?.gezeigt?.bewegungen?.[bewegung]);

// Ein Satz zu einem Schlüssel wurde gesagt: wie oft der Schlüssel kam und welcher Satz der Liste zuletzt.
export function merkeSatz(stand, schluesselSatz, nummer) {
  const e = ((stand.saetze ??= {})[schluesselSatz] ??= { n: 0, zuletzt: null });
  e.n += 1;
  e.zuletzt = nummer;
  return e;
}

// Der Weltzustand, der über Tage bleibt (docs/architektur.md). Gefüllt wird er von js/tageszustand.js.
export function neueWelt() {
  return { bruecke: null, besuche: {}, kindWahlen: [], zuletzt: {}, laeufe: {}, wartet: {} };
}

// Version 1 wird Version 2 (docs/architektur.md): Jede Antwort bekommt das Gewand 'alt', die
// Sitzungs-IDs bleiben, Tageszustand und Weltzustand werden angelegt. Ein Stand der Version 2 bleibt,
// wie er ist. Gibt den Stand zurück; er wird an Ort und Stelle geändert.
export function zieheUm(stand) {
  if (!stand || typeof stand !== 'object') return stand;
  if (stand.version === 1 || stand.version == null) {
    for (const e of Object.values(stand.stand ?? {})) {
      for (const antworten of Object.values(e.perspektiven ?? {})) {
        for (const a of antworten) a.g ??= ALT;
      }
      e.gelungen = [...gelungenIn({ stand: { x: e } }, 'x')];
    }
    stand.version = 2;
  }
  stand.sitzungen ??= [];
  stand.stand ??= {};
  if (stand.tag === undefined) stand.tag = null;
  stand.welt ??= neueWelt();
  return stand;
}

// Das Gewand von Antworten, die ohne Gewand gegeben wurden (alter Prototyp, D3).
export const ALT = 'alt';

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

// Für „sicher“ zählt eine richtige Antwort nur, wenn sie im Zeitrahmen kam (l: langsam, js/schaetzung.js).
const zaehlt = (a) => a.r && !a.l;

function genugRichtige(inhalt, e, id, perspektive) {
  const antworten = e?.perspektiven[perspektive] ?? [];
  const { von, braucht } = schwelle(inhalt, id, perspektive);
  return antworten.slice(-von).filter(zaehlt).length >= braucht;
}

function sitzungenMitRichtigen(e, perspektive) {
  return new Set((e?.perspektiven[perspektive] ?? []).filter(zaehlt).map((a) => a.s));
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

// ---------- Gewänder (welt.md: „Sicher heißt: in zwei Gewändern“, D3)

// Die Gewänder, in denen dieser Lernschritt mindestens einmal richtig beantwortet wurde.
export function gelungenIn(stand, key) {
  const e = stand.stand[key];
  const menge = new Set(e?.gelungen ?? []);
  for (const antworten of Object.values(e?.perspektiven ?? {})) {
    for (const a of antworten) if (a.r) menge.add(a.g ?? ALT);
  }
  return menge;
}

// Aus wie vielen Gewändern die richtigen Antworten kommen müssen: zwei, aber nie mehr, als gebaut sind.
// gebaut ist die Menge der gebauten Gewänder (etwa new Set(['P1', 'kekse'])). Ohne Angabe gilt eins,
// damit der alte Prototyp und alte Aufrufe unverändert bleiben. Gezählt werden die Gewänder, in denen
// der Lernschritt (key, etwa 'Z5@3') von selbst kommt (inhalt.gewaenderJe; nachgetragen in Paket 0d:
// ein Gewand, das nur eine Folgefrage oder einen anderen Zahlenraum hat, kann das Kind nicht erreichen).
export function gewaenderNoetig(inhalt, key, gebaut) {
  if (!gebaut) return 1;
  const quelle = inhalt.gewaenderJe ? inhalt.gewaenderJe[key] : inhalt.gewaender?.[teile(key).id];
  const vorhanden = [...(quelle ?? [])].filter((g) => gebaut.has(g)).length;
  return Math.max(1, Math.min(2, vorhanden));
}

// Wie oft das Kind einen Fehler nach der Folge selbst bemerkt hat (für den Elternbereich).
export function merktSelbst(stand, key) {
  const e = stand.stand[key];
  return Object.values(e?.perspektiven ?? {}).flat().filter((a) => a.a === 'k').length;
}

// Gemeistert (E10, E11, E25), dazu in genug Gewändern (D3).
export function erfuelltMeisterung(inhalt, stand, key, gebaut) {
  const { id } = teile(key);
  if (gelungenIn(stand, key).size < gewaenderNoetig(inhalt, key, gebaut)) return false;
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
//   gewand  das Gewand des Vorhabens (D2); ohne Angabe 'alt'
//   art     'k' selbst korrigiert, 'h' falsch und danach mit Hilfe, sonst nichts (D5).
//           Der erste Versuch zählt immer; art beschreibt nur, wie es danach weiterging.
//   gebaut  Menge der gebauten Gewänder für die Regel „zwei Gewänder“ (D3)
// Ohne gewand (alter Prototyp) bleibt das Feld weg; eine Antwort ohne g zählt überall als Gewand 'alt'.
// So bleiben die gespeicherten Antworten des alten Prototyps genau wie bisher.
//   langsam richtig, aber erst nach dem ganzen Zeitrahmen (js/schaetzung.js): zählt nicht für „sicher“
export function werte(inhalt, stand, { key, perspektive, richtig, sitzung, jetzt, mitHilfe = false, probe = false, gewand, art, gebaut, langsam = false }) {
  // Hat die Eule den ersten Schritt vorgemacht, zählt die Antwort nicht (Konzept 12).
  if (mitHilfe) return { gewertet: false, ereignis: null };
  const e = eintrag(stand, key);
  const antwort = { r: richtig ? 1 : 0, s: sitzung };
  if (gewand) antwort.g = gewand;
  if (art && !richtig) antwort.a = art;
  if (richtig && langsam) antwort.l = 1;
  // Die Gewänder mit Gelingen merkt sich der Eintrag eigens, weil von jeder Perspektive nur die
  // letzten Antworten bleiben.
  if (richtig && !(e.gelungen ??= []).includes(gewand ?? ALT)) e.gelungen.push(gewand ?? ALT);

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
    // Selbst korrigiert (D6): Wer den Fehler an der Folge selbst bemerkt, kann es. Die Fähigkeit
    // bleibt gemeistert und wackelt nicht; sie kommt am nächsten Tag in einem anderen Gewand wieder.
    if (art === 'k' && !e.angenommen) {
      e.wiederholung = { ...(e.wiederholung ?? { stufe: 0 }), faellig: jetzt + TAG };
      merke(e, perspektive, antwort);
      return { gewertet: true, ereignis: 'selbst' };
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
  if (erfuelltMeisterung(inhalt, stand, key, gebaut)) {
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

// Das Datum am Ort des Geräts, etwa "2026-11-30". In der neuen Welt ist es die Sitzung (D4).
export function tagVon(ms) {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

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

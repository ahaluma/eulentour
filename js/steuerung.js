// Die Steuerung (docs/steuerung.md): wählt nach dem neuen Datenmodell (inhalt/modell/) Station, Vorhaben,
// Setup, Frage und Formulierung. Grundlage sind das Profil (Alter), die Ankerprobe und der Wissensstand
// (die letzten Antworten je Fähigkeit), dazu das, was die Welt sich merkt. Rein: bekommt alles hereingereicht, schreibt nichts, Zufall kommt von außen.
//
// Fünf Schritte, jeder für sich einfach:
//   1. koennen       was das Kind schon kann: aus dem Alter, korrigiert durch Ankerprobe und Wissensstand
//   2. ziele         was als Nächstes dran ist: Angefangenes zuerst, dann offene Fähigkeiten nah am Alter,
//                    dazu eine offene Ankerfrage
//   3. waehleVorhaben  das Vorhaben (und damit die Station), in dem die meisten Ziele vorkommen
//   4. waehleSetup   Stellschrauben so, dass die Ziele im Zustandsbaum wirklich gefragt werden können
//   5. waehleFrage   in einer Situation die Frage an das Kind, und wie sie für sein Alter klingt
//
// Das Kind ist überall dasselbe kleine Objekt: { alter, anker, wissen }, dazu der freiwillige Starthinweis zaehltBis.
import { modell, formulierungen, alleVorstufen } from '../inhalt/modell/index.js';
import { begriffeIn } from '../inhalt/modell/begriffe.js';
import zustandsmodelle from '../inhalt/modell/zustaende/index.js';
import { baum } from './zustandsbaum.js';
import { neueProbe, fertig, naechsteStufe, merkeAntwort } from './ankerprobe.js';
import { sprachgruppe } from './sprachgruppe.js';

// Was so viele Jahre unter dem Alter liegt, gilt ohne Probe als gekonnt (wie js/einstufung.js, docs/entscheidungen.md A18).
export const ALTER_ABSTAND = 2;
// Ziele liegen höchstens so viele Jahre über dem Alter (gibt es keine, gelten alle offenen).
export const ZIEL_VORAUS = 1;
// So viele Ziele zählen bei der Wahl des Vorhabens, das erste am meisten.
export const ZIELE = 5;
// So viel zählt eine offene Ankerfrage bei der Wahl des Vorhabens.
export const ANKER_GEWICHT = 10;
// Zahlenräume, von klein nach groß. Ein Wert gehört zum kleinsten Raum, in den er passt.
export const RAEUME = [3, 5, 10, 20];
// So lange hält das Gedächtnis eine Stellschraube (inhalt/modell/gedaechtnis.js, Eintrag „stellschrauben“).
export const HALTEN_TAGE = 7;
const TAG = 24 * 60 * 60 * 1000;

// Der Wissensstand: je Fähigkeit die letzten Antworten, mehr nicht.
//   wissen[faehigkeit] = [{ r: 1|0, p: 'Er', tag: '2026-12-04' }, …]   höchstens MERKEN, die neueste zuletzt
export const MERKEN = 8;
// Sicher: von den letzten vier Antworten mindestens drei richtig, an mindestens zwei Tagen (wie A11).
export const SICHER = { aus: 4, richtig: 3, tage: 2 };
// Wackelt: die letzten zwei Antworten falsch. Dann gilt die Fähigkeit nicht mehr als gekonnt.
export const WACKELT = 2;

const zm = Object.fromEntries(zustandsmodelle.map((z) => [z.vorhaben, z]));
const RANG = { Ma: 0, Er: 0, Vo: 1, Pr: 1, An: 2 };
const zieh = (liste, zufall) => liste[Math.floor(zufall() * liste.length)];

// ---------- 1. Was das Kind kann

// Alle Fähigkeiten, die eine Fähigkeit als Vorstufe brauchen, auch über mehrere Stufen.
export function alleAbhaengigen(m, id) {
  return new Set(abhaengigeVon(m, id));
}

// Zwischenspeicher je Modell: Vorstufen und Abhängige ändern sich nicht, solange das Modell dasselbe ist. Die
// Steuerung fragt sie bei jeder Wahl viele Male ab (die Simulation sonst minutenlang). Nur lesen, nie ändern.
const speicher = new WeakMap();
function gemerkt(m, art, id, rechne) {
  if (!speicher.has(m)) speicher.set(m, { vor: new Map(), ab: new Map() });
  const s = speicher.get(m)[art];
  if (!s.has(id)) s.set(id, rechne());
  return s.get(id);
}
const vorstufenVon = (m, id) => gemerkt(m, 'vor', id, () => alleVorstufen(m, id));
const abhaengigeVon = (m, id) => gemerkt(m, 'ab', id, () => sucheAbhaengige(m, id));

function sucheAbhaengige(m, id) {
  const raus = new Set();
  const offen = [id];
  while (offen.length) {
    const x = offen.pop();
    for (const f of m.faehigkeiten) if (f.vorstufen.includes(x) && !raus.has(f.id)) { raus.add(f.id); offen.push(f.id); }
  }
  return raus;
}

// Der Stand aller Ankerleitern; fehlt eine, beginnt sie neu. Die Leitern teilen sich Stufen (Zählen bis 20) und
// bauen aufeinander auf (wer bis 10 zählt, sagt die Zahlwortreihe bis 10). Darum gilt, was eine Leiter weiß,
// auch für die andere: Gekonnt ist eine Stufe, wenn eine gekonnte Stufe sie voraussetzt; nicht gekonnt, wenn sie
// eine nicht gekonnte Stufe voraussetzt.
export function ankerStand(m, anker = {}) {
  const roh = Object.fromEntries(m.anker.map((l) => [l.id, anker[l.id] ?? neueProbe(l)]));
  const ja = new Set(), nein = new Set();
  for (const l of m.anker) {
    for (const s of l.stufen.slice(0, roh[l.id].unten + 1)) { ja.add(s); for (const v of vorstufenVon(m, s)) ja.add(v); }
    for (const s of l.stufen.slice(roh[l.id].oben)) { nein.add(s); for (const a of abhaengigeVon(m, s)) nein.add(a); }
  }
  return Object.fromEntries(m.anker.map((l) => {
    let { unten, oben } = roh[l.id];
    l.stufen.forEach((s, i) => { if (ja.has(s) && i > unten && i < oben) unten = i; });
    l.stufen.forEach((s, i) => { if (nein.has(s) && i < oben && i > unten) oben = i; });
    return [l.id, { unten, oben }];
  }));
}

// Die Stufe, die als Nächstes gefragt wird: von den noch offenen Stufen die, die dem Alter am nächsten liegt.
// Die Altersstufe ist die schwerste, die das Alter erwarten lässt (sonst die leichteste). So beginnt die Probe
// beim Alter und geht dann eine Stufe hoch oder runter, statt einem Dreijährigen gleich Zählen bis 20 zu geben.
// Ohne Alter fragt sie wie js/ankerprobe.js die Mitte. Bei vier Stufen sind es höchstens vier Fragen (Start unten), aus der Mitte drei.
// zaehltBis ist der Starthinweis der Eltern („zählt sicher bis 10“, profil.zaehltBis). Er ersetzt nur den Anfang:
// Die Probe beginnt bei der schwersten Stufe in diesem Zahlenraum statt beim Alter. Gekonnt ist damit noch nichts;
// die erste Antwort entscheidet, und danach geht es wie sonst eine Stufe hoch oder runter. Eine Wahl der Eltern als
// feste Grenze wäre stärker als alles, was das Kind zeigt, und läge oft daneben (A59 in docs/entscheidungen.md).
export function ankerStufe(m, l, probe, alter = null, zaehltBis = null) {
  if (fertig(probe)) return null;
  const raum = (s) => m.faehigkeit[s].zahlenraum ?? RAEUME.at(-1);
  let passt;
  if (RAEUME.includes(zaehltBis)) passt = l.stufen.reduce((i, s, j) => (raum(s) <= zaehltBis ? j : i), 0);
  else if (typeof alter === 'number') passt = l.stufen.reduce((i, s, j) => (m.faehigkeit[s].alter <= alter ? j : i), 0);
  else return naechsteStufe(l, probe);
  return l.stufen[Math.min(Math.max(passt, probe.unten + 1), probe.oben - 1)];
}

// Ob die Eule die Zählgrenze schon selbst gefunden hat. Dann ändert der Starthinweis der Eltern nichts mehr.
export const zaehlenGeprueft = (m, anker = {}) => fertig(ankerStand(m, anker).zaehlen);

// Wie es um eine Fähigkeit steht: 'neu' (keine Antwort), 'sicher', 'wackelt' oder 'uebt'.
export function wieSteht(wissen = {}, faehigkeit) {
  const a = wissen[faehigkeit] ?? [];
  if (!a.length) return 'neu';
  const letzte = a.slice(-SICHER.aus);
  const tage = new Set(letzte.filter((x) => x.r).map((x) => x.tag));
  if (letzte.filter((x) => x.r).length >= SICHER.richtig && tage.size >= SICHER.tage) return 'sicher';
  if (a.length >= WACKELT && a.slice(-WACKELT).every((x) => !x.r)) return 'wackelt';
  return 'uebt';
}

// Trägt eine Antwort in den Wissensstand ein (jede gewertete Frage, auch Ankerfragen). Gibt einen neuen Stand zurück.
export function merkeWissen(m, wissen, frageId, richtig, tag) {
  const q = m.frage[frageId];
  const alt = wissen[q.faehigkeit] ?? [];
  return { ...wissen, [q.faehigkeit]: [...alt, { r: richtig ? 1 : 0, p: q.perspektive, tag }].slice(-MERKEN) };
}

// Welche Frage des neuen Modells eine Antwort im laufenden Spiel war. Die Stationen melden noch den bisherigen
// Lernschritt (key 'Z8@5') und die Perspektive. Daraus folgt die Fähigkeit (über frueher) und damit die Frage.
// Wo der bisherige Lernschritt geteilt wurde (mehr, weniger, gleich viele), entscheiden die Begriffe im gesagten
// Satz. Nennt der Satz keinen („Wer hat die meisten?“, „Stimmt das?“), gilt „mehr“, die Grundform.
// null, wenn es die Frage im Modell nicht gibt.
export function frageAusFrueher(m, { key, perspektive, text = '' }) {
  const passend = (m.ausFrueher[key] ?? []).map((f) => `${f}·${perspektive}`).filter((q) => m.frage[q]);
  if (passend.length <= 1) return passend[0] ?? null;
  const gesagt = new Set(begriffeIn(m.begriffe, text));
  const treffer = passend.filter((q) => m.frage[q].begriffe.length && m.frage[q].begriffe.every((b) => gesagt.has(b)));
  if (treffer.length === 1) return treffer[0];
  return passend.find((q) => m.frage[q].faehigkeit.includes('-mehr')) ?? passend[0];
}

// Das Kind, wie die Steuerung es sieht, aus dem Lernstand des Spiels.
export const kindVon = (stand) => ({
  alter: stand?.profil?.alter ?? null, anker: stand?.anker ?? {}, wissen: stand?.wissen ?? {}, zaehltBis: stand?.profil?.zaehltBis ?? null,
});

// Wie die Steuerung einen bisherigen Lernschritt (key 'Z8@5', 'M3') sieht, für Stationen, die noch mit ihm
// rechnen: 'offen', wenn eine seiner Fähigkeiten offen ist; 'gekonnt', wenn das Kind eine davon kann;
// sonst null (noch nicht dran). Nur was offen oder gekonnt ist, wird gewertet.
export function lernschritt(stand, key, m = modell) {
  const ids = m.ausFrueher[key] ?? [];
  if (!ids.length) return null;
  const kann = koennen(m, kindVon(stand));
  if (ids.some((id) => !kann.has(id) && m.faehigkeit[id].vorstufen.every((v) => kann.has(v)))) return 'offen';
  return ids.some((id) => kann.has(id)) ? 'gekonnt' : null;
}

// Trägt eine gewertete Antwort des laufenden Spiels in Wissensstand und Ankerprobe des Lernstands ein
// (stand.wissen, stand.anker). Gibt die Frage zurück, oder null, wenn es sie im Modell nicht gibt.
//   frage  die Frage des Modells, wenn die Steuerung sie selbst gewählt hat (Schritt mit modellFrage); sie gilt,
//          wenn Lernschritt und Perspektive passen. Sonst wird sie aus key, Perspektive und Satz bestimmt.
export function merkeImStand(m, stand, { frage = null, key, perspektive, richtig, text, tag }) {
  const passt = frage && m.frage[frage]?.perspektive === perspektive && m.faehigkeit[m.frage[frage].faehigkeit].frueher === key;
  const q = passt ? frage : frageAusFrueher(m, { key, perspektive, text });
  if (!q) return null;
  stand.wissen = merkeWissen(m, stand.wissen ?? {}, q, richtig, tag);
  stand.anker = merkeAnker(m, stand.anker ?? {}, q, richtig);
  return q;
}

// Was das Kind kann (Set von Fähigkeits-IDs). Drei Quellen, jede spätere ist stärker als die frühere:
//   1. Alter: Kern, der mindestens ALTER_ABSTAND Jahre darunter liegt, wenn auch seine Vorstufen es tun.
//   2. Ankerprobe: Gekonnte Stufen und ihre Vorstufen kommen dazu; nicht gekonnte und alles darauf fallen weg.
//   3. Wissensstand: Sicheres und seine Vorstufen kommen dazu; was wackelt, und alles darauf, fällt weg.
// Das Ergebnis wird je Modell, Ankerprobe und Wissensstand gemerkt: merkeImStand ersetzt beide Objekte bei jeder
// Antwort, statt sie zu ändern, darum bleibt dasselbe Objekt derselbe Stand. Zurück kommt eine eigene Kopie.
const koennenSpeicher = new WeakMap();
export function koennen(m, { alter = null, anker = {}, wissen = {} } = {}) {
  let je = koennenSpeicher.get(m);
  if (!je) koennenSpeicher.set(m, (je = new WeakMap()));
  let jeAnker = je.get(anker);
  if (!jeAnker) je.set(anker, (jeAnker = new WeakMap()));
  let jeWissen = jeAnker.get(wissen);
  if (!jeWissen) jeAnker.set(wissen, (jeWissen = new Map()));
  if (!jeWissen.has(alter)) jeWissen.set(alter, rechneKoennen(m, { alter, anker, wissen }));
  return new Set(jeWissen.get(alter));
}

function rechneKoennen(m, { alter, anker, wissen }) {
  const ja = new Set();
  const dazu = (id) => { ja.add(id); for (const v of vorstufenVon(m, id)) ja.add(v); };
  const weg = (id) => { ja.delete(id); for (const a of abhaengigeVon(m, id)) ja.delete(a); };
  if (typeof alter === 'number') {
    for (const f of m.faehigkeiten) {
      if (f.kern && f.alter <= alter - ALTER_ABSTAND && f.vorstufen.every((v) => ja.has(v))) ja.add(f.id);
    }
  }
  const stand = ankerStand(m, anker);
  for (const l of m.anker) l.stufen.slice(0, stand[l.id].unten + 1).forEach(dazu);
  for (const l of m.anker) l.stufen.slice(stand[l.id].oben).forEach(weg);
  for (const f of Object.keys(wissen)) if (m.faehigkeit[f] && wieSteht(wissen, f) === 'sicher') dazu(f);
  for (const f of Object.keys(wissen)) if (m.faehigkeit[f] && wieSteht(wissen, f) === 'wackelt') weg(f);
  return ja;
}

// ---------- 2. Was als Nächstes dran ist

// Offen: noch nicht gekonnt, aber alle Vorstufen sind es.
export function offene(m, kann) {
  return m.faehigkeiten.filter((f) => !kann.has(f.id) && f.vorstufen.every((v) => kann.has(v)));
}

// Die Ziele: offene Fähigkeiten. Zuerst, was das Kind schon übt (angefangen, noch nicht sicher), damit es
// dranbleibt; dann Neues, das jüngste Alter zuerst, höchstens ZIEL_VORAUS Jahre über dem Alter des Kindes;
// zuletzt, was gerade wackelt. Das ruht so, bis Neues dran war (nachgetragen beim Umbau: sonst blieb ein
// langsames Kind wochenlang bei denselben wackelnden Fähigkeiten und bekam nie etwas Neues).
// Dazu die Ankerfragen: je Leiter, deren Grenze noch nicht feststeht, die Frage zur nächsten Stufe (ankerStufe).
export function ziele(m, { alter = null, anker = {}, wissen = {}, zaehltBis = null } = {}) {
  const kann = koennen(m, { alter, anker, wissen });
  const RANG_ZIEL = { uebt: 0, neu: 1, wackelt: 2 };
  const neu = (f) => (wieSteht(wissen, f.id) === 'neu' ? 1 : 0);
  const rang = (f) => RANG_ZIEL[wieSteht(wissen, f.id)] ?? 0;
  const alle = offene(m, kann).sort((a, b) => rang(a) - rang(b) || a.alter - b.alter || a.id.localeCompare(b.id));
  const nah = typeof alter === 'number' ? alle.filter((f) => !neu(f) || f.alter <= alter + ZIEL_VORAUS) : alle;
  const faehigkeiten = (nah.length ? nah : alle).map((f) => f.id);
  const stand = ankerStand(m, anker);
  const ankerfragen = m.anker.filter((l) => !fertig(stand[l.id])).map((l) => l.frage[ankerStufe(m, l, stand[l.id], alter, zaehltBis)]);
  return { kann, faehigkeiten, ankerfragen: [...new Set(ankerfragen)], wissen };
}

// Die Fragen zu einer Fähigkeit: zuerst Perspektiven, in denen das Kind noch keine richtige Antwort hat, dann die
// leichteren (Machen und Erkennen vor Vorhersagen und Prüfen, Anwenden zuletzt).
export function fragenZu(m, faehigkeit, wissen = {}) {
  const gelungen = new Set((wissen[faehigkeit] ?? []).filter((x) => x.r).map((x) => x.p));
  const wert = (q) => (gelungen.has(m.frage[q].perspektive) ? 10 : 0) + RANG[m.frage[q].perspektive];
  return (m.fragenJe[faehigkeit] ?? []).slice().sort((a, b) => wert(a) - wert(b));
}

// ---------- 3. Welches Vorhaben, welche Station

const fragenIn = (v) => new Set(v.ereignisse.flatMap((e) => e.fragen));

// Wert eines Vorhabens: Ankerfragen zählen viel, Ziele nach ihrem Rang (das erste ZIELE Punkte, dann weniger).
export function wertVorhaben(m, v, z) {
  const drin = fragenIn(v);
  let wert = z.ankerfragen.some((q) => drin.has(q)) ? ANKER_GEWICHT : 0;
  z.faehigkeiten.slice(0, ZIELE).forEach((f, i) => { if (fragenZu(m, f, z.wissen).some((q) => drin.has(q))) wert += ZIELE - i; });
  return wert;
}

// Wählt das Vorhaben. stationen: wohin es gehen kann (Standard: alle Orte). gedaechtnis.heute: heute schon
// besuchte Stationen; gedaechtnis.zuletzt: das zuletzt gespielte Vorhaben je Station. Beides meidet die Wahl,
// solange es anderes gibt. Bei gleichem Wert: die seltener besuchte Station, dann Zufall.
// Gibt die Vorhaben in der Reihenfolge der Wahl zurück, damit waehle auf das nächste ausweichen kann.
export function waehleVorhaben(m, z, { stationen = null, gedaechtnis = {}, zufall = Math.random } = {}) {
  const erlaubt = stationen ?? m.stationen.filter((s) => s.art === 'ort').map((s) => s.id);
  const heute = new Set(gedaechtnis.heute ?? []);
  const zuletzt = gedaechtnis.zuletzt ?? {};
  const besuche = gedaechtnis.besuche ?? {};
  let liste = m.vorhaben.filter((v) => v.station && erlaubt.includes(v.station) && zm[v.id]);
  const ohneHeute = liste.filter((v) => !heute.has(v.station));
  if (ohneHeute.length) liste = ohneHeute;
  const ohneLetztes = liste.filter((v) => zuletzt[v.station] !== v.id);
  if (ohneLetztes.length) liste = ohneLetztes;
  return liste
    .map((v) => ({ v, wert: wertVorhaben(m, v, z), besuche: besuche[v.station] ?? 0, los: zufall() }))
    .sort((a, b) => b.wert - a.wert || a.besuche - b.besuche || a.los - b.los)
    .map((x) => x.v);
}

// ---------- 4. Das Setup

export const raumVon = (n) => RAEUME.find((r) => n <= r) ?? 20;

// Der Zahlenraum, um den es gehen soll: der des ersten Ziels, das das Vorhaben fragt, sonst der größte Raum,
// in dem das Kind schon sicher zählt (Anzahl bestimmen), mindestens 3.
export function zielRaum(m, v, z) {
  const drin = fragenIn(v);
  for (const q of z.ankerfragen) if (drin.has(q)) return m.faehigkeit[m.frage[q].faehigkeit].zahlenraum ?? 20;
  for (const f of z.faehigkeiten) {
    if (!fragenZu(m, f, z.wissen).some((q) => drin.has(q))) continue;
    const r = m.faehigkeit[f].zahlenraum;
    if (r) return r;
    break;
  }
  return [...RAEUME].reverse().find((r) => z.kann.has(r === 20 ? 'Z21' : `Z6-${r}`)) ?? 3;
}

// Mögliche Werte einer Stellschraube mit lernstand: true für einen Zahlenraum: die Zahlen, die zu diesem Raum
// gehören (bis 5 heißt 4 oder 5), im Bereich der Station. Passt keine, der nächste Wert am Rand des Bereichs.
export function werteFuer(s, raum) {
  if (s.werte) return [s.werte.find((w) => typeof w === 'number' && w >= raum) ?? s.werte.at(-1)];
  const unten = RAEUME[RAEUME.indexOf(raum) - 1] ?? 0;
  const von = Math.max(s.von, unten + 1), bis = Math.min(s.bis, raum);
  if (von > bis) return [raum < s.von ? s.von : s.bis];
  const mitte = Math.round((von + bis) / 2);
  return [...new Set([bis, mitte, von])];
}

// Ein Wert, den das Gedächtnis noch hält: höchstens HALTEN_TAGE alt und im Bereich.
function gehalten(s, eintrag, jetzt) {
  if (!eintrag || jetzt - eintrag.zeit > HALTEN_TAGE * TAG) return undefined;
  const w = eintrag.wert;
  return (s.werte ? s.werte.includes(w) : w >= s.von && w <= s.bis) ? w : undefined;
}

// Fragen, die sich mit diesem Setup im Vorhaben stellen lassen (alle Wege des Zustandsbaums).
export function moeglicheFragen(m, v, werte) {
  const b = baum(m, zm[v.id], zm[v.id].start(werte));
  const raus = new Set();
  for (const n of b.knoten.values()) for (const q of n.fragen) raus.add(q);
  return raus;
}

// Stellt alle Stellschrauben der Station ein:
//   zahlenraum           der Zielraum (oder der nächste, den die Station hat)
//   lernstand: true      Werte im Zielraum; der Zustandsbaum entscheidet, welcher die meisten Ziele möglich macht
//   gedaechtnis: true    sonst der gehaltene Wert, wenn es einen gibt
//   gaeste               im Bereich von Station und Vorhaben
//   alle übrigen         Zufall im Bereich
// Gibt { werte, raum, moeglich } zurück; moeglich sind die Fragen, die sich damit stellen lassen.
export function waehleSetup(m, v, z, { gedaechtnis = {}, jetzt = 0, zufall = Math.random } = {}) {
  const station = m.station[v.station];
  const raum = zielRaum(m, v, z);
  const halten = gedaechtnis.stellschrauben ?? {};
  const fest = {}, frei = [];
  for (const s of station.setup.stellschrauben) {
    const alt = s.gedaechtnis ? gehalten(s, halten[`${station.id}.${s.id}`], jetzt) : undefined;
    if (s.id === 'zahlenraum') fest.zahlenraum = s.werte.find((w) => w >= raum) ?? s.werte.at(-1);
    else if (s.lernstand) frei.push({ s, werte: werteFuer(s, raum) });
    else if (alt !== undefined) fest[s.id] = alt;
    else if (s.id === 'gaeste') {
      const von = Math.max(s.von, v.gaeste?.[0] ?? s.von), bis = Math.min(s.bis, v.gaeste?.[1] ?? s.bis);
      fest.gaeste = von + Math.floor(zufall() * (bis - von + 1));
    } else fest[s.id] = s.werte ? zieh(s.werte, zufall) : s.von + Math.floor(zufall() * (s.bis - s.von + 1));
  }
  // Alle Schrauben mit lernstand gehen gemeinsam: erst der größte Wert im Raum, dann die Mitte, dann der kleinste.
  const ziel = new Set([...z.ankerfragen, ...z.faehigkeiten.flatMap((f) => fragenZu(m, f, z.wissen))]);
  let bestes = null;
  const n = Math.max(1, ...frei.map((x) => x.werte.length));
  for (let i = 0; i < n; i++) {
    const werte = { ...fest };
    for (const { s, werte: w } of frei) werte[s.id] = w[Math.min(i, w.length - 1)];
    const moeglich = moeglicheFragen(m, v, werte);
    const treffer = [...moeglich].filter((q) => ziel.has(q)).length;
    if (!bestes || treffer > bestes.treffer) bestes = { werte, raum: fest.zahlenraum ?? raum, moeglich, treffer };
  }
  return bestes;
}

// ---------- Alles zusammen: der Plan für den nächsten Besuch

// Der Plan: Station, Vorhaben, Setup und die Fragen, die das Kind bekommen soll (ankerfragen zuerst, dann ziele),
// soweit das Setup sie möglich macht. Ein Vorhaben, in dem keines der Ziele möglich ist, wird übersprungen.
//   kind        { alter, anker, wissen, zaehltBis }
//   gedaechtnis { heute, zuletzt, besuche, stellschrauben }
export function plane(m, kind = {}, { stationen = null, gedaechtnis = {}, jetzt = 0, zufall = Math.random } = {}) {
  const z = ziele(m, kind);
  const reihe = waehleVorhaben(m, z, { stationen, gedaechtnis, zufall });
  let erstes = null;
  for (const v of reihe) {
    const setup = waehleSetup(m, v, z, { gedaechtnis, jetzt, zufall });
    const plan = {
      station: v.station, vorhaben: v.id, setup: setup.werte, raum: setup.raum,
      ankerfragen: z.ankerfragen.filter((q) => setup.moeglich.has(q)),
      fragen: z.faehigkeiten.flatMap((f) => fragenZu(m, f, z.wissen)).filter((q) => setup.moeglich.has(q)),
      hoechstens: m.station[v.station].begrenzen.fragen,
      gruppe: sprachgruppe(kind.alter),
    };
    erstes ??= plan;
    if (plan.ankerfragen.length || plan.fragen.length) return plan;
  }
  return erstes;
}

// ---------- 5. Die Frage in einer Situation

// Welche Frage das Kind jetzt bekommt. situation: von js/zustandsbaum.js (fragen, die gerade gehen).
// gestellt: die Fragen, die das Kind bei diesem Besuch schon hatte. Es sind höchstens plan.hoechstens
// (Begrenzen), und keine kommt zweimal. Eine Ankerfrage geht vor, dann die Ziele in ihrer Reihenfolge.
// null: Diese Situation gehört der Eule und den Gästen.
export function waehleFrage(plan, situation, { gestellt = [] } = {}) {
  if (gestellt.length >= plan.hoechstens) return null;
  const geht = new Set(situation.fragen.filter((q) => !gestellt.includes(q)));
  return plan.ankerfragen.find((q) => geht.has(q)) ?? plan.fragen.find((q) => geht.has(q)) ?? null;
}

// Wie die Frage klingt: eine der gleich schweren Formulierungen der Altersgruppe (nicht die zuletzt gesagte),
// und wer fragt. Ein Gast fragt nur, wenn einer da ist. Beim Prüfen auch, wer behauptet.
//   zuletzt   die zuletzt gesagte Formulierung dieser Basis (Gedächtnis, Abwechslung)
export function formuliere(m, frageId, { gruppe = 'mittel', gast = false, zuletzt = null, zufall = Math.random } = {}) {
  const q = m.frage[frageId];
  const alle = formulierungen(q, gruppe);
  const andere = alle.filter((s) => s !== zuletzt);
  const wer = (liste) => (liste ? zieh(liste.filter((f) => f !== 'gast' || gast), zufall) : undefined);
  const raus = { frage: frageId, basis: q.basis, gruppe, satz: zieh(andere.length ? andere : alle, zufall), fragt: wer(q.fragt) };
  if (q.behauptet) raus.behauptet = wer(q.behauptet);
  return raus;
}

// Eine Antwort auf eine Ankerfrage rückt die Probe weiter. Antworten auf andere Fragen ändern sie nicht.
export function merkeAnker(m, anker, frageId, richtig) {
  const f = m.frage[frageId]?.faehigkeit;
  const stand = ankerStand(m, anker);
  for (const l of m.anker) if (l.frage[f] === frageId) stand[l.id] = merkeAntwort(l, stand[l.id], f, richtig);
  return stand;
}

// ---------- Gelegenheit am Weg

// Ob auf dem Weg eine beiläufige Ankerfrage passt (kind wie bei plane): eine Gelegenheit an diesem Weg, die eine offene Leiter prüft.
// Die Anzahl gehört zum Zahlenraum der Stufe (bei Zählen bis 20 elf bis zwanzig). null: nichts zu fragen.
export function waehleGelegenheit(m, weg, { alter = null, anker = {}, zaehltBis = null } = {}, { zufall = Math.random } = {}) {
  const stand = ankerStand(m, anker);
  for (const l of m.anker) {
    if (fertig(stand[l.id])) continue;
    const stufe = ankerStufe(m, l, stand[l.id], alter, zaehltBis);
    const raum = m.faehigkeit[stufe].zahlenraum ?? 20;
    const passend = m.gelegenheiten.filter((g) => g.wo.includes(weg) && g.anker.includes(l.id) && g.anzahl.bis >= raum);
    if (!passend.length) continue;
    const g = zieh(passend, zufall);
    const w = werteFuer(g.anzahl, raum);
    return { gelegenheit: g.id, anzahl: zieh(w, zufall), frage: l.frage[stufe], leiter: l.id, satz: g.satz };
  }
  return null;
}

// Was sich die Welt nach einem Besuch merkt: das Vorhaben je Station und die Stellschrauben mit gedaechtnis: true.
export function merkePlan(m, gedaechtnis, plan, jetzt) {
  const halten = { ...(gedaechtnis.stellschrauben ?? {}) };
  for (const s of m.station[plan.station].setup.stellschrauben) {
    if (s.gedaechtnis && plan.setup[s.id] !== undefined) halten[`${plan.station}.${s.id}`] = { wert: plan.setup[s.id], zeit: jetzt };
  }
  return {
    ...gedaechtnis,
    heute: [...(gedaechtnis.heute ?? []), plan.station],
    zuletzt: { ...(gedaechtnis.zuletzt ?? {}), [plan.station]: plan.vorhaben },
    besuche: { ...(gedaechtnis.besuche ?? {}), [plan.station]: (gedaechtnis.besuche?.[plan.station] ?? 0) + 1 },
    stellschrauben: halten,
  };
}

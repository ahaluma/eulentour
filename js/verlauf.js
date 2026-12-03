// Der Verlauf für den Lernbericht der Eltern: je Spieltag ein kleiner Eintrag mit der Schätzung je Bereich,
// dem Tempo, der Zahl der Aufgaben und der Spielzeit. So sehen Eltern, wie sich der Wissensstand entwickelt.
// Reine Rechenregeln ohne Bildschirm; der Verlauf liegt in stand.verlauf und bleibt auf dem Gerät.
import { alleSchluessel, istGemeistert, TAG } from './lernstand.js';
import { BEREICHE, EINGEORDNET_AB, hatSchaetzung } from './schaetzung.js';

export const VERLAUF_TAGE = 400;          // so viele Spieltage bleiben, ältere fallen weg
export const PAUSE_MS = 3 * 60 * 1000;    // eine längere Lücke zwischen zwei Antworten zählt nicht als Spielzeit
export const WOCHE = 7;

// Das Datum eines Zeitpunkts in der Zeit des Geräts, etwa "2026-12-03".
export function datumVon(jetzt) {
  const d = new Date(jetzt);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const runde = (x) => Math.round(x * 100) / 100;
const staerken = (stand) => Object.fromEntries(BEREICHE.map((b) => [b, runde(stand.schaetzung.bereiche[b].staerke)]));
const sichere = (inhalt, stand) => alleSchluessel(inhalt).filter((k) => istGemeistert(stand, k)).length;

// Vor der ersten Antwort: Der Stand am Anfang des Verlaufs, damit die Entwicklung einen Ausgangspunkt hat.
export function beginneVerlauf(inhalt, stand, jetzt) {
  if (!hatSchaetzung(stand) || stand.verlauf || !Number.isFinite(jetzt)) return stand.verlauf ?? null;
  stand.verlauf = { beginn: { d: datumVon(jetzt), s: staerken(stand), sicher: sichere(inhalt, stand), tempo: stand.schaetzung.tempo.ms }, tage: [], zuletzt: null };
  return stand.verlauf;
}

// Nach einer Antwort: den Eintrag des Tages fortschreiben.
//   richtig  beim ersten Versuch richtig
export function merkeVerlauf(inhalt, stand, { jetzt, richtig }) {
  if (!hatSchaetzung(stand) || !Number.isFinite(jetzt)) return null;
  const v = beginneVerlauf(inhalt, stand, jetzt);
  const d = datumVon(jetzt);
  let t = v.tage.at(-1);
  if (t?.d !== d) {
    t = { d, a: 0, r: 0, zeit: 0 };
    v.tage.push(t);
    if (v.tage.length > VERLAUF_TAGE) v.tage.splice(0, v.tage.length - VERLAUF_TAGE);
  }
  t.a += 1;
  if (richtig) t.r += 1;
  const luecke = v.zuletzt == null ? Infinity : jetzt - v.zuletzt;
  if (luecke > 0 && luecke <= PAUSE_MS && datumVon(v.zuletzt) === d) t.zeit += Math.round(luecke);
  v.zuletzt = jetzt;
  t.s = staerken(stand);
  t.n = Object.fromEntries(BEREICHE.map((b) => [b, Math.round(stand.schaetzung.bereiche[b].n)]));
  t.tempo = stand.schaetzung.tempo.ms;
  t.sicher = sichere(inhalt, stand);
  return t;
}

// ---------- Auswertung für den Bericht

function summe(tage) {
  const a = tage.reduce((x, t) => x + t.a, 0), r = tage.reduce((x, t) => x + t.r, 0);
  return { tage: tage.length, aufgaben: a, richtig: r, minuten: Math.round(tage.reduce((x, t) => x + t.zeit, 0) / 60000) };
}

// Die Zahlen des Berichts. jetzt bestimmt, welche Tage „diese Woche“ (die letzten sieben) und welche die
// Woche davor sind.
export function kennzahlen(inhalt, stand, jetzt = Date.now()) {
  const v = stand?.verlauf;
  const tage = v?.tage ?? [];
  const seit = datumVon(jetzt - (WOCHE - 1) * TAG), vorSeit = datumVon(jetzt - (2 * WOCHE - 1) * TAG);
  const woche = summe(tage.filter((t) => t.d >= seit));
  const vorwoche = summe(tage.filter((t) => t.d >= vorSeit && t.d < seit));
  const gesamt = summe(tage);
  const sch = stand?.schaetzung;
  const bereiche = BEREICHE.map((b) => {
    const e = sch?.bereiche?.[b];
    return {
      bereich: b,
      jetzt: e ? runde(e.staerke) : null,
      beginn: v?.beginn?.s?.[b] ?? null,
      eingeordnet: Boolean(e && e.n >= EINGEORDNET_AB),
      verlauf: tage.filter((t) => t.s?.[b] != null).map((t) => ({ d: t.d, s: t.s[b] })),
    };
  });
  const sicherJetzt = hatSchaetzung(stand) ? sichere(inhalt, stand) : 0;
  return {
    beginn: v?.beginn?.d ?? null,
    gesamt, woche, vorwoche,
    sicher: { jetzt: sicherJetzt, beginn: v?.beginn?.sicher ?? sicherJetzt },
    tempo: { jetzt: sch?.tempo?.ms ?? null, gemessen: (sch?.tempo?.proben?.length ?? 0) >= 5, beginn: v?.beginn?.tempo ?? null, verlauf: tage.filter((t) => t.tempo).map((t) => ({ d: t.d, ms: t.tempo })) },
    bereiche,
    tage,
  };
}

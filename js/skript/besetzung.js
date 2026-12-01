// Wer an einer Stelle dran ist (docs/neubau.md, Abschnitt 6). Rein: fasst kein DOM an.
import { brauchtVormachen } from '../lernstand.js';

export const BESETZUNG = ['eule', 'gast', 'vormachen', 'spieler', 'gastPrueft'];
export const GAST_FRAGEN = 0.35; // so oft fragt die Eule bei ihrem eigenen Schritt einen Gast
export const GAST_PRUEFT = 0.5; // so oft macht beim Prüfen ein Gast statt der Eule die Behauptung
export const GAST_IRRT = 1 / 3; // ein Gast antwortet in einem von drei Fällen unpassend
export const GAST_DENKT = [2000, 3400]; // Millisekunden
export const STILL_BIS_ZUSCHAUEN = 3; // so viele Stellen ohne Antwort hintereinander, dann schaut der Spieler zu

// Was der Ablauf über den Besuch mitschreibt und was die Besetzung davon liest. Es steht in lage.besuch.
export function neuerBesuch() {
  return {
    zuschauen: false, // der Rest des Besuchs läuft als Zuschauen
    vorgemacht: false, // höchstens einmal Vormachen je Besuch
    gefragt: [], // die Gäste, die in diesem Besuch schon gefragt wurden
    gastInLage: false, // in dieser Lage wurde schon ein Gast gefragt
    spielerInLage: false, // in dieser Lage war der Spieler schon dran
    ebenGefragt: false, // die Zeile davor war eine Stelle, an der jemand gefragt wurde
  };
}

const perspektiveVon = (rolle) => rolle?.frage?.split('·')[1] ?? null;

// stelle: die Zeile mit der Stelle. rolle: der Eintrag aus rollen.schritte zu diesem Schritt, oder nichts.
// lage: braucht lage.gaeste (wer da ist) und lage.besuch. Liefert einen der fünf Werte aus BESETZUNG.
export function besetzung(stelle, rolle, stand, lage, zufall) {
  const besuch = lage.besuch ?? neuerBesuch();
  const gastDa = Boolean(stelle.kannGast) && (lage.gaeste ?? []).length > 0 && !besuch.gastInLage && !besuch.ebenGefragt;
  // Eine freie Handlung gehört immer dem Spieler, solange er nicht nur zuschaut.
  if (stelle.frei) return besuch.zuschauen || besuch.ebenGefragt ? 'eule' : 'spieler';
  const spielerDran = rolle?.wer === 'kind' && !besuch.zuschauen && !besuch.spielerInLage && !besuch.ebenGefragt;
  if (!spielerDran) return gastDa && zufall() < GAST_FRAGEN ? 'gast' : 'eule';
  if (rolle.vormachen && stelle.vormachen && !besuch.vorgemacht && brauchtVormachen(stand, rolle.key)) return 'vormachen';
  if (perspektiveVon(rolle) === 'Pr' && gastDa && zufall() < GAST_PRUEFT) return 'gastPrueft';
  return 'spieler';
}

// Welcher Gast gefragt wird: nie derselbe zweimal in einem Besuch, solange ein anderer da ist.
export function waehleGast(lage, zufall) {
  const da = lage.gaeste ?? [];
  if (!da.length) return null;
  const gefragt = lage.besuch?.gefragt ?? [];
  const frisch = da.filter((g) => !gefragt.includes(g));
  const wahl = frisch.length ? frisch : da;
  return wahl[Math.min(wahl.length - 1, Math.floor(zufall() * wahl.length))];
}

// Was ein Gast antwortet: in einem von drei Fällen die unpassende Antwort der Frage, wenn es eine gibt.
// f: das Ergebnis von stelle.frage. Liefert { wahl, passt }.
export function gastAntwort(f, zufall) {
  const falsch = f.falsch ?? (f.antwortart === 'daumen' ? !f.richtig : f.antwortart === 'karten' ? f.karten.find((k) => k !== f.richtig) : undefined);
  if (falsch !== undefined && zufall() < GAST_IRRT) return { wahl: falsch, passt: false };
  return { wahl: f.richtig, passt: true };
}

// Wie lange ein Gast nachdenkt.
export const gastDenkt = (zufall) => Math.round(GAST_DENKT[0] + zufall() * (GAST_DENKT[1] - GAST_DENKT[0]));

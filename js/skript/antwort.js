// Was das Kind antippt, sagt seine Figur selbst, mit ihrer Stimme (docs/entscheidungen.md, N156): „Vier.“ „Ja.“
// „Auf meinem Teller liegen vier.“ Wer gefragt hat, reagiert erst danach und wiederholt die Antwort nicht:
// Er nickt, zeigt hin oder sagt etwas Neues dazu. Rein bis auf sagtAntwort, das nur die Bühne aufruft.
// Die Bilder für die Bildblase gibt die Station mit (bilder: { zahl(n), daumen(hoch) }), denn js/skript kennt
// die Bühne nicht.
import { SPIELER } from '../besetzung.js';
import { gross, zahl } from '../sprache.js';

const Z = (n) => gross(zahl(n) ?? String(n));

// Der Satz der Figur des Spielers zu einer Antwort: { schluessel, mit, bild } oder null, wenn sie schweigt.
//   antwort  { art: 'karten' | 'daumen' | 'tippen', sagt }
//   sagt     ein Schlüssel für den ganzen Satz mit {Z} und {n} für die gewählte Zahl; [Schlüssel, Schlüssel
//            für eins]; (wahl) => [Schlüssel, Werte] oder null; false: Die Station lässt die Figur selbst sprechen.
// Ohne sagt: bei Karten die Zahl, beim Daumen „Ja.“ oder „Nein.“, beim Tippen nichts. Die Bildblase zeigt
// dazu die Karte oder den Daumen, so wie bei einem Gast.
export function antwortSatz(antwort, wahl, bilder = {}) {
  if (wahl == null || antwort.sagt === false) return null;
  const istZahl = typeof wahl === 'number', mit = istZahl ? { Z: Z(wahl), n: wahl } : {};
  const bild = (antwort.art === 'karten' && istZahl ? bilder.zahl?.(wahl) : antwort.art === 'daumen' ? bilder.daumen?.(wahl === true) : '') ?? '';
  if (typeof antwort.sagt === 'function') {
    const r = antwort.sagt(wahl);
    return r ? { schluessel: r[0], mit: { ...mit, ...(r[1] ?? {}) }, bild } : null;
  }
  if (typeof antwort.sagt === 'string') return { schluessel: antwort.sagt, mit, bild };
  if (Array.isArray(antwort.sagt)) return { schluessel: antwort.sagt[wahl === 1 && antwort.sagt[1] ? 1 : 0], mit, bild };
  if (antwort.art === 'karten' && istZahl) return { schluessel: 'antwort.zahl', mit, bild };
  if (antwort.art === 'daumen') return { schluessel: wahl ? 'antwort.ja' : 'antwort.nein', mit, bild };
  return null;
}

// b: die Bühne, wie ein Skript sie sieht (gastSagt nimmt einen Schlüssel).
export async function sagtAntwort(b, antwort, wahl, bilder = {}) {
  const s = antwortSatz(antwort, wahl, bilder);
  if (s) await b.gastSagt(SPIELER, s.schluessel, s.bild, s.mit);
}

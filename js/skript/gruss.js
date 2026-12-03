// Begrüßen und Verabschieden: Jede Figur hat ihren eigenen Gruß aus einer anderen Gegend (Moin, Servus,
// Grüezi …). Die Sätze stehen in js/skript/saetze.js unter gruss.<tier> und tschuess.<tier>. Wer sich
// trifft oder trennt, grüßt von selbst, auch die Figur des Spielers. Diese Datei fasst kein DOM an.
import { tier } from '../besetzung.js';

// Der Schlüssel für den Gruß einer Figur. art: 'gruss' oder 'tschuess'.
export const grussVon = (figur, art = 'gruss') => `${art}.${tier(figur)}`;

// Mehrere grüßen nacheinander, jeder mit seinem Wort. sag: (Figur, Schlüssel) => Promise.
export async function gruessen(sag, wer, art = 'gruss') {
  for (const w of wer.filter(Boolean)) await sag(w, grussVon(w, art));
}

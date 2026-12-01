// Sprachausgabe: jede Figur mit ihrer Stimme aus js/stimmen.js, alle mit derselben Stimme des Geräts
// (docs/neubau.md, Abschnitt 9). Verbotene Laute kommen nie beim Lautsprecher an.
import { stimmeVon, waehleGeraetestimme } from '../stimmen.js';
import { VERBOTENE_LAUTE } from '../sprache.js';

const LAUT_VORN = new RegExp(`(^|[.!?…]\\s+)(?:${VERBOTENE_LAUTE.join('|')})(?![\\p{L}\\p{N}])[,!.?…]*\\s*(\\p{L})?`, 'giu');
const LAUT_MITTEN = new RegExp(`[,]?\\s*(?<![\\p{L}\\p{N}])(?:${VERBOTENE_LAUTE.join('|')})(?![\\p{L}\\p{N}]),?`, 'giu');

// Der Filter für Laute: nimmt sie aus dem Satz und schreibt das nächste Wort groß. Kein Satz im Spiel sollte
// einen enthalten (das prüfen die Tests); der Filter ist das Netz darunter.
export function bereinige(text) {
  return String(text)
    .replace(LAUT_VORN, (_, davor, buchstabe) => davor + (buchstabe ? buchstabe.toUpperCase() : ''))
    .replace(LAUT_MITTEN, '')
    .replace(/\s+([,.!?])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

// Was die Sprachausgabe bekommt: ohne Anführungszeichen und Auslassungspunkte.
export const fuerOhr = (text) => bereinige(text).replace(/[„“”"…]/g, '').replace(/\s{2,}/g, ' ').trim();

// So lange dauert ein Satz ungefähr. Ohne Ton wartet die Bühne so lange, damit man ihn lesen kann.
export const dauer = (text) => Math.max(800, text.length * 62 + 400);

export class Sprecher {
  // synth: window.speechSynthesis oder eine Attrappe. tempo: 1 oder 0.03 im schnellen Lauf.
  constructor({ synth = globalThis.speechSynthesis, Aeusserung = globalThis.SpeechSynthesisUtterance, stumm = false, tempo = 1 } = {}) {
    Object.assign(this, { synth, Aeusserung, stumm, tempo, an: true, stimme: undefined, protokoll: [] });
  }

  get hoerbar() {
    return Boolean(this.an && !this.stumm && this.tempo === 1 && this.synth && this.Aeusserung);
  }

  // Die eine Stimme des Geräts, einmal je Sitzung gewählt.
  geraetestimme() {
    if (this.stimme === undefined || this.stimme === null) this.stimme = waehleGeraetestimme(this.synth?.getVoices?.() ?? []);
    return this.stimme;
  }

  // Auf manchen Geräten spricht die Ausgabe erst nach einer Berührung: beim Start einmal leer anstoßen.
  wecke() {
    try {
      this.synth?.getVoices?.();
      if (this.hoerbar) this.synth.speak(new this.Aeusserung(''));
    } catch {
      // Keine Sprachausgabe: Das Spiel zeigt die Sätze trotzdem.
    }
  }

  schalte(an) {
    this.an = an;
    if (!an) this.schweige();
  }

  schweige() {
    try {
      this.synth?.cancel?.();
    } catch {
      // nichts zu beenden
    }
  }

  // Spricht den Satz mit der Stimme der Figur. Ohne Figur ist es ein Fehler. Endet, wenn der Satz zu Ende ist.
  sprich(figur, text) {
    const { pitch, rate } = stimmeVon(figur);
    const satz = fuerOhr(text);
    this.protokoll.push({ figur, text: satz, pitch, rate });
    if (this.protokoll.length > 200) this.protokoll.shift();
    const ms = dauer(satz);
    return new Promise((ok) => {
      if (!this.hoerbar) {
        setTimeout(ok, ms * this.tempo);
        return;
      }
      try {
        const u = new this.Aeusserung(satz);
        u.lang = 'de-DE';
        const stimme = this.geraetestimme();
        if (stimme) u.voice = stimme;
        u.pitch = pitch;
        u.rate = rate;
        let fertig = false;
        const ende = () => {
          if (!fertig) {
            fertig = true;
            ok();
          }
        };
        u.onend = ende;
        u.onerror = ende;
        setTimeout(ende, ms * 2.4);
        this.synth.cancel();
        this.synth.speak(u);
      } catch {
        setTimeout(ok, ms);
      }
    });
  }
}

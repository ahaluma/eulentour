// Die Eule spricht. Im Prototyp mit der Sprachausgabe des Geräts
// (docs/gestaltung.md, Abschnitt 8). Dazu die drei festen Töne.

export class Eule {
  // tempo: 1 ist normal; kleiner macht Pausen kürzer (nur für Tests).
  constructor({ untertitel = null, tempo = 1, stumm = false } = {}) {
    this.untertitel = untertitel;
    this.tempo = tempo;
    this.stumm = stumm || typeof speechSynthesis === 'undefined';
    this.zeigeText = false;
    this.audio = null;
  }

  stimme() {
    if (this.stumm) return null;
    const alle = speechSynthesis.getVoices();
    return alle.find((v) => v.lang === 'de-DE') ?? alle.find((v) => v.lang.startsWith('de')) ?? null;
  }

  warte(ms) {
    return new Promise((fertig) => setTimeout(fertig, ms * this.tempo));
  }

  // Spricht einen Satz und wartet, bis er zu Ende ist.
  sag(text) {
    this.schreibe(text);
    const dauer = 600 + text.length * 75;
    const stimme = this.stimme();
    if (!stimme) return this.warte(dauer);
    return new Promise((fertig) => {
      let erledigt = false;
      const ende = () => {
        if (erledigt) return;
        erledigt = true;
        fertig();
      };
      speechSynthesis.cancel();
      const a = new SpeechSynthesisUtterance(text.replace(/[„“]/g, ''));
      a.voice = stimme;
      a.lang = 'de-DE';
      a.rate = 0.85;
      a.onend = ende;
      a.onerror = ende;
      speechSynthesis.speak(a);
      // Manche Geräte melden das Ende nicht.
      setTimeout(ende, dauer * 2 + 2000);
    });
  }

  // Spricht, ohne zu warten (etwa beim Mitzählen).
  ruf(text) {
    this.sag(text);
  }

  schweig() {
    if (!this.stumm) speechSynthesis.cancel();
    this.schreibe('');
  }

  schreibe(text) {
    if (!this.untertitel) return;
    this.untertitel.textContent = text;
    this.untertitel.hidden = !text || !(this.zeigeText || !this.stimme());
  }

  // Töne: 'dran' (zwei aufsteigende), 'richtig' (weich, hell), 'tipp' (leises Klicken).
  ton(art) {
    try {
      this.audio ??= new (window.AudioContext ?? window.webkitAudioContext)();
      const noten = { dran: [[523, 0, 0.12], [784, 0.14, 0.16]], richtig: [[880, 0, 0.25]], tipp: [[330, 0, 0.04]] }[art];
      const t0 = this.audio.currentTime;
      for (const [hz, start, dauer] of noten) {
        const o = this.audio.createOscillator();
        const g = this.audio.createGain();
        o.type = 'sine';
        o.frequency.value = hz;
        g.gain.setValueAtTime(0.0001, t0 + start);
        g.gain.exponentialRampToValueAtTime(art === 'tipp' ? 0.08 : 0.2, t0 + start + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + start + dauer);
        o.connect(g).connect(this.audio.destination);
        o.start(t0 + start);
        o.stop(t0 + start + dauer + 0.02);
      }
    } catch {
      // Ohne Ton bleibt das Spiel bedienbar (UX 7).
    }
  }
}

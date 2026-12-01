// Die Eule spricht. Im Prototyp mit der Sprachausgabe des Geräts
// (docs/gestaltung.md, Abschnitt 8). Dazu die drei festen Töne.

export class Eule {
  // tempo: 1 ist normal; kleiner macht Pausen kürzer (nur für Tests).
  constructor({ untertitel = null, tempo = 1, stumm = false } = {}) {
    this.untertitel = untertitel;
    this.tempo = tempo;
    this.stumm = stumm || typeof speechSynthesis === 'undefined';
    this.zeigeText = false;
    this.ohneSprache = typeof speechSynthesis === 'undefined'; // dann zeigt das Spiel die Sätze als Text
    this.audio = null;
    this.bereit = false;
    this.laut = 1; // Lautstärke von 0 bis 1 (Elternbereich)
    this.ansage = null; // die Ansage, die gerade läuft: Solange zählt kein Tippen (UX 4)
    if (!this.stumm) {
      // Viele Handys laden die Stimmen erst nach und nach.
      speechSynthesis.getVoices();
      speechSynthesis.addEventListener?.('voiceschanged', () => speechSynthesis.getVoices());
    }
  }

  // Eine deutsche Stimme, wenn das Gerät schon eine nennt. Sonst wählt das Gerät
  // selbst eine zur Sprache „de-DE“.
  stimme() {
    if (this.stumm) return null;
    const alle = speechSynthesis.getVoices();
    return alle.find((v) => v.lang.replace('_', '-') === 'de-DE') ?? alle.find((v) => v.lang.startsWith('de')) ?? null;
  }

  // Handys erlauben Sprache und Ton erst nach einem Tipp. Beim ersten Tipp
  // schaltet das Spiel beides frei.
  wecke() {
    if (this.bereit) return;
    this.bereit = true;
    if (!this.stumm) {
      const leer = new SpeechSynthesisUtterance(' ');
      leer.volume = 0;
      leer.lang = 'de-DE';
      speechSynthesis.speak(leer);
    }
    try {
      this.audio ??= new (window.AudioContext ?? window.webkitAudioContext)();
      this.audio.resume?.();
    } catch {
      // Ohne Ton bleibt das Spiel bedienbar.
    }
  }

  warte(ms) {
    return new Promise((fertig) => setTimeout(fertig, ms * this.tempo));
  }

  // Spricht einen Satz und wartet, bis er zu Ende ist.
  // Eine Ansage (mehr als ein Wort) sperrt das Tippen, bis sie zu Ende ist. Ein einzelnes Wort
  // wie „eins“ beim Mitzählen sperrt nicht, sonst ginge beim Antippen jeder zweite Keks verloren.
  sag(text) {
    this.schreibe(text);
    const dauer = 600 + text.length * 75;
    const marke = /\S\s+\S/.test(text) ? {} : null;
    if (marke) this.ansage = marke;
    const frei = () => {
      if (marke && this.ansage === marke) this.ansage = null;
    };
    if (this.stumm) return this.warte(dauer).then(frei);
    const stimme = this.stimme();
    return new Promise((fertig) => {
      let erledigt = false;
      const ende = () => {
        if (erledigt) return;
        erledigt = true;
        frei();
        fertig();
      };
      // Nur abbrechen, wenn noch etwas läuft: Manche Handys verschlucken sonst den neuen Satz.
      if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel();
      const a = new SpeechSynthesisUtterance(text.replace(/[„“]/g, ''));
      if (stimme) a.voice = stimme;
      a.lang = 'de-DE';
      a.rate = 0.85;
      a.volume = this.laut;
      // Kommt keine Stimme in Gang, zeigt das Spiel den Satz als Text.
      let laeuft = false;
      a.onstart = () => {
        laeuft = true;
        this.ohneSprache = false;
      };
      setTimeout(() => {
        if (laeuft || erledigt) return;
        this.ohneSprache = true;
        this.schreibe(text);
      }, 1500);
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

  get spricht() {
    return this.ansage !== null;
  }

  schweig() {
    this.ansage = null;
    if (!this.stumm) speechSynthesis.cancel();
    this.schreibe('');
  }

  schreibe(text) {
    if (!this.untertitel) return;
    this.untertitel.textContent = text;
    this.untertitel.hidden = !text || !(this.zeigeText || this.ohneSprache);
  }

  // Töne: 'dran' (zwei aufsteigende), 'richtig' (weich, hell), 'tipp' (leises Klicken), 'biss' (ein Knuspern).
  ton(art) {
    try {
      this.audio ??= new (window.AudioContext ?? window.webkitAudioContext)();
      if (art === 'biss') return this.knusper();
      const noten = { dran: [[523, 0, 0.12], [784, 0.14, 0.16]], richtig: [[880, 0, 0.25]], tipp: [[330, 0, 0.04]] }[art];
      const t0 = this.audio.currentTime;
      for (const [hz, start, dauer] of noten) {
        const o = this.audio.createOscillator();
        const g = this.audio.createGain();
        o.type = 'sine';
        o.frequency.value = hz;
        g.gain.setValueAtTime(0.0001, t0 + start);
        g.gain.exponentialRampToValueAtTime((art === 'tipp' ? 0.08 : 0.2) * Math.max(this.laut, 0.05), t0 + start + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + start + dauer);
        o.connect(g).connect(this.audio.destination);
        o.start(t0 + start);
        o.stop(t0 + start + dauer + 0.02);
      }
    } catch {
      // Ohne Ton bleibt das Spiel bedienbar (UX 7).
    }
  }

  // Ein kurzes Rauschen durch einen Bandpass, in drei schnellen Stößen: klingt wie ein Biss in einen Keks.
  knusper() {
    const a = this.audio;
    const laenge = Math.floor(a.sampleRate * 0.16);
    const puffer = a.createBuffer(1, laenge, a.sampleRate);
    const d = puffer.getChannelData(0);
    for (let i = 0; i < laenge; i += 1) {
      const stoss = (i / laenge) * 3 % 1; // drei Stöße, jeder klingt schnell ab
      d[i] = (Math.random() * 2 - 1) * (1 - stoss) ** 3;
    }
    const q = a.createBufferSource();
    q.buffer = puffer;
    const f = a.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 2200;
    f.Q.value = 0.8;
    const g = a.createGain();
    g.gain.value = 0.25 * Math.max(this.laut, 0.05);
    q.connect(f).connect(g).connect(a.destination);
    q.start();
  }
}

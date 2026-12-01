// Zuhören, Stille und Hilfe (docs/ux-leitfaden.md 4 und 5). Herausgelöst aus js/spiel.js (Paket 1a), damit
// der alte Prototyp (Klasse Spiel) und der Ablauf der neuen Welt (js/ablauf.js) dasselbe nutzen.
// Wer Zuhoeren erweitert, bringt mit: s (die Bühne), eule, stand, sichere(), nurZeigen, raus.
import { Abbruch } from './buehne.js';

// Zeiten ohne Tippen (UX 5): wiederholen, helfen, Pause anbieten.
export const STILLE = { wiederholen: 6000, hilfe: 14000, frage: 34000, pause: 42000 };

// Wie man antwortet: Das sagt die Eule bei der ersten Frage jeder Antwortform (UX 12).
export const SO_ANTWORTEST_DU = {
  karten: 'Tipp auf das richtige Bild.',
  bilder: 'Tipp auf das Richtige.',
  seiten: 'Tipp auf die richtige Seite.',
  daumen: 'Daumen hoch: ja. Daumen runter: nein.',
};

// Einen zweiten Versuch gibt es bei drei Karten und bei Handlungen.
export const zweiterVersuch = (q) => q.form === 'A3' || q.form === 'H';

// Hat das Kind gehandelt und hält inne, erinnert die Eule an den Weiter-Knopf. Nur die ersten Male spricht sie dazu.
export const FERTIG_SATZ = 'Bist du fertig? Dann tipp auf den Pfeil.';
const FERTIG_SAGEN = 3;

// Die Art zu antworten, die eine Frage braucht. Handlungen macht die Eule mit jeder neuen Fähigkeit vor (E31).
export function antwortArt(q) {
  if (q.form === 'A3') return q.karten ? 'karten' : 'bilder';
  if (q.form === 'A2') return q.dinge || q.waehle ? 'bilder' : 'seiten';
  return q.form === 'JN' ? 'daumen' : null;
}

export class Zuhoeren {
  verlasse(grund) {
    this.raus = grund;
    this.eule.schweig();
    this.s.abbrechen();
  }

  // Wartet auf eine Antwort. weg: die Karte, die schon falsch gewählt war; hilfe: Bei einer
  // Handlung macht die Eule gleich den ersten Schritt vor.
  async hoereAntwort(q, { weg = null, hilfe = false } = {}) {
    const { s, eule: e } = this;
    s.dran(true);
    const stille = this.achteAufStille(q);
    // Tippt das Kind auf die Eule, sagt sie die Bitte noch einmal. Im Ablauf der neuen Welt gilt das zweite
    // Tippen als Bitte um Hilfe (zweiterRufHilft, js/ablauf.js); der alte Prototyp bleibt wie er war.
    let rufe = 0;
    s.beiEule = () => {
      rufe += 1;
      if (this.zweiterRufHilft && rufe >= 2) this.geholfen = true;
      e.ruf(q.kurz);
    };
    s.beiFertigBereit = () => {
      const gezeigt = (this.stand.profil.gezeigt ??= {});
      gezeigt.klingel = (gezeigt.klingel ?? 0) + 1;
      if (gezeigt.klingel <= FERTIG_SAGEN && !this.nurZeigen) e.ruf(FERTIG_SATZ);
    };
    if (hilfe && q.form === 'H') {
      setTimeout(() => {
        const kann = s.hilfe && (!s.hilfe.zeigt || [s.tipp].flat().some((i) => i != null));
        if (!s.wartend || s.reif || !kann) return;
        this.hilfeGegeben = null;
        this.hilf(q);
      }, 600);
    }
    let ok;
    this.wahl = null;
    try {
      if (q.form === 'A3') {
        this.wahl = await (q.waehle ? q.waehle(s, weg) : s.waehleKarte(q.karten, weg));
        ok = this.wahl === q.richtig;
      } else if (q.form === 'JN') ok = (await s.jaNein()) === q.richtig;
      else if (q.form === 'A2') ok = (await (q.waehle ? q.waehle(s) : q.dinge ? s.waehleDing() : s.waehlePlatz())) === q.richtig;
      else ok = await q.tu(s, e);
    } catch (fehler) {
      if (!(fehler instanceof Abbruch)) throw fehler;
      ok = null;
    }
    stille.aus();
    s.beiEule = () => {};
    s.beiFertigBereit = () => {};
    s.dran(false);
    return ok;
  }

  fuehreEin(q) {
    const art = antwortArt(q);
    const gezeigt = (this.stand.profil.gezeigt ??= {});
    if (!art || gezeigt[art] || this.nurZeigen) return;
    setTimeout(() => {
      if (!this.s.wartend || gezeigt[art]) return; // schon geantwortet: beim nächsten Mal
      gezeigt[art] = true;
      this.sichere();
      this.s.zeigeAntworten();
      this.eule.ruf(SO_ANTWORTEST_DU[art]);
    }, 300);
  }

  // Hilfe nach längerer Stille, einmal je Frage: Die Eule macht den ersten Schritt vor
  // (Handlung) oder nimmt eine falsche Karte weg (leichter fragen). Bei Ja/Nein und bei
  // zwei Seiten zeigt sie nur noch einmal, wo man tippt; das zählt nicht als Hilfe.
  async hilf(q) {
    const { s, eule: e } = this;
    if (s.wartend && s.reif) {
      // Das Kind hat gehandelt und wartet: Die Eule tippt für es auf Weiter. Die Antwort zählt normal.
      await e.sag('Ich tippe für dich auf den Pfeil.');
      if (s.wartend && s.reif) s.tippeWeiter();
      return;
    }
    if (!s.wartend || this.hilfeGegeben === q) {
      e.ruf(q.kurz);
      return;
    }
    this.hilfeGegeben = q;
    if (q.form === 'A3' && q.alle) {
      // Hier darf keine Karte fehlen; die Eule sagt, worauf man schaut.
      this.geholfen = true;
      e.ruf(`Zwei sind gleich. ${q.kurz}`);
    } else if (q.form === 'A3' && s.hilfe?.nimmWeg) {
      // drei Bilder auf der Bühne statt drei Karten
      this.geholfen = true;
      await s.hilfe.nimmWeg(q.richtig);
      e.ruf(`${s.hilfe?.satz ?? 'Eins davon ist es nicht.'} ${q.kurz}`);
    } else if (q.form === 'A3' && s.hilfe) {
      this.geholfen = true;
      await s.hilfe?.(q.richtig);
      e.ruf(`Eine Karte lege ich weg. ${q.kurz}`);
    } else if (q.form === 'H' && s.hilfe?.zeigt) {
      // freie Bilder: Die Eule zeigt, womit es weitergeht, wenn die Frage das weiß (Buehne.tipp)
      if ([s.tipp].flat().every((i) => i == null)) {
        e.ruf(q.kurz);
        return;
      }
      this.geholfen = true;
      e.ruf('Schau, hier geht es weiter.');
      await s.hilfe();
    } else if (q.form === 'H' && s.hilfe) {
      this.geholfen = true;
      e.ruf('Ich fange an. Mach du weiter.');
      await s.hilfe(q.soll?.(s));
    } else if (q.form === 'JN') {
      await s.hilfe?.();
      e.ruf(`${q.kurz} Daumen hoch: ja. Daumen runter: nein.`);
    } else {
      e.ruf(q.kurz);
    }
  }

  // Wenn nichts passiert (UX 5): wiederholen, dann helfen, dann nach einer Pause fragen
  // und zur Karte gehen. Jeder Tipp stellt die Uhren zurück, auch nach der Frage.
  achteAufStille(q) {
    let uhren = [];
    const stelle = () => {
      uhren.forEach(clearTimeout);
      uhren = [
        setTimeout(() => this.eule.ruf(this.s.reif ? FERTIG_SATZ : q.kurz), STILLE.wiederholen),
        setTimeout(() => this.hilf(q), STILLE.hilfe),
        setTimeout(() => this.eule.ruf('Machen wir eine Pause? Wir gehen zur Karte.'), STILLE.frage),
        setTimeout(() => this.verlasse('pause'), STILLE.pause),
      ];
    };
    stelle();
    this.s.beiTipp = stelle;
    return {
      aus: () => {
        uhren.forEach(clearTimeout);
        this.s.beiTipp = () => {};
      },
    };
  }
}

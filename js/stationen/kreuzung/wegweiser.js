// Die Kreuzung zwischen den Vorhaben (docs/neubau.md, Abschnitt 8): der Morgen ohne K1, die Wahl des Wegs,
// der Gang, die müde Eule und der Heimweg. Die Regeln des Tages stehen in js/tag.js; diese Klasse gibt ihnen
// das Bild und hat dafür dieselben Methoden wie js/wegweiser.js im alten Spiel.
import { SPIELER } from '../../lernstand.js';
import { satz, ALLGEMEIN, anDich } from '../../skript/saetze.js';
import RAETSEL from '../../skript/raetsel-saetze.js';
import { grussVon } from '../../skript/gruss.js';
import { neueRede, merkeRede, redner } from '../../skript/redeanteil.js';
import saetze from './saetze.js';
import { daumenBild } from '../../quer/dinge.js';
import { neueLage, baue, kommtAn, morgen, gehtLos, alleSchauen, schautAuf, gedaechtnis, werte } from './szenen.js';

// So lange wartet die Eule am Wegweiser auf eine Wahl, und so oft bittet sie noch einmal (zusammen 60 Sekunden).
export const WAHL_MS = 20000, WAHL_RUNDEN = 3;
const S = SPIELER;

export class Wegweiser {
  // tag: der Tag aus js/tag.js. morgen: Der Tag fängt gerade erst an.
  constructor({ buehne, stand, tag, zufall, morgen: frueh = false, inhalt = null, jetzt = () => Date.now() }) {
    Object.assign(this, { b: buehne, stand, tag, zufall, frueh, inhalt, jetzt, grau: [], steht: false, daheim: false, kr: neueLage(), rede: neueRede() });
    this.r = {
      b: buehne,
      // Wie im Besuch (js/skript/ablauf.js, N163): Eine Bitte an den Spieler trägt {du}. Den Namen sagt die
      // Eule nur, wenn sie zum zweiten Mal bittet, oder beim ersten Mal, wenn ein Gast dabeisteht.
      // Steht der Gast in der Reihe, sagt er manche Sätze der Eule (js/skript/redeanteil.js, N165).
      sagt: async (wer, schluessel, mit = {}, bild = '') => {
        if (wer === 'eule') wer = redner(this.rede, 'kreuzung', schluessel, this.kr.gast && this.kr.da.includes(this.kr.gast) ? [this.kr.gast] : []);
        const alle = { ...ALLGEMEIN, ...RAETSEL, ...saetze }, anSpieler = anDich(alle[schluessel]);
        const name = anSpieler && (schluessel === 'wahl.nochmal' || (Boolean(this.kr.gast) && !this.angesprochen)) ? stand.profil.name : null;
        if (anSpieler) this.angesprochen = true;
        const text = satz(schluessel, stand, zufall, alle, { name: stand.profil.name, mehrere: Boolean(this.kr.gast), ...werte(this.kr), ...mit, ...(name ? { du: name } : {}) });
        const marke = anSpieler ? { anSpieler } : undefined;
        await (wer === 'eule' ? buehne.sag(text, marke) : buehne.gastSagt(wer, text, bild, marke));
        if (wer !== S) merkeRede(this.rede, wer, text);
      },
    };
  }

  hell() {}

  // js/tag.js meldet: Jetzt ist die Kreuzung zu sehen. Aufgebaut wird sie erst, wenn dort etwas geschieht.
  zeigeKreuzung(s, { grau = [] } = {}) {
    this.grau = grau;
    this.steht = false;
  }

  // K1 hat die Kreuzung schon aufgebaut, und alle stehen da.
  uebernimm() {
    this.steht = true;
    this.frueh = false;
  }

  // Alle stehen vor dem Wegweiser. Am Morgen mit Begrüßung, später mit einem Satz zur Rückkehr.
  async bereit() {
    if (this.steht) return;
    const { r, kr } = this, frueh = this.frueh;
    kr.gast = this.tag.gaeste[0] ?? null;
    await baue(this.b, kr, this.grau, { morgen: frueh });
    await kommtAn(r, kr);
    if (frueh) await morgen(r, kr, gedaechtnis(this.stand), this.zufall, { inhalt: this.inhalt, stand: this.stand, datum: this.tag?.datum, jetzt: this.jetzt, zufall: this.zufall });
    else {
      await this.b.schaue('eule', 'schild:picknick');
      // Nur bei der ersten Rückkehr des Tages: Danach weiß jeder, wo er ist (N165).
      if (!this.zurueck) await r.sagt('eule', 'zurueck.1');
      this.zurueck = true;
      await schautAuf(r, kr);
    }
    this.steht = true;
    this.frueh = false;
  }

  // Der Satz am Morgen, wenn K1 nicht läuft: Die Begrüßung steht in saetze.js, der übergebene Text entfällt.
  sagMorgen() {
    return this.bereit();
  }

  // Der Spieler wählt: Die Schilder der möglichen Ziele haben den gelben Ring. Liefert den Platz, 'heim' für
  // das Haus oder null, wenn eine Minute lang nichts kommt.
  async kindWaehlt(s, e, { wege, heim = true }) {
    await this.bereit();
    const { b, r, kr } = this;
    const ziele = wege.filter((w) => w.gebaut || (heim && w.platz === 'zuhause')).map((w) => `schild:${w.platz}`);
    await b.fliegeZu('eule', 'an:wegweiser');
    for (let runde = 0; runde < WAHL_RUNDEN; runde += 1) {
      await b.schaue('eule', S);
      await r.sagt('eule', runde ? 'wahl.nochmal' : 'wahl.frage');
      await alleSchauen(r, kr, S, 'eule');
      let w = await b.tippe(ziele, { ms: WAHL_MS });
      // Daneben getippt oder eine Figur: Die Bitte bleibt stehen, die Schilder leuchten weiter.
      for (let i = 0; i < 4 && (w?.daneben || w?.figur); i += 1) w = await b.tippe(ziele, { ms: WAHL_MS });
      await b.raeumeAntworten();
      if (typeof w !== 'string') continue;
      const platz = w.split(':')[1];
      // Solange zu Hause nichts zu tun ist, heißt das Haus „heimgehen“. Sonst gehen alle hin.
      const heimgehen = platz === 'zuhause' && !wege.find((x) => x.platz === 'zuhause')?.gebaut;
      await this.zeigeZiel(platz, { kind: true, heimgehen });
      return heimgehen ? 'heim' : platz;
    }
    return null;
  }

  // kind: Der Spieler hat selbst gewählt. Dann sagt seine Figur, wohin es geht, und die Eule nickt. Das Zuhause
  // ist sein Haus: Dann lädt seine Figur ein, und die Eule nimmt an. Wählt die Eule, sagt sie es selbst.
  // heimgehen: Zu Hause wird nicht gespielt, der Tag endet.
  async zeigeZiel(platz, { kind = false, heimgehen = false } = {}) {
    const { b, r, kr } = this;
    await b.leuchte(`schild:${platz}`);
    await alleSchauen(r, kr, `schild:${platz}`);
    if (platz === 'zuhause' && kind && !heimgehen) {
      await alleSchauen(r, kr, S);
      await r.sagt(S, kr.da.length > 2 ? 'los.beiMirAlle' : 'los.beiMir');
      await r.sagt('eule', 'los.beiDir');
    } else if (kind) {
      await r.sagt(S, heimgehen ? 'los.heim' : `los.${platz}`);
      await b.geste('eule', 'nicken');
    } else await r.sagt('eule', heimgehen ? 'los.heim' : `los.${platz}`);
    await b.fliegeZu('eule', 'reihe:0');
    await schautAuf(r, kr);
  }

  // Die Eule wählt: Sie fliegt zum Wegweiser, schaut auf ein Schild und sagt ihren Wunsch. Bei zwei Wegen
  // fragt sie den Spieler, welchen er lieber mag.
  async euleWaehlt(s, e, { ziel, zweites = null }) {
    await this.bereit();
    const { b, r, kr } = this;
    await b.fliegeZu('eule', 'an:wegweiser');
    await b.schaue('eule', `schild:${ziel}`);
    await alleSchauen(r, kr, `schild:${ziel}`, 'eule');
    let wahl = ziel;
    if (zweites) {
      await b.schaue('eule', S);
      await r.sagt('eule', 'wunsch.zwei');
      const w = await b.tippe([`schild:${ziel}`, `schild:${zweites}`], { ms: WAHL_MS });
      await b.raeumeAntworten();
      if (typeof w === 'string') { wahl = w.split(':')[1]; await this.zeigeZiel(wahl, { kind: true }); return wahl; }
    } else {
      await r.sagt('eule', `wunsch.${ziel}`);
      await r.sagt('eule', 'wunsch.naechstes');
    }
    await this.zeigeZiel(wahl);
    return wahl;
  }

  // Alle gehen los. Zurück zur Kreuzung führt der Weg aus dem Bild der Station; hier ist dann nichts zu tun.
  async gehe(s, e, nach) {
    if (!this.steht || nach === 'kreuzung') return;
    await gehtLos(this.r, this.kr, nach);
    this.steht = false;
  }

  // Die Eule ist müde: Sie gähnt, und alle gehen nach Hause.
  async muede() {
    await this.bereit();
    const { b, r, kr } = this;
    await b.geste('eule', 'gaehnen');
    await alleSchauen(r, kr, 'eule');
    await r.sagt('eule', 'muede.1');
    await b.geste(S, 'nicken');
    await r.sagt(S, 'muede.2');
    await r.sagt('eule', 'muede.3');
    await this.abschied();
  }

  // Der Spieler hat das Haus gewählt.
  async heim() {
    if (this.daheim) return; // Der Abschied war schon zu Hause.
    await this.bereit();
    await this.r.sagt('eule', 'heim.1');
    await this.abschied();
  }

  // Der Gast verabschiedet sich und geht seinen Weg. Eule und Spieler bleiben noch stehen: Vielleicht lädt
  // die Eule gleich ins Baumhaus ein. Nach Hause gehen sie mit gehHeim.
  async abschied() {
    const { b, r, kr } = this, G = kr.gast && kr.da.includes(kr.gast) ? kr.gast : null;
    if (G) {
      await b.geste(G, 'winken');
      await r.sagt(G, 'heim.gast');
      await r.sagt(G, grussVon(G, 'tschuess'));
      await b.geste(S, 'winken');
      await r.sagt(S, grussVon(S, 'tschuess'));
      await r.sagt('eule', 'heim.gastEule');
      await b.geheZu(G, 'rechts');
      kr.da = kr.da.filter((x) => x !== G);
    }
    await b.schaue('eule', S);
    await r.sagt(S, grussVon(S, 'tschuess'));
    await r.sagt('eule', 'heim.2');
  }

  // Eule und Spieler gehen nach Hause. Zu Hause oder ohne Bild geschieht nichts.
  async gehHeim() {
    if (!this.steht || this.daheim) return;
    await gehtLos(this.r, this.kr, 'zuhause');
    this.steht = false;
  }

  // Eine Minute ohne Wahl: Die Eule ruht sich aus. Der Tag bleibt offen.
  async pause() {
    if (!this.steht) return;
    await this.r.sagt('eule', 'pause.1');
    await this.b.geste('eule', 'gaehnen');
  }

  // Die Eule lädt ins Baumhaus ein (docs/baumhaus-verlauf.md, Abschnitt 2). Liefert, ob der Spieler mitkommt.
  async einladen() {
    const { b, r } = this;
    await b.schaue('eule', S);
    await r.sagt('eule', 'bh.warte');
    await r.sagt('eule', 'bh.frage');
    const ja = await b.daumen({ ms: WAHL_MS });
    await b.raeumeAntworten();
    // Was das Kind antippt, sagt seine Figur (js/stationen/picknick/teile/fragen.js).
    if (typeof ja === 'boolean') await r.sagt(S, ja ? 'antwort.ja' : 'antwort.nein', {}, daumenBild(ja));
    await r.sagt('eule', ja === true ? 'bh.ja' : 'bh.nein');
    return ja === true;
  }
  // Zu Hause hat die Eule schon gefragt (js/stationen/zuhause/szene.js). daheim: Der Spieler bleibt.
  async bleiben() { return Boolean(this.daheim); }
}

// Ablauf im Ort: Einstufung, Auswahl der nächsten Frage, Ablauf einer Frage,
// Zeiten bei Stille, Ende der Sitzung (docs/ux-leitfaden.md 4 und 5, docs/bauplan.md 5 bis 7).
import { werte, merkeVorgemacht, istOffen, istGemeistert, schluessel, sitzungErlaubt, beginneSitzung, beendeSitzung } from './lernstand.js';
import { neueEinstufung } from './einstufung.js';
import { waehle } from './auswahl.js';
import { Abbruch } from './buehne.js';
import { ladeEin, tagVon } from './baumhaus.js';
import { ORTE, waehleGeschichte, erzaehle, rateGaeste, RATEN_AB } from './geschichte.js';
import { figur } from './bilder.js';

// Zeiten ohne Tippen (UX 5): wiederholen, helfen, Pause anbieten.
export const STILLE = { wiederholen: 6000, hilfe: 14000, frage: 34000, pause: 42000 };

// Welche Sitzung gilt jetzt? Eine offene läuft weiter, bis ihre Zeit um ist.
// Meldet null, solange die Pause nach der letzten Sitzung noch läuft.
// Ohne Zeitlimit (Schalter im Elternbereich) gibt es keine Pause, und das Spiel
// endet nicht von selbst. Nach jeder Sitzungslänge zählt eine neue Sitzung,
// damit Meistern (zwei Sitzungen) und Wiederholungen weiter greifen.
export function sitzungsLage(stand, jetzt, dauer, { zeitlimit = true } = {}) {
  const letzte = stand.sitzungen.at(-1);
  if (letzte && letzte.ende == null) {
    if (jetzt - letzte.start < dauer) return { id: letzte.id, endeUm: letzte.start + dauer, dauer, zeitlimit };
    letzte.ende = letzte.start + dauer;
  }
  if (zeitlimit && !sitzungErlaubt(stand, jetzt)) return null;
  return { id: beginneSitzung(stand, jetzt), endeUm: jetzt + dauer, dauer, zeitlimit };
}

// Ohne Zeitlimit: Die Sitzung ist um, die nächste beginnt sofort.
export function naechsteSitzung(stand, lage, jetzt) {
  beendeSitzung(stand, jetzt);
  lage.id = beginneSitzung(stand, jetzt);
  lage.endeUm = jetzt + lage.dauer;
}

// Beim ersten Besuch stellt die Eule den Ort mit einem Satz vor (UX 12).
// Am Ende einer Sitzung sagt sie, was heute schön war (UX 10).
export const ORT_SATZ = {
  picknick: ['Wir machen ein Picknick!', 'Das Picknick war schön!'],
  tisch: ['Wir decken den Tisch!', 'Schön gedeckt heute!'],
  spielplatz: ['Ab auf den Spielplatz!', 'Der Spielplatz war schön!'],
  wuerfelspiel: ['Wir würfeln!', 'Schön gewürfelt heute!'],
  perlen: ['Wir fädeln Perlen!', 'Schöne Ketten heute!'],
  bauecke: ['Wir bauen!', 'Schön gebaut heute!'],
  teich: ['Wir gehen zum Teich!', 'Schön war es am Teich!'],
};

// Der Anlass einer Runde (UX 10): ein Grund, warum hier etwas zu tun ist, und ein Abschluss, der ihn einlöst.
// Die Geschichte dazu entsteht an jedem Ort aus dessen Bausteinen (geschichte.js) und ist je Sitzung eine andere.

// Wie man antwortet: Das sagt die Eule bei der ersten Frage jeder Antwortform (UX 12).
export const SO_ANTWORTEST_DU = {
  karten: 'Tipp auf das richtige Bild.',
  bilder: 'Tipp auf das Richtige.',
  seiten: 'Tipp auf die richtige Seite.',
  daumen: 'Daumen hoch: ja. Daumen runter: nein.',
};

// Hat das Kind gehandelt und hält inne, erinnert die Eule an den Weiter-Knopf. Nur die ersten Male spricht sie dazu.
// Die Eule ohne den Satz „Das stimmt.“ oder „Das stimmt nicht.“: Den zeigt der Daumen auf dem Schild.

// Einen zweiten Versuch gibt es bei drei Karten und bei Handlungen.
export const zweiterVersuch = (q) => q.form === 'A3' || q.form === 'H';

export const FERTIG_SATZ = 'Bist du fertig? Dann tipp auf den Pfeil.';
const FERTIG_SAGEN = 3;

// Die Art zu antworten, die eine Frage braucht. Handlungen macht die Eule mit jeder neuen Fähigkeit vor (E31).
export function antwortArt(q) {
  if (q.form === 'A3') return q.karten ? 'karten' : 'bilder';
  if (q.form === 'A2') return q.dinge || q.waehle ? 'bilder' : 'seiten';
  return q.form === 'JN' ? 'daumen' : null;
}

// Der Ort mit nur den Fragen, die schon gebaut sind.
export function gebauterOrt(ort, kann) {
  return {
    ...ort,
    handlungen: ort.handlungen.map((h) => ({ ...h, fragen: h.fragen.filter((f) => kann.includes(f)) })).filter((h) => h.fragen.length),
  };
}

export class Spiel {
  constructor({ inhalt, ort, erzeuge, stand, lage, buehne, eule, kindBild, sichere, jetzt = () => Date.now(), zufall = Math.random }) {
    Object.assign(this, { inhalt, ort, erzeuge, stand, lage, eule, kindBild, sichere, jetzt, zufall });
    this.s = buehne;
    this.verlauf = [];
    this.handlung = null;
    this.raus = null;
    this.s.beiKarte = () => this.verlasse('karte');
  }

  verlasse(grund) {
    this.raus = grund;
    this.eule.schweig();
    this.s.abbrechen();
  }

  // Spielt, bis die Sitzung endet ('ende', oder 'baumhaus', wenn die Eule danach noch zum Spiel einlädt),
  // das Kind zur Karte geht ('karte')
  // oder lange nichts passiert ('pause').
  async spiele() {
    const { stand, inhalt } = this;
    if (!stand.profil.eingestuft) {
      await this.stufeEin();
      if (this.raus) return this.raus;
    }
    await this.stelleOrtVor();
    if (this.raus) return this.raus;
    while (!this.raus) {
      if (this.jetzt() >= this.lage.endeUm && this.lage.zeitlimit === false) {
        naechsteSitzung(stand, this.lage, this.jetzt());
        this.sichere();
      }
      if (this.jetzt() >= this.lage.endeUm) {
        beendeSitzung(stand, this.jetzt());
        this.sichere();
        this.s.leere();
        await this.schliesseAb();
        if (await this.ladeInsBaumhaus()) return 'baumhaus';
        await this.eule.sag(`${ORT_SATZ[this.ort.id]?.[1] ?? 'Das war schön heute!'} Ich bin müde. Bis bald!`);
        return 'ende';
      }
      const wahl = waehle(inhalt, stand, this.ort, { sitzung: this.lage.id, jetzt: this.jetzt(), verlauf: this.verlauf, handlung: this.handlung, zufall: this.zufall });
      if (!wahl) {
        // Hier gibt es gerade nichts Neues: freies Spiel mit Bekanntem, ohne Wertung (Konzept 23).
        await this.frage(this.freieFrage());
        continue;
      }
      this.handlung = wahl.handlung;
      const baue = () => this.erzeuge(`${wahl.faehigkeit}·${wahl.perspektive}`, { raum: wahl.raum, kind: this.kindBild, zufall: this.zufall });
      if (wahl.vormachen) {
        await this.macheVor(baue());
        if (this.raus) break;
        merkeVorgemacht(stand, wahl.key);
        this.sichere();
      }
      const ok = await this.frage(baue());
      if (ok === null) continue; // nicht geantwortet zählt nicht (Konzept 12)
      if (this.geholfen) continue; // mit Hilfe geantwortet zählt weder richtig noch falsch (Bauplan 6)
      werte(inhalt, stand, { key: wahl.key, perspektive: wahl.perspektive, richtig: ok, sitzung: this.lage.id, jetzt: this.jetzt(), probe: wahl.art === 'probe' });
      this.verlauf.push({ key: wahl.key, faehigkeit: wahl.faehigkeit, richtig: ok, art: wahl.art });
      this.sichere();
    }
    return this.raus;
  }

  // Nur zum Ansehen (Adresse mit ?alle): alle Fragen der Reihe nach, ohne Wertung.
  async zeigeAlle(filter = '') {
    this.nurZeigen = true;
    for (const name of this.ort.handlungen.flatMap((h) => h.fragen).filter((n) => n.startsWith(filter))) {
      const f = this.inhalt.faehigkeit[name.split('·')[0]];
      for (const raum of f.zahlenraeume.length ? f.zahlenraeume : [null]) {
        if (this.raus) return this.raus;
        await this.frage(this.erzeuge(name, { raum, kind: this.kindBild, zufall: this.zufall }));
      }
    }
    return 'karte';
  }

  freieFrage() {
    const moeglich = this.ort.handlungen.flatMap((h) => h.fragen).flatMap((name) => {
      const f = this.inhalt.faehigkeit[name.split('·')[0]];
      return (f.zahlenraeume.length ? f.zahlenraeume : [null])
        .filter((raum) => istOffen(this.inhalt, this.stand, schluessel(f.id, raum)) || istGemeistert(this.stand, schluessel(f.id, raum)))
        .map((raum) => ({ name, raum }));
    });
    const erste = this.ort.handlungen[0].fragen[0];
    const pick = moeglich[Math.floor(this.zufall() * moeglich.length)]
      ?? { name: erste, raum: this.inhalt.faehigkeit[erste.split('·')[0]].zahlenraeume[0] ?? null };
    return this.erzeuge(pick.name, { raum: pick.raum, kind: this.kindBild, zufall: this.zufall });
  }

  // Einstufung: „Gib der Eule n Kekse“ und „Wer hat mehr?“ (Bauplan 5).
  async stufeEin() {
    const einstufung = neueEinstufung(this.inhalt, this.stand);
    await this.stelleOrtVor();
    if (this.raus) return;
    await this.macheVor(this.erzeuge('Z5·Ma', { raum: 3, n: 2, kind: this.kindBild, zufall: this.zufall }));
    while (!einstufung.fertig && !this.raus) {
      const n = einstufung.naechste();
      const ok = await this.frage(this.erzeuge(n.frage, { raum: n.raum, n: n.n, kind: this.kindBild, zufall: this.zufall }), { zweiter: false });
      if (ok === null) return;
      einstufung.antwort(ok && !this.geholfen); // mit Hilfe gilt hier als noch nicht gekonnt
    }
    if (this.raus) return;
    this.stand.profil.eingestuft = true;
    this.sichere();
  }

  // Die Geschichte dieser Sitzung an diesem Ort: einmal gewählt, bleibt sie bis zum Ende der Sitzung.
  // Gast und Grund sind andere als in der Sitzung davor.
  geschichte() {
    const gezeigt = (this.stand.profil.gezeigt ??= {});
    const alle = (gezeigt.geschichten ??= {});
    const letzte = alle[this.ort.id];
    if (letzte?.sitzung === this.lage.id) return letzte;
    const neu = { sitzung: this.lage.id, ...waehleGeschichte({ ort: this.ort.id, figurId: this.s.figurWahl?.figurId, letzte, zufall: this.zufall ?? Math.random }) };
    alle[this.ort.id] = neu;
    this.sichere();
    return neu;
  }

  // Zu Beginn jeder Sitzung an einem Ort erzählt die Eule die Geschichte von heute, mit dem Gast im Bild.
  // Beim allerersten Besuch sagt sie davor, worum es hier geht (UX 12). Am Picknick essen danach alle
  // zusammen Kekse, und der Gast geht nach Hause. Dann fragt sie, ob das Kind Lust zu spielen hat.
  async stelleOrtVor() {
    const gezeigt = (this.stand.profil.gezeigt ??= {});
    const orte = (gezeigt.orte ??= {});
    if (this.nurZeigen || !ORTE[this.ort.id]) return;
    const g = this.geschichte();
    const t = erzaehle(g);
    this.s.setzeGast(g.gast, t.ding);
    const erstesMal = !orte[this.ort.id];
    if (orte[this.ort.id] === this.lage.id) return;
    orte[this.ort.id] = this.lage.id;
    this.sichere();
    const geraten = erstesMal ? false : await this.rate(g);
    if (this.raus) return;
    this.s.zeigeBesuch(true);
    await this.eule.sag(erstesMal ? `${ORT_SATZ[this.ort.id][0]} ${t.kurz}` : `${geraten ? 'Ja! ' : ''}${t.kurz}`);
    this.s.zeigeBesuch(false);
    if (this.raus) return;
    if (ORTE[this.ort.id].gleich) {
      await this.esseZusammen(t);
      if (this.raus) return;
    }
    await this.fragLust();
  }

  // Am Picknick beginnt die Geschichte mit dem Essen: Alle drei sitzen vor ihren Keksen und essen sie auf.
  // Danach geht der Gast nach Hause, und die Decke ist wieder frei zum Spielen.
  async esseZusammen(t) {
    const { s, eule: e } = this;
    s.zeigeAbschluss();
    await e.sag(t.ende);
    if (this.raus) return;
    await s.esseKekse();
    if (this.raus) return;
    await e.sag(t.tschuess);
    s.leere();
    s.zeigeMoebel();
  }

  // Zwischen Geschichte und erster Aufgabe: „Hast du Lust zu spielen?“ (Daumen hoch oder runter).
  // Daumen runter: Die Eule geht mit dem Kind zur Karte. Ohne Antwort geht es einfach weiter.
  async fragLust() {
    const { s, eule: e } = this;
    await e.sag('Hast du Lust zu spielen?');
    if (this.raus) return;
    const genug = setTimeout(() => s.wartend?.abbrechen(), STILLE.frage);
    let lust = null;
    try {
      lust = await s.jaNein();
    } catch (fehler) {
      if (!(fehler instanceof Abbruch)) throw fehler;
    }
    clearTimeout(genug);
    s.leere();
    if (this.raus) return;
    if (lust !== false) return void (lust && (await e.sag('Super!')));
    await e.sag('Schade. Dann bis bald!');
    this.verlasse('karte');
  }

  // Der Abschluss löst die Geschichte ein: Der Gast ist im Bild, und die Eule sagt den Schluss.
  // Wo der Abschluss schon am Anfang war (Picknick), bleibt er am Ende weg.
  async schliesseAb() {
    if (!ORTE[this.ort.id] || ORTE[this.ort.id].gleich) return;
    this.s.zeigeAbschluss();
    await this.eule.sag(erzaehle(this.geschichte()).ende);
  }

  // Manchmal lädt die Eule am Ende der Sitzung in ihr geheimes Baumhaus ein (baumhaus.js). Das Kind darf
  // ablehnen; antwortet es nicht, endet die Sitzung wie sonst. Meldet, ob es ins Baumhaus geht.
  async ladeInsBaumhaus() {
    const b = (this.stand.profil.baumhaus ??= {});
    const heute = ladeEin(b, this.zufall, tagVon(this.jetzt()));
    this.sichere();
    if (!heute) return false;
    this.s.leere();
    await this.eule.sag('Psst! Spielst du mit mir im Baumhaus?');
    if (this.raus) return false;
    const genug = setTimeout(() => this.s.wartend?.abbrechen(), STILLE.frage);
    let ja = false;
    try {
      ja = await this.s.jaNein();
    } catch (fehler) {
      if (!(fehler instanceof Abbruch)) throw fehler;
    }
    clearTimeout(genug);
    this.s.leere();
    return ja && !this.raus;
  }

  // Das versteckte Muster wird zum Spiel: Ab dem sechsten Besuch fragt die Eule manchmal, wer heute kommt.
  // Drei Gäste stehen zur Wahl. Es ist ein Raten ohne Wertung: kein zweiter Versuch, kein Lernstand.
  // Antwortet das Kind nicht, löst die Eule nach einer Weile selbst auf. Meldet, ob richtig geraten wurde.
  async rate(g) {
    const { s, eule: e } = this;
    if (g.nr < RATEN_AB || this.zufall() >= 0.5) return false;
    const { gaeste, richtig } = rateGaeste(g, this.zufall);
    await e.sag('Wer kommt heute?');
    if (this.raus) return false;
    const genug = setTimeout(() => s.wartend?.abbrechen(), STILLE.hilfe);
    let wahl = null;
    try {
      wahl = await s.waehleKarte(gaeste.map((id) => ({ bild: figur(id) })));
    } catch (fehler) {
      if (!(fehler instanceof Abbruch)) throw fehler;
    }
    clearTimeout(genug);
    if (this.raus) return false;
    if (wahl === richtig) {
      e.ton('richtig');
      s.eulenkopf('nickt');
    }
    await s.warte(500);
    s.leere();
    return wahl === richtig;
  }

  // Die Eule macht eine neue Fähigkeit einmal vor (E31).
  async macheVor(q) {
    const { s, eule: e } = this;
    s.leere();
    await e.sag('Schau, ich zeige es dir.');
    if (this.raus) return;
    await q.vor(s, e);
    if (this.raus) return;
    if (q.form === 'H') {
      await q.zeige(s, e);
    } else {
      if (q.form === 'A3' && q.karten) {
        s.zeigeKarten(q.karten);
        await s.warte(700);
        s.zeigeKarte(q.richtig);
      }
      await q.nach(s, e, false);
    }
    await s.warte(600);
    if (!this.raus) await e.sag('Jetzt du.');
  }

  // Ablauf einer Frage (UX 4). Meldet wahr, falsch oder null (nicht geantwortet).
  // Nach dem ersten Fehler gibt es einen zweiten Versuch mit Hilfe, wo das etwas bringt:
  // bei drei Karten (die falsche tritt zurück) und bei Handlungen (noch einmal von vorn).
  // Bei zwei Möglichkeiten wäre der zweite Versuch nur das Gegenteil. Erst nach dem zweiten
  // Fehler zeigt die Eule die Lösung. Für den Lernstand zählt nur der erste Versuch.
  async frage(q, { zweiter = true } = {}) {
    const { s, eule: e } = this;
    s.leere();
    await q.vor(s, e);
    if (this.raus) return null;
    this.geholfen = false;
    this.fuehreEin(q);
    const erster = await this.hoereAntwort(q);
    if (erster === null || this.raus) return null;
    const geholfen = this.geholfen;
    let ok = erster;
    if (!ok && zweiter && zweiterVersuch(q)) {
      s.eulenkopf('schaut');
      if (q.form === 'A3') {
        // Bei „Was passt nicht dazu?" bleiben alle drei Karten: Mit nur zweien ergäbe die Frage keinen Sinn.
        await e.sag(q.alle ? 'Schau noch mal. Zwei sind gleich.' : 'Schau noch mal.');
      } else {
        await e.sag('Noch mal!');
        if (this.raus) return null;
        s.leere();
        await q.vor(s, e);
      }
      if (this.raus) return null;
      ok = await this.hoereAntwort(q, { weg: q.alle ? null : this.wahl, hilfe: true });
      this.geholfen = geholfen;
      if (ok === null || this.raus) return null;
    }
    if (ok) {
      e.ton('richtig');
      s.eulenkopf('nickt');
    } else {
      s.eulenkopf('schaut');
      if (q.form === 'A3' && q.karten) s.zeigeKarte(q.richtig);
      if (q.form !== 'JN') s.zeigeLoesung(q);
    }
    // Bei Ja/Nein gibt es kein Schild: Die Eule nickt oder schaut nur, und sie sagt den ganzen Satz.
    await q.nach(s, e, ok);
    await s.warte(700);
    return this.raus ? null : erster;
  }

  // Wartet auf eine Antwort. weg: die Karte, die schon falsch gewählt war; hilfe: Bei einer
  // Handlung macht die Eule gleich den ersten Schritt vor.
  async hoereAntwort(q, { weg = null, hilfe = false } = {}) {
    const { s, eule: e } = this;
    s.dran(true);
    const stille = this.achteAufStille(q);
    s.beiEule = () => e.ruf(q.kurz);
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

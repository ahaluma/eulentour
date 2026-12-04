// Ein Besuch an einer Station (docs/architektur.md): Ankunft, Lagen und Abschied aus dem
// Rahmen, dazwischen die ausführlichen Lagen des gewählten Vorhabens. Zeilen laufen streng nacheinander.
// Der Ablauf fasst kein DOM an. Er spricht nur mit der Bühne (js/quer/buehne.js oder der Attrappe).
import { merkeVorhaben } from '../tageszustand.js';
import { werte } from '../lernstand.js';
import { merkeImStand } from '../steuerung.js';
import { modell } from '../../inhalt/modell/index.js';
import { rechneEin, rechneBegriff, erwartungFuer, hatSchaetzung, LANGSAM } from '../schaetzung.js';
import { anrede } from '../sprache.js';
import { ALLGEMEIN, satz, anDich } from './saetze.js';
import { SPIELER } from '../besetzung.js';
import RAETSEL from './raetsel-saetze.js';
import { neuerBesuch } from './besetzung.js';
import { spieleStelle } from './stelle.js';
import { neueRede, merkeRede, redner } from './redeanteil.js';

// Der Spieler geht weg ('weg') oder die Eule legt sich schlafen ('pause'). Die Bühne meldet das über
// buehne.raus; der Ablauf hört dann vor dem nächsten Aufruf auf.
export class Abbruch extends Error {
  constructor(art = 'weg') {
    super(`Abbruch: ${art}`);
    this.art = art === 'pause' ? 'pause' : 'weg';
  }
}

// Ein Skript bricht eine Regel aus Abschnitt 5.
export class Regelbruch extends Error {}

// Welche Figur bei einem Aufruf der Bühne handelt, und welche Aufrufe man sieht, bevor jemand spricht.
const HANDELT = { geheZu: 0, fliegeZu: 0, schaue: 0, geste: 0, nimm: 0, trage: 0, denkt: 0, gastSagt: 0, iss: 0, zeigeBild: 0 };
const EULE_HANDELT = ['sag', 'zaehleLaut', 'zeigeTipp', 'decke'];
const SPRICHT = ['sag', 'gastSagt', 'zaehleLaut'];
const SICHTBAR = ['schaue', 'geste', 'geheZu', 'fliegeZu', 'nimm', 'trage', 'lege', 'rutscheZurueck', 'leuchte', 'oeffne', 'zeigeTipp', 'denkt', 'iss', 'decke', 'husche', 'zeigeBild', 'ansicht', 'hole', 'packe', 'wandle'];
const EINGABE = ['karten', 'daumen', 'tippe', 'ziehe'];

// Spielt ein Vorhaben. Eingaben:
//   inhalt, stand, tag   wie überall; gewertet wird mit sitzung = tag.datum
//   vorhaben             das Vorhaben aus inhalt/welt.js
//   rollen               das Ergebnis von rollen() aus js/weltwahl.js: { raum, schritte: [{ id, wer, frage, key, … }] }
//   lauf                 der Lauf aus waehleVorhaben (Anlass, Gäste, Raum); steht in lage.lauf
//   buehne               die Bühne oder die Attrappe
//   skript, rahmen       das Skript des Vorhabens und der Rahmen seiner Station, beide mit ihren Sätzen (saetze)
//   sichere, jetzt, zufall
//   streng               ein Regelbruch wirft (Vorgabe). Ohne streng wird er nur gemeldet.
// Liefert { ende: 'fertig' | 'pause' | 'weg', ergebnisse: [{ schritt, key, perspektive, r, art, folge }] }.
export async function spieleVorhaben(eingaben) {
  return new Besuch(eingaben).spiele();
}

export class Besuch {
  constructor({ inhalt, stand, tag, vorhaben, rollen, lauf = null, buehne, skript, rahmen, sichere = () => {}, jetzt = () => Date.now(), zufall, streng = true, gebaut }) {
    if (typeof zufall !== 'function') throw new Error('spieleVorhaben braucht zufall.');
    if (!stand?.profil?.name) throw new Error('spieleVorhaben braucht einen Lernstand mit Namen.');
    Object.assign(this, { inhalt, stand, tag, vorhaben, rollen, lauf, buehne, skript, rahmen, sichere, jetzt, zufall, streng, gebaut });
    this.saetze = { ...ALLGEMEIN, ...RAETSEL, ...(rahmen.saetze ?? {}), ...(skript.saetze ?? {}) };
    // Die Lage ist die einzige Wahrheit über die Szene. Rahmen und Skript füllen sie in anfang.
    this.lage = { lauf, raum: rollen.raum, spieler: stand.profil.name, gaeste: [...(lauf?.gaeste ?? [])], besuch: neuerBesuch() };
    this.ergebnisse = [];
    this.raus = null;
    this.abschnitt = null; // { art: 'tu' | 'reaktion' | 'stelle', zeile, wer, rufe }
    this.maengel = [];
    // Wer wie viel gesagt hat, und welche Figuren gerade auf der Bühne stehen (js/skript/redeanteil.js).
    this.rede = neueRede();
    this.hier = new Set();
    this.b = this.regie();
  }

  // Die Bühne, wie ein Skript sie sieht: dieselben Methoden, aber sag und gastSagt nehmen einen Schlüssel
  // statt eines fertigen Satzes, und jeder Aufruf wird gegen die Regeln 1 bis 3 geprüft. Ist der Satz eine
  // Bitte an den Spieler, bekommt die Bühne { anSpieler: true } als letztes Argument mit (N163).
  regie() {
    const besuch = this;
    const eigen = {
      // werte: Platzhalter, dazu an: 'spieler' oder eine Figur für die Anrede vorn.
      // Ist ein Gast da, sagt er manche Sätze der Eule, damit beide etwa gleich viel reden (N165). Die Uhr der
      // Schätzung läuft dann genauso: Sie hängt an { anSpieler }, nicht an der Figur.
      sag: async (schluessel, werte) => {
        const wer = redner(besuch.rede, besuch.rahmen.platz, schluessel, besuch.gaesteDa());
        const { text, anSpieler } = besuch.formuliere(schluessel, werte);
        const marke = anSpieler ? { anSpieler } : undefined;
        await (wer === 'eule' ? besuch.buehne.sag(text, marke) : besuch.buehne.gastSagt(wer, text, '', marke));
        merkeRede(besuch.rede, wer, text);
        if (anSpieler) besuch.merkeBitte(text);
      },
      gastSagt: async (wer, schluessel, bild, werte) => {
        const { text, anSpieler } = schluessel == null ? { text: '' } : besuch.formuliere(schluessel, werte);
        await besuch.buehne.gastSagt(wer, text, bild, anSpieler ? { anSpieler } : undefined);
        if (wer !== SPIELER) merkeRede(besuch.rede, wer, text);
        if (anSpieler) besuch.merkeBitte(text);
      },
    };
    return new Proxy({}, {
      get: (_, m) => {
        const ziel = eigen[m] ?? besuch.buehne[m];
        if (typeof ziel !== 'function') return besuch.buehne[m];
        return async (...a) => {
          besuch.halt();
          besuch.merkeRuf(m, a);
          const r = await (eigen[m] ? ziel(...a) : ziel.apply(besuch.buehne, a));
          if (EINGABE.includes(m)) besuch.merkeEingabe(m);
          besuch.verfolge(m, a);
          besuch.halt();
          return r;
        };
      },
    });
  }

  // Wer auf der Bühne steht: Eine Figur kommt mit setzeFigur (ohne draussen) oder einem Gang dazu und geht
  // mit einem Gang nach 'aus'. Eine neue Station fängt leer an.
  verfolge(m, a) {
    if (m === 'zeigeStation') this.hier.clear();
    else if (m === 'setzeFigur') this.hier[a[2]?.draussen ? 'delete' : 'add'](a[0]);
    else if (['geheZu', 'fliegeZu', 'gleite'].includes(m)) this.hier[a[1] === 'aus' ? 'delete' : 'add'](a[0]);
  }

  // Die Gäste, die gerade da sind und mitreden können.
  gaesteDa() {
    const l = this.lage, da = l.pk?.da ?? l.t?.da ?? l.kr?.da;
    return (l.gaeste ?? []).filter((g) => this.hier.has(g) && (!da?.length || da.includes(g)));
  }

  halt() {
    if (this.buehne.raus) throw new Abbruch(this.buehne.raus);
  }

  // Die Uhr der Schätzung für Stationen, die selbst keine Zeit messen (js/schaetzung.js): Sie läuft ab dem Ende
  // einer Bitte an den Spieler bis zur letzten Eingabe vor der Wertung. Mehrere Eingaben zählen als Züge.
  // Die Bitte selbst merkt sie sich für die Begriffe. Was eine Bitte an den Spieler ist, sagt formuliere():
  // am Satz ({du}) oder am Aufruf (an: 'spieler'), nicht am Namen, denn der fällt nur noch selten (N163).
  merkeBitte(text) {
    if (!text) return;
    this.uhr = { seit: this.jetzt(), bis: null, art: null, zuege: 0, text };
  }

  merkeEingabe(m) {
    if (!this.uhr) return;
    this.uhr.zuege += 1;
    this.uhr.bis = this.jetzt();
    this.uhr.art ??= { tippe: 'tippen', ziehe: 'ziehen', karten: 'karten', daumen: 'daumen' }[m];
  }

  zeitDerUhr() {
    const u = this.uhr;
    if (!u?.bis) return {};
    const antwortart = u.zuege > 1 ? 'ziehenBisWeiter' : u.art;
    return { ms: u.bis - u.seit, antwortart, zuege: u.zuege };
  }

  // Der fertige Satz und ob er eine Bitte an den Spieler ist (N163). Eine Bitte an den Spieler ist ein Satz mit
  // {du} oder ein Aufruf mit an: 'spieler'. Die Eule sagt dabei „du“, wie Eltern und Erzieher es tun. Den
  // Namen braucht sie nur, um Aufmerksamkeit zu holen:
  //   - eben war jemand anderes gefragt (ein Gast oder die ganze Runde),
  //   - Gäste sind da, und der Spieler war in diesem Besuch noch nicht dran,
  //   - sie wiederholt ihre Bitte, weil der Spieler etwas anderes getan hat (werte.mitNamen).
  // Einen Gast spricht sie immer mit Namen an (an: '<gast>'): Sonst wüsste niemand, wer gemeint ist.
  // an: 'gruppe' ist eine Frage an alle, ohne Namen.
  formuliere(schluessel, werte = {}) {
    const { an, mitNamen, ...rest } = werte ?? {};
    const anSpieler = an === 'spieler' || (an !== 'gruppe' && anDich(this.saetze[schluessel]));
    const mit = { name: this.lage.spieler, mehrere: this.anwesend().length >= 3, ...rest };
    if (anSpieler) {
      if (mitNamen || this.brauchtNamen()) {
        if (anDich(this.saetze[schluessel])) mit.du = this.lage.spieler;
        else mit.anrede = this.lage.spieler;
      }
      this.angesprochen = 'spieler';
    } else if (an === 'gruppe') this.angesprochen = 'gruppe';
    else if (an) {
      mit.anrede = anrede(an);
      this.angesprochen = an;
    }
    return { text: satz(schluessel, this.stand, this.zufall, this.saetze, mit), anSpieler };
  }

  satz(schluessel, werte = {}) {
    return this.formuliere(schluessel, werte).text;
  }

  brauchtNamen() {
    if (this.angesprochen) return this.angesprochen !== 'spieler';
    return this.anwesend().some((w) => w !== 'eule' && w !== SPIELER);
  }

  // Wer gerade am Ort ist: Eule, Spieler und Gäste. Ab drei hört jeder Sprecher mindestens zwei zu.
  anwesend() {
    const l = this.lage, da = l.pk?.da ?? l.t?.da ?? l.kr?.da;
    if (da?.length) return da;
    return ['eule', SPIELER, ...(l.gaeste ?? [])];
  }

  bruch(text) {
    const z = this.abschnitt?.zeile;
    const voll = `${this.skriptName ?? ''}${z ? ` Zeile ${z.nr ?? '?'}` : ''}: ${text}`.trim();
    this.maengel.push(voll);
    if (this.streng) throw new Regelbruch(voll);
    console.warn(voll);
  }

  // Regeln 1 bis 3 beim Laufen: eine Figur je Zeile, erst sehen und dann sagen, Eingaben nur an einer Stelle.
  merkeRuf(m, a) {
    const ab = this.abschnitt;
    if (!ab || ab.art === 'stelle') return;
    // Ein Handgriff ist keine Stelle: Der Spieler tippt oder zieht, gewertet wird nichts.
    if (EINGABE.includes(m) && !(ab.zeile.handgriff && (m === 'tippe' || m === 'ziehe'))) this.bruch(`${m} steht außerhalb einer Stelle.`);
    const wer = m in HANDELT ? a[HANDELT[m]] : EULE_HANDELT.includes(m) ? 'eule' : null;
    if (ab.art === 'tu' && wer && !ab.zeile.zugleich) { // zugleich: Mehrere handeln zur selben Zeit
      ab.wer ??= wer;
      if (wer !== ab.wer) this.bruch(`In „Tut“ handeln zwei Figuren: ${ab.wer} und ${wer}.`);
    }
    if (ab.art === 'reaktion' && SPRICHT.includes(m) && !ab.rufe.some((r) => SICHTBAR.includes(r))) this.bruch(`In der Reaktion kommt ${m} vor einem Blick, einer Geste oder einer Bewegung.`);
    ab.rufe.push(m);
  }

  async spiele() {
    const { rahmen, skript, lage, b } = this;
    try {
      rahmen.anfang?.(lage, this);
      skript.anfang?.(lage, this);
      this.abschnitt = null;
      await rahmen.aufbau?.(b, lage);
      for (const teil of rahmen.teile) {
        for (const [name, zeilen] of lagenFuer(teil, skript)) {
          this.skriptName = name;
          Object.assign(lage.besuch, { gastInLage: false, spielerInLage: false });
          for (const z of zeilen) await this.zeile(z);
        }
      }
      this.abschnitt = null;
      this.pruefeEnde(() => skript.ende?.(lage));
      this.pruefeEnde(() => rahmen.ende?.(lage));
    } catch (fehler) {
      if (!(fehler instanceof Abbruch)) throw fehler;
      this.raus = fehler.art;
    }
    return this.schluss();
  }

  pruefeEnde(pruefe) {
    try {
      pruefe();
    } catch (fehler) {
      if (this.streng) throw fehler;
      console.warn(fehler.message);
    }
  }

  // Nach dem Lauf, auch nach einem Abbruch: Was gewertet ist, kommt in den Tag.
  schluss() {
    merkeVorhaben(this.tag, this.vorhaben, this.ergebnisse);
    this.sichere();
    return { ende: this.raus ?? 'fertig', ergebnisse: this.ergebnisse };
  }

  // Eine Zeile: tu, dann sagt, dann reaktion, dann danach. Eine Zeile mit Stelle läuft in js/skript/stelle.js.
  async zeile(z) {
    const { b, lage } = this;
    if (z.wenn && !z.wenn(lage)) return;
    if (z.stelle) {
      this.abschnitt = { art: 'stelle', zeile: z, rufe: [] };
      await spieleStelle(this, z);
      await b.raeumeAntworten();
      return;
    }
    // Ein Gespräch (Abschnitt 13.4): Die Station führt es selbst, mit Fragen an den Spieler und an die Gruppe.
    // Darin gelten dieselben Freiheiten wie an einer Stelle; gewertet wird über besuch.werte.
    if (z.gespraech) {
      this.abschnitt = { art: 'stelle', zeile: z, rufe: [] };
      await z.gespraech(this, lage);
      await b.raeumeAntworten();
      this.abschnitt = null;
      return;
    }
    lage.besuch.ebenGefragt = false;
    const wer = typeof z.wer === 'function' ? z.wer(lage) : z.wer;
    this.abschnitt = { art: 'tu', zeile: z, wer: wer === 'ereignis' ? null : wer, rufe: [] };
    await z.tu?.(b, lage);
    if (z.sagt) {
      if (wer === 'ereignis') this.bruch('Ein Ereignis spricht nicht.');
      const werte = z.mit?.(lage);
      if (wer === 'eule') await b.sag(z.sagt, werte);
      else await b.gastSagt(wer, z.sagt, z.bild ?? '', werte);
    }
    this.abschnitt = { art: 'reaktion', zeile: z, rufe: [] };
    if (typeof z.reaktion !== 'function') this.bruch('Die Reaktion fehlt.');
    else {
      await z.reaktion(b, lage);
      if (!this.abschnitt.rufe.length) this.bruch('Die Reaktion ruft die Bühne nicht auf.');
    }
    this.abschnitt = null;
    z.danach?.(lage);
  }

  // Trägt eine Antwort in den Lernstand und in die Ergebnisse ein.
  //   zeit  { ms, antwortart, zuege }: wie lange der Spieler für die erste Antwort brauchte (Schätzung)
  werte(rolle, perspektive, richtig, art, folge = false, zeit = {}) {
    const { inhalt, stand, tag, vorhaben } = this;
    const jetzt = this.jetzt();
    // Ohne eigene Messung der Station gilt die Uhr des Besuchs. Ist die Mathematik leicht, zählt die Antwort
    // auch für das schwerste Begriffswort der Bitte.
    if (!Number.isFinite(zeit.ms)) zeit = { ...this.zeitDerUhr(), ...zeit };
    if (hatSchaetzung(stand) && rolle.key && this.uhr?.text) {
      const p = erwartungFuer(inhalt, stand, rolle.key);
      rechneBegriff(stand, { text: this.uhr.text, p, richtig, antwortart: zeit.antwortart, jetzt });
    }
    // Dieselbe Antwort für die Steuerung, auf den Fragen des neuen Datenmodells (docs/steuerung.md).
    if (rolle.key) merkeImStand(modell, stand, { frage: rolle.modellFrage, key: rolle.key, perspektive, richtig, text: this.uhr?.text ?? '', tag: tag.datum });
    this.uhr = null;
    const s = rechneEin(inhalt, stand, { key: rolle.key, richtig, art, ...zeit, jetzt });
    werte(inhalt, stand, {
      key: rolle.key, perspektive, richtig, sitzung: tag.datum, jetzt,
      probe: rolle.art === 'probe', gewand: vorhaben.gewand, art, gebaut: this.gebaut,
      langsam: Boolean(richtig && s && s.w <= LANGSAM),
    });
    this.ergebnisse.push({ schritt: rolle.id, key: rolle.key, perspektive, r: richtig ? 1 : 0, art, folge });
    this.sichere();
  }
}

// Die Lagen eines Teils des Rahmens: [[Name, Zeilen]]. Ersetzt das Vorhaben den Teil, kommen seine Lagen
// mit dem Namen des Teils ('tisch') oder mit dem Teil als Vorsilbe ('tisch.holen', 'tisch.becher') in der
// Reihenfolge des Skripts. Sonst kommt die Fassung des Rahmens.
export function lagenFuer(teil, skript) {
  if (!(skript.ersetzt ?? []).includes(teil.id)) return [[teil.id, teil.zeilen ?? []]];
  return Object.entries(skript.lagen ?? {}).filter(([k]) => k === teil.id || k.startsWith(`${teil.id}.`));
}

// Alle Zeilen eines Besuchs in der Reihenfolge, in der sie laufen: [{ lage, zeile }].
export function alleZeilen(rahmen, skript) {
  return rahmen.teile.flatMap((teil) => lagenFuer(teil, skript).flatMap(([lage, zeilen]) => zeilen.map((zeile) => ({ lage, zeile }))));
}

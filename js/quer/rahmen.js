// Der Rahmen um die Bühne (docs/architektur.md): Startseite mit den Kindern (js/quer/startseite.js), drei
// Papierknöpfe, Vollbild, Drehen im Hochformat außer auf Elternseiten und im Heft (css/quer.css) und der Eltern-Blick als Seitenleiste
// (js/quer/elternblick.js).
import { Buehne } from './buehne.js';
import { Sprecher } from './sprechen.js';
import { Wachhalter } from './wachbleiben.js';
import { schalter, takt, zufallMit } from './werkzeug.js';
import { wiese } from './kulissen/wiese.js';
import { picknickstelle } from './kulissen/picknick.js';
import { kreuzungsstelle } from './kulissen/kreuzung.js';
import { teichstelle } from './kulissen/teich.js';
import { bachstelle } from './kulissen/bach.js';
import { spielplatzstelle } from './kulissen/spielplatz.js';
import { kuechenstelle, zimmerstelle } from './kulissen/zuhause.js';
import { baumhausstelle } from './kulissen/baumhaus.js';
import { leererStand } from '../lernstand.js';
import { SPIELER, TIERE, WAHL, besetze, andere } from '../besetzung.js';
import { ladeNeubau, speichereNeubau, loescheAlles, leerNeubau } from '../speicher.js';
import { nachAlter } from '../einstufung.js';
import { starteSchaetzung } from '../schaetzung.js';
import { inhalt } from '../../inhalt/index.js';
import { schluessel } from '../lernstand.js';
import { neuerTag } from '../tageszustand.js';
import { rollen, gebauteGewaender } from '../weltwahl.js';
import { spieleVorhaben } from '../skript/ablauf.js';
import { GEBAUT, skript, rahmenVon } from '../stationen/index.js';
import { TEICH, BACH, SPIELPLATZ, ZUHAUSE, BAUMHAUS, spieleTagQuer } from './tageslauf.js';
import picknick, { VORHABEN as PICKNICK, SKRIPT as PICKNICK_SKRIPT } from '../stationen/picknick/verlauf.js';
import { gruppeVon } from '../sprachgruppe.js';
import { aendereAlter } from '../profil.js';
import { zeigeSchulStart, legeSchuleAn, probiereSchule, verlasseSchule, SCHUL_FIGUREN } from '../schule/einstieg.js';
import { SCHULZEIT } from '../schule/zeit.js';
import { neueSchule } from '../schule/noten.js';
import { istSchulkind, tierFuerSchulkind, vorschulStand, KINDER_MAX } from '../kinder.js';
import { ALTER, MINUTEN, GESCHLECHT, GESCHLECHT_ELTERN, ZAEHLT_BIS, sauberName, zeigeAuswahl, zeigeAnlegen, zeigeElternStart } from './startseite.js';
import { zeigeEltern, zeichen, nachAenderung } from './elternblick.js';
import { zeigeSperre } from './elternsperre.js';

// Die Werte des Anlegens stehen bei der Startseite (js/quer/startseite.js); Tests und Stationen lesen sie hier.
export { ALTER, MINUTEN, NAME_LAENGE, GESCHLECHT, GESCHLECHT_ELTERN, sauberName } from './startseite.js';

const SEITE = `<div id="buehne"></div>
<button class="papier" id="ton" aria-pressed="true" aria-label="Ton an oder aus">${zeichen('<path d="M4 9v6h4l5 4V5L8 9z" fill="#5a3a22"/><path class="an" d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/><path class="aus" d="M17 9l5 6M22 9l-5 6"/>')}</button>
<button class="papier" id="vollbild" aria-label="Vollbild">${zeichen('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', 2.6)}</button>
<button class="papier" id="heim" aria-label="Zur Startseite">${zeichen('<path d="M3.5 11.5L12 4l8.5 7.5"/><path d="M6 10v9.5h4.5V15h3v4.5H18V10"/>')}</button>
<button class="papier" id="elternKnopf" aria-label="Eltern-Blick">${zeichen('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>')}</button>
<div id="start" hidden></div>
<aside id="eltern" hidden aria-label="Eltern-Blick"></aside>`;

// Was im Hochformat steht: der Eltern-Blick, Kind oder Schulkind anlegen und das Heft mit den Aufgaben der Schule.
const HOCHKANT = '#eltern:not([hidden]), #start:not([hidden]) .anlegen, #heft:not([hidden])';

export class Rahmen {
  constructor(dokument = document, ort = location) {
    this.s = schalter(ort.search);
    takt.tempo = this.s.tempo;
    this.zufall = zufallMit(this.s.seed ?? Date.now());
    this.lager = globalThis.localStorage;
    this.daten = ladeNeubau(this.lager);
    this.baueSeite(dokument);
    this.sprecher = new Sprecher({ stumm: this.s.stumm, tempo: this.s.tempo });
    this.wachhalter = new Wachhalter(dokument.defaultView?.navigator, dokument);
    this.buehne = new Buehne(this.$('#buehne'), { sprecher: this.sprecher, geduld: this.s.geduld });
    this.verdrahte();
    this.beobachteLage(dokument);
  }

  // Elternseiten und die Aufgaben im Heft der Schule stehen im Hochformat (Klasse hochkant am Rahmen, css/quer.css);
  // alles andere bleibt quer. Im Vollbild hält der Browser, wo er es kann, die passende Lage fest.
  beobachteLage(dokument) {
    const W = dokument.defaultView;
    if (!W?.MutationObserver) return;
    const pruefe = (erstes) => {
      const hoch = Boolean(this.wurzel.querySelector(HOCHKANT));
      if (!erstes && hoch === this.wurzel.classList.contains('hochkant')) return;
      this.wurzel.classList.toggle('hochkant', hoch);
      this.halteLage();
    };
    new W.MutationObserver(() => pruefe(false)).observe(this.wurzel, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden'] });
    pruefe(true);
  }

  // Geht nur im Vollbild oder als installierte App; sonst lehnt der Browser ab, und CSS dreht das Bild.
  halteLage() {
    globalThis.screen?.orientation?.lock?.(this.wurzel.classList.contains('hochkant') ? 'portrait' : 'landscape').catch(() => {});
  }

  $(wahl) {
    return this.wurzel.querySelector(wahl);
  }

  // Die Seite ist leer bis auf dieses Gerüst; das Aussehen kommt aus css/quer.css (index.html).
  baueSeite(dokument) {
    this.wurzel = dokument.createElement('div');
    this.wurzel.id = 'quer';
    this.wurzel.innerHTML = SEITE;
    dokument.body.append(this.wurzel);
  }

  verdrahte() {
    this.$('#ton').onclick = (e) => {
      this.sprecher.schalte(!this.sprecher.an);
      e.currentTarget.setAttribute('aria-pressed', String(this.sprecher.an));
    };
    this.$('#vollbild').onclick = () => this.vollbild();
    this.$('#heim').onclick = () => this.heimgehen();
    this.$('#elternKnopf').onclick = () => this.oeffneEltern(!this.elternSchule && (this.laeuft || this.wurzel.classList.contains('schulmodus')) ? this.profil : null);
  }

  // Zurück zur Startseite, von überall. Läuft gerade ein Tag oder eine Schulstunde, ist alles Gelernte schon
  // gespeichert (sichere nach jeder Antwort); die Seite lädt neu und beginnt auf der Startseite. Der Tag des
  // Kindes geht beim nächsten Tipp auf seine Karte weiter.
  heimgehen() {
    this.$('#eltern').hidden = true;
    if (this.laeuft) {
      this.sichere();
      this.wachhalter.frei();
      return globalThis.location.reload();
    }
    this.elternSpielen = false;
    this.zeigeStart();
  }

  // Vollbild und, wo es geht, die Lage festhalten (halteLage). Wo der Browser es sperrt, sagt ein Hinweis warum.
  async vollbild() {
    const d = document;
    try {
      if (d.fullscreenElement) await d.exitFullscreen();
      else {
        await d.documentElement.requestFullscreen({ navigationUI: 'hide' });
        this.halteLage();
      }
    } catch {
      this.hinweis('Vollbild ist hier gesperrt. Öffne das Spiel in einem eigenen Browser-Tab, dann geht es.');
    }
  }

  hinweis(text) {
    let h = this.$('#hinweis');
    if (!h) {
      h = document.createElement('div');
      h.id = 'hinweis';
      this.wurzel.append(h);
    }
    h.textContent = text;
    h.hidden = false;
    clearTimeout(this.hinweisUhr);
    this.hinweisUhr = setTimeout(() => { h.hidden = true; }, 5000);
  }

  // Das Kind, das gerade gewählt ist: ein Eintrag aus daten.profile (js/kinder.js), Kind der Eulenwelt oder
  // Schulkind. Sein stand ist der Lernstand in der Eulenwelt, beim Schulkind die Vorschule.
  get profil() {
    return this.daten.profile.includes(this.gewaehlt) ? this.gewaehlt : null;
  }

  // Die Spielzeit des gewählten Kindes in der Eulenwelt.
  get minuten() {
    return this.profil?.minuten ?? this.daten.einstellungen.minuten;
  }

  // Wer gerade spielt: im Elternmodus die Eltern (eigener Stand in daten.eltern), sonst das Kind.
  get aktiv() {
    return this.elternSpielen ? this.daten.eltern : this.profil;
  }

  sichere() {
    speichereNeubau(this.daten, this.lager);
  }

  // Das Kinderzimmer richtet sich nach dem Kind: data-zimmer am Rahmen, den Rest macht css/quer.css. Die Figur
  // des Spielers spricht dazu mit der Stimme eines Jungen oder Mädchens (js/quer/sprechen.js).
  richteZimmer() {
    const g = this.aktiv?.stand?.profil.geschlecht;
    this.sprecher.geschlecht = g ?? null;
    if (g === 'junge') this.wurzel.dataset.zimmer = 'junge';
    else delete this.wurzel.dataset.zimmer;
  }

  // ---------- Start

  // Das Ruhebild hinter dem Start: die Wiese mit Eule und Spieler.
  ruhebild() {
    const b = this.buehne;
    if (this.aktiv?.stand) besetze(this.aktiv.stand.profil.figur);
    this.richteZimmer();
    if (this.s.quer === 'picknick') return b.zeigeStation(picknickstelle());
    if (TEICH[this.s.quer]) return b.zeigeStation(teichstelle(null, this.s.quer === 'T2' ? 'graben' : 'teich'));
    if (BACH[this.s.quer]) return b.zeigeStation(bachstelle());
    if (SPIELPLATZ[this.s.quer]) return b.zeigeStation(spielplatzstelle(null, { form: { S2: 'eis', S3: 'frosch', S4: 'wippe' }[this.s.quer] ?? 'rutsche' }));
    if (ZUHAUSE[this.s.quer]) return b.zeigeStation(this.s.quer === 'H2' ? zimmerstelle() : kuechenstelle());
    if (BAUMHAUS[this.s.quer]) return b.zeigeStation(baumhausstelle());
    if (!this.s.quer) return b.zeigeStation(kreuzungsstelle());
    b.zeigeStation(wiese);
    b.setzeFigur('eule', 'eule');
    b.setzeFigur(SPIELER, 'spieler');
    for (const art of Object.keys(wiese.TABLETTS)) b.stelleVorrat(art, 0);
    b.stelleVorrat('keks', 0);
  }

  // Die Startseite: nur die Kinder und „Eltern“. neu: gleich das Formular zum Anlegen.
  zeigeStart(neu = false) {
    this.$('#start').hidden = false;
    this.elternSchule = false;
    if (this.schule) {
      verlasseSchule(this);
      this.ruhebild();
    }
    if (neu) return zeigeAnlegen(this);
    zeigeAuswahl(this);
  }

  // Ein Kind auf der Startseite antippen: Ein Kind der Eulenwelt spielt gleich los, ein Schulkind kommt ins
  // Klassenzimmer, wo auch der Weg zur Eule steht.
  waehle(kind) {
    this.gewaehlt = kind;
    this.elternSpielen = false;
    this.elternSchule = false;
    if (istSchulkind(kind)) return zeigeSchulStart(this);
    this.ruhebild();
    this.beginne();
  }

  // Ein neues Kind: leerer Lernstand der Version 3, eingestuft nach dem Alter. Es kommt zu den anderen Kindern
  // dazu und ist gleich gewählt.
  legeAn(name, alter, minuten, tier = 'dino', geschlecht = null, heute = new Date(), zaehltBis = 0) {
    const stand = this.neuerStand(name, alter, tier, geschlecht, heute);
    if (ZAEHLT_BIS.includes(zaehltBis) && zaehltBis) stand.profil.zaehltBis = zaehltBis;
    const kind = { stand, minuten };
    if (this.daten.profile.length >= KINDER_MAX) throw new Error(`Mehr als ${KINDER_MAX} Kinder passen nicht auf ein Gerät.`);
    this.daten.profile.push(kind);
    this.daten.einstellungen.minuten = minuten; // Vorschlag für das nächste Kind
    this.gewaehlt = kind;
    this.sichere();
    return stand;
  }

  neuerStand(name, alter, tier, geschlecht, heute = new Date()) {
    const stand = leererStand(name, { alter, tier, angelegt: heute.toISOString().slice(0, 10) });
    if (GESCHLECHT[geschlecht]) stand.profil.geschlecht = geschlecht;
    nachAlter(inhalt, stand, alter);
    starteSchaetzung(stand, alter, heute.getTime());
    return stand;
  }

  // ---------- Elternmodus: Eltern spielen selbst, zum Ausprobieren

  zeigeElternStart(neu) {
    return zeigeElternStart(this, neu);
  }

  // Ein eigener Stand für die Eltern, getrennt vom Kind (daten.eltern). alter stuft nur die Aufgaben ein;
  // die Sprache ist immer die ab sechs Jahren. Das Geschlecht wirkt wie beim Kind auf Stimme und Kinderzimmer.
  legeElternAn(name, alter = 6, tier = 'dino', geschlecht = null, heute = new Date()) {
    const stand = leererStand(name, { alter, tier, angelegt: heute.toISOString().slice(0, 10) });
    if (GESCHLECHT_ELTERN[geschlecht]) stand.profil.geschlecht = geschlecht;
    stand.profil.sprache = 'schule';
    stand.profil.eltern = true;
    nachAlter(inhalt, stand, alter);
    starteSchaetzung(stand, alter, heute.getTime());
    this.daten.eltern = { stand };
    this.sichere();
    return stand;
  }

  // Eltern spielen: Ein beendeter Tag beginnt neu, damit es keine Grenze gibt.
  spieleAlsEltern() {
    this.elternSpielen = true;
    const stand = this.daten.eltern.stand;
    stand.profil.sprache = 'schule';
    if (stand.tag?.beendet) stand.tag = null;
    this.sichere();
    this.beginne();
  }

  beginne() {
    this.$('#start').hidden = true;
    besetze(this.aktiv.stand.profil.figur);
    this.richteZimmer();
    this.sprecher.gruppe = gruppeVon(this.aktiv.stand);
    this.sprecher.wecke();
    this.wachhalter.wach();
    this.laeuft = true;
    // Bis der ganze Tag gebaut ist (Paket Q5), spielt ?quer=<Vorhaben> einen einzelnen Besuch.
    if (GEBAUT.has(this.s.quer)) this.spieleEinzeln(this.s.quer).catch((fehler) => this.hinweis(fehler.message));
    if (this.s.quer === 'picknick') this.spielePicknick().catch((fehler) => this.hinweis(fehler.message));
    const verlauf = TEICH[this.s.quer] ?? BACH[this.s.quer] ?? SPIELPLATZ[this.s.quer] ?? ZUHAUSE[this.s.quer] ?? BAUMHAUS[this.s.quer];
    if (verlauf) this.spieleVerlauf(this.s.quer, verlauf).catch((fehler) => this.hinweis(fehler.message));
    if (!this.s.quer) this.spieleTag().catch((fehler) => this.hinweis(fehler.message));
  }

  // Der ganze Tag (Paket Q5): Kreuzung, Wegwahl, Stationen, bis die Eule müde ist oder der Spieler heimgeht.
  // Bleibt der Tag offen, weil lange nichts kam, geht er mit Weiter am Wegweiser weiter.
  async spieleTag() {
    const stand = this.aktiv.stand, frei = Boolean(this.elternSpielen);
    for (;;) {
      this.ergebnis = null;
      const ende = await spieleTagQuer({ inhalt, stand, buehne: this.buehne, minuten: this.minuten, frei, sichere: () => this.sichere(), zufall: this.zufall });
      this.ergebnis = { ende };
      this.buehne.stille();
      if (ende === 'heim' || ende === 'muede') break;
      if (!(await this.buehne.weiter({ ms: 3600000, ruft: 4000 }))) break;
      this.buehne.raeumeAntworten();
    }
    this.laeuft = false;
    if (frei) this.zeigeElternEnde();
    else this.zeigeBisMorgen();
  }

  // Im Elternmodus endet nur die Runde: Mit einem Knopf geht es sofort weiter.
  zeigeElternEnde() {
    this.wachhalter.frei();
    const start = this.$('#start');
    start.hidden = false;
    start.innerHTML = `<div class="tafel"><h1>Runde zu Ende</h1><p>Du kannst gleich weiterspielen, so lange du willst.</p>
      <button class="gross" id="nochmal">Noch eine Runde</button><button class="klein" id="zurueck">Zurück zum Start</button></div>`;
    start.querySelector('#nochmal').onclick = () => this.spieleAlsEltern();
    start.querySelector('#zurueck').onclick = () => {
      this.elternSpielen = false;
      this.ruhebild();
      this.zeigeStart();
    };
  }

  // Der Tag ist zu Ende. Für Eltern steht klein darunter, wie es heute noch einmal losgeht.
  zeigeBisMorgen() {
    this.wachhalter.frei();
    const start = this.$('#start');
    start.hidden = false;
    start.innerHTML = `<div class="tafel"><h1>Bis morgen</h1><p>Die Eule schläft jetzt. Morgen geht der Ausflug weiter.</p>
      <button class="gross" id="startseite">Zur Startseite</button><button class="klein" id="nochmal">Für Eltern: heute noch einmal spielen</button></div>`;
    start.querySelector('#startseite').onclick = () => this.zeigeStart();
    start.querySelector('#nochmal').onclick = () => {
      this.profil.stand.tag = null;
      this.sichere();
      this.beginne();
    };
  }

  // Das Picknick nach dem freigegebenen Verlauf (Abschnitt 13), ein Besuch nach dem anderen. Höchstens ein
  // Gast, in einem von vier Besuchen keiner. ?gaeste=0 und ?gaeste=1 legen es fest.
  async spielePicknick() {
    const stand = this.aktiv.stand;
    for (this.besuche = 0; this.laeuft; this.besuche += 1) {
      const tag = neuerTag(stand, Date.now(), this.zufall);
      const allein = this.s.ohneGast || (!this.s.gaeste && !this.s.gast && this.zufall() < 0.25);
      const gaeste = allein ? [] : this.gast(tag);
      // Die Auswahl der Welt sagt, welche Schritte heute dran sind; Teil 6 zieht die passenden Gespräche vor.
      const gebaut = new Set([...GEBAUT, PICKNICK.id]);
      const r = this.rollenFuer(PICKNICK, stand, tag, gebaut); // ?stelle=PK.zehner gilt auch hier
      this.ergebnis = await spieleVorhaben({
        inhalt, stand, tag, vorhaben: PICKNICK, rollen: { ...r, raum: 10 }, lauf: { anlass: 0, gaeste }, buehne: this.buehne, skript: PICKNICK_SKRIPT, rahmen: picknick,
        sichere: () => this.sichere(), jetzt: () => Date.now(), zufall: this.zufall, gebaut: gebauteGewaender(inhalt, gebaut), streng: false,
      });
      this.buehne.stille();
      if (!(await this.buehne.weiter({ ms: 600000, ruft: 4000 }))) break;
      this.buehne.raeumeAntworten();
    }
    this.laeuft = false;
  }

  // Ein Besuch nach einem freigegebenen Verlauf allein, zum Ausprobieren: ?quer=T1, ?quer=T2, ?quer=W1, ?quer=S1 bis ?quer=S4. Mit
  // ?stelle=T1.landen&frage=Z16·Vo gehört genau dieser Schritt in dieser Variante dem Spieler.
  async spieleVerlauf(id, { rahmen, skript: sk }) {
    const vorhaben = inhalt.vorhaben[id], stand = this.aktiv.stand;
    for (this.besuche = 0; this.laeuft; this.besuche += 1) {
      const tag = neuerTag(stand, Date.now(), this.zufall), gebaut = new Set([...GEBAUT, id]);
      // Ein Vorhaben, das einen Gast braucht (die Wippe), bekommt immer einen.
      const braucht = (vorhaben.gaeste?.[0] ?? 0) > 0, allein = !braucht && (this.s.ohneGast || (!this.s.gaeste && !this.s.gast && this.zufall() < 0.25));
      const da = allein ? [] : this.gast(tag), gaeste = braucht && !da.length ? andere().slice(0, 1) : da;
      const r = this.rollenFuer(vorhaben, stand, tag, gebaut);
      this.ergebnis = await spieleVorhaben({
        inhalt, stand, tag, vorhaben, rollen: r, lauf: { anlass: 0, gaeste, spiel: this.s.spiel }, buehne: this.buehne, skript: sk, rahmen,
        sichere: () => this.sichere(), jetzt: () => Date.now(), zufall: this.zufall, gebaut: gebauteGewaender(inhalt, gebaut), streng: false,
      });
      this.buehne.stille();
      if (!(await this.buehne.weiter({ ms: 600000, ruft: 4000 }))) break;
      this.buehne.raeumeAntworten();
    }
    this.laeuft = false;
  }

  // Der Gast eines einzelnen Besuchs. ?gast=frosch legt ihn zum Ausprobieren fest.
  gast(tag) {
    const fest = this.s.gast;
    return TIERE[fest] && fest !== this.aktiv.stand.profil.figur ? [fest] : tag.gaeste.slice(0, 1);
  }

  // Die Rollen eines Besuchs: wie im ganzen Spiel aus dem Lernstand. Mit ?stelle=P1.becher&frage=Z8·Pr
  // gehört genau dieser Schritt in dieser Variante dem Spieler, zum Ausprobieren jeder Stelle.
  rollenFuer(vorhaben, stand, tag, gebaut = GEBAUT) {
    const r = rollen(inhalt, stand, tag, vorhaben, { zufall: this.zufall, gebaut });
    const schritt = vorhaben.schritte.find((x) => x.id === this.s.stelle);
    if (!schritt) return r;
    stand.profil.eingestuft = true; // wer eine Stelle ausprobiert, überspringt den Vorspann der Einstufung
    const frage = schritt.fragen.includes(this.s.frage) ? this.s.frage : schritt.fragen[0];
    const [id, perspektive] = frage.split('·'), f = inhalt.faehigkeit[id];
    const eigen = {
      id: schritt.id, wer: 'kind', frage, key: schluessel(id, f.zahlenraeume.includes(r.raum) ? r.raum : null), art: 'neu',
      vormachen: false, fehlerDerEule: perspektive === 'Pr' && this.zufall() < 0.5,
    };
    return { ...r, schritte: [...r.schritte.filter((x) => x.id !== schritt.id).map((x) => ({ ...x, wer: 'eule' })), eigen] };
  }

  // Ein einzelner Besuch, danach Weiter für den nächsten. Jeder Besuch ist für sich ein neuer Tag.
  async spieleEinzeln(id) {
    const vorhaben = inhalt.vorhaben[id], stand = this.aktiv.stand;
    for (this.besuche = 0; this.laeuft; this.besuche += 1) {
      const tag = neuerTag(stand, Date.now(), this.zufall);
      const r = this.rollenFuer(vorhaben, stand, tag);
      // ?gaeste=2 zum Ausprobieren: so viele Gäste, und der Zahlenraum reicht dafür.
      const mehr = this.s.gaeste ? WAHL.filter((g) => g !== stand.profil.figur && !tag.gaeste.includes(g)) : [];
      const gaeste = this.s.gaeste ? [...tag.gaeste, ...mehr].slice(0, this.s.gaeste) : tag.gaeste;
      const lauf = { anlass: Math.floor(this.zufall() * (vorhaben.anlass?.length ?? 1)), gaeste, raum: Math.max(r.raum, this.s.gaeste ? gaeste.length + 2 : 0) };
      this.ergebnis = await spieleVorhaben({
        inhalt, stand, tag, vorhaben, rollen: { ...r, raum: lauf.raum }, lauf, buehne: this.buehne, skript: skript(id), rahmen: rahmenVon(vorhaben.platz),
        sichere: () => this.sichere(), jetzt: () => Date.now(), zufall: this.zufall, gebaut: gebauteGewaender(inhalt, GEBAUT), streng: false,
      });
      this.buehne.stille();
      if (!(await this.buehne.weiter({ ms: 600000, ruft: 4000 }))) break;
      this.buehne.raeumeAntworten();
    }
    this.laeuft = false;
  }

  // ---------- Eltern-Blick (js/quer/elternblick.js)

  // kind null: alle Kinder; sonst die Seite dieses Kindes.
  zeigeEltern(kind = null, bearbeiten = false, reiter = null) {
    return zeigeEltern(this, kind, bearbeiten, reiter);
  }

  // Der Weg von außen in den Eltern-Blick (Karte „Eltern“, Papierknopf): erst die Elternsperre.
  oeffneEltern(kind = null) {
    return zeigeSperre(this, () => zeigeEltern(this, kind), zeichen);
  }

  // Ein anderes Tier für ein Kind. Der Lernstand bleibt. War das Tier heute Gast, kommt heute keiner mehr mit.
  waehleTier(kind, tier) {
    const stand = kind?.stand;
    if (!stand || !TIERE[tier] || tier === stand.profil.figur) return;
    stand.profil.figur = tier;
    if (!this.elternSpielen && kind === this.profil) besetze(tier);
    if (stand.tag?.gaeste) stand.tag.gaeste = stand.tag.gaeste.filter((g) => g !== tier);
  }

  // Das Profil eines Kindes ändern (Eltern-Blick, „Profil bearbeiten“). Nur was sich ändert, wird angefasst.
  // Das Alter rückt Sprache und Startwerte nach (js/profil.js); was das Kind selbst gezeigt hat, bleibt. Mit 7
  // wird ein Kind der Eulenwelt ein Schulkind, sein Lernstand bleibt als Vorschule. Unter 7 wird ein Schulkind
  // ein Kind der Eulenwelt; das Notenheft fällt weg, die Vorschule wird sein Lernstand.
  // Der Starthinweis (zaehltBis, 0 nimmt ihn weg) gilt nur, solange die Eule noch nicht nachgeprüft hat (A59).
  aendereProfil(kind, { name, alter, minuten, geschlecht, tier, zaehltBis, proTag } = {}) {
    if (!this.daten.profile.includes(kind)) return null;
    const sauber = sauberName(name ?? '');
    if (MINUTEN.includes(minuten)) kind.minuten = minuten;
    if (istSchulkind(kind) && ALTER.includes(alter)) {
      const stand = kind.stand ?? this.neuerStand(kind.schule.name, alter, kind.schule.figur ?? tierFuerSchulkind(kind.schule.geschlecht), kind.schule.geschlecht);
      delete stand.profil.sprache;
      delete stand.profil.schulkind;
      if (stand.profil.alter !== alter) aendereAlter(inhalt, stand, alter);
      delete kind.schule;
      kind.stand = stand;
    } else if (!istSchulkind(kind) && alter >= 7) {
      const p = kind.stand.profil;
      kind.schule = neueSchule(p.name, { klasse: 3, angelegt: new Date().toISOString().slice(0, 10), alter, geschlecht: p.geschlecht ?? null });
      if (SCHUL_FIGUREN.includes(p.figur)) kind.schule.figur = p.figur;
      p.sprache = 'schule';
      p.schulkind = true;
    }
    if (istSchulkind(kind)) {
      const s = kind.schule;
      if (sauber) s.name = sauber;
      if (alter >= 7) s.alter = alter;
      if (SCHULZEIT.includes(proTag)) s.proTag = proTag;
      // Das Profilbild gilt auch als Tier in der Vorschule. Ohne Bild folgt das Tier dem Geschlecht.
      if (SCHUL_FIGUREN.includes(tier) && tier !== s.figur) {
        s.figur = tier;
        this.waehleTier(kind, tier);
      }
      if (GESCHLECHT[geschlecht] && geschlecht !== s.geschlecht) {
        s.geschlecht = geschlecht;
        if (!s.figur) this.waehleTier(kind, tierFuerSchulkind(geschlecht));
      }
    }
    const p = kind.stand?.profil;
    if (p) {
      if (sauber) p.name = sauber;
      if (!istSchulkind(kind) && ALTER.includes(alter) && alter !== p.alter) aendereAlter(inhalt, kind.stand, alter);
      if (GESCHLECHT[geschlecht]) p.geschlecht = geschlecht;
      if (tier && !istSchulkind(kind)) this.waehleTier(kind, tier);
      if (!istSchulkind(kind) && ZAEHLT_BIS.includes(zaehltBis)) {
        if (zaehltBis) p.zaehltBis = zaehltBis;
        else delete p.zaehltBis;
      }
    }
    if (kind === this.profil && !this.elternSpielen && p) {
      this.sprecher.gruppe = gruppeVon(kind.stand);
      this.richteZimmer();
    }
    this.sichere();
    nachAenderung(this);
    return kind;
  }

  // Der Lernstand beginnt neu wie beim Anlegen; Name, Alter, Tier, Geschlecht und Spielzeit bleiben. Beim
  // Schulkind beginnen Notenheft und Vorschule neu.
  setzeZurueck(kind, heute = new Date()) {
    if (!this.daten.profile.includes(kind)) return null;
    if (istSchulkind(kind)) {
      const alt = kind.schule;
      delete kind.stand;
      const neu = legeSchuleAn(this, alt.name, heute, alt.alter ?? null, alt.geschlecht ?? null, kind, null, { figur: alt.figur, proTag: alt.proTag });
      nachAenderung(this);
      return neu;
    }
    const p = kind.stand.profil;
    kind.stand = this.neuerStand(p.name, p.alter, p.figur, p.geschlecht, heute);
    this.sichere();
    nachAenderung(this);
    return kind.stand;
  }

  // Ein Kind vom Gerät entfernen. Die anderen bleiben.
  loescheKind(kind) {
    this.daten.profile = this.daten.profile.filter((k) => k !== kind);
    if (this.gewaehlt === kind) this.gewaehlt = null;
    this.sichere();
    nachAenderung(this);
  }

  // Konto löschen: Der Speicher ist danach leer, auch der Spielstand der Eltern und die Einstellungen.
  loescheKonto() {
    loescheAlles(this.lager);
    this.daten = leerNeubau();
    this.gewaehlt = null;
    this.elternSpielen = false;
  }

  // Eine geladene Sicherung ersetzt alles. Danach kommt die Startseite mit den Kindern aus der Sicherung.
  ersetzeDaten(daten) {
    this.daten = daten;
    this.gewaehlt = null;
    this.elternSpielen = false;
    this.sichere();
    if (!this.laeuft) this.zeigeStart();
  }

  // Ein Schulkind geht in die Eulenwelt (Link im Klassenzimmer). Sein Lernstand dort ist ein eigener.
  spieleVorschule() {
    const kind = this.profil;
    if (!istSchulkind(kind)) return;
    vorschulStand(inhalt, kind);
    this.sichere();
    verlasseSchule(this);
    this.elternSpielen = false;
    this.ruhebild();
    this.beginne();
  }
}

export async function starte() {
  const r = new Rahmen();
  if ('serviceWorker' in navigator && !new URLSearchParams(location.search).has('ohnevorrat')) navigator.serviceWorker.register('sw.js').catch(() => {});
  if (r.s.schnell || r.s.quer === 'buehne' || r.s.quer === 'schule' || r.s.stelle) globalThis.eulentour = r;
  if (r.s.quer === 'buehne') {
    const { Schaukasten } = await import('./schaukasten.js');
    r.$('#heim').hidden = true; // der Schaukasten hat dort seinen eigenen Knopf
    r.schau = new Schaukasten(r);
    return r;
  }
  r.ruhebild();
  if (r.s.quer === 'schule') return probiereSchule(r);
  r.zeigeStart();
  return r;
}

// Der Rahmen um die Bühne (docs/architektur.md): Start mit Namen, drei Papierknöpfe, Vollbild,
// Drehen im Hochformat (css/quer.css) und der Eltern-Blick als Seitenleiste.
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
import { FIG } from './figuren.js';
import { gross } from '../sprache.js';
import { ladeNeubau, speichereNeubau, loescheAlles, leerNeubau } from '../speicher.js';
import { datenHtml, verdrahteDaten } from './elterndaten.js';
import { nachAlter } from '../einstufung.js';
import { starteSchaetzung } from '../schaetzung.js';
import { inhalt } from '../../inhalt/index.js';
import { lernstandHtml } from '../uebersicht.js';
import { berichtHtml, berichtKurz } from '../bericht.js';
import { schluessel } from '../lernstand.js';
import { neuerTag } from '../tageszustand.js';
import { rollen, gebauteGewaender } from '../weltwahl.js';
import { spieleVorhaben } from '../skript/ablauf.js';
import { GEBAUT, skript, rahmenVon } from '../stationen/index.js';
import { TEICH, BACH, SPIELPLATZ, ZUHAUSE, BAUMHAUS, spieleTagQuer } from './tageslauf.js';
import picknick, { VORHABEN as PICKNICK, SKRIPT as PICKNICK_SKRIPT } from '../stationen/picknick/verlauf.js';
import { gruppeVon } from '../sprachgruppe.js';
import { aendereAlter } from '../profil.js';
import { zeigeSchulStart, schulElternHtml, legeSchuleAn, probiereSchule, SCHULALTER, SCHUL_HINWEIS, waehleSchule } from '../schule/einstieg.js';

export const ALTER = [3, 4, 5, 6];
export const MINUTEN = [5, 10, 15, 20];
export const NAME_LAENGE = 20;
// Das Geschlecht steuert nur, wie das Kinderzimmer aussieht (css/quer.css). Ohne Angabe bleibt es wie bisher.
export const GESCHLECHT = { maedchen: 'Mädchen', junge: 'Junge' };
// Dasselbe für Eltern, die selbst spielen: gespeichert wie beim Kind, damit Stimme und Zimmer gleich wirken.
export const GESCHLECHT_ELTERN = { maedchen: 'Frau', junge: 'Mann' };

// Der Name, wie ihn die Eule sagt: ohne Leerraum am Rand, höchstens 20 Zeichen, nur Buchstaben, Bindestrich
// und Leerzeichen. Leer heißt: kein Start. Rein.
export function sauberName(text) {
  return String(text ?? '').replace(/[^\p{L}\- ]/gu, '').replace(/\s+/g, ' ').trim().slice(0, NAME_LAENGE).trim();
}

// Die zehn Figuren zur Wahl als Bildknöpfe. Die Eule steht nicht dabei: Sie führt.
const tierwahl = (gewaehlt) => `<div class="wahl tiere" data-art="tier">${WAHL.map((t) => `<button type="button" data-wert="${t}" aria-pressed="${t === gewaehlt}" aria-label="${gross(TIERE[t].name[0].split(' ')[1])}"><svg viewBox="-110 -256 220 262">${FIG[t]()}</svg></button>`).join('')}</div>`;

const zeichen = (pfade, breite = 2.4) => `<svg viewBox="0 0 24 24" fill="none" stroke="#5a3a22" stroke-width="${breite}" stroke-linecap="round" stroke-linejoin="round">${pfade}</svg>`;

const SEITE = `<div id="buehne"></div>
<button class="papier" id="ton" aria-pressed="true" aria-label="Ton an oder aus">${zeichen('<path d="M4 9v6h4l5 4V5L8 9z" fill="#5a3a22"/><path class="an" d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/><path class="aus" d="M17 9l5 6M22 9l-5 6"/>')}</button>
<button class="papier" id="vollbild" aria-label="Vollbild">${zeichen('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', 2.6)}</button>
<button class="papier" id="elternKnopf" aria-label="Eltern-Blick">${zeichen('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>')}</button>
<div id="start" hidden></div>
<aside id="eltern" hidden aria-label="Eltern-Blick"></aside>`;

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
    this.$('#elternKnopf').onclick = () => this.zeigeEltern();
  }

  // Vollbild und, wo es geht, das Querformat festhalten. Wo der Browser es sperrt, sagt ein Hinweis warum.
  async vollbild() {
    const d = document;
    try {
      if (d.fullscreenElement) await d.exitFullscreen();
      else {
        await d.documentElement.requestFullscreen({ navigationUI: 'hide' });
        await screen.orientation?.lock?.('landscape').catch(() => {});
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

  // Das Kind. Sein Lernstand ist der, den der Eltern-Blick zeigt.
  get profil() {
    return this.daten.profile[0] ?? null;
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
    const g = this.aktiv?.stand.profil.geschlecht;
    this.sprecher.geschlecht = g ?? null;
    if (g === 'junge') this.wurzel.dataset.zimmer = 'junge';
    else delete this.wurzel.dataset.zimmer;
  }

  // ---------- Start

  // Das Ruhebild hinter dem Start: die Wiese mit Eule und Spieler.
  ruhebild() {
    const b = this.buehne;
    if (this.aktiv) besetze(this.aktiv.stand.profil.figur);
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

  zeigeStart(neu = !this.profil && !this.daten.schule) {
    const start = this.$('#start');
    start.hidden = false;
    this.wurzel.classList.remove('schulmodus');
    // Ein Schulkind (Modus „Klasse 3“, js/schule/) beginnt im Klassenzimmer statt bei der Eule.
    if (!neu && this.daten.schule) return zeigeSchulStart(this);
    if (!neu) {
      const name = this.profil.stand.profil.name;
      start.innerHTML = `<div class="tafel"><h1>Eulentour</h1><p>Die Eule wartet schon.</p>
        <button class="gross" id="los">Weiter mit ${name}</button><button class="klein" id="anderes">Neues Kind anlegen</button>
        <button class="klein" id="selbst">Für Eltern: selbst spielen</button></div>`;
      start.querySelector('#los').onclick = () => { this.elternSpielen = false; this.beginne(); };
      start.querySelector('#anderes').onclick = () => this.zeigeStart(true);
      start.querySelector('#selbst').onclick = () => this.zeigeElternStart();
      return;
    }
    const wahl = { alter: 4, minuten: this.daten.einstellungen.minuten, tier: 'dino', geschlecht: null };
    const knoepfe = (art, werte, text) => `<div class="wahl" data-art="${art}">${werte.map((w) => `<button type="button" data-wert="${w}" aria-pressed="${w === wahl[art]}">${text(w)}</button>`).join('')}</div>`;
    start.innerHTML = `<form class="tafel" autocomplete="off"><h1>Eulentour</h1><p>Für Eltern: Wie heißt das Kind? Die Eule spricht es mit Namen an.</p>
      <div class="zweispaltig"><div><label for="name">Name des Kindes</label><input id="name" maxlength="${NAME_LAENGE}" enterkeyhint="done" autocapitalize="words" spellcheck="false"></div>
      <div><span class="frage">Das Kind ist ein</span>${knoepfe('geschlecht', Object.keys(GESCHLECHT), (w) => GESCHLECHT[w])}</div></div>
      <div class="zweispaltig"><div><span class="frage">Alter</span>${knoepfe('alter', [...ALTER, ...SCHULALTER], (w) => w)}<p class="leise" id="schulHinweis" hidden>${SCHUL_HINWEIS}</p></div>
      <div><span class="frage">Spielzeit in Minuten</span>${knoepfe('minuten', MINUTEN, (w) => w)}</div></div>
      <span class="frage">Welches Tier ist das Kind?</span>${tierwahl(wahl.tier)}
      <button class="gross" id="los" disabled>Los geht’s</button><button class="klein" type="button" id="selbst">Für Eltern: selbst spielen</button></form>`;
    start.querySelector('#selbst').onclick = () => this.zeigeElternStart();
    const feld = start.querySelector('#name'), los = start.querySelector('#los');
    feld.oninput = () => { los.disabled = !sauberName(feld.value); };
    for (const k of start.querySelectorAll('.wahl button')) {
      k.onclick = () => {
        const art = k.parentElement.dataset.art;
        wahl[art] = art === 'tier' || art === 'geschlecht' ? k.dataset.wert : Number(k.dataset.wert);
        for (const g of k.parentElement.children) g.setAttribute('aria-pressed', String(g === k));
        start.querySelector('#schulHinweis').hidden = wahl.alter < 7;
      };
    }
    start.querySelector('form').onsubmit = (e) => {
      e.preventDefault();
      const name = sauberName(feld.value);
      if (!name) return; // ohne Namen kein Start
      if (wahl.alter >= 7) return waehleSchule(this, name, wahl.alter); // ab 7 Jahren: die Schule (js/schule/)
      this.legeAn(name, wahl.alter, wahl.minuten, wahl.tier, wahl.geschlecht);
      this.elternSpielen = false;
      this.beginne();
    };
  }

  // Ein neues Kind: leerer Lernstand der Version 3, eingestuft nach dem Alter. Es gibt ein Kind je Gerät.
  legeAn(name, alter, minuten, tier = 'dino', geschlecht = null, heute = new Date()) {
    const stand = leererStand(name, { alter, tier, angelegt: heute.toISOString().slice(0, 10) });
    if (GESCHLECHT[geschlecht]) stand.profil.geschlecht = geschlecht;
    nachAlter(inhalt, stand, alter);
    starteSchaetzung(stand, alter, heute.getTime());
    this.daten.profile = [{ stand }];
    this.daten.schule = null; // ein Kind je Gerät
    this.daten.einstellungen.minuten = minuten;
    this.sichere();
    return stand;
  }

  // ---------- Elternmodus: Eltern spielen selbst, zum Ausprobieren

  // Der Start für Eltern: Name, Geschlecht, Tier und die Stufe der Aufgaben. Die Eule spricht immer wie mit
  // Sechsjährigen (Sprachgruppe „gross“). Ohne Zeitlimit, und die Eltern wählen jeden Weg selbst.
  zeigeElternStart(neu = !this.daten.eltern) {
    const start = this.$('#start'), alt = this.daten.eltern?.stand.profil;
    start.hidden = false;
    this.$('#eltern').hidden = true;
    if (!neu) {
      start.innerHTML = `<div class="tafel"><h1>Eltern spielen</h1><p>Ohne Zeitlimit. Du wählst jeden Weg selbst. Der Lernstand des Kindes bleibt unberührt.</p>
        <button class="gross" id="los">Weiter als ${alt.name}</button><button class="klein" id="anderes">Neu beginnen</button><button class="klein" id="zurueck">Zurück</button></div>`;
      start.querySelector('#los').onclick = () => this.spieleAlsEltern();
      start.querySelector('#anderes').onclick = () => this.zeigeElternStart(true);
      start.querySelector('#zurueck').onclick = () => this.zeigeStart();
      return;
    }
    const wahl = { alter: alt?.alter ?? 6, tier: alt?.figur ?? 'dino', geschlecht: alt?.geschlecht ?? null };
    const knoepfe = (art, werte, text) => `<div class="wahl" data-art="${art}">${werte.map((w) => `<button type="button" data-wert="${w}" aria-pressed="${w === wahl[art]}">${text(w)}</button>`).join('')}</div>`;
    start.innerHTML = `<form class="tafel" autocomplete="off"><h1>Eltern spielen</h1><p>Ohne Zeitlimit. Du wählst jeden Weg selbst. Die Eule spricht wie mit Sechsjährigen. Der Lernstand des Kindes bleibt unberührt.</p>
      <div class="zweispaltig"><div><label for="name">Dein Name im Spiel</label><input id="name" maxlength="${NAME_LAENGE}" enterkeyhint="done" autocapitalize="words" spellcheck="false"></div>
      <div><span class="frage">Du bist</span>${knoepfe('geschlecht', Object.keys(GESCHLECHT_ELTERN), (w) => GESCHLECHT_ELTERN[w])}</div></div>
      <span class="frage">Aufgaben wie für</span>${knoepfe('alter', ALTER, (w) => `${w} J.`)}
      <span class="frage">Welches Tier bist du?</span>${tierwahl(wahl.tier)}
      <button class="gross" id="los" disabled>Los geht’s</button><button class="klein" type="button" id="zurueck">Zurück</button></form>`;
    const feld = start.querySelector('#name'), los = start.querySelector('#los');
    feld.value = alt?.name ?? '';
    los.disabled = !sauberName(feld.value);
    feld.oninput = () => { los.disabled = !sauberName(feld.value); };
    for (const k of start.querySelectorAll('.wahl button')) {
      k.onclick = () => {
        const art = k.parentElement.dataset.art;
        wahl[art] = art === 'tier' || art === 'geschlecht' ? k.dataset.wert : Number(k.dataset.wert);
        for (const g of k.parentElement.children) g.setAttribute('aria-pressed', String(g === k));
      };
    }
    start.querySelector('#zurueck').onclick = () => this.zeigeStart();
    start.querySelector('form').onsubmit = (e) => {
      e.preventDefault();
      const name = sauberName(feld.value);
      if (!name) return;
      this.legeElternAn(name, wahl.alter, wahl.tier, wahl.geschlecht);
      this.spieleAlsEltern();
    };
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
      const ende = await spieleTagQuer({ inhalt, stand, buehne: this.buehne, minuten: this.daten.einstellungen.minuten, frei, sichere: () => this.sichere(), zufall: this.zufall });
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
      <button class="klein" id="nochmal">Für Eltern: heute noch einmal spielen</button></div>`;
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

  // ---------- Eltern-Blick

  // Die Eltern wählen ein anderes Tier. Der Lernstand bleibt. War das Tier heute Gast, kommt heute keiner mehr mit.
  waehleTier(tier) {
    const stand = this.profil.stand;
    if (!TIERE[tier] || tier === stand.profil.figur) return;
    stand.profil.figur = tier;
    if (!this.elternSpielen) besetze(tier);
    if (stand.tag?.gaeste) stand.tag.gaeste = stand.tag.gaeste.filter((g) => g !== tier);
    this.sichere();
  }

  // Das Profil ändern (Eltern-Blick, „Profil bearbeiten“). Nur was sich ändert, wird angefasst. Das Alter
  // rückt Sprache und Startwerte nach (js/profil.js); was das Kind selbst gezeigt hat, bleibt.
  aendereProfil({ name, alter, minuten, geschlecht, tier } = {}) {
    const stand = this.profil?.stand;
    if (!stand) return null;
    const p = stand.profil, sauber = sauberName(name ?? p.name);
    if (sauber) p.name = sauber;
    if (ALTER.includes(alter) && alter !== p.alter) aendereAlter(inhalt, stand, alter);
    if (MINUTEN.includes(minuten)) this.daten.einstellungen.minuten = minuten;
    if (GESCHLECHT[geschlecht]) p.geschlecht = geschlecht;
    if (tier) this.waehleTier(tier);
    if (!this.elternSpielen) this.sprecher.gruppe = gruppeVon(stand);
    this.richteZimmer();
    this.sichere();
    return p;
  }

  zeigeEltern(bearbeiten = false) {
    const e = this.$('#eltern'), p = this.profil?.stand.profil;
    e.hidden = false;
    e.classList.remove('breit');
    const kopf = `<button class="papier zu" id="elternZu" aria-label="Schließen">${zeichen('<path d="M6 6l12 12M18 6L6 18"/>', 2.6)}</button>
      <h2>Eltern-Blick</h2><p class="leise">Das Kind sieht davon nichts.</p>`;
    if (p && bearbeiten) return this.zeigeProfilForm(e, kopf, p);
    if (!p && this.daten.schule) {
      schulElternHtml(this, e, kopf, datenHtml);
      return verdrahteDaten(this, e, kopf, { name: this.daten.schule.name });
    }
    e.innerHTML = `${kopf}
      ${p ? `<table><tr><th>Name</th><td>${p.name}</td></tr><tr><th>Alter</th><td>${p.alter} Jahre</td></tr><tr><th>Tier</th><td>${gross(TIERE[p.figur].name[0].split(' ')[1])}</td></tr><tr><th>Geschlecht</th><td>${GESCHLECHT[p.geschlecht] ?? 'nicht gewählt'}</td></tr><tr><th>Spielzeit</th><td>${this.daten.einstellungen.minuten} Minuten</td></tr></table>
      <button class="klein" id="bearbeiten">Profil bearbeiten</button>
      <h3>Lernbericht</h3>${berichtKurz(inhalt, this.profil.stand)}<button class="klein" id="bericht">Bericht mit Verlauf ansehen</button>
      <h3>Was ${p.name} gerade lernt</h3>${lernstandHtml(inhalt, this.profil.stand, p.name)}
      ${this.laeuft ? '' : `<h3>Selbst spielen</h3><p class="leise">Eltern spielen ohne Zeitlimit und wählen jeden Weg selbst. Das zählt nicht für den Lernstand von ${p.name}.</p><button class="klein" id="selbst">Für Eltern: selbst spielen</button>`}
      ${datenHtml(p, this.laeuft)}` : `<p>Noch kein Kind angelegt.</p>${datenHtml(null, false)}`}`;
    e.querySelector('#elternZu').onclick = () => { e.hidden = true; };
    const selbst = e.querySelector('#selbst');
    if (selbst) selbst.onclick = () => this.zeigeElternStart();
    const bearb = e.querySelector('#bearbeiten');
    if (bearb) bearb.onclick = () => this.zeigeEltern(true);
    const bericht = e.querySelector('#bericht');
    if (bericht) bericht.onclick = () => this.zeigeBericht();
    const neu = e.querySelector('#neuesKind');
    if (neu) neu.onclick = () => {
      e.hidden = true;
      this.zeigeStart(true);
    };
    verdrahteDaten(this, e, kopf, p);
  }

  // Der Lernstand beginnt neu wie beim Anlegen; Name, Alter, Tier, Geschlecht und Spielzeit bleiben.
  setzeZurueck(heute = new Date()) {
    if (!this.profil && this.daten.schule) return legeSchuleAn(this, this.daten.schule.name, heute);
    const p = this.profil?.stand.profil;
    if (!p) return null;
    return this.legeAn(p.name, p.alter, this.daten.einstellungen.minuten, p.figur, p.geschlecht, heute);
  }

  // Konto löschen: Der Speicher ist danach leer, auch der Spielstand der Eltern und die Einstellungen.
  loescheKonto() {
    loescheAlles(this.lager);
    this.daten = leerNeubau();
    this.elternSpielen = false;
  }

  // Eine geladene Sicherung ersetzt alles. Der Start zeigt danach das Kind aus der Sicherung.
  ersetzeDaten(daten) {
    this.daten = daten;
    this.elternSpielen = false;
    this.sichere();
    if (!this.laeuft) this.zeigeStart();
  }

  // Der Lernbericht: Kennzahlen und Bilder zum Wissensstand und seiner Entwicklung (js/bericht.js), breiter
  // als die Seitenleiste, damit die Bilder lesbar sind.
  zeigeBericht(jetzt = Date.now()) {
    const e = this.$('#eltern'), stand = this.profil?.stand;
    if (!stand) return this.zeigeEltern();
    e.hidden = false;
    e.classList.add('breit');
    e.innerHTML = `<button class="papier zu" id="elternZu" aria-label="Schließen">${zeichen('<path d="M6 6l12 12M18 6L6 18"/>', 2.6)}</button>
      <button class="klein" id="zurueck">Zurück</button><h2>Lernbericht für ${stand.profil.name}</h2>${berichtHtml(inhalt, stand, stand.profil.name, jetzt)}`;
    e.scrollTop = 0;
    e.querySelector('#elternZu').onclick = () => { e.hidden = true; };
    e.querySelector('#zurueck').onclick = () => this.zeigeEltern();
  }

  // Das Formular „Profil bearbeiten“: dieselben Felder wie beim Anlegen. Gespeichert wird erst mit Speichern.
  zeigeProfilForm(e, kopf, p) {
    const wahl = { alter: p.alter, minuten: this.daten.einstellungen.minuten, tier: p.figur, geschlecht: p.geschlecht ?? null };
    const knoepfe = (art, werte, text) => `<div class="wahl" data-art="${art}">${werte.map((w) => `<button type="button" data-wert="${w}" aria-pressed="${w === wahl[art]}">${text(w)}</button>`).join('')}</div>`;
    e.innerHTML = `${kopf}<form class="profil" autocomplete="off"><h3>Profil bearbeiten</h3>
      <label for="profilName">Name des Kindes</label><input id="profilName" maxlength="${NAME_LAENGE}" enterkeyhint="done" autocapitalize="words" spellcheck="false">
      <span class="frage">Alter</span>${knoepfe('alter', this.laeuft ? ALTER : [...ALTER, ...SCHULALTER], (w) => w)}
      <p class="leise" id="schulHinweis" hidden>${SCHUL_HINWEIS} Der Lernstand der Eulenwelt wird dabei gelöscht.</p><p class="leise" id="alterHinweis" hidden>Die Eule spricht dann passend zum Alter. Was ${p.name} schon gezeigt hat, bleibt; nur wo es noch kaum gespielt hat, beginnen die Aufgaben auf der neuen Stufe.</p>
      <span class="frage">Spielzeit in Minuten</span>${knoepfe('minuten', MINUTEN, (w) => w)}
      <span class="frage">Das Kind ist ein</span>${knoepfe('geschlecht', Object.keys(GESCHLECHT), (w) => GESCHLECHT[w])}
      <p class="leise">Das Geschlecht ändert nur die Bilder und Farben im Kinderzimmer.</p>
      <span class="frage">Welches Tier ist das Kind?</span>${tierwahl(wahl.tier)}
      <p class="leise">Das neue Tier gilt ab dem nächsten Besuch einer Station.</p>
      <div class="knoepfe"><button class="klein" type="button" id="abbrechen">Abbrechen</button><button class="gross" id="speichern">Speichern</button></div></form>`;
    const feld = e.querySelector('#profilName'), speichern = e.querySelector('#speichern'), hinweis = e.querySelector('#alterHinweis'), schul = e.querySelector('#schulHinweis');
    feld.value = p.name;
    feld.oninput = () => { speichern.disabled = !sauberName(feld.value); };
    for (const k of e.querySelectorAll('.wahl button')) {
      k.onclick = () => {
        const art = k.parentElement.dataset.art;
        wahl[art] = art === 'tier' || art === 'geschlecht' ? k.dataset.wert : Number(k.dataset.wert);
        for (const g of k.parentElement.children) g.setAttribute('aria-pressed', String(g === k));
        hinweis.hidden = wahl.alter === p.alter || wahl.alter >= 7; schul.hidden = wahl.alter < 7;
      };
    }
    e.querySelector('#elternZu').onclick = () => { e.hidden = true; };
    e.querySelector('#abbrechen').onclick = () => this.zeigeEltern();
    e.querySelector('form').onsubmit = (ev) => {
      ev.preventDefault();
      if (!sauberName(feld.value)) return;
      if (wahl.alter >= 7) return waehleSchule(this, sauberName(feld.value), wahl.alter);
      this.aendereProfil({ name: feld.value, ...wahl });
      this.zeigeEltern();
    };
  }
}

export async function starte() {
  const r = new Rahmen();
  if ('serviceWorker' in navigator && !new URLSearchParams(location.search).has('ohnevorrat')) navigator.serviceWorker.register('sw.js').catch(() => {});
  if (r.s.schnell || r.s.quer === 'buehne' || r.s.quer === 'schule' || r.s.stelle) globalThis.eulentour = r;
  if (r.s.quer === 'buehne') {
    const { Schaukasten } = await import('./schaukasten.js');
    r.schau = new Schaukasten(r);
    return r;
  }
  r.ruhebild();
  if (r.s.quer === 'schule') return probiereSchule(r);
  r.zeigeStart();
  return r;
}

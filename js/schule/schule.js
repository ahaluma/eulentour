// Die Schule im Browser (docs/schule.md): Klassenzimmer, Tafel, Übungsseiten mit Ziffernblock, Korrektur mit
// Note, Bleistift-Frage, „Ruhe bitte“, Pause mit Memory oder Doppelt auf Zeit und das Notenheft. Alles, was
// gerechnet oder gemerkt wird, steht in den reinen Modulen daneben; hier ist nur das Bild und die Bedienung.
import { seitenName } from './aufgaben.js';
import { hilfeNach, pruefe, werteVersuche, wegNachRichtig } from './hilfen.js';
import { notenheftHtml } from './notenheft.js';
import { esc, aufgabenBild, hilfeHtml, hilfeKnoepfeHtml, teileAnLuecke, zahlwortHtml } from './heftansicht.js';

export { notenheftHtml };
import { OFFENE_SEITEN, fuelleSeiten, legeWeg, verbucheSeite, verbucheHeft, verbucheSpiel, typStand, gesamtNote, alsText, NOTENWORT, sekunden } from './noten.js';
import { MITSCHUELER, LEHRERIN, neuerLaerm, sagtWas, darfReden, naechsterSprecher, plauderei, bitte, antworte, lehrerinSagt, tafelSatz, nachlegenSatz, korrektur, zurueckGeben, FRAGEN, gespraech, LAERM, DU, KIND_SAGT, kartenAntwort } from './klasse.js';
import { zaehle, istPause, bisPause, pauseNoch, zeitUm, uhrText, tagVon } from './zeit.js';
import { SPIELER } from '../besetzung.js';
import { klassenzimmer, kopf, PLAETZE, MEIN_PLATZ, LEHRERIN_PULT, LEHRERIN_TAFEL, NACHBAR } from './bilder.js';
import { memoryKarten, doppeltKarten, gemeinsam, doppeltZeit, DOPPELT } from './spiele.js';
import { BILD } from '../quer/hausdinge.js';
import { bildProzent } from '../quer/bildkarte.js';

const heute = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const sterne = (n) => '★'.repeat(n) + '☆'.repeat(Math.max(0, 3 - n));
// So viele Ziffern passen in ein Antwortfeld: genug für Zahlen bis 1 000 000 im Vorgriff auf Klasse 4.
const MAX_ZIFFERN = 7;
const zahlText = (x) => String(Math.round(x * 100) / 100).replace('.', ',');
const bildchen = (i) => `<svg viewBox="-28 -28 56 56" aria-hidden="true">${BILD.bildchen(i)}</svg>`;

// Was die Uhr liefert, wenn die Schulzeit des Tages um ist.
export const ZEIT_UM = 'zeitUm';

export class Schule {
  // wurzel: das Element, in das die Schule zeichnet. schule: der Stand (daten.schule). tempo: 1 oder 0,03.
  // sprecher: die Sprachausgabe des Rahmens (js/quer/sprechen.js); ohne sie bleiben die Sprechblasen stumm.
  // figur: das Profilbild des Kindes; es sitzt damit an seinem Platz und spricht mit der Stimme der Figur des
  // Spielers. grenze: die Schulzeit des Tages in Minuten, ohne Grenze (Eltern) null.
  constructor(wurzel, schule, { sichere = () => {}, zufall = Math.random, tempo = 1, jetzt = () => Date.now(), sprecher = null, figur = schule.figur ?? null, grenze = null } = {}) {
    this.schule = schule;
    this.figur = figur;
    this.grenze = grenze;
    this.sprecher = sprecher;
    this.sprechKette = Promise.resolve();
    this.sprechRunde = 0;
    this.sichere = sichere;
    this.zufall = zufall;
    this.tempo = tempo;
    this.jetzt = jetzt;
    this.el = document.createElement('div');
    this.el.id = 'schule';
    wurzel.append(this.el);
  }

  warte(ms) {
    return new Promise((r) => { this.uhr = setTimeout(r, ms * this.tempo); });
  }

  $(w) {
    return this.el.querySelector(w);
  }

  weg() {
    this.schweige();
    this.stoppeUhr();
    this.spielEnde?.();
    this.stoppeGemurmel();
    clearTimeout(this.bitteUhr);
    this.el.remove();
  }

  // ---------- Klassenzimmer

  zeigeKlasse() {
    this.el.innerHTML = `<div class="raum">${klassenzimmer(new Date(this.jetzt()), this.figur)}<div id="blasen"></div>
      <div id="heft" hidden></div><div id="zeitchip" hidden></div><div id="seitenleiste" hidden><div id="fluester"></div><div id="tasten"></div></div>
      <div id="karte" hidden></div></div>`;
    this.laerm = neuerLaerm();
    this.imGespraech = false;
    this.$('.klassenzimmer').addEventListener('click', (e) => {
      const kind = e.target.closest?.('.kind');
      if (kind) this.frageAn(kind.dataset.name);
    });
  }

  // ---------- Fragen an die Mitschüler

  // Tippt das Kind einen Mitschüler an, darf es ihn etwas fragen (docs/schule.md): nur im Klassenzimmer, solange
  // gearbeitet wird oder Pause ist, und nur ein Gespräch auf einmal. Soll es während der Arbeit gerade still sein,
  // sagt Frau Eule Nein. In der Pause darf geredet werden.
  frageAn(name) {
    if (!(this.fragenOffen || this.inPause) || this.imGespraech || !this.$('#heft').hidden || !this.$('#karte').hidden) return;
    this.$('#blasen .fragen')?.remove();
    if (!this.inPause && !darfReden(this.laerm, this.jetzt())) {
      this.blase(LEHRERIN.name, lehrerinSagt(this.zufall, 'jetztNicht'));
      return;
    }
    const [x, y, s] = PLAETZE[MITSCHUELER.findIndex((m) => m.name === name)];
    const w = document.createElement('div');
    w.className = `blase fragen${x > 1100 ? ' rechts' : ''}`;
    Object.assign(w.style, Schule.ort([x, y - 52 * s]));
    w.innerHTML = `<b>${esc(name)} fragen</b>`;
    w.append(this.knopfReihe([
      ...FRAGEN.map((f) => [f.text, () => { w.remove(); this.fuehreGespraech(name, f); }]),
      ['Doch nicht', () => w.remove()],
    ]));
    this.$('#blasen').append(w);
  }

  // Das Kind fragt (mit seiner eigenen Stimme), und es folgt ein kurzes Gespräch: Der Mitschüler antwortet nach
  // seiner Art, das Kind sagt etwas dazu, der Mitschüler antwortet noch einmal, vielleicht mischt sich jemand ein,
  // und während der Arbeit beendet Frau Eule das Gespräch. Danach ist eine Weile Ruhe (LAERM.stilleNachGespraechMs).
  async fuehreGespraech(name, frage) {
    this.imGespraech = true;
    const pause = (ms) => new Promise((r) => setTimeout(r, ms * this.tempo));
    try {
      for (const z of [{ wer: DU, satz: frage.text }, ...gespraech(this.zufall, name, frage.id, { pause: this.inPause })]) {
        if (!this.$('#heft').hidden || !this.el.isConnected) break;
        this.blase(z.wer, z.satz, { ms: 4200 });
        await Promise.all([this.sprechKette, pause(1800)]);
      }
      const jetzt = this.jetzt();
      if (!this.inPause) Object.assign(this.laerm, { pegel: 0, zuletzt: jetzt, stillBis: Math.max(this.laerm.stillBis, jetzt + LAERM.stilleNachGespraechMs) });
    } finally {
      this.imGespraech = false;
    }
  }

  // Wo etwas in der Szene liegt, in Prozent des Raums (die Szene ist immer 16 zu 9).
  static ort([x, y]) {
    return { left: `${(x / 1600) * 100}%`, top: `${(y / 900) * 100}%` };
  }

  // Wer in der Klasse etwas sagt, spricht es auch, mit der Stimme seines Smileys (js/stimmen.js), die Lehrerin mit
  // der Stimme der Eule. Die Sätze kommen nacheinander, keiner schneidet den anderen ab. Endet, wenn der Satz
  // gesprochen ist (ohne Ton nach der Lesezeit).
  sprich(name, text) {
    if (!this.sprecher) return Promise.resolve();
    const figur = name === LEHRERIN.name ? LEHRERIN.figur : name === DU ? (this.figur ? SPIELER : null) : MITSCHUELER.find((m) => m.name === name)?.figur;
    if (!figur) return Promise.resolve();
    const runde = this.sprechRunde;
    const satz = this.sprechKette.then(() => (runde === this.sprechRunde ? this.sprecher.sprich(figur, text) : undefined));
    this.sprechKette = satz.catch(() => {});
    return this.sprechKette;
  }

  // Beim Lösen ist Ruhe: Was noch gesprochen wird oder wartet, hört auf.
  schweige() {
    this.sprechRunde += 1;
    this.sprechKette = Promise.resolve();
    this.sprecher?.schweige();
  }

  // Eine Sprechblase über einem Smiley in der Klasse. Beim Lösen ist Ruhe: Ist das Heft offen, bleibt die Blase
  // stumm; nur eine Frage mit Knöpfen erscheint dann in der Seitenleiste.
  blase(name, text, { ms = 4200, knoepfe = null } = {}) {
    const lehrerin = name === LEHRERIN.name;
    const heftOffen = !this.$('#heft').hidden;
    if (heftOffen && !knoepfe) return document.createElement('div');
    this.zeigeMund(name);
    const gesprochen = this.sprich(name, text);
    if (heftOffen) return this.fluester(name, text, { ms, knoepfe, gesprochen });
    const i = MITSCHUELER.findIndex((m) => m.name === name);
    const [x, y, s] = lehrerin ? (this.lehrerinAnTafel ? LEHRERIN_TAFEL : LEHRERIN_PULT) : name === DU ? [MEIN_PLATZ[0], MEIN_PLATZ[1] - 28, 1] : PLAETZE[i];
    // Wer weiterredet, bekommt eine neue Blase; die alte geht weg.
    for (const alt of this.$('#blasen').querySelectorAll('.blase[data-wer]')) if (alt.dataset.wer === name) alt.remove();
    const b = document.createElement('div');
    b.className = `blase${lehrerin ? ' lehrerin' : ''}${name === DU ? ' du' : ''}${x > 1100 ? ' rechts' : ''}`;
    Object.assign(b.style, Schule.ort([x, y - 52 * s]));
    b.innerHTML = `<b>${esc(name)}</b> ${esc(text)}`;
    if (!knoepfe) b.dataset.wer = name;
    if (knoepfe) b.append(this.knopfReihe(knoepfe));
    this.$('#blasen').append(b);
    // Die Blase bleibt, bis der Satz zu Ende gesprochen ist.
    if (!knoepfe) Promise.all([gesprochen, new Promise((r) => setTimeout(r, ms * Math.max(this.tempo, 0.2)))]).then(() => b.remove());
    return b;
  }

  fluester(name, text, { ms, knoepfe, gesprochen = Promise.resolve() }) {
    const f = document.createElement('div');
    f.className = `fluester${name === LEHRERIN.name ? ' lehrerin' : ''}`;
    f.innerHTML = `<span class="kopf">${kopf(name, this.figur)}</span><span><b>${esc(name)}</b> ${esc(text)}</span>`;
    if (knoepfe) f.append(this.knopfReihe(knoepfe));
    const liste = this.$('#fluester');
    liste.prepend(f);
    while (liste.children.length > 3) liste.lastChild.remove();
    if (!knoepfe) Promise.all([gesprochen, new Promise((r) => setTimeout(r, ms * 1.6 * Math.max(this.tempo, 0.2)))]).then(() => f.remove());
    return f;
  }

  knopfReihe(knoepfe) {
    const r = document.createElement('div');
    r.className = 'reihe';
    for (const [text, tun] of knoepfe) {
      const k = document.createElement('button');
      k.type = 'button';
      k.textContent = text;
      k.onclick = tun;
      r.append(k);
    }
    return r;
  }

  zeigeMund(name) {
    const g = name === LEHRERIN.name ? this.$('#lehrerin') : name === DU ? this.$('#meinPlatz') : this.$(`.kind[data-name="${name}"]`);
    if (!g) return;
    g.classList.add('redet');
    setTimeout(() => g.classList.remove('redet'), 1600);
  }

  // Die Lehrerin geht zur Tafel, schreibt die offenen Seiten an (mit „neu“, „üben“, „★ Klasse 4“ oder „noch
  // einmal“), sagt sie und setzt sich an den Computer. satz: was sie dazu sagt, wenn es nicht der Anfang der Stunde ist.
  async tafel(seiten, satz = null) {
    const wort = { neu: '  neu', ueben: '  üben', fehler: '  noch einmal' }, zusatz = (x) => (x.niveau >= 4 ? '  ★ Klasse 4' : wort[x.warum] ?? '');
    const l = this.$('#lehrerin'), t = this.$('#tafeltext');
    const geh = ([x, y, s]) => { l.style.transform = `translate(${x}px,${y}px) scale(${s})`; };
    geh(LEHRERIN_TAFEL);
    this.lehrerinAnTafel = true;
    await this.warte(1100);
    const d = new Date(this.jetzt());
    const zeilen = [`${d.getDate()}.${d.getMonth() + 1}.  Mathe`, ...seiten.map((x) => `Seite ${x.nr}${zusatz(x)}`)];
    // Vier Zeilen passen nur enger auf die Tafel.
    const eng = zeilen.length > 3;
    t.setAttribute('y', eng ? 108 : 120);
    t.setAttribute('font-size', eng ? 42 : 46);
    t.innerHTML = '';
    for (const [i, z] of zeilen.entries()) {
      const span = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
      span.setAttribute('x', i ? 540 : 500);
      span.setAttribute('dy', i ? (eng ? 62 : 74) : 0);
      t.append(span);
      for (const zeichen of z) {
        span.textContent += zeichen;
        await this.warte(70);
      }
    }
    this.blase(LEHRERIN.name, satz ?? tafelSatz(this.zufall, seiten), { ms: 5000 });
    await this.warte(2600);
    geh(LEHRERIN_PULT);
    this.lehrerinAnTafel = false;
    await this.warte(1000);
  }

  // Eine Seite ist ganz fertig: Frau Eule legt auf ihren Platz eine neue (die Fehlerseite nur, wenn es etwas
  // nachzuholen gibt) und schreibt die offenen Seiten an die Tafel.
  legeNach(fertig, neu) {
    return this.tafel(this.schule.offen, nachlegenSatz(this.zufall, fertig, neu));
  }

  // Ab und zu sagt jemand etwas, oder zwei reden miteinander, immer über Karten, Bleistift oder Radiergummi. Wird
  // es während der Arbeit zu laut, bittet die Lehrerin um Ruhe. In der Pause darf es laut sein.
  starteGemurmel() {
    this.stoppeGemurmel();
    this.fragenOffen = true;
    let vorher = null;
    const schritt = async () => {
      const jetzt = this.jetzt();
      // Beim Lösen ist Ruhe: Gemurmelt wird nur, solange das Heft zu ist.
      if ((this.inPause || darfReden(this.laerm, jetzt)) && !this.ruhig && !this.imGespraech && this.$('#heft').hidden) {
        const wer = naechsterSprecher(this.zufall, vorher);
        vorher = wer;
        const zeilen = plauderei(this.zufall, wer);
        for (const [k, z] of zeilen.entries()) {
          if (k) await Promise.all([this.sprechKette, new Promise((r) => setTimeout(r, 1200 * this.tempo))]);
          if (!this.$('#heft').hidden || this.imGespraech) break;
          this.blase(z.wer, z.satz);
        }
        if (!this.inPause && sagtWas(this.laerm, jetzt)) setTimeout(() => { if (this.$('#heft').hidden && !this.inPause) this.blase(LEHRERIN.name, lehrerinSagt(this.zufall, 'ruhe')); }, 1800 * Math.max(this.tempo, 0.2));
      }
      // Mal kurz hintereinander, mal lange nichts: So wird es manchmal laut. In der Pause wird mehr geredet.
      const pause = this.inPause ? 4000 + this.zufall() * 6000 : this.zufall() < 0.35 ? 3000 + this.zufall() * 4000 : 12000 + this.zufall() * 20000;
      this.gemurmelUhr = setTimeout(schritt, pause * this.tempo);
    };
    this.gemurmelUhr = setTimeout(schritt, 4000 * this.tempo);
  }

  stoppeGemurmel() {
    this.fragenOffen = false;
    this.$('#blasen .fragen')?.remove();
    clearTimeout(this.gemurmelUhr);
  }

  // Einmal in der Stunde fragt jemand das Kind, mit einer der drei Fragen, zwischen den Seiten, nie beim
  // Lösen. Ja und Nein sind beide in Ordnung. Liefert ein Versprechen, das nach der Antwort erfüllt ist.
  planeBitte(nachMs) {
    clearTimeout(this.bitteUhr);
    return new Promise((fertig) => {
      this.bitteUhr = setTimeout(() => {
        const b = bitte(this.zufall, this.schule.leihen, NACHBAR);
        const knoepfe = b.ding === 'Karten'
          ? ['Ronaldo', 'Messi', 'Keinen'].map((w) => [w, () => fertig(this.karteGenannt(b, w, blase))])
          : [['Ja, hier', () => fertig(this.leihe(b, true, blase))], ['Nein', () => fertig(this.leihe(b, false, blase))]];
        const blase = this.blase(b.wer, b.satz, { knoepfe });
      }, nachMs * this.tempo);
    });
  }

  // Das Kind antwortet mit seiner eigenen Stimme, dann sagt der Mitschüler etwas dazu.
  async antwortDann(blase, kindSagt, wer, satz) {
    blase.remove();
    this.blase(DU, kindSagt);
    await this.sprechKette;
    this.blase(wer, satz);
  }

  leihe(b, ja, blase) {
    const satz = antworte(this.zufall, this.schule.leihen, b.wer, ja);
    if (ja) this.geliehen = b;
    this.sichere();
    return this.antwortDann(blase, KIND_SAGT[ja ? 'ja' : 'nein'], b.wer, satz);
  }

  karteGenannt(b, wahl, blase) {
    return this.antwortDann(blase, KIND_SAGT[wahl], b.wer, kartenAntwort(this.zufall, wahl));
  }

  // ---------- Uhr und Pausen (docs/schule.md#zeit-und-pausen)

  // Die Uhr läuft, solange eine Stunde läuft. Sie zählt die Schulzeit des Tages, beginnt und beendet die Pausen und
  // merkt, wenn die Schulzeit für heute um ist.
  starteUhr() {
    this.stoppeUhr();
    this.zuletzt = this.jetzt();
    this.gesichertBei = this.zuletzt;
    this.zeitUmP = new Promise((r) => { this.zeitUmLos = r; });
    this.takt();
    this.uhrTakt = setInterval(() => this.takt(), 1000 * Math.max(this.tempo, 0.05));
  }

  stoppeUhr() {
    clearInterval(this.uhrTakt);
    this.uhrTakt = null;
  }

  tagText() {
    return tagVon(new Date(this.jetzt()));
  }

  takt() {
    const jetzt = this.jetzt();
    const ms = zaehle(this.schule, this.tagText(), jetzt - this.zuletzt);
    this.zuletzt = jetzt;
    if (jetzt - this.gesichertBei > 15000) { this.gesichertBei = jetzt; this.sichere(); }
    if (!this.zeitUm && zeitUm(ms, this.grenze)) this.zeitIstUm();
    else if (!this.zeitUm && !this.inPause && istPause(ms)) this.beginnePause();
    else if (this.inPause && !istPause(ms)) this.beendePause();
    this.zeigeZeit(ms);
  }

  zeigeZeit(ms) {
    const chip = this.$('#zeitchip');
    if (!chip) return;
    chip.hidden = false;
    const text = this.zeitUm ? 'Schulzeit für heute um' : this.inPause ? `Pause: noch ${uhrText(pauseNoch(ms))}` : `Pause in ${Math.ceil(bisPause(ms) / 60000)} Min.`;
    if (chip.dataset.text === text) return;
    chip.dataset.text = text;
    chip.classList.toggle('pause', Boolean(this.inPause));
    chip.innerHTML = `<span>${esc(text)}</span>${this.inPause ? `${this.heftWarOffen ? '<button type="button" id="ueben">Weiter üben</button>' : ''}<button type="button" id="spielen">Spielen</button>` : ''}`;
    const spielen = chip.querySelector('#spielen'), ueben = chip.querySelector('#ueben');
    if (spielen) spielen.onclick = () => this.zeigePausenwahl();
    if (ueben) ueben.onclick = () => this.weiterUeben();
  }

  // Das Heft geht zu (Pause), und alles, was offen war, bleibt, wie es ist.
  heftWeg() {
    const heft = this.$('#heft');
    this.heftWarOffen = !heft.hidden;
    if (!this.heftWarOffen) return;
    this.gemerkteTastatur = this.tastatur;
    this.tastatur = null;
    heft.hidden = true;
    this.$('#seitenleiste').hidden = true;
  }

  heftZurueck() {
    if (!this.heftWarOffen) return;
    this.heftWarOffen = false;
    this.$('#blasen').innerHTML = ''; // beim Lösen ist Ruhe
    this.$('#heft').hidden = false;
    this.$('#seitenleiste').hidden = false;
    this.tastatur = this.gemerkteTastatur;
  }

  // Nach zehn Minuten Arbeit klingelt es: fünf Minuten Pause. Das Heft geht zu. Das Kind entscheidet selbst, wo und
  // wie es die Pause verbringt: weiter üben, Memory oder Doppelt spielen, so oft es will, oder im Klassenzimmer
  // bleiben und die anderen etwas fragen.
  beginnePause() {
    this.inPause = true;
    this.schweige();
    this.heftWeg();
    this.$('.raum').classList.add('pause');
    this.$('#blasen .fragen')?.remove();
    this.laerm.stillBis = 0;
    this.klingelt();
    this.blase(LEHRERIN.name, lehrerinSagt(this.zufall, 'pause'));
    this.zeigePausenwahl();
  }

  // Die Pause ist vorbei. Läuft gerade ein Spiel oder steht sein Ergebnis da, geht es danach weiter.
  beendePause() {
    this.inPause = false;
    if (this.spielLaeuft || this.ergebnisOffen) return;
    this.nachPause();
  }

  // In der Pause weiter üben: Das Heft geht wieder auf, wie es war. War es zu, öffnet der Knopf unter dem eigenen
  // Platz eine Seite wie sonst.
  weiterUeben() {
    this.$('#karte').hidden = true;
    this.heftZurueck();
    this.$('#zeitchip').dataset.text = '';
  }

  nachPause() {
    const karte = this.$('#karte');
    karte.hidden = true;
    karte.innerHTML = '';
    this.$('.raum').classList.remove('pause');
    if (this.zeitUm) return this.heftZurueck();
    const satz = lehrerinSagt(this.zufall, 'pauseEnde');
    if (this.heftWarOffen || !this.$('#heft').hidden) {
      this.heftZurueck();
      this.fluester(LEHRERIN.name, satz, { ms: 4200 });
    } else {
      this.klingelt();
      this.blase(LEHRERIN.name, satz);
    }
    return undefined;
  }

  klingelt() {
    const k = document.createElement('div');
    k.className = 'klingel';
    k.textContent = 'Es klingelt!';
    this.$('#blasen').append(k);
    setTimeout(() => k.remove(), 2200 * Math.max(this.tempo, 0.2));
  }

  // Die Schulzeit für heute ist um. Eine angefangene Seite darf noch fertig werden; sonst endet die Stunde gleich.
  zeitIstUm() {
    this.zeitUm = true;
    if (this.inPause) {
      this.inPause = false;
      this.spielEnde?.();
      this.ergebnisOffen = false;
      this.nachPause();
    }
    const satz = lehrerinSagt(this.zufall, 'zeitUm');
    if (!this.$('#heft').hidden) this.fluester(LEHRERIN.name, satz, { ms: 9000 });
    else this.blase(LEHRERIN.name, satz, { ms: 6000 });
    this.zeitUmLos?.(ZEIT_UM);
  }

  // Die Pause: im Klassenzimmer bleiben oder ein Spiel allein auf Zeit.
  zeigePausenwahl() {
    if (!this.inPause || this.spielLaeuft || this.ergebnisOffen) return;
    const karte = this.$('#karte'), best = (s) => this.schule.spiele[s]?.best;
    karte.hidden = false;
    karte.innerHTML = `<div class="pausenwahl"><h2>Pause</h2><p>Fünf Minuten. Du entscheidest: weiter üben, etwas spielen oder im Klassenzimmer die anderen etwas fragen.</p><div class="spiele">
      <button type="button" data-spiel="memory"><span class="titel">Memory</span><span>8 Paare finden</span><span class="rekord">${best('memory') ? `Rekord ${sekunden(best('memory').ms)}` : 'Noch kein Rekord'}</span></button>
      <button type="button" data-spiel="doppelt"><span class="titel">Doppelt</span><span>Das gleiche Bild finden, ${DOPPELT.runden} Runden</span><span class="rekord">${best('doppelt') ? `Rekord ${sekunden(best('doppelt').ms)}` : 'Noch kein Rekord'}</span></button></div>
      <div class="reihe mitte"><button type="button" id="weiterUeben">Weiter üben</button><button type="button" class="abgeben" id="imKlassenzimmer">Im Klassenzimmer bleiben</button></div></div>`;
    for (const b of karte.querySelectorAll('[data-spiel]')) b.onclick = () => this.pausenSpiel(b.dataset.spiel);
    karte.querySelector('#weiterUeben').onclick = () => this.weiterUeben();
    karte.querySelector('#imKlassenzimmer').onclick = () => { karte.hidden = true; };
  }

  // Ein Spiel allein, auf Zeit. Danach noch eins, zurück ins Klassenzimmer oder, wenn die Pause um ist, an die Arbeit.
  async pausenSpiel(spiel) {
    const karte = this.$('#karte');
    this.spielLaeuft = true;
    const ergebnis = spiel === 'memory' ? await this.memory(karte) : await this.doppelt(karte);
    this.spielLaeuft = false;
    this.spielEnde = null;
    if (!ergebnis || !this.el.isConnected) return;
    const { rekord, vorher } = verbucheSpiel(this.schule, spiel, ergebnis, heute(new Date(this.jetzt())));
    this.sichere();
    const zeiten = this.schule.spiele[spiel].zeiten.slice(-5).reverse(), noch = this.inPause;
    this.ergebnisOffen = true;
    karte.innerHTML = `<div class="pausenwahl"><h2>${rekord ? 'Neuer Rekord!' : 'Geschafft'}</h2>
      <p class="gross">${sekunden(ergebnis.ms)}</p><p>${spiel === 'memory' ? `${ergebnis.zuege} Züge, ${ergebnis.fehler} ohne Paar` : `${ergebnis.fehler} Fehler (je 2 s dazu)`}</p>
      <p>${rekord && vorher ? `Alter Rekord: ${sekunden(vorher.ms)}` : !rekord ? `Rekord: ${sekunden(this.schule.spiele[spiel].best.ms)}` : ''}</p>
      <p class="leise">Zuletzt: ${zeiten.map((z) => sekunden(z.ms)).join(' · ')}</p>
      <div class="reihe mitte">${noch ? '<button type="button" id="nochEins">Noch ein Spiel</button>' : ''}<button type="button" class="abgeben" id="zurueck">${noch ? 'Ins Klassenzimmer' : 'Pause vorbei: zurück an die Arbeit'}</button></div></div>`;
    await new Promise((r) => {
      karte.querySelector('#zurueck').onclick = () => r();
      const nochEins = karte.querySelector('#nochEins');
      if (nochEins) nochEins.onclick = () => r('noch');
    }).then((w) => {
      this.ergebnisOffen = false;
      if (w === 'noch' && this.inPause) return this.zeigePausenwahl();
      karte.hidden = true;
      if (!this.inPause) this.nachPause();
      return undefined;
    });
  }

  // ---------- Eine Stunde

  // Eine Stunde: Tafel, drei fertige Seiten, Schluss. Es liegen bis zu drei Seiten offen (schule.offen, PLAETZE:
  // normal, Stern, Fehler). Eine Seite geht erst weg, wenn sie ganz abgearbeitet ist; dann legt Frau Eule gleich eine
  // neue auf ihren Platz und schreibt die Seiten an die Tafel. Geht das Kind mitten in einer Seite ins
  // Klassenzimmer, bleibt sie offen, wie sie ist, und es darf auch eine andere nehmen. Die Uhr läuft mit: Nach zehn Minuten Arbeit kommen fünf Minuten
  // Pause, und ist die Schulzeit des Tages um, endet die Stunde, sobald keine Seite mehr im Heft offen ist.
  async stunde() {
    this.zeigeKlasse();
    this.geliehen = null;
    this.zeitUm = false;
    this.inPause = false;
    fuelleSeiten(this.schule, this.zufall);
    this.sichere();
    this.starteUhr();
    await this.warte(800);
    await this.tafel(this.schule.offen);
    this.starteGemurmel();
    const ergebnisse = [];
    let gefragt = false;
    while (ergebnisse.length < OFFENE_SEITEN && !this.zeitUm) {
      // Die Frage an das Kind kommt nach der ersten fertigen Seite, im Klassenzimmer.
      if (ergebnisse.length === 1 && !gefragt) { gefragt = true; await Promise.race([this.planeBitte(1500), this.zeitUmP]); await this.warte(1800); }
      if (this.zeitUm) break;
      const k = await Promise.race([this.zumHeft(this.schule.offen), this.zeitUmP]);
      if (k === ZEIT_UM) break;
      const seite = this.schule.offen[k];
      const w = await this.spieleSeite(seite);
      if (!w) { this.sichere(); continue; } // ins Klassenzimmer: Die Seite bleibt offen, mit allen Antworten.
      const n = verbucheSeite(this.schule, { typ: seite.typ, nr: seite.nr, niveau: seite.niveau, punkte: w.punkte, max: w.max, erste: w.erste }, heute(new Date(this.jetzt())));
      verbucheHeft(this.schule, seite, w, n, heute(new Date(this.jetzt())));
      legeWeg(this.schule, seite);
      const neu = fuelleSeiten(this.schule, this.zufall);
      this.sichere();
      await this.zeigeKorrektur(seite, w, n);
      ergebnisse.push({ typ: seite.typ, nr: seite.nr, niveau: seite.niveau, warum: seite.warum, ...w, note: n });
      if (ergebnisse.length < OFFENE_SEITEN && !this.zeitUm) await this.legeNach(seite, neu);
    }
    this.raeumeSeitenwahl();
    clearTimeout(this.bitteUhr);
    this.stoppeGemurmel();
    // Eine Pause, die noch läuft, geht im Klassenzimmer zu Ende; die Stunde ist dann vorbei.
    if (this.inPause && !this.zeitUm) await new Promise((r) => { const w = setInterval(() => { if (!this.inPause && !this.spielLaeuft && !this.ergebnisOffen) { clearInterval(w); r(); } }, 300 * Math.max(this.tempo, 0.1)); });
    this.stoppeUhr();
    if (ergebnisse.length === OFFENE_SEITEN) this.schule.stunden += 1;
    this.sichere();
    return this.schluss(ergebnisse);
  }

  raeumeSeitenwahl() {
    this.$('#blasen .seitenwahl')?.remove();
    const p = this.$('#meinPlatz');
    p?.classList.remove('lockt');
    if (p) p.onclick = null;
  }

  // Unter dem eigenen Platz steht je offene Seite ein Knopf; eine angefangene sagt das dazu. Liefert den Index der
  // gewählten Seite. Ein Tipp auf das Heft nimmt die angefangene, sonst die erste.
  zumHeft(seiten = [{}]) {
    const p = this.$('#meinPlatz'), angefangen = (s) => Boolean(s.stand?.some((a) => a.some((st) => st.erledigt || st.fehlversuche)) || s.eingaben?.some((a) => a.some((e) => e.length)));
    p.classList.add('lockt');
    const wahl = document.createElement('div');
    wahl.className = 'blase hinweis seitenwahl';
    Object.assign(wahl.style, Schule.ort([MEIN_PLATZ[0], MEIN_PLATZ[1] + 110]));
    wahl.innerHTML = seiten.map((s, k) => `<button type="button" data-k="${k}">Seite ${s.nr}${s.typ ? ` <small>${esc(seitenName(s.typ))}${angefangen(s) ? ' · angefangen' : ''}</small>` : ''}</button>`).join('')
      + (this.fragenOffen ? '<p class="tipp">Oder tipp ein Kind an und frag es etwas.</p>' : '');
    this.$('#blasen').append(wahl);
    return new Promise((fertig) => {
      const nimm = (k) => {
        p.onclick = null;
        p.classList.remove('lockt');
        wahl.remove();
        fertig(k);
      };
      for (const b of wahl.querySelectorAll('[data-k]')) b.onclick = () => nimm(Number(b.dataset.k));
      p.onclick = () => nimm(Math.max(0, seiten.findIndex(angefangen)));
    });
  }

  // ---------- Übungsseite

  // Zeigt die Seite (docs/schule.md#hilfen). Das Häkchen bestätigt eine Antwort nur; ob sie stimmt, sagt erst die
  // Korrektur nach „Abgeben“, wie bei einer Klassenarbeit. Grüne Antworten sind fest, Hilfe 1 und 2 lassen sich
  // sofort aufklappen. Rote bekommen die nächste Hilfe (Hilfe 1, dann Hilfe 2) und dürfen verbessert und noch einmal
  // abgegeben werden, insgesamt dreimal; danach steht die Lösung zum Ansehen. Sind alle Teile erledigt, liefert
  // „Fertig“ die Wertung. Antworten, Versuche und Abgaben stehen an der Seite selbst (seite.eingaben, seite.stand,
  // seite.abgaben), damit eine offene Seite gespeichert ist; „Klassenzimmer“ legt sie so weg und liefert null.
  spieleSeite(seite) {
    this.seite = seite; // für Tests und Bildschirmfotos
    const heft = this.$('#heft'), leiste = this.$('#seitenleiste');
    heft.hidden = false;
    leiste.hidden = false;
    this.$('#blasen').innerHTML = '';
    this.$('#fluester').innerHTML = ''; // beim Lösen ist Ruhe
    this.schweige();
    // eingaben[a][t]: Text bei 'zahl', Liste bei 'alle'. stand[a][t]: Fehlversuche, richtig, erledigt.
    const eingaben = (seite.eingaben ??= seite.aufgaben.map((a) => a.teile.map((t) => (t.art === 'alle' ? [] : ''))));
    const stand = (seite.stand ??= seite.aufgaben.map((a) => a.teile.map(() => ({ fehlversuche: 0, richtig: false, erledigt: false }))));
    const felder = [];
    let abgaben = seite.abgaben ?? 0; // wie oft schon abgegeben, höchstens VERSUCHE
    const teilHtml = (a, i, t) => {
      const id = `f-${a}-${i}`;
      felder.push({ a, i, id, art: t.art, teil: t });
      if (t.art === 'alle') return `<div class="teil alle"><span>${esc(t.text)}:</span><span class="chips" data-chips="${id}"></span><button class="feld" id="${id}" type="button" aria-label="Zahl eingeben"></button><button class="haken" type="button" data-pruefe="${id}" aria-label="Fertig mit der Liste">✓</button></div>`;
      const luecke = teileAnLuecke(t.text);
      // Steht die Einheit schon hinter der Lücke („4 kg = ? g“), kommt sie nicht noch einmal ans Feld.
      const einheit = t.einheit && !(luecke && luecke[1].trim().split(' ')[0] === t.einheit);
      const feld = `<button class="feld" id="${id}" type="button" aria-label="Antwort"></button>${einheit ? ` <span class="einheit">${esc(t.einheit)}</span>` : ''}`;
      if (luecke) return `<div class="teil"><span>${esc(luecke[0])}</span>${feld}<span>${esc(luecke[1])}</span></div>`;
      if (/^\d+ [+−·:] \d+( [+−·:] \d+)?$/.test(t.text)) return `<div class="teil rechnung"><span>${esc(t.text)} =</span>${feld}</div>`;
      const wort = /^zahlwort/.test(t.hilfe?.art ?? '');
      return `<div class="teil satz${wort ? ' wort' : ''}"><span>${wort ? zahlwortHtml(t.text) : esc(t.text)}</span>${feld}</div>`;
    };
    heft.innerHTML = `<div class="blatt"><header><span class="seitenzahl">Seite ${seite.nr}</span><span>${esc(seitenName(seite.typ))}</span><span class="sterne" title="Niveau">${sterne(seite.niveau)}</span><button type="button" id="zurKlasse" class="zurklasse">Klassenzimmer</button></header>
      <nav class="aufgnav" aria-label="Aufgaben">${seite.aufgaben.map((_, a) => `<button type="button" data-zu="${a}">${a + 1}</button>`).join('')}</nav>
      ${seite.aufgaben.map((auf, a) => `<section class="aufgabe" data-a="${a}" hidden><div class="nr">${a + 1}</div><div class="inhalt"><p class="titel">${esc(auf.titel)}</p>${aufgabenBild(auf.bild)}
        <div class="teile${auf.teile.length > 2 && !auf.untereinander && auf.teile.every((t) => t.text.length < 22) ? ' spalten' : ''}">${auf.teile.map((t, i) => teilHtml(a, i, t)).join('')}</div><div class="hilfen" data-hilfen="${a}"></div></div>
        <div class="punkte" data-punkte="${a}"></div></section>`).join('')}
      <footer><span id="offen"></span><button type="button" id="naechste" class="abgeben" hidden>Nächste Aufgabe</button><button type="button" id="abgabe" class="abgeben" hidden>Abgeben</button></footer></div>`;
    heft.scrollTop = 0;

    // Es steht immer nur eine Aufgabe im Heft (aufg), damit Aufgabe, Ziffernblock und Hilfe auch auf kleinen
    // Bildschirmen Platz haben. Oben springen Knöpfe zu jeder Aufgabe.
    let aktiv = 0, aufg = 0;
    const feldEl = (f) => heft.querySelector(`#${f.id}`);
    // Offen ist ein Teil, der noch nicht erledigt ist und (noch einmal) eine Antwort braucht.
    const istOffen = (f) => !stand[f.a][f.i].erledigt && !(f.art === 'alle' ? eingaben[f.a][f.i].length : eingaben[f.a][f.i] !== '');
    const alleErledigt = () => stand.every((a) => a.every((st) => st.erledigt));
    const offen = () => felder.filter(istOffen);
    const offenIn = (a) => felder.map((f, k) => k).filter((k) => felder[k].a === a && istOffen(felder[k]));
    const zeigeAufgabe = (a) => {
      aufg = a;
      for (const sec of heft.querySelectorAll('.aufgabe')) sec.hidden = Number(sec.dataset.a) !== a;
      aktiv = offenIn(a)[0] ?? -1;
      this.alleNeu = '';
      heft.scrollTop = 0;
    };
    const naechstes = () => {
      const l = offenIn(aufg);
      aktiv = l.find((k) => k > aktiv) ?? l[0] ?? -1;
      this.alleNeu = '';
    };
    const zurNaechsten = () => {
      const a = seite.aufgaben.map((_, x) => x).find((x) => x > aufg && offenIn(x).length) ?? seite.aufgaben.map((_, x) => x).find((x) => offenIn(x).length);
      if (a != null) zeigeAufgabe(a);
    };
    const zeichne = () => {
      for (const [k, f] of felder.entries()) {
        const el = feldEl(f), w = eingaben[f.a][f.i], st = stand[f.a][f.i];
        el?.classList.toggle('aktiv', k === aktiv);
        if (f.art === 'alle') {
          if (!st.erledigt) el.textContent = k === aktiv ? this.alleNeu ?? '' : '';
          if (st.erledigt && st.fehlversuche >= 3) heft.querySelector(`[data-chips="${f.id}"]`).classList.add('loesung');
          heft.querySelector(`[data-chips="${f.id}"]`).innerHTML = w.map((z, j) => `<button type="button" class="chip${st.falsch?.includes(z) ? ' falsch' : ''}${st.erledigt ? (f.teil.antwort.includes(z) ? ' gut' : ' falsch') : ''}" data-j="${j}"${st.erledigt ? ' disabled' : ''}>${z}</button>`).join('');
          for (const c of heft.querySelectorAll(`[data-chips="${f.id}"] .chip:not([disabled])`)) c.onclick = () => { w.splice(Number(c.dataset.j), 1); zeichne(); vielleichtFertig(); };
        } else if (!st.erledigt) el.textContent = w || (st.alt ?? '');
      }
      const f = felder[aktiv], rest = offen().length;
      // Das Häkchen bestätigt; nur beim Sammeln einer Liste nimmt es erst die getippte Zahl dazu.
      const ok = this.$('#tasten [data-t="ok"]');
      ok.textContent = f?.art === 'alle' && this.alleNeu ? 'Dazu' : '✓';
      ok.classList.toggle('dazu', ok.textContent === 'Dazu');
      for (const b of heft.querySelectorAll('[data-zu]')) {
        const a = Number(b.dataset.zu);
        b.className = `${a === aufg ? 'jetzt ' : ''}${offenIn(a).length ? '' : stand[a].every((st) => st.erledigt) ? 'erledigt' : 'beantwortet'}`; // grün erst nach der Korrektur
      }
      const weiter = heft.querySelector('#naechste');
      if (weiter) weiter.hidden = !(f == null && rest);
      const abgabe = heft.querySelector('#abgabe');
      if (abgabe) {
        abgabe.hidden = rest > 0 || alleErledigt();
        abgabe.textContent = abgaben ? `Nochmal abgeben (${abgaben + 1}. Mal)` : 'Abgeben';
      }
      heft.querySelector('#offen')?.replaceChildren(rest ? (abgaben ? `Noch ${rest} zu verbessern` : `Noch ${rest} offen`) : '');
    };

    // Die Hilfe unter der Aufgabe, je Teil eine Zeile; die neue Stufe ersetzt die alte.
    const hilfeZeile = (f) => {
      const box = heft.querySelector(`[data-hilfen="${f.a}"]`);
      let el = box.querySelector(`[data-teil="${f.i}"]`);
      if (!el) { el = document.createElement('div'); el.dataset.teil = f.i; box.append(el); }
      return el;
    };
    const mehrere = (f) => seite.aufgaben[f.a].teile.length > 1;
    const zeigeHilfe = (f, h) => {
      if (!h) return heft.querySelector(`[data-hilfen="${f.a}"] [data-teil="${f.i}"]`)?.remove();
      const el = hilfeZeile(f);
      el.className = `hilfe stufe${h.stufe}`;
      el.innerHTML = hilfeHtml(f.teil, h, mehrere(f));
    };
    // Nach einer richtigen Antwort: Hilfe 1 und Hilfe 2 lassen sich sofort aufklappen, in beliebiger Reihenfolge.
    const zeigeWeg = (f) => {
      if (!wegNachRichtig(f.teil)) return zeigeHilfe(f, null);
      const el = hilfeZeile(f);
      el.className = 'hilfe richtig';
      el.innerHTML = hilfeKnoepfeHtml(f.teil, mehrere(f));
      for (const b of el.querySelectorAll('[data-stufe]')) {
        b.onclick = () => {
          const s = Number(b.dataset.stufe), auf = b.classList.toggle('offen');
          for (const x of el.querySelectorAll('[data-stufe]')) if (x !== b) x.classList.remove('offen');
          el.querySelector('.weg').innerHTML = auf ? hilfeHtml(f.teil, hilfeNach(f.teil, s, null), false) : '';
        };
      }
      return undefined;
    };
    // Prüft einen Teil bei jedem Abgeben: die erste Abgabe ist der erste Versuch, jede weitere der nächste.
    // Verbesserung als nächster.
    const pruefeFeld = (f) => {
      const st = stand[f.a][f.i], el = feldEl(f), eingabe = eingaben[f.a][f.i];
      if (f.art === 'alle' ? !eingabe.length : eingabe === '') return naechstes();
      const p = pruefe(f.teil, eingabe);
      if (p.richtig) {
        Object.assign(st, { richtig: true, erledigt: true });
        el.classList.remove('falsch');
        el.classList.add('gut');
        el.disabled = true;
        if (f.art === 'alle') { el.remove(); heft.querySelector(`[data-pruefe="${f.id}"]`)?.remove(); } else el.textContent = eingabe;
        zeigeWeg(f);
        return naechstes();
      }
      st.fehlversuche += 1;
      const h = hilfeNach(f.teil, st.fehlversuche, f.art === 'alle' ? null : eingabe);
      if (f.art === 'alle') {
        st.falsch = p.falsch;
        h.zusatz = st.fehlversuche < 3 ? [p.falsch.length ? `${p.falsch.length} ${p.falsch.length === 1 ? 'passt' : 'passen'} nicht.` : '', p.fehlt.length ? `Es ${p.fehlt.length === 1 ? 'fehlt noch eine' : `fehlen noch ${p.fehlt.length}`}.` : ''].join(' ').trim() : '';
      }
      zeigeHilfe(f, h);
      el.classList.remove('wackelt');
      void el.offsetWidth;
      el.classList.add('wackelt');
      if (st.fehlversuche >= 3) {
        st.erledigt = true;
        el.disabled = true;
        if (f.art === 'alle') {
          eingaben[f.a][f.i] = [...f.teil.antwort];
          el.remove();
          heft.querySelector(`[data-pruefe="${f.id}"]`)?.remove();
        } else { el.textContent = f.teil.antwort; el.classList.add('loesung'); }
        return naechstes();
      }
      if (f.art !== 'alle') {
        // Die rote Antwort bleibt sichtbar, bis das Kind die erste neue Ziffer tippt.
        el.classList.add('falsch');
        st.alt = eingabe;
        eingaben[f.a][f.i] = '';
      }
      return undefined;
    };

    // Eine angefangene Seite zeigt wieder, was schon war: grüne Antworten mit ihrem Weg, gelöste mit der Lösung, rote
    // mit der Hilfe, die sie zuletzt bekamen.
    const stelleWiederHer = () => {
      if (abgaben) heft.querySelector('.blatt').classList.add('abgegeben');
      for (const f of felder) {
        const st = stand[f.a][f.i], el = feldEl(f), alle = f.art === 'alle';
        if (st.erledigt) {
          el.disabled = true;
          if (alle) { el.remove(); heft.querySelector(`[data-pruefe="${f.id}"]`)?.remove(); }
          if (st.richtig) {
            el.classList.add('gut');
            if (!alle) el.textContent = eingaben[f.a][f.i];
            zeigeWeg(f);
          } else {
            zeigeHilfe(f, hilfeNach(f.teil, st.fehlversuche, alle ? null : eingaben[f.a][f.i]));
            if (!alle) { el.textContent = f.teil.antwort; el.classList.add('loesung'); }
          }
        } else if (st.fehlversuche) {
          zeigeHilfe(f, hilfeNach(f.teil, st.fehlversuche, alle ? null : st.alt ?? null));
          if (!alle && st.alt != null) el.classList.add('falsch');
        }
      }
    };

    return new Promise((fertig) => {
      const vielleichtFertig = () => {
        const w = werteVersuche(seite, stand);
        for (const [a, wa] of w.aufgaben.entries()) if (stand[a].every((st) => st.erledigt)) heft.querySelector(`[data-punkte="${a}"]`).innerHTML = `<span>${zahlText(wa.punkte)}</span><small>/ ${wa.max}</small>`;
        if (!alleErledigt()) return;
        this.tastatur = null;
        const fuss = heft.querySelector('footer');
        fuss.innerHTML = '<button type="button" id="fertig" class="abgeben">Fertig</button>';
        fuss.scrollIntoView({ block: 'end', behavior: 'smooth' });
        fuss.querySelector('#fertig').onclick = () => { heft.querySelector('#zurKlasse')?.remove(); fertig({ ...w, eingaben }); };
      };
      // Abgeben: Jetzt erst werden die Antworten geprüft, die noch nicht erledigt sind. Rote bekommen die nächste
      // Hilfe und werden wieder frei; nach der dritten Abgabe steht die Lösung, und es bleibt nur das Ansehen.
      const gibAb = () => {
        if (offen().length || alleErledigt()) return;
        abgaben += 1;
        seite.abgaben = abgaben;
        heft.querySelector('.blatt').classList.add('abgegeben');
        for (const f of felder) {
          feldEl(f)?.classList.remove('aktiv');
          if (!stand[f.a][f.i].erledigt) pruefeFeld(f);
        }
        const rot = seite.aufgaben.map((_, x) => x).find((x) => offenIn(x).length);
        zeigeAufgabe(rot ?? 0);
        zeichne();
        vielleichtFertig();
        this.sichere();
      };
      this.gibAb = gibAb; // für Tests
      const taste = (t) => {
        const f = felder[aktiv];
        if (!f) {
          if (t === 'ok') {
            if (offen().length) zurNaechsten();
            else heft.querySelector('footer')?.scrollIntoView({ block: 'end', behavior: 'smooth' });
            zeichne();
          }
          return;
        }
        const st = stand[f.a][f.i];
        if (f.art === 'alle') {
          const liste = eingaben[f.a][f.i];
          if (t === 'ok') {
            if (this.alleNeu) { if (!liste.includes(Number(this.alleNeu))) liste.push(Number(this.alleNeu)); this.alleNeu = ''; } else naechstes();
          } else if (t === 'weg') this.alleNeu = (this.alleNeu ?? '').slice(0, -1);
          else if ((this.alleNeu ?? '').length < 4) this.alleNeu = (this.alleNeu ?? '') + t;
        } else if (t === 'ok') naechstes();
        else {
          if (st.alt != null) { feldEl(f).classList.remove('falsch', 'wackelt'); delete st.alt; }
          if (t === 'weg') eingaben[f.a][f.i] = eingaben[f.a][f.i].slice(0, -1);
          else if (eingaben[f.a][f.i].length < MAX_ZIFFERN) eingaben[f.a][f.i] += t;
        }
        zeichne();
        vielleichtFertig();
      };
      // Beim Lösen lässt sich jede Antwort bis zum Abgeben ändern, in der Korrektur nur, was noch offen ist.
      for (const [k, f] of felder.entries()) feldEl(f).onclick = () => { if (stand[f.a][f.i].erledigt) return; this.alleNeu = ''; aktiv = k; zeichne(); };
      for (const b of heft.querySelectorAll('[data-pruefe]')) b.onclick = () => {
        const k = felder.findIndex((f) => f.id === b.dataset.pruefe);
        aktiv = k;
        if (this.alleNeu) taste('ok');
        naechstes();
        zeichne();
        vielleichtFertig();
      };
      for (const b of heft.querySelectorAll('[data-zu]')) b.onclick = () => { zeigeAufgabe(Number(b.dataset.zu)); zeichne(); };
      heft.querySelector('#naechste').onclick = () => { zurNaechsten(); zeichne(); };
      heft.querySelector('#abgabe').onclick = gibAb;
      // Ins Klassenzimmer: Die Seite bleibt offen, wie sie ist, mit allen Antworten. Unter dem eigenen Platz lassen
      // sich dann alle offenen Seiten wählen.
      heft.querySelector('#zurKlasse').onclick = () => {
        this.tastatur = null;
        heft.hidden = true;
        leiste.hidden = true;
        fertig(null);
      };
      this.zeigeTasten(taste);
      stelleWiederHer();
      const angefangen = seite.aufgaben.map((_, x) => x).find((x) => offenIn(x).length || stand[x].some((st) => !st.erledigt));
      zeigeAufgabe(angefangen ?? 0);
      this.pruefeTeil = (a, i, eingabe) => { const k = felder.findIndex((f) => f.a === a && f.i === i); zeigeAufgabe(a); aktiv = k; eingaben[a][i] = eingabe; taste('ok'); }; // für Tests
      zeichne();
      vielleichtFertig();
    });
  }

  // Der Ziffernblock rechts. Auch eine echte Tastatur geht.
  zeigeTasten(taste) {
    const t = this.$('#tasten');
    t.innerHTML = `${['7', '8', '9', '4', '5', '6', '1', '2', '3', 'weg', '0', 'ok'].map((k) => `<button type="button" data-t="${k}" class="${k === 'ok' ? 'ok' : k === 'weg' ? 'weg' : ''}">${k === 'weg' ? '⌫' : k === 'ok' ? '✓' : k}</button>`).join('')}`;
    for (const k of t.querySelectorAll('button')) k.onclick = () => taste(k.dataset.t);
    this.tastatur = (e) => {
      if (/^\d$/.test(e.key)) taste(e.key);
      else if (e.key === 'Backspace') taste('weg');
      else if (e.key === 'Enter') taste('ok');
    };
    if (!this.tastenHoerer) {
      this.tastenHoerer = (e) => this.tastatur?.(e);
      document.addEventListener('keydown', this.tastenHoerer);
    }
  }

  // Die Wertung der Seite: Punkte, Note und ein Satz der Lehrerin.
  async zeigeKorrektur(seite, w, n) {
    const heft = this.$('#heft'), f = heft.querySelector('footer');
    f.innerHTML = `<div class="ergebnis"><span>${zahlText(w.punkte)} von ${w.max} Punkten</span><span class="note" title="${NOTENWORT[n]}">${n}</span>
      <span class="kommentar">${esc(korrektur(this.zufall, n))}</span></div><button type="button" class="abgeben" id="weiter">Weiter</button>`;
    f.scrollIntoView({ block: 'end', behavior: 'smooth' });
    this.$('#tasten').innerHTML = `<div class="note-gross"><small>Seite ${seite.nr}</small><span>${n}</span><small>${NOTENWORT[n]}</small></div>`;
    await new Promise((r) => { f.querySelector('#weiter').onclick = r; });
    heft.hidden = true;
    this.$('#seitenleiste').hidden = true;
  }


  // ---------- Pause

  // Memory: 16 Karten, zwei aufdecken, bei einem Paar bleiben sie offen. Die Zeit läuft ab dem ersten Tipp.
  memory(karte) {
    const karten = memoryKarten(this.zufall);
    karte.innerHTML = `<div class="spielfeld"><div class="anzeige"><span>Memory</span><span id="zeit">0,0 s</span><span id="zuege">0 Züge</span></div>
      <div class="memory">${karten.map((b, i) => `<button type="button" class="mkarte" data-i="${i}"><span class="vorn">${bildchen(b)}</span></button>`).join('')}</div></div>`;
    return new Promise((fertig) => {
      let start = null, offen = [], paare = 0, zuege = 0, fehler = 0, sperre = false;
      const anzeige = setInterval(() => { if (start) karte.querySelector('#zeit').textContent = sekunden(this.jetzt() - start); }, 100);
      this.spielEnde = () => { clearInterval(anzeige); fertig(null); }; // abgebrochen, wenn die Schulzeit um ist
      for (const k of karte.querySelectorAll('.mkarte')) {
        k.onclick = () => {
          if (sperre || k.classList.contains('auf')) return;
          start ??= this.jetzt();
          k.classList.add('auf');
          offen.push(k);
          if (offen.length < 2) return;
          zuege += 1;
          karte.querySelector('#zuege').textContent = `${zuege} ${zuege === 1 ? 'Zug' : 'Züge'}`;
          const [a, b] = offen;
          offen = [];
          if (karten[a.dataset.i] === karten[b.dataset.i]) {
            a.classList.add('paar');
            b.classList.add('paar');
            paare += 1;
            if (paare === karten.length / 2) {
              clearInterval(anzeige);
              setTimeout(() => fertig({ ms: this.jetzt() - start, fehler, zuege }), 500 * this.tempo);
            }
          } else {
            fehler += 1;
            sperre = true;
            setTimeout(() => { a.classList.remove('auf'); b.classList.remove('auf'); sperre = false; }, 800 * this.tempo);
          }
        };
      }
    });
  }

  // Doppelt: Zwei Karten, genau ein Bild ist auf beiden. Tippen auf das Bild, dann kommt die nächste Karte.
  doppelt(karte) {
    const folge = doppeltKarten(this.zufall);
    let runde = 0, fehler = 0, start = null;
    karte.innerHTML = `<div class="spielfeld voll"><div class="anzeige"><span>Doppelt</span><span id="zeit">0,0 s</span><span id="runde"></span><span id="fehler">0 Fehler</span></div>
      <div class="doppelt"><div class="dkarte" id="links"></div><div class="dkarte" id="rechts"></div></div></div>`;
    // Lage und Größe der Bilder wie bei „Gleiches Bild finden“ im Kinderzimmer (js/quer/bildkarte.js).
    const zeichne = (el, bilder) => {
      el.innerHTML = bilder.map((b, j) => {
        const { links, oben, breite } = bildProzent(bilder.length, j);
        return `<button type="button" class="dbild" data-b="${b}" style="left:${links}%;top:${oben}%;width:${breite}%;height:${breite}%;transform:translate(-50%,-50%) rotate(${Math.floor(this.zufall() * 360)}deg)">${bildchen(b)}</button>`;
      }).join('');
    };
    return new Promise((fertig) => {
      const anzeige = setInterval(() => { if (start) karte.querySelector('#zeit').textContent = sekunden(this.jetzt() - start); }, 100);
      this.spielEnde = () => { clearInterval(anzeige); fertig(null); };
      const neueRunde = () => {
        karte.querySelector('#runde').textContent = `Runde ${runde + 1} von ${DOPPELT.runden}`;
        zeichne(karte.querySelector('#links'), folge[runde]);
        zeichne(karte.querySelector('#rechts'), folge[runde + 1]);
        const richtig = gemeinsam(folge[runde], folge[runde + 1])[0];
        for (const b of karte.querySelectorAll('.dbild')) {
          b.onclick = () => {
            start ??= this.jetzt();
            if (Number(b.dataset.b) === richtig) {
              runde += 1;
              if (runde === DOPPELT.runden) {
                clearInterval(anzeige);
                const ms = this.jetzt() - start;
                return fertig({ ms: doppeltZeit(ms, fehler), fehler });
              }
              neueRunde();
            } else {
              fehler += 1;
              karte.querySelector('#fehler').textContent = `${fehler} Fehler`;
              b.classList.add('daneben');
              setTimeout(() => b.classList.remove('daneben'), 400);
            }
          };
        }
      };
      // Die Uhr beginnt sofort: Beim ersten Bild sieht man ja schon beide Karten.
      start = this.jetzt();
      neueRunde();
    });
  }

  // ---------- Schluss und Notenheft

  async schluss(ergebnisse) {
    const um = this.zeitUm;
    this.zeigeKlasse();
    await this.warte(500);
    if (this.geliehen) {
      this.blase(this.geliehen.wer, zurueckGeben(this.zufall));
      await this.warte(2600);
    }
    this.blase(LEHRERIN.name, lehrerinSagt(this.zufall, 'ende'));
    await this.warte(1800);
    const karte = this.$('#karte');
    karte.hidden = false;
    karte.innerHTML = `<div class="pausenwahl"><h2>${um ? 'Schulzeit für heute um' : 'Stunde vorbei'}</h2>
      ${ergebnisse.length ? `<table class="noten">${ergebnisse.map((e) => `<tr><td>Seite ${e.nr}</td><td>${esc(seitenName(e.typ))}</td><td>${String(e.punkte).replace('.', ',')} / ${e.max}</td><td class="note">${e.note}</td></tr>`).join('')}</table>` : ''}
      <p>Gesamtnote bisher: <b>${alsText(gesamtNote(this.schule))}</b></p>${um ? '<p class="leise">Morgen geht es weiter.</p>' : ''}
      <div class="reihe"><button type="button" id="notenheft">Notenheft</button>${um ? '' : '<button type="button" class="abgeben" id="nochmal">Noch eine Stunde</button>'}</div></div>`;
    return new Promise((r) => {
      if (!um) karte.querySelector('#nochmal').onclick = () => r('nochmal');
      karte.querySelector('#notenheft').onclick = () => r('notenheft');
    });
  }
}

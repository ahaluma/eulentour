// Die Schule im Browser (docs/schule.md): Klassenzimmer, Tafel, Übungsseiten mit Ziffernblock, Korrektur mit
// Note, Bleistift-Frage, „Ruhe bitte“, Pause mit Memory oder Doppelt auf Zeit und das Notenheft. Alles, was
// gerechnet oder gemerkt wird, steht in den reinen Modulen daneben; hier ist nur das Bild und die Bedienung.
import { TYPEN, TYP_IDS, baueSeite } from './aufgaben.js';
import { hilfeNach, pruefe, werteVersuche, wegNachRichtig } from './hilfen.js';
import { notenheftHtml } from './notenheft.js';
import { esc, aufgabenBild, hilfeHtml, hilfeKnoepfeHtml, teileAnLuecke, zahlwortHtml } from './heftansicht.js';

export { notenheftHtml };
import { planeSeiten, seitenNummer, verbucheSeite, verbucheHeft, verbucheSpiel, typStand, gesamtNote, alsText, NOTENWORT, sekunden } from './noten.js';
import { MITSCHUELER, LEHRERIN, neuerLaerm, sagtWas, darfReden, naechsterSprecher, gemurmel, bitte, antworte, lehrerinSagt, korrektur, zurueckGeben, FRAGEN, gespraech, LAERM } from './klasse.js';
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

export class Schule {
  // wurzel: das Element, in das die Schule zeichnet. schule: der Stand (daten.schule). tempo: 1 oder 0,03.
  // sprecher: die Sprachausgabe des Rahmens (js/quer/sprechen.js); ohne sie bleiben die Sprechblasen stumm.
  constructor(wurzel, schule, { sichere = () => {}, zufall = Math.random, tempo = 1, jetzt = () => Date.now(), sprecher = null } = {}) {
    this.schule = schule;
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
    this.stoppeGemurmel();
    clearTimeout(this.bitteUhr);
    this.el.remove();
  }

  // ---------- Klassenzimmer

  zeigeKlasse() {
    this.el.innerHTML = `<div class="raum">${klassenzimmer(new Date(this.jetzt()))}<div id="blasen"></div>
      <div id="heft" hidden></div><div id="seitenleiste" hidden><div id="fluester"></div><div id="tasten"></div></div>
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
  // gearbeitet wird, und nur ein Gespräch auf einmal. Soll es gerade still sein, sagt Frau Eule Nein.
  frageAn(name) {
    if (!this.fragenOffen || this.imGespraech || !this.$('#heft').hidden) return;
    this.$('#blasen .fragen')?.remove();
    if (!darfReden(this.laerm, this.jetzt())) {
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

  // Das Kind fragt, der Mitschüler antwortet nach seiner Art, vielleicht mischt sich jemand ein, und Frau Eule
  // beendet das Gespräch. Danach ist eine Weile Ruhe (LAERM.stilleNachGespraechMs).
  async fuehreGespraech(name, frage) {
    this.imGespraech = true;
    const pause = (ms) => new Promise((r) => setTimeout(r, ms * this.tempo));
    try {
      const du = document.createElement('div');
      du.className = 'blase du';
      Object.assign(du.style, Schule.ort([MEIN_PLATZ[0], MEIN_PLATZ[1] - 60]));
      du.innerHTML = `<b>Du</b> ${esc(frage.text)}`;
      this.$('#blasen').append(du);
      await pause(1800);
      for (const z of gespraech(this.zufall, name, frage.id)) {
        if (!this.$('#heft').hidden || !this.el.isConnected) break;
        this.blase(z.wer, z.satz, { ms: 5000 });
        await Promise.all([this.sprechKette, pause(2400)]);
        du.remove();
      }
      du.remove();
      const jetzt = this.jetzt();
      Object.assign(this.laerm, { pegel: 0, zuletzt: jetzt, stillBis: Math.max(this.laerm.stillBis, jetzt + LAERM.stilleNachGespraechMs) });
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
    const figur = name === LEHRERIN.name ? LEHRERIN.figur : MITSCHUELER.find((m) => m.name === name)?.figur;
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
    const [x, y, s] = lehrerin ? (this.lehrerinAnTafel ? LEHRERIN_TAFEL : LEHRERIN_PULT) : PLAETZE[i];
    const b = document.createElement('div');
    b.className = `blase${lehrerin ? ' lehrerin' : ''}${x > 1100 ? ' rechts' : ''}`;
    Object.assign(b.style, Schule.ort([x, y - 52 * s]));
    b.innerHTML = `<b>${esc(name)}</b> ${esc(text)}`;
    if (knoepfe) b.append(this.knopfReihe(knoepfe));
    this.$('#blasen').append(b);
    // Die Blase bleibt, bis der Satz zu Ende gesprochen ist.
    if (!knoepfe) Promise.all([gesprochen, new Promise((r) => setTimeout(r, ms * Math.max(this.tempo, 0.2)))]).then(() => b.remove());
    return b;
  }

  fluester(name, text, { ms, knoepfe, gesprochen = Promise.resolve() }) {
    const f = document.createElement('div');
    f.className = `fluester${name === LEHRERIN.name ? ' lehrerin' : ''}`;
    f.innerHTML = `<span class="kopf">${kopf(name)}</span><span><b>${esc(name)}</b> ${esc(text)}</span>`;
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
    const g = name === LEHRERIN.name ? this.$('#lehrerin') : this.$(`.kind[data-name="${name}"]`);
    if (!g) return;
    g.classList.add('redet');
    setTimeout(() => g.classList.remove('redet'), 1600);
  }

  // Die Lehrerin geht zur Tafel, schreibt die Seiten an (mit „neu“ oder „üben“), sagt sie und setzt sich an den Computer.
  async tafel([sa, sb]) {
    const nrA = sa.nr, nrB = sb.nr, wort = { neu: '  neu', ueben: '  üben' }, zusatz = (x) => (x.niveau >= 4 ? '  ★ Klasse 4' : wort[x.warum] ?? '');
    const l = this.$('#lehrerin'), t = this.$('#tafeltext');
    const geh = ([x, y, s]) => { l.style.transform = `translate(${x}px,${y}px) scale(${s})`; };
    geh(LEHRERIN_TAFEL);
    this.lehrerinAnTafel = true;
    await this.warte(1100);
    const d = new Date(this.jetzt());
    const zeilen = [`${d.getDate()}.${d.getMonth() + 1}.  Mathe`, `Seite ${nrA}${zusatz(sa)}`, `Seite ${nrB}${zusatz(sb)}`];
    t.innerHTML = '';
    for (const [i, z] of zeilen.entries()) {
      const span = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
      span.setAttribute('x', i ? 540 : 500);
      span.setAttribute('dy', i ? 74 : 0);
      t.append(span);
      for (const zeichen of z) {
        span.textContent += zeichen;
        await this.warte(70);
      }
    }
    this.blase(LEHRERIN.name, lehrerinSagt(this.zufall, sa.niveau >= 4 || sb.niveau >= 4 ? 'tafelStern' : sb.warum === 'neu' ? 'tafelNeu' : sa.warum === 'ueben' ? 'tafelUeben' : 'tafel', { a: nrA, b: nrB }), { ms: 5000 });
    await this.warte(2600);
    geh(LEHRERIN_PULT);
    this.lehrerinAnTafel = false;
    await this.warte(1000);
  }

  // Ab und zu sagt jemand etwas. Wird es zu laut, bittet die Lehrerin um Ruhe.
  starteGemurmel() {
    this.stoppeGemurmel();
    this.fragenOffen = true;
    let vorher = null;
    const schritt = () => {
      const jetzt = this.jetzt();
      // Beim Lösen ist Ruhe: Gemurmelt wird nur, solange das Heft zu ist.
      if (darfReden(this.laerm, jetzt) && !this.ruhig && !this.imGespraech && this.$('#heft').hidden) {
        const wer = naechsterSprecher(this.zufall, vorher);
        vorher = wer;
        this.blase(wer, gemurmel(this.zufall, wer));
        if (sagtWas(this.laerm, jetzt)) setTimeout(() => { if (this.$('#heft').hidden) this.blase(LEHRERIN.name, lehrerinSagt(this.zufall, 'ruhe')); }, 1800 * Math.max(this.tempo, 0.2));
      }
      // Mal kurz hintereinander, mal lange nichts: So wird es manchmal laut.
      const pause = this.zufall() < 0.35 ? 3000 + this.zufall() * 4000 : 12000 + this.zufall() * 20000;
      this.gemurmelUhr = setTimeout(schritt, pause * this.tempo);
    };
    this.gemurmelUhr = setTimeout(schritt, 4000 * this.tempo);
  }

  stoppeGemurmel() {
    this.fragenOffen = false;
    this.$('#blasen .fragen')?.remove();
    clearTimeout(this.gemurmelUhr);
  }

  // Einmal in der Stunde will sich jemand etwas leihen, zwischen den beiden Seiten, nie beim Lösen. Ja und Nein
  // sind beide in Ordnung. Liefert ein Versprechen, das nach der Antwort erfüllt ist.
  planeBitte(nachMs) {
    clearTimeout(this.bitteUhr);
    return new Promise((fertig) => {
      this.bitteUhr = setTimeout(() => {
        const b = bitte(this.zufall, this.schule.leihen, NACHBAR);
        const blase = this.blase(b.wer, b.satz, {
          knoepfe: [['Ja, hier', () => fertig(this.leihe(b, true, blase))], ['Nein', () => fertig(this.leihe(b, false, blase))]],
        });
      }, nachMs * this.tempo);
    });
  }

  leihe(b, ja, blase) {
    blase.remove();
    this.blase(b.wer, antworte(this.zufall, this.schule.leihen, b.wer, ja));
    if (ja) this.geliehen = b;
    this.sichere();
  }

  // ---------- Eine Stunde

  async stunde() {
    this.zeigeKlasse();
    this.geliehen = null;
    const seiten = planeSeiten(this.schule).map(({ typ, warum }) => ({ typ, warum, niveau: this.schule.niveau[typ] ?? TYPEN[typ].start, nr: seitenNummer(this.schule, typ) }));
    if (seiten[1].nr === seiten[0].nr) seiten[1].nr += 1;
    await this.warte(800);
    await this.tafel(seiten);
    this.starteGemurmel();
    const ergebnisse = [];
    while (ergebnisse.length < seiten.length) {
      // Die Bitte kommt zwischen den beiden Seiten, im Klassenzimmer.
      if (ergebnisse.length === 1) { await this.planeBitte(1500); await this.warte(1800); }
      const s = seiten[await this.zumHeft(seiten, ergebnisse)];
      const seite = baueSeite(s.typ, s.niveau, this.zufall, s.nr);
      const w = await this.spieleSeite(seite);
      const n = verbucheSeite(this.schule, { typ: s.typ, nr: s.nr, niveau: s.niveau, punkte: w.punkte, max: w.max, erste: w.erste }, heute(new Date(this.jetzt())));
      verbucheHeft(this.schule, seite, w, n, heute(new Date(this.jetzt())));
      this.sichere();
      await this.zeigeKorrektur(seite, w, n);
      ergebnisse.push({ ...s, ...w, note: n });
    }
    clearTimeout(this.bitteUhr);
    this.stoppeGemurmel();
    this.schule.stunden += 1;
    this.sichere();
    await this.klingel();
    await this.pause();
    return this.schluss(ergebnisse);
  }

  // Unter dem eigenen Platz steht je Seite von der Tafel ein Knopf; erledigte Seiten zeigen ihre Note. Liefert den
  // Index der gewählten Seite. Ein Tipp auf das Heft nimmt die erste offene.
  zumHeft(seiten = [{}], erledigt = []) {
    const p = this.$('#meinPlatz'), fertigNr = new Map(erledigt.map((e) => [e.nr, e.note]));
    p.classList.add('lockt');
    const wahl = document.createElement('div');
    wahl.className = 'blase hinweis seitenwahl';
    Object.assign(wahl.style, Schule.ort([MEIN_PLATZ[0], MEIN_PLATZ[1] + 110]));
    wahl.innerHTML = seiten.map((s, k) => (fertigNr.has(s.nr)
      ? `<button type="button" disabled>Seite ${s.nr} ✓ <span class="note">${fertigNr.get(s.nr)}</span></button>`
      : `<button type="button" data-k="${k}">Seite ${s.nr}${s.typ ? ` <small>${esc(TYPEN[s.typ].name)}</small>` : ''}</button>`)).join('')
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
      p.onclick = () => nimm(Number(wahl.querySelector('[data-k]')?.dataset.k ?? 0));
    });
  }

  // ---------- Übungsseite

  // Zeigt die Seite (docs/schule.md#hilfen). Das Häkchen bestätigt eine Antwort nur; ob sie stimmt, sagt erst die
  // Korrektur nach „Abgeben“, wie bei einer Klassenarbeit. Grüne Antworten sind fest, Hilfe 1 und 2 lassen sich
  // sofort aufklappen. Rote bekommen die nächste Hilfe (Hilfe 1, dann Hilfe 2) und dürfen verbessert und noch einmal
  // abgegeben werden, insgesamt dreimal; danach steht die Lösung zum Ansehen. Sind alle Teile erledigt, liefert
  // „Fertig“ die Wertung.
  spieleSeite(seite) {
    this.seite = seite; // für Tests und Bildschirmfotos
    const heft = this.$('#heft'), leiste = this.$('#seitenleiste');
    heft.hidden = false;
    leiste.hidden = false;
    this.$('#blasen').innerHTML = '';
    this.$('#fluester').innerHTML = ''; // beim Lösen ist Ruhe
    this.schweige();
    // eingaben[a][t]: Text bei 'zahl', Liste bei 'alle'. stand[a][t]: Fehlversuche, richtig, erledigt.
    const eingaben = seite.aufgaben.map((a) => a.teile.map((t) => (t.art === 'alle' ? [] : '')));
    const stand = seite.aufgaben.map((a) => a.teile.map(() => ({ fehlversuche: 0, richtig: false, erledigt: false })));
    const felder = [];
    let abgaben = 0; // wie oft schon abgegeben, höchstens VERSUCHE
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
    heft.innerHTML = `<div class="blatt"><header><span class="seitenzahl">Seite ${seite.nr}</span><span>${esc(TYPEN[seite.typ].name)}</span><span class="sterne" title="Niveau">${sterne(seite.niveau)}</span><button type="button" id="zurKlasse" class="zurklasse">Klassenzimmer</button></header>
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
        heft.querySelector('.blatt').classList.add('abgegeben');
        for (const f of felder) {
          feldEl(f)?.classList.remove('aktiv');
          if (!stand[f.a][f.i].erledigt) pruefeFeld(f);
        }
        const rot = seite.aufgaben.map((_, x) => x).find((x) => offenIn(x).length);
        zeigeAufgabe(rot ?? 0);
        zeichne();
        vielleichtFertig();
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
      // Ins Klassenzimmer und zurück: Das Heft bleibt, wie es ist; der Knopf unter dem eigenen Platz öffnet es wieder.
      heft.querySelector('#zurKlasse').onclick = async () => {
        const tastatur = this.tastatur;
        this.tastatur = null;
        heft.hidden = true;
        leiste.hidden = true;
        await this.zumHeft([{ nr: seite.nr, typ: seite.typ }]);
        heft.hidden = false;
        leiste.hidden = false;
        this.tastatur = tastatur;
      };
      this.zeigeTasten(taste);
      zeigeAufgabe(0);
      this.pruefeTeil = (a, i, eingabe) => { const k = felder.findIndex((f) => f.a === a && f.i === i); zeigeAufgabe(a); aktiv = k; eingaben[a][i] = eingabe; taste('ok'); }; // für Tests
      zeichne();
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

  async klingel() {
    const k = document.createElement('div');
    k.className = 'klingel';
    k.textContent = 'Es klingelt!';
    this.$('#blasen').append(k);
    this.blase(LEHRERIN.name, lehrerinSagt(this.zufall, 'pause'));
    await this.warte(2200);
    k.remove();
  }

  // Ein Spiel allein, auf Zeit. Danach zurück in die Klasse.
  async pause() {
    const karte = this.$('#karte');
    karte.hidden = false;
    const best = (s) => this.schule.spiele[s]?.best;
    karte.innerHTML = `<div class="pausenwahl"><h2>Pause</h2><p>Ein Spiel, allein und auf Zeit.</p><div class="spiele">
      <button type="button" data-spiel="memory"><span class="titel">Memory</span><span>8 Paare finden</span><span class="rekord">${best('memory') ? `Rekord ${sekunden(best('memory').ms)}` : 'Noch kein Rekord'}</span></button>
      <button type="button" data-spiel="doppelt"><span class="titel">Doppelt</span><span>Das gleiche Bild finden, ${DOPPELT.runden} Runden</span><span class="rekord">${best('doppelt') ? `Rekord ${sekunden(best('doppelt').ms)}` : 'Noch kein Rekord'}</span></button></div></div>`;
    const spiel = await new Promise((r) => { for (const b of karte.querySelectorAll('[data-spiel]')) b.onclick = () => r(b.dataset.spiel); });
    const ergebnis = spiel === 'memory' ? await this.memory(karte) : await this.doppelt(karte);
    const { rekord, vorher } = verbucheSpiel(this.schule, spiel, ergebnis, heute(new Date(this.jetzt())));
    this.sichere();
    const zeiten = this.schule.spiele[spiel].zeiten.slice(-5).reverse();
    karte.innerHTML = `<div class="pausenwahl"><h2>${rekord ? 'Neuer Rekord!' : 'Geschafft'}</h2>
      <p class="gross">${sekunden(ergebnis.ms)}</p><p>${spiel === 'memory' ? `${ergebnis.zuege} Züge, ${ergebnis.fehler} ohne Paar` : `${ergebnis.fehler} Fehler (je 2 s dazu)`}</p>
      <p>${rekord && vorher ? `Alter Rekord: ${sekunden(vorher.ms)}` : !rekord ? `Rekord: ${sekunden(this.schule.spiele[spiel].best.ms)}` : ''}</p>
      <p class="leise">Zuletzt: ${zeiten.map((z) => sekunden(z.ms)).join(' · ')}</p>
      <button type="button" class="abgeben" id="zurueck">Zurück in die Klasse</button></div>`;
    await new Promise((r) => { karte.querySelector('#zurueck').onclick = r; });
    karte.hidden = true;
  }

  // Memory: 16 Karten, zwei aufdecken, bei einem Paar bleiben sie offen. Die Zeit läuft ab dem ersten Tipp.
  memory(karte) {
    const karten = memoryKarten(this.zufall);
    karte.innerHTML = `<div class="spielfeld"><div class="anzeige"><span>Memory</span><span id="zeit">0,0 s</span><span id="zuege">0 Züge</span></div>
      <div class="memory">${karten.map((b, i) => `<button type="button" class="mkarte" data-i="${i}"><span class="vorn">${bildchen(b)}</span></button>`).join('')}</div></div>`;
    return new Promise((fertig) => {
      let start = null, offen = [], paare = 0, zuege = 0, fehler = 0, sperre = false;
      const anzeige = setInterval(() => { if (start) karte.querySelector('#zeit').textContent = sekunden(this.jetzt() - start); }, 100);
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
    karte.innerHTML = `<div class="pausenwahl"><h2>Stunde vorbei</h2>
      <table class="noten">${ergebnisse.map((e) => `<tr><td>Seite ${e.nr}</td><td>${esc(TYPEN[e.typ].name)}</td><td>${String(e.punkte).replace('.', ',')} / ${e.max}</td><td class="note">${e.note}</td></tr>`).join('')}</table>
      <p>Gesamtnote bisher: <b>${alsText(gesamtNote(this.schule))}</b></p>
      <div class="reihe"><button type="button" id="notenheft">Notenheft</button><button type="button" class="abgeben" id="nochmal">Noch eine Stunde</button></div></div>`;
    return new Promise((r) => {
      karte.querySelector('#nochmal').onclick = () => r('nochmal');
      karte.querySelector('#notenheft').onclick = () => r('notenheft');
    });
  }
}

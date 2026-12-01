// Der Rahmen um die Bühne (docs/neubau.md, Abschnitt 3): Start mit Namen, drei Papierknöpfe, Vollbild,
// Drehen im Hochformat (css/quer.css) und der Eltern-Blick als Seitenleiste.
import { Buehne } from './buehne.js';
import { Sprecher } from './sprechen.js';
import { schalter, takt, zufallMit } from './werkzeug.js';
import { wiese } from './kulissen/wiese.js';
import { leererStand } from '../lernstand.js';
import { ladeNeubau, speichereNeubau } from '../speicher.js';
import { nachAlter } from '../einstufung.js';
import { inhalt } from '../../inhalt/index.js';

export const ALTER = [3, 4, 5, 6];
export const MINUTEN = [5, 10, 15, 20];
export const NAME_LAENGE = 20;

// Der Name, wie ihn die Eule sagt: ohne Leerraum am Rand, höchstens 20 Zeichen, nur Buchstaben, Bindestrich
// und Leerzeichen. Leer heißt: kein Start. Rein.
export function sauberName(text) {
  return String(text ?? '').replace(/[^\p{L}\- ]/gu, '').replace(/\s+/g, ' ').trim().slice(0, NAME_LAENGE).trim();
}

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
    this.buehne = new Buehne(this.$('#buehne'), { sprecher: this.sprecher, geduld: this.s.geduld });
    this.verdrahte();
  }

  $(wahl) {
    return this.wurzel.querySelector(wahl);
  }

  // Der Neubau bringt seine eigene Seite mit: Das alte Gerüst und sein Aussehen gehen weg.
  baueSeite(dokument) {
    for (const el of [...dokument.body.children]) if (el.tagName !== 'SCRIPT') el.remove();
    for (const l of dokument.querySelectorAll('link[rel=stylesheet]')) l.remove();
    const stil = dokument.createElement('link');
    stil.rel = 'stylesheet';
    stil.href = 'css/quer.css';
    dokument.head.append(stil);
    dokument.querySelector('meta[name=theme-color]')?.setAttribute('content', '#9fd8ff');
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

  get profil() {
    return this.daten.profile[0] ?? null;
  }

  sichere() {
    speichereNeubau(this.daten, this.lager);
  }

  // ---------- Start

  // Das Ruhebild hinter dem Start: die Wiese mit Eule und Spieler.
  ruhebild() {
    const b = this.buehne;
    b.zeigeStation(wiese);
    b.setzeFigur('eule', 'eule');
    b.setzeFigur('dino', 'spieler');
    for (const art of Object.keys(wiese.TABLETTS)) b.stelleVorrat(art, 0);
    b.stelleVorrat('keks', 0);
  }

  zeigeStart(neu = !this.profil) {
    const start = this.$('#start');
    start.hidden = false;
    if (!neu) {
      const name = this.profil.stand.profil.name;
      start.innerHTML = `<div class="tafel"><h1>Eulentour</h1><p>Die Eule wartet schon auf der Wiese.</p>
        <button class="gross" id="los">Weiter mit ${name}</button><button class="klein" id="anderes">Neues Kind anlegen</button></div>`;
      start.querySelector('#los').onclick = () => this.beginne();
      start.querySelector('#anderes').onclick = () => this.zeigeStart(true);
      return;
    }
    const wahl = { alter: 4, minuten: this.daten.einstellungen.minuten };
    const knoepfe = (art, werte, text) => `<div class="wahl" data-art="${art}">${werte.map((w) => `<button type="button" data-wert="${w}" aria-pressed="${w === wahl[art]}">${text(w)}</button>`).join('')}</div>`;
    start.innerHTML = `<form class="tafel" autocomplete="off"><h1>Eulentour</h1><p>Für Eltern: Wie heißt das Kind? Die Eule spricht es mit Namen an.</p>
      <label for="name">Name des Kindes</label><input id="name" maxlength="${NAME_LAENGE}" enterkeyhint="done" autocapitalize="words" spellcheck="false">
      <div class="zweispaltig"><div><span class="frage">Alter</span>${knoepfe('alter', ALTER, (w) => w)}</div>
      <div><span class="frage">Spielzeit in Minuten</span>${knoepfe('minuten', MINUTEN, (w) => w)}</div></div>
      <button class="gross" id="los" disabled>Los geht’s</button></form>`;
    const feld = start.querySelector('#name'), los = start.querySelector('#los');
    feld.oninput = () => { los.disabled = !sauberName(feld.value); };
    for (const k of start.querySelectorAll('.wahl button')) {
      k.onclick = () => {
        const art = k.parentElement.dataset.art;
        wahl[art] = Number(k.dataset.wert);
        for (const g of k.parentElement.children) g.setAttribute('aria-pressed', String(g === k));
      };
    }
    start.querySelector('form').onsubmit = (e) => {
      e.preventDefault();
      const name = sauberName(feld.value);
      if (!name) return; // ohne Namen kein Start
      this.legeAn(name, wahl.alter, wahl.minuten);
      this.beginne();
    };
  }

  // Ein neues Kind: leerer Lernstand der Version 3, eingestuft nach dem Alter. Es gibt ein Kind je Gerät.
  legeAn(name, alter, minuten, heute = new Date()) {
    const stand = leererStand(name, { alter, angelegt: heute.toISOString().slice(0, 10) });
    nachAlter(inhalt, stand, alter);
    this.daten.profile = [{ stand }];
    this.daten.einstellungen.minuten = minuten;
    this.sichere();
    return stand;
  }

  beginne() {
    this.$('#start').hidden = true;
    this.sprecher.wecke();
    this.laeuft = true;
    // Der Tag beginnt hier, sobald Ablauf und Skripte gebaut sind (Pakete Q2 bis Q5).
  }

  // ---------- Eltern-Blick

  zeigeEltern() {
    const e = this.$('#eltern'), p = this.profil?.stand.profil;
    e.hidden = false;
    e.innerHTML = `<button class="papier zu" id="elternZu" aria-label="Schließen">${zeichen('<path d="M6 6l12 12M18 6L6 18"/>', 2.6)}</button>
      <h2>Eltern-Blick</h2><p class="leise">Das Kind sieht davon nichts.</p>
      ${p ? `<table><tr><th>Name</th><td>${p.name}</td></tr><tr><th>Alter</th><td>${p.alter} Jahre</td></tr><tr><th>Spielzeit</th><td>${this.daten.einstellungen.minuten} Minuten</td></tr></table>
      <h3>Neu beginnen</h3><p class="leise">Ein neues Kind beginnt mit einem leeren Lernstand. Der bisherige wird gelöscht.</p><button class="klein" id="neuesKind">Neues Kind anlegen</button>` : '<p>Noch kein Kind angelegt.</p>'}
      <h3>Schaukasten</h3><p class="leise">Alle Figuren, Stimmen, Dinge und Knöpfe zum Ansehen und Anhören.</p><a href="?quer=buehne">Schaukasten öffnen</a>`;
    e.querySelector('#elternZu').onclick = () => { e.hidden = true; };
    const neu = e.querySelector('#neuesKind');
    if (neu) neu.onclick = () => {
      e.hidden = true;
      this.zeigeStart(true);
    };
  }
}

export async function starte() {
  const r = new Rahmen();
  if ('serviceWorker' in navigator && !new URLSearchParams(location.search).has('ohnevorrat')) navigator.serviceWorker.register('sw.js').catch(() => {});
  if (r.s.schnell || r.s.quer === 'buehne') globalThis.eulentour = r;
  if (r.s.quer === 'buehne') {
    const { Schaukasten } = await import('./schaukasten.js');
    r.schau = new Schaukasten(r);
    return r;
  }
  r.ruhebild();
  r.zeigeStart();
  return r;
}

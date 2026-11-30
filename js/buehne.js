// Die Bühne eines Orts (Picknick oder Küchentisch): zeichnet Kulisse, Teller, Vorrat und Dinge und nimmt
// das Tippen entgegen (docs/gestaltung.md, docs/ux-leitfaden.md 2 bis 4).
import { FARBEN as F, figur, ding as dingBild, daumen, kartenzeichen, punktkarte, bildkarte, paarkarte } from './bilder.js';
import { zahl } from './sprache.js';

const NS = 'http://www.w3.org/2000/svg';
const R = 42; // Radius eines Kekses

function raster(x0, y0, spalten, zeilen, dx, dy) {
  const plaetze = [];
  for (let z = 0; z < zeilen; z += 1) for (let s = 0; s < spalten; s += 1) plaetze.push([x0 + s * dx, y0 + z * dy]);
  return plaetze;
}

// Feste Plätze für Kekse. Die Teller sind Zehnerfelder (zwei Reihen zu je fünf), der Korb fasst zwölf.
const PLATZ = {
  korb: { mitte: [800, 478], slots: raster(550, 436, 6, 2, 100, 88) },
  eule: { mitte: [540, 690], slots: raster(356, 646, 5, 2, 92, 88) },
  kind: { mitte: [1060, 690], slots: raster(876, 646, 5, 2, 92, 88) },
};
const SCHNABEL = [200, 640];

function gruppe(html, klasse) {
  const g = document.createElementNS(NS, 'g');
  if (klasse) g.setAttribute('class', klasse);
  g.innerHTML = html;
  return g;
}

export class Abbruch extends Error {}

export class Buehne {
  constructor(svg, { figurId, zweite = false, tuch = null, eule, kulisse = 'picknick' }) {
    this.svg = svg;
    this.eule = eule;
    this.kekse = [];
    this.grundArt = kulisse === 'tisch' ? 'teller' : 'keks';
    this.art = this.grundArt;
    this.wartend = null; // { abbrechen } solange das Kind dran ist
    this.hilfe = null; // der erste Schritt, den die Eule bei Stille vormachen kann (UX 5)
    this.beiTipp = () => {};
    this.beiEule = () => {};
    this.beiKarte = () => {};
    svg.setAttribute('viewBox', '0 0 1600 900');
    svg.innerHTML = '';
    // Viereckige Teller mit zehn festen Plätzen, zwei Reihen zu je fünf (Zehnerfeld).
    // Am Küchentisch sind es Tischsets in Blau, damit weiße Teller darauf auffallen.
    const amTisch = kulisse === 'tisch';
    const teller = (p) => {
      const [x, y] = PLATZ[p].mitte;
      const felder = PLATZ[p].slots.map(([fx, fy]) => `<circle cx="${fx}" cy="${fy}" r="${R - 2}" fill="${amTisch ? F.setFeld : F.tellerFeld}" pointer-events="none"/>`).join('');
      return `<rect class="schein" data-platz="${p}" x="${x - 262}" y="${y - 118}" width="524" height="236" rx="50" fill="${F.leuchten}" opacity="0"/>
        <rect x="${x - 240}" y="${y - 88}" width="480" height="192" rx="34" fill="#000" opacity=".08"/>
        <rect class="teller" data-platz="${p}" x="${x - 240}" y="${y - 96}" width="480" height="192" rx="34" fill="${amTisch ? F.set : F.teller}" stroke="${amTisch ? '#9DBFDD' : F.tellerRand}" stroke-width="4"/>${felder}`;
    };
    if (amTisch) {
      svg.append(gruppe(`
        <rect width="1600" height="900" fill="${F.wand}"/>
        <rect x="1320" y="60" width="220" height="210" rx="16" fill="${F.himmel}" stroke="#fff" stroke-width="14"/><path d="M1430 60 V270 M1320 165 H1540" stroke="#fff" stroke-width="10"/>
        <rect y="770" width="1600" height="130" fill="${F.boden}"/>`));
      this.moebel = {
        platte: gruppe(`<rect x="250" y="566" width="1100" height="20" rx="8" fill="#000" opacity=".08"/><path d="M270 560 H1330 Q1350 560 1354 580 L1400 900 H200 L246 580 Q250 560 270 560 Z" fill="${F.holz}"/><path d="M300 600 H1300 M280 840 H1320" stroke="#DCC49C" stroke-width="6" opacity=".6"/>`),
        schrank: gruppe(`<rect x="480" y="372" width="640" height="212" rx="18" fill="#D9BE94"/><rect x="494" y="386" width="612" height="184" rx="8" fill="#F1E2C6"/><rect x="494" y="476" width="612" height="10" fill="#D9BE94"/>`),
        platter: gruppe(`<ellipse cx="800" cy="492" rx="330" ry="118" fill="#000" opacity=".08"/><ellipse cx="800" cy="480" rx="330" ry="118" fill="#C9D3DC"/><ellipse cx="800" cy="476" rx="310" ry="104" fill="#fff"/>`),
        teller: gruppe(teller('eule') + teller('kind')),
      };
    } else {
      svg.append(gruppe(`
        <rect width="1600" height="900" fill="${F.himmel}"/>
        <circle cx="1400" cy="110" r="64" fill="#FFF3C4"/>
        <path d="M0 330 Q400 230 800 310 T1600 280 V900 H0 Z" fill="${F.wieseDunkel}" opacity=".6"/>
        <path d="M0 370 Q500 310 900 360 T1600 340 V900 H0 Z" fill="${F.wiese}"/>
        <path d="M330 360 H1270 L1400 880 H200 Z" fill="${F.decke}"/>
        <g stroke="${F.deckeStreifen}" stroke-width="22" opacity=".9"><path d="M560 360 L480 880"/><path d="M800 360 V880"/><path d="M1040 360 L1120 880"/><path d="M290 540 H1310"/></g>`));
      this.moebel = {
        schrank: gruppe(`<ellipse cx="800" cy="492" rx="330" ry="118" fill="#000" opacity=".08"/>
          <ellipse cx="800" cy="480" rx="330" ry="118" fill="#B98F58"/><ellipse cx="800" cy="476" rx="306" ry="100" fill="#D9B27C"/>`),
        teller: gruppe(teller('eule') + teller('kind')),
      };
    }
    this.grundMoebel = amTisch ? ['platte', 'schrank', 'teller'] : ['schrank', 'teller'];
    svg.append(...Object.values(this.moebel));
    this.zeigeMoebel();
    this.eulenbild = gruppe(`<g transform="translate(10 520) scale(1.45)">${figur('eule')}</g>`, 'eulenbild');
    this.kindbild = gruppe('', 'kindbild');
    this.figurWahl = { figurId, zweite, tuch };
    this.dinge = gruppe('', 'dinge');
    this.dingbilder = gruppe('', 'dingbilder');
    this.decken = gruppe('', 'decken');
    this.antworten = gruppe('', 'antworten');
    this.fertig = gruppe(daumen(800, 842, 54), 'fertig knopf');
    this.fertig.style.display = 'none';
    this.karte = gruppe(kartenzeichen(36, 36, 104), 'knopf');
    svg.append(this.eulenbild, this.kindbild, this.dingbilder, this.dinge, this.decken, this.antworten, this.fertig, this.karte);
    this.dran(false);

    svg.addEventListener('pointerdown', (ev) => {
      if (!ev.isPrimary) return; // nur der erste Finger zählt (UX 2)
      this.beiTipp();
    });
    this.eulenbild.addEventListener('pointerdown', (ev) => ev.isPrimary && this.beiEule());
    this.karte.addEventListener('pointerdown', (ev) => ev.isPrimary && this.beiKarte());
  }

  warte(ms) {
    return this.eule.warte(ms);
  }

  // Welche Möbel zu sehen sind: 'platte' (Tischplatte), 'schrank' (Vorrat; beim
  // Picknick der Korb), 'platter' (Kuchenplatte), 'teller' (die zwei Zehnerfelder).
  // Ohne Angabe die üblichen des Orts.
  zeigeMoebel(liste = this.grundMoebel) {
    for (const [name, el] of Object.entries(this.moebel)) el.style.display = liste.includes(name) ? '' : 'none';
  }

  // ---------- Dinge zum Zählen (Kekse, Teller, Becher ...)

  auf(platz) {
    return this.kekse.filter((k) => k.platz === platz).sort((a, b) => a.slot - b.slot);
  }

  freierSlot(platz) {
    const belegt = new Set(this.auf(platz).map((k) => k.slot));
    return PLATZ[platz].slots.findIndex((_, i) => !belegt.has(i));
  }

  setze(k, x, y, extra = '') {
    k.el.style.transform = `translate(${x}px, ${y}px) ${extra}`;
  }

  // slots: bestimmte Plätze statt der Reihe nach (etwa auseinandergeschoben).
  lege(platz, n = 1, { wackel = 0, zufall = Math.random, slots = null, art = this.art } = {}) {
    const neu = [];
    for (let i = 0; i < n; i += 1) {
      const slot = slots ? slots[i] : this.freierSlot(platz);
      const el = gruppe(`<circle class="schein" r="${R * 1.3}" fill="${F.leuchten}" opacity="0"/>${dingBild(art, R)}<circle class="marke" r="${R * 0.5}" fill="${art === 'keks' ? F.papier : F.fertig}" opacity="0"/><circle r="${R + 6}" fill="transparent"/>`, 'keks');
      const k = { el, platz, slot, art, markiert: false, dx: (zufall() - 0.5) * wackel, dy: (zufall() - 0.5) * wackel };
      const [x, y] = PLATZ[platz].slots[slot];
      el.style.transition = 'none';
      this.setze(k, x + k.dx, y + k.dy);
      this.dinge.append(el);
      this.kekse.push(k);
      neu.push(k);
    }
    return neu;
  }

  async bewege(k, platz, dauer = 380) {
    const slot = this.freierSlot(platz);
    if (slot < 0) return;
    k.platz = platz;
    k.slot = slot;
    k.dx = 0;
    k.dy = 0;
    this.dinge.append(k.el); // nach oben holen
    k.el.style.transition = `transform ${dauer * this.eule.tempo}ms ease-out, opacity 300ms`;
    const [x, y] = PLATZ[platz].slots[slot];
    this.setze(k, x, y);
    await this.warte(dauer);
  }

  // Schiebt die Kekse eines Platzes auf andere Plätze desselben Tellers.
  async ordne(platz, slots, dauer = 700) {
    this.auf(platz).forEach((k, i) => {
      k.slot = slots[i];
      k.el.style.transition = `transform ${dauer * this.eule.tempo}ms ease-in-out`;
      this.setze(k, ...PLATZ[platz].slots[k.slot]);
    });
    await this.warte(dauer);
  }

  async gib(von, nach, n) {
    for (let i = 0; i < n; i += 1) {
      const k = this.auf(von).at(-1);
      if (!k) return;
      await this.bewege(k, nach);
    }
  }

  // Die Eule isst n Kekse von einem Platz.
  async iss(platz, n) {
    for (let i = 0; i < n; i += 1) {
      const k = this.auf(platz).at(-1);
      if (!k) return;
      k.platz = null;
      this.dinge.append(k.el);
      k.el.style.transition = `transform ${500 * this.eule.tempo}ms ease-in, opacity ${500 * this.eule.tempo}ms`;
      this.setze(k, SCHNABEL[0], SCHNABEL[1], 'scale(0.2)');
      k.el.style.opacity = '0';
      await this.warte(520);
      k.el.remove();
      this.kekse = this.kekse.filter((x) => x !== k);
    }
  }

  leuchte(k, an = true) {
    k.el.querySelector('.schein').setAttribute('opacity', an ? '.8' : '0');
    k.el.classList.toggle('pulsiert', an);
  }

  leuchteAlle(platz, an = true) {
    for (const k of this.auf(platz)) this.leuchte(k, an);
  }

  leuchtePlatz(platz, an = true) {
    const s = this.svg.querySelector(`.schein[data-platz="${platz}"]`);
    s.setAttribute('opacity', an ? '.75' : '0');
    s.classList.toggle('pulsiert', an);
  }

  markiere(k, an = true) {
    k.markiert = an;
    k.el.querySelector('.marke').setAttribute('opacity', an ? '.85' : '0');
  }

  // Die Eule zählt sichtbar: Jeder Keks leuchtet zu seinem Zahlwort (E18).
  async zaehle(platz, { ab = 0, folge = null } = {}) {
    const liste = this.auf(platz);
    for (let i = 0; i < liste.length; i += 1) {
      this.leuchte(liste[i], true);
      await this.eule.sag(zahl(folge ? folge[i] : ab + i + 1));
      this.leuchte(liste[i], false);
    }
  }

  // Serviette über einem Teller.
  // schild: Punktbild auf dem Versteck, das sagt, wie viele darunter sind.
  decke(platz, an = true, { schild = null } = {}) {
    this.decken.querySelector(`[data-platz="${platz}"]`)?.remove();
    if (!an) return;
    const [x, y] = PLATZ[platz].mitte;
    this.decken.append(gruppe(`
      <rect class="pulsiert" x="${x - 268}" y="${y - 126}" width="536" height="252" rx="56" fill="${F.leuchten}" opacity=".7"/>
      <path d="M${x - 252} ${y + 96} Q${x - 262} ${y - 116} ${x} ${y - 112} Q${x + 262} ${y - 116} ${x + 252} ${y + 96} Q${x + 120} ${y + 124} ${x} ${y + 110} Q${x - 120} ${y + 124} ${x - 252} ${y + 96} Z" fill="#F7F3EA" stroke="#D9D2C3" stroke-width="4"/>
      <path d="M${x - 120} ${y - 80} Q${x - 100} ${y} ${x - 140} ${y + 70} M${x + 100} ${y - 86} Q${x + 88} ${y} ${x + 128} ${y + 70}" fill="none" stroke="#D9D2C3" stroke-width="4" stroke-linecap="round"/>`));
    if (schild != null) this.decken.lastChild.append(gruppe(punktkarte(x - 65, y - 70, schild, 130)));
    this.decken.lastChild.dataset.platz = platz;
  }

  leere() {
    for (const k of this.kekse) k.el.remove();
    this.kekse = [];
    this.decken.innerHTML = '';
    this.dingbilder.innerHTML = '';
    this.antworten.innerHTML = '';
    this.gewaehlt = null;
    this.fertig.style.display = 'none';
    this.art = this.grundArt;
    this.zeigeMoebel();
    for (const p of ['eule', 'kind']) this.leuchtePlatz(p, false);
  }

  // ---------- Zeichen

  // „Du bist dran“: Der Boden unter der eigenen Figur leuchtet.
  dran(an) {
    const { figurId, zweite, tuch } = this.figurWahl;
    this.kindbild.innerHTML = `<g transform="translate(1300 520) scale(1.45)" class="${an ? 'hebt' : ''}">${figur(figurId, { zweite, tuch, dran: an })}</g>`;
    if (an) this.eule.ton('dran');
  }

  // ---------- Eingaben. Jede wartet auf das Kind und kann abgebrochen werden.

  warteAuf(einrichten) {
    return new Promise((fertig, abbruch) => {
      const aufraeumen = [];
      const hoere = (el, fn) => {
        const h = (ev) => {
          if (!ev.isPrimary) return;
          this.eule.ton('tipp');
          fn(ev);
        };
        el.addEventListener('pointerdown', h);
        aufraeumen.push(() => el.removeEventListener('pointerdown', h));
      };
      const ende = (wert) => {
        aufraeumen.forEach((f) => f());
        this.wartend = null;
        this.hilfe = null;
        fertig(wert);
      };
      this.wartend = {
        abbrechen: () => {
          aufraeumen.forEach((f) => f());
          this.wartend = null;
          this.hilfe = null;
          abbruch(new Abbruch());
        },
      };
      einrichten(hoere, ende);
    });
  }

  abbrechen() {
    this.wartend?.abbrechen();
  }

  // Auswahl aus drei (oder zwei) Karten, immer oben in der Mitte (UX 3).
  async waehleKarte(karten) {
    const g = karten.some((k) => k.gross) ? 270 : 190; // Bilder mit Einzelheiten brauchen Platz
    const abstand = 60;
    const breite = karten.length * g + (karten.length - 1) * abstand;
    this.antworten.innerHTML = '';
    const els = karten.map((karte, i) => {
      const x = 800 - breite / 2 + i * (g + abstand);
      const el = gruppe(this.kartenbild(karte, x, g), 'karte knopf');
      this.antworten.append(el);
      return el;
    });
    const i = await this.warteAuf((hoere, ende) => {
      els.forEach((el, j) => hoere(el, () => ende(j)));
      // Hilfe: Eine falsche Karte tritt zurück, es bleiben zwei.
      this.hilfe = async (richtig) => {
        const weg = els[richtig === 0 ? els.length - 1 : 0];
        weg.setAttribute('opacity', '.2');
        weg.setAttribute('pointer-events', 'none');
      };
    });
    this.gewaehlt = els[i];
    this.zeigeWahl(els[i]);
    return i;
  }

  kartenbild(karte, x, g) {
    if (karte.punkte != null) return punktkarte(x, 40, karte.punkte, g);
    if (karte.paar) return paarkarte(x, 40, karte.paar, g);
    return bildkarte(x, 40, karte.bild, g);
  }

  zeigeWahl(el) {
    const r = el.querySelector('.rahmen');
    if (r) {
      r.setAttribute('stroke', F.leuchten);
      r.setAttribute('stroke-opacity', '1');
      r.setAttribute('stroke-width', '12');
    }
  }

  // Die richtige Karte hervorheben (beim Vormachen und nach einem Fehler).
  // Eine falsch gewählte Karte tritt dabei zurück, ohne Rot und ohne Kreuz.
  zeigeKarte(i) {
    const el = this.antworten.children[i];
    if (!el) return;
    if (this.gewaehlt && this.gewaehlt !== el) {
      const r = this.gewaehlt.querySelector('.rahmen');
      r.setAttribute('stroke', F.tinte);
      r.setAttribute('stroke-opacity', '.15');
      r.setAttribute('stroke-width', '3');
      this.gewaehlt.setAttribute('opacity', '.35');
    }
    this.zeigeWahl(el);
  }

  // Karten zeigen, ohne auf eine Antwort zu warten (Vormachen).
  zeigeKarten(karten) {
    const g = karten.some((k) => k.gross) ? 270 : 190; // Bilder mit Einzelheiten brauchen Platz
    const abstand = 60;
    const breite = karten.length * g + (karten.length - 1) * abstand;
    this.antworten.innerHTML = '';
    karten.forEach((karte, i) => {
      const x = 800 - breite / 2 + i * (g + abstand);
      this.antworten.append(gruppe(this.kartenbild(karte, x, g), 'karte'));
    });
  }

  // Ja oder Nein: Daumen hoch und Daumen runter (UX 4).
  async jaNein() {
    this.antworten.innerHTML = '';
    const ja = gruppe(daumen(680, 136, 92), 'knopf');
    const nein = gruppe(daumen(920, 136, 92, { runter: true, farbe: '#5B6170' }), 'knopf');
    this.antworten.append(ja, nein);
    const antwort = await this.warteAuf((hoere, ende) => {
      hoere(ja, () => ende(true));
      hoere(nein, () => ende(false));
      this.hilfe = async () => [ja, nein].forEach((el) => el.classList.add('pulsiert'));
    });
    [ja, nein].forEach((el) => el.classList.remove('pulsiert'));
    (antwort ? nein : ja).setAttribute('opacity', '.25');
    return antwort;
  }

  // Auswahl aus zwei Seiten: Das Kind tippt auf einen der beiden Teller.
  async waehlePlatz() {
    const plaetze = ['eule', 'kind'];
    plaetze.forEach((p) => this.leuchtePlatz(p, true));
    const wahl = await this.warteAuf((hoere, ende) => {
      for (const p of plaetze) {
        hoere(this.svg.querySelector(`.teller[data-platz="${p}"]`), () => ende(p));
        for (const k of this.auf(p)) hoere(k.el, () => ende(p));
      }
    });
    plaetze.forEach((p) => this.leuchtePlatz(p, false));
    return wahl;
  }

  // Handlung: Ein Tipp auf einen Keks bringt ihn an den anderen Platz, noch ein
  // Tipp bringt ihn zurück. Fertig ist, wenn das Kind auf den Daumen tippt.
  async schiebe(a, b) {
    this.fertig.style.display = '';
    let bewegt = false;
    await this.warteAuf((hoere, ende) => {
      for (const k of this.kekse) {
        hoere(k.el, () => {
          if (k.platz !== a && k.platz !== b) return;
          bewegt = true;
          this.bewege(k, k.platz === a ? b : a, 260);
        });
      }
      hoere(this.fertig, () => ende());
      // Hilfe: Die Eule legt einen dazu oder nimmt einen weg, je nachdem, wie viele es werden sollen.
      this.hilfe = async (soll) => {
        const [von, nach] = soll != null && this.auf(b).length > soll ? [b, a] : [a, b];
        const k = this.auf(von).at(-1);
        if (!k) return;
        bewegt = true;
        await this.bewege(k, nach);
      };
    });
    this.fertig.style.display = 'none';
    await this.warte(300);
    return bewegt;
  }

  // Handlung mit zwei Zielen (UX 2): Der erste Tipp hebt einen Keks an, der
  // zweite Tipp auf einen Teller legt ihn ab. Ein Tipp auf einen Keks, der schon
  // auf einem Teller liegt, bringt ihn zurück.
  async verteile(von, ziele) {
    this.fertig.style.display = '';
    let oben = null;
    const lege = (platz) => {
      this.leuchte(oben, false);
      this.bewege(oben, platz, 260);
      oben = null;
    };
    await this.warteAuf((hoere, ende) => {
      for (const k of this.kekse) {
        hoere(k.el, () => {
          if (k.platz === von) {
            if (oben) this.leuchte(oben, false);
            oben = k;
            this.leuchte(k, true);
          } else if (ziele.includes(k.platz)) {
            if (oben) lege(k.platz);
            else this.bewege(k, von, 260);
          }
        });
      }
      for (const p of ziele) hoere(this.svg.querySelector(`.teller[data-platz="${p}"]`), () => oben && lege(p));
      hoere(this.fertig, () => ende());
      // Hilfe: Die Eule legt das erste Ding ab. wohin(k) nennt den Platz, sonst der erste.
      this.hilfe = async (wohin) => {
        if (oben) this.leuchte(oben, false);
        oben = null;
        const k = this.auf(von)[0];
        if (k) await this.bewege(k, wohin ? wohin(k) : ziele[0]);
      };
    });
    if (oben) this.leuchte(oben, false);
    this.fertig.style.display = 'none';
    await this.warte(300);
  }

  // Zwei große Bilder nebeneinander auf dem Tablett (Becher, Feder und Buch).
  zeigeDinge(bilder) {
    this.stelle(bilder.map((bild, i) => ({ bild, x: [560, 1040][i] - 114, y: 306, g: 1.14 })));
  }

  // Freie Bilder auf der Bühne. Jedes: { bild, x, y (linke obere Ecke), g (Maßstab),
  // b, h (Größe im eigenen Raster), tippbar }. Tippbare Bilder kann waehleDing melden.
  stelle(liste) {
    this.dingbilder.innerHTML = '';
    for (const { bild, x, y, g = 1, b = 200, h = 240, tippbar = true } of liste) {
      const mx = x + (b * g) / 2;
      const my = y + (h * g) / 2;
      const r = Math.max(b, h) * g * 0.55;
      const el = gruppe(`<ellipse class="schein" cx="${mx}" cy="${my}" rx="${r}" ry="${r}" fill="${F.leuchten}" opacity="0"/><g transform="translate(${x} ${y}) scale(${g})">${bild}</g>${tippbar ? `<rect x="${mx - r}" y="${my - r}" width="${2 * r}" height="${2 * r}" fill="transparent"/>` : ''}`, tippbar ? 'ding knopf' : 'ding');
      if (!tippbar) el.setAttribute('pointer-events', 'none');
      el.dataset.tippbar = tippbar ? '1' : '';
      this.dingbilder.append(el);
    }
  }

  leuchteDing(i, an = true) {
    const s = this.dingbilder.children[i]?.querySelector('.schein');
    if (!s) return;
    s.setAttribute('opacity', an ? '.75' : '0');
    s.classList.toggle('pulsiert', an);
  }

  // Wartet auf einen Tipp auf eines der tippbaren Bilder und meldet seine Nummer.
  async waehleDing({ leuchten = true } = {}) {
    const els = [...this.dingbilder.children];
    const tippbar = (el) => el.dataset.tippbar === '1';
    if (leuchten) els.forEach((el, i) => tippbar(el) && this.leuchteDing(i, true));
    const wahl = await this.warteAuf((hoere, ende) => els.forEach((el, i) => tippbar(el) && hoere(el, () => ende(i))));
    els.forEach((_, i) => this.leuchteDing(i, false));
    return wahl;
  }

  // Handlung: jedes Ding einmal antippen. beiTipp(k, schonMarkiert) meldet jeden Tipp.
  // Endet von selbst, wenn alle markiert sind, oder wenn bis() wahr wird.
  async tippeAn(platz, beiTipp) {
    const liste = this.auf(platz);
    let doppelt = 0;
    await this.warteAuf((hoere, ende) => {
      const tippe = (k) => {
        if (k.markiert) {
          doppelt += 1;
        } else {
          this.markiere(k, true);
        }
        beiTipp?.(k, liste.filter((x) => x.markiert).length);
        if (liste.every((x) => x.markiert)) ende();
      };
      for (const k of liste) hoere(k.el, () => tippe(k));
      // Hilfe: Die Eule tippt das nächste Ding an.
      this.hilfe = async () => {
        const k = liste.find((x) => !x.markiert);
        if (k) tippe(k);
      };
    });
    return { doppelt };
  }

  // Handlung im Takt: Die Eule zählt im eigenen Tempo, das Kind tippt mit.
  async tippeImTakt(platz, n, takt = 1700) {
    const liste = this.auf(platz);
    let tipps = 0;
    const h = [];
    for (const k of liste) {
      const fn = (ev) => {
        if (!ev.isPrimary) return;
        tipps += 1;
        this.eule.ton('tipp');
        if (!k.markiert) this.markiere(k, true);
      };
      k.el.addEventListener('pointerdown', fn);
      h.push(() => k.el.removeEventListener('pointerdown', fn));
    }
    for (let i = 1; i <= n; i += 1) {
      this.eule.ruf(zahl(i));
      await this.warte(takt);
    }
    await this.warte(800);
    h.forEach((f) => f());
    return { tipps, markiert: liste.filter((k) => k.markiert).length };
  }
}

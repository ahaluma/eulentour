// Eingabe des Spielers: Karten, Daumen, Weiter, Tippen und Ziehen (docs/neubau.md, Abschnitt 3 und 4).
// Jede Eingabe liefert die Wahl, null nach der Wartezeit, { figur: id }, wenn der Spieler eine Figur antippt,
// oder { daneben: true }, wenn er daneben tippt oder ein Ding neben dem Ziel loslässt.
import { svg, setze, ortVon, fliege, takt, dauer } from './werkzeug.js';
import { punkteBild, daumenKnopf, weiterKnopf } from './dinge.js';

export const WARTEZEIT = 15000; // Karten, Daumen, Weiter, Tippen
export const WARTEZEIT_ZIEHEN = 12000;
export const TIPPZIEL_MIN = 60; // Pixel, auch wenn das Bild kleiner ist
const ZIEH_SCHWELLE = 15; // so weit in Einheiten der Szene, dann ist es Ziehen und kein Tippen

// Welches Ziel trifft ein Punkt? Das nächste, großzügig gemessen. Rein.
export function trifft(ziele, p) {
  return ziele
    .map((z) => ({ z, d: ((p.x - z.x) / (z.rx + 30)) ** 2 + ((p.y - z.y) / (z.ry + 34)) ** 2 }))
    .filter((t) => t.d <= 1)
    .sort((a, b) => a.d - b.d)[0]?.z ?? null;
}

// Halbe Größe einer Tippfläche in Einheiten der Szene: nie kleiner als 60 Pixel auf dem Bildschirm, aber
// höchstens rmax, damit Nachbarn sich nicht überdecken. Rein.
export function tippRadius(r, pxProEinheit, rmax = Infinity) {
  return Math.min(rmax, Math.max(r + 12, TIPPZIEL_MIN / 2 / pxProEinheit));
}

export class Eingabe {
  // szene: das SVG; ringe: die oberste Ebene; feld: das Antwortfeld (HTML); geduld: Wartezeiten nie kürzen.
  constructor({ szene, ringe, feld, geduld = false }) {
    Object.assign(this, { szene, ringe, feld, geduld, warter: null, abgelegt: null });
    szene.addEventListener('click', (e) => this.tippInSzene(e));
    // Der Finger zieht Dinge, er schiebt nicht die Seite: Ältere Browser hören nur auf preventDefault.
    szene.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  }

  // Ein Tipp in die Szene, der kein Ziel trifft: auf eine Figur oder daneben (Zweig e).
  tippInSzene(e) {
    if (!this.warter || e.target.closest?.('.tipp')) return;
    const figur = e.target.closest?.('.fig');
    this.warter(figur ? { figur: figur.dataset.id } : { daneben: true });
  }

  raeume() {
    this.feld.innerHTML = '';
    this.feld.classList.remove('zeigt');
    this.ringe.innerHTML = '';
    for (const d of this.szene.querySelectorAll?.('.lockt') ?? []) d.classList.remove('lockt', 'gewaehlt');
  }

  pxProEinheit() {
    const m = this.szene.getScreenCTM?.();
    return m ? Math.hypot(m.a, m.b) || 1 : 1;
  }

  punkt(e) {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(this.szene.getScreenCTM().inverse());
    return { x: p.x, y: p.y };
  }

  // Wartet auf einen der Knöpfe [Element, Wert] oder auf this.warter(wert). Nach ms kommt null.
  warteAuf(knoepfe, ms) {
    return new Promise((ok) => {
      let fertig = false;
      const ende = (wert) => {
        if (fertig) return;
        fertig = true;
        clearTimeout(uhr);
        this.warter = null;
        ok(wert);
      };
      const uhr = setTimeout(() => ende(null), ms * (this.geduld ? 1 : takt.tempo === 1 ? takt.warten : 0.02));
      this.warter = ende;
      for (const [el, wert] of knoepfe) {
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          if (fertig) return;
          el.classList.add('gewaehlt');
          setTimeout(() => ende(wert), dauer(160));
        }, { once: true });
      }
    });
  }

  // Nach der Wahl bleibt der gewählte Knopf stehen, die anderen werden blass. raeume() nimmt sie weg.
  async wahl(knoepfe, ms) {
    const wert = await this.warteAuf(knoepfe, ms);
    if (knoepfe.some(([el]) => el.classList.contains('gewaehlt'))) this.feld.classList.add('zeigt');
    else this.raeume();
    return wert;
  }

  knopf(klasse, inhalt, name) {
    const b = document.createElement('button');
    b.className = klasse;
    b.innerHTML = inhalt;
    b.setAttribute('aria-label', name);
    this.feld.append(b);
    return b;
  }

  // Bildkarten: oben das Punktbild, darunter die Ziffer.
  // zaehlen: Orte in der Szene, die der Spieler beim Zählen antippen kann. Sie leuchten kurz auf.
  karten(zahlen, { ms = WARTEZEIT, zaehlen = [] } = {}) {
    this.raeume();
    for (const z of zaehlen) {
      this.flaeche(z, 'tipp zaehl').addEventListener('click', (e) => {
        e.stopPropagation();
        const licht = svg('ellipse', { class: 'leuchten', cx: z.x, cy: z.y, rx: z.rx + 6, ry: z.ry + 6 });
        this.ringe.append(licht);
        setTimeout(() => licht.remove(), 900);
      });
    }
    return this.wahl(zahlen.map((n) => [this.knopf('karte', `${punkteBild(n)}<span>${n}</span>`, String(n)), n]), ms);
  }

  // Gesichterkarten: je Karte das Gesicht einer Figur (Begrüßungs-Rätsel). karten: [[Wert, SVG-Text, Name]].
  gesichter(karten, { ms = WARTEZEIT } = {}) {
    this.raeume();
    return this.wahl(karten.map(([wert, bild, name]) => [this.knopf('karte gesicht', `<svg viewBox="-30 -30 60 60">${bild}</svg>`, name), wert]), ms);
  }

  // Passt (links, wahr) oder passt nicht (rechts, falsch).
  daumen({ ms = WARTEZEIT } = {}) {
    this.raeume();
    return this.wahl([[this.knopf('kreis', daumenKnopf(true), 'Ja'), true], [this.knopf('kreis', daumenKnopf(false), 'Nein'), false]], ms);
  }

  // Weiter steht am Platz der Daumen. ruft: Nach so vielen Millisekunden leuchtet der Kreis dahinter auf.
  async weiter({ ms = WARTEZEIT, ruft = null } = {}) {
    this.raeume();
    const b = this.knopf('kreis', weiterKnopf(), 'Weiter');
    const uhr = ruft == null ? null : setTimeout(() => b.classList.add('ruft'), dauer(ruft));
    const wert = await this.wahl([[b, true]], ms);
    clearTimeout(uhr);
    return wert;
  }

  // Eine Regel für alles, was der Spieler bewegen oder antippen soll (css/quer.css): nur leicht hervorheben.
  // Ein Ding, das schon in der Szene liegt, pulsiert selbst sanft. Wo kein Ding ist (ein Platz, ein Vorrat),
  // zeigt ein dünner, ruhiger Ring die Stelle. Kein Blinken, keine kräftigen Ringe.
  ring(z, leise = false) {
    const r = svg('ellipse', { class: leise ? 'ring leise' : 'ring', cx: z.x, cy: z.y, rx: z.rx, ry: z.ry });
    this.ringe.append(r);
    return r;
  }

  flaeche(z, klasse = 'tipp') {
    const px = this.pxProEinheit();
    const f = svg('ellipse', {
      cx: z.x, cy: z.y, rx: tippRadius(z.rx, px, z.rmax), ry: tippRadius(z.ry, px, z.rmax), fill: '#fff', 'fill-opacity': '0.01', class: klasse,
    });
    this.ringe.append(f);
    return f;
  }

  // Ziele in der Szene antippen. ziele: [{ x, y, rx, ry, wert, rmax? }]. Liefert den Wert des Ziels.
  // weiter: Dazu steht der Knopf Weiter da. Tippt der Spieler ihn an, kommt { weiter: true }.
  // leise: Statt der Ringe pulsieren die Bilder und Karten selbst leicht (Gleiches Bild finden).
  async tippe(ziele, { ms = WARTEZEIT, weiter = false, leise = false } = {}) {
    this.raeume();
    if (weiter) this.knopf('kreis', weiterKnopf(), 'Weiter').addEventListener('click', (e) => { e.stopPropagation(); this.warter?.({ weiter: true }); }, { once: true });
    const knoepfe = ziele.map((z) => {
      this.ring(z, leise);
      return [this.flaeche(z), z.wert];
    });
    this.szene.classList.toggle('leise', leise);
    const wert = await this.warteAuf(knoepfe, ms);
    this.szene.classList.remove('leise');
    this.ringe.innerHTML = '';
    if (weiter) this.feld.innerHTML = '';
    return wert;
  }

  folge(e, bewege, los) {
    e.preventDefault();
    bewege(this.punkt(e));
    const zieh = (ev) => bewege(this.punkt(ev));
    const ende = (ev) => {
      window.removeEventListener('pointermove', zieh);
      window.removeEventListener('pointerup', ende);
      window.removeEventListener('pointercancel', ende);
      los(this.punkt(ev));
    };
    window.addEventListener('pointermove', zieh);
    window.addEventListener('pointerup', ende);
    window.addEventListener('pointercancel', ende);
  }

  // Dinge auf Ziele bringen: ziehen oder tippen, beides zählt gleich.
  //   dinge: [{ x, y, rx, ry, wert, el? , bild? }]  el: ein Ding, das schon in der Szene liegt und mitgeht.
  //                                                 bild: SVG-Text für ein neues Ding aus einer Quelle.
  //   ziele: [{ x, y, rx, ry, wert }]
  // Liefert { ding, ziel, ort } mit den Werten. ort: wo losgelassen wurde (dort beginnt das Ding dann).
  // Tippen: Gibt es nur ein Ding, genügt ein Tipp auf das Ziel. Gibt es nur ein Ziel, genügt ein Tipp auf
  // das Ding. Sonst erst das Ding, dann das Ziel.
  // weiter: Dazu steht der Knopf Weiter da. Tippt der Spieler ihn an, kommt { weiter: true }.
  async ziehe(dinge, ziele, { ms = WARTEZEIT_ZIEHEN, weiter = false } = {}) {
    this.raeume();
    if (weiter) {
      this.knopf('kreis', weiterKnopf(), 'Weiter').addEventListener('click', (e) => {
        e.stopPropagation();
        this.warter?.({ weiter: true });
      }, { once: true });
    }
    let gewaehlt = dinge.length === 1 ? dinge[0] : null;
    const fertig = (ding, ziel, ort = null) => this.warter?.({ ding: ding.wert, ziel: ziel.wert, ort });
    const zielFlaechen = ziele.map((z) => {
      this.ring(z);
      const f = this.flaeche(z);
      f.addEventListener('click', (e) => {
        e.stopPropagation();
        if (gewaehlt) fertig(gewaehlt, z);
      });
      return f;
    });
    // Liegt das Ding schon da, pulsiert es selbst leicht. Ein neues Ding aus einem Vorrat hat noch kein Bild:
    // Dort zeigt der ruhige Ring die Stelle.
    const marke = new Map(dinge.map((d) => [d, d.el ?? this.ring(d)]));
    for (const d of dinge) {
      if (d.el) d.el.classList.add('lockt');
      const griff = this.flaeche(d, 'tipp zieh');
      griff.addEventListener('click', (e) => {
        e.stopPropagation();
        if (ziele.length === 1) fertig(d, ziele[0]);
        else {
          gewaehlt = d;
          for (const [x, m] of marke) m.classList.toggle('gewaehlt', x === d);
        }
      });
      griff.addEventListener('pointerdown', (e) => this.beginneZug(e, d, ziele, fertig));
    }
    const wert = await this.warteAuf([], ms);
    for (const f of zielFlaechen) f.remove();
    for (const d of dinge) d.el?.classList.remove('lockt', 'gewaehlt');
    this.ringe.innerHTML = '';
    if (weiter) this.feld.innerHTML = '';
    return wert;
  }

  beginneZug(e, d, ziele, fertig) {
    const p0 = this.punkt(e);
    let weit = 0, geist = null;
    const heim = d.el ? ortVon(d.el) : null;
    const bewege = (p) => {
      weit = Math.max(weit, Math.hypot(p.x - p0.x, p.y - p0.y));
      if (weit < ZIEH_SCHWELLE) return;
      if (d.el) {
        d.el.dataset.heim = JSON.stringify(heim); // dorthin rutscht es zurück, wenn es nicht passt
        setze(d.el, p.x, p.y - 20, heim.s * 1.1);
      }
      else {
        if (!geist) {
          geist = svg('g', { 'pointer-events': 'none' }, d.bild ?? '');
          this.ringe.append(geist);
        }
        geist.setAttribute('transform', `translate(${p.x} ${p.y - 30})`);
      }
    };
    const los = async (p) => {
      if (weit < ZIEH_SCHWELLE) return; // nur angetippt: das Antippen übernimmt
      const z = trifft(ziele, p);
      if (z && this.warter) {
        geist?.remove();
        if (d.el) d.el.dataset.s = heim.s;
        fertig(d, z, { x: p.x, y: p.y - (d.el ? 20 : 30) });
        return;
      }
      // Daneben ist kein Fehler: Das Ding rutscht zurück an seinen Ort.
      const melde = this.warter;
      if (d.el) {
        d.el.dataset.s = heim.s;
        await fliege(d.el, heim.x, heim.y, 300, 10);
      } else if (geist) {
        try {
          await geist.animate([{ transform: `translate(${p.x}px,${p.y - 30}px)` }, { transform: `translate(${d.x}px,${d.y - 16}px)` }], { duration: dauer(300), easing: 'ease-in' }).finished;
        } catch {
          // abgebrochen
        }
        geist.remove();
      }
      if (melde && this.warter === melde) melde({ daneben: true });
    };
    this.folge(e, bewege, los);
  }
}

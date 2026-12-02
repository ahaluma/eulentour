// Die Bühne im Querformat (docs/neubau.md, Abschnitt 3 und 4): eine Szene, die den Bildschirm füllt, mit
// Ebenen, Figuren, Dingen, Blasen und Eingabe. Skripte benutzen nur die Methoden unter „Schnittstelle“.
// Die Bühne kennt weder Lernstand noch Auswahl. Für Tests gibt es die Attrappe in test/hilfen.mjs.
import { svg, setze, ortVon, fliege, laufe, hopse, warte, takt } from './werkzeug.js';
import { FIG, KOPF_H, BREITE, stempel } from './figuren.js';
import { dingBild, DING_MASS, KEKS_ORT, tablettOrt, tablettBild, doseBild, punkte3, servietteBild, mausBild } from './dinge.js';
import { Eingabe } from './eingabe.js';
import { Sprecher } from './sprechen.js';
import { zahl, gross } from '../sprache.js';

// Von hinten nach vorn.
export const EBENEN = ['welt', 'sitze', 'faecher', 'figuren', 'vorn', 'kisten', 'dinge', 'blasen', 'hinweise', 'ringe'];
export const GESTEN = ['nicken', 'huepfen', 'stutzen', 'winken', 'kauen', 'denken'];
// Die Methoden, die ein Skript benutzen darf. Die Attrappe hat genau dieselben.
export const SCHNITTSTELLE = [
  'zeigeStation', 'setzeFigur', 'stelleVorrat', 'raeumeAntworten',
  'geheZu', 'fliegeZu', 'schaue', 'geste',
  'nimm', 'trage', 'lege', 'rutscheZurueck', 'leuchte', 'oeffne', 'iss', 'decke', 'husche', 'zeigeBild',
  'sag', 'gastSagt', 'denkt', 'stille',
  'zeigeTipp', 'zaehleLaut',
  'karten', 'daumen', 'weiter', 'tippe', 'ziehe',
];

const DEFS = `<defs>
  <linearGradient id="himmel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd8ff"/><stop offset="1" stop-color="#e9f7ff"/></linearGradient>
  <linearGradient id="wiese" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#78c460"/><stop offset="1" stop-color="#58a646"/></linearGradient>
  <pattern id="karo" width="56" height="56" patternUnits="userSpaceOnUse"><rect width="56" height="56" fill="#c4473c"/><rect width="28" height="56" fill="#fff" opacity=".13"/><rect width="56" height="28" fill="#fff" opacity=".13"/></pattern>
  <radialGradient id="sonne"><stop offset=".55" stop-color="#ffe066"/><stop offset="1" stop-color="#ffe066" stop-opacity="0"/></radialGradient>
  <clipPath id="kreis"><circle r="27"/></clipPath>
</defs>`;

// Das Gerüst der Bühne als HTML: Szene, Blase der Eule oben links, Antwortfeld oben rechts.
export const GERUEST = `<svg id="szene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Die Szene">${DEFS}${EBENEN.map((e) => `<g id="${e}"></g>`).join('')}</svg>
<div id="blase" role="status" aria-live="polite"><div class="wer"><svg viewBox="-30 -30 60 60"></svg></div><div class="txt"></div></div>
<div id="antwortfeld"><div id="antworten"></div></div>`;

export class Buehne {
  // wurzel: das Element, in dem die Bühne steht. sprecher: für Tests austauschbar.
  constructor(wurzel, { sprecher = new Sprecher({ tempo: takt.tempo }), geduld = false } = {}) {
    wurzel.innerHTML = GERUEST;
    this.wurzel = wurzel;
    this.szene = wurzel.querySelector('#szene');
    this.e = Object.fromEntries(EBENEN.map((id) => [id, wurzel.querySelector(`#${id}`)]));
    this.blase = wurzel.querySelector('#blase');
    this.sprecher = sprecher;
    this.eingabe = new Eingabe({ szene: this.szene, ringe: this.e.ringe, feld: wurzel.querySelector('#antworten'), geduld });
    this.leere();
  }

  leere() {
    Object.assign(this, { L: null, kulisse: null, fig: {}, sitz: {}, traegt: {}, vorrat: {}, uebrig: 0, behaelter: {}, gastBlase: null, aufTeller: {}, decken: {} });
  }

  // ---------- Orte

  // Wo eine Figur sitzt: 'eule', 'spieler' oder die Nummer eines Gästeplatzes.
  sitzOrt(sitz) {
    const p = sitz === 'eule' ? this.L.eule : sitz === 'spieler' ? this.L.spieler : this.L.gaeste[sitz];
    if (!p) throw new Error(`Kein Sitz: ${sitz}`);
    return p;
  }

  tablett(art) {
    return tablettOrt(this.L, this.kulisse.TABLETTS, this.kulisse.TABLETT_LUECKE, art);
  }

  // Ein Ort als { x, y, rx, ry }. Erlaubt sind: ein Objekt mit x und y, ein Ding (Element), der Name einer
  // Figur (wo sie gerade ist) und diese Wörter:
  //   'sitz:hase'      der Sitz der Figur        'platz:hase'       vor ihr, wo ihr Teller steht
  //   'platz:hase:becher'  dort, wo ihr Becher steht (teller, becher, loeffel, keks, rechts)
  //   'bei:hase'       wo jemand steht, der ihr etwas bringt
  //   'vorrat:teller'  das Tablett               'an:vorrat:teller' wo man steht, um daraus zu nehmen
  //   'extra:0'        ein Teller, der niemandem gehört ('extra:0:keks' der nächste freie Platz darauf)
  //   'dose', 'an:dose', 'mitte', 'uebrig', 'aus'
  ort(o) {
    if (o && typeof o === 'object') {
      if (o.dataset) {
        const p = ortVon(o), [rx, ry] = DING_MASS[o.dataset.art] ?? [30, 30];
        return { x: p.x, y: p.y, rx, ry };
      }
      return { rx: 30, ry: 30, ...o };
    }
    const L = this.L, [a, b, c] = String(o).split(':');
    if (this.fig[a] && b === undefined) {
      const p = ortVon(this.fig[a]);
      return { x: p.x, y: p.y - (KOPF_H[a] * p.s) / 2, rx: BREITE[a] * p.s, ry: (KOPF_H[a] * p.s) / 2 };
    }
    if (a === 'sitz') return { ...this.sitzOrt(this.sitz[b]), rx: 60, ry: 30 };
    if (a === 'platz' || a === 'bei') {
      const t = this.sitzOrt(this.sitz[b]).t;
      if (a === 'bei') return { x: t.x - 60, y: t.y + 84, rx: 40, ry: 20 };
      if (c === 'keks') return this.keksOrt(t, b);
      // 'rechts': rechts neben dem Teller, wo ein Löffel liegen kann, der dort nicht hingehört.
      const [dx, dy] = L.off[c ?? 'teller'], [rx, ry] = DING_MASS[c === 'rechts' ? 'loeffel' : c ?? 'teller'];
      return { x: t.x + dx, y: t.y + dy, rx, ry };
    }
    if (a === 'extra') {
      const t = { x: L.extra[b][0], y: L.extra[b][1] };
      return c === 'keks' ? this.keksOrt(t, `extra:${b}`) : { ...t, rx: 54, ry: 24 };
    }
    if (a === 'vorrat') {
      const k = this.tablett(b), s = L.vorrat.s;
      return { x: k.x, y: k.y - 52 * s, rx: k.hw - 4, ry: 34 * s, rmax: k.hw + 4 };
    }
    if (a === 'an' && b === 'vorrat') {
      const k = this.tablett(c);
      return { x: k.x, y: k.y - 40 * L.vorrat.s, rx: 40, ry: 20 };
    }
    if (a === 'dose') return { x: L.dose.x, y: L.dose.y - 24, rx: 56, ry: 34 };
    if (a === 'an' && b === 'dose') return { x: L.dose.x - 120, y: L.dose.y + 16, rx: 40, ry: 20 };
    if (a === 'mitte') return { x: L.mitte.x - 90 * L.eule.s, y: L.mitte.y + 40, rx: 40, ry: 20 };
    if (a === 'uebrig') return { x: L.uebrig.x + L.uebrig.dx * this.uebrig, y: L.uebrig.y, rx: 30, ry: 20 };
    if (a === 'aus') return { x: L.aus, y: L.eule.y, rx: 40, ry: 20 };
    throw new Error(`Unbekannter Ort: ${o}`);
  }

  // Der nächste freie Platz für einen Keks auf dem Teller bei t. haufen: 'hase' oder 'extra:0'.
  keksOrt(t, haufen) {
    const belegt = (this.aufTeller[haufen] ?? []).map((d) => Number(d.dataset.nr));
    const nr = KEKS_ORT.findIndex((_, i) => !belegt.includes(i));
    const [dx, dy] = KEKS_ORT[Math.max(0, nr)];
    return { x: t.x + dx, y: t.y + dy, rx: 18, ry: 18, nr: Math.max(0, nr) };
  }

  figur(wer) {
    const f = this.fig[wer];
    if (!f) throw new Error(`Die Figur ist nicht auf der Bühne: ${wer}`);
    return f;
  }

  // ---------- Schnittstelle: Aufbau

  // Baut den Hintergrund einer Station und leert alle Ebenen. kulisse: { LAYOUT, male, TABLETTS, … }.
  zeigeStation(kulisse) {
    this.stille();
    this.eingabe.raeume();
    this.leere();
    this.kulisse = kulisse;
    this.L = kulisse.LAYOUT;
    const { welt, sitze } = kulisse.male(this.L);
    for (const e of Object.values(this.e)) e.innerHTML = '';
    this.e.welt.innerHTML = welt;
    this.e.sitze.innerHTML = sitze;
    this.szene.setAttribute('viewBox', this.L.vb);
    this.szene.dataset.station = this.L.id;
    const weite = this.L.breite + 600;
    this.e.welt.querySelectorAll('.wolke').forEach((w, i) => w.animate?.(
      [{ transform: 'translateX(-300px)' }, { transform: `translateX(${weite}px)` }],
      { duration: (90 + i * 40) * 1000, iterations: Infinity, delay: -i * 40000 }));
  }

  // Stellt eine Figur auf ihren Sitz: 'eule', 'spieler' oder 0 bis 3 für Gäste. draussen: Sie wartet noch
  // rechts außerhalb des Bildes und kommt mit geheZu(wer, 'sitz:wer').
  setzeFigur(id, sitz, { draussen = false } = {}) {
    if (!FIG[id]) throw new Error(`Unbekannte Figur: ${id}`);
    this.fig[id]?.remove();
    const p = this.sitzOrt(sitz);
    const g = svg('g', { class: `fig g${Object.keys(this.fig).length + 1}`, 'data-id': id }, FIG[id]());
    setze(g, draussen ? this.L.aus : p.x, p.y, p.s);
    this.e.figuren.append(g);
    this.fig[id] = g;
    this.sitz[id] = sitz;
    this.traegt[id] = [];
    return g;
  }

  // Stellt einen Vorrat hin, aus dem Figuren nehmen: n Teller, Becher oder Löffel auf ihrem Tablett
  // ('vorrat') oder n Kekse in der Dose ('dose'). Nichts erscheint später aus dem Nichts.
  stelleVorrat(art, n, ort = art === 'keks' ? 'dose' : 'vorrat') {
    if (ort === 'dose') {
      if (!this.behaelter.dose) {
        const d = svg('g', { class: 'behaelter', transform: `translate(${this.L.dose.x} ${this.L.dose.y})` }, doseBild());
        this.e.vorn.append(d);
        this.behaelter.dose = { el: d, offen: false };
      }
      this.vorrat[art] = { ort, n, stapel: [] };
      return;
    }
    const k = this.tablett(art), s = this.L.vorrat.s;
    if (!this.vorrat[art]) this.e.kisten.append(svg('g', { class: 'tablett', 'data-art': art, transform: `translate(${k.x} ${k.y}) scale(${s})` }, tablettBild(art, this.kulisse.TABLETTS[art])));
    for (const el of this.vorrat[art]?.stapel ?? []) el.remove();
    const stapel = [];
    for (let i = 0; i < n; i += 1) {
      const [x, y] = this.stapelOrt(art, i, n);
      stapel.push(this.neuesDing(art, i, x, y, 0.8));
    }
    this.vorrat[art] = { ort, n, stapel };
  }

  // Wo das i-te von n Dingen auf seinem Tablett steht.
  stapelOrt(art, i, n) {
    const k = this.tablett(art), s = this.L.vorrat.s;
    if (art === 'teller') return [k.x, k.y - 66 * s - i * 7];
    const breite = (k.hw - 22) * 2, schritt = n > 1 ? Math.min(26, breite / (n - 1)) : 0;
    return [k.x + (i - (n - 1) / 2) * schritt, k.y - (art === 'becher' ? 58 : 70) * s];
  }

  neuesDing(art, i, x, y, s = 1) {
    const g = svg('g', { class: 'ding', 'data-art': art }, `<g>${dingBild(art, i)}</g>`);
    setze(g, x, y, s);
    this.e.dinge.append(g);
    return g;
  }

  raeumeAntworten() {
    this.eingabe.raeume();
  }

  // ---------- Schnittstelle: Figuren

  // Wohin eine Figur geht, wenn das Ziel ein Vorrat, die Dose oder der Platz einer anderen Figur ist.
  stehOrt(ort) {
    if (typeof ort !== 'string') return this.ort(ort);
    if (ort.startsWith('vorrat:')) return this.ort(`an:${ort}`);
    if (ort === 'dose') return this.ort('an:dose');
    if (ort.startsWith('platz:')) return this.ort(`bei:${ort.split(':')[1]}`);
    if (ort.startsWith('extra:')) { const p = this.ort(ort); return { ...p, x: p.x - 70, y: p.y + 40 }; }
    return this.ort(ort);
  }

  // Was eine Figur trägt, geht mit ihr. i: das wievielte Ding.
  tragOrt(wer, p, i, n) {
    const s = ortVon(this.figur(wer)).s;
    return { x: p.x + (i - (n - 1) / 2) * 12, y: p.y - KOPF_H[wer] * s * 0.42 - i * 5 };
  }

  async bewege(wer, ort, art) {
    const f = this.figur(wer), p = this.stehOrt(ort), last = this.traegt[wer];
    const start = ortVon(f);
    if (Math.hypot(start.x - p.x, start.y - p.y) < 5) return;
    const weg = Math.hypot(start.x - p.x, start.y - p.y);
    const zuege = last.map((d, i) => {
      const t = this.tragOrt(wer, p, i, last.length);
      return art === 'flug' ? fliege(d, t.x, t.y, 900, 160) : laufe(d, t.x, t.y, Math.max(700, weg * 1.6));
    });
    if (art === 'flug') {
      f.classList.add('flattert');
      await Promise.all([fliege(f, p.x, p.y, 900, 160), ...zuege]);
      f.classList.remove('flattert');
    } else await Promise.all([laufe(f, p.x, p.y, Math.max(700, weg * 1.6)), ...zuege]);
  }

  // Die Figur läuft mit kleinen Hüpfern. Endet erst, wenn sie angekommen ist.
  geheZu(wer, ort) {
    return this.bewege(wer, ort, 'gang');
  }

  // Nur die Eule fliegt.
  fliegeZu(wer, ort) {
    if (wer !== 'eule') throw new Error(`Nur die Eule fliegt, nicht: ${wer}`);
    return this.bewege(wer, ort, 'flug');
  }

  // Die Figur dreht den Kopf zum Ziel. ziel leer: Sie schaut wieder geradeaus.
  async schaue(wer, ziel = null) {
    const kopf = this.figur(wer).querySelector('.kopf');
    if (ziel == null) kopf.style.transform = '';
    else {
      const hier = ortVon(this.figur(wer)), dort = this.ort(ziel);
      const dx = dort.x - hier.x, r = Math.abs(dx) < 20 ? 0 : Math.sign(dx);
      const runter = dort.y > hier.y - 60 ? 4 : 0;
      kopf.style.transform = `translate(${r * 5}px,${runter}px) rotate(${r * 5}deg)`;
    }
    await warte(300);
  }

  async geste(wer, art) {
    const f = this.figur(wer);
    if (art === 'huepfen') {
      hopse(f);
      await warte(450);
    } else if (art === 'nicken' || art === 'kauen') {
      f.classList.add(art === 'nicken' ? 'nickt' : 'mampf');
      await warte(art === 'nicken' ? 800 : 1600);
      f.classList.remove('nickt', 'mampf');
    } else if (art === 'stutzen') {
      f.classList.add('denkt', 'stutzt');
      await warte(900);
      f.classList.remove('denkt', 'stutzt');
    } else if (art === 'denken') {
      f.classList.add('denkt');
      await warte(900);
      f.classList.remove('denkt');
    } else if (art === 'winken') {
      f.classList.add(wer === 'eule' ? 'flattert' : 'winkt');
      await warte(1100);
      f.classList.remove('flattert', 'winkt');
    } else throw new Error(`Unbekannte Geste: ${art}`);
  }

  // ---------- Schnittstelle: Dinge

  // Die Figur nimmt ein Ding. ding: ein Ding aus der Szene oder die Art ('teller', 'keks' …): dann kommt
  // das nächste aus dem Vorrat. Liefert das Ding.
  async nimm(wer, ding, { sofort = false } = {}) {
    let d = ding;
    if (typeof ding === 'string') {
      const v = this.vorrat[ding];
      if (!v || v.n <= 0) throw new Error(`Kein Vorrat mehr: ${ding}`);
      v.n -= 1;
      if (v.ort === 'dose') d = this.neuesDing('keks', 0, this.L.dose.x, this.L.dose.y - 40);
      else d = v.stapel.pop();
    }
    this.gibFrei(d);
    this.e.dinge.append(d);
    const last = this.traegt[wer], p = ortVon(this.figur(wer));
    last.push(d);
    d.dataset.s = 1;
    const t = this.tragOrt(wer, p, last.length - 1, last.length);
    if (sofort) setze(d, t.x, t.y, 1);
    else await fliege(d, t.x, t.y, 350, 30);
    return d;
  }

  // Die Figur trägt das Ding zum Ort: Sie nimmt es, wenn sie es noch nicht hält, und geht hin.
  async trage(wer, ding, ort) {
    let d = ding;
    if (typeof ding === 'string' || !this.traegt[wer].includes(ding)) d = await this.nimm(wer, ding);
    await this.bewege(wer, ort, wer === 'eule' ? 'flug' : 'gang');
    return d;
  }

  gibFrei(d) {
    for (const liste of Object.values(this.traegt)) {
      const i = liste.indexOf(d);
      if (i >= 0) liste.splice(i, 1);
    }
    for (const liste of Object.values(this.aufTeller)) {
      const i = liste.indexOf(d);
      if (i >= 0) liste.splice(i, 1);
    }
    for (const v of Object.values(this.vorrat)) {
      const i = v.stapel.indexOf(d);
      if (i >= 0) {
        v.stapel.splice(i, 1);
        v.n -= 1;
      }
    }
  }

  // Legt das Ding an den Ort. 'platz:hase' meint die Stelle für diese Art von Ding, 'vorrat:teller' das
  // Tablett, 'uebrig' den Rand. von: wo es losgelassen wurde (dann rutscht es von dort).
  // sofort: ohne Weg, für den Aufbau einer Szene, die schon so dasteht.
  async lege(ding, ort, { von = null, sofort = false } = {}) {
    let ziel = ort;
    const art = ding.dataset.art, [a, b, c] = typeof ort === 'string' ? ort.split(':') : [];
    if (a === 'platz' && !c) ziel = `platz:${b}:${art}`;
    if (a === 'extra' && !c && art === 'keks') ziel = `extra:${b}:keks`;
    ding.dataset.heim = JSON.stringify(ortVon(ding));
    this.gibFrei(ding);
    const p = this.ort(ziel);
    let zu = null; // liegt dort eine Serviette, verschwindet der Keks darunter
    if ((a === 'platz' || a === 'extra') && art === 'keks') {
      ding.dataset.nr = p.nr;
      (this.aufTeller[a === 'extra' ? `extra:${b}` : b] ??= []).push(ding);
      zu = this.decken[a === 'extra' ? `extra:${b}` : b];
    }
    if (a === 'uebrig') this.uebrig += 1;
    let x = p.x, y = p.y, s = 1;
    if (a === 'vorrat') {
      const v = this.vorrat[b];
      [x, y] = this.stapelOrt(b, v.stapel.length, v.stapel.length + 1);
      v.stapel.push(ding);
      v.n += 1;
      s = 0.8;
    }
    if (von) setze(ding, von.x, von.y);
    ding.dataset.s = s;
    if (sofort) setze(ding, x, y, s);
    else await fliege(ding, x, y, von ? 220 : 600, von ? 6 : 80);
    if (zu) {
      zu.dinge.push(ding);
      ding.style.visibility = 'hidden';
    }
    // Zurück in die Dose: Der Keks verschwindet darin.
    if (a === 'dose' && art === 'keks') {
      ding.remove();
      this.vorrat.keks.n += 1;
    }
  }

  // Die Figur isst Kekse von ihrem Teller: Sie kaut, dann sind sie weg. n: so viele, sonst alle.
  async iss(wer, n = Infinity) {
    const f = this.figur(wer);
    f.classList.add('mampf');
    await warte(1600);
    f.classList.remove('mampf');
    const liste = (this.aufTeller[wer] ??= []);
    for (const d of liste.splice(Math.max(0, liste.length - n))) d.remove();
  }

  // Die Serviette deckt die Kekse auf einem Teller zu ('platz:hase', 'extra:0') oder gibt sie wieder frei.
  // frei: So viele Kekse schauen vorn heraus.
  async decke(ort, zu = true, { frei = 0 } = {}) {
    const [a, b] = ort.split(':'), haufen = a === 'extra' ? `extra:${b}` : b, t = this.ort(ort);
    const alt = this.decken[haufen];
    if (alt) {
      alt.el.remove();
      for (const d of alt.dinge) d.style.visibility = '';
      for (const [d, x, y] of alt.vorn) setze(d, x, y, 1);
      delete this.decken[haufen];
    }
    if (!zu) return warte(300);
    const dinge = [...(this.aufTeller[haufen] ?? [])], vorn = [];
    dinge.forEach((d, i) => {
      if (i >= dinge.length - frei) {
        const p = ortVon(d);
        vorn.push([d, p.x, p.y]);
        setze(d, t.x + (vorn.length - (frei + 1) / 2) * 28, t.y + 26, 1);
      } else d.style.visibility = 'hidden';
    });
    const el = svg('g', { class: 'serviette', transform: `translate(${t.x} ${t.y})` }, servietteBild);
    this.e.dinge.append(el);
    for (const [d] of vorn) this.e.dinge.append(d);
    this.decken[haufen] = { el, dinge, vorn };
    return warte(400);
  }

  // Die Maus Krümel huscht vorn an der Decke entlang und ist wieder weg.
  async husche() {
    const L = this.L, y = L.decke[2][1] + 30;
    const el = svg('g', { class: 'maus' }, mausBild);
    setze(el, L.decke[2][0] + 60, y, 1);
    this.e.vorn.append(el);
    await fliege(el, L.decke[3][0] - 160, y, 2200, 8);
    el.remove();
  }

  // Eine Figur zeigt kurz ein Bild neben ihrem Kopf, zum Beispiel die Eule ein Würfelbild mit den Federn.
  async zeigeBild(wer, bild, ms = 1500) {
    const g = this.bildBlase(wer, bild, false);
    await warte(ms);
    g.remove();
  }

  // Daneben ist kein Fehler: Das Ding rutscht dorthin zurück, wo es vor dem letzten Legen war.
  async rutscheZurueck(ding) {
    const heim = ding.dataset.heim ? JSON.parse(ding.dataset.heim) : ortVon(ding);
    ding.dataset.s = heim.s;
    await fliege(ding, heim.x, heim.y, 300, 10);
  }

  // Der Ort leuchtet kurz auf, damit alle hinschauen.
  async leuchte(ort) {
    const p = this.ort(ort);
    const r = svg('ellipse', { class: 'leuchten', cx: p.x, cy: p.y, rx: p.rx + 10, ry: p.ry + 8 });
    this.e.hinweise.append(r);
    await warte(900);
    r.remove();
  }

  // Öffnet oder schließt einen Behälter ('dose').
  async oeffne(behaelter, auf = true) {
    const b = this.behaelter[behaelter];
    if (!b) throw new Error(`Kein Behälter: ${behaelter}`);
    if (b.offen === auf) return;
    b.offen = auf;
    const zu = 'translate(0px,0px) rotate(0deg)', offen = 'translate(-86px,40px) rotate(-14deg)';
    try {
      await b.el.querySelector('.deckel').animate([{ transform: auf ? zu : offen }, { transform: auf ? offen : zu }], { duration: 600 * takt.tempo, fill: 'forwards', easing: 'ease-in-out' }).finished;
    } catch {
      // abgebrochen
    }
  }

  // ---------- Schnittstelle: Sprechen

  zeigeBlase(wer, text) {
    this.blase.querySelector('.wer svg').innerHTML = `<g transform="scale(1.1)">${stempel(wer)}</g>`;
    this.blase.querySelector('.txt').textContent = text;
    this.blase.dataset.wer = wer;
    this.blase.classList.add('an');
  }

  // Wer spricht, ist zu sehen: Schnabel oder Maul bewegt sich, und die Figur hüpft beim ersten Wort leicht.
  async spricht(wer, text) {
    const f = this.fig[wer];
    f?.classList.add('spricht');
    f?.firstElementChild?.animate?.([{ transform: 'translateY(0)' }, { transform: 'translateY(-10px)' }, { transform: 'translateY(0)' }], { duration: 320 * takt.tempo });
    await this.sprecher.sprich(wer, text);
    f?.classList.remove('spricht');
  }

  // Die Eule spricht: Text in der Blase oben links und Sprachausgabe zugleich.
  async sag(satz) {
    this.gastBlase?.remove();
    this.gastBlase = null;
    this.zeigeBlase('eule', satz);
    await this.spricht('eule', satz);
  }

  // Ein Gast spricht: eine Bildblase über seinem Kopf (links sein Stempel, rechts das Bild) und die
  // Sprachausgabe in seiner Stimme. Ohne Ton steht der Satz zum Lesen in der Blase oben links.
  // Die Bildblase bleibt, bis jemand anderes spricht oder stille() ruft.
  async gastSagt(wer, satz, bild = '') {
    this.gastBlase?.remove();
    this.gastBlase = this.bildBlase(wer, bild, false);
    if (!this.sprecher.hoerbar) this.zeigeBlase(wer, satz);
    else this.blase.classList.remove('an');
    await this.spricht(wer, satz);
    await warte(500);
  }

  // Die Bildblase steht neben dem Kopf, so hoch, dass sie dem Nachbarn nicht das Gesicht verdeckt. Ganz
  // rechts steht sie links von der Figur. spitze: wohin sie zeigt, in ihren eigenen Einheiten.
  blasenOrt(wer) {
    const { x, y, s } = ortVon(this.figur(wer)), bs = this.L.bs;
    const links = x + 60 * s + 200 * bs > this.L.breite - 10;
    const o = { x: links ? x - 60 * s - 200 * bs : x + 60 * s, y: y - 200 * s - 48 * bs, links, bs };
    o.spitze = { x: (x + (links ? -24 : 24) * s - o.x) / bs, y: (y - KOPF_H[wer] * s + 6 - o.y) / bs };
    return o;
  }

  bildBlase(wer, inhalt, denken) {
    const o = this.blasenOrt(wer), { x: tx, y: ty } = o.spitze;
    const [a, b] = o.links ? [186, 150] : [14, 50];
    const spitze = `<path d="M${a} 30 L${tx} ${ty} L${b} 46Z" fill="#fff"/>`;
    const fuss = o.links ? 190 : 10, auf = (t) => `cx="${fuss + (tx - fuss) * t}" cy="${50 + (ty - 50) * t}"`;
    const wolke = `<circle ${auf(0.2)} r="10" fill="#fff"/><circle ${auf(0.62)} r="7" fill="#fff"/>`;
    const g = svg('g', { class: 'bildblase', transform: `translate(${o.x} ${o.y}) scale(${o.bs})` },
      `${denken ? wolke : spitze}<rect x="0" y="-48" width="200" height="96" rx="${denken ? 46 : 30}" fill="#fff"/><g transform="translate(40 0)">${stempel(wer)}</g><g transform="translate(130 0)">${inhalt}</g>`);
    this.e.blasen.append(g);
    return g;
  }

  // Die Figur denkt nach: Kopf geneigt, eine Denkblase mit drei hüpfenden Punkten.
  async denkt(wer, ms = 2500) {
    const f = this.figur(wer);
    f.classList.add('denkt');
    const g = this.bildBlase(wer, punkte3, true);
    await warte(ms);
    g.remove();
    f.classList.remove('denkt');
  }

  // Niemand spricht mehr: Die Blasen gehen weg.
  stille() {
    this.blase.classList.remove('an');
    this.gastBlase?.remove();
    this.gastBlase = null;
    this.sprecher.schweige();
  }

  // ---------- Schnittstelle: Zeigen

  // Zeigt kurz den gelben Ring, den der Spieler später antippt. So lernt er die Bedienung beim Zuschauen.
  async zeigeTipp(ort, ms = 450) {
    const p = this.ort(ort);
    const r = svg('ellipse', { class: 'ring', cx: p.x, cy: p.y, rx: p.rx, ry: p.ry });
    this.e.hinweise.append(r);
    await warte(ms);
    r.remove();
  }

  // Die Eule zählt laut und zeigt auf jedes: Es hüpft bei seiner Zahl. Liefert, wie viele es waren.
  async zaehleLaut(orte) {
    for (let i = 0; i < orte.length; i += 1) {
      const o = orte[i], el = typeof o === 'string' ? this.fig[o] : o?.dataset ? o : null;
      if (el) hopse(el);
      else this.zeigeTipp(o, 600);
      await this.sag(`${gross(zahl(i + 1))}${i === orte.length - 1 ? '.' : ' …'}`);
    }
    return orte.length;
  }

  // ---------- Schnittstelle: Eingabe

  karten(zahlen, optionen) {
    return this.eingabe.karten(zahlen, optionen);
  }

  daumen(optionen) {
    return this.eingabe.daumen(optionen);
  }

  weiter(optionen) {
    return this.eingabe.weiter(optionen);
  }

  // ziele: Orte oder { ort, wert }. Liefert den Wert (ohne wert: den Ort, wie er übergeben wurde).
  tippe(ziele, optionen) {
    return this.eingabe.tippe(ziele.map((z) => this.ziel(z)), optionen);
  }

  // dinge: Dinge aus der Szene oder { art, von, wert }, also ein neues Ding aus einem Vorrat ('vorrat:teller',
  // 'dose'). ziele: wie bei tippe. Liefert { ding, ziel, ort } oder null, { daneben } oder { figur }.
  ziehe(dinge, ziele, optionen) {
    const griffe = dinge.map((d) => {
      if (d?.dataset) return { ...this.ort(d), el: d, wert: d };
      return { ...this.ort(d.von), bild: `<g transform="scale(1.4)">${dingBild(d.art)}</g>`, wert: d.wert ?? d.art };
    });
    return this.eingabe.ziehe(griffe, ziele.map((z) => this.ziel(z)), optionen);
  }

  ziel(z) {
    const hat = z && typeof z === 'object' && !z.dataset && 'ort' in z;
    return { ...this.ort(hat ? z.ort : z), wert: hat && 'wert' in z ? z.wert : hat ? z.ort : z };
  }
}

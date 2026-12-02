// Sprechen auf der Bühne (docs/neubau.md, Abschnitte 3 und 13.2): Wer spricht, hat eine leere Sprechblase
// vor sich. Dazu die Bildblase der Gäste, die Denkblase und die Blase oben links für den Lauf ohne Ton.
// Diese Methoden gehören zur Bühne (js/quer/buehne.js hängt sie an) und benutzen ihr this.
import { svg, ortVon, warte, takt } from './werkzeug.js';
import { KOPF_H, stempel } from './figuren.js';
import { punkte3 } from './dinge.js';

export const Sprechen = {
  zeigeBlase(wer, text) {
    this.blase.querySelector('.wer svg').innerHTML = `<g transform="scale(1.1)">${stempel(wer)}</g>`;
    this.blase.querySelector('.txt').textContent = text;
    this.blase.dataset.wer = wer;
    this.blase.classList.add('an');
  },

  // Wer spricht, ist zu sehen: Schnabel oder Maul bewegt sich, und die Figur hüpft beim ersten Wort leicht.
  async spricht(wer, text) {
    const f = this.fig[wer];
    f?.classList.add('spricht');
    f?.firstElementChild?.animate?.([{ transform: 'translateY(0)' }, { transform: 'translateY(-10px)' }, { transform: 'translateY(0)' }], { duration: 320 * takt.tempo });
    await this.sprecher.sprich(wer, text);
    f?.classList.remove('spricht');
  },

  // Die leere Sprechblase vor der Figur, die gerade spricht: über ihrem Kopf, nie über Teller oder Tablett.
  // In der weiten Ansicht ist sie größer gezeichnet, damit man sie auch dort sieht.
  leereBlase(wer) {
    const f = this.fig[wer];
    if (!f) return null;
    const { x, y, s } = ortVon(f), hoch = (this.kulisse.kopfHoehe?.(wer) ?? KOPF_H[wer]) * s;
    const g = (this.L.q ? this.L.q / 100 : 1) * (this.ansichtName === 'weit' ? 1.35 : 1);
    const el = svg('g', { class: 'sprechblase', transform: `translate(${x} ${y - hoch - 4 * g}) scale(${g})` },
      '<path d="M-10 -14 L0 2 L12 -14Z" fill="#fff"/><rect x="-45" y="-70" width="90" height="58" rx="26" fill="#fff"/><rect x="-45" y="-70" width="90" height="58" rx="26" fill="none" stroke="#2b1a10" stroke-opacity=".18" stroke-width="3"/>');
    this.e.blasen.append(el);
    return el;
  },

  // Jemand spricht: leere Sprechblase vor ihm, Sprachausgabe in seiner Stimme. Nur ohne Ton (?stumm) steht
  // der Satz zum Lesen in der Blase oben links.
  async redet(wer, satz) {
    this.gastBlase?.remove();
    this.gastBlase = null;
    const leer = this.leereBlase(wer);
    if (this.sprecher.stumm) this.zeigeBlase(wer, satz);
    else this.blase.classList.remove('an');
    await this.spricht(wer, satz);
    leer?.remove();
  },

  // Die Eule spricht.
  sag(satz) {
    return this.redet('eule', satz);
  },

  // Eine andere Figur spricht, auch die des Spielers. bild: Dann zeigt eine Bildblase neben dem Kopf ihre
  // Antwort (links ihr Stempel, rechts das Bild) und bleibt, bis jemand anderes spricht oder stille() ruft.
  async gastSagt(wer, satz, bild = '') {
    if (!bild) {
      await this.redet(wer, satz);
      return;
    }
    this.gastBlase?.remove();
    this.gastBlase = this.bildBlase(wer, bild, false);
    if (this.sprecher.stumm) this.zeigeBlase(wer, satz);
    else this.blase.classList.remove('an');
    await this.spricht(wer, satz);
    await warte(500);
  },

  // Die Bildblase steht neben dem Kopf, so hoch, dass sie dem Nachbarn nicht das Gesicht verdeckt. Ganz
  // rechts steht sie links von der Figur. spitze: wohin sie zeigt, in ihren eigenen Einheiten.
  blasenOrt(wer) {
    const { x, y, s } = ortVon(this.figur(wer)), bs = this.L.bs;
    const links = x + 60 * s + 200 * bs > this.L.breite - 10;
    const o = { x: links ? x - 60 * s - 200 * bs : x + 60 * s, y: y - 200 * s - 48 * bs, links, bs };
    o.spitze = { x: (x + (links ? -24 : 24) * s - o.x) / bs, y: (y - KOPF_H[wer] * s + 6 - o.y) / bs };
    return o;
  },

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
  },

  // Die Figur denkt nach: Kopf geneigt, eine Denkblase mit drei hüpfenden Punkten.
  async denkt(wer, ms = 2500) {
    const f = this.figur(wer);
    f.classList.add('denkt');
    const g = this.bildBlase(wer, punkte3, true);
    await warte(ms);
    g.remove();
    f.classList.remove('denkt');
  },

  // Niemand spricht mehr: Die Blasen gehen weg.
  stille() {
    this.blase.classList.remove('an');
    this.gastBlase?.remove();
    this.gastBlase = null;
    this.sprecher.schweige();
  },
};

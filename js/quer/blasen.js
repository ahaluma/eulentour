// Sprechen auf der Bühne (docs/neubau.md, Abschnitte 3 und 13.2, N157): Eine Sprechblase gibt es nur, wenn
// jemand eine Rechenfrage beantwortet. Dann steht die Antwort darin (Bildblase: Zahl als Punktbild oder Ziffer,
// Daumen, Ding). Sonst spricht die Figur ohne Blase. Dazu die Denkblase und die Blase oben links für den Lauf
// ohne Ton.
// Diese Methoden gehören zur Bühne (js/quer/buehne.js hängt sie an) und benutzen ihr this.
import { svg, ortVon, warte, dauer } from './werkzeug.js';
import { KOPF_H, stempel } from './figuren.js';
import { punkte3 } from './dinge.js';

export const BLASE_B = 112;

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
    f?.firstElementChild?.animate?.([{ transform: 'translateY(0)' }, { transform: 'translateY(-10px)' }, { transform: 'translateY(0)' }], { duration: dauer(320) });
    await this.sprecher.sprich(wer, text);
    f?.classList.remove('spricht');
  },

  // Jemand spricht, ohne eine Frage zu beantworten: keine Blase, nur die Sprachausgabe in seiner Stimme. Nur
  // ohne Ton (?stumm) steht der Satz zum Lesen in der Blase oben links.
  async redet(wer, satz) {
    this.gastBlase?.remove();
    this.gastBlase = null;
    if (this.sprecher.stumm) this.zeigeBlase(wer, satz);
    else this.blase.classList.remove('an');
    await this.spricht(wer, satz);
  },

  // Die Eule spricht.
  sag(satz) {
    return this.redet('eule', satz);
  },

  // Eine andere Figur spricht, auch die des Spielers. bild: Der Satz beantwortet eine Rechenfrage. Dann zeigt
  // eine Bildblase neben dem Kopf die Antwort (nur das Bild, ohne die Figur) und bleibt, bis jemand anderes
  // spricht oder stille() ruft. Ohne bild gibt es keine Blase.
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

  // Die Bildblase zeigt nur die Antwort (oder in der Denkblase die Punkte), ohne Bild der Figur: Wer spricht,
  // sieht man an der Spitze, die auf den Kopf zeigt. BLASE_B: ihre Breite in eigenen Einheiten.
  // Die Bildblase steht neben dem Kopf, so hoch, dass sie dem Nachbarn nicht das Gesicht verdeckt. Ganz
  // rechts steht sie links von der Figur. spitze: wohin sie zeigt, in ihren eigenen Einheiten.
  blasenOrt(wer) {
    const { x, y, s } = ortVon(this.figur(wer)), bs = this.L.bs;
    const links = x + 60 * s + BLASE_B * bs > this.L.breite - 10;
    const o = { x: links ? x - 60 * s - BLASE_B * bs : x + 60 * s, y: y - 200 * s - 48 * bs, links, bs };
    o.spitze = { x: (x + (links ? -24 : 24) * s - o.x) / bs, y: (y - KOPF_H[wer] * s + 6 - o.y) / bs };
    return o;
  },

  bildBlase(wer, inhalt, denken) {
    const o = this.blasenOrt(wer), { x: tx, y: ty } = o.spitze;
    const [a, b] = o.links ? [BLASE_B - 14, BLASE_B - 50] : [14, 50];
    const spitze = `<path d="M${a} 30 L${tx} ${ty} L${b} 46Z" fill="#fff"/>`;
    const fuss = o.links ? BLASE_B - 10 : 10, auf = (t) => `cx="${fuss + (tx - fuss) * t}" cy="${50 + (ty - 50) * t}"`;
    const wolke = `<circle ${auf(0.2)} r="10" fill="#fff"/><circle ${auf(0.62)} r="7" fill="#fff"/>`;
    const g = svg('g', { class: 'bildblase', transform: `translate(${o.x} ${o.y}) scale(${o.bs})` },
      `${denken ? wolke : spitze}<rect x="0" y="-48" width="${BLASE_B}" height="96" rx="${denken ? 46 : 30}" fill="#fff"/><g transform="translate(${BLASE_B / 2} 0)">${inhalt}</g>`);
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

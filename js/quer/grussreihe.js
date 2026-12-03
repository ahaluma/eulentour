// Die Reihe der Grüße und die Gesichterkarten für das Begrüßungs-Rätsel (js/stationen/kreuzung/raetsel.js).
// Diese Methoden gehören zur Bühne (js/quer/buehne.js hängt sie an) und benutzen ihr this.
import { svg, hopse, warte } from './werkzeug.js';
import { stempel } from './figuren.js';
import { figurName } from '../sprache.js';

export const Reihe = {
  // Oben in der Mitte: wessen Wort eine Figur zuletzt gesagt hat, als Reihe von Gesichtern, das älteste
  // links. Dahinter ein leerer Platz mit Fragezeichen für heute. Die Plätze heißen 'gruss:0', 'gruss:1' …
  zeigeReihe(tiere) {
    this.raeumeReihe();
    const vb = this.vb ?? [0, 0, 1600, 900], s = Math.max(0.8, vb[2] / 1100), d = 72 * s, n = tiere.length + 1;
    const x0 = Math.max(vb[0] + 60 * s, vb[0] + vb[2] * 0.4 - ((n - 1) * d) / 2), y = vb[1] + 50 * s; // links vom Wegweiser
    const orte = Array.from({ length: n }, (_, i) => ({ x: x0 + i * d, y, rx: 32 * s, ry: 32 * s }));
    const platz = (t) => `<g><g transform="scale(${1.15 * s})">${stempel(t)}</g></g>`;
    const frage = (o) => `<g class="gruss frage" transform="translate(${o.x} ${o.y}) scale(${1.15 * s})"><circle r="27" fill="#fffdf6" stroke="#e7a23b" stroke-width="3" stroke-dasharray="7 5"/><text y="12" text-anchor="middle" font-size="34" font-weight="700" fill="#c46f12">?</text></g>`;
    const band = `<rect x="${x0 - 44 * s}" y="${y - 40 * s}" width="${(n - 1) * d + 88 * s}" height="${80 * s}" rx="${40 * s}" fill="#fff" fill-opacity=".72"/>`;
    const g = svg('g', { class: 'grussreihe' }, band + tiere.map((t, i) => `<g class="gruss" transform="translate(${orte[i].x} ${orte[i].y})">${platz(t)}</g>`).join('') + frage(orte[n - 1]));
    this.e.blasen.append(g);
    this.reihe = { g, orte, platz };
  },

  // Der leere Platz bekommt das Gesicht, dessen Wort die Figur eben gesagt hat.
  async fuelleReihe(wer) {
    if (!this.reihe) return;
    const o = this.reihe.orte.at(-1), alt = this.reihe.g.querySelector('.frage');
    alt?.remove();
    const el = svg('g', { class: 'gruss', transform: `translate(${o.x} ${o.y})` }, this.reihe.platz(wer));
    this.reihe.g.append(el);
    hopse(el);
    await warte(500);
  },

  raeumeReihe() {
    this.reihe?.g.remove();
    this.reihe = null;
  },

  // Karten mit Gesichtern: tiere sind Figuren, geliefert wird die gewählte Figur.
  gesichter(tiere, optionen) {
    return this.eingabe.gesichter(tiere.map((t) => [t, stempel(t), figurName(t)]), optionen);
  },
};

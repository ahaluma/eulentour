// Dinge, die sich von selbst bewegen: Enten schwimmen und fliegen, ein Brett wird geschoben
// (docs/teich-verlauf.md). Gehört zur Schnittstelle der Bühne.
import { setze, ortVon, takt, warte } from './werkzeug.js';

// Diese Tiere sind von der Seite gemalt, der Schnabel zeigt nach links.
const SEITLICH = new Set(['ente', 'entenmama', 'kueken', 'enteflug']);

export const Tiere = {
  // Ein Tier dreht sich in die Richtung, in die es gleich schwimmt oder fliegt: Der Schnabel zeigt voran.
  wende(ding, zielX) {
    const bild = ding.firstElementChild, dx = zielX - ortVon(ding).x;
    if (!bild || !SEITLICH.has(ding.dataset.art) || Math.abs(dx) < 30) return;
    if (dx > 0) bild.setAttribute('transform', 'scale(-1 1)');
    else bild.removeAttribute('transform');
  },


  // Die Szene steht einen Augenblick still, damit man hinsehen kann.
  pause(ms = 800) {
    return warte(ms);
  },

  // Das Ding gleitet zum Ort und liegt dann dort. bogen: so hoch steigt es unterwegs (Flug). s: Dort ist es
  // so groß. Endet erst, wenn es angekommen ist.
  async schiebe(ding, ort, { ms = 900, bogen = 0, s = null } = {}) {
    const von = ortVon(ding), p = this.ort(ort), gross = s ?? von.s;
    this.wende(ding, p.x);
    this.gibFrei(ding);
    setze(ding, p.x, p.y, gross);
    if (!ding.animate) return;
    const t = (x, y, k) => ({ transform: `translate(${x}px,${y}px) scale(${k})` });
    try {
      await ding.animate([t(von.x, von.y, von.s), { ...t((von.x + p.x) / 2, Math.min(von.y, p.y) - bogen, (von.s + gross) / 2), offset: 0.5 }, t(p.x, p.y, gross)],
        { duration: ms * takt.tempo, easing: 'ease-in-out' }).finished;
    } catch {
      // abgebrochen: Das Ding ist schon am Ziel.
    }
  },
};

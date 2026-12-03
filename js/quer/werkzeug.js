// Kleine Helfer der Bühne: SVG bauen, Schalter aus der Adresse, fester Zufall, Bewegung.
// Nur setze, fliege und laufe fassen Elemente an; alles andere ist rein.
export const NS = 'http://www.w3.org/2000/svg';

export function svg(tag, attrs = {}, inner = '') {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (inner) e.innerHTML = inner;
  return e;
}

// Die Schalter der Adresse (docs/neubau.md, Abschnitt 4): ?schnell lässt alle Wartezeiten auf 3 % schrumpfen,
// ?seed=7 macht den Zufall fest, ?stumm schaltet die Sprachausgabe ab. ?geduld lässt im schnellen Lauf die
// Wartezeit auf den Spieler ungekürzt, damit ein Bot in Ruhe ziehen kann. ?stelle=P1.becher&frage=Z8·Pr gibt dem
// Spieler im einzelnen Besuch genau diese Stelle, ?gaeste=2 lädt so viele Gäste ein (?gaeste=0: Picknick ohne Gast).
// ?spiel=memory legt das Spiel im Baumhaus fest.
export function schalter(suche = '') {
  const p = new URLSearchParams(suche);
  const schnell = p.has('schnell');
  return {
    quer: p.get('quer'), schnell, tempo: schnell ? 0.03 : 1, stumm: p.has('stumm'), geduld: p.has('geduld'),
    seed: Number(p.get('seed')) || null,
    stelle: p.get('stelle'), frage: p.get('frage'), gaeste: Number(p.get('gaeste')) || null, ohneGast: p.get('gaeste') === '0', gast: p.get('gast'), spiel: p.get('spiel'),
  };
}

// Ein Zufall mit festem Anfang: dieselbe Saat, dieselbe Folge.
export function zufallMit(saat) {
  let a = Math.abs(Math.floor(saat)) % 2147483647 || 7;
  return () => (a = (a * 16807) % 2147483647) / 2147483647;
}

// Der Takt der Bühne. tempo 1 ist echte Zeit, 0.03 der schnelle Lauf. pausen und warten kommen aus dem
// Spielfluss des Kindes (js/schaetzung.js): pausen streckt oder kürzt Bewegungen und Pausen, warten die Zeit,
// bis die Eule nachhakt. Die Sprache bleibt davon unberührt.
export const takt = { tempo: 1, pausen: 1, warten: 1 };
export const dauer = (ms) => ms * takt.tempo * takt.pausen;
export const warte = (ms) => new Promise((r) => setTimeout(r, dauer(ms)));

// Ein Element steht an x, y mit Größe s. Die Werte bleiben am Element, damit jede Bewegung dort beginnt.
export function setze(el, x, y, s = Number(el.dataset.s) || 1) {
  el.style.transform = `translate(${x}px,${y}px) scale(${s})`;
  el.dataset.x = x;
  el.dataset.y = y;
  el.dataset.s = s;
}

export const ortVon = (el) => ({ x: Number(el.dataset.x), y: Number(el.dataset.y), s: Number(el.dataset.s) || 1 });

async function spiele(el, bilder, optionen) {
  if (!el.animate) return;
  try {
    await el.animate(bilder, optionen).finished;
  } catch {
    // abgebrochen: Das Element steht schon am Ziel.
  }
}

// Im Bogen von hier nach dort. Endet erst, wenn das Element angekommen ist.
export async function fliege(el, x, y, ms = 700, bogen = 120) {
  const { x: x0, y: y0, s } = ortVon(el);
  const mx = (x0 + x) / 2, my = Math.min(y0, y) - bogen;
  setze(el, x, y, s);
  await spiele(el, [
    { transform: `translate(${x0}px,${y0}px) scale(${s})` },
    { transform: `translate(${mx}px,${my}px) scale(${s})`, offset: 0.5 },
    { transform: `translate(${x}px,${y}px) scale(${s})` }], { duration: dauer(ms), easing: 'ease-in-out' });
}

// Laufen: kleine Hüpfer statt Gleiten.
export async function laufe(el, x, y, ms = 1500) {
  const { x: x0, y: y0, s } = ortVon(el);
  const schritte = 12, bilder = [];
  for (let i = 0; i <= schritte; i += 1) {
    const t = i / schritte;
    bilder.push({ transform: `translate(${x0 + (x - x0) * t}px,${y0 + (y - y0) * t - (i % 2 ? 16 : 0)}px) scale(${s})` });
  }
  setze(el, x, y, s);
  await spiele(el, bilder, { duration: dauer(ms) });
}

// Ein kurzer Hüpfer am Platz.
export function hopse(el) {
  el?.firstElementChild?.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: dauer(450) });
}

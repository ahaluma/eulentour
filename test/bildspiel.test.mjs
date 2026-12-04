// „Gleiches Bild finden“ mit der Eule als Mitspielerin (js/stationen/zuhause/bildspiel.js): Stapelgröße, Tempo der
// Eule und ein Kind, das mal schnell, mal langsam ist. Das Kind soll etwa sechs von zehn Spielen gewinnen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { STAPEL, EULE, stapelGroesse, eulenStart, naechsteZeit, eulenRunde } from '../js/stationen/zuhause/bildspiel.js';

const zufallMit = (saat) => { let a = saat >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

test('Im Stapel liegen zufällig 5, 7 oder 9 Karten, jede Zahl kommt vor', () => {
  const zufall = zufallMit(5), gesehen = new Set();
  assert.deepEqual(STAPEL, [5, 7, 9]);
  for (let i = 0; i < 200; i += 1) { const n = stapelGroesse(zufall); assert.ok(STAPEL.includes(n), String(n)); gesehen.add(n); }
  assert.equal(gesehen.size, 3);
});

test('Die Eule wird schneller, wenn das Kind gewinnt, und langsamer, wenn sie gewinnt', () => {
  assert.ok(naechsteZeit(8000, { kind: true, tipp: true }) < 8000);
  assert.ok(naechsteZeit(8000, { kind: false, tipp: true }) > 8000);
  assert.ok(naechsteZeit(8000, { kind: false, tipp: false }) > naechsteZeit(8000, { kind: false, tipp: true }));
  assert.equal(naechsteZeit(EULE.max, { kind: false, tipp: false }), EULE.max);
  assert.equal(naechsteZeit(EULE.min, { kind: true, tipp: true, vorsprung: 5 }), EULE.min);
  assert.ok(eulenStart(3) > eulenStart(4) && eulenStart(4) > eulenStart(5) && eulenStart(5) > eulenStart(6));
});

// Ein Kind braucht im Mittel kindMs (gestreut), tippt in jeder fünften Runde erst daneben und verliert damit
// 2,5 Sekunden. Gespielt wird wie im Spiel: Die Eule irrt sich manchmal, dann hat das Kind noch einmal Zeit.
function spiele(zufall, alter, kindMs, start = eulenStart(alter)) {
  let ms = start, ich = 0, eule = 0;
  const runden = stapelGroesse(zufall) - 1;
  for (let r = 0; r < runden; r += 1) {
    const vorsprung = ich - eule, e = eulenRunde(ms, zufall, vorsprung);
    const braucht = kindMs * Math.exp((zufall() + zufall() + zufall() - 1.5) * 0.7) + (zufall() < 0.2 ? 2500 : 0);
    const zeit = e.irrt ? e.ms + Math.max(4000, e.ms * 0.6) : e.ms, kind = braucht < zeit;
    if (kind) ich += 1; else eule += 1;
    if (r === runden - 1) { if (kind) ich += 1; else eule += 1; }
    ms = naechsteZeit(ms, { kind, tipp: true, vorsprung: ich - eule });
  }
  return { ich, eule, ms };
}

test('Das Kind gewinnt etwa sechs von zehn Spielen, ob es schnell oder langsam ist', () => {
  const zufall = zufallMit(11);
  for (const [alter, kindMs] of [[3, 6000], [3, 12000], [4, 5000], [4, 10000], [5, 3500], [5, 8000], [6, 2500], [6, 6000], [7, 3000]]) {
    let siege = 0, ms = eulenStart(alter);
    const spiele_ = 400;
    for (let i = 0; i < spiele_; i += 1) {
      const s = spiele(zufall, alter, kindMs, ms);
      if (s.ich > s.eule) siege += 1;
      ms = s.ms; // wie im Spiel: Die Eule beginnt das nächste Spiel mit dem Tempo vom letzten
    }
    const anteil = siege / spiele_;
    assert.ok(anteil >= 0.5 && anteil <= 0.72, `${alter} Jahre, ${kindMs} ms: ${anteil}`);
  }
});

// Ein Tipp auf das gleiche Bild zählt, egal auf welcher Karte. Dafür darf keine Tippfläche ein Nachbarbild
// zudecken: Der Mittelpunkt jedes Bildes und sein ganzes Bild gehören nur zu seiner eigenen Fläche.
test('Jedes Bild auf beiden Karten lässt sich treffen, ohne dass der Nachbar zählt', async () => {
  const { ort } = await import('../js/quer/kulissen/zuhause.js');
  const { tippRadius } = await import('../js/quer/eingabe.js');
  const b = { L: { form: 'zimmer' } };
  for (const n of [4, 6]) for (const px of [0.3, 1, 3]) {
    const flaechen = [];
    for (const c of [0, 1]) for (let j = 0; j < n; j += 1) {
      const z = ort(`bild:${c}:${n}:${j}`, b);
      flaechen.push({ x: z.x, y: z.y, bild: z.rx, r: tippRadius(z.rx, px, z.rmax) });
    }
    for (const f of flaechen) assert.ok(f.r >= f.bild, `n=${n}: Fläche kleiner als das Bild`);
    for (let i = 0; i < flaechen.length; i += 1) for (let j = i + 1; j < flaechen.length; j += 1) {
      const a = flaechen[i], o = flaechen[j];
      assert.ok(Math.hypot(a.x - o.x, a.y - o.y) >= a.r + o.r - 1e-9, `n=${n}, px=${px}: Flächen ${i} und ${j} überdecken sich`);
    }
  }
});

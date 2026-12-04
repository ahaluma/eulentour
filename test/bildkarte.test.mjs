// Die runden Bildkarten (js/quer/bildkarte.js) und wie sie im Zelt liegen (js/quer/kulissen/zuhause.js): Die
// Bilder berühren sich nicht und bleiben auf der Karte, die Karten füllen den Bildschirm über der Leiste so weit
// wie möglich und decken weder einander noch den Stapel oder die gewonnenen Karten zu.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FLAECHE, bildPlatz, bildRadius, bildRmax, bildProzent, zweiKarten } from '../js/quer/bildkarte.js';
import { zeltSpiel, zimmerAusschnitte, SIEG, KARTEN } from '../js/quer/kulissen/zuhause.js';
import { Q } from '../js/quer/kulissen/kreuzung.js';

test('Bilder auf einer Karte: so groß wie möglich, ohne sich zu berühren, alle auf der Karte', () => {
  for (const n of [3, 4, 5, 6, 7, 8]) {
    const r = bildRadius(n);
    for (let i = 0; i < n; i += 1) {
      const [x, y] = bildPlatz(n, i);
      assert.ok(Math.hypot(x, y) + r <= FLAECHE + 1e-9, `n=${n}: Bild ${i} ragt über die Karte`);
      for (let j = i + 1; j < n; j += 1) {
        const [u, v] = bildPlatz(n, j);
        assert.ok(Math.hypot(x - u, y - v) >= 2 * r, `n=${n}: Bilder ${i} und ${j} berühren sich`);
      }
    }
    // Die Tippfläche ist mindestens so groß wie das Bild.
    assert.ok(bildRmax(n) >= r - 1e-9, `n=${n}`);
    const p = bildProzent(n, 0);
    assert.ok(p.links > 0 && p.links < 100 && p.breite > 10, `n=${n}`);
  }
  // Größer als bisher: vier Bilder mindestens 0,37, sechs mindestens 0,28 des Kartenradius.
  assert.ok(bildRadius(4) >= 0.37 && bildRadius(6) >= 0.28);
});

test('Zwei Karten füllen die Fläche: im Querformat die Höhe, sonst die Breite', () => {
  const quer = zweiKarten({ x: 0, y: 0, b: 10, h: 4 }, { rand: 0.1 });
  assert.equal(quer.r, 1.9);
  const fast = zweiKarten({ x: 0, y: 0, b: 8, h: 6 }, { rand: 0 });
  assert.equal(fast.r, 2);
  assert.ok(Math.abs(fast.karten[1][0] - fast.karten[0][0] - 4) < 1e-9);
  // Bleibt Breite übrig, rücken die Karten auseinander, höchstens um 0,6 r.
  const breit = zweiKarten({ x: 0, y: 0, b: 20, h: 4 });
  assert.ok(Math.abs(breit.karten[1][0] - breit.karten[0][0] - 2.6 * breit.r) < 1e-9);
});

const BILDSCHIRME = [[800, 360], [2340, 1080], [1280, 720], [1024, 768], [1180, 820], [667, 375], [1600, 720]];

test('Im Zelt: Karten so groß wie möglich, nichts liegt übereinander, alles über der Leiste', () => {
  for (const [breite, hoehe] of BILDSCHIRME) {
    const z = zeltSpiel(breite, hoehe), a = zimmerAusschnitte(breite, hoehe), [x0, y0, b0, h0] = a.zelt.map((v) => v / Q);
    const unten = y0 + h0 - (a.leiste * h0) / hoehe, was = `${breite}×${hoehe}`;
    // Mindestens so groß wie die festen Karten bisher (Radius 1,5 Felder), und eine Karte füllt die freie Höhe
    // oder die halbe Breite fast ganz.
    assert.ok(z.r >= 1.75, `${was}: r=${z.r}`);
    assert.ok(2 * z.r >= Math.min(unten - y0, b0 / 2) * 0.7, `${was}: r=${z.r}`);
    for (const [x, y] of z.karten) {
      assert.ok(x - z.r >= x0 - 1e-9 && x + z.r <= x0 + b0 + 1e-9 && y - z.r >= y0 - 1e-9 && y + z.r <= unten + 1e-9, `${was}: Karte außerhalb`);
    }
    assert.ok(Math.hypot(z.karten[0][0] - z.karten[1][0], z.karten[0][1] - z.karten[1][1]) >= 2 * z.r, `${was}: Karten überdecken sich`);
    // Der Stapel liegt zwischen den Karten, ohne sie zu berühren (als Kreis um seine Ecken gerechnet).
    const [sx, sy] = z.stapel, sr = Math.hypot(...KARTEN.stapel) * 0.8;
    for (const [x, y] of z.karten) assert.ok(Math.hypot(sx - x, sy - y) >= z.r + sr - 0.05, `${was}: Stapel auf der Karte`);
    assert.ok(sy + KARTEN.stapel[1] <= unten + 1e-9, `${was}: Stapel in der Leiste`);
    // Bis zu neun gewonnene Karten auf jeder Seite, keine auf einer großen Karte, alle sichtbar.
    for (const w of [0, 1]) for (let j = 0; j < SIEG.hoechstens; j += 1) {
      const [x, y] = z.sieg(w, j);
      assert.ok(x - SIEG.r >= x0 - 1e-9 && x + SIEG.r <= x0 + b0 + 1e-9 && y + SIEG.r <= unten + 1e-9, `${was}: Siegkarte ${w}/${j} außerhalb`);
      for (const [kx, ky] of z.karten) assert.ok(Math.hypot(x - kx, y - ky) >= z.r + SIEG.r - 1e-9, `${was}: Siegkarte ${w}/${j} auf einer Karte`);
    }
  }
});

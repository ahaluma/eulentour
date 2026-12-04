// Das Geschlecht im Eltern-Blick steuert nur die Deko im Kinderzimmer: beide Fassungen liegen im Bild,
// css/quer.css blendet über data-zimmer am Rahmen eine aus. Ohne Angabe bleibt alles wie bisher.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { zimmerstelle } from '../js/quer/kulissen/zuhause.js';
import { GESCHLECHT } from '../js/quer/rahmen.js';
import { tafelBild, sternLage } from '../js/quer/tafel.js';

const css = readFileSync(new URL('../css/quer.css', import.meta.url), 'utf8');

test('das Kinderzimmer hat beide Fassungen der Deko', () => {
  const s = zimmerstelle(), { welt, vorn } = s.male(s.LAYOUT);
  assert.match(welt, /class="deko-maedchen"/);
  assert.match(welt, /class="deko-junge"/);
  assert.match(welt, /class="zimmer-wand"/);
  assert.match(vorn, /class="zimmer-vorhang"/);
});

test('ohne Angabe die Mädchen-Deko, mit data-zimmer=junge die andere', () => {
  assert.deepEqual(Object.keys(GESCHLECHT), ['maedchen', 'junge']);
  assert.match(css, /(^|\})\.deko-junge\{display:none\}/m);
  assert.match(css, /#quer\[data-zimmer=junge\] \.deko-maedchen\{display:none\}/);
  assert.match(css, /#quer\[data-zimmer=junge\] \.deko-junge\{display:inline\}/);
});

test('das Versteck unter dem Hochbett liegt hinter seinem Vorhang; Ball und Teddy liegen oben auf dem Bett', async () => {
  const { HOCHBETT: H } = await import('../js/quer/kulissen/kinderzimmer.js');
  const { VERSTECKE, BALL, TEDDY } = await import('../js/quer/kulissen/zuhause.js');
  const v = VERSTECKE.find((x) => x.wo === 'unter dem Hochbett');
  assert.ok(v && v.x > H.vorhang[0] && v.x < H.vorhang[1] && v.y > H.unter && v.y < H.boden);
  for (const [x, y] of [BALL.auf, TEDDY.zwischen, TEDDY.neben]) assert.ok(x > H.x0 && x < H.x1 && y < H.liege, `${x} ${y}`);
  assert.ok(TEDDY.zwischen[0] > H.kissen[0] && TEDDY.zwischen[0] < H.kissen[1] + 0.65);
  assert.ok(BALL.unter[1] > H.unter && BALL.unter[0] > H.vorhang[1]);
});

test('Gleiches Bild finden: Je zwei Karten nacheinander haben genau ein Bild gemeinsam, alle Bilder liegen auf ihrer Karte', async () => {
  const { kartenFolge, gemeinsam } = await import('../js/stationen/zuhause/bildspiel.js');
  const { BILDCHEN } = await import('../js/quer/hausdinge.js');
  const { ort, zimmerstelle } = await import('../js/quer/kulissen/zuhause.js');
  const { FLAECHE } = await import('../js/quer/bildkarte.js');
  const { dingBild } = await import('../js/quer/dinge.js');
  let a = 7;
  const zufall = () => (a = (a * 16807) % 2147483647) / 2147483647;
  for (const n of [4, 6]) for (const anzahl of [5, 7, 9]) for (let r = 0; r < 20; r += 1) {
    const folge = kartenFolge(zufall, n, anzahl);
    assert.equal(folge.length, anzahl);
    for (const [j, karte] of folge.entries()) {
      assert.equal(new Set(karte).size, n);
      if (!j) continue;
      const vor = folge[j - 1];
      assert.equal(karte.filter((x) => vor.includes(x)).length, 1);
      // Das gemeinsame Bild wechselt von Runde zu Runde.
      if (j > 1) assert.notEqual(gemeinsam(vor, karte), gemeinsam(folge[j - 2], vor));
    }
  }
  for (let i = 0; i < BILDCHEN.length; i += 1) assert.match(dingBild('bildchen', i), /^</);
  assert.match(BILDCHEN.join(' '), /^(D(er|ie|as) \p{Lu}\p{L}+ ?)+$/u);
  const b = { L: zimmerstelle('hase').LAYOUT };
  for (const n of [4, 6]) for (let c = 0; c < 2; c += 1) for (let j = 0; j < n; j += 1) {
    const p = ort(`bild:${c}:${n}:${j}`, b), k = ort(`karte:${c}`, b);
    assert.ok(Math.hypot(p.x - k.x, p.y - k.y) + p.rx <= FLAECHE * k.rx + 1e-9, `${n} ${c} ${j}`);
  }
  assert.ok(ort('dose', b));
});

// Die Tafel zeigt genau so viele Sterne, wie Spiele gewonnen sind. Ab mehr als zehn liegt jeder volle Zehner in
// einem Sternbeutel mit Pinnadel, der Rest steht einzeln.
test('Tafel: Sterne und Sternbeutel zählen zusammen genau die gewonnenen Spiele', () => {
  for (let n = 0; n <= 140; n += 1) {
    const { beutel, einzeln } = sternLage(n);
    assert.equal(beutel * 10 + einzeln, n, String(n));
    assert.equal(beutel, n > 10 ? Math.floor(n / 10) : 0, String(n));
    assert.ok(einzeln <= 10, String(n));
  }
  const beutelIn = (svg) => (svg.match(/>10<\/text>/g) ?? []).length;
  const sterneIn = (svg) => (svg.match(/fill="#f8de62"/g) ?? []).length;
  // Links die Eule, rechts der Spieler: Jeder Beutel trägt vorn einen kleinen Stern, darum zählt der mit.
  for (const [eule, ich] of [[0, 0], [3, 10], [11, 7], [20, 25], [49, 87]]) {
    const svg = tafelBild({ eule, ich }), a = sternLage(eule), b = sternLage(ich);
    assert.equal(beutelIn(svg), a.beutel + b.beutel, `${eule} ${ich}`);
    assert.equal(sterneIn(svg), a.einzeln + b.einzeln + a.beutel + b.beutel, `${eule} ${ich}`);
  }
});

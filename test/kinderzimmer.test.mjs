// Das Geschlecht im Eltern-Blick steuert nur die Deko im Kinderzimmer: beide Fassungen liegen im Bild,
// css/quer.css blendet über data-zimmer am Rahmen eine aus. Ohne Angabe bleibt alles wie bisher.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { zimmerstelle } from '../js/quer/kulissen/zuhause.js';
import { GESCHLECHT } from '../js/quer/rahmen.js';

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
  const { BILDCHEN, MASS } = await import('../js/quer/hausdinge.js');
  const { ort, zimmerstelle, KARTEN } = await import('../js/quer/kulissen/zuhause.js');
  const { dingBild } = await import('../js/quer/dinge.js');
  let a = 7;
  const zufall = () => (a = (a * 16807) % 2147483647) / 2147483647;
  for (const n of [4, 6]) for (const anzahl of [9, 13, 17]) for (let r = 0; r < 20; r += 1) {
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
    assert.ok(Math.hypot(p.x - k.x, p.y - k.y) + MASS.bildchen[0] * (n > 4 ? 0.8 : 1) <= KARTEN.r * 60, `${n} ${c} ${j}`);
  }
  assert.ok(ort('dose', b));
});

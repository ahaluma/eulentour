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

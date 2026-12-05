// Warum die Eule nachprüft (js/gruendlich.js, docs/sprache.md): selten, nie als Moral nach einem Fehler des Kindes.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../js/lernstand.js';
import { erzaehltGeschichte, sagtGrundNachIrrtum, gastFragt, VERZAEHLT_ABSTAND } from '../js/gruendlich.js';

const stand = () => L.leererStand('Mia', { alter: 4 });
const amTag = (s, datum) => { s.tag = { datum }; return s; };

test('Die Nestgeschichte kommt genau einmal', () => {
  const s = amTag(stand(), '2026-12-01');
  assert.equal(erzaehltGeschichte(s), true);
  assert.equal(erzaehltGeschichte(s), false);
  amTag(s, '2026-12-02');
  assert.equal(erzaehltGeschichte(s), false);
});

test('Ein ungeduldiger Gast fragt einmal, erst wenn das Kind die Geschichte kennt, und nie am selben Tag wie ein anderer Grund', () => {
  const s = amTag(stand(), '2026-12-01');
  assert.equal(gastFragt(s, 'hase'), false, 'ohne Geschichte fragt niemand');
  erzaehltGeschichte(s);
  assert.equal(gastFragt(s, 'hase'), false, 'am Tag der Geschichte nicht noch einmal');
  amTag(s, '2026-12-02');
  assert.equal(gastFragt(s, 'baer'), false, 'der Bär ist geduldig');
  assert.equal(gastFragt(s, null), false);
  assert.equal(gastFragt(s, 'hase'), true);
  amTag(s, '2026-12-03');
  assert.equal(gastFragt(s, 'hase'), false, 'jeder Gast fragt nur einmal');
  assert.equal(gastFragt(s, 'dino'), true);
  assert.equal(gastFragt(s, 'clown'), false, 'höchstens ein Grund am Tag');
});

test('Nach einem eigenen Verzählen sagt die Eule ihren Grund beim ersten Mal, danach höchstens jedes fünfte Mal', () => {
  const s = amTag(stand(), '2026-12-01');
  erzaehltGeschichte(s);
  // Am Tag der Geschichte nicht: Das Verzählen wird nur mitgezählt.
  assert.equal(sagtGrundNachIrrtum(s), false);
  const gesagt = [];
  for (let i = 2; i <= 12; i += 1) {
    amTag(s, `2026-12-${String(i).padStart(2, '0')}`);
    gesagt.push(sagtGrundNachIrrtum(s));
  }
  assert.deepEqual(gesagt.map((x, i) => (x ? i : null)).filter((x) => x != null), [0, VERZAEHLT_ABSTAND, 2 * VERZAEHLT_ABSTAND]);
});

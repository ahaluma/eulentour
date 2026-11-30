// Ziehen als zweiter Weg (UX 2): Wo landet ein Ding, das man loslässt?
import test from 'node:test';
import assert from 'node:assert/strict';
import { platzBei } from '../js/buehne.js';

test('Loslassen auf einem Teller trifft ihn, auch ungenau am Rand', () => {
  assert.equal(platzBei(540, 690, ['korb', 'eule', 'kind']), 'eule', 'mitten auf dem roten Teller');
  assert.equal(platzBei(1060, 690, ['korb', 'eule', 'kind']), 'kind');
  assert.equal(platzBei(300, 800, ['eule', 'kind']), 'eule', 'knapp neben dem Teller zählt noch');
});

test('Loslassen im Leeren trifft nichts, und nur erlaubte Plätze zählen', () => {
  assert.equal(platzBei(800, 100, ['korb', 'eule', 'kind']), null, 'oben am Himmel');
  assert.equal(platzBei(1060, 690, ['korb', 'eule']), null, 'der blaue Teller ist hier kein Ziel');
});

test('Zwischen zwei Tellern gewinnt der nähere', () => {
  assert.equal(platzBei(780, 690, ['eule', 'kind']), 'eule');
  assert.equal(platzBei(820, 690, ['eule', 'kind']), 'kind');
});

test('Stöcke am Teich und Perlen für die Kette lassen sich auch ziehen', async () => {
  const { readFileSync } = await import('node:fs');
  const lies = (d) => readFileSync(new URL(`../js/orte/${d}.js`, import.meta.url), 'utf8');
  assert.match(lies('teich'), /waehleDing\(\{[^}]*zug: \{ achse: 'x'/);
  assert.match(lies('perlen'), /waehleDing\(\{[^}]*zug: \{ ab:/);
});

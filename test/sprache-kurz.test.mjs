// Die Eule spricht knapp (Konzept 12) und in der Ich-Form, und der Daumen heißt nur noch ja oder nein.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { inhalt } from '../inhalt/index.js';

const ordner = new URL('../js/orte/', import.meta.url);
const orte = readdirSync(ordner).filter((d) => d.endsWith('.js'));

test('Kein Auftrag schickt das Kind zum Daumen: Fertig ist der Weiter-Knopf, und er meldet sich selbst', () => {
  for (const datei of orte) assert.doesNotMatch(readFileSync(new URL(datei, ordner), 'utf8'), /tipp auf den Daumen/i, datei);
});

test('Die Eule spricht von sich als ich: kein „Die Eule sagt“ mehr', () => {
  for (const datei of orte) {
    const text = readFileSync(new URL(datei, ordner), 'utf8').split('\n').filter((z) => !/^\s*\/\/|\.replace\(/.test(z)).join('\n');
    assert.doesNotMatch(text, /['`][^'`\n]*\b[Dd](ie|er) Eule\b/, datei);
  }
});

test('„Wie viele?“ sagt immer, was gezählt wird: nie nur „Wie viele?“, „Wie viele jetzt?“ oder „Wie viele dann?“', () => {
  for (const datei of orte) assert.doesNotMatch(readFileSync(new URL(datei, ordner), 'utf8'), /Wie viele( jetzt| dann| noch| zusammen| fehlen| sind darunter)?\?/, datei);
});

test('Die Kurzform jeder Frage hat höchstens 10 Wörter', async () => {
  let a = 1;
  const zufall = () => { a = (a * 1664525 + 1013904223) % 4294967296; return a / 4294967296; };
  for (const datei of orte) {
    const ort = await import(new URL(datei, ordner));
    for (const name of ort.KANN) {
      const raeume = inhalt.faehigkeit[name.split('·')[0]].zahlenraeume;
      for (const raum of raeume.length ? raeume : [null]) {
        const q = ort.erzeuge(name, { raum, zufall, kind: '' });
        assert.ok(q.kurz.split(/\s+/).length <= 10, `${datei} ${name}: ${q.kurz}`);
      }
    }
  }
});

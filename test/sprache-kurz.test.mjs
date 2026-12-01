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

// Eine Frage braucht ein Verb, sonst klingt sie beim Vorlesen nicht wie eine Frage. Sie beginnt mit
// dem Verb („Ist alles richtig?“) oder mit einem Fragewort, auf das gleich das Verb folgt oder das ein Verb im Satz hat.
const FRAGEWORT = /^(Wie|Wer|Was|Wo|Wovon|Welche[rs]?) /;
const VERB_VORN = /^(Ist|Sind|Stimmt|Passt|Habe|Bin|Bist|Hast|Hilfst|Spielst|Machen|Brauche|Oder sind) /;
const VERB = /\b(ist|sind|war|waren|hat|hast|haben|kommt|kommen|passt|passen|fehlt|fehlen|steht|stehen|sitzen|sieht|geht|gilt|reicht|füllt|füllen|muss|lande|landest|bekommt|brauchen)\b/;

test('Jede Frage ist ein ganzer Fragesatz mit Verb', () => {
  const dateien = [...orte.map((d) => new URL(d, ordner)), new URL('../js/spiel.js', import.meta.url)];
  let gezaehlt = 0;
  for (const datei of dateien) {
    const zeilen = readFileSync(datei, 'utf8').split('\n').filter((z) => !/^\s*\/\//.test(z));
    for (const zeile of zeilen) {
      for (const [, frage] of zeile.matchAll(/(?:['`]|[.!?] )([A-ZÄÖÜ][^.!?'"`]*[^ .!?'"`]\?)(?=['` ])/g)) {
        gezaehlt += 1;
        assert.ok(VERB_VORN.test(frage) || (FRAGEWORT.test(frage) && VERB.test(frage)), `${datei.pathname.split('/').pop()}: „${frage}“ hat kein Verb`);
      }
    }
  }
  assert.ok(gezaehlt > 100, `nur ${gezaehlt} Fragen gefunden`);
});

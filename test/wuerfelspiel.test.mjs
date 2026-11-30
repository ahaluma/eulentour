// Die Fragen beim Würfelspiel: Jede baut eine gültige Aufgabe im Zahlenraum.
import test from 'node:test';
import assert from 'node:assert/strict';
import { inhalt } from '../inhalt/index.js';
import { KANN, erzeuge } from '../js/orte/wuerfelspiel.js';

function zufallsquelle(start) {
  let a = start;
  return () => {
    a = (a * 1664525 + 1013904223) % 4294967296;
    return a / 4294967296;
  };
}

test('Jede gebaute Frage gehört zum Würfelspiel und hat die Antwortform aus dem Inhalt', () => {
  const imOrt = new Set(inhalt.ort.wuerfelspiel.handlungen.flatMap((h) => h.fragen));
  for (const name of KANN) {
    assert.ok(imOrt.has(name), `${name} steht nicht im Ort Würfelspiel`);
    const [id] = name.split('·');
    const raum = inhalt.faehigkeit[id].zahlenraeume[0] ?? null;
    const q = erzeuge(name, { raum, zufall: zufallsquelle(1), kind: '' });
    assert.equal(q.form, inhalt.frage[name].antwort, name);
  }
});

test('Jede Frage ist für jeden Zahlenraum und viele Zufälle gültig', () => {
  for (const name of KANN) {
    const [id] = name.split('·');
    const raeume = inhalt.faehigkeit[id].zahlenraeume.length ? inhalt.faehigkeit[id].zahlenraeume : [null];
    for (const raum of raeume) {
      for (let start = 1; start <= 300; start += 1) {
        const q = erzeuge(name, { raum, zufall: zufallsquelle(start), kind: '', figurId: ['dino', 'katze', undefined][start % 3] });
        const wo = `${name}@${raum} Zufall ${start}`;
        assert.equal(typeof q.vor, 'function', wo);
        assert.equal(typeof q.nach, 'function', wo);
        assert.ok(q.kurz && !/undefined|NaN/.test(q.kurz), `${wo}: ${q.kurz}`);
        if (q.form === 'A3' && !q.karten) {
          // Antwort ist ein Feld der Bahn
          assert.equal(typeof q.waehle, 'function', wo);
          assert.ok(q.richtig >= 1 && q.richtig <= 10, `${wo}: Feld ${q.richtig}`);
        } else if (q.form === 'A3') {
          assert.equal(q.karten.length, 3, wo);
          assert.ok(q.richtig >= 0 && q.richtig < 3, wo);
          const punkte = q.karten.map((k) => k.punkte).filter((p) => p != null);
          assert.equal(new Set(punkte).size, punkte.length, `${wo}: doppelte Karte`);
          for (const p of punkte) assert.ok(p >= 1 && p <= 10, `${wo}: Karte ${p}`);
          for (const k of q.karten) assert.ok(k.punkte != null || k.paar || (typeof k.bild === 'string' && !/undefined|NaN/.test(k.bild)), `${wo}: Karte ohne Bild`);
          for (const k of q.karten) if (k.paar) assert.ok(k.paar.every((x) => x >= 0 && x <= 10), `${wo}: Paar ${k.paar}`);
          if (raum && punkte.length) assert.ok(punkte[q.richtig] <= raum, `${wo}: Ergebnis über dem Zahlenraum`);
        } else if (q.form === 'JN') {
          assert.equal(typeof q.richtig, 'boolean', wo);
        } else if (q.form === 'A2') {
          assert.ok((q.dinge ? [0, 1] : ['eule', 'kind']).includes(q.richtig), wo);
        } else {
          assert.equal(typeof q.tu, 'function', wo);
          assert.equal(typeof q.zeige, 'function', wo);
        }
      }
    }
  }
});

test('Das Würfelspiel ist vollständig: Jede Frage des Orts ist gebaut', () => {
  const imOrt = inhalt.ort.wuerfelspiel.handlungen.flatMap((h) => h.fragen);
  assert.deepEqual(imOrt.filter((f) => !KANN.includes(f)), []);
});

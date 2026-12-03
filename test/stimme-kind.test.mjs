// Die Figur des Spielers klingt nach Junge oder Mädchen, je nach Profil (js/stimmen.js, js/quer/sprechen.js).
// Und eine Sprechblase gibt es nur für die Antwort auf eine Rechenfrage (js/quer/blasen.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { STIMMEN, TONHOEHE_SPIELER, TONHOEHE_EIGENE, ABSTAND_TONHOEHE, waehleSpielerstimme, klingtAndersAlsKind } from '../js/stimmen.js';
import { Sprecher } from '../js/quer/sprechen.js';
import { SPIELER, WAHL, besetze } from '../js/besetzung.js';
import { gaesteNeubau } from '../js/tageszustand.js';
import { Sprechen } from '../js/quer/blasen.js';

const stimme = (name, lang = 'de-DE', localService = true) => ({ name, lang, localService });

test('Eine deutsche Stimme nach Geschlecht wird am Namen erkannt, sonst keine', () => {
  const alle = [stimme('Anna'), stimme('Markus'), stimme('Daniel', 'en-GB'), stimme('Microsoft Katja Online', 'de-DE', false), stimme('Microsoft Conrad Online', 'de-DE', false)];
  assert.equal(waehleSpielerstimme(alle, 'junge').name, 'Markus');
  assert.equal(waehleSpielerstimme(alle, 'maedchen').name, 'Anna');
  assert.equal(waehleSpielerstimme([stimme('Microsoft Conrad Online', 'de-DE', false)], 'junge').name, 'Microsoft Conrad Online');
  assert.equal(waehleSpielerstimme([stimme('Google Deutsch Female')], 'junge'), null);
  assert.equal(waehleSpielerstimme([stimme('Google Deutsch Female')], 'maedchen').name, 'Google Deutsch Female');
  assert.equal(waehleSpielerstimme([stimme('Mark', 'en-US')], 'junge'), null);
  assert.equal(waehleSpielerstimme(alle, null), null);
});

async function sprichAls(geschlecht, stimmen) {
  const gesagt = [];
  const synth = { getVoices: () => stimmen, cancel() {}, speak(u) { gesagt.push(u); u.onend(); } };
  class Aeusserung { constructor(text) { this.text = text; } }
  const s = new Sprecher({ synth, Aeusserung });
  s.geschlecht = geschlecht;
  await s.sprich(SPIELER, 'Vier.');
  await s.sprich('eule', 'Danke.');
  return gesagt;
}

test('Die Figur des Spielers spricht mit einer Stimme nach Geschlecht, die Eule bleibt bei der Stimme des Geräts', async () => {
  besetze('hase');
  const geraet = [stimme('Anna'), stimme('Markus')];
  let [ich, eule] = await sprichAls('junge', geraet);
  assert.deepEqual([ich.voice.name, ich.pitch, ich.rate], ['Markus', TONHOEHE_EIGENE.junge, STIMMEN.hase.rate]);
  assert.deepEqual([eule.voice.name, eule.pitch], ['Anna', STIMMEN.eule.pitch]);
  // Nur eine Stimme auf dem Gerät: Die Tonhöhe macht den Unterschied.
  [ich] = await sprichAls('junge', [stimme('Anna')]);
  assert.deepEqual([ich.voice.name, ich.pitch], ['Anna', TONHOEHE_SPIELER.junge]);
  [ich] = await sprichAls('maedchen', [stimme('Anna')]);
  assert.deepEqual([ich.voice.name, ich.pitch], ['Anna', TONHOEHE_SPIELER.maedchen]);
  [ich] = await sprichAls('maedchen', [stimme('Markus'), stimme('Petra', 'de-DE', false)]);
  assert.deepEqual([ich.voice.name, ich.pitch], ['Petra', TONHOEHE_EIGENE.maedchen]);
  // Ohne Angabe wie bisher: die Stimme des Tiers.
  [ich] = await sprichAls(null, geraet);
  assert.deepEqual([ich.voice.name, ich.pitch], ['Anna', STIMMEN.hase.pitch]);
  besetze('dino');
});

test('Die Tonhöhe eines Jungen ist tief, die eines Mädchens hoch, beide klar weg von der Eule', () => {
  assert.ok(TONHOEHE_SPIELER.junge < STIMMEN.eule.pitch - ABSTAND_TONHOEHE);
  assert.ok(TONHOEHE_SPIELER.maedchen > STIMMEN.eule.pitch + ABSTAND_TONHOEHE);
  assert.ok(TONHOEHE_EIGENE.junge < TONHOEHE_EIGENE.maedchen);
});

test('Mit Junge oder Mädchen klingt jeder Gast anders als das Kind, und jedes Tier hat genug Gäste', () => {
  for (const g of ['junge', 'maedchen']) for (const ich of WAHL) {
    const gaeste = gaesteNeubau(ich, g);
    assert.ok(gaeste.length >= 5, `${g} ${ich}: ${gaeste}`);
    assert.ok(!gaeste.includes(ich) && gaeste.every((t) => klingtAndersAlsKind(t, g)), `${g} ${ich}`);
  }
  assert.deepEqual(gaesteNeubau('dino', null), gaesteNeubau('dino'));
});

test('Wer ohne Antwort spricht, bekommt keine Blase; eine Antwort steht in der Bildblase', async () => {
  const angehaengt = [];
  const b = Object.assign(Object.create(Sprechen), {
    gastBlase: null,
    sprecher: { stumm: false, sprich: async () => {} },
    blase: { classList: { remove: () => {}, add: () => {} } },
    fig: {},
    e: { blasen: { append: (el) => angehaengt.push(el) } },
    bildBlase: (wer, bild) => ({ wer, bild, remove() {} }),
  });
  await b.sag('Wir decken den Tisch.');
  await b.gastSagt('fuchs', 'Ich mag Kekse.');
  assert.deepEqual(angehaengt, []);
  assert.equal(b.gastBlase, null);
  assert.equal('leereBlase' in Sprechen, false);
  await b.gastSagt('fuchs', 'Vier.', '<text>4</text>');
  assert.deepEqual([b.gastBlase.wer, b.gastBlase.bild], ['fuchs', '<text>4</text>']);
  await b.sag('Danke.');
  assert.equal(b.gastBlase, null);
});

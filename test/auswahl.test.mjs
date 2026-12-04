import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../js/lernstand.js';
import { kandidaten, proben, waehle, erfolgsquote, vorschlag } from '../js/auswahl.js';
import { kleinerInhalt, antworte } from './hilfen.mjs';

const inhalt = kleinerInhalt();
const neu = () => L.neuerStand({ figur: 'dino', alter: 4 });
const ctx = (mehr = {}) => ({ sitzung: 's9', jetzt: 100 * L.TAG, verlauf: [], zufall: () => 0.5, ...mehr });
const namen = (liste) => liste.map((k) => `${k.key}·${k.perspektive}`).sort();

test('Am Anfang kommen nur offene Fähigkeiten, zuerst Machen und Erkennen (E9)', () => {
  const k = kandidaten(inhalt, neu(), inhalt.ort.eins, ctx());
  assert.deepEqual(namen(k), ['A·Er', 'A·Ma', 'C@3·Ma']);
});

test('Vorhersagen und Prüfen kommen, sobald Machen und Erkennen sicher sind oder ruhen', () => {
  const s = neu();
  antworte(L, inhalt, s, 'A', 'Ma', ['s9', 's9', 's9']);
  antworte(L, inhalt, s, 'A', 'Er', ['s9', 's9', 's9']);
  const k = kandidaten(inhalt, s, inhalt.ort.eins, ctx());
  assert.deepEqual(namen(k).filter((n) => n.startsWith('A')), ['A·Pr', 'A·Vo']);
});

test('Anwenden erst, wenn eine andere Perspektive sicher ist (E26)', () => {
  const s = neu();
  assert.deepEqual(kandidaten(inhalt, s, inhalt.ort.zwei, ctx()), []);
  antworte(L, inhalt, s, 'A', 'Ma', ['s1', 's1', 's2']);
  assert.deepEqual(namen(kandidaten(inhalt, s, inhalt.ort.zwei, ctx())), ['A·An']);
});

test('Gesperrte Fähigkeiten werden nie gefragt (Konzept 22)', () => {
  const s = neu();
  for (let i = 0; i < 50; i += 1) {
    const w = waehle(inhalt, s, inhalt.ort.eins, ctx({ zufall: Math.random }));
    if (!w) break;
    if (w.art === 'neu') assert.ok(L.istOffen(inhalt, s, w.key), `${w.key} ist nicht offen`);
    else assert.ok(L.istGemeistert(s, w.key), `${w.key} wird wiederholt, ohne gemeistert zu sein`);
    L.werte(inhalt, s, { key: w.key, perspektive: w.perspektive, richtig: true, sitzung: `s${i % 7}`, jetzt: 0 });
  }
});

test('Fällige Wiederholung hat Vorrang, aber höchstens eine pro fünf Fragen', () => {
  const s = neu();
  for (const key of ['A', 'C@3']) {
    L.nimmAn(s, key);
    s.stand[key].angenommen = false; // wirklich gemeistert, Wiederholung fällig
  }
  const w = waehle(inhalt, s, inhalt.ort.eins, ctx());
  assert.equal(w.art, 'wiederholung');
  const verlauf = [{ faehigkeit: 'X', richtig: true, art: 'wiederholung' }];
  const danach = waehle(inhalt, s, inhalt.ort.eins, ctx({ verlauf }));
  assert.equal(danach.art, 'neu');
});

test('Nicht dreimal hintereinander dieselbe Fähigkeit', () => {
  const verlauf = [
    { faehigkeit: 'A', richtig: true, art: 'neu' },
    { faehigkeit: 'A', richtig: true, art: 'neu' },
  ];
  const w = waehle(inhalt, neu(), inhalt.ort.eins, ctx({ verlauf }));
  assert.equal(w.faehigkeit, 'C');
});

test('Hohe Erfolgsquote wählt die schwerste offene Stufe, niedrige die leichteste', () => {
  const s = neu();
  L.nimmAn(s, 'A');
  s.stand.A.wiederholung.faellig = null;
  L.nimmAn(s, 'C@3');
  s.stand['C@3'].wiederholung.faellig = null;
  const lauf = (richtig) => Array.from({ length: 10 }, (_, i) => ({ faehigkeit: `X${i}`, richtig: i < richtig, art: 'neu' }));
  assert.equal(waehle(inhalt, s, inhalt.ort.eins, ctx({ verlauf: lauf(10) })).faehigkeit, 'D');
  assert.equal(waehle(inhalt, s, inhalt.ort.eins, ctx({ verlauf: lauf(5) })).faehigkeit, 'C');
  assert.equal(erfolgsquote(lauf(8)), 0.8);
  assert.equal(erfolgsquote(lauf(8).slice(0, 3)), null, 'zu wenige Antworten');
});

test('Bleibt bei der laufenden Handlung, wenn sie eine passende Frage trägt', () => {
  const w = waehle(inhalt, neu(), inhalt.ort.eins, ctx({ handlung: 'eins-2' }));
  assert.equal(w.handlung, 'eins-2');
});

test('Nichts zu tun: kein Kandidat, und die Eule schlägt einen anderen Ort vor', () => {
  const s = neu();
  assert.equal(waehle(inhalt, s, inhalt.ort.zwei, ctx()), null);
  assert.equal(vorschlag(inhalt, s, ctx()), 'eins');
});

test('Angenommenes wird zügig nachgeprüft, im Wechsel mit Neuem', () => {
  const s = neu();
  L.nimmAn(s, 'A');
  const erste = waehle(inhalt, s, inhalt.ort.eins, ctx());
  assert.equal(erste.art, 'nachpruefung');
  assert.equal(erste.perspektive, 'Vo', 'die schwerste Form zuerst');
  const verlauf = [{ faehigkeit: 'A', richtig: true, art: 'nachpruefung' }];
  L.nimmAn(s, 'C@3');
  assert.equal(waehle(inhalt, s, inhalt.ort.eins, ctx({ verlauf })).art, 'neu');
});

test('Schnellprobe nur bei sehr hoher Erfolgsquote und ohne bisherigen Fehler (E28)', () => {
  const lauf = (richtig) => Array.from({ length: 10 }, (_, i) => ({ faehigkeit: `X${i}`, richtig: i < richtig, art: 'neu' }));
  const s = neu();
  assert.equal(waehle(inhalt, s, inhalt.ort.eins, ctx({ verlauf: lauf(8) })).art, 'neu');
  const w = waehle(inhalt, s, inhalt.ort.eins, ctx({ verlauf: lauf(10) }));
  assert.equal(w.art, 'probe');
  assert.deepEqual(proben(inhalt, s, inhalt.ort.eins).map((p) => `${p.key}·${p.perspektive}`).sort(), ['A·Vo', 'C@3·Ma']);
  L.werte(inhalt, s, { key: 'A', perspektive: 'Ma', richtig: false, sitzung: 's1', jetzt: 0 });
  assert.deepEqual(proben(inhalt, s, inhalt.ort.eins).map((p) => p.key), ['C@3'], 'nach einem Fehler keine Probe mehr');
});

test('Die Eule macht Neues einmal vor, Proben und Nachprüfungen nicht (E31)', () => {
  const s = neu();
  const erste = waehle(inhalt, s, inhalt.ort.eins, ctx());
  assert.equal(erste.art, 'neu');
  assert.equal(erste.vormachen, true);
  L.merkeVorgemacht(s, erste.key);
  const zweite = waehle(inhalt, s, inhalt.ort.eins, ctx());
  if (zweite.key === erste.key) assert.equal(zweite.vormachen, false);
  const hoch = Array.from({ length: 10 }, (_, i) => ({ faehigkeit: `X${i}`, richtig: true, art: 'neu' }));
  const probe = waehle(inhalt, neu(), inhalt.ort.eins, ctx({ verlauf: hoch }));
  assert.equal(probe.art, 'probe');
  assert.ok(!probe.vormachen);
  const t = neu();
  L.nimmAn(t, 'A');
  assert.equal(waehle(inhalt, t, inhalt.ort.eins, ctx()).vormachen, false);
});

test('Eine Frage mit "probe": false kommt nicht als Schnellprobe', async () => {
  const s = neu();
  inhalt.frage = { ...(inhalt.frage ?? {}), 'A·Vo': { ...(inhalt.frage?.['A·Vo'] ?? {}), probe: false } };
  assert.ok(!proben(inhalt, s, inhalt.ort.eins).some((p) => `${p.key}·${p.perspektive}` === 'A·Vo'));
  delete inhalt.frage['A·Vo'].probe;
  const echt = (await import('../inhalt/index.js')).inhalt;
  const { neuerStand } = await import('../js/lernstand.js');
  for (const ort of Object.values(echt.ort)) {
    for (const p of proben(echt, neuerStand({}), ort)) assert.notEqual(echt.frage[`${p.faehigkeit}·${p.perspektive}`].probe, false, `${p.faehigkeit}·${p.perspektive}`);
  }
});

// Eltern-Blick, Daten: Konto löschen und Sicherung als Datei (docs/elternbereich.md#daten-sichern-und-löschen).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../js/lernstand.js';
import { ladeNeubau, speichereNeubau, leerNeubau, loescheAlles, sicherungText, leseSicherung, ALT } from '../js/speicher.js';

function lagerMit(start = {}) {
  const m = new Map(Object.entries(start));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m };
}

function datenMitKind() {
  const daten = leerNeubau();
  daten.profile.push({ stand: L.leererStand('Mia', { alter: 4 }) });
  daten.eltern = { stand: L.leererStand('Papa', { alter: 6 }) };
  daten.einstellungen.minuten = 15;
  return daten;
}

test('Konto löschen leert alles, was die Eulentour abgelegt hat, und lässt Fremdes liegen', () => {
  const lager = lagerMit({ eulentour: '{}', [ALT]: 'alt', anderes: 'bleibt' });
  speichereNeubau(datenMitKind(), lager);
  loescheAlles(lager);
  assert.deepEqual([...lager.m.keys()], ['anderes']);
  assert.deepEqual(ladeNeubau(lager), leerNeubau());
});

test('Konto löschen wirft nicht, wenn der Speicher gesperrt ist', () => {
  assert.doesNotThrow(() => loescheAlles({ removeItem: () => { throw new Error('gesperrt'); } }));
});

test('Eine Sicherung bringt Kind, Eltern und Einstellungen unverändert zurück', () => {
  const daten = datenMitKind();
  const text = sicherungText(daten, new Date('2026-12-04T10:00:00Z'));
  assert.equal(JSON.parse(text).gesichert, '2026-12-04T10:00:00.000Z');
  assert.deepEqual(leseSicherung(text), daten);
});

test('Was keine Sicherung mit Kind ist, wird nicht geladen', () => {
  const leer = leerNeubau();
  for (const text of ['', '{kaputt', 'null', JSON.stringify(datenMitKind()), JSON.stringify({ art: 'anderes', daten: datenMitKind() }), sicherungText(leer),
    sicherungText({ ...datenMitKind(), version: 2 })]) {
    assert.equal(leseSicherung(text), null, text.slice(0, 40));
  }
});

test('Eine Sicherung mit kaputtem Elternstand lädt das Kind ohne die Eltern', () => {
  const daten = { ...datenMitKind(), eltern: { stand: { kaputt: 1 } } };
  const wieder = leseSicherung(sicherungText(daten));
  assert.equal(wieder.eltern, null);
  assert.equal(wieder.profile[0].stand.profil.name, 'Mia');
});


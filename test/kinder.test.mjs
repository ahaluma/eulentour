// Mehrere Kinder je Gerät und das Schulkind in der Vorschule (js/kinder.js, docs/elternbereich.md#kinder).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../js/lernstand.js';
import { inhalt } from '../inhalt/index.js';
import { neueSchule } from '../js/schule/noten.js';
import { ladeNeubau, speichereNeubau, leerNeubau, sicherungText, leseSicherung } from '../js/speicher.js';
import { kinderAus, pruefeKind, vorschulStand, tierFuerSchulkind, figurVon, nameVon, istSchulkind, KINDER_MAX, VORSCHUL_ALTER } from '../js/kinder.js';
import { gruppeVon } from '../js/sprachgruppe.js';
import { TIERE } from '../js/besetzung.js';

function lagerMit() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}

const heute = new Date('2026-12-05T10:00:00Z');

test('Mehrere Kinder, Eulenwelt und Schule gemischt, werden gespeichert und geladen', () => {
  const daten = leerNeubau();
  daten.profile.push({ stand: L.leererStand('Mia', { alter: 4 }), minuten: 15 });
  daten.profile.push({ schule: neueSchule('Ben', { angelegt: '2026-12-05', alter: 8, geschlecht: 'junge' }) });
  daten.profile.push({ stand: L.leererStand('Ida', { alter: 6, tier: 'maus' }) });
  const lager = lagerMit();
  speichereNeubau(daten, lager);
  const wieder = ladeNeubau(lager);
  assert.deepEqual(wieder.profile.map(nameVon), ['Mia', 'Ben', 'Ida']);
  assert.deepEqual(wieder.profile.map(istSchulkind), [false, true, false]);
  assert.equal(wieder.profile[0].minuten, 15);
  assert.deepEqual(leseSicherung(sicherungText(daten)), daten);
});

test('Kaputte Einträge fallen weg, und es bleiben höchstens sechs Kinder', () => {
  assert.equal(pruefeKind(null), null);
  assert.equal(pruefeKind({ stand: { kaputt: 1 } }), null);
  assert.equal(pruefeKind({ schule: { kaputt: 1 } }), null);
  // Ein Schulkind mit kaputter Vorschule behält die Schule.
  const s = neueSchule('Ben', { angelegt: '2026-12-05' });
  assert.deepEqual(pruefeKind({ schule: s, stand: { kaputt: 1 } }), { schule: s });
  const viele = Array.from({ length: 9 }, (_, i) => ({ stand: L.leererStand(`Kind${'abcdefghi'[i]}`, { alter: 4 }) }));
  assert.equal(kinderAus({ profile: viele }).length, KINDER_MAX);
});

test('Ein Schulkind bekommt in der Vorschule ein Tier nach seinem Geschlecht und einen eigenen Lernstand', () => {
  assert.equal(TIERE[tierFuerSchulkind('maedchen')].name[3], 'sie');
  assert.equal(TIERE[tierFuerSchulkind('junge')].name[3], 'er');
  assert.equal(tierFuerSchulkind(null), 'smiley');
  for (const [geschlecht, tier] of [['maedchen', 'katze'], ['junge', 'fuchs'], [undefined, 'smiley']]) {
    const kind = { schule: neueSchule('Lea', { angelegt: '2026-12-05', alter: 8, geschlecht }) };
    assert.equal(figurVon(kind), tier, 'auf der Startseite schon mit dem Tier');
    const stand = vorschulStand(inhalt, kind, heute);
    assert.equal(stand.profil.figur, tier);
    assert.equal(stand.profil.name, 'Lea');
    assert.equal(stand.profil.alter, VORSCHUL_ALTER);
    assert.equal(gruppeVon(stand), 'schule');
    assert.equal(kind.stand, stand);
    // Getrennt gemessen: Die Vorschule berührt das Notenheft nicht.
    assert.deepEqual(kind.schule.seiten, []);
    assert.equal(vorschulStand(inhalt, kind, heute), stand, 'beim zweiten Mal derselbe Stand');
  }
});

test('Ein einzelnes Kind aus der Zeit mit einem Kind je Gerät bleibt erhalten', () => {
  const kind = L.leererStand('Mia', { alter: 4 });
  const lager = lagerMit();
  lager.setItem('eulentour-v3', JSON.stringify({ version: L.VERSION_NEUBAU, profile: [{ stand: kind }], eltern: null, schule: null, einstellungen: { minuten: 10 } }));
  const wieder = ladeNeubau(lager);
  assert.deepEqual(wieder.profile, [{ stand: kind }]);
});

test('Das Notenheft der Eltern liegt getrennt von allen Kindern und bleibt beim Laden erhalten', () => {
  const daten = leerNeubau();
  daten.profile.push({ schule: neueSchule('Ben', { angelegt: '2026-12-05', alter: 8 }) });
  daten.elternSchule = neueSchule('Papa', { angelegt: '2026-12-05' });
  daten.elternSchule.stunden = 3;
  const lager = lagerMit();
  speichereNeubau(daten, lager);
  const wieder = ladeNeubau(lager);
  assert.equal(wieder.elternSchule.name, 'Papa');
  assert.equal(wieder.elternSchule.stunden, 3);
  assert.equal(wieder.profile[0].schule.stunden, 0, 'das Kind bleibt unberührt');
  assert.deepEqual(leseSicherung(sicherungText(daten)), daten);
  assert.equal(ladeNeubau({ getItem: () => JSON.stringify({ ...daten, elternSchule: { kaputt: 1 } }) }).elternSchule, null);
  assert.equal(leerNeubau().elternSchule, null);
});

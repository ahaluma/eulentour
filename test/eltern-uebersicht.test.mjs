// Der Eltern-Blick in drei Ebenen (docs/elternbereich.md): Karte je Kind mit Satz und Vorschlag für den Alltag,
// Reiter auf der Seite des Kindes, Hilfe & Infos zum Aufklappen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { inhalt } from '../inhalt/index.js';
import * as L from '../js/lernstand.js';
import { uebersicht, kurzSatz, alltagsTipp } from '../js/uebersicht.js';
import { hilfeHtml, UEBER_DIE_APP, GUT_ZU_WISSEN, DATENSCHUTZ } from '../js/quer/elternhilfe.js';

const neu = (alter) => ({ ...L.leererStand('Mia', { alter }), wissen: {}, anker: {} });
const vorschlaege = inhalt.welt.vorhaben.filter((v) => v.eltern).map((v) => v.eltern.vorschlag);

test('Jedes Alter bekommt einen Vorschlag für den Alltag aus der Welt', () => {
  for (const alter of [3, 4, 5, 6]) {
    const t = alltagsTipp(inhalt, neu(alter));
    assert.ok(t, `Alter ${alter}`);
    assert.ok(vorschlaege.includes(t.vorschlag));
    assert.ok(t.satz);
  }
});

test('Der Vorschlag passt zu dem, was als Erstes dran ist', () => {
  const stand = neu(5);
  const familie = uebersicht(inhalt, stand).familien[0];
  const t = alltagsTipp(inhalt, stand);
  const v = inhalt.welt.vorhaben.find((x) => x.eltern?.vorschlag === t.vorschlag);
  assert.ok(v.schritte.some((s) => !s.nurFolge && s.fragen.some((q) => q.startsWith(`${familie}·`))), familie);
  assert.notEqual(inhalt.platz[v.platz]?.art, 'geheim');
});

test('Die Karte sagt vor dem ersten Spiel, dass die Eule erst schaut', () => {
  assert.match(kurzSatz(inhalt, neu(4)), /Noch nicht gespielt/);
});

test('Hilfe & Infos: vier Abschnitte zum Aufklappen, Eltern werden gesiezt, keine Noten oder Prozente', () => {
  const html = hilfeHtml('<p>Daten</p>');
  assert.equal(html.match(/<details/g).length, 4);
  for (const titel of ['Über die App', 'Gut zu wissen beim Spielen', 'Datenschutz', 'Sicherung und Konto']) assert.ok(html.includes(`<summary>${titel}</summary>`), titel);
  assert.ok(!hilfeHtml('').includes('<details open'));
  assert.ok(hilfeHtml('', true).includes('<details open><summary>Sicherung und Konto'));
  const text = (UEBER_DIE_APP + GUT_ZU_WISSEN + DATENSCHUTZ).replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(text, /\b(du|dein|deine|deinem|deinen|dich|dir)\b/i);
  assert.doesNotMatch(text, /%|Note /);
});

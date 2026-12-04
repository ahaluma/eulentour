// Profil bearbeiten: Ein neues Alter rückt nur nach, was noch am Alter hängt. Was das Kind gezeigt hat, bleibt.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../js/lernstand.js';
import * as S from '../js/schaetzung.js';
import { nachAlter } from '../js/einstufung.js';
import { aendereAlter, offeneBereiche } from '../js/profil.js';
import { gruppeVon } from '../js/sprachgruppe.js';
import { inhalt } from '../inhalt/index.js';

const neu = (alter) => {
  const s = L.leererStand('Mia', { alter });
  nachAlter(inhalt, s, alter);
  S.starteSchaetzung(s, alter, 0);
  return s;
};
const angenommen = (s) => Object.keys(s.stand).filter((k) => s.stand[k].angenommen).sort();
const ein = (s, key, richtig) => S.rechneEin(inhalt, s, { key, richtig, jetzt: 0 });
const keyIm = (bereich) => L.alleSchluessel(inhalt).find((k) => S.bereichVon(inhalt, k) === bereich && inhalt.faehigkeit[L.teile(k).id].kern);

test('ohne Antworten: gleicher Stand wie ein frisch angelegtes Kind mit dem neuen Alter', () => {
  for (const [von, nach] of [[3, 6], [6, 3], [4, 5], [5, 4]]) {
    const s = neu(von), ziel = neu(nach);
    aendereAlter(inhalt, s, nach);
    assert.equal(s.profil.alter, nach);
    assert.deepEqual(s.schaetzung.bereiche, ziel.schaetzung.bereiche, `${von}→${nach}`);
    assert.equal(s.schaetzung.tempo.ms, ziel.schaetzung.tempo.ms);
    assert.deepEqual(angenommen(s), angenommen(ziel), `${von}→${nach}`);
  }
});

test('die Sprache folgt dem Alter', () => {
  const s = neu(3);
  assert.equal(gruppeVon(s), 'klein');
  aendereAlter(inhalt, s, 5);
  assert.equal(gruppeVon(s), 'gross');
  aendereAlter(inhalt, s, 6);
  assert.equal(gruppeVon(s), 'schule');
});

test('eingeordnete Bereiche bleiben, wie das Kind gespielt hat', () => {
  const s = neu(4), key = keyIm('zahl');
  for (let i = 0; i < S.EINGEORDNET_AB; i += 1) ein(s, key, true);
  const zahl = { ...s.schaetzung.bereiche.zahl };
  const zahlVorher = angenommen(s).filter((k) => S.bereichVon(inhalt, k) === 'zahl');
  assert.ok(!offeneBereiche(s).has('zahl'));
  aendereAlter(inhalt, s, 6);
  assert.deepEqual(s.schaetzung.bereiche.zahl, zahl);
  assert.deepEqual(angenommen(s).filter((k) => S.bereichVon(inhalt, k) === 'zahl'), zahlVorher);
  assert.equal(s.schaetzung.bereiche.muster.staerke, 5.5); // noch offen: rückt mit
});

test('wenige Antworten: der Bereich rückt um den Altersunterschied, die Antworten bleiben eingerechnet', () => {
  const s = neu(4), key = keyIm('raum');
  ein(s, key, true);
  const vorher = s.schaetzung.bereiche.raum.staerke;
  assert.ok(vorher !== 3.5);
  aendereAlter(inhalt, s, 5);
  assert.equal(s.schaetzung.bereiche.raum.staerke, vorher + 1);
  assert.equal(s.schaetzung.bereiche.raum.n, 1);
});

test('jünger: Gezeigtes bleibt, nur Angenommenes fällt weg', () => {
  const s = neu(6);
  const gezeigt = angenommen(s).filter((k) => S.bereichVon(inhalt, k) === 'zahl' && !nachAlter(inhalt, { stand: {} }, 3).has(k)).pop();
  s.stand[gezeigt].angenommen = false; // vom Kind bestätigt
  const r = aendereAlter(inhalt, s, 3);
  assert.ok(r.weg.length > 0);
  assert.ok(L.istGemeistert(s, gezeigt));
  for (const v of L.alleVorstufen(inhalt, gezeigt)) assert.ok(L.istGemeistert(s, v), `Vorstufe ${v} bleibt`);
  for (const k of angenommen(s)) for (const v of L.vorstufen(inhalt, k)) assert.ok(L.istGemeistert(s, v), `${k} ohne ${v}`);
});

test('gleiches Alter ändert nichts', () => {
  const s = neu(5), vorher = structuredClone(s);
  aendereAlter(inhalt, s, 5);
  assert.deepEqual(s, vorher);
});

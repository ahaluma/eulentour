// Wechselnde Grüße und das Begrüßungs-Rätsel (docs/gruss-raetsel.md): Jedes Tier hat ein festes Muster, nach
// dem es sich die Grüße anderer Tiere leiht. Am Morgen rät man, wie der Gast auf der Bank heute grüßt.
import test from 'node:test';
import assert from 'node:assert/strict';
import { inhalt } from '../inhalt/index.js';
import * as L from '../js/lernstand.js';
import { nachAlter } from '../js/einstufung.js';
import { WAHL } from '../js/besetzung.js';
import { MUSTER, verteileGruesse, wortVon, naechstesWort, sprich, zuletzt, planeRaetsel, raetselHeute } from '../js/grussmuster.js';
import { merkeGruesse, grussVon } from '../js/skript/gruss.js';
import { pruefeSatz } from '../js/skript/saetze.js';
import { spieleVorhaben } from '../js/skript/ablauf.js';
import kreuzung, { SKRIPT } from '../js/stationen/kreuzung/K1.js';
import { wort } from '../js/stationen/kreuzung/raetsel.js';
import { attrappeQuer } from './hilfen.mjs';

const zufallMit = (saat) => { let a = saat >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const neuerStand = (alter = 5) => { const s = L.leererStand('Mia', { alter }); s.profil.sprache = 'mittel'; nachAlter(inhalt, s, alter); return s; };

test('Kommt das Smiley dazu, behalten alle anderen ihr Muster, und nur das Smiley bekommt eines', () => {
  const stand = neuerStand(5), alt = structuredClone(verteileGruesse(stand, zufallMit(7)).tiere);
  delete stand.gruesse.tiere.smiley;
  const g = verteileGruesse(stand, zufallMit(8));
  for (const t of WAHL.filter((x) => x !== 'smiley')) assert.deepEqual(g.tiere[t], alt[t], t);
  assert.ok(MUSTER[g.tiere.smiley.muster]);
  assert.ok(!g.tiere.smiley.mit.includes('smiley'));
});

test('Jedes Tier bekommt ein festes Muster; geliehen wird nie das eigene Wort und nie zweimal dasselbe', () => {
  for (let saat = 1; saat <= 40; saat += 1) {
    const stand = neuerStand(saat % 2 ? 3 : 5), g = verteileGruesse(stand, zufallMit(saat));
    assert.deepEqual(Object.keys(g.tiere).sort(), [...WAHL].sort());
    for (const [t, e] of Object.entries(g.tiere)) {
      assert.ok(MUSTER[e.muster], e.muster);
      assert.equal(e.mit.length, new Set(MUSTER[e.muster].folge).size - 1);
      assert.ok(!e.mit.includes(t) && new Set(e.mit).size === e.mit.length, `${t}: ${e.mit}`);
      assert.ok(e.n.gruss >= 2 * MUSTER[e.muster].folge.length, 'es gibt schon etwas zum Erinnern');
    }
    const ab = Object.values(g.tiere).filter((e) => e.muster === 'AB').length;
    assert.ok(saat % 2 ? ab >= 6 : ab === 3, `unter 4 mehr AB-Muster: ${ab}`);
    // Einmal verteilt, bleibt es so.
    const vorher = JSON.stringify(g);
    verteileGruesse(stand, zufallMit(saat + 99));
    assert.equal(JSON.stringify(stand.gruesse), vorher);
  }
});

test('Ein Tier grüßt nach seinem Muster: AAB heißt zweimal das eigene Wort, dann das geliehene', () => {
  const g = { tiere: { baer: { muster: 'AAB', mit: ['frosch'], n: { gruss: 6, tschuess: 0 } }, hase: { muster: 'ABC', mit: ['katze', 'igel'], n: { gruss: 7, tschuess: 0 } } } };
  assert.deepEqual(Array.from({ length: 6 }, () => sprich(g, 'baer')), ['baer', 'baer', 'frosch', 'baer', 'baer', 'frosch']);
  assert.deepEqual(zuletzt(g, 'baer', 6), ['baer', 'baer', 'frosch', 'baer', 'baer', 'frosch']);
  assert.equal(naechstesWort(g, 'hase'), 'katze');
  assert.deepEqual([0, 1, 2, 3].map((i) => wortVon(g, 'hase', i)), ['hase', 'katze', 'igel', 'hase']);
  // Abschied und Gruß zählen getrennt; die Eule und wer kein Muster hat, sagen immer ihr eigenes Wort.
  assert.equal(sprich(g, 'baer', 'tschuess'), 'baer');
  assert.equal(sprich(g, 'eule'), 'eule');
});

test('grussVon folgt dem Muster, sobald der Lernstand gesetzt ist; die Eule grüßt immer gleich', () => {
  const stand = neuerStand();
  merkeGruesse(stand, zufallMit(5));
  const erwartet = Array.from({ length: 7 }, (_, i) => `gruss.${wortVon(stand.gruesse, 'fuchs', stand.gruesse.tiere.fuchs.n.gruss + i)}`);
  assert.deepEqual(Array.from({ length: 7 }, () => grussVon('fuchs')), erwartet);
  assert.ok(new Set(erwartet).size >= 2, 'der Fuchs wechselt');
  assert.deepEqual([grussVon('eule'), grussVon('eule')], ['gruss.eule', 'gruss.eule']);
  merkeGruesse(null);
  assert.equal(grussVon('fuchs'), 'gruss.fuchs');
});

test('Das Rätsel: zwei ganze Runden zum Erinnern, das heutige Wort ist immer zur Wahl, schwächere Kinder haben zwei Karten', () => {
  for (let saat = 1; saat <= 30; saat += 1) {
    const stand = neuerStand(saat % 3 ? 5 : 3);
    verteileGruesse(stand, zufallMit(saat));
    for (const t of WAHL) {
      const p = planeRaetsel(inhalt, stand, t, zufallMit(saat)), e = stand.gruesse.tiere[t];
      assert.equal(p.verlauf.length, 2 * MUSTER[e.muster].folge.length);
      assert.equal(p.heute, naechstesWort(stand.gruesse, t));
      assert.ok(p.karten.includes(p.heute));
      assert.equal(new Set(p.karten).size, p.karten.length);
      assert.equal(p.karten.length, p.leicht ? 2 : 3);
      assert.equal(p.faehigkeit, e.muster === 'AB' ? 'M3' : 'M5');
    }
  }
  // Mit drei Jahren ist ein AB-Muster noch schwer (zwei Karten), mit sechs leicht (drei Karten).
  const g = { tiere: Object.fromEntries(WAHL.map((t) => [t, { muster: 'AB', mit: [t === 'hase' ? 'maus' : 'hase'], n: { gruss: 4, tschuess: 4 } }])) };
  const drei = neuerStand(3), sechs = neuerStand(6);
  Object.assign(drei, { gruesse: structuredClone(g) });
  Object.assign(sechs, { gruesse: structuredClone(g) });
  assert.equal(planeRaetsel(inhalt, drei, 'baer', zufallMit(1)).leicht, true);
  assert.equal(planeRaetsel(inhalt, sechs, 'baer', zufallMit(1)).leicht, false);
});

test('Das Rätsel kommt jeden zweiten Morgen', () => {
  const merk = {};
  assert.deepEqual([1, 2, 3, 4].map(() => raetselHeute(merk)), [true, false, true, false]);
});

test('„Ist das nicht der Bär?“ ist ein Ausruf, keine verneinte Frage; andere verneinte Fragen bleiben verboten', () => {
  assert.deepEqual(pruefeSatz('Ist das nicht der Bär?'), []);
  assert.deepEqual(pruefeSatz('Ist das nicht {gast}?'), []);
  assert.deepEqual(pruefeSatz('Ist das da auf der Bank nicht {gast}?'), []);
  assert.deepEqual(pruefeSatz('Ist das nicht schön?'), ['verneinte Frage']);
  assert.deepEqual(pruefeSatz('Hast du keinen Teller?'), ['verneinte Frage']);
});

// K1 am Morgen mit dem Rätsel. antwort: welche Karte der Spieler tippt (Index) oder null.
async function morgenMitRaetsel({ antwort = 0, saat = 1, alter = 5, muster = 'AB', offen = true } = {}) {
  const stand = neuerStand(alter);
  merkeGruesse(stand, zufallMit(saat));
  Object.assign(stand.gruesse.tiere.baer, { muster, mit: muster === 'ABC' ? ['frosch', 'katze'] : ['frosch'] });
  if (offen) for (const k of ['M1', 'M2']) L.eintrag(stand, k).gemeistert = true;
  const heute = naechstesWort(stand.gruesse, 'baer');
  const b = attrappeQuer(Array.from({ length: 60 }, () => (m, a) => (m === 'gesichter' && antwort != null ? a[0][antwort === 'heute' ? a[0].indexOf(heute) : a[0].findIndex((x) => x !== heute)] : null)));
  const vorhaben = inhalt.vorhaben.K1, tag = { datum: '2026-12-02', gespielt: [], geuebt: {}, verlauf: [], gaeste: ['baer'] };
  const schritte = vorhaben.schritte.map((s) => {
    const q = s.fragen[0], [id, p] = q.split('·'), f = inhalt.faehigkeit[id];
    return { id: s.id, wer: 'eule', frage: q, key: L.schluessel(id, f.zahlenraeume.length ? 5 : null), art: 'neu', perspektive: p };
  });
  const r = await spieleVorhaben({ inhalt, stand, tag, vorhaben, rollen: { raum: 5, schritte }, lauf: { gaeste: ['baer'], grau: [] }, buehne: b, skript: SKRIPT, rahmen: kreuzung, jetzt: () => 1000, zufall: zufallMit(saat) });
  merkeGruesse(null);
  return { r, b, stand, heute, text: b.gesprochen.map((g) => `${g.figur}: ${g.text}`) };
}

test('K1: Am Morgen erkennt jemand den Bären, alle raten, der Bär grüßt mit dem Wort, das dran ist', async () => {
  for (let saat = 1; saat <= 12; saat += 1) {
    const { r, b, text, heute, stand } = await morgenMitRaetsel({ antwort: 'heute', saat, muster: ['AB', 'AAB', 'ABB', 'ABC'][saat % 4] });
    assert.equal(r.ende, 'fertig');
    const i = text.findIndex((t) => /Ist das .*nicht der Bär\?/u.test(t));
    assert.ok(i >= 0, text.join('\n'));
    assert.ok(text.some((t) => t.startsWith('eule: Mia, wie grüßt der Bär heute?')));
    // Der Spieler sagt seine Vermutung, dann grüßt der Bär mit dem heutigen Wort.
    const ich = text.findIndex((t, j) => j > i && t.startsWith('ich: ') && t.includes(wort(heute)));
    const baer = text.findIndex((t, j) => j > ich && t === `baer: ${wort(heute)}.`);
    assert.ok(ich > i && baer > ich, text.join('\n'));
    assert.equal(b.rufe('gesichter').length, 1);
    assert.equal(b.reihe, null, 'die Reihe ist wieder weg');
    assert.ok(text.some((t) => /vorhergesagt|Genau das hast du gesagt/u.test(t)));
    // Gewertet wird die Vorhersage (Vo) der passenden Fähigkeit.
    const f = stand.gruesse.tiere.baer.muster === 'AB' ? 'M3' : 'M5';
    if (f === 'M3') assert.equal(stand.stand.M3.perspektiven.Vo.at(-1).r, 1);
  }
});

test('K1: Wer falsch rät oder nichts tippt, hört trotzdem, wie der Bär grüßt und warum', async () => {
  const falsch = await morgenMitRaetsel({ antwort: 'anders' });
  assert.ok(falsch.text.some((t) => t.startsWith('eule: Heute')), falsch.text.join('\n'));
  assert.ok(falsch.text.some((t) => /^baer: Ich wechsle immer ab/u.test(t)));
  assert.equal(falsch.stand.stand.M3.perspektiven.Vo.at(-1).r, 0);
  const still = await morgenMitRaetsel({ antwort: null });
  assert.ok(still.text.includes('eule: Gleich hören wir es.'));
  assert.ok(still.text.some((t) => t === `baer: ${wort(still.heute)}.`));
  // Ist die Fähigkeit noch nicht dran, wird nichts gewertet.
  const zu = await morgenMitRaetsel({ antwort: 'heute', offen: false });
  assert.equal(zu.stand.stand.M3, undefined);
});

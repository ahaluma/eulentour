// Paket „Tiere“ (docs/spielwelt.md): neunzehn Figuren mit Profil. Eine davon ist der Spieler,
// die anderen kommen als Gast. Gespielt wird auf der Attrappe, ohne Bild.
import test from 'node:test';
import assert from 'node:assert/strict';
import { inhalt } from '../inhalt/index.js';
import * as L from '../js/lernstand.js';
import { nachAlter } from '../js/einstufung.js';
import { spieleVorhaben } from '../js/skript/ablauf.js';
import { SPIELER, TIERE, WAHL, SMILEYS, GROESSE, GEWICHT, besetze, tier, mitSpieler, andere, groesser, schwerer } from '../js/besetzung.js';
import { FIG, RUECKEN, FIGUREN, KOPF_Y, KOPF_H, BREITE, MASSSTAB, stempel } from '../js/quer/figuren.js';
import { STIMMEN, stimmeVon } from '../js/stimmen.js';
import { figurName, anrede } from '../js/sprache.js';
import { gaesteNeubau } from '../js/tageszustand.js';
import { TEICH, BACH } from '../js/quer/tageslauf.js';
import { teichstelle } from '../js/quer/kulissen/teich.js';
import { bachstelle } from '../js/quer/kulissen/bach.js';
import { kreuzungsstelle, kopfHoehe } from '../js/quer/kulissen/kreuzung.js';
import { picknickstelle } from '../js/quer/kulissen/picknick.js';
import { SEITEN, ALLE } from '../js/quer/schaukasten.js';
import { attrappeQuer } from './hilfen.mjs';

const zufallMit = (saat) => { let a = saat >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

test('Zwanzig Figuren: die Eule und neunzehn zur Wahl (neun Tiere und zehn Smileys), jede vollständig', () => {
  assert.deepEqual([...FIGUREN].sort(), ['eule', ...WAHL].sort());
  assert.equal(WAHL.length, 19);
  assert.deepEqual(WAHL.slice(9), SMILEYS);
  assert.ok(!WAHL.includes('eule'), 'die Eule ist nicht wählbar');
  for (const f of FIGUREN) {
    for (const klasse of ['atmen', 'kopf', 'lid', 'mund']) assert.match(FIG[f](), new RegExp(`class="${klasse}`), `${f}: ${klasse}`);
    assert.ok(RUECKEN[f]().length > 50, f);
    assert.doesNotMatch(RUECKEN[f](), /class="(lid|mund)"/, `${f} zeigt von hinten kein Gesicht`);
    for (const t of [KOPF_Y, KOPF_H, BREITE, MASSSTAB]) assert.ok(t[f] > 0, f);
    assert.ok(STIMMEN[f] && figurName(f) && anrede(f), f);
    assert.match(stempel(f), /clip-path/);
  }
  assert.deepEqual([...ALLE].sort(), [...FIGUREN].sort(), 'der Schaukasten zeigt alle');
  assert.ok(SEITEN.every((s) => s.length <= 5));
});

test('Größe und Gewicht sind feste Reihen; nur die Smileys sind gleich groß', () => {
  assert.deepEqual(GROESSE, ['baer', 'dino', 'fuchs', 'hase', 'katze', 'eichhoernchen', 'igel', 'frosch', 'maus', ...SMILEYS]);
  assert.deepEqual(GEWICHT, ['baer', 'dino', 'fuchs', 'katze', 'hase', 'igel', 'eichhoernchen', 'frosch', 'maus',
    'koch', 'pirat', 'koenigin', 'zauberer', 'clown', 'sportlerin', 'schlafmuetze', 'smiley', 'taucherin', 'astronautin']);
  assert.deepEqual([...GEWICHT].sort(), [...WAHL].sort());
  const hoehen = GROESSE.slice(0, 10).map((t) => TIERE[t].hoehe);
  for (let i = 1; i < hoehen.length; i += 1) assert.ok(hoehen[i] < hoehen[i - 1] - 10, `${GROESSE[i]} ist klar kleiner`);
  assert.ok(SMILEYS.every((t) => TIERE[t].hoehe === TIERE.smiley.hoehe), 'alle Smileys gleich groß');
  assert.ok(!groesser('pirat', 'koch') && !groesser('koch', 'pirat') && groesser('maus', 'pirat'));
  assert.ok(schwerer('koch', 'astronautin') && !schwerer('astronautin', 'koch'));
  assert.ok(groesser('hase', 'katze') && schwerer('katze', 'hase'), 'der Hase ist größer, die Katze schwerer');
  assert.ok(groesser('baer', 'maus') && schwerer('baer', 'maus') && !groesser('maus', 'frosch'));
});

test('Im Bild stehen die Tiere in der Reihe ihrer Größe, in jeder Kulisse', () => {
  // Die Höhe im Bild: der Maßstab am Platz mal die Höhe der Zeichnung.
  const hoch = (stelle, t) => stelle.LAYOUT.gaeste[0].s * TIERE[t].hoehe / MASSSTAB[t];
  for (const baue of [(g) => teichstelle(g), (g) => bachstelle(g), (g) => kreuzungsstelle([], g)]) {
    const h = GROESSE.map((t) => hoch(baue(t), t));
    for (let i = 1; i < h.length; i += 1) assert.ok(i >= 10 ? Math.abs(h[i] - h[9]) < 1e-6 : h[i] < h[i - 1], GROESSE[i]);
  }
  // Wie hoch die Figur wirklich gezeichnet ist: Maßstab mal Zeichnung ergibt die Höhe aus dem Profil.
  for (const t of WAHL) {
    const oben = Math.min(...[...FIG[t]().matchAll(/c[y]="(-?[\d.]+)"[^>]*?\br[y]?="([\d.]+)"/g)].map((m) => Number(m[1]) - Number(m[2])));
    assert.ok(-oben * MASSSTAB[t] <= TIERE[t].hoehe + 12, `${t}: ${-oben * MASSSTAB[t]}`);
  }
  // Die Maus bleibt groß genug zum Antippen: gut ein Feld hoch am Teich.
  assert.ok(hoch(teichstelle('maus'), 'maus') >= 60 * 1.2);
  assert.ok(picknickstelle('baer').LAYOUT.gaeste[0].s <= 0.53, 'am Tisch ragt der Bär nicht aus dem Bild');
});

test('Die Besetzung: Hinter dem Spieler steht das gewählte Tier, in jeder Tabelle', () => {
  assert.equal(SPIELER, 'ich');
  assert.equal(L.SPIELER, SPIELER);
  for (const t of WAHL) {
    besetze(t);
    assert.equal(tier(SPIELER), t);
    assert.equal(tier('eule'), 'eule');
    assert.equal(FIG[SPIELER], FIG[t]);
    assert.equal(RUECKEN[SPIELER], RUECKEN[t]);
    assert.equal(stimmeVon(SPIELER), STIMMEN[t]);
    assert.equal(figurName(SPIELER), TIERE[t].name[0]);
    assert.equal(KOPF_H[SPIELER], KOPF_H[t]);
    assert.equal(kopfHoehe(SPIELER), kopfHoehe(t));
    assert.equal(teichstelle().LAYOUT.spieler.s, teichstelle(t).LAYOUT.gaeste[0].s);
    assert.deepEqual(andere(), WAHL.filter((x) => x !== t));
  }
  assert.ok(!Object.keys(FIG).includes(SPIELER) && !Object.keys(STIMMEN).includes(SPIELER), 'der Spieler zählt nicht als elfte Figur');
  assert.throws(() => besetze('eule'), /nicht zur Wahl/);
  assert.throws(() => besetze('einhorn'), /nicht zur Wahl/);
  const t = mitSpieler({ maus: 1, baer: 2 });
  besetze('maus');
  assert.equal(t[SPIELER], 1);
  besetze('dino');
});

test('Ein neuer Stand merkt sich das Tier; ohne Angabe ist es der Dino wie bisher', () => {
  assert.equal(L.leererStand('Mia').profil.figur, 'dino');
  assert.equal(L.leererStand('Mia', { tier: 'maus' }).profil.figur, 'maus');
  assert.throws(() => L.leererStand('Mia', { tier: 'eule' }), /nicht zur Wahl/);
});

// Ein Besuch am Teich oder am Bach mit einem Tier als Spieler und einem als Gast.
async function besuch(id, ich, gast, saat) {
  besetze(ich);
  const stand = L.leererStand('Mia', { alter: 5, tier: ich });
  nachAlter(inhalt, stand, 5);
  const z = zufallMit(saat + 7);
  const antwort = (m, a) => {
    if (m === 'karten' || m === 'tippe') return a[0][Math.floor(z() * a[0].length)];
    if (m === 'daumen') return z() < 0.5;
    if (m === 'ziehe') return { ding: a[0].at(-1), ziel: a[1][Math.floor(z() * a[1].length)], ort: null };
    return true;
  };
  const vorhaben = inhalt.vorhaben[id], b = attrappeQuer(Array.from({ length: 300 }, () => antwort));
  const schritte = vorhaben.schritte.map((s) => {
    const [f, p] = s.fragen[0].split('·'), fa = inhalt.faehigkeit[f];
    return { id: s.id, wer: 'kind', frage: s.fragen[0], key: L.schluessel(f, fa.zahlenraeume.length ? 5 : null), art: 'neu', perspektive: p };
  });
  const tag = { datum: '2026-12-02', gespielt: [], geuebt: {}, verlauf: [], gaeste: [gast] };
  const { rahmen, skript } = TEICH[id] ?? BACH[id];
  const r = await spieleVorhaben({ inhalt, stand, tag, vorhaben, rollen: { raum: 5, schritte }, lauf: { gaeste: tag.gaeste }, buehne: b, skript, streng: true, rahmen, jetzt: () => 1000, zufall: zufallMit(saat) });
  return { r, b };
}

test('Jedes Tier spielt Teich und Bach als Spieler durch, mit jedem möglichen Gast, auch dem Dino', async () => {
  let n = 0;
  for (const ich of WAHL) {
    for (const [i, gast] of gaesteNeubau(ich).entries()) {
      const id = ['T1', 'T2', 'W1'][(n += 1) % 3];
      const { r, b } = await besuch(id, ich, gast, 10 * n + i);
      assert.equal(r.ende, 'fertig', `${id}: ${ich} mit ${gast}`);
      const sprecher = new Set(b.gesprochen.map((g) => g.figur ?? g.wer));
      assert.ok(sprecher.has(SPIELER) && sprecher.has(gast), `${id}: ${[...sprecher]}`);
      assert.ok(!sprecher.has(ich) || ich === gast, 'der Spieler spricht als Spieler, nicht unter seinem Tiernamen');
    }
  }
  assert.ok(gaesteNeubau('maus').includes('dino') && n > 50);
  besetze('dino');
});

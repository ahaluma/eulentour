// Der Stoff der ersten Klasse (docs/faehigkeiten.md, Abschnitt E): Die Szenen laufen nur, wenn der Spieler den
// Schritt heute hat, jede Perspektive wird gefragt und gewertet, und die Stationen enden wie immer.
// Gespielt wird auf der Attrappe, ohne Bild.
import test from 'node:test';
import assert from 'node:assert/strict';
import { pruefeSatz } from '../js/skript/saetze.js';
import SAETZE from '../js/stationen/erstklasse-saetze.js';
import { folge, folgeMitFehler, plaetze, paarMengen, behauptung } from '../js/stationen/erstklasse.js';
import { besuch, zufallMit } from './erstklasse-hilfe.mjs';

test('Erste Klasse: Jeder Satz hält die Regeln; der Name steht nur in Fragen', () => {
  for (const [k, liste] of Object.entries(SAETZE)) for (const s of liste) {
    assert.deepEqual(pruefeSatz(s), [], `${k}: ${s}`);
    if (s.includes('{name}')) assert.match(s, /^\{name\}, .*\?$/u, k);
  }
});

test('Erste Klasse: Folgen, Plätze, Paare und Behauptungen', () => {
  for (let saat = 1; saat < 40; saat += 1) {
    const z = zufallMit(saat);
    const r = folge('rueck', z);
    assert.deepEqual([r.gesagt[1] - r.gesagt[0], r.weiter - r.gesagt[2]], [-1, -1]);
    assert.ok(r.weiter >= 11 && r.gesagt[0] <= 20);
    const w = folge('zwei', z);
    assert.ok(w.gesagt.every((n) => n % 2 === 0) && w.weiter === w.gesagt[2] + 2 && w.weiter <= 20);
    for (const art of ['rueck', 'zwei']) {
      const { richtig, falsch } = folgeMitFehler(art, z);
      assert.equal(falsch.length, richtig.length);
      assert.notDeepEqual(falsch, richtig);
      assert.ok(falsch.every((n) => n >= 10 && n <= 22));
    }
    const { n, allein } = paarMengen(z);
    assert.equal(n[allein] % 2, 1);
    assert.equal(n[1 - allein] % 2, 0);
    assert.ok(n.every((x) => x >= 3 && x <= 10));
    const m = behauptung(5, z, { min: 1, max: 9 });
    assert.ok(Math.abs(m - 5) <= 1);
  }
  // Paare stehen als Spalten zu zwei übereinander.
  const p = plaetze({ x: 100, y: 100, dx: 50, dy: 40 }, 5);
  assert.deepEqual(p.map((o) => o.x), [50, 50, 100, 100, 150]);
  assert.deepEqual(p.map((o) => o.y), [80, 120, 80, 120, 80]);
});

// Je Station und Schritt jede Perspektive: Die Frage kommt, wird gewertet, und der Besuch endet wie immer.
const FAELLE = {
  S1: { 'S1.falter': ['E7·Er', 'E7·Vo', 'E7·Pr'], 'S1.rollen': ['E8·Er', 'E8·Vo', 'E8·Pr'], 'S1.striche': ['E12·Er', 'E12·Vo', 'E12·Pr'] },
  S4: { 'S4.turm': ['E8·Er', 'E8·Vo', 'E8·Pr'], 'S4.kaefer': ['E9·Ma', 'E9·Vo', 'E9·Pr'] },
  S3: { 'S3.zehn': ['E2·Er', 'E2·Pr'], 'S3.reihe': ['E3·Er', 'E3·Vo', 'E3·An'], 'S3.rueckwaerts': ['E4·Ma', 'E4·Pr'] },
  T1: { 'T1.striche': ['E12·Er', 'E12·Vo', 'E12·Pr'], 'T1.falter': ['E7·Er', 'E7·Vo', 'E7·Pr'], 'T1.doppelt': ['E5·Er', 'E5·Vo', 'E5·Pr'], 'T1.paare': ['E6·Er', 'E6·Vo', 'E6·Pr'] },
  S2: { 'S2.doppelt': ['E5·Er', 'E5·Vo', 'E5·Pr'], 'S2.paare': ['E6·Er', 'E6·Vo', 'E6·Pr'], 'S2.bezahlen': ['E10·Er', 'E10·Vo', 'E10·Pr'], 'S2.glas': ['E13·Er', 'E13·Vo', 'E13·Pr'] },
  PK: { 'PK.zehner': ['E1·Er', 'E1·Pr'] },
  H2: { 'H2.geld': ['E10·Er', 'E10·Vo', 'E10·Pr'], 'H2.glas': ['E13·Er', 'E13·Vo', 'E13·Pr'] },
  H1: { 'H1.uhr': ['E11·Er', 'E11·Vo', 'E11·Pr'] },
  H3: { 'H3.uhr': ['E11·Er', 'E11·Vo', 'E11·Pr'], 'H3.zehner': ['E1·Er', 'E1·Vo', 'E1·Pr'], 'H3.zehn': ['E2·Er', 'E2·Vo', 'E2·Pr'] },
  T2: { 'T2.zahlen': ['E3·Er', 'E3·Vo', 'E3·An'], 'T2.zweier': ['E4·Ma', 'E4·Pr'], 'T2.kaefer': ['E9·Ma', 'E9·Vo', 'E9·Pr'] },
};

for (const [id, schritte] of Object.entries(FAELLE)) {
  for (const [schritt, fragen] of Object.entries(schritte)) {
    for (const fr of fragen) {
      test(`Erste Klasse: ${schritt} als ${fr}`, async () => {
        const [f, p] = fr.split('·');
        let gewertet = 0;
        // Zum Wippen und zum Essen zu Hause braucht es einen Gast.
        for (let saat = 1; saat <= 10; saat += 1) for (const gast of ['S4', 'H1'].includes(id) ? ['hase', 'baer'] : ['hase', null]) {
          const { r } = await besuch(id, { [schritt]: fr }, { saat, gast });
          assert.equal(r.ende, 'fertig');
          // Gewertet wird nur, solange die Vorstufen gemeistert sind; eine falsche Antwort davor kann das ändern.
          const e = r.ergebnisse.filter((x) => x.key === f);
          for (const x of e) assert.equal(x.perspektive, p);
          gewertet += e.length;
        }
        assert.ok(gewertet >= 3, `${id} ${fr}: nur ${gewertet} gewertet`);
      });
    }
  }
}

test('Erste Klasse: Ohne einen Schritt der ersten Klasse läuft keine ihrer Szenen', async () => {
  const { txt } = await besuch('S3', {}, { saat: 3 });
  assert.ok(!txt.some((s) => /zwanzig|Blatt ist darauf/.test(s)), txt.join(' | '));
});

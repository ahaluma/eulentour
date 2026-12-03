// Vier Sprachgruppen nach dem Alter (js/sprachgruppe.js, docs/sprachgruppen.md): unter 4, 4, 5, ab 6.
// Die Bitten an das Kind sind in allen Gruppen gleich, nur das Gespräch drumherum ändert sich.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import * as L from '../js/lernstand.js';
import { sprachgruppe, gruppeVon, REGELN } from '../js/sprachgruppe.js';
import { waehleSatz, satz, fassung, istBitte, gruppiere, teilsaetze, woerter, pruefeSatz } from '../js/skript/saetze.js';
import { Sprecher } from '../js/quer/sprechen.js';
import { stimmeVon } from '../js/stimmen.js';
import baumhaus from '../js/stationen/baumhaus/saetze.js';
import bach from '../js/stationen/bach/saetze.js';
import kreuzung from '../js/stationen/kreuzung/saetze.js';
import picknick from '../js/stationen/picknick/saetze.js';
import spielplatz from '../js/stationen/spielplatz/saetze.js';
import teich from '../js/stationen/teich/saetze.js';
import zuhause from '../js/stationen/zuhause/saetze.js';

const ORTE = { baumhaus, bach, kreuzung, picknick, spielplatz, teich, zuhause };
const NEBENSATZ = /(^|,\s*)(weil|dass|wenn|ob|damit|während|bevor|nachdem|obwohl|sobald|falls)(?![\p{L}])|,\s*(der|die|das|den|dem|wie|wo|was)\s/iu;

// Die Bitten des Picknicks stehen ohne Fragezeichen in den Skripten (bitte: 'P2a.zaehl'). Auch sie bleiben gleich.
const BITTEN = [...new Set(readdirSync('js/stationen/picknick').filter((f) => f.endsWith('.js'))
  .flatMap((f) => readFileSync(`js/stationen/picknick/${f}`, 'utf8').split('\n').filter((z) => z.includes('bitte')))
  .flatMap((z) => [...z.matchAll(/['`](P\d\w*\.[\w.]+?)(?:\$\{|['`])/g)].map((m) => m[1])))];
const istPicknickBitte = (k) => BITTEN.some((b) => k === b || k.startsWith(`${b}.`));

function maengel(text, gruppe) {
  const r = REGELN[gruppe], teile = teilsaetze(text), m = pruefeSatz(text).filter((x) => !/^mehr als/.test(x));
  if (teile.length > r.saetze) m.push(`${teile.length} Sätze`);
  if (teile.length > 1 && woerter(text) > r.kurz) m.push(`${woerter(text)} Wörter in ${teile.length} Sätzen`);
  if (teile.some((t) => woerter(t) > r.woerter)) m.push(`über ${r.woerter} Wörter`);
  if (!r.nebensatz && NEBENSATZ.test(text)) m.push('Nebensatz');
  return m;
}

test('Die Gruppe kommt nur aus dem Alter', () => {
  assert.deepEqual([2, 3, 3.9, 4, 5, 5.9, 6, 7].map(sprachgruppe), ['klein', 'klein', 'klein', 'mittel', 'gross', 'gross', 'schule', 'schule']);
  assert.equal(sprachgruppe(null), 'mittel');
  assert.equal(gruppeVon(L.leererStand('Mia', { alter: 3 })), 'klein');
  assert.equal(gruppeVon(L.leererStand('Mia')), 'mittel');
});

test('Jede Fassung hält die Regeln ihrer Gruppe', () => {
  const fehler = [];
  for (const [ort, saetze] of Object.entries(ORTE)) {
    for (const [k, l] of Object.entries(saetze)) {
      for (const gruppe of ['klein', 'gross', 'schule']) {
        const f = fassung(l, gruppe);
        if (f === l) continue;
        for (const s of f) { const m = maengel(s, gruppe); if (m.length) fehler.push(`${ort} ${gruppe} ${k}: „${s}“ – ${m.join(', ')}`); }
      }
    }
  }
  assert.deepEqual(fehler, []);
});

test('Jeder Satz mit Fassung für 5-Jährige hat auch eine eigene für 6-Jährige', () => {
  const fehlt = [];
  for (const [ort, saetze] of Object.entries(ORTE)) {
    for (const [k, l] of Object.entries(saetze)) {
      const g = fassung(l, 'gross');
      if (g === l) continue;
      const s = fassung(l, 'schule');
      if (s === g || JSON.stringify(s) === JSON.stringify(g)) fehlt.push(`${ort} ${k}`);
    }
  }
  assert.deepEqual(fehlt, []);
});

test('Für Kinder unter 4 hält jeder Satz außer den Bitten die Regeln der kleinen Gruppe', () => {
  const fehler = [];
  for (const [ort, saetze] of Object.entries(ORTE)) {
    for (const [k, l] of Object.entries(saetze)) {
      if (l.some(istBitte) || istPicknickBitte(k)) continue;
      for (const s of fassung(l, 'klein')) { const m = maengel(s, 'klein'); if (m.length) fehler.push(`${ort} ${k}: „${s}“ – ${m.join(', ')}`); }
    }
  }
  assert.deepEqual(fehler, []);
});

test('Bitten bleiben in allen Gruppen wörtlich gleich', () => {
  assert.ok(BITTEN.length > 20, 'Die Bitten des Picknicks wurden gefunden');
  for (const [ort, saetze] of Object.entries(ORTE)) {
    for (const [k, l] of Object.entries(saetze)) {
      if (!l.some(istBitte) && !istPicknickBitte(k)) continue;
      for (const gruppe of ['klein', 'gross', 'schule']) assert.equal(fassung(l, gruppe), l, `${ort} ${k} hat eine Fassung ${gruppe}`);
    }
  }
  assert.throws(() => gruppiere({ 'x.frage': ['Wie viele sind es?'] }, { klein: { 'x.frage': ['Wie viele?'] } }), /Bitte/);
  assert.throws(() => gruppiere({ 'x.da': ['{N} sind da.'] }, { klein: { 'x.da': ['{Gast} ist da.'] } }), /Platzhalter/);
});

test('Die Satzwahl nimmt die Fassung der Gruppe, mit Anrede immer die gemeinsame', () => {
  const saetze = gruppiere({ 'p.da': ['Da liegt noch etwas unter dem Nest.'] }, { klein: { 'p.da': ['Da liegt was.'] }, gross: { 'p.da': ['Unter dem Nest liegt noch etwas, schau genau hin.'] } });
  const nimm = (alter, werte) => satz('p.da', L.leererStand('Mia', { alter }), () => 0, saetze, werte);
  assert.equal(nimm(3), 'Da liegt was.');
  assert.equal(nimm(4), 'Da liegt noch etwas unter dem Nest.');
  assert.equal(nimm(5), 'Unter dem Nest liegt noch etwas, schau genau hin.');
  // Ab 6 ohne eigene Fassung: die von „gross“.
  assert.equal(nimm(6), 'Unter dem Nest liegt noch etwas, schau genau hin.');
  assert.equal(nimm(3, { anrede: 'Mia' }), 'Mia, da liegt noch etwas unter dem Nest.');
  assert.equal(waehleSatz('r.voll', L.leererStand('Mia', { alter: 3 }), () => 0, baumhaus), fassung(baumhaus['r.voll'], 'klein')[0]);
});

test('Die kleine Gruppe hört alle Stimmen langsamer, die große etwas schneller', async () => {
  const tempo = async (gruppe) => {
    const s = new Sprecher({ stumm: true, tempo: 0.001 });
    s.gruppe = gruppe;
    await s.sprich('eule', 'Hallo.');
    return s.protokoll[0].rate;
  };
  const eule = stimmeVon('eule').rate;
  assert.equal(await tempo('mittel'), eule);
  assert.ok(await tempo('klein') < eule);
  assert.ok(await tempo('gross') > eule);
  assert.ok(await tempo('schule') > await tempo('gross'));
});

// Ganze Tage für ein Kind unter 4 und eines ab 6: Der Tag läuft durch, kein Platzhalter bleibt offen, und die
// Fassungen der Gruppe kommen wirklich an.
const zufallMit = (saat) => { let a = saat >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
function tageskind(ziel, saat) {
  const z = zufallMit(saat + 77);
  return (m, a) => {
    if (m === 'tippe' && String(a[0][0]).startsWith('schild:')) return a[0].includes(`schild:${ziel}`) ? `schild:${ziel}` : a[0][0];
    if (m === 'karten') return a[0][Math.floor(z() * a[0].length)];
    if (m === 'daumen') return z() < 0.5;
    if (m === 'tippe') return a[0][Math.floor(z() * a[0].length)];
    if (m === 'ziehe') return { ding: a[0].at(-1), ziel: a[1][Math.floor(z() * a[1].length)], ort: null };
    return true;
  };
}

test('Ganze Tage mit 3, 5 und 6 Jahren laufen durch und sprechen die Fassung ihrer Gruppe', async () => {
  const { inhalt } = await import('../inhalt/index.js');
  const { nachAlter } = await import('../js/einstufung.js');
  const { spieleTagQuer } = await import('../js/quer/tageslauf.js');
  const { attrappeQuer } = await import('./hilfen.mjs');
  const alle = (gruppe) => new Set(Object.values(ORTE).flatMap((s) => Object.values(s).flatMap((l) => (fassung(l, gruppe) === l ? [] : fassung(l, gruppe)))));
  const eigen = { klein: alle('klein'), gross: alle('gross'), schule: alle('schule') };
  const gehoert = { klein: 0, gross: 0, schule: 0 };
  for (const [alter, gruppe] of [[3, 'klein'], [5, 'gross'], [6, 'schule']]) {
    for (const [i, ziel] of ['picknick', 'teich', 'spielplatz', 'zuhause', 'bach'].entries()) {
      const saat = 21 + i, stand = L.leererStand('Mia', { alter });
      nachAlter(inhalt, stand, alter);
      const b = attrappeQuer(Array.from({ length: 1200 }, () => tageskind(ziel, saat)));
      let t = Date.parse('2026-12-02T08:00:00Z');
      await spieleTagQuer({ inhalt, stand, buehne: b, minuten: 10, jetzt: () => (t += 500), zufall: zufallMit(saat) });
      assert.ok(stand.tag.beendet, `${gruppe} ${ziel}`);
      for (const g of b.gesprochen) {
        assert.ok(!/[{}]|undefined/.test(g.text), `${gruppe} ${ziel}: ${g.text}`);
        // Fülle die Platzhalter weg und vergleiche mit den Fassungen der Gruppe.
        if ([...eigen[gruppe]].some((f) => new RegExp(`^${f.replace(/\{[^{}|]*\|[^{}|]*\}/gu, '{x}').replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\\?\{\p{L}+\\?\}/gu, '.+')}$`, 'u').test(g.text))) gehoert[gruppe] += 1;
      }
    }
  }
  assert.ok(gehoert.klein >= 10 && gehoert.gross >= 10 && gehoert.schule >= 10, JSON.stringify(gehoert));
});

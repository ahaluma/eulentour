// Auswahl in der Welt (docs/spielwelt.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../js/lernstand.js';
import * as T from '../js/tageszustand.js';
import * as W from '../js/weltwahl.js';
import { nachAlter } from '../js/einstufung.js';
import { inhalt as echt } from '../inhalt/index.js';
import { kleineWelt } from './hilfen.mjs';

const inhalt = kleineWelt();
const zufallAus = (start) => { let x = start; return () => ((x = (x * 16807) % 2147483647) / 2147483647); };
const neu = (alter = 4) => L.neuerStand({ figur: 'dino', alter });
const MORGEN = new Date(2026, 11, 1, 9).getTime();
const ctxVon = (tag, zufall, mehr = {}) => ({ sitzung: tag.datum, jetzt: MORGEN, zufall, ...mehr });
const kind = (r) => r.schritte.filter((s) => s.wer === 'kind');
// Gemeistert, ohne dass eine Wiederholung fällig wird.
const meistere = (s, key) => L.nimmAn(s, key, Infinity);

// Ein Stand mit zufälligen Antworten, damit die Regeln in vielen Lagen gelten.
function zufallsStand(inhaltX, z, alter = 4) {
  const s = neu(alter);
  if (inhaltX === echt) nachAlter(echt, s, alter);
  for (const key of L.alleSchluessel(inhaltX)) {
    const w = z();
    if (w < 0.25) meistere(s, key);
    else if (w < 0.5) {
      const f = inhaltX.faehigkeit[L.teile(key).id];
      for (const p of f.perspektiven) if (z() < 0.5) L.werte(inhaltX, s, { key, perspektive: p, richtig: z() < 0.7, sitzung: 's1', jetzt: 0, gewand: 'alt' });
    }
  }
  return s;
}

test('Das Kind bekommt ein bis drei gewertete Schritte, nie zwei derselben Fähigkeit, alle im selben Raum', () => {
  for (const welt of [inhalt, echt]) {
    for (let i = 1; i < 120; i += 1) {
      const z = zufallAus(i);
      const s = zufallsStand(welt, z, 3 + (i % 4));
      const tag = T.heute(s, MORGEN, z);
      for (const v of welt.welt.vorhaben) {
        const r = W.rollen(welt, s, tag, v, ctxVon(tag, z));
        const gewertet = kind(r).filter((x) => x.art !== 'frei');
        assert.ok(gewertet.length <= 3, v.id);
        assert.ok(kind(r).length <= 3, v.id);
        assert.equal(new Set(gewertet.map((x) => L.teile(x.key).id)).size, gewertet.length, `${v.id}: zwei Schritte derselben Fähigkeit`);
        for (const x of gewertet) {
          const raum = L.teile(x.key).raum;
          if (raum != null) assert.equal(raum, r.raum, `${v.id}: ${x.key} nicht im Raum ${r.raum}`);
        }
        assert.ok(r.schritte.length <= W.MAX_SCHRITTE, `${v.id}: ${r.schritte.length} Schritte`);
        assert.ok(!r.schritte.some((x) => v.schritte.find((y) => y.id === x.id).nurFolge), 'keine Folgefrage von selbst');
        for (const nid of v.schritte.filter((y) => y.noetig).map((y) => y.id)) {
          if (!v.schritte.some((y) => y.teil)) assert.ok(r.schritte.some((x) => x.id === nid), `${v.id}: ${nid} ist nötig`);
        }
      }
    }
  }
});

test('Unerreichbares macht die Eule; ohne Kandidaten gibt es einen freien Schritt', () => {
  const s = neu();
  const tag = T.heute(s, MORGEN, zufallAus(3));
  // B und D sind gesperrt, weil A und C nicht gemeistert sind: In E2 macht alles die Eule.
  const e2 = W.rollen(inhalt, s, tag, inhalt.vorhaben.E2, ctxVon(tag, zufallAus(3)));
  assert.deepEqual(kind(e2), []);
  assert.equal(e2.schritte.length, 2);
  assert.equal(e2.wert, 0);
  // A und C gemeistert: In E1 gibt es nichts Neues, das Kind bekommt einen freien Schritt.
  meistere(s, 'A');
  meistere(s, 'C@3');
  meistere(s, 'C@5');
  const e1 = W.rollen(inhalt, s, tag, inhalt.vorhaben.E1, ctxVon(tag, zufallAus(3)));
  assert.equal(kind(e1).length, 1);
  assert.equal(kind(e1)[0].art, 'frei');
  assert.equal(e1.wert, 0);
});

test('Eine heute in Gewand E1 gewertete Fähigkeit macht in N2 die Eule', () => {
  const s = neu();
  const tag = T.heute(s, MORGEN, zufallAus(3));
  const vorher = W.rollen(inhalt, s, tag, inhalt.vorhaben.N2, ctxVon(tag, zufallAus(3)));
  assert.ok(kind(vorher).some((x) => x.key === 'A'));
  T.merkeVorhaben(tag, inhalt.vorhaben.E1, [{ schritt: 'E1.a', key: 'A', perspektive: 'Ma', r: 1 }]);
  const nachher = W.rollen(inhalt, s, tag, inhalt.vorhaben.N2, ctxVon(tag, zufallAus(3)));
  // Gewertet wird A heute nicht mehr; ohne andere Kandidaten darf das Kind den Schritt frei mitmachen.
  assert.ok(!kind(nachher).some((x) => x.key === 'A' && x.art !== 'frei'));
  const n2a = nachher.schritte.find((x) => x.id === 'N2.a');
  assert.ok(n2a.wer === 'eule' || n2a.art === 'frei');
});

test('Ganze Zwillinge sind am selben Tag gesperrt, am nächsten wieder frei', () => {
  const s = neu();
  const tag = T.heute(s, MORGEN, zufallAus(3));
  T.merkeVorhaben(tag, inhalt.vorhaben.E1, []);
  for (let i = 1; i < 50; i += 1) {
    assert.notEqual(W.waehleVorhaben(inhalt, s, tag, 'zwei', ctxVon(tag, zufallAus(i)))?.vorhaben.id, 'N1');
  }
  const morgen = T.heute(s, MORGEN + L.TAG, zufallAus(4));
  s.welt.zuletzt = {};
  const ids = new Set();
  for (let i = 1; i < 50; i += 1) ids.add(W.waehleVorhaben(inhalt, s, morgen, 'zwei', ctxVon(morgen, zufallAus(i))).vorhaben.id);
  assert.ok(ids.has('N1'));
});

test('Das zweite Gewand wird bevorzugt, wenn das erste gelungen ist', () => {
  const s = neu();
  L.werte(inhalt, s, { key: 'A', perspektive: 'Ma', richtig: true, sitzung: '2026-11-30', jetzt: 0, gewand: 'E1' });
  const tag = T.heute(s, MORGEN, zufallAus(3));
  const imErsten = W.rollen(inhalt, s, tag, inhalt.vorhaben.E1, ctxVon(tag, zufallAus(3))).schritte.find((x) => x.key === 'A');
  const imZweiten = W.rollen(inhalt, s, tag, inhalt.vorhaben.N2, ctxVon(tag, zufallAus(3))).schritte.find((x) => x.key === 'A');
  assert.equal(imErsten.wert, 2);
  assert.equal(imZweiten.wert, 4);
  // Bei gleichem Rang gewinnt der Kandidat, der in diesem Gewand noch nicht gelang.
  const welt = kleineWelt((w) => {
    // Ein Schritt mit zwei Varianten: Das Kind bekommt genau eine davon.
    w.vorhaben.find((v) => v.id === 'N2').schritte = [
      { id: 'N2.b', was: '', fragen: ['C·Ma', 'A·Ma'], baustein: 'verteilen' },
      { id: 'N2.a', was: '', fragen: ['B·Ma'], baustein: 'verteilen' },
    ];
    w.vorhaben.find((v) => v.id === 'N2').raeume = [3];
  });
  const s2 = neu();
  L.werte(welt, s2, { key: 'C@3', perspektive: 'Ma', richtig: true, sitzung: '2026-11-30', jetzt: 0, gewand: 'N2' });
  const tag2 = T.heute(s2, MORGEN, zufallAus(3));
  for (let i = 1; i < 30; i += 1) {
    const r = W.rollen(welt, s2, tag2, welt.vorhaben.N2, ctxVon(tag2, zufallAus(i)));
    assert.equal(r.schritte.find((x) => x.id === 'N2.b').key, 'A', 'A ist in N2 noch nicht gelungen, C schon');
  }
});

test('Beim Prüfen vertut sich die Eule etwa in der Hälfte der Fälle', () => {
  const welt = kleineWelt((w) => { w.vorhaben.find((v) => v.id === 'N1').schritte[0].fragen = ['A·Pr']; });
  const s = neu();
  // Ma, Er und Vo sicher, damit nur noch Prüfen offen ist.
  for (const p of ['Ma', 'Er', 'Vo']) for (const sz of ['s1', 's1', 's1', 's2']) L.werte(welt, s, { key: 'A', perspektive: p, richtig: true, sitzung: sz, jetzt: 0 });
  // A ist jetzt gemeistert (drei sicher, darunter Vo); für den Test nehmen wir es wieder als offen.
  s.stand.A.gemeistert = false;
  const tag = T.heute(s, MORGEN, zufallAus(3));
  let fehler = 0;
  for (let i = 1; i <= 200; i += 1) {
    const r = W.rollen(welt, s, tag, welt.vorhaben.N1, ctxVon(tag, zufallAus(i)));
    const pr = r.schritte.find((x) => x.frage === 'A·Pr' && x.wer === 'kind');
    assert.ok(pr);
    if (pr.fehlerDerEule) fehler += 1;
  }
  assert.ok(fehler > 70 && fehler < 130, `${fehler} von 200`);
});

test('Abwechslung (D16): derselbe Platz spielt beim nächsten Besuch ein anderes Vorhaben, auch an einem anderen Tag', () => {
  for (let i = 1; i < 30; i += 1) {
    const z = zufallAus(i);
    const s = neu();
    let tag = T.heute(s, MORGEN, z);
    let letztes = null;
    for (let besuch = 0; besuch < 8; besuch += 1) {
      if (besuch % 2) tag = T.heute(s, MORGEN + (besuch + 1) * L.TAG, z);
      const w = W.waehleVorhaben(inhalt, s, tag, 'eins', ctxVon(tag, z));
      assert.notEqual(w.vorhaben.id, letztes, `Besuch ${besuch}`);
      letztes = w.vorhaben.id;
      T.merkeLauf(s.welt, w.vorhaben, 'eins', w.lauf);
      T.merkeVorhaben(tag, w.vorhaben, []);
    }
  }
});

test('Abwechslung (D16): zwei Läufe desselben Vorhabens unterscheiden sich in mindestens zwei Dingen', () => {
  for (const welt of [inhalt, echt]) {
    for (let i = 1; i < 40; i += 1) {
      const z = zufallAus(i);
      const s = zufallsStand(welt, z);
      for (const v of welt.welt.vorhaben) {
        const platz = v.platz ?? 'eins';
        const imPlatz = welt.platz[platz] ? platz : Object.keys(welt.platz).find((p) => welt.platz[p].art === 'ort');
        let tag = T.heute(s, MORGEN, z);
        const nurDieses = { ...ctxVon(tag, z), gebaut: new Set([v.id]) };
        const erst = W.waehleVorhaben(welt, s, tag, imPlatz, nurDieses);
        if (!erst) continue;
        T.merkeLauf(s.welt, erst.vorhaben, imPlatz, erst.lauf);
        tag = T.heute(s, MORGEN + (i + 1) * L.TAG, z);
        const dann = W.waehleVorhaben(welt, s, tag, imPlatz, { ...nurDieses, sitzung: tag.datum });
        if (!dann) continue;
        assert.equal(dann.vorhaben.id, v.id, 'ist es das einzige, darf es wiederkommen');
        assert.ok(W.unterschiede(dann.lauf, erst.lauf) >= 2, `${v.id}: ${JSON.stringify(erst.lauf)} → ${JSON.stringify(dann.lauf)}`);
        assert.notEqual(dann.lauf.anlass, erst.lauf.anlass);
      }
    }
  }
});

test('Der Lauf hat Gäste, die zum Raum passen', () => {
  for (let i = 1; i < 100; i += 1) {
    const z = zufallAus(i);
    const s = zufallsStand(echt, z, 3 + (i % 4));
    const tag = T.heute(s, MORGEN, z, [3, 5, 10][i % 3]);
    for (const platz of ['picknick', 'teich', 'spielplatz', 'zuhause']) {
      const w = W.waehleVorhaben(echt, s, tag, platz, ctxVon(tag, z));
      if (!w) continue;
      const [min, max] = w.vorhaben.gaeste;
      assert.ok(w.lauf.gaeste.length >= min && w.lauf.gaeste.length <= max, w.vorhaben.id);
      assert.ok(w.lauf.gaeste.length <= T.hoechstensGaeste(w.rollen.raum));
      assert.ok(!w.lauf.gaeste.includes('dino'));
    }
  }
});

test('waehleWeg wählt nie den aktuellen Platz und nie einen ungebauten', () => {
  const gebaut = new Set(['P1', 'P2a', 'P2b', 'P2c', 'P2d', 'T1', 'T2', 'U1']);
  for (let i = 1; i < 60; i += 1) {
    const z = zufallAus(i);
    const s = zufallsStand(echt, z);
    const tag = T.heute(s, MORGEN, z);
    T.merkeWeg(tag, s.welt, 'picknick', 'kind');
    const w = W.waehleWeg(echt, s, tag, ctxVon(tag, z, { gebaut }));
    assert.equal(w.ziel, 'teich');
    const alle = W.waehleWeg(echt, s, tag, ctxVon(tag, z));
    assert.notEqual(alle.ziel, 'picknick');
    assert.ok(alle.satz.endsWith(W.NAECHSTES_MAL));
  }
  const s = neu();
  const tag = T.heute(s, MORGEN, zufallAus(1));
  T.merkeWeg(tag, s.welt, 'picknick', 'kind');
  assert.deepEqual(W.kindWege(echt, s, tag, { gebaut }), [
    { platz: 'zuhause', gebaut: false }, { platz: 'spielplatz', gebaut: false }, { platz: 'teich', gebaut: true },
  ]);
});

test('waehleWeg findet die Fähigkeit, die an den Lieblingsorten des Kindes nicht liegt', () => {
  // A liegt nur noch an zwei, C nur noch an eins.
  const welt = kleineWelt((w) => {
    w.vorhaben = w.vorhaben.filter((v) => v.id !== 'U');
    w.vorhaben.find((v) => v.id === 'E1').schritte[0].fragen = ['C·Pr'];
    w.vorhaben.find((v) => v.id === 'N1').schritte[1].fragen = ['A·Er'];
  });
  const s = neu();
  const tag = T.heute(s, MORGEN, zufallAus(1));
  const ohne = W.waehleWeg(welt, s, tag, ctxVon(tag, zufallAus(1)));
  s.welt.kindWahlen = Array(10).fill('eins');
  const mit = W.waehleWeg(welt, s, tag, ctxVon(tag, zufallAus(1)));
  assert.equal(mit.ziel, 'zwei');
  assert.equal(mit.werte.zwei, ohne.werte.zwei + 2);
  assert.equal(mit.werte.eins, ohne.werte.eins);
});

test('Jede dritte Wahl der Eule hat zwei Wege zur Auswahl (D9)', () => {
  const s = neu();
  const tag = T.heute(s, MORGEN, zufallAus(1));
  const zweite = [0, 1, 2, 3, 4, 5].map((n) => {
    tag.eulenwahlen = n;
    return W.waehleWeg(inhalt, s, tag, ctxVon(tag, zufallAus(1))).zweites;
  });
  assert.deepEqual(zweite.map(Boolean), [false, false, true, false, false, true]);
  tag.eulenwahlen = 2;
  const w = W.waehleWeg(inhalt, s, tag, ctxVon(tag, zufallAus(1)));
  assert.notEqual(w.zweites, w.ziel);
});

test('Das Zuhause wählt die Eule nur, wenn es allein den höchsten Wert hat', () => {
  for (let i = 1; i < 80; i += 1) {
    const z = zufallAus(i);
    const s = zufallsStand(echt, z, 3 + (i % 4));
    const tag = T.heute(s, MORGEN, z);
    T.merkeWeg(tag, s.welt, ['picknick', 'teich', 'spielplatz'][i % 3], 'kind');
    const w = W.waehleWeg(echt, s, tag, ctxVon(tag, z));
    if (w.ziel !== 'zuhause') continue;
    for (const [p, wert] of Object.entries(w.werte)) if (p !== 'zuhause') assert.ok(w.werte.zuhause > wert, `${p}: ${wert}`);
  }
});

test('Die Brücke ist nicht kaputt, wenn heute schon Schmuck fürs Fest lief (D15)', () => {
  const s = neu();
  nachAlter(echt, s, 4);
  const tag = T.heute(s, MORGEN, zufallAus(1));
  const vorher = W.brueckeKaputt(echt, s, tag, ctxVon(tag, zufallAus(1)));
  assert.equal(typeof vorher, 'boolean');
  T.merkeVorhaben(tag, echt.vorhaben.P5, []);
  assert.equal(W.brueckeKaputt(echt, s, tag, ctxVon(tag, zufallAus(1))), false);
  assert.equal(W.brueckeKaputt(echt, s, T.heute(s, MORGEN + L.TAG, zufallAus(2)), { ...ctxVon(tag, zufallAus(1)), gebaut: new Set(['P1']) }), false, 'ohne gebaute Brücke');
});

test('Ein Vorhaben als Ort: Folgefragen fehlen', () => {
  const ort = W.alsOrt(echt.vorhaben.P1);
  assert.ok(!ort.handlungen.some((h) => h.id === 'P1.fehlen'));
  assert.equal(ort.handlungen.length, 5);
});

test('Alles sicher, aber nur in einem Gewand: ein anderes Vorhaben bietet den Lernschritt wieder an (Paket 0d)', () => {
  const s = neu();
  const gebaut = new Set(['E1', 'E2', 'N1', 'N2', 'U']);
  for (const p of ['Ma', 'Er', 'Vo', 'Pr', 'An']) {
    for (const t of ['2026-11-26', '2026-11-27', '2026-11-28', '2026-11-29']) L.werte(inhalt, s, { key: 'A', perspektive: p, richtig: true, sitzung: t, jetzt: 0, gewand: 'E1', gebaut });
  }
  assert.equal(L.istGemeistert(s, 'A'), false, 'nur in E1 gelungen');
  const tag = T.heute(s, MORGEN, zufallAus(3));
  const imGleichen = W.rollen(inhalt, s, tag, inhalt.vorhaben.E1, ctxVon(tag, zufallAus(3), { gebaut }));
  assert.ok(!kind(imGleichen).some((x) => x.key === 'A' && x.art !== 'frei'), 'in E1 nicht noch einmal');
  const imAnderen = W.rollen(inhalt, s, tag, inhalt.vorhaben.N1, ctxVon(tag, zufallAus(3), { gebaut }));
  const a = kind(imAnderen).find((x) => x.key === 'A');
  assert.equal(a?.art, 'neu');
  assert.equal(a.wert, 4, 'zweites Gewand');
});

test('Ein Lernschritt, der lange wartet, kommt vor kleineren Stufen und zählt mehr (Paket 0d)', () => {
  const s = neu();
  meistere(s, 'A');
  meistere(s, 'C@3');
  const tag = T.heute(s, MORGEN, zufallAus(3));
  const vorher = W.rollen(inhalt, s, tag, inhalt.vorhaben.E2, ctxVon(tag, zufallAus(3)));
  assert.equal(kind(vorher)[0].key, 'B', 'ohne Warten zuerst die kleinere Stufe');
  s.welt.wartet = { 'D@3': W.WARTEN };
  const nachher = W.rollen(inhalt, s, tag, inhalt.vorhaben.E2, ctxVon(tag, zufallAus(3)));
  const d = kind(nachher).find((x) => x.key === 'D@3');
  assert.ok(d, 'D@3 ist dabei');
  assert.equal(nachher.raum, 3);
  assert.equal(d.wert, 2 + 5);
  s.welt.wartet = { 'D@3': W.WARTEN - 1 };
  assert.equal(kind(W.rollen(inhalt, s, tag, inhalt.vorhaben.E2, ctxVon(tag, zufallAus(3))))[0].key, 'B');
});

test('Ein Vorhaben, das einen Zwilling mit lange Wartendem sperrt, kommt nur, wenn nichts anderes geht (Paket 0d)', () => {
  // D@3 liegt (von selbst) nur in E2 und N1. E2 lief heute schon; E1 würde N1 sperren.
  const s = neu();
  meistere(s, 'C@3');
  const tag = T.heute(s, MORGEN, zufallAus(3));
  T.merkeVorhaben(tag, inhalt.vorhaben.E2, []);
  const gewaehlt = (i) => W.waehleVorhaben(inhalt, s, tag, 'eins', ctxVon(tag, zufallAus(i)))?.vorhaben.id;
  const ohne = new Set(Array.from({ length: 40 }, (_, i) => gewaehlt(i + 1)));
  assert.ok(ohne.has('E1'), 'ohne Warten kommt E1 vor');
  s.welt.wartet = { 'D@3': W.WARTEN };
  for (let i = 1; i <= 40; i += 1) assert.notEqual(gewaehlt(i), 'E1');
  // Ist E1 das einzige Vorhaben, läuft es trotzdem.
  const nurE1 = { sitzung: tag.datum, jetzt: MORGEN, zufall: zufallAus(1), gebaut: new Set(['E1', 'N1']) };
  assert.equal(W.waehleVorhaben(inhalt, s, tag, 'eins', nurE1)?.vorhaben.id, 'E1');
});

test('Ist die Brücke kaputt, kann die Eule zum Bach führen (Paket 0d)', () => {
  for (let i = 1; i < 20; i += 1) {
    const s = neu(5);
    nachAlter(echt, s, 5);
    const tag = T.heute(s, MORGEN, zufallAus(i));
    const ctx = ctxVon(tag, zufallAus(i));
    if (!W.brueckeKaputt(echt, s, tag, ctx)) continue;
    assert.equal(typeof W.waehleWeg(echt, s, tag, ctx).werte.bach, 'number');
    T.merkeVorhaben(tag, echt.vorhaben.P5, []);
    assert.equal(W.waehleWeg(echt, s, tag, ctx).werte.bach, undefined, 'nach Schmuck fürs Fest ist die Brücke heil');
    return;
  }
  assert.fail('in keinem Stand war die Brücke kaputt');
});

test('Steuerung: Vormachen nach dem Wissensstand, freie Schritte mit Gekonntem prüfen nach (Review der Steuerung)', async () => {
  const { modell } = await import('../inhalt/modell/index.js');
  const { merkeWissen } = await import('../js/steuerung.js');
  const tag = { datum: '2026-12-04', gespielt: [], besucht: [], geuebt: {}, gaeste: ['a', 'b', 'c'], verlauf: [] };
  // Vormachen, solange das Kind zur Fähigkeit keine Antwort hat; danach nicht mehr, egal was der alte Lernstand sagt.
  const s = neu(3);
  const ziel = kind(W.rollen(echt, s, tag, echt.vorhaben.PK, { zufall: () => 0.3 })).find((x) => x.grund === 'ziel');
  assert.ok(ziel, 'ein Ziel im Picknick');
  assert.equal(ziel.vormachen, true);
  s.wissen = merkeWissen(modell, {}, ziel.modellFrage, false, tag.datum);
  const danach = kind(W.rollen(echt, s, tag, echt.vorhaben.PK, { zufall: () => 0.3 })).find((x) => x.modellFrage === ziel.modellFrage);
  if (danach) assert.equal(danach.vormachen, false);
  // Ein Sechsjähriger hat im Baumhaus (B1) kein Ziel: Der freie Schritt mit Gekonntem prüft nach.
  const frei = kind(W.rollen(echt, neu(6), tag, echt.vorhaben.B1, { zufall: () => 0.3 }));
  assert.equal(frei.length, 1);
  assert.equal(frei[0].art, 'frei');
  assert.equal(frei[0].nachpruefen, true);
  assert.equal(frei[0].wert, 0, 'zählt nicht für die Wahl');
});

// Die Hilfen der Schule (docs/schule.md#hilfen): Hilfe 1, Hilfe 2 und Lösung für jede Rechenart, gezielte Sätze
// bei typischen Fehlern, Punkte nach Versuchen und die Bilder dazu.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TYP_IDS, NIVEAUS, baueSeite } from '../js/schule/aufgaben.js';
import { HILFEN, hilfeNach, pruefe, punkteFuer, werteVersuche, spruenge, stellenSummen } from '../js/schule/hilfen.js';
import { hilfeBild } from '../js/schule/hilfbilder.js';
import { neueSchule, verbucheSeite, typStand } from '../js/schule/noten.js';
import { VERBOTENE_LAUTE } from '../js/sprache.js';

const zufallMit = (saat) => { let a = saat >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// Alle Teile aus vielen Seiten aller Typen und Niveaus.
function alleTeile(runden = 60) {
  const z = zufallMit(11), l = [];
  for (let k = 0; k < runden; k++) for (const t of TYP_IDS) for (const n of NIVEAUS) for (const a of baueSeite(t, n, z, 1).aufgaben) for (const teil of a.teile) l.push(teil);
  return l;
}
const TEILE = alleTeile();
const alsZahl = (x) => new RegExp(`(^|[^0-9])${x}([^0-9]|$)`);

test('Jeder Teil kennt seine Rechenart, und jede Rechenart hat Hilfe 1, Hilfe 2 und Lösung', () => {
  const arten = new Set();
  for (const t of TEILE) {
    assert.ok(HILFEN[t.hilfe?.art], `keine Hilfe für ${t.text}`);
    arten.add(t.hilfe.art);
  }
  assert.ok(arten.size >= 50, `nur ${arten.size} Rechenarten`);
  for (const [art, v] of Object.entries(HILFEN)) for (const f of ['h1', 'h2', 'loesung']) assert.equal(typeof v[f], 'function', `${art}.${f}`);
});

test('Hilfe 1 verrät nie das Ergebnis, die Lösung endet mit ihm, und nichts ist kaputt', () => {
  for (const t of TEILE) {
    const [h1, h2, l] = [1, 2, 3].map((s) => hilfeNach(t, s, null).text);
    assert.doesNotMatch(h1 + h2 + l, /undefined|NaN|\[object/, `${t.hilfe.art}: ${h1} | ${h2} | ${l}`);
    if (Array.isArray(t.antwort)) {
      for (const x of t.antwort) assert.match(l, alsZahl(x), `${t.hilfe.art}: ${l}`);
      continue;
    }
    if (!alsZahl(t.antwort).test(t.text)) assert.doesNotMatch(h1, alsZahl(t.antwort), `${t.hilfe.art} verrät: ${h1} (${t.text})`);
    assert.match(l, new RegExp(`(^|[^0-9])${t.antwort}( Cent| cm| min| g| m)?$`), `${t.hilfe.art}: ${l} soll mit ${t.antwort} enden`);
  }
});

test('Typische Fehler bekommen einen gezielten Satz statt der allgemeinen Hilfe 1', () => {
  const teil = (art, w, antwort, text = '') => ({ text, antwort, art: 'zahl', hilfe: { art, ...w } });
  const fehler = (t, x) => hilfeNach(t, 1, x).fehler ?? '';
  // Nachbarzehner gefragt, Nachbarhunderter geantwortet
  assert.match(fehler(teil('zehnerKlein', { n: 643 }, 640), 600), /Nachbarzehner/);
  assert.match(fehler(teil('zehnerKlein', { n: 643 }, 640), 650), /andere Nachbar/);
  // 2 Einer mehr als die Hunderter: 366 statt 365
  assert.match(fehler(teil('stellenRaetsel', { h: 3, z: 6, e: 5, zText: '', eText: '' }, 365), 366), /Einern nochmal/);
  // um eins daneben, Übertrag vergessen
  assert.match(fehler(teil('plus', { x: 347, y: 25 }, 372), 371), /um eins/);
  assert.match(fehler(teil('schriftlich', { zahlen: [358, 467] }, 825), 715), /Übertrag/);
  assert.match(fehler(teil('rundeZehner', { n: 324 }, 320), 300), /Zehner/);
  assert.match(fehler(teil('vor', { n: 500 }, 499), 501), /Nachfolger/);
  assert.equal(fehler(teil('plus', { x: 347, y: 25 }, 372), 999), '');
});

test('Hilfe 2 nennt den ersten Schritt mit den echten Zahlen und lässt den letzten offen', () => {
  const t = { text: '347 + 245', antwort: 592, art: 'zahl', hilfe: { art: 'plus', x: 347, y: 245 } };
  assert.match(hilfeNach(t, 2).text, /347 \+ 200 = 547/);
  assert.doesNotMatch(hilfeNach(t, 2).text, /592/);
  assert.equal(hilfeNach(t, 3).text, '347 + 200 = 547, 547 + 40 = 587, 587 + 5 = 592');
  assert.deepEqual(spruenge(245), [200, 40, 5]);
  assert.deepEqual(stellenSummen([358, 467]).map((s) => s.summe), [15, 12, 8]);
  assert.equal(hilfeNach(t, 0), null);
});

test('Punkte nach Versuchen: 1, ½, ¼, nach der Lösung 0; dazu der Anteil im ersten Versuch', () => {
  assert.deepEqual([0, 1, 2, 3].map((f) => punkteFuer(f, true)), [1, 0.5, 0.25, 0]);
  assert.equal(punkteFuer(1, true, 6), 3);
  assert.equal(punkteFuer(3, false), 0);
  const seite = { aufgaben: [{ teile: [{ art: 'zahl', antwort: 1 }, { art: 'zahl', antwort: 2 }] }, { teile: [{ art: 'alle', antwort: [1, 2, 3, 4] }] }] };
  const w = werteVersuche(seite, [[{ fehlversuche: 0, richtig: true }, { fehlversuche: 2, richtig: true }], [{ fehlversuche: 1, richtig: true }]]);
  assert.equal(w.punkte, 1 + 0.25 + 2);
  assert.equal(w.max, 6);
  assert.equal(Math.round(w.erste * 100), 33);
  assert.deepEqual(pruefe(seite.aufgaben[1].teile[0], [1, 2, 5]), { richtig: false, fehlt: [3, 4], falsch: [5] });
  assert.equal(pruefe(seite.aufgaben[0].teile[0], '1').richtig, true);
  assert.equal(pruefe(seite.aufgaben[0].teile[0], '').richtig, false);
});

test('Das Notenheft merkt sich den Anteil im ersten Versuch je Thema', () => {
  const s = neueSchule('Test', { angelegt: '2026-12-01' });
  verbucheSeite(s, { typ: 'kopf', nr: 28, niveau: 2, punkte: 8, max: 10, erste: 0.6 }, '2026-12-01');
  verbucheSeite(s, { typ: 'kopf', nr: 29, niveau: 2, punkte: 10, max: 10, erste: 1 }, '2026-12-02');
  assert.equal(typStand(s, 'kopf').erste, 0.8);
  assert.equal(typStand(s, 'stellen').erste, null);
});

test('Die Bilder der Hilfen sind gültiges SVG und lassen vor der Lösung das Ergebnis offen', () => {
  const arten = new Set();
  for (const t of TEILE) for (const stufe of [2, 3]) {
    const h = hilfeNach(t, stufe);
    if (!h.bild) continue;
    arten.add(h.bild.art);
    const svg = hilfeBild(h.bild, stufe);
    assert.match(svg, /^<svg[^>]*viewBox="0 0 [\d.]+ [\d.]+"/, `${t.hilfe.art}`);
    assert.doesNotMatch(svg, /NaN|undefined|Infinity/, `${t.hilfe.art}: ${JSON.stringify(h.bild)}`);
  }
  for (const a of ['bloecke', 'strahlKurz', 'strahl', 'sprung', 'schriftlich', 'punkte', 'hze', 'abziehen', 'malkreuz']) assert.ok(arten.has(a), `kein Bild ${a}`);
  const sprung = hilfeBild({ art: 'sprung', start: 347, op: '+', spruenge: [200, 40, 5] }, 2);
  assert.match(sprung, />\?</);
  assert.doesNotMatch(sprung, />592</);
  assert.match(hilfeBild({ art: 'sprung', start: 347, op: '+', spruenge: [200, 40, 5] }, 3), />592</);
});

test('Die Hilfen sprechen ohne verbotene Laute', () => {
  for (const t of TEILE.slice(0, 2000)) for (const s of [1, 2, 3]) {
    const text = hilfeNach(t, s).text;
    for (const laut of VERBOTENE_LAUTE) assert.ok(!new RegExp(`(^|[^\\p{L}])${laut}([^\\p{L}]|$)`, 'u').test(text), `${laut} in ${text}`);
  }
});

test('Schriftlich subtrahieren: Tauschen, auch über die Null, und typische Fehler', async () => {
  const { stellenDifferenzen, teilbareTeile, stellenTeile } = await import('../js/schule/bausteine.js');
  assert.deepEqual(stellenDifferenzen(503, 248).map((s) => [s.oben, s.ziffer]), [[13, 5], [9, 5], [4, 2]]);
  assert.deepEqual(stellenDifferenzen(1000, 520).map((s) => s.ziffer), [0, 8, 4, 0]);
  const t = { text: '503 − 248', antwort: 255, art: 'zahl', hilfe: { art: 'abziehen', x: 503, y: 248 } };
  assert.match(hilfeNach(t, 1, 345).fehler, /oben minus unten/); // 8−3, 4−0, 5−2 umgedreht
  assert.match(hilfeNach(t, 1, 365).fehler, /1 weniger/); // getauscht, aber oben nicht weniger
  assert.match(hilfeNach(t, 3).text, /→ 255$/);
  assert.match(hilfeNach(t, 2).text, /Bei den Zehnern steht 0/);
  assert.deepEqual(teilbareTeile(636, 3), [600, 30, 6]);
  assert.deepEqual(teilbareTeile(72, 4), [40, 32]);
  assert.deepEqual(stellenTeile(236), [200, 30, 6]);
  const m = { text: '23 · 4', antwort: 92, art: 'zahl', hilfe: { art: 'malHalb', x: 23, y: 4 } };
  assert.match(hilfeNach(m, 1, 812).fehler, /addiert/);
  assert.match(hilfeNach(m, 1, 83).fehler, /Auch 3/);
  const g = { text: '72 : 4', antwort: 18, art: 'zahl', hilfe: { art: 'geteiltHalb', n: 72, d: 4 } };
  assert.match(hilfeNach(g, 1, 10).fehler, /erste Teil/);
  assert.match(hilfeNach(g, 1, 17).fehler, /Probe: 17 · 4 = 68/);
  const kreuz = hilfeBild(hilfeNach(m, 2).bild, 2);
  assert.match(kreuz, />\?</);
  assert.doesNotMatch(kreuz, />12</);
  assert.match(hilfeBild(hilfeNach(m, 3).bild, 3), />12</);
  assert.match(hilfeBild(hilfeNach(t, 3).bild, 3), />13</);
});

test('Uhr und Größen: typische Fehler werden erkannt, die Uhr ist ein Bild', () => {
  const t = (art, w, antwort) => ({ text: '', antwort, art: 'zahl', hilfe: { art, ...w } });
  assert.match(hilfeNach(t('uhrStunde', { h: 4, m: 50 }, 4), 1, 5).fehler, /noch nicht ganz bei 5/);
  assert.match(hilfeNach(t('uhrMinute', { h: 4, m: 35 }, 35), 1, 7).fehler, /5 Minuten/);
  assert.match(hilfeNach(t('dauer', { von: 14 * 60 + 35, bis: 15 * 60 + 10 }, 35), 1, 75).fehler, /60 Minuten/);
  assert.match(hilfeNach(t('endeMinute', { von: 17 * 60 + 40, d: 35 }, 15), 1, 75).fehler, /neue Stunde/);
  assert.match(hilfeNach(t('gemischtGroesse', { a: 2, gross: 'kg', b: 45, klein: 'g', f: 1000 }, 2045), 1, 245).fehler, /hintereinander/);
  assert.match(hilfeNach(t('gemischtGroesse', { a: 3, gross: 'm', b: 25, klein: 'cm', f: 100 }, 325), 1, 325).text, /1 m = 100 cm/);
  assert.match(hilfeNach(t('umrechnenGroesse', { n: 4, von: 'km', nach: 'm', f: 1000 }, 4000), 1, 400).fehler, /1000, nicht 100/);
  assert.match(hilfeNach(t('datumWeiter', { tag: 27, dazu: 8, tage: 31, monat: 'März' }, 4), 1, 35).fehler, /nächsten Monat/);
  const uhr = hilfeBild({ art: 'uhr', h: 4, m: 50, stunde: true });
  assert.match(uhr, /^<svg[^>]*viewBox="0 0 260 260"/);
  assert.doesNotMatch(uhr, /NaN/);
});

test('Zahlenmauern sind lösbar, Rechendreieck und Zufall erkennen typische Fehler', async () => {
  const { baueMauer, loeseMauer } = await import('../js/schule/mauern.js');
  const m = baueMauer([10, 20, 30]);
  assert.deepEqual(m, [[10, 20, 30], [30, 50], [80]]);
  assert.equal(loeseMauer(m, [[0, 0], [0, 1], [0, 2]]), null); // unten alles weg: nicht eindeutig lösbar
  assert.deepEqual(loeseMauer(m, [[0, 1], [1, 1]]).map((s) => s.wie), ['minus', 'summe']);
  const t = (art, w, antwort) => ({ text: '', antwort, art: 'zahl', hilfe: { art, ...w } });
  assert.match(hilfeNach(t('mauerMinus', { a: 80, b: 30 }, 50), 1, 110).fehler, /subtrahiert/);
  assert.match(hilfeNach(t('dreieckRaetsel', { sab: 30, sbc: 50, sac: 40 }, 10), 1, 20).fehler, /halbieren/);
  assert.match(hilfeNach(t('dreieckRaetsel', { sab: 30, sbc: 50, sac: 40 }, 10), 1, 12).fehler, /Probe/);
  assert.match(hilfeNach(t('sicherZiehen', { andere: 5, farbe: 'rote' }, 6), 1, 5).fehler, /Eine mehr/);
  assert.match(hilfeNach(t('ablesen', { name: 'Hunde', wert: 8, skala: 2 }, 8), 1, 4).fehler, /Kästchen/);
  for (const bild of [{ art: 'mauer', steine: m }, { art: 'dreieck', innen: ['A', 'B', 'C'], aussen: [30, 50, 40] }, { art: 'saeulen', daten: [['Hunde', 4], ['Katzen', 6]], skala: 2 }, { art: 'tabelle', kopf: ['Kind', 'Bücher'], zeilen: [['Ida', 7]] }, { art: 'kugeln', farben: [['#d64545', 3], ['#3b7dd8', 4]] }]) {
    const svg = hilfeBild(bild);
    assert.match(svg, /^<svg[^>]*viewBox="0 0 [\d.]+ [\d.]+"/, bild.art);
    assert.doesNotMatch(svg, /NaN|undefined/, bild.art);
  }
});

test('Raum und Form: Würfelnetze falten richtig, Fehler werden erkannt, Bilder sind gültig', async () => {
  const { gegenueber, NETZE } = await import('../js/schule/raum.js');
  for (const n of NETZE) assert.ok(gegenueber(n), JSON.stringify(n));
  // Kreuz: oben und unten, links und das dritte Feld der Reihe liegen gegenüber.
  assert.deepEqual(gegenueber([[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]]), [5, 3, 4, 1, 2, 0]);
  assert.equal(gegenueber([[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0]]), null); // sechs in einer Reihe sind kein Netz
  const t = (art, w, antwort) => ({ text: '', antwort, art: 'zahl', hilfe: { art, ...w } });
  assert.match(hilfeNach(t('umfangZaehlen', { b: 4, h: 3, weg: null }, 14), 1, 12).fehler, /Fläche/);
  assert.match(hilfeNach(t('flaecheZaehlen', { b: 4, h: 3, weg: null }, 12), 1, 14).fehler, /Rand/);
  assert.match(hilfeNach(t('spiegelKaestchen', { n: 6 }, 12), 1, 6).fehler, /Hälfte/);
  assert.match(hilfeNach(t('koerperZaehlen', { name: 'Würfel', was: 'Ecken' }, 8), 1, 12).fehler, /Kanten/);
  assert.match(hilfeNach(t('netzGegenueber', { z: 3, nachbarn: [1, 2, 5, 6] }, 4), 1, 2).fehler, /Nachbarfläche/);
  for (const bild of [{ art: 'gitter', breite: 10, hoehe: 6, felder: [[3, 2]], achse: 5 }, { art: 'form', name: 'Sechseck', achsen: true }, { art: 'bauplan', hoehen: [[2, 3], [1, 1]] }, { art: 'gebaeude', hoehen: [[2, 3, 1], [1, 1, 1]] }, { art: 'netz', felder: [[0, 0, 1], [1, 0, 2]] }, { art: 'koerper', name: 'Prisma' }]) {
    const svg = hilfeBild(bild);
    assert.match(svg, /^<svg[^>]*viewBox="0 0 [\d.]+ [\d.]+"/, bild.art);
    assert.doesNotMatch(svg, /NaN|undefined/, bild.art);
  }
});

test('Korrigierte Seiten bleiben im Heft, richtige Antworten zeigen den Weg', async () => {
  const { wegNachRichtig } = await import('../js/schule/hilfen.js');
  const { verbucheHeft, HEFTE_MAX } = await import('../js/schule/noten.js');
  const { notenheftHtml } = await import('../js/schule/notenheft.js');
  const t = { text: '503 − 248', antwort: 255, art: 'zahl', hilfe: { art: 'abziehen', x: 503, y: 248 } };
  const weg = wegNachRichtig(t);
  assert.ok(weg.richtig && weg.text.includes(HILFEN.abziehen.h1()) && weg.text.includes('Einer: 3 − 8 geht nicht'));
  const s = neueSchule('Test', { angelegt: '2026-12-01' }), z = zufallMit(2);
  for (let k = 0; k < 25; k++) {
    const seite = baueSeite('abziehen', 2, z, 42);
    const eingaben = seite.aufgaben.map((a, i) => a.teile.map((x) => (i === 0 ? x.antwort + 1 : x.antwort)));
    const w = werteVersuche(seite, seite.aufgaben.map((a, i) => a.teile.map(() => (i === 0 ? { fehlversuche: 3, richtig: false } : { fehlversuche: i === 1 ? 1 : 0, richtig: true }))));
    verbucheHeft(s, seite, { ...w, eingaben }, 3, `2026-12-${String(k + 1).padStart(2, '0')}`);
  }
  assert.equal(s.hefte.length, 25);
  assert.ok(HEFTE_MAX >= 1000);
  const html = notenheftHtml(s);
  assert.equal((html.match(/<details class="heftseite"/g) ?? []).length, 25);
  const { heftSeiteInhalt } = await import('../js/schule/heftansicht.js');
  const inhalt = heftSeiteInhalt(s.hefte[0]);
  assert.match(inhalt, /So geht der Weg/);
  assert.match(inhalt, /Lösung/);
  assert.match(inhalt, /2\. Versuch/);
  assert.doesNotMatch(html + inhalt, /undefined|NaN/);
  assert.ok(JSON.stringify(s.hefte[0]).length < 4000, 'eine Seite braucht zu viel Platz');
  // Ist der Speicher voll, gehen die ältesten Seiten zum Nachschauen, der Rest wird gespeichert.
  const { speichereNeubau } = await import('../js/speicher.js');
  let gross = Infinity;
  const lager = { setItem: (k, v) => { if (v.length > 30000) throw new Error('voll'); gross = v.length; } };
  const daten = { profile: [{ schule: s }] };
  speichereNeubau(daten, lager);
  assert.ok(gross <= 30000 && s.hefte.length < 25 && s.hefte.length > 0, `${s.hefte.length}`);
});

test('Vorgriff auf Klasse 4: Sternseiten sind lösbar, haben Hilfen, und es gibt höchstens eine je Stunde', async () => {
  const { maxNiveau } = await import('../js/schule/aufgaben.js');
  const { zahlwortGross } = await import('../js/schule/vorgriff.js');
  const { planeSeiten, klasse4Stand, seitenNummer } = await import('../js/schule/noten.js');
  assert.equal(zahlwortGross(43512), 'dreiundvierzigtausendfünfhundertzwölf');
  assert.equal(zahlwortGross(101001), 'einhunderteintausendeins');
  assert.equal(zahlwortGross(1000), 'eintausend');
  const z = zufallMit(4), sterne = TYP_IDS.filter((t) => maxNiveau(t) === 4);
  assert.ok(sterne.length >= 4);
  for (let k = 0; k < 40; k++) for (const t of sterne) {
    const seite = baueSeite(t, 4, z, 1);
    assert.equal(seite.niveau, 4);
    for (const a of seite.aufgaben) for (const teil of a.teile) {
      assert.ok(Number.isInteger(teil.antwort) && teil.antwort >= 0, `${t}: ${teil.text}`);
      assert.ok(HILFEN[teil.hilfe?.art], `${t}: keine Hilfe für ${teil.text}`);
      const l = hilfeNach(teil, 3).text;
      assert.match(l, new RegExp(`(^|[^0-9])${teil.antwort}$`), `${teil.hilfe.art}: ${l}`);
      assert.doesNotMatch([1, 2, 3].map((s) => hilfeNach(teil, s).text).join(' '), /undefined|NaN/);
    }
  }
  // Auf Niveau 4 geht es nur, wenn das Thema sitzt.
  const s = neueSchule('Test', { angelegt: '2026-12-01' });
  s.niveau.kopf = 3;
  verbucheSeite(s, { typ: 'kopf', nr: 1, niveau: 3, punkte: 5, max: 10 }, '2026-12-01');
  verbucheSeite(s, { typ: 'kopf', nr: 1, niveau: 3, punkte: 10, max: 10 }, '2026-12-02');
  assert.equal(s.niveau.kopf, 3); // Note 4 und 1: im Schnitt 2,5, sitzt noch nicht
  verbucheSeite(s, { typ: 'kopf', nr: 1, niveau: 3, punkte: 10, max: 10 }, '2026-12-03');
  assert.equal(s.niveau.kopf, 4);
  assert.ok(seitenNummer(s, 'kopf') >= 200);
  assert.equal(klasse4Stand(s).sitzt, 1);
  s.niveau.einmaleins = 3;
  verbucheSeite(s, { typ: 'einmaleins', nr: 1, niveau: 3, punkte: 10, max: 10 }, '2026-12-03');
  assert.equal(s.niveau.einmaleins, 3); // kein Vorgriff für diesen Typ
  for (const t of sterne) s.niveau[t] = 4;
  for (let i = 0; i < 5; i++) assert.ok(planeSeiten(s).filter((x) => s.niveau[x.typ] >= 4).length <= 1);
});

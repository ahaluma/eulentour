// Die Schule (docs/schule.md): Aufgaben, Noten, Wahl der Seiten, Lärm, Leihen und Pausenspiele.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TYP_IDS, NIVEAUS, baueSeite, werteSeite, werteTeil, zahlwort, plaettchenZahlen, ziffernZahlen, strahlAufgabe } from '../js/schule/aufgaben.js';
import { note, neueSchule, istSchule, verbucheSeite, verbucheSpiel, waehleSeiten, typStand, gesamtNote, seitenNummer, schnitt } from '../js/schule/noten.js';
import { NAMEN, GEMURMEL, neuerLaerm, sagtWas, darfReden, LAERM, bitte, antworte, FRAGEN, ANTWORTEN, EINWURF, SCHLUSS, LEHRERIN_SAGT, gespraech, LEHRERIN } from '../js/schule/klasse.js';
import { findeLaute } from '../js/sprache.js';
import { ladeNeubau, speichereNeubau, leerNeubau, sicherungText, leseSicherung } from '../js/speicher.js';
import { memoryKarten, doppeltKarten, gemeinsam, MEMORY_PAARE, DOPPELT } from '../js/schule/spiele.js';

const zufallMit = (saat) => { let a = saat >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

test('Zahlwörter wie in der Arbeit', () => {
  assert.equal(zahlwort(512), 'fünfhundertzwölf');
  assert.equal(zahlwort(958), 'neunhundertachtundfünfzig');
  assert.equal(zahlwort(703), 'siebenhundertdrei');
  assert.equal(zahlwort(101), 'einhunderteins');
  assert.equal(zahlwort(1000), 'eintausend');
  assert.equal(zahlwort(21), 'einundzwanzig');
});

test('Plättchen und Ziffernkarten: alle Möglichkeiten', () => {
  assert.deepEqual(plaettchenZahlen(3).sort((a, b) => a - b), [102, 111, 120, 201, 210, 300]);
  assert.equal(plaettchenZahlen(4).length, 10);
  assert.deepEqual(ziffernZahlen([2, 0, 7]), [207, 270, 702, 720]);
  assert.equal(ziffernZahlen([3, 5, 8]).length, 6);
});

test('Jede Seite jedes Typs auf jedem Niveau ist lösbar und hat ganze Zahlen als Antwort', () => {
  for (let saat = 1; saat <= 60; saat += 1) {
    for (const typ of TYP_IDS) for (const niveau of NIVEAUS) {
      const zufall = zufallMit(saat * 31 + niveau), seite = baueSeite(typ, niveau, zufall);
      assert.ok(seite.aufgaben.length >= 2 && seite.aufgaben.length <= 5, `${typ} ${niveau}`);
      for (const a of seite.aufgaben) {
        assert.ok(a.titel && a.teile.length, `${typ} ${niveau}: leere Aufgabe`);
        for (const t of a.teile) {
          const werte = t.art === 'alle' ? t.antwort : [t.antwort];
          for (const w of werte) assert.ok(Number.isInteger(w) && w >= 0, `${typ} ${niveau}: ${t.text} → ${w}`);
          assert.ok(!/undefined|NaN|null/.test(t.text + a.titel), `${typ} ${niveau}: ${a.titel} ${t.text}`);
        }
      }
      // Wer alles richtig hat, bekommt eine 1.
      const richtig = seite.aufgaben.map((a) => a.teile.map((t) => t.antwort));
      const w = werteSeite(seite, richtig);
      assert.equal(w.punkte, w.max);
      assert.equal(note(w.punkte, w.max), 1);
      assert.equal(werteSeite(seite, []).punkte, 0);
    }
  }
});

test('Rechnungen stimmen: Kopfrechnen, Schriftlich, Einmaleins nachgerechnet', () => {
  const rechne = (text) => {
    const m = text.match(/^(\d+) ([+−·:]) (\d+)$/);
    if (!m) return null;
    const [, x, op, y] = m;
    return { '+': +x + +y, '−': x - y, '·': x * y, ':': x / y }[op];
  };
  for (let saat = 1; saat <= 40; saat += 1) for (const typ of ['glatt', 'kopf', 'schriftlich', 'abziehen', 'einmaleins', 'halbschriftlich']) for (const niveau of NIVEAUS) {
    for (const a of baueSeite(typ, niveau, zufallMit(saat)).aufgaben) for (const t of a.teile) {
      const r = rechne(t.text);
      if (r != null) assert.equal(t.antwort, r, t.text);
      const drei = t.text.match(/^(\d+) \+ (\d+) \+ (\d+)$/);
      if (drei) assert.equal(t.antwort, +drei[1] + +drei[2] + +drei[3]);
    }
  }
});

test('Der Zahlenstrahl bleibt im Zahlenraum und die Pfeile treffen Teilstriche', () => {
  for (let saat = 1; saat <= 200; saat += 1) for (const niveau of NIVEAUS) {
    const a = strahlAufgabe(zufallMit(saat), niveau), b = a.bild;
    assert.ok(b.start >= 0 && b.start + b.striche * b.schritt <= 1000, JSON.stringify(b));
    assert.equal(new Set(b.pfeile.map(([i]) => i)).size, 3);
    for (const [i] of b.pfeile) assert.ok(!b.beschriftet.some(([j]) => j === i));
  }
});

test('Alle Möglichkeiten: richtige zählen, falsche ziehen ab', () => {
  const teil = { art: 'alle', antwort: [102, 111, 120, 201, 210, 300] };
  assert.deepEqual(werteTeil(teil, [300, 111, 201, 210]).punkte, 4);
  assert.deepEqual(werteTeil(teil, [300, 111, 201, 210]).fehlt, [102, 120]);
  assert.equal(werteTeil(teil, [300, 999]).punkte, 0);
  assert.equal(werteTeil(teil, [300, 300, 111]).punkte, 2);
});

test('Notenschlüssel: 59,5 von 65 ist eine 2', () => {
  assert.equal(note(59.5, 65), 2);
  assert.equal(note(62, 65), 1);
  assert.equal(note(10, 10), 1);
  assert.equal(note(8, 10), 2);
  assert.equal(note(13, 20), 3);
  assert.equal(note(1, 2), 4);
  assert.equal(note(1, 4), 5);
  assert.equal(note(0, 4), 6);
  assert.equal(schnitt([1, 2, 2]), 1.7);
});

test('Noten je Typ und gesamt, Niveau steigt und sinkt', () => {
  const s = neueSchule('Test', { angelegt: '2026-12-04' });
  assert.ok(istSchule(s));
  assert.equal(s.niveau.strahl, 2);
  verbucheSeite(s, { typ: 'strahl', nr: 22, niveau: 2, punkte: 10, max: 10 }, '2026-12-04');
  assert.equal(s.niveau.strahl, 3);
  verbucheSeite(s, { typ: 'strahl', nr: 24, niveau: 3, punkte: 5, max: 10 }, '2026-12-04');
  assert.equal(s.niveau.strahl, 2);
  assert.equal(typStand(s, 'strahl').note, 2.5); // 1 und 4
  verbucheSeite(s, { typ: 'kopf', nr: 30, niveau: 2, punkte: 8, max: 10 }, '2026-12-04');
  assert.equal(gesamtNote(s), 2.3); // (2,5 + 2) / 2
});

test('Die Lehrerin wählt zwei verschiedene Seiten, zuerst die schwächste', () => {
  const s = neueSchule('Test', { angelegt: '2026-12-01' }), zufall = zufallMit(3);
  const [a, b] = waehleSeiten(s, zufall);
  assert.notEqual(a, b);
  verbucheSeite(s, { typ: 'raetsel', nr: 52, niveau: 2, punkte: 4, max: 10 }, '2026-12-02');
  verbucheSeite(s, { typ: 'kopf', nr: 28, niveau: 2, punkte: 10, max: 10 }, '2026-12-02');
  for (let i = 0; i < 20; i += 1) {
    const [x, y] = waehleSeiten(s, zufall);
    assert.equal(x, 'raetsel');
    assert.notEqual(y, 'raetsel');
  }
  assert.ok(seitenNummer(s, 'kopf') >= 28);
});

test('Nach einigen Stunden kommt jeder Typ dran', () => {
  const s = neueSchule('Test', { angelegt: '2026-12-01' }), zufall = zufallMit(9), gesehen = new Set();
  for (let tag = 1; tag <= 22; tag += 1) {
    for (const typ of waehleSeiten(s, zufall)) {
      gesehen.add(typ);
      verbucheSeite(s, { typ, nr: 1, niveau: 2, punkte: 9, max: 10 }, `2026-12-${String(tag).padStart(2, '0')}`);
    }
  }
  assert.equal(gesehen.size, TYP_IDS.length);
});

test('Lärm: ab drei Sätzen kurz hintereinander bittet die Lehrerin um Ruhe, danach ist Stille', () => {
  const l = neuerLaerm();
  assert.equal(sagtWas(l, 0), false);
  assert.equal(sagtWas(l, 5000), false);
  assert.equal(sagtWas(l, 9000), true);
  assert.equal(darfReden(l, 20000), false);
  assert.equal(darfReden(l, 9000 + LAERM.stilleMs), true);
  // Langsam geredet wird es nie zu laut.
  const leise = neuerLaerm();
  for (let t = 0; t < 600000; t += 40000) assert.equal(sagtWas(leise, t), false);
});

test('Jeder Mitschüler hat drei Sätze; Leihen merkt sich Ja und Nein', () => {
  assert.equal(NAMEN.length, 10);
  for (const n of NAMEN) assert.equal(GEMURMEL[n].length, 3, n);
  const leihen = {}, zufall = zufallMit(4);
  const b = bitte(zufall, leihen, 'Fiete');
  assert.ok(NAMEN.includes(b.wer) && b.satz);
  antworte(zufall, leihen, b.wer, false);
  assert.equal(leihen[b.wer].zuletzt, 'nein');
  antworte(zufall, leihen, b.wer, true);
  assert.deepEqual(leihen[b.wer], { ja: 1, nein: 1, zuletzt: 'ja' });
});

test('Fragen an die Mitschüler: jedes Kind antwortet auf jede Frage, Frau Eule beendet das Gespräch', () => {
  for (const n of NAMEN) {
    assert.ok(EINWURF[n], n);
    for (const f of FRAGEN) assert.ok(ANTWORTEN[n][f.id], `${n} ${f.id}`);
  }
  for (const f of FRAGEN) assert.ok(SCHLUSS[f.id]?.length, f.id);
  const zufall = zufallMit(7);
  for (let i = 0; i < 60; i += 1) {
    const name = NAMEN[i % NAMEN.length], frage = FRAGEN[i % FRAGEN.length].id;
    const z = gespraech(zufall, name, frage);
    assert.deepEqual(z[0], { wer: name, satz: ANTWORTEN[name][frage] });
    assert.equal(z.at(-1).wer, LEHRERIN.name);
    assert.ok(!z.at(-1).satz.includes('{'), z.at(-1).satz);
    assert.ok(z.length === 2 || (z.length === 3 && z[1].wer !== name));
  }
});

test('Was in der Klasse gesagt wird, enthält keine Laute, die die Sprachausgabe buchstabiert', () => {
  const alle = [...Object.values(GEMURMEL).flat(), ...Object.values(ANTWORTEN).flatMap(Object.values), ...Object.values(EINWURF),
    ...Object.values(SCHLUSS).flat(), ...Object.values(LEHRERIN_SAGT).flatMap((x) => (Array.isArray(x) ? x : Object.values(x).flat()))];
  for (const t of alle) assert.deepEqual(findeLaute(t), [], t);
});

test('Memory hat acht Paare; bei Doppelt teilen zwei Karten genau ein Bild', () => {
  const m = memoryKarten(zufallMit(1));
  assert.equal(m.length, 2 * MEMORY_PAARE);
  for (const b of new Set(m)) assert.equal(m.filter((x) => x === b).length, 2);
  for (let saat = 1; saat < 50; saat += 1) {
    const k = doppeltKarten(zufallMit(saat));
    assert.equal(k.length, DOPPELT.runden + 1);
    for (let i = 1; i < k.length; i += 1) {
      assert.equal(new Set(k[i]).size, DOPPELT.jeKarte);
      assert.equal(gemeinsam(k[i - 1], k[i]).length, 1);
    }
  }
});

test('Rekorde der Pausenspiele', () => {
  const s = neueSchule('Test', { angelegt: '2026-12-01' });
  assert.equal(verbucheSpiel(s, 'memory', { ms: 60000, fehler: 9, zuege: 17 }, 'x').rekord, true);
  assert.equal(verbucheSpiel(s, 'memory', { ms: 70000, fehler: 5, zuege: 13 }, 'x').rekord, false);
  assert.equal(verbucheSpiel(s, 'memory', { ms: 50000, fehler: 7, zuege: 15 }, 'x').rekord, true);
  assert.equal(s.spiele.memory.best.ms, 50000);
  assert.equal(s.spiele.memory.gespielt, 3);
});

test('Das Schulkind wird gespeichert, geladen und gesichert', () => {
  const lager = { d: {}, getItem(k) { return this.d[k] ?? null; }, setItem(k, v) { this.d[k] = v; }, removeItem(k) { delete this.d[k]; } };
  const daten = { ...leerNeubau(), profile: [{ schule: neueSchule('Mo', { angelegt: '2026-12-04' }) }] };
  verbucheSeite(daten.profile[0].schule, { typ: 'kopf', nr: 28, niveau: 2, punkte: 9, max: 10 }, '2026-12-04');
  speichereNeubau(daten, lager);
  assert.equal(ladeNeubau(lager).profile[0].schule.seiten.length, 1);
  assert.equal(leseSicherung(sicherungText(daten)).profile[0].schule.name, 'Mo');
  assert.deepEqual(ladeNeubau({ getItem: () => JSON.stringify({ ...daten, profile: [{ schule: { kaputt: true } }] }) }).profile, []);
  // Aus der Zeit mit einem Kind je Gerät: daten.schule wird ein Kind in der Liste.
  const alt = { ...leerNeubau(), schule: daten.profile[0].schule };
  const wieder = ladeNeubau({ getItem: () => JSON.stringify(alt) });
  assert.equal(wieder.profile[0].schule.name, 'Mo');
  assert.equal('schule' in wieder, false);
});

test('Frau Eule plant die Seiten: erst die wackelnde Grundlage, dann Neues erst, wenn die Grundlagen sitzen', async () => {
  const { planeSeiten } = await import('../js/schule/noten.js');
  const s = neueSchule('Test', { angelegt: '2026-12-01' });
  // Am Anfang: Stellenwerte zuerst, dann etwas ohne Voraussetzung.
  // Am Anfang: Stellenwerte zuerst, dann Rechnen mit Zehnern, das klein anfängt.
  assert.deepEqual(planeSeiten(s).map((x) => x.typ), ['stellen', 'glatt']);
  const gut = (typ, tag) => verbucheSeite(s, { typ, nr: 1, niveau: 2, punkte: 10, max: 10 }, `2026-12-${tag}`);
  for (const t of ['stellen', 'nachbarn', 'strahl', 'einmaleins', 'raetsel', 'alle']) gut(t, '02');
  // Kopf braucht auch das Rechnen mit Zehnern, Hundertern, Tausendern.
  assert.equal(planeSeiten(s)[1].typ, 'glatt');
  gut('glatt', '02');
  // Kopf ist noch nie gelaufen: Schriftlich, Abziehen, Halbschriftlich und Sachaufgaben warten.
  let p = planeSeiten(s);
  assert.equal(p[1].typ, 'kopf');
  assert.equal(p[1].warum, 'neu');
  gut('kopf', '03');
  assert.equal(planeSeiten(s)[1].typ, 'schriftlich');
  // Schriftlich subtrahieren wackelt, und Kopfrechnen wackelt auch: Dann zuerst Kopfrechnen.
  gut('schriftlich', '04');
  verbucheSeite(s, { typ: 'abziehen', nr: 42, niveau: 1, punkte: 4, max: 10 }, '2026-12-05');
  verbucheSeite(s, { typ: 'kopf', nr: 28, niveau: 2, punkte: 6, max: 10 }, '2026-12-05');
  verbucheSeite(s, { typ: 'kopf', nr: 28, niveau: 2, punkte: 6, max: 10 }, '2026-12-05');
  p = planeSeiten(s);
  assert.deepEqual(p[0], { typ: 'kopf', warum: 'ueben' });
  // Solange Kopf nicht sitzt, kommt Halbschriftlich nicht neu dazu.
  assert.notEqual(p[1].typ, 'halbschriftlich');
  assert.notEqual(p[0].typ, p[1].typ);
});

test('Heft: Lücke nur bei einem „?“ für sich, lange Zahlwörter trennen, Antworten bis 7 Ziffern', async () => {
  const { teileAnLuecke, ohneLuecke, zahlwortHtml } = await import('../js/schule/heftansicht.js');
  const { maxPunkte } = await import('../js/schule/aufgaben.js');
  assert.deepEqual(teileAnLuecke('540 + ? = 600'), ['540 + ', ' = 600']);
  assert.deepEqual(teileAnLuecke('? = 300 + 7'), ['', ' = 300 + 7']);
  assert.deepEqual(teileAnLuecke('4 kg = ? g'), ['4 kg = ', ' g']);
  // Das Fragezeichen einer Frage bleibt im Text, das Feld kommt dahinter.
  assert.equal(teileAnLuecke('Wie viele Hunderter hat 9415 insgesamt?'), null);
  assert.equal(teileAnLuecke('Heute ist der 5. Mai. In 30 Tagen ist der wievielte Juni?'), null);
  assert.equal(ohneLuecke('28 : 5 = ? Rest …'), '28 : 5 = … Rest …');
  assert.equal(ohneLuecke('Wie viele Tage sind 3 Wochen?'), 'Wie viele Tage sind 3 Wochen?');
  assert.equal(zahlwortHtml('einhundertneunundsiebzigtausenddreiundvierzig'), 'einhundert&shy;neunund&shy;siebzigtausend&shy;dreiund&shy;vierzig');
  assert.equal(zahlwortHtml('dreihundertzwölf'), 'dreihundert&shy;zwölf');
  // Jede Antwort passt in das Antwortfeld (js/schule/schule.js, MAX_ZIFFERN).
  let a = 11;
  const zufall = () => (a = (a * 16807) % 2147483647) / 2147483647;
  for (let r = 0; r < 40; r += 1) for (const typ of TYP_IDS) for (const niveau of [...NIVEAUS, 4]) {
    if (niveau === 4 && !['stellen', 'kopf', 'schriftlich', 'abziehen'].includes(typ)) continue;
    for (const auf of baueSeite(typ, niveau, zufall).aufgaben) for (const t of auf.teile) {
      for (const x of [].concat(t.antwort)) assert.ok(String(x).length <= (t.art === 'alle' ? 4 : 7), `${typ} ${t.text}: ${x}`);
      assert.ok(maxPunkte(t) >= 1);
    }
  }
});

test('Rechnen mit Zehnern, Hundertern, Tausendern fängt klein an: ★ bis 100, ★★ bis 1000, ★★★ bis 10 000', async () => {
  const s = neueSchule('Test', { angelegt: '2026-12-01' });
  assert.equal(s.niveau.glatt, 1);
  // Ein Kind von vorher ohne Niveau für den neuen Typ beginnt auch mit ★.
  delete s.niveau.glatt;
  assert.equal(typStand(s, 'glatt').niveau, 1);
  const zahlen = (t) => (t.text.match(/\d+/g) ?? []).map(Number).concat(t.antwort);
  for (let saat = 1; saat <= 60; saat += 1) for (const niveau of NIVEAUS) {
    const seite = baueSeite('glatt', niveau, zufallMit(saat));
    assert.ok(seite.aufgaben.length <= 5);
    const grenze = { 1: 100, 2: 1000, 3: 10000 }[niveau];
    for (const a of seite.aufgaben) for (const t of a.teile) {
      for (const x of zahlen(t)) assert.ok(Number.isInteger(x) && x >= 0 && x <= grenze, `${niveau}: ${t.text} = ${t.antwort}`);
    }
  }
  // Auf ★ rechnet das Kind nur mit Einern und vollen Zehnern.
  const eins = baueSeite('glatt', 1, zufallMit(5)).aufgaben.flatMap((a) => a.teile);
  assert.ok(eins.every((t) => zahlen(t).every((x) => x < 10 || x % 10 === 0)), JSON.stringify(eins.map((t) => t.text)));
});

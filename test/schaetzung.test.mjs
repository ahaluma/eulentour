import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../js/lernstand.js';
import * as S from '../js/schaetzung.js';
import { inhalt } from '../inhalt/index.js';

const neu = (alter) => {
  const s = L.leererStand('Mia', { alter });
  S.starteSchaetzung(s, alter, 0);
  return s;
};
const ein = (s, key, richtig, mehr = {}) => S.rechneEin(inhalt, s, { key, richtig, jetzt: 0, ...mehr });

test('Start: jeder Bereich beim Alter minus ein halbes Jahr, noch ohne Antworten', () => {
  const s = neu(5);
  for (const b of S.BEREICHE) assert.deepEqual(s.schaetzung.bereiche[b], { staerke: 4.5, n: 0, zuletzt: null });
});

test('Erwartung: ein halbes Jahr stärker als die Aufgabe heißt etwa 73 Prozent', () => {
  assert.equal(S.erwartung(4, 4), 0.5);
  assert.ok(Math.abs(S.erwartung(5, 4.5) - 0.731) < 0.001);
});

test('Wert einer Antwort: schnell richtig fast 1, langsam richtig 0,5, falsch 0, selbst korrigiert 0,25', () => {
  assert.equal(S.wertDerAntwort({ richtig: true, ms: 0, rahmen: 6000 }), 1);
  assert.equal(S.wertDerAntwort({ richtig: true, ms: 3000, rahmen: 6000 }), 0.75);
  assert.equal(S.wertDerAntwort({ richtig: true, ms: 9000, rahmen: 6000 }), 0.5);
  assert.equal(S.wertDerAntwort({ richtig: true }), S.ZUEGIG);
  assert.equal(S.wertDerAntwort({ richtig: false, ms: 200, rahmen: 6000 }), 0);
  assert.equal(S.wertDerAntwort({ richtig: false, art: 'k' }), 0.25);
});

test('Zeitrahmen: doppeltes Tempo, Ziehen anderthalbfach, Kekse legen je Zug', () => {
  const s = neu(4);
  assert.equal(S.zeitrahmen(s, 'karten'), 7000);
  assert.equal(S.zeitrahmen(s, 'ziehen'), 10500);
  assert.equal(S.zeitrahmen(s, 'ziehenBisWeiter', 8), 56000);
});

test('Anpassen: am Anfang große Schritte, später kleine', () => {
  const s = neu(4);
  const erst = ein(s, 'Z5@10', true, { ms: 0, antwortart: 'karten' });
  assert.equal(erst.bereich, 'zahl');
  const sprung = erst.nachher - erst.vorher;
  for (let i = 0; i < 20; i += 1) ein(s, 'Z5@10', true, { ms: 0, antwortart: 'karten' });
  const spaet = ein(s, 'Z15@10', true, { ms: 0, antwortart: 'karten' });
  assert.ok(sprung > 0.3);
  assert.ok(spaet.nachher - spaet.vorher < sprung / 3);
});

test('Falsche Antworten senken die Stärke; nur der eigene Bereich ändert sich', () => {
  const s = neu(5);
  ein(s, 'Z5@3', false);
  assert.ok(s.schaetzung.bereiche.zahl.staerke < 4.5);
  assert.equal(s.schaetzung.bereiche.muster.staerke, 4.5);
});

test('Ab drei Antworten wird angenommen, was ein halbes Jahr unter der Stärke liegt, mit Vorstufen', () => {
  const s = neu(3);
  for (let i = 0; i < 6; i += 1) ein(s, 'Z5@10', true, { ms: 0, antwortart: 'karten' });
  const st = s.schaetzung.bereiche.zahl.staerke;
  assert.ok(st > 4.5, `Stärke ${st}`);
  assert.ok(L.istGemeistert(s, 'Z5@5'));
  assert.ok(s.stand['Z5@5'].angenommen);
  // Schwerer als die Grenze bleibt offen.
  assert.ok(!L.istGemeistert(s, 'Z19@10'));
});

test('Fällt die Stärke, wird zu schwer Angenommenes wieder offen', () => {
  const s = neu(3);
  for (let i = 0; i < 6; i += 1) ein(s, 'Z5@10', true, { ms: 0, antwortart: 'karten' });
  assert.ok(s.stand['Z5@5']?.angenommen);
  for (let i = 0; i < 12; i += 1) ein(s, 'Z5@3', false);
  assert.ok(!s.stand['Z5@5']);
});

test('Pause: nach zwei Wochen ist die Schätzung unsicherer, der Schritt wieder größer', () => {
  const s = neu(5);
  for (let i = 0; i < 10; i += 1) ein(s, 'M3', true);
  const n = s.schaetzung.bereiche.muster.n;
  S.rechneEin(inhalt, s, { key: 'M3', richtig: true, jetzt: 14 * L.TAG });
  assert.ok(Math.abs(s.schaetzung.bereiche.muster.n - (n * 0.64 + 1)) < 1e-9);
});

test('Tempo: nach fünf sicheren Antworten zählt die eigene übliche Zeit', () => {
  const s = neu(4);
  s.schaetzung.bereiche.raum.staerke = 6;
  for (const ms of [1000, 1200, 1400, 1600, 5000]) ein(s, 'R1', true, { ms, antwortart: 'tippen' });
  assert.equal(s.schaetzung.tempo.ms, 1400);
});

test('Auswahl: während der Einordnung die Aufgabe nahe der Hälfte, danach nahe vier von fünf', () => {
  const s = neu(4);
  assert.equal(S.abstandZumZiel(inhalt, s, 'Z5@5'), 2); // P ≈ 0,27 gegen 0,5
  assert.equal(S.abstandZumZiel(inhalt, s, 'Z5@3'), 0); // P = 0,5
  for (let i = 0; i < 3; i += 1) s.schaetzung.bereiche.zahl.n += 1;
  assert.ok(S.abstandZumZiel(inhalt, s, 'Z1') < S.abstandZumZiel(inhalt, s, 'Z5@3'));
});

test('Stufe Zahl für die Eltern', () => {
  const s = neu(4);
  assert.equal(S.stufeZahl(s).name, 'Mengen'); // Start 3,5
  s.schaetzung.bereiche.zahl.staerke = 4;
  assert.equal(S.stufeZahl(s).name, 'Kleine Zahlen');
  s.schaetzung.bereiche.zahl.staerke = 5.6;
  assert.equal(S.stufeZahl(s).name, 'Zahlbeziehungen');
  assert.equal(S.stufeZahl(L.leererStand('Ben')), null);
});

test('Lernstand: eine langsame richtige Antwort zählt nicht für „sicher“', () => {
  const s = L.leererStand('Ben', { alter: 5 });
  for (const [i, tag] of ['a', 'a', 'b'].entries()) {
    L.werte(inhalt, s, { key: 'M1', perspektive: 'Ma', richtig: true, sitzung: tag, jetzt: i, langsam: true });
  }
  assert.ok(!L.istSicher(inhalt, s, 'M1', 'Ma'));
  for (const [i, tag] of ['a', 'a', 'b'].entries()) {
    L.werte(inhalt, s, { key: 'M1', perspektive: 'Ma', richtig: true, sitzung: tag, jetzt: 10 + i });
  }
  assert.ok(L.istSicher(inhalt, s, 'M1', 'Ma'));
});

test('Ohne Schätzung (alter Stand) ändert sich nichts', () => {
  const s = L.leererStand('Ben', { alter: 5 });
  assert.equal(S.rechneEin(inhalt, s, { key: 'Z5@3', richtig: true }), null);
  assert.equal(S.abstandZumZiel(inhalt, s, 'Z5@3'), 0);
});

test('Elternbereich: die Stufe Zahl steht als Satz, sobald gespielt wurde', async () => {
  const { lernstandHtml } = await import('../js/uebersicht.js');
  const s = neu(5);
  assert.ok(!lernstandHtml(inhalt, s, 'Mia').includes('Zählt und vergleicht Mengen bis zehn.'));
  L.werte(inhalt, s, { key: 'Z1', perspektive: 'Ma', richtig: true, sitzung: 'a', jetzt: 0 });
  assert.ok(lernstandHtml(inhalt, s, 'Mia').includes('Zählt und vergleicht Mengen bis zehn.'));
});

test('Spielfluss: zügig bei schnellem eigenem Tempo und meist richtig, ruhig bei langsam oder vorschnell', () => {
  const s = neu(5);
  assert.equal(S.spielfluss(s), 'normal'); // noch zu wenige Antworten
  s.schaetzung.bereiche.raum.staerke = 6;
  for (let i = 0; i < 8; i += 1) ein(s, 'R1', true, { ms: 1800, antwortart: 'tippen' });
  assert.equal(s.schaetzung.tempo.ms, 1800);
  assert.equal(S.spielfluss(s), 'zuegig');
  // Drei schnelle Fehler: eher vorschnell als sicher.
  for (let i = 0; i < 3; i += 1) ein(s, 'R2', false, { ms: 400, antwortart: 'tippen' });
  assert.equal(S.spielfluss(s), 'ruhig');
  const langsam = neu(4);
  langsam.schaetzung.bereiche.raum.staerke = 6;
  for (let i = 0; i < 8; i += 1) ein(langsam, 'R1', true, { ms: 5000, antwortart: 'tippen' });
  assert.equal(S.spielfluss(langsam), 'ruhig');
  assert.equal(S.spielfluss(L.leererStand('Ben')), 'normal');
});

test('Spielfluss: Pausen und Warten je Stufe, die Sprache bleibt gleich', async () => {
  const { takt, dauer } = await import('../js/quer/werkzeug.js');
  const vorher = { ...takt };
  Object.assign(takt, { tempo: 1 }, S.FLUSS.zuegig);
  assert.equal(dauer(1000), 800);
  assert.equal(takt.warten, 0.7);
  Object.assign(takt, vorher);
});

test('Begriffe: das schwerste Wort der Bitte, nur wenn die Mathematik leicht ist', () => {
  assert.equal(S.begriffIn('Mia, wer hat weniger Kekse?').wort, 'weniger');
  assert.equal(S.begriffIn('Mia, setz die Maus zwischen die Körbe, nicht davor.').wort, 'zwischen');
  assert.equal(S.begriffIn('Mia, gib dem Igel drei Kekse.'), null);
  const s = neu(5);
  assert.equal(S.rechneBegriff(s, { text: 'Mia, wer hat weniger?', p: 0.5, richtig: false }), null);
  assert.equal(s.schaetzung.bereiche.begriffe.n, 0);
  S.rechneBegriff(s, { text: 'Mia, wer hat weniger?', p: 0.9, richtig: false, antwortart: 'tippen' });
  S.rechneBegriff(s, { text: 'Mia, wer hat weniger?', p: 0.9, richtig: false, antwortart: 'tippen' });
  assert.ok(s.schaetzung.bereiche.begriffe.staerke < 4.5);
  assert.deepEqual(s.schaetzung.woerter.weniger, { n: 2, r: 0 });
  assert.deepEqual(S.unsichereWoerter(s), ['weniger']);
});

test('Elternbereich: unsichere Wörter stehen als Satz', async () => {
  const { lernstandHtml } = await import('../js/uebersicht.js');
  const s = neu(5);
  s.schaetzung.woerter = { zwischen: { n: 3, r: 1 }, mehr: { n: 3, r: 3 } };
  const html = lernstandHtml(inhalt, s, 'Mia');
  assert.ok(html.includes('„zwischen“'));
  assert.ok(!html.includes('„mehr“'));
});

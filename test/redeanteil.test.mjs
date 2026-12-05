// Redeanteil (N165): Ist ein Gast da, redet die Eule nicht mehr als er. Der Anteil des Spielers bleibt.
import test from 'node:test';
import assert from 'node:assert/strict';
import { GAST_KANN, gastKann, neueRede, merkeRede, redner, pruefer } from '../js/skript/redeanteil.js';
import { istBitte } from '../js/skript/saetze.js';
import { sammle, zaehle } from '../werkzeuge/redeanteile.mjs';

const ORTE = ['bach', 'kreuzung', 'picknick', 'spielplatz', 'teich', 'zuhause'];
const saetzeVon = async (ort) => (await import(`../js/stationen/${ort}/saetze.js`)).default;

test('Jeder Satz in GAST_KANN gibt es an seiner Station, und ein Gast kann ihn sagen', async () => {
  const ICH = /(?<![\p{L}])(ich|mich|mir|mein|meine|meinen|meinem|meiner)(?![\p{L}])/iu;
  const UEBER_GAST = /\{(gast|Gast|dem|den|ruf)\}/u;
  // Die einzige Bitte an das Kind, die ein Gast stellen darf: Sie ist keine Rechen-Bitte.
  const BITTEN = new Set(['z.raus']);
  const fehler = [];
  for (const [ort, schluessel] of Object.entries(GAST_KANN)) {
    const tabellen = ort === 'alle' ? await Promise.all(ORTE.map(saetzeVon)) : [await saetzeVon(ort)];
    for (const k of schluessel) {
      for (const t of tabellen) {
        const l = t[k];
        if (!l) { if (ort !== 'alle') fehler.push(`${ort} ${k}: fehlt`); continue; }
        if (l.some((s) => ICH.test(s))) fehler.push(`${ort} ${k}: spricht von sich`);
        if (l.some((s) => UEBER_GAST.test(s))) fehler.push(`${ort} ${k}: spricht vom Gast`);
        if (l.some(istBitte) && !BITTEN.has(k)) fehler.push(`${ort} ${k}: ist eine Bitte`);
      }
    }
  }
  assert.deepEqual(fehler, []);
});

test('Wer prüft, verteilt sich wie der Redeanteil: wer am wenigsten gesagt hat, bei Gleichstand die Eule', () => {
  const rede = neueRede();
  assert.equal(pruefer(rede, []), 'eule', 'ohne Gast immer die Eule');
  assert.equal(pruefer(rede, ['hase']), 'eule', 'Gleichstand');
  merkeRede(rede, 'eule', 'Das prüfen wir. Ich zähle sie.');
  assert.equal(pruefer(rede, ['hase']), 'hase');
  merkeRede(rede, 'hase', 'Das prüfen wir. Ich zähle sie. Eins, zwei.');
  assert.equal(pruefer(rede, ['hase']), 'eule');
});

test('Wer am wenigsten gesagt hat, sagt den nächsten Satz; bei Gleichstand die Eule', () => {
  const rede = neueRede();
  assert.equal(redner(rede, 'teich', 'brot.jede', []), 'eule', 'ohne Gast immer die Eule');
  assert.equal(redner(rede, 'teich', 'brot.jede', ['hase']), 'eule', 'Gleichstand');
  merkeRede(rede, 'eule', 'Jede Ente soll ein Brotstück bekommen.');
  assert.equal(redner(rede, 'teich', 'brot.jede', ['hase']), 'hase');
  assert.equal(redner(rede, 'teich', 'fuettern.hole', ['hase']), 'eule', 'nicht in GAST_KANN');
  assert.equal(redner(rede, 'picknick', 'brot.jede', ['hase']), 'eule', 'der Schlüssel gilt nur an seiner Station');
  // Mit zwei Gästen kommt der dran, der noch am wenigsten gesagt hat.
  merkeRede(rede, 'hase', 'Da ist der Teich.');
  assert.equal(redner(rede, 'teich', 'brot.jede', ['hase', 'baer']), 'baer');
  merkeRede(rede, 'baer', 'Die Enten sind weit draußen, schau.');
  assert.equal(redner(rede, 'teich', 'brot.jede', ['hase', 'baer']), 'hase');
  assert.ok(gastKann('zuhause', 'ek.koerper.kloetze') && gastKann('teich', 'ek.koerper.kloetze'));
});

test('Mit drei Gästen verteilt sich das Gespräch: Die Eule sagt nicht mehr als ein Gast', () => {
  const rede = neueRede(), gaeste = ['hase', 'baer', 'igel'], satz = 'Wir stellen uns hinten an.';
  for (let i = 0; i < 40; i += 1) merkeRede(rede, redner(rede, 'spielplatz', 'e.lang', gaeste), satz);
  for (const g of gaeste) assert.equal(rede[g], rede.eule);
});

test('Ganze Tage mit Gast: Eule und Gast reden etwa gleich viel, an jeder Station', async () => {
  // Vier Saaten: Mit zwei hing das Ergebnis zu sehr daran, welche Gäste der Zufall bringt.
  const t = zaehle(await sammle({ saaten: [1, 2, 3, 4] }));
  for (const [k, z] of Object.entries(t)) {
    if (!k.endsWith('|mit') || z.gast.w < 300) continue;
    const v = z.eule.w / z.gast.w;
    assert.ok(v <= 1.3, `${k}: Eule ${z.eule.w}, Gast ${z.gast.w} Wörter`);
  }
});

test('Sagt ein Gast eine Bitte an das Kind, bleibt die Marke für die Antwortzeit', async () => {
  const { attrappeQuer } = await import('./hilfen.mjs');
  const { Besuch } = await import('../js/skript/ablauf.js');
  const L = await import('../js/lernstand.js');
  const b = attrappeQuer();
  const k = new Besuch({
    inhalt: {}, stand: L.leererStand('Mia', { alter: 5 }), tag: {}, vorhaben: {}, rollen: { raum: 5, schritte: [] },
    lauf: { gaeste: ['hase'] }, buehne: b, skript: {}, rahmen: { platz: 'zuhause', saetze: await saetzeVon('zuhause'), teile: [] }, zufall: () => 0, jetzt: () => 5,
  });
  await k.b.zeigeStation({ id: 'probe' });
  for (const f of ['eule', 'ich', 'hase']) await k.b.setzeFigur(f, f === 'hase' ? 0 : f === 'ich' ? 'spieler' : 'eule');
  await k.b.sag('z.haende');
  await k.b.sag('z.raus');
  assert.deepEqual(b.gesprochen.map((g) => [g.figur, Boolean(g.bitte)]), [['eule', false], ['hase', true]]);
  assert.equal(k.uhr?.seit, 5, 'die Uhr der Schätzung läuft ab der Bitte des Gastes');
  // Geht der Gast hinaus, sagt wieder die Eule alles.
  await k.b.geheZu('hase', 'aus');
  await k.b.sag('z.haende');
  assert.equal(b.gesprochen.at(-1).figur, 'eule');
});

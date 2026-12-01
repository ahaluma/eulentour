// Die Schritte der Vorhaben im Code (docs/umsetzung.md 5.2, Paket 1b): Jeder gebaute Schritt baut für jede
// Variante, jeden Raum und viele Zufälle ein gültiges Objekt, und die Zahlen passen zu den Gästen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { inhalt } from '../inhalt/index.js';
import { GEBAUT, baue, szenen } from '../js/vorhaben/index.js';
import { neueLage, sitze, keinerSatz, anlassSatz } from '../js/vorhaben/picknick.js';
import { hoechstensGaeste, FIGUREN } from '../js/tageszustand.js';
import { neueLage as kreuzungsLage, werGeht, anlassSatz as kreuzungsAnlass, morgenSatz } from '../js/vorhaben/kreuzung.js';

function zufallsquelle(start) {
  let a = start;
  return () => {
    a = (a * 1664525 + 1013904223) % 4294967296;
    return a / 4294967296;
  };
}

// Eine Lage wie im Spiel: Gäste des Tages (höchstens so viele, wie der Raum verträgt), eine der beiden
// Reihenfolgen, und manchmal ist schon etwas geschehen (es hat geklingelt, ein Teller fehlt).
function zufallsLage(v, raum, z) {
  const figurId = FIGUREN[Math.floor(z() * FIGUREN.length)];
  const andere = FIGUREN.filter((f) => f !== figurId).sort(() => z() - 0.5);
  const gaeste = andere.slice(0, 1 + Math.floor(z() * Math.min(hoechstensGaeste(raum), 4)));
  const schritte = v.reihenfolgen[Math.floor(z() * v.reihenfolgen.length)].filter((id) => id === 'P1.klingel' || id === 'K1.kommt' || z() < 0.8);
  const lage = (v.id === 'K1' ? kreuzungsLage : neueLage)({ lauf: { gaeste, raum }, raum, schritte, figurId });
  lage.figurId = figurId;
  if (z() < 0.5) lage.fehlt = { art: z() < 0.5 ? 'teller' : 'becher', ohne: lage.da.slice(-1 - Math.floor(z() * (lage.da.length - 1))) };
  return lage;
}

const P1 = inhalt.vorhaben.P1;

test('GEBAUT enthält nur Schritte, die es im Inhalt gibt, und jedes Vorhaben mit gebauten Schritten hat eine Szene', () => {
  for (const id of GEBAUT) assert.ok(inhalt.schritt[id], `${id} steht nicht in inhalt/welt.js`);
  for (const id of ['K1', 'P1', 'P2a', 'P2b', 'P2c', 'P2d']) {
    const v = inhalt.vorhaben[id];
    for (const s of v.schritte) assert.ok(GEBAUT.has(s.id), `${s.id} fehlt im Code`);
    const sz = szenen[id];
    for (const f of ['aufbau', 'anlass', 'ende']) assert.equal(typeof sz[f], 'function', `${id} ${f}`);
    for (const o of v.offen) assert.equal(typeof sz.offen[o.id], 'function', o.id);
  }
});

test('Jeder Schritt baut für jede Variante, jeden Raum und 300 Zufälle eine gültige Aufgabe', () => {
  for (const id of GEBAUT) {
    const schritt = inhalt.schritt[id];
    const v = inhalt.vorhaben[schritt.vorhaben];
    for (const frage of schritt.fragen) {
      // Nur Räume, in denen die Fähigkeit vorkommt (wie rollen in js/weltwahl.js).
      const f = inhalt.faehigkeit[frage.split('·')[0]];
      const raeume = (schritt.raeume ?? v.raeume).filter((r) => !f.zahlenraeume.length || f.zahlenraeume.includes(r));
      for (const raum of raeume) {
        for (let start = 1; start <= 300; start += 1) {
          const z = zufallsquelle(start);
          const lage = zufallsLage(v, raum, z);
          const wo = `${id} ${frage}@${raum} Zufall ${start}`;
          for (const wer of ['kind', 'eule']) {
            const q = baue(id, { frage, raum, wer, lage, tag: {}, zufall: z, kind: '', figurId: lage.figurId, fehlerDerEule: z() < 0.5, ausfuehrlich: z() < 0.5, vormachen: false });
            assert.equal(q.form, inhalt.frage[frage].antwort, wo);
            for (const f of ['vor', 'eule', 'folge', 'loese', 'zerlege']) assert.equal(typeof q[f], 'function', `${wo}: ${f}`);
            assert.ok(q.kurz && !/undefined|NaN|null/.test(q.kurz), `${wo}: ${q.kurz}`);
            assert.match(q.kurz, /^[A-ZÄÖÜ].*[.?!]$/, `${wo}: kein ganzer Satz: ${q.kurz}`);
            assert.ok(q.kurz.split(/\s+/).length <= 10, `${wo}: ${q.kurz}`);
            if (q.form === 'A3') {
              assert.equal(q.karten.length, 3, wo);
              assert.ok(q.richtig >= 0 && q.richtig < 3, wo);
              const punkte = q.karten.map((k) => k.punkte).filter((p) => p != null);
              assert.equal(new Set(punkte).size, punkte.length, `${wo}: doppelte Karte`);
              if (!punkte.length) assert.equal(new Set(q.karten.map((k) => JSON.stringify(k))).size, 3, `${wo}: doppeltes Bild`);
              for (const p of punkte) assert.ok(p >= 1 && p <= 10, `${wo}: Karte ${p}`);
              if (punkte.length && f.zahlenraeume.length) assert.ok(punkte[q.richtig] <= raum, `${wo}: Ergebnis ${punkte[q.richtig]} über dem Zahlenraum`);
              if (punkte.length && ['P1', 'K1'].includes(v.id)) assert.ok(punkte[q.richtig] <= lage.personen.length, `${wo}: mehr als Personen`);
            } else if (q.form === 'JN') {
              assert.equal(typeof q.richtig, 'boolean', wo);
            } else if (q.form === 'A2') {
              assert.ok((q.dinge || q.waehle ? [0, 1] : ['eule', 'kind']).includes(q.richtig), wo);
            } else {
              assert.equal(typeof q.tu, 'function', wo);
            }
            if (q.m != null) assert.ok(q.m >= 1 && q.m <= raum, `${wo}: ${q.m} Becher`);
          }
        }
      }
    }
  }
});

test('P1: Am Tisch sitzen nie mehr, als der Zahlenraum erlaubt, und es klingelt nur, wenn noch einer kommt', () => {
  for (const raum of P1.raeume) {
    for (let start = 1; start <= 300; start += 1) {
      const z = zufallsquelle(start);
      const lage = zufallsLage(P1, raum, z);
      assert.ok(lage.personen.length <= raum, `${raum}: ${lage.personen}`);
      assert.ok(lage.da.length >= 2);
      assert.ok(!lage.personen.includes(lage.figurId), 'Der Gast ist nie die Figur des Kindes');
      if (lage.spaeter) assert.ok(!lage.da.includes(lage.spaeter));
    }
  }
  const mitKlingel = neueLage({ lauf: { gaeste: ['baer'] }, raum: 3, schritte: ['P1.holen', 'P1.klingel'] });
  assert.deepEqual(mitKlingel.da, ['eule', 'kind']);
  assert.equal(mitKlingel.spaeter, 'baer');
  const ohneKlingel = neueLage({ lauf: { gaeste: ['baer', 'hase', 'katze', 'dino'] }, raum: 5, schritte: ['P1.holen'] });
  assert.deepEqual(ohneKlingel.da, ['eule', 'kind', 'baer', 'hase', 'katze']);
});

test('P1: Die Sitze liegen auseinander, auch mit vier Gästen', () => {
  const sitz = sitze(['eule', 'kind', 'baer', 'hase', 'katze', 'dino']);
  const punkte = Object.values(sitz).flatMap((z) => [z.teller, z.becher]);
  for (let i = 0; i < punkte.length; i += 1) {
    for (let j = i + 1; j < punkte.length; j += 1) {
      assert.ok(Math.hypot(punkte[i][0] - punkte[j][0], punkte[i][1] - punkte[j][1]) >= 90, `${punkte[i]} und ${punkte[j]}`);
    }
  }
});

test('P1: Die Eule sagt, wer keinen hat, und der Anlass passt zur Zahl der Gäste', () => {
  assert.equal(keinerSatz(['hase'], 'Teller'), 'Oh, der Hase hat keinen Teller.');
  assert.equal(keinerSatz(['kind'], 'Becher'), 'Oh, du hast keinen Becher.');
  assert.equal(keinerSatz(['eule'], 'Becher'), 'Oh, ich habe keinen Becher.');
  assert.equal(keinerSatz(['baer', 'hase'], 'Teller'), 'Oh, zwei haben keinen Teller.');
  const einer = neueLage({ lauf: { gaeste: ['baer'] }, raum: 5 });
  const drei = neueLage({ lauf: { gaeste: ['baer', 'hase', 'katze'] }, raum: 5 });
  const spaeter = neueLage({ lauf: { gaeste: ['baer'] }, raum: 3, schritte: ['P1.klingel'] });
  assert.equal(anlassSatz(P1.anlass[0], einer), 'Der Bär hat Hunger. Alle brauchen einen Teller.');
  assert.equal(anlassSatz(P1.anlass[0], drei), 'Der Bär, der Hase und die Katze haben Hunger. Alle brauchen einen Teller.');
  assert.equal(anlassSatz(P1.anlass[0], spaeter), 'Wir haben Hunger. Alle brauchen einen Teller.');
  assert.equal(anlassSatz(P1.anlass[1], spaeter), 'Der Bär hat Geburtstag. Wir decken festlich.');
});

test('Kommen und Gehen: kommt hält die Sitzreihenfolge, geht nimmt nur aus „da“', async () => {
  const { kommt, geht } = await import('../js/bausteine/gemeinsam.js');
  const lage = { personen: ['eule', 'kind', 'baer'], da: ['eule', 'baer'], spaeter: 'kind' };
  kommt(lage, 'kind');
  assert.deepEqual(lage.da, ['eule', 'kind', 'baer']);
  assert.equal(lage.spaeter, null);
  kommt(lage, 'igel');
  assert.deepEqual(lage.personen, ['eule', 'kind', 'baer', 'igel']);
  assert.deepEqual(lage.da, ['eule', 'kind', 'baer', 'igel']);
  geht(lage, 'baer');
  assert.deepEqual(lage.da, ['eule', 'kind', 'igel']);
  assert.deepEqual(lage.personen, ['eule', 'kind', 'baer', 'igel']);
});

test('Die Keks-Wörter: alte Perlen- und Matten-Sätze werden zu Keks-Sätzen', async () => {
  const { keksWorte } = await import('../js/vorhaben/picknick.js');
  assert.equal(keksWorte('Du hast eine Perle mehr.'), 'Du hast einen Keks mehr.');
  assert.equal(keksWorte('Das stimmt nicht.'), 'Da habe ich mich vertan.');
  assert.doesNotMatch(keksWorte('Leg die Perlen auf die Matte.'), /Perle|Matte/);
});

test('K1: Wer später kommt, ist der letzte Gast; wer geht, ist nie der, der gerade kam', () => {
  const lage = kreuzungsLage({ lauf: { gaeste: ['baer', 'hase'] }, raum: 5, schritte: ['K1.zaehlen', 'K1.kommt', 'K1.geht'] });
  assert.deepEqual(lage.da, ['eule', 'kind', 'baer']);
  assert.equal(lage.spaeter, 'hase');
  lage.da.push('hase');
  lage.kam = 'hase';
  assert.deepEqual(werGeht(lage), { gast: 'baer', kommtWieder: false });
  const allein = kreuzungsLage({ lauf: { gaeste: ['baer'] }, raum: 3, schritte: ['K1.zaehlen', 'K1.geht'] });
  assert.deepEqual(werGeht(allein), { gast: 'baer', kommtWieder: true });
  for (const raum of [3, 5]) {
    for (let start = 1; start <= 300; start += 1) {
      const l = zufallsLage(inhalt.vorhaben.K1, raum, zufallsquelle(start));
      assert.ok(l.personen.length <= raum, `${raum}: ${l.personen}`);
    }
  }
});

test('K1: Der Anlass grüßt, nennt die Gäste und den Grund des Tages', () => {
  const K1 = inhalt.vorhaben.K1;
  const zwei = kreuzungsLage({ lauf: { gaeste: ['baer', 'hase'] }, raum: 5 });
  const tag = { anlass: { gast: 'baer', grund: 'hunger', schluss: 0, form: 1 } };
  assert.equal(kreuzungsAnlass(K1.anlass[0], zwei, tag), 'Guten Morgen! Der Bär und der Hase kommen heute mit. Der Bär hat großen Hunger.');
  const einer = kreuzungsLage({ lauf: { gaeste: ['katze'] }, raum: 3 });
  assert.equal(kreuzungsAnlass(K1.anlass[0], einer), 'Guten Morgen! Die Katze kommt heute mit.');
  assert.equal(kreuzungsAnlass(K1.anlass[1], einer), 'Guten Morgen! Die Katze wartet schon auf der Bank.');
  assert.equal(morgenSatz(tag), 'Guten Morgen! Heute besucht uns der Bär. Er hat großen Hunger.');
});

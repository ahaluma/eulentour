// Sitzungen und der Zuschnitt des Orts auf gebaute Fragen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { inhalt } from '../inhalt/index.js';
import { neuerStand, beendeSitzung, STUNDE } from '../js/lernstand.js';
import { Spiel, sitzungsLage, naechsteSitzung, gebauterOrt, antwortArt, SO_ANTWORTEST_DU, zweiterVersuch, kuerze } from '../js/spiel.js';
import { KANN } from '../js/orte/picknick.js';
import { lade, speichere, leer } from '../js/speicher.js';

const MIN = 60000;

test('Sitzung: eine offene läuft weiter, nach ihrem Ende gilt die Pause von einer Stunde', () => {
  const s = neuerStand({ figur: 'dino', alter: 4 });
  const erste = sitzungsLage(s, 0, 10 * MIN);
  assert.deepEqual(erste, { id: 's1', endeUm: 10 * MIN, dauer: 10 * MIN, zeitlimit: true });
  assert.deepEqual(sitzungsLage(s, 4 * MIN, 10 * MIN), erste, 'zur Karte und zurück: dieselbe Sitzung');
  assert.equal(sitzungsLage(s, 30 * MIN, 10 * MIN), null, 'Zeit um, Pause läuft');
  assert.equal(s.sitzungen[0].ende, 10 * MIN, 'die liegen gelassene Sitzung wird geschlossen');
  assert.equal(sitzungsLage(s, 10 * MIN + STUNDE - 1, 10 * MIN), null);
  assert.equal(sitzungsLage(s, 10 * MIN + STUNDE, 10 * MIN).id, 's2');
});

test('Sitzung: ordentlich beendet, dann eine Stunde Pause', () => {
  const s = neuerStand({ figur: 'dino', alter: 4 });
  sitzungsLage(s, 0, 10 * MIN);
  beendeSitzung(s, 9 * MIN);
  assert.equal(sitzungsLage(s, 20 * MIN, 10 * MIN), null);
  assert.ok(sitzungsLage(s, 9 * MIN + STUNDE, 10 * MIN));
});

test('Der gebaute Ort enthält nur Fragen, die es gibt, und keine leeren Handlungen', () => {
  const ort = gebauterOrt(inhalt.ort.picknick, KANN);
  const fragen = ort.handlungen.flatMap((h) => h.fragen);
  assert.ok(fragen.length >= 28);
  for (const f of fragen) assert.ok(KANN.includes(f));
  for (const h of ort.handlungen) assert.ok(h.fragen.length > 0);
  assert.equal(inhalt.ort.picknick.handlungen.length, 12, 'der Inhalt selbst bleibt unverändert');
});

test('Speicher: lesen, schreiben, unlesbarer Stand', () => {
  const lager = { daten: {}, getItem(k) { return this.daten[k] ?? null; }, setItem(k, v) { this.daten[k] = v; } };
  assert.deepEqual(lade(lager), leer());
  const d = leer();
  d.profile.push({ figur: 'dino', zweite: false, stand: neuerStand({ figur: 'dino', alter: 4 }) });
  speichere(d, lager);
  assert.deepEqual(lade(lager), d);
  lager.daten.eulentour = '{kaputt';
  assert.deepEqual(lade(lager), leer());
});

test('Antwortform: Karten, Bilder, Seiten und Daumen werden je einmal eingeführt, Handlungen nicht', () => {
  assert.equal(antwortArt({ form: 'A3', karten: [] }), 'karten');
  assert.equal(antwortArt({ form: 'A3', waehle() {} }), 'bilder');
  assert.equal(antwortArt({ form: 'A2', dinge: true }), 'bilder');
  assert.equal(antwortArt({ form: 'A2' }), 'seiten');
  assert.equal(antwortArt({ form: 'JN' }), 'daumen');
  assert.equal(antwortArt({ form: 'H' }), null);
  for (const art of ['karten', 'bilder', 'seiten', 'daumen']) assert.ok(SO_ANTWORTEST_DU[art]);
});

test('Ohne Zeitlimit gibt es keine Pause, und nach jeder Sitzungslänge zählt eine neue Sitzung', () => {
  const MIN = 60000;
  const s = neuerStand({ alter: 4 });
  const mit = sitzungsLage(s, 0, 10 * MIN);
  assert.equal(mit.zeitlimit, true);
  assert.equal(sitzungsLage(s, 30 * MIN, 10 * MIN), null, 'mit Limit: Pause');
  const ohne = sitzungsLage(s, 30 * MIN, 10 * MIN, { zeitlimit: false });
  assert.ok(ohne, 'ohne Limit: sofort weiter');
  assert.notEqual(ohne.id, mit.id);
  assert.equal(ohne.zeitlimit, false);
  naechsteSitzung(s, ohne, 41 * MIN);
  assert.equal(s.sitzungen.length, 3);
  assert.equal(ohne.id, s.sitzungen.at(-1).id);
  assert.equal(ohne.endeUm, 51 * MIN);
  assert.equal(s.sitzungen[1].ende, 41 * MIN);
});

test('Jeder Ort hat einen Satz zum Vorstellen und einen zum Abschied (UX 10, 12)', async () => {
  const { ORT_SATZ } = await import('../js/spiel.js');
  const { inhalt } = await import('../inhalt/index.js');
  for (const id of Object.keys(inhalt.ort)) {
    assert.equal(ORT_SATZ[id]?.length, 2, id);
    for (const satz of ORT_SATZ[id]) assert.ok(satz.split(/\s+/).length <= 5, satz);
  }
});

// Eine Frage mit einer Attrappe der Bühne durchspielen: antworten ist die Reihe der Antworten des Kindes.
async function spieleFrage(q, antworten, opts) {
  const log = [];
  const s = {
    leere() {}, dran() {}, warte: async () => {}, wartend: null, eulenkopf: (a) => log.push(a),
    zeigeKarte: (i) => log.push(`karte ${i}`),
    zeigeLoesung: () => log.push('schild'),
    waehleKarte: async (karten, weg) => { log.push(`wahl weg=${weg}`); return antworten.shift(); },
    jaNein: async () => antworten.shift(),
  };
  const eule = { sag: async (t) => log.push(t), ruf() {}, ton: (t) => log.push(`ton ${t}`) };
  const spiel = Object.assign(Object.create(Spiel.prototype), {
    s, eule, raus: null, nurZeigen: true, stand: { profil: {} },
    fuehreEin() {}, achteAufStille: () => ({ aus() {} }),
  });
  const ok = await spiel.frage({ ...q, async vor() { log.push('vor'); }, async nach(_s, _e, r) { log.push(`nach ${r}`); }, async tu() { return antworten.shift(); } }, opts);
  return { ok, log, spiel };
}

test('Zweiter Versuch: nach dem ersten Fehler tritt die falsche Karte zurück, die Lösung kommt erst nach dem zweiten', async () => {
  const q = { form: 'A3', karten: [{ punkte: 1 }, { punkte: 2 }, { punkte: 3 }], richtig: 2 };
  const zwei = await spieleFrage(q, [0, 1]);
  assert.equal(zwei.ok, false, 'für den Lernstand zählt der erste Versuch');
  assert.deepEqual(zwei.log, ['vor', 'wahl weg=null', 'schaut', 'Schau noch mal.', 'wahl weg=0', 'schaut', 'karte 2', 'schild', 'nach false']);
  const dann = await spieleFrage(q, [0, 2]);
  assert.equal(dann.ok, false, 'auch wenn der zweite Versuch stimmt');
  assert.deepEqual(dann.log, ['vor', 'wahl weg=null', 'schaut', 'Schau noch mal.', 'wahl weg=0', 'ton richtig', 'nickt', 'nach true']);
  const gleich = await spieleFrage(q, [2]);
  assert.equal(gleich.ok, true);
  assert.deepEqual(gleich.log, ['vor', 'wahl weg=null', 'ton richtig', 'nickt', 'nach true']);
});

test('Zweiter Versuch: bei „Was passt nicht dazu?" bleiben alle drei Karten liegen', async () => {
  const q = { form: 'A3', alle: true, karten: [{}, {}, {}], richtig: 2 };
  const r = await spieleFrage(q, [0, 2]);
  assert.deepEqual(r.log, ['vor', 'wahl weg=null', 'schaut', 'Schau noch mal. Zwei sind gleich.', 'wahl weg=null', 'ton richtig', 'nickt', 'nach true']);
  for (const ort of ['tisch', 'perlen']) {
    const { erzeuge } = await import(`../js/orte/${ort}.js`);
    assert.equal(erzeuge('M1·Er', { raum: [3, 5], zufall: () => 0.3, kind: '' }).alle, true, ort);
  }
});

test('Zweiter Versuch: eine Handlung beginnt noch einmal von vorn; Ja/Nein und die Einstufung haben nur einen Versuch', async () => {
  const h = await spieleFrage({ form: 'H' }, [false, true]);
  assert.deepEqual(h.log, ['vor', 'schaut', 'Noch mal!', 'vor', 'ton richtig', 'nickt', 'nach true']);
  assert.equal(h.ok, false);
  const jn = await spieleFrage({ form: 'JN', richtig: true }, [false]);
  assert.deepEqual(jn.log, ['vor', 'schaut', 'schild', 'nach false']);
  const jnRichtig = await spieleFrage({ form: 'JN', richtig: true }, [true]);
  assert.deepEqual(jnRichtig.log, ['vor', 'ton richtig', 'nickt', 'schild', 'nach true'], 'der Daumen steht auch nach einer richtigen Antwort auf dem Schild');
  const stufe = await spieleFrage({ form: 'H' }, [false], { zweiter: false });
  assert.deepEqual(stufe.log, ['vor', 'schaut', 'schild', 'nach false']);
  assert.equal(zweiterVersuch({ form: 'A2' }), false);
});

test('Bei Ja/Nein fällt „Das stimmt (nicht).“ weg, der Grund bleibt', () => {
  assert.equal(kuerze('Fünf. Das stimmt nicht.'), 'Fünf.');
  assert.equal(kuerze('Der Hase ist der Vierte. Das stimmt.'), 'Der Hase ist der Vierte.');
  assert.equal(kuerze('Jetzt fangen beide gleich an. Der blaue Stock ist länger. Das stimmt nicht.'), 'Jetzt fangen beide gleich an. Der blaue Stock ist länger.');
  assert.equal(kuerze('Das stimmt.'), 'Das stimmt.', 'allein bleibt der Satz stehen');
});

test('Solange die Eule eine Ansage spricht, gilt sie als sprechend; ein einzelnes Zählwort sperrt nicht', async () => {
  const { Eule } = await import('../js/eule.js');
  const eule = new Eule({ tempo: 0.01 });
  assert.equal(eule.spricht, false);
  const ansage = eule.sag('Wie viele Kekse auf dem roten Teller?');
  assert.equal(eule.spricht, true);
  await ansage;
  assert.equal(eule.spricht, false);
  const wort = eule.sag('eins');
  assert.equal(eule.spricht, false, 'beim Mitzählen darf das Kind weiter tippen');
  await wort;
  const erste = eule.sag('Schau noch mal.');
  eule.ruf('Wie viele Kekse sind jetzt auf dem roten Teller und auf dem blauen Teller zusammen?');
  await erste;
  assert.equal(eule.spricht, true, 'die zweite Ansage läuft noch');
  eule.schweig();
  assert.equal(eule.spricht, false);
});

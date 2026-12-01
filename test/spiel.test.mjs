// Sitzungen und der Zuschnitt des Orts auf gebaute Fragen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { inhalt } from '../inhalt/index.js';
import { neuerStand, beendeSitzung, STUNDE } from '../js/lernstand.js';
import { Spiel, sitzungsLage, naechsteSitzung, gebauterOrt, antwortArt, SO_ANTWORTEST_DU, zweiterVersuch } from '../js/spiel.js';
import { KANN } from '../js/orte/picknick.js';
import { lade, speichere, leer } from '../js/speicher.js';
import { Abbruch } from '../js/buehne.js';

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
  assert.deepEqual(jn.log, ['vor', 'schaut', 'nach false'], 'kein Schild bei Ja/Nein');
  const jnRichtig = await spieleFrage({ form: 'JN', richtig: true }, [true]);
  assert.deepEqual(jnRichtig.log, ['vor', 'ton richtig', 'nickt', 'nach true']);
  const stufe = await spieleFrage({ form: 'H' }, [false], { zweiter: false });
  assert.deepEqual(stufe.log, ['vor', 'schaut', 'schild', 'nach false']);
  assert.equal(zweiterVersuch({ form: 'A2' }), false);
  const bilder = await spieleFrage({ form: 'A3', richtig: 1, waehle: async (_s, weg) => (weg == null ? 0 : 1) }, []);
  assert.deepEqual(bilder.log, ['vor', 'schaut', 'Schau noch mal.', 'ton richtig', 'nickt', 'nach true'], 'auch drei Bilder auf der Bühne haben einen zweiten Versuch');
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

test('Geschichte an jedem Ort: beim ersten Besuch mit dem Satz zum Ort, danach einmal je Sitzung kurz, mit dem Gast im Bild', async () => {
  const log = [];
  let lust = true;
  const s = {
    figurWahl: { figurId: 'hase' }, setzeGast: (id, ding) => log.push(`gast ${id} ${ding}`), zeigeBesuch: (an) => log.push(`besuch ${an}`), zeigeAbschluss: () => log.push('abschluss'),
    esseKekse: async () => log.push('essen'), leere() {}, zeigeMoebel() {}, abbrechen() {}, jaNein: async () => { log.push('daumen'); return lust; },
  };
  const eule = { sag: async (t) => log.push(t), schweig() {} };
  const spiel = Object.assign(Object.create(Spiel.prototype), { s, eule, ort: { id: 'picknick' }, stand: { profil: {} }, lage: { id: 's1' }, sichere() {}, zufall: () => 0 });
  await spiel.stelleOrtVor();
  // Am Picknick essen gleich am Anfang alle zusammen, dann geht der Gast; danach die Frage nach der Lust.
  assert.deepEqual(log, ['gast einhorn geschenk', 'besuch true', 'Wir machen ein Picknick! Gleich kommt das Einhorn. Es hat Geburtstag.', 'besuch false',
    'abschluss', 'Das Einhorn ist da! Alles Gute zum Geburtstag!', 'essen', 'Das Einhorn geht nach Hause. Tschüss!', 'Hast du Lust zu spielen?', 'daumen', 'Super!']);
  log.length = 0;
  await spiel.stelleOrtVor();
  assert.deepEqual(log, ['gast einhorn geschenk'], 'in derselben Sitzung kein zweites Mal, der Gast bleibt');
  spiel.lage = { id: 's2' };
  log.length = 0;
  await spiel.stelleOrtVor();
  // neue Sitzung: der nächste Gast und der nächste Grund der Reihenfolgen dieses Kindes
  assert.deepEqual(log.slice(0, 6), ['gast dino rucksack', 'besuch true', 'Gleich kommt der Dino. Er war lange wandern.', 'besuch false', 'abschluss', 'Der Dino ist da! Jetzt ruhen wir uns aus.']);
  log.length = 0;
  await spiel.schliesseAb();
  assert.deepEqual(log, [], 'am Picknick war der Abschluss schon am Anfang');
  // Dieselbe Engine an einem anderen Ort, mit dessen Bausteinen und eigener Reihenfolge; ohne Essen.
  log.length = 0;
  spiel.ort = { id: 'teich' };
  await spiel.stelleOrtVor();
  assert.equal(log.length, 7);
  assert.match(log[2], /^Wir gehen zum Teich! (Gleich kommt .*|Heute geht .* mit|.* kommt heute mit)\. [^?]*\.$/);
  assert.deepEqual(log.slice(4), ['Hast du Lust zu spielen?', 'daumen', 'Super!']);
  log.length = 0;
  await spiel.schliesseAb();
  assert.match(log[1], /^Schau! /);
  // Ein Kind, das den Ort von früher kennt (alter Spielstand), hört gleich die kurze Form.
  spiel.ort = { id: 'tisch' };
  spiel.stand.profil.gezeigt.orte.tisch = true;
  log.length = 0;
  await spiel.stelleOrtVor();
  assert.doesNotMatch(log[2], /Wir decken|Hilfst/);
  // Daumen runter: Die Eule geht mit dem Kind zur Karte.
  spiel.ort = { id: 'perlen' };
  lust = false;
  log.length = 0;
  await spiel.stelleOrtVor();
  assert.deepEqual(log.slice(-3), ['Hast du Lust zu spielen?', 'daumen', 'Schade. Dann bis bald!']);
  assert.equal(spiel.raus, 'karte');
  // Keine Antwort: Es geht einfach weiter, ohne Lob.
  spiel.raus = null;
  spiel.ort = { id: 'bauecke' };
  s.jaNein = async () => { log.push('daumen'); throw new Abbruch(); };
  log.length = 0;
  await spiel.stelleOrtVor();
  assert.deepEqual(log.slice(-2), ['Hast du Lust zu spielen?', 'daumen']);
  assert.equal(spiel.raus, null);
});

test('Raten, wer kommt: ab dem sechsten Besuch manchmal, ohne Wertung, und die Eule löst immer auf', async () => {
  const { rateGaeste } = await import('../js/geschichte.js');
  const folgen = { gastFolge: ['baer', 'dino', 'katze', 'einhorn', 'roboter'], grundFolge: ['hunger', 'ball', 'blumen', 'wandern', 'drachen', 'geburtstag'] };
  const spiele = async (nr, zufall, antwort) => {
    const log = [];
    const s = {
      figurWahl: { figurId: 'hase' }, setzeGast() {}, zeigeBesuch() {}, leere: () => log.push('leer'), warte: async () => {}, eulenkopf: (a) => log.push(a),
      waehleKarte: async (karten) => { log.push(`karten ${karten.length}`); return antwort(karten); },
      zeigeAbschluss() {}, esseKekse: async () => {}, zeigeMoebel() {}, jaNein: async () => true,
    };
    const eule = { sag: async (x) => log.push(x), ton: (x) => log.push(`ton ${x}`) };
    const stand = { profil: { gezeigt: { orte: { picknick: 's1' }, geschichten: { picknick: { sitzung: 's1', nr: nr - 1, ...folgen } } } } };
    const spiel = Object.assign(Object.create(Spiel.prototype), { s, eule, ort: { id: 'picknick' }, stand, lage: { id: 's2' }, sichere() {}, zufall });
    await spiel.stelleOrtVor();
    // bis zur Geschichte; danach essen alle, und die Eule fragt nach der Lust (eigener Test)
    return { log: log.slice(0, log.findIndex((x) => /Gleich kommt|Heute besucht/.test(x)) + 1), g: stand.profil.gezeigt.geschichten.picknick };
  };
  const immer = () => 0.1;
  // fünfter Besuch (nr 4): noch kein Raten
  assert.deepEqual((await spiele(4, immer, () => 0)).log, ['Gleich kommt der Roboter. Er bringt einen Drachen mit.']);
  // sechster Besuch (nr 5): richtig geraten
  const richtig = await spiele(5, immer, () => rateGaeste({ ...folgen, gast: 'baer' }, immer).richtig);
  assert.deepEqual(richtig.log, ['Wer kommt heute?', 'karten 3', 'ton richtig', 'nickt', 'leer', 'Ja! Gleich kommt der Bär. Er hat Geburtstag.']);
  // falsch geraten: kein Tadel, die Eule sagt einfach, wer kommt
  const falsch = await spiele(5, immer, () => (rateGaeste({ ...folgen, gast: 'baer' }, immer).richtig + 1) % 3);
  assert.deepEqual(falsch.log, ['Wer kommt heute?', 'karten 3', 'leer', 'Gleich kommt der Bär. Er hat Geburtstag.']);
  // manchmal heißt: nicht jedes Mal
  assert.deepEqual((await spiele(5, () => 0.9, () => 0)).log.includes('Wer kommt heute?'), false);
  // der richtige Gast ist immer unter den dreien, und es sind drei verschiedene
  for (let i = 0; i < 20; i += 1) {
    const { gaeste, richtig: r } = rateGaeste({ ...folgen, gast: 'katze' }, Math.random);
    assert.equal(gaeste[r], 'katze');
    assert.equal(new Set(gaeste).size, 3);
  }
});

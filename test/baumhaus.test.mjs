// Das geheime Baumhaus: Einladung, Reihenfolge der Spiele und die beiden Spiele gegen die Eule.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ladeEin, tagVon, naechstesSpiel, memoryPaare, merkeMemory, eulenzug, restKarten, kugelZiel, merkeKugeln, KUGELN, euleRaet, ketteLaenge, merkePerlen, klauHoechstens, spieleBaumhaus, SPIELE } from '../js/baumhaus.js';
import { Abbruch } from '../js/buehne.js';

function zufallsquelle(start) {
  let a = start * 2654435761;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('Einladung: nach der ersten Sitzung des Tages immer, nach jeder weiteren mit einem Drittel Wahrscheinlichkeit', () => {
  const zufall = zufallsquelle(5);
  const b = {};
  let weitere = 0;
  for (let tag = 1; tag <= 300; tag += 1) {
    const datum = `2026-12-${tag}`;
    assert.equal(ladeEin(b, zufall, datum), true, 'erste Sitzung des Tages');
    for (let i = 0; i < 10; i += 1) weitere += ladeEin(b, zufall, datum) ? 1 : 0;
  }
  const anteil = weitere / 3000;
  assert.ok(anteil > 0.3 && anteil < 0.37, `Anteil ${anteil}`);
  assert.equal(tagVon(new Date(2026, 10, 30, 23, 59).getTime()), '2026-11-30');
  assert.notEqual(tagVon(new Date(2026, 10, 30, 23, 59).getTime()), tagVon(new Date(2026, 11, 1, 0, 1).getTime()));
});

test('Das Baumhaus steht nicht auf der Karte', () => {
  assert.doesNotMatch(readFileSync(new URL('../inhalt/index.js', import.meta.url), 'utf8'), /baumhaus/);
});

test('Jedes Mal ein anderes Spiel, in einer festen Reihenfolge je Kind', () => {
  const b = {};
  const folge = Array.from({ length: 8 }, () => naechstesSpiel(b, zufallsquelle(3)));
  const n = Object.keys(SPIELE).length;
  folge.forEach((name, i) => {
    assert.ok(SPIELE[name]);
    if (i >= n) assert.equal(name, folge[i - n]);
    if (i) assert.notEqual(name, folge[i - 1]);
  });
});

test('Memory: leicht mit 3 Paaren, schwer mit 6; Dreijährige spielen immer leicht', () => {
  const b = {};
  assert.equal(memoryPaare(b, 5), 3);
  merkeMemory(b, 'kind');
  assert.equal(memoryPaare(b, 5), 6);
  assert.equal(memoryPaare(b, 3), 3);
  merkeMemory(b, 'gleich');
  assert.equal(memoryPaare(b, 5), 6);
  merkeMemory(b, 'eule');
  assert.equal(memoryPaare(b, 5), 3);
});

test('Die Eule deckt immer zwei verschiedene verdeckte Karten auf und findet ein bekanntes Paar nur manchmal', () => {
  const karten = [1, 2, 3, 1, 2, 3];
  const zufall = zufallsquelle(9);
  let paare = 0;
  for (let i = 0; i < 400; i += 1) {
    const [a, b] = eulenzug(karten, [0, 1, 3, 4, 5], new Set([0, 3]), zufall);
    assert.notEqual(a, b);
    assert.ok([0, 1, 3, 4, 5].includes(a) && [0, 1, 3, 4, 5].includes(b));
    if (karten[a] === karten[b]) paare += 1;
  }
  assert.ok(paare > 150 && paare < 330, `die Eule findet das bekannte Paar ${paare} von 400 Mal`);
});

// Eine Bühne nur aus Zählern: Das Kind tippt sofort, die Eule spricht ins Protokoll.
function probe(tippe) {
  const log = [];
  const auf = { doseKind: 0, doseEule: 0, dose5Kind: 0, dose5Eule: 0 };
  const automat = { drin: [], raus: 0, rein: 0 };
  const perlenStand = { geklaut: [] };
  const s = {
    log, zeigeMoebel() {}, stelle() {}, dran() {}, warte: async () => {}, leuchtePlatz() {},
    waehleAutomat: async () => true,
    zeigeAutomat: (farben) => { automat.drin = [...farben]; },
    kugelRaus: async (i, farbe) => { assert.equal(automat.drin[i], farbe); automat.raus += 1; },
    kugelRein: (i, farbe) => { automat.drin[i] = farbe; automat.rein += 1; },
    kugelWeg() {},
    deckeKette() {}, augenZu() {}, zeigeSterne() {}, gibZurueck: async () => {}, jaNein: async () => true,
    klaue: async (platz, beutel, n) => { perlenStand.geklaut.push(n); },
    klaueSelbst: async () => 1,
    waehleKarte: async () => 1,
    antworten: {},
    auf: (p) => ({ length: auf[p] }),
    lege: (p, n) => { auf[p] += n; },
    legeMemory(bilder) { this.offen = bilder.map(() => false); },
    dreheMemory(i, an) { this.offen[i] = an; },
    nimmMemory(nummern, wer) { log.push(`paar ${wer}`); },
    waehleMemory: async (erlaubt) => tippe(erlaubt),
  };
  const e = { sag: async (t) => log.push(t), ton() {} };
  return { s, e, log, auf, automat, perlenStand };
}

test('Kugelautomat: Blau für das Kind, Rot für die Eule, Gelb für keinen; wer zuerst das Ziel hat, gewinnt', async () => {
  for (const ziel of [5, 10]) {
    const sieger = { kind: 0, eule: 0 };
    let fragen = 0;
    let drehungen = 0;
    for (let start = 1; start <= 200; start += 1) {
      const { s, e, log, auf, automat } = probe();
      const ausgang = await spieleBaumhaus({ s, e, name: 'kugeln', zufall: zufallsquelle(start), ziel });
      sieger[ausgang] += 1;
      const [kind, eule] = ziel === 5 ? ['dose5Kind', 'dose5Eule'] : ['doseKind', 'doseEule'];
      assert.equal(auf[ausgang === 'kind' ? kind : eule], ziel);
      assert.ok(auf[kind] <= ziel && auf[eule] <= ziel);
      assert.equal(log[0], `Blau ist für dich, Rot ist für mich. Wer hat zuerst ${ziel === 5 ? 'fünf' : 'zehn'} Bälle?`);
      assert.match(log.at(-1), ausgang === 'kind' ? /Du hast gewonnen!/ : /Diesmal habe ich gewonnen\./);
      // Jede Drehung: ein Ball raus, ein Ball rein, es bleiben immer zwölf.
      assert.equal(automat.raus, automat.rein);
      assert.equal(automat.drin.length, 12);
      assert.equal(log.filter((x) => x === 'Blau! Für dich.').length, auf[kind]);
      assert.equal(log.filter((x) => x === 'Rot! Für mich.').length, auf[eule]);
      drehungen += automat.raus;
      const gefragt = log.filter((x) => x === 'Wie viele Bälle brauchst du noch?').length;
      assert.ok(gefragt <= 2, 'höchstens zweimal je Spiel');
      fragen += gefragt;
      log.forEach((x, i) => x === 'Wie viele Bälle brauchst du noch?' && assert.match(log[i + 1], /^(Ja, noch|Schau: Du brauchst noch) (einen Ball|[^ ]+ Bälle)\.$/));
    }
    assert.ok(sieger.kind > sieger.eule, `das Kind gewinnt öfter, weil mehr Blau im Automaten ist: ${JSON.stringify(sieger)}`);
    assert.ok(sieger.eule > 30, `die Eule gewinnt auch: ${JSON.stringify(sieger)}`);
    assert.ok(fragen > 60, 'die Eule fragt ab und zu');
    const mittel = drehungen / 200;
    assert.ok(mittel < (ziel === 5 ? 16 : 32), `im Mittel ${mittel} Drehungen bis ${ziel}`);
  }
});

test('Am Anfang sind zwölf Bälle im Automaten, in drei Farben', () => {
  assert.deepEqual(Object.keys(KUGELN), ['blau', 'rot', 'gelb']);
  assert.equal(Object.values(KUGELN).reduce((a, b) => a + b), 12);
});

test('Kugelautomat: leicht bis 5, schwer bis 10; Dreijährige spielen immer leicht', () => {
  const b = {};
  assert.equal(kugelZiel(b, 5), 5);
  merkeKugeln(b, 'kind');
  assert.equal(kugelZiel(b, 5), 10);
  assert.equal(kugelZiel(b, 3), 5);
  merkeKugeln(b, 'eule');
  assert.equal(kugelZiel(b, 5), 5);
});

test('Die Karten zur Frage nach dem Rest: drei verschiedene Zahlen bis zum Ziel, die richtige ist dabei', () => {
  for (const max of [5, 10]) {
    for (let rest = 1; rest < max; rest += 1) {
      const { zahlen, richtig } = restKarten(rest, max);
      assert.equal(zahlen[richtig], rest);
      assert.equal(new Set(zahlen).size, 3);
      assert.ok(zahlen.every((z) => z >= 1 && z <= max));
    }
  }
});

test('Perlen klauen: zwei Runden, jeder klaut zweimal, Sterne für richtiges Merken', async () => {
  for (const kette of [5, 10]) {
    const ausgaenge = { kind: 0, eule: 0, gleich: 0 };
    let eulenTreffer = 0;
    for (let start = 1; start <= 200; start += 1) {
      const zufall = zufallsquelle(start);
      const { s, e, log, perlenStand } = probe();
      // Das Kind tippt beim Raten eine zufällige Karte und klaut eine zufällige Zahl Perlen.
      s.waehleKarte = async (karten) => Math.floor(zufall() * karten.length);
      s.klaueSelbst = async () => 1 + Math.floor(zufall() * (kette - 1));
      const ausgang = await spieleBaumhaus({ s, e, name: 'perlen', zufall, kette });
      ausgaenge[ausgang] += 1;
      assert.equal(log.filter((x) => x === 'Wie viele Perlen habe ich geklaut?').length, 2);
      assert.equal(log.filter((x) => /^Hast du (eine Perle|[^ ]+ Perlen) geklaut\?$/.test(x)).length, 2);
      const sterneKind = log.filter((x) => x.endsWith('Ein Stern für dich!')).length;
      const sterneEule = log.filter((x) => x.endsWith('Ein Stern für mich.')).length;
      eulenTreffer += sterneEule;
      assert.equal(ausgang, sterneKind > sterneEule ? 'kind' : sterneKind < sterneEule ? 'eule' : 'gleich');
      assert.deepEqual(perlenStand.geklaut.every((n) => n >= 1 && n <= klauHoechstens(kette)), true);
      for (const x of log) assert.doesNotMatch(x, /undefined|null|NaN/);
    }
    assert.ok(eulenTreffer > 120 && eulenTreffer < 280, `die Eule liegt etwa jedes zweite Mal richtig: ${eulenTreffer} von 400`);
    assert.ok(ausgaenge.kind && ausgaenge.eule && ausgaenge.gleich, JSON.stringify(ausgaenge));
  }
});

test('Die Eule rät richtig oder um eins daneben, nie unter eins und nie über das Höchste', () => {
  const zufall = zufallsquelle(4);
  for (let i = 0; i < 500; i += 1) {
    const n = 1 + (i % 9);
    const rat = euleRaet(n, 9, zufall);
    assert.ok(Math.abs(rat - n) <= 1 && rat >= 1 && rat <= 9);
  }
});

test('Perlen klauen: leicht mit 5 Perlen, schwer mit 10; Dreijährige spielen immer leicht', () => {
  const b = {};
  assert.equal(ketteLaenge(b, 5), 5);
  merkePerlen(b, 'kind');
  assert.equal(ketteLaenge(b, 5), 10);
  assert.equal(ketteLaenge(b, 3), 5);
  merkePerlen(b, 'eule');
  assert.equal(ketteLaenge(b, 5), 5);
});

test('Memory: Alle Paare werden gefunden, und die Eule sagt am Ende, wer wie viele hat', async () => {
  for (const paare of [3, 6]) {
    for (let start = 1; start <= 30; start += 1) {
      const zufall = zufallsquelle(start);
      const { s, e, log } = probe((erlaubt) => erlaubt[Math.floor(zufall() * erlaubt.length)]);
      const ausgang = await spieleBaumhaus({ s, e, name: 'memory', zufall, paare });
      assert.equal(s.offen.length, 2 * paare);
      assert.ok(s.offen.every(Boolean), 'am Ende liegen alle Karten offen');
      assert.equal(log.filter((x) => x.startsWith('paar')).length, paare);
      const kind = log.filter((x) => x === 'paar kind').length;
      assert.equal(ausgang, kind > paare - kind ? 'kind' : kind < paare - kind ? 'eule' : 'gleich');
      assert.doesNotMatch(log.at(-1), /undefined|null/);
    }
  }
});

test('Geht das Kind mitten im Spiel weg, endet das Spiel ohne Fehler', async () => {
  const { s, e } = probe(() => { throw new Abbruch(); });
  assert.equal(await spieleBaumhaus({ s, e, name: 'memory', zufall: zufallsquelle(1), paare: 3 }), null);
});

test('Einladung am Ende der Sitzung: Die Eule fragt, und das Kind darf ablehnen', async () => {
  const { Spiel } = await import('../js/spiel.js');
  const jetzt = new Date(2026, 10, 30, 17, 0).getTime();
  const probiere = async (tag, antwort) => {
    const log = [];
    const s = { leere() {}, jaNein: async () => antwort, wartend: null };
    const spiel = Object.assign(Object.create(Spiel.prototype), { s, eule: { sag: async (t) => log.push(t) }, stand: { profil: { baumhaus: { tag } } }, sichere() {}, zufall: () => 0.99, jetzt: () => jetzt });
    return [await spiel.ladeInsBaumhaus(), log, spiel.stand.profil.baumhaus.tag];
  };
  assert.deepEqual(await probiere('2026-11-29', true), [true, ['Ich habe eine Idee. Spielst du mit mir im Baumhaus?'], '2026-11-30']);
  assert.deepEqual(await probiere('2026-11-29', false), [false, ['Ich habe eine Idee. Spielst du mit mir im Baumhaus?'], '2026-11-30']);
  assert.deepEqual(await probiere('2026-11-30', true), [false, [], '2026-11-30'], 'heute schon gespielt, und der Zufall sagt nein');
});

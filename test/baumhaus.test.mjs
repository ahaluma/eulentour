// Das geheime Baumhaus: Einladung, Reihenfolge der Spiele und die beiden Spiele gegen die Eule.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ladeEin, naechstesSpiel, memoryPaare, merkeMemory, eulenzug, restKarten, spieleBaumhaus, SPIELE } from '../js/baumhaus.js';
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

test('Einladung: nie zweimal hintereinander, spätestens nach vier Sitzungen ohne, im Mittel etwa jede dritte', () => {
  const zufall = zufallsquelle(5);
  const b = {};
  const folge = Array.from({ length: 3000 }, () => ladeEin(b, zufall));
  let ohne = 0;
  folge.forEach((ja, i) => {
    if (ja) assert.ok(!folge[i - 1], 'zwei Einladungen hintereinander');
    ohne = ja ? 0 : ohne + 1;
    assert.ok(ohne <= 4, 'zu lange keine Einladung');
  });
  const anteil = folge.filter(Boolean).length / folge.length;
  assert.ok(anteil > 0.25 && anteil < 0.4, `Anteil ${anteil}`);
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
  const auf = { doseKind: 0, doseEule: 0 };
  const s = {
    log, zeigeMoebel() {}, stelle() {}, dran() {}, warte: async () => {}, leuchtePlatz() {},
    waehleDing: async () => 0,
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
  return { s, e, log, auf };
}

test('Dose voll würfeln: Das Kind fängt an, keine Dose hat mehr als zehn, und wer zuerst voll ist, gewinnt', async () => {
  const sieger = { kind: 0, eule: 0 };
  let fragen = 0;
  for (let start = 1; start <= 200; start += 1) {
    const { s, e, log, auf } = probe();
    const ausgang = await spieleBaumhaus({ s, e, name: 'wuerfeln', zufall: zufallsquelle(start) });
    sieger[ausgang] += 1;
    assert.equal(auf[ausgang === 'kind' ? 'doseKind' : 'doseEule'], 10);
    assert.ok(auf.doseKind <= 10 && auf.doseEule <= 10);
    assert.equal(log[0], 'Wir würfeln Kekse. Wer hat die Dose zuerst voll?');
    assert.match(log.at(-1), ausgang === 'kind' ? /Du hast gewonnen!/ : /Diesmal habe ich gewonnen\./);
    const gefragt = log.filter((x) => x === 'Wie viele Kekse brauchst du noch?').length;
    assert.ok(gefragt <= 2, 'höchstens zweimal je Spiel');
    fragen += gefragt;
    // Nach jeder Frage sagt die Eule die Zahl, ob richtig oder falsch.
    log.forEach((x, i) => x === 'Wie viele Kekse brauchst du noch?' && assert.match(log[i + 1], /^(Ja, noch|Schau: Du brauchst noch) (einen Keks|[^ ]+ Kekse)\.$/));
  }
  assert.ok(sieger.kind > sieger.eule, `das Kind gewinnt öfter, weil es anfängt: ${JSON.stringify(sieger)}`);
  assert.ok(fragen > 100, 'die Eule fragt ab und zu');
});

test('Die Karten zur Frage nach dem Rest: drei Zahlen von 1 bis 10, die richtige ist dabei', () => {
  for (let rest = 1; rest <= 9; rest += 1) {
    const { zahlen, richtig } = restKarten(rest);
    assert.equal(zahlen[richtig], rest);
    assert.equal(new Set(zahlen).size, 3);
    assert.ok(zahlen.every((z) => z >= 1 && z <= 10));
  }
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
  const probiere = async (seit, antwort) => {
    const log = [];
    const s = { leere() {}, jaNein: async () => antwort, wartend: null };
    const spiel = Object.assign(Object.create(Spiel.prototype), { s, eule: { sag: async (t) => log.push(t) }, stand: { profil: { baumhaus: { seit } } }, sichere() {}, zufall: () => 0.99 });
    return [await spiel.ladeInsBaumhaus(), log, spiel.stand.profil.baumhaus.seit];
  };
  assert.deepEqual(await probiere(4, true), [true, ['Psst! Spielst du mit mir im Baumhaus?'], 0]);
  assert.deepEqual(await probiere(4, false), [false, ['Psst! Spielst du mit mir im Baumhaus?'], 0]);
  assert.deepEqual(await probiere(2, true), [false, [], 3], 'heute keine Einladung');
});

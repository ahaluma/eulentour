// Der Ablauf eines Tages (docs/umsetzung.md 5.8, Paket 1d) mit Attrappen für Bühne, Eule, Wegweiser und
// Vorhaben: Wer wählt, wohin es geht, wann die Eule müde wird und wann der Tag endet.
import test from 'node:test';
import assert from 'node:assert/strict';
import { inhalt } from '../inhalt/index.js';
import { neuerStand, TAG } from '../js/lernstand.js';
import { nachAlter } from '../js/einstufung.js';
import { merkeVorhaben, besuchtePlaetze } from '../js/tageszustand.js';
import { gebauteVorhaben } from '../js/vorhaben/index.js';
import { spieleTag, naechsterGang, beginneTag } from '../js/tag.js';

const GEBAUT = gebauteVorhaben(inhalt);

function zufallsquelle(start) {
  let a = start;
  return () => {
    a = (a * 1664525 + 1013904223) % 4294967296;
    return a / 4294967296;
  };
}

function neuesKind({ eingestuft = true } = {}) {
  const stand = neuerStand({ figur: 'dino', alter: 4 });
  nachAlter(inhalt, stand, 4);
  stand.profil.eingestuft = eingestuft;
  return stand;
}

// Eine Welt aus Attrappen. wahl(n, wege): was das Kind bei seiner n-ten Wahl antippt (Platz, 'heim' oder
// null); dauer: so viele Minuten dauert jedes Vorhaben; ende(id, n): was ein Vorhaben meldet.
function welt({ stand = neuesKind(), wahl = (n, wege) => wege.find((w) => w.gebaut)?.platz ?? 'heim', dauer = 3, ende = () => 'fertig', start = 1, minuten = 10, zeitlimit = true, uhr = { t: new Date(2027, 0, 4, 9).getTime() } } = {}) {
  const log = [];
  let imVorhaben = false;
  let kindWahlen = 0;
  const ui = {
    zeigeKreuzung: () => {},
    hell: () => {},
    kindWaehlt: async (s, e, { wege }) => {
      log.push('kind');
      return wahl(kindWahlen++, wege);
    },
    euleWaehlt: async (s, e, { ziel }) => {
      log.push('eule');
      return ziel;
    },
    gehe: async (s, e, nach) => log.push(`gehe ${nach}`),
    muede: async () => {
      assert.ok(!imVorhaben, 'müde mitten im Vorhaben');
      log.push('muede');
    },
    heim: async () => log.push('heim'),
    einladen: async () => {
      log.push('einladen');
      return true;
    },
    bleiben: async () => false,
  };
  const spiele = async ({ vorhaben, tag }) => {
    imVorhaben = true;
    log.push(`spiele ${vorhaben.id}`);
    uhr.t += dauer * 60000;
    merkeVorhaben(tag, vorhaben, []);
    imVorhaben = false;
    return { ende: ende(vorhaben.id, log.filter((x) => x.startsWith('spiele')).length), ergebnisse: [] };
  };
  const eule = { sag: async (satz) => log.push(`sagt ${satz}`) };
  const spieleEinmal = () => spieleTag({
    inhalt, stand, eule, neueBuehne: () => ({}), einstellungen: { minuten, zeitlimit }, jetzt: () => uhr.t, zufall: zufallsquelle(start),
    gebaut: GEBAUT, ui, spiele,
  });
  return { stand, log, uhr, spieleEinmal };
}

const wahlen = (log) => log.filter((x) => x === 'kind' || x === 'eule');

test('Das Kind wählt zuerst, danach wechselt die Wahl streng', async () => {
  for (let start = 1; start <= 20; start += 1) {
    const w = welt({ start, wahl: (n, wege) => (n < 3 ? wege.find((x) => x.gebaut).platz : 'heim') });
    await w.spieleEinmal();
    const folge = wahlen(w.log);
    assert.equal(folge[0], 'kind', `${start}: ${w.log}`);
    for (let i = 1; i < folge.length; i += 1) assert.notEqual(folge[i], folge[i - 1], `${start}: ${folge}`);
  }
});

test('Nie zweimal derselbe Platz hintereinander; ohne zweiten Ort geht es über die Kreuzung zurück', async () => {
  for (let start = 1; start <= 20; start += 1) {
    const w = welt({ start, minuten: 15 });
    await w.spieleEinmal();
    const b = w.stand.tag.besucht;
    for (let i = 1; i < b.length; i += 1) assert.notEqual(b[i], b[i - 1], `${start}: ${b}`);
    assert.ok(b.filter((p) => p === 'picknick').length >= 2, `${start}: ${b}`);
  }
});

test('Die Eule wird nie mitten im Vorhaben und nie vor dem zweiten Platz müde', async () => {
  // Jedes Vorhaben dauert länger als das ganze Zeitlimit: Sie wird trotzdem erst nach dem zweiten Platz müde.
  const w = welt({ dauer: 30 });
  assert.equal(await w.spieleEinmal(), 'muede');
  assert.ok(besuchtePlaetze(w.stand.tag) >= 2, w.stand.tag.besucht);
  assert.equal(w.log.at(-1), 'muede');
  assert.ok(!w.log.includes('einladen'), 'kein Baumhaus, wenn die Eule müde ist');
  assert.equal(w.stand.tag.muede, true);
  assert.equal(w.stand.tag.beendet, true);
});

test('Ohne Zeitlimit wird die Eule nie müde', async () => {
  const w = welt({ dauer: 30, zeitlimit: false, wahl: (n, wege) => (n < 2 ? wege.find((x) => x.gebaut).platz : 'heim') });
  const ende = await w.spieleEinmal();
  assert.ok(['heim', 'baumhaus'].includes(ende));
  assert.ok(!w.log.includes('muede'));
});

test('Heimgehen beendet den Tag, manchmal mit Einladung ins Baumhaus; heute geht es nicht weiter', async () => {
  const w = welt({ wahl: (n, wege) => (n === 0 ? wege.find((x) => x.gebaut).platz : 'heim') });
  assert.equal(await w.spieleEinmal(), 'baumhaus'); // die erste Einladung des Tages kommt immer
  assert.ok(w.log.includes('heim'));
  assert.equal(w.stand.tag.beendet, true);
  assert.equal(w.stand.tag.muede, false);
  const vorher = w.log.length;
  assert.equal(await w.spieleEinmal(), 'heim');
  assert.equal(w.log.length, vorher, 'ein beendeter Tag spielt nichts mehr');
});

test('Ein unterbrochener Tag geht am Wegweiser weiter, ohne den Morgen noch einmal', async () => {
  const w = welt({ ende: (id) => (id.startsWith('P') ? 'weg' : 'fertig') });
  assert.equal(await w.spieleEinmal(), 'weg');
  assert.equal(w.stand.tag.beendet, false);
  const k1 = w.log.filter((x) => x === 'spiele K1').length;
  const n = w.log.length;
  assert.equal(await w.spieleEinmal(), 'weg');
  const danach = w.log.slice(n);
  assert.ok(['kind', 'eule'].includes(danach[0]), `geht am Wegweiser weiter: ${danach}`);
  assert.equal(w.log.filter((x) => x === 'spiele K1').length, k1, 'K1 läuft nicht noch einmal');
  assert.ok(!danach.some((x) => x.startsWith('sagt Guten Morgen')));
});

test('Am nächsten Kalendertag beginnt ein neuer Tag mit neuen Gästen', async () => {
  const w = welt({ wahl: (n, wege) => (n === 0 ? wege.find((x) => x.gebaut).platz : 'heim') });
  await w.spieleEinmal();
  const gestern = w.stand.tag;
  w.uhr.t += TAG;
  const heute = beginneTag(w.stand, w.uhr.t, zufallsquelle(7));
  assert.notEqual(heute.datum, gestern.datum);
  assert.notEqual(heute.anlass.gast, gestern.anlass.gast, 'die Gäste kommen in fester Reihenfolge, jeden Tag ein anderer vorn');
  assert.deepEqual(heute.gespielt, []);
  assert.equal(heute.beendet, false);
  assert.ok(!heute.gaeste.includes('dino'), 'nie die Figur des Kindes');
  assert.equal(heute.gaeste[0], heute.anlass.gast);
});

test('Am allerersten Tag führt die Eule zur Wiese, dort läuft P2a mit der Einstufung; danach wählt das Kind', async () => {
  const w = welt({ stand: neuesKind({ eingestuft: false }) });
  await w.spieleEinmal();
  const ab = w.log.indexOf('eule');
  assert.ok(ab >= 0);
  assert.equal(w.log.slice(ab).find((x) => x.startsWith('spiele')), 'spiele P2a');
  assert.equal(wahlen(w.log)[1], 'kind', w.log);
});

test('Auf der Wiese ohne zweiten gebauten Ort geht der nächste Gang zur Kreuzung', () => {
  const stand = neuesKind();
  const tag = beginneTag(stand, new Date(2027, 0, 4, 9).getTime(), zufallsquelle(3));
  tag.platz = 'picknick';
  assert.deepEqual(naechsterGang(inhalt, stand, tag, { gebaut: GEBAUT, zufall: zufallsquelle(1) }), { art: 'zurueck' });
  tag.platz = 'kreuzung';
  const gang = naechsterGang(inhalt, stand, tag, { gebaut: GEBAUT, zufall: zufallsquelle(1) });
  assert.equal(gang.art, 'kind');
  assert.deepEqual(gang.wege.filter((x) => x.gebaut).map((x) => x.platz), ['picknick']);
});

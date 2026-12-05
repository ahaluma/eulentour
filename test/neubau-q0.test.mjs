// Paket Q0 des Neubaus (docs/architektur.md): Lernstand Version 3, Figuren, verbotene Laute, Stimmen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import * as L from '../js/lernstand.js';
import { lade, speichere, ladeNeubau, speichereNeubau, leerNeubau, NAME_NEUBAU } from '../js/speicher.js';
import { FIGUREN, FIGUREN_NEUBAU, gaesteNeubau, gaesteFuer, neuerTag, hoechstensGaeste } from '../js/tageszustand.js';
import { GAESTE, GAESTE_NEUBAU, ORTE, waehleGeschichte, erzaehle, grundSatz } from '../js/geschichte.js';
import { VERBOTENE_LAUTE, findeLaute, figurName, anrede } from '../js/sprache.js';
import { STIMMEN, ABSTAND_TONHOEHE, verschieden, klingtAnders, stimmeVon, waehleGeraetestimme } from '../js/stimmen.js';

function lagerMit(start = {}) {
  const m = new Map(Object.entries(start));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), m };
}

function zufallMit(saat) {
  let a = saat;
  return () => { a = (a * 1664525 + 1013904223) % 4294967296; return a / 4294967296; };
}

// ---------- Lernstand Version 3

test('leererStand liefert Version 3 mit Namen, Dino, gesehenen Sätzen und gezeigten Bewegungen', () => {
  const s = L.leererStand(' Mia ', { alter: 4 });
  assert.equal(s.version, 3);
  assert.equal(s.profil.name, 'Mia');
  assert.equal(s.profil.figur, 'dino');
  assert.equal(s.profil.alter, 4);
  assert.deepEqual(s.profil.gezeigt, { schritte: {}, bewegungen: {} });
  assert.deepEqual(s.saetze, {});
  assert.deepEqual([s.sitzungen, s.stand, s.tag], [[], {}, null]);
  assert.deepEqual(s.welt, L.neueWelt());
  assert.ok(L.istNeubauStand(s));
});

test('Der Name ist Pflicht', () => {
  for (const name of [undefined, '', '   ', 7]) assert.throws(() => L.leererStand(name), /Namen/);
});

test('Ein Stand anderer Version ist für den Neubau kein Stand', () => {
  assert.equal(L.istNeubauStand(L.neuerStand({ figur: 'dino', alter: 4 })), false);
  assert.equal(L.istNeubauStand({ version: 1, profil: { name: 'Mia' } }), false);
  assert.equal(L.istNeubauStand(null), false);
  assert.equal(L.istNeubauStand({ version: 3, profil: {} }), false);
});

test('Bewegungen und Sätze werden gemerkt', () => {
  const s = L.leererStand('Mia');
  assert.deepEqual(L.BEWEGUNGEN, ['tippen', 'ziehen', 'karten', 'daumen', 'weiter']);
  assert.equal(L.kenntBewegung(s, 'ziehen'), false);
  L.merkeBewegung(s, 'ziehen');
  assert.equal(L.kenntBewegung(s, 'ziehen'), true);
  assert.equal(L.kenntBewegung(s, 'karten'), false);
  assert.throws(() => L.merkeBewegung(s, 'wischen'), /Unbekannte Bewegung/);
  L.merkeSatz(s, 'P1.klingel.Er', 0);
  L.merkeSatz(s, 'P1.klingel.Er', 2);
  assert.deepEqual(s.saetze, { 'P1.klingel.Er': { n: 2, zuletzt: 2 } });
});

test('Die Regeln des Lernstands rechnen mit einem Stand der Version 3 wie bisher', async () => {
  const { inhalt } = await import('../inhalt/index.js');
  const s = L.leererStand('Mia', { alter: 4 });
  const key = L.alleSchluessel(inhalt)[0];
  assert.equal(L.istGemeistert(s, key), false);
  assert.equal(L.istOffen(inhalt, s, key), L.istOffen(inhalt, L.neuerStand({ figur: 'dino', alter: 4 }), key));
});

// ---------- Speicher: eigener Schlüssel, kein Import

test('Der Neubau beginnt leer, auch wenn ein alter Stand gespeichert ist, und lässt ihn liegen', () => {
  const lager = lagerMit();
  const alt = { ...lade(lager), profile: [{ stand: L.neuerStand({ figur: 'katze', alter: 5 }) }] };
  speichere(alt, lager);
  const vorher = lager.getItem('eulentour');
  assert.deepEqual(ladeNeubau(lager), leerNeubau());
  assert.equal(lager.getItem('eulentour'), vorher);
  assert.equal(lager.getItem(NAME_NEUBAU), null);
});

test('Der Neubau speichert unter eulentour-v3, und das alte Spiel sieht davon nichts', () => {
  const lager = lagerMit();
  const daten = leerNeubau();
  daten.profile.push({ stand: L.leererStand('Mia', { alter: 4 }) });
  speichereNeubau(daten, lager);
  assert.deepEqual([...lager.m.keys()], ['eulentour-v3']);
  assert.deepEqual(ladeNeubau(lager), daten);
  assert.deepEqual(lade(lager).profile, []);
});

test('Unter dem neuen Schlüssel zählt nur Version 3: Anderes und Unlesbares wird wie kein Stand behandelt', () => {
  const v2 = { version: 3, profile: [{ stand: L.neuerStand({ figur: 'dino', alter: 4 }) }, { stand: L.leererStand('Ben') }] };
  assert.deepEqual(ladeNeubau(lagerMit({ [NAME_NEUBAU]: JSON.stringify(v2) })).profile.map((p) => p.stand.profil.name), ['Ben']);
  assert.deepEqual(ladeNeubau(lagerMit({ [NAME_NEUBAU]: '{kaputt' })), leerNeubau());
  assert.deepEqual(ladeNeubau(lagerMit({ [NAME_NEUBAU]: JSON.stringify({ version: 1, profile: [] }) })), leerNeubau());
});

// ---------- Figuren

test('Neun Tiere und zehn Smileys stehen zur Wahl, jedes kann Spieler oder Gast sein', () => {
  assert.deepEqual(FIGUREN_NEUBAU, ['baer', 'dino', 'fuchs', 'hase', 'katze', 'eichhoernchen', 'igel', 'frosch', 'maus',
    'smiley', 'koenigin', 'koch', 'zauberer', 'clown', 'schlafmuetze', 'sportlerin', 'pirat', 'taucherin', 'astronautin']);
  assert.deepEqual(Object.keys(GAESTE_NEUBAU), FIGUREN_NEUBAU);
  assert.deepEqual(Object.keys(GAESTE), FIGUREN, 'die Liste des alten Spiels bleibt bis Q12');
});

test('Ein Tag mit einem Stand der Version 3 hat nur Gäste des Neubaus, nie den Dino, und hält die Grenzen ein', () => {
  for (let saat = 1; saat <= 200; saat += 1) {
    for (const raum of [3, 5, 10]) {
      const tag = neuerTag(L.leererStand('Mia'), Date.UTC(2026, 11, 1), zufallMit(saat), raum);
      assert.ok(tag.gaeste.length >= 1 && tag.gaeste.length <= hoechstensGaeste(raum), `${raum}: ${tag.gaeste}`);
      assert.ok(tag.gaeste.every((g) => g in GAESTE_NEUBAU), String(tag.gaeste));
      assert.equal(new Set(tag.gaeste).size, tag.gaeste.length);
    }
  }
});

test('Ein Tag des alten Spiels zieht wie bisher aus den alten Figuren', () => {
  const z = () => zufallMit(7);
  const alt = neuerTag(L.neuerStand({ figur: 'dino', alter: 4 }), 0, z(), 10);
  assert.deepEqual(alt.gaeste, gaesteFuer(10, 'dino', z()));
  assert.ok(alt.gaeste.every((g) => FIGUREN.includes(g)));
});

test('Jede Geschichte lässt sich mit den Gästen des Neubaus erzählen', () => {
  const alle = Object.keys(GAESTE_NEUBAU);
  for (const [ort, o] of Object.entries(ORTE)) {
    let letzte = null;
    const gesehen = new Set();
    for (let i = 0; i < 12; i += 1) {
      letzte = waehleGeschichte({ ort, figurId: 'dino', letzte, zufall: zufallMit(i + 1), alle });
      assert.ok(alle.includes(letzte.gast));
      gesehen.add(`${letzte.gast}/${letzte.grund}`);
      const g = erzaehle(letzte);
      for (const satz of [g.kurz, g.ende, g.tschuess, grundSatz(letzte)]) assert.doesNotMatch(satz, /\{|undefined/, `${ort}: ${satz}`);
    }
    assert.equal(gesehen.size, 12, `${ort}: Gast und Grund wiederholen sich erst nach zwölf Besuchen`);
    assert.equal(Object.keys(o.was).length, 6);
  }
});

test('Die Figuren haben Namen im Wer-, Wen- und Wem-Fall', () => {
  assert.equal(figurName('hase'), 'der Hase');
  assert.equal(figurName('hase', 'wen'), 'den Hasen');
  assert.equal(figurName('baer', 'wem'), 'dem Bären');
  assert.equal(figurName('eule', 'wem'), 'der Eule');
  assert.equal(figurName('eule', 'er'), 'sie');
  assert.equal(anrede('fuchs'), 'Fuchs');
  for (const f of ['eule', ...FIGUREN_NEUBAU]) for (const fall of ['wer', 'wen', 'wem', 'er']) assert.ok(figurName(f, fall));
  for (const [g, [wer, wen]] of Object.entries(GAESTE_NEUBAU)) assert.deepEqual([figurName(g), figurName(g, 'wen')], [wer, wen]);
  assert.equal(figurName('katze', 'er'), 'sie');
  assert.equal(anrede('eichhoernchen'), 'Eichhörnchen');
  assert.throws(() => figurName('einhorn'));
  assert.throws(() => figurName('hase', 'wessen'));
});

// ---------- Verbotene Laute

test('VERBOTENE_LAUTE ist die Liste aus dem Bauplan', () => {
  assert.deepEqual(VERBOTENE_LAUTE, ['Mmh', 'Mhm', 'Hm', 'Hmm', 'Psst', 'Pst', 'Aha', 'Oh', 'Oha', 'Ah', 'Tja', 'Puh', 'Uff', 'Ui', 'Hui',
    'Hoppla', 'Ups', 'Juhu', 'Hurra', 'Na', 'Ach', 'Och', 'Huch', 'Wow', 'Ähm']);
});

test('findeLaute findet Laute als ganze Wörter, groß oder klein, und nichts in anderen Wörtern', () => {
  assert.deepEqual(findeLaute('Mmh, lecker!'), ['Mmh']);
  assert.deepEqual(findeLaute('Oh! Na klar, psst.'), ['Oh', 'Na', 'Psst']);
  assert.deepEqual(findeLaute('Ähm, ach so.'), ['Ähm', 'Ach']);
  for (const l of VERBOTENE_LAUTE) assert.deepEqual(findeLaute(`${l}, das ist es.`), [l]);
  for (const satz of ['Der Hahn kräht nachts.', 'Ohne Achtung nah am Bach.', 'Das Ohr hört den Uhu.', 'Nach dem Essen wachen wir auf.', 'Hurrikan, Wowereit, Nase.']) {
    assert.deepEqual(findeLaute(satz), [], satz);
  }
});

// Alles, was in den Quelltexten wie ein gesprochener Satz aussieht: ein Text in Anführungszeichen, der
// groß beginnt und ein Leerzeichen oder Satzzeichen hat. SVG-Text zählt nicht.
function saetzeIn(text) {
  return [...text.matchAll(/(['`"„])((?:(?!\1)[^\n\\]|\\.)*)/g)].map((m) => m[2]).filter((s) => /^[A-ZÄÖÜ{$]/.test(s) && /[ .!?,]/.test(s) && !s.includes('<'));
}

function quelltexte(ordner) {
  const url = new URL(`../${ordner}/`, import.meta.url);
  return readdirSync(url, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? quelltexte(`${ordner}/${e.name}`) : e.name.endsWith('.js') ? [[`${ordner}/${e.name}`, readFileSync(new URL(e.name, url), 'utf8')]] : []);
}

test('Kein Satz im Spiel enthält einen verbotenen Laut', () => {
  let gezaehlt = 0;
  for (const [datei, text] of [...quelltexte('js'), ...quelltexte('inhalt')]) {
    if (datei === 'js/sprache.js') continue; // dort steht die Liste selbst
    for (const satz of saetzeIn(text)) {
      gezaehlt += 1;
      assert.deepEqual(findeLaute(satz), [], `${datei}: „${satz}“`);
    }
  }
  assert.ok(gezaehlt > 1000, `nur ${gezaehlt} Sätze gefunden`);
});

// ---------- Stimmen

test('Jede Figur hat eine Stimme, und sonst niemand', () => {
  assert.deepEqual(Object.keys(STIMMEN).sort(), ['eule', ...FIGUREN_NEUBAU].sort());
  for (const [figur, s] of Object.entries(STIMMEN)) {
    assert.ok(s.pitch >= 0 && s.pitch <= 2, `${figur}: Tonhöhe ${s.pitch}`);
    assert.ok(s.rate >= 0.5 && s.rate <= 1.5, `${figur}: Tempo ${s.rate}`);
  }
});

test('Die Werte sind die aus dem Bauplan', () => {
  assert.deepEqual({ ...STIMMEN }, {
    baer: { pitch: 0.5, rate: 0.7 }, frosch: { pitch: 0.6, rate: 1.25 }, fuchs: { pitch: 0.75, rate: 1.05 },
    eule: { pitch: 1.0, rate: 0.85 }, dino: { pitch: 1.25, rate: 1.0 }, katze: { pitch: 1.25, rate: 0.7 },
    eichhoernchen: { pitch: 1.4, rate: 1.3 }, igel: { pitch: 1.5, rate: 0.8 }, hase: { pitch: 1.8, rate: 1.15 }, maus: { pitch: 2.0, rate: 0.95 },
    smiley: { pitch: 0.75, rate: 0.8 },
    schlafmuetze: { pitch: 0.25, rate: 0.6 }, koch: { pitch: 0.25, rate: 0.9 }, zauberer: { pitch: 0.25, rate: 1.2 },
    pirat: { pitch: 0.5, rate: 1.0 }, astronautin: { pitch: 0.5, rate: 1.45 }, sportlerin: { pitch: 1.25, rate: 1.5 },
    koenigin: { pitch: 1.5, rate: 1.05 }, taucherin: { pitch: 1.75, rate: 0.6 }, clown: { pitch: 2.0, rate: 1.4 },
  });
});

test('Je zwei Figuren unterscheiden sich in Tonhöhe oder Tempo, jede klingt anders als die Eule', () => {
  const figuren = Object.keys(STIMMEN);
  for (const a of figuren) for (const b of figuren) if (a < b) assert.ok(verschieden(a, b), `${a} und ${b}`);
  for (const a of FIGUREN_NEUBAU) assert.ok(klingtAnders(a, 'eule'), a);
  assert.equal(ABSTAND_TONHOEHE, 0.25);
});

test('Der Gast klingt immer anders als der Spieler, und jedes Tier hat genug mögliche Gäste', () => {
  for (const ich of FIGUREN_NEUBAU) {
    const gaeste = gaesteNeubau(ich);
    assert.ok(gaeste.length >= 5, `${ich}: ${gaeste}`);
    assert.ok(!gaeste.includes(ich) && gaeste.every((g) => klingtAnders(g, ich)), ich);
    for (let saat = 1; saat <= 30; saat += 1) {
      const tag = neuerTag(L.leererStand('Mia', { tier: ich }), Date.UTC(2026, 11, 1), zufallMit(saat), 3);
      assert.ok(gaeste.includes(tag.gaeste[0]), `${ich}: ${tag.gaeste}`);
    }
  }
});

test('Eine Äußerung ohne Figur oder mit unbekannter Figur ist ein Fehler', () => {
  assert.equal(stimmeVon('hase'), STIMMEN.hase);
  for (const f of [undefined, null, '', 'einhorn']) assert.throws(() => stimmeVon(f), /Keine Stimme/);
});

test('Alle Figuren sprechen mit derselben Stimme des Geräts: der ersten lokalen deutschen, sonst der ersten deutschen', () => {
  const s = (name, lang, localService) => ({ name, lang, localService });
  assert.equal(waehleGeraetestimme([s('a', 'en-US', true), s('b', 'de-DE', false), s('c', 'de-DE', true), s('d', 'de-AT', true)]).name, 'c');
  assert.equal(waehleGeraetestimme([s('a', 'en-US', true), s('b', 'de_DE', false), s('c', 'de-CH', false)]).name, 'b');
  assert.equal(waehleGeraetestimme([s('a', 'en-US', true), s('x', 'den', true)]), null);
  assert.equal(waehleGeraetestimme([]), null);
  assert.equal(waehleGeraetestimme(undefined), null);
});

test('Elternmodus: Der Stand der Eltern liegt getrennt neben dem Kind und bleibt beim Laden erhalten', () => {
  const lager = lagerMit();
  const daten = leerNeubau();
  const kind = L.leererStand('Mia', { alter: 4 });
  daten.profile.push({ stand: kind });
  daten.eltern = { stand: L.leererStand('Papa', { alter: 6 }) };
  speichereNeubau(daten, lager);
  const wieder = ladeNeubau(lager);
  assert.equal(wieder.eltern.stand.profil.name, 'Papa');
  assert.deepEqual(wieder.profile.map((p) => p.stand.profil.name), ['Mia']);
  assert.deepEqual(wieder.profile[0].stand, kind);
  assert.equal(ladeNeubau(lagerMit({ [NAME_NEUBAU]: JSON.stringify({ ...daten, eltern: { stand: { kaputt: 1 } } }) })).eltern, null);
});

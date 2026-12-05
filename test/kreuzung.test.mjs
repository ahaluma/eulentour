// Paket Q5 (docs/stationen.md): die Kreuzung, K1 und der ganze Tag unter ?quer.
// Gespielt wird auf der Attrappe, ohne Bild.
import test from 'node:test';
import assert from 'node:assert/strict';
import { inhalt } from '../inhalt/index.js';
import * as L from '../js/lernstand.js';
import { nachAlter } from '../js/einstufung.js';
import { spieleVorhaben } from '../js/skript/ablauf.js';
import { pruefeRahmen } from '../js/skript/pruefer.js';
import { pruefeSatz } from '../js/skript/saetze.js';
import kreuzung, { SKRIPT, ZIELE } from '../js/stationen/kreuzung/K1.js';
import saetze from '../js/stationen/kreuzung/saetze.js';
import { WAHL_RUNDEN } from '../js/stationen/kreuzung/wegweiser.js';
import { spieleTagQuer, tagFuerNeubau, GEBAUT_TAG } from '../js/quer/tageslauf.js';
import { ausschnitte, feldSeite, ort, anordnung, SCHILDER, SCHILD, BREITE, HOEHE, LEISTE, Q } from '../js/quer/kulissen/kreuzung.js';
import { attrappeQuer, lies } from './hilfen.mjs';
// Diese Tests prüfen die Sätze der mittleren Sprachgruppe, auch bei Kindern unter 4 oder ab 6 (js/sprachgruppe.js).
const mittel = (s) => { s.profil.sprache = 'mittel'; return s; };

const S = L.SPIELER;
const zufallMit = (saat) => { let a = saat >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const neuerStand = (alter = 5) => { const s = mittel(L.leererStand('Mia', { alter })); nachAlter(inhalt, s, alter); return s; };
const text = (b) => b.gesprochen.map((g) => lies(g));

// ---------- Darstellung

test('Kreuzung: Die Schilder sind bei 800×360 mindestens 60 Pixel groß, überdecken sich nicht und liegen im Bild', () => {
  for (const [b, h] of [[800, 360], [1280, 720], [1024, 768]]) {
    const k = feldSeite(b, h), a = ausschnitte(b, h);
    assert.ok(Math.abs(a.nah[2] / a.nah[3] - b / h) < 1e-9, 'der Ausschnitt füllt den Bildschirm');
    assert.deepEqual(a.nah, a.weit);
    assert.ok(Math.abs(a.leiste - LEISTE * k) < 1e-9);
    assert.ok(SCHILD.b * k >= 60 && SCHILD.h * k >= 60, `${b}×${h}: ${SCHILD.b * k}×${SCHILD.h * k}`);
    const L0 = anordnung(), bb = { L: L0 };
    const felder = Object.keys(SCHILDER).map((p) => { const o = ort(`schild:${p}`, bb); return [o.x - o.rx, o.y - o.ry, o.x + o.rx, o.y + o.ry]; });
    for (const [i, f] of felder.entries()) {
      for (const g of felder.slice(i + 1)) assert.ok(f[2] <= g[0] || g[2] <= f[0] || f[3] <= g[1] || g[3] <= f[1], 'zwei Schilder überdecken sich');
      assert.ok(f[0] >= a.nah[0] && f[2] <= a.nah[0] + a.nah[2] && f[1] >= a.nah[1] && f[3] <= (HOEHE - LEISTE) * Q, 'ein Schild liegt außerhalb oder in der Leiste');
    }
    // Niemand in der Reihe steht vor einem Schild, und die beiden Enden des Wegs liegen im Bild.
    assert.ok(Math.max(...L0.reihe) * Q + 80 < Math.min(...felder.map((f) => f[0])));
    for (const s of ['links', 'rechts']) { const o = ort(`weg:${s}`, bb); assert.ok(o.x - o.rx >= 0 && o.x + o.rx <= BREITE * Q && o.rx * 2 * k / Q >= 60); }
  }
  // Links geht es nach Hause und zum Teich, rechts zur Wiese und zum Spielplatz.
  assert.deepEqual(Object.entries(SCHILDER).map(([p, s]) => `${p}:${s.zeigt}`), ['zuhause:links', 'teich:links', 'picknick:rechts', 'spielplatz:rechts']);
});

test('Kreuzung: Jeder Satz hält die Regeln; der Name steht nur in Fragen und Bitten', () => {
  for (const [k, liste] of Object.entries(saetze)) {
    for (const s of liste) {
      assert.deepEqual(pruefeSatz(s), [], `${k}: ${s}`);
      if (s.includes('{name}')) assert.match(s, /^\{name\}, .*\?$/u, k);
    }
  }
  assert.deepEqual(pruefeRahmen(kreuzung), []);
});

// ---------- K1

// Ein Besuch von K1. kind: die Schritte, die dem Spieler gehören. antwort: (m, a) => Wert oder null.
async function k1({ gast = 'hase', kind = [], antwort = () => null, saat = 1, irrt = false, alter = 5, frage = {}, sprache = 'mittel' } = {}) {
  const stand = neuerStand(alter), b = attrappeQuer(Array.from({ length: 60 }, () => antwort));
  const vorhaben = inhalt.vorhaben.K1, tag = { datum: '2026-12-02', gespielt: [], geuebt: {}, verlauf: [], gaeste: gast ? [gast] : [] };
  const schritte = vorhaben.schritte.map((s) => {
    const q = frage[s.id] ?? s.fragen[0], [id, p] = q.split('·'), f = inhalt.faehigkeit[id];
    return { id: s.id, wer: kind.includes(s.id) ? 'kind' : 'eule', frage: q, key: L.schluessel(id, f.zahlenraeume.length ? 5 : null), art: 'neu', fehlerDerEule: irrt, perspektive: p };
  });
  stand.profil.sprache = sprache;
  let lage;
  const r = await spieleVorhaben({
    inhalt, stand, tag, vorhaben, rollen: { raum: 5, schritte }, lauf: { gaeste: tag.gaeste, grau: ['teich', 'spielplatz'] }, buehne: b, skript: SKRIPT,
    rahmen: { ...kreuzung, anfang: (l, be) => { lage = l; kreuzung.anfang(l, be); } }, jetzt: () => 1000, zufall: zufallMit(saat),
  });
  return { r, b, lage, stand };
}

test('K1 läuft ohne Berührung durch: Jemand kommt vorbei, fragt nach dem Weg und geht wieder', async () => {
  for (let saat = 1; saat <= 30; saat += 1) {
    const gast = saat % 4 ? ['hase', 'baer', 'igel', 'fuchs'][saat % 4] : null;
    const { r, b, lage } = await k1({ gast, saat, kind: ['K1.kommt'] });
    assert.equal(r.ende, 'fertig');
    assert.deepEqual(r.ergebnisse, [], 'ohne Antwort wird nichts gewertet');
    const kr = lage.kr, P = lage.vorbei;
    assert.deepEqual(kr.da, ['eule', S, ...(gast ? [gast] : [])]);
    assert.notEqual(P, gast);
    assert.ok(P in b.wo && ['links', 'rechts'].includes(b.wo[P]), 'wer vorbeikam, ist wieder weg');
    assert.equal(b.wo[P], SCHILDER[lage.ziel].zeigt, 'er geht dorthin, wohin sein Schild zeigt');
    assert.ok(lage.ziel in ZIELE && lage.ziel !== 'picknick');
    // Die Frage ging mit Namen an den Spieler; danach zählt die Eule selbst nach.
    const t = text(b), n = gast ? 4 : 3;
    assert.ok(t.includes('Mia, wie viele sind wir jetzt?'));
    assert.ok(t.includes('Ich zähle uns.') && t.includes(`${['', '', '', 'Drei', 'Vier'][n]} sind wir.`), t.join(' | '));
    assert.ok(t.includes(`Jetzt sind wir wieder ${['', '', 'zwei', 'drei'][n - 1]}.`));
    // Der Gast wartet auf der Bank und stellt sich dazu.
    if (gast) assert.ok(b.rufe('geheZu').some((a) => a[0] === gast && a[1] === 'reihe:2'));
    // Niemand spricht den Spieler außerhalb einer Frage mit Namen an, und seine Figur nennt ihn nie.
    for (const g of b.gesprochen.filter((x) => x.text.includes('Mia'))) assert.ok(g.figur !== S && /^Mia, .*\?$/u.test(g.text), g.text);
  }
});

test('K1: Wer vorbeikommt, geht dorthin, wohin er den Weg gesucht hat, in jeder Sprachgruppe', async () => {
  const ziele = new Set();
  for (const sprache of ['klein', 'mittel', 'gross', 'schule']) {
    for (let saat = 1; saat <= 15; saat += 1) {
      const { b, lage } = await k1({ saat, sprache, kind: ['K1.kommt'] });
      const P = lage.vorbei, ziel = lage.ziel, seine = b.gesprochen.filter((g) => g.figur === P).map((g) => lies(g));
      ziele.add(ziel);
      assert.ok(seine.some((t) => t.includes(`Weg ${ZIELE[ziel][0]}`)), `${sprache}: ${seine.join(' | ')}`);
      // Sucht er den Weg zum Teich oder zum Spielplatz, sagt er beim Gehen nicht, dass er nach Hause geht.
      if (ziel !== 'zuhause') assert.ok(seine.every((t) => !/Hause/u.test(t)), `${sprache}, ${ziel}: ${seine.join(' | ')}`);
    }
  }
  assert.deepEqual([...ziele].sort(), Object.keys(ZIELE).sort(), 'alle Ziele kommen vor');
});

test('K1: Jeder Schritt kann dem Spieler gehören; passende Antworten werden gewertet, und die Zahlen stimmen mit der Szene', async () => {
  const passend = (m, a) => (m === 'karten' ? a[1].zaehlen.length : null);
  // zaehlen: Der Gast fragt, drei sind da.
  let x = await k1({ kind: ['K1.zaehlen'], antwort: passend });
  assert.ok(text(x.b).includes('Mia, wie viele sind wir heute?') && text(x.b).includes('Drei sind wir.'));
  assert.deepEqual(x.r.ergebnisse.map((e) => [e.schritt, e.key, e.perspektive, e.r]), [['K1.zaehlen', 'Z6@3', 'Er', 1]]);
  // kommt und geht: erst vier, dann wieder drei. Die drei Karten liegen aufsteigend um die passende Zahl.
  x = await k1({ kind: ['K1.kommt', 'K1.geht'], antwort: passend, alter: 7 });
  const karten = x.b.rufe('karten').map((a) => a[0]);
  assert.deepEqual(karten.map((k) => k.length), [3, 3]);
  assert.ok(karten[0].includes(4) && karten[1].includes(3) && karten.every((k) => k.every((z, i) => !i || z > k[i - 1]) && k[0] >= 1));
  assert.deepEqual(x.r.ergebnisse.map((e) => [e.schritt, e.r]), [['K1.kommt', 1], ['K1.geht', 1]]);
  assert.ok(text(x.b).includes('Vier sind wir.') && text(x.b).includes('Jetzt sind wir wieder drei.'));
  // Ohne Gast fällt die Frage des Gasts weg.
  x = await k1({ gast: null, kind: ['K1.zaehlen'], antwort: passend });
  assert.ok(!text(x.b).some((t) => t.includes('wie viele sind wir heute')));
  // richtung: Der Spieler zeigt, wo links oder rechts ist.
  for (const tipp of ['links', 'rechts']) {
    x = await k1({ kind: ['K1.richtung'], antwort: (m) => (m === 'tippe' ? `weg:${tipp}` : null), saat: 3, alter: 7 });
    const seite = SCHILDER[x.lage.ziel].zeigt, richtig = tipp === seite;
    assert.ok(text(x.b).includes(`Mia, wo ist ${seite}?`));
    assert.equal(text(x.b).includes(`Dort ist ${seite}.`), !richtig, 'nur nach einer unpassenden Antwort zeigt die Eule die Seite');
    assert.deepEqual(x.r.ergebnisse.map((e) => [e.schritt, e.key, e.r]), [['K1.richtung', 'R3', richtig ? 1 : 0]]);
    // Solange von links und rechts die Rede ist, stehen alle mit dem Rücken zum Spieler: Ihr Links ist sein Links.
    const p = x.b.protokoll, um = p.findIndex((e) => e.m === 'dreheUm' && e.a[1] !== false), zurueck = p.findLastIndex((e) => e.m === 'dreheUm' && e.a[1] === false);
    const satz = (t) => p.findIndex((e) => (e.m === 'sag' || e.m === 'gastSagt') && String(e.a.at(e.m === 'sag' ? 0 : 1)).includes(t));
    assert.ok(um >= 0 && um < satz('geht es nach') && satz(`wo ist ${seite}`) < zurueck);
    assert.ok(Object.keys(x.b.wo).every((w) => x.b.rueck[w] === false), JSON.stringify(x.b.rueck));
  }
});

test('K1.geht Vorhersagen: Bevor einer geht, sagt der Spieler, wie viele es dann sind; danach sind es wieder so viele wie vorher', async () => {
  for (let saat = 1; saat <= 12; saat += 1) {
    const gast = saat % 3 ? 'hase' : null, n = gast ? 3 : 2;
    for (const wahl of [n, n + 1, null]) {
      const x = await k1({ gast, saat, kind: ['K1.geht'], alter: 7, frage: { 'K1.geht': 'Z17·Vo' }, antwort: (m) => (m === 'karten' ? wahl : null) });
      const t = text(x.b), hier = `${saat} ${wahl}`;
      assert.equal(x.r.ende, 'fertig', hier);
      // Die Frage kommt, solange er noch da ist; die Karten zeigen die Zahl danach.
      const frage = t.indexOf('Mia, wie viele sind wir dann?'), weg = x.b.protokoll.findLastIndex((e) => e.m === 'geheZu');
      assert.ok(frage >= 0, hier);
      assert.ok(x.b.rufe('karten')[0][0].includes(n), hier);
      assert.ok(x.b.protokoll.findIndex((e) => (e.m === 'sag' || e.m === 'gastSagt') && String(e.a.at(e.m === 'sag' ? 0 : 1)).includes('wie viele sind wir dann')) < weg, hier);
      assert.ok(t.includes('Einer ist gekommen, und einer ist gegangen.'), hier);
      assert.ok(t.includes(`Jetzt sind wir wieder ${['zwei', 'drei'][n - 2]}. So viele wie vorher.`), hier);
      assert.ok(!t.includes('Mia, wie viele sind wir noch?'), hier);
      const e = x.r.ergebnisse.map((g) => [g.schritt, g.key.split('@')[0], g.perspektive, g.r]);
      assert.deepEqual(e, wahl == null ? [] : [['K1.geht', 'Z17', 'Vo', wahl === n ? 1 : 0]], hier);
    }
  }
});

test('K1: Die Eule verzählt sich nur, wenn sie sich selbst vergisst, und merkt es danach', async () => {
  // Sie vergisst sich: Sagt der Spieler Nein, merkt sie es selbst; sagt er Ja, sagt es der, der vorbeikam.
  let x = await k1({ kind: ['K1.verzaehlt'], irrt: true, antwort: (m) => (m === 'daumen' ? false : null) });
  let t = text(x.b);
  assert.ok(t.includes('Wir sind drei.') && t.includes('Mia, stimmt das?') && t.includes('Stimmt. Mich habe ich vergessen.') && !t.includes('Du hast dich selbst vergessen.'));
  assert.deepEqual(x.r.ergebnisse.map((e) => [e.schritt, e.perspektive, e.r]), [['K1.verzaehlt', 'Pr', 1]]);
  x = await k1({ kind: ['K1.verzaehlt'], irrt: true, antwort: (m) => (m === 'daumen' ? true : null) });
  t = text(x.b);
  assert.ok(t.indexOf('Du hast dich selbst vergessen.') > t.indexOf('Mia, stimmt das?') && t.includes('Vier sind wir.'));
  assert.equal(x.b.gesprochen.find((g) => g.text === 'Du hast dich selbst vergessen.').figur, x.lage.vorbei);
  assert.equal(x.r.ergebnisse[0].r, 0);
  // Sie zählt passend: Sagt der Spieler Nein, zählt sie noch einmal.
  x = await k1({ kind: ['K1.verzaehlt'], irrt: false, antwort: (m) => (m === 'daumen' ? false : null) });
  t = text(x.b);
  assert.ok(t.includes('Wir sind vier.') && t.includes('Ich zähle noch einmal.') && !t.includes('Stimmt. Mich habe ich vergessen.'));
  // Zählt der Spieler schon, wenn jemand kommt, zählt die Eule nicht auch noch.
  x = await k1({ kind: ['K1.kommt', 'K1.verzaehlt'] });
  assert.ok(!text(x.b).includes('Mia, stimmt das?'));
});

// ---------- Der ganze Tag

// Ein Kind am Tag: waehlt am Wegweiser das Schild `ziel` (oder nichts) und antwortet sonst nach Zufall.
function tageskind(ziel, saat = 1, stumm = false) {
  const z = zufallMit(saat + 77);
  return (m, a) => {
    if (m === 'tippe' && String(a[0][0]).startsWith('schild:')) return !ziel ? null : a[0].includes(`schild:${ziel}`) ? `schild:${ziel}` : a[0].find((x) => x !== 'schild:zuhause') ?? a[0][0];
    if (stumm) return null;
    if (m === 'karten') return a[0][Math.floor(z() * a[0].length)];
    if (m === 'daumen') return z() < 0.5;
    if (m === 'tippe') return a[0][Math.floor(z() * a[0].length)];
    if (m === 'ziehe') return { ding: a[0].at(-1), ziel: a[1][Math.floor(z() * a[1].length)], ort: null };
    return true;
  };
}
async function tag({ stand = neuerStand(), ziel = 'picknick', saat = 1, datum = '2026-12-02', stumm = false } = {}) {
  const b = attrappeQuer(Array.from({ length: 1200 }, () => tageskind(ziel, saat, stumm)));
  let t = Date.parse(`${datum}T08:00:00Z`);
  const ende = await spieleTagQuer({ inhalt, stand, buehne: b, minuten: 10, jetzt: () => (t += 500), zufall: zufallMit(saat) });
  return { ende, b, stand };
}

test('Ein ganzer Tag: Kreuzung, Wegwahl, Picknick, Teich, zurück, müde Eule, „Bis morgen“', async () => {
  let mitGast = 0, mitK1 = 0, heimGegangen = 0, daheim = 0;
  const besuche = {};
  // 60 Tage: Dass der Gast nach dem Picknick heimgeht, ist selten (etwa jeder zehnte müde Tag).
  for (let saat = 1; saat <= 60; saat += 1) {
    const { ende, b, stand } = await tag({ saat, stumm: saat % 5 === 0 });
    const t = text(b), d = stand.tag;
    assert.ok(d.beendet && d.neubau);
    assert.deepEqual([d.besucht[0], d.besucht[1]], ['kreuzung', 'picknick']);
    // Wer zu Hause bleibt, beendet den Tag dort: kein Abschied an der Kreuzung.
    if (ende === 'heim') {
      daheim += 1;
      // Danach lädt die Eule ins Baumhaus ein. Kommt der Spieler mit, endet der Tag dort.
      assert.ok(!d.muede && d.besucht.at(-1) === 'zuhause' && ['zuhause', 'baumhaus'].includes(b.station), `Saat ${saat}`);
      assert.ok(t.includes('Ich schlafe mich jetzt aus. Bis morgen.') && t.includes('Mia, spielst du mit mir im Baumhaus?') && t.at(-1).endsWith('Bis morgen.'), `Saat ${saat}`);
      continue;
    }
    assert.equal(ende, 'muede', `Saat ${saat}`);
    assert.ok(d.muede);
    assert.equal(d.besucht.at(-1), 'kreuzung');
    assert.equal(d.gespielt.filter((v) => v !== 'K1')[0], 'PK');
    assert.equal(new Set(d.gespielt).size, d.gespielt.length, 'kein Vorhaben läuft zweimal am Tag');
    for (const v of d.gespielt) besuche[v] = (besuche[v] ?? 0) + 1;
    assert.ok(d.gaeste.length <= 1);
    // Der Spieler wählt zuerst. Zur Wahl stehen die Wiese, der Spielplatz, der Teich und das Haus.
    const wahl = b.rufe('tippe').find((a) => String(a[0][0]).startsWith('schild:'));
    assert.deepEqual([...wahl[0]].sort(), ['schild:picknick', 'schild:spielplatz', 'schild:teich', 'schild:zuhause']);
    assert.ok(t.indexOf('Mia, wohin gehen wir?') < t.indexOf('Wir gehen zur Wiese.'));
    assert.equal(t.at(-1), 'Bis morgen.');
    assert.ok(t.includes('Da ist wieder der Wegweiser.') && t.includes('Morgen treffen wir uns wieder.'));
    assert.ok(b.rufe('geste').some((a) => a[0] === 'eule' && a[1] === 'gaehnen'), 'die Eule gähnt');
    // Am Ende ist die Kreuzung leer: Eule und Spieler sind nach Hause gegangen.
    assert.equal(b.station, 'kreuzung');
    assert.equal(b.wo.eule, 'links');
    assert.equal(b.wo[S], 'links');
    // K1 läuft nur mit Gast. Geht der Gast nach dem Picknick heim, kommen Eule und Spieler allein zurück.
    const gast = Object.keys(b.wo).find((f) => f !== 'eule' && f !== S) ?? null;
    if (d.gespielt.includes('K1')) mitK1 += 1;
    if (t.includes('Ich muss jetzt nach Hause. Tschüss.')) {
      heimGegangen += 1;
      assert.deepEqual(d.gaeste, []);
      assert.equal(gast, null, 'der Gast kommt nicht mit zurück zur Kreuzung');
    } else if (d.gaeste.length) {
      mitGast += 1;
      assert.equal(gast, d.gaeste[0]);
      assert.equal(b.wo[gast], 'rechts', 'der Gast verabschiedet sich und geht');
      assert.ok(t.includes('Ich gehe jetzt auch nach Hause.') && t.some((s) => /^Bis morgen, \p{L}+\.$/u.test(s)));
    }
    for (const g of b.gesprochen.filter((x) => x.text.includes('Mia'))) assert.ok(g.figur !== S && /Mia, .*[?.!]$/u.test(g.text), g.text);
  }
  assert.ok(mitGast >= 5 && mitK1 >= 10 && heimGegangen >= 2, `${mitGast} ${mitK1} ${heimGegangen}`);
  // Auch der Teich kommt an diesen Tagen vor, mit beiden Besuchen.
  assert.ok(besuche.T1 >= 5 && besuche.T2 >= 3, JSON.stringify(besuche));
});

test('Der Tag: Wer das Haus wählt und dort bleibt, beendet den Tag; wer nichts wählt, lässt den Tag offen, und er geht am Wegweiser weiter', async () => {
  // Das Haus: Alle gehen hin. Bleibt der Spieler dort, endet der Tag zu Hause.
  let x = await tag({ ziel: 'zuhause', saat: 3 });
  assert.equal(x.ende, 'heim');
  assert.ok(x.stand.tag.beendet && !x.stand.tag.muede);
  assert.equal(x.stand.tag.besucht[1], 'zuhause');
  assert.ok(text(x.b).at(-1).endsWith('Bis morgen.'));
  // Ein beendeter Tag beginnt nicht noch einmal: Niemand spricht.
  const wieder = await tag({ stand: x.stand, saat: 4 });
  assert.equal(wieder.ende, 'heim');
  assert.deepEqual(text(wieder.b), []);
  // Am nächsten Kalendertag beginnt ein neuer Tag.
  const morgen = await tag({ stand: x.stand, saat: 5, datum: '2026-12-03' });
  assert.ok(['muede', 'heim'].includes(morgen.ende));
  assert.equal(morgen.stand.tag.datum, '2026-12-03');

  // Keine Wahl: Die Eule bittet noch zweimal, dann ruht sie sich aus. Der Tag bleibt offen.
  x = await tag({ ziel: null, saat: 6 });
  assert.equal(x.ende, 'weg');
  assert.ok(!x.stand.tag.beendet);
  assert.equal(text(x.b).filter((t) => t === 'Mia, tippst du auf ein Schild?').length, WAHL_RUNDEN - 1);
  assert.equal(text(x.b).at(-1), 'Ich ruhe mich kurz aus.');
  // Nach dem Neuladen geht es am Wegweiser weiter: kein Morgen, kein K1 zum zweiten Mal.
  const gespielt = [...x.stand.tag.gespielt];
  const weiter = await tag({ stand: x.stand, ziel: 'picknick', saat: 7 });
  assert.ok(['muede', 'heim'].includes(weiter.ende));
  const t = text(weiter.b);
  assert.equal(t[0], 'Da ist wieder der Wegweiser.');
  assert.equal(t[1], 'Mia, wohin gehen wir?');
  assert.ok(!t.some((s) => s.startsWith('Guten Morgen')));
  assert.deepEqual(weiter.stand.tag.gespielt.slice(0, gespielt.length + 1), [...gespielt, 'PK']);
});

test('Der Tag im Neubau hat höchstens einen Gast aus den Figuren des Neubaus, und er bleibt über das Neuladen derselbe', () => {
  const gaeste = new Set();
  let ohne = 0;
  for (let saat = 1; saat <= 200; saat += 1) {
    const stand = neuerStand(), jetzt = Date.parse('2026-12-02T08:00:00Z');
    const d = tagFuerNeubau(stand, jetzt, zufallMit(saat));
    assert.ok(d.gaeste.length <= 1);
    if (!d.gaeste.length) ohne += 1;
    for (const g of d.gaeste) gaeste.add(g);
    assert.deepEqual(tagFuerNeubau(stand, jetzt + 3600000, zufallMit(saat + 1)).gaeste, d.gaeste);
  }
  assert.deepEqual([...gaeste].sort(), ['astronautin', 'baer', 'clown', 'frosch', 'fuchs', 'hase', 'igel', 'koch', 'koenigin', 'maus', 'pirat', 'schlafmuetze', 'smiley', 'taucherin', 'zauberer']); // der Dino klingt wie Katze, Eichhörnchen und Sportlerin
  assert.ok(ohne > 25 && ohne < 80, String(ohne));
  assert.deepEqual([...GEBAUT_TAG].sort(), ['H1', 'H2', 'H3', 'K1', 'PK', 'S1', 'S2', 'S3', 'S4', 'T1', 'T2', 'W1']);
});

// ---------- Warum die Eule nachprüft (js/gruendlich.js)

test('Am ersten Morgen erzählt die Eule die Nestgeschichte, am nächsten nicht mehr', async () => {
  const nest = 'Einmal habe ich gedacht, mein Nest ist leer.';
  const stand = neuerStand();
  let x = await tag({ stand, datum: '2026-12-02' });
  let t = text(x.b);
  assert.equal(t.filter((s) => s === nest).length, 1);
  assert.ok(t.indexOf(nest) < t.indexOf('Seitdem schaue ich lieber zweimal hin.') && t.indexOf(nest) < t.indexOf('Mia, wohin gehen wir?'));
  x = await tag({ stand, datum: '2026-12-03' });
  t = text(x.b);
  assert.ok(!t.includes(nest));
});

test('K1: Verzählt sich die Eule, sagt sie beim ersten Mal, warum sie lieber zweimal zählt', async () => {
  const x = await k1({ kind: ['K1.verzaehlt'], irrt: true, antwort: (m) => (m === 'daumen' ? false : null) });
  const t = text(x.b);
  assert.ok(t.indexOf('Darum zähle ich lieber zweimal.') > t.indexOf('Stimmt. Mich habe ich vergessen.'));
  // Zählt sie passend und der Spieler sagt Nein, prüft sie ohne Begründung.
  const y = await k1({ kind: ['K1.verzaehlt'], irrt: false, antwort: (m) => (m === 'daumen' ? false : null) });
  assert.ok(!text(y.b).includes('Darum zähle ich lieber zweimal.'));
});

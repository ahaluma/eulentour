// Paket Q6 (docs/stationen.md): der Teich mit T1 „Enten füttern“ und T2 „Über den Graben“.
// Gespielt wird auf der Attrappe, ohne Bild.
import test from 'node:test';
import assert from 'node:assert/strict';
import { inhalt } from '../inhalt/index.js';
import { modell } from '../inhalt/modell/index.js';
import * as L from '../js/lernstand.js';
import { nachAlter } from '../js/einstufung.js';
import { spieleVorhaben } from '../js/skript/ablauf.js';
import { pruefeSatz } from '../js/skript/saetze.js';
import saetze from '../js/stationen/teich/saetze.js';
import { TEICH } from '../js/quer/tageslauf.js';
import { EREIGNISSE } from '../js/stationen/teich/ereignisse.js';
import { FRAGEN_MAX } from '../js/stationen/teich/szene.js';
import { teichstelle, ort, WASSER, GRABEN } from '../js/quer/kulissen/teich.js';
import { feldSeite, Q, BREITE, HOEHE, LEISTE } from '../js/quer/kulissen/kreuzung.js';
import { MASS, BRETT_LAENGE } from '../js/quer/teichdinge.js';
import { SCHNITTSTELLE } from '../js/quer/buehne.js';
import { attrappeQuer, lies } from './hilfen.mjs';
// Diese Tests prüfen die Sätze der mittleren Sprachgruppe, auch bei Kindern unter 4 oder ab 6 (js/sprachgruppe.js).
const mittel = (s) => { s.profil.sprache = 'mittel'; return s; };

const S = L.SPIELER;
const zufallMit = (saat) => { let a = saat >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const text = (b) => b.gesprochen.map((g) => lies(g));
const ZAHL = ['', 'Eins', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun', 'Zehn'];

// Antworten. passend: Karten nach dem, was zu zählen ist; Füttern: jede Ente einmal.
const zufaellig = (saat) => { const z = zufallMit(saat + 99); return (m, a) => {
  if (m === 'karten' || m === 'tippe') return a[0][Math.floor(z() * a[0].length)];
  if (m === 'daumen') return z() < 0.5;
  if (m === 'ziehe') return { ding: a[0].at(-1), ziel: a[1][Math.floor(z() * a[1].length)], ort: null };
  return true;
}; };
const stumm = () => null;

// Ein Besuch. kind: die Schritte des Spielers (ohne Vorsilbe) oder 'alle'. frage: { Schritt: 'Z16·Vo' }.
async function besuch(id, { saat = 1, kind = [], antwort = stumm, gast = 'hase', raum = 5, alter = 7, stand = null, frage = {}, mehr = null } = {}) {
  stand ??= mittel(L.leererStand('Mia', { alter }));
  if (!stand.profil.eingestuft) nachAlter(inhalt, stand, alter);
  const vorhaben = inhalt.vorhaben[id], b = attrappeQuer(Array.from({ length: 300 }, () => antwort));
  const eigen = kind === 'alle' ? vorhaben.schritte.map((s) => s.id) : kind.map((x) => `${id}.${x}`);
  const schritte = vorhaben.schritte.map((s) => {
    const fr = frage[s.id.split('.')[1]] ?? s.fragen[0], [f, p] = fr.split('·'), fa = inhalt.faehigkeit[f];
    return { id: s.id, wer: eigen.includes(s.id) ? 'kind' : 'eule', frage: fr, key: L.schluessel(f, fa.zahlenraeume.length ? raum : null), art: 'neu', perspektive: p };
  });
  const tag = { datum: '2026-12-02', gespielt: [], geuebt: {}, verlauf: [], gaeste: gast ? [gast] : [] };
  let lage;
  const { rahmen, skript } = TEICH[id];
  const r = await spieleVorhaben({
    inhalt, stand, tag, vorhaben, rollen: { raum, schritte }, lauf: { gaeste: tag.gaeste }, buehne: b, skript, streng: true,
    rahmen: { ...rahmen, anfang: (l, be) => { lage = l; rahmen.anfang(l, be); if (mehr != null) l.t.mehr = mehr; } }, jetzt: () => 1000, zufall: zufallMit(saat),
  });
  return { r, b, lage, t: lage.t, stand, txt: text(b) };
}

// ---------- Sätze und Darstellung

test('Teich: Jeder Satz hält die Regeln; der Name steht nur in Fragen und Bitten', () => {
  for (const [k, liste] of Object.entries(saetze)) for (const s of liste) {
    assert.deepEqual(pruefeSatz(s), [], `${k}: ${s}`);
    if (s.includes('{name}')) assert.match(s, /^\{name\}, .*\?$/u, k);
  }
});

test('Teich: Enten, Buchten und Bretter liegen im Bild, und was man antippt oder trifft, ist groß genug', () => {
  for (const form of ['teich', 'graben']) {
    const k = teichstelle('hase', form), b = { L: k.LAYOUT }, px = feldSeite(800, 360) / Q;
    const drin = (o) => { const p = ort(o, b); assert.ok(p, o); assert.ok(p.x - p.rx >= 0 && p.x + p.rx <= BREITE * Q && p.y + p.ry <= (HOEHE - LEISTE) * Q + 1 && p.y - p.ry >= 0, `${form} ${o}: ${JSON.stringify(p)}`); return p; };
    if (form === 'teich') {
      const imWasser = (o) => { const p = drin(o); assert.ok(p.x > WASSER.x * Q && p.x < (WASSER.x + WASSER.b) * Q && p.y > WASSER.y * Q && p.y < (WASSER.y + WASSER.h) * Q, o); };
      for (let i = 0; i < 10; i += 1) for (const o of [`ente:vorn:${i}`, `ente:hinten:${i}`, `bucht:links:${i}`, `bucht:rechts:${i}`, `brotbrett:${i}`]) (o.startsWith('brot') ? drin : imWasser)(o);
      for (let i = 0; i < 20; i += 1) { imWasser(`schar:${i}`); imWasser(`ente:weit:${i}`); }
      for (let i = 0; i < 6; i += 1) imWasser(`kette:${i}`);
      // Über den Buchten kreisen Enten in der Luft, über dem Wasser und unter dem Bildrand.
      for (let i = 0; i < 10; i += 1) for (const o of [`flug:links:${i}`, `flug:rechts:${i}`]) { const p = drin(o); assert.ok(p.y < WASSER.y * Q, o); }
      // Die beiden Buchten überdecken sich nicht.
      const l = drin('bucht:links'), r = drin('bucht:rechts');
      assert.ok(l.x + l.rx < r.x - r.rx);
      for (const p of [l, r]) assert.ok(2 * p.rx * px >= 60 && 2 * p.ry * px >= 60);
      // Enten und Küken sind groß genug zum Treffen.
      for (const art of ['ente', 'kueken']) assert.ok(2 * MASS[art][0] * px >= 50 && 2 * MASS[art][1] * px >= 50, art);
    } else {
      // Der Graben liegt links, die Gruppe kommt von rechts. Nur das längste Brett reicht hinüber.
      const g = [(BREITE - GRABEN.x - GRABEN.b) * Q, (BREITE - GRABEN.x) * Q];
      assert.ok(k.LAYOUT.eule.x > g[1] && k.LAYOUT.spieler.x > g[1]);
      for (const j of [0, 1, 2]) {
        const p = drin(`ueber:${j}`);
        assert.equal(p.x - p.rx <= g[0] - 10 && p.x + p.rx >= g[1] + 10, j === 2, `Brett ${j}`);
        for (const i of [0, 1, 2]) drin(`lage:${i}:${j}`);
        const z = drin(`reihe:${j}`);
        assert.ok(2 * z.rx * px >= 60 && 2 * z.ry * px >= 50);
        assert.ok(drin(`drueben:${j}`).x < g[0]);
      }
      // Geordnet beginnen alle Bretter an derselben Linie.
      assert.equal(new Set([0, 1, 2].map((j) => { const p = ort(`lage:${j}:${j}`, b); return p.x + p.rx; })).size, 1);
      assert.ok(BRETT_LAENGE[0] < BRETT_LAENGE[1] && BRETT_LAENGE[1] < BRETT_LAENGE[2]);
    }
  }
  assert.ok(SCHNITTSTELLE.includes('schiebe') && SCHNITTSTELLE.includes('pause'));
});

// ---------- T1

test('T1 läuft ohne Berührung und mit beliebigen Antworten durch und endet, wie es begann', async () => {
  const kinder = ['alle', [], ['landen', 'mehr'], ['zerlegen', 'kueken', 'auseinander'], ['buchten', 'schar', 'tauchen'], ['schilf', 'brot']];
  const gesehen = new Set();
  for (let saat = 1; saat <= 90; saat += 1) {
    const kind = kinder[saat % kinder.length], raum = [3, 5, 10][saat % 3];
    const { r, b, t, txt } = await besuch('T1', { saat, kind, raum, gast: saat % 4 ? ['hase', 'baer', 'igel', 'fuchs'][saat % 4] : null, antwort: saat % 5 ? zufaellig(saat) : stumm });
    assert.equal(r.ende, 'fertig', `Saat ${saat}`);
    for (const e of t.ereignisse) gesehen.add(e);
    // Am Ende schwimmen nur die Enten weit draußen, und alle sind nach rechts gegangen.
    const rest = b.dinge.filter((d) => !(d.art === 'korb' && d.traeger === 'eule'));
    assert.ok(rest.every((d) => d.art === 'ente' && String(d.ort).startsWith('ente:weit:')), JSON.stringify(rest.filter((d) => d.art !== 'ente')));
    assert.equal(rest.length, t.enten.length);
    for (const w of Object.keys(b.wo)) assert.equal(b.wo[w], 'rechts');
    // Die erste Mathefrage geht mit Namen an den Spieler. Er wird zwei- bis dreimal gefragt, dazu höchstens
    // die Folgefrage nach dem fehlenden Brot.
    const fragen = txt.filter((x) => x.startsWith('Mia, '));
    assert.match(fragen[0], /^Mia, wie viele (Enten sind da|sind es|Enten sind es)\?$/);
    const folge = fragen.filter((x) => x === 'Mia, wie viele Brotstücke fehlen?').length;
    assert.ok(folge <= 1 && fragen.length - folge >= 2 && fragen.length - folge <= FRAGEN_MAX, `Saat ${saat}: ${fragen.join(' | ')}`);
    assert.ok(t.ereignisse.length >= 2 && t.ereignisse.length <= 3 && !(t.ereignisse.includes('kueken') && t.ereignisse.includes('schar')));
    // Nie zwei Fragen direkt hintereinander, und der Name fällt nur in Fragen. Die Figur des Spielers rechnet nicht von sich aus; sie sagt nur, was das Kind antippt.
    for (const [i, g] of b.gesprochen.entries()) {
      if (g.text.includes('Mia')) assert.ok(g.figur !== S && /^Mia, .*\?$/u.test(g.text), g.text);
      if (i && g.text.startsWith('Mia, ') && b.gesprochen[i - 1].text.startsWith('Mia, ')) assert.fail(`zwei Fragen hintereinander: ${g.text}`);
      if (g.figur === S && !g.antwort) assert.ok(!/sind es|sind da|sind wir|getaucht|im Schilf/.test(g.text) || g.text === 'Jetzt sind sie wieder oben.', g.text);
    }
    // Was die Eule am Ende zählt, stimmt mit dem Wasser überein.
    for (const m of b.gesprochen.filter((g) => !g.antwort).map((g) => g.text).join(' ').matchAll(/Jetzt sind es (\p{L}+)\./gu)) assert.ok(m[1] === 'mehr' || (ZAHL.map((z) => z.toLowerCase()).includes(m[1]) && m[1] !== 'eins'), m[0]);
  }
  assert.deepEqual([...gesehen].sort(), Object.keys(EREIGNISSE).sort());
});

test('T1: Das Füttern zeigt, ob das Brot reicht: genau, zu wenig oder eines übrig', async () => {
  // Der Spieler gibt jeder Ente genau ein Stück, solange vorn noch eine wartet.
  const jede = (m, a) => (m === 'ziehe' ? { ding: a[0].at(-1), ziel: a[1].find((e) => String(e.ort).startsWith('ente:vorn')) ?? a[1][0], ort: null } : m === 'karten' ? a[1].zaehlen?.length ?? a[0][0] : m === 'daumen' ? true : null);
  let x = await besuch('T1', { kind: ['brot'], mehr: 0, antwort: jede });
  assert.ok(x.txt.includes('Mia, reicht das Brot für alle Enten?') && x.txt.includes('Das Brot hat genau gereicht.') && !x.txt.includes('Die Ente hier hat noch nichts.'));
  assert.ok(x.r.ergebnisse.some((e) => e.schritt === 'T1.brot' && e.r === 1));
  // Eines zu wenig: Eine Ente wartet noch. Die Folgefrage kommt, die Eule holt Brot, und die Ente bekommt es.
  x = await besuch('T1', { kind: ['brot'], mehr: -1, antwort: jede });
  const t = x.txt;
  assert.ok(t.indexOf('Die Ente hier hat noch nichts.') < t.indexOf('Mia, wie viele Brotstücke fehlen?') && t.includes('Ein Brotstück fehlt.') && t.includes('Ich hole noch Brot aus der Tüte.'));
  assert.ok(!t.includes('Das Brot hat genau gereicht.'));
  assert.deepEqual(x.r.ergebnisse.filter((e) => e.schritt === 'T1.brot').map((e) => e.r), [0]);
  assert.ok(!t.slice(t.indexOf('Mia, wie viele Brotstücke fehlen?')).includes('Eins.'), 'nach der passenden Antwort zählt niemand nach');
  assert.equal(x.t.satt.length, x.t.n, 'am Ende hat jede Ente gefressen');
  // Eines zu viel: Es bleibt liegen, und die Eule hebt es auf. Die Tüte kommt dann in den Korb, nicht in den Müll.
  x = await besuch('T1', { kind: ['brot'], mehr: 1, antwort: (m, a) => (m === 'ziehe' && !a[1].some((e) => String(e.ort).startsWith('ente:vorn')) ? { weiter: true } : jede(m, a)) });
  assert.ok(x.txt.includes('Ein Brotstück ist noch da.') && x.txt.includes('Das heben wir auf.'));
  assert.ok(!x.b.rufe('packe').some((a) => a[1] === 'muell') && x.b.rufe('packe').some((a) => a[0].art === 'tuete' && a[1] === 'korb'));
  // Ohne Berührung hilft die Eule, und jede Ente bekommt etwas.
  x = await besuch('T1', { mehr: 0 });
  assert.ok(x.txt.includes('Ich helfe dir beim Füttern.') && x.t.satt.length === x.t.n);
  // Gehört der Schritt nicht dem Spieler, fragt die Eule den Gast.
  assert.ok(x.txt.includes('Reicht das Brot für alle Enten?') && x.txt.includes('Ich glaube, das reicht.') && !x.txt.includes('Mia, reicht das Brot für alle Enten?'));
});

test('T1: Jedes Ereignis fragt den Spieler passend und wertet nur, was im Inhalt beim Schritt steht', async () => {
  const erlaubt = (id) => inhalt.vorhaben.T1.schritte.find((s) => s.id === id).fragen.map((f) => f.split('·')[0]);
  const gefragt = {};
  for (let saat = 1; saat <= 120; saat += 1) {
    const schritt = ['landen', 'schilf', 'tauchen', 'mehr', 'zerlegen', 'buchten', 'kueken', 'auseinander', 'schar'][saat % 9];
    const fr = schritt === 'landen' ? { landen: ['Z16·An', 'Z16·Vo', 'Z16·Pr', 'Z17·Pr'][Math.floor(saat / 9) % 4] } : {};
    const { r, txt, t } = await besuch('T1', { saat, kind: [schritt], raum: 10, antwort: zufaellig(saat), frage: fr });
    assert.equal(r.ende, 'fertig');
    for (const e of r.ergebnisse) assert.ok(erlaubt(e.schritt).includes(e.key.split('@')[0]), `${e.schritt} wertet ${e.key}`);
    const ereignis = Object.keys(EREIGNISSE).find((e) => EREIGNISSE[e].includes(`T1.${schritt}`));
    assert.ok(t.ereignisse.includes(ereignis) || (ereignis === 'kueken' && t.ereignisse.includes('schar')), `${schritt}: ${t.ereignisse}`);
    for (const f of txt.filter((x) => x.startsWith('Mia, '))) gefragt[f.replace(/das \p{L}+\?$/u, 'das x?')] = true;
  }
  for (const f of ['Mia, wie viele Enten sind es jetzt?', 'Mia, wie viele sind es dann?', 'Mia, stimmt das?', 'Mia, wie viele sind im Schilf?', 'Mia, wie viele sind getaucht?', 'Mia, wo sind mehr Enten?',
    'Mia, wie viele sind dort?', 'Mia, gibst du jeder Bucht gleich viele?', 'Mia, welches Küken ist das x?', 'Mia, wie viele sind es?']) assert.ok(gefragt[f], f);
});

test('T1: Landen, Schilf und Buchten rechnen mit den Enten, die man sieht', async () => {
  for (let saat = 1; saat <= 60; saat += 1) {
    const { b, txt, t } = await besuch('T1', { saat, kind: ['landen', 'schilf', 'zerlegen'], raum: 10 });
    const s = txt.join(' | ');
    // Nach dem Landen oder Wegfliegen nennt die Eule die neue Zahl: Die Zahl davor war um eins oder zwei anders.
    const landen = s.match(/(da landet noch eine|da landen noch zwei|eine fliegt weg|zwei fliegen weg|Gleich landet eine|Gleich landen zwei)/u);
    if (landen) {
      const d = /zwei/.test(landen[1]) ? 2 : 1, plus = /land/.test(landen[1]);
      assert.equal(b.rufe('hole').filter((a) => a[0] === 'enteflug').length, plus ? d : 0);
      assert.ok(plus ? t.n + d <= 10 : t.n - d >= 2);
    }
    // Schilf: gesehen und versteckt ergeben zusammen alle.
    const sch = s.match(/(\p{L}+) Enten waren da\. (\p{L}+) sehe ich noch\./u), war = s.match(/(Eine war|(\p{L}+) waren) im Schilf\./u);
    if (sch) assert.equal(ZAHL.indexOf(sch[1]), (sch[2] === 'Eine' ? 1 : ZAHL.indexOf(sch[2])) + (war[2] ? ZAHL.indexOf(war[2]) : 1));
    // Zerlegen: Die beiden Teile ergeben zusammen alle, und sie sind nie gleich groß.
    const zer = s.match(/(\p{L}+) und (\p{L}+) sind zusammen (\p{L}+)\./u);
    if (zer) { const [a, c, m] = [ZAHL.indexOf(zer[1]), ZAHL.map((z) => z.toLowerCase()).indexOf(zer[2]), ZAHL.map((z) => z.toLowerCase()).indexOf(zer[3])]; assert.ok(a + c === m && a !== c, zer[0]); }
  }
});

// ---------- T2

test('T2 läuft ohne Berührung und mit beliebigen Antworten durch: Am Ende liegt das längste Brett über dem Graben', async () => {
  for (let saat = 1; saat <= 60; saat += 1) {
    const gast = saat % 4 ? ['hase', 'baer', 'igel', 'fuchs'][saat % 4] : null;
    const { r, b, t, txt } = await besuch('T2', { saat, kind: saat % 3 ? 'alle' : [], gast, antwort: saat % 5 ? zufaellig(saat) : stumm, frage: { stock: ['G1·Ma', 'G1·Er', 'G1·Vo', 'G1·Pr'][saat % 4] } });
    assert.equal(r.ende, 'fertig', `Saat ${saat}`);
    const bretter = b.dinge.filter((d) => d.art === 'brett');
    assert.deepEqual(bretter.map((d) => d.ort.replace(/^lage:\d/, 'lage')).sort(), ['lage:0', 'lage:1', 'ueber:2'], 'die beiden kurzen liegen auf der Wiese');
    for (const w of Object.keys(b.wo)) assert.equal(b.wo[w], 'links', 'alle sind drüben weitergegangen');
    assert.ok(txt.includes('Es liegt auf beiden Seiten.'));
    // Ein zu kurzes Brett wird wirklich ausprobiert und wieder zurückgelegt.
    if (txt.includes('Es ist zu kurz.')) assert.ok(txt.indexOf('Wir nehmen ein längeres.') > txt.indexOf('Es ist zu kurz.') && b.rufe('lege').some((a) => /^ueber:[01]$/.test(a[1])));
    // So viele Spuren, wie der Erste Schritte braucht.
    const n = b.dinge.filter((d) => d.art === 'spur').length;
    assert.equal(n, { hase: 5, baer: 3, igel: 5, fuchs: 4 }[gast] ?? 4);
    assert.ok(txt.includes(`${ZAHL[n]} Schritte waren es.`));
    const fragen = txt.filter((x) => x.startsWith('Mia, '));
    assert.ok(fragen.length >= 2 && fragen.length <= 3, fragen.join(' | '));
    for (const g of b.gesprochen.filter((x) => x.text.includes('Mia'))) assert.ok(g.figur !== S && /^Mia, .*\?$/u.test(g.text), g.text);
    for (const e of r.ergebnisse) assert.ok(['G1', 'G2', 'G5'].includes(e.key.split('@')[0]));
  }
});

test('T2: Der Spieler ordnet die Bretter und wählt das längste; beim nächsten Besuch sind sie wieder aufgeräumt', async () => {
  // Er legt jedes Brett in die Reihe mit seiner Nummer und tippt das längste an.
  const kann = (m, a) => {
    if (m === 'ziehe') { const d = a[0][0], j = BRETT_LAENGE.indexOf(BRETT_LAENGE[[0, 1, 2].find((i) => d.ort.startsWith('wirr') && true && a[1].includes(`reihe:${i}`) && i === d.nr - 1) ?? 0]); return { ding: d, ziel: `reihe:${d.nr - 1}`, ort: null, j }; }
    if (m === 'tippe') return a[0].find((d) => d.nr === 3);
    if (m === 'karten') return a[1].zaehlen.length;
    return null;
  };
  const x = await besuch('T2', { kind: 'alle', antwort: kann, alter: 7 });
  assert.ok(x.txt.includes('Mia, legst du sie der Länge nach hin?') && x.txt.includes('Jetzt sieht man es gut.') && !x.txt.includes('Das kurze zuerst.'));
  assert.ok(x.txt.includes('Mia, welches Brett reicht hinüber?') && !x.txt.includes('Es ist zu kurz.'));
  assert.deepEqual(x.r.ergebnisse.map((e) => [e.schritt, e.r]).filter(([s]) => s !== 'T2.schritte'), [['T2.ordnen', 1], ['T2.stock', 1]]);
  assert.ok(!x.txt.includes('Jemand hat die Bretter aufgeräumt.'));
  const wieder = await besuch('T2', { stand: x.stand, saat: 2 });
  assert.equal(wieder.txt[0], 'Jemand hat die Bretter aufgeräumt.');
  // Wählt er ein kurzes Brett, wird es ausprobiert.
  const kurz = await besuch('T2', { kind: ['stock'], antwort: (m, a) => (m === 'tippe' ? a[0].find((d) => d.nr === 1) : null) });
  assert.ok(kurz.txt.includes('Es ist zu kurz.') && kurz.r.ergebnisse.some((e) => e.schritt === 'T2.stock' && e.r === 0));
});

// ---------- Die neuen Fragearten (docs/stationen.md)

test('T1 Brot, Prüfen (Z5): Die Eule sagt, wie viele sie hinlegt; stimmt etwas nicht, wird nachgezählt', async () => {
  for (const mehr of [-1, 0, 1]) for (const daumen of [true, false]) {
    const x = await besuch('T1', { kind: ['brot'], mehr, frage: { brot: 'Z5·Pr' }, antwort: (m) => (m === 'daumen' ? daumen : null) });
    const hier = `${mehr} ${daumen}`, n = x.t.n;
    assert.equal(x.r.ende, 'fertig', hier);
    assert.ok(x.txt.includes(`Ich lege ${ZAHL[n]} Brotstücke hin.`) && x.txt.includes(`Mia, liegen da ${ZAHL[n].toLowerCase()} Brotstücke?`), hier);
    assert.ok(!x.txt.includes('Mia, reicht das Brot für alle Enten?'), hier);
    // Geprüft wird nur, wenn etwas nicht stimmt: ihre Zahl oder die Antwort (docs/sprache.md, „Prüfen statt glauben“).
    const geprueft = !(mehr === 0 && daumen);
    assert.equal(x.txt.includes(n + mehr === 1 ? 'Ein Brotstück.' : `${ZAHL[n + mehr]} Brotstücke.`), geprueft, hier);
    assert.equal(x.txt.includes('Das prüfen wir.'), geprueft, hier);
    assert.equal(x.txt.includes('Das stimmt.'), mehr === 0 && !daumen, hier);
    assert.equal(x.txt.includes('Da habe ich eines zu wenig hingelegt.'), mehr < 0, hier);
    assert.equal(x.txt.includes('Da habe ich eines zu viel hingelegt.'), mehr > 0, hier);
    const e = x.r.ergebnisse.filter((y) => y.schritt === 'T1.brot');
    assert.deepEqual(e.map((y) => [y.key.split('@')[0], y.r]), [['Z5', daumen === (mehr === 0) ? 1 : 0]], hier);
    assert.equal(x.t.satt.length, n, hier);
  }
});

test('T1 Landen, Prüfen: Stimmt die Zahl des Gasts nicht, prüft die Eule oder der Gast; ab fünf mit Regel', async () => {
  const wer = new Set();
  let regel = 0, ohne = 0;
  for (let saat = 1; saat <= 60; saat += 1) {
    const daumen = saat % 2 === 0, gruppe = saat % 3 ? 'mittel' : 'gross';
    const stand = L.leererStand('Mia', { alter: 7 });
    stand.profil.sprache = gruppe;
    const x = await besuch('T1', { saat, stand, kind: ['landen'], raum: 10, frage: { landen: ['Z16·Pr', 'Z17·Pr'][saat % 2] }, antwort: (m) => (m === 'daumen' ? daumen : null) });
    assert.equal(x.r.ende, 'fertig');
    const e = x.r.ergebnisse.find((y) => y.schritt === 'T1.landen');
    if (!e) continue;
    const behauptet = x.b.gesprochen.find((g) => /^Jetzt sind es \p{L}+\.$/u.test(lies(g))), passt = (e.r === 1) === daumen;
    assert.ok(behauptet);
    const i = x.b.gesprochen.findIndex((g) => lies(g) === 'Das prüfen wir.');
    assert.equal(i >= 0, !(passt && daumen), x.txt.join(' | '));
    if (i < 0) { ohne += 1; continue; }
    wer.add(x.b.gesprochen[i].figur);
    if (x.txt.some((t) => /waren da, (eine|zwei) (ist|sind) (dazugekommen|weggeflogen)/u.test(t))) { regel += 1; assert.equal(gruppe, 'gross'); }
  }
  assert.ok(ohne > 0 && regel > 0 && wer.size === 2, `${ohne} ${regel} ${[...wer]}`);
});

test('T1 Schilf, Prüfen (Z15): Jemand vermutet, wie viele im Schilf sind; danach kommen sie heraus', async () => {
  let ja = 0, nein = 0;
  for (let saat = 1; saat <= 40; saat += 1) {
    const gast = saat % 3 ? 'baer' : null;
    const x = await besuch('T1', { saat, gast, kind: ['schilf'], raum: 3, frage: { schilf: 'Z15·Pr' }, antwort: (m) => (m === 'daumen' ? saat % 2 === 0 : null) });
    assert.equal(x.r.ende, 'fertig');
    const s = x.txt.join(' | '), vermutet = s.match(/Ich glaube, (eine ist|(\p{L}+) sind) im Schilf\./u), war = s.match(/(Eine war|(\p{L}+) waren) im Schilf\./u);
    assert.ok(vermutet && war && s.indexOf(vermutet[0]) < s.indexOf('Mia, stimmt das?') && s.indexOf('Mia, stimmt das?') < s.indexOf(war[0]), s);
    assert.ok(!s.includes('Mia, wie viele sind im Schilf?'));
    const v = war[2] ? ZAHL.map((z) => z.toLowerCase()).indexOf(war[2].toLowerCase()) : 1, g = vermutet[2] ? ZAHL.map((z) => z.toLowerCase()).indexOf(vermutet[2]) : 1;
    if (g === v) ja += 1; else nein += 1;
    const e = x.r.ergebnisse.filter((y) => y.schritt === 'T1.schilf');
    assert.deepEqual(e.map((y) => [y.key.split('@')[0], y.r]), [['Z15', (saat % 2 === 0) === (g === v) ? 1 : 0]], s);
    // Geprüft wird nur, wenn die Vermutung oder die Antwort nicht stimmt.
    assert.equal(s.includes('Das prüfen wir.'), !(g === v && saat % 2 === 0), s);
  }
  assert.ok(ja && nein);
});

test('T1 Buchten, Vorhersagen (Z1): Die Enten kreisen über den Buchten; erst nach der Antwort landen sie', async () => {
  for (let saat = 1; saat <= 30; saat += 1) {
    const x = await besuch('T1', { saat, kind: ['mehr'], raum: [5, 10][saat % 2], frage: { mehr: 'Z1·Vo' }, antwort: (m, a) => (m === 'tippe' ? a[0][saat % 2] : null) });
    assert.equal(x.r.ende, 'fertig');
    const s = x.txt, q = s.indexOf('Mia, wo werden mehr Enten schwimmen?');
    assert.ok(q > s.indexOf('Gleich landen sie in den Buchten.') && s.indexOf('Gleich landen sie in den Buchten.') > s.findIndex((t) => /^Schaut?, sie fliegen auf\.$/.test(t)), s.join(' | '));
    assert.ok(!s.includes('Mia, wo sind mehr Enten?') && s.slice(q).some((x) => x === 'In dieser Bucht sind mehr.' || x === 'Hier werden mehr schwimmen.'));
    // Vor der Frage ist noch keine Ente in einer Bucht gelandet; über der einen Bucht kreisen mindestens doppelt so viele.
    const vorher = x.b.rufe('schiebe').filter((a) => String(a[1]).startsWith('flug:'));
    const l = vorher.filter((a) => a[1].startsWith('flug:links')).length, r = vorher.length - l;
    assert.ok(Math.max(l, r) >= 2 * Math.min(l, r) && Math.min(l, r) >= 1, `${l} ${r}`);
    // Am Ende schwimmen alle wieder als Enten draußen.
    assert.ok(x.b.dinge.filter((d) => d.art === 'enteflug').length === 0);
    const e = x.r.ergebnisse.filter((y) => y.schritt === 'T1.mehr');
    assert.deepEqual(e.map((y) => y.key), ['Z1']);
  }
});

test('T1 Küken, Vorhersagen (Z7): Die Anzahl ist bekannt; erst nach der Antwort schwimmen die Küken auseinander', async () => {
  for (let saat = 1; saat <= 20; saat += 1) {
    const x = await besuch('T1', { saat, kind: ['auseinander'], raum: [3, 5, 10][saat % 3], frage: { auseinander: 'Z7·Vo' }, antwort: (m, a) => (m === 'karten' ? a[0][saat % 3] : null) });
    assert.equal(x.r.ende, 'fertig');
    const s = x.txt.join(' | '), c = Number(s.match(/Es sind (\d+|\p{L}+) Küken\./u) ? 1 : 0);
    assert.ok(c, s);
    const q = s.indexOf('Mia, wie viele Küken sind es dann?');
    assert.ok(q > s.indexOf('Es sind') && q > s.indexOf('Gleich schwimmen sie auseinander.') && s.slice(q).includes('Es sind gleich viele geblieben.'), s);
    assert.ok(!s.includes('Jetzt sind es mehr.'));
    const e = x.r.ergebnisse.filter((y) => y.schritt === 'T1.auseinander');
    assert.deepEqual(e.map((y) => y.key.split('@')[0]), ['Z7']);
  }
});

test('T1: Jede gewertete Antwort landet auch im Wissensstand der Steuerung', async () => {
  let gewertet = 0, eingetragen = 0;
  const fehlt = new Set();
  for (let saat = 1; saat <= 90; saat += 1) {
    const schritt = ['landen', 'schilf', 'tauchen', 'mehr', 'zerlegen', 'buchten', 'kueken', 'auseinander', 'schar'][saat % 9];
    const { r, stand } = await besuch('T1', { saat, kind: [schritt], raum: 10, antwort: zufaellig(saat) });
    gewertet += r.ergebnisse.length;
    const n = Object.values(stand.wissen ?? {}).reduce((s, a) => s + a.length, 0);
    eingetragen += n;
    if (n < r.ergebnisse.length) for (const e of r.ergebnisse) fehlt.add(`${e.schritt} ${e.key}·${e.perspektive}`);
    for (const [f, a] of Object.entries(stand.wissen ?? {})) for (const x of a) assert.ok(modell.fragenJe[f].includes(`${f}·${x.p}`), `${f}·${x.p}`);
  }
  assert.ok(gewertet > 0);
  assert.equal(eingetragen, gewertet, [...fehlt].join(', '));
});

test('T1: Prüft die Eule, fragt ein ungeduldiger Gast einmal, warum; vor der Nestgeschichte und beim geduldigen Gast nie', async () => {
  const warum = /^Warum (prüfst du das|willst du das prüfen)\?$/u, ei = 'Ich will es ganz sicher wissen. Wie damals bei meinem Ei.';
  let gefragt = 0;
  for (let saat = 1; saat <= 40; saat += 1) {
    const gast = ['hase', 'baer'][saat % 2], kennt = saat % 3 !== 0;
    const stand = mittel(L.leererStand('Mia', { alter: 7 }));
    if (kennt) stand.welt.gruendlich = { geschichte: '2026-12-01', verzaehlt: { gesagt: false, seit: 0 }, gaeste: [], zuletzt: '2026-12-01' };
    const x = await besuch('T1', { saat, gast, stand, kind: ['landen'], raum: 10, frage: { landen: 'Z16·Pr' }, antwort: (m) => (m === 'daumen' ? false : null) });
    const i = x.b.gesprochen.findIndex((g) => lies(g) === 'Das prüfen wir.'), j = x.b.gesprochen.findIndex((g) => warum.test(lies(g)));
    if (j < 0) continue;
    gefragt += 1;
    assert.ok(kennt && gast === 'hase', `Saat ${saat}`);
    assert.equal(x.b.gesprochen[i].figur, 'eule');
    assert.equal(j, i + 1);
    assert.equal(x.b.gesprochen[j].figur, 'hase');
    assert.equal(lies(x.b.gesprochen[j + 1]), ei);
    // Ein zweites Mal fragt der Hase nicht.
    assert.deepEqual(stand.welt.gruendlich.gaeste, ['hase']);
    const y = await besuch('T1', { saat, gast, stand, kind: ['landen'], raum: 10, frage: { landen: 'Z16·Pr' }, antwort: (m) => (m === 'daumen' ? false : null) });
    assert.ok(!y.b.gesprochen.some((g) => warum.test(lies(g))));
  }
  assert.ok(gefragt > 0);
});

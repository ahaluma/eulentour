// Wechselnde Grüße und das Begrüßungs-Rätsel (docs/spielwelt.md): Jedes Tier hat ein festes Muster, nach
// dem es sich die Grüße anderer Tiere leiht. Am Morgen rät man, wie der Gast auf der Bank heute grüßt.
import test from 'node:test';
import assert from 'node:assert/strict';
import { inhalt } from '../inhalt/index.js';
import * as L from '../js/lernstand.js';
import { nachAlter } from '../js/einstufung.js';
import { WAHL } from '../js/besetzung.js';
import { MUSTER, verteileGruesse, wortVon, naechstesWort, sprich, zuletzt, planeRaetsel, raetselAn, knacke, stufeFuer, GEKNACKT_NEU, SELBST_GELOEST, AHNUNG_MAL, VERDACHT_MAL } from '../js/grussmuster.js';
import { merkeGruesse, grussVon } from '../js/skript/gruss.js';
import { pruefeSatz } from '../js/skript/saetze.js';
import { spieleVorhaben } from '../js/skript/ablauf.js';
import kreuzung, { SKRIPT } from '../js/stationen/kreuzung/K1.js';
import { wort } from '../js/stationen/raetsel.js';
import RAETSEL from '../js/skript/raetsel-saetze.js';
import { attrappeQuer, lies, raetselBereit, kann } from './hilfen.mjs';

const zufallMit = (saat) => { let a = saat >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const neuerStand = (alter = 5) => { const s = L.leererStand('Mia', { alter }); s.profil.sprache = 'mittel'; nachAlter(inhalt, s, alter); return s; };

test('Kommt das Smiley dazu, behalten alle anderen ihr Muster, und nur das Smiley bekommt eines', () => {
  const stand = neuerStand(5), alt = structuredClone(verteileGruesse(stand, zufallMit(7)).tiere);
  delete stand.gruesse.tiere.smiley;
  const g = verteileGruesse(stand, zufallMit(8));
  for (const t of WAHL.filter((x) => x !== 'smiley')) assert.deepEqual(g.tiere[t], alt[t], t);
  assert.ok(MUSTER[g.tiere.smiley.muster]);
  assert.ok(!g.tiere.smiley.mit.includes('smiley'));
});

test('Jedes Tier bekommt ein festes Muster; geliehen wird nie das eigene Wort und nie zweimal dasselbe', () => {
  for (let saat = 1; saat <= 40; saat += 1) {
    const stand = neuerStand(saat % 2 ? 3 : 5), g = verteileGruesse(stand, zufallMit(saat));
    assert.deepEqual(Object.keys(g.tiere).sort(), [...WAHL].sort());
    for (const [t, e] of Object.entries(g.tiere)) {
      assert.ok(MUSTER[e.muster], e.muster);
      assert.equal(e.mit.length, new Set(MUSTER[e.muster].folge).size - 1);
      assert.ok(!e.mit.includes(t) && new Set(e.mit).size === e.mit.length, `${t}: ${e.mit}`);
      assert.deepEqual(e.n, { gruss: 0, tschuess: 0 }, 'am Anfang hat noch niemand gegrüßt: Jeder fängt mit seinem eigenen Wort an');
      assert.equal(naechstesWort(g, t), t);
    }
    const ab = Object.values(g.tiere).filter((e) => e.muster === 'AB').length;
    assert.ok(saat % 2 ? ab >= 12 : ab === 6, `unter 4 mehr AB-Muster: ${ab}`);
    // Einmal verteilt, bleibt es so.
    const vorher = JSON.stringify(g);
    verteileGruesse(stand, zufallMit(saat + 99));
    assert.equal(JSON.stringify(stand.gruesse), vorher);
  }
});

test('Ein Tier grüßt nach seinem Muster: AAB heißt zweimal das eigene Wort, dann das geliehene', () => {
  const g = { tiere: { baer: { muster: 'AAB', mit: ['frosch'], n: { gruss: 6, tschuess: 0 } }, hase: { muster: 'ABC', mit: ['katze', 'igel'], n: { gruss: 7, tschuess: 0 } } } };
  assert.deepEqual(Array.from({ length: 6 }, () => sprich(g, 'baer')), ['baer', 'baer', 'frosch', 'baer', 'baer', 'frosch']);
  assert.deepEqual(zuletzt(g, 'baer', 6), ['baer', 'baer', 'frosch', 'baer', 'baer', 'frosch']);
  assert.equal(naechstesWort(g, 'hase'), 'katze');
  assert.deepEqual([0, 1, 2, 3].map((i) => wortVon(g, 'hase', i)), ['hase', 'katze', 'igel', 'hase']);
  // Abschied und Gruß zählen getrennt; die Eule und wer kein Muster hat, sagen immer ihr eigenes Wort.
  assert.equal(sprich(g, 'baer', 'tschuess'), 'baer');
  assert.equal(sprich(g, 'eule'), 'eule');
});

test('grussVon folgt dem Muster, sobald der Lernstand gesetzt ist; die Eule grüßt immer gleich', () => {
  const stand = neuerStand();
  merkeGruesse(stand, zufallMit(5));
  const erwartet = Array.from({ length: 7 }, (_, i) => `gruss.${wortVon(stand.gruesse, 'fuchs', stand.gruesse.tiere.fuchs.n.gruss + i)}`);
  assert.deepEqual(Array.from({ length: 7 }, () => grussVon('fuchs')), erwartet);
  assert.ok(new Set(erwartet).size >= 2, 'der Fuchs wechselt');
  assert.deepEqual([grussVon('eule'), grussVon('eule')], ['gruss.eule', 'gruss.eule']);
  merkeGruesse(null);
  assert.equal(grussVon('fuchs'), 'gruss.fuchs');
});

test('Das Rätsel: zwei ganze Runden zum Erinnern, das heutige Wort ist immer zur Wahl, schwächere Kinder haben zwei Karten', () => {
  for (let saat = 1; saat <= 30; saat += 1) {
    const stand = neuerStand(saat % 3 ? 5 : 3);
    verteileGruesse(stand, zufallMit(saat));
    for (const t of WAHL) {
      const p = planeRaetsel(inhalt, stand, t, zufallMit(saat)), e = stand.gruesse.tiere[t];
      assert.equal(p.verlauf.length, 2 * MUSTER[e.muster].folge.length);
      assert.equal(p.heute, naechstesWort(stand.gruesse, t));
      assert.ok(p.karten.includes(p.heute));
      assert.equal(new Set(p.karten).size, p.karten.length);
      assert.equal(p.karten.length, p.leicht ? 2 : 3);
      assert.equal(p.faehigkeit, e.muster === 'AB' ? 'M3' : 'M5');
    }
  }
  // Mit drei Jahren ist ein AB-Muster noch schwer (zwei Karten), mit sechs leicht (drei Karten).
  const g = { tiere: Object.fromEntries(WAHL.map((t) => [t, { muster: 'AB', mit: [t === 'hase' ? 'maus' : 'hase'], n: { gruss: 4, tschuess: 4 } }])) };
  const drei = neuerStand(3), sechs = neuerStand(6);
  Object.assign(drei, { gruesse: structuredClone(g) });
  Object.assign(sechs, { gruesse: structuredClone(g) });
  assert.equal(planeRaetsel(inhalt, drei, 'baer', zufallMit(1)).leicht, true);
  assert.equal(planeRaetsel(inhalt, sechs, 'baer', zufallMit(1)).leicht, false);
});

test('Das Rätsel kommt einmal am Tag, irgendwo; zuerst geht es um den Spieler selbst', () => {
  const stand = neuerStand();
  verteileGruesse(stand, zufallMit(2));
  raetselBereit(stand);
  const nie = () => 0.99, immer = () => 0;
  assert.equal(raetselAn(stand, 'd1', immer, { kommt: null, ich: 'dino' }), null, 'ohne jemanden, der kommt, kein Rätsel');
  // Bis das Kind sein eigenes Muster zweimal vorhergesagt hat, geht es um den Spieler; ohne ihn zählt die Ankunft nicht.
  assert.equal(raetselAn(stand, 'd1', immer, { kommt: 'baer', ich: null }), null);
  assert.equal(stand.gruesse.raetsel.chancen.n, 0);
  // Die Chance ist zufällig, aber spätestens an der dritten Ankunft kommt es. Danach nicht mehr an diesem Tag.
  assert.equal(raetselAn(stand, 'd1', nie, { kommt: 'baer', ich: 'dino' }), null);
  assert.equal(raetselAn(stand, 'd1', nie, { kommt: 'hase', ich: 'dino' }), null);
  assert.equal(raetselAn(stand, 'd1', nie, { kommt: 'igel', ich: 'dino' }), 'selbst');
  assert.equal(raetselAn(stand, 'd1', immer, { kommt: 'igel', ich: 'dino' }), null);
  assert.equal(raetselAn(stand, 'd2', immer, { kommt: 'baer', ich: 'dino' }), 'selbst');
  // Hat das Kind sein Muster herausgefunden, geht es meistens um den, der kommt.
  stand.gruesse.raetsel.selbst = SELBST_GELOEST;
  assert.equal(raetselAn(stand, 'd3', () => 0.3, { kommt: 'baer', ich: 'dino' }), 'gast');
  assert.equal(raetselAn(stand, 'd4', () => 0.1, { kommt: 'baer', ich: 'dino' }), 'selbst');
});

test('Am Anfang kein Rätsel: erst eine Ahnung bei einem geliehenen Wort, dann ein Verdacht, wenn das Muster zweimal ganz zu hören war', () => {
  const stand = neuerStand(), immer = () => 0;
  verteileGruesse(stand, zufallMit(5));
  Object.assign(stand.gruesse.tiere.dino, { muster: 'AB', mit: ['frosch'] });
  const g = stand.gruesse, an = (datum) => raetselAn(stand, datum, immer, { kommt: 'baer', ich: 'dino' });
  // Das erste Mal grüßt der Dino mit seinem eigenen Wort: Da fällt niemandem etwas auf.
  assert.equal(an('d1'), null);
  sprich(g, 'dino');
  // Jetzt kommt das geliehene Wort: Jemandem fällt es auf.
  assert.equal(an('d1'), 'selbst');
  assert.equal(g.raetsel.heute, 'ahnung');
  // Solange nicht genug aufgefallen ist, geht es nur bei geliehenen Wörtern weiter, einmal am Tag.
  sprich(g, 'dino');
  g.raetsel.ahnung = 1;
  assert.equal(an('d2'), null, 'heute sagt er sein eigenes Wort');
  sprich(g, 'dino');
  assert.equal(an('d2'), 'selbst');
  g.raetsel.ahnung = AHNUNG_MAL;
  // Der Verdacht braucht das Muster zweimal ganz: bei AB vier Grüße.
  assert.equal(g.tiere.dino.n.gruss, 3);
  assert.equal(an('d3'), null);
  sprich(g, 'dino');
  assert.equal(an('d3'), 'selbst');
  assert.equal(g.raetsel.heute, 'verdacht');
  g.raetsel.verdacht = VERDACHT_MAL;
  assert.equal(stufeFuer(g, 'dino'), 'raetsel');
  assert.equal(an('d4'), 'selbst');
  assert.equal(g.raetsel.heute, 'raetsel');
  // Wer schon früher geraten hat (ein Stand ohne Ahnung und Verdacht), rät weiter.
  const alt = neuerStand();
  verteileGruesse(alt, zufallMit(5));
  raetselBereit(alt, { tag: 'd0', selbst: 1 });
  delete alt.gruesse.raetsel.ahnung;
  delete alt.gruesse.raetsel.verdacht;
  assert.equal(raetselAn(alt, 'd1', immer, { kommt: 'baer', ich: 'dino' }), 'selbst');
  assert.equal(alt.gruesse.raetsel.heute, 'raetsel');
});

test('Ein geknacktes Muster wird durch ein neues ersetzt, auch beim Spieler', () => {
  for (let saat = 1; saat <= 20; saat += 1) {
    const stand = neuerStand(), z = zufallMit(saat);
    verteileGruesse(stand, z);
    const alt = stand.gruesse.tiere.baer;
    for (let i = 1; i < GEKNACKT_NEU; i += 1) assert.equal(knacke(stand, 'baer', z), false);
    assert.equal(knacke(stand, 'baer', z), true);
    const neu = stand.gruesse.tiere.baer;
    assert.notEqual(neu.muster, alt.muster);
    assert.deepEqual(neu.frueher, [alt.muster]);
    assert.ok(!neu.mit.includes('baer') && neu.mit.length === new Set(MUSTER[neu.muster].folge).size - 1);
    assert.equal(neu.n.gruss, 0, 'das neue Muster muss man erst wieder hören');
  }
});

test('Die Sätze des Rätsels halten die Regeln; der Name steht nur in Fragen', () => {
  for (const [k, liste] of Object.entries(RAETSEL)) {
    for (const s of liste) {
      assert.deepEqual(pruefeSatz(s), [], `${k}: ${s}`);
      if (s.includes('{name}')) assert.match(s, /^\{name\}, .*\?$/u, k);
    }
  }
});

test('„Ist das nicht der Bär?“ ist ein Ausruf, keine verneinte Frage; andere verneinte Fragen bleiben verboten', () => {
  assert.deepEqual(pruefeSatz('Ist das nicht der Bär?'), []);
  assert.deepEqual(pruefeSatz('Ist das nicht {gast}?'), []);
  assert.deepEqual(pruefeSatz('Ist das da auf der Bank nicht {gast}?'), []);
  assert.deepEqual(pruefeSatz('Ist das nicht schön?'), ['verneinte Frage']);
  assert.deepEqual(pruefeSatz('Hast du keinen Teller?'), ['verneinte Frage']);
});

// K1 am Morgen mit dem Rätsel. antwort: 'heute' (die passende Karte), 'anders' oder null.
//   um: 'gast' (der Bär auf der Bank) oder 'selbst' (der Spieler rät seinen eigenen Gruß)
async function morgenMitRaetsel({ antwort = 'heute', saat = 1, alter = 5, muster = 'AB', offen = true, um = 'gast', geknackt = 0, vorher = {}, n = null } = {}) {
  const stand = neuerStand(alter);
  merkeGruesse(stand, zufallMit(saat));
  const ich = stand.profil.figur, wer = um === 'gast' ? 'baer' : ich;
  Object.assign(stand.gruesse.tiere[wer], { muster, mit: muster === 'ABC' ? ['frosch', 'katze'] : ['frosch'], geknackt });
  // Das Rätsel kommt heute gleich am Morgen. Um den Gast geht es erst, wenn das Kind sein Muster kennt;
  // damit es sicher um den Bären geht, hat der Spieler in diesem Test kein Muster.
  raetselBereit(stand, { chancen: { tag: '2026-12-02', n: 5 }, selbst: um === 'gast' ? 2 : 0, ...vorher });
  if (n != null) stand.gruesse.tiere[wer].n.gruss = n;
  if (um === 'gast') delete stand.gruesse.tiere[ich];
  if (offen) { for (const k of ['M1', 'M2']) L.eintrag(stand, k).gemeistert = true; kann(stand, 'M1', 'M2'); }
  // Was heute dran ist, steht erst fest, wenn gefragt wird: Vorher hat der Spieler vielleicht schon die Eule begrüßt.
  let heute = naechstesWort(stand.gruesse, wer);
  const tippt = (karten) => { heute = naechstesWort(stand.gruesse, wer); return karten[antwort === 'heute' ? karten.indexOf(heute) : karten.findIndex((x) => x !== heute)]; };
  const b = attrappeQuer(Array.from({ length: 60 }, () => (m, a) => (m === 'gesichter' && antwort != null ? tippt(a[0]) : null)));
  const vorhaben = inhalt.vorhaben.K1, tag = { datum: '2026-12-02', gespielt: [], geuebt: {}, verlauf: [], gaeste: ['baer'] };
  const schritte = vorhaben.schritte.map((s) => {
    const q = s.fragen[0], [id, p] = q.split('·'), f = inhalt.faehigkeit[id];
    return { id: s.id, wer: 'eule', frage: q, key: L.schluessel(id, f.zahlenraeume.length ? 5 : null), art: 'neu', perspektive: p };
  });
  const r = await spieleVorhaben({ inhalt, stand, tag, vorhaben, rollen: { raum: 5, schritte }, lauf: { gaeste: ['baer'], grau: [] }, buehne: b, skript: SKRIPT, rahmen: kreuzung, jetzt: () => 1000, zufall: zufallMit(saat) });
  merkeGruesse(null);
  return { r, b, stand, heute, wer, text: b.gesprochen.map((g) => `${g.figur}: ${lies(g)}`) };
}

test('K1: Am Morgen erkennt jemand den Bären, alle raten, der Bär grüßt mit dem Wort, das dran ist', async () => {
  for (let saat = 1; saat <= 12; saat += 1) {
    const { r, b, text, heute, stand } = await morgenMitRaetsel({ saat, muster: ['AB', 'AAB', 'ABB', 'ABC'][saat % 4] });
    assert.equal(r.ende, 'fertig');
    const i = text.findIndex((t) => /Ist das .*nicht der Bär\?/u.test(t));
    assert.ok(i >= 0, text.join('\n'));
    assert.ok(text.some((t) => t.startsWith('eule: Mia, wie grüßt der Bär heute?')));
    // Der Spieler sagt seine Vermutung, dann grüßt der Bär mit dem heutigen Wort.
    const ich = text.findIndex((t, j) => j > i && t.startsWith('ich: ') && t.includes(wort(heute)));
    const baer = text.findIndex((t, j) => j > ich && t === `baer: ${wort(heute)}.`);
    assert.ok(ich > i && baer > ich, text.join('\n'));
    assert.equal(b.rufe('gesichter').length, 1, 'einmal am Tag: Bei K1.kommt kommt kein zweites');
    assert.equal(b.reihe, null, 'die Reihe ist wieder weg');
    assert.ok(text.some((t) => /vorhergesagt|Genau das hast du gesagt/u.test(t)));
    // Gewertet wird die Vorhersage (Vo) der passenden Fähigkeit.
    if (stand.gruesse.tiere.baer.muster === 'AB' && !stand.gruesse.tiere.baer.frueher) assert.equal(stand.stand.M3.perspektiven.Vo.at(-1).r, 1);
  }
});

test('K1: Wer falsch rät oder nichts tippt, hört trotzdem, wie der Bär grüßt und warum', async () => {
  const falsch = await morgenMitRaetsel({ antwort: 'anders' });
  assert.ok(falsch.text.some((t) => t.startsWith('eule: Heute')), falsch.text.join('\n'));
  assert.ok(falsch.text.some((t) => /^baer: Ich wechsle immer ab/u.test(t)));
  assert.equal(falsch.stand.stand.M3.perspektiven.Vo.at(-1).r, 0);
  const still = await morgenMitRaetsel({ antwort: null });
  assert.ok(still.text.includes('eule: Gleich hören wir es.'));
  assert.ok(still.text.some((t) => t === `baer: ${wort(still.heute)}.`));
  // Ist die Fähigkeit noch nicht dran, wird nichts gewertet.
  const zu = await morgenMitRaetsel({ offen: false });
  assert.equal(zu.stand.stand.M3, undefined);
});

test('K1: Zuerst rät das Kind seinen eigenen Gruß: Der Bär fragt, die Figur des Spielers vermutet und grüßt', async () => {
  const { r, text, heute, stand, b } = await morgenMitRaetsel({ um: 'selbst' });
  assert.equal(r.ende, 'fertig');
  const frage = text.indexOf('baer: Mia, wie grüßt du mich heute?');
  const vermutet = text.indexOf(`ich: Ich glaube, ich sage ${wort(heute)}.`);
  const gruesst = text.findIndex((t, j) => j > vermutet && t === `ich: ${wort(heute)}.`);
  assert.ok(frage >= 0 && vermutet > frage && gruesst > vermutet, text.join('\n'));
  assert.equal(stand.gruesse.raetsel.selbst, 1);
  assert.equal(b.rufe('gesichter').length, 1);
  // Daneben getippt: Der Gruß rutscht der Figur einfach so heraus.
  const daneben = await morgenMitRaetsel({ um: 'selbst', antwort: 'anders' });
  assert.ok(daneben.text.some((t) => /^ich: (Das ist mir einfach so herausgerutscht|Mein Mund wollte heute etwas anderes)\./u.test(t)), daneben.text.join('\n'));
  assert.equal(daneben.stand.gruesse.raetsel.selbst, 0);
});

test('K1: Zum zweiten Mal vorhergesagt, ist das Geheimnis geknackt, und der Bär denkt sich ein neues Muster aus', async () => {
  const { text, stand } = await morgenMitRaetsel({ geknackt: GEKNACKT_NEU - 1 });
  assert.ok(text.some((t) => /^baer: (Mein Geheimnis ist geknackt|Jetzt kennt ihr mein Muster)\./u.test(t)), text.join('\n'));
  assert.notEqual(stand.gruesse.tiere.baer.muster, 'AB');
  assert.deepEqual(stand.gruesse.tiere.baer.frueher, ['AB']);
  assert.ok(!text.some((t) => /beim nächsten Mal/u.test(t)), 'nach dem Knacken sagt die Eule nichts voraus');
});

test('K1: Vor dem ersten Rätsel fällt erst ein geliehenes Wort auf, später vermuten alle ein Muster; geraten wird noch nicht', async () => {
  for (let saat = 1; saat <= 6; saat += 1) {
    // Ahnung: Der Bär (AB, Moin moin vom Frosch) sagt heute das geliehene Wort.
    const a = await morgenMitRaetsel({ saat, n: 1, vorher: { ahnung: 0, verdacht: 0 } });
    assert.equal(a.r.ende, 'fertig');
    assert.equal(a.b.rufe('gesichter').length, 0, 'noch kein Rätsel');
    assert.ok(a.text.some((t) => /^(eule|ich): (Moin moin sagt doch sonst der Frosch|So grüßt doch sonst der Frosch)\./u.test(t)), a.text.join('\n'));
    assert.ok(!a.text.some((t) => /Muster/u.test(t)), 'von einem Muster spricht noch niemand');
    assert.equal(a.stand.gruesse.raetsel.ahnung, 1);
    // Verdacht: Das Muster war zweimal ganz zu hören. Die Eule liest die Reihe vor, jemand vermutet ein Muster.
    const v = await morgenMitRaetsel({ saat, n: 4, vorher: { verdacht: 0 } });
    assert.equal(v.b.rufe('gesichter').length, 0, 'noch kein Rätsel');
    assert.ok(v.text.some((t) => /^ich: (Ich glaube, da steckt ein Muster drin|Vielleicht grüßt er nach einem Muster)\./u.test(t)), v.text.join('\n'));
    assert.ok(v.text.some((t) => /^baer: (Das ist mein Geheimnis|Das verrate ich nicht)\./u.test(t)));
    assert.equal(v.b.reihe, null, 'die Reihe ist wieder weg');
    assert.equal(v.stand.gruesse.raetsel.verdacht, 1);
    assert.equal(v.stand.stand.M3, undefined, 'nichts gewertet');
  }
});

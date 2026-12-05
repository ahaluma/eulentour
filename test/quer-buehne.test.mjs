// Paket Q1 des Neubaus (docs/architektur.md): die Bühne im Querformat. Geprüft wird hier alles, was ohne Browser
// geht: Bilder, Maße, Orte, Filter, Eingabe-Rechnung, Start und die Attrappe. Das Bild selbst zeigen die
// Bildschirmfotos des Schaukastens (?quer=buehne).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { Buehne, SCHNITTSTELLE, EBENEN, GESTEN, GERUEST } from '../js/quer/buehne.js';
import { FIG, FIGUREN, KOPF_Y, KOPF_H, BREITE, stempel } from '../js/quer/figuren.js';
import * as D from '../js/quer/dinge.js';
import { LAYOUT, TABLETTS, TABLETT_LUECKE, male, wiese } from '../js/quer/kulissen/wiese.js';
import { trifft, tippRadius, TIPPZIEL_MIN, WARTEZEIT, WARTEZEIT_ZIEHEN } from '../js/quer/eingabe.js';
import { bereinige, fuerOhr, dauer, Sprecher } from '../js/quer/sprechen.js';
import { schalter, zufallMit, ortVon } from '../js/quer/werkzeug.js';
import { BLASE_B } from '../js/quer/blasen.js';
import { sauberName, ALTER, MINUTEN } from '../js/quer/rahmen.js';
import { probesatz, ALLE } from '../js/quer/schaukasten.js';
import { STIMMEN } from '../js/stimmen.js';
import { FIGUREN_NEUBAU } from '../js/tageszustand.js';
import { findeLaute } from '../js/sprache.js';
import { attrappeQuer } from './hilfen.mjs';

const lies = (pfad) => readFileSync(new URL(`../${pfad}`, import.meta.url), 'utf8');

// ---------- Figuren

test('Es gibt genau die sechs Figuren, jede mit Stimme, Stempel und den Teilen atmen, kopf, lid und mund', () => {
  assert.deepEqual([...FIGUREN].sort(), ['eule', ...FIGUREN_NEUBAU].sort());
  for (const f of FIGUREN) {
    const bild = FIG[f]();
    for (const teil of ['atmen', 'kopf', 'lid', 'mund']) assert.match(bild, new RegExp(`class="${teil}"`), `${f}: ${teil}`);
    assert.doesNotMatch(bild, /undefined|NaN/, f);
    assert.ok(STIMMEN[f] && KOPF_Y[f] && KOPF_H[f] && BREITE[f], f);
    assert.match(stempel(f), /clip-path="url\(#kreis\)"/);
  }
  assert.match(FIG.eule(), /class="fl l"[\s\S]*class="fl r"/, 'die Eule hat Flügel');
});

// ---------- Dinge, Karten, Knöpfe

test('Jedes Ding hat ein Bild und ein Maß, ein unbekanntes ist ein Fehler', () => {
  for (const art of ['teller', 'becher', 'loeffel', 'keks']) {
    assert.ok(D.dingBild(art).length > 50, art);
    assert.equal(D.DING_MASS[art].length, 2);
    assert.ok(D.DING_NAME[art]);
  }
  assert.notEqual(D.dingBild('becher', 0), D.dingBild('becher', 1), 'Becher haben verschiedene Farben');
  assert.throws(() => D.dingBild('gabel'), /Unbekanntes Ding/);
});

test('Die drei Tabletts stehen nebeneinander um die Mitte des Vorrats: 160, 120 und 100 breit, Lücke 12', () => {
  assert.deepEqual(TABLETTS, { teller: 160, becher: 120, loeffel: 100 });
  assert.equal(TABLETT_LUECKE, 12);
  const [t, b, l] = Object.keys(TABLETTS).map((a) => D.tablettOrt(LAYOUT, TABLETTS, TABLETT_LUECKE, a));
  const s = LAYOUT.vorrat.s;
  assert.ok(Math.abs((t.x - t.hw + l.x + l.hw) / 2 - LAYOUT.vorrat.x) < 1e-9, 'mittig');
  assert.ok(Math.abs(b.x - b.hw - (t.x + t.hw) - TABLETT_LUECKE * s) < 1e-9);
  assert.ok(Math.abs(l.x - l.hw - (b.x + b.hw) - TABLETT_LUECKE * s) < 1e-9);
  assert.deepEqual([t.hw, b.hw, l.hw].map((h) => Math.round((2 * h) / s)), [160, 120, 100]);
  assert.throws(() => D.tablettOrt(LAYOUT, TABLETTS, TABLETT_LUECKE, 'keks'), /Kein Tablett/);
  for (const a of Object.keys(TABLETTS)) assert.match(D.tablettBild(a, TABLETTS[a]), new RegExp(`>${D.DING_NAME[a]}<`), 'Aufkleber mit Wort');
});

test('Karten zeigen für 0 bis 10 so viele Punkte wie die Zahl', () => {
  for (let n = 0; n <= 20; n += 1) assert.equal((D.punkteBild(n).match(/<circle/g) ?? []).length, n, String(n));
  assert.throws(() => D.punkteBild(21));
});

test('Ja, Nein und Weiter: rund, gleich groß; Ja ist ein grünes Häkchen, Nein ein rotes Kreuz', async () => {
  assert.equal(D.FARBEN.passtNicht, '#D9483F');
  const [hoch, runter, weiter] = [D.daumenKnopf(true), D.daumenKnopf(false), D.weiterKnopf()];
  for (const k of [hoch, runter, weiter]) {
    assert.match(k, /viewBox="-70 -70 140 140"/, 'der Kreis füllt den Knopf');
    assert.match(k, /<circle r="70"/);
    assert.match(k, /stroke="#fff" stroke-width="5" opacity=".5"/, 'weißer Innenring');
  }
  assert.match(hoch, /fill="#3DAA6D"/);
  assert.match(hoch, /<path d="M-34 2 L-10 26 L34 -24"/, 'Häkchen');
  assert.match(runter, /fill="#D9483F"/);
  assert.match(runter, /<path d="M-26 -26 L26 26 M26 -26 L-26 26"/, 'Kreuz');
  assert.match(D.daumenBild(true), /L34 -24/, 'die Blase zeigt dasselbe Häkchen');
  assert.match(D.daumenBild(false), /fill="#D9483F"/, 'und dasselbe Kreuz');
  assert.match(weiter, /fill="#3D8BD3"/);
  assert.match(weiter, /stroke-width="20"/, 'der Pfeil ist 20 breit');
  assert.equal(D.DAUMEN_ABSTAND, 2.6);
  const css = lies('css/quer.css');
  assert.match(css, /--knopf:clamp\(96px,26vh,144px\)/);
  assert.match(css, /\.kreis\+\.kreis\{margin-left:calc\(var\(--knopf\)\*\.3 - /, 'Mittelpunkte im Abstand 2,6 Radien');
});

// ---------- Kulisse und Orte

test('Die Wiese hat die Maße aus dem Bauplan: Reihe bei y 722, Plätze bei y 772, Vorrat bei 1000 und 962', () => {
  assert.equal(LAYOUT.vb, '300 400 1400 590');
  const reihe = [LAYOUT.eule, LAYOUT.spieler, ...LAYOUT.gaeste];
  assert.deepEqual(reihe.map((p) => p.x), [500, 700, 900, 1100, 1300, 1500]);
  assert.ok(reihe.every((p) => p.y === 722 && p.t.y === 772 && p.t.x === p.x));
  assert.deepEqual([LAYOUT.vorrat.x, LAYOUT.vorrat.y], [1000, 962]);
  const { welt, sitze } = male();
  assert.doesNotMatch(welt + sitze, /undefined|NaN/);
  assert.match(welt, /url\(#karo\)/, 'die Decke');
  assert.equal(male().welt, welt, 'die Blumen stehen immer gleich');
  assert.equal(wiese.id, 'wiese');
});

// Eine Bühne ohne Browser: nur so viel DOM, wie die Orte brauchen.
function buehneOhneBild() {
  const b = Object.create(Buehne.prototype);
  b.leere();
  b.kulisse = wiese;
  b.L = LAYOUT;
  const el = (x, y, s, art) => ({ dataset: { x, y, s, art } });
  b.sitz = { eule: 'eule', dino: 'spieler', hase: 0, fuchs: 3 };
  b.fig = { eule: el(500, 722, 0.6), dino: el(700, 722, 0.78), hase: el(900, 722, 0.7), fuchs: el(1500, 722, 0.7) };
  return { b, el };
}

test('Orte: Sitz, Platz, Vorrat, Dose und Dinge haben feste Stellen', () => {
  const { b, el } = buehneOhneBild();
  assert.deepEqual([b.ort('sitz:hase').x, b.ort('sitz:hase').y], [900, 722]);
  assert.deepEqual([b.ort('platz:hase').x, b.ort('platz:hase').y], [900, 772]);
  assert.deepEqual([b.ort('platz:hase:becher').x, b.ort('platz:hase:becher').y], [962, 766]);
  assert.deepEqual([b.ort('platz:hase:loeffel').x, b.ort('platz:hase:loeffel').y], [836, 774]);
  assert.deepEqual([b.ort('platz:dino').x, b.ort('platz:eule').x, b.ort('platz:fuchs').x], [700, 500, 1500]);
  const t = b.ort('vorrat:teller'), k = D.tablettOrt(LAYOUT, TABLETTS, TABLETT_LUECKE, 'teller');
  assert.equal(t.x, k.x);
  assert.ok(t.rmax <= k.hw + 4, 'Tippflächen der Tabletts überdecken sich nicht');
  assert.deepEqual([b.ort('dose').x, b.ort('dose').y], [1000, 828]);
  assert.equal(b.ort('aus').x, 1950);
  assert.deepEqual(b.ort({ x: 3, y: 4 }), { rx: 30, ry: 30, x: 3, y: 4 });
  const ding = b.ort(el(10, 20, 1, 'teller'));
  assert.deepEqual(ding, { x: 10, y: 20, rx: 54, ry: 24 });
  const hase = b.ort('hase');
  assert.ok(hase.x === 900 && hase.y < 722 && hase.ry > 40, 'der Name einer Figur meint ihren Körper');
  assert.throws(() => b.ort('mond'), /Unbekannter Ort/);
  assert.throws(() => b.ort('sitz:einhorn'));
});

test('Kekse liegen nebeneinander auf dem Teller, und Übriges reiht sich am Rand', () => {
  const { b } = buehneOhneBild();
  const erster = b.ort('platz:hase:keks');
  b.aufTeller.hase = [{ dataset: { nr: erster.nr } }];
  const zweiter = b.ort('platz:hase:keks');
  assert.notDeepEqual([erster.x, erster.y], [zweiter.x, zweiter.y]);
  assert.ok(Math.abs(erster.x - 900) <= 30 && Math.abs(zweiter.x - 900) <= 30);
  const u0 = b.ort('uebrig').x;
  b.uebrig = 2;
  assert.equal(b.ort('uebrig').x, u0 + 2 * LAYOUT.uebrig.dx);
});

test('Wer etwas tut, steht dort: am Vorrat, an der Dose, vor dem Platz eines anderen', () => {
  const { b } = buehneOhneBild();
  assert.deepEqual(b.stehOrt('vorrat:becher'), b.ort('an:vorrat:becher'));
  assert.deepEqual(b.stehOrt('dose'), b.ort('an:dose'));
  assert.deepEqual(b.stehOrt('platz:hase'), b.ort('bei:hase'));
  assert.deepEqual(b.stehOrt('sitz:hase'), b.ort('sitz:hase'));
  assert.throws(() => b.fliegeZu('hase', 'mitte'), /Nur die Eule fliegt/);
  assert.throws(() => b.figur('igel'), /nicht auf der Bühne/);
});

test('Die Bildblase eines Gasts steht neben dem Kopf, bleibt im Bild und zeigt auf ihn', () => {
  const { b } = buehneOhneBild();
  const hase = b.blasenOrt('hase');
  b.fig.igel = { dataset: { x: 1650, y: 722, s: 0.7 } };
  assert.ok(b.blasenOrt('igel').links, 'ganz rechts steht sie links von der Figur');
  assert.ok(!hase.links && hase.x > 900);
  // Die Blase zeigt nur die Antwort und ist schmal: Sie bleibt immer im Bild, und wo rechts kein Platz ist,
  // steht sie links von der Figur.
  for (const wer of Object.keys(b.fig).filter((f) => f !== 'eule')) {
    const o = b.blasenOrt(wer), { x } = ortVon(b.figur(wer));
    assert.ok(o.x + BLASE_B * LAYOUT.bs <= LAYOUT.breite - 10 + 1e-9, wer);
    assert.ok(o.links ? o.x < x : o.x > x, wer);
  }
  assert.ok(hase.spitze.y > 48, 'die Spitze geht nach unten zum Kopf');
  assert.ok(hase.y + 48 * LAYOUT.bs <= 722 - 138 * 0.7 + 20, 'über dem Kopf des Nachbarn');
});

test('Die Ebenen liegen in der Reihenfolge des Bauplans von hinten nach vorn', () => {
  assert.deepEqual(EBENEN, ['welt', 'sitze', 'faecher', 'figuren', 'vorn', 'kisten', 'dinge', 'blasen', 'hinweise', 'ringe']);
  const reihe = [...GERUEST.matchAll(/<g id="(\w+)">/g)].map((m) => m[1]);
  assert.deepEqual(reihe, EBENEN);
  assert.match(GERUEST, /id="blase"[\s\S]*id="antwortfeld"/);
  assert.deepEqual(GESTEN, ['nicken', 'huepfen', 'stutzen', 'winken', 'kauen', 'denken', 'gaehnen']);
});

// ---------- Eingabe

test('trifft wählt das nächste Ziel und nichts, wenn der Punkt daneben liegt', () => {
  const ziele = [{ x: 0, y: 0, rx: 50, ry: 20, wert: 'a' }, { x: 120, y: 0, rx: 50, ry: 20, wert: 'b' }];
  assert.equal(trifft(ziele, { x: 10, y: 5 }).wert, 'a');
  assert.equal(trifft(ziele, { x: 70, y: 0 }).wert, 'b');
  assert.equal(trifft(ziele, { x: 55, y: 0 }).wert, 'a');
  assert.equal(trifft(ziele, { x: 60, y: 200 }), null);
});

test('Tippflächen sind mindestens 60 Pixel groß, aber nie größer als der Platz neben dem Nachbarn', () => {
  assert.equal(TIPPZIEL_MIN, 60);
  for (const px of [0.257, 0.571, 0.731, 0.914]) {
    assert.ok(2 * tippRadius(18, px) * px >= 60 - 1e-9, `Keks bei ${px}`);
    assert.ok(2 * tippRadius(54, px) * px >= 60 - 1e-9);
  }
  assert.equal(tippRadius(54, 1), 66);
  assert.equal(tippRadius(54, 0.2, 76), 76);
  assert.deepEqual([WARTEZEIT, WARTEZEIT_ZIEHEN], [15000, 12000]);
});

// ---------- Sprechen

test('Der Filter nimmt verbotene Laute aus dem Satz und lässt alles andere stehen', () => {
  assert.equal(bereinige('Oh, da kommt der Igel!'), 'Da kommt der Igel!');
  assert.equal(bereinige('Mmh, lecker!'), 'Lecker!');
  assert.equal(bereinige('Das ist, hm, schwer.'), 'Das ist schwer.');
  assert.equal(bereinige('Der Hase hat einen Teller. Psst! Ich nasche.'), 'Der Hase hat einen Teller. Ich nasche.');
  for (const satz of ['Ohne Nase nah am Bach.', 'Wie viele Teller brauchen wir?', 'Eins … zwei … drei.', 'Tschüss, Bär!']) assert.equal(bereinige(satz), satz);
  assert.equal(fuerOhr('„Eins … zwei.“'), 'Eins zwei.');
  assert.deepEqual(findeLaute(bereinige('Ach, na gut. Ui! Wow, toll.')), []);
  assert.ok(dauer('Ja.') >= 800 && dauer('x'.repeat(100)) > dauer('x'.repeat(10)));
});

test('Jede Figur spricht mit ihren Werten aus STIMMEN und alle mit derselben Stimme des Geräts', async () => {
  const gesagt = [];
  const stimmen = [{ lang: 'en-US', localService: true, name: 'en' }, { lang: 'de-DE', localService: true, name: 'de' }];
  const synth = { getVoices: () => stimmen, cancel() {}, speak(u) { gesagt.push(u); u.onend(); } };
  class Aeusserung { constructor(text) { this.text = text; } }
  const s = new Sprecher({ synth, Aeusserung });
  for (const f of FIGUREN) await s.sprich(f, `Ich bin ${f}.`);
  assert.equal(gesagt.length, FIGUREN.length);
  for (const [i, f] of FIGUREN.entries()) {
    assert.deepEqual([gesagt[i].pitch, gesagt[i].rate, gesagt[i].lang, gesagt[i].voice.name], [STIMMEN[f].pitch, STIMMEN[f].rate, 'de-DE', 'de'], f);
  }
  assert.deepEqual(s.protokoll.map((p) => p.figur), FIGUREN);
  assert.throws(() => s.sprich(undefined, 'Hallo.'), /Keine Stimme/);
  assert.throws(() => s.sprich('einhorn', 'Hallo.'), /Keine Stimme/);
});

test('?stumm, Ton aus und der schnelle Lauf sprechen nicht, schreiben aber mit', async () => {
  let n = 0;
  const synth = { getVoices: () => [], cancel() {}, speak() { n += 1; } };
  class Aeusserung {}
  for (const s of [new Sprecher({ synth, Aeusserung, stumm: true, tempo: 0.001 }), new Sprecher({ synth, Aeusserung, tempo: 0.001 })]) {
    assert.equal(s.hoerbar, false);
    await s.sprich('hase', 'Ich habe keinen Becher.');
    assert.deepEqual(s.protokoll, [{ figur: 'hase', text: 'Ich habe keinen Becher.', pitch: 1.8, rate: 1.15 }]);
  }
  const aus = new Sprecher({ synth, Aeusserung });
  assert.equal(aus.hoerbar, true);
  aus.schalte(false);
  assert.equal(aus.hoerbar, false);
  assert.equal(n, 0);
});

// ---------- Schalter, Start, Schaukasten

test('Die Schalter der Adresse: ?quer, ?schnell, ?seed, ?stumm', () => {
  assert.deepEqual(schalter('?quer'), { quer: '', schnell: false, tempo: 1, stumm: false, geduld: false, seed: null, stelle: null, frage: null, gaeste: null, ohneGast: false, gast: null, spiel: null });
  assert.deepEqual(schalter('?quer=buehne&schnell&seed=7&stumm'), { quer: 'buehne', schnell: true, tempo: 0.03, stumm: true, geduld: false, seed: 7, stelle: null, frage: null, gaeste: null, ohneGast: false, gast: null, spiel: null });
  assert.deepEqual([schalter('?quer=P1&stelle=P1.becher&frage=Z8·Pr').stelle, schalter('?quer=P1&stelle=P1.becher&frage=Z8·Pr').frage], ['P1.becher', 'Z8·Pr']);
  assert.equal(schalter('').quer, null);
  const a = zufallMit(7), b = zufallMit(7), c = zufallMit(8);
  const folge = (z) => [z(), z(), z()];
  const fa = folge(a);
  assert.deepEqual(fa, folge(b));
  assert.notDeepEqual(fa, folge(c));
  assert.ok(fa.every((x) => x >= 0 && x < 1));
});

test('Ohne Namen kein Start: Der Name wird gesäubert, und Leeres bleibt leer', () => {
  assert.equal(sauberName('  Mia  '), 'Mia');
  assert.equal(sauberName('Anna-Lena  Sophie'), 'Anna-Lena Sophie');
  assert.equal(sauberName('<b>Tom</b>7!'), 'bTomb');
  assert.equal(sauberName('x'.repeat(40)).length, 20);
  for (const leer of ['', '   ', '123', null, undefined, '!?']) assert.equal(sauberName(leer), '');
  assert.deepEqual(ALTER, [3, 4, 5, 6]);
  assert.ok(MINUTEN.includes(10));
  const start = lies('js/quer/startseite.js');
  assert.match(start, /if \(!name\) return;/);
  assert.match(start, /id="los" disabled/);
});

test('Der Schaukasten zeigt alle Figuren, und jeder Probesatz ist kurz und ohne Laut', () => {
  assert.deepEqual([...ALLE].sort(), [...FIGUREN].sort());
  for (const f of ALLE) {
    for (const satz of probesatz(f).split(/(?<=\.)\s+/)) assert.ok(satz.split(/\s+/).length <= 10, satz);
    assert.deepEqual(findeLaute(probesatz(f)), []);
  }
  assert.equal(probesatz('hase'), 'Ich bin der Hase. Ich habe einen Keks.');
});

test('Der Neubau ist die normale Adresse: Die Seite lädt nur den Rahmen und sein Aussehen', () => {
  const seite = lies('index.html');
  assert.match(seite, /<link rel="stylesheet" href="css\/quer\.css">/);
  assert.match(seite, /<script type="module" src="js\/los\.js"><\/script>/);
  assert.doesNotMatch(seite, /spiel\.css|weiche\.js|id="karte"/);
  assert.match(lies('js/los.js'), /import \{ starte \} from '\.\/quer\/rahmen\.js'/);
  const css = lies('css/quer.css');
  assert.match(css, /@media \(orientation:portrait\)\{[\s\S]*#quer:not\(\.hochkant\)\{[^}]*transform:rotate\(90deg\)/, 'im Hochformat dreht sich die Seite, außer auf Elternseiten und im Heft');
  assert.match(lies('js/quer/rahmen.js'), /const HOCHKANT = '#eltern:not\(\[hidden\]\), #start:not\(\[hidden\]\) \.anlegen, #heft:not\(\[hidden\]\)'/);
  assert.match(lies('css/schule.css'), /#quer\.hochkant #schule \.raum:has\(>#heft:not\(\[hidden\]\)\)/, 'das Heft hat eine eigene Anordnung im Hochformat');
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /url\(\.\.\/schrift\/fredoka\.woff2\)/);
  assert.doesNotMatch(css + lies('js/quer/rahmen.js') + GERUEST, /https?:\/\/(?!www\.w3\.org)/, 'nichts kommt aus dem Netz');
  assert.equal(JSON.parse(lies('eulentour.webmanifest')).orientation, 'any', 'die Lage hält der Rahmen fest (halteLage)');
});

test('Keine Datei des Neubaus hat mehr als 600 Zeilen, und der Zufall kommt nie aus Math.random', () => {
  const ordner = new URL('../js/quer/', import.meta.url);
  const dateien = readdirSync(ordner, { recursive: true }).filter((d) => d.endsWith('.js'));
  assert.ok(dateien.length >= 8);
  for (const d of dateien) {
    assert.ok(statSync(new URL(d, ordner)).isFile());
    const text = readFileSync(new URL(d, ordner), 'utf8');
    assert.ok(text.split('\n').length <= 600, `${d}: ${text.split('\n').length} Zeilen`);
    assert.doesNotMatch(text, /Math\.random/, d);
  }
});

// ---------- Die Attrappe

test('Die Attrappe hat genau die Methoden der Bühne', () => {
  const a = attrappeQuer();
  assert.equal(SCHNITTSTELLE.length, 41);
  for (const m of SCHNITTSTELLE) {
    assert.equal(typeof Buehne.prototype[m], 'function', `Bühne: ${m}`);
    assert.equal(typeof a[m], 'function', `Attrappe: ${m}`);
  }
});

test('Die Attrappe erledigt alles sofort, schreibt mit und führt die Lage', async () => {
  const b = attrappeQuer([4, true, (m) => `${m}!`]);
  await b.zeigeStation(wiese);
  await b.setzeFigur('eule', 'eule');
  await b.setzeFigur('dino', 'spieler');
  await b.setzeFigur('hase', 0);
  await b.setzeFigur('igel', 1, { draussen: true });
  await b.stelleVorrat('teller', 3);
  await b.stelleVorrat('keks', 5);
  assert.equal(b.station, 'wiese');
  assert.deepEqual(b.wo, { eule: 'sitz:eule', dino: 'sitz:dino', hase: 'sitz:hase', igel: 'aus' });

  await b.fliegeZu('eule', 'vorrat:teller');
  const t1 = await b.nimm('eule', 'teller'), t2 = await b.nimm('eule', 'teller');
  assert.deepEqual([b.vorrat.teller, t1.traeger, t2.art], [1, 'eule', 'teller']);
  await b.trage('eule', t1, 'mitte');
  await b.lege(t1, 'platz:hase');
  await b.lege(t2, 'uebrig');
  assert.equal(b.wo.eule, 'mitte');
  assert.deepEqual(b.liegtAuf('platz:hase'), [t1]);
  assert.equal(t1.traeger, null);
  await b.lege(t2, 'vorrat:teller');
  assert.equal(b.vorrat.teller, 2);
  await b.lege(t1, 'platz:dino');
  await b.rutscheZurueck(t1);
  assert.equal(t1.ort, 'platz:hase');
  await assert.rejects(() => b.nimm('eule', 'loeffel'), /Kein Vorrat/);
  await assert.rejects(() => b.geheZu('fuchs', 'mitte'), /nicht auf der Bühne/);
  await assert.rejects(() => b.fliegeZu('hase', 'mitte'), /Nur die Eule fliegt/);
  await assert.rejects(() => b.geste('hase', 'tanzen'), /Unbekannte Geste/);
  await assert.rejects(() => b.oeffne('kiste'), /Kein Behälter/);
  await b.oeffne('dose');
  assert.equal(b.offen.dose, true);

  await b.sag('Wie viele Teller brauchen wir?');
  await b.gastSagt('hase', 'Vier!', '');
  assert.deepEqual(b.gesprochen, [
    { figur: 'eule', text: 'Wie viele Teller brauchen wir?', pitch: 1.0, rate: 0.85 },
    { figur: 'hase', text: 'Vier!', pitch: 1.8, rate: 1.15 },
  ]);
  assert.equal(await b.karten([3, 4, 5]), 4);
  assert.equal(await b.daumen(), true);
  assert.equal(await b.tippe(['platz:hase']), 'tippe!');
  assert.equal(await b.weiter(), null, 'ohne Antwort tut der Spieler nichts');
  assert.equal(await b.zaehleLaut(['eule', 'dino', 'hase']), 3);
  assert.deepEqual(b.rufe('karten'), [[[3, 4, 5]]]);
  assert.equal(b.protokoll[0].m, 'zeigeStation');
  assert.equal(b.restAntworten(), 0);
});

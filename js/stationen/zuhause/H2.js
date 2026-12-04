// H2 „Kinderzimmer aufräumen“ nach dem freigegebenen Verlauf (docs/stationen.md): ins Zimmer gehen,
// Spielsachen in die Kisten, Klötze in die Formenbox, Bücher ins Regal, Ball und Teddy an ihren Platz, danach
// Verstecken spielen, manchmal „Gleiches Bild finden“ mit den Bildkarten aus der Dose, und hinausgehen.
//
// Anlass: Im Kinderzimmer liegt alles herum. Anfangszustand: Alle warten vor der Zimmertür; Spielsachen,
// Klötze, Bücher, Ball und Teddy liegen am Boden. Endzustand: Der Boden ist frei, die Bücher stehen der Größe
// nach im Regal, der Ball liegt unter dem Bett, der Teddy sitzt zwischen den Kissen. Folgt die Küche, gehen
// alle hinüber. Sonst fragt die Eule, ob es noch einmal hinausgeht.
import { zimmerstelle, VERSTECKE } from '../../quer/kulissen/zuhause.js';
import { BUECHER } from '../../quer/hausdinge.js';
import { bildspiel, tafelWert } from './bildspiel.js';
import { inhalt } from '../../../inhalt/index.js';
import { hoere, werteAntwort } from '../picknick/teile/fragen.js';
import { wertung } from '../picknick/gespraech.js';
import saetze from './saetze.js';
import { grussVon } from '../../skript/gruss.js';
import { geld, glas } from '../erstklasse-alltag.js';
import { S, aus, sagt, nickt, alleSchauen, schautAuf, zaehltFuer, frage, teil, neueLage, kommHerein, geheHinaus, schluss, mische } from './szene.js';

export const VORHABEN = inhalt.vorhaben.H2;
export const SKRIPT = { id: 'H2', ersetzt: [], lagen: {}, saetze: {} };
export const FASSUNGEN = { ankommen: 'AB', hinaus: 'AB' };
// Was beim Einräumen gefragt werden kann.
export const KISTEN = ['selbst', 'wohin', 'ohne'], BOX = ['einwerfen', 'gedreht', 'form', 'ohne'], BUCH = ['ordnen', 'naechste', 'ohne'], LAGE = ['ball', 'teddy', 'ohne'];
export const SUCHEN = ['suchen', 'raet', 'hinweis', 'ohne'];
// Die vier Klötze: Kreis, Dreieck, Viereck und noch ein Dreieck. Zwei davon liegen gedreht da.
const KLOETZE = [0, 4, 5, 1];
const steh = (t) => (w) => `steh:${t.da.indexOf(w)}`;
const sorte = (d) => d.sorte, form = (d) => d.form;

// ---------- Teil 1: Ins Zimmer gehen

async function ankommen(k, lage) {
  const { b } = k, t = lage.t;
  await kommHerein(k, t.da, steh(t));
  await alleSchauen(k, 'zeug:2');
  // Es ist das Zimmer des Spielers: Seine Figur bittet um Hilfe, die anderen sagen zu. (Im Baumhaus, dem Haus
  // der Eule, sagt die Eule, dass erst aufgeräumt wird.)
  if (t.fassung.ankommen === 'A') {
    await sagt(k, 'G', 'a.an.A1');
    await sagt(k, S, 'a.an.A2');
    await sagt(k, 'G', 'a.an.A3');
  } else {
    await sagt(k, S, 'a.an.B1');
    await sagt(k, 'eule', 'a.an.B2');
    await sagt(k, 'G', 'a.an.B3', {}, null);
  }
  // Was zuerst aufgeräumt wird, wählt der Spieler frei: ein Klotz, ein Buch, der Ball oder der Teddy.
  if (t.zuerstFrage) {
    await b.schaue('eule', S);
    await sagt(k, 'eule', 'a.zuerst');
    const ziele = [t.zeug[0], t.kloetze[0], t.buecher[0], t.ball, t.teddy], wahl = await hoere(k, { art: 'tippen', ziele });
    await b.raeumeAntworten();
    const i = ziele.indexOf(wahl);
    if (i >= 0) { k.tag.ohneAntwort = 0; await sagt(k, 'eule', 'a.damit'); }
    const vorn = [null, 'box', 'buecher', 'lage', 'lage'][i];
    if (vorn) t.folge = [vorn, ...t.folge.filter((x) => x !== vorn)];
  }
  await schautAuf(k);
}

// ---------- Teil 2: Spielsachen in die Kisten

async function rein(k, d) {
  const t = k.lage.t;
  t.zeug.splice(t.zeug.indexOf(d), 1);
  await k.b.packe(d, `box:${sorte(d)}`, { ms: 300 });
}

async function kisten(k, t) {
  const { b } = k;
  await alleSchauen(k, 'box:1');
  if (t.kistenWie !== 'ohne') await b.ansicht('kisten');
  if (t.kistenWie === 'selbst') {
    await sagt(k, 'eule', 'a.jedes');
    await b.schaue('eule', S);
    await sagt(k, 'eule', 'a.raeumst');
    t.gefragt += 1;
    let getan = 0, falsch = 0;
    while (t.zeug.length) {
      const w = await b.ziehe([...t.zeug], [0, 1, 2].map((j) => `box:${j}`), { ms: getan ? 5000 : 12000 });
      const j = Number(String(w?.ziel).split(':')[1]);
      if (!w || !t.zeug.includes(w.ding) || !(j >= 0 && j < 3)) break;
      getan += 1;
      if (j !== sorte(w.ding)) {
        // Der Gast nimmt es wieder heraus und legt es in die passende Kiste.
        falsch += 1;
        await b.schiebe(w.ding, `box:${j}`, { ms: 250 });
        await sagt(k, 'G', `a.falsch.${sorte(w.ding)}`);
      }
      await rein(k, w.ding);
    }
    await b.raeumeAntworten();
    if (getan) { k.tag.ohneAntwort = 0; werteAntwort(k, zaehltFuer(k, 'H2.kisten', 3, ([, q]) => q === 'Ma'), !t.zeug.length && !falsch); } else k.tag.ohneAntwort = (k.tag.ohneAntwort ?? 0) + 1;
    if (t.zeug.length) await sagt(k, 'eule', 'a.rest');
  } else if (t.kistenWie === 'wohin') {
    const d = t.zeug[0], zeig = () => sagt(k, 'eule', `a.zu.${sorte(d)}`);
    await b.zeigeTipp(d, 500);
    await sagt(k, 'G', 'a.wohin');
    await frage(k, { fragt: 'eule', satz: 'a.welcheKiste', antwort: { art: 'tippen', ziele: [0, 1, 2].map((j) => ({ ort: `box:${j}`, wert: j })), richtig: sorte(d), sagt: 'a.ichKiste' }, zaehlt: zaehltFuer(k, 'H2.kisten', 3, ([, q]) => q === 'An'), passt: () => nickt(k), zeige: zeig });
    await rein(k, d);
    await sagt(k, 'eule', 'a.rest');
  } else {
    await sagt(k, 'G', 'a.ohne1');
    await sagt(k, S, 'a.ohne2');
  }
  while (t.zeug.length) await rein(k, t.zeug[0]);
  if (t.kistenWie !== 'ohne') await b.ansicht('weit');
}

// ---------- Teil 3: Formenbox, Bücher, Ball und Teddy

// Ein Klotz fällt in sein Loch. Ein gedrehter dreht sich dabei.
async function wirf(k, d) {
  const { b } = k, t = k.lage.t;
  t.kloetze.splice(t.kloetze.indexOf(d), 1);
  await b.schiebe(d, `loch:${form(d)}`, { ms: 350, bogen: 30 });
  if (d.gedreht) await b.wandle(d, 'klotz', { i: form(d) });
  await b.packe(d, `loch:${form(d)}`, { ms: 250 });
}

async function box(k, t) {
  const { b } = k;
  await alleSchauen(k, 'formenbox');
  if (t.boxWie !== 'ohne') await b.ansicht('box');
  if (t.boxWie === 'einwerfen') {
    await sagt(k, 'eule', 'a.box');
    await b.schaue('eule', S);
    await sagt(k, 'eule', 'a.steckst');
    t.gefragt += 1;
    let getan = 0, falsch = 0;
    while (t.kloetze.length) {
      const w = await b.ziehe([...t.kloetze], [0, 1, 2].map((j) => `loch:${j}`), { ms: getan ? 5000 : 12000 });
      const j = Number(String(w?.ziel).split(':')[1]);
      if (!w || !t.kloetze.includes(w.ding) || !(j >= 0 && j < 3)) break;
      getan += 1;
      if (j === form(w.ding)) await wirf(k, w.ding);
      else { falsch += 1; await sagt(k, 'eule', 'a.passtHier'); if (falsch >= 3) break; }
    }
    await b.raeumeAntworten();
    if (getan) { k.tag.ohneAntwort = 0; werteAntwort(k, zaehltFuer(k, 'H2.box', 3, ([f, q]) => f === 'R6' && q === 'Ma'), !t.kloetze.length && !falsch); } else k.tag.ohneAntwort = (k.tag.ohneAntwort ?? 0) + 1;
  } else if (t.boxWie === 'gedreht') {
    const d = t.kloetze.find((x) => x.gedreht);
    await b.schiebe(d, `loch:${form(d)}`, { ms: 350, bogen: 30 });
    await sagt(k, 'G', 'a.passtNicht');
    await frage(k, { fragt: 'eule', satz: 'a.drehen', antwort: { art: 'daumen', richtig: true }, zaehlt: zaehltFuer(k, 'H2.box', 3, ([f, q]) => f === 'R6' && q === 'Er'), passt: async () => { await wirf(k, d); await sagt(k, 'eule', 'a.jetztPasst'); } });
  } else if (t.boxWie === 'form') {
    const j = aus([0, 1, 2], k.zufall), passend = t.kloetze.find((x) => form(x) === j);
    await b.zeigeTipp(`loch:${j}`, 600);
    await frage(k, { fragt: 'eule', satz: 'a.welcherKlotz', antwort: { art: 'tippen', ziele: [...t.kloetze], richtig: (w) => form(w) === j, sagt: 'a.ichKlotz' }, zaehlt: zaehltFuer(k, 'H2.box', 3, ([f]) => f === 'R4'), passt: (w) => wirf(k, t.kloetze.includes(w) && form(w) === j ? w : passend), zeige: async () => { await sagt(k, 'eule', `a.form.${j}`); await wirf(k, passend); } });
  } else await sagt(k, 'G', 'a.klotzOhne');
  while (t.kloetze.length) await wirf(k, t.kloetze[0]);
  if (t.boxWie !== 'ohne') await b.ansicht('weit');
}

// Ein Buch kommt auf einen Platz im Regal.
async function stell(k, d, platz) {
  const t = k.lage.t;
  if (t.buecher.includes(d)) t.buecher.splice(t.buecher.indexOf(d), 1);
  t.regal[t.regal.indexOf(d)] = null;
  t.regal[platz] = d;
  await k.b.schiebe(d, `regal:${platz}`, { ms: 400, bogen: 30 });
}
const geordnet = (t) => t.regal.every((d, i) => d && d.hoch === i);

async function buecher(k, t) {
  const { b } = k;
  await alleSchauen(k, 'regal:2');
  if (t.buchWie !== 'ohne') await b.ansicht('buecher');
  if (t.buchWie === 'ordnen') {
    await sagt(k, 'eule', 'a.buecher');
    await b.schaue('eule', S);
    await sagt(k, 'eule', 'a.stellst');
    t.gefragt += 1;
    let getan = 0;
    while (t.buecher.length) {
      const frei = t.regal.map((d, i) => (d ? -1 : i)).filter((i) => i >= 0), w = await b.ziehe([...t.buecher], frei.map((i) => `regal:${i}`), { ms: getan ? 5000 : 12000 });
      const i = Number(String(w?.ziel).split(':')[1]);
      if (!w || !t.buecher.includes(w.ding) || !frei.includes(i)) break;
      await stell(k, w.ding, i);
      getan += 1;
    }
    await b.raeumeAntworten();
    const stimmt = geordnet(t);
    if (getan) { k.tag.ohneAntwort = 0; werteAntwort(k, zaehltFuer(k, 'H2.buecher', 3, ([, q]) => q === 'Ma'), stimmt); } else k.tag.ohneAntwort = (k.tag.ohneAntwort ?? 0) + 1;
    if (!stimmt && getan) await sagt(k, 'eule', 'a.vergleiche');
  } else if (t.buchWie === 'naechste') {
    // Der Gast hat die drei kleinsten eingestellt: Welches der beiden letzten kommt jetzt?
    for (let i = 0; i < BUECHER - 2; i += 1) await stell(k, t.alle[i], i);
    await sagt(k, 'G', 'a.welchesJetzt');
    const klein = t.alle[BUECHER - 2], zeig = async () => { await b.zeigeTipp(klein, 500); await sagt(k, 'eule', 'a.kleiner'); };
    await frage(k, { fragt: 'eule', satz: 'a.naechstes', antwort: { art: 'tippen', ziele: [...t.buecher], richtig: klein, sagt: 'a.ichBuch' }, zaehlt: zaehltFuer(k, 'H2.buecher', 3, ([, q]) => q === 'An'), passt: async () => { await b.zeigeTipp(klein, 500); await nickt(k); }, zeige: zeig });
  }
  // Die Eule stellt, was noch fehlt oder falsch steht, an seinen Platz.
  for (const d of t.alle) if (t.regal[d.hoch] !== d) { const dort = t.regal[d.hoch]; if (dort) { t.regal[d.hoch] = null; t.buecher.push(dort); } await stell(k, d, d.hoch); }
  await sagt(k, 'eule', 'a.geordnet');
  if (t.buchWie !== 'ohne') await b.ansicht('weit');
}

async function lage(k, t) {
  const { b } = k;
  // Der Ball kommt unter das Bett, der Teddy zwischen die Kissen. Einen davon räumt der Spieler weg.
  const raeume = async (ding, art, ziel, fragen) => {
    const orte = Object.keys({ ball: { auf: 1, unter: 1, neben: 1 }, teddy: { zwischen: 1, neben: 1, vor: 1 } }[art]).map((o) => `${art}:${o}`), dort = `${art}:${ziel}`;
    if (!fragen) { await sagt(k, art === 'ball' ? 'G' : S, `a.${art}Ohne`); await b.schiebe(ding, dort, { ms: 600, bogen: 60 }); return; }
    await b.schaue('eule', S);
    await sagt(k, 'eule', `a.${art}`);
    t.gefragt += 1;
    const w = await b.ziehe([ding], orte, { ms: 12000 });
    await b.raeumeAntworten();
    const hin = orte.includes(w?.ziel) ? w.ziel : null;
    if (hin) { k.tag.ohneAntwort = 0; await b.schiebe(ding, hin, { ms: 300 }); werteAntwort(k, zaehltFuer(k, 'H2.lage', 3, ([f]) => f === (art === 'ball' ? 'R1' : 'R2')), hin === dort); } else k.tag.ohneAntwort = (k.tag.ohneAntwort ?? 0) + 1;
    if (hin !== dort) await b.schiebe(ding, dort, { ms: 600, bogen: 60 });
    await sagt(k, 'eule', `a.${art}Ist`);
  };
  await alleSchauen(k, 'ball:unter');
  await raeume(t.ball, 'ball', 'unter', t.lageWie === 'ball');
  await raeume(t.teddy, 'teddy', 'zwischen', t.lageWie === 'teddy');
  t.weg = true;
}

const SCHRITT = { box, buecher, lage };

async function aufraeumen(k, lage_) {
  const t = lage_.t;
  await kisten(k, t);
  for (const s of t.folge) await SCHRITT[s](k, t);
  await sagt(k, 'G', 'a.frei');
  await sagt(k, S, 'a.spielen');
  await schautAuf(k);
}

// ---------- Teil 4: Verstecken spielen. Nur mit Gast.

// Wie oft gesucht wird, bis jemand gefunden ist: zwei bis vier Mal, meist drei Mal.
export const versuche = (zufall) => { const r = zufall(); return r < 0.25 ? 2 : r < 0.75 ? 3 : 4; };

async function verstecken(k, lage_) {
  const { b } = k, t = lage_.t, G = t.gast;
  if (!G) return;
  const v = t.versteck, wo = VERSTECKE[v].wo, plaetze = VERSTECKE.map((_, i) => ({ ort: `versteck:${i}`, wert: i }));
  // Die leeren Verstecke in zufälliger Reihenfolge: Dort schaut der Suchende zuerst nach.
  const leer = (i) => mische(VERSTECKE.map((_, j) => j).filter((j) => j !== i), k.zufall);
  await sagt(k, G, 'v.spielen');
  await sagt(k, 'eule', 'v.zaehlen');
  for (const w of ['eule', S]) await b.dreheUm(w, true);
  const laeuft = b.geheZu(G, `in:${v}`);
  for (let i = 1; i <= 3; i += 1) await sagt(k, 'eule', 'zahl', { Z: ['Eins', 'Zwei', 'Drei'][i - 1] });
  await laeuft;
  for (const w of ['eule', S]) await b.dreheUm(w, false);
  // Niemand findet sofort: Die Eule fliegt erst zu leeren Verstecken. Insgesamt wird zwei- bis viermal
  // nachgeschaut, beim letzten Mal ist der Gast da. Beim Raten kann die Vermutung der Eule eines der leeren sein.
  const n = lage_.versuche ?? versuche(k.zufall), falsch = leer(v).slice(0, n - 1);
  const meint = t.suchen === 'raet' && k.zufall() >= 0.5 ? falsch.pop() : v;
  await sagt(k, 'eule', 'v.woIst', { gast: G });
  for (const i of falsch) {
    await b.fliegeZu('eule', `bei:${i}`);
    await sagt(k, 'eule', 'v.niemand');
  }
  if (falsch.length) await b.fliegeZu('eule', 'steh:0');
  // Der Gast kommt heraus und sagt, wo er war.
  const heraus = async (satz) => { await b.geheZu(G, 'steh:2'); await sagt(k, G, satz); await sagt(k, G, 'v.ichWar', { wo }); };
  // Der Spieler hat auf ein Versteck gezeigt: Seine Figur läuft hin. Ist dort niemand, zeigt das Spiel das richtige.
  const hin = async (wahl) => { if (Number.isInteger(wahl)) await b.geheZu(S, `bei:${wahl}`); };
  const zurueck = () => b.geheZu(S, 'steh:1');
  const gefunden = async (wahl) => { await hin(wahl); await heraus('v.gefunden'); await zurueck(); };
  const daneben = async (wahl) => {
    await hin(wahl);
    if (Number.isInteger(wahl)) await sagt(k, S, 'v.niemand');
    await b.zeigeTipp(`versteck:${v}`, 600);
    await heraus('v.hier');
    if (Number.isInteger(wahl)) await zurueck();
  };
  const zaehlt = (schritt, q) => (t.suchen === 'ohne' ? null : wertung(k, schritt, [['R1', q], ['R2', q]], 0));
  if (t.suchen === 'suchen') {
    await frage(k, { fragt: 'eule', satz: 'v.wo', mit: { gast: G }, antwort: { art: 'tippen', ziele: plaetze, richtig: v, sagt: 'v.ichDort' }, zaehlt: zaehlt('H2.wo', 'Er'), passt: gefunden, zeige: daneben });
  } else if (t.suchen === 'raet') {
    await sagt(k, 'eule', 'v.glaube', { wo: VERSTECKE[meint].wo, gast: G });
    await frage(k, { fragt: 'eule', satz: 'stimmt', antwort: { art: 'daumen', richtig: meint === v }, zaehlt: zaehlt('H2.stimmt', 'Pr'), passt: async () => {
      // Die Eule schaut dort nach, wo sie es vermutet hat. War es falsch, fliegt sie zum richtigen Versteck.
      await b.fliegeZu('eule', `bei:${meint}`);
      if (meint !== v) {
        await sagt(k, 'eule', 'v.niemand');
        await b.fliegeZu('eule', `bei:${v}`);
      }
      await heraus('v.hier');
      await b.fliegeZu('eule', 'steh:0');
    } });
  } else {
    await sagt(k, 'eule', 'v.sehe', { wo });
    if (t.suchen === 'hinweis') await frage(k, { fragt: 'eule', satz: 'v.nachsehen', antwort: { art: 'tippen', ziele: plaetze, richtig: v, sagt: 'v.ichDort' }, zaehlt: zaehlt('H2.gesehen', 'An'), passt: gefunden, zeige: daneben });
    else {
      await b.fliegeZu('eule', `bei:${v}`);
      await heraus('v.gefunden');
      await b.fliegeZu('eule', 'steh:0');
    }
  }
  // Jetzt versteckt sich der Spieler, wo er mag. Das ist frei und wird nicht gewertet. Wer sich versteckt,
  // verrät nichts: Die Figur des Spielers sagt dabei nichts.
  await b.schaue('eule', S);
  await sagt(k, 'eule', 'v.du');
  const wahl = await hoere(k, { art: 'tippen', ziele: plaetze });
  await b.raeumeAntworten();
  if (Number.isInteger(wahl)) {
    k.tag.ohneAntwort = 0;
    await b.geheZu(S, `in:${wahl}`);
    // Der Gast sucht. Er läuft erst zu leeren Verstecken und findet den Spieler beim zweiten bis vierten Mal.
    await sagt(k, G, 'v.suche');
    for (const i of leer(wahl).slice(0, versuche(k.zufall) - 1)) {
      await b.geheZu(G, `bei:${i}`);
      await sagt(k, G, 'v.nichtHier');
    }
    await b.geheZu(G, `bei:${wahl}`);
    await sagt(k, G, 'v.duWarst', { wo: VERSTECKE[wahl].wo });
    await b.geheZu(S, 'steh:1');
    await b.geheZu(G, 'steh:2');
  }
  t.gespielt = true;
  await schautAuf(k);
}

// ---------- Teil 5: Gleiches Bild finden. Die Eule spielt mit (bildspiel.js).

// Ist ein Gast da, verabschiedet er sich vor dem Spiel und geht. Gespielt wird zu zweit im Zelt. Danach ist
// t.gast leer, damit niemand mehr mit ihm rechnet. t.ging merkt sich, wer da war.
async function gastGehtHeim(k, t) {
  const { b } = k, G = t.gast;
  if (!G || !t.da.includes(G)) return;
  await alleSchauen(k, G, G);
  await b.geste(G, 'winken');
  await sagt(k, G, 'k.gastHeim');
  await sagt(k, G, grussVon(G, 'tschuess'));
  await b.geste(S, 'winken');
  await sagt(k, S, grussVon(S, 'tschuess'));
  await sagt(k, 'eule', 'k.gastBisBald');
  await geheHinaus(k, [G]);
  t.da = t.da.filter((w) => w !== G);
  t.ging = G;
  t.gast = null;
  await schautAuf(k);
}

async function gleichesBild(k, lage_) {
  const t = lage_.t;
  if (!t.bildkarten) return;
  await gastGehtHeim(k, t);
  t.sieger = await bildspiel(k, t);
  t.karten = true;
  await schautAuf(k);
}

// ---------- Teil 6: Hinausgehen

async function hinaus(k, lage_) {
  const t = lage_.t;
  if (t.fassung.hinaus === 'A' || !t.gast) {
    await sagt(k, 'eule', 'a.ab.A1');
    if (t.folgt) await sagt(k, S, 'a.ab.A2');
  } else {
    await sagt(k, 'G', 'a.ab.B1');
    if (t.folgt) await sagt(k, 'eule', 'a.ab.B2');
  }
  if (t.folgt) { await geheHinaus(k, [...t.da.slice(1).reverse(), 'eule']); t.da = []; return; }
  await schluss(k);
}

// Erste Klasse (E10, E13): Geld aus dem Sparschwein, ein Glas mit Murmeln. Auf dem Teppich.
const P = (x, y) => ({ x: x * 60, y: y * 60 });
const TEPPICH = [P(6.0, 5.6), P(9.0, 5.6), P(12.0, 5.6)];
const sparschwein = (k) => geld(k, { e10: 'H2.geld', ort: TEPPICH[1], orte: TEPPICH, kasse: P(8.0, 2.8), vor: 'ek.geld.sparschwein', ware: { Was: 'Der Ball' } });
const murmeln = (k) => glas(k, { e13: 'H2.glas', ort: TEPPICH[1], orte: TEPPICH, vor: 'ek.glas.zimmer' });

export default {
  platz: 'zuhause',
  saetze,

  anfang(lage_, besuch) {
    lage_.gaeste = lage_.gaeste.slice(0, 1);
    const t = lage_.t = neueLage(lage_, besuch, FASSUNGEN), zufall = besuch.zufall, hat = (x) => t.kind.has(`H2.${x}`), p = (x) => t.kind.get(`H2.${x}`);
    const kistenWie = hat('kisten') ? (p('kisten').perspektive === 'An' ? 'wohin' : 'selbst') : t.kind.size ? 'ohne' : 'selbst';
    const boxWie = hat('box') ? (p('box').frage?.startsWith('R4') ? 'form' : p('box').perspektive === 'Er' ? 'gedreht' : 'einwerfen') : 'ohne';
    const buchWie = hat('buecher') ? (p('buecher').perspektive === 'An' ? 'naechste' : 'ordnen') : 'ohne';
    const lageWie = hat('lage') ? (p('lage').frage?.startsWith('R2') ? 'teddy' : 'ball') : 'ohne';
    // Beim Aufräumen gehen höchstens zwei Fragen an den Spieler, damit eine für das Verstecken bleibt.
    const wie = { kistenWie, boxWie, buchWie, lageWie }, gefragt = mische(Object.keys(wie).filter((x) => wie[x] !== 'ohne'), zufall);
    for (const x of gefragt.slice(2)) wie[x] = 'ohne';
    // Wonach die Eule beim Verstecken fragt, wechselt von Besuch zu Besuch.
    // Ist eine der drei Lage-Fragen für diesen Besuch geplant, kommt sie dran.
    t.merk.suchen = ((t.merk.suchen ?? Math.floor(zufall() * 3)) + 1) % 3;
    const geplant = ['wo', 'stimmt', 'gesehen'].findIndex(hat);
    if (geplant >= 0) t.merk.suchen = geplant;
    const suchen = t.gast ? SUCHEN[t.merk.suchen] : 'ohne';
    Object.assign(t, {
      flur: true, kistenWie: lage_.kistenWie ?? wie.kistenWie, boxWie: lage_.boxWie ?? wie.boxWie, buchWie: lage_.buchWie ?? wie.buchWie, lageWie: lage_.lageWie ?? wie.lageWie, suchen: lage_.suchen ?? suchen,
      folge: mische(['box', 'buecher', 'lage'], zufall), zuerstFrage: lage_.zuerstFrage ?? zufall() < 0.4, versteck: lage_.versteck ?? Math.floor(zufall() * VERSTECKE.length),
      zeug: [], kloetze: [], buecher: [], alle: [], regal: Array(BUECHER).fill(null), ball: null, teddy: null, weg: false, gespielt: false,
      // Gleiches Bild finden: ohne Gast immer, mit Gast nach dem Verstecken in etwa jedem dritten Besuch.
      alter: besuch.stand.profil?.alter ?? 5, bildkarten: lage_.bildkarten ?? (!t.gast || zufall() < 0.35), karten: false, stapel: lage_.stapel,
    });
  },

  async aufbau(b, lage_) {
    const t = lage_.t;
    await b.zeigeStation(zimmerstelle(t.gast));
    // Die Tafel an der Wand: Sterne für jedes gewonnene Spiel „Gleiches Bild finden“, links die Eule, rechts der Spieler.
    t.merk.tafel ??= { eule: 0, ich: 0 };
    t.tafel = await b.hole('tafel', 'tafel', { i: tafelWert(t) });
    t.tuer = await b.hole('tuer', 'tuerbild');
    await b.setzeFigur('eule', 'eule', { draussen: 'rechts' });
    await b.setzeFigur(S, 'spieler', { draussen: 'rechts' });
    if (t.gast) await b.setzeFigur(t.gast, 0, { draussen: 'rechts' });
    for (let j = 0; j < 3; j += 1) await b.hole('spielkiste', `box:${j}`, { i: j });
    // Neun Spielsachen, drei von jeder Sorte, durcheinander.
    for (const [i, n] of [0, 4, 8, 1, 5, 6, 2, 3, 7].entries()) { const d = await b.hole('spielzeug', `zeug:${i}`, { i: n }); d.sorte = n % 3; t.zeug.push(d); }
    await b.hole('formenbox', 'formenbox');
    for (const [i, n] of KLOETZE.entries()) { const d = await b.hole('klotz', `klotz:${i}`, { i: n }); Object.assign(d, { form: n % 3, gedreht: n >= 3 }); t.kloetze.push(d); }
    for (const [i, h] of [2, 0, 4, 1, 3].entries()) { const d = await b.hole('buch', `buch:${i}`, { i: h }); d.hoch = h; t.buecher.push(d); }
    t.alle = [...t.buecher].sort((x, y) => x.hoch - y.hoch);
    t.ball = await b.hole('spielball', 'ball');
    t.teddy = await b.hole('teddy', 'teddy');
  },

  teile: [teil('ankommen', ankommen), teil('aufraeumen', aufraeumen), teil('verstecken', verstecken), teil('bildkarten', gleichesBild), teil('geld', sparschwein), teil('glas', murmeln), teil('hinaus', hinaus)],

  ende(lage_) {
    const t = lage_.t;
    if (t.zeug.length || t.kloetze.length || t.buecher.length || !t.weg) throw new Error('Am Ende liegt noch etwas auf dem Boden.');
    if (!t.regal.every((d, i) => d && d.hoch === i)) throw new Error('Am Ende stehen die Bücher nicht der Größe nach.');
    if ((t.gast || t.ging) && !t.gespielt) throw new Error('Am Ende wurde nicht Verstecken gespielt.');
    if (!t.folgt && lage_.bleibt == null) throw new Error('Am Ende fehlt die Frage, ob der Spieler zu Hause bleibt.');
  },
};

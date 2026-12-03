// W1 „Brücke bauen“ nach dem freigegebenen Verlauf (docs/bach-verlauf.md): ankommen und sehen, was fehlt, die
// Kiste öffnen, reparieren (Boden, Geländer oder Treppe), ausprobieren und hinübergehen, weitergehen.
//
// Anlass: Das Hochwasser hat ein Stück der Brücke mitgenommen. Anfangszustand: Ein Teil ist kaputt, die
// Brückenkiste steht zu am Ufer, alle warten links außerhalb des Bildes. Endzustand: Die Brücke ist ganz, die
// Kiste ist wieder zu, nichts liegt mehr im Gras, alle sind rechts aus dem Bild gegangen.
import { bachstelle } from '../../quer/kulissen/bach.js';
import { inhalt } from '../../../inhalt/index.js';
import { dreiKarten } from '../picknick/gespraech.js';
import saetze from './saetze.js';
import { S, Z, sagt, nickt, alleSchauen, schautAuf, zaehle, zaehltFuer, frage, fragtSpieler, teil, neueLage, waehleTeil, rolle, steigeHinauf, steigeHinab, ordnung, gleichzeitig, alleGehen } from './szene.js';
import * as boden from './boden.js';
import * as gelaender from './gelaender.js';
import * as treppe from './treppe.js';

export const VORHABEN = inhalt.vorhaben.W1;
export const SKRIPT = { id: 'W1', ersetzt: [], lagen: {}, saetze: {} };
export const FASSUNGEN = { ankommen: 'AB', weiter: 'AB', heil: 'AB' };
const TEIL = { boden, gelaender, treppe };

// ---------- Teil 1: Ankommen und sehen, was fehlt

async function ankommen(k, lage) {
  const { b } = k, t = lage.t, f = t.fassung.ankommen, mitKiste = t.teil !== 'treppe';
  await alleGehen(k, (w, i) => (i ? `ufer:${i - 1}` : 'an:gelaender'));
  await alleSchauen(k, 'mitte');
  if (f === 'A') {
    await sagt(k, 'G', 'ankommen.A1', {}, S);
    await sagt(k, 'eule', 'ankommen.A2');
    if (t.gast) await sagt(k, S, 'ankommen.A3');
    await sagt(k, 'eule', mitKiste ? 'ankommen.A4' : 'ankommen.T4');
  } else {
    await sagt(k, S, 'ankommen.B1');
    await sagt(k, 'eule', 'ankommen.B2');
    await sagt(k, 'G', 'ankommen.B3', {}, null);
    await sagt(k, 'eule', mitKiste ? 'ankommen.B4' : 'ankommen.T5');
  }
  // Einer schaut genau hin.
  // Sitzt eine Latte falsch, schaut niemand auf sie: Der Spieler soll sie selbst finden.
  const stelle = { boden: `boden:${t.loch[0] ?? 0}`, gelaender: `latte:${t.gel.fehler ? 0 : t.gel.luecken[0] ?? 0}`, treppe: 'stufe:1' }[t.teil];
  await alleSchauen(k, stelle);
  if (t.teil === 'gelaender' && t.gel.fehler) await sagt(k, 'G', 'schaden.falsch', {}, S);
  else if (t.teil === 'gelaender') await sagt(k, 'G', t.gel.luecken.length === 1 ? 'schaden.gelaender1' : 'schaden.gelaender', {}, S);
  else await sagt(k, S, `schaden.${t.teil}`);
  await schautAuf(k);
}

// ---------- Teil 2: Die Kiste. Die Eule öffnet sie, der Gast holt heraus, was gebraucht wird.

async function kiste(k, lage) {
  const { b } = k, t = lage.t;
  if (t.teil !== 'treppe') {
    await b.fliegeZu('eule', 'auf:kiste');
    await b.wandle(t.kiste, 'kisteoffen');
    await b.fliegeZu('eule', 'an:kiste');
    t.offen = true;
  }
  await TEIL[t.teil].auspacken(k);
  await schautAuf(k);
}

// ---------- Teil 3: Reparieren

async function reparieren(k, lage) {
  await TEIL[lage.t.teil].repariere(k);
}

// ---------- Teil 4: Ausprobieren und hinübergehen

// Auf welchem Brett stehst du? Der Gast geht vor und nennt sein Brett, der Spieler steht auf einem anderen.
async function welchesBrett(k, t) {
  const { b } = k, a = 5 + Math.floor(k.zufall() * 2), p = 2 + Math.floor(k.zufall() * 2), vorn = t.gast ?? 'eule';
  if (t.gast) { await steigeHinauf(k, t.gast); await b.geheZu(t.gast, `boden:${a - 1}:auf`); } else await b.fliegeZu('eule', `boden:${a - 1}:auf`);
  await sagt(k, vorn, 'hin.ich', ordnung(a));
  await steigeHinauf(k, S);
  await b.geheZu(S, `boden:${p - 1}:auf`);
  const bist = () => sagt(k, 'eule', 'hin.duBist', ordnung(p));
  await frage(k, {
    fragt: 'eule', satz: 'hin.du', antwort: { art: 'karten', karten: dreiKarten(p, k.zufall, { min: 1, max: 8 }), richtig: p, zaehlen: t.bretter.slice(0, 8), sagt: (w) => ['hin.ich', ordnung(w)] },
    zaehlt: zaehltFuer(k, 'W1.bretter', p, ([, q]) => q === 'Er'), passt: () => nickt(k),
    zeige: async () => { await sagt(k, 'eule', 'hin.zaehle'); await zaehle(k, 'eule', t.bretter.slice(0, p), 'zahl'); await bist(); },
  });
}

// Gehst du auf das siebte Brett? Der Spieler tippt ein Brett an, und seine Figur geht dorthin.
async function gehAuf(k, t) {
  const { b } = k, ziel = 3 + Math.floor(k.zufall() * 5);
  await steigeHinauf(k, S);
  const geht = async () => { await b.geheZu(S, `boden:${ziel - 1}:auf`); await nickt(k); };
  await frage(k, {
    fragt: 'eule', satz: 'hin.geh', mit: ordnung(ziel), antwort: { art: 'tippen', ziele: t.bretter.slice(0, 8), richtig: t.bretter[ziel - 1], sagt: (w) => ['hin.ichGehe', ordnung(t.bretter.indexOf(w) + 1)] },
    zaehlt: zaehltFuer(k, 'W1.bretter', ziel, ([, q]) => q === 'An'), passt: geht,
    zeige: async (wahl) => {
      if (wahl) await b.geheZu(S, `boden:${t.bretter.indexOf(wahl)}:auf`);
      await sagt(k, 'eule', 'hin.zaehle');
      await zaehle(k, 'eule', t.bretter.slice(0, ziel), 'zahl');
      await geht();
    },
  });
}

// Die lange Brücke: Die Eule zählt die Bretter und lässt manchmal eines aus. Dann zählt jemand beim Gehen nach.
async function langeBruecke(k, t) {
  const { b } = k, irrt = k.zufall() < 0.5, aus = 4 + Math.floor(k.zufall() * 8);
  let n = 0;
  for (let i = 0; i < t.n; i += 1) {
    if (irrt && i === aus) continue;
    n += 1;
    await b.fliegeZu('eule', `boden:${i}:auf`);
    await sagt(k, 'eule', 'zahl', { Z: Z(n) });
  }
  await b.fliegeZu('eule', 'an:ende');
  await sagt(k, 'eule', 'hin.lang', { Z: Z(n) });
  await frage(k, { fragt: 'G', satz: 'stimmt', antwort: { art: 'daumen', richtig: !irrt }, zaehlt: zaehltFuer(k, 'W1.lang', t.n) });
  // Der Gast zählt beim Gehen nach. Ohne Gast geht der Spieler, und die Eule zählt mit.
  const geht = t.gast ?? S, zaehler = t.gast ?? 'eule';
  await sagt(k, zaehler, 'hin.nach');
  await steigeHinauf(k, geht);
  for (let i = 0; i < t.n; i += 1) {
    await b.geheZu(geht, `boden:${i}:auf`);
    await sagt(k, zaehler, 'zahl', { Z: Z(i + 1) });
  }
  await sagt(k, zaehler, 'hin.sind', { Z: Z(t.n) });
}

async function hinueber(k, lage) {
  const { b } = k, t = lage.t;
  // Die Eule probiert die Brücke aus: Sie hüpft darauf.
  await b.fliegeZu('eule', 'mitte');
  await b.geste('eule', 'huepfen');
  await b.geste('eule', 'huepfen');
  await sagt(k, 'eule', 'hin.haelt');
  await b.fliegeZu('eule', 'an:ende');
  const r = rolle(t, 'bretter');
  if (t.n === 16 && fragtSpieler(k, 'W1.lang')) await langeBruecke(k, t);
  else if (fragtSpieler(k, 'W1.bretter') || t.gefragt < 2) await (r?.perspektive === 'An' ? gehAuf(k, t) : welchesBrett(k, t));
  else {
    await steigeHinauf(k, S);
    await b.geheZu(S, 'boden:2:auf');
    await sagt(k, S, 'hin.wackelt');
  }
  // Alle gehen hinüber. Auf dem letzten Stück der Brücke warten sie auf die Eule.
  if (t.gast) { await steigeHinauf(k, t.gast); await b.geheZu(t.gast, `boden:${t.n - 1}:auf`); }
  await steigeHinauf(k, S);
  await b.geheZu(S, `boden:${t.n - (t.n === 16 ? 4 : 3)}:auf`);
  t.hinueber = true;
}

// ---------- Teil 5: Die Kiste schließen, weitergehen

async function raeumeAuf(k, t) {
  const { b } = k;
  await b.fliegeZu('eule', 'an:kiste');
  await gleichzeitig(k, [...t.lose, ...t.plan], (d) => b.packe(d, 'kiste', { ms: 300 }));
  t.lose = [];
  t.plan = [];
  if (t.bo?.kurz) { await b.packe(t.bo.kurz, 'kiste', { ms: 500 }); t.bo.kurz = null; }
  await b.fliegeZu('eule', 'auf:kiste');
  await b.wandle(t.kiste, 'kiste');
  t.offen = false;
}

async function weiter(k, lage) {
  const { b } = k, t = lage.t, f = t.offen ? t.fassung.weiter : 'B';
  if (t.offen) await raeumeAuf(k, t);
  if (f === 'A') {
    await sagt(k, 'eule', 'weiter.A1');
    await b.fliegeZu('eule', 'an:ende');
    await sagt(k, 'G', 'weiter.A2', {}, S);
    await sagt(k, 'eule', 'weiter.A3');
  } else {
    await b.fliegeZu('eule', 'an:ende');
    await sagt(k, S, 'weiter.B1');
    await sagt(k, 'eule', 'weiter.B2');
    await sagt(k, 'G', 'weiter.B3', {}, null);
  }
  await geheWeg(k, t);
  t.merk.teil = t.teil;
  t.merk.besuche += 1;
}

// Alle steigen rechts hinunter und gehen aus dem Bild.
async function geheWeg(k, t) {
  const { b } = k;
  // Auf der Treppe gehen sie hintereinander: Der Nächste folgt ein Stück dahinter.
  await Promise.all([b.fliegeZu('eule', 'rechts'), gleichzeitig(k, t.da.slice(1).reverse(), async (w) => { await steigeHinab(k, w); await b.geheZu(w, 'rechts'); }, 1600)]);
  t.da = [];
}

// ---------- Die Brücke ist heil: Alle gehen ohne Halt hinüber.

async function ueberquere(k, lage) {
  const { b } = k, t = lage.t;
  await alleGehen(k, (w, i) => (i ? `ufer:${i - 1}` : 'an:gelaender'));
  await alleSchauen(k, 'mitte');
  if (t.fassung.heil === 'A') { await sagt(k, S, 'heil.A1'); await sagt(k, 'eule', 'heil.A2'); } else { await sagt(k, 'G', 'heil.B1', {}, S); await sagt(k, 'eule', 'heil.B2'); }
  t.hinueber = true;
  await geheWeg(k, t);
}

// ---------- Der Rückweg vom Spielplatz: Alle kommen von rechts und gehen ohne Halt hinüber zur Wiese.

async function zurueckUeber(k, lage) {
  const { b } = k, t = lage.t;
  await b.fliegeZu('eule', 'an:ende');
  await b.geheZu(S, 'drueben');
  await sagt(k, S, 'zurueck.1');
  await sagt(k, 'eule', 'zurueck.2');
  await b.fliegeZu('eule', 'an:gelaender');
  // Der Gast geht ein Stück hinter dem Spieler.
  const geht = async (w, warte) => {
    if (warte) await b.pause(warte);
    for (let i = 3; i >= 0; i -= 1) await b.geheZu(w, `abstieg:${i}`);
    await b.geheZu(w, `boden:${t.n - 1}:auf`);
    await b.geheZu(w, 'an:bruecke');
    for (let i = 3; i >= 0; i -= 1) await b.geheZu(w, `stufe:${i}:auf:${t.stufen[i]}`);
    for (const o of ['vor:treppe', 'um:kiste', 'links']) await b.geheZu(w, o);
  };
  await Promise.all(t.da.slice(1).map((w, i) => geht(w, i * 1600)));
  await b.fliegeZu('eule', 'links');
  t.hinueber = true;
  t.da = [];
}

// Was alle Rahmen gemeinsam haben. kaputt: Ein Teil der Brücke fehlt. zurueck: Alle kommen von rechts.
function rahmen(kaputt, zurueck = false) {
  const draussen = zurueck ? 'rechts' : 'links';
  return {
    platz: 'bach',
    saetze,

    anfang(lage, besuch) {
      lage.gaeste = lage.gaeste.slice(0, 1);
      const t = lage.t = neueLage(lage, besuch, FASSUNGEN), zufall = besuch.zufall;
      Object.assign(t, { n: rolle(t, 'lang') && t.raum >= 20 ? 16 : 8, teil: null, loch: [], stufen: [0, 1, 2, 3], bretter: [], latten: [], pfosten: [], lose: [], plan: [], oben: new Set(), kiste: null, offen: false, hinueber: false });
      gelaender.heil(t, zufall);
      if (!kaputt) return;
      t.teil = lage.teil ?? waehleTeil(t, zufall);
      TEIL[t.teil].plane(t, zufall);
    },

    async aufbau(b, lage) {
      const t = lage.t, g = t.gel;
      await b.zeigeStation(bachstelle(t.gast, { bretter: t.n, latten: g.N }));
      await b.setzeFigur('eule', 'eule', { draussen });
      await b.setzeFigur(S, 'spieler', { draussen });
      if (t.gast) await b.setzeFigur(t.gast, 0, { draussen });
      t.kiste = await b.hole('kiste', 'kiste');
      for (let i = 0; i < t.n; i += 1) t.bretter.push(t.loch.includes(i) ? null : await b.hole('bohle', `boden:${i}`, { i: t.n === 16 ? 1 : 0 }));
      for (let i = 0; i < g.N; i += 1) t.latten.push(g.ist?.[i] == null && g.luecken.includes(i) ? null : await b.hole('latte', `latte:${i}`, { i: g.ist?.[i] ?? g.soll[i] }));
      if (t.teil === 'treppe') await treppe.baue(b, t);
      else for (let h = 0; h < 4; h += 1) t.pfosten.push(await b.hole('pfosten', `stufe:${h}:${h}`, { i: h }));
    },

    teile: kaputt ? [teil('ankommen', ankommen), teil('kiste', kiste), teil('reparieren', reparieren), teil('hinueber', hinueber), teil('weiter', weiter)] : [teil('ueberqueren', zurueck ? zurueckUeber : ueberquere)],

    ende(lage) {
      const t = lage.t;
      if (t.bretter.some((d) => !d)) throw new Error('Am Ende fehlt ein Brett im Boden.');
      if (!gelaender.ganz(t) || t.latten.some((d) => !d)) throw new Error('Am Ende fehlt eine Latte im Geländer.');
      if (!t.stufen.every((h, i) => h === i)) throw new Error('Am Ende steht die Treppe nicht der Höhe nach.');
      if (t.offen || t.lose.length || t.plan.length) throw new Error('Am Ende ist die Kiste offen, oder es liegt noch etwas im Gras.');
      if (!t.hinueber || t.da.length) throw new Error(`Am Ende sind noch an der Brücke: ${t.da.join(', ')}`);
    },
  };
}

export const heil = rahmen(false);
export const zurueck = rahmen(false, true);
export default rahmen(true);

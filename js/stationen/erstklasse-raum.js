// Der Stoff der ersten Klasse, Teil Raum und Form (docs/faehigkeiten.md, Abschnitt E): Symmetrie (E7), Körper
// (E8) und Wege (E9). Wie in erstklasse.js spielt eine Station eine Szene nur, wenn die Auswahl der Welt dem
// Spieler den Schritt heute gibt. k ist der Besuch aus js/skript/ablauf.js. Diese Datei fasst kein DOM an.
import { sagt, alleSchauen, schautAuf, frage, gastOder } from './teich/szene.js';
import { rolle, wertung } from './erstklasse.js';

const ab = (k, dinge, wohin, ms = 900) => Promise.all(dinge.map((d, i) => k.b.packe(d, wohin, { ms: ms + 60 * i })));
// Ein Ding zum Antippen.
const ziel = (ding, wert) => ({ ort: ding, wert });
// n verschiedene Einträge aus liste, gemischt. Rein bis auf den Zufall.
export function ziehe(liste, n, zufall) {
  const rest = [...liste], aus = [];
  while (aus.length < n && rest.length) aus.push(rest.splice(Math.floor(zufall() * rest.length), 1)[0]);
  return aus;
}

// ---------- E7: Symmetrie. Schmetterlinge setzen sich; ihre Flügel sind gleich oder nicht.

// Drei Schmetterlinge, nur einer mit gleichen Flügeln. Liefert die Bildnummern und wo der gleiche sitzt. Rein.
export function dreiFalter(zufall) {
  const gleich = Math.floor(zufall() * 3), farben = ziehe([0, 1, 2, 3], 3, zufall);
  const bilder = farben.map((c, i) => {
    const [l, r] = ziehe([1, 2, 3, 4], 2, zufall);
    return c * 100 + l * 10 + (i === gleich ? l : r);
  });
  return { bilder, gleich };
}

// f: { e7, orte: drei Plätze, mitte: der Platz für einen allein, lose: drei Plätze für Flügel, kommt, weg, s }
export async function falter(k, f) {
  const p = rolle(k, f.e7);
  if (!p) return false;
  await FALTER[p](k, f);
  await schautAuf(k);
  return true;
}

async function fliegenHer(k, f, bilder, orte) {
  const dinge = [];
  for (const i of bilder) dinge.push(await k.b.hole('falter', f.kommt, { i, s: f.s }));
  await sagt(k, 'eule', 'ek.falter.vor');
  await Promise.all(dinge.map((d, j) => k.b.schiebe(d, orte[j], { ms: 1100 + 120 * j, bogen: 80 })));
  return dinge;
}

const FALTER = {
  async Er(k, f) {
    const { bilder, gleich } = dreiFalter(k.zufall), dinge = await fliegenHer(k, f, bilder, f.orte);
    await alleSchauen(k, dinge[1]);
    await sagt(k, 'eule', 'ek.falter.drei');
    const zeig = async () => { await k.b.zeigeTipp(dinge[gleich], 700); await sagt(k, 'eule', 'ek.falter.dieser'); };
    await frage(k, {
      fragt: 'eule', satz: 'ek.falter.gleich', antwort: { art: 'tippen', ziele: dinge.map(ziel).map((z, j) => ({ ...z, wert: j })), richtig: gleich },
      zaehlt: wertung(k, f.e7, 'Er', 3), passt: zeig, zeige: zeig,
    });
    await sagt(k, 'eule', 'ek.falter.fort');
    await ab(k, dinge, f.weg);
  },
  // Einem fehlt ein Flügel. Drei Flügel liegen daneben: Welcher passt?
  async Vo(k, f) {
    const c = Math.floor(k.zufall() * 4), [l, ...andere] = ziehe([1, 2, 3, 4], 3, k.zufall);
    const [eins] = await fliegenHer(k, f, [c * 100 + l * 10], [f.mitte]);
    const muster = ziehe([l, ...andere], 3, k.zufall), fluegel = [];
    for (const [j, m] of muster.entries()) fluegel.push(await k.b.hole('fluegel', f.lose[j], { i: c * 100 + m, s: f.s }));
    await alleSchauen(k, eins);
    await sagt(k, 'eule', 'ek.falter.fehlt');
    const richtig = muster.indexOf(l);
    const setze = async () => {
      await k.b.packe(fluegel[richtig], f.mitte, { ms: 700 });
      await k.b.wandle(eins, 'falter', { i: c * 100 + l * 11 });
      await sagt(k, 'eule', 'ek.falter.passt');
    };
    await frage(k, {
      fragt: 'eule', satz: 'ek.falter.welcher', antwort: { art: 'tippen', ziele: fluegel.map((d, j) => ziel(d, j)), richtig },
      zaehlt: wertung(k, f.e7, 'Vo', 3), passt: setze, zeige: async () => { await k.b.zeigeTipp(fluegel[richtig], 600); await setze(); },
    });
    await ab(k, fluegel.filter((_, j) => j !== richtig), f.weg, 500);
    await sagt(k, 'eule', 'ek.falter.fort');
    await ab(k, [eins], f.weg);
  },
  // Jemand legt einen Flügel an und sagt, jetzt seien beide gleich.
  async Pr(k, f) {
    const c = Math.floor(k.zufall() * 4), [l, falsch] = ziehe([1, 2, 3, 4], 2, k.zufall), passt = k.zufall() < 0.5, m = passt ? l : falsch;
    const [eins] = await fliegenHer(k, f, [c * 100 + l * 10], [f.mitte]);
    const wer = gastOder(k);
    await alleSchauen(k, eins);
    await sagt(k, 'eule', 'ek.falter.fehlt');
    await sagt(k, wer, 'ek.falter.lege');
    const fl = await k.b.hole('fluegel', f.lose[2], { i: c * 100 + m, s: f.s });
    await k.b.packe(fl, f.mitte, { ms: 700 });
    await k.b.wandle(eins, 'falter', { i: c * 100 + l * 10 + m });
    await sagt(k, wer, 'ek.falter.gleich2');
    const zeig = async () => {
      if (passt) { await sagt(k, 'eule', 'ek.falter.dieser'); return; }
      await sagt(k, 'eule', 'ek.falter.anders');
      await k.b.wandle(eins, 'falter', { i: c * 100 + l * 11 });
      await sagt(k, 'eule', 'ek.falter.passt');
    };
    await frage(k, { fragt: 'eule', satz: 'ek.stimmt', antwort: { art: 'daumen', richtig: passt }, zaehlt: wertung(k, f.e7, 'Pr', 3), passt: zeig, zeige: zeig });
    await sagt(k, 'eule', 'ek.falter.fort');
    await ab(k, [eins], f.weg);
  },
};

// ---------- E8: Körper. Kugel, Würfel, Zylinder und Quader; was rollt, was bleibt liegen.

export const FORM = {
  kugel: { form: 'eine Kugel', Der: 'Die Kugel' }, wuerfel: { form: 'ein Würfel', Der: 'Der Würfel' },
  zylinder: { form: 'ein Zylinder', Der: 'Der Zylinder' }, quader: { form: 'ein Quader', Der: 'Der Quader' },
};
// Was bei der Probe rollt: Die Rutsche hinunter rollen Kugel und Zylinder, vom Turm nur die Kugel.
export const rollt = (probe, art) => art === 'kugel' || (probe === 'rutsche' && art === 'zylinder');
// Drei Körper, von denen genau einer rollt. Rein bis auf den Zufall.
export function dreiKoerper(probe, zufall) {
  const runde = Object.keys(FORM).filter((a) => rollt(probe, a)), eckige = Object.keys(FORM).filter((a) => !rollt(probe, a));
  return ziehe([ziehe(runde, 1, zufall)[0], ...ziehe(eckige, 2, zufall)], 3, zufall);
}

// q: { e8, probe: 'rutsche' | 'turm', orte: drei Plätze, kommt, weg, s, bahn: Orte bis unten (Rutsche),
//      basis, oben, runter (Turm), vor: Satz davor }
export async function koerper(k, q) {
  const p = rolle(k, q.e8);
  if (!p) return false;
  const { b } = k;
  if (q.vor) await sagt(k, 'eule', q.vor);
  const basis = q.probe === 'turm' ? await b.hole('koerper', q.basis, { i: 'wuerfel', s: q.s }) : null;
  const arten = p === 'Er' ? ziehe(Object.keys(FORM), 3, k.zufall) : dreiKoerper(q.probe, k.zufall), dinge = [];
  for (const [j, a] of arten.entries()) dinge.push(await b.hole('koerper', q.kommt ?? q.orte[j], { i: a, s: q.s }));
  await Promise.all(dinge.map((d, j) => b.schiebe(d, q.orte[j], { ms: 800 + 100 * j })));
  await alleSchauen(k, dinge[1]);
  await KOERPER[p](k, q, arten, dinge);
  await ab(k, [...dinge, basis].filter(Boolean), q.weg, 600);
  await schautAuf(k);
  return true;
}

// Ausprobieren: Das Ding kommt nach oben und rollt hinunter oder bleibt liegen.
async function probiere(k, q, art, ding, j) {
  const { b } = k, mit = FORM[art];
  await b.schiebe(ding, q.oben, { ms: 700, bogen: 60 });
  if (rollt(q.probe, art)) {
    for (const o of q.probe === 'rutsche' ? q.bahn : [q.runter]) await b.schiebe(ding, o, { ms: 450, bogen: q.probe === 'turm' ? 30 : 0 });
    await sagt(k, 'eule', 'ek.koerper.rollt', mit);
  } else await sagt(k, 'eule', 'ek.koerper.bleibt', mit);
  await b.schiebe(ding, q.orte[j], { ms: 700, bogen: 50 });
}

const KOERPER = {
  // Welches davon ist ein Würfel?
  async Er(k, q, arten, dinge) {
    const j = Math.floor(k.zufall() * 3), mit = FORM[arten[j]];
    const zeig = async () => { await k.b.zeigeTipp(dinge[j], 700); await sagt(k, 'eule', 'ek.koerper.dasIst', mit); };
    await frage(k, {
      fragt: 'eule', satz: 'ek.koerper.welches', mit, antwort: { art: 'tippen', ziele: dinge.map((d, i) => ziel(d, i)), richtig: j },
      zaehlt: wertung(k, q.e8, 'Er', 3), passt: zeig, zeige: zeig,
    });
  },
  // Welches rollt hinunter? Danach probieren alle es aus.
  async Vo(k, q, arten, dinge) {
    const j = arten.findIndex((a) => rollt(q.probe, a)), anderes = (j + 1) % 3;
    const probe = async () => { await probiere(k, q, arten[anderes], dinge[anderes], anderes); await probiere(k, q, arten[j], dinge[j], j); };
    await frage(k, {
      fragt: 'eule', satz: q.probe === 'turm' ? 'ek.koerper.vomTurm' : 'ek.koerper.rutsche', antwort: { art: 'tippen', ziele: dinge.map((d, i) => ziel(d, i)), richtig: j },
      zaehlt: wertung(k, q.e8, 'Vo', 3), passt: probe, zeige: probe,
    });
  },
  // Jemand sagt, ob ein Ding rollt. Danach probieren sie es aus.
  async Pr(k, q, arten, dinge) {
    const j = Math.floor(k.zufall() * 3), sagtRollt = k.zufall() < 0.5, mit = FORM[arten[j]];
    await k.b.zeigeTipp(dinge[j], 500);
    await sagt(k, gastOder(k), sagtRollt ? 'ek.koerper.meintRollt' : 'ek.koerper.meintBleibt', mit);
    const probe = () => probiere(k, q, arten[j], dinge[j], j);
    await frage(k, { fragt: 'eule', satz: 'ek.stimmt', antwort: { art: 'daumen', richtig: sagtRollt === rollt(q.probe, arten[j]) }, zaehlt: wertung(k, q.e8, 'Pr', 3), passt: probe, zeige: probe });
  },
};

// ---------- E9: Wege. Ein Käfer krabbelt über drei mal drei Steine: geradeaus, links, rechts.

const SEITE = { '-1': 'links', 1: 'rechts' };
const WEIT = { 1: ['Ein Feld', 'ein Feld'], 2: ['Zwei Felder', 'zwei Felder'] };
// Ein Weg vom Start unten in der Mitte: g Felder geradeaus, dann eins zur Seite. Liefert die Felder. Rein.
export function weg(g, seite) {
  const felder = [];
  for (let r = 1; r <= g; r += 1) felder.push([1, r]);
  felder.push([1 + seite, g]);
  return felder;
}
const ansage = (g, seite) => ({ A: WEIT[g][0], a: WEIT[g][1], seite: SEITE[seite] });

// w: { e9, art, feld(spalte, reihe) → Ort, s, weg, vor }
export async function kaefer(k, w) {
  const p = rolle(k, w.e9);
  if (!p) return false;
  const { b } = k, steine = new Map();
  if (w.vor) await sagt(k, 'eule', w.vor);
  for (let r = 0; r < 3; r += 1) for (let c = 0; c < 3; c += 1) steine.set(`${c}:${r}`, await b.hole(w.art, w.feld(c, r), { i: '' }));
  const kf = await b.hole('kaefer', w.feld(1, 0), { s: w.s });
  await alleSchauen(k, kf);
  await sagt(k, 'eule', 'ek.weg.kaefer');
  const g = 1 + Math.floor(k.zufall() * 2), seite = k.zufall() < 0.5 ? -1 : 1;
  await KAEFER[p](k, w, { kf, steine, g, seite });
  await ab(k, [kf], w.weg, 900);
  await ab(k, [...steine.values()].reverse(), w.feld(1, 0), 150);
  await schautAuf(k);
  return true;
}

const krabble = async (k, w, kf, felder) => { for (const [c, r] of felder) await k.b.schiebe(kf, w.feld(c, r), { ms: 550 }); };
const ziele = (steine, ohne) => [...steine.entries()].filter(([key]) => key !== ohne).map(([key, d]) => ziel(d, key));

const KAEFER = {
  // Die Eule sagt jeden Schritt an, das Kind tippt, wohin der Käfer krabbelt.
  async Ma(k, w, { kf, steine, g, seite }) {
    await sagt(k, 'eule', 'ek.weg.gerade', ansage(g, seite));
    const vor = `1:${g}`, hin = () => krabble(k, w, kf, weg(g, seite).slice(0, g));
    await frage(k, { fragt: 'eule', satz: 'ek.weg.wohin', antwort: { art: 'tippen', ziele: ziele(steine, '1:0'), richtig: vor }, zaehlt: wertung(k, w.e9, 'Ma', 3), passt: hin, zeige: async () => { await k.b.zeigeTipp(steine.get(vor), 500); await hin(); } });
    await sagt(k, 'eule', 'ek.weg.dann', ansage(g, seite));
    const ende = `${1 + seite}:${g}`, dahin = () => krabble(k, w, kf, [[1 + seite, g]]);
    await frage(k, { fragt: 'eule', satz: 'ek.weg.wohin', folge: true, antwort: { art: 'tippen', ziele: ziele(steine, vor), richtig: ende }, passt: dahin, zeige: async () => { await k.b.zeigeTipp(steine.get(ende), 500); await dahin(); } });
  },
  // Die Eule sagt den ganzen Weg an. Wo kommt der Käfer an?
  async Vo(k, w, { kf, steine, g, seite }) {
    await sagt(k, 'eule', 'ek.weg.ansage', ansage(g, seite));
    const ende = `${1 + seite}:${g}`;
    const los = async () => { await krabble(k, w, kf, weg(g, seite)); await sagt(k, 'eule', 'ek.weg.da'); };
    await frage(k, { fragt: 'eule', satz: 'ek.weg.wo', antwort: { art: 'tippen', ziele: ziele(steine, '1:0'), richtig: ende }, zaehlt: wertung(k, w.e9, 'Vo', 3), passt: los, zeige: los });
  },
  // Der Käfer krabbelt. Jemand beschreibt den Weg, manchmal falsch.
  async Pr(k, w, { kf, g, seite }) {
    await krabble(k, w, kf, weg(g, seite));
    const richtig = k.zufall() < 0.5, falschG = k.zufall() < 0.5;
    const gesagt = richtig ? [g, seite] : falschG ? [3 - g, seite] : [g, -seite];
    await sagt(k, gastOder(k), 'ek.weg.war', ansage(...gesagt));
    const zeig = () => sagt(k, 'eule', 'ek.weg.war', ansage(g, seite));
    await frage(k, { fragt: 'eule', satz: 'ek.stimmt', antwort: { art: 'daumen', richtig }, zaehlt: wertung(k, w.e9, 'Pr', 3), passt: richtig ? null : zeig, zeige: zeig });
  },
};

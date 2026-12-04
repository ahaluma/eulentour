// Die drei Spiele im Baumhaus auf der neuen Bühne (docs/stationen.md): Kugelautomat,
// Memory und Perlen verstecken. Die Regeln stehen in js/baumhaus.js und bleiben, wie sie sind. Die Eule spielt
// in jedem Spiel selbst mit, wie beim „Gleichen Bild“ zu Hause, und am Ende kommt ein Stern an die Tafel des
// Spiels. Jedes Spiel liefert 'kind', 'eule' oder 'gleich' und merkt in der Lage, was danach auf dem Teppich
// liegt (t.rest).
// Die Fragen mitten im Spiel zählen nicht für den Lernstand, außer q.zaehlt nennt einen Schritt.
import { KUGELN, restKarten, kugelZiel, merkeKugeln, memoryPaare, merkeMemory, eulenzug, ketteLaenge, merkePerlen, klauHoechstens, euleRaet } from '../../baumhaus.js';
import { FARBEN } from '../../quer/baumhausdinge.js';
import { hoere, werteAntwort } from '../picknick/teile/fragen.js';
import { S, Z, z, aus, sagt, alleSchauen, schautAuf, mische, sternAnDieTafel } from './szene.js';

// So lange wartet die Eule im Spiel auf einen Zug. Kommt keiner, zieht sie für den Spieler.
export const ZUG_MS = 15000;
const WEM = { blau: 'kind', rot: 'eule' };

// Eine Frage im Spiel: drei Zahlenkarten, ohne Urteil. Liefert, ob die Antwort passt.
async function frageZahl(k, satz, n, max, zaehlt = null) {
  const { b } = k, { zahlen } = restKarten(n, Math.max(max, 3));
  await b.schaue('eule', S);
  await sagt(k, 'eule', satz);
  const wahl = await hoere(k, { art: 'karten', karten: zahlen });
  await b.raeumeAntworten();
  if (wahl != null) { k.tag.ohneAntwort = 0; werteAntwort(k, zaehlt, wahl === n); } else k.tag.ohneAntwort = (k.tag.ohneAntwort ?? 0) + 1;
  await schautAuf(k);
  return wahl === n;
}

// ---------- Der Kugelautomat

// Blau gehört dem Spieler, Rot der Eule, Gelb keinem. Abwechselnd dreht jeder am Knopf, der Spieler fängt an.
// Eine Kugel fällt heraus und rollt in die passende Dose, egal wer gedreht hat. Für jede Kugel kommt eine neue in
// den Automaten.
export async function kugeln(k) {
  const { b, zufall } = k, t = k.lage.t, ziel = t.ziel ?? kugelZiel(t.haus, t.alter);
  const farben = mische(FARBEN.flatMap((f) => Array(KUGELN[f]).fill(f)), zufall), dose = { kind: [], eule: [] };
  const automat = await b.hole('automat', 'automat'), dosen = [await b.hole('kugeldose', 'dose:eule', { i: ziel === 5 ? 1 : 3 }), await b.hole('kugeldose', 'dose:kind', { i: ziel === 5 ? 0 : 2 })];
  const drin = [];
  for (const [i, f] of farben.entries()) drin.push(await b.hole('bkugel', `auto:${i}`, { i: FARBEN.indexOf(f) }));
  t.rest = { automat, dosen, drin, dose, ziel };
  await alleSchauen(k, 'automat');
  await sagt(k, 'eule', 'ku.an1');
  await sagt(k, 'eule', 'ku.an2', { zahl: z(ziel) });
  let gefragt = 0, wer = null, dreh = 0;
  for (let runde = 0; runde < 400 && !wer; runde += 1) {
    if (runde % 2 === 0) {
      // Der Spieler ist dran. Tippt er nicht, dreht die Eule für ihn.
      if (runde === 0) { await b.schaue('eule', S); await sagt(k, 'eule', 'ku.dreh'); } else if (runde < 6) { await b.schaue('eule', S); await sagt(k, 'eule', 'ku.duDran'); }
      const tipp = await b.tippe(['knopf'], { ms: ZUG_MS });
      await b.raeumeAntworten();
      if (tipp != null) k.tag.ohneAntwort = 0;
    } else {
      // Die Eule ist dran: Sie schaut auf den Knopf und dreht selbst.
      await b.schaue('eule', 'knopf');
      if (runde < 4 || zufall() < 0.25) await sagt(k, 'eule', 'ku.ichDran');
      await b.pause(400);
    }
    await b.wandle(automat, 'automat', { i: (dreh += 1) });
    const i = Math.floor(zufall() * drin.length), farbe = farben[i], kugel = drin[i], hat = WEM[farbe];
    await b.schiebe(kugel, 'auswurf', { ms: 450 });
    await sagt(k, 'eule', `ku.${farbe}`);
    if (hat) { await b.schiebe(kugel, `dose:${hat}:${dose[hat].length}:${ziel}`, { ms: 400, bogen: 40 }); dose[hat].push(kugel); } else await b.packe(kugel, 'kiste', { ms: 400 });
    farben[i] = aus(FARBEN, zufall);
    drin[i] = await b.hole('bkugel', `auto:${i}`, { i: FARBEN.indexOf(farben[i]) });
    if (hat && dose[hat].length === ziel) wer = hat;
    // Höchstens zweimal fragt die Eule, wie viele Kugeln dem Spieler noch fehlen.
    else if (hat === 'kind' && gefragt < 2 && zufall() < 0.4) {
      gefragt += 1;
      const fehlt = ziel - dose.kind.length;
      await frageZahl(k, 'ku.noch', fehlt, ziel);
      await b.zeigeTipp('dose:kind', 500);
      await sagt(k, 'eule', fehlt === 1 ? 'ku.leer1' : 'ku.leer', { Z: Z(fehlt) });
    }
  }
  wer ??= dose.kind.length >= dose.eule.length ? 'kind' : 'eule';
  await b.zeigeTipp(`dose:${wer}`, 700);
  await sagt(k, 'eule', `ku.${wer}`);
  if (Math.abs(dose.kind.length - dose.eule.length) === 1) await sagt(k, S, 'ku.knapp');
  merkeKugeln(t.haus, wer);
  await sternAnDieTafel(k, wer);
  return wer;
}

// ---------- Memory

const paarText = (n) => (n === 0 ? 'noch kein Paar' : n === 1 ? 'ein Paar' : `${z(n)} Paare`);

// Verdeckte Würfelbilder, immer zwei gleiche. Abwechselnd deckt jeder zwei Karten auf, der Spieler fängt an.
export async function memory(k) {
  const { b, zufall } = k, t = k.lage.t, paare = t.paareZahl ?? memoryPaare(t.haus, t.alter);
  const werte = mische([1, 2, 3, 4, 5, 6], zufall).slice(0, paare), karten = mische([...werte, ...werte], zufall), dinge = [];
  for (let i = 0; i < karten.length; i += 1) dinge.push(await b.hole('mkarte', `m:${paare}:${i}`, { i: 0 }));
  const gefunden = new Set(), gesehen = new Set(), hat = { kind: [], eule: [] };
  t.rest = { paare: hat };
  await alleSchauen(k, `m:${paare}:0`);
  await sagt(k, 'eule', 'me.an');
  await b.schaue('eule', S);
  await sagt(k, 'eule', 'me.fang');
  for (let zug = 0; gefunden.size < karten.length; zug += 1) {
    const wer = zug % 2 === 0 ? 'kind' : 'eule', zu = karten.map((_, i) => i).filter((i) => !gefunden.has(i));
    let a, c;
    if (wer === 'kind') {
      if (zug > 0 && zug < 6) await sagt(k, 'eule', 'me.duDran');
      // Tippt der Spieler nicht, deckt die Eule für ihn eine Karte auf.
      const waehle = async (frei) => { const w = await b.tippe(frei.map((i) => dinge[i]), { ms: ZUG_MS }); await b.raeumeAntworten(); if (w != null && dinge.includes(w)) { k.tag.ohneAntwort = 0; return dinge.indexOf(w); } return aus(frei, zufall); };
      a = await waehle(zu);
      await b.wandle(dinge[a], 'mkarte', { i: karten[a] });
      c = await waehle(zu.filter((i) => i !== a));
      await b.wandle(dinge[c], 'mkarte', { i: karten[c] });
    } else {
      // Die Eule ist dran. Sie überlegt kurz und deckt dann selbst zwei Karten auf.
      [a, c] = eulenzug(karten, zu, gesehen, zufall);
      if (zug < 4 || zufall() < 0.25) await sagt(k, 'eule', 'me.ichDran');
      await b.geste('eule', 'denken');
      await b.schaue('eule', dinge[a]);
      await b.wandle(dinge[a], 'mkarte', { i: karten[a] });
      await b.pause(500);
      await b.wandle(dinge[c], 'mkarte', { i: karten[c] });
    }
    gesehen.add(a).add(c);
    await b.pause(700);
    if (karten[a] === karten[c]) {
      gefunden.add(a).add(c);
      await sagt(k, 'eule', wer === 'kind' ? 'me.dein' : 'me.mein');
      // Ein Paar liegt als eine Karte bei dem, der es gefunden hat.
      await b.schiebe(dinge[a], `paar:${wer}:${hat[wer].length}`, { ms: 350, bogen: 30 });
      await b.packe(dinge[c], `paar:${wer}:${hat[wer].length}`, { ms: 350 });
      hat[wer].push(dinge[a]);
    } else {
      if (wer === 'eule' && zufall() < 0.3) await sagt(k, 'eule', 'me.verschieden');
      await b.wandle(dinge[a], 'mkarte', { i: 0 });
      await b.wandle(dinge[c], 'mkarte', { i: 0 });
    }
  }
  const ausgang = hat.kind.length > hat.eule.length ? 'kind' : hat.kind.length < hat.eule.length ? 'eule' : 'gleich';
  await schautAuf(k);
  await sagt(k, 'eule', 'me.stand', { deins: paarText(hat.kind.length), meins: paarText(hat.eule.length) });
  await sagt(k, 'eule', `me.${ausgang}`);
  merkeMemory(t.haus, ausgang);
  await sternAnDieTafel(k, ausgang);
  return ausgang;
}

// ---------- Perlen verstecken

const sternText = (n) => (n === 0 ? 'noch keinen Stern' : n === 1 ? 'einen Stern' : `${z(n)} Sterne`);

// Zwei Runden. Erst versteckt die Eule Perlen unter dem Tuch, und der Spieler sagt, wie viele fehlen. Dann
// versteckt der Spieler welche, während die Eule sich umdreht, und die Eule rät. Wer es trifft, bekommt
// einen Stern. zaehlt: wofür die erste Antwort des Spielers im Lernstand zählt (B2.geklaut), oder null.
export async function perlen(k, { zaehlt = null } = {}) {
  const { b, zufall } = k, t = k.lage.t, n = t.kette ?? ketteLaenge(t.haus, t.alter), ort = (j) => `kette:${n}:${j}`;
  const schnur = await b.hole('schnur', `kette:${n}`, { i: n }), beutel = [await b.hole('beutel', 'beutel:eule', { i: 1 }), await b.hole('beutel', 'beutel:kind', { i: 0 })];
  let kette = [];
  for (let j = 0; j < n; j += 1) kette.push(await b.hole('perle', ort(j)));
  const sterne = { kind: [], eule: [] }, stern = async (wer) => { sterne[wer].push(await b.hole('stern', `stern:${wer}:${sterne[wer].length}`)); await sagt(k, 'eule', `pe.stern.${wer}`); };
  t.rest = { schnur, beutel, kette: () => kette, sterne };
  // Die Perlen aus dem Beutel kommen zurück an die Kette. Die Eule zählt sie dabei.
  const zurueck = async (wer, m) => {
    for (let j = 0; j < m; j += 1) {
      const p = await b.hole('perle', `beutel:${wer}`);
      await b.schiebe(p, ort(kette.length), { ms: 350, bogen: 40 });
      kette.push(p);
      await sagt(k, 'eule', 'zahl', { Z: Z(j + 1) });
    }
  };
  await alleSchauen(k, `kette:${n}`);
  await sagt(k, 'eule', 'pe.an', { zahl: z(n) });
  for (let runde = 0; runde < 2; runde += 1) {
    // Die Eule versteckt: Unter dem Tuch verschwinden die letzten Perlen im Beutel.
    await sagt(k, 'eule', runde === 0 ? 'pe.decke' : 'pe.wieder');
    const tuch = await b.hole('decktuch', `kette:${n}`, { i: n }), weg = 1 + Math.floor(zufall() * klauHoechstens(n));
    await b.pause(500);
    for (const p of kette.splice(n - weg)) await b.packe(p, ort(0), { ms: 1 });
    await b.zeigeTipp('beutel:eule', 500);
    await b.packe(tuch, 'beutel:eule', { ms: 400 });
    const passt = await frageZahl(k, 'pe.wieviele', weg, n - 1, runde === 0 ? zaehlt : null);
    await zurueck('eule', weg);
    await sagt(k, 'eule', weg === 1 ? 'pe.waren1' : 'pe.waren', { Z: Z(weg) });
    if (passt) await stern('kind');
    // Der Spieler versteckt: Er zieht Perlen in seinen Beutel oder tippt sie an. Tut er eine Weile nichts mehr, dreht die Eule sich zurück.
    await sagt(k, 'eule', 'pe.um');
    await b.dreheUm('eule', true);
    await sagt(k, 'eule', 'pe.du');
    let m = 0, daneben = 0;
    while (m < n - 1) {
      const zug = await b.ziehe([...kette], ['beutel:kind'], { ms: m ? 4000 : ZUG_MS }), w = zug?.ding;
      if ((zug?.daneben || zug?.figur) && (daneben += 1) < 4) continue;
      if (!kette.includes(w)) break;
      k.tag.ohneAntwort = 0;
      kette.splice(kette.indexOf(w), 1);
      await b.packe(w, 'beutel:kind', { ms: 300 });
      m += 1;
    }
    await b.raeumeAntworten();
    await b.dreheUm('eule', false);
    // Die übrigen Perlen rücken zusammen, damit die Eule nicht an den Lücken zählt.
    for (const [j, p] of kette.entries()) await b.schiebe(p, ort(j), { ms: 60 });
    if (m === 0) { await sagt(k, 'eule', 'pe.es0'); continue; }
    const rat = euleRaet(m, n - 1, zufall);
    await b.schaue('eule', S);
    await sagt(k, 'eule', rat === 1 ? 'pe.rate1' : 'pe.rate', { zahl: z(rat) });
    await hoere(k, { art: 'daumen' });
    await b.raeumeAntworten();
    await zurueck('kind', m);
    await sagt(k, 'eule', m === 1 ? 'pe.es1' : 'pe.es', { zahl: z(m) });
    if (rat === m) await stern('eule');
  }
  const ausgang = sterne.kind.length > sterne.eule.length ? 'kind' : sterne.kind.length < sterne.eule.length ? 'eule' : 'gleich';
  await schautAuf(k);
  await sagt(k, 'eule', 'pe.stand', { deins: sternText(sterne.kind.length), meins: sternText(sterne.eule.length) });
  await sagt(k, 'eule', `pe.${ausgang}`);
  merkePerlen(t.haus, ausgang);
  await sternAnDieTafel(k, ausgang);
  return ausgang;
}

export const SPIEL = { kugeln, memory, perlen };

// Was nach einem Spiel noch auf dem Teppich liegt, als Liste von Dingen.
export function reste(t) {
  const r = t.rest ?? {};
  if (t.spiel === 'kugeln') return [...r.dose.kind, ...r.dose.eule, ...r.drin, ...r.dosen, r.automat];
  if (t.spiel === 'memory') return [...r.paare.kind, ...r.paare.eule];
  return [...r.kette(), r.schnur, ...r.beutel, ...r.sterne.kind, ...r.sterne.eule];
}

// Der Stoff der ersten Klasse für begabte Kinder (docs/faehigkeiten.md, Abschnitt E): kleine Szenen, die eine
// Station nur dann spielt, wenn die Auswahl der Welt dem Spieler den Schritt gibt. Sonst läuft die Station wie
// immer. Es gibt keine Rechenzeichen und keine geschriebenen Aufgaben: Alles ist Handlung, und die Eule
// sagt Zahlen nur als Wörter. k ist der Besuch aus js/skript/ablauf.js. Diese Datei fasst kein DOM an.
import { Z, sagt, nickt, alleSchauen, schautAuf, zaehltFuer, frage, fragtSpieler, gastOder } from './teich/szene.js';
import { dreiKarten } from './picknick/gespraech.js';

// Die Perspektive, in der der Spieler heute bei diesem Schritt gefragt wird, oder null.
export const rolle = (k, schritt) => (fragtSpieler(k, schritt) ? k.lage.t.kind.get(schritt).perspektive ?? null : null);
// Wofür die Antwort zählt: nur die gefragte Perspektive.
export const wertung = (k, schritt, p, n) => zaehltFuer(k, schritt, n, ([, q]) => q === p);
// Was jemand behauptet: die Zahl selbst oder in einem von zwei Fällen eins daneben. Rein.
export function behauptung(n, zufall, { min = 0, max = 20 } = {}) {
  if (zufall() < 0.5) return n;
  const daneben = [n - 1, n + 1].filter((x) => x >= min && x <= max);
  return daneben[Math.floor(zufall() * daneben.length)] ?? n;
}
const zw = (n) => Z(n).toLowerCase();
const zahlen = (a, b, c) => ({ A: Z(a), a: zw(a), ...(b != null ? { B: Z(b), b: zw(b) } : {}), ...(c != null ? { c: zw(c) } : {}) });

// ---------- Die lange Reihe von elf bis zwanzig (E3, E4)

// Zahlen, die die Eule rückwärts oder in Zweierschritten sagt. art: 'rueck' oder 'zwei'. Rein.
//   Liefert { gesagt: die Zahlen bis zur Pause, weiter: die nächste Zahl }.
export function folge(art, zufall) {
  if (art === 'rueck') {
    const von = 20 - Math.floor(zufall() * 3), gesagt = [von, von - 1, von - 2];
    return { gesagt, weiter: von - 3 };
  }
  const von = 12 + 2 * Math.floor(zufall() * 2), gesagt = [von, von + 2, von + 4];
  return { gesagt, weiter: von + 6 };
}

// Eine Folge mit einem Fehler: Eine Zahl fehlt. Rein.
export function folgeMitFehler(art, zufall) {
  const { gesagt, weiter } = folge(art, zufall), richtig = [...gesagt, weiter];
  const raus = 1 + Math.floor(zufall() * 2), schritt = art === 'rueck' ? -1 : 2;
  const falsch = [...richtig.slice(0, raus), ...richtig.slice(raus + 1), richtig.at(-1) + schritt];
  return { richtig, falsch };
}

// Die Reihe in der Szene. r: { e3, e4, art ('zahlfeld' | 'zahlstein'), ort(n) → { x, y }, satz }.
// Spielt nur, wenn der Spieler heute E3 oder E4 an dieser Station hat. Die Felder bleiben liegen.
export async function zahlenreihe(k, r) {
  const p3 = rolle(k, r.e3);
  if (!p3 && !rolle(k, r.e4)) return false;
  const { b } = k, t = k.lage.t;
  t.reihe = new Map();
  await sagt(k, 'eule', r.satz);
  for (let n = 11; n <= 20; n += 1) t.reihe.set(n, await b.hole(r.art, r.ort(n), { i: n }));
  await alleSchauen(k, t.reihe.get(15));
  await sagt(k, 'eule', 'ek.reihe.bis');
  if (p3) await E3[p3](k, r);
  // Die zweite Frage nur, wenn nach der ersten noch eine frei ist.
  const p4 = rolle(k, r.e4);
  if (p4) await E4[p4](k, r);
  await b.fliegeZu('eule', r.zurueck);
  await schautAuf(k);
  return true;
}

const felder = (t) => [...t.reihe].map(([wert, ort]) => ({ ort, wert }));
const ueber = (r, n) => { const p = r.ort(n); return { x: p.x, y: p.y + 6 }; };

const E3 = {
  // Ein Blatt fällt auf eine Zahl.
  async Er(k, r) {
    const { b } = k, t = k.lage.t, m = 12 + Math.floor(k.zufall() * 8), p = r.ort(m);
    const blatt = await b.hole('blatt', { x: p.x + 120, y: p.y - 260 }, { i: m % 3, s: 1.6 });
    await b.schiebe(blatt, p, { ms: 1000, bogen: 40 });
    await sagt(k, 'G', 'ek.blatt');
    const weg = async () => { await b.packe(blatt, { x: p.x + 260, y: p.y - 300 }, { ms: 900 }); await sagt(k, 'eule', 'ek.unterIst', { Z: Z(m) }); };
    await frage(k, {
      fragt: 'eule', satz: 'ek.unterBlatt', antwort: { art: 'karten', karten: dreiKarten(m, k.zufall, { min: 11, max: 20 }), richtig: m, sagt: (x) => ['ek.unterIst', { Z: Z(x) }] },
      zaehlt: wertung(k, r.e3, 'Er', m), passt: async () => { await b.packe(blatt, { x: p.x + 260, y: p.y - 300 }, { ms: 900 }); await nickt(k); },
      zeige: async () => { await weg(); await b.zeigeTipp(t.reihe.get(m - 1), 400); await sagt(k, 'eule', 'ek.nach', zahlen(m - 1, m)); },
    });
  },
  // Die Eule hüpft eins weiter. Wo landet sie?
  async Vo(k, r) {
    const { b } = k, t = k.lage.t, m = 11 + Math.floor(k.zufall() * 9);
    await b.fliegeZu('eule', ueber(r, m));
    await sagt(k, 'eule', 'ek.steheAuf', { Z: Z(m) });
    await sagt(k, 'eule', 'ek.einsWeiter');
    const hupf = async () => { await b.fliegeZu('eule', ueber(r, m + 1)); await sagt(k, 'eule', 'ek.gelandet', { Z: Z(m + 1) }); };
    await frage(k, {
      fragt: 'eule', satz: 'ek.woLande', antwort: { art: 'tippen', ziele: felder(t), richtig: m + 1 },
      zaehlt: wertung(k, r.e3, 'Vo', m + 1), passt: hupf,
      zeige: async () => { await hupf(); await sagt(k, 'eule', 'ek.nach', zahlen(m, m + 1)); },
    });
  },
  // Die Zahl zwischen zwei Zahlen.
  async An(k, r) {
    const { b } = k, t = k.lage.t, m = 12 + Math.floor(k.zufall() * 8);
    await sagt(k, 'eule', 'ek.zwischen', zahlen(m - 1, m + 1));
    const hin = async () => { await b.fliegeZu('eule', ueber(r, m)); await sagt(k, 'eule', 'ek.zwischenIst', zahlen(m - 1, m + 1, m)); };
    await frage(k, { fragt: 'eule', satz: 'ek.zeigst', antwort: { art: 'tippen', ziele: felder(t), richtig: m }, zaehlt: wertung(k, r.e3, 'An', m), passt: hin });
  },
};

// Die Eule zeigt auf jede Zahl und sagt sie.
async function sagFolge(k, liste) {
  for (const n of liste) { await k.b.zeigeTipp(k.lage.t.reihe.get(n), 300); await sagt(k, 'eule', 'ek.zahl', { Z: Z(n) }); }
}

const E4 = {
  // Die Eule zählt rückwärts oder in Zweierschritten und hält inne. Der Spieler tippt die nächste Zahl.
  async Ma(k, r) {
    const art = k.zufall() < 0.5 ? 'rueck' : 'zwei', { gesagt, weiter } = folge(art, k.zufall);
    await sagt(k, 'eule', art === 'rueck' ? 'ek.rueckwaerts' : 'ek.zweier');
    await sagFolge(k, gesagt);
    await frage(k, {
      fragt: 'eule', satz: 'ek.weiterZaehlen', antwort: { art: 'tippen', ziele: felder(k.lage.t), richtig: weiter, sagt: (x) => ['ek.zahl', { Z: Z(x) }] },
      zaehlt: wertung(k, r.e4, 'Ma', weiter), passt: () => nickt(k),
      zeige: async () => { await sagt(k, 'eule', 'ek.nochmal'); await sagFolge(k, [...gesagt, weiter]); },
    });
  },
  // Die Eule zählt, manchmal lässt sie eine Zahl aus.
  async Pr(k, r) {
    const art = k.zufall() < 0.5 ? 'rueck' : 'zwei', { richtig, falsch } = folgeMitFehler(art, k.zufall), irrt = k.zufall() < 0.5;
    await sagt(k, 'eule', art === 'rueck' ? 'ek.rueckwaerts' : 'ek.zweier');
    await sagt(k, 'eule', 'ek.hoerZu');
    await sagFolge(k, irrt ? falsch : richtig);
    const nochmal = async () => { await sagt(k, 'eule', 'ek.nochmal'); await sagFolge(k, richtig); };
    await frage(k, { fragt: 'eule', satz: 'ek.stimmt', antwort: { art: 'daumen', richtig: !irrt }, zaehlt: wertung(k, r.e4, 'Pr', richtig[0]), passt: irrt ? nochmal : null, zeige: nochmal });
  },
};

// ---------- Zwei Seiten: verdoppeln, halbieren, Paare (E5, E6)

// Wo die Dinge einer Seite liegen. seite: { x, y, dx, dy }: Mitte der Seite und Abstand. Paare stehen als
// Spalten zu zwei Dingen übereinander, durcheinander liegen sie leicht versetzt. Rein.
export function plaetze(seite, n, { paare = true } = {}) {
  if (!paare) {
    // Durcheinander: drei Reihen, gegeneinander verschoben, damit man die Paare nicht schon sieht.
    const spalten = Math.ceil(n / 3), links = seite.x - ((spalten - 1) * seite.dx * 1.2) / 2;
    return Array.from({ length: n }, (_, i) => {
      const reihe = i % 3, sp = Math.floor(i / 3);
      return { x: links + (sp + [0, 0.5, 0.25][reihe]) * seite.dx * 1.2 - seite.dx * 0.25, y: seite.y + (reihe - 1) * seite.dy * 0.8 };
    });
  }
  const spalten = Math.ceil(n / 2), links = seite.x - ((spalten - 1) * seite.dx) / 2;
  return Array.from({ length: n }, (_, i) => ({ x: links + Math.floor(i / 2) * seite.dx, y: seite.y + (i % 2 ? seite.dy / 2 : -seite.dy / 2) }));
}

// Die Szene mit zwei Seiten. z: { e5, e6, art, s, seiten: [links, rechts], kommt(i) → Ort, geht(i) → Ort,
// vor: Schlüssel des Satzes davor, nach: danach }. Spielt nur, wenn der Spieler heute E5 oder E6 hier hat.
export async function zweiSeiten(k, z) {
  const p5 = rolle(k, z.e5);
  if (!hatZweiSeiten(k, z)) return false;
  if (z.vor) await sagt(k, 'eule', z.vor);
  if (p5) await E5[p5](k, z);
  const p6 = rolle(k, z.e6);
  if (p6) await E6[p6](k, z);
  // Gruppen, Aufteilen, Rest (E14 bis E16): jede nur, solange noch eine Frage frei ist.
  for (const [e, szenen] of [[z.e14, E14], [z.e15, E15], [z.e16, E16]]) {
    const p = e && rolle(k, e);
    if (p) await szenen[p](k, z, e);
  }
  if (z.nach) await sagt(k, 'G', z.nach);
  await schautAuf(k);
  return true;
}

// Spielt die Szene mit zwei Seiten heute? Ja, wenn der Spieler hier eine ihrer Fähigkeiten hat.
export const hatZweiSeiten = (k, z) => [z.e5, z.e6, z.e14, z.e15, z.e16].some((e) => e && rolle(k, e));

// Dinge kommen an ihre Plätze, alle zugleich. orte: Liste von Orten. Liefert die Dinge.
async function kommen(k, z, orte) {
  const { b } = k, dinge = [];
  for (const [i, o] of orte.entries()) dinge.push(await b.hole(z.art, z.kommt(i), { s: z.s, i: z.farbe ?? 0 }));
  await Promise.all(dinge.map((d, i) => b.schiebe(d, orte[i], { ms: 900 + 60 * i, bogen: z.bogen ?? 0 })));
  return dinge;
}
const gehen = (k, z, dinge) => Promise.all(dinge.map((d, i) => k.b.packe(d, z.geht(i), { ms: 900 + 40 * i })));
const zaehleAlle = async (k, dinge) => { for (const [i, d] of dinge.entries()) { await k.b.zeigeTipp(d, 260); await sagt(k, 'eule', 'ek.zahl', { Z: Z(i + 1) }); } };

const E5 = {
  // Auf beiden Seiten gleich viele: Wie viele sind es zusammen?
  async Er(k, z) {
    const n = 2 + Math.floor(k.zufall() * (z.max - 1)), [l, r] = z.seiten;
    const dinge = await kommen(k, z, [...plaetze(l, n), ...plaetze(r, n)]);
    await alleSchauen(k, dinge[0]);
    await sagt(k, 'eule', 'ek.beide', zahlen(n));
    const sind = () => sagt(k, 'eule', 'ek.doppelt', { ...zahlen(n), b: zw(2 * n) });
    await frage(k, {
      fragt: 'eule', satz: 'ek.zusammen', antwort: { art: 'karten', karten: dreiKarten(2 * n, k.zufall, { min: 2, max: 20 }), richtig: 2 * n, zaehlen: dinge },
      zaehlt: wertung(k, z.e5, 'Er', 2 * n), passt: sind, zeige: async () => { await zaehleAlle(k, dinge); await sind(); },
    });
    await gehen(k, z, dinge);
  },
  // Eine Menge soll gerecht auf beide Seiten: Wie viele kommen auf jede?
  async Vo(k, z) {
    const n = 2 + Math.floor(k.zufall() * (z.max - 1)), [l, r] = z.seiten, mitte = { x: (l.x + r.x) / 2, y: l.y, dx: l.dx, dy: l.dy };
    const dinge = await kommen(k, z, plaetze(mitte, 2 * n, { paare: false }));
    await alleSchauen(k, dinge[0]);
    await sagt(k, 'eule', 'ek.gerecht', { A: Z(2 * n) });
    const verteile = async () => {
      const ziel = [...plaetze(l, n), ...plaetze(r, n)];
      await Promise.all(dinge.map((d, i) => k.b.schiebe(d, ziel[i], { ms: 800 })));
      await sagt(k, 'eule', 'ek.jedeSeiteSind', zahlen(n));
    };
    await frage(k, { fragt: 'eule', satz: 'ek.jedeSeite', antwort: { art: 'karten', karten: dreiKarten(n, k.zufall, { min: 1, max: 10 }), richtig: n }, zaehlt: wertung(k, z.e5, 'Vo', n), passt: verteile });
    await gehen(k, z, dinge);
  },
  // Jemand sagt, wie viele es zusammen sind, und irrt sich manchmal.
  async Pr(k, z) {
    const n = 2 + Math.floor(k.zufall() * (z.max - 1)), [l, r] = z.seiten, m = behauptung(2 * n, k.zufall, { min: 2 });
    const dinge = await kommen(k, z, [...plaetze(l, n), ...plaetze(r, n)]);
    const wer = gastOder(k);
    await alleSchauen(k, dinge[0]);
    await sagt(k, wer, 'ek.doppelt', { ...zahlen(n), b: zw(m) });
    const zeig = async () => { await zaehleAlle(k, dinge); await sagt(k, 'eule', 'ek.doppelt', { ...zahlen(n), b: zw(2 * n) }); };
    await frage(k, { fragt: 'eule', satz: 'ek.stimmt', antwort: { art: 'daumen', richtig: m === 2 * n }, zaehlt: wertung(k, z.e5, 'Pr', 2 * n), passt: m === 2 * n ? null : zeig, zeige: zeig });
    await gehen(k, z, dinge);
  },
};

// Zwei Mengen, eine gerade und eine ungerade. Liefert [links, rechts] und welche Seite ungerade ist. Rein.
export function paarMengen(zufall, max = 10) {
  const g = 2 * (2 + Math.floor(zufall() * (max / 2 - 1))), u = g + (g + 1 <= max && zufall() < 0.5 ? 1 : -1);
  return zufall() < 0.5 ? { n: [g, u], allein: 1 } : { n: [u, g], allein: 0 };
}

// Die Dinge einer Seite stellen sich in Paaren auf.
const ordne = (k, dinge, seite) => Promise.all(dinge.map((d, i) => k.b.schiebe(d, plaetze(seite, dinge.length)[i], { ms: 700 })));

const E6 = {
  // Beide Seiten stehen schon in Paaren. Wo bleibt eine allein?
  async Er(k, z) { await paareFrage(k, z, 'Er', true); },
  // Noch durcheinander. Wo wird eine allein bleiben? Danach stellen sich alle in Paaren auf.
  async Vo(k, z) { await paareFrage(k, z, 'Vo', false); },
  // Eine Seite. Jemand sagt, ob jede eine Partnerin hat.
  async Pr(k, z) {
    const n = 5 + Math.floor(k.zufall() * 6), seite = z.seiten[0], geht = n % 2 === 0, sagtGeht = k.zufall() < 0.5;
    const dinge = await kommen(k, z, plaetze(seite, n, { paare: false }));
    await alleSchauen(k, dinge[0]);
    await sagt(k, 'eule', 'ek.zuZweit');
    await sagt(k, gastOder(k), sagtGeht ? 'ek.beiGeht' : 'ek.beiAllein', zahlen(n));
    const zeig = async () => { await ordne(k, dinge, seite); if (!geht) await k.b.zeigeTipp(dinge.at(-1), 600); await sagt(k, 'eule', geht ? 'ek.hierPaare' : 'ek.hierAllein'); };
    await frage(k, { fragt: 'eule', satz: 'ek.stimmt', antwort: { art: 'daumen', richtig: sagtGeht === geht }, zaehlt: wertung(k, z.e6, 'Pr', n), passt: zeig, zeige: zeig });
    await gehen(k, z, dinge);
  },
};

async function paareFrage(k, z, p, geordnet) {
  const { b } = k, { n, allein } = paarMengen(k.zufall), dinge = [];
  for (const [j, seite] of z.seiten.entries()) dinge.push(await kommen(k, z, plaetze(seite, n[j], { paare: geordnet })));
  await alleSchauen(k, dinge[0][0]);
  await sagt(k, 'eule', geordnet ? 'ek.zuZweit' : 'ek.gleichZuZweit');
  const zeig = async () => {
    if (!geordnet) await Promise.all(z.seiten.map((s, j) => ordne(k, dinge[j], s)));
    await b.zeigeTipp(dinge[allein].at(-1), 700);
    await sagt(k, 'eule', 'ek.hierAllein');
  };
  const seite = (j) => ({ ort: { x: z.seiten[j].x, y: z.seiten[j].y, rx: z.seiten[j].rx, ry: z.seiten[j].ry }, wert: j });
  await frage(k, { fragt: 'eule', satz: 'ek.woAllein', antwort: { art: 'tippen', ziele: [seite(0), seite(1)], richtig: allein }, zaehlt: wertung(k, z.e6, p, n[allein]), passt: zeig });
  await gehen(k, z, dinge.flat());
}

// ---------- Gruppen, Aufteilen, Rest (E14 bis E16)
// Gleich große Gruppen liegen nebeneinander zwischen den zwei Seiten. Kein „mal“ und kein „geteilt“: Die Eule
// sagt „immer drei“, „Gruppen“ und „übrig“ und zählt in Schritten (zwei, vier, sechs).

// Die Mitten von g Gruppen: zwei auf den Seiten, drei mit einer dazwischen. Rein.
export function gruppenMitten(z, g) {
  const [l, r] = z.seiten;
  return Array.from({ length: g }, (_, i) => ({ x: l.x + ((r.x - l.x) * i) / (g - 1), y: l.y, dx: l.dx, dy: l.dy }));
}
// Plätze für g Gruppen zu m, dazu ein Rest rechts neben der letzten Seite. Rein.
export function gruppenPlaetze(z, g, m, rest = 0) {
  const r = z.seiten[1], orte = gruppenMitten(z, g).flatMap((mitte) => plaetze(mitte, m));
  for (let i = 0; i < rest; i += 1) orte.push({ x: r.x + r.rx * 0.9, y: r.y + (i - (rest - 1) / 2) * r.dy });
  return orte;
}
// Wie viele Gruppen zu wie vielen: zwei oder drei Gruppen zu zwei bis vier. Rein.
export function gruppenZahl(zufall, { m = null } = {}) {
  const g = 2 + Math.floor(zufall() * 2);
  return { g, m: m ?? 2 + Math.floor(zufall() * 3) };
}
const durcheinander = (z, n) => plaetze({ x: (z.seiten[0].x + z.seiten[1].x) / 2, y: z.seiten[0].y, dx: z.seiten[0].dx, dy: z.seiten[0].dy }, n, { paare: false });
const ordneGruppen = (k, z, dinge, g, m, rest = 0) => { const o = gruppenPlaetze(z, g, m, rest); return Promise.all(dinge.map((d, i) => k.b.schiebe(d, o[i], { ms: 800 }))); };
// Die Eule tippt jede Gruppe an und zählt in Schritten: zwei, vier, sechs.
async function zaehleGruppen(k, dinge, g, m) {
  for (let i = 0; i < g; i += 1) { await k.b.zeigeTipp(dinge[i * m + m - 1], 300); await sagt(k, 'eule', 'ek.zahl', { Z: Z((i + 1) * m) }); }
}
// Die Eule tippt jede Gruppe an und zählt sie: eins, zwei, drei.
async function zaehleGruppenAb(k, dinge, g, m) {
  for (let i = 0; i < g; i += 1) { await k.b.zeigeTipp(dinge[i * m + m - 1], 300); await sagt(k, 'eule', 'ek.zahl', { Z: Z(i + 1) }); }
}
const gruppenSind = (k, g, m) => sagt(k, 'eule', 'ek.gr.sind', { A: Z(g), b: zw(m), c: zw(g * m) });

const E14 = {
  // Gleich große Gruppen liegen da: Wie viele sind es zusammen?
  async Er(k, z, e) {
    const { g, m } = gruppenZahl(k.zufall), n = g * m, dinge = await kommen(k, z, gruppenPlaetze(z, g, m));
    await alleSchauen(k, dinge[0]);
    await sagt(k, 'eule', 'ek.gr.immer', { a: zw(m) });
    await frage(k, {
      fragt: 'eule', satz: 'ek.zusammen', antwort: { art: 'karten', karten: dreiKarten(n, k.zufall, { min: 2, max: 20 }), richtig: n, zaehlen: dinge },
      zaehlt: wertung(k, e, 'Er', n), passt: () => gruppenSind(k, g, m), zeige: async () => { await zaehleGruppen(k, dinge, g, m); await gruppenSind(k, g, m); },
    });
    await gehen(k, z, dinge);
  },
  // Die Gruppen kommen erst: Wie viele werden es zusammen sein?
  async Vo(k, z, e) {
    const { g, m } = gruppenZahl(k.zufall), n = g * m;
    await sagt(k, 'eule', 'ek.gr.kommen', { a: zw(g) });
    await sagt(k, 'eule', 'ek.gr.inJeder', { b: zw(m) });
    await frage(k, { fragt: 'eule', satz: 'ek.gr.dann', antwort: { art: 'karten', karten: dreiKarten(n, k.zufall, { min: 2, max: 20 }), richtig: n }, zaehlt: wertung(k, e, 'Vo', n) });
    const dinge = await kommen(k, z, gruppenPlaetze(z, g, m));
    await alleSchauen(k, dinge[0]);
    await zaehleGruppen(k, dinge, g, m);
    await gruppenSind(k, g, m);
    await gehen(k, z, dinge);
  },
  // Jemand sagt, wie viele es zusammen sind, und irrt sich manchmal.
  async Pr(k, z, e) {
    const { g, m } = gruppenZahl(k.zufall), n = g * m, behauptet = behauptung(n, k.zufall, { min: 2 });
    const dinge = await kommen(k, z, gruppenPlaetze(z, g, m));
    await alleSchauen(k, dinge[0]);
    await sagt(k, 'eule', 'ek.gr.immer', { a: zw(m) });
    await sagt(k, gastOder(k), 'ek.gr.meint', { a: zw(behauptet) });
    const zeig = async () => { await zaehleGruppen(k, dinge, g, m); await gruppenSind(k, g, m); };
    await frage(k, { fragt: 'eule', satz: 'ek.stimmt', antwort: { art: 'daumen', richtig: behauptet === n }, zaehlt: wertung(k, e, 'Pr', n), passt: behauptet === n ? null : zeig, zeige: zeig });
    await gehen(k, z, dinge);
  },
};

const E15 = {
  // Schon in Gruppen geordnet: Wie viele Gruppen sind das?
  async Er(k, z, e) {
    const { g, m } = gruppenZahl(k.zufall), dinge = await kommen(k, z, gruppenPlaetze(z, g, m));
    await alleSchauen(k, dinge[0]);
    await sagt(k, 'eule', 'ek.gr.immer', { a: zw(m) });
    const sind = () => sagt(k, 'eule', 'ek.au.gruppen', { a: zw(g) });
    await frage(k, {
      fragt: 'eule', satz: 'ek.au.sindGruppen', antwort: { art: 'karten', karten: dreiKarten(g, k.zufall, { min: 1, max: 6 }), richtig: g, sagt: (x) => (x === 1 ? ['antwort.zahl'] : ['ek.au.gruppen', { a: zw(x) }]) },
      zaehlt: wertung(k, e, 'Er', g * m), passt: () => nickt(k), zeige: async () => { await zaehleGruppenAb(k, dinge, g, m); await sind(); },
    });
    await gehen(k, z, dinge);
  },
  // Durcheinander: Wie viele Gruppen werden es? Danach ordnen sie sich.
  async Vo(k, z, e) {
    const { g, m } = gruppenZahl(k.zufall), n = g * m, dinge = await kommen(k, z, durcheinander(z, n));
    await alleSchauen(k, dinge[0]);
    await sagt(k, 'eule', 'ek.au.hier', { a: zw(n) });
    await sagt(k, 'eule', 'ek.au.sollen', { b: zw(m) });
    await frage(k, { fragt: 'eule', satz: 'ek.au.werden', antwort: { art: 'karten', karten: dreiKarten(g, k.zufall, { min: 1, max: 6 }), richtig: g }, zaehlt: wertung(k, e, 'Vo', n) });
    await ordneGruppen(k, z, dinge, g, m);
    await zaehleGruppenAb(k, dinge, g, m);
    await sagt(k, 'eule', 'ek.au.gruppen', { a: zw(g) });
    await gehen(k, z, dinge);
  },
  // Durcheinander, jemand sagt, wie viele Gruppen es werden.
  async Pr(k, z, e) {
    const { g, m } = gruppenZahl(k.zufall), n = g * m, behauptet = behauptung(g, k.zufall, { min: 1, max: 6 });
    const dinge = await kommen(k, z, durcheinander(z, n));
    await alleSchauen(k, dinge[0]);
    await sagt(k, 'eule', 'ek.au.hier', { a: zw(n) });
    await sagt(k, 'eule', 'ek.au.sollen', { b: zw(m) });
    await sagt(k, gastOder(k), 'ek.au.meint', { a: zw(behauptet) });
    const zeig = async () => { await ordneGruppen(k, z, dinge, g, m); await zaehleGruppenAb(k, dinge, g, m); await sagt(k, 'eule', 'ek.au.gruppen', { a: zw(g) }); };
    await frage(k, { fragt: 'eule', satz: 'ek.stimmt', antwort: { art: 'daumen', richtig: behauptet === g }, zaehlt: wertung(k, e, 'Pr', n), passt: zeig, zeige: zeig });
    await gehen(k, z, dinge);
  },
};

// Immer drei sollen zusammen. g Gruppen und ein Rest r. Rein.
export function restZahl(zufall, { ohne = false } = {}) {
  const g = 2 + Math.floor(zufall() * 2), r = ohne ? Math.floor(zufall() * 3) : 1 + Math.floor(zufall() * 2);
  return { g, m: 3, r, n: 3 * g + r };
}
const sagRest = (k, r) => (r === 0 ? sagt(k, 'eule', 'ek.re.keine') : r === 1 ? sagt(k, 'eule', 'ek.re.eine') : sagt(k, 'eule', 'ek.re.mehr', { A: Z(r) }));
// Die Dinge ordnen sich zu dritt, der Rest bleibt abseits und wird gezeigt.
async function zeigeRest(k, z, dinge, { g, m, r }, ordnen = true) {
  if (ordnen) await ordneGruppen(k, z, dinge, g, m, r);
  for (const d of dinge.slice(g * m)) await k.b.zeigeTipp(d, 500);
  await sagRest(k, r);
}

const E16 = {
  // Zu dritt geordnet, ein Rest liegt abseits: Wie viele bleiben übrig?
  async Er(k, z, e) {
    const x = restZahl(k.zufall), dinge = await kommen(k, z, gruppenPlaetze(z, x.g, x.m, x.r));
    await alleSchauen(k, dinge[0]);
    await sagt(k, 'eule', 'ek.gr.immer', { a: zw(3) });
    await frage(k, {
      fragt: 'eule', satz: 'ek.re.wieviele', antwort: { art: 'karten', karten: [1, 2, 3], richtig: x.r, sagt: (y) => (y === 1 ? ['ek.re.eine'] : ['ek.re.mehr', { A: Z(y) }]) },
      zaehlt: wertung(k, e, 'Er', x.n), passt: () => nickt(k), zeige: () => zeigeRest(k, z, dinge, x, false),
    });
    await gehen(k, z, dinge);
  },
  // Durcheinander: Wie viele bleiben übrig, wenn immer drei zusammen sollen?
  async Vo(k, z, e) {
    const x = restZahl(k.zufall), dinge = await kommen(k, z, durcheinander(z, x.n));
    await alleSchauen(k, dinge[0]);
    await sagt(k, 'eule', 'ek.au.hier', { a: zw(x.n) });
    await sagt(k, 'eule', 'ek.au.sollen', { b: zw(3) });
    await frage(k, { fragt: 'eule', satz: 'ek.re.wieviele', antwort: { art: 'karten', karten: [1, 2, 3], richtig: x.r }, zaehlt: wertung(k, e, 'Vo', x.n) });
    await zeigeRest(k, z, dinge, x);
    await gehen(k, z, dinge);
  },
  // Durcheinander, jemand sagt, ob eine übrig bleibt oder keine.
  async Pr(k, z, e) {
    const x = restZahl(k.zufall, { ohne: true }), sagtKeine = k.zufall() < 0.5, richtig = sagtKeine ? x.r === 0 : x.r === 1;
    const dinge = await kommen(k, z, durcheinander(z, x.n));
    await alleSchauen(k, dinge[0]);
    await sagt(k, 'eule', 'ek.au.sollen', { b: zw(3) });
    await sagt(k, gastOder(k), sagtKeine ? 'ek.re.meintKeine' : 'ek.re.meintEine');
    const zeig = () => zeigeRest(k, z, dinge, x);
    await frage(k, { fragt: 'eule', satz: 'ek.stimmt', antwort: { art: 'daumen', richtig }, zaehlt: wertung(k, e, 'Pr', x.n), passt: zeig, zeige: zeig });
    await gehen(k, z, dinge);
  },
};

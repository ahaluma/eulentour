// Die Enten auf dem Teich (docs/teich-verlauf.md): Handgriffe, die Bühne und Lage zusammen ändern. Die Lage
// unter lage.t ist die einzige Wahrheit: t.enten sind die Enten auf dem Wasser, t.brot die Brotstücke auf dem
// Brotbrett (zehn Plätze). Diese Datei fasst kein DOM an.
export const SCHWIMM_MS = 1100;

// Alle Enten schwimmen nacheinander in eine Reihe: 'vorn', 'hinten' oder 'weit'.
export async function reihe(b, t, wo, enten = t.enten) {
  for (const [i, e] of enten.entries()) await b.schiebe(e, `ente:${wo}:${i}`, { ms: SCHWIMM_MS * (wo === 'weit' ? 1.3 : 0.7), s: wo === 'weit' ? 0.5 : wo === 'hinten' ? 0.9 : 1 });
}

// Eine Ente landet auf dem Platz und gehört dann dazu.
// schon: Sie kreist schon sichtbar am Himmel.
export async function lande(b, t, platz, schon = null) {
  const e = schon ?? await b.hole('enteflug', `luft:${t.enten.length % 6}`);
  await b.schiebe(e, platz, { ms: 1500, s: 0.9 });
  await b.wandle(e, 'ente');
  t.enten.push(e);
  return e;
}

// Die letzte Ente fliegt auf und davon.
export async function fliegWeg(b, t) {
  const e = t.enten.pop();
  await b.wandle(e, 'enteflug');
  await b.packe(e, `luft:${t.enten.length % 6}`, { ms: 1500 });
}

// Brotstücke auf dem Brett.
export const brote = (t) => t.brot.filter(Boolean);
// Die Eule holt ein Brotstück aus der Tüte und legt es auf den nächsten freien Platz.
export async function legeBrot(b, t) {
  const i = t.brot.indexOf(null), d = await b.hole('brot', 'tuete');
  t.brot[i] = d;
  await b.lege(d, `brotbrett:${i}`);
  return d;
}
// Eine Ente frisst ein Brotstück. Beim ersten schwimmt sie nach hinten: So sieht man vorn, wer noch nichts hatte.
export async function fuettere(b, t, d, ente) {
  const i = t.brot.indexOf(d);
  if (i >= 0) t.brot[i] = null;
  await b.packe(d, ente, { ms: 500 });
  if (t.satt.includes(ente)) return;
  t.satt.push(ente);
  await b.schiebe(ente, `ente:hinten:${t.enten.indexOf(ente)}`, { ms: 800, s: 0.9 });
}
export const hungrig = (t) => t.enten.filter((e) => !t.satt.includes(e));

// Baustein Verteilen (docs/umsetzung.md 5.6): Dinge aus einem Vorrat auf Plätze bringen, zählen, prüfen.
// Arbeitet auf der Bühne (js/buehne.js) und kennt weder Fähigkeit noch Lernstand.
// richte und teileAus kommen aus js/orte/picknick.js (Paket 1b).

// Bringt einen Platz auf n Kekse, mit dem Vorrat als Gegenstück.
export async function richte(s, platz, n, vorrat) {
  while (s.auf(platz).length > n) await s.gib(platz, vorrat, 1);
  while (s.auf(platz).length < n && s.auf(vorrat).length) await s.gib(vorrat, platz, 1);
}

// Verteilt n Dinge reihum aus dem Korb auf die Plätze, nachdem alle Plätze geleert sind.
export async function teileAus(s, n, plaetze = ['eule', 'kind']) {
  for (const p of plaetze) while (s.auf(p).length) await s.gib(p, 'korb', 1);
  for (let i = 0; i < n; i += 1) await s.gib('korb', plaetze[i % plaetze.length], 1);
}

// ---------- Plätze in der neuen Welt (Paket 1b): ein Ding je Platz, zum Beispiel ein Teller je Gast

// Die Plätze, auf denen noch nichts liegt.
export const ohne = (s, plaetze) => plaetze.filter((p) => !s.auf(p).length);

// Die Eule gibt jedem leeren Platz eins aus dem Vorrat, der Reihe nach, bis der Vorrat leer ist.
// sag: sie zählt dabei laut. Liefert die Plätze, die leer geblieben sind.
export async function gibAus(s, vorrat, plaetze, { sag = null } = {}) {
  let n = 0;
  for (const p of ohne(s, plaetze)) {
    if (!s.auf(vorrat).length) break;
    await s.gib(vorrat, p, 1);
    n += 1;
    if (sag) await sag(n);
  }
  return ohne(s, plaetze);
}

// Alles von den Plätzen zurück in den Vorrat.
export async function raeumeZurueck(s, plaetze, vorrat) {
  for (const p of plaetze) while (s.auf(p).length) await s.gib(p, vorrat, 1);
}

// Die Dinge auf mehreren Plätzen, in der Reihenfolge der Plätze.
export const alleAuf = (s, plaetze) => plaetze.flatMap((p) => s.auf(p));

// Die Eule zählt sichtbar über mehrere Plätze: Jedes Ding leuchtet zu seinem Zahlwort (E18).
export async function zaehleAlle(s, e, plaetze, zahl) {
  const liste = alleAuf(s, plaetze);
  for (let i = 0; i < liste.length; i += 1) {
    s.leuchte(liste[i], true);
    await e.sag(zahl(i + 1));
    s.leuchte(liste[i], false);
  }
  return liste.length;
}

// Handlung: jedes Ding auf den Plätzen einmal antippen (wie Buehne.tippeAn, über mehrere Plätze).
// beiTipp(anzahlMarkiert) meldet jeden neuen Tipp. Endet, wenn alle markiert sind. Liefert { doppelt }.
export async function tippeJeden(s, plaetze, beiTipp = () => {}) {
  const liste = alleAuf(s, plaetze);
  let doppelt = 0;
  const markiert = () => liste.filter((k) => k.markiert).length;
  if (liste.every((k) => k.markiert)) return { doppelt };
  await s.warteAuf((hoere, ende) => {
    const tippe = (k) => {
      if (k.markiert) doppelt += 1;
      else {
        s.markiere(k, true);
        beiTipp(markiert());
      }
      if (liste.every((x) => x.markiert)) ende();
    };
    for (const k of liste) hoere(k.el, () => tippe(k));
    // Hilfe: Die Eule tippt das nächste Ding an.
    s.hilfe = async () => {
      const k = liste.find((x) => !x.markiert);
      if (k) tippe(k);
    };
  });
  return { doppelt };
}

export const entmarke = (s, plaetze) => alleAuf(s, plaetze).forEach((k) => s.markiere(k, false));

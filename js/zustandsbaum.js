// Der Zustandsbaum eines Vorhabens (docs/modell.md, Punkt 2, 3 und 5; docs/datenmodell.md).
// Läuft alle Wege eines Zustandsmodells (inhalt/modell/zustaende/) durch und führt Zustände zusammen, die
// für die Welt gleich sind. Rein: liest nur Daten, schreibt nichts.
//
// Der Baum beschreibt die Welt, nicht wer gefragt wird: Ob eine Frage an das Kind oder an die Runde geht,
// entscheidet das Spiel beim Laufen (höchstens begrenzen.fragen an das Kind). Die Antwort verzweigt nicht,
// denn die Wirkung eines Ereignisses hängt nie von der Antwort ab (Zusammenführen).

export const raumVon = (n) => (n <= 3 ? 3 : n <= 5 ? 5 : n <= 10 ? 10 : 20);

// Welche Ereignisse in einem Zustand möglich sind.
export function moegliche(zm, z) {
  const imTeil = zm.ereignisse.filter((e) => e.teil === z.teil);
  const ja = imTeil.filter((e) => e.wenn(z));
  if (ja.some((e) => !e.notausgang)) return ja;
  return ja.length ? ja : imTeil.filter((e) => e.notausgang);
}

// Die Situation: was möglich ist, und welche Fragen des Modells sich darin stellen lassen.
// Der Zahlenraum einer Frage kommt aus der Zahl, um die es geht.
export function situation(modell, zm, z) {
  const ereignisse = moegliche(zm, z);
  const fragen = [];
  for (const e of ereignisse) {
    if (e.art !== 'frage') continue;
    const liste = modell.vorhabenNach[zm.vorhaben].ereignisse.find((x) => x.id === e.id)?.fragen ?? [];
    const zahl = e.zahl?.(z) ?? null;
    const raum = zahl === null ? null : raumVon(zahl);
    for (const q of liste) {
      const f = modell.faehigkeit[modell.frage[q].faehigkeit];
      // Ohne Zahlenraum geht die Frage immer; mit Zahlenraum nur im passenden. Zählen bis 20 (Z21) braucht 20.
      // passt(z, f): das Zustandsmodell kann weitere Fähigkeiten ausschließen (etwa längere Muster nur bei drei Farben).
      if ((f.zahlenraum === null ? (f.id !== 'Z21' || raum === 20) : f.zahlenraum === raum) && (zm.passt?.(z, f) ?? true)) fragen.push(q);
    }
  }
  return { ereignisse: ereignisse.map((e) => e.id), fragen };
}

// Die Nachfolger eines Zustands: [{ ereignis, art, zustand }].
export function nachfolger(zm, z) {
  return moegliche(zm, z).flatMap((e) => [].concat(e.dann(z)).map((n) => ({ ereignis: e.id, art: e.art, zustand: n })));
}

// Läuft den Baum ab einem Startzustand ab. Zusammengeführt wird über zm.schluessel.
//   knoten   schluessel → { teil, fragen (Situation), ereignisse }
//   kanten   [{ von, nach, ereignis, art }], ohne doppelte
//   roh      wie viele Zustände es ohne Zusammenführen gegeben hätte (genaue Zahlen auf den Tellern)
export function baum(modell, zm, start, { ende = 'ende', schluessel = zm.schluessel } = {}) {
  const knoten = new Map(), kanten = new Map(), roh = new Set();
  const offen = [start];
  const genau = (z) => JSON.stringify(z);
  while (offen.length) {
    const z = offen.pop();
    if (roh.has(genau(z))) continue;
    roh.add(genau(z));
    const k = schluessel(z);
    if (!knoten.has(k)) knoten.set(k, { schluessel: k, teil: z.teil, ...situation(modell, zm, z), beispiel: z });
    else for (const q of situation(modell, zm, z).fragen) if (!knoten.get(k).fragen.includes(q)) knoten.get(k).fragen.push(q);
    if (z.teil === ende) continue;
    for (const n of nachfolger(zm, z)) {
      const nk = schluessel(n.zustand);
      kanten.set(`${k}→${nk}→${n.ereignis}`, { von: k, nach: nk, ereignis: n.ereignis, art: n.art });
      offen.push(n.zustand);
    }
  }
  return { start: schluessel(start), knoten, kanten: [...kanten.values()], roh: roh.size };
}

// Prüft einen Baum: keine Sackgasse, kein Kreis, jeder Weg kommt am Ende an, und auf keinem Weg gibt es
// mehr Fragen als zm.hoechstensFragen (Begrenzen). Gibt { fehler, faehigkeiten, ereignisse, tiefe, fragen }
// zurück; fragen ist die größte Zahl an Fragen auf einem Weg.
export function pruefeBaum(modell, zm, b, { ende = 'ende' } = {}) {
  const fehler = [];
  const aus = new Map();
  for (const k of b.kanten) (aus.get(k.von) ?? aus.set(k.von, []).get(k.von)).push(k);
  for (const [k, n] of b.knoten) {
    if (n.teil !== ende && !aus.get(k)?.length) fehler.push(`${zm.vorhaben}: Sackgasse in ${k}.`);
  }
  // Längster Weg (der Baum ist kreisfrei, weil jedes Gespräch nur einmal kommt)
  const merk = new Map();
  const laengster = (k, wert, weg = new Set()) => { // längster Weg ab k, gezählt mit wert(kante)
    const id = `${k}#${wert.name}`;
    if (merk.has(id)) return merk.get(id);
    if (weg.has(k)) { fehler.push(`${zm.vorhaben}: Kreis über ${k}.`); return 0; }
    weg.add(k);
    const t = Math.max(0, ...(aus.get(k) ?? []).map((x) => wert(x) + laengster(x.nach, wert, weg)));
    weg.delete(k);
    merk.set(id, t);
    return t;
  };
  const schritt = () => 1, frage = (x) => (x.art === 'frage' ? 1 : 0);
  const fragen = laengster(b.start, frage);
  if (fragen > (zm.hoechstensFragen ?? Infinity)) fehler.push(`${zm.vorhaben}: bis zu ${fragen} Fragen auf einem Weg, erlaubt sind ${zm.hoechstensFragen}.`);
  const faehigkeiten = new Set();
  for (const n of b.knoten.values()) for (const q of n.fragen) faehigkeiten.add(modell.frage[q].faehigkeit);
  return { fehler, faehigkeiten, ereignisse: new Set(b.kanten.map((k) => k.ereignis)), tiefe: laengster(b.start, schritt), fragen };
}

// Prüft alle Zustandsmodelle gegen das Datenmodell: Vorhaben und Fragen gibt es, die Proben liegen im Bereich
// der Stellschrauben, jeder Baum ist ohne Sackgasse und Kreis, und jedes Ereignis des Vorhabens kommt vor.
export function pruefeZustaende(modell, zustandsmodelle) {
  const fehler = [], hinweise = [];
  for (const zm of zustandsmodelle) {
    const v = modell.vorhabenNach[zm.vorhaben];
    if (!v) { fehler.push(`Zustandsmodell ${zm.vorhaben}: unbekanntes Vorhaben.`); continue; }
    const ids = new Set(v.ereignisse.map((e) => e.id));
    for (const e of zm.ereignisse) if (e.art === 'frage' && !ids.has(e.id)) fehler.push(`Zustandsmodell ${zm.vorhaben}: Frage-Ereignis ${e.id} fehlt in vorhaben.js.`);
    // Vorhaben, die überall vorkommen, haben kein eigenes Setup; für sie gelten nur die Gäste.
    const setup = v.station ? modell.station[v.station].setup.stellschrauben : [{ id: 'gaeste', von: 0, bis: 4 }];
    const schraube = Object.fromEntries(setup.map((s) => [s.id, s]));
    const gesehen = new Set(), gefragt = new Set();
    for (const p of zm.proben) {
      for (const [k, w] of Object.entries(p)) {
        const s = schraube[k];
        if (!s) fehler.push(`Zustandsmodell ${zm.vorhaben}: Stellschraube ${k} gibt es im Setup nicht.`);
        else if (s.werte ? !s.werte.includes(w) : w < s.von || w > s.bis) fehler.push(`Zustandsmodell ${zm.vorhaben}: ${k} ${w} liegt außerhalb des Setups.`);
      }
      const b = baum(modell, zm, zm.start(p));
      const r = pruefeBaum(modell, zm, b);
      fehler.push(...r.fehler);
      for (const e of r.ereignisse) gesehen.add(e);
      for (const n of b.knoten.values()) for (const q of n.fragen) gefragt.add(q);
    }
    for (const e of v.ereignisse) if (!gesehen.has(e.id)) hinweise.push(`Zustandsmodell ${zm.vorhaben}: Ereignis ${e.id} kommt in keinem Zustand vor.`);
    // Jede Frage, die das Vorhaben nennt, muss sich in mindestens einer Situation stellen lassen.
    const nie = v.ereignisse.flatMap((e) => e.fragen).filter((q) => !gefragt.has(q));
    if (nie.length) hinweise.push(`Zustandsmodell ${zm.vorhaben}: nie möglich: ${[...new Set(nie)].join(', ')}.`);
  }
  return { fehler, hinweise };
}

// Prüft, ob die Inhalte in sich stimmen. Läuft vor jedem Pull Request.
//   node werkzeuge/pruefe-inhalt.mjs
import { inhalt as standardInhalt } from '../inhalt/index.js';
import { alleSchluessel, vorstufen, teile } from '../js/lernstand.js';
import { modell, pruefeModell } from '../inhalt/modell/index.js';
import zustandsmodelle from '../inhalt/modell/zustaende/index.js';
import { pruefeZustaende } from '../js/zustandsbaum.js';

const PERSPEKTIVEN = ['Ma', 'Er', 'Vo', 'Pr', 'An'];
const ANTWORTEN = ['H', 'A3', 'A2', 'JN'];
const BEREICHE = ['zahl', 'muster', 'raum', 'groessen'];
const ARTEN = ['konzept', 'ablauf', 'blick'];

export function pruefe(inhalt) {
  const fehler = [];
  const melde = (text) => fehler.push(text);

  // Fähigkeiten
  const ids = new Set();
  for (const f of inhalt.faehigkeiten) {
    if (ids.has(f.id)) melde(`Fähigkeit ${f.id} gibt es doppelt.`);
    ids.add(f.id);
    if (!BEREICHE.includes(f.bereich)) melde(`${f.id}: unbekannter Bereich ${f.bereich}.`);
    if (!ARTEN.includes(f.art)) melde(`${f.id}: unbekannte Art ${f.art}.`);
    if (!(f.stufe >= 1 && f.stufe <= 5)) melde(`${f.id}: Stufe muss 1 bis 5 sein.`);
    for (const p of f.perspektiven) if (!PERSPEKTIVEN.includes(p)) melde(`${f.id}: unbekannte Perspektive ${p}.`);
    if (typeof f.alter !== 'number') {
      for (const r of f.zahlenraeume) if (typeof f.alter?.[r] !== 'number') melde(`${f.id}: Alter für Zahlenraum ${r} fehlt.`);
    }
    // Kann die Fähigkeit überhaupt gemeistert werden? (E10, E25)
    if (f.art === 'konzept') {
      if (f.perspektiven.length < 3) melde(`${f.id}: braucht mindestens drei Perspektiven.`);
      if (!f.perspektiven.includes('Vo') && !f.perspektiven.includes('An')) melde(`${f.id}: braucht Vorhersagen oder Anwenden.`);
    } else if (f.perspektiven.length < 2) {
      melde(`${f.id}: braucht mindestens zwei Perspektiven.`);
    }
  }

  // Vorstufen: vorhanden und ohne Kreis
  let schluessel = [];
  try {
    schluessel = alleSchluessel(inhalt);
    for (const k of schluessel) {
      for (const v of vorstufen(inhalt, k)) {
        const { id, raum } = teile(v);
        const g = inhalt.faehigkeit[id];
        if (!g) melde(`${k}: Vorstufe ${v} gibt es nicht.`);
        else if (raum ? !g.zahlenraeume.includes(raum) : g.zahlenraeume.length) melde(`${k}: Vorstufe ${v} hat keinen passenden Zahlenraum.`);
      }
    }
    const zustand = new Map();
    const besuche = (k, weg) => {
      if (zustand.get(k) === 'fertig') return;
      if (zustand.get(k) === 'offen') return melde(`Kreis in den Vorstufen: ${[...weg, k].join(' → ')}`);
      zustand.set(k, 'offen');
      for (const v of vorstufen(inhalt, k)) if (inhalt.faehigkeit[teile(v).id]) besuche(v, [...weg, k]);
      zustand.set(k, 'fertig');
    };
    for (const k of schluessel) besuche(k, []);
  } catch (e) {
    melde(e.message);
  }

  // Fragen
  const fragen = new Set();
  for (const q of inhalt.fragen) {
    const name = `${q.faehigkeit}·${q.perspektive}`;
    if (fragen.has(name)) melde(`Frage ${name} gibt es doppelt.`);
    fragen.add(name);
    const f = inhalt.faehigkeit[q.faehigkeit];
    if (!f) melde(`Frage ${name}: Fähigkeit gibt es nicht.`);
    else if (!f.perspektiven.includes(q.perspektive)) melde(`Frage ${name}: Perspektive steht nicht bei der Fähigkeit.`);
    if (!ANTWORTEN.includes(q.antwort)) melde(`Frage ${name}: unbekannte Antwortform ${q.antwort}.`);
    if ((q.perspektive === 'Pr') !== (q.antwort === 'JN')) melde(`Frage ${name}: Ja/Nein gehört genau zu Prüfen (E11).`);
    if (q.perspektive === 'Ma' && q.antwort !== 'H') melde(`Frage ${name}: Machen ist eine Handlung.`);
    if (!q.satz) melde(`Frage ${name}: Satz fehlt.`);
  }
  for (const f of inhalt.faehigkeiten) {
    for (const p of f.perspektiven) if (!fragen.has(`${f.id}·${p}`)) melde(`${f.id}·${p}: Frage fehlt.`);
  }

  // Orte
  const orteJeFrage = new Map();
  const orteJeFaehigkeit = new Map();
  const handlungen = new Set();
  for (const o of inhalt.orte) {
    if (!o.eltern?.satz || !o.eltern?.vorschlag) melde(`Ort ${o.id}: Satz oder Vorschlag für Eltern fehlt (E21).`);
    for (const h of o.handlungen) {
      if (handlungen.has(h.id)) melde(`Handlung ${h.id} gibt es doppelt.`);
      handlungen.add(h.id);
      for (const fk of h.fragen) {
        if (!fragen.has(fk)) melde(`Ort ${o.id}, ${h.id}: Frage ${fk} gibt es nicht.`);
        if (!orteJeFrage.has(fk)) orteJeFrage.set(fk, new Set());
        orteJeFrage.get(fk).add(o.id);
        const id = fk.split('·')[0];
        if (!orteJeFaehigkeit.has(id)) orteJeFaehigkeit.set(id, new Set());
        orteJeFaehigkeit.get(id).add(o.id);
      }
    }
  }
  // Der Stoff der ersten Klasse (klasse: 1) kommt nur in der Welt vor; pruefeWelt prüft dort dieselben Regeln.
  const ersteKlasse = new Set(inhalt.faehigkeiten.filter((f) => f.klasse === 1).map((f) => f.id));
  for (const name of fragen) if (!orteJeFrage.has(name) && !ersteKlasse.has(name.split('·')[0])) melde(`Frage ${name} hat keinen Ort (Konzept 16).`);
  for (const f of inhalt.faehigkeiten) {
    if (ersteKlasse.has(f.id)) continue;
    const anzahl = orteJeFaehigkeit.get(f.id)?.size ?? 0;
    if (f.bereich === 'zahl' && anzahl < 2) melde(`${f.id}: Kernkonzept braucht mindestens zwei Orte (E20), hat ${anzahl}.`);
  }

  // Wörter
  for (const w of inhalt.woerter) if (!inhalt.faehigkeit[w.zuerstIn]) melde(`Wortliste: Fähigkeit ${w.zuerstIn} gibt es nicht.`);

  return {
    fehler,
    zahlen: {
      faehigkeiten: inhalt.faehigkeiten.length,
      lernschritte: schluessel.length,
      fragen: inhalt.fragen.length,
      orte: inhalt.orte.length,
      handlungen: handlungen.size,
    },
  };
}

// Prüft die Welt (docs/spielwelt.md). Die Nummern stehen im Plan.
const BAUSTEINE = ['verteilen', 'reihe', 'bahn', 'nebeneinander'];
const PLATZARTEN = ['kreuzung', 'ort', 'weg', 'geheim'];
const PLATZHALTER = ['Gast', 'Gaeste'];
// Zwillingspaare, die welt.md ausdrücklich nennt (Regel 5).
export const ZWILLINGSPAARE = [
  ['P1', 'H1'], ['P2a', 'H1'], ['P2b', 'H1'], ['P2c', 'H1'], ['P2d', 'H1'],
  ['P4', 'H2'], ['W1', 'P5'], ['P6', 'H3'],
];

// Die Zahlenräume, in denen ein Schritt für eine Fähigkeit zählt. Ohne Zahlenraum: [null].
export function raeumeVon(inhalt, vorhaben, schritt, faehigkeitId) {
  const f = inhalt.faehigkeit[faehigkeitId];
  if (!f?.zahlenraeume.length) return [null];
  const raeume = schritt.raeume ?? vorhaben.raeume ?? [];
  return raeume.filter((r) => f.zahlenraeume.includes(r));
}

export function pruefeWelt(inhalt) {
  const fehler = [];
  const melde = (text) => fehler.push(text);
  const welt = inhalt.welt;
  if (!welt) return { fehler: ['Es gibt keine Welt.'], zahlen: {}, gewaender: {} };

  // Plätze und Wege
  const plaetze = new Map();
  for (const p of welt.plaetze) {
    if (plaetze.has(p.id)) melde(`Platz ${p.id} gibt es doppelt.`);
    plaetze.set(p.id, p);
    if (!PLATZARTEN.includes(p.art)) melde(`Platz ${p.id}: unbekannte Art ${p.art}.`);
    if (p.art === 'ort' && !p.wunsch?.length) melde(`Platz ${p.id}: Wunsch der Eule fehlt.`);
  }
  for (const w of welt.querwege ?? []) {
    if (plaetze.get(w.von)?.art !== 'ort' || plaetze.get(w.nach)?.art !== 'ort') melde(`Querweg ${w.von}–${w.nach}: verbindet keine zwei Orte.`);
    if (plaetze.get(w.ueber)?.art !== 'weg') melde(`Querweg ${w.von}–${w.nach}: führt über keine Wegstation.`);
  }

  // Vorhaben (Regeln 4, 5, 6)
  const vorhaben = new Map();
  const schrittIds = new Set();
  const benutzt = new Set(); // Fragen, die in einem Schritt vorkommen (Regel 1)
  // Fähigkeit → Raum → Menge der Gewänder (Regel 2), Fähigkeit → Plätze (Regel 3),
  // Fähigkeit → Raum → Vorhaben mit einem Schritt, der von selbst kommt (Regel 8)
  const gewaender = new Map();
  const plaetzeJe = new Map();
  const vonSelbst = new Map();
  const merke = (karte, id, raum, wert) => {
    if (!karte.has(id)) karte.set(id, new Map());
    const m = karte.get(id);
    if (!m.has(raum)) m.set(raum, new Set());
    m.get(raum).add(wert);
  };
  const ortsVorhaben = new Map(); // Ort → Vorhaben (Regel 7)

  for (const v of welt.vorhaben) {
    const wo = `Vorhaben ${v.id}`;
    if (vorhaben.has(v.id)) melde(`${wo} gibt es doppelt.`);
    vorhaben.set(v.id, v);
    if (!v.name) melde(`${wo}: Name fehlt.`);
    if (!v.gewand) melde(`${wo}: Gewand fehlt (D2).`);
    if (v.ueberall && v.platz) melde(`${wo}: hat einen Platz und gilt überall, höchstens eins von beiden.`);
    if (Array.isArray(v.platz)) melde(`${wo}: hat mehr als einen Platz.`);
    else if (!v.ueberall && !plaetze.has(v.platz)) melde(`${wo}: Platz ${v.platz} gibt es nicht.`);
    if (!(v.anlass?.length >= 2)) melde(`${wo}: braucht mindestens zwei Anlässe (D16).`);
    if (!v.eltern?.satz || !v.eltern?.vorschlag) melde(`${wo}: Satz oder Vorschlag für Eltern fehlt.`);
    const [minG, maxG] = v.gaeste ?? [];
    if (!(minG >= 0 && maxG >= minG && maxG <= 4)) melde(`${wo}: Gästezahl muss zwischen 0 und 4 liegen.`);
    if (v.raeume?.includes(3) && minG > 1) melde(`${wo}: Im Zahlenraum 3 kommt nur ein Gast, das Vorhaben braucht ${minG}.`);
    for (const satz of v.anlass ?? []) {
      for (const [, name] of satz.matchAll(/\{(\w+)\}/g)) {
        if (!PLATZHALTER.includes(name)) melde(`${wo}: unbekannter Platzhalter {${name}}.`);
        else if (!(minG >= 1)) melde(`${wo}: Anlass nennt {${name}}, aber es muss kein Gast dabei sein.`);
      }
    }

    const eigene = new Map(v.schritte.map((s) => [s.id, s]));
    const vonSelbstSchritte = v.schritte.filter((s) => !s.nurFolge);
    if (vonSelbstSchritte.length < 2) melde(`${wo}: braucht mindestens zwei Schritte, die von selbst kommen.`);
    const folgen = new Set();
    for (const s of v.schritte) {
      const ws = `Schritt ${s.id}`;
      if (schrittIds.has(s.id)) melde(`${ws} gibt es doppelt.`);
      schrittIds.add(s.id);
      if (!s.id.startsWith(`${v.id}.`)) melde(`${ws}: beginnt nicht mit ${v.id}.`);
      if (!BAUSTEINE.includes(s.baustein)) melde(`${ws}: unbekannter Baustein ${s.baustein}.`);
      if (!s.fragen?.length) melde(`${ws}: hat keine Frage.`);
      if (s.raeume?.includes(20) && !s.fragen.every((n) => n.startsWith('Z21·'))) melde(`${ws}: Raum 20 gibt es nur für Z21 (D7).`);
      if (s.folge) {
        folgen.add(s.folge);
        if (!eigene.get(s.folge)?.nurFolge) melde(`${ws}: Folge ${s.folge} ist kein Schritt mit nurFolge in ${v.id}.`);
      }
      for (const name of s.fragen ?? []) {
        if (!inhalt.frage[name]) { melde(`${ws}: Frage ${name} gibt es nicht.`); continue; }
        benutzt.add(name);
        const id = name.split('·')[0];
        const raeume = raeumeVon(inhalt, v, s, id);
        if (!raeume.length) melde(`${ws}: ${name} hat in keinem Zahlenraum des Schritts einen Platz.`);
        for (const r of raeume) {
          merke(gewaender, id, r, v.gewand);
          // Regel 8 zählt Gewänder, deren Schritt von selbst kommt, ohne das geheime Baumhaus.
          if (!s.nurFolge && plaetze.get(v.platz)?.art !== 'geheim') merke(vonSelbst, id, r, v.gewand);
        }
        if (!plaetzeJe.has(id)) plaetzeJe.set(id, new Set());
        if (v.platz) plaetzeJe.get(id).add(v.platz);
        else if (v.ueberall) plaetzeJe.get(id).add('überall');
      }
    }
    for (const s of v.schritte) if (s.nurFolge && !folgen.has(s.id)) melde(`Schritt ${s.id}: nurFolge, aber kein Schritt hat ihn als Folge.`);
    for (const o of v.offen ?? []) {
      if (!o.id?.startsWith(`${v.id}.`) || !o.satz) melde(`${wo}: offener Teil ${o.id} braucht eine ID mit ${v.id} und einen Satz.`);
      if (schrittIds.has(o.id)) melde(`${wo}: offener Teil ${o.id} gibt es doppelt.`);
      schrittIds.add(o.id);
    }
    for (const [i, folge] of (v.reihenfolgen ?? []).entries()) {
      const wr = `${wo}, Reihenfolge ${i + 1}`;
      for (const id of folge) {
        if (!eigene.has(id)) melde(`${wr}: ${id} ist kein Schritt von ${v.id}.`);
        else if (eigene.get(id).nurFolge) melde(`${wr}: ${id} kommt nur als Folge.`);
      }
      if (new Set(folge).size !== folge.length) melde(`${wr}: ein Schritt kommt doppelt vor.`);
      for (const s of v.schritte) if (s.noetig && !folge.includes(s.id)) melde(`${wr}: der nötige Schritt ${s.id} fehlt.`);
    }
    if (v.platz && plaetze.get(v.platz)?.art === 'ort') {
      if (!ortsVorhaben.has(v.platz)) ortsVorhaben.set(v.platz, new Set());
      ortsVorhaben.get(v.platz).add(v.id);
    }
  }

  // Zwillinge (Regel 5)
  const genannt = new Set(ZWILLINGSPAARE.flatMap(([a, b]) => [`${a}|${b}`, `${b}|${a}`]));
  for (const v of welt.vorhaben) {
    for (const z of v.zwilling ?? []) {
      const w = vorhaben.get(z);
      if (!w) { melde(`Vorhaben ${v.id}: Zwilling ${z} gibt es nicht.`); continue; }
      if (!(w.zwilling ?? []).includes(v.id)) melde(`Vorhaben ${v.id}: Zwilling ${z} nennt ${v.id} nicht zurück.`);
      if (w.platz === v.platz && !genannt.has(`${v.id}|${z}`)) melde(`Vorhaben ${v.id}: Zwilling ${z} liegt am selben Platz und ist kein Paar aus welt.md.`);
    }
  }

  // Regel 1: jede Frage in mindestens einem Schritt
  for (const q of inhalt.fragen) {
    const name = `${q.faehigkeit}·${q.perspektive}`;
    if (!benutzt.has(name)) melde(`Frage ${name} kommt in keinem Schritt vor.`);
  }

  // Regeln 2, 3 und 8
  for (const f of inhalt.faehigkeiten) {
    const jeRaum = gewaender.get(f.id) ?? new Map();
    const alle = new Set([...jeRaum.values()].flatMap((m) => [...m]));
    if (alle.size < 2) melde(`${f.id}: braucht mindestens zwei Gewänder, hat ${alle.size}.`);
    for (const r of f.zahlenraeume) {
      const n = jeRaum.get(r)?.size ?? 0;
      if (n < 2) melde(`${f.id} im Zahlenraum ${r}: braucht mindestens zwei Gewänder, hat ${n}.`);
    }
    const anzahl = plaetzeJe.get(f.id)?.size ?? 0;
    if (f.bereich === 'zahl' && anzahl < 2) melde(`${f.id}: Kernkonzept braucht mindestens zwei Plätze (E20), hat ${anzahl}.`);
    // Regel 8, wie sie hier gilt: Jede Fähigkeit hat in jedem Raum zwei Gewänder, in denen ihr Schritt von
    // selbst kommt, nicht nur als Folgefrage und nicht nur im geheimen Baumhaus. Sonst kann ein Kind sie
    // nach „sicher in zwei Gewändern“ nicht meistern, ohne Fehler zu machen (gefunden mit der Simulation
    // in Paket 0d). Ganze Zwillinge sperren sich nur am selben Tag; dass ein Lernziel nur an einem
    // Zwillingspaar hängt (M2 an W1 und P5), ist nach welt.md gewollt (Paket 0a).
    for (const r of f.zahlenraeume.length ? f.zahlenraeume : [null]) {
      const n = vonSelbst.get(f.id)?.get(r)?.size ?? 0;
      if (n < 2) melde(`${f.id}${r ? ` im Zahlenraum ${r}` : ''}: nur ${n} Gewänder, in denen ein Schritt von selbst kommt (Folgefragen und Baumhaus zählen nicht).`);
    }
  }

  // Regel 7: jeder Ort hat mindestens drei Vorhaben (U1 zählt an jedem Ort mit)
  const ueberall = welt.vorhaben.filter((v) => v.ueberall).length;
  for (const p of welt.plaetze) {
    if (p.art !== 'ort') continue;
    const n = (ortsVorhaben.get(p.id)?.size ?? 0) + ueberall;
    if (n < 3) melde(`Ort ${p.id}: braucht mindestens drei Vorhaben (D16), hat ${n}.`);
  }

  // Regel 9: je Fähigkeit die Gewänder, für die Tabelle „Abdeckung“ in welt.md
  const liste = {};
  for (const f of inhalt.faehigkeiten) {
    const jeRaum = gewaender.get(f.id) ?? new Map();
    liste[f.id] = [...new Set([...jeRaum.values()].flatMap((m) => [...m]))].sort();
  }

  return {
    fehler,
    zahlen: { plaetze: plaetze.size, vorhaben: vorhaben.size, schritte: welt.vorhaben.reduce((n, v) => n + v.schritte.length, 0) },
    gewaender: liste,
  };
}

// Die Tabelle „Abdeckung des Fragenkatalogs“ für docs/spielwelt.md, aus den Daten.
export function abdeckung(inhalt) {
  const { gewaender } = pruefeWelt(inhalt);
  const zeilen = ['| Fähigkeit | Perspektiven (Katalog) | Vorhaben | Gewänder |', '| --- | --- | --- | --- |'];
  for (const f of inhalt.faehigkeiten) {
    const je = new Map();
    for (const v of inhalt.welt.vorhaben) {
      for (const s of v.schritte) {
        for (const n of s.fragen) {
          const [id, p] = n.split('·');
          if (id !== f.id) continue;
          if (!je.has(v.id)) je.set(v.id, new Set());
          je.get(v.id).add(p);
        }
      }
    }
    const teile = [...je].map(([v, ps]) => {
      const liste = f.perspektiven.filter((p) => ps.has(p));
      return `${v} ${liste.length === f.perspektiven.length && liste.length > 1 ? 'alle' : liste.join(', ')}`;
    });
    zeilen.push(`| ${f.id} ${f.name} | ${f.perspektiven.join(' ')} | ${teile.join('; ')} | ${gewaender[f.id].length} |`);
  }
  return zeilen.join('\n');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { fehler, zahlen } = pruefe(standardInhalt);
  console.log(`${zahlen.faehigkeiten} Fähigkeiten, ${zahlen.lernschritte} Lernschritte, ${zahlen.fragen} Fragen, ${zahlen.orte} Orte, ${zahlen.handlungen} Handlungen.`);
  const welt = pruefeWelt(standardInhalt);
  console.log(`Welt: ${welt.zahlen.plaetze} Plätze, ${welt.zahlen.vorhaben} Vorhaben, ${welt.zahlen.schritte} Schritte.`);
  if (process.argv.includes('--gewaender')) {
    for (const [id, g] of Object.entries(welt.gewaender)) console.log(`  ${id}: ${g.join(', ')} (${g.length})`);
  }
  if (process.argv.includes('--abdeckung')) console.log(abdeckung(standardInhalt));
  const neu = pruefeModell(modell);
  console.log(`Datenmodell: ${modell.faehigkeiten.length} Fähigkeiten in ${modell.familien.length} Familien, ${modell.fragen.length} Fragen, ${modell.stationen.length} Stationen, ${modell.vorhaben.length} Vorhaben.`);
  const zust = pruefeZustaende(modell, zustandsmodelle);
  console.log(`Zustandsmodelle: ${zustandsmodelle.map((z) => z.vorhaben).join(', ')}.`);
  for (const h of [...neu.hinweise, ...zust.hinweise]) console.log(`  Hinweis: ${h}`);
  const alle = [...fehler, ...welt.fehler, ...neu.fehler.map((f) => `Datenmodell: ${f}`), ...zust.fehler];
  if (alle.length) {
    for (const f of alle) console.error(`✗ ${f}`);
    console.error(`${alle.length} Fehler.`);
    process.exit(1);
  }
  console.log('✓ Inhalte stimmen.');
}

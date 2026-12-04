// Auswahl in der Welt (docs/spielwelt.md): wer welchen Schritt macht, welches Vorhaben an einem Platz
// läuft und wohin die Eule geht. Rein: liest Inhalt, Lernstand und Tageszustand, schreibt nichts.
// Baut auf js/auswahl.js auf: Ein Vorhaben wird als „Ort“ im alten Sinn dargestellt (alsOrt), dann
// gelten alle bisherigen Regeln (offen, sicher, ruht, Wiederholung, Nachprüfung, Rang, Schnellprobe).
import { kandidaten, proben, erfolgsquote, QUOTE_HOCH, QUOTE_NIEDRIG } from './auswahl.js';
import { RANG, schluessel, teile, istGemeistert, istOffen, istSicher, brauchtVormachen, gelungenIn, gewaenderNoetig } from './lernstand.js';
import { ausgeschlossen, hoechstensGaeste } from './tageszustand.js';
import { abstandZumZiel } from './schaetzung.js';
import { ziele, fragenZu, wieSteht, lernschritt } from './steuerung.js';
import { modell } from '../inhalt/modell/index.js';

export const MAX_SCHRITTE = 5;
export const MAX_KIND = 3;
export const NAECHSTES_MAL = 'Nächstes Mal bist du dran.';
// Ab so vielen Spieltagen Warten kommt ein offener Lernschritt vor allen anderen (nachgetragen in Paket 0d).
export const WARTEN = 4;
// Plätze, an denen die Steuerung (js/steuerung.js, docs/steuerung.md) wählt, welche Schritte das Kind macht:
// alle, dazu die Vorhaben, die überall laufen (ueberall, etwa U1). Die alte Wahl nach dem Lernstand bleibt nur
// für Vorhaben ohne Platz in dieser Liste, bis der alte Lernstand ganz entfernt ist.
export const STEUERUNG = new Set(['kreuzung', 'picknick', 'spielplatz', 'teich', 'bach', 'zuhause', 'baumhaus']);
const WERT = { wiederholung: 3, nachpruefung: 3, zweitesGewand: 4, neu: 2, probe: 2, frei: 0, wartet: 5, ziel: 2, anker: 4 };
const ART_RANG = { wiederholung: 0, nachpruefung: 1, probe: 2, neu: 2 };

// ---------- Hilfen

// Die gebauten Vorhaben. Ohne Angabe gelten alle als gebaut (für Tests und die Simulation).
export function gebauteVorhaben(inhalt, ctx = {}) {
  return ctx.gebaut ?? new Set(inhalt.welt.vorhaben.map((v) => v.id));
}

// Die Gewänder der gebauten Vorhaben: das gebaut, das js/lernstand.js für „zwei Gewänder“ braucht.
export function gebauteGewaender(inhalt, gebaut) {
  return new Set([...gebaut].map((id) => inhalt.vorhaben[id].gewand));
}

// Ein Vorhaben als Ort im Sinn von js/auswahl.js. Folgefragen kommen nie von selbst und fehlen deshalb.
export function alsOrt(vorhaben) {
  return {
    id: vorhaben.id,
    handlungen: vorhaben.schritte.filter((s) => !s.nurFolge).map((s) => ({ id: s.id, fragen: s.fragen })),
  };
}

// Darf ein Schritt in diesem Raum laufen? Fähigkeiten ohne Zahlenraum dürfen immer.
function raumPasst(vorhaben, schritt, raum) {
  if (raum == null) return true;
  return (schritt.raeume ?? vorhaben.raeume ?? []).includes(raum);
}

// Liegt eine Fähigkeit an einem Platz? (gebaute Vorhaben dort oder überall)
function vorhabenAm(inhalt, platz, gebaut) {
  return inhalt.welt.vorhaben.filter((v) => gebaut.has(v.id) && (v.platz === platz || (v.ueberall && inhalt.platz[platz]?.art === 'ort')));
}

function vergleiche(a, b) {
  for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1;
  return 0;
}

function sortiere(liste, schluesselVon) {
  return liste.map((x) => [schluesselVon(x), x]).sort((a, b) => vergleiche(a[0], b[0])).map(([, x]) => x);
}

// ---------- Rollen

// Der Zahlenraum eines Laufs, wenn der wichtigste Kind-Schritt keinen hat (D7): der größte Raum des
// Vorhabens, in dem das Kind eine Fähigkeit des Vorhabens erreicht (offen oder gekonnt nach der Steuerung);
// sonst der kleinste.
function raumOhneKind(inhalt, stand, vorhaben) {
  const raeume = [...(vorhaben.raeume ?? [])].sort((a, b) => b - a);
  if (!raeume.length) return null;
  for (const r of raeume) {
    for (const s of vorhaben.schritte) {
      if (!raumPasst(vorhaben, s, r)) continue;
      for (const n of s.fragen) {
        const f = inhalt.faehigkeit[n.split('·')[0]];
        if (!f.zahlenraeume.includes(r)) continue;
        const key = schluessel(f.id, r);
        if (lernschritt(stand, key)) return r; // offen oder gekonnt nach der Steuerung
      }
    }
  }
  return raeume.at(-1);
}

// Welche Schritte übernimmt wer? ctx: { sitzung, jetzt, verlauf, zufall, gebaut, reihenfolge, vermeide }
//   reihenfolge  Index in vorhaben.reihenfolgen (sonst die Reihenfolge der Daten)
//   vermeide     Schritt-IDs, die das Kind beim letzten Lauf hatte; bei gleichem Rang kommen andere (D16)
// Liefert { raum, wert, teil, schritte: [{ id, wer, frage, key, art, vormachen, grund, fehlerDerEule }] }.
export function rollen(inhalt, stand, tag, vorhaben, ctx = {}) {
  const { zufall = Math.random, vermeide = [] } = ctx;
  const verlauf = ctx.verlauf ?? tag?.verlauf ?? [];
  const quote = erfolgsquote(verlauf);
  const schrittVon = new Map(vorhaben.schritte.map((s) => [s.id, s]));
  const ort = alsOrt(vorhaben);

  // Regel 1: Kandidaten, ohne Fähigkeiten, die heute schon in einem anderen Gewand gewertet wurden.
  // Je Kandidat und Schritt eine Möglichkeit, nur in Räumen, die der Schritt erlaubt.
  const anderesGewand = (id) => tag?.geuebt?.[id] && tag.geuebt[id] !== vorhaben.gewand;
  let liste = kandidaten(inhalt, stand, ort, ctx);
  if (quote !== null && quote > QUOTE_HOCH) liste = [...liste, ...proben(inhalt, stand, ort)];
  liste = [...liste, ...zweitesGewand(inhalt, stand, vorhaben, liste, ctx)];
  const moeglich = [];
  for (const k of liste) {
    if (anderesGewand(k.faehigkeit)) continue;
    for (const sid of k.handlungen) {
      if (raumPasst(vorhaben, schrittVon.get(sid), k.raum)) moeglich.push({ ...k, schritt: sid });
    }
  }

  // Regel 2: Rang wie waehle in js/auswahl.js; bei gleichem Rang das Gewand, in dem es noch nicht gelang.
  // Davor kommt, was schon WARTEN Spieltage wartet (stand.welt.wartet aus js/tageszustand.js), das am
  // längsten Wartende zuerst.
  const hierGelungen = (k) => (gelungenIn(stand, k.key).has(vorhaben.gewand) ? 1 : 0);
  const rang = (k) => {
    const w = wartetLange(stand, k.key);
    const art = k.art === 'probe' && quote !== null && quote > QUOTE_HOCH ? -1 : ART_RANG[k.art];
    const perspektive = quote !== null && quote < QUOTE_NIEDRIG ? RANG[k.perspektive] : 0;
    const stufe = quote !== null && quote > QUOTE_HOCH ? -k.stufe : k.stufe;
    // Mit Schätzung (js/schaetzung.js) zuerst die Aufgabe, deren Erfolgswahrscheinlichkeit am nächsten am Ziel
    // liegt: während der Einordnung die Hälfte, danach etwa vier von fünf.
    const ziel = abstandZumZiel(inhalt, stand, k.key);
    return [-w, art, perspektive, ziel, stufe, hierGelungen(k), vermeide.includes(k.schritt) ? 1 : 0, zufall()];
  };
  const geordnet = sortiere(moeglich, rang);

  const kind = [];
  let raum;
  let kindSchritte;
  const nachSteuerung = STEUERUNG.has(vorhaben.platz) || Boolean(vorhaben.ueberall);
  if (nachSteuerung) {
    ({ raum, schritte: kindSchritte } = kindNachSteuerung(inhalt, stand, vorhaben, zufall, anderesGewand));
    raum ??= raumOhneKind(inhalt, stand, vorhaben);
  } else if (geordnet.length) {
    const erster = geordnet[0];
    raum = erster.raum ?? raumOhneKind(inhalt, stand, vorhaben);
    kind.push(erster);
    // Regel 3: bis zu zwei weitere im selben Raum, andere Schritte, andere Fähigkeiten.
    for (const k of geordnet.slice(1)) {
      if (kind.length >= MAX_KIND) break;
      if (k.raum != null && k.raum !== raum) continue;
      if (kind.some((x) => x.schritt === k.schritt || x.faehigkeit === k.faehigkeit)) continue;
      if (schrittVon.get(k.schritt).teil !== schrittVon.get(erster.schritt).teil) continue;
      kind.push(k);
    }
  } else {
    raum = raumOhneKind(inhalt, stand, vorhaben);
  }

  const zuSchritt = (k) => {
    const art = k.art;
    let wert = WERT[art] ?? 0;
    if (art === 'neu') {
      const gelungen = gelungenIn(stand, k.key);
      wert = gelungen.size && !gelungen.has(vorhaben.gewand) ? WERT.zweitesGewand : WERT.neu;
    }
    if (wartetLange(stand, k.key)) wert += WERT.wartet;
    const frage = `${k.faehigkeit}·${k.perspektive}`;
    return {
      id: k.schritt, wer: 'kind', frage, key: k.key, art,
      vormachen: art === 'neu' && brauchtVormachen(stand, k.key),
      grund: art, wert,
      // Regel 6: Beim Prüfen vertut sich die Eule in etwa der Hälfte der Fälle.
      fehlerDerEule: k.perspektive === 'Pr' ? zufall() < 0.5 : false,
    };
  };
  kindSchritte ??= kind.map(zuSchritt);

  // Regel 4: ohne Kandidaten ein freier Schritt mit Gemeistertem, ohne Wertung. Gibt es keinen, darf das
  // Kind ohne Wertung einen Schritt machen, dessen Fähigkeit heute schon in einem anderen Gewand gewertet
  // wurde (nachgetragen in Paket 0d: Sonst stand ein Kind nach einem vollen Tag in einem Vorhaben ohne
  // offenen Teil nur daneben). Sonst bleibt nur der offene Teil.
  // Nur für Vorhaben außerhalb der Steuerung: Dort sucht kindNachSteuerung den freien Schritt selbst, und der
  // alte Lernstand entscheidet nichts mehr.
  if (!kindSchritte.length && !nachSteuerung) {
    const frei = freierSchritt(inhalt, stand, vorhaben, raum, vermeide, (key) => istGemeistert(stand, key))
      ?? freierSchritt(inhalt, stand, vorhaben, raum, vermeide, (key) => anderesGewand(teile(key).id) && istOffen(inhalt, stand, key));
    if (frei) kindSchritte.push(frei);
  }

  // Bei der Brücke gehört ein Lauf zu einem Teil (Geländer, Boden, Treppe; D16).
  const teil = teilDesLaufs(vorhaben, kindSchritte, ctx);

  // Regel 5: alle übrigen Schritte macht die Eule, höchstens fünf Schritte im Lauf.
  const reihenfolge = ordnung(vorhaben, ctx.reihenfolge);
  const kindIds = new Set(kindSchritte.map((s) => s.id));
  const euleMoeglich = reihenfolge.filter((id) => !kindIds.has(id) && (!teil || schrittVon.get(id).teil === teil));
  const platz = MAX_SCHRITTE - kindSchritte.length;
  const noetig = euleMoeglich.filter((id) => schrittVon.get(id).noetig);
  const rest = euleMoeglich.filter((id) => !schrittVon.get(id).noetig);
  const eule = new Set([...noetig, ...rest].slice(0, Math.max(platz, noetig.length)));
  const eulenSchritt = (id) => {
    const s = schrittVon.get(id);
    const frage = s.fragen.find((n) => passtInRaum(inhalt, vorhaben, s, n, raum)) ?? s.fragen[0];
    const f = inhalt.faehigkeit[frage.split('·')[0]];
    return { id, wer: 'eule', frage, key: schluessel(f.id, f.zahlenraeume.includes(raum) ? raum : null), art: null, vormachen: false, grund: 'eule', wert: 0, fehlerDerEule: false };
  };

  const schritte = reihenfolge
    .filter((id) => kindIds.has(id) || eule.has(id))
    .map((id) => kindSchritte.find((s) => s.id === id) ?? eulenSchritt(id));
  // Regel 7: der Wert des Laufs.
  const wert = kindSchritte.reduce((n, s) => n + s.wert, 0);
  return { raum, wert, teil, schritte };
}

// Die Schritte des Kindes nach der Steuerung: Alter, Ankerprobe und Wissensstand (stand.wissen, stand.anker)
// ergeben die Ziele; die Ankerfrage zuerst, dann die Ziele in ihrer Reihenfolge. Ein Ziel kommt in einen
// Schritt, dessen Ereignis im Modell die Frage erlaubt und dessen bisherige Fragen sie kennen (so kann die
// Station sie heute schon stellen). Wie bisher: bis zu MAX_KIND Schritte im selben Zahlenraum und Teil,
// verschiedene Schritte und Fähigkeiten, nichts, was heute schon in einem anderen Gewand gewertet wurde. Die Station bekommt Frage und Lernschritt in der bisherigen Form
// (über frueher); was das Kind antwortet, landet über js/skript/ablauf.js wieder im Wissensstand.
function kindNachSteuerung(inhalt, stand, vorhaben, zufall, anderesGewand) {
  const z = ziele(modell, { alter: stand.profil?.alter ?? null, anker: stand.anker ?? {}, wissen: stand.wissen ?? {} });
  // Was schon WARTEN Spieltage wartet (stand.welt.wartet, js/tageszustand.js), kommt vor allen anderen Zielen,
  // das am längsten Wartende zuerst (wie bisher Regel 2), bei gleich langem Warten das dem Alter nächste.
  const wartet = (f) => { const n = stand.welt?.wartet?.[f] ?? 0; return n >= WARTEN ? n : 0; };
  const lange = Object.keys(stand.welt?.wartet ?? {}).filter((f) => wartet(f) && modell.faehigkeit[f]).sort((a, b) => wartet(b) - wartet(a) || modell.faehigkeit[a].alter - modell.faehigkeit[b].alter);
  const zielReihe = [...lange, ...z.faehigkeiten.filter((f) => !lange.includes(f))];
  const reihe = [...z.ankerfragen.map((q) => ({ q, anker: true })), ...zielReihe.flatMap((f) => fragenZu(modell, f, z.wissen).map((q) => ({ q, anker: false })))];
  const ereignis = Object.fromEntries((modell.vorhabenNach[vorhaben.id]?.ereignisse ?? []).map((e) => [e.id, new Set(e.fragen)]));
  const moeglich = [];
  for (const { q, anker } of reihe) {
    const frage = modell.frage[q], f = modell.faehigkeit[frage.faehigkeit];
    for (const s of vorhaben.schritte) {
      if (s.nurFolge || !ereignis[s.id]?.has(q) || !s.fragen.includes(frage.frueher) || !raumPasst(vorhaben, s, f.zahlenraum)) continue;
      if (anderesGewand(teile(f.frueher).id)) continue; // wie Regel 1: heute schon in einem anderen Gewand gewertet
      moeglich.push({ q, anker, schritt: s, raum: f.zahlenraum, key: f.frueher, faehigkeit: f.id });
    }
  }
  const kind = [];
  for (const k of moeglich) {
    if (kind.length >= MAX_KIND) break;
    const erster = kind[0];
    if (erster && k.raum != null && erster.raum != null && k.raum !== erster.raum) continue;
    if (erster && k.schritt.teil !== erster.schritt.teil) continue;
    if (kind.some((x) => x.schritt.id === k.schritt.id || x.faehigkeit === k.faehigkeit)) continue;
    kind.push(k);
  }
  // Kein Ziel passt: ein freier Schritt ohne Wertung (wie Regel 4), am liebsten mit etwas, das das Kind
  // schon kann; sonst mit dem, was gerade offen ist (etwa, weil es heute schon in einem anderen Gewand
  // gewertet wurde). Ein Vorhaben läuft nie ohne Schritt des Kindes.
  const passt = (s, x, nur) => {
    const f = modell.faehigkeit[modell.frage[x].faehigkeit];
    return nur(f) && s.fragen.includes(modell.frage[x].frueher) && raumPasst(vorhaben, s, f.zahlenraum);
  };
  const offen = (f) => f.vorstufen.every((v) => z.kann.has(v));
  // Ein freier Schritt mit Gekonntem prüft nach: Die Antwort kommt in den Wissensstand (nachpruefen), zählt aber
  // nicht für die Wahl. So bestätigt oder korrigiert das Spielen, was Alter oder Ankerprobe annehmen (Modell, Punkt 11).
  for (const nur of kind.length ? [] : [(f) => z.kann.has(f.id), offen]) {
    for (const s of vorhaben.schritte) {
      if (s.nurFolge) continue;
      const q = [...(ereignis[s.id] ?? [])].find((x) => passt(s, x, nur));
      if (!q) continue;
      const f = modell.faehigkeit[modell.frage[q].faehigkeit];
      const nachpruefen = z.kann.has(f.id) && !anderesGewand(teile(f.frueher).id);
      return { raum: f.zahlenraum, schritte: [{ id: s.id, wer: 'kind', frage: modell.frage[q].frueher, key: f.frueher, art: 'frei', modellFrage: q, nachpruefen, vormachen: false, grund: 'frei', wert: WERT.frei, fehlerDerEule: false }] };
    }
  }
  const raum = kind.find((k) => k.raum != null)?.raum ?? null;
  const schritte = kind.map((k) => {
    const perspektive = modell.frage[k.q].perspektive;
    return {
      id: k.schritt.id, wer: 'kind', frage: modell.frage[k.q].frueher, key: k.key, art: 'neu', modellFrage: k.q,
      // Vormachen nur, solange das Kind zu dieser Fähigkeit keine Antwort hat und die Eule sie noch nicht vorgemacht hat
      // (das Merkzeichen „vorgemacht“ steht noch im alten Lernstand, js/skript/besetzung.js prüft es auch).
      vormachen: !k.anker && wieSteht(stand.wissen, k.faehigkeit) === 'neu' && brauchtVormachen(stand, k.key),
      grund: k.anker ? 'anker' : 'ziel', wert: (k.anker ? WERT.anker : WERT.ziel) + (wartet(k.faehigkeit) ? WERT.wartet : 0),
      fehlerDerEule: perspektive === 'Pr' ? zufall() < 0.5 : false,
    };
  });
  return { raum, schritte };
}

// Ein Lernschritt, dessen Perspektiven schon sicher sind, der aber nur in einem Gewand gelang, ist noch
// nicht gemeistert (D3). js/auswahl.js bietet sichere Perspektiven nicht mehr an; in einem Vorhaben mit
// einem neuen Gewand kommen sie deshalb hier wieder dazu (nachgetragen in Paket 0d: ohne das blieb ein
// Kind, das alles beim Kekse teilen gelernt hatte, für immer offen).
function zweitesGewand(inhalt, stand, vorhaben, liste, ctx) {
  const gewaender = gebauteGewaender(inhalt, gebauteVorhaben(inhalt, ctx));
  const da = new Set(liste.map((k) => `${k.key}·${k.perspektive}`));
  const neu = new Map();
  for (const s of vorhaben.schritte) {
    if (s.nurFolge) continue;
    for (const n of s.fragen) {
      const [id, perspektive] = n.split('·');
      const f = inhalt.faehigkeit[id];
      for (const raum of f.zahlenraeume.length ? f.zahlenraeume : [null]) {
        if (!raumPasst(vorhaben, s, raum)) continue;
        const key = schluessel(id, raum);
        if (da.has(`${key}·${perspektive}`) || !istOffen(inhalt, stand, key)) continue;
        const gelungen = gelungenIn(stand, key);
        if (!gelungen.size || gelungen.has(vorhaben.gewand) || gelungen.size >= gewaenderNoetig(inhalt, key, gewaender)) continue;
        if (!istSicher(inhalt, stand, key, perspektive)) continue;
        const name = `${key}·${perspektive}`;
        if (!neu.has(name)) neu.set(name, { key, faehigkeit: id, raum, perspektive, art: 'neu', stufe: f.stufe, handlungen: [] });
        neu.get(name).handlungen.push(s.id);
      }
    }
  }
  return [...neu.values()];
}

function passtInRaum(inhalt, vorhaben, schritt, frage, raum) {
  const f = inhalt.faehigkeit[frage.split('·')[0]];
  if (!f.zahlenraeume.length) return true;
  return f.zahlenraeume.includes(raum) && raumPasst(vorhaben, schritt, raum);
}

function ordnung(vorhaben, index) {
  const ohneFolge = vorhaben.schritte.filter((s) => !s.nurFolge).map((s) => s.id);
  const folge = vorhaben.reihenfolgen?.[index ?? 0];
  if (!folge) return ohneFolge;
  return [...folge, ...ohneFolge.filter((id) => !folge.includes(id))];
}

// Worauf ein Schritt des Kindes in stand.welt.wartet zählt: bei Schritten nach der Steuerung die Fähigkeit.
const wartetAuf = (s) => (s.modellFrage ? modell.frage[s.modellFrage].faehigkeit : s.key);

// Wie lange ein Lernschritt schon wartet, wenn es mindestens WARTEN Spieltage sind; sonst 0.
function wartetLange(stand, key) {
  const n = stand.welt?.wartet?.[key] ?? 0;
  return n >= WARTEN ? n : 0;
}

function freierSchritt(inhalt, stand, vorhaben, raum, vermeide, passt) {
  const schritte = sortiere(vorhaben.schritte.filter((s) => !s.nurFolge), (s) => [vermeide.includes(s.id) ? 1 : 0]);
  for (const s of schritte) {
    for (const frage of s.fragen) {
      if (!passtInRaum(inhalt, vorhaben, s, frage, raum)) continue;
      const f = inhalt.faehigkeit[frage.split('·')[0]];
      const key = schluessel(f.id, f.zahlenraeume.length ? raum : null);
      if (passt(key)) {
        return { id: s.id, wer: 'kind', frage, key, art: 'frei', vormachen: false, grund: 'frei', wert: 0, fehlerDerEule: false };
      }
    }
  }
  return null;
}

function teilDesLaufs(vorhaben, kindSchritte, ctx) {
  const teile = [...new Set(vorhaben.schritte.map((s) => s.teil).filter(Boolean))];
  if (!teile.length) return null;
  const vomKind = kindSchritte.map((k) => vorhaben.schritte.find((s) => s.id === k.id).teil);
  if (vomKind.length) return vomKind[0];
  const letzter = ctx.letzterTeil;
  return teile.find((t) => t !== letzter) ?? teile[0];
}

// ---------- Vorhaben am Platz

// Unterschiede zweier Läufe desselben Vorhabens nach D16: Anlass, Gäste, Zahlen, Kind-Schritte.
export function unterschiede(lauf, letzter) {
  if (!letzter) return 4;
  const gleicheMenge = (a = [], b = []) => a.length === b.length && a.every((x) => b.includes(x));
  let n = 0;
  if (lauf.anlass !== letzter.anlass) n += 1;
  if (!gleicheMenge(lauf.gaeste, letzter.gaeste)) n += 1;
  if (lauf.raum !== letzter.raum || lauf.zahlenAnders) n += 1;
  if (!gleicheMenge(lauf.kind, letzter.kind)) n += 1;
  return n;
}

// Wie viele Gäste dieses Vorhaben in diesem Raum haben kann: [mindestens, höchstens], oder null.
function gaesteRahmen(vorhaben, raum, verfuegbar) {
  const [min, max] = vorhaben.gaeste ?? [0, 4];
  const hoechstens = Math.min(max, hoechstensGaeste(raum), verfuegbar);
  return min <= hoechstens ? [min, hoechstens] : null;
}

// Wählt das Vorhaben für einen Besuch an einem Platz. ctx wie bei rollen, dazu gebaut.
// Liefert { vorhaben, rollen, lauf } oder null. lauf: { anlass, gaeste, raum, kind, reihenfolge, teil,
// zahlenAnders, datum }; zahlenAnders heißt, die Schritte wählen andere Zahlen als beim letzten Lauf.
export function waehleVorhaben(inhalt, stand, tag, platz, ctx = {}) {
  const gebaut = gebauteVorhaben(inhalt, ctx);
  const welt = stand.welt ?? {};
  const weg = ausgeschlossen(inhalt, tag);
  const tagesGaeste = tag?.gaeste ?? [];
  const alle = vorhabenAm(inhalt, platz, gebaut).filter((v) => !tag?.gespielt?.includes(v.id) && !weg.has(v.id));

  const bewerte = (v) => {
    const letzter = welt.laeufe?.[v.id];
    const r = rollen(inhalt, stand, tag, v, { ...ctx, vermeide: letzter?.kind ?? [], letzterTeil: letzter?.teil });
    const rahmen = gaesteRahmen(v, r.raum, tagesGaeste.length);
    if (!rahmen) return null;
    return { vorhaben: v, rollen: r, rahmen, letzter };
  };
  let moeglich = alle.filter((v) => v.id !== welt.zuletzt?.[platz]).map(bewerte).filter(Boolean);
  // D16 (1): Die Sperre für das zuletzt hier gespielte Vorhaben fällt nur, wenn sonst nichts spielbar ist.
  if (!moeglich.length) moeglich = alle.map(bewerte).filter(Boolean);
  if (!moeglich.length) return null;

  const hatKind = (m) => (m.rollen.schritte.some((s) => s.wer === 'kind') ? 0 : m.vorhaben.offen?.length ? 1 : 2);
  const zuletztGespielt = (m) => m.letzter?.datum ?? '';
  // Ein Vorhaben, das heute seinen Zwilling sperrt, obwohl dort ein lange Wartender drankäme, kommt nach
  // hinten (nachgetragen in Paket 0d: P5 sperrte sonst die Brücke, und R5·Pr liegt nur dort).
  const sperrt = (m) => {
    if (!Object.values(welt.wartet ?? {}).some((n) => n >= WARTEN)) return 0;
    const hier = new Set(m.rollen.schritte.filter((s) => s.wer === 'kind').map(wartetAuf));
    return (m.vorhaben.zwilling ?? []).some((z) => {
      const zw = inhalt.vorhaben[z];
      if (!zw || !gebaut.has(z) || tag?.gespielt?.includes(z)) return false;
      return rollen(inhalt, stand, tag, zw, ctx).schritte.some((s) => s.wer === 'kind' && wartetLange(stand, wartetAuf(s)) && !hier.has(wartetAuf(s)));
    }) ? 1 : 0;
  };
  const beste = sortiere(moeglich, (m) => [sperrt(m), -m.rollen.wert, hatKind(m), zuletztGespielt(m), ctx.zufall ? ctx.zufall() : 0])[0];
  return { vorhaben: beste.vorhaben, rollen: beste.rollen, lauf: neuerLauf(beste, tag, ctx) };
}

// Anlass, Gäste und Reihenfolge so, dass sich der Lauf vom letzten in mindestens zwei Dingen unterscheidet.
function neuerLauf({ vorhaben, rollen: r, rahmen, letzter }, tag, ctx) {
  const zufall = ctx.zufall ?? Math.random;
  const anlaesse = vorhaben.anlass.map((_, i) => i).filter((i) => i !== letzter?.anlass);
  const anlass = anlaesse[Math.floor(zufall() * anlaesse.length)] ?? 0;
  const reihenfolgen = (vorhaben.reihenfolgen ?? [null]).map((_, i) => i);
  const andereFolgen = reihenfolgen.filter((i) => i !== letzter?.reihenfolge);
  const reihenfolge = vorhaben.reihenfolgen ? (andereFolgen[Math.floor(zufall() * andereFolgen.length)] ?? 0) : null;
  const kind = r.schritte.filter((s) => s.wer === 'kind').map((s) => s.id);

  const [min, max] = rahmen;
  const tagesGaeste = tag?.gaeste ?? [];
  const varianten = [];
  for (let n = max; n >= min; n -= 1) {
    for (let start = 0; start + n <= tagesGaeste.length || (n === 0 && start === 0); start += 1) {
      varianten.push(tagesGaeste.slice(start, start + n));
      if (n === 0) break;
    }
  }
  const lauf = { anlass, gaeste: varianten[0] ?? [], raum: r.raum, kind, reihenfolge, teil: r.teil, zahlenAnders: false, datum: tag?.datum ?? null };
  if (unterschiede(lauf, letzter) >= 2) return lauf;
  const andere = varianten.find((g) => unterschiede({ ...lauf, gaeste: g }, letzter) >= 2);
  if (andere) return { ...lauf, gaeste: andere };
  // Sonst wählen die Schritte andere Zahlen als beim letzten Lauf (die Bausteine kennen dafür letzter.zahlen).
  return { ...lauf, zahlenAnders: true };
}

// ---------- Wege

// Ist die Brücke heute kaputt? (D15) Nur wenn W1 für das Kind etwas bietet und P5 heute nicht lief.
export function brueckeKaputt(inhalt, stand, tag, ctx = {}) {
  const w1 = inhalt.vorhaben.W1;
  if (!w1 || !gebauteVorhaben(inhalt, ctx).has('W1')) return false;
  if (tag?.gespielt?.includes('P5') || tag?.gespielt?.includes('W1')) return false;
  return rollen(inhalt, stand, tag, w1, ctx).schritte.some((s) => s.wer === 'kind' && s.art !== 'frei');
}

// Führt der Weg von a nach b über eine Wegstation? Liefert die Station oder null.
export function wegUeber(inhalt, a, b) {
  const w = (inhalt.welt.querwege ?? []).find((q) => (q.von === a && q.nach === b) || (q.von === b && q.nach === a));
  return w?.ueber ?? null;
}

function ortGebaut(inhalt, platz, gebaut) {
  return inhalt.welt.vorhaben.some((v) => v.platz === platz && gebaut.has(v.id));
}

// Die Orte am Wegweiser, wenn das Kind wählt: alle außer dem aktuellen; nicht gebaute grau.
export function kindWege(inhalt, stand, tag, ctx = {}) {
  const gebaut = gebauteVorhaben(inhalt, ctx);
  return inhalt.welt.plaetze
    .filter((p) => p.art === 'ort' && p.id !== tag.platz)
    .map((p) => ({ platz: p.id, gebaut: ortGebaut(inhalt, p.id, gebaut) }));
}

// Der Weg der Eule. Liefert { ziel, zweites, satz, werte } oder null.
export function waehleWeg(inhalt, stand, tag, ctx = {}) {
  const gebaut = gebauteVorhaben(inhalt, ctx);
  const zufall = ctx.zufall ?? Math.random;
  const lieblinge = new Set(stand.welt?.kindWahlen ?? []);
  const liegtAn = (faehigkeit, platz) =>
    vorhabenAm(inhalt, platz, gebaut).some((v) => v.schritte.some((s) => s.fragen.some((n) => n.startsWith(`${faehigkeit}·`))));
  const kaputt = brueckeKaputt(inhalt, stand, tag, ctx);
  const w1Wert = kaputt ? rollen(inhalt, stand, tag, inhalt.vorhaben.W1, ctx).wert : 0;

  const optionen = [];
  for (const p of inhalt.welt.plaetze) {
    // Regel 1: gebaute Orte außer dem aktuellen, an denen es ein Vorhaben gibt.
    if (p.art !== 'ort' || p.id === tag.platz || !ortGebaut(inhalt, p.id, gebaut)) continue;
    const v = waehleVorhaben(inhalt, stand, tag, p.id, ctx);
    if (!v) continue;
    // Regel 2: Wert des besten Vorhabens, plus 2 für eine Lücke, die das Kind von selbst nicht erreicht,
    // plus die Hälfte von W1, wenn der Weg über die kaputte Brücke führt.
    let wert = v.rollen.wert;
    const erster = v.rollen.schritte.find((s) => s.wer === 'kind' && s.art !== 'frei');
    const id = erster ? teile(erster.key).id : null;
    if (id && lieblinge.size && ![...lieblinge].some((l) => liegtAn(id, l))) wert += 2;
    if (kaputt && wegUeber(inhalt, tag.platz, p.id)) wert += w1Wert / 2;
    const zuletzt = tag.besucht.lastIndexOf(p.id);
    // Ohne Schritt des Kindes und ohne offenen Teil stünde das Kind dort nur daneben.
    const leer = !v.rollen.schritte.some((s) => s.wer === 'kind') && !v.vorhaben.offen?.length ? 1 : 0;
    optionen.push({ platz: p.id, wert, leer, heute: zuletzt >= 0 ? 1 : 0, zuletzt, besuche: stand.welt?.besuche?.[p.id] ?? 0 });
  }
  // Ist die Brücke kaputt, kann die Eule auch zum Bach führen (Paket 3b; nachgetragen in Paket 0d: sonst
  // erreicht sie Fähigkeiten, die nur an der Brücke liegen, nur auf dem Weg zwischen Picknick und Spielplatz).
  if (kaputt && tag.platz !== 'bach' && !ctx.nurUnterwegs) {
    const r = rollen(inhalt, stand, tag, inhalt.vorhaben.W1, ctx);
    const erster = r.schritte.find((s) => s.wer === 'kind' && s.art !== 'frei');
    let wert = r.wert;
    if (erster && lieblinge.size && ![...lieblinge].some((l) => liegtAn(teile(erster.key).id, l))) wert += 2;
    const zuletzt = tag.besucht.lastIndexOf('bach');
    optionen.push({ platz: 'bach', wert, leer: r.schritte.some((s) => s.wer === 'kind') || inhalt.vorhaben.W1.offen?.length ? 0 : 1, heute: zuletzt >= 0 ? 1 : 0, zuletzt, besuche: stand.welt?.besuche?.bach ?? 0 });
  }
  if (!optionen.length) return null;
  // Regel 3: bei Gleichstand zuerst ein Platz, an dem das Kind etwas tut, dann der heute noch nicht
  // besuchte, dann der am längsten nicht besuchte.
  let geordnet = sortiere(optionen, (o) => [-o.wert, o.leer, o.heute, o.zuletzt, o.besuche, zufall()]);
  // Regel 4: das Zuhause nur, wenn es allein den höchsten Wert hat oder das Kind sonst nur daneben stünde.
  const zuhauseVorn = geordnet[0].platz === 'zuhause' && geordnet[1] && geordnet[1].wert >= geordnet[0].wert && geordnet[1].leer <= geordnet[0].leer;
  if (zuhauseVorn) geordnet = [geordnet[1], geordnet[0], ...geordnet.slice(2)];
  const ziel = geordnet[0].platz;
  // Regel 5: bei jeder dritten Wahl zwei Wege zur Auswahl (D9).
  const zweites = tag.eulenwahlen % 3 === 2 ? (geordnet[1]?.platz ?? null) : null;
  // Regel 6: ein Wunsch des Ziels, dazu immer „Nächstes Mal bist du dran.“
  const wunsch = inhalt.platz[ziel].wunsch ?? [];
  const satz = `${wunsch[Math.floor(zufall() * wunsch.length)] ?? ''} ${NAECHSTES_MAL}`.trim();
  return { ziel, zweites, satz, werte: Object.fromEntries(optionen.map((o) => [o.platz, o.wert])) };
}

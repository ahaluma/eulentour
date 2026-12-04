// Simulierte Kinder spielen Tage in der Welt (docs/testen.md, Simulationen). Das zeigt vor dem ersten
// Bild, ob die Regeln aus js/weltwahl.js und js/tageszustand.js tragen: ob die Eule jede Lücke erreicht,
// ob der Platz wechselt, ob sich nichts wiederholt und ob ein Kind irgendwo festhängt.
//   node werkzeuge/simuliere-welt.mjs          Prüfung und Tabelle auf der Konsole, Fehler beenden mit 1
//   node werkzeuge/simuliere-welt.mjs --md     schreibt zusätzlich docs/berichte/simulation-welt.md
//   node werkzeuge/simuliere-welt.mjs --teil=2/4   nur der zweite von vier Teilen (GitHub verteilt so auf vier Rechner)
//
// Das Kind-Modell kommt aus werkzeuge/kindmodell.mjs und ist eine Annahme, keine Messung. Gerechnet wird
// mit allen 23 Vorhaben als gebaut und mit dem Stand jedes Bauschritts (STAENDE).
import { merkeImStand, koennen, offene, kindVon, wieSteht, lernschritt } from '../js/steuerung.js';
import { modell as datenmodell, alleVorstufen as alleVorstufenNeu } from '../inhalt/modell/index.js';
import { writeFileSync } from 'node:fs';
import { inhalt as standardInhalt } from '../inhalt/index.js';
import {
  TAG, teile, schluessel, neuerStand, werte, istGemeistert, istOffen, merkeVorgemacht, alleVorstufen,
} from '../js/lernstand.js';
import { nachAlter, neueEinstufung } from '../js/einstufung.js';
import * as T from '../js/tageszustand.js';
import * as W from '../js/weltwahl.js';
import { ANNAHMEN, KINDER, zufallsquelle, neuesKind } from './kindmodell.mjs';

// Was in welchem Bauschritt dazukommt (Anhang B des Plans). Das Baumhaus (B1, B2) ist geheim und kommt
// nur auf Einladung; die Simulation geht nicht hinein.
export const STAENDE = {
  'Schritt 1': ['K1', 'P1', 'P2a', 'P2b', 'P2c', 'P2d'],
  'Schritte 1–2': ['T1', 'T2'],
  'Schritte 1–3': ['W1', 'P5', 'P4'],
  'Schritte 1–4': ['S1', 'S2', 'S3', 'S4', 'P3', 'H1', 'H2', 'H3', 'P6', 'U1'],
};
export function gebautBis(name) {
  const namen = Object.keys(STAENDE);
  return new Set(namen.slice(0, namen.indexOf(name) + 1).flatMap((n) => STAENDE[n]));
}

export const WELT_ANNAHMEN = {
  minuten: 10, // Zeitlimit im Elternbereich
  maxTage: 365, // ein Jahr; ein langsames Kind braucht bis zu gut 200 Spieltage
  sekundenEule: 6, // ein Schritt der Eule, laut gedacht
  sekundenAnlass: 8,
  sekundenEnde: 6,
  sekundenWeg: 8,
  zuHauseBleiben: 0.4, // wie oft das Kind nach einem Besuch zu Hause bleibt
  festhaengenTage: 30, // Abbruch 1
  lueckeTage: 15, // Abbruch 2
};

// Wie das Kind den Weg wählt. treu: immer derselbe Ort, wenn es geht (der härteste Fall).
export const VORLIEBEN = {
  zufall: (wege, lieblingsort, zufall) => wege[Math.floor(zufall() * wege.length)],
  gemischt: (wege, lieblingsort, zufall) => (wege.includes(lieblingsort) && zufall() < 0.6 ? lieblingsort : wege[Math.floor(zufall() * wege.length)]),
  treu: (wege, lieblingsort) => (wege.includes(lieblingsort) ? lieblingsort : [...wege].sort()[0]),
};

// Der Zahlenraum, in dem das Kind gerade lernt: Er bestimmt, wie viele Gäste kommen (wie tagesRaum in js/tag.js).
function aktuellerRaum(stand) {
  if (lernschritt(stand, 'Z5@3') !== 'gekonnt') return 3;
  if (lernschritt(stand, 'Z5@5') !== 'gekonnt') return 5;
  return 10;
}

// Die Fähigkeiten des Datenmodells, die mit den gebauten Vorhaben gefragt werden können: Ihre Frage steht in
// einem Ereignis eines gebauten Vorhabens (nicht im Baumhaus), und der bisherige Schritt kennt sie. Dazu
// müssen auch alle Vorstufen erreichbar sein.
export function erreichbarNeu(inhalt, gebaut) {
  const da = new Set();
  for (const id of gebaut) {
    const v = inhalt.vorhaben[id];
    if (inhalt.platz[v.platz]?.art === 'geheim') continue;
    for (const e of datenmodell.vorhabenNach[id]?.ereignisse ?? []) {
      const s = inhalt.schritt[e.id];
      if (!s || s.nurFolge) continue;
      for (const q of e.fragen) if (s.fragen.includes(datenmodell.frage[q].frueher)) da.add(datenmodell.frage[q].faehigkeit);
    }
  }
  return new Set([...da].filter((f) => [...alleVorstufenNeu(datenmodell, f)].every((v) => da.has(v))));
}

// Die Lernschritte, die mit den gebauten Vorhaben gemeistert werden können: Schritte, die von selbst
// kommen (keine Folgefragen, nicht im Baumhaus), decken in einem passenden Raum genug Perspektiven ab
// (wie erfuelltMeisterung in js/lernstand.js), und das gilt auch für alle Vorstufen. Im Stand von
// Schritt 1 fehlt etwa Z2·Pr ganz; Z2 kann dann nicht gemeistert werden und zählt nicht zum Kern.
export function erreichbar(inhalt, gebaut) {
  const perspektiven = new Map();
  for (const id of gebaut) {
    const v = inhalt.vorhaben[id];
    if (inhalt.platz[v.platz]?.art === 'geheim') continue;
    for (const s of v.schritte) {
      if (s.nurFolge) continue;
      for (const n of s.fragen) {
        const [fid, p] = n.split('·');
        const f = inhalt.faehigkeit[fid];
        const keys = f.zahlenraeume.length ? (s.raeume ?? v.raeume ?? []).filter((r) => f.zahlenraeume.includes(r)).map((r) => schluessel(f.id, r)) : [f.id];
        for (const k of keys) {
          if (!perspektiven.has(k)) perspektiven.set(k, new Set());
          perspektiven.get(k).add(p);
        }
      }
    }
  }
  const da = new Set([...perspektiven].filter(([k, ps]) => meisterbar(inhalt.faehigkeit[teile(k).id], ps)).map(([k]) => k));
  return new Set([...da].filter((k) => [...alleVorstufen(inhalt, k)].every((v) => da.has(v))));
}

function meisterbar(f, da) {
  const hat = (p) => f.perspektiven.includes(p) && da.has(p);
  const ohnePruefen = f.perspektiven.filter((p) => p !== 'Pr' && hat(p)).length;
  const anzahl = ohnePruefen + (hat('Pr') && ohnePruefen >= Math.min(2, f.perspektiven.length - 1) ? 1 : 0);
  if (f.art !== 'konzept') return anzahl === f.perspektiven.length;
  return anzahl >= 3 && (hat('Vo') || hat('An'));
}

class Abbruch extends Error {}

// Ein simuliertes Kind spielt Tage, bis sein erreichbarer Kern gemeistert ist.
// optionen: { gebaut, vorliebe, lieblingsort, inhalt, annahmen, welt }
export function simuliereWelt(kind, startwert = 1, optionen = {}) {
  const inhalt = optionen.inhalt ?? standardInhalt;
  const annahmen = optionen.annahmen ?? ANNAHMEN;
  const wa = { ...WELT_ANNAHMEN, ...optionen.welt };
  // Ohne Angabe gelten die 23 Vorhaben, auf die die Welt abgestimmt ist. Das neue Picknick (PK, „neu“) ist
  // noch nicht dabei: Welche Stationen die Fragen des alten Picknicks übernehmen, ist offen (docs/stationen.md).
  const gebaut = optionen.gebaut ?? new Set(inhalt.welt.vorhaben.filter((v) => !v.neu).map((v) => v.id));
  const gewaender = W.gebauteGewaender(inhalt, gebaut);
  const vorliebe = VORLIEBEN[optionen.vorliebe ?? 'gemischt'];
  const zufall = zufallsquelle(startwert);
  const modell = neuesKind(inhalt, kind, zufall, annahmen);
  // Ziel ist der erreichbare Kern des Datenmodells: Das Kind kann ihn nach der Steuerung (docs/steuerung.md).
  const ziel = erreichbarNeu(inhalt, gebaut);
  const kern = datenmodell.faehigkeiten.filter((f) => f.kern && ziel.has(f.id)).map((f) => f.id);
  const orte = inhalt.welt.plaetze.filter((p) => p.art === 'ort' && inhalt.welt.vorhaben.some((v) => v.platz === p.id && gebaut.has(v.id))).map((p) => p.id);
  const lieblingsort = optionen.lieblingsort ?? (orte.includes('picknick') ? 'picknick' : orte[0]);

  const stand = neuerStand({ figur: 'dino', alter: kind.alter });
  nachAlter(inhalt, stand, kind.alter);
  const einstufung = neueEinstufung(inhalt, stand);

  const e = {
    fertig: false, tage: 0, antworten: 0, richtig: 0, kindSchritte: 0, euleSchritte: 0, vorhaben: 0,
    besuche: {}, brueckeKaputt: 0, sekundenJeVorhaben: [], laeufe: {}, haengtFest: false, fehler: null,
    tageBisKern: null, antwortenBisKern: null, folgefragen: 0, selbst: 0, freie: 0,
  };
  const fehler = (text) => { throw new Abbruch(`${kind.name}, Tag ${e.tage}: ${text}`); };
  const ctxVon = (tag, jetzt) => ({ sitzung: tag.datum, jetzt, zufall, gebaut });
  const kann = () => koennen(datenmodell, kindVon(stand));
  const kernFertig = () => { const k = kann(); return kern.every((f) => k.has(f)); };
  const erreichbarImRaum = (key) => Boolean(lernschritt(stand, key));

  let jetzt = new Date(2027, 0, 4, 9).getTime();
  let tageOhneNeues = 0;
  let neuHeute = false;
  const offenSeit = new Map(); // Abbruch 2: erreichbare, offene Fähigkeit → Tage ohne Kind-Schritt
  const letztesAmPlatz = {};

  // Ein Vorhaben an einem Platz spielen.
  const spiele = (tag, platz) => {
    const w = W.waehleVorhaben(inhalt, stand, tag, platz, ctxVon(tag, jetzt));
    if (!w) return false;
    const { vorhaben: v, rollen: r, lauf } = w;
    // Abbruch 6: zweimal dasselbe Vorhaben hintereinander am Platz, obwohl ein anderes spielbar war,
    // oder zwei gleiche Läufe.
    if (letztesAmPlatz[platz] === v.id) {
      const andere = inhalt.welt.vorhaben.filter((x) => x.id !== v.id && gebaut.has(x.id) && (x.platz === platz || (x.ueberall && inhalt.platz[platz].art === 'ort')));
      const spielbar = andere.some((x) => W.waehleVorhaben(inhalt, stand, tag, platz, { ...ctxVon(tag, jetzt), gebaut: new Set([x.id]) }));
      if (spielbar) fehler(`${platz}: ${v.id} zweimal hintereinander, obwohl ein anderes spielbar war`);
    }
    const letzter = stand.welt.laeufe[v.id];
    if (letzter && W.unterschiede(lauf, letzter) < 2) fehler(`${v.id}: Lauf gleicht dem letzten (A27)`);
    // Abbruch 5: ein Vorhaben ohne Schritt des Kindes (und ohne offenen Teil).
    const kindSchritte = r.schritte.filter((s) => s.wer === 'kind');
    if (!kindSchritte.length && !(v.offen ?? []).length) fehler(`${v.id} läuft ohne Schritt des Kindes`);

    let sekunden = wa.sekundenAnlass + wa.sekundenEnde;
    const ergebnisse = [];
    const sitzung = tag.datum;
    for (const s of r.schritte) {
      if (s.wer === 'eule') { sekunden += wa.sekundenEule; e.euleSchritte += 1; continue; }
      e.kindSchritte += 1;
      if (s.modellFrage) offenSeit.delete(datenmodell.frage[s.modellFrage].faehigkeit);
      const perspektive = s.frage.split('·')[1];
      if (s.art === 'frei') { e.freie += 1; sekunden += modell.antworte(s.key, perspektive).sekunden; continue; }
      if (s.vormachen) {
        merkeVorgemacht(stand, s.key);
        modell.lerne(s.key, annahmen.vormachenWert);
        sekunden += annahmen.sekundenVormachen;
      }
      const a = modell.antworte(s.key, perspektive);
      sekunden += a.sekunden;
      let art;
      if (!a.richtig) {
        // Folge, dann Folgefrage, wenn erreichbar; sonst zweiter Versuch, Zerlegen, Lösen (5.7).
        const schritt = inhalt.schritt[s.id];
        const folge = schritt.folge ? inhalt.schritt[schritt.folge] : null;
        const folgeFrage = folge?.fragen.find((n) => {
          const f = inhalt.faehigkeit[n.split('·')[0]];
          const key = schluessel(f.id, f.zahlenraeume.includes(r.raum) ? r.raum : null);
          return (!f.zahlenraeume.length || f.zahlenraeume.includes(r.raum)) && erreichbarImRaum(key) && !(tag.geuebt[f.id] && tag.geuebt[f.id] !== v.gewand);
        });
        if (folgeFrage) {
          const f = inhalt.faehigkeit[folgeFrage.split('·')[0]];
          const key = schluessel(f.id, f.zahlenraeume.length ? r.raum : null);
          const p = folgeFrage.split('·')[1];
          const b = modell.antworte(key, p);
          sekunden += b.sekunden;
          e.folgefragen += 1;
          werte(inhalt, stand, { key, perspektive: p, richtig: b.richtig, sitzung, jetzt, gewand: v.gewand, gebaut: gewaender });
          merkeImStand(datenmodell, stand, { key, perspektive: p, richtig: b.richtig, tag: sitzung });
          ergebnisse.push({ schritt: folge.id, key, perspektive: p, r: b.richtig ? 1 : 0, folge: true });
          zaehle(b.richtig);
        } else {
          const zweiter = modell.antworte(s.key, perspektive);
          sekunden += zweiter.sekunden;
          art = zweiter.richtig ? 'k' : 'h';
          if (art === 'k') e.selbst += 1;
        }
      }
      const w2 = werte(inhalt, stand, { key: s.key, perspektive, richtig: a.richtig, sitzung, jetzt, probe: s.art === 'probe', gewand: v.gewand, art, gebaut: gewaender });
      // Wie js/skript/ablauf.js: dieselbe Antwort für die Steuerung (docs/steuerung.md).
      const vorher = s.modellFrage ? wieSteht(stand.wissen, datenmodell.frage[s.modellFrage].faehigkeit) : null;
      merkeImStand(datenmodell, stand, { frage: s.modellFrage, key: s.key, perspektive, richtig: a.richtig, tag: sitzung });
      // Neu ist ein Tag, an dem das Kind etwas zum ersten Mal versucht oder etwas sicher wird.
      if (s.modellFrage && (vorher === 'neu' || (vorher !== 'sicher' && wieSteht(stand.wissen, datenmodell.frage[s.modellFrage].faehigkeit) === 'sicher'))) neuHeute = true;
      ergebnisse.unshift({ schritt: s.id, key: s.key, perspektive, r: a.richtig ? 1 : 0, art });
      zaehle(a.richtig);
      if (w2.ereignis === 'angenommen') neuHeute = true;
    }
    T.merkeVorhaben(tag, v, ergebnisse);
    T.merkeLauf(stand.welt, v, platz, lauf);
    letztesAmPlatz[platz] = v.id;
    T.zaehleZeit(tag, sekunden * 1000);
    jetzt += sekunden * 1000;
    e.vorhaben += 1;
    e.sekundenJeVorhaben.push(sekunden);
    (e.laeufe[platz] ??= new Set()).add(`${v.id}|${lauf.anlass}|${lauf.kind.join(',')}`);
    return true;
  };
  const zaehle = (richtig) => {
    e.antworten += 1;
    if (richtig) e.richtig += 1;
  };

  // Ein Gang zu einem Platz; über den Bach mit der Brücke (D15).
  const gehe = (tag, nach, wer) => {
    const ueber = W.wegUeber(inhalt, tag.platz, nach);
    if (ueber && W.brueckeKaputt(inhalt, stand, tag, ctxVon(tag, jetzt))) {
      e.brueckeKaputt += 1;
      T.merkeWeg(tag, stand.welt, ueber, null);
      spiele(tag, ueber);
    }
    T.merkeWeg(tag, stand.welt, nach, wer);
    T.zaehleZeit(tag, wa.sekundenWeg * 1000);
    e.besuche[nach] = (e.besuche[nach] ?? 0) + 1;
    // Abbruch 4: zwei Besuche desselben Platzes hintereinander.
    const b = tag.besucht;
    if (b.length >= 2 && b.at(-1) === b.at(-2)) fehler(`zweimal hintereinander ${nach}`);
  };

  try {
    while (!kernFertig() && e.tage < wa.maxTage) {
      e.tage += 1;
      const tag = T.neuerTag(stand, jetzt, zufall, aktuellerRaum(stand));
      neuHeute = false;
      // Morgens an der Kreuzung: K1, wenn es etwas gibt.
      if (gebaut.has('K1')) spiele(tag, 'kreuzung');
      // Am allerersten Tag führt die Eule zur Wiese, die Einstufung läuft dort (D11).
      if (e.tage === 1 && orte.includes('picknick')) {
        while (!einstufung.fertig) {
          const x = einstufung.naechste();
          const [id, perspektive] = x.frage.split('·');
          einstufung.antwort(modell.antworte(`${id}@${x.raum}`, perspektive).richtig);
        }
        gehe(tag, 'picknick', 'eule');
        tag.amZug = 'kind';
        spiele(tag, 'picknick');
      }
      let heim = false;
      while (!heim && !T.istMuede(tag, wa.minuten * 60000)) {
        let ziel;
        let wer = tag.amZug;
        const ctx = ctxVon(tag, jetzt);
        if (wer === 'kind') {
          const wege = W.kindWege(inhalt, stand, tag, ctx).filter((x) => x.gebaut && W.waehleVorhaben(inhalt, stand, tag, x.platz, ctx)).map((x) => x.platz);
          ziel = wege.length ? vorliebe(wege, lieblingsort, zufall) : null;
        } else {
          const w = W.waehleWeg(inhalt, stand, tag, ctx);
          ziel = w ? (w.zweites ? vorliebe([w.ziel, w.zweites], lieblingsort, zufall) : w.ziel) : null;
        }
        if (!ziel) {
          // Nur ein Ort ist gebaut (Schritt 1): zurück über die Kreuzung und wieder hin (Paket 1d).
          const hier = tag.platz;
          const ort = tag.platz === 'kreuzung' ? orte.find((o) => W.waehleVorhaben(inhalt, stand, tag, o, ctx)) : null;
          if (hier !== 'kreuzung') {
            gehe(tag, 'kreuzung', null);
            if (gebaut.has('K1') && !tag.gespielt.includes('K1')) spiele(tag, 'kreuzung');
            const zurueck = orte.find((o) => W.waehleVorhaben(inhalt, stand, tag, o, ctxVon(tag, jetzt)));
            if (!zurueck) break;
            ziel = zurueck;
          } else if (ort) ziel = ort;
          else break;
        }
        gehe(tag, ziel, wer);
        if (!spiele(tag, ziel)) fehler(`am Ziel ${ziel} gibt es kein Vorhaben`);
        if (ziel === 'zuhause' && zufall() < wa.zuHauseBleiben && T.besuchtePlaetze(tag) >= 1) heim = true;
      }
      tag.beendet = true;
      T.merkeWarten(inhalt, stand, tag, gewaender);

      // Abbruch 3: ganzes Zwillingspaar an einem Tag, oder eine Fähigkeit in zwei Gewändern gewertet.
      for (const id of tag.gespielt) for (const z of inhalt.vorhaben[id].zwilling) if (tag.gespielt.includes(z)) fehler(`Zwillinge ${id} und ${z} am selben Tag`);
      const gewandJe = new Map();
      for (const v of tag.verlauf) {
        if (!gewandJe.has(v.faehigkeit)) gewandJe.set(v.faehigkeit, new Set());
        gewandJe.get(v.faehigkeit).add(v.gewand);
      }
      for (const [id, g] of gewandJe) if (g.size > 1) fehler(`${id} heute in ${[...g].join(' und ')} gewertet`);

      // Abbruch 2: eine offene, erreichbare Fähigkeit kommt lange nicht als Kind-Schritt.
      const offenHeute = new Set(offene(datenmodell, kann()).map((f) => f.id));
      for (const k of kern) {
        if (offenHeute.has(k)) offenSeit.set(k, (offenSeit.get(k) ?? 0) + 1);
        else offenSeit.delete(k);
      }
      for (const [k, n] of offenSeit) if (n >= wa.lueckeTage) fehler(`${k} ist seit ${n} Tagen offen und kam nie als Schritt des Kindes`);
      tageOhneNeues = neuHeute ? 0 : tageOhneNeues + 1;
      // Abbruch 1: nichts Neues mehr, obwohl Kernfähigkeiten offen sind.
      if (tageOhneNeues >= wa.festhaengenTage && !kernFertig()) {
        e.haengtFest = true;
        fehler(`hängt fest: ${wa.festhaengenTage} Tage nichts Neues`);
      }
      if (kernFertig() && e.tageBisKern == null) {
        e.tageBisKern = e.tage;
        e.antwortenBisKern = e.antworten;
      }
      jetzt = new Date(new Date(jetzt).setHours(9, 0, 0, 0)).getTime() + TAG;
      modell.vergiss();
    }
  } catch (x) {
    if (!(x instanceof Abbruch)) throw x;
    e.fehler = x.message;
  }
  e.fertig = kernFertig();
  if (!e.fehler && !e.fertig) e.fehler = `${kind.name}: nach ${e.tage} Tagen ist der erreichbare Kern nicht gemeistert`;
  e.kern = kern.length;
  const k = kann();
  e.gemeistert = kern.filter((f) => k.has(f)).length;
  return e;
}

function median(werte) {
  const s = [...werte].sort((a, b) => a - b);
  return s.length ? s[Math.floor(s.length / 2)] : 0;
}

// Alle Kinder, alle Vorlieben, alle Bauschritte.
// teil { nr, von }: nur jede von-te Zeile ab nr (1 bis von), damit die Prüfung auf GitHub die Arbeit auf mehrere
// Rechner verteilen kann. Zusammen ergeben alle Teile genau die ganze Simulation.
export function auswertungWelt(laeufe = 3, teil = { nr: 1, von: 1 }) {
  const staende = [...Object.keys(STAENDE).map((n) => [n, gebautBis(n)]), ['alle 23 gebaut', null]];
  const zeilen = [];
  const fehler = [];
  let zeile = 0;
  for (const [name, gebaut] of staende) {
    for (const vorliebe of ['gemischt', 'treu']) {
      for (const kind of KINDER) {
        if (zeile++ % teil.von !== teil.nr - 1) continue;
        const e = Array.from({ length: laeufe }, (_, i) => simuliereWelt(kind, i + 1, { gebaut: gebaut ?? undefined, vorliebe }));
        for (const x of e) if (x.fehler) fehler.push(`[${name}, ${vorliebe}] ${x.fehler}`);
        const m = (f) => median(e.map(f));
        const besuche = {};
        for (const x of e) for (const [p, n] of Object.entries(x.besuche)) besuche[p] = (besuche[p] ?? 0) + n / laeufe;
        zeilen.push({
          stand: name, vorliebe, kind: kind.name,
          tage: m((x) => x.tageBisKern ?? x.tage), antworten: m((x) => x.antwortenBisKern ?? x.antworten),
          jeTag: m((x) => x.antworten / Math.max(1, x.tage)),
          anteilKind: m((x) => x.kindSchritte / Math.max(1, x.kindSchritte + x.euleSchritte)),
          richtig: m((x) => x.richtig / Math.max(1, x.antworten)),
          sekunden: m((x) => median(x.sekundenJeVorhaben)),
          bruecke: m((x) => x.brueckeKaputt), folgefragen: m((x) => x.folgefragen), selbst: m((x) => x.selbst),
          besuche: Object.fromEntries(Object.entries(besuche).map(([p, n]) => [p, Math.round(n)])),
          kern: e[0].kern,
        });
      }
    }
  }
  return { zeilen, fehler };
}

// Wie viele verschiedene Läufe je Platz in 20 Tagen (Abschnitt 8 des Plans).
export function abwechslung(kind = KINDER[2]) {
  const e = simuliereWelt(kind, 1, { welt: { maxTage: 20 }, vorliebe: 'gemischt' });
  return Object.fromEntries(Object.entries(e.laeufe).map(([p, s]) => [p, s.size]));
}

const pz = (x) => `${Math.round(x * 100)} %`;

function bericht({ zeilen, fehler }) {
  const z = [];
  z.push('# Simulation der neuen Welt');
  z.push('');
  z.push('Erzeugt mit `node werkzeuge/simuliere-welt.mjs --md` mit festem Zufall. Jedes der sieben Kinder aus `werkzeuge/kindmodell.mjs` ([Testen](../testen.md#simulationen)) spielt je Stand drei Mal, einmal mit gemischter Vorliebe (zu 60 % der Lieblingsort, die Picknickwiese) und einmal **treu** (wählt immer die Wiese, wenn es darf). Die Zahlen sind Mediane. Die Kinder sind ein Rechenmodell; die Simulation zeigt, ob die Regeln zusammenpassen, nicht wie schnell echte Kinder lernen. Das Tempo ist vorerst kein Ziel.');
  z.push('');
  z.push(fehler.length ? `**${fehler.length} Läufe sind abgebrochen:**\n\n${fehler.map((f) => `- ${f}`).join('\n')}` : '**Kein Lauf ist abgebrochen.** Geprüft wird in jedem Lauf: kein Festhängen (30 Tage nichts Neues), jede offene erreichbare Fähigkeit kommt binnen 15 Spieltagen als Schritt des Kindes, keine Zwillinge und keine Fähigkeit in zwei Gewändern an einem Tag, nie zweimal derselbe Platz hintereinander, kein Vorhaben ohne Schritt des Kindes, keine Wiederholung am Platz ([Entscheidung A27](../entscheidungen.md#welt-und-tag)).');
  z.push('');
  z.push('„Kern“ ist der Teil der Kernfähigkeiten, der mit den gebauten Vorhaben erreichbar ist. „Tage“ und „Antworten“ zählen bis dieser Kern gemeistert ist (zwei Gewänder, wo zwei gebaut sind).');
  for (const stand of [...new Set(zeilen.map((x) => x.stand))]) {
    z.push('');
    z.push(`## ${stand}`);
    z.push('');
    z.push('| Kind | Vorliebe | Kern | Tage | Antworten | je Tag | richtig | Anteil Kind | Sekunden je Vorhaben | Folgefragen | Brücke kaputt | Besuche |');
    z.push('|---|---|---|---|---|---|---|---|---|---|---|---|');
    for (const x of zeilen.filter((y) => y.stand === stand)) {
      const besuche = standardInhalt.welt.plaetze.map((p) => p.id).filter((p) => p !== 'kreuzung' && x.besuche[p]).map((p) => `${p} ${x.besuche[p]}`).join(', ');
      z.push(`| ${x.kind} | ${x.vorliebe} | ${x.kern} | ${x.tage} | ${x.antworten} | ${x.jeTag.toFixed(1)} | ${pz(x.richtig)} | ${pz(x.anteilKind)} | ${Math.round(x.sekunden)} | ${x.folgefragen} | ${x.bruecke} | ${besuche} |`);
    }
  }
  const ab = abwechslung();
  z.push('');
  z.push('## Abwechslung in 20 Tagen');
  z.push('');
  z.push('Verschiedene Läufe (Vorhaben, Anlass und Schritte des Kindes) je Platz für das Kind „4 Jahre, altersgemäß, lernt mittel“ mit allen 23 Vorhaben:');
  z.push('');
  z.push(Object.entries(ab).map(([p, n]) => `${p} ${n}`).join(', ') + '.');
  return `${z.join('\n')}\n`;
}

// --teil=2/4: nur der zweite von vier Teilen (für die Prüfung auf GitHub, nicht zusammen mit --md).
function teilAusArgumenten() {
  const a = process.argv.find((x) => x.startsWith('--teil='));
  if (!a) return { nr: 1, von: 1 };
  const [nr, von] = a.slice(7).split('/').map(Number);
  if (!(von >= 1 && nr >= 1 && nr <= von)) throw new Error(`--teil=${a.slice(7)}: erwartet nr/von, etwa 2/4`);
  if (von > 1 && process.argv.includes('--md')) throw new Error('--md braucht die ganze Simulation, ohne --teil');
  return { nr, von };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const ergebnis = auswertungWelt(3, teilAusArgumenten());
  console.table(ergebnis.zeilen.map((x) => ({ stand: x.stand, vorliebe: x.vorliebe, kind: x.kind.slice(0, 22), kern: x.kern, tage: x.tage, antworten: x.antworten, richtig: pz(x.richtig), kind_anteil: pz(x.anteilKind), sek: Math.round(x.sekunden) })));
  if (process.argv.includes('--md')) writeFileSync(new URL('../docs/berichte/simulation-welt.md', import.meta.url), bericht(ergebnis));
  if (ergebnis.fehler.length) {
    for (const f of ergebnis.fehler) console.error(`✗ ${f}`);
    console.error(`${ergebnis.fehler.length} Läufe abgebrochen.`);
    process.exit(1);
  }
  console.log('✓ Alle simulierten Kinder laufen ohne Abbruch durch.');
}

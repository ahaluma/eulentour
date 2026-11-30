// Simulierte Kinder spielen viele Sitzungen. Das zeigt, ob die Regeln tragen:
// wie lange es bis zum Meistern dauert, ob die Erfolgsquote stimmt und ob
// ein Kind irgendwo festhängt.
//   node werkzeuge/simuliere.mjs           Tabelle auf der Konsole
//   node werkzeuge/simuliere.mjs --md      Bericht als Markdown
//
// Das Kind-Modell ist eine Annahme, keine Messung (siehe ANNAHMEN unten).
import { inhalt } from '../inhalt/index.js';
import {
  TAG, RANG, alleSchluessel, alterVon, vorstufen, teile, neuerStand, werte,
  istGemeistert, beginneSitzung, beendeSitzung, merkeVorgemacht,
} from '../js/lernstand.js';
import { nachAlter, neueEinstufung } from '../js/einstufung.js';
import { waehle, vorschlag } from '../js/auswahl.js';

export const ANNAHMEN = {
  sitzungSekunden: 600,
  sekunden: { H: 25, A3: 15, A2: 15, JN: 12 },
  sekundenNeueHandlung: 8,
  sekundenOrtswechsel: 10,
  sekundenVormachen: 15,
  vormachenWert: 2, // einmal Vormachen lehrt so viel wie so viele Fragen mit Rückmeldung
  vormachen: true,
  raten: { H: 0.05, A3: 1 / 3, A2: 0.5, JN: 0.5 },
  flüchtigkeit: 0.03, // auch wer es kann, tippt manchmal daneben
  vergessenProTag: 0.003,
  lernrate: { langsam: 0.08, mittel: 0.15, schnell: 0.25 },
  maxSitzungen: 200,
};

export const KINDER = [
  { name: '3 Jahre, Anfang, lernt mittel', alter: 3, niveau: 3, tempo: 'mittel' },
  { name: '3 Jahre, Anfang, lernt langsam', alter: 3, niveau: 3, tempo: 'langsam' },
  { name: '4 Jahre, altersgemäß, lernt mittel', alter: 4, niveau: 4, tempo: 'mittel' },
  { name: '4 Jahre, weit voraus, lernt schnell', alter: 4, niveau: 5.5, tempo: 'schnell' },
  { name: '5 Jahre, altersgemäß, lernt mittel', alter: 5, niveau: 5, tempo: 'mittel' },
  { name: '5 Jahre, wenig Vorerfahrung, lernt langsam', alter: 5, niveau: 3.5, tempo: 'langsam' },
  { name: '6 Jahre, altersgemäß, lernt schnell', alter: 6, niveau: 6, tempo: 'schnell' },
];

// Zufall mit festem Startwert, damit jeder Lauf dasselbe ergibt.
function zufallsquelle(start) {
  let a = start >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function anfangsKoennen(niveau, alter) {
  const abstand = niveau - alter;
  if (abstand >= 1) return 0.97;
  if (abstand >= 0) return 0.7;
  if (abstand >= -1) return 0.3;
  return 0.1;
}

export function simuliere(kind, startwert = 1, annahmen = ANNAHMEN) {
  const zufall = zufallsquelle(startwert);
  const schluessel = alleSchluessel(inhalt);
  const kern = schluessel.filter((k) => inhalt.faehigkeit[teile(k).id].kern);
  const koennen = Object.fromEntries(schluessel.map((k) => [k, anfangsKoennen(kind.niveau, alterVon(inhalt, k))]));
  const lernrate = annahmen.lernrate[kind.tempo];
  // Was das Kind von Anfang an sicher kann. Fragen dazu bringen ihm nichts Neues.
  const laengstBekannt = new Set(schluessel.filter((k) => koennen[k] >= 0.95));

  const antworte = (key, perspektive) => {
    const form = inhalt.frage[`${teile(key).id}·${perspektive}`].antwort;
    const sicher = Math.min(koennen[key] ** (1 + 0.25 * RANG[perspektive]), 1 - annahmen.flüchtigkeit);
    const richtig = zufall() < sicher + (1 - sicher) * annahmen.raten[form];
    // Lernen: Jede Frage mit Rückmeldung bringt etwas, mehr, wenn die Vorstufen sitzen.
    lerne(key);
    return { richtig, sekunden: annahmen.sekunden[form] };
  };

  const lerne = (key, mal = 1) => {
    const bereit = vorstufen(inhalt, key).every((v) => koennen[v] > 0.7);
    for (let i = 0; i < mal; i += 1) koennen[key] += lernrate * (bereit ? 1 : 0.3) * (1 - koennen[key]);
  };

  const stand = neuerStand({ figur: 'test', alter: kind.alter });
  const anfangsAngenommen = nachAlter(inhalt, stand, kind.alter).size;
  const einstufung = neueEinstufung(inhalt, stand);

  const ergebnis = {
    fertig: false, fragenBekannt: 0, vorgemacht: 0, proben: 0, sitzungen: 0, fragen: 0, richtig: 0, leereSitzungen: 0, zurueck: 0,
    sitzungenImZiel: 0, quoten: [], einstufungsFragen: 0, anfangsAngenommen, annahmeFalsch: 0,
    ersteZehn: { fragen: 0, richtig: 0 },
  };
  let jetzt = Date.UTC(2027, 0, 1, 16);
  let leerInFolge = 0;
  let letzterVerlauf = [];

  const kernFertig = () => kern.every((k) => istGemeistert(stand, k) && !stand.stand[k].angenommen);

  while (!kernFertig() && ergebnis.sitzungen < annahmen.maxSitzungen) {
    const sitzung = beginneSitzung(stand, jetzt);
    ergebnis.sitzungen += 1;
    let zeit = 0;
    // Die Erfolgsquote läuft über Sitzungen hinweg weiter.
    const verlauf = letzterVerlauf.slice(-10);
    let fragenHier = 0;
    let richtigHier = 0;

    // Erste Sitzung: Einstufung im Picknick.
    while (!einstufung.fertig) {
      const e = einstufung.naechste();
      const [id, perspektive] = e.frage.split('·');
      const a = antworte(`${id}@${e.raum}`, perspektive);
      einstufung.antwort(a.richtig);
      zeit += a.sekunden;
      ergebnis.einstufungsFragen += 1;
    }

    // Das Kind wählt den Ort: mal folgt es der Eule, mal nicht (Konzept 24).
    const ctx = () => ({ sitzung, jetzt: jetzt + zeit * 1000, verlauf, zufall });
    let ortId = ergebnis.sitzungen === 1 ? 'picknick' : null;
    if (!ortId) {
      ortId = zufall() < 0.5 ? vorschlag(inhalt, stand, ctx()) : inhalt.orte[Math.floor(zufall() * inhalt.orte.length)].id;
    }
    let handlung = null;

    while (zeit < annahmen.sitzungSekunden && ortId) {
      const wahl = waehle(inhalt, stand, inhalt.ort[ortId], { ...ctx(), handlung });
      if (!wahl) {
        // Hier gibt es nichts mehr: Die Eule fliegt zu einem anderen Ort.
        const anders = vorschlag(inhalt, stand, ctx());
        if (!anders || anders === ortId) break;
        ortId = anders;
        handlung = null;
        zeit += annahmen.sekundenOrtswechsel;
        continue;
      }
      if (wahl.handlung !== handlung) zeit += annahmen.sekundenNeueHandlung;
      handlung = wahl.handlung;
      if (wahl.vormachen && annahmen.vormachen) {
        merkeVorgemacht(stand, wahl.key);
        lerne(wahl.key, annahmen.vormachenWert);
        zeit += annahmen.sekundenVormachen;
        ergebnis.vorgemacht += 1;
      }
      const warAngenommen = Boolean(stand.stand[wahl.key]?.angenommen);
      const a = antworte(wahl.key, wahl.perspektive);
      zeit += a.sekunden;
      const w = werte(inhalt, stand, { key: wahl.key, perspektive: wahl.perspektive, richtig: a.richtig, sitzung, jetzt: jetzt + zeit * 1000, probe: wahl.art === 'probe' });
      if (w.ereignis === 'angenommen') ergebnis.proben += 1;
      if (w.ereignis === 'zurueck') {
        ergebnis.zurueck += 1;
        if (warAngenommen) ergebnis.annahmeFalsch += 1;
      }
      verlauf.push({ key: wahl.key, faehigkeit: wahl.faehigkeit, richtig: a.richtig, art: wahl.art });
      fragenHier += 1;
      if (laengstBekannt.has(wahl.key)) ergebnis.fragenBekannt += 1;
      if (a.richtig) richtigHier += 1;
    }

    beendeSitzung(stand, jetzt + zeit * 1000);
    letzterVerlauf = verlauf;
    ergebnis.fragen += fragenHier;
    ergebnis.richtig += richtigHier;
    if (ergebnis.sitzungen <= 10) {
      ergebnis.ersteZehn.fragen += fragenHier;
      ergebnis.ersteZehn.richtig += richtigHier;
    }
    if (fragenHier === 0) {
      ergebnis.leereSitzungen += 1;
      leerInFolge += 1;
    } else {
      leerInFolge = 0;
      const quote = richtigHier / fragenHier;
      ergebnis.quoten.push(quote);
      if (quote >= 0.7 && quote <= 0.9) ergebnis.sitzungenImZiel += 1;
    }
    if (leerInFolge >= 5) break; // hängt fest

    // Bis morgen vergisst das Kind ein wenig.
    jetzt += TAG;
    for (const k of schluessel) koennen[k] *= 1 - annahmen.vergessenProTag;
  }

  ergebnis.fertig = kernFertig();
  ergebnis.haengtFest = leerInFolge >= 5;
  ergebnis.kernGemeistert = kern.filter((k) => istGemeistert(stand, k) && !stand.stand[k].angenommen).length;
  ergebnis.kernGesamt = kern.length;
  ergebnis.quote = ergebnis.fragen ? ergebnis.richtig / ergebnis.fragen : 0;
  return ergebnis;
}

function median(werte) {
  const s = [...werte].sort((a, b) => a - b);
  return s.length ? s[Math.floor(s.length / 2)] : 0;
}

export function auswertung(laeufe = 30, annahmen = ANNAHMEN) {
  return KINDER.map((kind) => {
    const e = Array.from({ length: laeufe }, (_, i) => simuliere(kind, i + 1, annahmen));
    const m = (f) => median(e.map(f));
    return {
      kind: kind.name,
      fertig: e.filter((x) => x.fertig).length / laeufe,
      haengtFest: e.filter((x) => x.haengtFest).length,
      sitzungen: m((x) => x.sitzungen),
      fragen: m((x) => x.fragen),
      quote: m((x) => x.quote),
      quoteErsteZehn: m((x) => (x.ersteZehn.fragen ? x.ersteZehn.richtig / x.ersteZehn.fragen : 0)),
      imZiel: m((x) => (x.quoten.length ? x.sitzungenImZiel / x.quoten.length : 0)),
      leer: m((x) => x.leereSitzungen),
      zurueck: m((x) => x.zurueck),
      proben: m((x) => x.proben),
      vorgemacht: m((x) => x.vorgemacht),
      bekannt: m((x) => (x.fragen ? x.fragenBekannt / x.fragen : 0)),
      fragenBekannt: m((x) => x.fragenBekannt),
      angenommen: m((x) => x.anfangsAngenommen),
      annahmeFalsch: m((x) => x.annahmeFalsch),
      fragenProSitzung: m((x) => x.fragen / Math.max(1, x.sitzungen - x.leereSitzungen)),
    };
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const zeilen = auswertung();
  const pz = (x) => `${Math.round(x * 100)} %`;
  if (process.argv.includes('--md')) {
    console.log('| Kind | Sitzungen bis alles gemeistert | Fragen | Richtig insgesamt | Richtig in den ersten zehn Sitzungen | Fragen zu längst Bekanntem | Rückfälle | Hängt fest |');
    console.log('|---|---|---|---|---|---|---|---|');
    for (const z of zeilen) {
      console.log(`| ${z.kind} | ${z.fertig < 1 ? `nicht immer (${pz(z.fertig)} der Läufe)` : z.sitzungen} | ${z.fragen} | ${pz(z.quote)} | ${pz(z.quoteErsteZehn)} | ${z.fragenBekannt} | ${z.zurueck} | ${z.haengtFest ? `${z.haengtFest} Läufe` : 'nie'} |`);
    }
  } else {
    console.table(zeilen.map((z) => ({ ...z, quote: pz(z.quote), quoteErsteZehn: pz(z.quoteErsteZehn), imZiel: pz(z.imZiel), fertig: pz(z.fertig) })));
  }
}

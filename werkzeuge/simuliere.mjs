// Simulierte Kinder spielen viele Sitzungen. Das zeigt, ob die Regeln tragen:
// wie lange es bis zum Meistern dauert, ob die Erfolgsquote stimmt und ob
// ein Kind irgendwo festhängt.
//   node werkzeuge/simuliere.mjs           Tabelle auf der Konsole
//   node werkzeuge/simuliere.mjs --md      Bericht als Markdown
//
// Das Kind-Modell ist eine Annahme, keine Messung (siehe ANNAHMEN unten).
import { inhalt } from '../inhalt/index.js';
import {
  TAG, teile, neuerStand, werte, istGemeistert, beginneSitzung, beendeSitzung, merkeVorgemacht,
} from '../js/lernstand.js';
import { ANNAHMEN, KINDER, zufallsquelle, neuesKind } from './kindmodell.mjs';
import { nachAlter, neueEinstufung } from '../js/einstufung.js';
import { waehle, vorschlag } from '../js/auswahl.js';

export { ANNAHMEN, KINDER } from './kindmodell.mjs';

export function simuliere(kind, startwert = 1, annahmen = ANNAHMEN) {
  const zufall = zufallsquelle(startwert);
  const { schluessel, laengstBekannt, lerne, antworte, vergiss } = neuesKind(inhalt, kind, zufall, annahmen);
  const kern = schluessel.filter((k) => inhalt.faehigkeit[teile(k).id].kern);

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
    vergiss();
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

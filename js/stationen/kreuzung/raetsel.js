// Das Begrüßungs-Rätsel (docs/gruss-raetsel.md): Am Morgen sitzt der Gast des Tages auf der Bank. Jemand
// erkennt ihn: „Ist das nicht der Bär?“ Der Bär grüßt nie lange gleich, er wechselt nach seinem Muster
// (js/grussmuster.js). Die Eule erinnert, wie er zuletzt gegrüßt hat, und oben steht die Reihe der Gesichter,
// deren Wörter er sich geliehen hat. Die Eule rät etwas Lustiges, der Spieler tippt ein Gesicht, und seine
// Figur sagt die Vermutung. Dann grüßt der Bär wirklich und erklärt sein Muster.
//
// r = { b, sagt(wer, schluessel, mit, bild) }, kr die Lage der Kreuzung (szenen.js), spiel:
//   inhalt, stand, datum, jetzt()   für die Schätzung und die Wertung im Lernstand
//   zufall
// Diese Datei fasst kein DOM an.
import { SPIELER, werte as trageEin, istOffen, istGemeistert, schluessel } from '../../lernstand.js';
import { rechneEin, LANGSAM } from '../../schaetzung.js';
import { figurName } from '../../sprache.js';
import { stempel } from '../../quer/figuren.js';
import { ALLGEMEIN } from '../../skript/saetze.js';
import { grussVon } from '../../skript/gruss.js';
import { planeRaetsel, wortarten } from '../../grussmuster.js';

const S = SPIELER;

// Das Grußwort ohne Punkt, zum Einsetzen in einen Satz: „Moin moin“.
export const wort = (wer) => ALLGEMEIN[`gruss.${wer}`][0].replace(/[.!]+$/u, '');

// Wartet auf ein Gesicht. Tippt der Spieler daneben oder auf eine Figur, wartet das Spiel noch einmal.
async function hoere(b, karten) {
  for (let i = 0; i < 4; i += 1) {
    const w = await b.gesichter(karten);
    if (w == null || !(w.daneben || w.figur)) return w ?? null;
  }
  return null;
}

// Trägt die Vermutung in den Lernstand ein, wenn die Fähigkeit gerade offen oder gemeistert ist.
export function werteRaetsel(spiel, faehigkeit, richtig, zeit) {
  const { inhalt, stand } = spiel, key = schluessel(faehigkeit, null);
  if (!inhalt || !(istOffen(inhalt, stand, key) || istGemeistert(stand, key))) return false;
  const jetzt = spiel.jetzt?.() ?? Date.now();
  const s = rechneEin(inhalt, stand, { key, richtig, art: richtig ? undefined : 'h', ...zeit, jetzt });
  trageEin(inhalt, stand, { key, perspektive: 'Vo', richtig, sitzung: spiel.datum, jetzt, gewand: 'K1', art: richtig ? undefined : 'h', langsam: Boolean(richtig && s && s.w <= LANGSAM) });
  return true;
}

// Die Werte für die Sätze des Rätsels.
function werteFuer(G, plan, gruesse) {
  const [a, b2, c] = wortarten(gruesse, G);
  return {
    gast: G, er: figurName(G, 'er'), wort: wort(plan.heute), naechstes: wort(plan.danach),
    a: wort(a), b: wort(b2 ?? a), c: wort(c ?? a), B: figurName(b2 ?? a), Bdem: figurName(b2 ?? a, 'wem'),
  };
}

// Spielt das Rätsel. Am Ende hat der Gast gegrüßt, der Spieler hat zurückgegrüßt, und der Gast steht noch
// auf der Bank (morgen() holt ihn in die Reihe). Liefert { wahl, richtig, gewertet }.
export async function gruessRaetsel(r, kr, spiel) {
  const { b, sagt } = r, G = kr.gast, zufall = spiel.zufall, gruesse = spiel.stand.gruesse;
  const plan = planeRaetsel(spiel.inhalt, spiel.stand, G, zufall);
  const w = (mehr = {}) => ({ ...werteFuer(G, plan, gruesse), ...mehr });

  // Jemand sieht den Gast auf der Bank und erkennt ihn.
  const sieht = zufall() < 0.5 ? S : 'eule', anderer = sieht === S ? 'eule' : S;
  await b.schaue(sieht, G);
  await b.geste(sieht, 'stutzen');
  await sagt(sieht, 'raetsel.wer', w());
  await b.schaue(anderer, G);
  await sagt(anderer, 'raetsel.ja', w());

  // Die Eule erinnert: So hat er zuletzt gegrüßt. Oben steht die Reihe, sie liest sie vor.
  await b.schaue('eule', S);
  await sagt('eule', 'raetsel.mal', w());
  await b.zeigeReihe(plan.verlauf);
  await sagt('eule', 'raetsel.zuletzt', w());
  for (const [i, x] of plan.verlauf.entries()) {
    await b.zeigeTipp(`gruss:${i}`, 300);
    await sagt('eule', `gruss.${x}`, w());
  }
  await b.zeigeTipp(`gruss:${plan.verlauf.length}`, 450);

  // Die Eule rät zuerst, und zwar etwas Lustiges. Dann ist der Spieler dran.
  await sagt('eule', 'raetsel.eule', w());
  await b.geste(S, 'huepfen');
  await b.schaue('eule', S);
  await sagt('eule', 'raetsel.frage', w());
  const start = spiel.jetzt?.() ?? 0;
  const antwort = await hoere(b, plan.karten), wahl = plan.karten.includes(antwort) ? antwort : null;
  await b.raeumeAntworten();
  let gewertet = false;
  if (wahl != null) {
    const zeit = { ms: (spiel.jetzt?.() ?? 0) - start, antwortart: plan.karten.length === 2 ? 'daumen' : 'karten' };
    gewertet = werteRaetsel(spiel, plan.faehigkeit, wahl === plan.heute, zeit);
    await b.schaue(S, G);
    await sagt(S, 'raetsel.ich', w({ wort: wort(wahl) }), `<g transform="scale(1.3)">${stempel(wahl)}</g>`);
  } else await sagt('eule', 'raetsel.still', w());

  // Der Gast steht auf, winkt und grüßt: mit dem Wort, das heute dran ist.
  await b.schaue('eule', G);
  await b.schaue(S, G);
  await b.geste(G, 'winken');
  const gruss = grussVon(G);
  await sagt(G, gruss, w());
  await b.fuelleReihe(plan.heute);
  if (wahl === plan.heute) {
    await b.geste('eule', 'nicken');
    await sagt('eule', 'raetsel.gewusst', w());
  } else {
    await b.geste('eule', 'stutzen');
    await sagt('eule', 'raetsel.anders', w());
  }

  // Der Gast erklärt sein Muster, und woher er das geliehene Wort hat. Die Eule sagt das nächste voraus.
  await b.schaue(G, S);
  await sagt(G, `raetsel.${plan.muster}`, w());
  await sagt(G, 'raetsel.von', w());
  await b.schaue('eule', G);
  await sagt('eule', 'raetsel.naechstes', w());
  await b.geste(G, 'nicken');
  await b.raeumeReihe();

  // Jetzt grüßen Eule und Spieler zurück, wie sonst am Morgen.
  await sagt('eule', 'gast.A2', w());
  await b.schaue(S, G);
  await sagt(S, grussVon(S), w());
  return { wahl, richtig: wahl === plan.heute, gewertet, plan };
}

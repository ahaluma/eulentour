// Das Begrüßungs-Rätsel (docs/gruss-raetsel.md): Einmal am Tag, wenn irgendwo jemand ankommt, raten alle, wie
// gleich gegrüßt wird. Jedes Tier wechselt seine Grüße nach seinem Muster (js/grussmuster.js), auch die Figur
// des Spielers. Zuerst findet das Kind sein eigenes Muster heraus, danach geht es meistens um den, der kommt:
// „Ist das nicht der Bär?“
//
// Oben steht die Reihe der Gesichter, deren Wörter zuletzt kamen; die Eule liest sie vor und rät etwas
// Lustiges. Das Kind tippt ein Gesicht, die Figur des Spielers sagt die Vermutung. Dann wird wirklich gegrüßt,
// und wer gegrüßt hat, erklärt sein Muster.
//
// r = { b, sagt(wer, schluessel, mit, bild) }. spiel = { inhalt, stand, datum, jetzt(), zufall }.
// Die Sätze stehen in js/skript/raetsel-saetze.js. Diese Datei fasst kein DOM an.
import { SPIELER, werte as trageEin, istOffen, istGemeistert, schluessel } from '../lernstand.js';
import { rechneEin, LANGSAM } from '../schaetzung.js';
import { tier } from '../besetzung.js';
import { figurName } from '../sprache.js';
import { stempel } from '../quer/figuren.js';
import { ALLGEMEIN } from '../skript/saetze.js';
import { grussVon } from '../skript/gruss.js';
import { planeRaetsel, wortarten, raetselAn, merkeSelbst, knacke } from '../grussmuster.js';

const S = SPIELER;

// Das Grußwort ohne Punkt, zum Einsetzen in einen Satz: „Moin moin“.
export const wort = (wer) => ALLGEMEIN[`gruss.${wer}`][0].replace(/[.!]+$/u, '');

// Für Stationen, die als Besuch laufen (js/skript/ablauf.js): die Regie und was das Rätsel vom Besuch braucht.
export const regieVon = (k) => ({ b: k.b, sagt: (wer, s, mit, bild = '') => (wer === 'eule' ? k.b.sag(s, mit) : k.b.gastSagt(wer, s, bild, mit)) });
export const spielVon = (k) => ({ inhalt: k.inhalt, stand: k.stand, datum: k.tag?.datum, jetzt: () => k.jetzt(), zufall: k.zufall });

// Kommt hier heute das Rätsel? kommt: wer ankommt; ich: ob der Spieler hier grüßt. Liefert 'gast',
// 'selbst' oder null.
export function raetselHier(spiel, kommt, { ich = true } = {}) {
  if (!spiel?.stand?.gruesse) return null;
  return raetselAn(spiel.stand, spiel.datum, spiel.zufall, { kommt, ich: ich ? tier(S) : null });
}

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
  trageEin(inhalt, stand, { key, perspektive: 'Vo', richtig, sitzung: spiel.datum, jetzt, gewand: 'gruss', art: richtig ? undefined : 'h', langsam: Boolean(richtig && s && s.w <= LANGSAM) });
  return true;
}

// Spielt das Rätsel um wer: den, der ankommt, oder SPIELER (dann ist gegenueber der, den er grüßt).
// Am Ende hat wer gegrüßt und sein Muster erklärt; was danach kommt (zurückgrüßen, hinsetzen), macht die
// Station. Hat das Kind das Muster jetzt zum zweiten Mal vorhergesagt, ist es geknackt, und wer gegrüßt hat,
// denkt sich ein neues aus. Liefert { wahl, richtig, gewertet, plan, geknackt }.
export async function gruessRaetsel(r, { wer, gegenueber = null, spiel }) {
  const { b, sagt } = r, zufall = spiel.zufall, stand = spiel.stand, gruesse = stand.gruesse;
  const selbst = wer === S, t = tier(wer), plan = planeRaetsel(spiel.inhalt, stand, t, zufall);
  const [a, b2, c] = wortarten(gruesse, t);
  const w = (mehr = {}) => ({
    gast: wer, er: figurName(wer, 'er'), wort: wort(plan.heute), naechstes: wort(plan.danach),
    a: wort(a), b: wort(b2 ?? a), c: wort(c ?? a), B: figurName(b2 ?? a), Bdem: figurName(b2 ?? a, 'wem'), ...mehr,
  });
  const du = (s) => (selbst ? `${s}Du` : s);

  if (selbst) {
    // Wer ankommt, fragt den Spieler: Und wie grüßt du mich heute?
    await b.schaue(gegenueber, S);
    await sagt(gegenueber, 'raetsel.duAuch', w());
    await b.geste(S, 'stutzen');
  } else {
    // Jemand sieht ihn kommen und erkennt ihn.
    const sieht = zufall() < 0.5 ? S : 'eule', anderer = sieht === S ? 'eule' : S;
    await b.schaue(sieht, wer);
    await b.geste(sieht, 'stutzen');
    await sagt(sieht, 'raetsel.wer', w());
    await b.schaue(anderer, wer);
    await sagt(anderer, 'raetsel.ja', w());
  }

  // Die Eule erinnert, wie zuletzt gegrüßt wurde. Oben steht die Reihe, sie liest sie vor.
  await b.schaue('eule', S);
  await sagt('eule', selbst ? 'raetsel.duMal' : 'raetsel.mal', w());
  await b.zeigeReihe(plan.verlauf);
  await sagt('eule', selbst ? 'raetsel.duZuletzt' : 'raetsel.zuletzt', w());
  for (const [i, x] of plan.verlauf.entries()) {
    await b.zeigeTipp(`gruss:${i}`, 300);
    await sagt('eule', `gruss.${x}`, w());
  }
  await b.zeigeTipp(`gruss:${plan.verlauf.length}`, 450);

  // Die Eule rät zuerst, und zwar etwas Lustiges. Dann ist der Spieler dran.
  await sagt('eule', selbst ? 'raetsel.euleDu' : 'raetsel.eule', w());
  await b.geste(S, 'huepfen');
  await b.schaue('eule', S);
  await sagt('eule', selbst ? 'raetsel.frageDu' : 'raetsel.frage', w());
  const start = spiel.jetzt?.() ?? 0;
  const antwort = await hoere(b, plan.karten), wahl = plan.karten.includes(antwort) ? antwort : null;
  await b.raeumeAntworten();
  const richtig = wahl === plan.heute;
  let gewertet = false;
  if (wahl != null) {
    const zeit = { ms: (spiel.jetzt?.() ?? 0) - start, antwortart: plan.karten.length === 2 ? 'daumen' : 'karten' };
    gewertet = werteRaetsel(spiel, plan.faehigkeit, richtig, zeit);
    if (selbst && richtig) merkeSelbst(stand);
    await b.schaue(S, selbst ? gegenueber : wer);
    await sagt(S, selbst ? 'raetsel.ichDu' : 'raetsel.ich', w({ wort: wort(wahl) }), `<g transform="scale(1.3)">${stempel(wahl)}</g>`);
  } else await sagt('eule', 'raetsel.still', w());

  // Jetzt wird wirklich gegrüßt: mit dem Wort, das heute dran ist.
  const ziel = selbst ? gegenueber : S;
  await b.schaue('eule', wer);
  await b.schaue(wer, ziel);
  await b.geste(wer, 'winken');
  await sagt(wer, grussVon(wer), w());
  await b.fuelleReihe(plan.heute);
  if (richtig) {
    await b.geste('eule', 'nicken');
    await sagt('eule', 'raetsel.gewusst', w());
  } else if (selbst && wahl != null) {
    await b.geste(S, 'stutzen');
    await sagt(S, 'raetsel.rausgerutscht', w());
  } else {
    await b.geste('eule', 'stutzen');
    await sagt('eule', du('raetsel.anders'), w());
  }

  // Wer gegrüßt hat, erklärt sein Muster und woher das geliehene Wort kommt. Die Eule sagt das nächste voraus.
  await b.schaue(wer, selbst ? gegenueber : S);
  await sagt(wer, `raetsel.${plan.muster}`, w());
  await sagt(wer, 'raetsel.von', w());
  await b.schaue('eule', wer);
  // Ist das Muster jetzt geknackt, denkt sich wer ein neues aus. Sonst sagt die Eule das nächste Wort voraus.
  const geknackt = richtig && knacke(stand, t, zufall);
  if (geknackt) {
    await b.geste(wer, 'stutzen');
    await sagt(wer, 'raetsel.geknackt', w());
    await b.geste(wer, 'huepfen');
    await sagt(wer, 'raetsel.neues', w());
    await b.schaue('eule', S);
    await sagt('eule', 'raetsel.wiederRaten', w());
  } else {
    await sagt('eule', du('raetsel.naechstes'), w());
    await b.geste(wer, 'nicken');
  }
  await b.raeumeReihe();
  return { wahl, richtig, gewertet, plan, geknackt };
}

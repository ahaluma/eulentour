// K1 „Wer kommt mit?“ (docs/stationen.md): der Morgen an der Kreuzung. Eule und Spieler kommen an, der Gast
// des Tages wartet auf der Bank. Dann kommt jemand vorbei, fragt nach dem Weg und geht wieder. Dabei wird
// gezählt, wer da ist, und gezeigt, wo links und rechts ist.
//
// Anlass: Der Ausflug beginnt. Anfangszustand: die leere Kreuzung, der Gast sitzt auf der Bank, Eule und
// Spieler warten links außerhalb des Bildes. Endzustand: Eule, Spieler und der Gast stehen in der Reihe vor
// dem Wegweiser; wer vorbeikam, ist wieder gegangen.
import { SPIELER } from '../../lernstand.js';
import { andere } from '../../besetzung.js';
import { hoere, werteAntwort } from '../picknick/teile/fragen.js';
import { wertung, dreiKarten } from '../picknick/gespraech.js';
import { SCHILDER } from '../../quer/kulissen/kreuzung.js';
import saetze from './saetze.js';
import { grussVon, gruessen } from '../../skript/gruss.js';
import { spielVon, raetselHier, gruessRaetsel } from '../raetsel.js';
import { sagtGrundNachIrrtum } from '../../gruendlich.js';
import { gastFragtWarum, neueLage, baue, kommtAn, morgen, zaehleUns, stelltSichDazu, alleSchauen, schautAuf, waehleFassung, gedaechtnis, werte, Z } from './szenen.js';

export const SKRIPT = { id: 'K1', ersetzt: [], lagen: {}, saetze: {} };
const S = SPIELER;
// Wohin jemand unterwegs sein kann, der vorbeikommt. Zur Wiese nicht: Dorthin könnte er einfach mitgehen.
export const ZIELE = { zuhause: ['nach Hause', 'Nach Hause'], teich: ['zum Teich', 'Zum Teich'], spielplatz: ['zum Spielplatz', 'Zum Spielplatz'] };
const aus = (liste, zufall) => liste[Math.min(liste.length - 1, Math.floor(zufall() * liste.length))];

// r für die Szenen: die Bühne des Besuchs, und sagt mit Schlüsseln aus saetze.js.
const regie = (k) => ({ b: k.b, sagt: (wer, schluessel, mit, bild = '') => (wer === 'eule' ? k.b.sag(schluessel, mit) : k.b.gastSagt(wer, schluessel, bild, mit)) });

// Gehört der Schritt heute dem Spieler? Sonst macht ihn die Eule selbst.
const fragtSpieler = (lage, id) => lage.kr.fragen.has(id);

// Eine Frage mit Namen an den Spieler. Passt die Antwort, bestätigt jemand, was man sieht. Passt sie nicht
// oder bleibt sie aus, zeigt es die fragende Figur. Niemand urteilt.
async function frage(k, kr, { fragt, satz, mit, antwort, zaehlt, passt, zeige }) {
  const r = regie(k), { b } = k;
  await b.schaue(fragt, S);
  await r.sagt(fragt, satz, werte(kr, mit));
  await alleSchauen(r, kr, S, fragt);
  const wahl = await hoere(k, antwort);
  await b.raeumeAntworten();
  if (wahl != null) {
    const richtig = wahl === antwort.richtig;
    werteAntwort(k, zaehlt, richtig);
    await (richtig ? passt(wahl) : zeige(wahl));
  } else await zeige(null);
  await schautAuf(r, kr);
}

// „Wie viele sind wir?“ mit Zahlenkarten. Die Figuren lassen sich beim Zählen antippen.
function frageWieViele(k, kr, { fragt, satz, schritt, moeglich, danach = 'zaehlen.sind' }) {
  const r = regie(k), n = kr.da.length;
  return frage(k, kr, {
    fragt, satz, zaehlt: wertung(k, schritt, moeglich, n),
    // Die Figur des Spielers sagt „Vier sind wir.“, wer gefragt hat, nickt.
    antwort: { art: 'karten', karten: dreiKarten(n, k.zufall, { max: 6 }), richtig: n, zaehlen: [...kr.da], sagt: [danach, 'antwort.zahl'] },
    passt: () => k.b.geste(fragt, 'nicken'),
    zeige: async () => {
      await r.sagt(fragt, 'zaehlen.ich', werte(kr));
      await zaehleUns(r, kr, fragt);
      await r.sagt(fragt, 'zaehlen.sind', werte(kr, { Z: Z(n) }));
    },
  });
}

// ---------- Die Teile

async function ankommen(k, lage) {
  const r = regie(k), kr = lage.kr;
  await kommtAn(r, kr);
  await morgen(r, kr, gedaechtnis(k.stand), k.zufall, spielVon(k));
}

// K1.zaehlen: Der Gast fragt, wie viele sie heute sind.
async function zaehlen(k, lage) {
  const r = regie(k), kr = lage.kr, G = kr.gast, n = kr.da.length;
  if (!G) return;
  if (fragtSpieler(lage, 'K1.zaehlen')) return frageWieViele(k, kr, { fragt: G, satz: 'zaehlen.frage', schritt: 'K1.zaehlen', moeglich: [['Z6', 'Er']] });
  await k.b.schaue(G, 'eule');
  await r.sagt(G, 'zaehlen.heute', werte(kr, { n }));
  await k.b.geste('eule', 'nicken');
}

// K1.kommt und K1.verzaehlt: Jemand kommt vorbei. Jetzt ist einer mehr da.
async function kommt(k, lage) {
  const r = regie(k), { b } = k, kr = lage.kr, P = lage.vorbei;
  const f = waehleFassung(gedaechtnis(k.stand), 'kommt', k.zufall);
  kr.p = P;
  // Alle sehen ihn kommen, dann stellt er sich dazu und grüßt.
  await alleSchauen(r, kr, P);
  await r.sagt(f === 'A' ? 'eule' : S, `kommt.${f}1`, werte(kr));
  await stelltSichDazu(r, kr, P);
  await b.geste(P, 'winken');
  // Er grüßt, und alle grüßen zurück, jeder mit seinem Wort. Ist heute das Begrüßungs-Rätsel dran, wird
  // vorher geraten: wie er grüßt oder wie der Spieler ihn gleich grüßt.
  const spiel = spielVon(k), um = raetselHier(spiel, P);
  if (um === 'gast') await gruessRaetsel(r, { wer: P, spiel });
  else await r.sagt(P, grussVon(P), werte(kr));
  if (f === 'A') await r.sagt(P, 'kommt.A2', werte(kr));
  await b.geste('eule', 'nicken');
  await r.sagt('eule', f === 'B' ? 'kommt.B3' : grussVon('eule'), werte(kr));
  for (const w of kr.da.filter((x) => x !== 'eule' && x !== P)) {
    if (w === S && um === 'selbst') await gruessRaetsel(r, { wer: S, gegenueber: P, spiel });
    else await r.sagt(w, grussVon(w), werte(kr));
  }
  await schautAuf(r, kr);
  const n = kr.da.length;
  if (fragtSpieler(lage, 'K1.kommt')) return frageWieViele(k, kr, { fragt: 'eule', satz: 'kommt.frage', schritt: 'K1.kommt', moeglich: [['Z9', 'Er'], ['Z16', 'An']] });
  if (!fragtSpieler(lage, 'K1.verzaehlt')) {
    await b.schaue('eule', P);
    await r.sagt('eule', 'kommt.jetzt', werte(kr, { n }));
    return b.geste(P, 'nicken');
  }
  // Die Eule zählt selbst und vergisst dabei vielleicht sich selbst.
  const irrt = lage.eulirrt, gesagt = irrt ? n - 1 : n;
  await r.sagt('eule', 'zaehlen.ich', werte(kr));
  await zaehleUns(r, kr, 'eule', irrt ? 'eule' : null);
  // Meint der Spieler, ihre Zahl stimme nicht, glaubt die Eule weder ihm noch sich: Sie prüft und zählt noch einmal.
  const nochmal = async () => {
    await r.sagt('eule', 'pruef.an', werte(kr));
    await gastFragtWarum(r, kr, k.stand);
    await r.sagt('eule', 'verzaehlt.noch', werte(kr));
    await zaehleUns(r, kr, 'eule');
    await r.sagt('eule', 'zaehlen.sind', werte(kr, { Z: Z(n) }));
    await r.sagt('eule', 'pruef.stimmt', werte(kr));
  };
  const merktEs = async (wer) => {
    if (wer) { await b.schaue(wer, 'eule'); await r.sagt(wer, 'verzaehlt.vergessen', werte(kr)); }
    await b.geste('eule', 'stutzen');
    await r.sagt('eule', 'verzaehlt.mich', werte(kr));
    await b.zeigeTipp('eule', 350);
    await r.sagt('eule', 'zaehlen.sind', werte(kr, { Z: Z(n) }));
    // Selten sagt sie dazu, warum sie lieber zweimal zählt (js/gruendlich.js).
    if (sagtGrundNachIrrtum(k.stand)) await r.sagt('eule', 'verzaehlt.darum', werte(kr));
  };
  await r.sagt('eule', 'verzaehlt.wir', werte(kr, { n: gesagt }));
  return frage(k, kr, {
    fragt: 'eule', satz: 'verzaehlt.frage', zaehlt: wertung(k, 'K1.verzaehlt', [['Z3', 'Pr'], ['Z4', 'Pr']], n), antwort: { art: 'daumen', richtig: !irrt },
    // Stimmt die Zahl und der Spieler sagt Ja, nickt der Neue. Hat sie sich vergessen und er sagt Nein, merkt sie es.
    passt: () => (irrt ? merktEs(null) : b.geste(P, 'nicken')),
    zeige: () => (irrt ? merktEs(P) : nochmal()),
  });
}

// K1.richtung: Wer vorbeikam, sucht seinen Weg. Die Eule liest das Schild, der Spieler zeigt die Seite.
async function weg(k, lage) {
  const r = regie(k), { b } = k, kr = lage.kr, P = kr.p, ziel = lage.ziel, seite = SCHILDER[ziel].zeigt;
  const w = werte(kr, { zum: ZIELE[ziel][0], Zum: ZIELE[ziel][1], seite });
  await b.schaue(P, 'eule');
  await r.sagt(P, 'weg.suche', w);
  await b.schaue('eule', `schild:${ziel}`);
  await r.sagt('eule', 'weg.schild', w);
  await b.fliegeZu('eule', 'an:wegweiser');
  // Alle drehen sich zum Wegweiser und schauen wie der Spieler auf die Schilder: Ihr Links ist jetzt sein Links.
  for (const wer of kr.da) await b.dreheUm(wer);
  await b.leuchte(`schild:${ziel}`);
  await alleSchauen(r, kr, `schild:${ziel}`, 'eule');
  await r.sagt('eule', 'weg.zeigt', w);
  const zeigt = async () => {
    await b.leuchte(`weg:${seite}`);
    await b.schaue('eule', `weg:${seite}`);
    await r.sagt('eule', 'weg.dort', w);
  };
  const dankt = async () => {
    await b.geste(P, 'nicken');
    await r.sagt(P, 'weg.danke', w);
  };
  if (fragtSpieler(lage, 'K1.richtung')) {
    await frage(k, kr, {
      fragt: P, satz: 'weg.frage', mit: w, zaehlt: wertung(k, 'K1.richtung', [['R3', 'An']], 1),
      antwort: { art: 'tippen', ziele: ['weg:links', 'weg:rechts'], richtig: `weg:${seite}`, sagt: (x) => [x === 'weg:links' ? 'weg.ichLinks' : 'weg.ichRechts'] },
      passt: async () => { await b.leuchte(`weg:${seite}`); await dankt(); },
      zeige: async () => { await zeigt(); await dankt(); },
    });
  } else {
    await zeigt();
    await dankt();
  }
  for (const wer of kr.da) await b.dreheUm(wer, false);
  await b.fliegeZu('eule', 'reihe:0');
}

// K1.geht: Er geht weiter. Jetzt ist einer weniger da.
// Vorhersagen (Z17·Vo): Bevor er geht, fragt die Eule, wie viele sie dann sind. Danach sagt sie, dass einer
// kam und einer ging und es wieder so viele sind wie vorher (Umkehrung, docs/stationen.md).
async function geht(k, lage) {
  const r = regie(k), { b } = k, kr = lage.kr, P = kr.p, seite = SCHILDER[lage.ziel].zeigt;
  const vorher = fragtSpieler(lage, 'K1.geht') && lage.gehtWie === 'Vo';
  await b.geste(P, 'winken');
  // Er geht dorthin, wohin er den Weg gesucht hat (nicht immer nach Hause).
  await r.sagt(P, 'geht.1', werte(kr, { zum: ZIELE[lage.ziel][0] }));
  if (vorher) {
    const n = kr.da.length - 1;
    await b.schaue('eule', P);
    await r.sagt('eule', 'geht.gleich', werte(kr));
    await frage(k, kr, {
      fragt: 'eule', satz: 'geht.dann', zaehlt: wertung(k, 'K1.geht', [['Z17', 'Vo']], n),
      antwort: { art: 'karten', karten: dreiKarten(n, k.zufall, { max: 6 }), richtig: n },
      passt: () => b.geste('eule', 'nicken'), zeige: () => r.sagt('eule', 'geht.sehen', werte(kr)),
    });
  }
  await r.sagt(P, grussVon(P, 'tschuess'), werte(kr));
  await b.geste('eule', 'winken');
  await r.sagt('eule', 'geht.2', werte(kr));
  await gruessen((w, s) => r.sagt(w, s, werte(kr)), kr.da.filter((w) => w !== 'eule' && w !== P), 'tschuess');
  await alleSchauen(r, kr, `weg:${seite}`, P);
  await b.geheZu(P, seite);
  kr.da = kr.da.filter((x) => x !== P);
  await schautAuf(r, kr);
  const n = kr.da.length, w = werte(kr, { n });
  kr.p = null;
  if (vorher) {
    // Die Eule zählt nach, dann die Umkehrung in Worten: einer kam, einer ging.
    await b.schaue('eule', S);
    await r.sagt('eule', 'zaehlen.ich', w);
    await zaehleUns(r, kr, 'eule');
    await r.sagt('eule', 'geht.kamGing', w);
    await r.sagt('eule', 'geht.wieVorher', w);
    return b.geste(S, 'nicken');
  }
  if (fragtSpieler(lage, 'K1.geht')) return frageWieViele(k, kr, { fragt: 'eule', satz: 'geht.frage', schritt: 'K1.geht', moeglich: [['Z17', 'An']], danach: 'geht.noch' });
  await b.schaue('eule', S);
  await r.sagt('eule', 'geht.noch', w);
  return b.geste(S, 'nicken');
}

const teil = (id, gespraech) => ({ id, zeilen: [{ nr: 1, gespraech }] });

export default {
  platz: 'kreuzung',
  saetze,

  // lauf.kr ist die Lage der Kreuzung, die der Tag weiterführt (js/stationen/kreuzung/wegweiser.js).
  anfang(lage, besuch) {
    const gast = lage.gaeste[0] ?? null, zufall = besuch.zufall;
    lage.kr = Object.assign(lage.lauf?.kr ?? neueLage(), { gast });
    const kind = besuch.rollen.schritte.filter((s) => s.wer === 'kind').map((s) => s.id);
    // Wenigstens eine Frage geht an den Spieler. Zählt er, wenn jemand kommt, zählt die Eule nicht auch noch.
    lage.kr.fragen = new Set(kind.length ? kind : ['K1.kommt']);
    lage.vorbei = aus(andere().filter((f) => f !== gast), zufall); // jedes Tier außer dem Spieler und dem Gast
    lage.ziel = aus(Object.keys(ZIELE), zufall);
    lage.gehtWie = besuch.rollen.schritte.find((s) => s.id === 'K1.geht')?.perspektive ?? 'An';
    lage.eulirrt = besuch.rollen.schritte.find((s) => s.id === 'K1.verzaehlt')?.fehlerDerEule ?? zufall() < 0.5;
  },

  async aufbau(b, lage) {
    await baue(b, lage.kr, lage.lauf?.grau ?? [], { morgen: true });
    await b.setzeFigur(lage.vorbei, 1, { draussen: 'rechts' });
  },

  teile: [teil('ankommen', ankommen), teil('zaehlen', zaehlen), teil('kommt', kommt), teil('weg', weg), teil('geht', geht)],

  ende(lage) {
    const kr = lage.kr, soll = ['eule', S, ...(kr.gast ? [kr.gast] : [])];
    if (kr.da.join() !== soll.join()) throw new Error(`Am Ende stehen an der Kreuzung: ${kr.da.join(', ')}`);
  },
};

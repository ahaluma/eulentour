// Wechselnde Grüße (docs/spielwelt.md): Jedes Tier grüßt und verabschiedet sich nicht immer gleich. Es
// leiht sich die Wörter anderer Tiere aus und wechselt nach einem eigenen Muster, das beim ersten Spiel fest
// verteilt wird und dann bleibt: der Bär etwa „Servus, Servus, Moin moin“ (AAB, das Moin moin vom Frosch).
// Am Anfang grüßt jedes Tier mit seinem eigenen Wort. Erst wenn man es oft genug gehört hat, fällt jemandem
// etwas auf (Ahnung), dann vermuten alle ein Muster (Verdacht), und erst danach kommt das Begrüßungs-Rätsel:
// Wie grüßt er heute?
// Rein: kein DOM. Der Stand liegt in stand.gruesse und bleibt auf dem Gerät.
import { WAHL } from './besetzung.js';
import { alterVon } from './lernstand.js';
import { hatSchaetzung, erwartung, erwartungFuer, START_ABSTAND } from './schaetzung.js';

// Die Muster. A ist das eigene Wort des Tiers, B und C sind geliehene Wörter. faehigkeit: welche Fähigkeit
// das Rätsel übt, wenn man den nächsten Gruß vorhersagt (Perspektive Vo).
export const MUSTER = {
  AB: { folge: 'AB', faehigkeit: 'M3' },   // AB-Muster fortsetzen
  AAB: { folge: 'AAB', faehigkeit: 'M5' }, // Längere Muster
  ABB: { folge: 'ABB', faehigkeit: 'M5' },
  ABC: { folge: 'ABC', faehigkeit: 'M5' },
};
// Wie die Muster auf die neunzehn Figuren zur Wahl verteilt werden: Für Kinder unter 4 gibt es mehr AB-Muster.
// Die ersten zehn galten schon, als es nur Tiere und ein Smiley gab; die übrigen neun kamen mit den Smileys dazu.
export const VERTEILUNG = {
  klein: ['AB', 'AB', 'AB', 'AB', 'AB', 'AB', 'AB', 'AAB', 'ABB', 'ABC', 'AB', 'AB', 'AB', 'AB', 'AB', 'AB', 'AB', 'AAB', 'ABB'],
  sonst: ['AB', 'AB', 'AB', 'AAB', 'AAB', 'ABB', 'ABB', 'ABC', 'ABC', 'AAB', 'AB', 'AB', 'AB', 'AAB', 'AAB', 'ABB', 'ABB', 'ABC', 'ABC'],
};
export const ARTEN = ['gruss', 'tschuess'];
// So viele ganze Runden seines Musters muss man ein Tier grüßen gehört haben, bevor jemand ein Muster vermutet
// und bevor geraten wird. Gezählt wird ab dem ersten Spiel: Vorher hat niemand gegrüßt.
export const VORHER_RUNDEN = 2;

const aus = (liste, zufall) => liste[Math.min(liste.length - 1, Math.floor(zufall() * liste.length))];
const mische = (liste, zufall) => {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const k = Math.floor(zufall() * (i + 1));
    [a[i], a[k]] = [a[k], a[i]];
  }
  return a;
};

// Verteilt die Muster, wenn es noch keine gibt. Gibt stand.gruesse zurück. Wer schon ein Muster hat, behält es:
// Kommt eine neue Figur dazu (etwa die neuen Smileys), bekommt nur sie eines, und die anderen grüßen weiter wie gewohnt.
//   tiere  { baer: { muster: 'AAB', mit: ['frosch'], n: { gruss: 7, tschuess: 6 } }, … }
//   mit    wessen Wörter das Tier leiht (B, dann C), nie das eigene und nie zweimal dasselbe
//   n      wie oft es schon gegrüßt oder sich verabschiedet hat; daraus folgt, was als Nächstes kommt
export function verteileGruesse(stand, zufall = Math.random) {
  const alt = stand.gruesse?.tiere ?? {}, fehlt = WAHL.filter((t) => !MUSTER[alt[t]?.muster]);
  if (stand.gruesse?.tiere && !fehlt.length) return stand.gruesse;
  const alter = stand.profil?.alter;
  const muster = mische(VERTEILUNG[typeof alter === 'number' && alter < 4 ? 'klein' : 'sonst'], zufall);
  const tiere = {};
  for (const [i, t] of WAHL.entries()) {
    if (!fehlt.includes(t)) { tiere[t] = alt[t]; continue; }
    const m = muster[i], mit = [];
    const brauche = new Set(MUSTER[m].folge).size - 1;
    while (mit.length < brauche) mit.push(aus(WAHL.filter((x) => x !== t && !mit.includes(x)), zufall));
    // Jedes Tier fängt mit seinem eigenen Wort an; geliehene Wörter kommen erst im Lauf des Spiels.
    tiere[t] = { muster: m, mit, n: { gruss: 0, tschuess: 0 } };
  }
  stand.gruesse = { tiere };
  return stand.gruesse;
}

// Wessen Wort das Tier beim i-ten Mal sagt. Die Eule und unbekannte Figuren sagen immer ihr eigenes.
export function wortVon(gruesse, tier, i) {
  const e = gruesse?.tiere?.[tier];
  if (!e) return tier;
  const folge = MUSTER[e.muster].folge, b = folge[((i % folge.length) + folge.length) % folge.length];
  return b === 'A' ? tier : e.mit[b.charCodeAt(0) - 66];
}

// Was das Tier als Nächstes sagt, ohne weiterzuzählen.
export const naechstesWort = (gruesse, tier, art = 'gruss') => wortVon(gruesse, tier, gruesse?.tiere?.[tier]?.n?.[art] ?? 0);

// Das Tier grüßt (oder verabschiedet sich): Liefert, wessen Wort es sagt, und zählt weiter.
export function sprich(gruesse, tier, art = 'gruss') {
  const e = gruesse?.tiere?.[tier];
  if (!e) return tier;
  const wer = naechstesWort(gruesse, tier, art);
  e.n[art] = (e.n[art] ?? 0) + 1;
  return wer;
}

// Die letzten k Wörter des Tiers, das älteste zuerst.
export function zuletzt(gruesse, tier, k, art = 'gruss') {
  const n = gruesse?.tiere?.[tier]?.n?.[art] ?? 0;
  return Array.from({ length: k }, (_, j) => wortVon(gruesse, tier, n - k + j));
}

// Die Wörter des Musters in seiner Reihenfolge: a, b, c (nur so viele, wie das Muster hat).
export function wortarten(gruesse, tier) {
  const e = gruesse.tiere[tier];
  return [tier, ...e.mit];
}

// ---------- Das Rätsel

// Wie sicher das Kind dieses Muster vorhersagt: aus der Schätzung des Bereichs Muster (js/schaetzung.js),
// ohne Schätzung aus dem Alter.
export function erwartungRaetsel(inhalt, stand, faehigkeit) {
  if (hatSchaetzung(stand)) return erwartungFuer(inhalt, stand, faehigkeit);
  const alter = typeof stand.profil?.alter === 'number' ? stand.profil.alter : 4;
  return erwartung(alter - START_ABSTAND, alterVon(inhalt, faehigkeit));
}

// Plant das Rätsel für ein Tier. Liefert:
//   verlauf   die letzten Wörter (zwei ganze Runden des Musters), das älteste zuerst
//   heute     wessen Wort es heute sagt
//   danach    wessen Wort es beim nächsten Mal sagt
//   karten    zwei (leicht) oder drei Gesichter zur Wahl, in zufälliger Reihenfolge; heute ist immer dabei
//   muster, faehigkeit, leicht
// Leicht ist es, wenn das Kind das Muster wohl seltener als jedes zweite Mal trifft: Dann stehen nur zwei
// Gesichter zur Wahl, beide aus dem Muster. Sonst drei, und bei AB ist eines dabei, das das Tier nie sagt.
export function planeRaetsel(inhalt, stand, tier, zufall = Math.random) {
  const g = stand.gruesse, e = g.tiere[tier], { folge, faehigkeit } = MUSTER[e.muster];
  const p = erwartungRaetsel(inhalt, stand, faehigkeit), leicht = p < 0.5;
  const verlauf = zuletzt(g, tier, VORHER_RUNDEN * folge.length);
  const heute = naechstesWort(g, tier), danach = wortVon(g, tier, e.n.gruss + 1);
  const imMuster = wortarten(g, tier), andere = imMuster.filter((w) => w !== heute);
  let karten;
  if (leicht) karten = [heute, aus(andere, zufall)];
  else {
    const fremd = WAHL.filter((w) => !imMuster.includes(w));
    karten = [heute, ...andere, ...(andere.length < 2 ? [aus(fremd, zufall)] : [])].slice(0, 3);
  }
  return { verlauf, heute, danach, karten: mische(karten, zufall), muster: e.muster, faehigkeit, leicht, p };
}

// ---------- Wann und um wen

// So oft muss das Kind sein eigenes Muster vorhersagen, bevor es um die anderen geht.
export const SELBST_GELOEST = 2;
// Die Chance an jeder Ankunft, solange heute noch nichts kam. Spätestens an der dritten kommt es.
export const CHANCE = 0.4, SPAETESTENS = 3;
// Bevor geraten wird, muss es so oft aufgefallen sein: erst ein geliehenes Wort (Ahnung), dann ein Muster (Verdacht).
// Beides kommt wie das Rätsel höchstens einmal am Tag; so vergehen einige Spieltage bis zum ersten Rätsel.
export const AHNUNG_MAL = 2, VERDACHT_MAL = 2;

// Ist das Muster dieses Tiers zwei ganze Runden lang zu hören gewesen?
export const genugGehoert = (gruesse, tier) => {
  const e = gruesse?.tiere?.[tier];
  return Boolean(e) && (e.n?.gruss ?? 0) >= VORHER_RUNDEN * MUSTER[e.muster].folge.length;
};

// Was kommt bei diesem Tier heute dran? 'ahnung', solange noch nicht genug aufgefallen ist und es gleich ein
// geliehenes Wort sagt; 'verdacht', wenn sein Muster zweimal ganz zu hören war; danach 'raetsel'. Sonst null.
export function stufeFuer(gruesse, tier) {
  const r = gruesse.raetsel ?? {}, e = gruesse.tiere?.[tier];
  if (!e) return null;
  if ((r.ahnung ?? 0) < AHNUNG_MAL) return e.n.gruss >= 1 && naechstesWort(gruesse, tier) !== tier ? 'ahnung' : null;
  if (!genugGehoert(gruesse, tier)) return null;
  return (r.verdacht ?? 0) < VERDACHT_MAL ? 'verdacht' : 'raetsel';
}

// Ist an dieser Ankunft heute etwas dran (Ahnung, Verdacht oder Rätsel), und um wen geht es? Einmal am Tag, an
// irgendeiner Station, an der jemand ankommt. Zuerst geht es um die Figur des Spielers, bis das Kind ihr Muster
// zweimal vorhergesagt hat; danach meistens um den, der ankommt, und jedes vierte Mal noch einmal um den Spieler.
//   kommt   wer gerade ankommt (oder null)
//   ich     das Tier des Spielers, wenn er hier grüßt (sonst null)
// Liefert 'gast', 'selbst' oder null; was genau dran ist, steht danach in stand.gruesse.raetsel.heute.
// Gibt es hier niemanden, um den es gehen kann, oder ist für ihn noch nichts dran, zählt die Ankunft nicht.
export function raetselAn(stand, datum, zufall, { kommt = null, ich = null } = {}) {
  const g = stand?.gruesse;
  if (!g?.tiere || !kommt || !datum) return null;
  const r = (g.raetsel ??= { tag: null, chancen: { tag: null, n: 0 }, selbst: 0, ahnung: 0, verdacht: 0 });
  // Ein Stand von früher: Wer schon geraten hat, rät weiter wie gewohnt.
  if (r.ahnung == null) {
    const frueher = r.tag != null || (r.selbst ?? 0) > 0;
    r.ahnung = frueher ? AHNUNG_MAL : 0;
    r.verdacht = frueher ? VERDACHT_MAL : 0;
  }
  if (r.tag === datum) return null;
  const gast = Boolean(g.tiere[kommt]), selbst = Boolean(ich && g.tiere[ich]);
  const um = (r.selbst ?? 0) < SELBST_GELOEST ? (selbst ? 'selbst' : null) : gast && (!selbst || zufall() >= 0.25) ? 'gast' : selbst ? 'selbst' : null;
  if (!um) return null;
  const stufe = stufeFuer(g, um === 'selbst' ? ich : kommt);
  if (!stufe) return null;
  if (r.chancen.tag !== datum) r.chancen = { tag: datum, n: 0 };
  r.chancen.n += 1;
  if (r.chancen.n < SPAETESTENS && zufall() >= CHANCE) return null;
  r.tag = datum;
  r.heute = stufe;
  return um;
}

// Was heute dran ist: 'ahnung', 'verdacht' oder 'raetsel' (auch, wenn es nicht über raetselAn kam).
export const stufeHeute = (stand, datum) => {
  const r = stand?.gruesse?.raetsel;
  return r?.tag === datum && r.heute ? r.heute : 'raetsel';
};

// Ahnung oder Verdacht ist heute gespielt worden.
export function merkeAufgefallen(stand, stufe) {
  const r = stand.gruesse.raetsel;
  r[stufe] = (r[stufe] ?? 0) + 1;
}

// Das Kind hat sein eigenes Muster vorhergesagt.
export function merkeSelbst(stand) {
  stand.gruesse.raetsel.selbst = (stand.gruesse.raetsel.selbst ?? 0) + 1;
}

// ---------- Geknackt: ein neues Muster

// So oft muss das Kind das Muster eines Tiers vorhersagen, dann ist sein Geheimnis geknackt, und das Tier
// denkt sich ein neues aus. So wechseln die Muster mit der Zeit, auch das der Figur des Spielers.
export const GEKNACKT_NEU = 2;

// Ein neues Muster für das Tier: ein anderes als bisher, mit anderen geliehenen Wörtern. Es fängt von vorn an;
// geraten wird erst wieder, wenn man es zwei Runden lang gehört hat. Abschied wie Gruß.
export function neuesMuster(stand, tier, zufall) {
  const e = stand.gruesse.tiere[tier], namen = Object.keys(MUSTER).filter((m) => m !== e.muster);
  const m = aus(namen, zufall), mit = [];
  while (mit.length < new Set(MUSTER[m].folge).size - 1) mit.push(aus(WAHL.filter((x) => x !== tier && !mit.includes(x)), zufall));
  stand.gruesse.tiere[tier] = { muster: m, mit, n: { gruss: 0, tschuess: 0 }, geknackt: 0, frueher: [...(e.frueher ?? []), e.muster] };
  return stand.gruesse.tiere[tier];
}

// Das Kind hat das Muster des Tiers vorhergesagt. Liefert true, wenn es damit geknackt ist und das Tier ab jetzt
// ein neues hat.
export function knacke(stand, tier, zufall) {
  const e = stand.gruesse.tiere[tier];
  e.geknackt = (e.geknackt ?? 0) + 1;
  if (e.geknackt < GEKNACKT_NEU) return false;
  neuesMuster(stand, tier, zufall);
  return true;
}

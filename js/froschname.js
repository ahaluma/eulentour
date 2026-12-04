// Wie heißt das Froschbaby am Teich (S3)? Die Frösche sehen alle gleich aus, und die Eule nennt den Kleinen
// bei jedem Besuch beim Namen, als wüsste sie es genau. Sie sagt nie, dass sie sich die Namen ausdenkt. Dabei
// wechselt sie nach einem Muster zwischen zwei oder drei Namen aus sieben, etwa „Pip, Lilo, Pip, Lilo“ (AB)
// oder „Fips, Fips, Mo“ (AAB). Das Baby kann nichts dazu sagen: Es quakt nur.
// Das Muster kommt langsam ans Licht, über die Phasen (phaseVon):
//   sicher    die ersten Besuche: Die Eule nennt den Namen, niemand fragt nach.
//   zweifel   Die anderen zweifeln, ob die Eule den Namen wirklich kennt („Letztes Mal hieß er Pip.“).
//   ahnung    Ein Name kommt wieder: „So hieß er doch schon einmal.“
//   verdacht  Die Reihe der Namen ist zweimal ganz gehört; jemand sagt, dass sie sich nach einem Muster wiederholen.
//   raten     Erst danach wird gefragt: „Heißt er heute Lilo?“ Zweimal vorhergesagt, und das Muster ist
//             geknackt; die Eule nennt ihn ab dann anders. Bei jedem neuen Muster reicht ein Verdacht.
// Rein: kein DOM. Der Stand liegt in stand.welt.froschname und bleibt auf dem Gerät.

export const NAMEN = ['Pip', 'Lilo', 'Fips', 'Quaki', 'Mo', 'Kiki', 'Bobo'];
// Die Muster. A, B und C sind Namen. faehigkeit: Wer den nächsten Namen beurteilt, übt diese Fähigkeit (Pr).
export const MUSTER = {
  AB: { folge: 'AB', faehigkeit: 'M3' },
  AAB: { folge: 'AAB', faehigkeit: 'M5' },
  ABB: { folge: 'ABB', faehigkeit: 'M5' },
  ABC: { folge: 'ABC', faehigkeit: 'M5' },
};
// Für Kinder unter 4 meist AB, sonst gemischt. Das erste Muster ist immer AB.
const VERTEILUNG = { klein: ['AB', 'AB', 'AB', 'AAB'], sonst: ['AB', 'AAB', 'ABB', 'ABC'] };
// So oft muss das Kind ein Muster ganz gehört haben, bevor die Eule fragt.
export const RUNDEN_VORHER = 2;
// So oft vorhergesagt, und das Muster ist geknackt.
export const GEKNACKT_NACH = 2;
// Ab dem wievielten Besuch (von null an) die anderen zweifeln und ab wann ihnen etwas auffällt. Ein Besuch am
// Teich ist meist ein Spieltag; so vergehen einige Tage, bis jemand ein Muster vermutet.
export const ZWEIFEL_AB = 2, AHNUNG_AB = 4;
// So oft muss beim ersten Muster etwas aufgefallen sein (Ahnung, dann Verdacht), bevor gefragt wird.
export const VERDACHT_MAL = 2;

const aus = (liste, zufall) => liste[Math.min(liste.length - 1, Math.floor(zufall() * liste.length))];

// Ein neues Muster mit neuen Namen. alt: die Namen des alten Musters; sie kommen nicht wieder dran, solange es geht.
export function neuesMuster(alter, zufall, alt = null) {
  const muster = alt ? aus(VERTEILUNG[typeof alter === 'number' && alter < 4 ? 'klein' : 'sonst'], zufall) : 'AB';
  const anzahl = new Set(MUSTER[muster].folge).size, namen = [];
  const frei = NAMEN.filter((x) => !(alt ?? []).includes(x));
  while (namen.length < anzahl) namen.push(aus(frei.filter((x) => !namen.includes(x)), zufall));
  return { muster, namen, n: 0, gewusst: 0, verdacht: 0 };
}

// Der Stand. zuletzt: der Name vom letzten Besuch (auch aus einem früheren Muster); besuche: alle Besuche;
// runde: wie viele Muster schon geknackt sind; verdacht: wie oft beim jetzigen Muster etwas aufgefallen ist.
export function froschname(stand, zufall = Math.random) {
  stand.welt ??= {};
  stand.welt.froschname ??= { ...neuesMuster(stand.profil?.alter, zufall), zuletzt: null, besuche: 0, runde: 0 };
  const e = stand.welt.froschname;
  // Ein Stand von früher, ohne Phasen: Wer das Muster schon zweimal gehört hat, wurde schon gefragt und bleibt dabei.
  if (e.besuche == null) {
    e.besuche = e.n;
    e.runde ??= 0;
    e.verdacht ??= genug(e) ? VERDACHT_MAL : 0;
  }
  return e;
}

const laengeVon = (e) => MUSTER[e.muster].folge.length;
// Ist das Muster zweimal ganz gehört?
const genug = (e) => e.n >= RUNDEN_VORHER * laengeVon(e);

// In welcher Phase ist das Namens-Muster? Siehe oben.
export function phaseVon(e) {
  const noetig = e.runde ? 1 : VERDACHT_MAL;
  if ((e.verdacht ?? 0) >= noetig && genug(e)) return 'raten';
  if (!e.runde) {
    if (e.besuche < ZWEIFEL_AB) return 'sicher';
    if (e.besuche < AHNUNG_AB) return 'zweifel';
    // Jeder Name ist schon einmal gekommen; der von heute ist also nicht neu.
    if (!e.verdacht && e.n >= laengeVon(e)) return 'ahnung';
  }
  return genug(e) ? 'verdacht' : 'zweifel';
}

// Der Name beim i-ten Besuch in diesem Muster.
export function nameBei(e, i) {
  const folge = MUSTER[e.muster].folge;
  return e.namen[folge.charCodeAt(i % folge.length) - 65];
}

// Plant den Besuch, ohne weiterzuzählen. Liefert:
//   heute     der Name von heute       vorher   der vom letzten Mal oder null
//   phase     sicher, zweifel, ahnung, verdacht oder raten
//   verlauf   null oder die letzten Namen (zwei ganze Runden, der älteste zuerst), bei Verdacht und Raten
//   raten     null oder { verlauf, kandidat, faehigkeit }
//   muster, namen
export function planeName(stand, zufall = Math.random) {
  const e = froschname(stand, zufall), laenge = laengeVon(e), heute = nameBei(e, e.n), phase = phaseVon(e);
  const k = RUNDEN_VORHER * laenge;
  const verlauf = genug(e) ? Array.from({ length: k }, (_, j) => nameBei(e, e.n - k + j)) : null;
  let raten = null;
  if (phase === 'raten') {
    // In der Hälfte der Fälle wird der richtige Name vorgeschlagen, sonst ein anderer aus dem Muster.
    const andere = e.namen.filter((x) => x !== heute), kandidat = zufall() < 0.5 ? heute : aus(andere, zufall);
    raten = { verlauf, kandidat, faehigkeit: MUSTER[e.muster].faehigkeit };
  }
  return { heute, vorher: e.zuletzt, phase, verlauf: phase === 'verdacht' || phase === 'raten' ? verlauf : null, raten, muster: e.muster, namen: [...e.namen] };
}

// Der Besuch ist gespielt: weiterzählen. richtig: Das Kind wurde heute gefragt und hat passend geantwortet.
// phase: die Phase dieses Besuchs; Ahnung und Verdacht zählen als Auffallen.
// Liefert true, wenn das Muster damit geknackt ist; dann gibt es beim nächsten Mal neue Namen.
export function merkeName(stand, { heute, richtig = false, phase = null }, zufall = Math.random) {
  const e = froschname(stand, zufall);
  e.zuletzt = heute;
  e.n += 1;
  e.besuche += 1;
  if (phase === 'ahnung' || phase === 'verdacht') e.verdacht = (e.verdacht ?? 0) + 1;
  if (richtig) e.gewusst += 1;
  if (e.gewusst < GEKNACKT_NACH) return false;
  Object.assign(e, neuesMuster(stand.profil?.alter, zufall, e.namen));
  e.runde = (e.runde ?? 0) + 1;
  return true;
}

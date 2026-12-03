// Wie heißt das Froschbaby am Teich (S3)? Die Frösche sehen alle gleich aus, und die Eule gibt dem Kleinen
// bei jedem Besuch einen Namen. Den erfindet sie nicht einfach so: Sie wechselt nach einem Muster zwischen zwei
// oder drei Namen aus sieben, etwa „Pip, Lilo, Pip, Lilo“ (AB) oder „Fips, Fips, Mo“ (AAB). Die anderen
// zweifeln, ob er wirklich so heißt, und das Baby kann es nicht sagen: Es quakt nur. Hat das Kind das Muster
// schon zweimal ganz gehört, fragt die Eule: „Heißt er heute Lilo?“ Wer es zweimal vorhergesagt hat, hat das
// Muster geknackt, und die Eule denkt sich neue Namen aus.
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

const aus = (liste, zufall) => liste[Math.min(liste.length - 1, Math.floor(zufall() * liste.length))];

// Ein neues Muster mit neuen Namen. alt: die Namen des alten Musters; sie kommen nicht wieder dran, solange es geht.
export function neuesMuster(alter, zufall, alt = null) {
  const muster = alt ? aus(VERTEILUNG[typeof alter === 'number' && alter < 4 ? 'klein' : 'sonst'], zufall) : 'AB';
  const anzahl = new Set(MUSTER[muster].folge).size, namen = [];
  const frei = NAMEN.filter((x) => !(alt ?? []).includes(x));
  while (namen.length < anzahl) namen.push(aus(frei.filter((x) => !namen.includes(x)), zufall));
  return { muster, namen, n: 0, gewusst: 0 };
}

// Der Stand. zuletzt: der Name vom letzten Besuch (auch aus einem früheren Muster); verlauf: die Namen der Besuche.
export function froschname(stand, zufall = Math.random) {
  stand.welt ??= {};
  stand.welt.froschname ??= { ...neuesMuster(stand.profil?.alter, zufall), zuletzt: null };
  return stand.welt.froschname;
}

// Der Name beim i-ten Besuch in diesem Muster.
export function nameBei(e, i) {
  const folge = MUSTER[e.muster].folge;
  return e.namen[folge.charCodeAt(i % folge.length) - 65];
}

// Plant den Besuch, ohne weiterzuzählen. Liefert:
//   heute     der Name von heute       vorher   der vom letzten Mal oder null
//   raten     null oder { verlauf (die letzten Namen, der älteste zuerst), kandidat, faehigkeit }
//   muster, namen
export function planeName(stand, zufall = Math.random) {
  const e = froschname(stand, zufall), laenge = MUSTER[e.muster].folge.length, heute = nameBei(e, e.n);
  let raten = null;
  if (e.n >= RUNDEN_VORHER * laenge) {
    const verlauf = Array.from({ length: RUNDEN_VORHER * laenge }, (_, j) => nameBei(e, e.n - RUNDEN_VORHER * laenge + j));
    // In der Hälfte der Fälle schlägt die Eule den richtigen Namen vor, sonst einen anderen aus dem Muster.
    const andere = e.namen.filter((x) => x !== heute), kandidat = zufall() < 0.5 ? heute : aus(andere, zufall);
    raten = { verlauf, kandidat, faehigkeit: MUSTER[e.muster].faehigkeit };
  }
  return { heute, vorher: e.zuletzt, raten, muster: e.muster, namen: [...e.namen] };
}

// Der Besuch ist geplant: weiterzählen. richtig: Das Kind hat heute gefragt und passend geantwortet.
// Liefert true, wenn das Muster damit geknackt ist; dann gibt es beim nächsten Mal neue Namen.
export function merkeName(stand, { heute, richtig = false }, zufall = Math.random) {
  const e = froschname(stand, zufall);
  e.zuletzt = heute;
  e.n += 1;
  if (richtig) e.gewusst += 1;
  if (e.gewusst < GEKNACKT_NACH) return false;
  Object.assign(e, neuesMuster(stand.profil?.alter, zufall, e.namen));
  return true;
}

// Das Modell eines simulierten Kindes, gemeinsam für werkzeuge/simuliere.mjs (alter Prototyp) und
// werkzeuge/simuliere-welt.mjs (neue Welt). Das Modell ist eine Annahme, keine Messung.
import { RANG, alleSchluessel, alterVon, vorstufen, teile } from '../js/lernstand.js';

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
export function zufallsquelle(start) {
  let a = start >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function anfangsKoennen(niveau, alter) {
  const abstand = niveau - alter;
  if (abstand >= 1) return 0.97;
  if (abstand >= 0) return 0.7;
  if (abstand >= -1) return 0.3;
  return 0.1;
}

// Ein Kind: wie sicher es jeden Lernschritt kann, wie es antwortet und wie es lernt.
export function neuesKind(inhalt, kind, zufall, annahmen = ANNAHMEN) {
  const schluessel = alleSchluessel(inhalt);
  const koennen = Object.fromEntries(schluessel.map((k) => [k, anfangsKoennen(kind.niveau, alterVon(inhalt, k))]));
  const lernrate = annahmen.lernrate[kind.tempo];
  // Was das Kind von Anfang an sicher kann. Fragen dazu bringen ihm nichts Neues.
  const laengstBekannt = new Set(schluessel.filter((k) => koennen[k] >= 0.95));

  const lerne = (key, mal = 1) => {
    const bereit = vorstufen(inhalt, key).every((v) => koennen[v] > 0.7);
    for (let i = 0; i < mal; i += 1) koennen[key] += lernrate * (bereit ? 1 : 0.3) * (1 - koennen[key]);
  };

  const antworte = (key, perspektive) => {
    const form = inhalt.frage[`${teile(key).id}·${perspektive}`].antwort;
    const sicher = Math.min(koennen[key] ** (1 + 0.25 * RANG[perspektive]), 1 - annahmen.flüchtigkeit);
    const richtig = zufall() < sicher + (1 - sicher) * annahmen.raten[form];
    // Lernen: Jede Frage mit Rückmeldung bringt etwas, mehr, wenn die Vorstufen sitzen.
    lerne(key);
    return { richtig, sekunden: annahmen.sekunden[form] };
  };

  // Bis morgen vergisst das Kind ein wenig.
  const vergiss = () => {
    for (const k of schluessel) koennen[k] *= 1 - annahmen.vergessenProTag;
  };

  return { schluessel, koennen, laengstBekannt, lerne, antworte, vergiss };
}

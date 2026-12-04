// Das Baumhaus der Eule: ein geheimer Ort, der nicht auf der Karte steht (UX 10). Manchmal lädt die Eule
// am Ende eines Tages dorthin ein. Hier stehen nur die Regeln: wann sie einlädt, welches Spiel dran ist,
// wie schwer es ist und wie die Eule zieht. Gespielt wird in js/stationen/baumhaus/.
import { tagVon } from './lernstand.js';

// Die Spiele im Baumhaus. Gespielt werden sie in js/stationen/baumhaus/spiele.js.
export const SPIELE = ['kugeln', 'memory', 'perlen'];

const mische = (liste, zufall) => {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const k = Math.floor(zufall() * (i + 1));
    [a[i], a[k]] = [a[k], a[i]];
  }
  return a;
};

// ---------- Einladung

// Lädt die Eule jetzt ein? b: der Stand des Baumhauses im Profil (wird fortgeschrieben); tag: das heutige
// Datum. Nach der ersten Sitzung eines Tages lädt sie immer ein, nach jeder weiteren mit einem Drittel
// Wahrscheinlichkeit. Es hängt nicht davon ab, wie gut das Kind geantwortet hat: Das Spiel ist keine
// Belohnung für Leistung.
export function ladeEin(b, zufall = Math.random, tag = tagVon(Date.now())) {
  const erste = b.tag !== tag;
  b.tag = tag;
  return erste || zufall() < 1 / 3;
}

// Das Datum am Ort des Geräts: steht jetzt in js/lernstand.js (D4) und wird hier weitergereicht.
export { tagVon };

// Welches Spiel heute dran ist: jedes Mal ein anderes, in einer festen Reihenfolge je Kind.
export function naechstesSpiel(b, zufall = Math.random) {
  const namen = SPIELE;
  const passt = Array.isArray(b.folge) && b.folge.length === namen.length && namen.every((n) => b.folge.includes(n));
  if (!passt) {
    b.folge = mische(namen, zufall);
    b.nr = 0;
  } else b.nr += 1;
  return b.folge[b.nr % namen.length];
}

// Memory gibt es leicht (3 Paare) und schwer (6 Paare). Dreijährige spielen immer leicht. Sonst steigt
// die Stufe, wenn das Kind leicht gewonnen hat, und sinkt, wenn es schwer verloren hat.
export function memoryPaare(b, alter) {
  return alter <= 3 ? 3 : (b.paare ?? 3);
}
export function merkeMemory(b, ausgang) {
  if (ausgang === 'kind') b.paare = 6;
  else if (ausgang === 'eule') b.paare = 3;
}

// ---------- Kugelautomat

// Der Kugelautomat gibt es leicht (bis 5 Bälle) und schwer (bis 10), nach derselben Regel wie beim Memory.
export function kugelZiel(b, alter) {
  return alter <= 3 ? 5 : (b.ziel ?? 5);
}
export function merkeKugeln(b, ausgang) {
  if (ausgang === 'kind') b.ziel = 10;
  else if (ausgang === 'eule') b.ziel = 5;
}

// Blau gehört dem Kind, Rot der Eule, Gelb keinem. Am Anfang liegen zwölf Bälle im Automaten: fünf blaue,
// vier rote und drei gelbe. Das Kind sieht also, dass etwas mehr Blau darin ist, und gewinnt etwas öfter.
export const KUGELN = { blau: 5, rot: 4, gelb: 3 };

// Drei Zahlen zur Wahl: die richtige und zwei daneben, alle von 1 bis max, der Größe nach.
export function restKarten(rest, max = 10) {
  const zahlen = rest === 1 ? [1, 2, 3] : rest === max ? [max - 2, max - 1, max] : [rest - 1, rest, rest + 1];
  return { zahlen, richtig: zahlen.indexOf(rest) };
}



// ---------- Perlen klauen

// Die Kette hat 5 Perlen (leicht) oder 10 (schwer), nach derselben Regel wie beim Memory.
export function ketteLaenge(b, alter) {
  return alter <= 3 ? 5 : (b.kette ?? 5);
}
export function merkePerlen(b, ausgang) {
  if (ausgang === 'kind') b.kette = 10;
  else if (ausgang === 'eule') b.kette = 5;
}

// Wie viele Perlen die Eule klaut: 1 oder 2 bei 5 Perlen, 1 bis 4 bei 10.
export const klauHoechstens = (kette) => (kette === 5 ? 2 : 4);

// Die Eule rät, wie viele das Kind geklaut hat. Sie liegt etwa jedes zweite Mal richtig, sonst um eins daneben.
export function euleRaet(n, max, zufall = Math.random) {
  if (zufall() < 0.5) return n;
  const daneben = [n - 1, n + 1].filter((x) => x >= 1 && x <= max);
  return daneben[Math.floor(zufall() * daneben.length)];
}



// ---------- Memory

// Der Zug der Eule: Sie merkt sich Karten nur halb so gut wie nötig. karten: der Wert jeder Karte;
// zu: die Nummern der verdeckten Karten; gesehen: Nummern, die schon einmal offen lagen.
export function eulenzug(karten, zu, gesehen, zufall = Math.random) {
  const kennt = zu.filter((i) => gesehen.has(i));
  const partner = (i) => kennt.find((k) => k !== i && karten[k] === karten[i]);
  const paar = kennt.find((i) => partner(i) != null);
  if (paar != null && zufall() < 0.5) return [paar, partner(paar)];
  const a = zu[Math.floor(zufall() * zu.length)];
  const rest = zu.filter((i) => i !== a);
  const b = partner(a) != null && zufall() < 0.5 ? partner(a) : rest[Math.floor(zufall() * rest.length)];
  return [a, b];
}

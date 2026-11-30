// Das Baumhaus der Eule: ein geheimer Ort, der nicht auf der Karte steht (UX 10). Manchmal lädt die Eule
// am Ende einer Sitzung dorthin ein, und dann spielen Kind und Eule ein kurzes Spiel gegeneinander.
// Nichts davon zählt für den Lernstand. Ein neues Spiel ist eine Funktion in SPIELE.
import { Abbruch } from './buehne.js';
import { wuerfel } from './bilder.js';
import { zahl, gross } from './sprache.js';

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

// Das Datum am Ort des Geräts, etwa "2026-11-30".
export function tagVon(ms) {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Welches Spiel heute dran ist: jedes Mal ein anderes, in einer festen Reihenfolge je Kind.
export function naechstesSpiel(b, zufall = Math.random) {
  const namen = Object.keys(SPIELE);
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
const FARBEN = Object.keys(KUGELN);
const ANSAGE = { blau: 'Blau! Für dich.', rot: 'Rot! Für mich.', gelb: 'Gelb! Für keinen.' };
const WEM = { blau: 'kind', rot: 'eule' };
const baelle = (n) => (n === 1 ? 'einen Ball' : `${zahl(n)} Bälle`);

// Drei Zahlen zur Wahl: die richtige und zwei daneben, alle von 1 bis max, der Größe nach.
export function restKarten(rest, max = 10) {
  const zahlen = rest === 1 ? [1, 2, 3] : rest === max ? [max - 2, max - 1, max] : [rest - 1, rest, rest + 1];
  return { zahlen, richtig: zahlen.indexOf(rest) };
}

// Ab und zu fragt die Eule, wie viele Bälle dem Kind noch fehlen. Ohne Wertung und ohne zweiten Versuch;
// antwortet das Kind nicht, sagt die Eule es selbst.
async function frageRest(s, e, rest, max) {
  const { zahlen, richtig } = restKarten(rest, max);
  await e.sag('Wie viele Bälle brauchst du noch?');
  const genug = setTimeout(() => s.wartend?.abbrechen(), 20000);
  let wahl = null;
  try {
    wahl = await s.waehleKarte(zahlen.map((punkte) => ({ punkte })));
  } catch (fehler) {
    if (!(fehler instanceof Abbruch)) throw fehler;
  }
  clearTimeout(genug);
  if (wahl === richtig) e.ton('richtig');
  await e.sag(wahl === richtig ? `Ja, noch ${baelle(rest)}.` : `Schau: Du brauchst noch ${baelle(rest)}.`);
  s.antworten.innerHTML = '';
}

// Das Kind dreht am Knopf, ein zufälliger Ball fällt heraus. Seine Farbe sagt, wer ihn bekommt: Blau das Kind,
// Rot die Eule, Gelb keiner. Nach jeder Drehung kommt ein neuer Ball mit zufälliger Farbe in den Automaten.
// Die Bälle sammeln sich in zwei durchsichtigen Dosen mit Zahlen. Wer zuerst ziel Bälle hat, gewinnt.
// Höchstens zweimal je Spiel fragt die Eule, wie viele Bälle dem Kind noch fehlen.
async function kugeln({ s, e, zufall, ziel = 5 }) {
  const dose = ziel === 5 ? { kind: 'dose5Kind', eule: 'dose5Eule' } : { kind: 'doseKind', eule: 'doseEule' };
  const drin = mische(FARBEN.flatMap((f) => Array(KUGELN[f]).fill(f)), zufall);
  let gefragt = 0;
  s.zeigeMoebel(['teppich', ziel === 5 ? 'dosen5' : 'dosen']);
  s.zeigeAutomat(drin);
  await e.sag(`Blau ist für dich, Rot ist für mich. Wer hat zuerst ${zahl(ziel)} Bälle?`);
  for (let runde = 0; ; runde += 1) {
    if (runde === 0) await e.sag('Dreh am Knopf.');
    s.dran(true);
    await s.waehleAutomat();
    s.dran(false);
    const i = Math.floor(zufall() * drin.length);
    const farbe = drin[i];
    await s.kugelRaus(i, farbe);
    await e.sag(ANSAGE[farbe]);
    s.kugelWeg();
    const wer = WEM[farbe];
    if (wer) s.lege(dose[wer], 1, { art: `kugel${gross(farbe)}` });
    drin[i] = FARBEN[Math.floor(zufall() * FARBEN.length)];
    s.kugelRein(i, drin[i]);
    if (wer && s.auf(dose[wer]).length === ziel) {
      s.leuchtePlatz(dose[wer], true);
      e.ton('richtig');
      await e.sag(wer === 'kind' ? `Du hast ${zahl(ziel)} Bälle. Du hast gewonnen!` : `Ich habe ${zahl(ziel)} Bälle. Diesmal habe ich gewonnen.`);
      return wer;
    }
    if (wer === 'kind' && gefragt < 2 && zufall() < 0.4) {
      gefragt += 1;
      await frageRest(s, e, ziel - s.auf(dose.kind).length, ziel);
    }
    await s.warte(300);
  }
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

const perlenText = (n) => (n === 1 ? 'eine Perle' : `${zahl(n)} Perlen`);

// Zwei Runden. In jeder klaut zuerst die Eule unter einem Tuch, und das Kind sagt, wie viele fehlen.
// Dann klaut das Kind, während die Eule die Augen zuhält, und die Eule rät. Wer richtig liegt, bekommt einen Stern.
async function perlen({ s, e, zufall, kette = 5 }) {
  const platz = kette === 5 ? 'kette5' : 'kette10';
  const sterne = { kind: 0, eule: 0 };
  s.zeigeMoebel(['teppich', kette === 5 ? 'schnur5' : 'schnur10', 'beutel']);
  s.zeigeSterne(sterne);
  s.lege(platz, kette, { art: 'perleBlau' });
  await e.sag(`Wir klauen Perlen. An der Kette sind ${zahl(kette)} Perlen.`);
  for (let runde = 0; runde < 2; runde += 1) {
    // Die Eule klaut.
    await e.sag(runde === 0 ? 'Ich decke die Kette zu und klaue.' : 'Ich klaue wieder.');
    s.deckeKette(platz, true);
    await s.warte(500);
    const n = 1 + Math.floor(zufall() * klauHoechstens(kette));
    await s.klaue(platz, 'beutelEule', n, zufall);
    await s.warte(400);
    s.deckeKette(platz, false);
    await e.sag('Wie viele Perlen habe ich geklaut?');
    const { zahlen, richtig } = restKarten(n, kette - 1);
    const genug = setTimeout(() => s.wartend?.abbrechen(), 20000);
    let wahl = null;
    try {
      wahl = await s.waehleKarte(zahlen.map((punkte) => ({ punkte })));
    } catch (fehler) {
      if (!(fehler instanceof Abbruch)) throw fehler;
    }
    clearTimeout(genug);
    if (wahl === richtig) {
      sterne.kind += 1;
      e.ton('richtig');
      s.zeigeSterne(sterne);
    }
    s.antworten.innerHTML = '';
    await s.gibZurueck('beutelEule', platz);
    await e.sag(wahl === richtig ? `Ja, ${perlenText(n)}. Ein Stern für dich!` : `Ich habe ${perlenText(n)} geklaut.`);

    // Das Kind klaut.
    s.augenZu(true);
    await e.sag(runde === 0 ? 'Jetzt klaust du. Ich halte mir die Augen zu. Tipp die Perlen an.' : 'Jetzt klaust du.');
    s.dran(true);
    const m = await s.klaueSelbst(platz, 'beutelKind');
    s.dran(false);
    s.augenZu(false);
    await s.warte(500);
    const rat = euleRaet(m, kette - 1, zufall);
    await e.sag(`Hm. Hast du ${perlenText(rat)} geklaut?`);
    const genug2 = setTimeout(() => s.wartend?.abbrechen(), 20000);
    try {
      await s.jaNein();
    } catch (fehler) {
      if (!(fehler instanceof Abbruch)) throw fehler;
    }
    clearTimeout(genug2);
    s.antworten.innerHTML = '';
    await s.gibZurueck('beutelKind', platz);
    if (rat === m) {
      sterne.eule += 1;
      s.zeigeSterne(sterne);
      await e.sag('Ich habe es gemerkt! Ein Stern für mich.');
    } else {
      await e.sag(`Huch! Es waren ${zahl(m)}. Falsch geraten.`);
    }
  }
  const ausgang = sterne.kind > sterne.eule ? 'kind' : sterne.kind < sterne.eule ? 'eule' : 'gleich';
  await e.sag({ kind: 'Du hast mehr Sterne. Du hast gewonnen!', eule: 'Ich habe mehr Sterne. Diesmal habe ich gewonnen.', gleich: 'Gleich viele Sterne. Unentschieden!' }[ausgang]);
  return ausgang;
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

const paarText = (n) => (n === 0 ? 'kein Paar' : n === 1 ? 'ein Paar' : `${zahl(n)} Paare`);

// Verdeckte Würfelbilder, immer zwei gleiche. Abwechselnd deckt jeder zwei Karten auf. Das Kind fängt an.
async function memory({ s, e, zufall, paare = 3 }) {
  const werte = mische([1, 2, 3, 4, 5, 6], zufall).slice(0, paare);
  const karten = mische([...werte, ...werte], zufall);
  s.zeigeMoebel(['teppich']);
  s.legeMemory(karten.map((n) => wuerfel(n)));
  await e.sag('Wir spielen Memory. Such zwei gleiche Karten. Du fängst an.');
  const gefunden = new Set();
  const gesehen = new Set();
  const hat = { kind: 0, eule: 0 };
  for (let zug = 0; gefunden.size < karten.length; zug += 1) {
    const wer = zug % 2 === 0 ? 'kind' : 'eule';
    const zu = karten.map((_, i) => i).filter((i) => !gefunden.has(i));
    let a;
    let b;
    if (wer === 'kind') {
      s.dran(true);
      a = await s.waehleMemory(zu);
      s.dreheMemory(a, true);
      b = await s.waehleMemory(zu.filter((i) => i !== a));
      s.dreheMemory(b, true);
      s.dran(false);
    } else {
      [a, b] = eulenzug(karten, zu, gesehen, zufall);
      await s.warte(600);
      s.dreheMemory(a, true);
      e.ton('tipp');
      await s.warte(700);
      s.dreheMemory(b, true);
      e.ton('tipp');
    }
    gesehen.add(a).add(b);
    await s.warte(900);
    if (karten[a] === karten[b]) {
      gefunden.add(a).add(b);
      hat[wer] += 1;
      s.nimmMemory([a, b], wer);
      e.ton('richtig');
    } else {
      if (wer === 'eule' && zufall() < 0.5) await e.sag('Huch!');
      s.dreheMemory(a, false);
      s.dreheMemory(b, false);
    }
    await s.warte(400);
  }
  const ausgang = hat.kind > hat.eule ? 'kind' : hat.kind < hat.eule ? 'eule' : 'gleich';
  const ende = { kind: 'Du hast gewonnen!', eule: 'Diesmal habe ich gewonnen.', gleich: 'Unentschieden!' }[ausgang];
  await e.sag(ausgang === 'gleich' ? `Wir haben beide ${paarText(hat.kind)}. ${ende}` : `Du hast ${paarText(hat.kind)}, ich habe ${paarText(hat.eule)}. ${ende}`);
  return ausgang;
}

export const SPIELE = { kugeln, memory, perlen };

// Spielt ein Spiel im Baumhaus. Meldet 'kind', 'eule', 'gleich' oder nichts, wenn das Kind zur Karte geht.
export async function spieleBaumhaus({ s, e, name, zufall = Math.random, paare, ziel, kette }) {
  try {
    return await SPIELE[name]({ s, e, zufall, paare, ziel, kette });
  } catch (fehler) {
    if (!(fehler instanceof Abbruch)) throw fehler;
    return null;
  }
}

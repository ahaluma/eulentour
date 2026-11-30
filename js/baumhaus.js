// Das Baumhaus der Eule: ein geheimer Ort, der nicht auf der Karte steht (UX 10). Manchmal lädt die Eule
// am Ende einer Sitzung dorthin ein, und dann spielen Kind und Eule ein kurzes Spiel gegeneinander.
// Nichts davon zählt für den Lernstand. Ein neues Spiel ist eine Funktion in SPIELE.
import { Abbruch } from './buehne.js';
import { wuerfel, WUERFELBECHER } from './bilder.js';
import { zahl, gross, kekse } from './sprache.js';

const mische = (liste, zufall) => {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const k = Math.floor(zufall() * (i + 1));
    [a[i], a[k]] = [a[k], a[i]];
  }
  return a;
};

// ---------- Einladung

// Lädt die Eule heute ein? b: der Stand des Baumhauses im Profil (wird fortgeschrieben).
// Nie in zwei Sitzungen hintereinander, im Mittel etwa jede dritte Sitzung, spätestens nach vier ohne.
// Es hängt nicht davon ab, wie gut das Kind geantwortet hat: Das Spiel ist keine Belohnung für Leistung.
export function ladeEin(b, zufall = Math.random) {
  const seit = b.seit ?? 1; // Sitzungen seit der letzten Einladung
  const heute = seit >= 1 && (seit >= 4 || zufall() < 0.4);
  b.seit = heute ? 0 : seit + 1;
  return heute;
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

// ---------- Dose voll würfeln

const DOSE = { kind: 'doseKind', eule: 'doseEule' };

// Drei Zahlen zur Wahl: die richtige und zwei daneben, alle von 1 bis 10, der Größe nach.
export function restKarten(rest) {
  const zahlen = rest === 1 ? [1, 2, 3] : rest === 10 ? [8, 9, 10] : [rest - 1, rest, rest + 1];
  return { zahlen, richtig: zahlen.indexOf(rest) };
}

// Ab und zu fragt die Eule, wie viele Kekse dem Kind noch fehlen. Ohne Wertung und ohne zweiten Versuch;
// antwortet das Kind nicht, sagt die Eule es selbst.
async function frageRest(s, e, rest) {
  const { zahlen, richtig } = restKarten(rest);
  await e.sag('Wie viele Kekse brauchst du noch?');
  const genug = setTimeout(() => s.wartend?.abbrechen(), 20000);
  let wahl = null;
  try {
    wahl = await s.waehleKarte(zahlen.map((punkte) => ({ punkte })));
  } catch (fehler) {
    if (!(fehler instanceof Abbruch)) throw fehler;
  }
  clearTimeout(genug);
  if (wahl === richtig) e.ton('richtig');
  await e.sag(wahl === richtig ? `Ja, noch ${kekse(rest)}.` : `Schau: Du brauchst noch ${kekse(rest)}.`);
  s.antworten.innerHTML = '';
}

// Abwechselnd würfeln und so viele Kekse in die eigene Dose legen. Die Dosen sind durchsichtig und haben die
// Zahlen 1 bis 10 an der Seite. Wer seine Dose zuerst voll hat, gewinnt. Das Kind fängt an; am Ende muss es
// nicht genau passen. Höchstens zweimal je Spiel fragt die Eule, wie viele Kekse noch fehlen.
async function wuerfeln({ s, e, zufall }) {
  const zeige = (bild, tippbar) => s.stelle([{ bild, x: 680, y: 262, g: 1.2, tippbar }]);
  let gefragt = 0;
  s.zeigeMoebel(['teppich', 'dosen']);
  await e.sag('Wir würfeln Kekse. Wer hat die Dose zuerst voll?');
  for (let runde = 0; ; runde += 1) {
    for (const wer of ['kind', 'eule']) {
      zeige(WUERFELBECHER, wer === 'kind');
      if (wer === 'kind') {
        if (runde === 0) await e.sag('Du fängst an. Tipp auf den Becher.');
        s.dran(true);
        await s.waehleDing();
        s.dran(false);
      } else {
        if (runde === 0) await e.sag('Jetzt ich.');
        await s.warte(600);
      }
      const n = 1 + Math.floor(zufall() * 6);
      zeige(wuerfel(n), false);
      await e.sag(`${gross(zahl(n))}!`);
      const frei = 10 - s.auf(DOSE[wer]).length;
      for (let i = 0; i < Math.min(n, frei); i += 1) {
        s.lege(DOSE[wer], 1);
        e.ton('tipp');
        await s.warte(220);
      }
      const rest = 10 - s.auf(DOSE[wer]).length;
      if (rest === 0) {
        s.leuchtePlatz(DOSE[wer], true);
        e.ton('richtig');
        await e.sag(wer === 'kind' ? 'Deine Dose ist voll. Du hast gewonnen!' : 'Meine Dose ist voll. Diesmal habe ich gewonnen.');
        return wer;
      }
      if (wer === 'kind' && gefragt < 2 && zufall() < 0.5) {
        gefragt += 1;
        s.stelle([]);
        await frageRest(s, e, rest);
      }
      await s.warte(500);
    }
  }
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

export const SPIELE = { wuerfeln, memory };

// Spielt ein Spiel im Baumhaus. Meldet 'kind', 'eule', 'gleich' oder nichts, wenn das Kind zur Karte geht.
export async function spieleBaumhaus({ s, e, name, zufall = Math.random, paare }) {
  try {
    return await SPIELE[name]({ s, e, zufall, paare });
  } catch (fehler) {
    if (!(fehler instanceof Abbruch)) throw fehler;
    return null;
  }
}

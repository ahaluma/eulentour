// Übersicht für Eltern: was das Kind schon kann und woran es gerade übt.
// In Alltagssprache und pro Bereich, ohne Prozente oder Noten (UX 11).
import { schluessel, istGemeistert, istOffen } from './lernstand.js';

export const BEREICH_NAME = { zahl: 'Zahlen und Mengen', muster: 'Muster', raum: 'Raum und Formen', groessen: 'Größen und Messen' };

// Jede Fähigkeit als Satzende nach „Ihr Kind …“.
export const IN_ALLTAGSSPRACHE = {
  Z1: 'sieht, wo mehr ist',
  Z2: 'erkennt bis zu drei Dinge auf einen Blick',
  Z3: 'sagt die Zahlen der Reihe nach auf',
  Z4: 'zählt Dinge einzeln ab',
  Z5: 'gibt so viele, wie gewünscht sind',
  Z6: 'sagt, wie viele es sind',
  Z7: 'weiß: Es bleiben gleich viele, auch wenn man die Dinge verschiebt',
  Z8: 'vergleicht zwei Mengen genau',
  Z9: 'weiß, was eins mehr und eins weniger ist',
  Z10: 'findet sich auf der Zahlenbahn zurecht',
  Z11: 'weiß, wer der Erste, der Zweite und der Dritte ist',
  Z12: 'verteilt gerecht',
  Z13: 'erkennt Würfelbilder und geordnete Mengen',
  Z14: 'zerlegt eine Menge in zwei Teile',
  Z15: 'findet den fehlenden Teil einer Menge',
  Z16: 'weiß, wie viele es werden, wenn etwas dazukommt',
  Z17: 'weiß, wie viele bleiben, wenn etwas wegkommt',
  Z18: 'zählt von einer Zahl aus weiter',
  Z19: 'sagt, wie viele mehr es sind',
  Z20: 'kennt die Ziffern',
  Z21: 'zählt bis 20',
  M1: 'sortiert Dinge',
  M2: 'legt ein Muster nach',
  M3: 'setzt ein einfaches Muster fort',
  M4: 'findet Lücken und Fehler in Mustern',
  M5: 'setzt längere Muster fort',
  M6: 'überträgt ein Muster auf andere Dinge',
  M7: 'erkennt, was sich in einem Muster wiederholt',
  R1: 'versteht auf, unter, in und neben',
  R2: 'versteht vor, hinter und zwischen',
  R3: 'unterscheidet links und rechts',
  R4: 'erkennt Formen wie Kreis, Dreieck und Viereck',
  R5: 'setzt Formen zusammen',
  R6: 'erkennt eine Form wieder, auch wenn sie gedreht ist',
  G1: 'vergleicht, was länger ist',
  G2: 'ordnet Dinge nach der Länge',
  G3: 'vergleicht, was schwerer ist',
  G4: 'vergleicht, wo mehr hineinpasst',
  G5: 'misst mit Klötzen oder Schritten',
};

const satz = (id, raum) => `${IN_ALLTAGSSPRACHE[id]}${raum ? ` (bis ${raum})` : ''}`;
const hatGeuebt = (stand, key) => Object.keys(stand.stand[key]?.perspektiven ?? {}).length > 0;

// Pro Bereich drei Listen: kann (gemeistert), uebt (offen und schon gespielt),
// kommt (offen, noch nicht gespielt). Bei Fähigkeiten mit Zahlenräumen steht
// der größte gekonnte und der kleinste offene Zahlenraum.
export function uebersicht(inhalt, stand) {
  const bereiche = new Map(Object.keys(BEREICH_NAME).map((b) => [b, { bereich: b, name: BEREICH_NAME[b], kann: [], uebt: [], kommt: [] }]));
  for (const f of Object.values(inhalt.faehigkeit)) {
    const ziel = bereiche.get(f.bereich);
    if (!ziel) continue;
    const raeume = f.zahlenraeume.length ? f.zahlenraeume : [null];
    const gekonnt = raeume.filter((r) => istGemeistert(stand, schluessel(f.id, r))).at(-1);
    if (gekonnt !== undefined) ziel.kann.push(satz(f.id, gekonnt));
    const offen = raeume.find((r) => istOffen(inhalt, stand, schluessel(f.id, r)));
    if (offen !== undefined) (hatGeuebt(stand, schluessel(f.id, offen)) ? ziel.uebt : ziel.kommt).push(satz(f.id, offen));
  }
  return [...bereiche.values()];
}

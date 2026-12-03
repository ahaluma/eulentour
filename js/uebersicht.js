// Lernstand für den Eltern-Blick: was das Kind schon kann, woran es gerade übt und was als Nächstes kommt.
// In Alltagssprache und pro Bereich, ohne Prozente oder Noten (UX-Leitfaden 11). Der Stoff der ersten
// Klasse (klasse: 1, docs/faehigkeiten.md Abschnitt E) steht für sich, weil er nur über seine Vorstufen
// freigeschaltet wird.
import { schluessel, istGemeistert, istOffen, merktSelbst } from './lernstand.js';
import { stufeZahl, unsichereWoerter } from './schaetzung.js';

export const BEREICH_NAME = { zahl: 'Zahlen und Mengen', muster: 'Muster', raum: 'Raum und Formen', groessen: 'Größen und Messen' };
export const ERSTKLASSE_NAME = 'Stoff der ersten Klasse';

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
  E1: 'sieht einen vollen Zehner und zählt von dort weiter',
  E2: 'weiß, wie viele bis zehn fehlen',
  E3: 'kennt die Zahlen bis 20 und ihre Nachbarn',
  E4: 'zählt rückwärts und in Zweierschritten',
  E5: 'verdoppelt und halbiert',
  E6: 'weiß, ob bei Paaren eins allein bleibt (gerade und ungerade)',
  E7: 'sieht, ob beide Seiten gleich sind (Symmetrie)',
  E8: 'erkennt Kugel, Würfel, Zylinder und Quader',
  E9: 'beschreibt Wege mit geradeaus, links und rechts und folgt ihnen',
  E10: 'bezahlt mit Münzen und einem Schein bis zehn Euro',
  E11: 'liest volle Stunden auf der Uhr',
  E12: 'führt und liest eine Strichliste',
  E13: 'weiß, was sicher, möglich oder unmöglich ist',
  E14: 'sieht gleich große Gruppen und weiß, wie viele es zusammen sind',
  E15: 'teilt eine Menge in gleich große Gruppen auf',
  E16: 'weiß, ob beim Aufteilen etwas übrig bleibt',
};

const satz = (id, raum) => `${IN_ALLTAGSSPRACHE[id]}${raum ? ` (bis ${raum})` : ''}`;
const hatGeuebt = (stand, key) => Object.keys(stand.stand[key]?.perspektiven ?? {}).length > 0;
const gruppe = (bereich, name) => ({ bereich, name, kann: [], uebt: [], kommt: [] });

// Pro Bereich drei Listen: kann (gemeistert), uebt (offen und schon gespielt), kommt (offen, noch nicht
// gespielt). Bei Fähigkeiten mit Zahlenräumen steht der größte gekonnte und der kleinste offene Zahlenraum.
// Gibt die vier Bereiche des Kerns, die erste Klasse und wie oft das Kind einen Fehler selbst bemerkt hat.
export function uebersicht(inhalt, stand) {
  const bereiche = new Map(Object.entries(BEREICH_NAME).map(([b, name]) => [b, gruppe(b, name)]));
  const erstklasse = gruppe('erstklasse', ERSTKLASSE_NAME);
  let selbst = 0;
  for (const f of Object.values(inhalt.faehigkeit)) {
    const ziel = f.klasse ? erstklasse : bereiche.get(f.bereich);
    if (!ziel) continue;
    const raeume = f.zahlenraeume.length ? f.zahlenraeume : [null];
    for (const r of raeume) selbst += merktSelbst(stand, schluessel(f.id, r));
    const gekonnt = raeume.filter((r) => istGemeistert(stand, schluessel(f.id, r))).at(-1);
    if (gekonnt !== undefined) ziel.kann.push(satz(f.id, gekonnt));
    const offen = raeume.find((r) => istOffen(inhalt, stand, schluessel(f.id, r)));
    if (offen !== undefined) (hatGeuebt(stand, schluessel(f.id, offen)) ? ziel.uebt : ziel.kommt).push(satz(f.id, offen));
  }
  return { bereiche: [...bereiche.values()], erstklasse, merktSelbst: selbst };
}

const liste = (titel, saetze) => (saetze.length ? `<p class="titel">${titel}</p><ul>${saetze.map((s) => `<li>${s}</li>`).join('')}</ul>` : '');
const kannSchon = (saetze) => (saetze.length ? `<details><summary>Kann schon (${saetze.length})</summary><ul>${saetze.map((s) => `<li>${s}</li>`).join('')}</ul></details>` : '');

// Der Abschnitt im Eltern-Blick als HTML. name ist der Name des Kindes.
export function lernstandHtml(inhalt, stand, name) {
  const u = uebersicht(inhalt, stand);
  const gespielt = Object.values(stand.stand).some((e) => Object.keys(e.perspektiven ?? {}).length);
  // Die Stufe aus der Schätzung (js/schaetzung.js) als Satz, ohne Nummer. Erst, wenn schon gespielt wurde.
  const stufe = gespielt ? stufeZahl(stand) : null;
  const bereich = (b) => {
    const innen = (b.bereich === 'zahl' && stufe ? `<p class="leise">${stufe.satz}</p>` : '') + liste('Übt gerade', b.uebt) + liste('Kommt als Nächstes', b.kommt.slice(0, 3)) + kannSchon(b.kann);
    return `<div class="bereich"><h4>${b.name}</h4>${innen || '<p class="leise">Hier ist alles geschafft.</p>'}</div>`;
  };
  const e = u.erstklasse;
  const erstklasse = e.kann.length || e.uebt.length || e.kommt.length
    ? bereich(e).replace('</h4>', '</h4><p class="leise">Für Kinder, die schon weiter sind. Ohne Rechnung auf Papier, alles als kleine Szene.</p>')
    : `<div class="bereich"><h4>${ERSTKLASSE_NAME}</h4><p class="leise">Kommt von selbst, sobald die Grundlagen dafür sicher sind, etwa Zählen bis 20 oder Formen. Bisher ist noch nichts davon dran.</p></div>`;
  const vorne = gespielt ? '' : '<p class="leise">Noch nicht gespielt. Zu Beginn schaut die Eule, was Ihr Kind schon kann.</p>';
  const selbst = u.merktSelbst
    ? `<p class="leise">${u.merktSelbst === 1 ? 'Einmal' : `${u.merktSelbst}-mal`} hat ${name} selbst gemerkt, dass eine Antwort nicht stimmte, und sie verbessert.</p>`
    : '';
  const woerter = unsichereWoerter(stand);
  const begriffe = woerter.length
    ? `<p class="leise">Diese Wörter versteht ${name} noch nicht ganz sicher: ${woerter.map((w) => `„${w}“`).join(', ')}. Im Alltag helfen sie beim Rechnen, etwa beim Tischdecken oder Aufräumen.</p>`
    : '';
  return `<div class="lernstand">${vorne}${u.bereiche.map(bereich).join('')}${erstklasse}${selbst}${begriffe}</div>`;
}

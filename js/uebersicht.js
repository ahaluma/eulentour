// Lernstand für den Eltern-Blick: was das Kind schon kann, woran es gerade übt und was als Nächstes kommt.
// In Alltagssprache und pro Bereich, ohne Prozente oder Noten (UX-Leitfaden 11). Der Stoff der ersten
// Klasse (klasse: 1, docs/lernmodell.md) steht für sich, weil er nur über seine Vorstufen
// freigeschaltet wird.
// Was das Kind kann und was dran ist, kommt aus der Steuerung, wie bei der Wahl im Spiel. Nur zwei Hinweise
// stammen noch aus dem alten Lernstand und der Schätzung, weil die Steuerung sie nicht kennt: wie oft das Kind
// eine Antwort selbst verbessert hat (merktSelbst) und welche Wörter es noch nicht sicher versteht.
import { schluessel, merktSelbst } from './lernstand.js';
import { STUFEN_ZAHL, unsichereWoerter } from './schaetzung.js';
import { koennen, ziele, offene, wieSteht, kindVon } from './steuerung.js';
import { modell } from '../inhalt/modell/index.js';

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
const gruppe = (bereich, name) => ({ bereich, name, kann: [], uebt: [], kommt: [], spaeter: false });

// Pro Bereich drei Listen, nach der Steuerung (js/steuerung.js, docs/steuerung.md): kann (die Steuerung nimmt die
// Fähigkeit als gekonnt an), uebt (offen und schon beantwortet) und kommt (offen, noch keine Antwort, und unter den
// Zielen, die das Spiel als Nächstes wählt). Die Fähigkeiten des Modells sind feiner als die Sätze für Eltern
// (Z8-mehr-5, Z8-weniger-5 …); sie stehen je Familie (Z8) zusammen. Bei Zahlenräumen steht der größte, in dem
// die ganze Familie gekonnt ist, und der kleinste, in dem etwas offen ist. spaeter: Im Bereich ist noch etwas
// offen, aber nichts davon schon dran. Gibt die vier Bereiche des Kerns, die erste Klasse, wie oft das Kind einen
// Fehler selbst bemerkt hat, ob es schon Antworten gibt und ob „kann“ noch Annahmen enthält.
export function uebersicht(inhalt, stand, m = modell) {
  const bereiche = new Map(Object.entries(BEREICH_NAME).map(([b, name]) => [b, gruppe(b, name)]));
  const erstklasse = gruppe('erstklasse', ERSTKLASSE_NAME);
  const kind = kindVon(stand);
  const z = ziele(m, kind);
  const rang = new Map(z.faehigkeiten.map((id, i) => [id, i]));
  const offen = new Set(offene(m, z.kann).map((f) => f.id));
  const gezeigt = new Set(Object.keys(kind.wissen).filter((f) => wieSteht(kind.wissen, f) === 'sicher'));
  let selbst = 0;
  let angenommen = false;
  const dran = [];
  for (const f of Object.values(inhalt.faehigkeit)) {
    const ziel = f.klasse ? erstklasse : bereiche.get(f.bereich);
    if (!ziel) continue;
    for (const r of f.zahlenraeume.length ? f.zahlenraeume : [null]) selbst += merktSelbst(stand, schluessel(f.id, r));
    const glieder = m.mitglieder[f.id] ?? [];
    if (!glieder.length) continue;
    const raeume = [...new Set(glieder.map((g) => m.faehigkeit[g].zahlenraum))].sort((a, b) => (a ?? 0) - (b ?? 0));
    const imRaum = (r) => glieder.filter((g) => m.faehigkeit[g].zahlenraum === r);
    const gekonnt = raeume.filter((r) => imRaum(r).every((g) => z.kann.has(g))).at(-1);
    if (gekonnt !== undefined) {
      ziel.kann.push(satz(f.id, gekonnt));
      if (imRaum(gekonnt).some((g) => !gezeigt.has(g))) angenommen = true;
    }
    const auf = glieder.filter((g) => offen.has(g));
    if (!auf.length) continue;
    const raum = raeume.find((r) => auf.some((g) => m.faehigkeit[g].zahlenraum === r));
    const hier = auf.filter((g) => m.faehigkeit[g].zahlenraum === raum);
    const vorn = Math.min(...hier.map((g) => rang.get(g) ?? Infinity));
    if (hier.some((g) => wieSteht(kind.wissen, g) !== 'neu')) dran.push({ ziel, liste: 'uebt', vorn, familie: f.id, text: satz(f.id, raum) });
    else if (vorn < Infinity) dran.push({ ziel, liste: 'kommt', vorn, familie: f.id, text: satz(f.id, raum) });
    else ziel.spaeter = true;
  }
  // In der Reihenfolge, in der die Steuerung die Ziele angeht.
  dran.sort((a, b) => a.vorn - b.vorn);
  for (const d of dran) d.ziel[d.liste].push(d.text);
  // Die Familien, die dran sind: erst, woran das Kind übt, dann, was als Nächstes kommt.
  const familien = [...dran.filter((d) => d.liste === 'uebt'), ...dran.filter((d) => d.liste === 'kommt')].map((d) => d.familie);
  const gespielt = Object.keys(kind.wissen).length > 0;
  return { bereiche: [...bereiche.values()], erstklasse, merktSelbst: selbst, gespielt, angenommen, familien };
}

// Wo das Kind bei den Zahlen steht, als Satz für Eltern, nach dem, was die Steuerung als gekonnt annimmt.
export function stufeZahl(stand, m = modell) {
  const kann = koennen(m, kindVon(stand));
  const ganz = (familie, raum) => (m.mitglieder[familie] ?? []).filter((g) => m.faehigkeit[g].zahlenraum === raum).every((g) => kann.has(g));
  if (['Z14', 'Z15'].some((f) => (m.mitglieder[f] ?? []).some((g) => kann.has(g)))) return STUFEN_ZAHL[3];
  if (ganz('Z6', 10)) return STUFEN_ZAHL[2];
  if (ganz('Z6', 5)) return STUFEN_ZAHL[1];
  return STUFEN_ZAHL[0];
}

// Ein Satz für die Karte des Kindes im Eltern-Blick: die Stufe bei den Zahlen, sobald gespielt wurde.
export function kurzSatz(inhalt, stand, m = modell) {
  return uebersicht(inhalt, stand, m).gespielt ? stufeZahl(stand, m).satz : 'Noch nicht gespielt. Zu Beginn schaut die Eule, was Ihr Kind schon kann.';
}

// Ein Vorschlag für den Alltag (inhalt/welt.js, eltern.vorschlag), passend zu dem, woran das Kind gerade übt oder was
// als Nächstes kommt: das erste Vorhaben, in dem diese Fähigkeit von selbst vorkommt (ohne Folgefragen und ohne
// das geheime Baumhaus). Gibt { satz, vorschlag } oder null.
export function alltagsTipp(inhalt, stand, m = modell) {
  const geheim = (v) => inhalt.platz?.[v.platz]?.art === 'geheim';
  const vorhaben = (inhalt.welt?.vorhaben ?? []).filter((v) => v.eltern?.vorschlag && !geheim(v));
  const kommtVor = (v, familie) => v.schritte.some((s) => !s.nurFolge && s.fragen.some((q) => q.split('·')[0] === familie));
  for (const familie of uebersicht(inhalt, stand, m).familien) {
    const v = vorhaben.find((x) => kommtVor(x, familie));
    if (v) return { ...v.eltern };
  }
  return vorhaben[0] ? { ...vorhaben[0].eltern } : null;
}

const liste = (titel, saetze) => (saetze.length ? `<p class="titel">${titel}</p><ul>${saetze.map((s) => `<li>${s}</li>`).join('')}</ul>` : '');
const kannSchon = (saetze) => (saetze.length ? `<details><summary>Kann schon (${saetze.length})</summary><ul>${saetze.map((s) => `<li>${s}</li>`).join('')}</ul></details>` : '');

// Der Abschnitt im Eltern-Blick als HTML. name ist der Name des Kindes.
export function lernstandHtml(inhalt, stand, name) {
  const u = uebersicht(inhalt, stand);
  // Die Stufe bei den Zahlen als Satz, ohne Nummer. Erst, wenn schon gespielt wurde.
  const stufe = u.gespielt ? stufeZahl(stand) : null;
  const bereich = (b) => {
    const innen = (b.bereich === 'zahl' && stufe ? `<p class="leise">${stufe.satz}</p>` : '') + liste('Übt gerade', b.uebt) + liste('Kommt als Nächstes', b.kommt.slice(0, 3))
      + (!b.uebt.length && !b.kommt.length && b.spaeter ? '<p class="leise">Kommt später, wenn anderes sicher ist.</p>' : '') + kannSchon(b.kann);
    return `<div class="bereich"><h4>${b.name}</h4>${innen || '<p class="leise">Hier ist alles geschafft.</p>'}</div>`;
  };
  const e = u.erstklasse;
  const erstklasse = e.kann.length || e.uebt.length || e.kommt.length
    ? bereich(e).replace('</h4>', '</h4><p class="leise">Für Kinder, die schon weiter sind. Ohne Rechnung auf Papier, alles als kleine Szene.</p>')
    : `<div class="bereich"><h4>${ERSTKLASSE_NAME}</h4><p class="leise">Kommt von selbst, sobald die Grundlagen dafür sicher sind, etwa Zählen bis 20 oder Formen. Bisher ist noch nichts davon dran.</p></div>`;
  const vorne = u.gespielt ? '' : '<p class="leise">Noch nicht gespielt. Zu Beginn schaut die Eule, was Ihr Kind schon kann.</p>';
  // „Kann schon“ enthält auch, was die Eule nach Alter und ersten Antworten annimmt; beim Spielen prüft sie nach.
  const annahme = u.angenommen
    ? '<p class="leise">Unter „Kann schon“ steht auch, was die Eule nach dem Alter und den ersten Antworten annimmt. Beim Spielen prüft sie das nach.</p>'
    : '';
  const selbst = u.merktSelbst
    ? `<p class="leise">${u.merktSelbst === 1 ? 'Einmal' : `${u.merktSelbst}-mal`} hat ${name} selbst gemerkt, dass eine Antwort nicht stimmte, und sie verbessert.</p>`
    : '';
  const woerter = unsichereWoerter(stand);
  const begriffe = woerter.length
    ? `<p class="leise">Diese Wörter versteht ${name} noch nicht ganz sicher: ${woerter.map((w) => `„${w}“`).join(', ')}. Im Alltag helfen sie beim Rechnen, etwa beim Tischdecken oder Aufräumen.</p>`
    : '';
  return `<div class="lernstand">${vorne}${u.bereiche.map(bereich).join('')}${erstklasse}${annahme}${selbst}${begriffe}</div>`;
}

// Profil bearbeiten im Eltern-Blick: Name, Alter, Geschlecht und Tier nachträglich ändern.
// Reine Rechenregeln ohne Bildschirm; alles bleibt auf dem Gerät.
//
// Das Alter setzt beim Anlegen zwei Startwerte: was als schon gekonnt angenommen wird (nachAlter) und die
// Stärke je Bereich (starteSchaetzung). Ändern die Eltern das Alter, gilt: Was das Kind selbst gezeigt hat,
// bleibt. Nur wo es noch kaum geantwortet hat (weniger als EINGEORDNET_AB Antworten im Bereich), war der
// Startwert noch das Wichtigste, und nur dort rückt die Schätzung um den Altersunterschied mit.
import { nachAlter } from './einstufung.js';
import { alleAbhaengigen, alleVorstufen, vorstufen, istGemeistert, nimmAn } from './lernstand.js';
import { BEREICHE, EINGEORDNET_AB, bereichVon, hatSchaetzung, tempoStart } from './schaetzung.js';

// Welche Bereiche noch vom Alter abhängen: die mit weniger als EINGEORDNET_AB Antworten.
export function offeneBereiche(stand) {
  if (!hatSchaetzung(stand)) return new Set(BEREICHE);
  return new Set(BEREICHE.filter((b) => (stand.schaetzung.bereiche[b]?.n ?? 0) < EINGEORDNET_AB));
}

// Was nachAlter für dieses Alter annehmen würde, ohne den Stand zu ändern.
const angenommenBei = (inhalt, alter) => nachAlter(inhalt, { stand: {} }, alter);

// Ein neues Alter einrechnen. Gibt { bereiche, dazu, weg } zurück: welche Bereiche mitgerückt sind und
// welche Lernschritte nun zusätzlich oder nicht mehr als gekonnt angenommen werden.
export function aendereAlter(inhalt, stand, neu) {
  const alt = stand.profil.alter;
  const ergebnis = { bereiche: [], dazu: [], weg: [] };
  if (!Number.isFinite(neu) || neu === alt) return ergebnis;
  stand.profil.alter = neu;
  const offen = offeneBereiche(stand);
  const differenz = Number.isFinite(alt) ? neu - alt : null;

  // Die Schätzung: In offenen Bereichen rückt die Stärke um den Altersunterschied mit. Was die wenigen
  // Antworten schon verschoben haben, bleibt so erhalten. Ohne altes Alter beginnt der Bereich neu.
  if (hatSchaetzung(stand)) {
    for (const b of offen) {
      const e = stand.schaetzung.bereiche[b];
      if (!e) continue;
      e.staerke = differenz != null ? e.staerke + differenz : neu - 0.5;
      ergebnis.bereiche.push(b);
    }
    const t = stand.schaetzung.tempo;
    if (t && (t.proben?.length ?? 0) < 5) t.ms = tempoStart(neu);
  }

  // Die Annahmen aus dem Alter: nur in offenen Bereichen und nur, was das Kind nicht selbst gezeigt hat.
  const vorher = Number.isFinite(alt) ? angenommenBei(inhalt, alt) : new Set();
  const jetzt = angenommenBei(inhalt, neu);
  // Vorstufen von Gezeigtem bleiben gekonnt, auch wenn sie nur angenommen waren.
  const traegt = new Set();
  for (const [k, e] of Object.entries(stand.stand)) {
    if (e.gemeistert && !e.angenommen) for (const v of alleVorstufen(inhalt, k)) traegt.add(v);
  }
  for (const key of vorher) {
    if (jetzt.has(key) || traegt.has(key) || !offen.has(bereichVon(inhalt, key))) continue;
    if (!stand.stand[key]?.angenommen) continue;
    delete stand.stand[key];
    ergebnis.weg.push(key);
    for (const a of alleAbhaengigen(inhalt, key)) {
      if (stand.stand[a]?.angenommen) {
        delete stand.stand[a];
        ergebnis.weg.push(a);
      }
    }
  }
  // Dazu kommt, was das neue Alter annimmt, in offenen Bereichen und wenn die Vorstufen gekonnt sind.
  // nachAlter liefert die Schritte so, dass jede Vorstufe vor ihren Folgeschritten steht.
  for (const key of jetzt) {
    if (stand.stand[key]?.gemeistert || !offen.has(bereichVon(inhalt, key))) continue;
    if (!vorstufen(inhalt, key).every((v) => istGemeistert(stand, v))) continue;
    nimmAn(stand, key);
    ergebnis.dazu.push(key);
  }
  return ergebnis;
}

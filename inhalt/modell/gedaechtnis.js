// Das Gedächtnis der Welt: die wenigen, bewusst gewählten Dinge, die die Welt sich über Tage merkt.
// Es bestimmt die Richtung des Wachstums und hält die Stellschrauben glaubwürdig.
// Beschreibung: docs/modell.md und docs/datenmodell.md
//
// Ein Eintrag:
//   id         Schlüssel im Speicher (heute: stand.welt.<id> oder stand.gruesse)
//   was        was gemerkt wird
//   wozu       richtung (welche Station, welches Vorhaben als Nächstes), glaubwuerdig (Stellschrauben halten),
//              muster (etwas, das über Tage langsam auffällt) oder abwechslung (nicht zweimal dasselbe)
//   vergessen  wann oder wie viel vergessen wird: { behalten: n } die letzten n, { tage: n } nach n Tagen,
//              'nie' für Dinge, die die Welt dauerhaft verändern
//   heute      wo es im bisherigen Lernstand liegt; null, wenn es das noch nicht gibt
export default [
  { id: 'besuche', was: 'wie oft jede Station besucht wurde', wozu: 'richtung', vergessen: 'nie', heute: 'stand.welt.besuche' },
  { id: 'kindWahlen', was: 'welche Wege das Kind am Wegweiser gewählt hat', wozu: 'richtung', vergessen: { behalten: 10 }, heute: 'stand.welt.kindWahlen' },
  { id: 'zuletzt', was: 'das zuletzt gespielte Vorhaben je Station', wozu: 'abwechslung', vergessen: { behalten: 1 }, heute: 'stand.welt.zuletzt' },
  { id: 'laeufe', was: 'der letzte Lauf je Vorhaben (Anlass, Gäste, Zahlen, Fragen an das Kind)', wozu: 'abwechslung', vergessen: { behalten: 1 }, heute: 'stand.welt.laeufe' },
  { id: 'wartet', was: 'wie viele Spieltage eine offene Fähigkeit schon wartet', wozu: 'richtung', vergessen: 'nie', heute: 'stand.welt.wartet' },
  { id: 'bruecke', was: 'wie weit die Brücke am Bach gebaut ist', wozu: 'richtung', vergessen: 'nie', heute: 'stand.welt.bruecke' },
  { id: 'stationen', was: 'was eine Station sich selbst merkt (Fassung des letzten Besuchs, Lage im Kinderzimmer, Enten am Teich)', wozu: 'glaubwuerdig', vergessen: { behalten: 1 }, heute: 'stand.welt.<station>' },
  { id: 'stellschrauben', was: 'der letzte Wert jeder Stellschraube mit gedaechtnis: true', wozu: 'glaubwuerdig', vergessen: { tage: 7 }, heute: null },
  { id: 'froschname', was: 'die Namen des Froschbabys und wie weit den Figuren das Muster aufgefallen ist', wozu: 'muster', vergessen: 'nie', heute: 'stand.welt.froschname' },
  { id: 'gruesse', was: 'die Grußmuster der Tiere und wie weit das Begrüßungs-Rätsel ist', wozu: 'muster', vergessen: 'nie', heute: 'stand.gruesse' },
  { id: 'gelegenheiten', was: 'welche Gelegenheit am Weg zuletzt zu sehen war und wie viele es waren', wozu: 'glaubwuerdig', vergessen: { behalten: 3 }, heute: null },
  { id: 'anker', was: 'der Stand der Einstufung je Ankerleiter (untere und obere Grenze)', wozu: 'richtung', vergessen: 'nie', heute: null },
];

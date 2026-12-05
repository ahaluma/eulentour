// „Hilfe & Infos“ unten im Eltern-Blick (docs/elternbereich.md#hilfe--infos): die Kurzanleitung für Eltern in
// Abschnitten zum Aufklappen. Feste Texte, keine Daten des Kindes. Wer hier etwas ändert, prüft, ob es noch zu
// dem passt, was das Spiel tut (docs/elternbereich.md, docs/lernmodell.md).

const punkte = (liste) => `<ul>${liste.map(([fett, text]) => `<li><b>${fett}</b> ${text}</li>`).join('')}</ul>`;

export const UEBER_DIE_APP = `<p>Die Eulentour ist ein Mathe-Spiel für Kinder von 3 bis 6 Jahren. Ihr Kind geht als Tier mit der Eule durch eine kleine Welt und löst Mathe in Alltagssituationen: beim Picknick, am Teich, auf dem Spielplatz. Es gibt keine Punkte, keine Sterne und kein Lob als Urteil.</p>
  <p class="titel">Worauf sie aufbaut</p>
  <p>Die Reihenfolge der Inhalte folgt der Frühförderforschung zur Mathematik:</p>
  ${punkte([
    ['Das Entwicklungsmodell von Krajewski', '(Grundlage des Tests MBK 0 für 3- bis 6-Jährige): erst Mengen unterscheiden und Zahlwörter aufsagen, dann Zahlwörter mit genauen Mengen verbinden, dann Mengen zerlegen und vergleichen.'],
    ['Die Preschool Numeracy Scales', 'von Purpura und Lonigan (2015): Das Anzahlkonzept („Wie viele?“, „Gib mir drei“) sagt spätere Mathe-Leistung am besten voraus. Darum ist Zahl und Menge der Kern.'],
    ['Studien zur Sprache der Mathematik', '(Hornburg und andere 2018; Meta-Analyse von Peng und andere 2020): Wer Wörter wie „mehr“, „hinter“ oder „zwischen“ versteht, rechnet später leichter. Die Eule übt diese Wörter mit.'],
    ['Die mitlernende Einstufung', 'arbeitet nach dem Elo-Verfahren wie Rekentuin (Math Garden) aus den Niederlanden. Zuerst schafft Ihr Kind etwa die Hälfte der Aufgaben, danach etwa vier von fünf.'],
  ])}
  <p class="titel">Fünf Perspektiven</p>
  <p>Jede Fähigkeit kommt aus bis zu fünf Richtungen: <b>Machen</b> (selbst legen oder ziehen), <b>Erkennen</b> (das Richtige antippen), <b>Vorhersagen</b> (sagen, was gleich passiert), <b>Prüfen</b> (die Eule behauptet etwas, stimmt das?) und <b>Anwenden</b> (dasselbe in einer neuen Lage). Als gekonnt gilt etwas erst, wenn es aus mehreren Richtungen und in zwei verschiedenen Situationen klappt. So lernt Ihr Kind Verstehen statt Auswendig.</p>
  <p class="titel">Ganzheitlich lernen</p>
  <p>Mathe ist mehr als Zählen. Die Eulentour deckt vier Bereiche ab: Zahl und Menge, Muster, Raum und Form, Größen und Messen. Dazu kommen Sprache, kleine Geschichten und Muster, die Ihr Kind über Tage selbst entdeckt. Gekonntes kommt nach 2, 7, 21 und 60 Tagen kurz wieder, damit es bleibt. Und weil der Alltag der beste Lernort ist, endet der Tag mit der müden Eule, nicht mit noch einer Runde.</p>`;

export const GUT_ZU_WISSEN = punkte([
  ['Ton an, Handy quer.', 'Die Eule spricht alles, denn Ihr Kind muss nicht lesen. Ohne Ton geht es nicht. Auf dem Handy spielt man im Querformat.'],
  ['Auf den Home-Bildschirm legen.', 'Ohne Internet läuft das Spiel schon nach dem ersten Besuch. Liegt es auf dem Home-Bildschirm, behält der Browser die Daten eher dauerhaft.'],
  ['Jedes Kind tippt auf seine eigene Karte.', 'Sonst landet der Lernstand beim falschen Geschwisterkind.'],
  ['So läuft ein Tag.', 'Nach der Spielzeit wird die Eule müde, frühestens nach dem zweiten Ort. „Bis morgen“ beendet den Tag. Das Haus unten links führt jederzeit zurück zur Startseite, der Tag geht beim nächsten Tipp weiter.'],
  ['Nichtstun ist kein Fehler.', 'Wer nichts tippt, schaut zu, und die Szene läuft weiter. Die erste Antwort zählt, darum bitte nicht vorsagen. Nach einem Fehler hilft die Eule selbst.'],
  ['Der Lernstand ist eine Schätzung, kein Test.', '„Kann schon“ ist am Anfang zum Teil eine Annahme nach dem Alter. Die Eule prüft das beim Spielen nach, nach ein paar Tagen wird das Bild genauer. Wird die Antwortzeit kürzer, sitzt das Wissen fester. Schneller muss Ihr Kind aber nicht werden.'],
  ['Schulkind (7 bis 9 Jahre).', 'Es übt im Klassenzimmer den Stoff der 3. Klasse und hat ein Notenheft. Über „Zur Eule (Vorschule)“ darf es auch bei der Eule spielen. Beides wird getrennt gewertet. Klasse 1, 2 und 4 kommen bald.'],
]);

export const DATENSCHUTZ = `<p>Die Eulentour hat kein Konto auf einem Server. Name, Alter und Lernstand Ihres Kindes liegen nur im Browser auf diesem Gerät. Nichts davon wird verschickt.</p>
  ${punkte([
    ['Kein Login, keine Werbung, keine Auswertung von außen.', 'Es gibt keine E-Mail-Adresse und kein Passwort.'],
    ['Die Eule spricht mit der Stimme Ihres Geräts.', 'Das Spiel nimmt dafür am liebsten eine Stimme, die auf dem Gerät selbst läuft.'],
    ['Ihr Kind sieht den Elternbereich nicht.', 'Davor steht eine kleine Rechenaufgabe. Danach bleibt der Bereich fünf Minuten offen.'],
    ['Sichern lohnt sich.', 'Unter „Sicherung und Konto“ laden Sie eine Sicherungsdatei herunter und später wieder hoch, auch auf einem neuen Gerät. Tippen Sie dort auch auf „Dauerhaft speichern“, damit der Browser die Daten nicht von selbst löscht.'],
    ['Achtung:', 'Wenn Sie die Browserdaten löschen, ist auch die Eulentour weg. Dann hilft nur die Sicherungsdatei.'],
  ])}`;

// Die Abschnitte als Liste zum Aufklappen. daten: der Abschnitt „Sicherung und Konto“ (js/quer/elterndaten.js),
// offen, solange noch kein Kind angelegt ist, weil er dann das Einzige zum Tun ist.
export function hilfeHtml(daten, datenOffen = false) {
  const teil = (titel, innen, offen = false) => `<details${offen ? ' open' : ''}><summary>${titel}</summary><div class="innen">${innen}</div></details>`;
  return `<h3>Hilfe &amp; Infos</h3><div class="hilfe">${teil('Über die App', UEBER_DIE_APP)}${teil('Gut zu wissen beim Spielen', GUT_ZU_WISSEN)}${teil('Datenschutz', DATENSCHUTZ)}${teil('Sicherung und Konto', daten, datenOffen)}</div>`;
}

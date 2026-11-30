# Review vom 30.11.2026: Passen Konzept und Leitfäden zum Spiel?

> **Momentaufnahme.** Dieses Review beschreibt den Stand zum Zeitpunkt der Prüfung. Danach geändert: Das Fertig-Zeichen ist ein Weiter-Knopf mit Pfeil statt einer Klingel, der Teller der Eule ist rot statt orange, bei Ja/Nein gibt es kein Lösungsschild, und dazugekommen sind der zweite Versuch, Ziehen, die Geschichten an jedem Ort und das geheime Baumhaus. Der aktuelle Stand steht in [prototyp.md](prototyp.md) und im [UX-Leitfaden](ux-leitfaden.md).

Geprüft wurden alle Regeln aus dem [Konzept](../KONZEPT.md), dem [UX-Leitfaden](ux-leitfaden.md), dem [Gestaltungsleitfaden](gestaltung.md) und den [Entscheidungen](entscheidungen.md) gegen den Code und das laufende Spiel. Das [erste Review](review-2026-11-30.md) war vor dem ersten Code und prüfte die Dokumente nur untereinander.

## Ergebnis in einem Satz

Der Kern stimmt: Ablauf einer Frage, Zeichen, Stille, Rückmeldung, Elternbereich, Sitzungsende und Technik folgen den Dokumenten. Vier kleine Lücken im Spiel sind behoben, neun Stellen in den Dokumenten nachgezogen, und drei größere Punkte aus Konzept und Leitfaden fehlen im Spiel noch.

## Was übereinstimmt

| Regel | Quelle | Im Spiel |
|---|---|---|
| Erst die Eule, dann das Zeichen, dann das Kind; vorher zählt kein Tippen | Konzept 20, UX 4 | ja; der Boden unter der Figur leuchtet, sie hebt den Kopf, dazu ein Ton |
| Tipp auf die Eule wiederholt; Stille nach 6, 14, 34 und 42 Sekunden | Konzept 12, UX 5 | ja |
| Nichtstun und Antworten mit Hilfe zählen nicht | Konzept 12, Bauplan 6 | ja |
| Kein Zeichen für falsch, die Eule zeigt die Lösung | E18, Gestaltung 5 | ja |
| Keine Punkte, Sterne, Zähler | E17, UX 6 | ja |
| Die Eule macht jede neue Fähigkeit einmal vor; jede Antwortform wird einmal erklärt | E31, UX 12 | ja |
| Fertig-Zeichen ist eine Klingel, die sich selbst meldet | UX 4, Gestaltung 5 | ja |
| Feste Plätze: Eule links, Figur rechts, Karte oben links, Antworten oben Mitte | UX 9, Gestaltung 3 | ja |
| Querformat auch bei Hochkant, Vollbild beim ersten Tipp | UX 9 | ja |
| Zehn Minuten, natürliches Ende, schlafende Eule ohne Uhr | Konzept 7, UX 10 | ja; Zeitlimit für Eltern abschaltbar |
| Elternsperre mit Zahlwörtern; Profile anlegen, ändern, löschen; Lernstand in Alltagssprache; Satz und Vorschlag je Ort; Sitzungslänge; Lautstärke | UX 11, E21 | ja |
| Zehnerfeld-Teller, sechs Figuren, Halstuch für Geschwister | Gestaltung 2, 3 | ja |
| Muster unterscheiden sich in Farbe und Form (Kreis, Quadrat, Dreieck) | UX 8, Gestaltung 6 | ja |
| Gelb nur für „hier geht es weiter“ | Gestaltung 5 | ja |
| „Bewegung reduzieren“ wird beachtet | UX 8 | ja |
| Nur statische Dateien, ohne Server, Lernstand nur auf dem Gerät, läuft ohne Netz | Konzept 26 bis 28 | ja |
| Ein Würfel zeigt nie mehr als sechs | Gestaltung 3 | ja, mit Test |

## Im Spiel behoben

| Nr. | Regel | Vorher | Jetzt |
|---|---|---|---|
| 1 | Beim ersten Besuch stellt die Eule den Ort mit einem Satz vor (UX 12). | Nur das Picknick, bei der Einstufung. | Alle sieben Orte, je einmal: „Wir decken den Tisch!“, „Wir gehen zum Teich!“ usw. |
| 2 | Am Ende sagt die Eule, was heute schön war (UX 10). | Immer „Das war schön heute.“ | Je Ort: „Das Picknick war schön!“, „Schön gebaut heute!“ usw. |
| 3 | Ein Tipp auf die schlafende Eule lässt sie blinzeln (UX 10). | Nichts passierte. | Sie öffnet kurz die Augen und schläft weiter. |
| 4 | Kein Ziel in den äußeren 5 mm (UX 3). | Der Kartenknopf begann etwa 3 mm vom Rand. | Er ist eingerückt. Das Zeichen für Eltern bleibt am Rand, weil Kinder es gerade nicht treffen sollen. |

## In den Dokumenten nachgezogen

| Nr. | Stelle | Was nicht passte | Entscheidung |
|---|---|---|---|
| 5 | Gestaltung 3, Bildunterschriften | Sätze im alten, langen Stil („Die Eule hat Hunger. Gib ihr drei Kekse.“) | Neue Sätze nach den Regeln aus [fragen.md](fragen.md). |
| 6 | Gestaltung 3 und 5 | Farbige Teller, Sprechblase und Keks-Karten fehlten. | Ergänzt. |
| 7 | UX 8, Gestaltung 6: Farbe nie das einzige Merkmal | Die Eule nennt Teller jetzt nach der Farbe. | Die Teller unterscheiden sich auch durch Platz und Figur. Orange und Blau sind bei Rot-Grün-Schwäche gut zu trennen; den lila Teller nennt die Eule nie allein über die Farbe. |
| 8 | UX 6: falsch höchstens fünf Sekunden | Nachzählen von zehn Keksen dauert länger. | Gewollt: Das Kind zählt mit. Der Satz danach bleibt kurz. |
| 9 | UX 10: Mit einem Profil ist es sofort gewählt | Der Start zeigt auch dann die Figur. | So lassen: Dort liegt das Elternzeichen, und das Antippen der eigenen Figur ist ein kurzer, fester Einstieg. |
| 10 | Gestaltung 4: Figur auf der Karte, wo das Kind zuletzt war | Sie steht immer an derselben Stelle. | So lassen: Das Kind findet sich sofort. |
| 11 | Gestaltung 7: Figuren atmen leicht | Nicht gebaut. | Gestrichen: Ständige Bewegung lenkt ab (E17) und kostet auf günstigen Handys Kraft (27). |
| 12 | Gestaltung 7: Getipptes wird größer und federt | Das Spiel zeigt die Reaktion anders. | Beschrieben, wie es ist: Leuchten, Bewegen, leises Klicken. |
| 13 | E28: Schnellprobe | Acht Fragen sind von der Schnellprobe ausgenommen. | In E28 ergänzt. |

## Noch offen

| Nr. | Regel | Stand | Vorschlag |
|---|---|---|---|
| A | **Die Eule macht Gemeistertes selbst, auch in anderen Orten** (Konzept 23, E16) | Nicht gebaut. Hat ein Kind an einem Ort nichts Neues, spielt es dort Bekanntes ohne Wertung. | Der größte Unterschied zwischen Konzept und Spiel. Vorschlag: Ist Zählen gemeistert, zählt die Eule bei anderen Fragen selbst vor, statt das Kind zählen zu lassen. Das verkürzt die Aufgaben spürbar. |
| B | **Ziehen als zweiter Weg** (UX 2) | Seit 30.11.2026 gebaut für Dinge auf Tellern und im Korb; Stöcke, Türme, Perlen und Spielsteine noch nur per Tippen. | Vorschulkinder versuchen oft von sich aus zu ziehen. Wenn ein Ziehen ins Leere geht, wirkt das Spiel kaputt. Ziehen eines Kekses auf einen Teller nachrüsten. |
| C | **Lautsprecher-Bild beim ersten Start** (UX 7) | Nicht gebaut. | Ohne Ton versteht ein Kind kaum etwas. Ein großes Lautsprecher-Bild beim ersten Start, bis die Eule gesprochen hat. |
| D | Tippflächen 15 mm (UX 3) | Kekse sind etwa 8 mm groß. | Bekannt; im Test mit Kindern prüfen. |
| E | Prüfliste mit Kindern (UX 13, Gestaltung 10) | Klingel und Teller sind beantwortet, der Rest offen. | Beim nächsten Spiel mit Kindern abarbeiten. |
| F | Echte Sprachaufnahmen (Gestaltung 8) | Sprachausgabe des Geräts. | Meilenstein 6. |

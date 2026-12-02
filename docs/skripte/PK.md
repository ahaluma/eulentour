# Skript PK: das Picknick nach dem freigegebenen Verlauf

Station Picknickwiese. Alle Teile, Fassungen und Sätze stehen im [Verlauf](../picknick-verlauf.md), der für die Wiese allem anderen vorgeht. Diese Seite sagt nur, wo was im Code steht und was Paket Q3 davon baut. Grundlage ist Abschnitt 13 im [Bauplan](../neubau.md).

**Anlass:** Eule, Spieler und höchstens ein Gast machen Picknick.

**Anfangszustand:** Eine leere Wiese mit Baum und Mülleimer. Alle warten links außerhalb des Bildes, jeder mit Rucksack, die Eule dazu mit dem Korb, einer mit der gerollten Decke.

**Endzustand:** Die Wiese ist leer wie am Anfang. Teller und Becher sind in den Rucksäcken, Tablett und Dose im Korb, die Tücher im Mülleimer, die Decke ist eingerollt. Wer weitergeht, ist nach rechts aus dem Bild gelaufen, wer heimgeht, nach links.

## Teile und Dateien

| Teil im Verlauf | Teil im Code | Datei | Ansicht | In Q3 |
| --- | --- | --- | --- | --- |
| 1 Ankommen und Platz finden | `ankommen` | `teile/ankommen.js` | weit | alle vier Fassungen |
| 2 Decke, hinsetzen | `decke` | `teile/ankommen.js` | weit, am Ende die Fahrt nach nah | alle drei Fassungen |
| 2 Auspacken, Saft | `auspacken` | `teile/auspacken.js` | nah | je drei Fassungen |
| 3 Das Tablett | `tablett` | `teile/auspacken.js` | nah | alle vier Fassungen |
| 4 bis 6 Erste Frage, verteilen, Gespräch | `teilen` | `teile/essen.js` | nah | nur die Kurzform: Die Eule verteilt reihum, ohne Fragen. Der Rest kommt mit Q4 |
| 7 Einigen und essen | `essen` | `teile/essen.js` | nah | Einigen A und D, B steht bereit (N66); Appetit und der Satz danach in allen Fassungen |
| 8 Aufräumen | `aufraeumen` | `teile/aufraeumen.js` | nah, ab den Tüchern weit | alle Fassungen |
| 9 Weitergehen | `weiter` | `teile/aufraeumen.js` | weit | alle vier Fassungen |

Der Rahmen steht in `js/stationen/picknick/verlauf.js`, was ein Besuch auslost und sich merkt in `besuch.js`, die Sätze wörtlich aus dem Verlauf in `saetze.js` (Schlüssel: Teil, Fassung, Zeile, etwa `ankommen.A1`). `teile/bau.js` baut aus den Fassungen die Zeilen. Im Skript heißen die Sprecher E (Eule), S (Figur des Spielers) und G (Gast).

## Was ein Besuch auslost

- Kekse oder Weintrauben, nie dreimal hintereinander dasselbe. Zehn bis zwanzig Stück.
- Für jeden Teil eine Fassung, nie dieselbe wie beim letzten Besuch. Das steht im Lernstand unter `welt.picknick.fassungen`.
- Wer die Decke trägt, folgt aus der Fassung von Teil 2: A der Gast (ohne Gast die Eule), B die Eule, C der Spieler.
- Ob der Gast am Ende mitkommt oder heimgeht, folgt aus der Fassung von Teil 9: nur in D geht er heim.

## Handgriffe des Spielers

Ein Handgriff ist keine Frage und wird nicht gewertet. Das Ziel hat den gelben Ring und ist mindestens 60 Pixel groß. Tut das Kind fünf Sekunden nichts, geht es von allein weiter.

| Wo | Was das Kind tut | Was dann geschieht |
| --- | --- | --- |
| Decke, Fassung A | tippt die umgeschlagene Ecke an | Seine Figur zieht die Ecke glatt |
| Decke, Fassung C | tippt die Rolle an, die seine Figur trägt | Die Decke rollt sich aus |
| Auspacken | tippt seinen Rucksack an | Teller und Becher kommen heraus |
| Essen | tippt seinen Teller an | Seine Figur isst |
| Aufräumen | tippt Teller und Becher an | Sie wandern in den Rucksack |
| Tücher, Fassung A und B | zieht jedes Tuch zum Mülleimer | Hört es auf, trägt jemand den Rest hin (N67) |

## Prüfliste des Leitfadens

| Punkt | Ergebnis |
| --- | --- |
| Jede Zeile hat eine sichtbare Reaktion | ja. Ohne eigene Reaktion schaut der Nächste am Platz den Sprecher an (`teile/bau.js`) |
| In „Tut“ handelt eine Figur | ja, der Ablauf prüft es beim Laufen |
| Nichts erscheint aus dem Nichts | ja: Teller und Becher kommen aus dem Rucksack, Tablett, Dose, Flasche und Tücher aus dem Korb, die Stücke aus der Dose |
| Alles läuft nacheinander | ja |
| Grundverlauf ohne Spieler | ja, von der leeren Wiese bis zur leeren Wiese (Test) |
| Kein Urteil, keine Laute, höchstens zehn Wörter | ja (Test über alle Sätze) |
| Der Name fällt nur bei Fragen an den Spieler | ja: In Q3 fragt niemand den Spieler etwas, der Name fällt nie (Test) |
| Jeder Satz steht wörtlich im Verlauf | ja (Test gegen `docs/picknick-verlauf.md`) |
| Anfangs- und Endzustand stimmen | ja, `ende` im Rahmen wirft sonst |
| Stellen, Zweige, Wertung | entfällt in Q3, es gibt keine Frage |

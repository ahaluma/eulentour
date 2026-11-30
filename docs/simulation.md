# Simulation: Tragen die Regeln?

Sieben simulierte Kinder haben je 30 Mal den ganzen Kern durchgespielt, also alle 36 Kernfähigkeiten in 60 Lernschritten. Die Zahlen sind Mittelwerte (Median). Erzeugt mit `node werkzeuge/simuliere.mjs --md`, mit festem Zufall, sodass jeder Lauf dasselbe ergibt.

**Wichtig:** Die Kinder sind ein Rechenmodell, keine echten Kinder. Wie schnell ein Kind wirklich lernt, weiß niemand vorher. Die Simulation zeigt deshalb verlässlich, **ob die Regeln zusammenpassen** und wie sich Kinder **im Vergleich** unterscheiden. Die absoluten Zahlen, vor allem die Zahl der Sitzungen, sind nur eine grobe Größenordnung.

## Ergebnis

| Kind | Sitzungen bis alles gemeistert | Fragen | Fragen pro Sitzung | Richtig insgesamt | Richtig in den ersten zehn Sitzungen | Sitzungen mit 70 bis 90 % richtig | Rückfälle | Hängt fest |
|---|---|---|---|---|---|---|---|---|
| 3 Jahre, Anfang, lernt mittel | 49 | 1324 | 27 | 80 % | 80 % | 70 % | 11 | nie |
| 3 Jahre, Anfang, lernt langsam | 59 | 1598 | 27 | 72 % | 73 % | 54 % | 24 | nie |
| 4 Jahre, altersgemäß, lernt mittel | 43 | 1146 | 27 | 82 % | 84 % | 71 % | 10 | nie |
| 4 Jahre, weit voraus, lernt schnell | 31 | 822 | 27 | 94 % | 96 % | 22 % | 3 | nie |
| 5 Jahre, altersgemäß, lernt mittel | 31 | 832 | 27 | 88 % | 88 % | 61 % | 6 | nie |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | 65 | 1704 | 27 | 68 % | 67 % | 45 % | 42 | nie |
| 6 Jahre, altersgemäß, lernt schnell | 18 | 462 | 26 | 95 % | 94 % | 16 % | 5 | nie |

„Alles gemeistert“ heißt: jede Kernfähigkeit gemeistert und keine nur angenommen. Ein Rückfall ist eine gemeisterte Fähigkeit, die bei einer Wiederholung misslingt und wieder geübt wird.

## Was trägt

1. **Kein Kind hängt fest.** In 210 Läufen gab es keine Sitzung ohne passende Frage. Die Vorstufen, die Orte und die Regel „ruht bis zur nächsten Sitzung“ blockieren sich nicht.
2. **Jedes Kind meistert den Kern,** auch das langsamste.
3. **Für Kinder, die altersgemäß starten, stimmt die Erfolgsquote.** Sie liegt bei 80 bis 88 %, das Ziel sind etwa 80 % (Konzept 21).
4. **Eine Sitzung von zehn Minuten trägt etwa 27 Fragen.**

## Was nicht trägt

| Nr. | Befund | Vorschlag |
|---|---|---|
| 1 | **Kinder, die weiter sind als ihr Alter, sind unterfordert.** Das vierjährige Kind auf dem Stand von fünfeinhalb hat 94 % richtig, in den ersten zehn Sitzungen 96 %. Die Einstufung kennt nur das Alter und zwei Handlungen. Alles andere muss das Kind Schritt für Schritt durch drei Perspektiven und zwei Sitzungen beweisen, auch wenn es das längst kann. | **Schnellprobe:** Beantwortet ein Kind die erste Frage einer neuen Fähigkeit gleich in der schwersten Form richtig (Vorhersagen oder Anwenden), gilt sie als angenommen und wird nur noch einmal nachgeprüft. |
| 2 | **Kinder, die weniger können als ihr Alter vermuten lässt, sind überfordert.** Das fünfjährige Kind mit wenig Vorerfahrung hat nur 68 % richtig und 42 Rückfälle. Sieben der 21 Annahmen aus dem Alter waren falsch, und jede kostet einen Fehler, bis das Spiel sie bemerkt. | **Alter vorsichtiger nutzen:** nur annehmen, was zwei Jahre unter dem Alter liegt, statt ein Jahr. Zusammen mit der Schnellprobe kostet das gute Kinder kaum Zeit. |
| 3 | **Ein einziger Fehler bei einer Wiederholung wirft die Fähigkeit zurück.** Bei 60 Lernschritten und vier Wiederholungen je Schritt trifft das auch Kinder, die es können, durch bloßes Vertippen: 3 bis 11 Rückfälle auch bei Kindern, die gut mitkommen. | **Zweite Chance:** Nach einem Fehler kommt die Fähigkeit in derselben oder der nächsten Sitzung noch einmal in einer anderen Lage. Erst der zweite Fehler wirft sie zurück. |
| 4 | **Der Weg ist länger als im Bauplan geschätzt.** Dort standen 20 bis 30 Sitzungen für ein Kind, das bei null anfängt. Die Simulation braucht für die Dreijährigen 49 bis 59, also sieben bis acht Wochen bei täglichem Spielen. | Die Vorschläge 1 bis 3 verkürzen das. Danach neu messen. Ein dreijähriges Kind soll ohnehin nicht in sieben Wochen den Stoff bis zur Einschulung lernen; für es zählt, dass jede Sitzung passt. |

## Annahmen des Modells

- Ein Kind kann jeden Lernschritt zu einem Anteil zwischen 0 und 1. Zu Beginn hängt das davon ab, wie weit der Schritt über oder unter seinem Stand liegt.
- Jede Frage mit Rückmeldung bringt das Kind ein Stück weiter: je nach Tempo 8, 15 oder 25 % des Wegs, der noch fehlt. Fehlen die Vorstufen, ist es ein Drittel davon.
- Vorhersagen, Prüfen und Anwenden sind schwerer als Machen und Erkennen.
- Raten gelingt bei Ja/Nein und Auswahl aus zwei zur Hälfte, bei Auswahl aus drei zu einem Drittel, bei Handlungen fast nie.
- Auch wer etwas kann, vertippt sich in 3 % der Fälle. Pro Tag vergisst das Kind 0,3 %.
- Das Kind spielt jeden Tag eine Sitzung. In der Hälfte der Fälle folgt es dem Ortsvorschlag der Eule, sonst wählt es zufällig.
- Eine Handlung dauert 25 Sekunden, eine Auswahl 15, Ja/Nein 12. Eine neue Handlung der Eule kostet 8 Sekunden.

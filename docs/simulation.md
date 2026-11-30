# Simulation: Tragen die Regeln?

Sieben simulierte Kinder haben je 30 Mal den ganzen Kern durchgespielt, also alle 36 Kernfähigkeiten in 60 Lernschritten. Die Zahlen sind Mittelwerte (Median). Erzeugt mit `node werkzeuge/simuliere.mjs --md`, mit festem Zufall, sodass jeder Lauf dasselbe ergibt.

**Wichtig:** Die Kinder sind ein Rechenmodell, keine echten Kinder. Wie schnell ein Kind wirklich lernt, weiß niemand vorher. Die Simulation zeigt deshalb verlässlich, **ob die Regeln zusammenpassen** und wie sich Kinder **im Vergleich** unterscheiden. Die absoluten Zahlen, vor allem die Zahl der Sitzungen, sind nur eine grobe Größenordnung.

Der erste Lauf hat vier Schwächen gezeigt. Daraus sind die Regeln E28 bis E30 entstanden ([entscheidungen.md](entscheidungen.md), Abschnitt 9). Dieser Bericht zeigt den Stand mit den neuen Regeln und den Vergleich mit vorher.

## Ergebnis mit den neuen Regeln

| Kind | Sitzungen bis alles gemeistert | Fragen | Richtig insgesamt | Richtig in den ersten zehn Sitzungen | Fragen zu längst Bekanntem | Rückfälle | Hängt fest |
|---|---|---|---|---|---|---|---|
| 3 Jahre, Anfang, lernt mittel | 48 | 1293 | 78 % | 76 % | 0 | 6 | nie |
| 3 Jahre, Anfang, lernt langsam | 59 | 1584 | 69 % | 72 % | 0 | 10 | nie |
| 4 Jahre, altersgemäß, lernt mittel | 41 | 1093 | 81 % | 83 % | 63 | 8 | nie |
| 4 Jahre, weit voraus, lernt schnell | 21 | 534 | 92 % | 92 % | 173 | 5 | nie |
| 5 Jahre, altersgemäß, lernt mittel | 28 | 731 | 86 % | 88 % | 108 | 7 | nie |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | 55 | 1467 | 69 % | 72 % | 0 | 12 | nie |
| 6 Jahre, altersgemäß, lernt schnell | 13 | 343 | 95 % | 94 % | 173 | 3 | nie |

„Alles gemeistert“ heißt: jede Kernfähigkeit gemeistert und keine nur angenommen. Ein Rückfall ist eine gemeisterte Fähigkeit, die wieder geübt werden muss. „Fragen zu längst Bekanntem“ sind Fragen zu Lernschritten, die das Kind schon vor dem ersten Spiel sicher konnte.

## Vorher und nachher

| Kind | Sitzungen | Richtig | Rückfälle |
|---|---|---|---|
| 3 Jahre, Anfang, lernt mittel | 49 → 48 | 80 → 78 % | 11 → 6 |
| 3 Jahre, Anfang, lernt langsam | 59 → 59 | 72 → 69 % | 24 → 10 |
| 4 Jahre, altersgemäß, lernt mittel | 43 → 41 | 82 → 81 % | 10 → 8 |
| 4 Jahre, weit voraus, lernt schnell | 31 → 21 | 94 → 92 % | 3 → 5 |
| 5 Jahre, altersgemäß, lernt mittel | 31 → 28 | 88 → 86 % | 6 → 7 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | 65 → 55 | 68 → 69 % | 42 → 12 |
| 6 Jahre, altersgemäß, lernt schnell | 18 → 13 | 95 → 95 % | 5 → 3 |

## Was die neuen Regeln gebracht haben

1. **Starke Kinder kommen schneller an ihre Grenze (E28).** Das vierjährige Kind, das weit voraus ist, braucht 21 statt 31 Sitzungen und bekommt nur noch halb so viele Fragen zu Dingen, die es längst kann (173 statt 342). Das sechsjährige braucht 13 statt 18 Sitzungen.
2. **Falsche Annahmen aus dem Alter kosten viel weniger (E29).** Das fünfjährige Kind mit wenig Vorerfahrung hat 12 statt 42 Rückfälle und braucht 55 statt 65 Sitzungen.
3. **Vertipper werfen kaum noch zurück (E30).** Bei den langsam lernenden Kindern sinken die Rückfälle auf weniger als die Hälfte.
4. **Kein Kind hängt fest,** und jedes meistert den Kern. Das gilt weiter für alle 210 Läufe.
5. **Für Kinder, die altersgemäß starten, stimmt die Erfolgsquote weiter:** 78 bis 86 %, das Ziel sind etwa 80 % (Konzept 21).

## Was offen bleibt

| Nr. | Befund | Einordnung und Vorschlag |
|---|---|---|
| 1 | **Langsam lernende Kinder liegen bei 69 % richtig,** also unter dem Ziel von 80 %. Die Regeln können das nicht mehr verbessern: Die Kinder bekommen schon die leichteste offene Frage. | Das Spiel lehrt bisher nur über die Rückmeldung nach der Antwort. **Vorschlag: Die Eule macht jede neue Fähigkeit einmal vor, bevor sie das erste Mal fragt.** Dann ist schon die erste Antwort kein Raten. Das ist eine Entscheidung für die Gestaltung der Szenen, keine Rechenregel. |
| 2 | **Starke Kinder haben weiter über 90 % richtig.** | Das ist zum großen Teil gewollt: Wer etwas kann, antwortet richtig. Entscheidend ist, wie schnell das Kind zu Neuem kommt, und das ist jetzt deutlich schneller. Die verbleibenden Fragen zu Bekanntem sind Nachprüfungen und die Wiederholungen nach 2, 7, 21 und 60 Tagen. |
| 3 | **Der Weg für Dreijährige bleibt lang:** 48 bis 59 Sitzungen. Im Bauplan standen 20 bis 30. | Ein dreijähriges Kind soll nicht in zwei Monaten den Stoff bis zur Einschulung lernen. Für es zählt, dass jede Sitzung passt. Die Schätzung im Bauplan war zu knapp. |

## Annahmen des Modells

- Ein Kind kann jeden Lernschritt zu einem Anteil zwischen 0 und 1. Zu Beginn hängt das davon ab, wie weit der Schritt über oder unter seinem Stand liegt.
- Jede Frage mit Rückmeldung bringt das Kind ein Stück weiter: je nach Tempo 8, 15 oder 25 % des Wegs, der noch fehlt. Fehlen die Vorstufen, ist es ein Drittel davon.
- Vorhersagen, Prüfen und Anwenden sind schwerer als Machen und Erkennen.
- Raten gelingt bei Ja/Nein und Auswahl aus zwei zur Hälfte, bei Auswahl aus drei zu einem Drittel, bei Handlungen fast nie.
- Auch wer etwas kann, vertippt sich in 3 % der Fälle. Pro Tag vergisst das Kind 0,3 %.
- Das Kind spielt jeden Tag eine Sitzung. In der Hälfte der Fälle folgt es dem Ortsvorschlag der Eule, sonst wählt es zufällig.
- Eine Handlung dauert 25 Sekunden, eine Auswahl 15, Ja/Nein 12. Eine neue Handlung der Eule kostet 8 Sekunden.

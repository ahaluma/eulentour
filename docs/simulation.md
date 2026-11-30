# Simulation: Tragen die Regeln?

Sieben simulierte Kinder haben je 30 Mal den ganzen Kern durchgespielt, also alle 36 Kernfähigkeiten in 60 Lernschritten. Die Zahlen sind Mittelwerte (Median). Erzeugt mit `node werkzeuge/simuliere.mjs --md`, mit festem Zufall, sodass jeder Lauf dasselbe ergibt.

**Wichtig:** Die Kinder sind ein Rechenmodell, keine echten Kinder. Wie schnell ein Kind wirklich lernt, weiß niemand vorher. Die Simulation zeigt deshalb verlässlich, **ob die Regeln zusammenpassen** und wie sich Kinder **im Vergleich** unterscheiden. Die absoluten Zahlen, vor allem die Zahl der Sitzungen, sind nur eine grobe Größenordnung.

Der erste Lauf hat vier Schwächen gezeigt. Daraus sind die Regeln E28 bis E31 entstanden ([entscheidungen.md](entscheidungen.md), Abschnitt 9). Dieser Bericht zeigt den Stand mit den neuen Regeln und den Vergleich mit vorher.

## Ergebnis mit den neuen Regeln

| Kind | Sitzungen bis alles gemeistert | Fragen | Richtig insgesamt | Richtig in den ersten zehn Sitzungen | Fragen zu längst Bekanntem | Rückfälle | Hängt fest |
|---|---|---|---|---|---|---|---|
| 3 Jahre, Anfang, lernt mittel | 46 | 1210 | 81 % | 80 % | 0 | 10 | nie |
| 3 Jahre, Anfang, lernt langsam | 57 | 1502 | 71 % | 75 % | 0 | 9 | nie |
| 4 Jahre, altersgemäß, lernt mittel | 40 | 1036 | 83 % | 85 % | 64 | 8 | nie |
| 4 Jahre, weit voraus, lernt schnell | 20 | 493 | 93 % | 93 % | 177 | 5 | nie |
| 5 Jahre, altersgemäß, lernt mittel | 26 | 671 | 88 % | 89 % | 107 | 7 | nie |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | 54 | 1391 | 72 % | 74 % | 0 | 11 | nie |
| 6 Jahre, altersgemäß, lernt schnell | 14 | 338 | 95 % | 95 % | 177 | 3 | nie |

„Alles gemeistert“ heißt: jede Kernfähigkeit gemeistert und keine nur angenommen. Ein Rückfall ist eine gemeisterte Fähigkeit, die wieder geübt werden muss. „Fragen zu längst Bekanntem“ sind Fragen zu Lernschritten, die das Kind schon vor dem ersten Spiel sicher konnte.

## Vorher und nachher

Jede Zelle zeigt drei Stände: die ersten Regeln, dann mit E28 bis E30, dann zusätzlich mit dem Vormachen (E31).

| Kind | Sitzungen | Richtig | Rückfälle |
|---|---|---|---|
| 3 Jahre, Anfang, lernt mittel | 49 → 48 → 46 | 80 → 78 → 81 % | 11 → 6 → 10 |
| 3 Jahre, Anfang, lernt langsam | 59 → 59 → 57 | 72 → 69 → 71 % | 24 → 10 → 9 |
| 4 Jahre, altersgemäß, lernt mittel | 43 → 41 → 40 | 82 → 81 → 83 % | 10 → 8 → 8 |
| 4 Jahre, weit voraus, lernt schnell | 31 → 21 → 20 | 94 → 92 → 93 % | 3 → 5 → 5 |
| 5 Jahre, altersgemäß, lernt mittel | 31 → 28 → 26 | 88 → 86 → 88 % | 6 → 7 → 7 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | 65 → 55 → 54 | 68 → 69 → 72 % | 42 → 12 → 11 |
| 6 Jahre, altersgemäß, lernt schnell | 18 → 13 → 14 | 95 → 95 → 95 % | 5 → 3 → 3 |

## Was die neuen Regeln gebracht haben

1. **Starke Kinder kommen schneller an ihre Grenze (E28).** Das vierjährige Kind, das weit voraus ist, braucht 20 statt 31 Sitzungen und bekommt nur noch halb so viele Fragen zu Dingen, die es längst kann (177 statt 342). Das sechsjährige braucht 14 statt 18 Sitzungen.
2. **Falsche Annahmen aus dem Alter kosten viel weniger (E29).** Das fünfjährige Kind mit wenig Vorerfahrung hat 11 statt 42 Rückfälle und braucht 54 statt 65 Sitzungen.
3. **Vertipper werfen kaum noch zurück (E30).** Bei den langsam lernenden Kindern sinken die Rückfälle auf weniger als die Hälfte.
4. **Kein Kind hängt fest,** und jedes meistert den Kern. Das gilt weiter für alle 210 Läufe.
5. **Für Kinder, die altersgemäß starten, stimmt die Erfolgsquote:** 81 bis 88 %, das Ziel sind etwa 80 % (Konzept 21).
6. **Das Vormachen hilft allen ein wenig (E31).** Es bringt zwei bis drei Prozentpunkte mehr richtige Antworten und spart ein bis zwei Sitzungen. Wie viel ein Kind aus einmal Zusehen lernt, ist eine Annahme: Gerechnet ist mit dem Wert von zwei Fragen mit Rückmeldung. Mit dem Wert von einer Frage sind es bei den langsamen Kindern 71 %, mit dem Wert von vier Fragen 73 %.

## Was offen bleibt

| Nr. | Befund | Einordnung und Vorschlag |
|---|---|---|
| 1 | **Langsam lernende Kinder liegen bei 71 bis 72 % richtig,** also weiter unter dem Ziel von 80 %. Das Vormachen hat das nur wenig gehoben. Diese Kinder brauchen viele Versuche, bis etwas sitzt, und in dieser Zeit ist etwa jede dritte Antwort falsch. | Was fehlt, ist Hilfe **während** des Übens, nicht nur davor. Konzept 12 sieht sie schon vor: erst ein Hinweis, dann macht die Eule den ersten Schritt vor, und eine Antwort mit Hilfe zählt nicht als Fehler. Die Simulation rechnet diese Hilfe noch nicht mit. Ob sie reicht, zeigt erst der Prototyp mit echten Kindern. |
| 2 | **Starke Kinder haben weiter über 90 % richtig.** | Das ist zum großen Teil gewollt: Wer etwas kann, antwortet richtig. Entscheidend ist, wie schnell das Kind zu Neuem kommt, und das ist jetzt deutlich schneller. Die verbleibenden Fragen zu Bekanntem sind Nachprüfungen und die Wiederholungen nach 2, 7, 21 und 60 Tagen. |
| 3 | **Der Weg für Dreijährige bleibt lang:** 46 bis 57 Sitzungen. Im Bauplan standen 20 bis 30. | Ein dreijähriges Kind soll nicht in zwei Monaten den Stoff bis zur Einschulung lernen. Für es zählt, dass jede Sitzung passt. Die Schätzung im Bauplan war zu knapp. |

## Annahmen des Modells

- Ein Kind kann jeden Lernschritt zu einem Anteil zwischen 0 und 1. Zu Beginn hängt das davon ab, wie weit der Schritt über oder unter seinem Stand liegt.
- Jede Frage mit Rückmeldung bringt das Kind ein Stück weiter: je nach Tempo 8, 15 oder 25 % des Wegs, der noch fehlt. Fehlen die Vorstufen, ist es ein Drittel davon.
- Macht die Eule eine neue Fähigkeit vor, lernt das Kind daraus so viel wie aus zwei Fragen mit Rückmeldung. Das Vormachen kostet 15 Sekunden.
- Vorhersagen, Prüfen und Anwenden sind schwerer als Machen und Erkennen.
- Raten gelingt bei Ja/Nein und Auswahl aus zwei zur Hälfte, bei Auswahl aus drei zu einem Drittel, bei Handlungen fast nie.
- Auch wer etwas kann, vertippt sich in 3 % der Fälle. Pro Tag vergisst das Kind 0,3 %.
- Das Kind spielt jeden Tag eine Sitzung. In der Hälfte der Fälle folgt es dem Ortsvorschlag der Eule, sonst wählt es zufällig.
- Eine Handlung dauert 25 Sekunden, eine Auswahl 15, Ja/Nein 12. Eine neue Handlung der Eule kostet 8 Sekunden.

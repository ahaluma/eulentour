# Simulation der neuen Welt

Erzeugt mit `node werkzeuge/simuliere-welt.mjs --md` mit festem Zufall. Jedes der sieben Kinder aus `werkzeuge/kindmodell.mjs` ([Testen](../testen.md#simulationen)) spielt je Stand drei Mal, einmal mit gemischter Vorliebe (zu 60 % der Lieblingsort, die Picknickwiese) und einmal **treu** (wählt immer die Wiese, wenn es darf). Die Zahlen sind Mediane. Die Kinder sind ein Rechenmodell; die Simulation zeigt, ob die Regeln zusammenpassen, nicht wie schnell echte Kinder lernen. Das Tempo ist vorerst kein Ziel.

**Kein Lauf ist abgebrochen.** Geprüft wird in jedem Lauf: kein Festhängen (30 Tage nichts Neues), jede offene erreichbare Fähigkeit kommt binnen 15 Spieltagen als Schritt des Kindes, keine Zwillinge und keine Fähigkeit in zwei Gewändern an einem Tag, nie zweimal derselbe Platz hintereinander, kein Vorhaben ohne Schritt des Kindes, keine Wiederholung am Platz ([Entscheidung A27](../entscheidungen.md#welt-und-tag)).

„Kern“ ist der Teil der Kernfähigkeiten, der mit den gebauten Vorhaben erreichbar ist. „Tage“ und „Antworten“ zählen bis dieser Kern gemeistert ist (zwei Gewänder, wo zwei gebaut sind).

## Schritt 1

| Kind | Vorliebe | Kern | Tage | Antworten | je Tag | richtig | Anteil Kind | Sekunden je Vorhaben | Folgefragen | Brücke kaputt | Besuche |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3 Jahre, Anfang, lernt mittel | gemischt | 28 | 126 | 451 | 3.7 | 84 % | 21 % | 53 | 0 | 0 | picknick 597 |
| 3 Jahre, Anfang, lernt langsam | gemischt | 28 | 141 | 530 | 3.8 | 75 % | 21 % | 53 | 0 | 0 | picknick 687 |
| 4 Jahre, altersgemäß, lernt mittel | gemischt | 28 | 93 | 396 | 4.2 | 85 % | 23 % | 53 | 0 | 0 | picknick 498 |
| 4 Jahre, weit voraus, lernt schnell | gemischt | 28 | 62 | 323 | 4.9 | 94 % | 27 % | 53 | 1 | 0 | picknick 370 |
| 5 Jahre, altersgemäß, lernt mittel | gemischt | 28 | 66 | 313 | 5.0 | 90 % | 26 % | 53 | 2 | 0 | picknick 357 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | gemischt | 28 | 133 | 520 | 3.9 | 77 % | 24 % | 57 | 2 | 0 | picknick 660 |
| 6 Jahre, altersgemäß, lernt schnell | gemischt | 28 | 42 | 247 | 5.9 | 96 % | 29 % | 57 | 0 | 0 | picknick 228 |
| 3 Jahre, Anfang, lernt mittel | treu | 28 | 124 | 454 | 4.1 | 84 % | 22 % | 53 | 0 | 0 | picknick 598 |
| 3 Jahre, Anfang, lernt langsam | treu | 28 | 150 | 563 | 3.8 | 74 % | 21 % | 53 | 1 | 0 | picknick 718 |
| 4 Jahre, altersgemäß, lernt mittel | treu | 28 | 99 | 396 | 3.9 | 85 % | 24 % | 53 | 0 | 0 | picknick 518 |
| 4 Jahre, weit voraus, lernt schnell | treu | 28 | 59 | 272 | 5.0 | 93 % | 26 % | 53 | 1 | 0 | picknick 332 |
| 5 Jahre, altersgemäß, lernt mittel | treu | 28 | 69 | 330 | 4.8 | 91 % | 26 % | 53 | 0 | 0 | picknick 365 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | treu | 28 | 128 | 499 | 4.0 | 75 % | 24 % | 56 | 1 | 0 | picknick 637 |
| 6 Jahre, altersgemäß, lernt schnell | treu | 28 | 55 | 273 | 5.0 | 96 % | 28 % | 56 | 0 | 0 | picknick 272 |

## Schritte 1–2

| Kind | Vorliebe | Kern | Tage | Antworten | je Tag | richtig | Anteil Kind | Sekunden je Vorhaben | Folgefragen | Brücke kaputt | Besuche |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3 Jahre, Anfang, lernt mittel | gemischt | 39 | 135 | 757 | 5.6 | 84 % | 23 % | 57 | 1 | 0 | picknick 674, teich 270 |
| 3 Jahre, Anfang, lernt langsam | gemischt | 39 | 163 | 799 | 4.9 | 76 % | 23 % | 57 | 4 | 0 | picknick 786, teich 315 |
| 4 Jahre, altersgemäß, lernt mittel | gemischt | 39 | 104 | 652 | 6.0 | 86 % | 27 % | 57 | 1 | 0 | picknick 579, teich 232 |
| 4 Jahre, weit voraus, lernt schnell | gemischt | 39 | 67 | 455 | 6.8 | 93 % | 28 % | 57 | 2 | 0 | picknick 335, teich 134 |
| 5 Jahre, altersgemäß, lernt mittel | gemischt | 39 | 91 | 514 | 5.5 | 87 % | 26 % | 57 | 4 | 0 | picknick 455, teich 183 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | gemischt | 39 | 152 | 821 | 5.8 | 75 % | 25 % | 57 | 2 | 0 | picknick 749, teich 300 |
| 6 Jahre, altersgemäß, lernt schnell | gemischt | 39 | 56 | 367 | 7.0 | 95 % | 28 % | 57 | 0 | 0 | picknick 251, teich 101 |
| 3 Jahre, Anfang, lernt mittel | treu | 39 | 131 | 723 | 5.6 | 84 % | 24 % | 57 | 1 | 0 | picknick 643, teich 257 |
| 3 Jahre, Anfang, lernt langsam | treu | 39 | 169 | 848 | 5.1 | 74 % | 23 % | 57 | 6 | 0 | picknick 870, teich 349 |
| 4 Jahre, altersgemäß, lernt mittel | treu | 39 | 116 | 666 | 5.6 | 85 % | 25 % | 57 | 1 | 0 | picknick 583, teich 233 |
| 4 Jahre, weit voraus, lernt schnell | treu | 39 | 70 | 434 | 6.2 | 93 % | 28 % | 57 | 1 | 0 | picknick 356, teich 143 |
| 5 Jahre, altersgemäß, lernt mittel | treu | 39 | 93 | 495 | 5.5 | 89 % | 26 % | 57 | 0 | 0 | picknick 451, teich 181 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | treu | 39 | 160 | 863 | 5.6 | 74 % | 25 % | 57 | 2 | 0 | picknick 780, teich 313 |
| 6 Jahre, altersgemäß, lernt schnell | treu | 39 | 59 | 376 | 6.4 | 96 % | 28 % | 57 | 1 | 0 | picknick 308, teich 123 |

## Schritte 1–3

| Kind | Vorliebe | Kern | Tage | Antworten | je Tag | richtig | Anteil Kind | Sekunden je Vorhaben | Folgefragen | Brücke kaputt | Besuche |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3 Jahre, Anfang, lernt mittel | gemischt | 51 | 128 | 997 | 7.6 | 83 % | 26 % | 62 | 1 | 0 | picknick 696, teich 255, bach 75 |
| 3 Jahre, Anfang, lernt langsam | gemischt | 51 | 156 | 1118 | 7.2 | 74 % | 25 % | 62 | 6 | 0 | picknick 824, teich 307, bach 87 |
| 4 Jahre, altersgemäß, lernt mittel | gemischt | 51 | 111 | 897 | 8.1 | 85 % | 28 % | 63 | 2 | 0 | picknick 622, teich 230, bach 64 |
| 4 Jahre, weit voraus, lernt schnell | gemischt | 51 | 76 | 599 | 8.5 | 94 % | 28 % | 59 | 0 | 0 | picknick 434, teich 155, bach 35 |
| 5 Jahre, altersgemäß, lernt mittel | gemischt | 51 | 106 | 772 | 7.4 | 88 % | 27 % | 62 | 2 | 0 | picknick 576, teich 205, bach 54 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | gemischt | 51 | 154 | 1198 | 7.1 | 72 % | 26 % | 63 | 7 | 0 | picknick 849, teich 318, bach 79 |
| 6 Jahre, altersgemäß, lernt schnell | gemischt | 51 | 51 | 503 | 9.1 | 95 % | 30 % | 62 | 1 | 0 | picknick 310, teich 112, bach 28 |
| 3 Jahre, Anfang, lernt mittel | treu | 51 | 145 | 980 | 7.1 | 83 % | 25 % | 59 | 2 | 0 | picknick 786, teich 277, bach 70 |
| 3 Jahre, Anfang, lernt langsam | treu | 51 | 161 | 1178 | 7.1 | 74 % | 25 % | 62 | 4 | 0 | picknick 891, teich 326, bach 92 |
| 4 Jahre, altersgemäß, lernt mittel | treu | 51 | 104 | 792 | 7.6 | 85 % | 26 % | 59 | 1 | 0 | picknick 622, teich 223, bach 62 |
| 4 Jahre, weit voraus, lernt schnell | treu | 51 | 77 | 576 | 7.6 | 94 % | 28 % | 59 | 0 | 0 | picknick 417, teich 144, bach 32 |
| 5 Jahre, altersgemäß, lernt mittel | treu | 51 | 76 | 617 | 8.1 | 88 % | 28 % | 59 | 2 | 0 | picknick 498, teich 174, bach 37 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | treu | 51 | 147 | 1181 | 7.8 | 72 % | 27 % | 63 | 4 | 0 | picknick 868, teich 320, bach 76 |
| 6 Jahre, altersgemäß, lernt schnell | treu | 51 | 83 | 589 | 7.2 | 94 % | 27 % | 62 | 1 | 0 | picknick 437, teich 150, bach 28 |

## Schritte 1–4

| Kind | Vorliebe | Kern | Tage | Antworten | je Tag | richtig | Anteil Kind | Sekunden je Vorhaben | Folgefragen | Brücke kaputt | Besuche |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3 Jahre, Anfang, lernt mittel | gemischt | 60 | 169 | 1293 | 7.7 | 83 % | 27 % | 57 | 2 | 55 | zuhause 153, picknick 448, spielplatz 243, teich 204, bach 34 |
| 3 Jahre, Anfang, lernt langsam | gemischt | 60 | 212 | 1620 | 7.6 | 72 % | 28 % | 62 | 5 | 72 | zuhause 205, picknick 576, spielplatz 301, teich 273, bach 32 |
| 4 Jahre, altersgemäß, lernt mittel | gemischt | 60 | 141 | 1170 | 8.1 | 84 % | 28 % | 57 | 3 | 45 | zuhause 147, picknick 398, spielplatz 219, teich 191, bach 27 |
| 4 Jahre, weit voraus, lernt schnell | gemischt | 60 | 92 | 810 | 8.3 | 93 % | 30 % | 57 | 1 | 31 | zuhause 86, picknick 240, spielplatz 139, teich 109, bach 17 |
| 5 Jahre, altersgemäß, lernt mittel | gemischt | 60 | 119 | 979 | 8.2 | 87 % | 29 % | 57 | 2 | 38 | zuhause 107, picknick 310, spielplatz 174, teich 150, bach 17 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | gemischt | 60 | 207 | 1561 | 7.5 | 73 % | 28 % | 59 | 6 | 66 | zuhause 195, picknick 559, spielplatz 307, teich 262, bach 34 |
| 6 Jahre, altersgemäß, lernt schnell | gemischt | 60 | 88 | 643 | 7.9 | 95 % | 29 % | 57 | 0 | 24 | zuhause 74, picknick 199, spielplatz 118, teich 97, bach 10 |
| 3 Jahre, Anfang, lernt mittel | treu | 60 | 144 | 1308 | 8.9 | 82 % | 27 % | 57 | 4 | 45 | zuhause 45, picknick 591, spielplatz 257, teich 195, bach 29 |
| 3 Jahre, Anfang, lernt langsam | treu | 60 | 180 | 1574 | 8.7 | 74 % | 27 % | 59 | 4 | 61 | zuhause 55, picknick 714, spielplatz 319, teich 237, bach 28 |
| 4 Jahre, altersgemäß, lernt mittel | treu | 60 | 136 | 1189 | 8.6 | 83 % | 28 % | 57 | 3 | 53 | zuhause 39, picknick 536, spielplatz 243, teich 173, bach 16 |
| 4 Jahre, weit voraus, lernt schnell | treu | 60 | 79 | 735 | 9.1 | 92 % | 29 % | 57 | 1 | 27 | zuhause 25, picknick 325, spielplatz 144, teich 109, bach 8 |
| 5 Jahre, altersgemäß, lernt mittel | treu | 60 | 115 | 972 | 8.3 | 86 % | 28 % | 57 | 2 | 34 | zuhause 36, picknick 450, spielplatz 193, teich 149, bach 16 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | treu | 60 | 169 | 1595 | 9.3 | 69 % | 28 % | 62 | 6 | 65 | zuhause 56, picknick 668, spielplatz 301, teich 207, bach 28 |
| 6 Jahre, altersgemäß, lernt schnell | treu | 60 | 71 | 657 | 9.3 | 94 % | 29 % | 57 | 1 | 25 | zuhause 29, picknick 298, spielplatz 129, teich 93, bach 8 |

## alle 23 gebaut

| Kind | Vorliebe | Kern | Tage | Antworten | je Tag | richtig | Anteil Kind | Sekunden je Vorhaben | Folgefragen | Brücke kaputt | Besuche |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3 Jahre, Anfang, lernt mittel | gemischt | 60 | 169 | 1293 | 7.7 | 83 % | 27 % | 57 | 2 | 55 | zuhause 153, picknick 448, spielplatz 243, teich 204, bach 34 |
| 3 Jahre, Anfang, lernt langsam | gemischt | 60 | 212 | 1620 | 7.6 | 72 % | 28 % | 62 | 5 | 72 | zuhause 205, picknick 576, spielplatz 301, teich 273, bach 32 |
| 4 Jahre, altersgemäß, lernt mittel | gemischt | 60 | 141 | 1170 | 8.1 | 84 % | 28 % | 57 | 3 | 45 | zuhause 147, picknick 398, spielplatz 219, teich 191, bach 27 |
| 4 Jahre, weit voraus, lernt schnell | gemischt | 60 | 92 | 810 | 8.3 | 93 % | 30 % | 57 | 1 | 31 | zuhause 86, picknick 240, spielplatz 139, teich 109, bach 17 |
| 5 Jahre, altersgemäß, lernt mittel | gemischt | 60 | 119 | 979 | 8.2 | 87 % | 29 % | 57 | 2 | 38 | zuhause 107, picknick 310, spielplatz 174, teich 150, bach 17 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | gemischt | 60 | 207 | 1561 | 7.5 | 73 % | 28 % | 59 | 6 | 66 | zuhause 195, picknick 559, spielplatz 307, teich 262, bach 34 |
| 6 Jahre, altersgemäß, lernt schnell | gemischt | 60 | 88 | 643 | 7.9 | 95 % | 29 % | 57 | 0 | 24 | zuhause 74, picknick 199, spielplatz 118, teich 97, bach 10 |
| 3 Jahre, Anfang, lernt mittel | treu | 60 | 144 | 1308 | 8.9 | 82 % | 27 % | 57 | 4 | 45 | zuhause 45, picknick 591, spielplatz 257, teich 195, bach 29 |
| 3 Jahre, Anfang, lernt langsam | treu | 60 | 180 | 1574 | 8.7 | 74 % | 27 % | 59 | 4 | 61 | zuhause 55, picknick 714, spielplatz 319, teich 237, bach 28 |
| 4 Jahre, altersgemäß, lernt mittel | treu | 60 | 136 | 1189 | 8.6 | 83 % | 28 % | 57 | 3 | 53 | zuhause 39, picknick 536, spielplatz 243, teich 173, bach 16 |
| 4 Jahre, weit voraus, lernt schnell | treu | 60 | 79 | 735 | 9.1 | 92 % | 29 % | 57 | 1 | 27 | zuhause 25, picknick 325, spielplatz 144, teich 109, bach 8 |
| 5 Jahre, altersgemäß, lernt mittel | treu | 60 | 115 | 972 | 8.3 | 86 % | 28 % | 57 | 2 | 34 | zuhause 36, picknick 450, spielplatz 193, teich 149, bach 16 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | treu | 60 | 169 | 1595 | 9.3 | 69 % | 28 % | 62 | 6 | 65 | zuhause 56, picknick 668, spielplatz 301, teich 207, bach 28 |
| 6 Jahre, altersgemäß, lernt schnell | treu | 60 | 71 | 657 | 9.3 | 94 % | 29 % | 57 | 1 | 25 | zuhause 29, picknick 298, spielplatz 129, teich 93, bach 8 |

## Abwechslung in 20 Tagen

Verschiedene Läufe (Vorhaben, Anlass und Schritte des Kindes) je Platz für das Kind „4 Jahre, altersgemäß, lernt mittel“ mit allen 23 Vorhaben:

kreuzung 6, picknick 42, bach 12, spielplatz 25, zuhause 14, teich 14.

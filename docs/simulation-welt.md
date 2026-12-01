# Simulation der neuen Welt

Erzeugt mit `node werkzeuge/simuliere-welt.mjs --md` (Paket 0d, [umsetzung.md](umsetzung.md)), mit festem Zufall. Jedes der sieben Kinder aus [simulation.md](simulation.md) spielt je Stand drei Mal, einmal mit gemischter Vorliebe (zu 60 % der Lieblingsort, die Picknickwiese) und einmal **treu** (wählt immer die Wiese, wenn es darf). Die Zahlen sind Mediane. Die Kinder sind ein Rechenmodell; die Simulation zeigt, ob die Regeln zusammenpassen, nicht wie schnell echte Kinder lernen. Das Tempo ist vorerst kein Ziel.

**Kein Lauf ist abgebrochen.** Geprüft wird in jedem Lauf: kein Festhängen (30 Tage nichts Neues), jede offene erreichbare Fähigkeit kommt binnen 15 Spieltagen als Schritt des Kindes, keine Zwillinge und keine Fähigkeit in zwei Gewändern an einem Tag, nie zweimal derselbe Platz hintereinander, kein Vorhaben ohne Schritt des Kindes, keine Wiederholung am Platz nach D16.

„Kern“ ist der Teil der Kernfähigkeiten, der mit den gebauten Vorhaben erreichbar ist. „Tage“ und „Antworten“ zählen bis dieser Kern gemeistert ist (zwei Gewänder, wo zwei gebaut sind).

## Schritt 1

| Kind | Vorliebe | Kern | Tage | Antworten | je Tag | richtig | Anteil Kind | Sekunden je Vorhaben | Folgefragen | Brücke kaputt | Besuche |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3 Jahre, Anfang, lernt mittel | gemischt | 28 | 115 | 465 | 3.9 | 82 % | 21 % | 53 | 2 | 0 | picknick 597 |
| 3 Jahre, Anfang, lernt langsam | gemischt | 28 | 150 | 553 | 3.7 | 75 % | 21 % | 53 | 0 | 0 | picknick 753 |
| 4 Jahre, altersgemäß, lernt mittel | gemischt | 28 | 90 | 371 | 4.1 | 87 % | 23 % | 53 | 0 | 0 | picknick 488 |
| 4 Jahre, weit voraus, lernt schnell | gemischt | 28 | 56 | 296 | 5.2 | 94 % | 27 % | 53 | 0 | 0 | picknick 325 |
| 5 Jahre, altersgemäß, lernt mittel | gemischt | 28 | 68 | 338 | 5.0 | 90 % | 27 % | 56 | 0 | 0 | picknick 338 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | gemischt | 28 | 129 | 518 | 3.9 | 76 % | 24 % | 57 | 0 | 0 | picknick 673 |
| 6 Jahre, altersgemäß, lernt schnell | gemischt | 28 | 48 | 258 | 5.1 | 96 % | 29 % | 57 | 0 | 0 | picknick 243 |
| 3 Jahre, Anfang, lernt mittel | treu | 28 | 118 | 446 | 3.8 | 85 % | 21 % | 53 | 0 | 0 | picknick 575 |
| 3 Jahre, Anfang, lernt langsam | treu | 28 | 129 | 512 | 4.0 | 75 % | 21 % | 53 | 1 | 0 | picknick 673 |
| 4 Jahre, altersgemäß, lernt mittel | treu | 28 | 96 | 393 | 4.0 | 84 % | 23 % | 53 | 0 | 0 | picknick 525 |
| 4 Jahre, weit voraus, lernt schnell | treu | 28 | 57 | 289 | 5.2 | 95 % | 27 % | 53 | 0 | 0 | picknick 328 |
| 5 Jahre, altersgemäß, lernt mittel | treu | 28 | 72 | 343 | 4.8 | 89 % | 26 % | 53 | 0 | 0 | picknick 345 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | treu | 28 | 143 | 536 | 3.8 | 74 % | 24 % | 57 | 4 | 0 | picknick 710 |
| 6 Jahre, altersgemäß, lernt schnell | treu | 28 | 35 | 222 | 6.3 | 97 % | 32 % | 56 | 0 | 0 | picknick 175 |

## Schritte 1–2

| Kind | Vorliebe | Kern | Tage | Antworten | je Tag | richtig | Anteil Kind | Sekunden je Vorhaben | Folgefragen | Brücke kaputt | Besuche |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3 Jahre, Anfang, lernt mittel | gemischt | 39 | 133 | 652 | 4.9 | 83 % | 24 % | 53 | 4 | 0 | picknick 662, teich 265 |
| 3 Jahre, Anfang, lernt langsam | gemischt | 39 | 163 | 808 | 4.9 | 74 % | 24 % | 53 | 3 | 0 | picknick 808, teich 323 |
| 4 Jahre, altersgemäß, lernt mittel | gemischt | 39 | 125 | 630 | 5.0 | 84 % | 25 % | 53 | 3 | 0 | picknick 623, teich 249 |
| 4 Jahre, weit voraus, lernt schnell | gemischt | 39 | 70 | 340 | 4.7 | 93 % | 27 % | 53 | 0 | 0 | picknick 383, teich 153 |
| 5 Jahre, altersgemäß, lernt mittel | gemischt | 39 | 78 | 408 | 5.2 | 88 % | 26 % | 53 | 1 | 0 | picknick 408, teich 163 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | gemischt | 39 | 143 | 748 | 5.2 | 76 % | 25 % | 53 | 4 | 0 | picknick 710, teich 284 |
| 6 Jahre, altersgemäß, lernt schnell | gemischt | 39 | 68 | 340 | 4.8 | 96 % | 27 % | 53 | 0 | 0 | picknick 361, teich 145 |
| 3 Jahre, Anfang, lernt mittel | treu | 39 | 135 | 666 | 5.0 | 84 % | 24 % | 53 | 1 | 0 | picknick 668, teich 267 |
| 3 Jahre, Anfang, lernt langsam | treu | 39 | 166 | 805 | 4.8 | 74 % | 24 % | 53 | 4 | 0 | picknick 876, teich 351 |
| 4 Jahre, altersgemäß, lernt mittel | treu | 39 | 124 | 588 | 4.7 | 84 % | 26 % | 53 | 4 | 0 | picknick 609, teich 244 |
| 4 Jahre, weit voraus, lernt schnell | treu | 39 | 75 | 363 | 4.8 | 92 % | 26 % | 53 | 1 | 0 | picknick 391, teich 157 |
| 5 Jahre, altersgemäß, lernt mittel | treu | 39 | 85 | 401 | 4.7 | 88 % | 26 % | 53 | 2 | 0 | picknick 412, teich 165 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | treu | 39 | 150 | 758 | 5.1 | 74 % | 25 % | 53 | 4 | 0 | picknick 774, teich 310 |
| 6 Jahre, altersgemäß, lernt schnell | treu | 39 | 57 | 306 | 5.4 | 96 % | 28 % | 53 | 1 | 0 | picknick 291, teich 117 |

## Schritte 1–3

| Kind | Vorliebe | Kern | Tage | Antworten | je Tag | richtig | Anteil Kind | Sekunden je Vorhaben | Folgefragen | Brücke kaputt | Besuche |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3 Jahre, Anfang, lernt mittel | gemischt | 51 | 133 | 906 | 6.8 | 81 % | 25 % | 53 | 4 | 0 | picknick 745, teich 261, bach 83 |
| 3 Jahre, Anfang, lernt langsam | gemischt | 51 | 160 | 1063 | 6.6 | 73 % | 26 % | 56 | 2 | 0 | picknick 922, teich 333, bach 101 |
| 4 Jahre, altersgemäß, lernt mittel | gemischt | 51 | 109 | 759 | 6.9 | 84 % | 27 % | 56 | 3 | 0 | picknick 680, teich 236, bach 72 |
| 4 Jahre, weit voraus, lernt schnell | gemischt | 51 | 72 | 489 | 6.8 | 93 % | 27 % | 53 | 0 | 0 | picknick 401, teich 137, bach 36 |
| 5 Jahre, altersgemäß, lernt mittel | gemischt | 51 | 91 | 600 | 6.6 | 88 % | 27 % | 56 | 1 | 0 | picknick 527, teich 181, bach 52 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | gemischt | 51 | 170 | 1089 | 6.5 | 72 % | 26 % | 57 | 9 | 0 | picknick 934, teich 336, bach 94 |
| 6 Jahre, altersgemäß, lernt schnell | gemischt | 51 | 69 | 454 | 6.6 | 95 % | 28 % | 56 | 2 | 0 | picknick 422, teich 141, bach 36 |
| 3 Jahre, Anfang, lernt mittel | treu | 51 | 139 | 881 | 6.4 | 83 % | 25 % | 53 | 3 | 0 | picknick 805, teich 275, bach 80 |
| 3 Jahre, Anfang, lernt langsam | treu | 51 | 168 | 1087 | 6.1 | 74 % | 25 % | 53 | 5 | 0 | picknick 957, teich 338, bach 93 |
| 4 Jahre, altersgemäß, lernt mittel | treu | 51 | 114 | 783 | 6.9 | 84 % | 27 % | 56 | 2 | 0 | picknick 680, teich 234, bach 68 |
| 4 Jahre, weit voraus, lernt schnell | treu | 51 | 64 | 475 | 7.4 | 94 % | 27 % | 56 | 3 | 0 | picknick 399, teich 135, bach 36 |
| 5 Jahre, altersgemäß, lernt mittel | treu | 51 | 87 | 615 | 7.0 | 88 % | 27 % | 56 | 2 | 0 | picknick 531, teich 181, bach 50 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | treu | 51 | 158 | 1034 | 6.5 | 73 % | 26 % | 57 | 9 | 0 | picknick 928, teich 327, bach 80 |
| 6 Jahre, altersgemäß, lernt schnell | treu | 51 | 57 | 407 | 7.1 | 95 % | 28 % | 57 | 1 | 0 | picknick 325, teich 110, bach 28 |

## Schritte 1–4

| Kind | Vorliebe | Kern | Tage | Antworten | je Tag | richtig | Anteil Kind | Sekunden je Vorhaben | Folgefragen | Brücke kaputt | Besuche |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3 Jahre, Anfang, lernt mittel | gemischt | 60 | 165 | 1034 | 6.5 | 82 % | 26 % | 53 | 1 | 42 | zuhause 156, picknick 491, spielplatz 231, teich 234, bach 50 |
| 3 Jahre, Anfang, lernt langsam | gemischt | 60 | 203 | 1258 | 6.2 | 72 % | 26 % | 53 | 6 | 53 | zuhause 192, picknick 611, spielplatz 298, teich 297, bach 63 |
| 4 Jahre, altersgemäß, lernt mittel | gemischt | 60 | 151 | 899 | 6.2 | 84 % | 26 % | 53 | 2 | 31 | zuhause 139, picknick 450, spielplatz 217, teich 219, bach 49 |
| 4 Jahre, weit voraus, lernt schnell | gemischt | 60 | 96 | 569 | 6.1 | 95 % | 27 % | 53 | 1 | 20 | zuhause 86, picknick 276, spielplatz 136, teich 133, bach 27 |
| 5 Jahre, altersgemäß, lernt mittel | gemischt | 60 | 117 | 725 | 6.2 | 87 % | 27 % | 53 | 4 | 28 | zuhause 104, picknick 323, spielplatz 152, teich 152, bach 34 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | gemischt | 60 | 216 | 1228 | 5.8 | 73 % | 26 % | 53 | 9 | 45 | zuhause 193, picknick 642, spielplatz 305, teich 304, bach 62 |
| 6 Jahre, altersgemäß, lernt schnell | gemischt | 60 | 92 | 533 | 6.1 | 94 % | 28 % | 53 | 1 | 14 | zuhause 75, picknick 244, spielplatz 118, teich 112, bach 26 |
| 3 Jahre, Anfang, lernt mittel | treu | 60 | 135 | 1016 | 7.3 | 84 % | 26 % | 53 | 3 | 35 | zuhause 18, picknick 579, spielplatz 226, teich 227, bach 37 |
| 3 Jahre, Anfang, lernt langsam | treu | 60 | 216 | 1302 | 6.2 | 73 % | 25 % | 53 | 3 | 41 | zuhause 25, picknick 891, spielplatz 345, teich 347, bach 57 |
| 4 Jahre, altersgemäß, lernt mittel | treu | 60 | 118 | 928 | 7.7 | 85 % | 27 % | 53 | 2 | 40 | zuhause 21, picknick 513, spielplatz 194, teich 197, bach 37 |
| 4 Jahre, weit voraus, lernt schnell | treu | 60 | 87 | 556 | 6.7 | 94 % | 27 % | 53 | 0 | 12 | zuhause 11, picknick 381, spielplatz 145, teich 146, bach 24 |
| 5 Jahre, altersgemäß, lernt mittel | treu | 60 | 84 | 631 | 7.5 | 89 % | 27 % | 53 | 1 | 11 | zuhause 13, picknick 376, spielplatz 139, teich 140, bach 32 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | treu | 60 | 154 | 1155 | 7.5 | 75 % | 27 % | 53 | 2 | 45 | zuhause 23, picknick 710, spielplatz 272, teich 271, bach 52 |
| 6 Jahre, altersgemäß, lernt schnell | treu | 60 | 66 | 480 | 7.8 | 94 % | 28 % | 53 | 2 | 14 | zuhause 11, picknick 274, spielplatz 109, teich 100, bach 19 |

## alle 23 gebaut

| Kind | Vorliebe | Kern | Tage | Antworten | je Tag | richtig | Anteil Kind | Sekunden je Vorhaben | Folgefragen | Brücke kaputt | Besuche |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3 Jahre, Anfang, lernt mittel | gemischt | 60 | 165 | 1034 | 6.5 | 82 % | 26 % | 53 | 1 | 42 | zuhause 156, picknick 491, spielplatz 231, teich 234, bach 50 |
| 3 Jahre, Anfang, lernt langsam | gemischt | 60 | 203 | 1258 | 6.2 | 72 % | 26 % | 53 | 6 | 53 | zuhause 192, picknick 611, spielplatz 298, teich 297, bach 63 |
| 4 Jahre, altersgemäß, lernt mittel | gemischt | 60 | 151 | 899 | 6.2 | 84 % | 26 % | 53 | 2 | 31 | zuhause 139, picknick 450, spielplatz 217, teich 219, bach 49 |
| 4 Jahre, weit voraus, lernt schnell | gemischt | 60 | 96 | 569 | 6.1 | 95 % | 27 % | 53 | 1 | 20 | zuhause 86, picknick 276, spielplatz 136, teich 133, bach 27 |
| 5 Jahre, altersgemäß, lernt mittel | gemischt | 60 | 117 | 725 | 6.2 | 87 % | 27 % | 53 | 4 | 28 | zuhause 104, picknick 323, spielplatz 152, teich 152, bach 34 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | gemischt | 60 | 216 | 1228 | 5.8 | 73 % | 26 % | 53 | 9 | 45 | zuhause 193, picknick 642, spielplatz 305, teich 304, bach 62 |
| 6 Jahre, altersgemäß, lernt schnell | gemischt | 60 | 92 | 533 | 6.1 | 94 % | 28 % | 53 | 1 | 14 | zuhause 75, picknick 244, spielplatz 118, teich 112, bach 26 |
| 3 Jahre, Anfang, lernt mittel | treu | 60 | 135 | 1016 | 7.3 | 84 % | 26 % | 53 | 3 | 35 | zuhause 18, picknick 579, spielplatz 226, teich 227, bach 37 |
| 3 Jahre, Anfang, lernt langsam | treu | 60 | 216 | 1302 | 6.2 | 73 % | 25 % | 53 | 3 | 41 | zuhause 25, picknick 891, spielplatz 345, teich 347, bach 57 |
| 4 Jahre, altersgemäß, lernt mittel | treu | 60 | 118 | 928 | 7.7 | 85 % | 27 % | 53 | 2 | 40 | zuhause 21, picknick 513, spielplatz 194, teich 197, bach 37 |
| 4 Jahre, weit voraus, lernt schnell | treu | 60 | 87 | 556 | 6.7 | 94 % | 27 % | 53 | 0 | 12 | zuhause 11, picknick 381, spielplatz 145, teich 146, bach 24 |
| 5 Jahre, altersgemäß, lernt mittel | treu | 60 | 84 | 631 | 7.5 | 89 % | 27 % | 53 | 1 | 11 | zuhause 13, picknick 376, spielplatz 139, teich 140, bach 32 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | treu | 60 | 154 | 1155 | 7.5 | 75 % | 27 % | 53 | 2 | 45 | zuhause 23, picknick 710, spielplatz 272, teich 271, bach 52 |
| 6 Jahre, altersgemäß, lernt schnell | treu | 60 | 66 | 480 | 7.8 | 94 % | 28 % | 53 | 2 | 14 | zuhause 11, picknick 274, spielplatz 109, teich 100, bach 19 |

## Abwechslung in 20 Tagen

Verschiedene Läufe (Vorhaben, Anlass und Schritte des Kindes) je Platz für das Kind „4 Jahre, altersgemäß, lernt mittel“ mit allen 23 Vorhaben:

kreuzung 9, picknick 35, teich 11, bach 10, zuhause 14, spielplatz 17.

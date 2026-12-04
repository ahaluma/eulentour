# Simulation der neuen Welt

Erzeugt mit `node werkzeuge/simuliere-welt.mjs --md` mit festem Zufall. Jedes der sieben Kinder aus `werkzeuge/kindmodell.mjs` ([Testen](../testen.md#simulationen)) spielt je Stand drei Mal, einmal mit gemischter Vorliebe (zu 60 % der Lieblingsort, die Picknickwiese) und einmal **treu** (wählt immer die Wiese, wenn es darf). Die Zahlen sind Mediane. Die Kinder sind ein Rechenmodell; die Simulation zeigt, ob die Regeln zusammenpassen, nicht wie schnell echte Kinder lernen. Das Tempo ist vorerst kein Ziel.

**Kein Lauf ist abgebrochen.** Geprüft wird in jedem Lauf: kein Festhängen (30 Tage nichts Neues), jede offene erreichbare Fähigkeit kommt binnen 15 Spieltagen als Schritt des Kindes, keine Zwillinge und keine Fähigkeit in zwei Gewändern an einem Tag, nie zweimal derselbe Platz hintereinander, kein Vorhaben ohne Schritt des Kindes, keine Wiederholung am Platz ([Entscheidung A27](../entscheidungen.md#welt-und-tag)).

„Kern“ ist der Teil der Kernfähigkeiten, der mit den gebauten Vorhaben erreichbar ist. „Tage“ und „Antworten“ zählen bis dieser Kern gemeistert ist (zwei Gewänder, wo zwei gebaut sind).

## Schritt 1

| Kind | Vorliebe | Kern | Tage | Antworten | je Tag | richtig | Anteil Kind | Sekunden je Vorhaben | Folgefragen | Brücke kaputt | Besuche |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3 Jahre, Anfang, lernt mittel | gemischt | 10 | 51 | 50 | 0.9 | 64 % | 8 % | 44 | 0 | 0 | picknick 252 |
| 3 Jahre, Anfang, lernt langsam | gemischt | 10 | 68 | 63 | 0.9 | 57 % | 8 % | 44 | 0 | 0 | picknick 337 |
| 4 Jahre, altersgemäß, lernt mittel | gemischt | 10 | 21 | 21 | 1.0 | 65 % | 11 % | 53 | 0 | 0 | picknick 120 |
| 4 Jahre, weit voraus, lernt schnell | gemischt | 10 | 13 | 13 | 1.0 | 100 % | 16 % | 53 | 0 | 0 | picknick 67 |
| 5 Jahre, altersgemäß, lernt mittel | gemischt | 10 | 18 | 18 | 1.0 | 94 % | 16 % | 53 | 0 | 0 | picknick 92 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | gemischt | 10 | 31 | 31 | 1.0 | 61 % | 13 % | 47 | 0 | 0 | picknick 155 |
| 6 Jahre, altersgemäß, lernt schnell | gemischt | 10 | 12 | 16 | 1.3 | 94 % | 18 % | 57 | 0 | 0 | picknick 62 |
| 3 Jahre, Anfang, lernt mittel | treu | 10 | 50 | 46 | 1.0 | 61 % | 8 % | 44 | 0 | 0 | picknick 258 |
| 3 Jahre, Anfang, lernt langsam | treu | 10 | 65 | 63 | 1.0 | 53 % | 8 % | 44 | 0 | 0 | picknick 327 |
| 4 Jahre, altersgemäß, lernt mittel | treu | 10 | 24 | 24 | 1.0 | 63 % | 11 % | 53 | 0 | 0 | picknick 123 |
| 4 Jahre, weit voraus, lernt schnell | treu | 10 | 13 | 13 | 1.0 | 100 % | 17 % | 53 | 0 | 0 | picknick 65 |
| 5 Jahre, altersgemäß, lernt mittel | treu | 10 | 20 | 20 | 1.0 | 85 % | 16 % | 53 | 0 | 0 | picknick 112 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | treu | 10 | 44 | 44 | 1.0 | 55 % | 13 % | 47 | 0 | 0 | picknick 215 |
| 6 Jahre, altersgemäß, lernt schnell | treu | 10 | 12 | 16 | 1.3 | 94 % | 18 % | 57 | 0 | 0 | picknick 62 |

## Schritte 1–2

| Kind | Vorliebe | Kern | Tage | Antworten | je Tag | richtig | Anteil Kind | Sekunden je Vorhaben | Folgefragen | Brücke kaputt | Besuche |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3 Jahre, Anfang, lernt mittel | gemischt | 26 | 70 | 139 | 2.0 | 62 % | 13 % | 50 | 0 | 0 | picknick 342, teich 137 |
| 3 Jahre, Anfang, lernt langsam | gemischt | 26 | 93 | 168 | 2.0 | 55 % | 12 % | 50 | 0 | 0 | picknick 455, teich 182 |
| 4 Jahre, altersgemäß, lernt mittel | gemischt | 26 | 61 | 115 | 1.9 | 63 % | 15 % | 53 | 0 | 0 | picknick 327, teich 131 |
| 4 Jahre, weit voraus, lernt schnell | gemischt | 26 | 32 | 84 | 2.7 | 90 % | 19 % | 57 | 0 | 0 | picknick 157, teich 63 |
| 5 Jahre, altersgemäß, lernt mittel | gemischt | 26 | 33 | 83 | 2.3 | 86 % | 19 % | 57 | 0 | 0 | picknick 170, teich 68 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | gemischt | 26 | 88 | 157 | 2.3 | 48 % | 16 % | 53 | 0 | 0 | picknick 375, teich 150 |
| 6 Jahre, altersgemäß, lernt schnell | gemischt | 26 | 24 | 66 | 2.6 | 95 % | 19 % | 59 | 0 | 0 | picknick 127, teich 51 |
| 3 Jahre, Anfang, lernt mittel | treu | 26 | 86 | 157 | 2.0 | 60 % | 13 % | 53 | 0 | 0 | picknick 422, teich 169 |
| 3 Jahre, Anfang, lernt langsam | treu | 26 | 98 | 194 | 2.0 | 51 % | 13 % | 53 | 0 | 0 | picknick 493, teich 197 |
| 4 Jahre, altersgemäß, lernt mittel | treu | 26 | 51 | 98 | 1.9 | 68 % | 15 % | 53 | 0 | 0 | picknick 285, teich 114 |
| 4 Jahre, weit voraus, lernt schnell | treu | 26 | 31 | 84 | 2.7 | 94 % | 19 % | 53 | 0 | 0 | picknick 155, teich 62 |
| 5 Jahre, altersgemäß, lernt mittel | treu | 26 | 37 | 86 | 2.2 | 80 % | 19 % | 57 | 0 | 0 | picknick 188, teich 75 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | treu | 26 | 99 | 166 | 1.7 | 50 % | 15 % | 53 | 0 | 0 | picknick 492, teich 197 |
| 6 Jahre, altersgemäß, lernt schnell | treu | 26 | 23 | 65 | 2.7 | 95 % | 19 % | 62 | 0 | 0 | picknick 120, teich 48 |

## Schritte 1–3

| Kind | Vorliebe | Kern | Tage | Antworten | je Tag | richtig | Anteil Kind | Sekunden je Vorhaben | Folgefragen | Brücke kaputt | Besuche |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3 Jahre, Anfang, lernt mittel | gemischt | 37 | 76 | 211 | 3.0 | 62 % | 14 % | 53 | 0 | 0 | picknick 463, teich 145, bach 20 |
| 3 Jahre, Anfang, lernt langsam | gemischt | 37 | 93 | 275 | 2.8 | 51 % | 14 % | 53 | 0 | 0 | picknick 615, teich 197, bach 31 |
| 4 Jahre, altersgemäß, lernt mittel | gemischt | 37 | 61 | 202 | 3.2 | 64 % | 16 % | 53 | 0 | 0 | picknick 396, teich 127, bach 17 |
| 4 Jahre, weit voraus, lernt schnell | gemischt | 37 | 30 | 126 | 4.0 | 92 % | 20 % | 57 | 0 | 0 | picknick 180, teich 60, bach 13 |
| 5 Jahre, altersgemäß, lernt mittel | gemischt | 37 | 39 | 136 | 3.5 | 82 % | 22 % | 63 | 0 | 0 | picknick 216, teich 77, bach 13 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | gemischt | 37 | 104 | 300 | 2.7 | 49 % | 18 % | 63 | 0 | 0 | picknick 637, teich 214, bach 24 |
| 6 Jahre, altersgemäß, lernt schnell | gemischt | 37 | 26 | 96 | 3.9 | 94 % | 23 % | 63 | 0 | 0 | picknick 148, teich 51, bach 6 |
| 3 Jahre, Anfang, lernt mittel | treu | 37 | 62 | 187 | 3.1 | 59 % | 14 % | 53 | 0 | 0 | picknick 406, teich 129, bach 17 |
| 3 Jahre, Anfang, lernt langsam | treu | 37 | 86 | 271 | 3.5 | 53 % | 15 % | 53 | 0 | 0 | picknick 598, teich 189, bach 24 |
| 4 Jahre, altersgemäß, lernt mittel | treu | 37 | 68 | 177 | 2.8 | 65 % | 17 % | 63 | 0 | 0 | picknick 391, teich 123, bach 13 |
| 4 Jahre, weit voraus, lernt schnell | treu | 37 | 30 | 126 | 3.8 | 91 % | 20 % | 57 | 0 | 0 | picknick 185, teich 61, bach 13 |
| 5 Jahre, altersgemäß, lernt mittel | treu | 37 | 33 | 121 | 4.0 | 81 % | 22 % | 63 | 0 | 0 | picknick 177, teich 63, bach 10 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | treu | 37 | 81 | 239 | 3.0 | 51 % | 20 % | 63 | 0 | 0 | picknick 488, teich 166, bach 20 |
| 6 Jahre, altersgemäß, lernt schnell | treu | 37 | 24 | 94 | 4.0 | 95 % | 22 % | 63 | 0 | 0 | picknick 138, teich 48, bach 6 |

## Schritte 1–4

| Kind | Vorliebe | Kern | Tage | Antworten | je Tag | richtig | Anteil Kind | Sekunden je Vorhaben | Folgefragen | Brücke kaputt | Besuche |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3 Jahre, Anfang, lernt mittel | gemischt | 52 | 86 | 355 | 3.9 | 60 % | 23 % | 63 | 0 | 11 | zuhause 89, picknick 220, spielplatz 117, teich 118, bach 11 |
| 3 Jahre, Anfang, lernt langsam | gemischt | 52 | 125 | 493 | 4.2 | 49 % | 24 % | 63 | 0 | 13 | zuhause 127, picknick 321, spielplatz 163, teich 163, bach 17 |
| 4 Jahre, altersgemäß, lernt mittel | gemischt | 52 | 69 | 285 | 4.1 | 65 % | 23 % | 53 | 0 | 8 | zuhause 77, picknick 194, spielplatz 108, teich 108, bach 9 |
| 4 Jahre, weit voraus, lernt schnell | gemischt | 52 | 32 | 175 | 5.1 | 91 % | 24 % | 53 | 0 | 6 | zuhause 33, picknick 90, spielplatz 54, teich 52, bach 5 |
| 5 Jahre, altersgemäß, lernt mittel | gemischt | 52 | 35 | 187 | 5.3 | 80 % | 26 % | 63 | 0 | 5 | zuhause 37, picknick 86, spielplatz 49, teich 48, bach 3 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | gemischt | 52 | 90 | 408 | 4.5 | 48 % | 25 % | 63 | 0 | 12 | zuhause 95, picknick 214, spielplatz 118, teich 120, bach 14 |
| 6 Jahre, altersgemäß, lernt schnell | gemischt | 52 | 25 | 127 | 5.1 | 91 % | 26 % | 57 | 0 | 1 | zuhause 27, picknick 63, spielplatz 35, teich 34, bach 4 |
| 3 Jahre, Anfang, lernt mittel | treu | 52 | 98 | 389 | 3.8 | 56 % | 23 % | 53 | 0 | 15 | zuhause 30, picknick 409, spielplatz 162, teich 160, bach 7 |
| 3 Jahre, Anfang, lernt langsam | treu | 52 | 125 | 484 | 3.7 | 50 % | 23 % | 53 | 0 | 16 | zuhause 30, picknick 552, spielplatz 222, teich 222, bach 9 |
| 4 Jahre, altersgemäß, lernt mittel | treu | 52 | 72 | 295 | 4.1 | 64 % | 23 % | 53 | 0 | 9 | zuhause 18, picknick 319, spielplatz 131, teich 126, bach 4 |
| 4 Jahre, weit voraus, lernt schnell | treu | 52 | 34 | 176 | 5.1 | 90 % | 25 % | 57 | 0 | 7 | zuhause 13, picknick 140, spielplatz 56, teich 52, bach 3 |
| 5 Jahre, altersgemäß, lernt mittel | treu | 52 | 38 | 185 | 5.1 | 79 % | 25 % | 62 | 0 | 4 | zuhause 18, picknick 142, spielplatz 52, teich 52, bach 3 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | treu | 52 | 86 | 434 | 4.8 | 49 % | 24 % | 63 | 0 | 11 | zuhause 33, picknick 362, spielplatz 136, teich 142, bach 10 |
| 6 Jahre, altersgemäß, lernt schnell | treu | 52 | 26 | 124 | 4.8 | 93 % | 25 % | 57 | 0 | 3 | zuhause 10, picknick 105, spielplatz 40, teich 39, bach 2 |

## alle 23 gebaut

| Kind | Vorliebe | Kern | Tage | Antworten | je Tag | richtig | Anteil Kind | Sekunden je Vorhaben | Folgefragen | Brücke kaputt | Besuche |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3 Jahre, Anfang, lernt mittel | gemischt | 52 | 86 | 355 | 3.9 | 60 % | 23 % | 63 | 0 | 11 | zuhause 89, picknick 220, spielplatz 117, teich 118, bach 11 |
| 3 Jahre, Anfang, lernt langsam | gemischt | 52 | 125 | 493 | 4.2 | 49 % | 24 % | 63 | 0 | 13 | zuhause 127, picknick 321, spielplatz 163, teich 163, bach 17 |
| 4 Jahre, altersgemäß, lernt mittel | gemischt | 52 | 69 | 285 | 4.1 | 65 % | 23 % | 53 | 0 | 8 | zuhause 77, picknick 194, spielplatz 108, teich 108, bach 9 |
| 4 Jahre, weit voraus, lernt schnell | gemischt | 52 | 32 | 175 | 5.1 | 91 % | 24 % | 53 | 0 | 6 | zuhause 33, picknick 90, spielplatz 54, teich 52, bach 5 |
| 5 Jahre, altersgemäß, lernt mittel | gemischt | 52 | 35 | 187 | 5.3 | 80 % | 26 % | 63 | 0 | 5 | zuhause 37, picknick 86, spielplatz 49, teich 48, bach 3 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | gemischt | 52 | 90 | 408 | 4.5 | 48 % | 25 % | 63 | 0 | 12 | zuhause 95, picknick 214, spielplatz 118, teich 120, bach 14 |
| 6 Jahre, altersgemäß, lernt schnell | gemischt | 52 | 25 | 127 | 5.1 | 91 % | 26 % | 57 | 0 | 1 | zuhause 27, picknick 63, spielplatz 35, teich 34, bach 4 |
| 3 Jahre, Anfang, lernt mittel | treu | 52 | 98 | 389 | 3.8 | 56 % | 23 % | 53 | 0 | 15 | zuhause 30, picknick 409, spielplatz 162, teich 160, bach 7 |
| 3 Jahre, Anfang, lernt langsam | treu | 52 | 125 | 484 | 3.7 | 50 % | 23 % | 53 | 0 | 16 | zuhause 30, picknick 552, spielplatz 222, teich 222, bach 9 |
| 4 Jahre, altersgemäß, lernt mittel | treu | 52 | 72 | 295 | 4.1 | 64 % | 23 % | 53 | 0 | 9 | zuhause 18, picknick 319, spielplatz 131, teich 126, bach 4 |
| 4 Jahre, weit voraus, lernt schnell | treu | 52 | 34 | 176 | 5.1 | 90 % | 25 % | 57 | 0 | 7 | zuhause 13, picknick 140, spielplatz 56, teich 52, bach 3 |
| 5 Jahre, altersgemäß, lernt mittel | treu | 52 | 38 | 185 | 5.1 | 79 % | 25 % | 62 | 0 | 4 | zuhause 18, picknick 142, spielplatz 52, teich 52, bach 3 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | treu | 52 | 86 | 434 | 4.8 | 49 % | 24 % | 63 | 0 | 11 | zuhause 33, picknick 362, spielplatz 136, teich 142, bach 10 |
| 6 Jahre, altersgemäß, lernt schnell | treu | 52 | 26 | 124 | 4.8 | 93 % | 25 % | 57 | 0 | 3 | zuhause 10, picknick 105, spielplatz 40, teich 39, bach 2 |

## Abwechslung in 20 Tagen

Verschiedene Läufe (Vorhaben, Anlass und Schritte des Kindes) je Platz für das Kind „4 Jahre, altersgemäß, lernt mittel“ mit allen 23 Vorhaben:

kreuzung 6, picknick 32, teich 17, bach 11, zuhause 15, spielplatz 25.

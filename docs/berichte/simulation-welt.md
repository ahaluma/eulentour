# Simulation der neuen Welt

Erzeugt mit `node werkzeuge/simuliere-welt.mjs --md` mit festem Zufall. Jedes der sieben Kinder aus `werkzeuge/kindmodell.mjs` ([Testen](../testen.md#simulationen)) spielt je Stand drei Mal, einmal mit gemischter Vorliebe (zu 60 % der Lieblingsort, die Picknickwiese) und einmal **treu** (wählt immer die Wiese, wenn es darf). Die Zahlen sind Mediane. Die Kinder sind ein Rechenmodell; die Simulation zeigt, ob die Regeln zusammenpassen, nicht wie schnell echte Kinder lernen. Das Tempo ist vorerst kein Ziel.

**Kein Lauf ist abgebrochen.** Geprüft wird in jedem Lauf: kein Festhängen (30 Tage nichts Neues), jede offene erreichbare Fähigkeit kommt binnen 15 Spieltagen als Schritt des Kindes, keine Zwillinge und keine Fähigkeit in zwei Gewändern an einem Tag, nie zweimal derselbe Platz hintereinander, kein Vorhaben ohne Schritt des Kindes, keine Wiederholung am Platz ([Entscheidung A27](../entscheidungen.md#welt-und-tag)).

„Kern“ ist der Teil der Kernfähigkeiten, der mit den gebauten Vorhaben erreichbar ist. „Tage“ und „Antworten“ zählen bis dieser Kern gemeistert ist (zwei Gewänder, wo zwei gebaut sind).

## Schritt 1

| Kind | Vorliebe | Kern | Tage | Antworten | je Tag | richtig | Anteil Kind | Sekunden je Vorhaben | Folgefragen | Brücke kaputt | Besuche |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3 Jahre, Anfang, lernt mittel | gemischt | 10 | 57 | 52 | 0.9 | 64 % | 4 % | 44 | 0 | 0 | picknick 270 |
| 3 Jahre, Anfang, lernt langsam | gemischt | 10 | 74 | 72 | 0.9 | 58 % | 4 % | 44 | 0 | 0 | picknick 342 |
| 4 Jahre, altersgemäß, lernt mittel | gemischt | 10 | 32 | 32 | 1.0 | 53 % | 4 % | 44 | 0 | 0 | picknick 177 |
| 4 Jahre, weit voraus, lernt schnell | gemischt | 10 | 13 | 13 | 1.0 | 100 % | 4 % | 44 | 0 | 0 | picknick 67 |
| 5 Jahre, altersgemäß, lernt mittel | gemischt | 10 | 19 | 19 | 1.0 | 89 % | 4 % | 44 | 0 | 0 | picknick 93 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | gemischt | 10 | 35 | 35 | 1.0 | 63 % | 4 % | 44 | 0 | 0 | picknick 188 |
| 6 Jahre, altersgemäß, lernt schnell | gemischt | 10 | 12 | 15 | 1.3 | 100 % | 5 % | 44 | 0 | 0 | picknick 60 |
| 3 Jahre, Anfang, lernt mittel | treu | 10 | 63 | 59 | 0.9 | 60 % | 4 % | 44 | 0 | 0 | picknick 308 |
| 3 Jahre, Anfang, lernt langsam | treu | 10 | 64 | 59 | 0.9 | 59 % | 4 % | 44 | 0 | 0 | picknick 308 |
| 4 Jahre, altersgemäß, lernt mittel | treu | 10 | 27 | 27 | 1.0 | 61 % | 4 % | 44 | 0 | 0 | picknick 127 |
| 4 Jahre, weit voraus, lernt schnell | treu | 10 | 13 | 13 | 1.0 | 100 % | 4 % | 44 | 0 | 0 | picknick 67 |
| 5 Jahre, altersgemäß, lernt mittel | treu | 10 | 18 | 18 | 1.0 | 94 % | 4 % | 44 | 0 | 0 | picknick 92 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | treu | 10 | 49 | 49 | 1.0 | 57 % | 4 % | 44 | 0 | 0 | picknick 248 |
| 6 Jahre, altersgemäß, lernt schnell | treu | 10 | 12 | 15 | 1.3 | 100 % | 5 % | 44 | 0 | 0 | picknick 60 |

## Schritte 1–2

| Kind | Vorliebe | Kern | Tage | Antworten | je Tag | richtig | Anteil Kind | Sekunden je Vorhaben | Folgefragen | Brücke kaputt | Besuche |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3 Jahre, Anfang, lernt mittel | gemischt | 26 | 69 | 140 | 2.0 | 61 % | 9 % | 44 | 0 | 0 | picknick 342, teich 137 |
| 3 Jahre, Anfang, lernt langsam | gemischt | 26 | 103 | 200 | 1.9 | 53 % | 9 % | 44 | 0 | 0 | picknick 517, teich 207 |
| 4 Jahre, altersgemäß, lernt mittel | gemischt | 26 | 71 | 136 | 1.9 | 61 % | 9 % | 44 | 0 | 0 | picknick 367, teich 147 |
| 4 Jahre, weit voraus, lernt schnell | gemischt | 26 | 31 | 80 | 2.7 | 92 % | 11 % | 44 | 0 | 0 | picknick 153, teich 61 |
| 5 Jahre, altersgemäß, lernt mittel | gemischt | 26 | 38 | 93 | 2.5 | 80 % | 11 % | 44 | 0 | 0 | picknick 197, teich 79 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | gemischt | 26 | 88 | 179 | 2.1 | 49 % | 10 % | 44 | 0 | 0 | picknick 393, teich 157 |
| 6 Jahre, altersgemäß, lernt schnell | gemischt | 26 | 26 | 68 | 2.6 | 93 % | 10 % | 44 | 0 | 0 | picknick 130, teich 52 |
| 3 Jahre, Anfang, lernt mittel | treu | 26 | 75 | 153 | 2.1 | 55 % | 9 % | 44 | 0 | 0 | picknick 360, teich 144 |
| 3 Jahre, Anfang, lernt langsam | treu | 26 | 97 | 177 | 2.1 | 53 % | 9 % | 44 | 0 | 0 | picknick 442, teich 177 |
| 4 Jahre, altersgemäß, lernt mittel | treu | 26 | 63 | 137 | 2.3 | 65 % | 10 % | 44 | 0 | 0 | picknick 303, teich 121 |
| 4 Jahre, weit voraus, lernt schnell | treu | 26 | 32 | 86 | 2.7 | 90 % | 11 % | 44 | 0 | 0 | picknick 163, teich 65 |
| 5 Jahre, altersgemäß, lernt mittel | treu | 26 | 33 | 89 | 2.4 | 79 % | 10 % | 44 | 0 | 0 | picknick 185, teich 74 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | treu | 26 | 86 | 160 | 2.0 | 49 % | 10 % | 44 | 0 | 0 | picknick 425, teich 170 |
| 6 Jahre, altersgemäß, lernt schnell | treu | 26 | 23 | 63 | 2.7 | 95 % | 11 % | 44 | 0 | 0 | picknick 123, teich 49 |

## Schritte 1–3

| Kind | Vorliebe | Kern | Tage | Antworten | je Tag | richtig | Anteil Kind | Sekunden je Vorhaben | Folgefragen | Brücke kaputt | Besuche |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3 Jahre, Anfang, lernt mittel | gemischt | 37 | 72 | 228 | 2.9 | 58 % | 10 % | 44 | 0 | 0 | picknick 510, teich 155, bach 20 |
| 3 Jahre, Anfang, lernt langsam | gemischt | 37 | 104 | 309 | 2.8 | 48 % | 10 % | 44 | 0 | 0 | picknick 693, teich 213, bach 28 |
| 4 Jahre, altersgemäß, lernt mittel | gemischt | 37 | 57 | 172 | 3.0 | 63 % | 10 % | 44 | 0 | 0 | picknick 430, teich 129, bach 14 |
| 4 Jahre, weit voraus, lernt schnell | gemischt | 37 | 33 | 118 | 3.6 | 93 % | 11 % | 44 | 0 | 0 | picknick 218, teich 66, bach 12 |
| 5 Jahre, altersgemäß, lernt mittel | gemischt | 37 | 35 | 134 | 3.6 | 83 % | 12 % | 44 | 0 | 0 | picknick 231, teich 71, bach 11 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | gemischt | 37 | 111 | 307 | 2.8 | 49 % | 11 % | 44 | 0 | 0 | picknick 667, teich 206, bach 25 |
| 6 Jahre, altersgemäß, lernt schnell | gemischt | 37 | 25 | 101 | 3.9 | 90 % | 12 % | 44 | 0 | 0 | picknick 172, teich 53, bach 6 |
| 3 Jahre, Anfang, lernt mittel | treu | 37 | 85 | 220 | 2.5 | 60 % | 10 % | 44 | 0 | 0 | picknick 588, teich 177, bach 20 |
| 3 Jahre, Anfang, lernt langsam | treu | 37 | 90 | 260 | 3.1 | 53 % | 10 % | 44 | 0 | 0 | picknick 595, teich 181, bach 20 |
| 4 Jahre, altersgemäß, lernt mittel | treu | 37 | 86 | 239 | 2.8 | 60 % | 11 % | 44 | 0 | 0 | picknick 568, teich 171, bach 15 |
| 4 Jahre, weit voraus, lernt schnell | treu | 37 | 37 | 128 | 3.5 | 90 % | 11 % | 44 | 0 | 0 | picknick 235, teich 71, bach 12 |
| 5 Jahre, altersgemäß, lernt mittel | treu | 37 | 41 | 133 | 3.1 | 81 % | 11 % | 44 | 0 | 0 | picknick 280, teich 84, bach 10 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | treu | 37 | 80 | 237 | 2.8 | 49 % | 11 % | 44 | 0 | 0 | picknick 568, teich 173, bach 17 |
| 6 Jahre, altersgemäß, lernt schnell | treu | 37 | 24 | 94 | 3.9 | 94 % | 12 % | 44 | 0 | 0 | picknick 156, teich 48, bach 6 |

## Schritte 1–4

| Kind | Vorliebe | Kern | Tage | Antworten | je Tag | richtig | Anteil Kind | Sekunden je Vorhaben | Folgefragen | Brücke kaputt | Besuche |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3 Jahre, Anfang, lernt mittel | gemischt | 52 | 85 | 363 | 3.8 | 58 % | 23 % | 53 | 0 | 10 | zuhause 99, picknick 233, spielplatz 118, teich 116, bach 13 |
| 3 Jahre, Anfang, lernt langsam | gemischt | 52 | 108 | 483 | 4.5 | 48 % | 24 % | 62 | 0 | 12 | zuhause 125, picknick 288, spielplatz 148, teich 150, bach 21 |
| 4 Jahre, altersgemäß, lernt mittel | gemischt | 52 | 63 | 288 | 4.6 | 65 % | 25 % | 53 | 0 | 5 | zuhause 75, picknick 163, spielplatz 85, teich 86, bach 9 |
| 4 Jahre, weit voraus, lernt schnell | gemischt | 52 | 36 | 174 | 4.7 | 89 % | 24 % | 53 | 0 | 6 | zuhause 36, picknick 94, spielplatz 53, teich 50, bach 5 |
| 5 Jahre, altersgemäß, lernt mittel | gemischt | 52 | 37 | 191 | 5.1 | 77 % | 25 % | 53 | 0 | 4 | zuhause 41, picknick 102, spielplatz 55, teich 53, bach 4 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | gemischt | 52 | 80 | 408 | 4.8 | 51 % | 25 % | 62 | 0 | 7 | zuhause 103, picknick 243, spielplatz 122, teich 120, bach 17 |
| 6 Jahre, altersgemäß, lernt schnell | gemischt | 52 | 23 | 126 | 5.3 | 92 % | 25 % | 53 | 0 | 2 | zuhause 26, picknick 62, spielplatz 32, teich 33, bach 3 |
| 3 Jahre, Anfang, lernt mittel | treu | 52 | 102 | 362 | 3.3 | 58 % | 21 % | 53 | 0 | 11 | zuhause 32, picknick 446, spielplatz 183, teich 179, bach 7 |
| 3 Jahre, Anfang, lernt langsam | treu | 52 | 116 | 474 | 4.1 | 49 % | 22 % | 53 | 0 | 15 | zuhause 33, picknick 492, spielplatz 203, teich 198, bach 9 |
| 4 Jahre, altersgemäß, lernt mittel | treu | 52 | 79 | 302 | 3.9 | 61 % | 21 % | 53 | 0 | 9 | zuhause 19, picknick 339, spielplatz 141, teich 137, bach 5 |
| 4 Jahre, weit voraus, lernt schnell | treu | 52 | 38 | 176 | 4.6 | 92 % | 22 % | 53 | 0 | 8 | zuhause 15, picknick 157, spielplatz 70, teich 61, bach 1 |
| 5 Jahre, altersgemäß, lernt mittel | treu | 52 | 34 | 186 | 5.4 | 79 % | 23 % | 53 | 0 | 4 | zuhause 16, picknick 134, spielplatz 54, teich 51, bach 3 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | treu | 52 | 112 | 446 | 4.0 | 46 % | 22 % | 53 | 0 | 10 | zuhause 31, picknick 469, spielplatz 188, teich 188, bach 10 |
| 6 Jahre, altersgemäß, lernt schnell | treu | 52 | 24 | 125 | 5.3 | 94 % | 23 % | 53 | 0 | 1 | zuhause 12, picknick 94, spielplatz 37, teich 37, bach 3 |

## alle 23 gebaut

| Kind | Vorliebe | Kern | Tage | Antworten | je Tag | richtig | Anteil Kind | Sekunden je Vorhaben | Folgefragen | Brücke kaputt | Besuche |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3 Jahre, Anfang, lernt mittel | gemischt | 52 | 85 | 363 | 3.8 | 58 % | 23 % | 53 | 0 | 10 | zuhause 99, picknick 233, spielplatz 118, teich 116, bach 13 |
| 3 Jahre, Anfang, lernt langsam | gemischt | 52 | 108 | 483 | 4.5 | 48 % | 24 % | 62 | 0 | 12 | zuhause 125, picknick 288, spielplatz 148, teich 150, bach 21 |
| 4 Jahre, altersgemäß, lernt mittel | gemischt | 52 | 63 | 288 | 4.6 | 65 % | 25 % | 53 | 0 | 5 | zuhause 75, picknick 163, spielplatz 85, teich 86, bach 9 |
| 4 Jahre, weit voraus, lernt schnell | gemischt | 52 | 36 | 174 | 4.7 | 89 % | 24 % | 53 | 0 | 6 | zuhause 36, picknick 94, spielplatz 53, teich 50, bach 5 |
| 5 Jahre, altersgemäß, lernt mittel | gemischt | 52 | 37 | 191 | 5.1 | 77 % | 25 % | 53 | 0 | 4 | zuhause 41, picknick 102, spielplatz 55, teich 53, bach 4 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | gemischt | 52 | 80 | 408 | 4.8 | 51 % | 25 % | 62 | 0 | 7 | zuhause 103, picknick 243, spielplatz 122, teich 120, bach 17 |
| 6 Jahre, altersgemäß, lernt schnell | gemischt | 52 | 23 | 126 | 5.3 | 92 % | 25 % | 53 | 0 | 2 | zuhause 26, picknick 62, spielplatz 32, teich 33, bach 3 |
| 3 Jahre, Anfang, lernt mittel | treu | 52 | 102 | 362 | 3.3 | 58 % | 21 % | 53 | 0 | 11 | zuhause 32, picknick 446, spielplatz 183, teich 179, bach 7 |
| 3 Jahre, Anfang, lernt langsam | treu | 52 | 116 | 474 | 4.1 | 49 % | 22 % | 53 | 0 | 15 | zuhause 33, picknick 492, spielplatz 203, teich 198, bach 9 |
| 4 Jahre, altersgemäß, lernt mittel | treu | 52 | 79 | 302 | 3.9 | 61 % | 21 % | 53 | 0 | 9 | zuhause 19, picknick 339, spielplatz 141, teich 137, bach 5 |
| 4 Jahre, weit voraus, lernt schnell | treu | 52 | 38 | 176 | 4.6 | 92 % | 22 % | 53 | 0 | 8 | zuhause 15, picknick 157, spielplatz 70, teich 61, bach 1 |
| 5 Jahre, altersgemäß, lernt mittel | treu | 52 | 34 | 186 | 5.4 | 79 % | 23 % | 53 | 0 | 4 | zuhause 16, picknick 134, spielplatz 54, teich 51, bach 3 |
| 5 Jahre, wenig Vorerfahrung, lernt langsam | treu | 52 | 112 | 446 | 4.0 | 46 % | 22 % | 53 | 0 | 10 | zuhause 31, picknick 469, spielplatz 188, teich 188, bach 10 |
| 6 Jahre, altersgemäß, lernt schnell | treu | 52 | 24 | 125 | 5.3 | 94 % | 23 % | 53 | 0 | 1 | zuhause 12, picknick 94, spielplatz 37, teich 37, bach 3 |

## Abwechslung in 20 Tagen

Verschiedene Läufe (Vorhaben, Anlass und Schritte des Kindes) je Platz für das Kind „4 Jahre, altersgemäß, lernt mittel“ mit allen 23 Vorhaben:

kreuzung 5, picknick 28, teich 15, bach 9, zuhause 20, spielplatz 20.

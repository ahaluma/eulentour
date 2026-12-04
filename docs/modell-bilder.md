# Bilder des Datenmodells

Erzeugt von `node werkzeuge/zeichne-modell.mjs` aus `inhalt/modell/`. Nicht von Hand ändern. Beschreibung: [Datenmodell](datenmodell.md).

## Abhängigkeitsnetz der Fähigkeiten

Ein Pfeil führt von einer Vorstufe zu der Fähigkeit, die sie braucht. Gezeigt sind nur direkte Pfeile: Folgt eine Vorstufe schon über einen anderen Weg, fehlt ihr eigener Pfeil. Grau sind Vorstufen aus einem anderen Bereich.

### Zahl und Menge

```mermaid
flowchart LR
  Z1_mehr["Z1-mehr<br/>Mehr erkennen (grob)"]
  Z1_weniger["Z1-weniger<br/>Weniger erkennen (grob)"]
  Z2["Z2<br/>Kleine Mengen auf einen Blick"]
  Z3_3["Z3-3<br/>Zahlwortreihe bis 3"]
  Z3_5["Z3-5<br/>Zahlwortreihe bis 5"]
  Z3_10["Z3-10<br/>Zahlwortreihe bis 10"]
  Z4_3["Z4-3<br/>Eins-zu-eins zählen bis 3"]
  Z4_5["Z4-5<br/>Eins-zu-eins zählen bis 5"]
  Z4_10["Z4-10<br/>Eins-zu-eins zählen bis 10"]
  Z5_3["Z5-3<br/>Anzahl geben bis 3"]
  Z5_5["Z5-5<br/>Anzahl geben bis 5"]
  Z5_10["Z5-10<br/>Anzahl geben bis 10"]
  Z6_3["Z6-3<br/>Anzahl bestimmen bis 3"]
  Z6_5["Z6-5<br/>Anzahl bestimmen bis 5"]
  Z6_10["Z6-10<br/>Anzahl bestimmen bis 10"]
  Z7_3["Z7-3<br/>Anzahl bleibt gleich bis 3"]
  Z7_5["Z7-5<br/>Anzahl bleibt gleich bis 5"]
  Z7_10["Z7-10<br/>Anzahl bleibt gleich bis 10"]
  Z8_mehr_3["Z8-mehr-3<br/>Mehr erkennen bis 3"]
  Z8_weniger_3["Z8-weniger-3<br/>Weniger erkennen bis 3"]
  Z8_gleich_3["Z8-gleich-3<br/>Gleich viele erkennen bis 3"]
  Z8_mehr_5["Z8-mehr-5<br/>Mehr erkennen bis 5"]
  Z8_weniger_5["Z8-weniger-5<br/>Weniger erkennen bis 5"]
  Z8_gleich_5["Z8-gleich-5<br/>Gleich viele erkennen bis 5"]
  Z8_mehr_10["Z8-mehr-10<br/>Mehr erkennen bis 10"]
  Z8_weniger_10["Z8-weniger-10<br/>Weniger erkennen bis 10"]
  Z8_gleich_10["Z8-gleich-10<br/>Gleich viele erkennen bis 10"]
  Z9_mehr_3["Z9-mehr-3<br/>Eins mehr bis 3"]
  Z9_weniger_3["Z9-weniger-3<br/>Eins weniger bis 3"]
  Z9_mehr_5["Z9-mehr-5<br/>Eins mehr bis 5"]
  Z9_weniger_5["Z9-weniger-5<br/>Eins weniger bis 5"]
  Z9_mehr_10["Z9-mehr-10<br/>Eins mehr bis 10"]
  Z9_weniger_10["Z9-weniger-10<br/>Eins weniger bis 10"]
  Z10["Z10<br/>Zahlenbahn"]
  Z11["Z11<br/>Ordnungszahlen"]
  Z12["Z12<br/>Gerecht verteilen"]
  Z13["Z13<br/>Strukturiert erfassen"]
  Z14_3["Z14-3<br/>Zerlegen bis 3"]
  Z14_5["Z14-5<br/>Zerlegen bis 5"]
  Z14_10["Z14-10<br/>Zerlegen bis 10"]
  Z15_3["Z15-3<br/>Fehlender Teil bis 3"]
  Z15_5["Z15-5<br/>Fehlender Teil bis 5"]
  Z15_10["Z15-10<br/>Fehlender Teil bis 10"]
  Z16_3["Z16-3<br/>Dazutun bis 3"]
  Z16_5["Z16-5<br/>Dazutun bis 5"]
  Z16_10["Z16-10<br/>Dazutun bis 10"]
  Z17_3["Z17-3<br/>Wegnehmen bis 3"]
  Z17_5["Z17-5<br/>Wegnehmen bis 5"]
  Z17_10["Z17-10<br/>Wegnehmen bis 10"]
  Z18["Z18<br/>Weiterzählen"]
  Z19_3["Z19-3<br/>Unterschied bis 3"]
  Z19_5["Z19-5<br/>Unterschied bis 5"]
  Z19_10["Z19-10<br/>Unterschied bis 10"]
  Z20["Z20<br/>Ziffern"]
  Z21["Z21<br/>Zählen bis 20"]
  E1["E1<br/>Zehner bündeln"]
  E2["E2<br/>Zehnerfreunde"]
  E3["E3<br/>Zahlenreihe bis 20"]
  E4["E4<br/>Rückwärts und in Zweierschritten zählen"]
  E5["E5<br/>Verdoppeln und Halbieren"]
  E6["E6<br/>Gerade und ungerade"]
  E10["E10<br/>Geld: Münzen und Schein bis zehn Euro"]
  E12["E12<br/>Strichliste: zählen und ablesen"]
  E14["E14<br/>Gleich große Gruppen"]
  E15["E15<br/>In Gruppen aufteilen"]
  E16["E16<br/>Rest beim Aufteilen"]
  Z3_3 --> Z3_5
  Z3_5 --> Z3_10
  Z3_3 --> Z4_3
  Z4_3 --> Z4_5
  Z3_5 --> Z4_5
  Z4_5 --> Z4_10
  Z3_10 --> Z4_10
  Z4_3 --> Z5_3
  Z5_3 --> Z5_5
  Z4_5 --> Z5_5
  Z5_5 --> Z5_10
  Z4_10 --> Z5_10
  Z4_3 --> Z6_3
  Z6_3 --> Z6_5
  Z4_5 --> Z6_5
  Z6_5 --> Z6_10
  Z4_10 --> Z6_10
  Z6_3 --> Z7_3
  Z7_3 --> Z7_5
  Z6_5 --> Z7_5
  Z7_5 --> Z7_10
  Z6_10 --> Z7_10
  Z1_mehr --> Z8_mehr_3
  Z6_3 --> Z8_mehr_3
  Z1_weniger --> Z8_weniger_3
  Z6_3 --> Z8_weniger_3
  Z1_mehr --> Z8_gleich_3
  Z1_weniger --> Z8_gleich_3
  Z6_3 --> Z8_gleich_3
  Z8_mehr_3 --> Z8_mehr_5
  Z6_5 --> Z8_mehr_5
  Z8_weniger_3 --> Z8_weniger_5
  Z6_5 --> Z8_weniger_5
  Z8_gleich_3 --> Z8_gleich_5
  Z6_5 --> Z8_gleich_5
  Z8_mehr_5 --> Z8_mehr_10
  Z6_10 --> Z8_mehr_10
  Z8_weniger_5 --> Z8_weniger_10
  Z6_10 --> Z8_weniger_10
  Z8_gleich_5 --> Z8_gleich_10
  Z6_10 --> Z8_gleich_10
  Z6_3 --> Z9_mehr_3
  Z6_3 --> Z9_weniger_3
  Z9_mehr_3 --> Z9_mehr_5
  Z6_5 --> Z9_mehr_5
  Z9_weniger_3 --> Z9_weniger_5
  Z6_5 --> Z9_weniger_5
  Z9_mehr_5 --> Z9_mehr_10
  Z6_10 --> Z9_mehr_10
  Z9_weniger_5 --> Z9_weniger_10
  Z6_10 --> Z9_weniger_10
  Z3_10 --> Z10
  Z9_mehr_5 --> Z10
  Z9_weniger_5 --> Z10
  Z4_5 --> Z11
  Z8_mehr_5 --> Z12
  Z8_weniger_5 --> Z12
  Z8_gleich_5 --> Z12
  Z2 --> Z13
  Z6_5 --> Z13
  Z7_3 --> Z14_3
  Z5_3 --> Z14_3
  Z14_3 --> Z14_5
  Z7_5 --> Z14_5
  Z5_5 --> Z14_5
  Z14_5 --> Z14_10
  Z7_10 --> Z14_10
  Z5_10 --> Z14_10
  Z14_3 --> Z15_3
  Z15_3 --> Z15_5
  Z14_5 --> Z15_5
  Z15_5 --> Z15_10
  Z14_10 --> Z15_10
  Z9_mehr_3 --> Z16_3
  Z16_3 --> Z16_5
  Z9_mehr_5 --> Z16_5
  Z16_5 --> Z16_10
  Z9_mehr_10 --> Z16_10
  Z9_weniger_3 --> Z17_3
  Z17_3 --> Z17_5
  Z9_weniger_5 --> Z17_5
  Z17_5 --> Z17_10
  Z9_weniger_10 --> Z17_10
  Z16_5 --> Z18
  Z10 --> Z18
  Z8_mehr_3 --> Z19_3
  Z8_weniger_3 --> Z19_3
  Z8_gleich_3 --> Z19_3
  Z15_3 --> Z19_3
  Z19_3 --> Z19_5
  Z8_mehr_5 --> Z19_5
  Z8_weniger_5 --> Z19_5
  Z8_gleich_5 --> Z19_5
  Z15_5 --> Z19_5
  Z19_5 --> Z19_10
  Z8_mehr_10 --> Z19_10
  Z8_weniger_10 --> Z19_10
  Z8_gleich_10 --> Z19_10
  Z15_10 --> Z19_10
  Z6_10 --> Z20
  Z5_10 --> Z21
  Z21 --> E1
  Z13 --> E1
  Z15_10 --> E2
  Z10 --> E3
  Z21 --> E3
  E3 --> E4
  Z12 --> E5
  Z13 --> E5
  Z12 --> E6
  Z14_10 --> E10
  Z20 --> E10
  Z8_mehr_10 --> E12
  Z8_weniger_10 --> E12
  Z8_gleich_10 --> E12
  Z13 --> E12
  E5 --> E14
  E14 --> E15
  E15 --> E16
  E6 --> E16
  classDef fremd fill:#eee,stroke:#999,color:#555
```

### Muster

```mermaid
flowchart LR
  M1["M1<br/>Sortieren"]
  M2["M2<br/>Muster nachlegen"]
  M3["M3<br/>AB-Muster fortsetzen"]
  M4["M4<br/>Lücke und Fehler finden"]
  M5["M5<br/>Längere Muster"]
  M6["M6<br/>Muster übertragen"]
  M7["M7<br/>Musterkern erkennen"]
  E13["E13<br/>Sicher, möglich, unmöglich"]
  M1 --> M2
  M2 --> M3
  M3 --> M4
  M4 --> M5
  M3 --> M6
  M5 --> M7
  M1 --> E13
  classDef fremd fill:#eee,stroke:#999,color:#555
```

### Raum und Form

```mermaid
flowchart LR
  R1["R1<br/>Lage I: auf, unter, in, neben"]
  R2["R2<br/>Lage II: vor, hinter, zwischen"]
  R3["R3<br/>Links und rechts"]
  R4["R4<br/>Formen erkennen"]
  R5["R5<br/>Formen zusammensetzen"]
  R6["R6<br/>Gleich, nur gedreht"]
  E7["E7<br/>Symmetrie"]
  E8["E8<br/>Körper: Kugel, Würfel, Zylinder, Quader"]
  E9["E9<br/>Wege beschreiben und folgen"]
  R1 --> R2
  R2 --> R3
  M1 --> R4
  R4 --> R5
  R4 --> R6
  R6 --> E7
  M2 --> E7
  R4 --> E8
  R3 --> E9
  M1["M1<br/>Sortieren"]:::fremd
  M2["M2<br/>Muster nachlegen"]:::fremd
  classDef fremd fill:#eee,stroke:#999,color:#555
```

### Größen und Messen

```mermaid
flowchart LR
  G1["G1<br/>Länge direkt vergleichen"]
  G2["G2<br/>Nach Länge ordnen"]
  G3["G3<br/>Gewicht vergleichen"]
  G4["G4<br/>Inhalt vergleichen"]
  G5["G5<br/>Mit Einheiten messen"]
  E11["E11<br/>Die Uhr: volle Stunden"]
  G1 --> G2
  Z1_mehr --> G4
  Z1_weniger --> G4
  G1 --> G5
  Z6_10 --> G5
  Z10 --> E11
  Z11 --> E11
  Z1_mehr["Z1-mehr<br/>Mehr erkennen (grob)"]:::fremd
  Z1_weniger["Z1-weniger<br/>Weniger erkennen (grob)"]:::fremd
  Z6_10["Z6-10<br/>Anzahl bestimmen bis 10"]:::fremd
  Z10["Z10<br/>Zahlenbahn"]:::fremd
  Z11["Z11<br/>Ordnungszahlen"]:::fremd
  classDef fremd fill:#eee,stroke:#999,color:#555
```

## Zustandsbäume der Vorhaben

### PK Picknick

Das Bild führt alle Zustände mit derselben Lage zusammen (gleich oder nicht gleich viele auf den Tellern, Rest auf dem Tablett oder nicht). Ein Pfeil zurück in dieselbe Lage ist ein Gespräch, das die Lage nicht ändert.

```mermaid
flowchart TD
  anfang(["Anfang: Tablett voll"])
  verteilen(["Kind verteilt frei"])
  mehrLeer(["nicht gleich viele, Tablett leer"])
  gleichLeer(["gleich viele, Tablett leer"])
  ende(["Essen"])
  mehrRest(["nicht gleich viele, Rest auf dem Tablett"])
  gleichRest(["gleich viele, Rest auf dem Tablett"])
  anfang -->|menge, zehner| verteilen
  verteilen -->|verteilen| mehrRest
  verteilen -->|verteilen| mehrLeer
  verteilen -->|verteilen| gleichRest
  verteilen -->|verteilen| gleichLeer
  mehrLeer -->|geben, mehr, teller| mehrLeer
  mehrLeer -->|geben, gerecht| gleichLeer
  gleichLeer -->|gleich, mehr, teller| gleichLeer
  gleichLeer -->|essen| ende
  mehrLeer -->|essen| ende
  mehrRest -->|geben, mehr, rest, teller| mehrRest
  mehrRest -->|geben| mehrLeer
  mehrRest -->|essen| ende
  mehrRest -->|geben| gleichLeer
  gleichRest -->|rest, teller| gleichRest
  gleichRest -->|gerecht| gleichLeer
  gleichRest -->|essen| ende
  mehrRest -->|geben| gleichRest
```

So bleibt der Baum klein: Die genauen Zahlen wachsen mit den Stellschrauben, die zusammengeführten Zustände nicht.

| Probe | Zustände ohne Zusammenführen | zusammengeführt | im Bild | längster Weg | Fragen auf einem Weg | Fähigkeiten |
| --- | --- | --- | --- | --- | --- | --- |
| stuecke 4, gaeste 0 | 958 | 161 | 7 | 7 | höchstens 5 | 22 |
| stuecke 6, gaeste 1 | 4743 | 161 | 7 | 7 | höchstens 5 | 31 |
| stuecke 9, gaeste 1 | 14322 | 161 | 7 | 7 | höchstens 5 | 31 |
| stuecke 12, gaeste 0 | 8198 | 161 | 7 | 7 | höchstens 5 | 33 |
| stuecke 15, gaeste 1 | 64530 | 161 | 7 | 7 | höchstens 5 | 33 |

| Lage | Fähigkeiten, die sich zeigen lassen |
| --- | --- |
| anfang | E1, Z3-10, Z3-5, Z4-10, Z4-5, Z6-10, Z6-5 |
| verteilen | – |
| mehrLeer | Z1-mehr, Z1-weniger, Z12, Z17-10, Z17-5, Z3-10, Z3-3, Z3-5, Z4-10, Z4-3, Z4-5, Z5-10, Z5-5, Z6-10, Z6-3, Z6-5, Z8-gleich-10, Z8-gleich-3, Z8-gleich-5, Z8-mehr-10, Z8-mehr-3, Z8-mehr-5, Z8-weniger-10, Z8-weniger-3, Z8-weniger-5, Z9-mehr-10, Z9-mehr-5 |
| gleichLeer | Z1-mehr, Z1-weniger, Z3-10, Z3-3, Z3-5, Z4-10, Z4-3, Z4-5, Z6-10, Z6-3, Z6-5, Z7-10, Z7-3, Z7-5, Z8-gleich-10, Z8-gleich-3, Z8-gleich-5, Z8-mehr-10, Z8-mehr-3, Z8-mehr-5, Z8-weniger-10, Z8-weniger-3, Z8-weniger-5 |
| ende | – |
| mehrRest | Z1-mehr, Z1-weniger, Z17-10, Z17-3, Z17-5, Z21, Z3-10, Z3-3, Z3-5, Z4-10, Z4-3, Z4-5, Z5-10, Z5-3, Z5-5, Z6-10, Z6-3, Z6-5, Z8-gleich-10, Z8-gleich-3, Z8-gleich-5, Z8-mehr-10, Z8-mehr-3, Z8-mehr-5, Z8-weniger-10, Z8-weniger-3, Z8-weniger-5, Z9-mehr-10, Z9-mehr-3, Z9-mehr-5 |
| gleichRest | Z12, Z21, Z3-10, Z3-3, Z3-5, Z4-10, Z4-3, Z4-5, Z6-10, Z6-3, Z6-5 |

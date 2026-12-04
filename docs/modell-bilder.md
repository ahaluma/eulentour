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

| Vorhaben | Proben | Zustände ohne Zusammenführen (größte Probe) | zusammengeführt | im Bild | längster Weg | Fragen auf einem Weg | Fähigkeiten |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [K1 Wer kommt mit?](#k1-wer-kommt-mit) | 4 | 105 | 83 | 14 | 7 | höchstens 5 | 15 |
| [PK Picknick](#pk-picknick) | 5 | 64530 | 161 | 7 | 7 | höchstens 5 | 35 |
| [P3 Saft einschenken](#p3-saft-einschenken) | 2 | 35 | 35 | 10 | 5 | höchstens 3 | 1 |
| [P5 Schmuck fürs Fest](#p5-schmuck-fürs-fest) | 2 | 111 | 111 | 14 | 7 | höchstens 5 | 6 |
| [P6 Äpfel pflücken](#p6-äpfel-pflücken) | 3 | 488 | 130 | 22 | 11 | höchstens 5 | 16 |
| [S1 Anstellen](#s1-anstellen) | 3 | 290 | 171 | 22 | 11 | höchstens 5 | 11 |
| [S2 Eisstand](#s2-eisstand) | 3 | 151 | 151 | 30 | 15 | höchstens 5 | 16 |
| [S3 Froschteich](#s3-froschteich) | 2 | 918 | 224 | 26 | 13 | höchstens 5 | 14 |
| [S4 Wippe und Sandkasten](#s4-wippe-und-sandkasten) | 2 | 67 | 67 | 16 | 8 | höchstens 5 | 6 |
| [T1 Enten füttern](#t1-enten-füttern) | 6 | 715 | 553 | 42 | 21 | höchstens 5 | 43 |
| [T2 Über den Graben](#t2-über-den-graben) | 2 | 56 | 56 | 16 | 8 | höchstens 5 | 6 |
| [W1 Brücke bauen](#w1-brücke-bauen) | 3 | 103 | 103 | 22 | 13 | höchstens 5 | 19 |
| [H1 Essen zu Hause](#h1-essen-zu-hause) | 4 | 151 | 151 | 24 | 13 | höchstens 5 | 19 |
| [H2 Kinderzimmer aufräumen](#h2-kinderzimmer-aufräumen) | 2 | 172 | 172 | 22 | 11 | höchstens 5 | 8 |
| [H3 Eier für den Kuchen](#h3-eier-für-den-kuchen) | 4 | 184 | 115 | 28 | 14 | höchstens 5 | 17 |
| [U1 Krümel versteckt sich](#u1-krümel-versteckt-sich) | 2 | 55 | 55 | 12 | 6 | höchstens 4 | 2 |
| [B1 Baumhaus: erst aufräumen](#b1-baumhaus-erst-aufräumen) | 3 | 15 | 15 | 6 | 5 | höchstens 3 | 6 |
| [B2 Baumhaus: spielen und danach](#b2-baumhaus-spielen-und-danach) | 3 | 71 | 43 | 8 | 7 | höchstens 5 | 17 |

Das Picknick hat ein eigenes Zustandsmodell; sein Bild zeigt Lagen (gleich oder nicht gleich viele auf den Tellern, Rest auf dem Tablett oder nicht). Die übrigen Vorhaben folgen einer festen Reihenfolge (`ablauf.js`); ihr Bild zeigt die Ereignisse, „weiter“ heißt übersprungen. Die Tabelle unter jedem Bild nennt, welche Fähigkeiten sich wo zeigen lassen.

### K1 Wer kommt mit?

```mermaid
flowchart TD
  anfang(["anfang"])
  verzaehlt__2_(["verzaehlt (2)"])
  kommt__2_(["kommt (2)"])
  zaehlen__2_(["zaehlen (2)"])
  geht__2_(["geht (2)"])
  richtung__2_(["richtung (2)"])
  fertig__2_(["fertig (2)"])
  ende(["ende"])
  zaehlen__1_(["zaehlen (1)"])
  kommt__1_(["kommt (1)"])
  verzaehlt__1_(["verzaehlt (1)"])
  geht__1_(["geht (1)"])
  richtung__1_(["richtung (1)"])
  fertig__1_(["fertig (1)"])
  anfang -->|beginn| zaehlen__1_
  anfang -->|beginn| verzaehlt__2_
  verzaehlt__2_ -->|verzaehlt, weiter| kommt__2_
  kommt__2_ -->|kommt, weiter| zaehlen__2_
  zaehlen__2_ -->|weiter, zaehlen| geht__2_
  geht__2_ -->|geht, weiter| richtung__2_
  richtung__2_ -->|richtung, weiter| fertig__2_
  fertig__2_ -->|ende| ende
  zaehlen__1_ -->|weiter, zaehlen| kommt__1_
  kommt__1_ -->|kommt, weiter| verzaehlt__1_
  verzaehlt__1_ -->|verzaehlt, weiter| geht__1_
  geht__1_ -->|geht, weiter| richtung__1_
  richtung__1_ -->|richtung, weiter| fertig__1_
  fertig__1_ -->|ende| ende
```

| Stelle | Fähigkeiten, die sich zeigen lassen |
| --- | --- |
| verzaehlt (2) | Z3-3, Z3-5, Z4-3, Z4-5 |
| kommt (2) | Z16-3, Z16-5, Z9-mehr-3, Z9-mehr-5 |
| zaehlen (2) | Z6-3, Z6-5 |
| geht (2) | Z17-3, Z17-5, Z9-weniger-3, Z9-weniger-5 |
| richtung (2) | R3 |
| zaehlen (1) | Z6-3, Z6-5 |
| kommt (1) | Z16-3, Z16-5, Z9-mehr-3, Z9-mehr-5 |
| verzaehlt (1) | Z3-3, Z3-5, Z4-3, Z4-5 |
| geht (1) | Z17-3, Z17-5, Z9-weniger-3, Z9-weniger-5 |
| richtung (1) | R3 |

### PK Picknick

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
| Anfang: Tablett voll | E1, Z3-10, Z3-5, Z4-10, Z4-5, Z6-10, Z6-5 |
| Kind verteilt frei | – |
| nicht gleich viele, Tablett leer | Z1-mehr, Z1-weniger, Z12, Z17-10, Z17-5, Z3-10, Z3-3, Z3-5, Z4-10, Z4-3, Z4-5, Z5-10, Z5-5, Z6-10, Z6-3, Z6-5, Z8-gleich-10, Z8-gleich-3, Z8-gleich-5, Z8-mehr-10, Z8-mehr-3, Z8-mehr-5, Z8-weniger-10, Z8-weniger-3, Z8-weniger-5, Z9-mehr-10, Z9-mehr-5 |
| gleich viele, Tablett leer | Z1-mehr, Z1-weniger, Z3-10, Z3-3, Z3-5, Z4-10, Z4-3, Z4-5, Z6-10, Z6-3, Z6-5, Z7-10, Z7-3, Z7-5, Z8-gleich-10, Z8-gleich-3, Z8-gleich-5, Z8-mehr-10, Z8-mehr-3, Z8-mehr-5, Z8-weniger-10, Z8-weniger-3, Z8-weniger-5 |
| Essen | – |
| nicht gleich viele, Rest auf dem Tablett | Z1-mehr, Z1-weniger, Z17-10, Z17-3, Z17-5, Z21, Z3-10, Z3-3, Z3-5, Z4-10, Z4-3, Z4-5, Z5-10, Z5-3, Z5-5, Z6-10, Z6-3, Z6-5, Z8-gleich-10, Z8-gleich-3, Z8-gleich-5, Z8-mehr-10, Z8-mehr-3, Z8-mehr-5, Z8-weniger-10, Z8-weniger-3, Z8-weniger-5, Z9-mehr-10, Z9-mehr-3, Z9-mehr-5 |
| gleich viele, Rest auf dem Tablett | Z12, Z21, Z3-10, Z3-3, Z3-5, Z4-10, Z4-3, Z4-5, Z6-10, Z6-3, Z6-5 |

### P3 Saft einschenken

```mermaid
flowchart TD
  anfang(["anfang"])
  umschuetten__2_(["umschuetten (2)"])
  mehr__2_(["mehr (2)"])
  weniger__2_(["weniger (2)"])
  fertig__2_(["fertig (2)"])
  ende(["ende"])
  mehr__1_(["mehr (1)"])
  umschuetten__1_(["umschuetten (1)"])
  weniger__1_(["weniger (1)"])
  fertig__1_(["fertig (1)"])
  anfang -->|beginn| mehr__1_
  anfang -->|beginn| umschuetten__2_
  umschuetten__2_ -->|umschuetten, weiter| mehr__2_
  mehr__2_ -->|mehr, weiter| weniger__2_
  weniger__2_ -->|weiter, weniger| fertig__2_
  fertig__2_ -->|ende| ende
  mehr__1_ -->|mehr, weiter| umschuetten__1_
  umschuetten__1_ -->|umschuetten, weiter| weniger__1_
  weniger__1_ -->|weiter, weniger| fertig__1_
  fertig__1_ -->|ende| ende
```

| Stelle | Fähigkeiten, die sich zeigen lassen |
| --- | --- |
| umschuetten (2) | G4 |
| mehr (2) | G4 |
| weniger (2) | G4 |
| mehr (1) | G4 |
| umschuetten (1) | G4 |
| weniger (1) | G4 |

### P5 Schmuck fürs Fest

```mermaid
flowchart TD
  anfang(["anfang"])
  kern__2_(["kern (2)"])
  fortsetzen__2_(["fortsetzen (2)"])
  blaetter__2_(["blaetter (2)"])
  nachlegen__2_(["nachlegen (2)"])
  fehler__2_(["fehler (2)"])
  fertig__2_(["fertig (2)"])
  ende(["ende"])
  nachlegen__1_(["nachlegen (1)"])
  fortsetzen__1_(["fortsetzen (1)"])
  fehler__1_(["fehler (1)"])
  blaetter__1_(["blaetter (1)"])
  kern__1_(["kern (1)"])
  fertig__1_(["fertig (1)"])
  anfang -->|beginn| nachlegen__1_
  anfang -->|beginn| kern__2_
  kern__2_ -->|kern, weiter| fortsetzen__2_
  fortsetzen__2_ -->|fortsetzen, weiter| blaetter__2_
  blaetter__2_ -->|blaetter, weiter| nachlegen__2_
  nachlegen__2_ -->|nachlegen, weiter| fehler__2_
  fehler__2_ -->|fehler, weiter| fertig__2_
  fertig__2_ -->|ende| ende
  nachlegen__1_ -->|nachlegen, weiter| fortsetzen__1_
  fortsetzen__1_ -->|fortsetzen, weiter| fehler__1_
  fehler__1_ -->|fehler, weiter| blaetter__1_
  blaetter__1_ -->|blaetter, weiter| kern__1_
  kern__1_ -->|kern, weiter| fertig__1_
  fertig__1_ -->|ende| ende
```

| Stelle | Fähigkeiten, die sich zeigen lassen |
| --- | --- |
| kern (2) | M7 |
| fortsetzen (2) | M3, M5 |
| blaetter (2) | M6 |
| nachlegen (2) | M2 |
| fehler (2) | M4 |
| nachlegen (1) | M2 |
| fortsetzen (1) | M3, M5 |
| fehler (1) | M4 |
| blaetter (1) | M6 |
| kern (1) | M7 |

### P6 Äpfel pflücken

```mermaid
flowchart TD
  anfang(["anfang"])
  pfluecken__2_(["pfluecken (2)"])
  wurm__2_(["wurm (2)"])
  drin__2_(["drin (2)"])
  mehr__2_(["mehr (2)"])
  faellt__2_(["faellt (2)"])
  voll__2_(["voll (2)"])
  verteilen__2_(["verteilen (2)"])
  deckel__2_(["deckel (2)"])
  zweite__2_(["zweite (2)"])
  fertig__2_(["fertig (2)"])
  ende(["ende"])
  pfluecken__1_(["pfluecken (1)"])
  drin__1_(["drin (1)"])
  faellt__1_(["faellt (1)"])
  voll__1_(["voll (1)"])
  wurm__1_(["wurm (1)"])
  mehr__1_(["mehr (1)"])
  deckel__1_(["deckel (1)"])
  zweite__1_(["zweite (1)"])
  verteilen__1_(["verteilen (1)"])
  fertig__1_(["fertig (1)"])
  anfang -->|beginn| pfluecken__1_
  anfang -->|beginn| pfluecken__2_
  pfluecken__2_ -->|pfluecken| wurm__2_
  wurm__2_ -->|weiter, wurm| drin__2_
  drin__2_ -->|drin, weiter| mehr__2_
  mehr__2_ -->|mehr, weiter| faellt__2_
  faellt__2_ -->|faellt, weiter| voll__2_
  voll__2_ -->|voll, weiter| verteilen__2_
  verteilen__2_ -->|verteilen, weiter| deckel__2_
  deckel__2_ -->|deckel, weiter| zweite__2_
  zweite__2_ -->|weiter, zweite| fertig__2_
  fertig__2_ -->|ende| ende
  pfluecken__1_ -->|pfluecken| drin__1_
  drin__1_ -->|drin, weiter| faellt__1_
  faellt__1_ -->|faellt, weiter| voll__1_
  voll__1_ -->|voll, weiter| wurm__1_
  wurm__1_ -->|weiter, wurm| mehr__1_
  mehr__1_ -->|mehr, weiter| deckel__1_
  deckel__1_ -->|deckel, weiter| zweite__1_
  zweite__1_ -->|weiter, zweite| verteilen__1_
  verteilen__1_ -->|verteilen, weiter| fertig__1_
  fertig__1_ -->|ende| ende
```

| Stelle | Fähigkeiten, die sich zeigen lassen |
| --- | --- |
| pfluecken (2) | Z3-10, Z4-10 |
| wurm (2) | Z17-10, Z9-weniger-10 |
| drin (2) | Z13, Z6-10 |
| mehr (2) | Z19-10, Z8-gleich-10, Z8-mehr-10, Z8-weniger-10 |
| faellt (2) | Z16-10, Z9-mehr-10 |
| voll (2) | Z15-10 |
| verteilen (2) | Z12 |
| deckel (2) | Z18 |
| zweite (2) | Z21 |
| pfluecken (1) | Z3-10, Z4-10 |
| drin (1) | Z13, Z6-10 |
| faellt (1) | Z16-10, Z9-mehr-10 |
| voll (1) | Z15-10 |
| wurm (1) | Z17-10, Z9-weniger-10 |
| mehr (1) | Z19-10, Z8-gleich-10, Z8-mehr-10, Z8-weniger-10 |
| deckel (1) | Z18 |
| zweite (1) | Z21 |
| verteilen (1) | Z12 |

### S1 Anstellen

```mermaid
flowchart TD
  anfang(["anfang"])
  anstellen__2_(["anstellen (2)"])
  kommen__2_(["kommen (2)"])
  lage__2_(["lage (2)"])
  erster__2_(["erster (2)"])
  gehen__2_(["gehen (2)"])
  ruecken__2_(["ruecken (2)"])
  falter__2_(["falter (2)"])
  rollen__2_(["rollen (2)"])
  striche__2_(["striche (2)"])
  fertig__2_(["fertig (2)"])
  ende(["ende"])
  erster__1_(["erster (1)"])
  anstellen__1_(["anstellen (1)"])
  lage__1_(["lage (1)"])
  ruecken__1_(["ruecken (1)"])
  kommen__1_(["kommen (1)"])
  gehen__1_(["gehen (1)"])
  falter__1_(["falter (1)"])
  rollen__1_(["rollen (1)"])
  striche__1_(["striche (1)"])
  fertig__1_(["fertig (1)"])
  anfang -->|beginn| erster__1_
  anfang -->|beginn| anstellen__2_
  anstellen__2_ -->|anstellen, weiter| kommen__2_
  kommen__2_ -->|kommen, weiter| lage__2_
  lage__2_ -->|lage, weiter| erster__2_
  erster__2_ -->|erster, weiter| gehen__2_
  gehen__2_ -->|gehen, weiter| ruecken__2_
  ruecken__2_ -->|ruecken, weiter| falter__2_
  falter__2_ -->|falter, weiter| rollen__2_
  rollen__2_ -->|rollen, weiter| striche__2_
  striche__2_ -->|striche, weiter| fertig__2_
  fertig__2_ -->|ende| ende
  erster__1_ -->|erster, weiter| anstellen__1_
  anstellen__1_ -->|anstellen, weiter| lage__1_
  lage__1_ -->|lage, weiter| ruecken__1_
  ruecken__1_ -->|ruecken, weiter| kommen__1_
  kommen__1_ -->|kommen, weiter| gehen__1_
  gehen__1_ -->|gehen, weiter| falter__1_
  falter__1_ -->|falter, weiter| rollen__1_
  rollen__1_ -->|rollen, weiter| striche__1_
  striche__1_ -->|striche, weiter| fertig__1_
  fertig__1_ -->|ende| ende
```

| Stelle | Fähigkeiten, die sich zeigen lassen |
| --- | --- |
| anstellen (2) | Z11 |
| kommen (2) | Z16-3, Z16-5 |
| lage (2) | R2 |
| erster (2) | Z11 |
| gehen (2) | Z17-3, Z17-5 |
| ruecken (2) | Z7-3, Z7-5 |
| falter (2) | E7 |
| rollen (2) | E8 |
| striche (2) | E12 |
| erster (1) | Z11 |
| anstellen (1) | Z11 |
| lage (1) | R2 |
| ruecken (1) | Z7-3, Z7-5 |
| kommen (1) | Z16-3, Z16-5 |
| gehen (1) | Z17-3, Z17-5 |
| falter (1) | E7 |
| rollen (1) | E8 |
| striche (1) | E12 |

### S2 Eisstand

```mermaid
flowchart TD
  anfang(["anfang"])
  wievielte__2_(["wievielte (2)"])
  mehr__2_(["mehr (2)"])
  muster__2_(["muster (2)"])
  stapel__2_(["stapel (2)"])
  waffel__2_(["waffel (2)"])
  kugeln__2_(["kugeln (2)"])
  doppelt__2_(["doppelt (2)"])
  paare__2_(["paare (2)"])
  gruppen__2_(["gruppen (2)"])
  aufteilen__2_(["aufteilen (2)"])
  rest__2_(["rest (2)"])
  bezahlen__2_(["bezahlen (2)"])
  glas__2_(["glas (2)"])
  fertig__2_(["fertig (2)"])
  ende(["ende"])
  wievielte__1_(["wievielte (1)"])
  waffel__1_(["waffel (1)"])
  kugeln__1_(["kugeln (1)"])
  stapel__1_(["stapel (1)"])
  muster__1_(["muster (1)"])
  mehr__1_(["mehr (1)"])
  doppelt__1_(["doppelt (1)"])
  paare__1_(["paare (1)"])
  gruppen__1_(["gruppen (1)"])
  aufteilen__1_(["aufteilen (1)"])
  rest__1_(["rest (1)"])
  bezahlen__1_(["bezahlen (1)"])
  glas__1_(["glas (1)"])
  fertig__1_(["fertig (1)"])
  anfang -->|beginn| wievielte__1_
  anfang -->|beginn| wievielte__2_
  wievielte__2_ -->|weiter, wievielte| mehr__2_
  mehr__2_ -->|mehr, weiter| muster__2_
  muster__2_ -->|muster, weiter| stapel__2_
  stapel__2_ -->|stapel, weiter| waffel__2_
  waffel__2_ -->|waffel, weiter| kugeln__2_
  kugeln__2_ -->|kugeln, weiter| doppelt__2_
  doppelt__2_ -->|doppelt, weiter| paare__2_
  paare__2_ -->|paare, weiter| gruppen__2_
  gruppen__2_ -->|gruppen, weiter| aufteilen__2_
  aufteilen__2_ -->|aufteilen, weiter| rest__2_
  rest__2_ -->|rest, weiter| bezahlen__2_
  bezahlen__2_ -->|bezahlen, weiter| glas__2_
  glas__2_ -->|glas, weiter| fertig__2_
  fertig__2_ -->|ende| ende
  wievielte__1_ -->|weiter, wievielte| waffel__1_
  waffel__1_ -->|waffel, weiter| kugeln__1_
  kugeln__1_ -->|kugeln, weiter| stapel__1_
  stapel__1_ -->|stapel, weiter| muster__1_
  muster__1_ -->|muster, weiter| mehr__1_
  mehr__1_ -->|mehr, weiter| doppelt__1_
  doppelt__1_ -->|doppelt, weiter| paare__1_
  paare__1_ -->|paare, weiter| gruppen__1_
  gruppen__1_ -->|gruppen, weiter| aufteilen__1_
  aufteilen__1_ -->|aufteilen, weiter| rest__1_
  rest__1_ -->|rest, weiter| bezahlen__1_
  bezahlen__1_ -->|bezahlen, weiter| glas__1_
  glas__1_ -->|glas, weiter| fertig__1_
  fertig__1_ -->|ende| ende
```

| Stelle | Fähigkeiten, die sich zeigen lassen |
| --- | --- |
| wievielte (2) | Z11 |
| mehr (2) | Z19-3, Z19-5 |
| muster (2) | M4, M5 |
| stapel (2) | M3 |
| waffel (2) | Z5-3, Z5-5 |
| kugeln (2) | Z12 |
| doppelt (2) | E5 |
| paare (2) | E6 |
| gruppen (2) | E14 |
| aufteilen (2) | E15 |
| rest (2) | E16 |
| bezahlen (2) | E10 |
| glas (2) | E13 |
| wievielte (1) | Z11 |
| waffel (1) | Z5-3, Z5-5 |
| kugeln (1) | Z12 |
| stapel (1) | M3 |
| muster (1) | M4, M5 |
| mehr (1) | Z19-3, Z19-5 |
| doppelt (1) | E5 |
| paare (1) | E6 |
| gruppen (1) | E14 |
| aufteilen (1) | E15 |
| rest (1) | E16 |
| bezahlen (1) | E10 |
| glas (1) | E13 |

### S3 Froschteich

```mermaid
flowchart TD
  anfang(["anfang"])
  zahl__2_(["zahl (2)"])
  zaehlen__2_(["zaehlen (2)"])
  laub__2_(["laub (2)"])
  wer__2_(["wer (2)"])
  huepfen__2_(["huepfen (2)"])
  zurueck__2_(["zurueck (2)"])
  fehlen__2_(["fehlen (2)"])
  zehn__2_(["zehn (2)"])
  wuerfel__2_(["wuerfel (2)"])
  reihe__2_(["reihe (2)"])
  rueckwaerts__2_(["rueckwaerts (2)"])
  fertig__2_(["fertig (2)"])
  ende(["ende"])
  zaehlen__1_(["zaehlen (1)"])
  zahl__1_(["zahl (1)"])
  wer__1_(["wer (1)"])
  laub__1_(["laub (1)"])
  huepfen__1_(["huepfen (1)"])
  fehlen__1_(["fehlen (1)"])
  zurueck__1_(["zurueck (1)"])
  zehn__1_(["zehn (1)"])
  wuerfel__1_(["wuerfel (1)"])
  reihe__1_(["reihe (1)"])
  rueckwaerts__1_(["rueckwaerts (1)"])
  fertig__1_(["fertig (1)"])
  anfang -->|beginn| zaehlen__1_
  anfang -->|beginn| zahl__2_
  zahl__2_ -->|weiter, zahl| zaehlen__2_
  zaehlen__2_ -->|weiter, zaehlen| laub__2_
  laub__2_ -->|laub, weiter| wer__2_
  wer__2_ -->|weiter, wer| huepfen__2_
  huepfen__2_ -->|huepfen, weiter| zurueck__2_
  zurueck__2_ -->|weiter, zurueck| fehlen__2_
  fehlen__2_ -->|fehlen, weiter| zehn__2_
  zehn__2_ -->|weiter, zehn| wuerfel__2_
  wuerfel__2_ -->|weiter, wuerfel| reihe__2_
  reihe__2_ -->|reihe, weiter| rueckwaerts__2_
  rueckwaerts__2_ -->|rueckwaerts, weiter| fertig__2_
  fertig__2_ -->|ende| ende
  zaehlen__1_ -->|weiter, zaehlen| zahl__1_
  zahl__1_ -->|weiter, zahl| wer__1_
  wer__1_ -->|weiter, wer| laub__1_
  laub__1_ -->|laub, weiter| huepfen__1_
  huepfen__1_ -->|huepfen, weiter| fehlen__1_
  fehlen__1_ -->|fehlen, weiter| zurueck__1_
  zurueck__1_ -->|weiter, zurueck| zehn__1_
  zehn__1_ -->|weiter, zehn| wuerfel__1_
  wuerfel__1_ -->|weiter, wuerfel| reihe__1_
  reihe__1_ -->|reihe, weiter| rueckwaerts__1_
  rueckwaerts__1_ -->|rueckwaerts, weiter| fertig__1_
  fertig__1_ -->|ende| ende
```

| Stelle | Fähigkeiten, die sich zeigen lassen |
| --- | --- |
| zahl (2) | Z20 |
| zaehlen (2) | Z3-10, Z3-5 |
| laub (2) | Z18 |
| wer (2) | Z10 |
| huepfen (2) | Z10 |
| zurueck (2) | Z17-10, Z17-5 |
| fehlen (2) | Z15-10, Z15-5 |
| zehn (2) | E2 |
| wuerfel (2) | Z13, Z2 |
| reihe (2) | E3 |
| rueckwaerts (2) | E4 |
| zaehlen (1) | Z3-10, Z3-5 |
| zahl (1) | Z20 |
| wer (1) | Z10 |
| laub (1) | Z18 |
| huepfen (1) | Z10 |
| fehlen (1) | Z15-10, Z15-5 |
| zurueck (1) | Z17-10, Z17-5 |
| zehn (1) | E2 |
| wuerfel (1) | Z13, Z2 |
| reihe (1) | E3 |
| rueckwaerts (1) | E4 |

### S4 Wippe und Sandkasten

```mermaid
flowchart TD
  anfang(["anfang"])
  eimer__2_(["eimer (2)"])
  kuchen__2_(["kuchen (2)"])
  messlatte__2_(["messlatte (2)"])
  wippe__2_(["wippe (2)"])
  turm__2_(["turm (2)"])
  kaefer__2_(["kaefer (2)"])
  fertig__2_(["fertig (2)"])
  ende(["ende"])
  wippe__1_(["wippe (1)"])
  eimer__1_(["eimer (1)"])
  messlatte__1_(["messlatte (1)"])
  kuchen__1_(["kuchen (1)"])
  turm__1_(["turm (1)"])
  kaefer__1_(["kaefer (1)"])
  fertig__1_(["fertig (1)"])
  anfang -->|beginn| wippe__1_
  anfang -->|beginn| eimer__2_
  eimer__2_ -->|eimer, weiter| kuchen__2_
  kuchen__2_ -->|kuchen, weiter| messlatte__2_
  messlatte__2_ -->|messlatte, weiter| wippe__2_
  wippe__2_ -->|weiter, wippe| turm__2_
  turm__2_ -->|turm, weiter| kaefer__2_
  kaefer__2_ -->|kaefer, weiter| fertig__2_
  fertig__2_ -->|ende| ende
  wippe__1_ -->|weiter, wippe| eimer__1_
  eimer__1_ -->|eimer, weiter| messlatte__1_
  messlatte__1_ -->|messlatte, weiter| kuchen__1_
  kuchen__1_ -->|kuchen, weiter| turm__1_
  turm__1_ -->|turm, weiter| kaefer__1_
  kaefer__1_ -->|kaefer, weiter| fertig__1_
  fertig__1_ -->|ende| ende
```

| Stelle | Fähigkeiten, die sich zeigen lassen |
| --- | --- |
| eimer (2) | G4 |
| kuchen (2) | Z12 |
| messlatte (2) | G1 |
| wippe (2) | G3 |
| turm (2) | E8 |
| kaefer (2) | E9 |
| wippe (1) | G3 |
| eimer (1) | G4 |
| messlatte (1) | G1 |
| kuchen (1) | Z12 |
| turm (1) | E8 |
| kaefer (1) | E9 |

### T1 Enten füttern

```mermaid
flowchart TD
  anfang(["anfang"])
  schilf__2_(["schilf (2)"])
  wieviele__2_(["wieviele (2)"])
  landen__2_(["landen (2)"])
  brot__2_(["brot (2)"])
  fehlt__2_(["fehlt (2)"])
  kueken__2_(["kueken (2)"])
  auseinander__2_(["auseinander (2)"])
  mehr__2_(["mehr (2)"])
  buchten__2_(["buchten (2)"])
  zerlegen__2_(["zerlegen (2)"])
  tauchen__2_(["tauchen (2)"])
  schar__2_(["schar (2)"])
  doppelt__2_(["doppelt (2)"])
  paare__2_(["paare (2)"])
  gruppen__2_(["gruppen (2)"])
  aufteilen__2_(["aufteilen (2)"])
  rest__2_(["rest (2)"])
  falter__2_(["falter (2)"])
  striche__2_(["striche (2)"])
  fertig__2_(["fertig (2)"])
  ende(["ende"])
  wieviele__1_(["wieviele (1)"])
  brot__1_(["brot (1)"])
  fehlt__1_(["fehlt (1)"])
  tauchen__1_(["tauchen (1)"])
  landen__1_(["landen (1)"])
  schilf__1_(["schilf (1)"])
  buchten__1_(["buchten (1)"])
  mehr__1_(["mehr (1)"])
  zerlegen__1_(["zerlegen (1)"])
  kueken__1_(["kueken (1)"])
  auseinander__1_(["auseinander (1)"])
  schar__1_(["schar (1)"])
  doppelt__1_(["doppelt (1)"])
  paare__1_(["paare (1)"])
  gruppen__1_(["gruppen (1)"])
  aufteilen__1_(["aufteilen (1)"])
  rest__1_(["rest (1)"])
  falter__1_(["falter (1)"])
  striche__1_(["striche (1)"])
  fertig__1_(["fertig (1)"])
  anfang -->|beginn| wieviele__1_
  anfang -->|beginn| schilf__2_
  schilf__2_ -->|schilf, weiter| wieviele__2_
  wieviele__2_ -->|weiter, wieviele| landen__2_
  landen__2_ -->|landen, weiter| brot__2_
  brot__2_ -->|brot, weiter| kueken__2_
  brot__2_ -->|brot| fehlt__2_
  fehlt__2_ -->|fehlt| kueken__2_
  kueken__2_ -->|kueken, weiter| auseinander__2_
  auseinander__2_ -->|auseinander, weiter| mehr__2_
  mehr__2_ -->|mehr, weiter| buchten__2_
  buchten__2_ -->|buchten, weiter| zerlegen__2_
  zerlegen__2_ -->|weiter, zerlegen| tauchen__2_
  tauchen__2_ -->|tauchen, weiter| schar__2_
  schar__2_ -->|schar, weiter| doppelt__2_
  doppelt__2_ -->|doppelt, weiter| paare__2_
  paare__2_ -->|paare, weiter| gruppen__2_
  gruppen__2_ -->|gruppen, weiter| aufteilen__2_
  aufteilen__2_ -->|aufteilen, weiter| rest__2_
  rest__2_ -->|rest, weiter| falter__2_
  falter__2_ -->|falter, weiter| striche__2_
  striche__2_ -->|striche, weiter| fertig__2_
  fertig__2_ -->|ende| ende
  wieviele__1_ -->|weiter, wieviele| brot__1_
  brot__1_ -->|brot, weiter| tauchen__1_
  brot__1_ -->|brot| fehlt__1_
  fehlt__1_ -->|fehlt| tauchen__1_
  tauchen__1_ -->|tauchen, weiter| landen__1_
  landen__1_ -->|landen, weiter| schilf__1_
  schilf__1_ -->|schilf, weiter| buchten__1_
  buchten__1_ -->|buchten, weiter| mehr__1_
  mehr__1_ -->|mehr, weiter| zerlegen__1_
  zerlegen__1_ -->|weiter, zerlegen| kueken__1_
  kueken__1_ -->|kueken, weiter| auseinander__1_
  auseinander__1_ -->|auseinander, weiter| schar__1_
  schar__1_ -->|schar, weiter| doppelt__1_
  doppelt__1_ -->|doppelt, weiter| paare__1_
  paare__1_ -->|paare, weiter| gruppen__1_
  gruppen__1_ -->|gruppen, weiter| aufteilen__1_
  aufteilen__1_ -->|aufteilen, weiter| rest__1_
  rest__1_ -->|rest, weiter| falter__1_
  falter__1_ -->|falter, weiter| striche__1_
  striche__1_ -->|striche, weiter| fertig__1_
  fertig__1_ -->|ende| ende
```

| Stelle | Fähigkeiten, die sich zeigen lassen |
| --- | --- |
| schilf (2) | Z15-10, Z15-3, Z15-5 |
| wieviele (2) | Z4-10, Z4-3, Z4-5, Z6-10, Z6-3, Z6-5 |
| landen (2) | Z16-10, Z16-3, Z16-5, Z17-10, Z17-3, Z17-5 |
| brot (2) | Z19-10, Z19-3, Z19-5, Z5-10, Z5-3, Z5-5, Z8-gleich-10, Z8-gleich-3, Z8-gleich-5 |
| fehlt (2) | Z19-10, Z19-3, Z19-5 |
| kueken (2) | Z11 |
| auseinander (2) | Z7-10, Z7-3, Z7-5 |
| mehr (2) | Z1-mehr, Z1-weniger |
| buchten (2) | Z12 |
| zerlegen (2) | Z14-10, Z14-3, Z14-5 |
| tauchen (2) | Z2 |
| schar (2) | Z21 |
| doppelt (2) | E5 |
| paare (2) | E6 |
| gruppen (2) | E14 |
| aufteilen (2) | E15 |
| rest (2) | E16 |
| falter (2) | E7 |
| striche (2) | E12 |
| wieviele (1) | Z4-10, Z4-3, Z4-5, Z6-10, Z6-3, Z6-5 |
| brot (1) | Z19-10, Z19-3, Z19-5, Z5-10, Z5-3, Z5-5, Z8-gleich-10, Z8-gleich-3, Z8-gleich-5 |
| fehlt (1) | Z19-10, Z19-3, Z19-5 |
| tauchen (1) | Z2 |
| landen (1) | Z16-10, Z16-3, Z16-5, Z17-10, Z17-3, Z17-5 |
| schilf (1) | Z15-10, Z15-3, Z15-5 |
| buchten (1) | Z12 |
| mehr (1) | Z1-mehr, Z1-weniger |
| zerlegen (1) | Z14-10, Z14-3, Z14-5 |
| kueken (1) | Z11 |
| auseinander (1) | Z7-10, Z7-3, Z7-5 |
| schar (1) | Z21 |
| doppelt (1) | E5 |
| paare (1) | E6 |
| gruppen (1) | E14 |
| aufteilen (1) | E15 |
| rest (1) | E16 |
| falter (1) | E7 |
| striche (1) | E12 |

### T2 Über den Graben

```mermaid
flowchart TD
  anfang(["anfang"])
  schritte__2_(["schritte (2)"])
  ordnen__2_(["ordnen (2)"])
  stock__2_(["stock (2)"])
  zahlen__2_(["zahlen (2)"])
  zweier__2_(["zweier (2)"])
  kaefer__2_(["kaefer (2)"])
  fertig__2_(["fertig (2)"])
  ende(["ende"])
  ordnen__1_(["ordnen (1)"])
  stock__1_(["stock (1)"])
  schritte__1_(["schritte (1)"])
  zahlen__1_(["zahlen (1)"])
  zweier__1_(["zweier (1)"])
  kaefer__1_(["kaefer (1)"])
  fertig__1_(["fertig (1)"])
  anfang -->|beginn| ordnen__1_
  anfang -->|beginn| schritte__2_
  schritte__2_ -->|schritte, weiter| ordnen__2_
  ordnen__2_ -->|ordnen, weiter| stock__2_
  stock__2_ -->|stock| zahlen__2_
  zahlen__2_ -->|weiter, zahlen| zweier__2_
  zweier__2_ -->|weiter, zweier| kaefer__2_
  kaefer__2_ -->|kaefer, weiter| fertig__2_
  fertig__2_ -->|ende| ende
  ordnen__1_ -->|ordnen, weiter| stock__1_
  stock__1_ -->|stock| schritte__1_
  schritte__1_ -->|schritte, weiter| zahlen__1_
  zahlen__1_ -->|weiter, zahlen| zweier__1_
  zweier__1_ -->|weiter, zweier| kaefer__1_
  kaefer__1_ -->|kaefer, weiter| fertig__1_
  fertig__1_ -->|ende| ende
```

| Stelle | Fähigkeiten, die sich zeigen lassen |
| --- | --- |
| schritte (2) | G5 |
| ordnen (2) | G2 |
| stock (2) | G1 |
| zahlen (2) | E3 |
| zweier (2) | E4 |
| kaefer (2) | E9 |
| ordnen (1) | G2 |
| stock (1) | G1 |
| schritte (1) | G5 |
| zahlen (1) | E3 |
| zweier (1) | E4 |
| kaefer (1) | E9 |

### W1 Brücke bauen

```mermaid
flowchart TD
  anfang(["anfang"])
  treppe__3_(["treppe (3)"])
  fertig__3_(["fertig (3)"])
  ende(["ende"])
  messen__2_(["messen (2)"])
  weiter__2_(["weiter (2)"])
  brett__2_(["brett (2)"])
  bretter__2_(["bretter (2)"])
  lang__2_(["lang (2)"])
  fertig__2_(["fertig (2)"])
  sortieren__1_(["sortieren (1)"])
  nachlegen__1_(["nachlegen (1)"])
  fortsetzen__1_(["fortsetzen (1)"])
  luecke__1_(["luecke (1)"])
  material__1_(["material (1)"])
  kern__1_(["kern (1)"])
  formen__1_(["formen (1)"])
  zusammen__1_(["zusammen (1)"])
  drehen__1_(["drehen (1)"])
  punkte__1_(["punkte (1)"])
  wackelt__1_(["wackelt (1)"])
  fertig__1_(["fertig (1)"])
  anfang -->|beginn| sortieren__1_
  anfang -->|beginn| messen__2_
  anfang -->|beginn| treppe__3_
  treppe__3_ -->|treppe, weiter| fertig__3_
  fertig__3_ -->|ende| ende
  messen__2_ -->|messen, weiter| weiter__2_
  weiter__2_ -->|weiter| brett__2_
  brett__2_ -->|brett, weiter| bretter__2_
  bretter__2_ -->|bretter, weiter| lang__2_
  lang__2_ -->|lang, weiter| fertig__2_
  fertig__2_ -->|ende| ende
  sortieren__1_ -->|sortieren, weiter| nachlegen__1_
  nachlegen__1_ -->|nachlegen, weiter| fortsetzen__1_
  fortsetzen__1_ -->|fortsetzen, weiter| luecke__1_
  luecke__1_ -->|luecke, weiter| material__1_
  material__1_ -->|material, weiter| kern__1_
  kern__1_ -->|kern, weiter| formen__1_
  formen__1_ -->|formen, weiter| zusammen__1_
  zusammen__1_ -->|weiter, zusammen| drehen__1_
  drehen__1_ -->|drehen, weiter| punkte__1_
  punkte__1_ -->|punkte, weiter| wackelt__1_
  wackelt__1_ -->|wackelt, weiter| fertig__1_
  fertig__1_ -->|ende| ende
```

| Stelle | Fähigkeiten, die sich zeigen lassen |
| --- | --- |
| treppe (3) | G2 |
| messen (2) | G5 |
| weiter (2) | Z18 |
| brett (2) | G1 |
| bretter (2) | Z10 |
| lang (2) | Z21 |
| sortieren (1) | M1 |
| nachlegen (1) | M2 |
| fortsetzen (1) | M3, M5 |
| luecke (1) | M4 |
| material (1) | M6 |
| kern (1) | M7 |
| formen (1) | R4 |
| zusammen (1) | R5 |
| drehen (1) | R6 |
| punkte (1) | Z13, Z20 |
| wackelt (1) | Z11 |

### H1 Essen zu Hause

```mermaid
flowchart TD
  anfang(["anfang"])
  stuehle__2_(["stuehle (2)"])
  fehlen__2_(["fehlen (2)"])
  sitzt__2_(["sitzt (2)"])
  teller__2_(["teller (2)"])
  saft__2_(["saft (2)"])
  loeffel__2_(["loeffel (2)"])
  servietten__2_(["servietten (2)"])
  klingel__2_(["klingel (2)"])
  kuchen__2_(["kuchen (2)"])
  uhr__2_(["uhr (2)"])
  fertig__2_(["fertig (2)"])
  ende(["ende"])
  teller__1_(["teller (1)"])
  fehlen__1_(["fehlen (1)"])
  stuehle__1_(["stuehle (1)"])
  klingel__1_(["klingel (1)"])
  sitzt__1_(["sitzt (1)"])
  kuchen__1_(["kuchen (1)"])
  loeffel__1_(["loeffel (1)"])
  servietten__1_(["servietten (1)"])
  saft__1_(["saft (1)"])
  uhr__1_(["uhr (1)"])
  fertig__1_(["fertig (1)"])
  anfang -->|beginn| teller__1_
  anfang -->|beginn| stuehle__2_
  stuehle__2_ -->|stuehle, weiter| sitzt__2_
  stuehle__2_ -->|stuehle| fehlen__2_
  fehlen__2_ -->|fehlen| sitzt__2_
  sitzt__2_ -->|sitzt, weiter| teller__2_
  teller__2_ -->|teller| saft__2_
  teller__2_ -->|teller| fehlen__2_
  fehlen__2_ -->|fehlen| saft__2_
  saft__2_ -->|saft, weiter| loeffel__2_
  loeffel__2_ -->|loeffel, weiter| servietten__2_
  servietten__2_ -->|servietten, weiter| klingel__2_
  klingel__2_ -->|klingel, weiter| kuchen__2_
  kuchen__2_ -->|kuchen, weiter| uhr__2_
  uhr__2_ -->|uhr, weiter| fertig__2_
  fertig__2_ -->|ende| ende
  teller__1_ -->|teller| stuehle__1_
  teller__1_ -->|teller| fehlen__1_
  fehlen__1_ -->|fehlen| stuehle__1_
  stuehle__1_ -->|stuehle, weiter| klingel__1_
  stuehle__1_ -->|stuehle| fehlen__1_
  fehlen__1_ -->|fehlen| klingel__1_
  klingel__1_ -->|klingel, weiter| sitzt__1_
  sitzt__1_ -->|sitzt, weiter| kuchen__1_
  kuchen__1_ -->|kuchen, weiter| loeffel__1_
  loeffel__1_ -->|loeffel, weiter| servietten__1_
  servietten__1_ -->|servietten, weiter| saft__1_
  saft__1_ -->|saft, weiter| uhr__1_
  uhr__1_ -->|uhr, weiter| fertig__1_
  fertig__1_ -->|ende| ende
```

| Stelle | Fähigkeiten, die sich zeigen lassen |
| --- | --- |
| stuehle (2) | Z19-3, Z19-5, Z8-gleich-3, Z8-gleich-5 |
| fehlen (2) | Z19-3, Z19-5 |
| sitzt (2) | Z15-3, Z15-5, Z16-3, Z16-5 |
| teller (2) | Z5-3, Z5-5, Z6-3, Z6-5 |
| saft (2) | G4 |
| loeffel (2) | R3 |
| servietten (2) | R4 |
| klingel (2) | Z9-mehr-3, Z9-mehr-5 |
| kuchen (2) | Z12 |
| uhr (2) | E11 |
| teller (1) | Z5-3, Z5-5, Z6-3, Z6-5 |
| fehlen (1) | Z19-3, Z19-5 |
| stuehle (1) | Z19-3, Z19-5, Z8-gleich-3, Z8-gleich-5 |
| klingel (1) | Z9-mehr-3, Z9-mehr-5 |
| sitzt (1) | Z15-3, Z15-5, Z16-3, Z16-5 |
| kuchen (1) | Z12 |
| loeffel (1) | R3 |
| servietten (1) | R4 |
| saft (1) | G4 |
| uhr (1) | E11 |

### H2 Kinderzimmer aufräumen

```mermaid
flowchart TD
  anfang(["anfang"])
  lage__2_(["lage (2)"])
  buecher__2_(["buecher (2)"])
  kisten__2_(["kisten (2)"])
  box__2_(["box (2)"])
  gesehen__2_(["gesehen (2)"])
  stimmt__2_(["stimmt (2)"])
  wo__2_(["wo (2)"])
  geld__2_(["geld (2)"])
  glas__2_(["glas (2)"])
  fertig__2_(["fertig (2)"])
  ende(["ende"])
  kisten__1_(["kisten (1)"])
  box__1_(["box (1)"])
  buecher__1_(["buecher (1)"])
  lage__1_(["lage (1)"])
  wo__1_(["wo (1)"])
  gesehen__1_(["gesehen (1)"])
  stimmt__1_(["stimmt (1)"])
  geld__1_(["geld (1)"])
  glas__1_(["glas (1)"])
  fertig__1_(["fertig (1)"])
  anfang -->|beginn| kisten__1_
  anfang -->|beginn| lage__2_
  lage__2_ -->|lage, weiter| buecher__2_
  buecher__2_ -->|buecher, weiter| kisten__2_
  kisten__2_ -->|kisten, weiter| box__2_
  box__2_ -->|box, weiter| gesehen__2_
  gesehen__2_ -->|gesehen, weiter| stimmt__2_
  stimmt__2_ -->|stimmt, weiter| wo__2_
  wo__2_ -->|weiter, wo| geld__2_
  geld__2_ -->|geld, weiter| glas__2_
  glas__2_ -->|glas, weiter| fertig__2_
  fertig__2_ -->|ende| ende
  kisten__1_ -->|kisten, weiter| box__1_
  box__1_ -->|box, weiter| buecher__1_
  buecher__1_ -->|buecher, weiter| lage__1_
  lage__1_ -->|lage, weiter| wo__1_
  wo__1_ -->|weiter, wo| gesehen__1_
  gesehen__1_ -->|gesehen, weiter| stimmt__1_
  stimmt__1_ -->|stimmt, weiter| geld__1_
  geld__1_ -->|geld, weiter| glas__1_
  glas__1_ -->|glas, weiter| fertig__1_
  fertig__1_ -->|ende| ende
```

| Stelle | Fähigkeiten, die sich zeigen lassen |
| --- | --- |
| lage (2) | R1, R2 |
| buecher (2) | G2 |
| kisten (2) | M1 |
| box (2) | R4, R6 |
| gesehen (2) | R1, R2 |
| stimmt (2) | R1, R2 |
| wo (2) | R1, R2 |
| geld (2) | E10 |
| glas (2) | E13 |
| kisten (1) | M1 |
| box (1) | R4, R6 |
| buecher (1) | G2 |
| lage (1) | R1, R2 |
| wo (1) | R1, R2 |
| gesehen (1) | R1, R2 |
| stimmt (1) | R1, R2 |
| geld (1) | E10 |
| glas (1) | E13 |

### H3 Eier für den Kuchen

```mermaid
flowchart TD
  anfang(["anfang"])
  noch__2_(["noch (2)"])
  zerlegen__2_(["zerlegen (2)"])
  reichen__2_(["reichen (2)"])
  fehlen__2_(["fehlen (2)"])
  holen__2_(["holen (2)"])
  schuessel__2_(["schuessel (2)"])
  schwer__2_(["schwer (2)"])
  neu__2_(["neu (2)"])
  zweiter__2_(["zweiter (2)"])
  zehner__2_(["zehner (2)"])
  zehn__2_(["zehn (2)"])
  uhr__2_(["uhr (2)"])
  fertig__2_(["fertig (2)"])
  ende(["ende"])
  holen__1_(["holen (1)"])
  noch__1_(["noch (1)"])
  schuessel__1_(["schuessel (1)"])
  reichen__1_(["reichen (1)"])
  fehlen__1_(["fehlen (1)"])
  neu__1_(["neu (1)"])
  zweiter__1_(["zweiter (1)"])
  zerlegen__1_(["zerlegen (1)"])
  schwer__1_(["schwer (1)"])
  zehner__1_(["zehner (1)"])
  zehn__1_(["zehn (1)"])
  uhr__1_(["uhr (1)"])
  fertig__1_(["fertig (1)"])
  anfang -->|beginn| holen__1_
  anfang -->|beginn| noch__2_
  noch__2_ -->|noch, weiter| zerlegen__2_
  zerlegen__2_ -->|weiter, zerlegen| reichen__2_
  reichen__2_ -->|reichen, weiter| holen__2_
  reichen__2_ -->|reichen| fehlen__2_
  fehlen__2_ -->|fehlen| holen__2_
  holen__2_ -->|holen| schuessel__2_
  schuessel__2_ -->|schuessel, weiter| schwer__2_
  schwer__2_ -->|schwer, weiter| neu__2_
  neu__2_ -->|neu, weiter| zweiter__2_
  zweiter__2_ -->|weiter, zweiter| zehner__2_
  zehner__2_ -->|weiter, zehner| zehn__2_
  zehn__2_ -->|weiter, zehn| uhr__2_
  uhr__2_ -->|uhr, weiter| fertig__2_
  fertig__2_ -->|ende| ende
  holen__1_ -->|holen| noch__1_
  noch__1_ -->|noch, weiter| schuessel__1_
  schuessel__1_ -->|schuessel, weiter| reichen__1_
  reichen__1_ -->|reichen, weiter| neu__1_
  reichen__1_ -->|reichen| fehlen__1_
  fehlen__1_ -->|fehlen| neu__1_
  neu__1_ -->|neu, weiter| zweiter__1_
  zweiter__1_ -->|weiter, zweiter| zerlegen__1_
  zerlegen__1_ -->|weiter, zerlegen| schwer__1_
  schwer__1_ -->|schwer, weiter| zehner__1_
  zehner__1_ -->|weiter, zehner| zehn__1_
  zehn__1_ -->|weiter, zehn| uhr__1_
  uhr__1_ -->|uhr, weiter| fertig__1_
  fertig__1_ -->|ende| ende
```

| Stelle | Fähigkeiten, die sich zeigen lassen |
| --- | --- |
| noch (2) | Z13, Z6-10 |
| zerlegen (2) | Z14-10, Z14-3, Z14-5 |
| reichen (2) | Z8-gleich-10 |
| fehlen (2) | Z15-10, Z19-10 |
| holen (2) | Z20, Z5-10 |
| schuessel (2) | Z17-10 |
| schwer (2) | G3 |
| neu (2) | Z16-10 |
| zweiter (2) | Z21 |
| zehner (2) | E1 |
| zehn (2) | E2 |
| uhr (2) | E11 |
| holen (1) | Z20, Z5-10 |
| noch (1) | Z13, Z6-10 |
| schuessel (1) | Z17-10 |
| reichen (1) | Z8-gleich-10 |
| fehlen (1) | Z15-10, Z19-10 |
| neu (1) | Z16-10 |
| zweiter (1) | Z21 |
| zerlegen (1) | Z14-10, Z14-3, Z14-5 |
| schwer (1) | G3 |
| zehner (1) | E1 |
| zehn (1) | E2 |
| uhr (1) | E11 |

### U1 Krümel versteckt sich

```mermaid
flowchart TD
  anfang(["anfang"])
  gesehen__2_(["gesehen (2)"])
  wo__2_(["wo (2)"])
  korb__2_(["korb (2)"])
  stimmt__2_(["stimmt (2)"])
  fertig__2_(["fertig (2)"])
  ende(["ende"])
  wo__1_(["wo (1)"])
  gesehen__1_(["gesehen (1)"])
  stimmt__1_(["stimmt (1)"])
  korb__1_(["korb (1)"])
  fertig__1_(["fertig (1)"])
  anfang -->|beginn| wo__1_
  anfang -->|beginn| gesehen__2_
  gesehen__2_ -->|gesehen, weiter| wo__2_
  wo__2_ -->|weiter, wo| korb__2_
  korb__2_ -->|korb, weiter| stimmt__2_
  stimmt__2_ -->|stimmt, weiter| fertig__2_
  fertig__2_ -->|ende| ende
  wo__1_ -->|weiter, wo| gesehen__1_
  gesehen__1_ -->|gesehen, weiter| stimmt__1_
  stimmt__1_ -->|stimmt, weiter| korb__1_
  korb__1_ -->|korb, weiter| fertig__1_
  fertig__1_ -->|ende| ende
```

| Stelle | Fähigkeiten, die sich zeigen lassen |
| --- | --- |
| gesehen (2) | R1, R2 |
| wo (2) | R1, R2 |
| korb (2) | R1, R2 |
| stimmt (2) | R1, R2 |
| wo (1) | R1, R2 |
| gesehen (1) | R1, R2 |
| stimmt (1) | R1, R2 |
| korb (1) | R1, R2 |

### B1 Baumhaus: erst aufräumen

```mermaid
flowchart TD
  anfang(["anfang"])
  kisten(["kisten"])
  regal(["regal"])
  kugel(["kugel"])
  fertig(["fertig"])
  ende(["ende"])
  anfang -->|beginn| kisten
  kisten -->|kisten, weiter| regal
  regal -->|regal, weiter| kugel
  kugel -->|kugel, weiter| fertig
  fertig -->|ende| ende
```

| Stelle | Fähigkeiten, die sich zeigen lassen |
| --- | --- |
| kisten | M1 |
| regal | R1, R2 |
| kugel | Z15-10, Z15-3, Z15-5 |

### B2 Baumhaus: spielen und danach

```mermaid
flowchart TD
  anfang(["anfang"])
  paare(["paare"])
  mehr(["mehr"])
  geklaut(["geklaut"])
  zurueck(["zurueck"])
  fehlt(["fehlt"])
  fertig(["fertig"])
  ende(["ende"])
  anfang -->|beginn| paare
  paare -->|paare, weiter| mehr
  mehr -->|mehr, weiter| geklaut
  geklaut -->|geklaut, weiter| zurueck
  zurueck -->|weiter, zurueck| fertig
  zurueck -->|zurueck| fehlt
  fehlt -->|fehlt| fertig
  fertig -->|ende| ende
```

| Stelle | Fähigkeiten, die sich zeigen lassen |
| --- | --- |
| paare | Z8-gleich-3, Z8-gleich-5, Z8-mehr-3, Z8-mehr-5, Z8-weniger-3, Z8-weniger-5 |
| mehr | Z19-3, Z19-5 |
| geklaut | Z17-10, Z17-3, Z17-5 |
| zurueck | Z5-10, Z5-3, Z5-5 |
| fehlt | Z15-10, Z15-3, Z15-5 |

# Lernmodell

Was das Kind lernt, wie das Spiel weiß, was es schon kann, und wie es die nächste Aufgabe wählt. Abgeleitet aus `inhalt/faehigkeiten.js`, `inhalt/fragen.js`, `inhalt/woerter.js`, `js/lernstand.js`, `js/einstufung.js`, `js/schaetzung.js`, `js/auswahl.js`, `js/weltwahl.js` und `js/skript/`.

## Überblick

```
Fähigkeit (55)  ──  Zahlenraum (3, 5, 10)  ──►  Lernschritt (79), etwa „Z5@3“ oder „M3“
     │
     └─ Perspektiven Ma Er Vo Pr An  ──►  Frage (196), etwa „Z16·Vo“: Antwortform und Satzvorlage
                                              │
Vorhaben ── Schritt ── Varianten ◄────────────┘   (inhalt/welt.js)
```

> **Stand:** Was das Kind gefragt wird und in welchem Zahlenraum, entscheidet heute die [Steuerung](steuerung.md) aus Alter, Ankerprobe und Wissensstand (`stand.wissen`, `stand.anker`). Der Lernstand und die Schätzung, die dieses Dokument beschreibt, werden weiter mitgeschrieben, entscheiden aber an keinem Platz mehr mit. Das Spiel liest aus ihnen nur noch das Merkzeichen `vorgemacht`, und der Eltern-Blick zwei Hinweise (selbst verbesserte Antworten, unsichere Wörter) sowie den Lernbericht ([Steuerung: Was noch fehlt](steuerung.md#was-noch-fehlt)). Katalog, Perspektiven, Wertung an einer Stelle und Wortliste gelten weiter.

Zwei Modelle liefen bisher nebeneinander und ergänzten sich:

1. **Der Lernstand** je Lernschritt: offen, in Übung, sicher je Perspektive, gemeistert, angenommen, fällig zur Wiederholung. Er entschied, *was* gefragt werden darf.
2. **Die Schätzung** je Bereich: eine Stärke in Jahren nach dem Elo-Verfahren. Sie entschied, *wie schwer* die nächste Aufgabe sein soll, und nimmt Leichtes als gekonnt an.

## Bereiche und Fähigkeiten

Vier Bereiche: **Zahl und Menge** (32 Fähigkeiten, der Kern), **Muster** (8), **Raum und Form** (9), **Größen und Messen** (6). Dazu kommt in der Schätzung ein fünfter Bereich **Begriffe** für Wörter wie „mehr“ oder „hinter“.

Jede Fähigkeit hat:

| Feld | Bedeutung |
| --- | --- |
| `id` | feste Kennung (Z, M, R, G für die Bereiche; E für Stoff der ersten Klasse). Ändert sich nie. |
| `stufe` | grobe Reihenfolge im Bereich, 1 bis 5 |
| `vorstufen` | was vorher gemeistert sein muss; mit `@` für einen bestimmten Zahlenraum, etwa `Z9@5` |
| `perspektiven` | welche der fünf Perspektiven es gibt |
| `zahlenraeume` | 3, 5, 10 oder keine; derselbe Zahlbegriff wird bis 3, bis 5 und bis 10 einzeln gelernt |
| `art` | `konzept`, `ablauf` (Zählfolgen, nachlegen) oder `blick` (auf einen Blick erfassen) |
| `kern` | gehört zum Kern; nur Kern wird aus dem Alter angenommen |
| `alter` | Startwert in Jahren, auch die Schwierigkeit für die Schätzung; je Zahlenraum möglich |
| `klasse: 1` | Stoff der ersten Klasse für Kinder, die schon weiter sind; kommt nur über seine Vorstufen |

Der kleinere Zahlenraum derselben Fähigkeit ist immer Vorstufe des größeren. Zählen bis 20 (Z21) ist eine eigene Fähigkeit, Zahlenraum 20 gibt es nur für sie.

### Alle Fähigkeiten

¹ nicht Kern: wird nie aus dem Alter angenommen. „gebaut in“ nennt die Vorhaben im Tag, deren Schritte die Fähigkeit von selbst fragen. M3 und M5 kommen zusätzlich im Begrüßungs-Rätsel und beim Froschbaby vor.

#### Vorschule

| ID | Fähigkeit | Bereich | Stufe | Art | Startalter | Vorstufen | Perspektiven | Zahlenräume | gebaut in |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Z1 | Mengen grob vergleichen | Zahl | 1 | Konzept | 3 | – | Ma Er Vo Pr | – | PK, T1 |
| Z2 | Kleine Mengen auf einen Blick | Zahl | 1 | Blick | 3 | – | Er Pr | – | T1 |
| Z3 | Zahlwortreihe | Zahl | 1 | Ablauf | 3 (bis 3), 3 (bis 5), 4 (bis 10) | – | Ma Pr | 3, 5, 10 | K1, PK, S3 |
| Z4 | Eins-zu-eins zählen | Zahl | 2 | Ablauf | 3 (bis 3), 3,5 (bis 5), 4 (bis 10) | Z3 | Ma Pr | 3, 5, 10 | K1, PK, T1 |
| Z5 | Anzahl geben | Zahl | 2 | Konzept | 3,5 (bis 3), 4 (bis 5), 4,5 (bis 10) | Z4 | Ma Pr An | 3, 5, 10 | PK, T1, S2, H1, H3, B2 |
| Z6 | Anzahl bestimmen | Zahl | 2 | Konzept | 3,5 (bis 3), 4 (bis 5), 4,5 (bis 10) | Z4 | Er Vo Pr An | 3, 5, 10 | K1, PK, T1, H1, H3 |
| Z7 | Anzahl bleibt gleich | Zahl | 2 | Konzept | 4,5 (bis 3), 4,5 (bis 5), 5 (bis 10) | Z6 | Er Vo Pr | 3, 5, 10 | PK, T1, S1 |
| Z8 | Mengen genau vergleichen | Zahl | 3 | Konzept | 4 (bis 3), 4,5 (bis 5), 5 (bis 10) | Z1, Z6 | Ma Er Vo Pr An | 3, 5, 10 | PK, T1, H1, H3, B2 |
| Z9 | Eins mehr, eins weniger | Zahl | 3 | Konzept | 4,5 (bis 3), 4,5 (bis 5), 5 (bis 10) | Z6, Z3 | Ma Er Vo Pr An | 3, 5, 10 | K1, PK, H1 |
| Z10 | Zahlenbahn | Zahl | 3 | Konzept | 5 | Z3@10, Z9@5 | Ma Er Vo Pr An | – | W1, S3 |
| Z11 | Ordnungszahlen | Zahl | 3 | Konzept | 5 | Z4@5 | Ma Er Pr An | – | T1, W1, S1, S2 |
| Z12 | Gerecht verteilen | Zahl | 3 | Konzept | 4,5 | Z4@5, Z8@5 | Ma Er Vo Pr An | – | PK, T1, S2, S4, H1 |
| Z13 | Strukturiert erfassen | Zahl | 4 | Blick | 5 | Z2, Z6@5 | Er Pr | – | W1, H3 |
| Z14 | Zerlegen | Zahl | 4 | Konzept | 5 (bis 3), 5 (bis 5), 6 (bis 10) | Z7, Z5 | Ma Er Vo Pr An | 3, 5, 10 | T1, H3 |
| Z15 | Fehlender Teil | Zahl | 4 | Konzept | 5,5 (bis 3), 5,5 (bis 5), 6 (bis 10) | Z14 | Er Vo Pr An | 3, 5, 10 | T1, S3, H1, H3, B1, B2 |
| Z16 | Dazutun | Zahl | 5 | Konzept | 4,5 (bis 3), 5 (bis 5), 6 (bis 10) | Z9, Z6 | Ma Er Vo Pr An | 3, 5, 10 | K1, T1, S1, H1, H3 |
| Z17 | Wegnehmen | Zahl | 5 | Konzept | 4,5 (bis 3), 5 (bis 5), 6 (bis 10) | Z9, Z6 | Ma Er Vo Pr An | 3, 5, 10 | K1, PK, T1, S1, S3, H3, B2 |
| Z18 | Weiterzählen | Zahl | 5 | Konzept | 5,5 | Z16@5, Z10 | Ma Vo An | – | W1, S3 |
| Z19 | Unterschied | Zahl | 5 | Konzept | 6 (bis 3), 6 (bis 5), 6 (bis 10) | Z8, Z15 | Ma Er Vo Pr An | 3, 5, 10 | T1, S2, H1, H3, B2 |
| Z20 | Ziffern ¹ | Zahl | 5 | Konzept | 5,5 | Z6@10 | Ma Er Pr An | – | W1, S3, H3 |
| Z21 | Zählen bis 20 ¹ | Zahl | 5 | Ablauf | 6 | Z3@10, Z4@10, Z5@10 | Ma Pr | – | PK, T1, W1, H3 |
| M1 | Sortieren | Muster | 1 | Konzept | 3 | – | Ma Er Pr An | – | W1, H2, B1 |
| M2 | Muster nachlegen | Muster | 2 | Ablauf | 3,5 | M1 | Ma Pr | – | W1 |
| M3 | AB-Muster fortsetzen | Muster | 2 | Konzept | 4 | M2 | Ma Er Vo Pr | – | W1, S2 |
| M4 | Lücke und Fehler finden | Muster | 3 | Konzept | 4,5 | M3 | Ma Er Pr An | – | W1, S2 |
| M5 | Längere Muster | Muster | 4 | Konzept | 5 | M4 | Ma Er Vo Pr | – | W1, S2 |
| M6 | Muster übertragen | Muster | 4 | Konzept | 5,5 | M3 | Ma Pr An | – | W1 |
| M7 | Musterkern erkennen | Muster | 5 | Konzept | 5,5 | M5 | Ma Er Pr An | – | W1 |
| R1 | Lage I: auf, unter, in, neben | Raum | 1 | Konzept | 3 | – | Ma Er Pr An | – | H2, B1 |
| R2 | Lage II: vor, hinter, zwischen | Raum | 2 | Konzept | 4 | R1 | Ma Er Pr An | – | S1, H2, B1 |
| R3 | Links und rechts ¹ | Raum | 5 | Konzept | 5,5 | R2 | Ma Er Pr An | – | K1, H1 |
| R4 | Formen erkennen | Raum | 2 | Konzept | 4 | M1 | Er Pr An | – | W1, H1, H2 |
| R5 | Formen zusammensetzen | Raum | 4 | Konzept | 5 | R4 | Ma Vo Pr An | – | W1 |
| R6 | Gleich, nur gedreht | Raum | 5 | Konzept | 5,5 | R4 | Ma Er Vo Pr | – | W1, H2 |
| G1 | Länge direkt vergleichen | Größen | 1 | Konzept | 3,5 | – | Ma Er Vo Pr An | – | T2, W1, S4 |
| G2 | Nach Länge ordnen | Größen | 3 | Konzept | 4,5 | G1 | Ma Er Pr An | – | T2, W1, H2 |
| G3 | Gewicht vergleichen | Größen | 2 | Konzept | 4 | – | Er Vo Pr An | – | S4, H3 |
| G4 | Inhalt vergleichen | Größen | 3 | Konzept | 4,5 | Z1 | Er Vo Pr An | – | S4, H1 |
| G5 | Mit Einheiten messen | Größen | 5 | Konzept | 5,5 | G1, Z6@10 | Ma Er Vo Pr An | – | T2, W1 |

#### Stoff der ersten Klasse (`klasse: 1`)

| ID | Fähigkeit | Bereich | Stufe | Art | Startalter | Vorstufen | Perspektiven | Zahlenräume | gebaut in |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| E1 | Zehner bündeln ¹ | Zahl | 5 | Konzept | 6 | Z21, Z13 | Er Vo Pr | – | PK, H3 |
| E2 | Zehnerfreunde ¹ | Zahl | 5 | Konzept | 6 | Z15@10 | Er Vo Pr | – | S3, H3 |
| E3 | Zahlenreihe bis 20 ¹ | Zahl | 5 | Konzept | 6 | Z10, Z21 | Er Vo An | – | T2, S3 |
| E4 | Rückwärts und in Zweierschritten zählen ¹ | Zahl | 5 | Ablauf | 6,5 | E3 | Ma Pr | – | T2, S3 |
| E5 | Verdoppeln und Halbieren ¹ | Zahl | 5 | Konzept | 6 | Z12, Z13 | Er Vo Pr | – | T1, S2 |
| E6 | Gerade und ungerade ¹ | Zahl | 5 | Konzept | 6 | Z12 | Er Vo Pr | – | T1, S2 |
| E7 | Symmetrie ¹ | Raum | 5 | Konzept | 6 | R6, M2 | Er Vo Pr | – | T1, S1 |
| E8 | Körper: Kugel, Würfel, Zylinder, Quader ¹ | Raum | 5 | Konzept | 6 | R4 | Er Vo Pr | – | S1, S4 |
| E9 | Wege beschreiben und folgen ¹ | Raum | 5 | Konzept | 6,5 | R3 | Ma Vo Pr | – | T2, S4 |
| E10 | Geld: Münzen und Schein bis zehn Euro ¹ | Zahl | 5 | Konzept | 6 | Z14@10, Z20 | Er Vo Pr | – | S2, H2 |
| E11 | Die Uhr: volle Stunden ¹ | Größen | 5 | Konzept | 6,5 | Z10, Z11 | Er Vo Pr | – | H1, H3 |
| E12 | Strichliste: zählen und ablesen ¹ | Zahl | 5 | Konzept | 6 | Z8@10, Z13 | Er Vo Pr | – | T1, S1 |
| E13 | Sicher, möglich, unmöglich ¹ | Muster | 5 | Konzept | 6,5 | M1 | Er Vo Pr | – | S2, H2 |
| E14 | Gleich große Gruppen ¹ | Zahl | 5 | Konzept | 6 | E5 | Er Vo Pr | – | T1, S2 |
| E15 | In Gruppen aufteilen ¹ | Zahl | 5 | Konzept | 6 | E14 | Er Vo Pr | – | T1, S2 |
| E16 | Rest beim Aufteilen ¹ | Zahl | 5 | Konzept | 6 | E15, E6 | Er Vo Pr | – | T1, S2 |

## Perspektiven und Antwortformen

| Perspektive | Was das Kind tut | Beispiel |
| --- | --- | --- |
| **Ma** Machen | selbst handeln | „Gib der Eule drei Kekse.“ |
| **Er** Erkennen | eine Lage beurteilen | „Wo sind mehr?“ |
| **Vo** Vorhersagen | sagen, was gleich passiert, bevor es passiert | „Wie viele sind es, wenn noch eine Ente landet?“ |
| **Pr** Prüfen | eine Behauptung der Eule oder eines Gasts beurteilen | „Die Eule sagt: Hier sind mehr. Stimmt das?“ |
| **An** Anwenden | dasselbe in einer neuen Lage | „Reicht das Brot für alle Enten?“ |

Rang für die Reihenfolge: Ma und Er zuerst (0), Vo und Pr danach (1), An zuletzt (2). Anwenden kommt erst, wenn eine andere Perspektive derselben Fähigkeit sicher ist. Neues wird in der Perspektive mit dem kleinsten Rang angeboten, die der Ort gerade hat.

Jede Frage in `inhalt/fragen.js` hat eine Antwortform: **H** Handlung (45), **A3** Auswahl aus drei (82), **A2** Auswahl aus zwei (16), **JN** Ja/Nein (53). Acht Fragen tragen `probe: false`: Sie sind als allererste Begegnung zu schwer und kommen nie als Schnellprobe.

Auf dem Bildschirm werden daraus die Eingaben Karten, Daumen, Tippen, Ziehen und Ziehen bis Weiter ([UX/UI](ux-ui.md#eingabe)).

## Der Lernstand

Je Lernschritt ein Eintrag in `stand.stand[key]`:

```js
{ perspektiven: { Ma: [{ r: 1, s: '2026-12-03', g: 'T1' }, …] },  // die letzten 8 Antworten je Perspektive
  gelungen: ['T1', 'picknick'],   // Gewänder mit mindestens einer richtigen Antwort
  gemeistert: false, angenommen: false, vorgemacht: true,
  wiederholung: { stufe: 0, faellig: 1733500000000, wackelt: false } }
```

Eine Antwort: `r` richtig (1/0), `s` Sitzung (das Datum, ein Kalendertag ist eine Sitzung), `g` Gewand, `a` wie es nach einem Fehler weiterging (`k` selbst korrigiert, `h` mit Hilfe), `l` langsam (richtig, aber erst nach dem ganzen Zeitrahmen).

### Offen, sicher, ruht

- **Offen:** nicht gemeistert, aber alle Vorstufen sind gemeistert.
- **Sicher** in einer Perspektive: von den letzten 4 Antworten mindestens 3 richtig (bei Ja/Nein und Auswahl aus zwei: 4 von 5, weil Raten zur Hälfte gelingt), die richtigen kommen aus mindestens **zwei Sitzungen**, und langsame Antworten zählen nicht mit.
- **Ruht:** Es fehlt nur noch eine richtige Antwort an einem anderen Tag. Heute weiterzufragen brächte nichts.

### Gemeistert

Ein Lernschritt ist gemeistert, wenn

1. er in **zwei Gewändern** gelungen ist (nie mehr, als es gebaute Gewänder gibt, in denen er von selbst kommt), und
2. bei einem **Konzept** mindestens drei Perspektiven sicher sind, darunter Vorhersagen oder Anwenden. Prüfen zählt nur mit, wenn schon zwei andere sicher sind (Ja/Nein zählt nie allein).
3. bei **Ablauf** und **Blick** alle ihre Perspektiven sicher sind.

### Wiederholen

Gemeistertes kommt nach 2, 7, 21 und 60 Tagen kurz wieder.

- **Richtig:** Der Abstand wächst. Nach einem Wackler bleibt er gleich.
- **Selbst korrigiert:** Die Fähigkeit bleibt gemeistert und kommt am nächsten Tag in einem anderen Gewand wieder.
- **Erster Fehler (zweite Chance):** Es kann ein Vertipper sein. Die Fähigkeit wackelt und kommt gleich noch einmal.
- **Zweiter Fehler:** Sie ist wieder offen, und die Eule macht sie noch einmal vor.

### Vormachen

Die Eule macht jede neue Fähigkeit einmal vor, bevor sie zum ersten Mal fragt, mit anderen Zahlen als ihre eigene Tat. Wiederholungen, Nachprüfungen und Schnellproben werden nicht vorgemacht. Hat die Eule bei einer Antwort den ersten Schritt vorgemacht, zählt diese Antwort nicht.

### Schnellprobe

Liegt die Erfolgsquote der letzten zehn Antworten über 90 %, darf das Kind zeigen, was es schon kann: Eine offene Fähigkeit ohne bisherigen Fehler kommt gleich in ihrer schwersten Form (Vo oder An bei Konzepten, Ma oder Er bei Abläufen und Blick). Gelingt sie, gilt sie als **angenommen** und wird in der nächsten Sitzung nachgeprüft.

## Einstufung

Es gibt keinen Test. Zwei Startwerte kommen aus dem Alter, das die Eltern angeben:

1. **Annahmen aus dem Alter** (`nachAlter`): Als gekonnt angenommen wird nur Kern, der mindestens **zwei Jahre** unter dem Alter liegt und dessen Vorstufen ebenfalls angenommen sind. Angenommenes kommt bald als Nachprüfung; misslingt sie, wird es offen.
2. **Stärke je Bereich** (`starteSchaetzung`): das Alter minus ein halbes Jahr.

Ändern die Eltern später das Alter, bleibt alles, was das Kind selbst gezeigt hat. Nur in Bereichen mit weniger als drei Antworten rücken Stärke und Annahmen um den Altersunterschied mit (`js/profil.js`).

Die frühere Einstufung über Kekse im Picknick (`neueEinstufung`) gibt es noch im Vorhaben P2a, das nicht im Tag läuft.

## Die mitlernende Schätzung

`js/schaetzung.js`, nach dem Elo-Verfahren wie in Rekentuin (Math Garden). Stärke des Kindes und Schwierigkeit der Aufgabe stehen auf derselben Skala in Jahren; die Schwierigkeit ist das Startalter der Fähigkeit.

- **Erwartung:** `p = 1 / (1 + exp(−(Stärke − Schwierigkeit) / 0,5))`. Ein halbes Jahr stärker als die Aufgabe heißt etwa 73 %.
- **Raten:** Beobachtet wird `g + (1 − g) · p`, mit `g` = ⅓ bei Karten und Tippen, ½ beim Daumen, 0,1 beim Ziehen, 0,05 bei Ziehen bis Weiter.
- **Schritt:** `Stärke += K · (r − p_beob + Tempo-Anteil)`, mit `K = 1 / (1 + 0,2 n)`; `r` ist 1 für richtig, 0,25 für selbst korrigiert, sonst 0. Je sieben Tage Pause wird `n` um ein Fünftel kleiner, die Schätzung also wieder beweglicher.
- **Einordnung:** Nach drei Antworten in einem Bereich gilt er als eingeordnet. Bis dahin wählt die Eule Aufgaben, die das Kind etwa zur **Hälfte** schafft; danach solche, die es zu etwa **vier von fünf** schafft.
- **Annahmen nachführen:** Ab drei Antworten wird Kern, der mindestens ein halbes Jahr unter der Stärke liegt, als gekonnt angenommen (wenn die Vorstufen es auch sind); fällt die Stärke, wird zu schwer Gewordenes wieder offen.
- **Stufen im Bereich Zahl** für den Elternbereich: Mengen (bis 3¾), Kleine Zahlen (bis 4½), Zahlen bis zehn (bis 5½), Zahlbeziehungen.

### Antwortzeit

- **Tempo des Kindes:** der Median seiner letzten 20 Antwortzeiten bei sicheren Aufgaben (Erwartung ab 0,7), je Zug gerechnet. Bis fünf eigene Zeiten da sind, gilt ein Startwert nach Alter (3 Jahre 4 s, 4 Jahre 3,5 s, 5 Jahre 3 s, 6 Jahre 2,5 s).
- **Zeitrahmen** einer Aufgabe: doppelt so lang wie das Tempo, beim Ziehen das 1,5-Fache, bei Ziehen bis Weiter je Zug.
- **Wert einer richtigen Antwort:** `0,5 + 0,5 · (1 − Zeit / Rahmen)`, ohne gemessene Zeit 0,75. Das Tempo wertet eine richtige Antwort in der Schätzung leicht auf oder ab (Gewicht 0,3). Eine richtige Antwort mit Wert ≤ 0,5 gilt als **langsam** und zählt nicht für „sicher“.

### Begriffe

Wörter, die das Kind verstehen muss, um eine Bitte zu verstehen, haben eine eigene Schwierigkeit (mehr 3,5; weniger 4; gleich viele 4,5; unter 3,5; neben, vor, hinter 4; zwischen 4,5; erste, letzte 4,5; nicht 4; länger 3,5; kürzer 4; schwerer 4; leichter 4,5; „und dann“ 4,5). Eine Antwort zählt für den Begriff nur, wenn die Mathematik dahinter für das Kind leicht ist (Erwartung ab 0,75). Dann entscheidet das Wort: Gelingt „Wer hat mehr?“, aber nicht „Wer hat weniger?“, fehlt das Wort, nicht die Menge. Wörter mit mindestens zwei Antworten und höchstens der Hälfte richtig erscheinen im Elternbereich als „noch unsicher“.

### Spielfluss

Aus Tempo und den letzten zehn Antworten (ab fünf Antworten und fünf Zeitproben): **ruhig** bei mindestens drei schnellen Fehlern (schneller als das halbe Tempo) oder einem Tempo ab 4,5 s; **zügig** bei einem Tempo bis 2,5 s und mindestens 70 % richtig; sonst **normal**. Wirkung: siehe [UX/UI](ux-ui.md#zeit-und-tempo).

## Auswahl

Die Auswahl liest Inhalt, Lernstand und Tag und schreibt nichts. Sie hat drei Ebenen.

### 1. Wer welchen Schritt macht (`rollen`)

> Seit dem Umbau auf das neue Modell wählt `rollen` die Schritte des Kindes an allen Plätzen nach der [Steuerung](steuerung.md#wie-ein-vorhaben-seine-schritte-bekommt). Die Regeln hier gelten nur noch für Vorhaben ohne Eintrag im Modell und verschwinden mit dem alten Lernstand.

1. **Kandidaten** je Lernschritt und Perspektive, die der Ort bietet: `neu` (offen, Perspektive nicht sicher, ruht nicht), `wiederholung` (fällig), `nachpruefung` (angenommen und fällig), bei hoher Quote dazu `probe`, dazu Perspektiven, die sicher sind, aber noch in einem zweiten Gewand gelingen müssen. Fähigkeiten, die heute schon in einem anderen Gewand gewertet wurden, fallen weg.
2. **Rangfolge:** zuerst, was schon mindestens **vier Spieltage wartet** (das am längsten Wartende zuerst); dann die Art (Wiederholung vor Nachprüfung vor Neuem; bei hoher Quote die Probe zuerst); bei niedriger Quote (unter 70 %) die leichtere Perspektive; dann der **Abstand zum Ziel der Schätzung** (Hälfte beim Einordnen, vier von fünf danach); dann die Stufe (bei hoher Quote die höchste zuerst); dann ein Gewand, in dem es noch nicht gelang; dann ein anderer Schritt als beim letzten Mal; zuletzt Zufall.
3. Das Kind bekommt **bis zu drei Schritte** im selben Zahlenraum, mit verschiedenen Fähigkeiten (an der Brücke im selben Teil). Den Zahlenraum des Laufs legt der wichtigste Schritt des Kindes fest.
4. Gibt es keinen Kandidaten, bekommt das Kind einen **freien Schritt** mit Gemeistertem, ohne Wertung; sonst bleibt der offene Teil.
5. Die Eule macht die übrigen Schritte, **höchstens fünf je Lauf**. Schritte mit `noetig` bleiben immer.
6. Beim Prüfen irrt sich die Eule in etwa der Hälfte der Fälle.
7. Der **Wert** des Laufs ist die Summe der Kind-Schritte (Wiederholung 3, Nachprüfung 3, zweites Gewand 4, neu 2, Probe 2, frei 0, plus 5 für lange Wartendes).

### 2. Welches Vorhaben an einem Platz (`waehleVorhaben`)

Gebaute Vorhaben am Platz, die heute nicht gespielt und nicht durch einen Zwilling gesperrt sind, ohne das zuletzt hier gespielte (außer es bleibt sonst nichts). Rangfolge: kein Vorhaben, das einen Zwilling mit einem lange Wartenden sperrt; höchster Wert; das Kind tut etwas (sonst wenigstens ein offener Teil); am längsten nicht gespielt; Zufall. Der neue Lauf unterscheidet sich vom letzten in mindestens zwei Dingen (Anlass, Gäste, Zahlen, Schritte des Kindes).

### 3. Wohin die Eule geht (`waehleWeg`)

Gebaute Orte außer dem aktuellen, an denen es ein Vorhaben gibt. Wert des besten Vorhabens, plus 2 für eine Lücke, die an den Lieblingsorten des Kindes nicht liegt, plus die Hälfte des Werts der Brücke, wenn der Weg über die kaputte Brücke führt. Bei Gleichstand ein Ort, an dem das Kind etwas tut, dann ein heute noch nicht besuchter, dann der am längsten nicht besuchte. Das Zuhause nur, wenn es allein vorn liegt. Bei jeder dritten Wahl der Eule zwei Wege zur Auswahl.

### Der Zahlenraum des Tages

Bis „Anzahl geben bis 3“ gekonnt ist, gilt 3; bis „Anzahl geben bis 5“ gekonnt ist, 5; danach 10 (`tagesRaum` in `js/tag.js`). Ob etwas gekonnt ist, sagt die Steuerung (`lernschritt`), nicht der alte Lernstand.

## Wertung an einer Stelle

An einer Stelle (eine Zeile, an der statt der Eule das Kind oder ein Gast dran sein kann) entscheidet die Besetzung, wer dran ist:

| Wer | Wann | Wertung |
| --- | --- | --- |
| Eule | der Schritt gehört der Eule | keine |
| Gast | der Schritt gehört der Eule, ein Gast ist da, Zufall unter 35 %; er antwortet in einem von drei Fällen unpassend | keine |
| Vormachen | der Schritt gehört dem Kind und ist neu | keine, danach ist das Kind dran |
| Spieler | der Schritt gehört dem Kind | ja |
| Gast prüft | wie Spieler mit Perspektive Pr; in der Hälfte der Fälle behauptet ein Gast statt der Eule | ja, als Pr |

Danach einer von fünf Zweigen:

| Zweig | Das Kind … | Was folgt | Wertung |
| --- | --- | --- | --- |
| a | antwortet passend | Die Figur tut genau das Gesagte | richtig |
| b | antwortet unpassend | Die Figur tut genau das Gesagte, man sieht die Folge; dann eine Nachfrage (die Folgefrage des Schritts oder dieselbe Bitte in anderen Worten) | falsch; gelingt die Nachfrage, Art `k` |
| c | antwortet auch auf die Nachfrage unpassend | Die Eule zählt laut, zeigt auf jedes Ding und macht den Rest | Art `h` |
| d | tut nichts | Die Eule macht es selbst | keine |
| e | tippt daneben oder auf eine Figur | Das Ding rutscht zurück, die Eule wiederholt die Bitte in anderen Worten; nach vier Mal macht sie es selbst | keine |

Die erste Antwort zählt immer. Bei zwei Möglichkeiten (Daumen) gibt es keine Nachfrage: Die Eule zählt sofort nach. Nie zwei Stellen direkt hintereinander, höchstens eine Stelle je Lage für das Kind, höchstens ein gefragter Gast je Lage. Nach drei Stellen ohne Antwort schaut das Kind für den Rest des Besuchs zu.

Die neueren Stationen (Verlauf-Format) fragen über eigene Hilfen (`frage` in `szene.js` je Station) und werten über `werteAntwort` in `js/stationen/picknick/teile/fragen.js`. Es gelten dieselben Regeln: erst die Bitte, dann die Antwort, bei einer unpassenden Antwort zählt die fragende Figur sichtbar nach.

## Die Mathe-Wortliste

Die Eule benutzt immer dieselben Wörter für dasselbe (`inhalt/woerter.js`, mit der Fähigkeit, in der ein Wort eingeführt wird): mehr, weniger (Z1) · eins bis zehn (Z3) · wie viele (Z6) · gleich viele (Z8) · dazu, jetzt (Z16) · weg, übrig (Z17) · erster, zweiter, dritter, letzter (Z11) · gleich, jeder (Z12) · zusammen, und (Z14) · als Nächstes (M3) · fehlt (M4) · auf, unter, in, neben (R1) · vor, hinter, zwischen (R2) · links, rechts (R3) · Kreis, Dreieck, Quadrat, Rechteck (R4) · länger, kürzer, gleich lang (G1) · schwerer, leichter (G3).

Zahlen sagt die Eule bis zwölf als Wort. Rechenzeichen gibt es nicht.

## Was die Simulation zeigt

`npm run simuliere:welt` lässt simulierte Kinder (3 bis 6 Jahre, verschieden weit) spielen, bis sie den erreichbaren Kern können (höchstens ein Jahr), und prüft, dass niemand festhängt und die Eule jede Lücke erreicht. `node werkzeuge/simuliere-schaetzung.mjs` prüft die Startwerte der Schätzung. Die Ergebnisse stehen in [berichte/](berichte/). Das Kind-Modell ist eine Annahme, keine Messung.

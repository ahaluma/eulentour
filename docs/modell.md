# Das Modell der Eulentour

Wie das Spiel gedacht ist: die Begriffe, mit denen wir über Welt, Lernen und Fragen sprechen, und wie sie zusammenhängen. Dieses Dokument beschreibt das **Modell**, nicht den heutigen Code. Wo der Code noch anders arbeitet, steht das am Ende unter [Wo der Code heute abweicht](#wo-der-code-heute-abweicht). Wie es heute gebaut ist, beschreiben [Spielwelt](spielwelt.md), [Lernmodell](lernmodell.md) und [Sprache](sprache.md).

## Überblick

```
Station ── Setup (mit Stellschrauben) ── Vorhaben ── Ereignisse
                                                        │
          Zustand ──► Situation ──► Ereignis ──► neuer Zustand
                                       ▲
             Frage = Fähigkeit + Perspektive
             welche: Lernstand · wie sie klingt: Alter

Gedächtnis der Welt ──► Richtung des Wachstums
Lernstand des Kindes ──► Tiefe des Wachstums
```

## Welt und Ablauf

1. **Stationen.** Die Spielwelt besteht aus Stationen. Jede Station bietet ein **Setup**, in dem ein oder mehrere **Vorhaben** möglich sind.
2. **Vorhaben und Ereignisse.** Ein Vorhaben ist eine Folge von **Ereignissen**. Jedes Ereignis ändert den **Zustand** und erzeugt eine neue **Situation**.
3. **Ein einziger Kreislauf.** Es gibt nur einen Kreislauf: Zustand → Situation → Ereignis → neuer Zustand. Eine Frage ist ein Ereignis, und eine Antwort auch, egal wer fragt oder antwortet: die Eule, ein Gast oder das Kind.
4. **Gedächtnis der Welt.** Die Welt hat ein Gedächtnis. Manches entsteht erst über mehrere Tage, etwa ein Muster, das langsam auffällt.

## Kontrolliertes Wachstum

5. Damit die Zahl der Zustände beherrschbar bleibt, wächst die Welt kontrolliert:
   - **Begrenzen:** wenige Fragen pro Station.
   - **Zusammenführen:** Nach einer Antwort geht es an einem festen Punkt des Vorhabens weiter, egal wie die Antwort ausfiel.
   - **Vergessen:** Das Gedächtnis merkt sich nur wenige, bewusst gewählte Dinge.
6. Das **Gedächtnis der Welt** bestimmt die **Richtung** des Wachstums, der **Lernstand des Kindes** die **Tiefe**.

## Fähigkeiten

7. **Fähigkeit.** Eine Fähigkeit ist das Kleinste, was ein Kind schon können oder noch nicht können kann, etwa „Zählen bis 5“, „Zählen bis 10“, „mehr erkennen“ oder „weniger erkennen“. „Mehr erkennen“ und „weniger erkennen“ sind zwei Fähigkeiten, denn ein Kind kann das eine schon und das andere noch nicht.
   - **Abhängigkeiten:** Manche Fähigkeiten hängen von anderen ab, manche nicht.
   - **Familien:** Zur Übersicht werden Fähigkeiten in Familien gruppiert. Eine Familie ist nur eine Ordnung für Menschen, keine eigene Einheit des Lernstands.
8. **Unabhängig von Situationen.** Fähigkeiten gibt es unabhängig von Situationen. Die Situation bestimmt aber, welche Fähigkeiten sich darin zeigen lassen.

## Setup und Fragen

9. **Stellschrauben.** Ein Setup hat Stellschrauben, etwa die Anzahl der Kekse, die Zahl der Gäste oder die Größe der Gläser.
   - Die **Station** gibt den Bereich vor, in dem eine Stellschraube stehen kann.
   - Der **Lernstand** stellt sie so ein, dass die passenden Fragen möglich werden.
   - Das **Gedächtnis der Welt** hält es glaubwürdig: Was gestern da war, verschwindet nicht ohne Grund.
10. **Frage.** Eine Frage gehört zu genau einer Fähigkeit und einer **Perspektive**.
    - **Welche** Frage kommt, entscheidet der Lernstand, aus dem, was die Situation erlaubt.
    - **Wie** sie klingt, entscheidet das Alter: Stil, Wortwahl, Satzlänge, Begriffe und Sprechtempo.
    - Für Abwechslung sorgen gleich schwere Formulierungen und die Figur, die fragt.
    - Ändert sich die Schwierigkeit, ist es eine andere Frage.

## Einstufung

11. **Ankerfähigkeiten.** Fähigkeiten wie „Zählen bis 5, 10 oder 20“ lassen sich mit wenigen Fragen prüfen. Man beginnt in der Mitte und springt hoch oder runter, so ist der Zahlenraum schnell eingegrenzt (wie bei einer binären Suche). Das Ergebnis ist ein **vorläufiger Startwert**, den das Spielen danach bestätigt oder korrigiert.
12. **Gelegenheiten am Weg.** Gelegenheiten am Weg sind Teil der Landschaft, mal Schafe, mal Vögel, mal Kühe, etwa auf dem Weg vom Wegweiser zur nächsten Station. Die Figuren können sie für **höchstens eine beiläufige Frage** nutzen. Das misst Ankerfähigkeiten unsichtbar und stellt die Stellschrauben der nächsten Station ein.

## Begriffe auf einen Blick

| Begriff | Bedeutung |
| --- | --- |
| Station | ein Ort der Spielwelt mit einem Setup |
| Setup | was an einer Station bereitsteht, mit seinen Stellschrauben |
| Stellschraube | eine einstellbare Größe des Setups, etwa Anzahl der Kekse, Zahl der Gäste, Größe der Gläser |
| Vorhaben | eine Folge von Ereignissen in einem Setup, etwa Picknick machen |
| Ereignis | was den Zustand ändert; auch jede Frage und jede Antwort |
| Zustand | wie die Welt gerade ist |
| Situation | was aus einem Zustand sichtbar und möglich ist |
| Gedächtnis der Welt | die wenigen Dinge, die die Welt sich über Tage merkt; bestimmt die Richtung |
| Lernstand | was das Kind schon kann; bestimmt die Tiefe und welche Frage kommt |
| Begrenzen, Zusammenführen, Vergessen | die drei Regeln des kontrollierten Wachstums |
| Fähigkeit | das Kleinste, was ein Kind können oder noch nicht können kann |
| Familie | Gruppe von Fähigkeiten, nur zur Übersicht |
| Perspektive | die Art, wie eine Fähigkeit gefragt wird (etwa machen, erkennen, vorhersagen) |
| Frage | eine Fähigkeit in einer Perspektive; klingt je nach Alter anders |
| Ankerfähigkeit | eine Fähigkeit, die mit wenigen Fragen den Startwert eingrenzt |
| Gelegenheit am Weg | ein Stück Landschaft für höchstens eine beiläufige Frage |

## Wo der Code heute abweicht

Stand Dezember 2026. Die Liste wird kürzer, wenn der Code dem Modell näherkommt; wer eine Abweichung schließt, streicht sie hier.

Das Datenmodell nach diesem Modell gibt es schon ([Datenmodell](datenmodell.md), `inhalt/modell/`): Fähigkeiten je Zahlenraum, mehr und weniger getrennt, Familien, Fragen mit Formulierungen je Altersgruppe, Stellschrauben, Gedächtnis mit Regeln zum Vergessen, Ankerleitern und Gelegenheiten am Weg. Auch die [Steuerung](steuerung.md), die daraus nach Alter, Ankerprobe und Wissensstand Station, Vorhaben, Setup, Frage und Formulierung wählt, ist gebaut. Das Spiel wählt mit ihr, welche Schritte das Kind an allen Plätzen macht, und füllt ihren Wissensstand und ihre Ankerprobe. Stellschrauben (`waehleSetup`), Formulierung nach Alter (`formuliere`) und Fragen am Weg (`waehleGelegenheit`) sind in der Steuerung gebaut, das Spiel ruft sie aber noch nicht auf. Die Tabelle beschreibt, was das laufende Spiel tut.

| Modell | Code heute | Mehr dazu |
| --- | --- | --- |
| Einstufung über Ankerfähigkeiten, Start in der Mitte, dann hoch oder runter | Weitgehend so gebaut. Die Steuerung stellt Ankerfragen (Zählen, Zahlwortreihe) in den Stationen vor allen anderen Zielen; die Antworten führen die Ankerprobe (`stand.anker`). Dazu nimmt sie aus dem Alter Kern als gekonnt an. Wo die Probe beginnt, steht in der nächsten Zeile; Fragen am Weg gibt es noch nicht. Die frühere Keks-Einstufung steckt nur noch im Vorhaben P2a, das nicht im Tag läuft. | [Steuerung](steuerung.md#2-was-als-nächstes-dran-ist-ziele) |
| Einstufung: Start in der Mitte der Leiter | Die [Steuerung](steuerung.md) beginnt bei der Stufe, die das Alter erwarten lässt, und geht dann eine Stufe hoch oder runter. Nur ohne Alter beginnt sie in der Mitte. | [Entscheidungen: A49](entscheidungen.md#lernmodell) |
| Gelegenheiten am Weg mit höchstens einer beiläufigen Frage | Gibt es nicht. Der Weg vom Wegweiser zur Station hat keine Fragen und stellt nichts für die nächste Station ein. | [Spielwelt](spielwelt.md) |
| Eine Fähigkeit ist das Kleinste, „Zählen bis 5“ und „Zählen bis 10“ sind zwei Fähigkeiten | Teilweise. Der Wissensstand der Steuerung (`stand.wissen`), nach dem das Spiel wählt, führt die Fähigkeiten des Modells (`Z5-3`, `Z5-5` …). Die Stationen melden aber noch Lernschritte des bisherigen Katalogs, in dem eine Fähigkeit (etwa Z5) über die Zahlenräume 3, 5, 10 parametrisiert ist (`Z5@3`, `Z5@5` …); `frueher` übersetzt sie. Der alte Lernstand wird so weiter mitgeschrieben. | [Steuerung](steuerung.md#grundlage), [Lernmodell: Bereiche und Fähigkeiten](lernmodell.md#bereiche-und-fähigkeiten) |
| „Mehr erkennen“ und „weniger erkennen“ sind getrennte Fähigkeiten | Teilweise. Im Wissensstand der Steuerung sind sie getrennt (`Z8-mehr-5`, `Z8-weniger-5`). Weil die Stationen noch den gemeinsamen Lernschritt (`Z8@5`) melden, entscheiden die Begriffe im gesagten Satz, wohin eine Antwort zählt; eine Prüfen-Frage ohne solchen Begriff zählt für „mehr“. Im alten Lernstand steckt beides in derselben Fähigkeit (Z1, Z8). | [Steuerung](steuerung.md#was-noch-fehlt) |
| Familien als reine Übersicht | Es gibt vier Bereiche (Zahl, Muster, Raum, Größen) mit Stufen. Sie sind nicht nur Übersicht: Die Schätzung rechnet je Bereich. | [Lernmodell: Die mitlernende Schätzung](lernmodell.md#die-mitlernende-schätzung) |
| Das Alter formt, wie eine Frage klingt: Stil, Wortwahl, Satzlänge, Begriffe, Tempo | Das Alter formt nur das Gespräch drumherum und das Sprechtempo. Bitten und Fragen an das Kind sind in allen Sprachgruppen wörtlich gleich. | [Sprache: Sprachgruppen nach Alter](sprache.md#sprachgruppen-nach-alter) |
| Der Lernstand stellt die Stellschrauben ein | Teilweise. Der Wissensstand der Steuerung legt den Zahlenraum des Laufs und des Tages fest (3, 5 oder 10). Andere Stellschrauben wie Gäste oder Größen wählt die Station selbst, ohne Bezug zum Lernstand. Der Begriff Stellschraube kommt im Code nicht vor. | [Lernmodell: Auswahl](lernmodell.md#auswahl) |
| Ein Kreislauf Zustand → Situation → Ereignis | Es gibt zwei Formate von Stationen (Skript-Format und Verlauf-Format) mit eigener Ablauflogik; Frage und Antwort sind Zeilen im Skript, kein gemeinsamer Ereignistyp. | [Architektur: Zwei Formate von Stationen](architektur.md#zwei-formate-von-stationen) |
| Begrenzen, Zusammenführen, Vergessen | Weitgehend so umgesetzt: höchstens eine Stelle je Lage für das Kind und bis zu drei Kind-Schritte je Lauf; nach jeder der fünf Antwort-Zweige geht der Schritt gleich weiter; `stand.welt` merkt sich eine kleine, feste Liste. Die Regeln sind aber nicht als solche benannt. | [Lernmodell: Wertung an einer Stelle](lernmodell.md#wertung-an-einer-stelle), [Spielwelt: Was über Tage bleibt](spielwelt.md#was-über-tage-bleibt) |
| Das Gedächtnis bestimmt die Richtung | Teilweise. Muster über Tage gibt es bei den Grüßen und dem Froschbaby. Die Wahl des Wegs richtet sich aber vor allem nach dem Wert für den Lernstand. | [Lernmodell: Wohin die Eule geht](lernmodell.md#3-wohin-die-eule-geht-waehleweg) |

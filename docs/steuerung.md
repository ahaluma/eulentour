# Steuerung

Wie das Spiel nach dem [Modell](modell.md) entscheidet, wohin die Eule geht, was dort bereitsteht, welche Frage das Kind bekommt und wie sie klingt. Der Code steht in `js/steuerung.js` und liest nur das [Datenmodell](datenmodell.md) (`inhalt/modell/`).

**Stand:** Das Spiel wählt mit der Steuerung, an allen Plätzen und in den Vorhaben, die überall laufen. `rollen` in `js/weltwahl.js` holt sich die Ziele des Kindes (`ziele`, `fragenZu`) und sucht in den Schritten des Vorhabens die, deren Ereignis die Frage stellen kann (`kindNachSteuerung`). Die Stationen werten über den Wissensstand (`lernschritt`: offen oder gekonnt), nicht mehr über den bisherigen Lernstand. Stationen, Vorhaben und Wege wählt weiter `js/weltwahl.js`, aber nach dem Wert dieser Schritte.

### Wie ein Vorhaben seine Schritte bekommt

1. Zuerst die Ankerfragen, dann die Ziele; was schon `WARTEN` Spieltage wartet (`stand.welt.wartet`, je Fähigkeit, gezählt in `merkeWarten`), kommt vor allen anderen Zielen. Bei gleich langem Warten kommt das zuerst, was dem Alter am nächsten liegt. Auch Wackelndes und Fähigkeiten über dem Alter warten mit; Wackelndes ruht also nur, bis es `WARTEN` Spieltage gewartet hat. Ohne das käme manches nie dran (`npm run simuliere:welt` prüft das).
2. Ein Schritt passt, wenn sein Ereignis im Modell die Frage stellen kann, der Zahlenraum zum Vorhaben passt und die Fähigkeit heute nicht schon in einem anderen Gewand gewertet wurde.
3. Bis zu drei Schritte, alle im selben Zahlenraum und Teil, jeder mit einer anderen Fähigkeit.
4. Passt kein Ziel, gibt es einen freien Schritt, am liebsten mit etwas, das das Kind schon kann. Ein solcher Schritt **prüft nach** (`nachpruefen`): Die Antwort kommt in den Wissensstand, zählt aber nicht für die Wahl. So bestätigt oder korrigiert das Spielen, was Alter oder Ankerprobe annehmen; zwei Fehler machen eine Fähigkeit wieder wackelig und damit wieder zum Ziel. Findet sich auch dafür nichts, hat das Kind in diesem Vorhaben keinen Schritt; die Wahl des Vorhabens zieht dann eines mit Schritt vor.
5. Der Wert eines Schrittes (Anker 4, Ziel 2, wartet +5) entscheidet, welches Vorhaben und welcher Weg gewinnt. `node werkzeuge/zeige-steuerung.mjs` zeigt, was sie für ausgedachte Kinder über mehrere Besuche wählt und wie sich Ankerprobe und Wissensstand dabei füllen.

## Grundlage

Das Kind ist ein kleines Objekt `{ alter, anker, wissen }`, dazu kommt das Gedächtnis der Welt:

| Eingabe | Woher | Wozu |
| --- | --- | --- |
| Alter | Profil, von den Eltern | erste Annahme, was das Kind kann; Altersgruppe der Formulierungen; Start der Ankerprobe |
| Starthinweis | Profil (`zaehltBis`), freiwillig von den Eltern | nur der Start der Ankerprobe, statt des Alters |
| Ankerprobe | `{ zaehlen: { unten, oben }, zahlwortreihe: … }` | korrigiert die Annahme aus dem Alter, in beide Richtungen |
| Wissensstand | `{ 'Z6-5': [{ r: 1, p: 'Er', tag: '2026-12-04' }, …] }`, die letzten acht Antworten je Fähigkeit | was das Kind sicher kann, was es übt, was wackelt; welche Perspektive als Nächstes dran ist |
| Gedächtnis | `{ heute, zuletzt, besuche, stellschrauben }` | Abwechslung und glaubwürdige Stellschrauben |

Der Wissensstand ist bewusst einfach. Je Fähigkeit gibt es vier Zustände (`wieSteht`):

| Zustand | Wann |
| --- | --- |
| neu | noch keine Antwort |
| sicher | von den letzten vier Antworten mindestens drei richtig, an mindestens zwei Tagen (`SICHER`). Anders als im alten Lernstand ([A11](entscheidungen.md#lernmodell)) gilt das auch bei Ja/Nein und zwei Karten, und langsame Antworten zählen mit. |
| wackelt | die letzten zwei Antworten falsch |
| übt | alles andere |

`merkeWissen` trägt eine Antwort ein, auch die auf Ankerfragen.

**Gespeichert** werden Wissensstand und Ankerprobe im Lernstand des Kindes (`stand.wissen`, `stand.anker`, [Architektur](architektur.md#der-lernstand-version-3)). Beide beginnen leer; einen früheren Lernstand übersetzen wir nicht, denn das Spiel ist noch nicht öffentlich. Jede gewertete Antwort im laufenden Spiel kommt hinein (`merkeImStand`, aufgerufen aus `werte` in `js/skript/ablauf.js`). Ein Schritt, den die Steuerung gewählt hat, trägt die Frage des Modells mit (`modellFrage`), und die gilt. Sonst melden die Stationen den bisherigen Lernschritt (`Z8@5`) und die Perspektive; `frageAusFrueher` macht daraus die Frage des Modells. Wo der Lernschritt geteilt wurde (mehr, weniger, gleich viele), entscheiden die Begriffe im gesagten Satz; nennt er keinen („Wer hat die meisten?“, „Stimmt das?“), gilt „mehr“. Eine Antwort auf eine Ankerfrage rückt auch die Ankerprobe weiter, egal wo sie gestellt wurde. Wiederholen nach Tagen, Gewänder und die Schätzung des bisherigen Lernstands ([Lernmodell](lernmodell.md#der-lernstand)) gibt es hier noch nicht.

Wie alles Rechnende ist die Steuerung rein: Sie bekommt Modell, Kind, Gedächtnis, `jetzt` und `zufall` hereingereicht und schreibt nichts.

## Fünf Schritte

```
Alter + Ankerprobe + Wissensstand ──► 1 koennen ──► 2 ziele ──► 3 Vorhaben und Station ──► 4 Setup ──► 5 Frage und Formulierung
```

### 1. Was das Kind kann (`koennen`)

- **Aus dem Alter:** Kern-Fähigkeiten, deren Alter mindestens zwei Jahre (`ALTER_ABSTAND`, wie [A18](entscheidungen.md#lernmodell)) unter dem Alter des Kindes liegt und deren Vorstufen ebenfalls angenommen sind.
- **Aus der Ankerprobe:** Gekonnte Stufen und alle ihre Vorstufen kommen dazu. Nicht gekonnte Stufen und alles, was auf ihnen aufbaut, fallen weg. Die Probe ist also stärker als das Alter.
- **Aus dem Wissensstand:** Sicheres und seine Vorstufen kommen dazu. Was wackelt, und alles, was darauf aufbaut, fällt weg, auch wenn Alter oder Ankerprobe es annehmen. Der Wissensstand ist also die stärkste Quelle, denn er ist das, was das Kind zuletzt gezeigt hat.
- Die zwei Leitern teilen ihr Wissen (`ankerStand`): Wer bis 10 zählt, sagt auch die Zahlwortreihe bis 10, und wer nicht bis 20 zählt, kann Z21 auf keiner Leiter.

### 2. Was als Nächstes dran ist (`ziele`)

- **Ziele** sind offene Fähigkeiten (nicht gekonnt, alle Vorstufen gekonnt). Zuerst kommt, was das Kind schon übt, damit es dranbleibt. Danach Neues nach Alter, das jüngste zuerst, und nur bis ein Jahr über dem Alter (`ZIEL_VORAUS`); gibt es keine, alle offenen. Was gerade wackelt, kommt zuletzt und ruht so, bis Neues dran war.
- Innerhalb einer Fähigkeit kommen zuerst die Perspektiven, in denen das Kind noch keine richtige Antwort hat, dann die leichteren (Machen und Erkennen vor Vorhersagen und Prüfen, Anwenden zuletzt).
- **Ankerfragen:** Für jede Leiter, deren Grenze noch nicht feststeht, die Frage zur nächsten Stufe. Die erste Stufe passt zum Alter (die schwerste, die das Alter erwarten lässt). Danach geht es eine Stufe hoch oder runter, nicht in die Mitte ([A49](entscheidungen.md#lernmodell)): Eine Dreijährige, die bis 3 zählt, bekommt als Nächstes „bis 5“, nicht „bis 10“. Haben die Eltern einen **Starthinweis** gegeben („zählt sicher bis 10“, `profil.zaehltBis`), ist die erste Stufe die schwerste in diesem Zahlenraum, auf beiden Leitern, unabhängig vom Alter ([A59](entscheidungen.md#lernmodell)). Gekonnt ist dadurch nichts: Die erste Antwort des Kindes entscheidet, danach geht es wie sonst eine Stufe hoch oder runter. Ohne Alter und Hinweis fragt sie die Mitte wie `js/ankerprobe.js`. Bei vier Stufen sind es höchstens vier Fragen (wer bei der untersten beginnt und alles kann), mit der Mitte als Start höchstens drei.

### 3. Welches Vorhaben, welche Station (`waehleVorhaben`)

- Zur Wahl stehen die Vorhaben an den erreichbaren Stationen (ohne Angabe alle Orte). Stationen, die heute schon besucht wurden, und das zuletzt gespielte Vorhaben einer Station fallen weg, solange es anderes gibt.
- **Wert** eines Vorhabens: 10 (`ANKER_GEWICHT`), wenn eine Ankerfrage darin vorkommt, dazu für jedes der ersten fünf Ziele, das darin gefragt werden kann, 5, 4, 3, 2 oder 1 Punkte.
- Bei gleichem Wert die seltener besuchte Station, dann Zufall. Die Station ist die des Vorhabens.

### 4. Das Setup (`waehleSetup`)

- **Zielraum:** der Zahlenraum der Ankerfrage, sonst des ersten Ziels, das das Vorhaben fragt. Hat das Ziel keinen Zahlenraum, gilt der größte Raum, in dem das Kind schon sicher zählt.
- **Stellschrauben** der Station:

| Stellschraube | Wert |
| --- | --- |
| `zahlenraum` | der Zielraum oder der nächstgrößere, den die Station hat |
| `lernstand: true` | eine Zahl aus dem Zielraum (bis 5 heißt 4 oder 5), im Bereich der Station. Probiert werden der größte Wert, die Mitte und der kleinste; der **Zustandsbaum** des Vorhabens entscheidet, mit welchem die meisten Ziele wirklich gefragt werden können. Bei einer Liste (`werte`) der kleinste Wert ab dem Zielraum. |
| `gedaechtnis: true` | der gemerkte Wert, wenn er höchstens sieben Tage alt ist (`HALTEN_TAGE`, wie der Eintrag `stellschrauben` im Gedächtnis) |
| `gaeste` | Zufall im Bereich von Station und Vorhaben |
| alle übrigen | Zufall im Bereich der Station |

`plane` fasst die Schritte 1 bis 4 zusammen. Lässt das Setup keines der Ziele zu, nimmt es das nächste Vorhaben der Reihe. Der **Plan** nennt Station, Vorhaben, Setup, Zahlenraum, die möglichen Ankerfragen und Zielfragen, wie viele Fragen das Kind höchstens bekommt (`begrenzen.fragen` der Station) und die Altersgruppe.

### 5. Frage und Formulierung (`waehleFrage`, `formuliere`)

- **Welche Frage:** In jeder Situation (`situation` aus `js/zustandsbaum.js`) bekommt das Kind eine Ankerfrage, wenn eine geht, sonst das erste Ziel, das geht. Keine Frage kommt zweimal, und nie mehr als die Station erlaubt (**Begrenzen**). Geht nichts davon, gehört die Situation der Eule und den Gästen.
- **Wie sie klingt:** eine der gleich schweren Formulierungen der Altersgruppe (`sprachgruppe(alter)`), nicht die zuletzt gesagte. Wer fragt, kommt aus `figuren.js`: Eule oder Gast, ein Gast nur, wenn einer da ist. Beim Prüfen auch, wer behauptet. Die Platzhalter (`{D}`, `{Ort}` …) füllt die Station.

## Ankerprobe und Gelegenheiten am Weg

- `merkeAnker` trägt eine Antwort auf eine Ankerfrage in die Probe ein; Antworten auf andere Fragen ändern sie nicht.
- `waehleGelegenheit(weg)` sucht für eine offene Leiter eine Gelegenheit an diesem Weg (Schafe, Vögel, Kühe) und stellt ihre Anzahl auf den Zahlenraum der Stufe. Höchstens eine Frage je Begegnung. Ist die Probe fertig, gibt es nichts zu fragen.
- `merkePlan` schreibt nach einem Besuch ins Gedächtnis: die Station als heute besucht, das Vorhaben als zuletzt gespielt, einen Besuch mehr und die Stellschrauben mit `gedaechtnis: true`.

## Was noch fehlt

- Der alte Lernstand (`js/lernstand.js` mit `auswahl.js`, `schaetzung.js`, `einstufung.js`) wird noch mitgeschrieben, entscheidet aber an keinem Platz der Steuerung mehr mit: Den Zahlenraum eines Laufs ohne Raum bestimmt `lernschritt`. Der Eltern-Blick (`js/uebersicht.js`) zeigt ebenfalls, was die Steuerung annimmt ([Elternbereich](elternbereich.md#die-seite-eines-kindes)). Aus dem alten Lernstand liest das Spiel nur noch das Merkzeichen, ob die Eule einen Lernschritt schon vorgemacht hat (`vorgemacht`), und der Eltern-Blick zwei Hinweise: selbst verbesserte Antworten und unsichere Wörter. Er kommt in einem eigenen Schritt weg.
- Stellschrauben und Formulierung wählen die Stationen noch selbst; `plane`, `waehleVorhaben`, `waehleSetup`, `waehleFrage`, `formuliere`, `waehleGelegenheit` und `merkePlan` ruft das Spiel noch nicht auf. Das Spiel wählt über `js/weltwahl.js`. `werkzeuge/zeige-steuerung.mjs` zeigt diese noch nicht verbundenen Teile mit und sagt das am Anfang.
- Bei einer Prüfen-Frage zu mehr oder weniger steht die Behauptung im Satz davor, nicht im „Stimmt das?“. Solche Antworten zählen darum für „mehr“, bis die Stationen die Frage des Modells selbst melden.
- Für die Gelegenheiten am Weg gibt es noch keine Bilder.

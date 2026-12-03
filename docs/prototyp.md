# Prototyp: Stand

Der Prototyp ist Meilenstein 3 aus dem [Bauplan](bauplan.md): das Picknick, spielbar im Browser und auf dem Handy. Dazu kommen der Küchentisch („Tisch decken“), der Spielplatz, das Würfelspiel, der Perlentisch („Perlen fädeln“), die Bauecke und der Teich im Park. Damit sind alle sieben Orte gebaut.

## Ausprobieren

Im Ordner des Projekts:

```
python3 -m http.server 8000
```

Dann `http://localhost:8000` öffnen. Auf dem Handy geht es am einfachsten über GitHub Pages: in den Einstellungen des Repositorys unter „Pages“ den Zweig `main` wählen, dann ist das Spiel unter `https://ahaluma.github.io/eulentour/` erreichbar.

- Beim ersten Öffnen legt ein Elternteil ein Kind an: Figur und Alter.
- **Eltern spielen selbst:** Am Start und im Eltern-Blick steht „Für Eltern: selbst spielen“. Eltern bekommen einen eigenen Spielstand neben dem Kind; der Lernstand des Kindes bleibt unberührt. Es gibt kein Zeitlimit, die Eule wird nie müde, der Spieler wählt jeden Weg am Wegweiser selbst, und ist heute überall alles gespielt, beginnt es von vorn. Beim Heimgehen lädt die Eule immer ins Baumhaus ein, danach geht es mit „Noch eine Runde“ sofort weiter. Die Eule spricht wie mit Kindern ab sechs (Sprachgruppe „schule“); die Stufe der Aufgaben (3 bis 6 Jahre) wählen die Eltern beim Anlegen.
- **Pause überspringen:** Nach einer Sitzung schläft die Eule eine Stunde. Im Elternbereich gibt es dafür im Prototyp einen Knopf.
- **Zeitlimit ausschalten:** Im Elternbereich gibt es unter „Einstellungen“ den Schalter „Zeitlimit“. Ist er aus, endet das Spiel nicht von selbst und es gibt keine Pause. Nach jeder Sitzungslänge zählt im Hintergrund eine neue Sitzung, damit das Meistern (zwei Sitzungen) weiter möglich ist. Der Schalter ist zum Ausprobieren gedacht; für Kinder bleibt er an.
- **Figur und Alter ändern:** im Elternbereich neben jedem Kind. Der Lernstand bleibt dabei erhalten.
- **Lautstärke:** laut, mittel oder leise. Sie gilt für die Stimme der Eule und die Töne.
- **Sätze als Text:** im Elternbereich einschaltbar. Hat das Gerät gar keine Sprachausgabe, erscheint der Text von selbst.
- **Keine Stimme zu hören?** Lautstärke für Medien prüfen und den Stumm-Schalter. Auf Android muss unter Einstellungen, Bedienungshilfen, Sprachausgabe eine deutsche Stimme installiert sein.
- Mit `?alle` an der Adresse zeigt ein Ort alle Fragen der Reihe nach, ohne Wertung. Mit `?alle=Z14` nur die Fragen einer Fähigkeit.
- Mit `?schnell` an der Adresse läuft das Spiel ohne Sprache und fast ohne Pausen. Das ist für automatische Tests gedacht.
- Mit `?baumhaus=kugeln-5`, `?baumhaus=kugeln-10`, `?baumhaus=memory-3`, `?baumhaus=memory-6`, `?baumhaus=perlen-5` oder `?baumhaus=perlen-10` führt ein Tipp auf einen beliebigen Ort direkt ins geheime Baumhaus. Sonst kommt man nur auf Einladung der Eule hin.
- Mit `?text` erscheinen die Sätze der Eule auch als Text.

## Was gebaut ist

| Teil | Stand |
|---|---|
| Start mit den Figuren der Kinder, Elternsperre, Elternbereich | gebaut |
| Übersicht für Eltern: was das Kind lernt (UX 11) | gebaut, siehe unten |
| Lernbericht für Eltern: Kennzahlen und Verlauf | gebaut, siehe unten |
| Karte | gebaut, mit sieben Orten. Alle Orte außer dem Picknick erscheinen, sobald die Einstufung im Picknick vorbei ist. Die Eule steht neben dem Ort, den das Spiel als Nächstes vorschlägt, und der Ort leuchtet. Das Kind darf trotzdem jeden Ort wählen. |
| Einführung der Antwortformen (UX 12) | gebaut, siehe unten |
| Spielen ohne Netz | gebaut, siehe unten |
| Auf den Startbildschirm legen | gebaut, siehe unten |
| Einstufung im Picknick | gebaut: „Gib der Eule n Kekse“ und „Wer hat mehr?“ |
| Auswahl der nächsten Frage, Lernstand, Wiederholungen | gebaut, das ist der Rechenkern aus Meilenstein 1 |
| Vormachen bei neuen Fähigkeiten (E31) | gebaut |
| Ablauf einer Frage mit „du bist dran“, Rückmeldung, Zeiten bei Stille | gebaut |
| Hilfe bei Stille (UX 5) | gebaut, siehe unten |
| Sitzung von zehn Minuten, danach schlafende Eule | gebaut |
| Geschichte an jedem Ort: Gast, Anlass und Abschluss aus Bausteinen, mit verstecktem Muster und Ratefrage „Wer kommt heute?“; danach „Hast du Lust zu spielen?“; am Picknick essen zu Beginn alle zusammen Kekse (UX 10) | gebaut, eine Engine für alle sieben Orte (`js/geschichte.js`) |
| Geheimes Baumhaus: Einladung am Ende der Sitzung, Kugelautomat (bis 5 oder bis 10 Bälle) Memory (3 oder 6 Paare) und Perlen klauen (5 oder 10 Perlen) (UX 10) | gebaut (`js/baumhaus.js`) |
| Zweiter Versuch bei drei Karten, drei Bildern und Handlungen; Lösungsschild der Eule (UX 6) | gebaut |
| Tippen und Ziehen als zwei Wege für dieselbe Handlung (UX 2) | gebaut; Ausnahmen: Spielfigur und Drehen in der Bauecke |
| Während die Eule spricht, zählt kein Tippen (UX 4) | gebaut |
| Sprache | Sprachausgabe des Geräts |

### Was der erste Test mit einem Kind geändert hat

| Beobachtung | Änderung |
|---|---|
| Zwei gleiche weiße Teller sind schwer auseinanderzuhalten. | Jeder Teller hat seine Farbe: Rot für die Eule, Blau für das Kind, Lila für den Gast. |
| Die Anweisungen sind verständlich, aber zu lang. | Einleitende Sätze sind gestrichen. Die Eule sagt nur noch den Auftrag. Im Mittel hat ein Einstieg jetzt etwa 10 statt 14 Wörter, das Vorzählen eingerechnet. |
| „Daumen hoch“ hieß sowohl „ja“ als auch „fertig“. | Die Daumen bleiben für Ja und Nein. Für „fertig“ gibt es eine Klingel. |
| Nach dem Handeln kommt das Kind nicht von selbst auf den Fertig-Knopf. | Der Weiter-Knopf meldet sich von selbst, die Eule erinnert die ersten drei Male, und nach 14 Sekunden tippt die Eule für das Kind auf den Pfeil. |

Zum Fertig-Zeichen (bis 30.11.2026 eine Klingel, seitdem ein Weiter-Knopf mit Pfeil; seit 1.12.2026 blau mit weißem Pfeil, oben in der Mitte am Platz der Daumen): Studien mit Vorschulkindern zeigen, dass abstrakte Zeichen wie Häkchen, Kreuz oder Pfeil oft nicht verstanden werden. Besser sind Dinge, die Kinder kennen, dazu Bewegung und ein kurzer gesprochener Hinweis, wenn das Kind nicht weiterkommt.

### Was der zweite Test geändert hat: Die Eule sagt nur, was das Bild nicht zeigt

Nach dem zweiten Test waren die Sätze immer noch zu lang und passten nicht immer zum Bild. Deshalb gelten jetzt diese Regeln für alles, was die Eule sagt:

| Regel | Beispiel vorher | Beispiel nachher |
|---|---|---|
| **Kindersprache statt ganzer Sätze.** Satzstücke und Ausrufe sind erwünscht. Kein Nebensatz mit „dass“. | „Mach, dass wir gleich viele Kekse haben.“ | „Mach gleich viele!“ |
| **Was das Kind sieht, sagt die Eule nicht.** Passiert etwas offen im Bild, sagt sie nur „Schau!“ und stellt dann die Frage. Zahlen nennt sie nur, wenn etwas verdeckt ist. | „Vier Kekse. Die Eule isst drei Kekse. Wie viele sind übrig?“ | „Schau!“, dann „Wie viele jetzt?“ |
| **Die Eule spricht von sich als „ich“.** Kein „Die Eule sagt:“ mehr. Eine Behauptung ist einfach ein Satz der Eule mit „Stimmt das?“. | „Die Eule sagt: Jetzt sind es elf. Stimmt das?“ | „Elf! Stimmt das?“ |
| **Die Wörter passen zu den Karten.** Wonach gefragt wird, ist auf den Karten zu sehen. | „Welche Kekse können wir drei gerecht teilen?“ mit Würfelpunkten | „Jeder gleich viele. Keiner bleibt übrig. Welche Kekse passen?“ mit Karten voller Kekse |
| **„Wie viele?“ ist immer genau:** was gezählt wird und wo. Teller heißen nach ihrer Farbe. | „Wie viele Kekse sind auf dem Teller?“ | „Wie viele Kekse auf dem roten Teller?“ |
| **Die Kurzform hat höchstens zehn Wörter.** Ein Test prüft das für jede Frage. | | |

Dazu kommen zwei Hilfen im Bild, die Sätze ersetzen:

- **Sprechblase.** Behauptet die Eule eine Zahl oder würfelt jemand, steht die Zahl als Punktbild in einer Sprechblase über der Figur. Sie bleibt stehen, solange die Frage gilt. Das Kind muss sich die Zahl nicht merken, und die Eule muss sie nicht in einen Satz packen.
- **Karten mit Keksen.** Wo nach Keksen gefragt wird, zeigen die Antwortkarten Kekse und keine Würfelpunkte.

Im Mittel hat ein Einstieg jetzt etwa 7 statt 10 Wörter, das Vorzählen eingerechnet.

Beim Umschütten (G4, Prüfen) passte die Behauptung nicht zum Bild: Der Saft war zurück im hohen Becher, der breite war leer, und die Eule behauptete, im hohen sei mehr. Jetzt schüttet die Eule um, der Saft steht flach im breiten Becher, und sie sagt: „Jetzt ist es weniger Saft. Stimmt das?“

Die Frage „Welche Kekse passen?“ (Z12, Anwenden) kam als Schnellprobe, also als allererste Frage zum gerechten Teilen. Dafür ist sie zu schwer. Sie ist jetzt von der Schnellprobe ausgenommen (`"probe": false` in `inhalt/fragen.js`) und kommt erst, wenn das Kind eine andere Form des Teilens sicher kann. Als Probe dient die Vorhersage „Wie viele Kekse für jeden?“.

Danach habe ich die Schnellprobe aller Fähigkeiten in allen Orten geprüft (62 Proben). Als erste Begegnung zu schwer sind auch diese sieben; sie sind ebenfalls ausgenommen und kommen erst im normalen Ablauf, nach einer leichteren Form:

| Frage | Warum zu schwer als erste Frage |
|---|---|
| G4 Vorhersagen: Saft umschütten, „Wie hoch dann?“ | Verlangt, dass die Menge beim Umschütten gleich bleibt. Das können viele Kinder erst mit sechs. |
| G5 Vorhersagen: größere Klötze, „weniger, gleich viele oder mehr?“ | Umgekehrter Zusammenhang: größere Klötze, kleinere Zahl. |
| Z8 Vorhersagen bei den Perlen: zwei verdeckte Mengen nur nach Gehör vergleichen | Lang, und nichts ist zu sehen. |
| M4 Anwenden: Fehler in einer Folge aus Stampfen und Klatschen | Lang und nur zu hören. |
| M6 Anwenden: gleiches Muster mit anderen Dingen | Sehr abstrakt ohne Vorerfahrung mit Mustern. |
| M7 Anwenden: Welche Kette ist aus diesem Stück? | Ebenso. |
| R5 Anwenden: Haus bauen ohne Umriss | Die Form mit Umriss sollte zuerst kommen. |

Nach einem Update zeigte das Spiel bis zu zehn Minuten lang die alte Fassung, weil der Browser die Dateien zwischengespeichert hatte. Der Service Worker holt jetzt jede Datei am Zwischenspeicher vorbei.

### Hilfe bei Stille

| Zeit ohne Tippen | Was passiert |
|---|---|
| 6 Sekunden | Die Eule wiederholt die Frage in Kurzform. Hat das Kind schon gehandelt, sagt sie stattdessen „Bist du fertig? Dann tipp auf den Pfeil.“ |
| 14 Sekunden | Die Eule hilft, einmal je Frage. Hat das Kind schon gehandelt, tippt die Eule für das Kind auf den Pfeil; die Antwort zählt dann normal. |
| 34 Sekunden | Die Eule fragt: „Machen wir eine Pause? Wir gehen zur Karte.“ |
| 42 Sekunden | Das Spiel geht zur Karte zurück. Der Stand bleibt erhalten. Tippt das Kind vorher, geht es normal weiter. |

Wie die Eule hilft, hängt von der Antwortform ab:

| Antwortform | Hilfe | Zählt die Antwort danach? |
|---|---|---|
| Handlung mit Dingen | Die Eule macht den ersten Schritt: Sie legt eins dazu, nimmt eins weg, tippt das erste an oder legt das erste Ding an seinen Platz. „Ich fange an. Mach du weiter.“ | nein |
| Handlung mit freien Bildern (Ketten, Bauecke, Stöcke) | Das Bild, mit dem es richtig weitergeht, leuchtet: die nächste Perle, der passende Stein, der kleinste Turm, die Kiste mit Klötzen. Beim Auswählen mehrerer Bilder wählt die Eule das erste aus. „Schau, hier geht es weiter.“ | nein |
| drei Karten | Eine falsche Karte tritt zurück, es bleiben zwei. | nein |
| drei Karten bei „Was passt nicht dazu?“ | Keine Karte geht weg. „Zwei sind gleich.“ | nein |
| drei Bilder auf der Bühne (Ketten, Türme) | Ein falsches Bild tritt zurück. „Eins davon ist es nicht.“ | nein |
| Ja oder Nein | Beide Daumen pulsieren, die Eule sagt, was sie bedeuten. | ja |
| zwei Seiten, ein einziger Tipp auf eine Stelle | Die Eule wiederholt die Frage. Der erste Schritt wäre hier schon die Lösung. | ja |

Eine Antwort nach echter Hilfe zählt weder als richtig noch als falsch (Bauplan 6). In der Einstufung gilt sie als „noch nicht gekonnt“.

### Einführung der Antwortformen

Kommt eine Antwortform zum ersten Mal, pulsieren die Antwortflächen kurz und die Eule sagt einen Satz dazu. Das passiert je Kind und Antwortform genau einmal.

| Antwortform | Satz der Eule |
|---|---|
| drei Karten | „Tipp auf das richtige Bild.“ |
| drei Bilder auf der Bühne | „Tipp auf das Richtige.“ |
| zwei Seiten | „Tipp auf die richtige Seite.“ |
| Daumen | „Daumen hoch heißt ja. Daumen runter heißt nein.“ |

Antwortet das Kind schon, bevor die Eule dazu kommt, entfällt die Einführung und kommt beim nächsten Mal. Das Handeln auf der Bühne (Legen, Schieben, Verteilen) braucht keine eigene Einführung: Dort macht die Eule jede neue Fähigkeit ohnehin vor.

### Fragen im Picknick

Alle 53 Fragen aus den zwölf Handlungen des Picknicks sind gebaut:

| Fähigkeit | Perspektiven |
|---|---|
| Z1 Mengen grob vergleichen | Machen, Erkennen, Prüfen |
| Z2 Kleine Mengen auf einen Blick | Erkennen, Prüfen |
| Z3 Zahlwortreihe | Machen, Prüfen |
| Z4 Eins-zu-eins zählen | Machen, Prüfen |
| Z5 Anzahl geben | Machen, Prüfen |
| Z6 Anzahl bestimmen | Erkennen, Vorhersagen, Prüfen |
| Z7 Anzahl bleibt gleich | Erkennen, Vorhersagen, Prüfen |
| Z8 Mengen genau vergleichen | Machen, Erkennen, Prüfen |
| Z9 Eins mehr, eins weniger | Machen, Erkennen, Vorhersagen, Prüfen |
| Z12 Gerecht verteilen | Machen, Erkennen, Vorhersagen, Prüfen, Anwenden |
| Z13 Strukturiert erfassen | Erkennen, Prüfen |
| Z14 Zerlegen | Machen, Erkennen, Vorhersagen, Prüfen |
| Z15 Fehlender Teil | Erkennen, Vorhersagen, Prüfen |
| Z16 Dazutun | Machen, Erkennen, Vorhersagen, Prüfen |
| Z17 Wegnehmen | Machen, Erkennen, Vorhersagen, Prüfen |
| Z18 Weiterzählen | Machen, Vorhersagen |
| G3 Gewicht vergleichen | Anwenden |
| G4 Inhalt vergleichen | Erkennen, Vorhersagen, Prüfen |

### Fragen am Tisch

Alle 28 Fragen aus den elf Handlungen des Orts „Tisch decken“ sind gebaut. Gezählt werden Teller, Becher, Löffel, Kuchenstücke und Gäste; die Zehnerfelder sind hier Tischsets.

| Fähigkeit | Perspektiven | Lage |
|---|---|---|
| Z4 Eins-zu-eins zählen | Machen | Teller im Schrank antippen |
| Z5 Anzahl geben | Machen, Anwenden | Teller auf den Tisch stellen; „Gleich kommen vier zum Essen“ |
| Z6 Anzahl bestimmen | Erkennen, Prüfen | Teller auf dem Tisch |
| Z8 Mengen genau vergleichen | Machen, Erkennen, Anwenden | zu jedem Teller ein Becher |
| Z9 Eins mehr | Anwenden | Es klingelt, noch einer kommt |
| Z12 Gerecht verteilen | Machen, Vorhersagen | Kuchen teilen |
| Z15 Fehlender Teil | Anwenden | Tisch für fünf gedeckt, drei sitzen schon |
| Z16 Dazutun | Anwenden | Gäste kommen dazu |
| Z19 Unterschied | Anwenden | Wie viele Becher fehlen? |
| M1 Sortieren | Machen, Erkennen, Prüfen, Anwenden | Becher nach Farbe, Geschirr nach Art |
| R1 Lage: auf, unter, neben, in | Machen, Erkennen, Prüfen | Die Maus und der Tisch |
| R2 Lage: vor, hinter, zwischen | Machen, Erkennen, Prüfen | Die Maus und die Kisten |
| R3 Links und rechts | Machen, Erkennen, Prüfen | neben dem Teller |
| R4 Formen erkennen | Anwenden | Teller, Serviette, Brot |

### Fragen auf dem Spielplatz

Alle 19 Fragen aus den zehn Handlungen des Spielplatzes sind gebaut. Neu ist das Hüpfkästchen: eine gerade Bahn von 1 bis 10, auf der die Eule beim Hüpfen ab der aktuellen Zahl mitzählt (E19, E27).

| Fähigkeit | Perspektiven | Lage |
|---|---|---|
| Z10 Zahlenbahn | Machen, Erkennen, Vorhersagen, Prüfen, Anwenden | Hüpfkästchen mit Fahne am Ziel |
| Z11 Ordnungszahlen | Machen, Erkennen, Prüfen, Anwenden | Reihe an der Rutsche, Reihe an der Schaukel |
| Z16 Dazutun | Anwenden | Kinder setzen sich auf die Bank |
| Z17 Wegnehmen | Anwenden | Vögel fliegen vom Zaun |
| Z20 Ziffern | Anwenden | „Spring auf die Vier!“ |
| G1 Länge direkt vergleichen | Anwenden | Wer ist größer? |
| G3 Gewicht vergleichen | Erkennen, Vorhersagen, Prüfen | Wippe |
| G4 Inhalt vergleichen | Anwenden | großer und kleiner Eimer |
| R1, R2 Lage | Anwenden | Die Maus hat sich versteckt |

Die anderen Tiere auf dem Spielplatz sind die Spielfiguren außer der eigenen. Bank und Zaun sind eine Reihe mit zehn Plätzen und einer Lücke nach dem fünften.

### Fragen beim Würfelspiel

Alle 18 Fragen aus den acht Handlungen des Würfelspiels sind gebaut. Gezählt werden rote Spielsteine. Die Bahn auf dem Spielbrett ist dieselbe wie das Hüpfkästchen.

| Fähigkeit | Perspektiven | Lage |
|---|---|---|
| Z2 Kleine Mengen auf einen Blick | Erkennen | Der Würfel ist eine Sekunde zu sehen, dann kommt der Becher darüber |
| Z13 Strukturiert erfassen | Erkennen, Prüfen | dasselbe mit vier bis sechs Augen |
| Z3 Zahlwortreihe | Machen, Prüfen | Spielsteine |
| Z4 Eins-zu-eins zählen | Machen, Prüfen | Spielsteine |
| Z9 Eins mehr, eins weniger | Machen | Spielsteine |
| Z10 Zahlenbahn | Machen, Erkennen, Vorhersagen, Prüfen | Spielbrett |
| Z18 Weiterzählen | Anwenden | Die Felder vor der Figur sind zugedeckt |
| Z20 Ziffern | Machen, Erkennen, Prüfen | Schilder mit Ziffern |
| Z21 Zählen bis 20 | Machen, Prüfen | beide Zehnerfelder, 11 bis 20 Steine |

Fragen, die es an einem anderen Ort schon gibt (Z3, Z4, Z9 vom Picknick, Z10 vom Spielplatz), sind hier dieselben mit anderen Dingen und Wörtern.

### Wo der Prototyp von der Beschreibung abweicht

| Frage | In [fragen.md](fragen.md) | Im Prototyp | Grund |
|---|---|---|---|
| Z7 Erkennen | „Sind es mehr, weniger oder gleich viele?“ | „Wie viele sind es jetzt?“ mit drei Punktbildern | Für „mehr, weniger, gleich“ gibt es noch keine Bilder, die ein Kind ohne Lesen versteht. |
| Z7 | bis Zahlenraum 10 | höchstens fünf Kekse | Auseinanderschieben braucht freie Plätze im Zehnerfeld. |
| Z13 | Würfelbild oder Fingerbild blitzt auf | Kekse im Zehnerfeld blitzen auf | Die Antwortkarten sind schon Würfelbilder. Sonst würde das Kind nur zwei gleiche Bilder vergleichen. |
| Z14 Machen | Die Zerlegung der Eule bleibt auf den Tellern sichtbar | Sie bleibt als Karte oben sichtbar | Das Kind braucht beide Teller selbst. |
| Z18 | Keksdose mit Zahl am Deckel | Serviette mit Punktbild | Ziffern kommen erst mit Z20 (E6). |
| Z12 Erkennen | mit Gästen | nur die Eule und das Kind | „Wer hat weniger?“ bräuchte mit drei Empfängern vier Antworten; die Antwortform hat drei Karten. |
| Z14 | Gäste als dritte Empfänger | nur die Eule und das Kind | Zerlegen heißt hier: eine Menge in zwei Teile. Ein dritter Teller wäre eine andere Aufgabe. |
| R1, R2 (Tisch) | Die Katze versteckt sich | Eine Maus versteckt sich | Die Katze ist eine der Spielfiguren. „Setz die Katze unter den Tisch“ wäre für ein Kind mit dieser Figur verwirrend. |
| R1, R2 Erkennen | Die Figur ist an einer Stelle, drei Bildkarten zeigen Lagen | „Auf welchem Bild ist die Maus unter dem Tisch?“ mit drei Bildern | So muss das Kind das Wort verstehen. Sonst würde es nur zwei gleiche Bilder vergleichen. |
| R3 Erkennen | „Ist die Tasse links oder rechts vom Teller?“ | „Welcher Becher steht links vom Teller?“ mit einem Becher auf jeder Seite | Eine Antwort „links“ lässt sich ohne Lesen nur durch Zeigen geben. |
| Z8 Anwenden | „Jedes Kind will einen Becher. Reichen die Becher?“ | „Wovon sind es mehr, Teller oder Becher? Oder gleich viele?“ | Die Antwortform hat drei Karten; so passt die Frage dazu. |
| Z19 Anwenden | Kinder und Stühle | Teller und Becher | dieselben Dinge wie in der Handlung davor |
| Z2, Z13 (Würfelspiel) | Antwort mit Würfelbildern | Antwortkarten zeigen die Punkte in einer Reihe | Sonst vergliche das Kind nur zwei gleiche Bilder. |
| Würfelspiel | Felder zeigen Punkte, ab Z20 Ziffern | Felder zeigen immer Ziffern | Zehn Punkte passen nicht lesbar in ein Feld. Das Kind muss die Ziffern nicht lesen. |
| Z21 | lange Bahn bis 20 | zwei Zehnerfelder mit 11 bis 20 Steinen | Zwanzig Felder nebeneinander wären auf dem Handy zu klein zum Tippen. |
| Würfelspiel | „Wer zuerst am Ende ist, darf das nächste Spiel aussuchen.“ | kein durchgehendes Spiel, einzelne Fragen | Die Auswahl der Fragen folgt dem Lernstand, nicht dem Spielverlauf. |
| Z10 Machen | „Geh n Felder weiter“ | Jeder Tipp auf ein Feld weiter vorn ist ein Hüpfer, ein Tipp dahinter geht einen zurück | So macht das Kind jeden Schritt selbst, und die Eule nennt jedes Feld. |
| Z10 Vorhersagen | „Wo wird sie landen?“ | Das Kind tippt das Feld auf der Bahn an | Karten über der Bahn waren doppelt und verwirrten: Man tippt dorthin, wo die Figur landet. Lesen muss das Kind die Ziffern dafür nicht. |
| Z20 Anwenden | „Der Bus mit der Nummer 4“ | „Wo ist die Vier?“, das Kind tippt das Feld auf der Bahn an | passt zum Hüpfkästchen (situationen.md) |
| R1, R2 Anwenden | „Such {F}“ | „Such die Maus. Sie ist unter der Bank.“ Das Kind tippt auf die Stelle. | dieselbe Maus wie am Tisch |
| M1 Machen | rote und blaue Dinge | blaue und orange Becher | Blau und Orange sind auch bei Rot-Grün-Schwäche unterscheidbar (Gestaltung). |

### Fragen beim Perlenfädeln

Alle 40 Fragen aus den dreizehn Handlungen sind gebaut. Es gibt drei Sorten Perlen: blaue Kugeln, orange Würfel und weiße Dreiecke. Farbe und Form gehören immer zusammen, damit die Sorten auch bei einer Farbschwäche zu unterscheiden sind.

| Fähigkeit | Perspektiven | Lage |
|---|---|---|
| M1 Sortieren | Machen, Erkennen, Prüfen | gemischte Perlen auf zwei Matten |
| M2 Muster nachlegen | Machen, Prüfen | Oben die Kette der Eule, darunter die eigene mit leeren Plätzen |
| M3 Muster aus zwei Teilen | Machen, Erkennen, Vorhersagen, Prüfen | Kette blau, orange, blau, orange |
| M5 Längere Muster | Machen, Erkennen, Vorhersagen, Prüfen | Kerne wie blau, blau, orange oder blau, orange, weiß |
| M4 Lücke und Fehler | Machen, Erkennen, Prüfen, Anwenden | Kette mit Lücke oder falscher Perle; beim Anwenden klatscht und stampft die Eule |
| M6 Muster übertragen | Machen, Prüfen, Anwenden | dasselbe Muster mit grünen und roten Blättern |
| M7 Musterkern | Machen, Erkennen, Prüfen, Anwenden | lange Kette, das Stück, das immer wieder kommt |
| Z19 Unterschied | Machen, Erkennen, Prüfen, Vorhersagen | „Wie viele Perlen hast du mehr als die Eule?“ |
| Z1, Z8 Vergleichen | Erkennen, Vorhersagen | zwei Säckchen, zwei Matten, Mengen unter Tüchern |
| Z4, Z5, Z7, Z12, Z14, Z21 | wie beim Picknick und beim Würfelspiel | dieselben Aufgaben mit Perlen |

Eine Kette baut das Kind, indem es unten auf eine Sorte tippt: Die Perle springt auf den nächsten leeren Platz. Beim Übertragen (M6) gilt jede Kette als richtig, die gleich gebaut ist, egal welches Blatt für welche Perle steht.
| M4 Anwenden | Die Eule klatscht und stampft, das Kind hört den Fehler | Zu jedem Laut gibt es ein Bild (Hand oder Fuß), das Kind tippt das falsche an | Ohne aufgenommenen Ton spricht die Stimme des Geräts „klatsch“ und „stampf“. Die Bilder halten das Muster fest. |
| M6, M7 (Auswahl) | drei Antwortkarten | drei Ketten untereinander zum Antippen | Eine Kette mit sechs Perlen ist auf einer Karte zu klein. |
| M7 Machen | „Zeig mir das Stück, das immer wieder kommt.“ | Perlen antippen, dann der Weiter-Knopf. Richtig ist jedes zusammenhängende Stück in der Länge des Kerns. | Der Kern kann an jeder Stelle der Kette beginnen. |
| Perlen | zwei Schalen, zwei Schnüre | Zum Zählen liegen die Perlen auf zwei Matten mit zehn Plätzen | dieselbe Ordnung wie auf den Tellern (zwei Reihen mit je fünf) |
| Z19 Vorhersagen | Die Ketten kommen in Dosen | Tücher mit Punktbild | Ziffern kommen erst mit Z20 (E6). |

### Fragen in der Bauecke

Alle 18 Fragen aus den sechs Handlungen sind gebaut. Alles liegt auf einem Teppich. Hier gibt es keine Zahlenräume: Es geht um Formen, Raum und Messen.

| Fähigkeit | Perspektiven | Lage |
|---|---|---|
| R4 Formen erkennen | Erkennen, Prüfen | acht Klötze, auch schmale, gedrehte und große; „Tipp alle Dreiecke an.“ |
| R5 Formen zusammensetzen | Machen, Vorhersagen, Prüfen, Anwenden | Haus, Rakete oder Wagen aus Steinen; zwei Steine ergeben ein Quadrat |
| R6 Gleich, nur gedreht | Machen, Erkennen, Vorhersagen, Prüfen | Teile aus vier Kästchen und eine Lücke im Brett |
| G2 Der Größe nach ordnen | Machen, Erkennen, Prüfen, Anwenden | Türme aus Klötzen, beim Anwenden Kuscheltiere |
| G5 Mit Einheiten messen | Machen, Erkennen, Vorhersagen, Prüfen | eine Bank und gleich lange Klötze |

Das Kuscheltier ist ein Bär. Spielt das Kind selbst den Bären, ist es ein Hase.
| R5 Machen, Anwenden | Steine ziehen, sie rasten ein | Ein Tipp auf einen Stein legt ihn auf den leuchtenden Platz. Ohne Umriss (Anwenden) sucht der Stein sich einen freien Platz seiner Form. | Ziehen ist für kleine Finger auf dem Handy schwer; alles im Spiel geht mit Tippen. Ein falscher Stein bleibt sichtbar liegen. |
| R6 Machen | Puzzleteil dreht sich durch Antippen | ebenso, fertig mit dem Weiter-Knopf | Das Kind entscheidet selbst, wann das Teil passt. |
| G2 Machen | „Leg die Stöcke vom kürzesten zum längsten.“ | Türme; das Kind tippt immer den kleinsten an, er springt auf den nächsten Platz | passt zur Handlung „Die Eule baut Türme“ |
| G5 Vorhersagen | Antwort „mehr, weniger oder gleich viele“ | Drei Karten: oben grau so viele Klötze wie an der Bank, darunter blau weniger, gleich viele oder mehr | ohne Lesen und ohne Ziffern |
| G5 Prüfen | Klötze mit Lücke oder Überlappung | nur mit Lücken | Überlappende Klötze sind in der flachen Ansicht schwer zu erkennen. |

### Fragen am Teich im Park

Alle 14 Fragen aus den acht Handlungen sind gebaut.

| Fähigkeit | Perspektiven | Lage |
|---|---|---|
| Z6 Anzahl bestimmen | Erkennen, Anwenden | Enten ungeordnet auf dem Teich; Enten in einer Reihe und Punktbilder im Haufen |
| Z14 Zerlegen | Anwenden | Enten auf zwei Buchten verteilen, dann noch auf eine andere Art |
| Z16 Dazutun, Z17 Wegnehmen | Erkennen, Anwenden | Enten landen und fliegen weg; Vögel fliegen vom Zaun |
| Z11 Ordnungszahlen | Erkennen | vier Küken hinter der Mama |
| G1 Länge direkt vergleichen | Machen, Erkennen, Vorhersagen, Prüfen | ein roter und ein blauer Stock, ein Bach |
| G2 Der Länge nach ordnen | Machen | drei bis fünf Stöcke |
| G5 Mit Einheiten messen | Anwenden | Fußspuren auf einem Sandweg |
| R3 Links und rechts | Anwenden | Der Weg teilt sich, Blick in Laufrichtung |

Die zwei Buchten sind dieselben Zehnerfelder wie die Teller beim Picknick.
| G1 Machen | Stöcke so legen, dass man sieht, welcher länger ist | Ein Tipp lässt einen Stock ein Stück rutschen, oder das Kind zieht ihn; fertig mit dem Weiter-Knopf. Richtig ist, wenn beide an derselben Stelle anfangen. | Tippen und Ziehen gehen beide (UX 2). So entscheidet das Kind selbst, wann man es sieht. |
| Z11 Erkennen (Teich) | „Wer ist der Erste in der Reihe?“ | „Welches Küken ist das erste hinter der Mama?“ mit drei Küken in verschiedenen Farben als Karten | Die Antwort braucht drei unterscheidbare Bilder. |
| Z17 Anwenden (Teich) | Vögel auf dem Zaun | dieselbe Frage wie am Spielplatz, der Zaun steht am Teich | Erkennen nutzt hier schon die Enten; Anwenden braucht eine andere Lage. |
| Z14 Anwenden | „Zeig noch eine andere Art.“ | Das Kind verteilt zweimal. Richtig ist, wenn beide Male alle Enten verteilt sind, jede Bucht mindestens eine hat und die zweite Art anders ist. | So zählt jede neue Zerlegung. |

## Gäste beim Picknick

Beim gerechten Verteilen (Z12) kommt in etwa der Hälfte der Fragen ein Kuscheltier zu Besuch. Dann wird an drei verteilt: an die Eule, den Gast und das Kind.

- **Wann:** Z12 setzt Zählen und Vergleichen im Zahlenraum 5 voraus. Die Gäste kommen also von selbst erst ab Zahlenraum 5.
- **Wer:** der Gast aus der Geschichte dieser Sitzung (UX 10), also Bär, Hase, Einhorn, Dino, Katze oder Roboter, nie die Figur des Kindes.
- **Bühne:** drei kleinere Zehnerfelder nebeneinander, der Gast sitzt hinter dem mittleren. Die Kekse sind dort etwa ein Drittel kleiner.
- **Fragen:** Machen (3, 6 oder 9 Kekse an drei), Vorhersagen (6, 9 oder 12), Prüfen und Anwenden. Erkennen bleibt zu zweit.
- **Geliehene Fragen** an anderen Orten (Perlentisch) bleiben zu zweit.

## Übersicht für Eltern

Im Elternbereich steht für jedes Kind, was es gerade lernt. Die Übersicht ist nach den vier Bereichen geordnet: Zahlen und Mengen, Muster, Raum und Formen, Größen und Messen.

- **Übt gerade:** offen und schon gespielt.
- **Kommt als Nächstes:** offen, aber noch nicht gespielt. Gezeigt werden höchstens drei pro Bereich.
- **Kann schon:** gemeistert, zum Aufklappen. Bei Fähigkeiten mit Zahlenräumen steht der größte gekonnte, etwa „zählt Dinge einzeln ab (bis 5)“.

Jede der 39 Fähigkeiten hat dafür einen Satz in Alltagssprache (`js/uebersicht.js`). Es gibt keine Prozente und keine Noten. Was die Einstufung nur angenommen hat, steht ebenfalls unter „Kann schon“, bis das Spiel es anders sieht.

## Lernbericht für Eltern

Im Eltern-Blick stehen unter „Lernbericht“ vier Kacheln für die letzten sieben Tage: an wie vielen Tagen gespielt wurde, die Spielzeit in Minuten (mit der Woche davor verglichen), wie viele Aufgaben gelöst wurden und wie viele davon gleich beim ersten Versuch richtig waren („7 von 10“), und wie viele Lernschritte sicher sind. „Bericht mit Verlauf ansehen“ öffnet den ganzen Bericht (`js/bericht.js`):

- **Stand je Bereich:** die Schätzung (`js/schaetzung.js`) für Zahlen und Mengen, Muster, Raum und Formen, Größen und Messen und die Begriffswörter, in Jahren auf Vierteljahre gerundet. Ein offener Punkt zeigt den Anfang, ein voller den Stand jetzt, ein helles Feld das Alter des Kindes. Bevor ein Bereich drei Antworten hat, steht dort „wird noch eingeordnet“.
- **Entwicklung:** je Bereich eine kleine Linie über alle Spieltage, alle mit derselben Skala.
- **Aufgaben je Tag:** die letzten 14 Tage, gleich richtig und mit zweitem Versuch oder Hilfe.
- **Übliche Antwortzeit:** wie lange sich das Kind für eine sichere Antwort meist Zeit nimmt.
- **Alle Zahlen als Tabelle**, zum Aufklappen.

Jedes Zeichen in den Bildern zeigt beim Antippen oder Überfahren seinen Wert. Grundlage ist der Verlauf (`js/verlauf.js`): Nach jeder gewerteten Antwort schreibt das Spiel den Eintrag des Tages fort (Schätzung je Bereich, Tempo, Aufgaben, richtig beim ersten Versuch, Spielzeit, sichere Lernschritte). Als Spielzeit zählen nur Lücken unter drei Minuten zwischen zwei Antworten. Es bleiben höchstens 400 Spieltage, alles nur auf dem Gerät. Ein Kind, das schon vorher gespielt hat, bekommt den Verlauf ab seiner nächsten Antwort.

Zum Ausprobieren mit Daten: `node werkzeuge/beispiel-bericht.mjs > stand.json` spielt drei Wochen mit einem Beispielkind. Den Inhalt der Datei in den Entwicklerwerkzeugen des Browsers mit `localStorage.setItem('eulentour-v3', …)` ablegen und die Seite neu laden. Das überschreibt das angelegte Kind.

## Spielen ohne Netz

Beim ersten Besuch legt ein Service Worker (`sw.js`) alle Dateien des Spiels auf dem Gerät ab. Danach startet das Spiel auch ohne Internet.

- **Mit Netz** kommt jede Datei frisch vom Server, und der Vorrat wird dabei erneuert. Eine neue Version ist also beim nächsten Öffnen da, ohne dass jemand etwas tun muss.
- **Ohne Netz**, oder wenn das Netz länger als drei Sekunden braucht, kommt die Datei aus dem Vorrat.
- Die Liste der Dateien steht in `sw.js`. Ein Test (`test/ohne-netz.test.mjs`) schlägt fehl, wenn eine neue Datei dort fehlt.
- Der Lernstand lag schon vorher nur auf dem Gerät und braucht kein Netz.
- Die Stimme der Eule kommt vom Gerät. Ob sie ohne Netz spricht, hängt davon ab, ob die deutsche Stimme auf dem Gerät installiert ist.

## Auf den Startbildschirm legen

Das Spiel lässt sich wie eine App auf den Startbildschirm legen. Es startet dann im Vollbild, im Querformat und mit eigenem Symbol (die Eule auf der Wiese).

- **Android (Chrome):** Menü mit den drei Punkten, dann „Zum Startbildschirm hinzufügen“ oder „App installieren“.
- **iPhone und iPad (Safari):** Teilen-Knopf, dann „Zum Home-Bildschirm“.

Die Angaben stehen in `eulentour.webmanifest`, das Symbol in `symbol/`. `werkzeuge/male-symbol.mjs` zeichnet `symbol/eule.svg` aus der Eule des Spiels; die PNG-Dateien sind Abbilder davon in 180, 192 und 512 Pixeln. Auf dem iPhone legt jede so abgelegte App einen eigenen Speicher an: Ein Lernstand aus Safari wandert nicht mit.

## Die neue Spielwelt im Bau

Die neue Welt aus [welt.md](welt.md) wird nach dem [Umsetzungsplan](umsetzung.md) in Paketen gebaut. Bis Schritt 4 fertig ist, bleibt der Prototyp oben das Spiel, das Kinder sehen.

- **Paket 0a (Welt als Daten):** Alle sieben Plätze und 23 Vorhaben mit ihren 133 Schritten stehen in `inhalt/welt.js`. `npm run pruefe` prüft sie mit: jede der 149 Fragen in einem Schritt, jede Fähigkeit in zwei Gewändern (die mit Zahlenräumen in jedem Raum), Zahl-Fähigkeiten an zwei Plätzen, Folgen, Zwillinge, Anlässe und Reihenfolgen. Spielbar ist davon noch nichts; für Kinder ändert sich nichts.
- **Paket 0b (Lernstand Version 2):** Jede Antwort kann ihr Gewand und ihre Art (selbst korrigiert, mit Hilfe) tragen, und „gemeistert“ verlangt in der neuen Welt zwei Gewänder. Gespeicherte Stände ziehen beim Laden um; der alte Stand bleibt als Kopie unter `eulentour-alt`. Der Prototyp spielt und wertet wie bisher.
- **Paket 0c (Tag und Auswahl):** `js/tageszustand.js` führt den Tag (Gäste, besuchte Plätze, wer am Zug ist, Müdigkeit, Zwillinge), `js/weltwahl.js` entscheidet, welche Schritte das Kind übernimmt, welches Vorhaben an einem Platz läuft und wohin die Eule geht. Beides ist reine Logik mit Tests; zu sehen ist noch nichts.
- **Paket 0d (Simulation der Welt):** `npm run simuliere:welt` lässt sieben simulierte Kinder Tage durch die Welt spielen, mit allen 23 Vorhaben und mit dem Stand jedes Bauschritts, auch ein Kind, das immer die Picknickwiese wählt. Alle laufen ohne Abbruch durch: Die Eule erreicht jede Lücke binnen 15 Spieltagen, der Platz wechselt immer, nichts wiederholt sich. Dafür wurden fünf Regeln der Auswahl und drei Vorhaben nachgebessert. Der Bericht steht in [simulation-welt.md](simulation-welt.md). Für Kinder ändert sich nichts.
- **Paket 1a (Ablauf eines Vorhabens):** `js/ablauf.js` spielt ein Vorhaben Schritt für Schritt: Die Eule fragt, ob das Kind mitmacht, macht ihre Schritte laut, überlässt dem Kind seine. Ein Fehler hat erst eine Folge, dann eine Folgefrage, dann einen zweiten Versuch, dann zerlegt die Eule, zuletzt löst sie. Zuhören, Stille und Hilfe teilt sich der Ablauf mit dem Prototyp (`js/antwort.js`). Noch ohne Bild; der Prototyp spielt unverändert.
- **Paket 1b (Decken für alle):** Das erste Vorhaben ist zu sehen, vorerst nur über `?welt&vorhaben=P1`. Auf der Picknickwiese holt das Kind Teller aus der Kiste am Baum, zählt sie, stellt Becher dazu, merkt, wenn es klingelt, und legt den Löffel neben den Teller; die Eule übernimmt, was das Kind gerade nicht lernt. Holt es einen Teller zu wenig, sitzt ein Gast ohne Teller da, und die Eule fragt: „Wie viele fehlen noch?“. Jeder Gast hat einen Rucksack mit seinem Stempel. Gewertet wird dabei nichts, und der Prototyp bleibt das Spiel für Kinder.
- **Paket 1c (Kekse):** Die vier Keks-Vorhaben sind zu sehen, über `?welt&vorhaben=P2a` bis `P2d`. Die Eule hat Hunger, nascht, versteckt Kekse unter der Serviette oder teilt mit dem Kind. Die Fragen sind die bekannten aus dem Picknick, jetzt mit einem Grund davor; die Eule sagt nie „Das stimmt nicht.“. Wer neu ist, wird beim ersten Mal von P2a eingestuft, mit Bitten der Eule statt Fragen. Gewertet wird weiter nichts, der Prototyp bleibt das Spiel für Kinder.
- **Paket 1d (ein ganzer Tag):** Mit `?welt` oder dem Schalter „Neue Welt ausprobieren“ im Elternbereich beginnt der Tag an der Kreuzung statt auf der Karte. Die Gäste warten auf der Bank, die Eule erzählt den Anlass des Tages, und oft läuft K1 „Wer kommt mit?“: zählen, wer da ist, einer kommt, einer geht, wo ist rechts. Dann wählt das Kind am Wegweiser; gebaut ist nur die Wiese, die anderen Schilder sind grau, das Haus heißt „heimgehen“. Danach wählt die Eule („Nächstes Mal bist du dran.“), und so weiter im Wechsel. Weil nur die Wiese gebaut ist, geht es nach jedem Vorhaben über die Kreuzung zurück. Am allerersten Tag führt die Eule zur Wiese, dort läuft die Einstufung. Der Tag endet, wenn das Kind heimgeht (manchmal mit Einladung ins Baumhaus) oder wenn die Eule müde wird; dann schläft sie bis morgen. In der neuen Welt wird gewertet wie im Spiel. Die Karte bleibt das Spiel für alle, die den Schalter nicht setzen.

## Was noch fehlt

Aus der Liste des Prototyps ist nichts mehr offen. Als Nächstes stehen an: der Test mit Kindern auf echten Geräten und die späteren Meilensteine aus dem Bauplan.

## Was der Prototyp schon gezeigt hat

- **Tippflächen:** Der UX-Leitfaden verlangt 15 mm. Zehn Kekse nebeneinander passen damit auf kein Handy. Im Prototyp sind die Kekse etwa 8 mm groß mit 9 mm Abstand. Ob das für Dreijährige reicht, muss der Test zeigen.
- **Ein Ort allein reicht nicht zum Meistern.** Viele Fähigkeiten brauchen Vorhersagen oder Anwenden, und das liegt oft in einem anderen Ort (E20). Mit nur dem Picknick blieben etwa Z5 und Z8 offen. Der Tisch liefert das Anwenden für Z5, Z9, Z15 und Z16; diese Fähigkeiten sind damit in allen Perspektiven gebaut, ebenso M1. Das Vorhersagen für Z1 und Z8 liefert der Perlentisch, dazu alle Muster von M2 bis M7 und den Unterschied (Z19). Die Bauecke bringt Formen (R4 bis R6), das Ordnen nach Größe (G2) und das Messen (G5). Der Teich bringt den Längenvergleich (G1) und das Anwenden für Z6, Z14, G5 und R3. Mit allen sieben Orten ist jede Frage aus dem Inhalt gebaut. Der Spielplatz macht Z10, Z11 und G3 erreichbar und liefert das Anwenden für Z17, R1 und R2. Ist an einem Ort nichts Neues mehr möglich, spielt das Kind dort frei weiter, ohne Wertung.

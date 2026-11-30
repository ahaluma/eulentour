# Fragen pro Fähigkeit und Perspektive

Schritt 4 der Herleitung aus dem [Konzept](../KONZEPT.md): Altersgruppe, Lerntheorie, Fähigkeiten mit Vorstufen, **Fragen**, Situationen, Spiel. Grundlage ist die [Fähigkeitenliste](faehigkeiten.md).

Hier steht für jede Fähigkeit und jede sinnvolle Perspektive, **was die Eule sagt** und **wie das Kind antwortet**. Wo und mit welcher Vorgeschichte die Frage kommt, ist der nächste Schritt (Situationen). Deshalb stehen hier Platzhalter statt fester Dinge.

**Stand der Sätze.** Dieser Katalog ist der Entwurf der Fragen. Die Sätze, die die Eule im Spiel wirklich sagt, stehen im Code (`js/orte/`) und sind nach den Tests mit Kindern kürzer: Die Eule sagt nur, was das Bild nicht zeigt, jede Frage ist ein ganzer Fragesatz mit Verb, und „Wie viele“ nennt immer das Ding und den Ort (UX-Leitfaden 7). Wo eine gebaute Frage in der Sache abweicht, steht es in [prototyp.md](prototyp.md).

---

## 1. Regeln für alle Fragen

### Platzhalter

| Platzhalter | Bedeutung | Beispiel in einer Situation |
|---|---|---|
| **{D}** | Dinge, die gezählt oder bewegt werden, in der Mehrzahl | Kekse, Becher, Enten |
| **{n}**, **{m}** | Zahlen im aktuellen Zahlenraum | drei, fünf |
| **{F}** | eine Figur in der Szene außer der Eule | der Igel, das Kuscheltier |
| **{Ort}** | ein Platz in der Szene | der Teller, die Bank |
| **[verdeckt]** | ein Versteck, das zur Situation passt | Serviette, Korb, Tuch |

### Satzbau

1. **Ein Satz, eine Aufgabe.** Kein Nebensatz. Satzstücke und Ausrufe sind erwünscht: „Gib mir drei Kekse.“, „Mach gleich viele!“
2. **Beim ersten Mal länger** (12): Die Eule sagt einmal, warum, und zeigt kurz, wie man antwortet. Danach nur noch die Kurzform aus den Tabellen.
3. **Immer dieselben Wörter** für dasselbe, nach der Wortliste der Fähigkeiten (E5). Also immer „Wie viele?“, nie abwechselnd „Wie viel?“ oder „Welche Anzahl?“.
4. **Die Eule spricht zum Kind mit „du“ und von sich als „ich“.** Fragen sind direkt: „Wie viele jetzt?“ Eine Behauptung ist ein Satz der Eule mit „Stimmt das?“, ohne „Die Eule sagt:“.
4a. **Was das Kind im Bild sieht, sagt die Eule nicht.** Passiert etwas offen, sagt sie „Schau!“ und fragt dann. Zahlen nennt sie nur, wenn etwas verdeckt ist. Die Sätze in den Tabellen unten zeigen den Inhalt der Frage; gesprochen wird die kürzere Form aus dem Prototyp (docs/prototyp.md, „Was der zweite Test geändert hat“).
5. **Das Gemeinte leuchtet,** solange die Frage gilt (12). Bei Vorhersagen leuchtet das Versteck.

### Antwortformen

| Kürzel | Form | Wann |
|---|---|---|
| **H** | **Handlung:** Kind legt, schiebt, tippt an. Das Spiel erkennt den fertigen Zustand. | Machen |
| **A3** | **Auswahl aus drei:** drei Bilder, Mengen oder Plätze. | Erkennen, Vorhersagen, Anwenden |
| **A2** | **Auswahl aus zwei Seiten:** „du oder die Eule“, „dieser oder jener“. Nur wo es von der Sache her zwei Seiten gibt. | Vergleiche |
| **JN** | **Ja oder Nein:** ein Daumen hoch und ein Daumen runter, immer an derselben Stelle. | Nur Prüfen (E11) |

**Zahlen als Antwort** sind Punktbilder bis sechs. Die Null und alles über sechs steht als Ziffer da, und dann zeigen alle Karten dieses Satzes Ziffern (Gestaltung 3). Ein Tipp wählt sofort. Dass die Eule eine Möglichkeit vorliest, wenn das Kind den Finger liegen lässt, ist noch nicht gebaut.

### Falsche Auswahlmöglichkeiten

Bei A3 sind die zwei falschen Möglichkeiten **typische Fehler**, keine Zufallszahlen:
- um eins daneben (verzählt),
- die Anzahl eines Teils statt des Ganzen (Z14 bis Z19),
- die Zahl, die zuletzt gesagt wurde, aber nicht die Antwort ist.

So zeigt eine falsche Wahl auch, *welcher* Fehler passiert ist.

### Prüfen

- Die Eule liegt in **etwa der Hälfte** der Fälle falsch, in zufälliger Folge.
- Ihre Fehler sind ebenfalls typisch: verzählt, ein Ding doppelt gezählt, Teil statt Ganzes.
- Nach der Antwort zählt die Eule nach und zeigt, ob sie recht hatte (E18).

### Nach der Antwort

Richtig: kurze Bestätigung mit der Zahl, etwa „Ja, fünf.“ Falsch: Die Eule zeigt die Lösung, meist durch gemeinsames Nachzählen, und sagt die Zahl. Kein „Falsch“, kein „Leider“, kein Tadel (E18).

---

## 2. Zahl und Menge

Fähigkeiten mit ↻ laufen je Zahlenraum (bis 3, bis 5, bis 10). Die Fragen sind dieselben, nur {n} wird größer.

### Z1 Mengen grob vergleichen

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Ma | „Mach, dass **du mehr** {D} hast als die Eule.“ | H | Ein Vorrat, aus dem das Kind nimmt. |
| Er | „Wo sind **mehr** {D}?“ | A2 | Zwei Mengen, deutlich verschieden (mindestens doppelt so viele). |
| Vo | „Die Eule schüttet beide Körbe aus. Wo werden **mehr** {D} sein?“ | A2 | Zwei verdeckte Mengen, Größe am Gefäß oder kurz vorher sichtbar. |
| Pr | „Die Eule sagt: Hier sind mehr. **Stimmt das?**“ | JN | Die Eule zeigt auf eine Seite. |

### Z2 Kleine Mengen auf einen Blick (bis 3)

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Er | „Schau genau! … **Wo sind genauso viele?**“ | A3 | Menge blitzt eine Sekunde auf, dann verdeckt. Drei Bilder mit 1, 2, 3. |
| Pr | „Die Eule hat ganz kurz geschaut. Sie sagt: zwei. **Stimmt das?**“ | JN | Menge blitzt auf, danach die Behauptung. |

### Z3 Zahlwortreihe ↻

Das Kind spricht nicht mit dem Spiel. Ob es die Zahlwortreihe kennt, zeigt sich deshalb vor allem beim Prüfen und später beim Abzählen in Z4.

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Ma | „Wir zählen zusammen. **Tipp bei jeder Zahl ein** {D} **an.**“ Die Eule zählt im eigenen Takt, das Kind tippt mit. | H | Dinge in einer Reihe. Geprüft wird, ob das Kind im Takt der Zahlwörter bleibt, also die Reihe als feste Folge mitgeht. |
| Pr | „Hör gut zu: eins, zwei, vier. **Hat die Eule richtig gezählt?**“ | JN | Nur die gesprochene Reihe, ein Ding pro Zahlwort leuchtet mit. |

### Z4 Eins-zu-eins zählen ↻

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Ma | „**Tipp jedes** {D} **einmal an.** Ich zähle mit.“ | H | Dinge ungeordnet verteilt. Jedes angetippte Ding bekommt eine Markierung. Fertig, wenn alle markiert sind; zweimal tippen zählt als Fehler. |
| Pr | „Die Eule zählt. **Hat sie jedes einmal gezählt?**“ | JN | Die Eule tippt sichtbar, lässt manchmal eins aus oder tippt eins doppelt. |

### Z5 Anzahl geben ↻

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Ma | „**Gib** {F} **{n}** {D}.“ | H | Ein Vorrat mit mehr als {n} Dingen, ein Zielplatz. Fertig, wenn das Kind auf ein festes Fertig-Zeichen tippt (20). |
| Pr | „Die Eule hat {F} {n} {D} gegeben. **Stimmt das?**“ | JN | Am Zielplatz liegen {n} oder {n}±1. |
| An | „{n} Kinder kommen gleich. **Leg für jedes einen** {D} **hin.**“ | H | Eine andere Situation als bei Ma; die Anzahl wird nur gesagt, nicht gezeigt. |

### Z6 Anzahl bestimmen ↻

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Er | „**Wie viele** {D} sind auf {Ort}?“ | A3 | Dinge sichtbar, ungeordnet. |
| Vo | „Zähl die {D}. … Jetzt deckt die Eule sie zu. **Wie viele sind darunter?**“ | A3 | Erst sichtbar, dann [verdeckt]. Prüft, ob die letzte Zahl als Anzahl behalten wird. |
| Pr | „Die Eule hat gezählt: {n}. **Stimmt das?**“ | JN | Die Eule zählt sichtbar, manchmal verzählt. |
| An | „Hier sind die {D}. **Welche Karte passt zu den {D}?**“ | A3 | Menge in anderer Anordnung als die Bilder, etwa in einer Reihe statt im Haufen. |

### Z7 Anzahl bleibt gleich ↻

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Er | „Die Eule schiebt die {D} auseinander. **Sind es jetzt mehr, weniger oder gleich viele?**“ | A3 | Anzahl vorher gezählt, dann sichtbar auseinander oder zusammen geschoben. |
| Vo | „Die Eule wird die {D} ganz eng zusammenschieben. **Wie viele werden es dann sein?**“ | A3 | Anzahl bekannt, Schieben kommt erst nach der Antwort. |
| Pr | „Die Eule sagt: Jetzt sind es mehr, weil die Reihe länger ist. **Stimmt das?**“ | JN | Zwei gleich große Mengen, eine lang gezogen. |

### Z8 Mengen genau vergleichen ↻

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Ma | „**Mach, dass ihr gleich viele** {D} habt.“ | H | Zwei Plätze mit knapp verschiedenen Mengen und ein Vorrat. |
| Er | „**Wer hat mehr** {D}, du oder die Eule? Oder **gleich viele**?“ | A3 | Zwei Mengen, die sich um 1 oder 2 unterscheiden oder gleich sind; Anordnung so, dass die Länge täuscht. |
| Vo | „In jedem Korb sind {D}. Die Eule zählt sie dir vor. **Wer wird mehr haben?**“ | A3 | Beide Mengen nur gezählt, nicht sichtbar. Danach aufdecken. |
| Pr | „Die Eule sagt: Wir haben gleich viele. **Stimmt das?**“ | JN | Zwei Mengen, gleich oder um eins verschieden. |
| An | „Jedes Kind will einen Becher. **Reichen die Becher?**“ | A3 (ja, zu wenige, zu viele) | Zwei verschiedene Arten von Dingen, die zueinander gehören. |

### Z9 Eins mehr, eins weniger ↻

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Ma | „Hier sind {n} {D}. **Mach, dass es einer mehr ist.**“ (später auch: einer weniger) | H | Menge und Vorrat. |
| Er | „{n} {D}. Die Eule legt **einen dazu**. **Wie viele sind es jetzt?**“ | A3 | Dazulegen sichtbar. Kind soll nicht neu zählen müssen; die Menge ist so angeordnet, dass Neuzählen mühsam wäre. |
| Vo | „Unter [verdeckt] sind {n} {D}. Die Eule schiebt **einen dazu**. **Wie viele sind es jetzt?**“ | A3 | Verdeckt; danach aufdecken und nachzählen. |
| Pr | „{n} und einer dazu. Die Eule sagt eine Zahl, manchmal die übernächste. **Stimmt das?**“ | JN | Wie Er. |
| An | „Du bist {n} Jahre alt. **Wie alt wirst du an deinem nächsten Geburtstag?**“ Oder: „Noch ein Kind kommt. Wie viele Teller brauchen wir jetzt?“ | A3 | Eine Lage, in der „eins mehr“ ohne Dazulegen gemeint ist. |

### Z10 Zahlenbahn

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Ma | „Du hast {n} gewürfelt. **Geh {n} Felder weiter.**“ Die Eule zählt beim Ziehen ab der aktuellen Zahl mit („fünf, sechs“). | H | Gerade Bahn von 1 bis 10, nummerierte Felder (Punkte oder Zahlen), Spielfiguren (E19). |
| Er | „**Wer ist weiter vorn**, du oder die Eule?“ | A2 | Zwei Figuren auf der Bahn. |
| Vo | „Die Eule steht auf {n} und würfelt {m}. **Wo wird sie landen?**“ | A3 (drei Felder) | Bahn sichtbar, Ziehen erst nach der Antwort. |
| Pr | „Die Eule ist von {n} {m} weiter gegangen. **Ist sie richtig gegangen?**“ | JN | Die Eule zieht sichtbar, manchmal eins zu weit. |
| An | „Du stehst auf dem {n}. Feld, die Eule auf dem {m}. **Wer muss noch weiter hüpfen bis zum Ende?**“ | A2 | Eine andere Bahn als beim Üben, etwa das Hüpfkästchen. Wer weiter vorn steht, hat den kürzeren Weg; das dreht die gewohnte Frage um. |

### Z11 Ordnungszahlen

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Ma | „**Stell den Igel an die dritte Stelle.**“ | H | Eine Reihe mit klarer Richtung (vorn ist sichtbar, etwa am Eingang). |
| Er | „**Wer ist der Erste** in der Reihe?“ (später: der Dritte, der Letzte) | A3 | Reihe mit klarem Anfang. |
| Pr | „Die Eule sagt: Die Maus ist die Zweite. **Stimmt das?**“ | JN | Wie Er. |
| An | „Bei der Rutsche warten Kinder. **Wer ist als Letzter dran?**“ | A3 | Eine andere Reihe als bei Ma und Er, mit anderer Richtung. |

### Z12 Gerecht verteilen

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Ma | „**Gib jedem gleich viele** {D}.“ | H | Zwei oder drei Empfänger, eine Menge, die aufgeht. |
| Er | „Hat **jeder gleich viele**?“ mit Auswahl, wer zu wenig hat | A3 | Fertig verteilte Mengen, eine ungleich. |
| Vo | „Die Eule verteilt {n} {D} an zwei. **Wie viele bekommt jeder?**“ | A3 | Verteilen erst nach der Antwort. |
| Pr | „Die Eule hat verteilt. Sie sagt: Jetzt ist es gerecht. **Stimmt das?**“ | JN | Verteilte Mengen, gleich oder ungleich. |
| An | „Zwei Kuscheltiere wollen **gleich viele** {D}. **Welchen Korb können sie gerecht teilen?**“ | A3 | Drei Körbe mit 3, 4 und 5 Dingen. Nur einer geht auf. |

### Z13 Strukturiert erfassen

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Er | „Schau genau! … **Wie viele Punkte waren es?**“ | A3 | Würfelbild oder Fingerbild 4 bis 6, eine Sekunde sichtbar. |
| Pr | „Die Eule sagt: Das sind fünf Punkte. **Stimmt das?**“ | JN | Würfelbild kurz sichtbar. |

### Z14 Zerlegen ↻

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Ma | „Hier sind {n} {D}. **Leg sie auf beide Teller, anders als die Eule.**“ | H | Zwei Plätze; die Zerlegung der Eule bleibt sichtbar. |
| Er | „{n} {D} auf zwei Tellern. **Wo sind es zusammen {n}?**“ | A3 | Drei Paare von Tellern, eins passt. |
| Vo | „Die Eule legt {m} auf diesen Teller. **Wie viele kommen auf den anderen,** damit es zusammen {n} sind?“ | A3 | Ganzes bekannt, ein Teil sichtbar, der andere entsteht erst nach der Antwort. |
| Pr | „Die Eule sagt: 3 und 3 sind zusammen 5. **Stimmt das?**“ | JN | Beide Teile sichtbar. |
| An | „Fünf Enten. **Wie können sie sich auf zwei Teiche verteilen?** Zeig noch eine andere Art.“ | H | Andere Dinge als bei Ma. Jede neue Zerlegung zählt. |

### Z15 Fehlender Teil ↻

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Er | „Es sind {n} {D}. **Wie viele fehlen hier noch?**“ | A3 | Ganzes vorher gezählt, ein Teil sichtbar, die Lücke sichtbar (leere Plätze). |
| Vo | „Es sind {n} {D}. Du siehst {m}. **Wie viele sind unter** [verdeckt]?“ | A3 | Ganzes bekannt, Rest verdeckt. Danach aufdecken. |
| Pr | „Die Eule sagt: Darunter sind zwei. **Stimmt das?**“ | JN | Wie Vo. |
| An | „Fünf Teller, drei Kinder sitzen schon. **Wie viele kommen noch?**“ | A3 | Andere Dinge und andere Frage als „unter der Serviette“. |

### Z16 Dazutun ↻

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Ma | „Hier sind {m}. **Leg so viele dazu, dass es {n} sind.**“ | H | Menge und Vorrat. |
| Er | „Hier sind {m}. Die Eule legt {k} dazu. **Wie viele sind es jetzt?**“ | A3 | Alles sichtbar. |
| Vo | „Unter [verdeckt] sind {m}. Die Eule schiebt {k} dazu. **Wie viele sind es jetzt?**“ | A3 | Verdeckt, danach aufdecken. |
| Pr | „{m} und {k}. Die Eule sagt: zusammen {n}. **Stimmt das?**“ | JN | Beide Mengen sichtbar oder nur gesagt. |
| An | „Zwei Kinder sitzen auf der Bank, drei kommen dazu. **Wie viele sitzen jetzt da?**“ | A3 | Andere Situation, Dazukommen statt Dazulegen. |

### Z17 Wegnehmen ↻

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Ma | „Hier sind {n} {D}. Die Eule hat kleinen Hunger. **Nimm so viele weg, dass {m} übrig bleiben.**“ | H | Menge, wegnehmen durch Tippen. |
| Er | „{n} {D}. Die Eule isst {k}. **Wie viele sind übrig?**“ | A3 | Wegnehmen sichtbar. |
| Vo | „Unter [verdeckt] sind {n}. Die Eule holt {k} heraus. **Wie viele sind noch darunter?**“ | A3 | Verdeckt, danach aufdecken. |
| Pr | „{n} und {k} weg. Die Eule sagt: {m} übrig. **Stimmt das?**“ | JN | Wie Er. |
| An | „Fünf Vögel sitzen auf dem Zaun, zwei fliegen weg. **Wie viele sitzen noch da?**“ | A3 | Andere Situation, Weggehen statt Wegnehmen. |

### Z18 Weiterzählen

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Ma | „In der Dose sind {m}. **Leg die anderen dazu und zähl weiter.**“ Kind tippt jedes neue Ding, die Eule zählt ab {m}+1 mit. | H | Erster Teil verdeckt mit sichtbarer Zahl daran, zweiter Teil sichtbar. |
| Vo | „In der Dose sind {m}. Hier sind {k}. **Wie viele sind es zusammen?**“ | A3 | Wie Ma, ohne Handlung. Erster Teil bleibt verdeckt, sodass Alles-Zählen nicht geht. |
| An | „Du stehst auf Feld {m} und würfelst {k}. **Wo kommst du hin?**“ | A3 | Zahlenbahn wie Z10, aber die Felder vor der Figur sind verdeckt. |

### Z19 Unterschied ↻

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Ma | „Du hast {n}, die Eule {m}. **Gib der Eule so viele, dass ihr gleich viele habt.**“ (Eule hat weniger, aus einem Vorrat) | H | Zwei Mengen in Reihen, gut vergleichbar, und ein Vorrat. |
| Er | „**Wie viele mehr** hast du als die Eule?“ | A3 | Zwei Reihen nebeneinander, Überstand sichtbar. |
| Vo | „Du hast {n} in deiner Dose, die Eule {m} in ihrer. **Wie viele mehr hast du?**“ | A3 | Beide verdeckt, Zahlen nur gesagt. Danach aufdecken und nebeneinander legen. |
| Pr | „Die Eule sagt: Du hast drei mehr. **Stimmt das?**“ | JN | Zwei Reihen. |
| An | „Sechs Kinder, vier Stühle. **Wie viele Stühle fehlen?**“ | A3 | Zwei Arten von Dingen, die zueinander gehören. |

### Z20 Ziffern (Erweiterung)

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Ma | „**Leg so viele** {D} **hin, wie auf dem Schild steht.**“ | H | Schild mit Ziffer, die Eule sagt die Zahl *nicht*. |
| Er | „**Auf welchem Schild steht, wie viele** {D} das sind?“ | A3 | Menge sichtbar, drei Schilder. |
| Pr | „Die Eule hat eine 6 an den Korb gehängt. **Stimmt das?**“ | JN | Menge und Schild. |
| An | „Der Bus mit der **Nummer 4** kommt. **Welcher ist es?**“ | A3 | Ziffern ohne Mengenbezug in einer anderen Lage. |

### Z21 Zählen bis 20 (Erweiterung)

Wie Z3 und Z4, mit 11 bis 20 Dingen. Besonders zu prüfen sind die Übergänge „neunzehn, zwanzig“ und die vertauschten Zahlwörter („dreizehn“ statt „dreißig“).

---

## 3. Muster

### M1 Sortieren

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Ma | „**Die roten** {D} **hierhin, die blauen dorthin.**“ | H | Gemischte Dinge, zwei Schalen mit Vorbild-Ding. |
| Er | „**Welches gehört nicht dazu?**“ | A3 | Eine Gruppe mit einem Ding, das in einem Merkmal abweicht. |
| Pr | „Die Eule hat sortiert. **Ist alles richtig?**“ | JN | Zwei Gruppen, manchmal mit einem falschen Ding. |
| An | „**Räum die Sachen auf**: Was gehört zusammen?“ | H | Andere Dinge und ein anderes Merkmal (Art statt Farbe). |

### M2 Muster nachlegen

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Ma | „**Mach deine Kette genauso wie die Eule.**“ | H | Vorbild sichtbar, Kind legt darunter. |
| Pr | „Die Eule hat nachgemacht. **Ist es genauso?**“ | JN | Vorbild und Nachbau, manchmal mit einem Unterschied. |

### M3 AB-Muster fortsetzen

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Ma | „**Mach die Kette weiter.**“ | H | Mindestens zwei volle Wiederholungen sichtbar. |
| Er | „**Was kommt als Nächstes?**“ | A3 | Wie Ma. |
| Vo | „Die Eule macht die Kette ganz lang. **Was kommt an diese Stelle?**“ (drei Plätze weiter) | A3 | Ein leuchtender Platz weiter hinten, Lücken dazwischen. |
| Pr | „Die Eule sagt, jetzt kommt rot. **Stimmt das?**“ | JN | Wie Er. |

### M4 Lücke und Fehler finden

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Ma | „Hier **fehlt** eine Perle. **Leg sie hinein.**“ | H | Lücke in einem Muster, Vorrat mit mehreren Sorten. |
| Er | „**Wo hat die Eule sich vertan?**“ | H (antippen) | Muster mit einem Fehler. |
| Pr | „Die Eule sagt: Meine Kette ist richtig. **Stimmt das?**“ | JN | Muster mit oder ohne Fehler. |
| An | „Hör gut zu: klatsch, stampf, klatsch, stampf, stampf. **Wo war der Fehler?**“ | H (antippen) | Anderes Material, hier ein Klangmuster mit Bild je Laut. |

### M5 Längere Muster (ABB, AAB, ABC)

Wie M3 und M4, mit längerem Kern. Ma, Er, Vo, Pr.

### M6 Muster übertragen

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Ma | „**Mach das gleiche Muster mit den Blättern.**“ | H | Vorbild in einem Material, Vorrat in einem anderen mit zwei oder drei Sorten. |
| Pr | „Die Eule sagt: Das ist das gleiche Muster. **Stimmt das?**“ | JN | Zwei Muster in verschiedenen Materialien. |
| An | „**Welche Kette hat das gleiche Muster?**“ | A3 | Vorbild und drei Ketten aus anderen Dingen. |

### M7 Musterkern erkennen

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Ma | „**Tipp das Stück an, das immer wieder kommt.**“ | H | Lange Kette, Kind markiert eine Wiederholung. |
| Er | „**Welches Stück kommt immer wieder?**“ | A3 | Drei Ausschnitte zur Wahl. |
| Pr | „Die Eule sagt: Dieses Stück kommt immer wieder. **Stimmt das?**“ | JN | Markierter Ausschnitt, passend oder nicht. |
| An | „Die Eule baut ein Muster aus diesem Stück. **Welche Kette ist es?**“ | A3 | Kern gegeben, drei lange Ketten. |

---

## 4. Raum und Form

### R1 Lage I (auf, unter, in, neben) und R2 Lage II (vor, hinter, zwischen)

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Ma | „**Setz** {F} **unter** den Tisch.“ | H | Ein Ding mit klaren Seiten und eine bewegliche Figur. |
| Er | „**Wo ist** {F}? Auf, unter oder neben dem Tisch?“, Antwort durch Bilder | A3 | Figur an einer Stelle, drei Bildkarten. |
| Pr | „Die Eule sagt: Die Katze ist **hinter** dem Baum. **Stimmt das?**“ | JN | Figur an einer Stelle. |
| An | „**Such** {F}. Sie ist **zwischen** zwei Bäumen.“ | H (antippen) | Andere Szene, mehrere mögliche Orte. |

### R3 Links und rechts (Erweiterung)

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Ma | „Leg den Löffel **rechts** neben den Teller.“ | H | Die Szene ist aus Sicht des Kindes gezeichnet. |
| Er | „Ist die Tasse **links oder rechts** vom Teller?“ | A2 | Zwei Seiten. |
| Pr | „Die Eule sagt: Der Ball ist links. **Stimmt das?**“ | JN | Ding auf einer Seite. |
| An | „Wir gehen spazieren. **Biegt hier rechts ab.**“ | H | Weg mit Abzweig, Blick in Laufrichtung. |

### R4 Formen erkennen

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Er | „**Tipp alle Dreiecke an.**“ | H (antippen) | Gemischte Formen, auch schmale, gedrehte und große. |
| Pr | „Die Eule sagt: Das ist ein Quadrat. **Stimmt das?**“ | JN | Eine Form, bei Nein oft ein Rechteck oder gedrehtes Quadrat. |
| An | „**Welches Fenster ist ein Kreis?**“ | A3 | Formen in Alltagsdingen statt als Plättchen. |

### R5 Formen zusammensetzen

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Ma | „**Füll das Dach mit den Steinen.**“ | H | Umriss und passende Steine. Steine rasten ein. |
| Vo | „**Welche zwei Steine** ergeben zusammen dieses Quadrat?“ | A3 | Umriss und drei Paare. |
| Pr | „Die Eule sagt: Mit diesen zwei Dreiecken wird es ein Quadrat. **Stimmt das?**“ | JN | Zwei Formen und ein Umriss. |
| An | „**Bau ein Haus** aus diesen Steinen.“ (Vorbild nur als Umriss) | H | Andere Figur, Umriss ohne innere Linien. |

### R6 Gleich, nur gedreht

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Ma | „**Dreh das Teil, bis es passt.**“ | H | Puzzleteil, das durch Antippen eine Vierteldrehung macht. |
| Er | „**Welches Teil passt** in die Lücke?“ | A3 | Lücke und drei gedrehte Teile, eins passt. |
| Vo | „Die Eule dreht das Bild einmal. **Wie sieht es dann aus?**“ | A3 | Drehung erst nach der Antwort. |
| Pr | „Die Eule sagt: Das sind zwei gleiche Teile, nur gedreht. **Stimmt das?**“ | JN | Zwei Teile, gleich oder gespiegelt. |

---

## 5. Größen und Messen

### G1 Länge direkt vergleichen

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Ma | „**Leg die Stöcke so, dass man sieht, welcher länger ist.**“ | H | Zwei Dinge, schräg oder versetzt liegend. Fertig, wenn beide an einer Seite bündig liegen. |
| Er | „**Welcher Stock ist länger?**“ | A2 | Zwei bündig liegende Dinge. |
| Vo | „**Welcher Stock reicht über den Bach?**“ | A2 | Zwei Dinge versetzt und ein Abstand; Ausprobieren erst nach der Antwort. |
| Pr | „Die Eule sagt: Der rote ist länger. **Stimmt das?**“ | JN | Zwei Dinge, manchmal nicht bündig, sodass der Schein trügt. |
| An | „**Wer ist größer**, der Igel oder der Hase?“ | A2 | Andere Dinge, Höhe statt Länge. |

### G2 Nach Länge ordnen

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Ma | „**Leg die Stöcke vom kürzesten zum längsten.**“ | H | Drei bis fünf Dinge, Plätze in einer Reihe. |
| Er | „**Welcher ist der längste?**“ | A3 | Drei Dinge ungeordnet. |
| Pr | „Die Eule hat geordnet. **Ist es richtig?**“ | JN | Reihe, manchmal mit zwei vertauschten. |
| An | „**Stell die Kuscheltiere der Größe nach auf.**“ | H | Andere Dinge, Höhe statt Länge. |

### G3 Gewicht vergleichen

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Er | „**Wer ist schwerer?**“ (Wippe ist schon geneigt) | A2 | Wippe oder Waage mit Ausschlag. |
| Vo | „Gleich setzen sich der Igel und die Maus auf die Wippe. **Welche Seite geht runter?**“ | A2 | Wippe waagerecht, Neigen erst nach der Antwort. |
| Pr | „Die Eule sagt: Der Ball ist schwerer als der Stein. **Stimmt das?**“ | JN | Wippe mit Ausschlag oder bekannte Dinge. |
| An | „**Was ist schwerer zu tragen**, die Feder oder das Buch?“ | A2 | Keine Waage, Alltagswissen. |

### G4 Inhalt vergleichen

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Er | „**In welchem Becher ist mehr Saft?**“ | A2 | Gleiche Becher, verschieden voll. Später verschiedene Becher. |
| Vo | „Die Eule schüttet den Saft in den breiten Becher. **Wie hoch wird er stehen?**“ | A3 | Umschütten erst nach der Antwort. |
| Pr | „Die Eule sagt: Im hohen Glas ist mehr, weil es höher steht. **Stimmt das?**“ | JN | Gleiche Menge in hohem und breitem Gefäß. |
| An | „**Mit welchem Eimer** füllen wir den Sandkasten schneller?“ | A2 | Andere Gefäße und ein Zweck. |

### G5 Mit Einheiten messen

| Perspektive | Die Eule sagt | Antwort | Die Szene braucht |
|---|---|---|---|
| Ma | „**Leg Klötze an die Bank, von einem Ende bis zum anderen.**“ | H | Ding und gleiche Klötze. Klötze rasten ohne Lücke ein. |
| Er | „**Wie viele Klötze lang** ist die Bank?“ | A3 | Klötze liegen schon an. |
| Vo | „Die Bank ist {n} Klötze lang. Der Tisch ist länger. **Braucht er mehr, weniger oder gleich viele Klötze?**“ Später mit größeren Klötzen: „Braucht man davon mehr oder weniger?“ | A3 | Zweites, längeres Ding oder größere Klötze; Anlegen erst nach der Antwort. |
| Pr | „Die Eule hat gemessen: fünf Klötze. **Stimmt das?**“ | JN | Klötze mit Lücke oder Überlappung gelegt. |
| An | „**Wie viele Schritte** ist der Weg lang?“ | A3 | Andere Einheit (Fußspuren) und ein Weg. |

---

## 6. Zahlen zu den Fragen

- 149 Fragen für 39 Fähigkeiten, also im Mittel knapp vier Perspektiven pro Fähigkeit. 139 Zeilen stehen ausgeschrieben in den Tabellen. Die vier Zeilen zur Lage gelten für R1 und R2 und zählen deshalb doppelt, und 6 Fragen entstehen aus M5 und Z21, die wie M3, M4 und Z3, Z4 laufen.
- Antwortformen in den Tabellen: knapp die Hälfte Auswahl (A3 oder A2), gut ein Viertel Handlung, ein Viertel Ja/Nein (nur Prüfen).
- Jede Fähigkeit hat Vorhersagen oder Anwenden, außer den vier Abläufen Z3, Z4, Z21 und M2 und den zwei Blick-Fähigkeiten Z2 und Z13 (siehe Fähigkeitenliste).

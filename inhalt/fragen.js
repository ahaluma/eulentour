// Fragen pro Fähigkeit und Perspektive. Beschreibung: docs/lernmodell.md
// antwort: H Handlung, A3 Auswahl aus drei, A2 Auswahl aus zwei, JN Ja/Nein.
// satz ist die Vorlage mit Platzhaltern; der Ort füllt sie.
export default [
  {
    "faehigkeit": "Z1",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„Mach, dass du mehr {D} hast als die Eule.“",
    "szene": "Ein Vorrat, aus dem das Kind nimmt."
  },
  {
    "faehigkeit": "Z1",
    "perspektive": "Er",
    "antwort": "A2",
    "satz": "„Wo sind mehr {D}?“",
    "szene": "Zwei Mengen, deutlich verschieden (mindestens doppelt so viele)."
  },
  {
    "faehigkeit": "Z1",
    "perspektive": "Vo",
    "antwort": "A2",
    "satz": "„Die Eule schüttet beide Körbe aus. Wo werden mehr {D} sein?“",
    "szene": "Zwei verdeckte Mengen, Größe am Gefäß oder kurz vorher sichtbar."
  },
  {
    "faehigkeit": "Z1",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule sagt: Hier sind mehr. Stimmt das?“",
    "szene": "Die Eule zeigt auf eine Seite."
  },
  {
    "faehigkeit": "Z2",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Schau genau! … Wo sind genauso viele?“",
    "szene": "Menge blitzt eine Sekunde auf, dann verdeckt. Drei Bilder mit 1, 2, 3."
  },
  {
    "faehigkeit": "Z2",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule hat ganz kurz geschaut. Sie sagt: zwei. Stimmt das?“",
    "szene": "Menge blitzt auf, danach die Behauptung."
  },
  {
    "faehigkeit": "Z3",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„Wir zählen zusammen. Tipp bei jeder Zahl ein {D} an.“ Die Eule zählt im eigenen Takt, das Kind tippt mit.",
    "szene": "Dinge in einer Reihe. Geprüft wird, ob das Kind im Takt der Zahlwörter bleibt, also die Reihe als feste Folge mitgeht."
  },
  {
    "faehigkeit": "Z3",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Hör gut zu: eins, zwei, vier. Hat die Eule richtig gezählt?“",
    "szene": "Nur die gesprochene Reihe, ein Ding pro Zahlwort leuchtet mit."
  },
  {
    "faehigkeit": "Z4",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„Tipp jedes {D} einmal an. Ich zähle mit.“",
    "szene": "Dinge ungeordnet verteilt. Jedes angetippte Ding bekommt eine Markierung. Fertig, wenn alle markiert sind; zweimal tippen zählt als Fehler."
  },
  {
    "faehigkeit": "Z4",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule zählt. Hat sie jedes einmal gezählt?“",
    "szene": "Die Eule tippt sichtbar, lässt manchmal eins aus oder tippt eins doppelt."
  },
  {
    "faehigkeit": "Z5",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„Gib {F} {n} {D}.“",
    "szene": "Ein Vorrat mit mehr als {n} Dingen, ein Zielplatz. Fertig, wenn das Kind auf ein festes Fertig-Zeichen tippt (20)."
  },
  {
    "faehigkeit": "Z5",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule hat {F} {n} {D} gegeben. Stimmt das?“",
    "szene": "Am Zielplatz liegen {n} oder {n}±1."
  },
  {
    "faehigkeit": "Z5",
    "perspektive": "An",
    "antwort": "H",
    "satz": "„{n} Kinder kommen gleich. Leg für jedes einen {D} hin.“",
    "szene": "Eine andere Situation als bei Ma; die Anzahl wird nur gesagt, nicht gezeigt."
  },
  {
    "faehigkeit": "Z6",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Wie viele {D} sind auf {Ort}?“",
    "szene": "Dinge sichtbar, ungeordnet."
  },
  {
    "faehigkeit": "Z6",
    "perspektive": "Vo",
    "antwort": "A3",
    "satz": "„Zähl die {D}. … Jetzt deckt die Eule sie zu. Wie viele sind darunter?“",
    "szene": "Erst sichtbar, dann [verdeckt]. Prüft, ob die letzte Zahl als Anzahl behalten wird."
  },
  {
    "faehigkeit": "Z6",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule hat gezählt: {n}. Stimmt das?“",
    "szene": "Die Eule zählt sichtbar, manchmal verzählt."
  },
  {
    "faehigkeit": "Z6",
    "perspektive": "An",
    "antwort": "A3",
    "satz": "„Hier sind die {D}. Welche Karte passt zu den {D}?“",
    "szene": "Menge in anderer Anordnung als die Bilder, etwa in einer Reihe statt im Haufen."
  },
  {
    "faehigkeit": "Z7",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Die Eule schiebt die {D} auseinander. Sind es jetzt mehr, weniger oder gleich viele?“",
    "szene": "Anzahl vorher gezählt, dann sichtbar auseinander oder zusammen geschoben."
  },
  {
    "faehigkeit": "Z7",
    "perspektive": "Vo",
    "antwort": "A3",
    "satz": "„Die Eule wird die {D} ganz eng zusammenschieben. Wie viele werden es dann sein?“",
    "szene": "Anzahl bekannt, Schieben kommt erst nach der Antwort."
  },
  {
    "faehigkeit": "Z7",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule sagt: Jetzt sind es mehr, weil die Reihe länger ist. Stimmt das?“",
    "szene": "Zwei gleich große Mengen, eine lang gezogen."
  },
  {
    "faehigkeit": "Z8",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„Mach, dass ihr gleich viele {D} habt.“",
    "szene": "Zwei Plätze mit knapp verschiedenen Mengen und ein Vorrat."
  },
  {
    "faehigkeit": "Z8",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Wer hat mehr {D}, du oder die Eule? Oder gleich viele?“",
    "szene": "Zwei Mengen, die sich um 1 oder 2 unterscheiden oder gleich sind; Anordnung so, dass die Länge täuscht."
  },
  {
    "faehigkeit": "Z8",
    "perspektive": "Vo",
    "antwort": "A3",
    "satz": "„In jedem Korb sind {D}. Die Eule zählt sie dir vor. Wer wird mehr haben?“",
    "szene": "Beide Mengen nur gezählt, nicht sichtbar. Danach aufdecken.",
    "probe": false
  },
  {
    "faehigkeit": "Z8",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule sagt: Wir haben gleich viele. Stimmt das?“",
    "szene": "Zwei Mengen, gleich oder um eins verschieden."
  },
  {
    "faehigkeit": "Z8",
    "perspektive": "An",
    "antwort": "A3",
    "satz": "„Jedes Kind will einen Becher. Reichen die Becher?“",
    "szene": "Zwei verschiedene Arten von Dingen, die zueinander gehören."
  },
  {
    "faehigkeit": "Z9",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„Hier sind {n} {D}. Mach, dass es einer mehr ist.“ (später auch: einer weniger)",
    "szene": "Menge und Vorrat."
  },
  {
    "faehigkeit": "Z9",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„{n} {D}. Die Eule legt einen dazu. Wie viele sind es jetzt?“",
    "szene": "Dazulegen sichtbar. Kind soll nicht neu zählen müssen; die Menge ist so angeordnet, dass Neuzählen mühsam wäre."
  },
  {
    "faehigkeit": "Z9",
    "perspektive": "Vo",
    "antwort": "A3",
    "satz": "„Unter [verdeckt] sind {n} {D}. Die Eule schiebt einen dazu. Wie viele sind es jetzt?“",
    "szene": "Verdeckt; danach aufdecken und nachzählen."
  },
  {
    "faehigkeit": "Z9",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„{n} und einer dazu. Die Eule sagt eine Zahl, manchmal die übernächste. Stimmt das?“",
    "szene": "Wie Er."
  },
  {
    "faehigkeit": "Z9",
    "perspektive": "An",
    "antwort": "A3",
    "satz": "„Du bist {n} Jahre alt. Wie alt wirst du an deinem nächsten Geburtstag?“ Oder: „Noch ein Kind kommt. Wie viele Teller brauchen wir jetzt?“",
    "szene": "Eine Lage, in der „eins mehr“ ohne Dazulegen gemeint ist."
  },
  {
    "faehigkeit": "Z10",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„Du hast {n} gewürfelt. Geh {n} Felder weiter.“ Die Eule zählt beim Ziehen ab der aktuellen Zahl mit („fünf, sechs“).",
    "szene": "Gerade Bahn von 1 bis 10, nummerierte Felder (Punkte oder Zahlen), Spielfiguren (E19)."
  },
  {
    "faehigkeit": "Z10",
    "perspektive": "Er",
    "antwort": "A2",
    "satz": "„Wer ist weiter vorn, du oder die Eule?“",
    "szene": "Zwei Figuren auf der Bahn."
  },
  {
    "faehigkeit": "Z10",
    "perspektive": "Vo",
    "antwort": "A3",
    "satz": "„Die Eule steht auf {n} und würfelt {m}. Wo wird sie landen?“",
    "szene": "Bahn sichtbar, Ziehen erst nach der Antwort."
  },
  {
    "faehigkeit": "Z10",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule ist von {n} {m} weiter gegangen. Ist sie richtig gegangen?“",
    "szene": "Die Eule zieht sichtbar, manchmal eins zu weit."
  },
  {
    "faehigkeit": "Z10",
    "perspektive": "An",
    "antwort": "A2",
    "satz": "„Du stehst auf dem {n}. Feld, die Eule auf dem {m}. Wer muss noch weiter hüpfen bis zum Ende?“",
    "szene": "Eine andere Bahn als beim Üben, etwa das Hüpfkästchen. Wer weiter vorn steht, hat den kürzeren Weg; das dreht die gewohnte Frage um."
  },
  {
    "faehigkeit": "Z11",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„Stell den Igel an die dritte Stelle.“",
    "szene": "Eine Reihe mit klarer Richtung (vorn ist sichtbar, etwa am Eingang)."
  },
  {
    "faehigkeit": "Z11",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Wer ist der Erste in der Reihe?“ (später: der Dritte, der Letzte)",
    "szene": "Reihe mit klarem Anfang."
  },
  {
    "faehigkeit": "Z11",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule sagt: Die Maus ist die Zweite. Stimmt das?“",
    "szene": "Wie Er."
  },
  {
    "faehigkeit": "Z11",
    "perspektive": "An",
    "antwort": "A3",
    "satz": "„Bei der Rutsche warten Kinder. Wer ist als Letzter dran?“",
    "szene": "Eine andere Reihe als bei Ma und Er, mit anderer Richtung."
  },
  {
    "faehigkeit": "Z12",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„Gib jedem gleich viele {D}.“",
    "szene": "Zwei oder drei Empfänger, eine Menge, die aufgeht."
  },
  {
    "faehigkeit": "Z12",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Hat jeder gleich viele?“ mit Auswahl, wer zu wenig hat",
    "szene": "Fertig verteilte Mengen, eine ungleich."
  },
  {
    "faehigkeit": "Z12",
    "perspektive": "Vo",
    "antwort": "A3",
    "satz": "„Die Eule verteilt {n} {D} an zwei. Wie viele bekommt jeder?“",
    "szene": "Verteilen erst nach der Antwort."
  },
  {
    "faehigkeit": "Z12",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule hat verteilt. Sie sagt: Jetzt ist es gerecht. Stimmt das?“",
    "szene": "Verteilte Mengen, gleich oder ungleich."
  },
  {
    "faehigkeit": "Z12",
    "perspektive": "An",
    "antwort": "A3",
    "satz": "„Zwei Kuscheltiere wollen gleich viele {D}. Welchen Korb können sie gerecht teilen?“",
    "szene": "Drei Körbe mit 3, 4 und 5 Dingen. Nur einer geht auf.",
    "probe": false
  },
  {
    "faehigkeit": "Z13",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Schau genau! … Wie viele Punkte waren es?“",
    "szene": "Würfelbild oder Fingerbild 4 bis 6, eine Sekunde sichtbar."
  },
  {
    "faehigkeit": "Z13",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule sagt: Das sind fünf Punkte. Stimmt das?“",
    "szene": "Würfelbild kurz sichtbar."
  },
  {
    "faehigkeit": "Z14",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„Hier sind {n} {D}. Leg sie auf beide Teller, anders als die Eule.“",
    "szene": "Zwei Plätze; die Zerlegung der Eule bleibt sichtbar."
  },
  {
    "faehigkeit": "Z14",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„{n} {D} auf zwei Tellern. Wo sind es zusammen {n}?“",
    "szene": "Drei Paare von Tellern, eins passt."
  },
  {
    "faehigkeit": "Z14",
    "perspektive": "Vo",
    "antwort": "A3",
    "satz": "„Die Eule legt {m} auf diesen Teller. Wie viele kommen auf den anderen, damit es zusammen {n} sind?“",
    "szene": "Ganzes bekannt, ein Teil sichtbar, der andere entsteht erst nach der Antwort."
  },
  {
    "faehigkeit": "Z14",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule sagt: 3 und 3 sind zusammen 5. Stimmt das?“",
    "szene": "Beide Teile sichtbar."
  },
  {
    "faehigkeit": "Z14",
    "perspektive": "An",
    "antwort": "H",
    "satz": "„Fünf Enten. Wie können sie sich auf zwei Teiche verteilen? Zeig noch eine andere Art.“",
    "szene": "Andere Dinge als bei Ma. Jede neue Zerlegung zählt."
  },
  {
    "faehigkeit": "Z15",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Es sind {n} {D}. Wie viele fehlen hier noch?“",
    "szene": "Ganzes vorher gezählt, ein Teil sichtbar, die Lücke sichtbar (leere Plätze)."
  },
  {
    "faehigkeit": "Z15",
    "perspektive": "Vo",
    "antwort": "A3",
    "satz": "„Es sind {n} {D}. Du siehst {m}. Wie viele sind unter [verdeckt]?“",
    "szene": "Ganzes bekannt, Rest verdeckt. Danach aufdecken."
  },
  {
    "faehigkeit": "Z15",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule sagt: Darunter sind zwei. Stimmt das?“",
    "szene": "Wie Vo."
  },
  {
    "faehigkeit": "Z15",
    "perspektive": "An",
    "antwort": "A3",
    "satz": "„Fünf Teller, drei Kinder sitzen schon. Wie viele kommen noch?“",
    "szene": "Andere Dinge und andere Frage als „unter der Serviette“."
  },
  {
    "faehigkeit": "Z16",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„Hier sind {m}. Leg so viele dazu, dass es {n} sind.“",
    "szene": "Menge und Vorrat."
  },
  {
    "faehigkeit": "Z16",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Hier sind {m}. Die Eule legt {k} dazu. Wie viele sind es jetzt?“",
    "szene": "Alles sichtbar."
  },
  {
    "faehigkeit": "Z16",
    "perspektive": "Vo",
    "antwort": "A3",
    "satz": "„Unter [verdeckt] sind {m}. Die Eule schiebt {k} dazu. Wie viele sind es jetzt?“",
    "szene": "Verdeckt, danach aufdecken."
  },
  {
    "faehigkeit": "Z16",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„{m} und {k}. Die Eule sagt: zusammen {n}. Stimmt das?“",
    "szene": "Beide Mengen sichtbar oder nur gesagt."
  },
  {
    "faehigkeit": "Z16",
    "perspektive": "An",
    "antwort": "A3",
    "satz": "„Zwei Kinder sitzen auf der Bank, drei kommen dazu. Wie viele sitzen jetzt da?“",
    "szene": "Andere Situation, Dazukommen statt Dazulegen."
  },
  {
    "faehigkeit": "Z17",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„Hier sind {n} {D}. Die Eule hat kleinen Hunger. Nimm so viele weg, dass {m} übrig bleiben.“",
    "szene": "Menge, wegnehmen durch Tippen."
  },
  {
    "faehigkeit": "Z17",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„{n} {D}. Die Eule isst {k}. Wie viele sind übrig?“",
    "szene": "Wegnehmen sichtbar."
  },
  {
    "faehigkeit": "Z17",
    "perspektive": "Vo",
    "antwort": "A3",
    "satz": "„Unter [verdeckt] sind {n}. Die Eule holt {k} heraus. Wie viele sind noch darunter?“",
    "szene": "Verdeckt, danach aufdecken."
  },
  {
    "faehigkeit": "Z17",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„{n} und {k} weg. Die Eule sagt: {m} übrig. Stimmt das?“",
    "szene": "Wie Er."
  },
  {
    "faehigkeit": "Z17",
    "perspektive": "An",
    "antwort": "A3",
    "satz": "„Fünf Vögel sitzen auf dem Zaun, zwei fliegen weg. Wie viele sitzen noch da?“",
    "szene": "Andere Situation, Weggehen statt Wegnehmen."
  },
  {
    "faehigkeit": "Z18",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„In der Dose sind {m}. Leg die anderen dazu und zähl weiter.“ Kind tippt jedes neue Ding, die Eule zählt ab {m}+1 mit.",
    "szene": "Erster Teil verdeckt mit sichtbarer Zahl daran, zweiter Teil sichtbar."
  },
  {
    "faehigkeit": "Z18",
    "perspektive": "Vo",
    "antwort": "A3",
    "satz": "„In der Dose sind {m}. Hier sind {k}. Wie viele sind es zusammen?“",
    "szene": "Wie Ma, ohne Handlung. Erster Teil bleibt verdeckt, sodass Alles-Zählen nicht geht."
  },
  {
    "faehigkeit": "Z18",
    "perspektive": "An",
    "antwort": "A3",
    "satz": "„Du stehst auf Feld {m} und würfelst {k}. Wo kommst du hin?“",
    "szene": "Zahlenbahn wie Z10, aber die Felder vor der Figur sind verdeckt."
  },
  {
    "faehigkeit": "Z19",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„Du hast {n}, die Eule {m}. Gib der Eule so viele, dass ihr gleich viele habt.“ (Eule hat weniger, aus einem Vorrat)",
    "szene": "Zwei Mengen in Reihen, gut vergleichbar, und ein Vorrat."
  },
  {
    "faehigkeit": "Z19",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Wie viele mehr hast du als die Eule?“",
    "szene": "Zwei Reihen nebeneinander, Überstand sichtbar."
  },
  {
    "faehigkeit": "Z19",
    "perspektive": "Vo",
    "antwort": "A3",
    "satz": "„Du hast {n} in deiner Dose, die Eule {m} in ihrer. Wie viele mehr hast du?“",
    "szene": "Beide verdeckt, Zahlen nur gesagt. Danach aufdecken und nebeneinander legen."
  },
  {
    "faehigkeit": "Z19",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule sagt: Du hast drei mehr. Stimmt das?“",
    "szene": "Zwei Reihen."
  },
  {
    "faehigkeit": "Z19",
    "perspektive": "An",
    "antwort": "A3",
    "satz": "„Sechs Kinder, vier Stühle. Wie viele Stühle fehlen?“",
    "szene": "Zwei Arten von Dingen, die zueinander gehören."
  },
  {
    "faehigkeit": "Z20",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„Leg so viele {D} hin, wie auf dem Schild steht.“",
    "szene": "Schild mit Ziffer, die Eule sagt die Zahl *nicht*."
  },
  {
    "faehigkeit": "Z20",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Auf welchem Schild steht, wie viele {D} das sind?“",
    "szene": "Menge sichtbar, drei Schilder."
  },
  {
    "faehigkeit": "Z20",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule hat eine 6 an den Korb gehängt. Stimmt das?“",
    "szene": "Menge und Schild."
  },
  {
    "faehigkeit": "Z20",
    "perspektive": "An",
    "antwort": "A3",
    "satz": "„Der Bus mit der Nummer 4 kommt. Welcher ist es?“",
    "szene": "Ziffern ohne Mengenbezug in einer anderen Lage."
  },
  {
    "faehigkeit": "Z21",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„Tipp jedes {D} einmal an. Ich zähle mit.“",
    "szene": "Dinge ungeordnet verteilt. Jedes angetippte Ding bekommt eine Markierung. Fertig, wenn alle markiert sind; zweimal tippen zählt als Fehler."
  },
  {
    "faehigkeit": "Z21",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule zählt. Hat sie jedes einmal gezählt?“",
    "szene": "Die Eule tippt sichtbar, lässt manchmal eins aus oder tippt eins doppelt."
  },
  {
    "faehigkeit": "M1",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„Die roten {D} hierhin, die blauen dorthin.“",
    "szene": "Gemischte Dinge, zwei Schalen mit Vorbild-Ding."
  },
  {
    "faehigkeit": "M1",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Welches gehört nicht dazu?“",
    "szene": "Eine Gruppe mit einem Ding, das in einem Merkmal abweicht."
  },
  {
    "faehigkeit": "M1",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule hat sortiert. Ist alles richtig?“",
    "szene": "Zwei Gruppen, manchmal mit einem falschen Ding."
  },
  {
    "faehigkeit": "M1",
    "perspektive": "An",
    "antwort": "H",
    "satz": "„Räum die Sachen auf: Was gehört zusammen?“",
    "szene": "Andere Dinge und ein anderes Merkmal (Art statt Farbe)."
  },
  {
    "faehigkeit": "M2",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„Mach deine Kette genauso wie die Eule.“",
    "szene": "Vorbild sichtbar, Kind legt darunter."
  },
  {
    "faehigkeit": "M2",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule hat nachgemacht. Ist es genauso?“",
    "szene": "Vorbild und Nachbau, manchmal mit einem Unterschied."
  },
  {
    "faehigkeit": "M3",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„Mach die Kette weiter.“",
    "szene": "Mindestens zwei volle Wiederholungen sichtbar."
  },
  {
    "faehigkeit": "M3",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Was kommt als Nächstes?“",
    "szene": "Wie Ma."
  },
  {
    "faehigkeit": "M3",
    "perspektive": "Vo",
    "antwort": "A3",
    "satz": "„Die Eule macht die Kette ganz lang. Was kommt an diese Stelle?“ (drei Plätze weiter)",
    "szene": "Ein leuchtender Platz weiter hinten, Lücken dazwischen."
  },
  {
    "faehigkeit": "M3",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule sagt, jetzt kommt rot. Stimmt das?“",
    "szene": "Wie Er."
  },
  {
    "faehigkeit": "M4",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„Hier fehlt eine Perle. Leg sie hinein.“",
    "szene": "Lücke in einem Muster, Vorrat mit mehreren Sorten."
  },
  {
    "faehigkeit": "M4",
    "perspektive": "Er",
    "antwort": "H",
    "satz": "„Wo hat die Eule sich vertan?“",
    "szene": "Muster mit einem Fehler."
  },
  {
    "faehigkeit": "M4",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule sagt: Meine Kette ist richtig. Stimmt das?“",
    "szene": "Muster mit oder ohne Fehler."
  },
  {
    "faehigkeit": "M4",
    "perspektive": "An",
    "antwort": "H",
    "satz": "„Hör gut zu: klatsch, stampf, klatsch, stampf, stampf. Wo war der Fehler?“",
    "szene": "Anderes Material, hier ein Klangmuster mit Bild je Laut.",
    "probe": false
  },
  {
    "faehigkeit": "M5",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„Mach die Kette weiter.“",
    "szene": "Mindestens zwei volle Wiederholungen sichtbar."
  },
  {
    "faehigkeit": "M5",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Was kommt als Nächstes?“",
    "szene": "Wie Ma."
  },
  {
    "faehigkeit": "M5",
    "perspektive": "Vo",
    "antwort": "A3",
    "satz": "„Die Eule macht die Kette ganz lang. Was kommt an diese Stelle?“ (drei Plätze weiter)",
    "szene": "Ein leuchtender Platz weiter hinten, Lücken dazwischen."
  },
  {
    "faehigkeit": "M5",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule sagt, jetzt kommt rot. Stimmt das?“",
    "szene": "Wie Er."
  },
  {
    "faehigkeit": "M6",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„Mach das gleiche Muster mit den Blättern.“",
    "szene": "Vorbild in einem Material, Vorrat in einem anderen mit zwei oder drei Sorten."
  },
  {
    "faehigkeit": "M6",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule sagt: Das ist das gleiche Muster. Stimmt das?“",
    "szene": "Zwei Muster in verschiedenen Materialien."
  },
  {
    "faehigkeit": "M6",
    "perspektive": "An",
    "antwort": "A3",
    "satz": "„Welche Kette hat das gleiche Muster?“",
    "szene": "Vorbild und drei Ketten aus anderen Dingen.",
    "probe": false
  },
  {
    "faehigkeit": "M7",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„Tipp das Stück an, das immer wieder kommt.“",
    "szene": "Lange Kette, Kind markiert eine Wiederholung."
  },
  {
    "faehigkeit": "M7",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Welches Stück kommt immer wieder?“",
    "szene": "Drei Ausschnitte zur Wahl."
  },
  {
    "faehigkeit": "M7",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule sagt: Dieses Stück kommt immer wieder. Stimmt das?“",
    "szene": "Markierter Ausschnitt, passend oder nicht."
  },
  {
    "faehigkeit": "M7",
    "perspektive": "An",
    "antwort": "A3",
    "satz": "„Die Eule baut ein Muster aus diesem Stück. Welche Kette ist es?“",
    "szene": "Kern gegeben, drei lange Ketten.",
    "probe": false
  },
  {
    "faehigkeit": "R1",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„Setz {F} unter den Tisch.“",
    "szene": "Ein Ding mit klaren Seiten und eine bewegliche Figur."
  },
  {
    "faehigkeit": "R1",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Wo ist {F}? Auf, unter oder neben dem Tisch?“, Antwort durch Bilder",
    "szene": "Figur an einer Stelle, drei Bildkarten."
  },
  {
    "faehigkeit": "R1",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule sagt: Die Katze ist hinter dem Baum. Stimmt das?“",
    "szene": "Figur an einer Stelle."
  },
  {
    "faehigkeit": "R1",
    "perspektive": "An",
    "antwort": "H",
    "satz": "„Such {F}. Sie ist zwischen zwei Bäumen.“",
    "szene": "Andere Szene, mehrere mögliche Orte."
  },
  {
    "faehigkeit": "R2",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„Setz {F} unter den Tisch.“",
    "szene": "Ein Ding mit klaren Seiten und eine bewegliche Figur."
  },
  {
    "faehigkeit": "R2",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Wo ist {F}? Auf, unter oder neben dem Tisch?“, Antwort durch Bilder",
    "szene": "Figur an einer Stelle, drei Bildkarten."
  },
  {
    "faehigkeit": "R2",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule sagt: Die Katze ist hinter dem Baum. Stimmt das?“",
    "szene": "Figur an einer Stelle."
  },
  {
    "faehigkeit": "R2",
    "perspektive": "An",
    "antwort": "H",
    "satz": "„Such {F}. Sie ist zwischen zwei Bäumen.“",
    "szene": "Andere Szene, mehrere mögliche Orte."
  },
  {
    "faehigkeit": "R3",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„Leg den Löffel rechts neben den Teller.“",
    "szene": "Die Szene ist aus Sicht des Kindes gezeichnet."
  },
  {
    "faehigkeit": "R3",
    "perspektive": "Er",
    "antwort": "A2",
    "satz": "„Ist die Tasse links oder rechts vom Teller?“",
    "szene": "Zwei Seiten."
  },
  {
    "faehigkeit": "R3",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule sagt: Der Ball ist links. Stimmt das?“",
    "szene": "Ding auf einer Seite."
  },
  {
    "faehigkeit": "R3",
    "perspektive": "An",
    "antwort": "H",
    "satz": "„Wir gehen spazieren. Biegt hier rechts ab.“",
    "szene": "Weg mit Abzweig, Blick in Laufrichtung."
  },
  {
    "faehigkeit": "R4",
    "perspektive": "Er",
    "antwort": "H",
    "satz": "„Tipp alle Dreiecke an.“",
    "szene": "Gemischte Formen, auch schmale, gedrehte und große."
  },
  {
    "faehigkeit": "R4",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule sagt: Das ist ein Quadrat. Stimmt das?“",
    "szene": "Eine Form, bei Nein oft ein Rechteck oder gedrehtes Quadrat."
  },
  {
    "faehigkeit": "R4",
    "perspektive": "An",
    "antwort": "A3",
    "satz": "„Welches Fenster ist ein Kreis?“",
    "szene": "Formen in Alltagsdingen statt als Plättchen."
  },
  {
    "faehigkeit": "R5",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„Füll das Dach mit den Steinen.“",
    "szene": "Umriss und passende Steine. Steine rasten ein."
  },
  {
    "faehigkeit": "R5",
    "perspektive": "Vo",
    "antwort": "A3",
    "satz": "„Welche zwei Steine ergeben zusammen dieses Quadrat?“",
    "szene": "Umriss und drei Paare."
  },
  {
    "faehigkeit": "R5",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule sagt: Mit diesen zwei Dreiecken wird es ein Quadrat. Stimmt das?“",
    "szene": "Zwei Formen und ein Umriss."
  },
  {
    "faehigkeit": "R5",
    "perspektive": "An",
    "antwort": "H",
    "satz": "„Bau ein Haus aus diesen Steinen.“ (Vorbild nur als Umriss)",
    "szene": "Andere Figur, Umriss ohne innere Linien.",
    "probe": false
  },
  {
    "faehigkeit": "R6",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„Dreh das Teil, bis es passt.“",
    "szene": "Puzzleteil, das durch Antippen eine Vierteldrehung macht."
  },
  {
    "faehigkeit": "R6",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Welches Teil passt in die Lücke?“",
    "szene": "Lücke und drei gedrehte Teile, eins passt."
  },
  {
    "faehigkeit": "R6",
    "perspektive": "Vo",
    "antwort": "A3",
    "satz": "„Die Eule dreht das Bild einmal. Wie sieht es dann aus?“",
    "szene": "Drehung erst nach der Antwort."
  },
  {
    "faehigkeit": "R6",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule sagt: Das sind zwei gleiche Teile, nur gedreht. Stimmt das?“",
    "szene": "Zwei Teile, gleich oder gespiegelt."
  },
  {
    "faehigkeit": "G1",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„Leg die Stöcke so, dass man sieht, welcher länger ist.“",
    "szene": "Zwei Dinge, schräg oder versetzt liegend. Fertig, wenn beide an einer Seite bündig liegen."
  },
  {
    "faehigkeit": "G1",
    "perspektive": "Er",
    "antwort": "A2",
    "satz": "„Welcher Stock ist länger?“",
    "szene": "Zwei bündig liegende Dinge."
  },
  {
    "faehigkeit": "G1",
    "perspektive": "Vo",
    "antwort": "A2",
    "satz": "„Welcher Stock reicht über den Bach?“",
    "szene": "Zwei Dinge versetzt und ein Abstand; Ausprobieren erst nach der Antwort."
  },
  {
    "faehigkeit": "G1",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule sagt: Der rote ist länger. Stimmt das?“",
    "szene": "Zwei Dinge, manchmal nicht bündig, sodass der Schein trügt."
  },
  {
    "faehigkeit": "G1",
    "perspektive": "An",
    "antwort": "A2",
    "satz": "„Wer ist größer, der Igel oder der Hase?“",
    "szene": "Andere Dinge, Höhe statt Länge."
  },
  {
    "faehigkeit": "G2",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„Leg die Stöcke vom kürzesten zum längsten.“",
    "szene": "Drei bis fünf Dinge, Plätze in einer Reihe."
  },
  {
    "faehigkeit": "G2",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Welcher ist der längste?“",
    "szene": "Drei Dinge ungeordnet."
  },
  {
    "faehigkeit": "G2",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule hat geordnet. Ist es richtig?“",
    "szene": "Reihe, manchmal mit zwei vertauschten."
  },
  {
    "faehigkeit": "G2",
    "perspektive": "An",
    "antwort": "H",
    "satz": "„Stell die Kuscheltiere der Größe nach auf.“",
    "szene": "Andere Dinge, Höhe statt Länge."
  },
  {
    "faehigkeit": "G3",
    "perspektive": "Er",
    "antwort": "A2",
    "satz": "„Wer ist schwerer?“ (Wippe ist schon geneigt)",
    "szene": "Wippe oder Waage mit Ausschlag."
  },
  {
    "faehigkeit": "G3",
    "perspektive": "Vo",
    "antwort": "A2",
    "satz": "„Gleich setzen sich der Igel und die Maus auf die Wippe. Welche Seite geht runter?“",
    "szene": "Wippe waagerecht, Neigen erst nach der Antwort."
  },
  {
    "faehigkeit": "G3",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule sagt: Der Ball ist schwerer als der Stein. Stimmt das?“",
    "szene": "Wippe mit Ausschlag oder bekannte Dinge."
  },
  {
    "faehigkeit": "G3",
    "perspektive": "An",
    "antwort": "A2",
    "satz": "„Was ist schwerer zu tragen, die Feder oder das Buch?“",
    "szene": "Keine Waage, Alltagswissen."
  },
  {
    "faehigkeit": "G4",
    "perspektive": "Er",
    "antwort": "A2",
    "satz": "„In welchem Becher ist mehr Saft?“",
    "szene": "Gleiche Becher, verschieden voll. Später verschiedene Becher."
  },
  {
    "faehigkeit": "G4",
    "perspektive": "Vo",
    "antwort": "A3",
    "satz": "„Die Eule schüttet den Saft in den breiten Becher. Wie hoch wird er stehen?“",
    "szene": "Umschütten erst nach der Antwort.",
    "probe": false
  },
  {
    "faehigkeit": "G4",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule sagt: Im hohen Glas ist mehr, weil es höher steht. Stimmt das?“",
    "szene": "Gleiche Menge in hohem und breitem Gefäß."
  },
  {
    "faehigkeit": "G4",
    "perspektive": "An",
    "antwort": "A2",
    "satz": "„Mit welchem Eimer füllen wir den Sandkasten schneller?“",
    "szene": "Andere Gefäße und ein Zweck."
  },
  {
    "faehigkeit": "G5",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„Leg Klötze an die Bank, von einem Ende bis zum anderen.“",
    "szene": "Ding und gleiche Klötze. Klötze rasten ohne Lücke ein."
  },
  {
    "faehigkeit": "G5",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Wie viele Klötze lang ist die Bank?“",
    "szene": "Klötze liegen schon an."
  },
  {
    "faehigkeit": "G5",
    "perspektive": "Vo",
    "antwort": "A3",
    "satz": "„Die Bank ist {n} Klötze lang. Der Tisch ist länger. Braucht er mehr, weniger oder gleich viele Klötze?“ Später mit größeren Klötzen: „Braucht man davon mehr oder weniger?“",
    "szene": "Zweites, längeres Ding oder größere Klötze; Anlegen erst nach der Antwort.",
    "probe": false
  },
  {
    "faehigkeit": "G5",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule hat gemessen: fünf Klötze. Stimmt das?“",
    "szene": "Klötze mit Lücke oder Überlappung gelegt."
  },
  {
    "faehigkeit": "G5",
    "perspektive": "An",
    "antwort": "A3",
    "satz": "„Wie viele Schritte ist der Weg lang?“",
    "szene": "Andere Einheit (Fußspuren) und ein Weg."
  },
  {
    "faehigkeit": "E1",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Ein Karton ist voll, im anderen sind drei. Wie viele Eier sind es?“",
    "szene": "Ein voller Zehner und lose Dinge daneben. Gezählt wird nicht, die Zehn ist auf einen Blick da."
  },
  {
    "faehigkeit": "E1",
    "perspektive": "Vo",
    "antwort": "A3",
    "satz": "„Gleich kommt ein voller Karton dazu. Wie viele sind es dann?“",
    "szene": "Die Einer liegen sichtbar da, der volle Zehner kommt erst danach."
  },
  {
    "faehigkeit": "E1",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule sagt: Zehn und drei sind zwölf. Stimmt das?“",
    "szene": "Ein voller Zehner und Einer. Die Eule oder ein Gast nennt die Anzahl, manchmal um eins daneben."
  },
  {
    "faehigkeit": "E2",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Wie viele Plätze sind noch leer?“",
    "szene": "Ein Zehnerfeld (Eierkarton, Bahn bis zehn), teilweise gefüllt. Die leeren Plätze sieht man."
  },
  {
    "faehigkeit": "E2",
    "perspektive": "Vo",
    "antwort": "A3",
    "satz": "„Im Karton sind sieben. Wie viele passen noch hinein?“",
    "szene": "Der Karton ist zu. Bekannt ist nur, wie viele darin sind."
  },
  {
    "faehigkeit": "E2",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule sagt: Es fehlen drei bis zehn. Stimmt das?“",
    "szene": "Ein Zehnerfeld, teilweise gefüllt, und eine Behauptung."
  },
  {
    "faehigkeit": "E3",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Welche Zahl ist unter dem Blatt?“",
    "szene": "Eine Reihe mit den Zahlen elf bis zwanzig, eine ist zugedeckt."
  },
  {
    "faehigkeit": "E3",
    "perspektive": "Vo",
    "antwort": "A3",
    "satz": "„Die Eule hüpft auf die Zahl direkt nach 15. Wo landet sie?“",
    "szene": "Eine Reihe bis zwanzig. Das Kind tippt das Feld an, dann hüpft die Eule."
  },
  {
    "faehigkeit": "E3",
    "perspektive": "An",
    "antwort": "A3",
    "satz": "„Stell dich auf die Zahl zwischen 12 und 14.“",
    "szene": "Eine Reihe bis zwanzig. Das Kind tippt das Feld an und hüpft hin."
  },
  {
    "faehigkeit": "E4",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„Wir zählen rückwärts: zwanzig, neunzehn … Welche Zahl kommt jetzt?“",
    "szene": "Eine Reihe bis zwanzig. Die Eule zählt rückwärts oder in Zweierschritten und stockt. Das Kind tippt die nächste Zahl."
  },
  {
    "faehigkeit": "E4",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Hör gut zu: zwanzig, neunzehn, siebzehn. Hat die Eule richtig gezählt?“",
    "szene": "Die Eule zählt rückwärts oder in Zweierschritten, manchmal mit einem Fehler."
  },
  {
    "faehigkeit": "E5",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Auf beiden Seiten sind vier. Wie viele sind es zusammen?“",
    "szene": "Zwei gleich große Gruppen nebeneinander, oder eine Gruppe mit ihrem Spiegelbild."
  },
  {
    "faehigkeit": "E5",
    "perspektive": "Vo",
    "antwort": "A3",
    "satz": "„Acht Kugeln kommen gerecht in zwei Becher. Wie viele kommen in jeden?“",
    "szene": "Eine Menge bis zwanzig, die gleich auf zwei verteilt wird. Danach sieht man es."
  },
  {
    "faehigkeit": "E5",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Der Gast sagt: Vier und vier sind neun. Stimmt das?“",
    "szene": "Zwei gleich große Gruppen und eine Behauptung über das Doppelte."
  },
  {
    "faehigkeit": "E6",
    "perspektive": "Er",
    "antwort": "A2",
    "satz": "„In welcher Gruppe hat jeder einen Partner?“",
    "szene": "Zwei Gruppen, in Paaren aufgestellt. In einer bleibt einer allein."
  },
  {
    "faehigkeit": "E6",
    "perspektive": "Vo",
    "antwort": "A2",
    "satz": "„Gleich gehen alle zu zweit. Wo bleibt einer allein?“",
    "szene": "Zwei Gruppen, noch durcheinander. Danach stellen sie sich in Paaren auf."
  },
  {
    "faehigkeit": "E6",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Die Eule sagt: Bei sieben hat jeder einen Partner. Stimmt das?“",
    "szene": "Eine Gruppe und eine Behauptung, ob es in Paaren aufgeht."
  },
  {
    "faehigkeit": "E7",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Bei welchem Schmetterling sind beide Flügel gleich?“",
    "szene": "Drei Schmetterlinge. Nur bei einem ist die eine Seite das Spiegelbild der anderen."
  },
  {
    "faehigkeit": "E7",
    "perspektive": "Vo",
    "antwort": "A3",
    "satz": "„Hier fehlt ein Flügel. Welcher passt dazu?“",
    "szene": "Ein Schmetterling mit einem Flügel und drei lose Flügel. Danach sieht man ihn ganz."
  },
  {
    "faehigkeit": "E7",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Der Gast legt einen Flügel an. Sind jetzt beide Seiten gleich?“",
    "szene": "Ein Schmetterling mit einem angelegten Flügel, der passt oder nicht."
  },
  {
    "faehigkeit": "E8",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Welches davon ist ein Würfel?“",
    "szene": "Drei Körper: Kugel, Würfel, Zylinder oder Quader."
  },
  {
    "faehigkeit": "E8",
    "perspektive": "Vo",
    "antwort": "A3",
    "satz": "„Welches rollt die Rutsche hinunter?“",
    "szene": "Drei Körper. Danach probiert man es aus: Rund rollt, eckig bleibt liegen."
  },
  {
    "faehigkeit": "E8",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Der Gast sagt: Der Würfel rollt hinunter. Stimmt das?“",
    "szene": "Ein Körper und eine Behauptung, ob er rollt oder stehen bleibt. Danach probiert man es aus."
  },
  {
    "faehigkeit": "E9",
    "perspektive": "Ma",
    "antwort": "H",
    "satz": "„Eins geradeaus. Wohin krabbelt der Käfer jetzt?“",
    "szene": "Ein Käfer auf einem Feld aus drei mal drei Steinen. Das Kind tippt Schritt für Schritt."
  },
  {
    "faehigkeit": "E9",
    "perspektive": "Vo",
    "antwort": "H",
    "satz": "„Zwei geradeaus, dann eins nach rechts. Wo kommt der Käfer an?“",
    "szene": "Die Eule sagt den Weg an. Das Kind tippt, wo er endet. Danach krabbelt der Käfer."
  },
  {
    "faehigkeit": "E9",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Der Gast sagt: Er ist zweimal geradeaus und dann links. Stimmt das?“",
    "szene": "Der Käfer krabbelt einen Weg, und jemand beschreibt ihn richtig oder falsch."
  },
  {
    "faehigkeit": "E10",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Wie viel Geld ist das?“",
    "szene": "Einige Münzen und vielleicht ein Schein, zusammen bis zehn Euro."
  },
  {
    "faehigkeit": "E10",
    "perspektive": "Vo",
    "antwort": "A3",
    "satz": "„Das Eis kostet vier Euro. Welche Münzen passen genau?“",
    "szene": "Drei Häufchen Geld; eins ist genau der Preis, die anderen einen Euro mehr oder weniger."
  },
  {
    "faehigkeit": "E10",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Der Gast sagt: Das sind sieben Euro. Stimmt das?“",
    "szene": "Einige Münzen und eine Behauptung, wie viel es ist."
  },
  {
    "faehigkeit": "E11",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Wie viel Uhr ist es?“",
    "szene": "Eine Wanduhr zeigt eine volle Stunde."
  },
  {
    "faehigkeit": "E11",
    "perspektive": "Vo",
    "antwort": "A3",
    "satz": "„Es ist drei Uhr. Der Kuchen braucht eine Stunde. Wie viel Uhr ist es dann?“",
    "szene": "Eine Wanduhr und eine Dauer von einer oder zwei Stunden. Danach springt der Zeiger."
  },
  {
    "faehigkeit": "E11",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Der Gast sagt: Es ist fünf Uhr. Stimmt das?“",
    "szene": "Eine Wanduhr und eine Behauptung über die Uhrzeit."
  },
  {
    "faehigkeit": "E12",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Wie viele Striche sind das?“",
    "szene": "Eine Strichliste, je fünf Striche gebündelt."
  },
  {
    "faehigkeit": "E12",
    "perspektive": "Vo",
    "antwort": "A3",
    "satz": "„Gleich kommen noch zwei Enten. Wie viele Striche sind es dann?“",
    "szene": "Eine Strichliste und einige, die noch dazukommen. Danach stehen die Striche da."
  },
  {
    "faehigkeit": "E12",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Der Gast sagt: Das sind zwölf Striche. Stimmt das?“",
    "szene": "Eine Strichliste und eine Behauptung, wie viele es sind."
  },
  {
    "faehigkeit": "E13",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Aus welchem Glas kommt sicher eine rote Kugel?“",
    "szene": "Drei Gläser: eins nur mit Roten, eins gemischt, eins ohne Rote."
  },
  {
    "faehigkeit": "E13",
    "perspektive": "Vo",
    "antwort": "A2",
    "satz": "„Kann eine blaue Kugel herauskommen?“",
    "szene": "Ein Glas mit Kugeln einer oder zweier Farben. Danach wird gezogen."
  },
  {
    "faehigkeit": "E13",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Der Gast sagt: Gleich kommt sicher eine gelbe. Stimmt das?“",
    "szene": "Ein Glas, nur gelb oder gemischt, und eine Behauptung."
  },
  {
    "faehigkeit": "E14",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Immer drei sind zusammen. Wie viele sind es zusammen?“",
    "szene": "Zwei oder drei gleich große Gruppen, deutlich getrennt."
  },
  {
    "faehigkeit": "E14",
    "perspektive": "Vo",
    "antwort": "A3",
    "satz": "„Gleich kommen drei Gruppen. In jeder Gruppe sind zwei. Wie viele sind es dann zusammen?“",
    "szene": "Die Gruppen sind noch nicht da; danach kommen sie, und die Eule zählt in Schritten."
  },
  {
    "faehigkeit": "E14",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Der Gast sagt: Das sind zusammen sieben. Stimmt das?“",
    "szene": "Gleich große Gruppen und eine Behauptung über die Gesamtzahl."
  },
  {
    "faehigkeit": "E15",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Immer drei sind zusammen. Wie viele Gruppen sind das?“",
    "szene": "Eine Menge, schon in gleich große Gruppen geordnet."
  },
  {
    "faehigkeit": "E15",
    "perspektive": "Vo",
    "antwort": "A3",
    "satz": "„Hier sind acht. Immer zwei sollen zusammen. Wie viele Gruppen werden es?“",
    "szene": "Eine Menge durcheinander; danach ordnet sie sich in Gruppen."
  },
  {
    "faehigkeit": "E15",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Der Gast sagt: Das werden drei Gruppen. Stimmt das?“",
    "szene": "Eine Menge durcheinander und eine Behauptung über die Zahl der Gruppen."
  },
  {
    "faehigkeit": "E16",
    "perspektive": "Er",
    "antwort": "A3",
    "satz": "„Immer drei sind zusammen. Wie viele bleiben übrig?“",
    "szene": "Gruppen zu dritt und ein Rest von eins oder zwei, abseits."
  },
  {
    "faehigkeit": "E16",
    "perspektive": "Vo",
    "antwort": "A3",
    "satz": "„Hier sind acht. Immer drei sollen zusammen. Wie viele bleiben übrig?“",
    "szene": "Eine Menge durcheinander mit einem Rest von eins oder zwei; danach ordnet sie sich zu dritt."
  },
  {
    "faehigkeit": "E16",
    "perspektive": "Pr",
    "antwort": "JN",
    "satz": "„Der Gast sagt: Da bleibt keine übrig. Stimmt das?“",
    "szene": "Eine Menge durcheinander und eine Behauptung über den Rest."
  }
];

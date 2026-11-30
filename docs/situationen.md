# Situationen: Orte, Handlungen und Fragen

Schritt 5 der Herleitung aus dem [Konzept](../KONZEPT.md): Altersgruppe, Lerntheorie, Fähigkeiten mit Vorstufen, Fragen, **Situationen**, Spiel. Grundlage sind die [Fragen](fragen.md) und die [Fähigkeitenliste](faehigkeiten.md).

Hier steht, **wo** jede Frage gestellt wird, **mit welcher Vorgeschichte** und **durch welche Handlung** die Lage entsteht. Wie die Orte aussehen, klingen und sich bedienen, ist der nächste Schritt (Spiel).

---

## 1. Regeln für Orte

1. **Alltag zuerst** (13). Jeder Ort ist ein Platz, den Kinder in Deutschland kennen: Zuhause, Kita, Spielplatz, Park. Die Vorgeschichte versteht ein Kind ohne Worte, weil es weiß, was man dort tut.
2. **Fester Aufbau** (15). Jeder Ort hat wenige feste Dinge, die immer gleich daliegen. Nur Handlungen ändern die Lage: etwas kommt dazu, geht weg, wird zugedeckt, verteilt, verschoben.
3. **Nur das Gemeinte fällt auf** (14). Was zählbar ist, aber nicht gefragt wird, bleibt im Hintergrund oder fehlt.
4. **Eine Handlung, mehrere Fragen.** Jede Handlung führt zu einer Lage, aus der mehrere Fähigkeiten und Perspektiven gefragt werden können. Das Spiel wählt darunter nach dem Stand des Kindes (24).
5. **Kein Mischen.** Ein Ort holt keine Dinge aus einem anderen Ort.
6. **Kernkonzepte in mindestens zwei Orten** (16, E20). Die Perspektive Anwenden kommt bevorzugt im zweiten Ort. Trotzdem bietet jeder Ort auch Fragen zum Machen oder Erkennen, damit ein Kind dort anfangen kann.
7. **Das Kind ist mittendrin** (30). Seine gewählte Figur ist in jedem Ort sichtbar dabei. Wo eine Frage „du“ sagt, ist diese Figur gemeint: „Wer hat mehr, du oder die Eule?“ vergleicht die Teller der beiden Figuren.

## 2. Die sieben Orte

| Nr. | Ort | Woher das Kind ihn kennt | Schwerpunkt |
|---|---|---|---|
| 1 | **Picknick** | Ausflug, Wiese, Essen teilen | Zählen, Anzahl, Dazutun, Wegnehmen, Zerlegen |
| 2 | **Tisch decken** | Zuhause, vor dem Essen | Zuordnen, reicht es, fehlt etwas, Lage |
| 3 | **Spielplatz** | täglich | Reihenfolge, Hüpfkästchen, Wippe, Größe |
| 4 | **Würfelspiel** | Spieltisch zu Hause oder in der Kita | Zahlenbahn, Würfelbilder, Weiterzählen |
| 5 | **Perlen fädeln** | Basteltisch in der Kita | Muster, Vergleichen, Unterschied |
| 6 | **Bauecke** | Kita | Formen, Zusammensetzen, Drehen, Messen |
| 7 | **Teich im Park** | Spaziergang, Enten füttern | Anwenden für Zählen und Rechnen, Länge |

**Vorgeschichte und Geschichte von heute.** Die Vorgeschichte unten sagt, was man an dem Ort tut. Dazu erzählt die Eule bei jedem Besuch eine kurze Geschichte aus Bausteinen: wer heute dazukommt und was er mitbringt oder vorhat. Die Bausteine jedes Orts stehen im [UX-Leitfaden](ux-leitfaden.md), Abschnitt 10, und in `js/geschichte.js`.

**Ein achter Ort steht nicht auf der Karte:** das geheime Baumhaus der Eule. Dort gibt es keine Fragen aus diesem Katalog, sondern kurze Spiele gegen die Eule, nur auf Einladung (UX-Leitfaden 10).

Bei der Kurzschreibweise steht zuerst die Fähigkeit, dann die Perspektive: **Z5·Ma** heißt „Anzahl geben, Machen“.

---

## 3. Die Orte im Einzelnen

### Ort 1: Picknick

**Aufbau:** Eine Decke auf der Wiese. Darauf zwei Teller, ein Korb mit Keksen, eine Serviette. Die Eule sitzt auf einer Seite, die Figur des Kindes mit eigenem Teller auf der anderen. Ab Zahlenraum 5 kommen ein oder zwei Kuscheltiere als Gäste dazu, jedes mit eigenem Teller.

**Vorgeschichte:** Wir picknicken. Im Korb sind Kekse, und alle wollen etwas essen.

| Handlung | Neue Lage | Fragen |
|---|---|---|
| Die Eule legt Kekse auf beide Teller. | Zwei Teller mit verschieden vielen Keksen. | Z1·Er, Z1·Pr, Z8·Er, Z8·Pr, Z6·Er, Z6·Pr |
| Die Eule hat Hunger und bittet um Kekse. | Leerer Teller, voller Korb. | Z5·Ma, Z5·Pr, Z4·Ma, Z4·Pr, Z3·Ma, Z3·Pr, Z1·Ma |
| Die Eule legt Kekse dazu. | Mehr Kekse auf dem Teller. | Z9·Ma, Z9·Er, Z9·Pr, Z16·Ma, Z16·Er, Z16·Pr |
| Die Eule isst Kekse. | Weniger Kekse auf dem Teller. | Z17·Ma, Z17·Er, Z17·Pr |
| Die Serviette deckt Kekse zu. | Kekse verdeckt, Anzahl vorher gesehen. | Z2·Er, Z2·Pr, Z6·Vo, Z9·Vo, Z15·Er, Z15·Vo, Z15·Pr, Z16·Vo, Z17·Vo |
| Die Eule schiebt Kekse auf dem Teller auseinander. | Gleiche Anzahl, andere Anordnung. | Z7·Er, Z7·Vo, Z7·Pr |
| Gäste kommen, die Kekse werden verteilt. | Zwei oder drei Teller, eine Menge. | Z12·Ma, Z12·Er, Z12·Vo, Z12·Pr, Z12·An, Z8·Ma |
| Die Eule legt Kekse auf zwei Teller. | Eine Menge in zwei Teilen. | Z14·Ma, Z14·Er, Z14·Vo, Z14·Pr |
| Die Eule zeigt mit den Flügelfedern, wie viele sie will. | Fingerbild kurz sichtbar. | Z13·Er, Z13·Pr |
| Die Keksdose kommt mit Zahl am Deckel. | Ein Teil verdeckt, ein Teil sichtbar. | Z18·Ma, Z18·Vo |
| Saft wird in Becher geschenkt. | Zwei Becher, verschieden voll. | G4·Er, G4·Vo, G4·Pr |
| Die Eule fragt, wer vom Picknick zurück den Korb trägt. | Feder, Buch, voller Korb. | G3·An |

**Für Eltern:** „Beim Essen teilen lernt Ihr Kind zählen und rechnen.“ Vorschlag: Beim nächsten Snack fragen „Gibst du mir drei Apfelstücke?“ und danach „Wie viele hast du noch?“.

### Ort 2: Tisch decken

**Aufbau:** Ein Küchentisch mit Stühlen, ein Schrank mit Tellern, Bechern und Löffeln. Eine Katze schläft in der Ecke.

**Vorgeschichte:** Gleich gibt es Essen. Der Tisch muss gedeckt werden, und die Familie kommt.

| Handlung | Neue Lage | Fragen |
|---|---|---|
| Die Eule bittet um Teller aus dem Schrank. | Leerer Tisch, Teller im Schrank. | Z5·Ma, Z4·Ma |
| Teller stehen auf dem Tisch. | Eine Reihe Teller. | Z6·Er, Z6·Pr |
| Die Eule sagt, wie viele zum Essen kommen. | Leerer Tisch, Anzahl nur gesagt. | Z5·An |
| Teller stehen schon, Becher kommen dazu. | Zwei Arten von Dingen, die zueinander gehören. | Z8·Ma, Z8·Er, Z8·An, Z19·An |
| Noch jemand klingelt. | Ein Gast mehr. | Z9·An |
| Ein Teil der Familie sitzt schon. | Volle und leere Plätze. | Z15·An, Z16·An |
| Kuchen wird verteilt. | Ein Kuchen in Stücken, mehrere Teller. | Z12·Ma, Z12·Vo |
| Das Besteck wird ausgeteilt. | Teller mit oder ohne Löffel daneben. | R3·Ma, R3·Er, R3·Pr |
| Die Katze wacht auf und versteckt sich. | Katze unter, auf, neben, hinter etwas. | R1·Ma, R1·Er, R1·Pr, R2·Ma, R2·Er, R2·Pr |
| Nach dem Essen wird aufgeräumt. | Gemischtes Geschirr und Besteck. | M1·Ma, M1·Er, M1·Pr, M1·An |
| Die Eule fragt nach Formen am Tisch. | Runder Teller, eckige Serviette, Fenster. | R4·An |

**Für Eltern:** „Tischdecken ist Zuordnen: zu jedem Teller ein Becher.“ Vorschlag: Ihr Kind deckt den Tisch und sagt vorher, wie viele Teller es braucht.

### Ort 3: Spielplatz

**Aufbau:** Eine Rutsche mit Leiter, eine Bank, eine Wippe, ein Sandkasten mit zwei Eimern, ein gemaltes Hüpfkästchen mit Feldern von 1 bis 10 in einer geraden Reihe, ein Zaun.

**Vorgeschichte:** Wir sind auf dem Spielplatz. Andere Tiere spielen auch.

| Handlung | Neue Lage | Fragen |
|---|---|---|
| Tiere stellen sich an der Rutsche an. | Eine Reihe mit Anfang an der Leiter. | Z11·Ma, Z11·Er, Z11·Pr, Z11·An |
| Tiere setzen sich auf die Bank, andere kommen dazu. | Bank füllt sich. | Z16·An |
| Vögel sitzen auf dem Zaun, einige fliegen weg. | Weniger Vögel. | Z17·An |
| Die Figur des Kindes oder die Eule hüpft im Hüpfkästchen. | Figur auf einem Feld. | Z10·Ma, Z10·Er, Z10·Vo, Z10·Pr |
| Beide stehen im Hüpfkästchen auf verschiedenen Feldern. | Zwei Figuren, Ende der Bahn sichtbar. | Z10·An |
| Die Eule ruft eine Ziffer, das Kind springt. | Felder mit Ziffern. | Z20·An |
| Zwei Tiere setzen sich auf die Wippe. | Wippe waagerecht oder geneigt. | G3·Er, G3·Vo, G3·Pr |
| Tiere stellen sich nebeneinander. | Zwei verschieden große Tiere. | G1·An |
| Der Sandkasten soll voll werden. | Zwei verschieden große Eimer. | G4·An |
| Ein Tier versteckt sich. | Viele mögliche Verstecke. | R1·An, R2·An |

**Für Eltern:** „Beim Anstellen und Hüpfen lernt Ihr Kind Reihenfolge und Zahlenreihe.“ Vorschlag: Beim Warten an der Rutsche fragen „Der Wievielte bist du?“.

### Ort 4: Würfelspiel

**Aufbau:** Ein Spielbrett mit einer geraden Bahn von 1 bis 10 (Erweiterung bis 20), ein Würfel, zwei Spielfiguren: die Eule und die Figur des Kindes. Die Felder zeigen Punkte, ab Z20 Ziffern.

**Vorgeschichte:** Die Eule und das Kind spielen ein Würfelspiel. Wer gewinnt, ist offen. (Gebaut ist kein Preis für den Gewinner; ein Gast schaut zu.)

| Handlung | Neue Lage | Fragen |
|---|---|---|
| Würfeln. | Würfelbild sichtbar oder kurz sichtbar. | Z2·Er, Z13·Er, Z13·Pr |
| Die Punkte auf dem Würfel werden gezählt. | Würfel groß im Bild, Punkte antippbar. | Z3·Ma, Z3·Pr, Z4·Ma, Z4·Pr |
| Ziehen. | Figur auf neuem Feld. | Z10·Ma, Z10·Pr |
| Beide Figuren stehen auf der Bahn. | Zwei Positionen. | Z10·Er, Z10·Vo |
| Die Eule würfelt, bevor sie zieht. | Augenzahl bekannt, Ziel offen. | Z9·Ma, Z18·An |
| Die Felder sind abgedeckt, nur die Figur ist sichtbar. | Zahlenbahn im Kopf. | Z18·An |
| Die Felder zeigen Ziffern. | Ziffern statt Punkte. | Z20·Ma, Z20·Er, Z20·Pr |
| Die lange Bahn bis 20. | Mehr Felder. | Z21·Ma, Z21·Pr |

**Für Eltern:** „Würfelspiele auf einer geraden Bahn stärken das Zahlenverständnis nachweislich.“ Vorschlag: Beim Ziehen laut weiterzählen lassen, also „fünf, sechs, sieben“ statt „eins, zwei, drei“.

### Ort 5: Perlen fädeln

**Aufbau:** Ein Basteltisch, zwei Schalen mit Perlen in zwei oder drei Farben, zwei Schnüre: eine für die Eule, eine für das Kind.

**Vorgeschichte:** Wir fädeln Ketten. Die Eule macht eine vor.

| Handlung | Neue Lage | Fragen |
|---|---|---|
| Perlen in die Schalen sortieren. | Gemischte Perlen. | M1·Ma, M1·Er, M1·Pr |
| Zwei Säckchen mit Perlen, eins prall, eins fast leer. Die Eule schüttet sie aus. | Zwei verdeckte Mengen, Größe am Säckchen sichtbar. | Z1·Vo |
| Die Eule fädelt ein Muster. | Vorbild-Kette. | M2·Ma, M2·Pr, M3·Ma, M3·Er, M3·Vo, M3·Pr, M5·Ma, M5·Er, M5·Vo, M5·Pr |
| Die Eule hat eine Perle vergessen oder falsch gefädelt. | Muster mit Lücke oder Fehler. | M4·Ma, M4·Er, M4·Pr |
| Die Eule klatscht und stampft ein Muster. | Klangmuster mit Bild je Laut. | M4·An |
| Andere Perlen oder Blätter liegen bereit. | Anderes Material. | M6·Ma, M6·Pr, M6·An |
| Die Eule hat eine lange Kette. | Muster über viele Perlen. | M7·Ma, M7·Er, M7·Pr, M7·An |
| Beide fädeln Perlen auf. | Zwei Ketten, verschieden lang. | Z1·Er, Z8·Er, Z8·Vo, Z19·Ma, Z19·Er, Z19·Pr |
| Die Ketten kommen in Dosen. | Beide Anzahlen verdeckt. | Z19·Vo |
| Die Eule bittet um Perlen für ihre Kette. | Leere Schnur, volle Schale. | Z5·Ma, Z4·Ma, Z12·Ma |
| Eine Kette aus zwei Farben. | Ganzes in zwei Teilen. | Z14·Er, Z14·Pr |
| Die Eule zieht die Perlen auf der Schnur auseinander. | Gleiche Anzahl, längere Kette. | Z7·Er, Z7·Pr |
| Eine lange Kette mit 11 bis 20 Perlen. | Viele Perlen. | Z21·Ma |

**Für Eltern:** „Muster erkennen ist eine Vorstufe von Mathematik, die oft vergessen wird.“ Vorschlag: Beim Spazierengehen Muster suchen, etwa in Zäunen oder Pflastersteinen, und fragen „Was kommt als Nächstes?“.

### Ort 6: Bauecke

**Aufbau:** Ein Teppich, eine Kiste mit Bauklötzen in einfachen Formen, eine Bildkarte mit einem Umriss, eine Spielzeugbank.

**Vorgeschichte:** Wir bauen. Die Eule hat eine Bildkarte, was heute gebaut wird.

| Handlung | Neue Lage | Fragen |
|---|---|---|
| Klötze werden aus der Kiste gekippt. | Gemischte Formen. | R4·Er, R4·Pr |
| Die Eule zeigt eine Bildkarte. | Umriss zum Füllen. | R5·Ma, R5·Vo, R5·Pr, R5·An |
| Ein Teil passt nicht gleich. | Lücke und gedrehte Teile. | R6·Ma, R6·Er, R6·Vo, R6·Pr |
| Die Eule baut Türme. | Türme verschieden hoch. | G2·Ma, G2·Er, G2·Pr |
| Die Klötze werden an die Bank gelegt. | Eine Länge in Klotz-Einheiten. | G5·Ma, G5·Er, G5·Vo, G5·Pr |
| Die Kuscheltiere sollen der Größe nach sitzen. | Verschieden große Kuscheltiere. | G2·An |

**Für Eltern:** „Beim Bauen übt Ihr Kind Formen, Raum und Messen.“ Vorschlag: Fragen „Wie viele Klötze hoch ist dein Turm?“ und „Welcher Turm ist höher?“.

### Ort 7: Teich im Park

**Aufbau:** Ein Teich mit zwei Buchten, ein schmaler Bach daneben, Stöcke am Ufer, ein Weg mit einer Abzweigung, Enten.

**Vorgeschichte:** Wir gehen im Park spazieren und schauen den Enten zu.

| Handlung | Neue Lage | Fragen |
|---|---|---|
| Enten schwimmen auf dem Teich. | Eine Gruppe Enten. | Z6·Er, Z6·An |
| Enten verteilen sich auf die zwei Buchten. | Ganzes in zwei Teilen. | Z14·An |
| Enten fliegen weg oder landen. | Mehr oder weniger Enten. | Z16·Er, Z17·Er, Z17·An |
| Entenküken schwimmen hinter der Mama in einer Reihe. | Reihe mit klarem Anfang. | Z11·Er |
| Die Eule will über den Bach. | Zwei Stöcke, ein Abstand. | G1·Ma, G1·Er, G1·Vo, G1·Pr |
| Stöcke werden gesammelt. | Drei bis fünf Stöcke. | G2·Ma |
| Die Eule läuft über den Sand. | Fußspuren auf dem Weg. | G5·An |
| Der Weg teilt sich. | Abzweigung, Blick in Laufrichtung. | R3·An |

**Für Eltern:** „Beim Spazierengehen ist überall Mathematik: Wie viele Enten? Welcher Stock ist länger?“ Vorschlag: Am Teich Enten zählen und fragen, wie viele noch da sind, wenn welche wegfliegen.

---

## 4. Abdeckung

### Fragen ohne festen Ort

Keine. Jede der 149 Fragen aus [fragen.md](fragen.md) hat mindestens einen Ort, geprüft per Skript über alle Paare aus Fähigkeit und Perspektive.

### Zahl und Menge in mindestens zwei Orten

| Fähigkeit | Orte |
|---|---|
| Z1 Mengen grob vergleichen | Picknick, Perlen |
| Z2 Kleine Mengen auf einen Blick | Picknick, Würfelspiel |
| Z3 Zahlwortreihe | Picknick, Würfelspiel |
| Z4 Eins-zu-eins zählen | Picknick, Tisch, Würfelspiel, Perlen |
| Z5 Anzahl geben | Picknick, Tisch, Perlen |
| Z6 Anzahl bestimmen | Picknick, Tisch, Teich |
| Z7 Anzahl bleibt gleich | Picknick, Perlen |
| Z8 Mengen genau vergleichen | Picknick, Tisch, Perlen |
| Z9 Eins mehr, eins weniger | Picknick, Tisch, Würfelspiel |
| Z10 Zahlenbahn | Spielplatz, Würfelspiel |
| Z11 Ordnungszahlen | Spielplatz, Teich |
| Z12 Gerecht verteilen | Picknick, Tisch, Perlen |
| Z13 Strukturiert erfassen | Picknick, Würfelspiel |
| Z14 Zerlegen | Picknick, Perlen, Teich |
| Z15 Fehlender Teil | Picknick, Tisch |
| Z16 Dazutun | Picknick, Tisch, Spielplatz, Teich |
| Z17 Wegnehmen | Picknick, Spielplatz, Teich |
| Z18 Weiterzählen | Picknick, Würfelspiel |
| Z19 Unterschied | Perlen, Tisch |
| Z20 Ziffern | Würfelspiel, Spielplatz |
| Z21 Zählen bis 20 | Würfelspiel, Perlen |

### Änderungen gegenüber den Beispielen in fragen.md

Einige Beispiele aus den Fragen passen zu keinem Ort und werden hier durch gleichwertige ersetzt. Die Fähigkeit und die Perspektive bleiben gleich.

| Frage | Beispiel in fragen.md | Hier |
|---|---|---|
| Z9·An | „Wie alt wirst du an deinem nächsten Geburtstag?“ | „Noch jemand klingelt. Wie viele Teller brauchen wir jetzt?“ (Tisch) |
| Z20·An | „Der Bus mit der Nummer 4 kommt.“ | „Spring auf die 4.“ (Hüpfkästchen) |
| Z17·An | Vögel auf dem Zaun | bleibt, auf dem Spielplatz; dazu Enten im Park |
| G3·An | Feder oder Buch tragen | beim Heimweg vom Picknick |
| R4·An | „Welches Fenster ist ein Kreis?“ | Formen am Küchentisch: Teller, Serviette, Fenster |
| G2·An | Kuscheltiere der Größe nach | in der Bauecke |

## 5. Was der nächste Schritt klären muss

- **Wie ein Ort startet und endet** in einer Sitzung von etwa zehn Minuten (7). Beantwortet: mit der Geschichte von heute und ihrem Abschluss (UX-Leitfaden 10).
- **Wie das Spiel zwischen den Handlungen eines Ortes wählt,** damit die Fragen zum Stand passen und der Ablauf trotzdem natürlich bleibt.
- **Wie Bild, Ton und Eule aussehen,** also die Gestaltung jedes Ortes.

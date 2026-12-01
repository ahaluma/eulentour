# Spielweltmodell Eulenwiese


## Überblick

Das Modell beschreibt die Spielwelt mit neun Begriffen. Es ist aus der Eulenwiese (Fassung 12) abgelesen und so gefasst, dass jede weitere Station nach demselben Prinzip gebaut werden kann. Was fest ist, steht in den globalen Regeln. Was jede Station selbst bestimmt, ist ihr Verlauf.

Der wichtigste Satz des Modells: **Eine Frage ist nie der Anfang. Am Anfang steht eine Handlung in der Szene, aus ihr entsteht eine Lage, und nur in einer Lage kann eine Stelle für den Spieler entstehen.**

&#91;embedded content: Aufbau des Modells · fünf Begriffe in einer Kette, zwei Zuflüsse\]

Gelesen von links nach rechts: Eine Station hat Vorhaben, ein Vorhaben hat Lagen, und nur in einer Lage kann eine Stelle für den Spieler liegen. Die Folge einer Antwort kann selbst wieder eine Lage öffnen.

| Begriff | Bedeutung | Beispiel von der Eulenwiese | Heißt im Code |
| --- | --- | --- | --- |
| Station | Ein fester Ort der Welt mit eigener Szene und eigenen Dingen. | Picknickwiese: Decke, drei Tabletts, Keksdose, Saftflasche | Platz |
| Figur | Wer in der Szene handelt und spricht. | Eule, Spieler, Hase, Bär, Igel, Fuchs | FIG |
| Vorhaben | Was die Figuren an der Station zusammen tun, von der Ankunft bis zum Abschied. Jedes hat seinen eigenen Verlauf. | Picknick: decken, Kekse, essen, aufräumen | besuch() |
| Lage (Situation) | Ein Moment im Vorhaben, in dem jemand etwas braucht oder etwas nicht stimmt. | Die Eule steht am Tablett und will Becher holen. | LAGE |
| Handlung | Was eine Figur sichtbar tut. Handlungen tragen das Vorhaben, auch ohne Frage. | holen, tragen, hinlegen, verteilen, kommen, gehen, naschen, wegräumen | bringe, gibKeks, laufe |
| Stelle | Ein Punkt in einer Lage, an dem der Spieler dran sein kann: antworten oder selbst handeln. Jede Stelle hat genau eine Fähigkeit und eine Perspektive. | „\[Spielername\], wie viele Becher brauchen wir?“ | VAR |
| Umformulierung | Zwei bis vier Sätze für dieselbe Stelle, mit gleicher Bedeutung und gleicher Antwortart. | „Wie viele Becher soll ich holen?“ | F |
| Perspektive | Die Art, wie der Spieler beteiligt ist: Machen, Erkennen, Vorhersagen, Prüfen, Anwenden. | Vorhersagen: festlegen, bevor man es sieht | p |
| Folge | Was nach der Antwort in der Szene passiert. Sie ersetzt „richtig“ und „falsch“. | Vier Becher für fünf: einer sitzt ohne Becher da. | folgeDecken |

Dazu kommen drei Dinge, die an jeder Stelle hängen: die **Fähigkeit** (was der Spieler dabei lernt), die **Antwortart** (wie der Spieler antwortet) und **wer dran ist** (der Spieler, ein Gast, ein Gast und der Spieler prüft, oder die Eule macht es vor).

## Globale Regeln

Diese vierzehn Regeln gelten an jeder Station und in jedem Vorhaben. Eine Station darf nichts davon aufheben.

| Nr. | Regel | Was das heißt | Stand in Fassung 12 |
| --- | --- | --- | --- |
| G1 | **Wer dran ist, wird beim Namen genannt.** | Soll der Spieler antworten oder handeln, sagt die Eule immer seinen Namen: „\[Spielername\], wie viele Becher brauchen wir?“ Ist ein Gast gemeint, nennt sie den Gast. Ein Satz ohne Namen ist lautes Denken und verlangt nichts. | erfüllt seit Fassung 13 |
| G2 | Die Eule handelt selbst und denkt laut. | Sie sagt, was sie tut („Ich hole die Becher.“), und tut es. Der Spieler hilft an wenigen Stellen. | erfüllt |
| G3 | Eine Frage entsteht nur aus einer Handlung. | Die Eule fragt erst, wenn sie die Antwort gerade braucht. Es gibt keine Fragenkette und keine Frage, deren Antwort sie offensichtlich kennt. | erfüllt |
| G4 | Bemerken, sagen, hingehen, kurz stehen, fragen. | Fehlt etwas, sieht man es zuerst. Dann stutzt die Eule, sagt, wem etwas fehlt, kündigt an, was sie tut, geht hin, bleibt kurz stehen und fragt erst dort. | erfüllt |
| G5 | Die Folge urteilt, nicht die Eule. | Nach einer falschen Antwort tut die Eule genau das Gesagte. Die Szene zeigt, was daraus wird. Erst dann zählt sie laut oder fragt nach. Kein „Richtig!“, kein „Super!“, kein „Noch mal!“. | erfüllt |
| G6 | Höchstens eine Nachfrage. | Ist auch die Nachfrage falsch, zählt die Eule laut und macht den Rest selbst. Einen dritten Versuch gibt es nicht. | erfüllt |
| G7 | Stille ist kein Fehler. | Antwortet der Spieler nicht, sagt die Eule „Ich zähle mal.“ und macht weiter. Wer nichts antippt, schaut zu. | erfüllt (Wartezeit 12 bis 15 Sekunden) |
| G8 | Menschliches Tempo. | Keine Uhr, kein Drängen, Tempo ist kein Ziel. Handlungen laufen nacheinander, nie gleichzeitig. | erfüllt |
| G9 | Wie ein echtes Gespräch. | Jeder Satz klingt so, wie ihn eine Freundin in diesem Moment sagen würde. Höchstens zehn Wörter, keine verneinten Fragen. Nur ganze Wörter: keine Laute wie „Mmh“, „Hm“ oder „Psst“, weil die Sprachausgabe sie buchstabiert. | erfüllt |
| G10 | Figuren reagieren aufeinander. | Wer leer ausgeht, sagt es („Bär, du hast mich vergessen!“). Gäste werden auch gefragt und irren sich etwa jedes dritte Mal. | erfüllt |
| G11 | Alles, was bewegt wird, ist ziehbar und antippbar. | Ziehen und Antippen zählen gleich. Daneben losgelassen, rutscht das Ding zurück. | erfüllt |
| G12 | Die Figuren zeigen die Steuerung vor. | Bevor der Spieler etwas zum ersten Mal tut, macht es die Eule oder ein Gast mit demselben gelben Ring einmal vor. | erfüllt |
| G13 | Höchstens vier Gäste, insgesamt sechs Figuren. | Eule, Spieler und bis zu vier Gäste. Größere Zahlen entstehen über Dinge, nicht über mehr Figuren. | erfüllt |
| G14 | Messen bleibt unsichtbar. | Nur die erste Antwort des Spielers an einer Stelle geht in den Lernstand. Der Spieler merkt davon nichts. | erfüllt |

Aus G1 folgt eine Bauregel für alle Sätze: Jede Umformulierung einer Stelle, an der der Spieler dran ist, enthält den Platzhalter \[Spielername\] für seinen Namen. Der Name steht am Anfang oder am Ende des Satzes und zählt nicht zu den zehn Wörtern.

## Stationen und Figuren

Die Welt hat sieben Stationen. Eine davon, die Picknickwiese, ist als Eulenwiese spielbar. Für die anderen stehen die Vorhaben als Daten im Repository, ihr Verlauf im neuen Stil ist noch zu schreiben.

| Station | Szene und Dinge | Vorhaben im Repository | Stand |
| --- | --- | --- | --- |
| Picknickwiese | Decke, Tabletts für Teller, Becher und Löffel, Keksdose, Saftflasche, Baum | P1 Decken für alle, P2a bis P2d Kekse, P3 Saft, P4 Aufräumen, P5 Schmuck fürs Fest, P6 Äpfel pflücken | Eulenwiese spielbar (P1, P2a, P2b zum Teil, P4) |
| Kreuzung | Wegweiser, Bank | K1 Wer kommt mit? | Daten vorhanden |
| Zuhause | Esstisch mit Schrank, Kinderzimmer | H1 Essen zu Hause, H2 Kinderzimmer aufräumen, H3 Eier für den Kuchen | Daten vorhanden |
| Spielplatz | Rutsche, Eisstand, Hüpfkästchen, Wippe, Sandkasten | S1 Anstellen, S2 Eisstand, S3 Hüpfkästchen, S4 Wippe und Sandkasten | Daten vorhanden |
| Teich | Zwei Buchten, Schilf, Enten, Graben mit Stöcken | T1 Enten füttern, T2 Über den Graben | Daten vorhanden |
| Bach mit Brücke | Brücke, Werkzeugkasten, Bauplan | W1 Brücke bauen | Daten vorhanden |
| Baumhaus (geheim) | Spielkisten, Kugelautomat, Memory, Perlen | B1 Erst aufräumen, B2 Spielen und danach | Daten vorhanden |

Dazu kommt U1 „Krümel versteckt sich“, das an jeder Station spielen kann. Zusammen sind es 23 Vorhaben.

### Eine Station im Modell

Jede Station legt fünf Dinge fest. Die Eulenwiese zeigt, wie das aussieht.

| Teil | Bedeutung | Eulenwiese |
| --- | --- | --- |
| Plätze | Wo jede Figur sitzt oder steht, in zwei Anordnungen (quer und hochkant). | Eule links, vier Gastplätze um die Decke, der Spieler vorn auf dem Kissen, von hinten gesehen |
| Quellen | Woher Dinge kommen. Jede Quelle ist ein Griff zum Ziehen und Antippen. | Drei Tabletts mit Bild und Wort, Keksdose mit Deckel |
| Ziele | Wohin Dinge kommen. | Der Platz vor jeder Figur, die Tabletts, die Stelle für Übriges |
| Dinge | Was bewegt wird. | Teller, Becher, Löffel, Kekse, Saftflasche |
| Wege | Wie Figuren sich bewegen. | Die Eule fliegt, Gäste laufen in kleinen Hüpfern von rechts herein |

### Figuren

Es gibt vier Rollen. Jede Figur hat eine eigene Stimme, und Gäste sprechen in Sprechblasen mit Bild statt Schrift.

| Rolle | Wer | Was die Rolle tut |
| --- | --- | --- |
| Gastgeberin | Eule | Handelt, denkt laut, bemerkt, fragt, zählt laut nach. Sie irrt sich nur beim Prüfen. |
| Spieler | Der Spieler, ein Dino (die Eule nennt ihn bei seinem eigenen Namen) | Antwortet, handelt selbst, wählt frei, schaut zu. Die Eule spricht ihn immer mit Namen an. |
| Gast | Hase, Bär, Igel, Fuchs | Kommt, grüßt, verteilt manchmal, bittet um etwas, beschwert sich, antwortet auf Fragen und irrt sich etwa jedes dritte Mal, räumt mit auf. |
| Störenfried | Krümel, die Maus | Kommt in der Eulenwiese noch nicht vor. Vorgesehen für U1 und P2c. |

Zwei Gäste sind von Anfang an da, in etwa jedem dritten Besuch drei. Der vierte kann als Überraschung dazukommen. Welche zwei es sind, wechselt reihum.

## Situationen: die Lagen eines Vorhabens

Eine Lage ist ein Moment, in dem jemand etwas braucht. Das Picknick hat vier Lagen, und in jeder kommt höchstens eine Stelle für den Spieler dran, oft gar keine. Dann macht die Eule die Lage laut selbst.

### Was eine Lage festlegt

| Teil | Bedeutung | Beispiel: Tisch decken |
| --- | --- | --- |
| Auslöser | Die Handlung oder das Ereignis, das die Lage eröffnet. | Die Eule sagt „Lass uns den Tisch decken.“ und geht zum Tablett. |
| Bedürfnis | Wer was braucht. Daraus kommt der Grund jeder Frage. | Jeder am Tisch braucht einen Becher. |
| Zahlen | Woher die Zahlen kommen. | Anzahl am Tisch: Gäste, Eule und Spieler, also 4 bis 6 |
| Stellen | Welche Stellen in dieser Lage möglich sind. | fünf, siehe Katalog |
| Ohne Stelle | Was die Eule tut, wenn heute keine Stelle passt. | „Ich hole die Becher. Wir sind vier.“ |
| Was wechselt | Was die Lage von Besuch zu Besuch anders macht. | Teller, Becher oder Löffel, reihum |

### Der Verlauf des Picknicks

Dieser Verlauf gehört nur zum Picknick. Jedes andere Vorhaben bekommt seinen eigenen, das Modell schreibt keine Reihenfolge vor.

1. **Ankunft.** „Hallo \[Spielername\]!“ Meist sagt die Eule an, wer kommt („Heute kommen der Hase und der Bär.“), die Gäste laufen nacheinander herein, einer grüßt. Etwa jedes dritte Mal sind sie einfach schon da.
2. **Lage Tisch decken.** Die Eule holt zuerst die Teller, wenn heute Becher oder Löffel das Thema sind. Dann kommt eine Stelle oder die Eule deckt selbst.
3. **Lage Kekse.** „Setzt euch! Zeit für Kekse.“ Der Deckel der Dose geht auf. Es verteilt die Eule, manchmal ein Gast, manchmal der Spieler ganz frei. Danach kommt höchstens eine Stelle.
4. **Essen.** „Guten Appetit!“ Alle essen, niemand fragt.
5. **Lage Beim Essen.** Vielleicht eine Überraschung: Ein Gast kommt, ein Gast geht oder die Eule nascht. Oft bittet ein Gast um noch einen Keks, und der Spieler gibt ihn.
6. **Aufessen.** Die Kekse verschwinden, ein Gast sagt „Das war lecker!“.
7. **Lage Aufräumen.** Immer gemeinsam und nacheinander: Jeder nimmt eine Sache, der Spieler wählt zuerst.
8. **Abschied.** „Tschüss \[Spielername\]! Bis zum nächsten Mal!“ oder die Gäste gehen mit zur nächsten Station.

In einem Besuch ist der Spieler höchstens sechsmal gewertet dran. Zwei Stellen folgen nie direkt aufeinander, dazwischen liegt immer eine Handlung.

### Überraschungen

Eine Überraschung ist ein Ereignis, das eine Lage mitten im Vorhaben öffnet. Sie verändert die Szene wirklich, und die Figuren müssen darauf reagieren.

| Überraschung | Was in der Szene passiert | Was daraus entsteht |
| --- | --- | --- |
| Gast kommt | Er läuft herein und fragt „Darf ich mitessen?“. | Einer mehr am Tisch, ihm fehlen Teller, Becher, Löffel und Kekse. |
| Gast geht | „Ich muss leider heim.“ Er läuft hinaus. | Einer weniger am Tisch. |
| Eule nascht | „Ich habe vier Kekse. Ich nasche zwei.“ | Auf ihrem Teller werden es weniger. |
| Gast will noch einen Keks | „Darf ich noch einen Keks?“ | Der Spieler gibt ihn, ohne Wertung. |
| Jemand wurde vergessen | „Oh! Mich habe ich ganz vergessen.“ oder „Bär, du hast mich vergessen!“ | Der Spieler hilft der Eule und gibt ihr Kekse. |

## Fähigkeiten und Perspektiven

Jede Stelle ist ein Paar aus einer Fähigkeit und einer Perspektive. Die Fähigkeit sagt, was der Spieler lernt. Die Perspektive sagt, wie er beteiligt ist, und sie braucht einen Auslöser in der Szene.

### Die fünf Perspektiven

| Perspektive | Kürzel | Auslöser in der Szene | Was der Spieler tut | Beispiel vom Picknick |
| --- | --- | --- | --- | --- |
| Machen | Ma | Es gibt Arbeit, und sie wird geteilt. | Er bewegt Dinge. Die Eule nennt, was zu tun ist. | „\[Spielername\], legst du jedem einen Löffel hin?“ |
| Erkennen | Er | Jemand muss etwas wissen, um weiterzumachen. | Er sagt, was er sieht. | „\[Spielername\], wie viele fehlen noch?“ |
| Vorhersagen | Vo | Man muss sich festlegen, bevor man es sieht. | Er legt sich fest, die Szene zeigt danach, ob es passt. | „\[Spielername\], wie viele Becher brauchen wir?“ |
| Prüfen | Pr | Die Eule oder ein Gast hat etwas behauptet oder getan und ist unsicher. | Er sagt Ja oder Nein. | „Ich nehme fünf Teller. Passt das, \[Spielername\]?“ |
| Anwenden | An | Die Arbeit ist klar, die Zahl nennt niemand. | Er entscheidet selbst, wie viele, und handelt. | „\[Spielername\], holst du die Becher?“ |

Dazu kommt **Zuschauen**. Es ist keine Perspektive und wird nie gewertet. Alles Neue macht die Eule einmal laut vor, und was der Spieler sicher kann, übernimmt sie wieder selbst.

### Fähigkeiten

Der Katalog hat 39 Fähigkeiten in vier Bereichen: Zahl und Menge (Z1 bis Z21), Muster und Sortieren (M1 bis M7), Raum und Form (R1 bis R6), Größen und Messen (G1 bis G5). Die Eulenwiese nutzt acht davon. Die Zuordnung zu den Nummern des Katalogs in der zweiten Spalte ist meine Lesart, im Entwurf stehen nur die Namen.

| Fähigkeit in der Eulenwiese | Im Katalog | Perspektiven, die es am Picknick gibt |
| --- | --- | --- |
| Anzahl geben | Z5 | Vorhersagen, Anwenden, Machen |
| Anzahl bestimmen | Z6 | Erkennen |
| Eins-zu-eins | Z4 | Machen |
| Fehlender Teil | Z15 | Erkennen |
| Mengen vergleichen | Z8 (und Z1) | Erkennen, Prüfen |
| Eins mehr, eins weniger | Z9 | Erkennen, Vorhersagen |
| Wegnehmen | Z17 | Vorhersagen |
| Sortieren | M1 | Machen, Prüfen |

Eine Fähigkeit gilt erst als sicher, wenn sie an zwei verschiedenen Stationen gelingt. Deshalb braucht jede Fähigkeit mindestens zwei Lagen in der Welt, die sie tragen.

## Fragen: der Katalog der Stellen

Die Eulenwiese hat 17 Stellen in vier Lagen. 15 davon haben in Fassung 12 eine Kennung, kekse-frei und auf-wieviel benenne ich hier neu. Jede Stelle ist nach demselben Bauplan beschrieben, und die Sätze stehen hier schon mit dem Namen des Spielers, wie Regel G1 es verlangt.

### Bauplan einer Stelle

| Feld | Bedeutung |
| --- | --- |
| Kennung | Lage und Perspektive, zum Beispiel tisch-vo. Sie ändert sich nie, weil der Lernstand daran hängt. |
| Handlung davor | Was die Eule oder ein Gast tut, bevor die Frage kommt. Ohne sie gibt es die Stelle nicht. |
| Satz | Die Frage oder Bitte an den Spieler, mit Namen, dazu zwei bis drei Umformulierungen. |
| Fähigkeit und Perspektive | Wofür die Antwort zählt. |
| Antwortart | Karten, Daumen, Antippen in der Szene oder Ziehen. |
| Folge | Was die Szene nach einer richtigen, einer falschen und keiner Antwort zeigt. |
| Gast | Ob die Eule diese Stelle auch einem Gast geben kann. |
| Vormachen | Wie die Eule die Stelle beim ersten Mal selbst zeigt. |

Nach einer richtigen Antwort tut die Eule einfach, was der Spieler gesagt hat, und arbeitet weiter. Das steht in den Tabellen nicht noch einmal.

### Lage Tisch decken

| Stelle | Handlung davor | Satz an den Spieler | Lernt | Antwort | Nach einer falschen Antwort |
| --- | --- | --- | --- | --- | --- |
| tisch-vo | „Ich hole die Becher.“ Die Eule fliegt zum Tablett und bleibt stehen. | „\[Spielername\], wie viele Becher brauchen wir?“ | Anzahl geben, Vo | drei Zahlenkarten | Sie bringt genau so viele. Zu wenige: Die leeren Plätze leuchten, „Du und der Hase, ihr habt keinen Becher. Ich hole sie.“ Am Tablett fragt sie nach (tisch-er). Zu viele: „Ein Becher ist übrig. Vielleicht kommt noch jemand?“ |
| tisch-pr | Wie oben. Die Eule nennt selbst eine Zahl, die in der Hälfte der Fälle stimmt. | „Ich nehme fünf Becher. Passt das, \[Spielername\]?“ | Mengen vergleichen, Pr | Daumen | Ja zu einer falschen Zahl: Sie bringt fünf, der Tisch zeigt es. Nein zu einer richtigen Zahl: „Ich zähle nach. Doch, fünf.“ |
| tisch-an | Die Teller liegen schon, die Eule bleibt sitzen. | „\[Spielername\], holst du die Becher?“ | Anzahl geben, An | Becher vom Tablett ziehen oder antippen, dann „Fertig“ | Wie bei tisch-vo: Es fehlt einer oder es bleibt einer übrig. |
| tisch-ma | Die Eule zeigt auf das Tablett. | „\[Spielername\], legst du jedem einen Löffel hin?“ | Eins-zu-eins, Ma | vom Tablett auf jeden Platz ziehen oder den Platz antippen | Zweimal derselbe Platz: „Da liegt schon einer.“ Hört der Spieler auf: „Ich mache den Rest.“ |
| tisch-er | „Ich hole die Becher. Zwei kann ich auf einmal tragen.“ Sie bringt zwei, sieht, wem einer fehlt, sagt es und geht zurück zum Tablett. | „\[Spielername\], wie viele brauche ich noch?“ | Fehlender Teil, Er | Karten 1, 2, 3 | Sie bringt so viele. „Oh, es fehlt immer noch was.“ Den Rest regelt sie ohne neue Frage. |

### Lage Kekse

| Stelle | Handlung davor | Satz an den Spieler | Lernt | Antwort | Nach einer falschen Antwort |
| --- | --- | --- | --- | --- | --- |
| kekse-frei | Der Deckel geht auf. Beim ersten Mal zieht die Eule einen Keks auf ihren Teller. | „\[Spielername\], kannst du die Kekse verteilen?“ | nichts, nie gewertet | Kekse aus der Dose auf Teller ziehen oder Teller antippen | Es gibt kein Falsch. Nur wer gar keinen hat, sagt: „Ich habe keinen Keks!“ |
| kekse-geben | Wer verteilt hat, hat die Eule vergessen: „Oh! Mich habe ich ganz vergessen.“ | „\[Spielername\], gib mir drei Kekse, bitte.“ | Anzahl geben, Ma | Kekse auf den Teller der Eule ziehen, dann „Fertig“ | Zu wenige: „Das sind zwei. Ich nehme mir noch einen.“ Zu viele: „Oh, vier! Einer ist zu viel.“ Er wandert zurück in die Dose. |
| kekse-wieviel | Die Eule zählt ihren Teller laut: „Eins, zwei. Ich habe zwei Kekse.“ | „Und du, \[Spielername\]? Wie viele hast du?“ | Anzahl bestimmen, Er | drei Zahlenkarten | Sie zählt die Kekse des Spielers laut, Keks für Keks: „Du hast drei.“ |
| kekse-wermehr | Hat ein Gast gleich viele wie die Eule: „Ich nehme mir noch einen.“ | „\[Spielername\], wer hat mehr, der Hase oder ich?“ | Mengen vergleichen, Er | einen der beiden Teller antippen | Sie zählt beide Teller laut: „Der Hase hat drei. Ich habe zwei.“ |
| kekse-gleich | Die Kekse sind verteilt, alle schauen auf ihre Teller. | „\[Spielername\], haben alle gleich viele?“ | Mengen vergleichen, Pr | Daumen | Sie zählt den kleinsten und den größten Teller: „Hier sind es weniger. Und hier mehr.“ |

### Lage Beim Essen

| Stelle | Handlung davor | Satz an den Spieler | Lernt | Antwort | Nach einer falschen Antwort |
| --- | --- | --- | --- | --- | --- |
| ueber-kommt | Ein Gast läuft herein. „Oh, da kommt der Igel! Wir waren vier.“ | „\[Spielername\], wie viele sind wir jetzt?“ | Eins mehr, Er | drei Zahlenkarten | „Dann hole ich zwei Teller dazu.“ Sie holt so viele, wie die Antwort sagt. Einer bleibt übrig, oder der Igel sitzt ohne Teller da. |
| ueber-kommt-vo | Der Gast ist noch nicht zu sehen. | „Der Igel kommt gleich. Wie viele sind wir dann, \[Spielername\]?“ | Eins mehr, Vo | drei Zahlenkarten | Der Igel kommt: „Da ist der Igel. Jetzt sind wir fünf.“ Dann zählt sie alle laut. |
| ueber-geht | „Ich muss leider heim.“ Der Gast läuft hinaus. | „Wir waren fünf. Wie viele sind wir jetzt, \[Spielername\]?“ | Eins weniger, Er | drei Zahlenkarten | Sie zählt alle laut: „Einer ist gegangen. Wir sind vier.“ |
| ueber-nascht | „Ich habe vier Kekse. Ich nasche zwei.“ | „\[Spielername\], wie viele bleiben dann?“ | Wegnehmen, Vo | drei Zahlenkarten | Sie isst zwei, „Lecker!“, und zählt den Rest: „Es sind noch zwei da.“ |

### Lage Aufräumen

| Stelle | Handlung davor | Satz an den Spieler | Lernt | Antwort | Nach einer falschen Antwort |
| --- | --- | --- | --- | --- | --- |
| auf-sort | „Wir räumen nacheinander auf. Jeder nimmt eine Sache.“ Der Spieler wählt frei, was er wegräumt. Ein Gast räumt zuerst, damit der Spieler sieht, wie es geht. | „Jetzt du, \[Spielername\].“ | Sortieren, Ma | Teile auf ein Tablett ziehen oder erst das Teil, dann das Tablett antippen | „Moment mal. Das ist doch ein Löffel. Der liegt auf dem Becher-Tablett. Wo gehört er hin?“ Der Spieler legt ihn selbst um. |
| auf-pr | „Ich fange schon mal an.“ Die Eule legt einen Löffel aufs Becher-Tablett. | „Passt das so, \[Spielername\]?“ | Sortieren, Pr | Daumen | „Das ist doch ein Löffel. Er gehört aufs Löffel-Tablett.“ Sie legt ihn um. Dann: „\[Spielername\], machst du weiter?“ |
| auf-wieviel | Ein Gast oder die Eule hat seine Sorte Stück für Stück weggetragen. | „\[Spielername\], wie viele Becher hat der Hase weggeräumt?“ | Anzahl bestimmen, Er | drei Zahlenkarten | Die Eule nennt die Zahl. Diese Stelle kommt nur manchmal und hat in Fassung 12 noch keine eigene Kennung. |

Bei jeder Stelle gilt für die Stille dasselbe: Die Eule sagt „Ich zähle mal.“ oder „Ich helfe dir.“ und macht es selbst.

## Umformulierungen

Jede Stelle hat zwei bis drei Sätze mit genau derselben Bedeutung. So kann dieselbe Stelle öfter kommen, ohne nach Übung zu klingen. Die Sätze stammen aus Fassung 12, den Namen habe ich nach Regel G1 ergänzt.

### Regeln für Sätze

1. Gleiche Bedeutung und gleiche Antwortart. Sonst misst der Satz etwas anderes.
2. Der Name des Spielers steht in jedem Satz, der etwas von ihm will, am Anfang oder am Ende.
3. Höchstens zehn Wörter ohne den Namen, keine verneinten Fragen.
4. Beim ersten Mal kommt der einfachste Satz. Die anderen erst, wenn der Spieler die Stelle einmal richtig hatte.
5. Nie zweimal derselbe Satz am selben Tag.
6. Ein Satz darf nur sagen, was in der Szene gerade stimmt. „Wie viele muss ich noch holen?“ geht nur, wenn die Eule wirklich am Tablett steht.

### Sätze an den Spieler

| Stelle | Satz 1 | Satz 2 | Satz 3 |
| --- | --- | --- | --- |
| tisch-vo | „\[Spielername\], wie viele Becher brauchen wir?“ | „\[Spielername\], wie viele Becher soll ich holen?“ | „Wie viele Becher muss ich tragen, \[Spielername\]?“ |
| tisch-pr | „Ich glaube, wir brauchen fünf Becher. Stimmt das, \[Spielername\]?“ | „Ich nehme fünf Becher. Passt das, \[Spielername\]?“ | „Ich nehme fünf. Reicht das genau, \[Spielername\]?“ |
| tisch-an | „\[Spielername\], holst du die Becher?“ | „\[Spielername\], kannst du die Becher holen?“ | „Magst du die Becher holen, \[Spielername\]?“ |
| tisch-ma | „\[Spielername\], legst du jedem einen Löffel hin?“ | „\[Spielername\], verteilst du die Löffel?“ | „Hilfst du mir, \[Spielername\]? Jeder braucht einen Löffel.“ |
| tisch-er | „\[Spielername\], wie viele brauche ich noch?“ | „\[Spielername\], wie viele muss ich noch holen?“ | „Wie viele Becher brauche ich noch, \[Spielername\]?“ |
| kekse-geben | „\[Spielername\], gib mir drei Kekse, bitte.“ | „\[Spielername\], ich möchte drei Kekse.“ | „Kann ich drei Kekse haben, \[Spielername\]?“ |
| kekse-wieviel | „Und du, \[Spielername\]? Wie viele hast du?“ | „Wie viele hast du denn, \[Spielername\]?“ | „Und wie viele liegen bei dir, \[Spielername\]?“ |
| kekse-wermehr | „\[Spielername\], wer hat mehr, der Hase oder ich?“ | „\[Spielername\], hat der Hase mehr oder ich?“ |  |
| kekse-gleich | „\[Spielername\], haben alle gleich viele?“ | „\[Spielername\], hat jeder gleich viele?“ | „Ist das gerecht verteilt, \[Spielername\]?“ |
| ueber-kommt | „\[Spielername\], wie viele sind wir jetzt?“ | „Und jetzt, \[Spielername\]? Wie viele sind wir?“ |  |
| ueber-kommt-vo | „Der Igel kommt gleich. Wie viele sind wir dann, \[Spielername\]?“ | „Gleich kommt noch der Igel. Wie viele sind wir dann, \[Spielername\]?“ |  |
| ueber-geht | „Wir waren fünf. Wie viele sind wir jetzt, \[Spielername\]?“ | „Jetzt ist einer weg. Wie viele sind noch da, \[Spielername\]?“ |  |
| ueber-nascht | „\[Spielername\], wie viele bleiben dann?“ | „\[Spielername\], wie viele habe ich dann noch?“ |  |
| auf-sort | „\[Spielername\], hilfst du mir beim Einpacken?“ | „\[Spielername\], packen wir zusammen ein?“ | „Komm, \[Spielername\], wir räumen zusammen auf.“ |
| auf-pr | „Passt das so, \[Spielername\]?“ | „Gehört das hierher, \[Spielername\]?“ |  |

### Sätze ohne Frage

Auch was die Eule beim Handeln sagt, wechselt. Steht ein Name darin, ist genau diese Figur gemeint. Ohne Namen ist es lautes Denken.

| Moment | Sätze |
| --- | --- |
| Decken beginnt | „Lass uns den Tisch decken.“ · „Komm, wir decken den Tisch.“ · „Zuerst decken wir den Tisch.“ |
| Kekse beginnen | „Setzt euch! Zeit für Kekse.“ · „Jetzt gibt es Kekse!“ · „Wer hat Hunger? Es gibt Kekse.“ |
| Die Eule stutzt | „Oh, hier stimmt was nicht.“ · „Nanu? Moment mal.“ · „Da passt was nicht.“ |
| Die Eule überlegt | „Mal sehen.“ · „Moment, ich schaue mal.“ · „Warte mal.“ |
| Frage an einen Gast | „Was meinst du, Bär?“ · „Bär, weißt du es?“ |
| Der Spieler prüft den Gast | „Stimmt das, \[Spielername\]?“ · „Hat der Bär recht, \[Spielername\]?“ |
| Abschied | „Tschüss \[Spielername\]! Bis zum nächsten Mal!“ · „Tschüss! Das war schön, \[Spielername\].“ |

## Handlungen

Handlungen tragen das Vorhaben. Ein Besuch, in dem der Spieler nichts antippt, läuft trotzdem von der Ankunft bis zum Abschied durch, weil die Eule und die Gäste alles selbst tun können.

### Was die Figuren tun

| Figur | Handlung | So sieht man es | Wozu sie dient |
| --- | --- | --- | --- |
| Eule | ankündigen | „Ich hole die Becher.“ | Der Spieler weiß, was gleich passiert. |
| Eule | hingehen und kurz stehen | Sie fliegt zum Tablett und neigt den Kopf. | Hier entsteht die Frage. |
| Eule | holen, tragen, hinstellen | Ein Stapel fliegt mit ihr zur Decke, dann ein Teil nach dem anderen an seinen Platz. | Die Antwort wird in der Szene sichtbar. |
| Eule | stutzen und zeigen | „Oh, hier stimmt was nicht.“ Gelbe Ringe an den leeren Plätzen. | Die Folge wird bemerkt, bevor jemand fragt. |
| Eule | sagen, wem etwas fehlt | „Du und der Hase, ihr habt keinen Becher.“ | Aus der Folge wird ein Bedürfnis. |
| Eule | laut zählen | Jedes Ding hüpft kurz: „Eins … zwei … drei.“ | Hilfe nach einem Fehler oder nach Stille, und Vormachen. |
| Eule | vormachen | Sie zeigt eine neue Stelle einmal selbst, mit gelbem Ring und Karte. | Neues sieht der Spieler zuerst nur an. |
| Eule | naschen, sich vergessen | Kekse verschwinden von ihrem Teller. Ihr Teller bleibt leer. | Öffnet eine Lage. |
| Gast | kommen und gehen | Er läuft in kleinen Hüpfern herein oder hinaus. | Die Zahl am Tisch ändert sich. |
| Gast | sprechen | Sprechblase mit seinem Gesicht und einem Bild: Hand, Keks, Haus, Zahl, Daumen. | Kinder, die nicht lesen, verstehen ihn. |
| Gast | nachdenken und antworten | Denkblase mit drei Punkten, zwei bis drei Sekunden, dann die Antwort. | Er braucht so lange wie ein Kind. |
| Gast | verteilen | Er geht zur Dose und legt Keks für Keks auf die Teller. | Der Spieler sieht die Steuerung bei einer anderen Figur. |
| Gast | bitten und sich beschweren | „Darf ich noch einen Keks?“ · „Ich habe keinen Keks!“ | Der Spieler wird gebraucht. |
| Gast | mit aufräumen | Er trägt seine Sorte Stück für Stück aufs Tablett. | Aufräumen ist Arbeit von allen. |

### Was der Spieler tun kann

| Handlung | So geht es | Wo |
| --- | --- | --- |
| Zahlenkarte wählen | Drei Karten mit Punktbild und Ziffer, meist eine weniger, die richtige und eine mehr. | alle Wie-viele-Fragen |
| Daumen zeigen | Daumen hoch oder runter. | alle Prüf-Fragen |
| In der Szene antippen | Ein gelber Ring pulsiert um jedes mögliche Ziel. | „Wer hat mehr?“ |
| Ziehen | Ein Ding von der Quelle nehmen und auf ein Ziel legen. Antippen des Ziels zählt genauso. | holen, hinlegen, verteilen, Keks geben, sortieren |
| „Fertig“ sagen | Ein Knopf erscheint, sobald der Spieler mindestens ein Ding bewegt hat. | überall, wo der Spieler selbst bestimmt, wie viele |
| Frei wählen | Eine Auswahl ohne richtige Antwort. | Kekse frei verteilen, die eigene Aufräum-Sorte |
| Nichts tun | Nach 12 bis 15 Sekunden macht die Eule weiter. | überall |

Noch nicht gebaut, aber in den Regeln für das Picknick beschlossen: Der Spieler tippt die Eule an, und sie wiederholt ihre Frage oder zählt laut vor. Das ist Hilfe und kein Fehler.

## Wer antwortet und wie die Eule wählt

An jeder Stelle ist genau eine von vier Besetzungen dran, und die Eule wählt Stellen nach dem, was der Spieler gerade lernt. Die Zahlen unten stehen so in Fassung 12.

### Wer dran ist

| Besetzung | Wann | Ablauf | Zählt für den Spieler |
| --- | --- | --- | --- |
| Die Eule macht es vor | Wenn der Spieler die Stelle noch nie gesehen hat, höchstens einmal pro Besuch. | „Mal sehen.“ Sie zählt laut, die richtige Karte leuchtet: „Ich glaube, vier.“ | nein |
| Spieler | Sonst der Normalfall. | Die Eule nennt den Namen des Spielers und wartet. | ja, die erste Antwort |
| Ein Gast | Bei Stellen, die ein Gast beantworten kann, in etwa 4 von 10 Fällen. | „Bär, weißt du es?“ Er denkt nach und antwortet. Jedes dritte Mal irrt er sich, und die Szene zeigt die Folge. | nein |
| Ein Gast, dann prüft der Spieler | Bei denselben Stellen in etwa 1 bis 2 von 10 Fällen. | Der Gast antwortet. „Hat der Bär recht, \[Spielername\]?“ Der Spieler zeigt den Daumen. | ja, als Prüfen |

Sagt der Spieler zu einer falschen Antwort des Gastes Ja, zeigt die Szene die Folge. Sagt er Nein, nimmt die Eule die richtige Antwort: „Stimmt, das passt nicht. Gut, dass du aufpasst.“ Ein Gast bekommt nur Stellen, bei denen er etwas wissen kann. Alles, was der Spieler mit den Händen tut, bleibt bei dem Spieler.

### Wie die Eule wählt

1. **Lücken des Tages.** Am Anfang des Besuchs wählt sie höchstens drei Fähigkeiten, gewichtet nach Bedarf. Eine offene Fähigkeit, die drei Besuche nicht drankam, ist sicher dabei.
2. **Pro Lage höchstens eine Stelle.** In Frage kommen nur Stellen, deren Fähigkeit heute eine Lücke ist.
3. **Gewichtet würfeln.** Jede mögliche Stelle bekommt einen Wert, dann entscheidet das Los. So verläuft jeder Besuch anders, und Wichtiges kommt trotzdem am häufigsten.
4. **Keine Stelle passt.** Dann macht die Eule die Lage laut selbst. Aufräumen ist immer dabei, auch ohne Lücke.

| Teil des Werts | Wert |
| --- | --- |
| Bedarf der Fähigkeit | 1 wenn neu oder keine der letzten vier Antworten richtig, 0,7 bei einer, 0,4 bei zwei, 0,25 bei drei. 0 wenn sicher (drei von vier richtig, an zwei Besuchen), 0,5 nach vier Besuchen Pause. |
| Abstand | 0 wenn Fähigkeit und Perspektive heute schon dran waren, 0,3 wenn beim letzten Besuch, sonst 1. |
| Perspektive | 0,5 wenn dieselbe Perspektive wie beim letzten Mal, sonst 1. |
| Abnutzung | 1 geteilt durch 1 plus die Zahl der letzten fünf Besuche, in denen die Stelle vorkam. |
| Erfolgsband | Mal 1,5 für Leichteres, wenn zuletzt weniger als 7 von 10 gelangen. Mal 1,5 für Schwereres, wenn mehr als 9 von 10 gelangen. Daumen und Antippen zählen dabei nur halb, weil man raten kann. |

Der Eltern-Blick in der Eulenwiese zeigt diese Werte für jeden Besuch. Der Spieler sieht davon nichts.

## Erweiterung: neue Stationen nach demselben Muster

Eine neue Station entsteht in sieben Schritten, und der erste ist nie eine Frage. Die Daten im Repository liefern dafür schon Anlass, Lagen und Fähigkeiten, es fehlen Handlungen, Folgen und Umformulierungen.

### So wird eine Station gebaut

1. **Szene.** Plätze, Quellen, Ziele und Dinge festlegen, in zwei Anordnungen.
2. **Verlauf.** Aufschreiben, was die Figuren von der Ankunft bis zum Abschied tun, ganz ohne den Spieler. Dieser Verlauf muss allein schon eine kleine Geschichte sein.
3. **Lagen.** Im Verlauf die Momente markieren, in denen jemand etwas braucht oder etwas nicht stimmt.
4. **Stellen.** Je Lage die Stellen nach dem Bauplan ausfüllen: Handlung davor, Satz mit Namen, Fähigkeit und Perspektive, Antwortart, Folge.
5. **Folgen.** Für jede Stelle prüfen: Sieht man eine falsche Antwort in der Szene, ohne dass jemand etwas sagt? Wenn nicht, ist es keine Stelle.
6. **Umformulierungen.** Zwei bis drei Sätze je Stelle, dazu die Sätze der Eule ohne Frage.
7. **Steuerung.** Für jede Bewegung festlegen, welche Figur sie dem Spieler vormacht.

### Was im Repository schon da ist

| Im Modell | Im Repository | Was noch fehlt |
| --- | --- | --- |
| Station | 7 Plätze | nichts |
| Vorhaben | 23 Vorhaben mit Anlass, Reihenfolgen und Ende | der Verlauf als Handlungen der Figuren |
| Lage | 133 Schritte mit einem Satz, was in der Welt passiert | Auslöser, und was die Eule ohne Stelle tut |
| Stelle | 275 Paare aus Fähigkeit und Perspektive an den Schritten, 149 Fragen im Katalog | Handlung davor, Name des Spielers, ob ein Gast antworten kann |
| Umformulierung | ein Satz je Frage | zwei weitere je Stelle |
| Folge | 6 Folgefragen („Wie viele fehlen noch?“) | die sichtbare Folge für jede andere Stelle |

### Eine Stelle je Vorhaben, als Muster

Die Tabelle zeigt für jedes weitere Vorhaben eine Stelle im neuen Stil. Anlass, Fähigkeit und Perspektive stammen aus den Daten. Handlung, Satz und Folge sind mein Vorschlag und noch nicht mit dir abgestimmt.

| Vorhaben | Handlung davor | Satz an den Spieler | Lernt | Folge, die man sieht |
| --- | --- | --- | --- | --- |
| K1 Wer kommt mit? | Die Eule zählt die Freunde auf der Bank laut und vergisst sich selbst. | „\[Spielername\], habe ich an alle gedacht?“ | Eins-zu-eins, Pr | Sie nimmt einen Apfel zu wenig mit auf den Weg. Am Ende hat sie selbst keinen. |
| P3 Saft einschenken | Die Eule schenkt in einen hohen und einen breiten Becher ein. Der Fuchs: „Der Hase hat mehr!“ | „\[Spielername\], wer hat mehr Saft?“ | Inhalt vergleichen, Er | Beide Becher werden in zwei gleiche umgeschüttet. Jetzt sieht man es. |
| P5 Schmuck fürs Fest | Die Eule hängt Wimpel nach dem Plan auf und hält mit einem in der Hand inne. | „\[Spielername\], welcher kommt jetzt?“ | Muster fortsetzen, Vo | Sie hängt den gewählten auf. Neben dem Plan sieht man, dass die Reihe anders ist. |
| P6 Äpfel pflücken | Die Kiste hat zehn Fächer. Die Eule legt Apfel um Apfel hinein und steht dann vor dem Baum. | „\[Spielername\], wie viele fehlen noch?“ | Fehlender Teil, An | Sie pflückt so viele. Fächer bleiben leer, oder Äpfel liegen daneben. |
| H1 Essen zu Hause | Alle setzen sich nacheinander. Der Igel bleibt stehen: „Ich habe keinen Stuhl!“ | „\[Spielername\], wie viele Stühle fehlen?“ | Unterschied, An | Die Eule holt so viele aus dem Zimmer. Einer steht noch, oder ein Stuhl bleibt leer. |
| H2 Kinderzimmer aufräumen | Die Eule stellt die Kisten für Klötze, Autos und Bälle hin und nimmt selbst die Autos. | „\[Spielername\], räumst du die Klötze ein?“ | Sortieren, Ma | Ein Ball in der Klötze-Kiste rollt wieder heraus, der Deckel geht nicht zu. |
| H3 Eier für den Kuchen | Das Rezept zeigt vier Eier als Bild. Die Eule stellt die Schüssel hin. | „\[Spielername\], holst du die Eier?“ | Anzahl geben, An | Die Eier legen sich auf die Bilder im Rezept. Ein Bild bleibt leer, oder ein Ei liegt daneben. |
| S1 Anstellen | Vor der Rutsche stehen drei Tiere. Die Eule stellt sich hinten an. | „\[Spielername\], wer ist der Erste?“ | Ordnungszahlen, Er | Das gewählte Tier geht zur Leiter. Der wirklich Erste ruft: „Ich war zuerst da!“ |
| S2 Eisstand | Die Eule zieht den Zettel mit der Vier. Die Verkäuferin ruft: „Die Drei!“ | „\[Spielername\], sind wir dran?“ | Ziffern, Er | Die Eule geht vor. „Ihr habt die Vier. Erst kommt die Drei.“ |
| S3 Hüpfkästchen | Die Eule steht auf der Zwei und würfelt eine Drei. | „\[Spielername\], wo lande ich?“ | Zahlenbahn, Vo | Das Feld des Spielers bleibt markiert. Die Eule hüpft drei Felder und landet daneben. |
| S4 Wippe und Sandkasten | Der Bär und der Hase klettern auf die Wippe, die Eule hält sie noch fest. | „\[Spielername\], welche Seite geht runter?“ | Gewicht vergleichen, Vo | Sie lässt los, die Wippe kippt. |
| T1 Enten füttern | Die Enten schwimmen heran. Die Eule nimmt das Brot: „Jede bekommt ein Stück.“ | „\[Spielername\], wie viele Stücke brauche ich?“ | Anzahl geben, An | Sie wirft so viele. Eine Ente geht leer aus und quakt, oder ein Stück treibt davon. |
| T2 Über den Graben | Die Eule hebt einen Stock auf und hält ihn vor den Graben. | „\[Spielername\], reicht der?“ | Länge vergleichen, Vo | Sie legt ihn hin. Er liegt drüber, oder er fällt ins Wasser. |
| W1 Brücke bauen | Die Eule legt Steine nach dem Bauplan ins Geländer. Eine Lücke bleibt. | „\[Spielername\], welcher Stein fehlt hier?“ | Lücke finden, Ma | Der falsche Stein wackelt in der Lücke. |
| B1 Baumhaus: erst aufräumen | Die Kugeln rollen in ihre Kiste mit zehn Mulden. Eine Mulde bleibt leer. | „\[Spielername\], wie viele Kugeln fehlen?“ | Fehlender Teil, Er | Die Eule sucht so viele unter dem Bett. |
| B2 Baumhaus: spielen | Nach dem Memory legt jeder seine Paare vor sich hin. | „\[Spielername\], wer hat mehr Paare?“ | Mengen vergleichen, Er | Die Paare werden nebeneinander gelegt, Paar an Paar. |
| U1 Krümel versteckt sich | Ein Gast fragt: „Wo ist Krümel?“ Die Eule: „Ich habe sie unter der Bank gesehen.“ | „\[Spielername\], schaust du nach?“ | Lage: auf, unter, neben, An | Der Spieler tippt einen Ort an. Dort ist nichts, und Krümel kichert unter der Bank. |

P1, P2a, P2b und P4 fehlen in dieser Tabelle, weil sie in der Eulenwiese schon gebaut sind. P2c und P2d passen als weitere Lagen in dasselbe Picknick.

## Der Tag: nächste Station, Baumhaus und Einladung

Drei Teile aus dem bisherigen Entwurf bleiben im neuen Modell unverändert: die Regel für die nächste Station, das Baumhaus und die Einladung zum Spiel. Sie stehen über den Vorhaben und verbinden die Besuche zu einem Tag.

### Auswahl der nächsten Station

Nach jedem Vorhaben geht es an einen anderen Platz. Wer wählt, wechselt.

1. Das Kind wählt den ersten Weg des Tages am Wegweiser.
2. Danach wählt die Eule, dann wieder das Kind, immer im Wechsel.
3. Die Station, an der man gerade ist, steht nie zur Wahl.
4. Die Eule wählt die Station, an der für das Kind am meisten zu lernen ist. Vorrang hat, was seit vier Spieltagen wartet, und was an einer zweiten Station noch gelingen muss.
5. Sie nennt dafür einen Wunsch aus der Welt: „Ich möchte zum Teich. Die Enten warten bestimmt.“ Dazu sagt sie immer: „Nächstes Mal bist du dran.“
6. Bei jeder dritten eigenen Wahl bietet sie zwei Wege an, und das Kind wählt.
7. Führt der Weg über den Bach und ist die Brücke kaputt, gibt es dort erst das Vorhaben an der Brücke.
8. Das Zuhause wählt die Eule nur, wenn dort eindeutig am meisten zu lernen ist. Nach jedem Besuch dort fragt sie, ob das Kind bleibt oder noch einmal hinausgeht.

Die genauen Werte stehen in der [Heuristik der Fragenauswahl](https://claude.ai/artifact/Ejbi98bSVQjLjzznzFZZi8), Abschnitt „Die Ebene darüber“.

### Das Baumhaus

Das Baumhaus ist die geheime Station. Es steht nicht am Wegweiser, und man kommt nur auf Einladung der Eule hin.

| Teil | Regel |
| --- | --- |
| Wer dort ist | Nur die Eule und der Spieler, keine Gäste. |
| Was dort ist | Spielkisten, Kugelautomat, Memory, Perlen. |
| Ablauf | Erst aufräumen (B1), dann ein kurzes Spiel gegen die Eule, danach wegräumen (B2). |
| Spiele | Kugelautomat, Memory und Perlen, jedes Mal ein anderes, in fester Reihenfolge je Kind. |
| Schwierigkeit | Memory mit 3 oder 6 Paaren, Kugelautomat bis 5 oder bis 10. Sie steigt nach einem Sieg des Kindes und sinkt nach einer Niederlage. Dreijährige spielen immer leicht. |
| Die Eule | Sie spielt nicht perfekt. Es gibt keine Spiele auf Zeit, keine Punkte und keine Sticker. |
| Fragen | Das Spiel selbst wertet nie. Im Gespräch entstehen höchstens zwei Fragen aus dem Spiel, und nur sie zählen für den Lernstand: „Wer hat mehr Paare?“, „Wie viele mehr?“, „Wie viele Perlen habe ich geklaut?“ |

Für das Baumhaus gelten alle globalen Regeln. Auch dort nennt die Eule den Namen des Spielers, wenn er dran ist, und auch dort entsteht eine Frage nur aus dem, was gerade im Spiel passiert ist.

### Die Einladung zum Spiel

Die Einladung ist eine Überraschung und keine Belohnung. Sie hängt nie davon ab, wie das Kind geantwortet hat.

| Teil | Regel |
| --- | --- |
| Wann | Nur am Ende, wenn das Kind von selbst heimgeht. |
| Wie oft | Nach der ersten Sitzung eines Tages immer, nach jeder weiteren mit einem Drittel Wahrscheinlichkeit. |
| Nie | Wenn die Eule müde ist, also wenn die Zeit um ist. |
| Satz der Eule | „\[Spielername\], ich habe ein Geheimnis. Spielst du mit mir im Baumhaus?“ Bisher begann der Satz mit „Psst!“. Das Wort fällt weg, weil die Sprachausgabe es buchstabieren würde. |
| Antwort | Ja oder Nein. Nur bei Ja geht es ins Baumhaus, bei Nein endet der Tag ohne Nachfrage. |
| Dauer | Es bleibt bei einem kurzen Spiel. Danach ist der Tag zu Ende. |

## Offene Punkte

Fünf Dinge sind nicht entschieden. Ich habe bei keinem geraten.

- [ ] **Namensregel in der Eulenwiese.** Erledigt: Seit Fassung 13 nennt die Eule den Namen des Spielers bei jeder Frage und Bitte. Die Wortstellung im Spiel weicht an einigen Stellen leicht von den Sätzen in diesem Modell ab.
- [ ] **Welche Tiere sind Gäste?** Die Eulenwiese hat Hase, Bär, Igel und Fuchs, und der Dino ist der Spieler. Der ältere Weltentwurf nennt Bär, Hase, Einhorn, Dino, Katze und Roboter. Das Modell folgt der Eulenwiese.
- [ ] **Ein Vorhaben oder mehrere?** In der Eulenwiese ist das Picknick ein einziges Vorhaben mit vier Lagen. Im Repository sind Decken, Kekse und Aufräumen getrennte Vorhaben. Das Modell folgt der Eulenwiese. Für die anderen Stationen heißt das: pro Station ein Besuch, der mehrere der 23 Vorhaben als Lagen enthält.
- [ ] **Wie oft ist der Spieler dran?** Beschlossen waren zwei bis vier Stellen pro Besuch. Fassung 12 erlaubt bis zu sechs. Das Modell nennt die sechs als Obergrenze.

* [ ] **Ein gemeinsamer Lernstand.** Die Stationswahl rechnet mit dem Lernstand des Repositorys (39 Fähigkeiten), die Eulenwiese mit ihrem eigenen (8 Fähigkeiten). Damit die Regel für die nächste Station auch für die Eulenwiese gilt, müssen beide zusammengeführt werden.

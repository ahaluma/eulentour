# Heuristik der Fragenauswahl


Die Eule wählt Fragen in drei Stufen: erst höchstens drei Fähigkeiten für den Besuch, dann je Lage höchstens eine Frage per gewichtetem Los, dann wer sie beantwortet. Alles hier ist aus dem Code der [Eulenwiese](https://claude.ai/artifact/2Uem55LgzTDdHLg1pS8Zx5), Fassung 13, abgelesen. Gegenüber Fassung 12 hat sich an der Auswahl nichts geändert, neu ist nur der Name des Spielers in den Fragen.

## Ablauf in einem Besuch

1. **Vor der Ankunft** wählt die Eule die Lücken des Tages: höchstens drei Fähigkeiten, die heute gefragt werden dürfen.
2. **In jeder der vier Lagen** (Tisch decken, Kekse, Beim Essen, Aufräumen) sammelt sie die Fragen, die zur Lage und zu den Lücken passen, gibt jeder einen Punktwert und zieht höchstens eine per Los.
3. **Für die gezogene Frage** legt sie fest, wer dran ist: die Eule macht es vor, der Spieler antwortet, ein Gast antwortet, oder ein Gast antwortet und der Spieler prüft.
4. **Passt keine Frage**, macht die Eule die Lage laut selbst.
5. **Nach dem Besuch** merkt sie sich, welche Fragen vorkamen. Das senkt ihre Chance in den nächsten fünf Besuchen.

Gewürfelt wird immer nach Gewicht: Eine Frage mit doppeltem Punktwert kommt doppelt so oft, aber nie sicher. Im Eltern-Blick der Eulenwiese stehen Lücken, Punktwerte und Chancen für jeden Besuch.

## Stufe 1: Lücken des Tages

Höchstens drei der acht Fähigkeiten sind in einem Besuch offen für Fragen. So sammeln sich die wenigen Antworten bei wenigen Fähigkeiten, statt sich über alle zu verteilen.

### Bedarf einer Fähigkeit

Der Bedarf ist eine Zahl von 0 bis 1 und kommt aus den letzten vier gewerteten Antworten zu dieser Fähigkeit, egal in welcher Perspektive.

| Lage des Lernstands | Bedarf |
| --- | --- |
| Noch nie gefragt | 1 |
| Keine der letzten vier richtig | 1 |
| Eine richtig | 0,7 |
| Zwei richtig | 0,4 |
| Drei oder vier richtig, aber noch nicht sicher | 0,25 |
| Sicher: mindestens vier Antworten, drei der letzten vier richtig, und die richtigen aus mindestens zwei Besuchen | 0 |
| Sicher, aber seit vier oder mehr Besuchen nicht gefragt | 0,5 (Wiederholung) |

Fähigkeiten mit Bedarf 0 kommen nicht in die Auswahl. Was der Spieler sicher kann, macht die Eule selbst.

### Wartezuschlag und Netz

- **Wartezuschlag:** Der Bedarf wird mit 1 plus 0,25 je Besuch seit der letzten Frage malgenommen, höchstens mit 2.
- **Netz:** Eine Fähigkeit mit Bedarf, die seit drei oder mehr Besuchen nicht gefragt wurde, ist sicher unter den drei. Gibt es mehrere, gilt das nur für die erste in der Liste.
- **Rest:** Die übrigen Plätze werden per Los gefüllt, Gewicht ist Bedarf mal Wartezuschlag.

Eine Fähigkeit, die noch nie gefragt wurde, hat keinen Wartezuschlag und fällt nicht ins Netz. Sie kommt nur über ihren Bedarf von 1.

## Stufe 2: Welche Frage in einer Lage

In jeder Lage zieht die Eule höchstens eine Frage. Eine Frage kommt nur in die Auswahl, wenn vier Bedingungen stimmen.

1. Sie gehört zu dieser Lage.
2. Ihre Fähigkeit ist eine Lücke des Tages. Ausnahme: Beim Aufräumen zählen alle Fähigkeiten.
3. Die Szene lässt sie zu. „Ein Gast geht“ gibt es nur, wenn mindestens zwei Gäste da sind.
4. Der Spieler hat sie schon einmal gesehen, oder die Eule hat in diesem Besuch noch nichts vorgemacht.

### Die Fragen je Lage

| Lage | Frage | Fähigkeit | Perspektive | Gast kann antworten |
| --- | --- | --- | --- | --- |
| Tisch decken | „Wie viele brauchen wir?“ | Anzahl geben | Vorhersagen | ja |
| Tisch decken | „… Stimmt das?“ | Mengen vergleichen | Prüfen | ja |
| Tisch decken | „Hol mal …“ | Anzahl geben | Anwenden | nein |
| Tisch decken | „Leg jedem einen hin.“ | Eins-zu-eins | Machen | nein |
| Tisch decken | „Wie viele fehlen noch?“ | Fehlender Teil | Erkennen | ja |
| Kekse | „Gib mir drei Kekse.“ | Anzahl geben | Machen | nein |
| Kekse | „Wie viele hast du?“ | Anzahl bestimmen | Erkennen | ja |
| Kekse | „Wer hat mehr?“ | Mengen vergleichen | Erkennen | nein |
| Kekse | „Haben alle gleich viele?“ | Mengen vergleichen | Prüfen | ja |
| Beim Essen | Gast kommt: „Wie viele jetzt?“ | Eins mehr, eins weniger | Erkennen | ja |
| Beim Essen | Gast kommt gleich: „Wie viele dann?“ | Eins mehr, eins weniger | Vorhersagen | ja |
| Beim Essen | Gast geht: „Wie viele jetzt?“ | Eins mehr, eins weniger | Erkennen | ja |
| Beim Essen | Eule nascht: „Wie viele bleiben?“ | Wegnehmen | Vorhersagen | ja |
| Aufräumen | Der Spieler sortiert aufs Tablett | Sortieren | Machen | nein |
| Aufräumen | „Passt das so?“ | Sortieren | Prüfen | ja |

### Der Punktwert

Punktwert = Bedarf × Abstand × Perspektive × Abnutzung × Erfolgsband. Fragen mit Punktwert 0 fallen heraus. Die Chance einer Frage ist ihr Anteil an der Summe aller Punktwerte der Lage.

| Teil | Wert | Wozu |
| --- | --- | --- |
| Bedarf | wie in Stufe 1, für die Fähigkeit der Frage | Unsicheres kommt öfter. |
| Abstand | 0, wenn dieselbe Fähigkeit in derselben Perspektive in diesem Besuch schon dran war. 0,3, wenn sie im letzten Besuch dran war. Sonst 1. | Keine Wiederholung am selben Tag, selten am nächsten. |
| Perspektive | 0,5, wenn die Fähigkeit zuletzt in derselben Perspektive gefragt wurde. Sonst 1. | Die Perspektive wechselt. |
| Abnutzung | 1 geteilt durch 1 plus die Zahl der letzten fünf Besuche, in denen genau diese Frage vorkam. | Die Geschichte bleibt frisch. |
| Erfolgsband | 1,5 für Leichtes (Bedarf höchstens 0,4), wenn zuletzt weniger als 70 % gelangen. 1,5 für Schweres (Bedarf mindestens 0,7), wenn mehr als 90 % gelangen. Sonst 1. | Meistens gelingt es, manchmal nicht. |

Die Erfolgsquote ist der Durchschnitt der letzten zehn Einträge im Erfolgsband, ohne Einträge gilt 80 %.

### Rechenbeispiel

Der Spieler hat „Anzahl geben“ zuletzt zweimal von vier richtig (Bedarf 0,4) und wurde beim letzten Besuch mit „Wie viele brauchen wir?“ gefragt. „Fehlender Teil“ hat er einmal von vier richtig (Bedarf 0,7), die Frage kam in den letzten fünf Besuchen einmal vor. Beide Fähigkeiten sind heute Lücken, die Erfolgsquote liegt bei 80 %.

| Frage beim Tischdecken | Bedarf | Abstand | Perspektive | Abnutzung | Band | Punktwert | Chance |
| --- | --- | --- | --- | --- | --- | --- | --- |
| „Wie viele brauchen wir?“ | 0,4 | 0,3 | 0,5 | 0,5 | 1 | 0,03 | 4 % |
| „Hol mal …“ | 0,4 | 1 | 1 | 1 | 1 | 0,40 | 51 % |
| „Wie viele fehlen noch?“ | 0,7 | 1 | 1 | 0,5 | 1 | 0,35 | 45 % |

## Stufe 3: Wer gefragt wird

Nach der Wahl der Frage entscheidet die Eule in dieser Reihenfolge, wer dran ist.

| Prüfung | Ergebnis | Anteil |
| --- | --- | --- |
| Hat der Spieler diese Frage noch nie gesehen? | Die Eule macht sie einmal laut vor. Beim nächsten Mal ist sie offen. | immer, aber höchstens einmal pro Besuch |
| Kann ein Gast sie beantworten, und sitzt ein Gast am Tisch? | Ein Gast antwortet, der Spieler schaut zu. | 40 % |
|  | Ein Gast antwortet, dann fragt die Eule: „\[Spielername\], stimmt das?“ | 15 % |
|  | Der Spieler antwortet. | 45 % |
| Sonst | Der Spieler antwortet. | immer |

Welcher Gast gefragt wird, entscheidet das Los. Er denkt 2 bis 3,4 Sekunden nach und antwortet in einem von drei Fällen falsch. Danach zeigt die Szene die Folge wie bei dem Spieler.

Zehn der fünfzehn Fragen kann ein Gast beantworten. Nur der Spieler bekommt alles, was man mit den Händen tut (holen, hinlegen, Kekse geben, sortieren) und „Wer hat mehr?“.

## Grenzen und Abstände

Der Spieler ist in einem Besuch höchstens sechsmal gewertet dran. Der Abstand zwischen zwei Fragen entsteht aus dem Verlauf selbst, nicht aus einer Uhr.

| Grenze | Wert im Code |
| --- | --- |
| Gewertete Stellen für den Spieler pro Besuch | höchstens 6. Danach zieht die Eule keine Frage mehr, außer beim Aufräumen. |
| Gezogene Fragen pro Lage | höchstens 1, also höchstens 4 pro Besuch |
| Vormachen pro Besuch | höchstens 1 |
| Nachfrage nach einer falschen Antwort beim Decken | höchstens 1 („Wie viele brauche ich noch?“), und nur, solange die 6 nicht erreicht sind |
| Dieselbe Fähigkeit in derselben Perspektive | höchstens einmal pro Besuch |
| Wartezeit auf die Antwort des Spielers | 15 Sekunden bei Karten und Daumen, 12 Sekunden beim Ziehen. Danach macht die Eule weiter. |

Zwischen zwei gezogenen Fragen liegt immer mindestens eine Handlung, weil jede Lage mit einer Handlung beginnt: holen, verteilen, essen, ein Gast kommt. Eine feste Mindestzeit zwischen Fragen gibt es im Code nicht.

### Was außerhalb der Auswahl noch gewürfelt wird

Diese Würfe hängen nicht am Lernstand. Sie sorgen nur dafür, dass Besuche verschieden verlaufen.

| Was | Anteil |
| --- | --- |
| Ein dritter Gast ist von Anfang an dabei | 35 % |
| Die Gäste sind schon da, statt hereinzulaufen | 30 % |
| Thema beim Decken | reihum Becher, Löffel, Teller |
| Welche zwei Gäste kommen | reihum sechs Paare |
| Der Spieler verteilt die Kekse frei, wenn keine Keks-Frage gezogen wurde | 60 % |
| Der Spieler verteilt frei vor „Wie viele hast du?“ oder „Wer hat mehr?“ | 50 % |
| Ein Gast statt der Eule verteilt die Kekse | 30 % |
| „Stimmt das?“ beim Decken: Die Eule nennt die richtige Zahl | 50 % |
| Ein Gast kommt dazu, ohne dass gefragt wird (wenn keine Überraschung gezogen wurde) | 35 % |
| Ein Gast bittet um noch einen Keks, der Spieler gibt ihn | 60 % |
| Nach dem Wegräumen eines Helfers: „Wie viele hat er weggeräumt?“ | 50 %, wenn er mindestens zwei Teile trug. Davon gehen 35 % an einen anderen Gast. |

## Was in den Lernstand geht

Jede gewertete Antwort wird bei ihrer Fähigkeit gespeichert, mit Perspektive und Besuch. Behalten werden die letzten zwölf je Fähigkeit, für den Bedarf zählen die letzten vier.

| Was der Spieler tut | Im Lernstand | Im Erfolgsband |
| --- | --- | --- |
| Zahlenkarte, richtig | richtig | 1 |
| Daumen oder Antippen in der Szene, richtig | richtig | 0,5, weil man raten kann |
| Selbst handeln (holen, hinlegen, Kekse geben, sortieren), passend | richtig | 1 |
| Unpassende Antwort oder Handlung | falsch | 0 |
| Den Gast prüfen („\[Spielername\], stimmt das?“) | richtig oder falsch, als Prüfen | 0,5 oder 0 |
| Nichts tun | kein Eintrag | kein Eintrag |
| Frei verteilen, Keks auf Bitte geben, Sorte wählen | kein Eintrag | kein Eintrag |
| Zuschauen, wenn die Eule vormacht oder ein Gast antwortet | kein Eintrag | kein Eintrag |

Beim Sortieren zählt nur das erste Teil, das der Spieler auf ein Tablett legt.

## Die Ebene darüber: Auswahl der nächsten Station

Welche Station als Nächstes kommt, regelt das Repository (`js/weltwahl.js`). Diese Regel bleibt im neuen Modell, so hast du es entschieden. Die Auswahl der Fragen innerhalb eines Besuchs kommt aus der Eulenwiese.

### Wohin es geht

| Nr. | Regel |
| --- | --- |
| 1 | Das Kind wählt den ersten Weg des Tages. Danach wechseln Eule und Kind sich ab. |
| 2 | Die Station, an der man gerade ist, steht nie zur Wahl. Der Platz wechselt jedes Mal. |
| 3 | Wählt die Eule, nimmt sie die Station mit dem höchsten Wert. Der Wert ist die Summe der Lernschritte, die das Kind dort machen würde: 2 für Neues, 3 für eine Wiederholung oder Nachprüfung, 4 für etwas, das an einer zweiten Station noch gelingen muss, und 5 dazu, wenn der Lernschritt seit vier Spieltagen wartet. |
| 4 | Plus 2, wenn dieser Lernschritt an keiner Station liegt, die das Kind selbst gern wählt. |
| 5 | Ist die Brücke kaputt und führt der Weg über den Bach, zählt die Hälfte des Werts der Brücke dazu. Die Eule kann dann auch direkt zum Bach führen. |
| 6 | Bei Gleichstand gewinnt eine Station, an der das Kind etwas tun kann. Danach gewinnt die Station, die heute noch nicht besucht wurde, dann die am längsten nicht besuchte. |
| 7 | Das Zuhause wählt die Eule nur, wenn es allein den höchsten Wert hat oder das Kind sonst nur zuschauen würde. |
| 8 | Bei jeder dritten eigenen Wahl bietet die Eule zwei Wege an, und das Kind wählt. |
| 9 | Die Eule nennt einen Wunsch aus der Welt („Ich möchte zum Teich. Die Enten warten bestimmt.“) und sagt immer: „Nächstes Mal bist du dran.“ |

### Was an der Station läuft

- Nie zweimal hintereinander dasselbe Vorhaben am selben Platz, außer es ist sonst nichts spielbar.
- Zwillinge, also dieselbe Fähigkeit an zwei Stationen, kommen nie am selben Tag.
- Kommt ein Vorhaben wieder, unterscheidet es sich in mindestens zwei Dingen: Anlass, Gäste, Reihenfolge oder Zahlen.
- Eine Fähigkeit, die heute schon an einer anderen Station gewertet wurde, wird dort nicht noch einmal gewertet.

### Wo beide Ebenen noch nicht zusammenpassen

| Punkt | Eulenwiese | Repository |
| --- | --- | --- |
| Auswahl innerhalb der Station | gewichtetes Los | feste Rangfolge, Zufall nur bei Gleichstand |
| Sicher heißt | drei der letzten vier richtig, aus zwei Besuchen | je Perspektive gemeistert, an zwei Stationen |
| Wie oft das Kind dran ist | bis zu 6 pro Besuch | bis zu 3 pro Vorhaben |
| Gäste antworten | ja, 40 % und 15 % | nein |
| Lernstand | 8 Fähigkeiten, eigener Speicher | 39 Fähigkeiten, Wiederholung nach 2, 7, 21 und 60 Tagen |

Damit die Stationswahl mit der Eulenwiese rechnen kann, braucht sie einen gemeinsamen Lernstand. Das ist die eine Stelle, an der beim Zusammenführen noch etwas zu entscheiden ist.

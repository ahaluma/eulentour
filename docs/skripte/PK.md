# Skript PK: das Picknick nach dem freigegebenen Verlauf

Station Picknickwiese. Alle Teile, Fassungen und Sätze stehen im [Verlauf](../picknick-verlauf.md), der für die Wiese allem anderen vorgeht. Diese Seite sagt nur, wo was im Code steht. Grundlage ist Abschnitt 13 im [Bauplan](../neubau.md).

**Anlass:** Eule, Spieler und höchstens ein Gast machen Picknick.

**Anfangszustand:** Eine leere Wiese mit Baum und Mülleimer. Alle warten links außerhalb des Bildes, jeder mit Rucksack, die Eule dazu mit dem Korb, einer mit der gerollten Decke.

**Endzustand:** Die Wiese ist leer wie am Anfang. Teller und Becher sind in den Rucksäcken, Tablett und Dose im Korb, die Tücher im Mülleimer, die Decke ist eingerollt. Wer weitergeht, ist nach rechts aus dem Bild gelaufen, wer heimgeht, nach links.

## Teile und Dateien

| Teil im Verlauf | Teil im Code | Datei | Ansicht | Gebaut |
| --- | --- | --- | --- | --- |
| 1 Ankommen und Platz finden | `ankommen` | `teile/ankommen.js` | weit | alle vier Fassungen |
| 2 Decke, hinsetzen | `decke` | `teile/ankommen.js` | weit, am Ende die Fahrt nach nah | alle drei Fassungen |
| 2 Auspacken, Saft | `auspacken` | `teile/auspacken.js` | nah | je drei Fassungen |
| 3 Das Tablett | `tablett` | `teile/auspacken.js` | nah | alle vier Fassungen |
| 4 Die erste Frage | `erste` | `teile/verteilen.js` | nah | alle vier Fassungen, C und D nur mit Gast |
| 5 Verteilen | `verteilen` | `teile/verteilen.js` | nah | alle drei Fassungen, dann zieht das Kind frei |
| 6 Das Gespräch | `reden` | `teile/reden.js`, Auswahl in `gespraech.js` | nah | 6a bis 6f mit allen Fassungen |
| 7 Einigen und essen | `essen` | `teile/essen.js` | nah | Einigen A bis D nach der Verteilung; Appetit und der Satz danach in allen Fassungen |
| 8 Aufräumen | `aufraeumen` | `teile/aufraeumen.js` | nah, ab den Tüchern weit | alle Fassungen |
| 9 Weitergehen | `weiter` | `teile/aufraeumen.js` | weit | alle vier Fassungen |

Der Rahmen steht in `js/stationen/picknick/verlauf.js`, was ein Besuch auslost und sich merkt in `besuch.js`, die Sätze wörtlich aus dem Verlauf in `saetze.js` (Schlüssel: Teil, Fassung, Zeile, etwa `ankommen.A1`). `teile/bau.js` baut aus den Fassungen die Zeilen. Im Skript heißen die Sprecher E (Eule), S (Figur des Spielers) und G (Gast).

## Was ein Besuch auslost

- Kekse oder Weintrauben, nie dreimal hintereinander dasselbe. Zehn bis zwanzig Stück.
- Für jeden Teil eine Fassung, nie dieselbe wie beim letzten Besuch. Das steht im Lernstand unter `welt.picknick.fassungen`.
- Wer die Decke trägt, folgt aus der Fassung von Teil 2: A der Gast (ohne Gast die Eule), B die Eule, C der Spieler.
- Ob der Gast am Ende mitkommt oder heimgeht, folgt aus der Fassung von Teil 9: nur in D geht er heim.

## Handgriffe des Spielers

Ein Handgriff ist keine Frage und wird nicht gewertet. Das Ziel hat den gelben Ring und ist mindestens 60 Pixel groß. Tut das Kind fünf Sekunden nichts, geht es von allein weiter.

| Wo | Was das Kind tut | Was dann geschieht |
| --- | --- | --- |
| Decke, Fassung A | tippt die umgeschlagene Ecke an | Seine Figur zieht die Ecke glatt |
| Decke, Fassung C | tippt die Rolle an, die seine Figur trägt | Die Decke rollt sich aus |
| Auspacken | tippt seinen Rucksack an | Teller und Becher kommen heraus |
| Essen | tippt seinen Teller an | Seine Figur isst |
| Aufräumen | tippt Teller und Becher an | Sie wandern in den Rucksack |
| Tücher, Fassung A und B | zieht jedes Tuch zum Mülleimer | Hört es auf, trägt jemand den Rest hin (N67) |

## Fragen: wer gefragt wird und was dann geschieht

Alles dazu steht in `teile/fragen.js`. Niemand urteilt: Wer unsicher ist, zählt nach, und alle sehen es.

| Art | Was geschieht | Wertung |
| --- | --- | --- |
| `spieler` | Eule oder Gast fragt mit Namen, alle schauen den Spieler an. Er hat 15 Sekunden. Passt die Antwort, bestätigt jemand, was man sieht. Passt sie nicht oder bleibt sie aus, zählt die fragende Figur laut nach und zeigt dabei auf jedes Stück | ja, wenn er antwortet |
| `gruppe` | Frage ohne Namen. Tippt das Kind binnen sechs Sekunden, zählt es wie oben. Sonst antwortet der Gast, ohne Gast die Eule | nur wenn das Kind antwortet |
| Gast irrt | In einem von drei Fällen nennt der Gast eine Zahl, die um eins daneben liegt. Die Eule fragt: „[Spielername], stimmt das?“ Danach zählt der Gast selbst nach | ja, als Prüfen |
| `spielerFragt` | Die Figur des Spielers fragt den Gast, der Gast antwortet passend | keine |
| `ohne`, `frei` | Ein Gespräch unter den Figuren, oder eine Bitte ohne falsche Antwort (den Rest verteilen) | keine |

Der Spieler wird je Besuch zwei- bis dreimal gefragt, Teil 4 mitgezählt. Die erste Frage an ihn trägt seinen Namen, und zwischen zwei Fragen an ihn sagt oder tut jemand anderes etwas.

## Die Gespräche in Teil 6

Nach dem Verteilen gibt es vier Lagen. `naechstesGespraech` wählt daraus zwei bis vier Gespräche in der Reihenfolge des Verlaufs und fragt nach jedem neu, weil Geben und Ausgleichen die Lage ändern.

| Lage | Passende Gespräche |
| --- | --- |
| alle gleich viele, Tablett leer | 6a, 6c, 6e |
| alle gleich viele, es liegt ein Rest | 6a, 6b, 6f |
| einer hat mehr, es liegt ein Rest | 6a, 6b, 6c, 6d |
| einer hat mehr, Tablett leer | 6a, 6c, 6d, 6f |

| Gespräch | Schritt | Worum es geht | Antwort des Kindes | Zählt für |
| --- | --- | --- | --- | --- |
| Teil 4 | `PK.menge` | zehn bis zwanzig Stück auf dem Tablett | Zahlenkarte; die Stücke lassen sich beim Zählen antippen | bis zehn: Z3, Z4 oder Z6, die unterste offene; darüber Z21 |
| 6a | `PK.teller` | Wie viele liegen auf einem Teller? | Zahlenkarte, oder Daumen zur Zahl des Gasts | Z3, Z4, Z6 (Ma, Er, An, Pr) |
| 6b | `PK.rest` | Wie viele liegen noch auf dem Tablett? | Zahlenkarte, oder Daumen zur Zahl des Gasts | Z3, Z4, Z6, über zehn Z21 |
| 6c | `PK.mehr` | Wer hat mehr? Haben alle gleich viele? | Teller antippen oder Daumen | Z1, wenn einer mindestens doppelt so viele hat, sonst Z8 (Er, Pr) |
| 6d | `PK.geben` | Einer bekommt eines oder zwei dazu | ziehen, danach manchmal eine Zahlenkarte | Z5 (zwei abzählen), Z9 (eins mehr: Ma, Er, Vo), Z17 (zwei weg) |
| 6e | `PK.gleich` | Die Stücke liegen anders. Sind es mehr geworden? | Daumen | Z7 (Pr) |
| 6f | `PK.gerecht` | Bekommt jeder gleich viele? Wie viele bleiben übrig? | Daumen oder Zahlenkarte | Z12 (Pr, An) |

Gewertet wird nur, was im Lernstand offen oder gemeistert ist (N77). „Nur kleine Mengen“: Hat das Kind die erste Frage nicht passend beantwortet, geht es bei Fragen an den Spieler nur um Mengen bis fünf.

## Was das Spiel sich merkt

Unter `welt.picknick` stehen die letzte Verteilung (`letzte`), die zuletzt gespielte Fassung je Teil und Gespräch (`fassungen`), was es zuletzt gab (`essen`) und ob der Spieler die erste Frage zuletzt nicht passend beantwortet hat (`klein`). „Gestern hattest du weniger“ fällt nur, wenn der letzte Besuch am vorigen Kalendertag war, der Spieler damals weniger hatte als die Eule und heute mehr hat. Liegt der Besuch länger zurück, heißt es „Letztes Mal“.

## Prüfliste des Leitfadens

| Punkt | Ergebnis |
| --- | --- |
| Jede Zeile hat eine sichtbare Reaktion | ja. Ohne eigene Reaktion schaut der Nächste am Platz den Sprecher an (`teile/bau.js`) |
| In „Tut“ handelt eine Figur | ja, der Ablauf prüft es beim Laufen |
| Nichts erscheint aus dem Nichts | ja: Teller und Becher kommen aus dem Rucksack, Tablett, Dose, Flasche und Tücher aus dem Korb, die Stücke aus der Dose |
| Alles läuft nacheinander | ja |
| Grundverlauf ohne Spieler | ja, von der leeren Wiese bis zur leeren Wiese: Die Eule hilft beim Verteilen, auf jede Frage folgt das Nachzählen (Test) |
| Kein Urteil, keine Laute, höchstens zehn Wörter | ja (Test über alle Sätze) |
| Der Name fällt nur bei Fragen und Bitten an den Spieler | ja, und nie aus dem Mund seiner eigenen Figur (Test) |
| Jeder Satz steht wörtlich im Verlauf | ja (Test gegen `docs/picknick-verlauf.md`), bis auf die gebeugten Sätze aus N71 |
| Anfangs- und Endzustand stimmen | ja, `ende` im Rahmen wirft sonst |
| Zwei bis drei Fragen an den Spieler, die erste mit Namen, nie zwei hintereinander | ja (Test über 240 Besuche mit einem Kind, das passend, unpassend oder gar nicht antwortet) |
| Auf Tellern und Tablett liegt zusammen immer die Anfangsmenge | ja (derselbe Test, vor jeder Eingabe geprüft) |

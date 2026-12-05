# Sprache und Stimmen

Wie die Figuren sprechen: Satzregeln, Sprachgruppen nach Alter, Anrede, wer redet, und die Stimmen. Abgeleitet aus `js/skript/saetze.js`, `js/sprachgruppe.js`, `js/sprache.js`, `js/skript/redeanteil.js`, `js/skript/antwort.js`, `js/stimmen.js` und `js/quer/sprechen.js`.

## Grundsätze

- **Alles wird gesprochen.** Kinder lesen nicht. Das Bild erklärt die Situation, die Sprache die Bitte.
- **Anlass einmal, dann Bitten und echte Fragen.** Ein Vorhaben beginnt mit ein bis zwei Sätzen Anlass. Danach bittet die Eule („Holst du die Teller?“) und fragt, was man in der Lage wirklich wissen will. Eindeutigkeit geht vor Kürze.
- **Immer dieselben Wörter für dasselbe** (Mathe-Wortliste, siehe [Lernmodell](lernmodell.md#die-mathe-wortliste)).
- **Kein Urteil.** Niemand sagt „richtig“, „falsch“, „super“, „toll“, „prima“, „gut gemacht“ oder „leider“. Bestätigungen sind ganze Sätze, die sagen, was ist („In dieser Bucht sind mehr.“).
- **Natürliches Deutsch.** Ganze Sätze statt Ellipsen, Perfekt statt Präteritum, Einzahl und Mehrzahl je nach Zuhörern („Schau“ oder „Schaut“).

## Prüfen statt glauben

Die Eule glaubt nicht einfach, was jemand sagt. Stimmt eine Behauptung nicht („Jetzt sind es sechs.“, „Jetzt sind es mehr.“), oder stimmt die Antwort des Kindes auf sie nicht, wird hörbar geprüft. Stimmt alles, nickt die Eule nur: Immer zu prüfen macht müde.

1. **Ein fester Satz** kündigt das Prüfen an, immer mit denselben Worten: „Das prüfen wir.“ (`pruef.an` in `ALLGEMEIN`).
2. **Ab fünf Jahren die Überlegung** (`nenntRegel` in `js/sprachgruppe.js`): Die prüfende Figur denkt laut, was herauskommen müsste, und prüft es dann: „Fünf waren da, eine ist dazugekommen. Dann müssten es eins mehr sein.“, „Keins ist dazugekommen, keins ist weggeschwommen. Dann müssten es gleich viele sein.“, „Fünf waren da, drei sehe ich. Dann müssten zwei im Schilf sein.“
3. **Dann die Probe**: nachzählen („Ich zähle sie. Eins, zwei …“) oder ausprobieren („Das probieren wir aus.“ beim Brett über den Graben).
4. **Das Ergebnis** sagt, was ist: „Es sind fünf.“ oder, wenn die Behauptung doch stimmte, „Das stimmt.“ Danach geht die Handlung weiter, ohne Nachsatz.

**Wer prüft**, verteilt sich wie der Redeanteil (`pruefer` in `js/skript/redeanteil.js`): die Figur, die bisher am wenigsten gesagt hat, die Eule oder ein Gast, bei Gleichstand die Eule. Wer prüft, zählt auch selbst und sagt das Ergebnis. Einen eigenen Fehler („Da habe ich eines zu wenig hingelegt.“) nennt die Eule immer selbst. Am Teich prüft eine Figur ganz; am Picknick und an der Kreuzung kann ein Gast „Das prüfen wir.“ sagen, und die Eule zählt.

Gebaut am Teich (Enten landen, Schilf, Küken, Brot, Brett), am Picknick (jede Keks-Behauptung der Eule) und an der Kreuzung (die Eule zählt sich mit).

### Gründlich, nicht belehrend

Die Eule ist keine Lehrerin. Sie will es nur gern ganz sicher wissen. Darum klingt eine Korrektur nach ihrem eigenen Tun und nie nach einem Urteil über das Kind:

- Kein „du hast“, kein „Halt“, kein „doch“, keine Merksätze („Wer zweimal zählt, …“) und keine Begründung hinter dem Ergebnis.
- Beim Einräumen schaut sie, was das Ding ausmacht, und schließt daraus, wohin es kommt: „Die rollt. Also kommt sie zu den Kugeln.“ statt „Das ist doch eine Kugel.“

### Warum die Eule nachprüft

Damit das Kind ihren Grund kennt, erzählt die Eule ihn selten und nie direkt nach einem Fehler des Kindes, sonst würde er zur Moral (`js/gruendlich.js`):

- **Die Nestgeschichte**, einmal, am ersten Morgen an der Kreuzung: „Einmal habe ich gedacht, mein Nest ist leer.“ „Dann habe ich ein Ei unter einer Feder gefunden.“ „Seitdem schaue ich lieber zweimal hin.“ Wer schon spielte, hört sie am nächsten Morgen.
- **Nach einem eigenen Verzählen** (Kreuzung, sie vergisst sich): „Darum zähle ich lieber zweimal.“ Beim ersten Mal, danach höchstens bei jedem fünften.
- **Ein ungeduldiger Gast fragt** (Hase, Dino, Clown), einmal je Gast, wenn die Eule am Teich oder an der Kreuzung prüft: „Warum prüfst du das?“ Die Eule: „Ich will es ganz sicher wissen. Wie damals bei meinem Ei.“

Höchstens einer dieser Momente am Tag, und Verzählen und Gastfrage erst, wenn das Kind die Geschichte kennt.

## Satzregeln

Jeder Satz im Spiel steht als Schlüssel in einer Satztabelle (`saetze.js` je Station, `ALLGEMEIN` für alle). Ein Skript sagt nie einen Satz direkt, nur einen Schlüssel (`b.sag('teich.A1')`). `pruefeSatz` und die Tests prüfen jeden Satz:

| Regel | Grenze |
| --- | --- |
| Sätze am Stück | höchstens 2 (Grundfassung) |
| Wörter je Satz | höchstens 10; Platzhalter zählen als ein Wort, der Name zählt nicht |
| Laute und Ausrufe | verboten: Mmh, Mhm, Hm, Hmm, Psst, Pst, Aha, Oh, Oha, Ah, Tja, Puh, Uff, Ui, Hui, Hoppla, Ups, Juhu, Hurra, Na, Ach, Och, Huch, Wow, Ähm. Die Sprachausgabe filtert sie zusätzlich heraus. |
| Lob als Urteil | verboten (siehe oben) |
| verneinte Fragen | verboten („Sind das nicht drei?“); Ausnahme ist das Erkennen im Begrüßungs-Rätsel („Ist das nicht der Bär?“) |
| „…, oder?“ am Ende | verboten |
| Bitten | mindestens zwei Formulierungen je Perspektive, denn bei der Nachfrage und nach einem Tipp daneben sagt die Eule sie in anderen Worten |

Die erste Formulierung einer Liste ist die einfachste. Welche kommt, merkt sich der Lernstand je Schlüssel (`stand.saetze`), damit nicht zweimal hintereinander derselbe Satz fällt.

### Platzhalter

`{name}` der Spieler, `{du}` Marke für eine Bitte an das Kind, `{n}` und `{zahl}` Zahlen im Satz, `{Z}` Zahl am Satzanfang, `{gast}` und `{ruf}` der Gast, `{te}` Ordnungszahl („dritte“), `{Schau|Schaut}` Form für einen oder mehrere Zuhörer, dazu stationseigene Platzhalter (etwa `{Sorte}`, `{Essen}`, `{f}` für eine Farbe). Zahlen bis zwölf werden als Wort gesprochen, darüber als Ziffern. Jede Station nennt ihre Platzhalter oben in ihrer `saetze.js`.

## Anrede

- Eine Bitte an das Kind trägt die Marke `{du}` oder wird mit `an: 'spieler'` gesagt. Die Eule sagt dann „du“, wie Eltern und Erzieher.
- **Den Namen braucht sie nur, um Aufmerksamkeit zu holen:** wenn eben jemand anderes gefragt war (ein Gast oder die ganze Runde), wenn Gäste da sind und das Kind in diesem Besuch noch nicht dran war, oder wenn sie die Bitte wiederholt.
- Hinter dem Namen wird das erste Wort klein („Mia, wie viele …“), außer es ist der Name einer Figur oder eines Dings.
- Der Name des Kindes steht nur in Fragen und Bitten an es, nie in Erzählsätzen.

## Sprachgruppen nach Alter

Vier Gruppen, nur nach dem Alter im Profil, nie nach der Mathe-Einstufung (`js/sprachgruppe.js`). Vorbild sind Sendungen, die Kinder in diesem Alter gern schauen.

| Gruppe | Alter | Vorbild | Wörter je Satz | Sätze am Stück | Nebensätze | Tempo | Pause nach jedem Satz |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `klein` | unter 4 | Peppa Wutz, Sandmännchen | 6 (zwei Sätze nur, wenn zusammen höchstens 7) | 2 | nein | 0,85 | 0,5 s |
| `mittel` | 4 | Paw Patrol, Sesamstraße | 10 | 2 | ja | 1 | – |
| `gross` | 5 | Bluey, Sendung mit der Maus | 12 | 3 | ja | 1,04 | – |
| `schule` | ab 6 | Sachgeschichten, Wissen macht Ah! | 14 | 3 | ja | 1,1 | – |

- Die Sätze in `saetze.js` sind die der mittleren Gruppe. Eine Station gibt mit `gruppiere()` Fassungen für die anderen Gruppen dazu (`saetze-alter.js`). Fehlt einer Gruppe die Fassung, gilt die mittlere; fehlt „schule“, gilt „gross“.
- **Bitten und Fragen an das Kind sind in allen Gruppen wörtlich gleich.** Nur das Gespräch drumherum ändert sich: Ankommen, Erzählen, Erklären, Rückmeldung, Abschied. `gruppiere` wirft, wenn jemand eine Bitte umformulieren will.
- Eltern im Elternmodus hören immer die Gruppe „schule“.

## Wer spricht

- **Die Eule** führt das Gespräch. Was sie zählt, misst oder als Ergebnis nennt, sagt sie selbst; ebenso alles über sich (ihr Plan, ihr Baumhaus, ihr Irrtum).
- **Der Gast** übernimmt Sätze der Eule, bis beide etwa gleich viel geredet haben (`js/skript/redeanteil.js`): Sätze, die er genauso sagen kann, stehen je Station in `GAST_KANN` (was alle sehen, was alle zusammen tun, Reaktionen auf eine Wahl, Abschiede). Bei Gleichstand bleibt der Satz bei der Eule. `node werkzeuge/redeanteile.mjs` zählt, wer wie viel spricht.
- **Die Figur des Spielers** sagt die Antwort des Kindes selbst, mit ihrer Stimme: „Vier.“, „Ja.“, „Auf meinem Teller liegen vier.“ Wer gefragt hat, reagiert erst danach und wiederholt die Antwort nicht (`js/skript/antwort.js`). Sonst spricht sie wenig: Grüße, ein kurzer Satz in einer Szene, die Vermutung im Begrüßungs-Rätsel.
- **Nebenfiguren** sagen höchstens einen kurzen Satz.
- **Grüße:** Wer sich trifft oder trennt, grüßt von selbst, jede Figur mit ihrem Wort ([Spielwelt](spielwelt.md#neun-tiere-und-zehn-smileys)). Die Tiere wechseln ihre Grüße nach ihrem Muster; die Eule grüßt immer gleich.

## Stimmen

Alle Figuren sprechen mit derselben deutschen Stimme des Geräts (die erste lokale, sonst die erste deutsche). Jede Figur bekommt daraus eine eigene Stimme nur über Tonhöhe und Tempo, damit es auch auf Geräten mit einer einzigen deutschen Stimme klappt.

| Figur | Tonhöhe | Tempo |
| --- | --- | --- |
| Bär | 0,5 | 0,7 |
| Frosch | 0,6 | 1,25 |
| Fuchs | 0,75 | 1,05 |
| Smiley | 0,75 | 0,8 |
| Eule | 1,0 | 0,85 |
| Dino | 1,25 | 1,0 |
| Katze | 1,25 | 0,7 |
| Eichhörnchen | 1,4 | 1,3 |
| Igel | 1,5 | 0,8 |
| Hase | 1,8 | 1,15 |
| Maus | 2,0 | 0,95 |
| Schlafmütze | 0,25 | 0,6 |
| Koch | 0,25 | 0,9 |
| Zauberer | 0,25 | 1,2 |
| Pirat | 0,5 | 1,0 |
| Astronautin | 0,5 | 1,45 |
| Sportlerin | 1,25 | 1,5 |
| Königin | 1,5 | 1,05 |
| Taucherin | 1,75 | 0,6 |
| Clown | 2,0 | 1,4 |

- Je zwei Figuren liegen in der Tonhöhe um mindestens 0,25 oder im Tempo um mindestens 0,2 auseinander. Wer miteinander spricht (Spieler und Gast), unterscheidet sich immer in der Tonhöhe.
- **Spielerstimme nach Geschlecht:** Steht im Profil Junge oder Mädchen, spricht die Figur des Spielers wie ein Junge oder ein Mädchen. Hat das Gerät eine passende deutsche Stimme (am Namen erkannt), nimmt sie diese mit Tonhöhe 0,95 (Junge) oder 1,2 (Mädchen); sonst bleibt die Gerätestimme mit Tonhöhe 0,5 oder 1,65. Das Tempo bleibt das des Tiers. Gäste halten dann zu dieser Tonhöhe Abstand.
- Die Sprachgruppe streckt oder kürzt das Tempo jeder Figur mit ihrem Faktor; die Unterschiede zwischen den Figuren bleiben.
- Ohne Ton (Papierknopf oder `?stumm`) steht jeder Satz zum Lesen oben links.

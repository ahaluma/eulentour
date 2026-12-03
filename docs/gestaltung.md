# Gestaltungsleitfaden

Dieser Leitfaden legt fest, **wie Eulentour aussieht und klingt**: Bildstil, Farben, Figuren, Zeichen und Stimme. Wie man das Spiel bedient, steht im [UX-Leitfaden](ux-leitfaden.md). Grundlage sind das [Konzept](../KONZEPT.md) und die [Entscheidungen](entscheidungen.md).

Die Entwürfe liegen als Seite in [`entwurf/index.html`](../entwurf/index.html) und als Bilder in diesem Dokument. Sie sind ein **Vorschlag zum Freigeben**. Die Zeichnungen in `entwurf/bilder.js` übernimmt später das Spiel.

---

## 1. Grundsätze

1. **Der Hintergrund ist blass, das Gemeinte ist kräftig** (14). Wiese, Himmel und Decke sind hell und entsättigt. Kekse, Perlen und alles, was gezählt oder bewegt wird, haben kräftige Farben. So sieht ein Kind ohne Worte, worum es geht.
2. **Wenige flache Formen.** Keine Verläufe, keine Texturen, keine Umrisslinien. Alles besteht aus Kreisen, Ellipsen und runden Ecken. Das wirkt freundlich, lenkt nicht ab und bleibt auf einem kleinen Handy erkennbar.
3. **Jede Figur erkennt man am Umriss.** Ohren, Horn, Zacken oder Antenne unterscheiden die Figuren auch dann, wenn sie klein sind oder ein Kind Farben schlecht unterscheidet (UX 8).
4. **Nichts im Bild lockt** (6, E17). Keine Sterne, kein Glitzern, keine Belohnungsbilder. Bewegung gibt es nur, wo sich in der Lage etwas ändert.
5. **Alles ist Vektorgrafik.** Die Bilder sind klein, scharf auf jedem Gerät und laufen ohne Netz (27).

---

## 2. Die Eule und die Figuren

![Die Eule und die sechs Figuren](gestaltung/figuren.png)

| Figur | Erkennbar an | Farbe |
|---|---|---|
| **Eule** (Begleiterin) | Federohren, große helle Augenscheiben | Braun und Creme |
| **Einhorn** | Horn, Mähne und Schweif | Weiß mit Violett und Türkis |
| **Dino** | Zacken auf dem Kopf, breites Maul | Grün mit Orange |
| **Bär** | runde Ohren, dunkle Nase | Honiggelb |
| **Hase** | lange Ohren, Zähne | Graublau mit Rosa |
| **Katze** | spitze Ohren, Schnurrhaare, Streifen | Orange |
| **Roboter** | eckiger Kopf, Antenne | Blau mit rotem Licht |

**Entscheidungen:**

- **Sechs Figuren zur Auswahl** (30). Das reicht für eine echte Wahl und überfordert ein dreijähriges Kind nicht. Einhorn und Dino waren gewünscht. Bär, Hase und Katze sind vertraute Tiere. Der Roboter ist für Kinder, die kein Tier wollen.
- **Die Eule ist keine Wahlfigur** und sieht immer gleich aus. Sie ist die einzige braune Figur und die einzige mit Flügeln.
- **Alle Figuren sind gleich groß, gleich gebaut und sitzen aufrecht,** mit großen Augen nach vorn. Keine ist stärker, schneller oder schöner. Keine Figur ist als Mädchen oder Junge gezeichnet.
- **Gefühle zeigen die Figuren nur klein:** Kopf heben, nicken, winken, gähnen. Es gibt kein trauriges Gesicht nach einem Fehler (E18).

### Geschwister

![Zweite Farbe und Halstuch](gestaltung/zweite.png)

Jede Figur gibt es pro Gerät nur einmal (UX 10). Wählt ein zweites Kind dieselbe Figur, bekommt sie eine **zweite Farbe und ein rotes Halstuch**. Das Halstuch ist das Merkmal, das auch ohne Farbsehen funktioniert.

---

## 3. Ein Ort: Picknick

![Picknick, das Kind handelt](gestaltung/szene1.png)

*Die Eule sagt: „Drei Kekse auf den roten Teller!“ (Entwurf; wie die Eule spricht, regelt [fragen.md](fragen.md), Satzbau.)*

- **Feste Plätze** (UX 9): die Eule unten links, die Figur des Kindes unten rechts, die Karte oben links, der Weiter-Knopf oben in der Mitte. Er teilt sich den Platz mit den Daumen für Ja und Nein, weil beide nie zugleich zu sehen sind.
- **Die Bühne liegt in der Mitte:** die Decke mit Korb und Tellern. Dort passiert alles.
- **Der Himmel bleibt frei.** Dort erscheinen die Antworten, wenn es welche gibt.
- **Nur was gemeint ist, leuchtet** (12): hier die Kekse im Korb.
- **Jeder Teller hat seine Farbe:** Rot bei der Eule, Blau beim Kind, Lila beim Gast. Die Eule nennt einen Teller mit seiner Farbe („auf dem roten Teller“). Die Teller unterscheiden sich auch durch ihren Platz und die Figur daneben, sodass die Farbe nicht das einzige Merkmal ist (UX 8). Rot und Blau sind auch bei Rot-Grün-Schwäche gut zu unterscheiden; Lila und Blau nicht immer, deshalb nennt die Eule den lila Teller nie allein über die Farbe.
- **Die Teller sind viereckig und haben zehn feste Plätze,** zwei Reihen zu je fünf. So sieht ein Kind auf einen Blick, dass eine Reihe fünf ist und beide zusammen zehn, und es sieht, wie viele Plätze noch frei sind. Das ist das Zehnerfeld aus der Grundschule. Es gilt in allen Orten, wo Dinge auf einem Platz gesammelt werden.

### Der Gast der Geschichte

Zu Beginn einer Runde erzählt die Eule, wer heute dazukommt (UX 10). Solange sie davon spricht, ist der Gast im Bild und winkt: am Picknick klein auf dem Hügel, am Spielplatz und am Teich auf der Wiese, drinnen hinter dem Tisch, in der Bauecke am Teppich. Was er dabeihat, liegt als kleines Bild neben ihm (Geschenk, Ball, Schüssel Suppe, Fernglas). Zum Abschluss der Sitzung ist er wieder zu sehen. Am Picknick kommt der Abschluss gleich am Anfang: Alle drei sitzen vor ihren Keksen und essen. Jeder hebt einen Keks an den Mund und beißt viermal ab, es knuspert und Krümel fallen; die drei essen gleichzeitig, leicht versetzt. Dann geht der Gast nach Hause. Während der Fragen ist er weg, damit nur auffällt, worum es geht (14).

### Das Baumhaus

Das geheime Baumhaus sieht anders aus als alle Orte, damit das Kind sofort merkt, dass es etwas Besonderes ist: Bretterwand, Abend, eine leuchtende Laterne oben links, ein rundes Fenster mit Mond und Sternen oben rechts, ein roter Spielteppich. Eule und Kind stehen an ihren festen Plätzen. Es gibt keinen Karten-Knopf.

- **Kugelautomat:** eine Glaskugel mit zwölf Bällen auf rotem Sockel, in der Mitte der Bühne. Der Drehknopf ist groß und gelb und leuchtet, wenn das Kind dran ist; er ist das Einzige, was sich antippen lässt. Der Griff dreht sich sichtbar, der Ball fällt unten in den Auswurf. Blau gehört dem Kind, Rot der Eule, wie bei den Tellern; Gelb gehört keinem.
- **Dosen:** zwei durchsichtige, hohe Dosen neben dem Automaten. Die Bälle liegen übereinander, an jedem Platz steht die Zahl. Im leichten Spiel sind es fünf große Plätze, im schweren zehn. Die Dose der Eule hat einen roten Rand, die des Kindes einen blauen.
- **Perlen klauen:** eine braune Schnur mit Knoten und blauen Perlen quer über der Mitte, ein lila Beutel beim Kind. Das Tuch der Eule ist so breit wie die Kette. Hält die Eule sich die Augen zu, hat sie geschlossene Augen wie beim Schlafen. Wer richtig liegt, bekommt einen gelben Stern über seiner Figur.
- **Memory-Karten:** Rückseite braun mit dem Brustmuster der Eule, Vorderseite ein Würfelbild. Ein gefundenes Paar bleibt offen und bekommt einen Rand in Blau (Kind) oder Rot (Eule).

![Picknick, Vorhersagen](gestaltung/szene2.png)

*Die Eule sagt: „Vier Kekse versteckt.“ – „Einer raus.“ – „Wie viele Kekse jetzt unter der Serviette?“ (Entwurf)*

- **Auswahl aus drei** liegt immer an derselben Stelle, oben in der Mitte, drei gleich große Karten (UX 3).
- **Zahlen sind Punktbilder,** später Ziffern (E6). **Regel: Mehr als sechs steht nie als Punkte da, auf keiner Karte.** **Kein Satz Antwortkarten mischt Punkte und Ziffern: Kommt eine Null oder eine Zahl über sechs vor, zeigen alle Karten dieses Satzes Ziffern,** auch die kleinen; das Schild der Eule richtet sich danach. Dasselbe gilt für die zwei Hälften einer Paarkarte. Eins bis sechs sieht aus wie ein Würfel. Die Null und alles über sechs ist eine Ziffer. Das gilt für Antwortkarten, Sprechblasen, das Schild der Eule und die Karten mit zwei Mengen. Bilder von Dingen, etwa Kekse auf einer Karte, sind keine Punkte und bleiben.
- **Das Versteck leuchtet,** nicht die Antwortkarten.
- Was nicht zur Frage gehört, ist leer oder fehlt: Der Teller des Kindes ist leer, der Korb auch.

---

## 4. Karte und Start

![Karte](gestaltung/karte.png)

- **Sieben Orte als runde Bilder,** jedes zeigt ein Ding, das für den Ort steht. Kein Text, keine Schlösser, keine Sterne, kein Fortschritt (E17, 24).
- **Alle Orte sehen gleich offen aus.** Die Eule steht bei dem Ort, den sie vorschlägt. Die Figur des Kindes steht immer an derselben Stelle unten links, nicht dort, wo es zuletzt war: So findet das Kind sich selbst sofort.

![Start](gestaltung/start.png)

- **Der Start zeigt nur die Figuren der Kinder,** groß nebeneinander (31). Die Eule schaut zu.
- **Das Zeichen für Eltern** ist klein, grau und oben rechts, also dort, wo ein Kind es kaum trifft und nichts daran lockt.

---

## 5. Zeichen

![Zeichen](gestaltung/zeichen.png)

| Zeichen | Aussehen | Wo |
|---|---|---|
| **Du bist dran** | Der Boden unter der eigenen Figur leuchtet gelb, die Figur hebt den Kopf, dazu ein kurzer, immer gleicher Ton. | bei der Figur |
| **Das ist gemeint** | Nur leicht hervorgehoben, für alles gleich: Ein Ding, das das Kind bewegen oder antippen soll, pulsiert selbst sanft (etwa 3 % größer, alle 2,4 Sekunden). Wo noch kein Ding liegt (ein Platz, ein Teller, ein Vorrat), zeigt ein dünner, hell-cremefarbener Ring die Stelle und wird langsam etwas deutlicher und wieder blasser. Kein Blinken, keine kräftigen gelben Ringe. Ein angetipptes Ding wird etwas größer und hört auf zu pulsieren, ein gewählter Ring wird gelb. Bis 3.12.2026 stand um jedes Ding ein kräftiger gelber Ring, der jede Sekunde pulsierte. | am Ding |
| **Fertig** | Ein runder blauer Weiter-Knopf mit weißem Pfeil, im selben Stil wie die Daumen (gefüllter Kreis, heller Rand, weißes Zeichen). Er leuchtet und der Pfeil stupst nach rechts, sobald das Kind gehandelt hat und innehält. Bis 30.11.2026 war es eine Klingel, bis 1.12.2026 ein gelber Knopf oben rechts. | oben in der Mitte, am Platz der Daumen. Zeigt eine Karte dabei nur etwas (Hüpfkästchen: der Würfel), rückt die Karte nach links. |
| **Ja oder Nein** | Daumen hoch in Grün, Daumen runter in Grau. Die Richtung zeigt den Unterschied, nicht nur die Farbe. | oben in der Mitte |
| **Karte** | Gefaltete Karte mit rotem Punkt. | oben links |
| **Zahl als Antwort** | Helle Karte mit Punktbild, die Null und alles über sechs als Ziffer. Wo nach Keksen gefragt wird, zeigt die Karte Kekse. | oben in der Mitte |
| **Zahl, die jemand sagt** | Sprechblase mit Punktbild über der Eule oder der Figur. Sie bleibt stehen, solange die Frage gilt. | über der Figur |
| **Lösung** | Ein Holzschild am Stiel, das die Eule hochhält, mit grünem Rand um das Bild: die richtige Karte oder die Anzahl. Bei Ja/Nein gibt es kein Schild; die Eule nickt oder schaut nur. Eins bis sechs stehen als Würfelpunkte darauf, die Null und alles über sechs als Ziffer. Es kommt erst, wenn die Eule die Lösung zeigt. | über der Eule |
| **Richtig oder noch nicht** | Die Eule nickt zweimal, oder sie schaut einmal nach links und rechts. Nur der Kopf bewegt sich, etwa eine Sekunde lang. | an der Eule |

**Gelb heißt immer „hier geht es weiter“.** Gelb kommt deshalb in keinem Hintergrund und bei keinem Zählding als Hauptfarbe vor.

**Es gibt kein Zeichen für „falsch“.** Kein Rot, kein Kreuz. Nach einer falschen Antwort zeigt die Eule die Lösung (E18).

---

## 6. Farben

| Zweck | Farbe | Wert |
|---|---|---|
| Himmel | Hellblau | `#DCEEF5` |
| Wiese | Hellgrün | `#CFE5BE` |
| Büsche, Hügel | Grün | `#B9D6A4` |
| Holz, Wege | Sand | `#E8D5B5` |
| Decke | Creme | `#F6EBD9` |
| Papier, Karten | Warmes Weiß | `#FFFDF8` |
| Tinte (Augen, Punkte, Schrift) | Dunkelgrau | `#2F3440` |
| Leuchten | Gelb | `#FFD23F` |
| Fertig, Ja | Grün | `#3DAA6D` |
| Muster 1, immer als Kreis | Blau | `#2E7DD1` |
| Muster 2, immer als Quadrat | Orange | `#F28C28` |

- **Blau und Orange** sind die Farben für Muster und Sortieren. Sie lassen sich auch bei Rot-Grün-Schwäche unterscheiden, und jede Farbe hat ihre eigene Form (UX 8).
- **Reines Schwarz und reines Rot** kommen nicht vor.
- **Jeder Ort hat einen eigenen blassen Grundton** (Wiese grün, Küche warm, Teich blau), damit ein Kind die Orte auseinanderhält. Die Zeichen und die Figuren bleiben überall gleich.

---

## 7. Bewegung

- **Dinge bewegen sich weich und kurz,** höchstens eine Sekunde, mit sanftem Abbremsen (UX 8).
- **Figuren stehen still,** wenn nichts passiert. Das ursprünglich geplante leichte Atmen ist weggelassen: Ständige Bewegung lenkt ab (E17) und kostet auf günstigen Handys Kraft (27). Im Hintergrund bewegt sich nichts.
- **Getipptes antwortet sofort** (UX 4): Ein Keks leuchtet und rutscht an seinen Platz, eine Karte bekommt einen gelben Rahmen, dazu ein leises Klicken.
- **Bei „Bewegung reduzieren“** blendet das Spiel nur ein und aus.

---

## 8. Stimme und Ton

- **Die Eule hat eine warme, ruhige Erwachsenenstimme,** deutlich und etwas langsamer als im Alltag, etwa 110 bis 120 Wörter pro Minute. Keine Piepsstimme, kein Babyton.
- **Zahlwörter und Mathe-Wörter werden leicht betont** und immer gleich gesprochen (E5): „Gib ihr **drei** Kekse.“
- **Im Prototyp spricht die Sprachausgabe des Geräts,** auf Deutsch und etwas verlangsamt. Echte Aufnahmen kommen in Meilenstein 6. Bis dahin prüfen wir die Sätze, nicht den Klang.
- **Drei feste Töne:** „du bist dran“ (zwei kurze aufsteigende Töne), „richtig“ (ein weicher, heller Ton), „angetippt“ (ein leises Klicken). Es gibt keinen Ton für „falsch“.
- **Geräusche des Ortes** sind leise und schweigen, solange das Kind dran ist (UX 7). Es gibt keine Musik während einer Frage.

---

## 9. Schrift

Kinder lesen nichts (11). Schrift gibt es nur im Elternbereich: die Schrift des Geräts, mindestens 16 Punkt, dunkelgrau auf warmem Weiß.

---

## 10. Was geprüft werden muss

Am Prototyp mit echten Kindern:

- Erkennt jedes Kind seine Figur wieder, auch klein auf der Karte?
- Findet jedes Kind unter den sechs Figuren eine, die es mag? Fehlt eine?
- Verstehen Dreijährige den leuchtenden Boden als „ich bin dran“?
- Ist der blasse Hintergrund hell genug bei Sonne und auf einem günstigen Handy?
- Wird der Weiter-Knopf als „fertig“ verstanden? Wenn nicht: zurück zur Klingel. (Der Daumen wurde es im ersten Test nicht und war mit Ja und Nein doppelt belegt.)

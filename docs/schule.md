# Schule (Modus „Klasse 3“)

Eine eigene Station für Schulkinder ab der dritten Klasse: Mathe üben im Klassenzimmer, mit Noten. Sie ist getrennt von der Welt der Eule: eigener Stand (`schule` im Eintrag des Kindes), keine Eule, keine Tiere. Vom Klassenzimmer führt ein Link zur Eule, wo das Schulkind mit eigenem, getrennt gemessenem Lernstand spielt. Abgeleitet aus `js/schule/`.

## Für wen

Für starke Rechner der dritten Klasse. Die Aufgaben richten sich am [Hamburger Bildungsplan Mathematik Grundschule (2022)](https://epub.sub.uni-hamburg.de/epub/volltexte/2023/144943/pdf/mathematik_gs_2022.pdf) aus, Zahlenraum bis 1000 und etwas darüber. Schwerpunkte sind, was bei starken Kindern oft noch hakt: Aufgaben genau lesen, Zahlenstrahl mit ungewohnter Skala, systematisch alle Möglichkeiten finden.

## Anlegen und Start

- Eltern legen ein Schulkind im Eltern-Blick mit „Schulkind hinzufügen“ an (Alter 7, 8 oder 9). Unter „Profil bearbeiten“ wird ein Kind mit einem Alter ab 7 zum Schulkind. Ein Tipp auf seine Karte auf der Startseite führt ins Klassenzimmer. Ein Schulkind steht neben den anderen Kindern auf der Startseite ([Elternbereich](elternbereich.md#kinder)).
- Der Start zeigt das Klassenzimmer mit dem Profilbild, wie viel Schulzeit heute noch bleibt, die Klassenwahl (nur Klasse 3 ist da), „Los geht’s“, „Notenheft“, „Meine Seiten“, „Anderes Bild“, dem Link „Zur Eule (Vorschule)“ und „Zur Startseite“ (`zeigeSchulStart` in `js/schule/einstieg.js`). Ist die Schulzeit für heute um, ist „Los geht’s“ grau.
- **Profilbild:** Jedes Schulkind hat eins, eins der neun Tiere (`SCHUL_FIGUREN` in `js/schule/einstieg.js`; die zehn Smileys sind schon die Mitschüler). Eltern wählen es beim Anlegen und unter „Profil bearbeiten“. Wer noch keins hat, wählt es vor dem ersten Start selbst (`zeigeBildWahl`); ohne Bild geht es nicht in die Schule. Es steht in `schule.figur` und gilt auch als Tier in der Vorschule.

## Eltern in der Schule

Eltern können selbst in die Schule: im Eltern-Blick „In der Schule spielen“. Sie bekommen ein eigenes Notenheft (`daten.elternSchule`), das für kein Kind zählt ([Elternbereich](elternbereich.md#elternmodus-selbst-spielen)).

## Vorschule bei der Eule

Schulkinder dürfen auch in der Welt der Eule spielen. Der Link „Zur Eule (Vorschule)“ startet dort einen Tag wie für jedes andere Kind. Gemessen wird das getrennt: Beim ersten Mal entsteht ein eigener Lernstand der Eulenwelt (`stand` im Eintrag des Kindes, `vorschulStand` in `js/kinder.js`), eingestuft wie mit sechs Jahren, mit der Sprache der Schule. Er zählt nicht für die Noten, und das Notenheft nicht für ihn. Das Tier dort ist das Profilbild; nur ein Schulkind ohne Profilbild bekommt eins nach seinem Geschlecht: die Katze für ein Mädchen, den Fuchs für einen Jungen, ohne Angabe das Smiley. Die Spielzeit gilt wie sonst; nach „Bis morgen“ geht es zur Startseite.
- Zum Ausprobieren: `?quer=schule` spielt eine Stunde, ohne Schulkind mit einem Probestand, der nicht gespeichert wird.

## Eine Stunde

1. **Klassenzimmer.** Die zehn Smileys aus der Welt der Eule sitzen an ihren Tischen (`MITSCHUELER` in `js/schule/klasse.js`), gezeichnet mit denselben Figuren wie in der Vorschule (`js/quer/figuren.js`). Die Schule hat keine eigenen Figuren. Jeder hat einen Namen und eine Art, die zu seinem Smiley passt: Fiete (Zauberer) vergisst alles, Ida (Königin) weiß alles, Kerem (Koch) hat Hunger, Lotta (Clown) malt heimlich, Ben (Schlafmütze) ist müde, Malia (Sportlerin) spielt Fußball, Jonte (Smiley mit Sonnenbrille) macht Witze, Yusuf (Pirat) sammelt Karten, Pia (Taucherin) flüstert, Emil (Astronautin) zählt die Minuten. Der Platz des Spielers ist vorn in der Mitte: Dort sitzt das Kind selbst mit seinem Profilbild, Heft und Bleistift vor sich auf dem Tisch.
2. **Tafel.** Die Lehrerin ist die Eule (Frau Eule). Sie geht zur Tafel, schreibt Datum und die offenen Seiten an (bis zu drei, hinter jeder „neu“, „üben“, „★ Klasse 4“ oder „noch einmal“), sagt sie und setzt sich an den Computer. Danach spricht sie nur, wenn es nötig ist, dann streng, aber lustig (`LEHRERIN_SAGT` in `js/schule/klasse.js`): Sie bittet um Ruhe („Ruhe bitte. Ich bin eine Eule. Ich höre sogar eine Maus flüstern.“), beendet Gespräche während der Arbeit, sagt „Jetzt nicht“, wer in der Stille fragt, legt fertige Seiten nach, gibt jeder korrigierten Seite einen kurzen Satz zur Note und sagt Pause, Pausenende, Ende der Schulzeit und Schluss an.
3. **Gemurmel.** Ab und zu sagt ein Mitschüler etwas (drei Sätze je Kind), oder er fragt einen anderen mit einer der drei Fragen, und der antwortet (`plauderei`). Geredet wird nur über Fußballkarten (Ronaldo oder Messi), Bleistifte und Radiergummis. Alles, was in der Klasse gesagt wird, steht in einer Sprechblase und wird vorgelesen: jeder Mitschüler mit der Stimme seines Smileys, Frau Eule mit der Stimme der Eule (`js/stimmen.js`), im Tempo der Sprachgruppe „schule“. Die Sätze kommen nacheinander, eine Blase bleibt, bis ihr Satz gesprochen ist. Der Ton-Knopf oben rechts schaltet das ab. Öffnet das Kind das Heft, hört das Sprechen sofort auf. Jeder Satz macht es lauter, mit der Zeit wird es leiser. Ab der Grenze bittet die Lehrerin um Ruhe, danach ist es 45 Sekunden still (`LAERM`). Beim Lösen ist Ruhe: Solange das Heft offen ist, sagt niemand etwas.
4. **Fragen.** Solange das Heft zu ist, bei der Arbeit und in der Pause, kann das Kind einen Mitschüler antippen und ihm eine von genau drei Fragen stellen (`FRAGEN` in `js/schule/klasse.js`): „Hast du Ronaldo oder Messi?“, „Darf ich bitte deinen Bleistift?“ und „Hast du einen Radiergummi?“. Unter den Seitenknöpfen steht der Hinweis dazu. Danach folgt ein kurzes Gespräch (`GESPRAECHE`): Der Mitschüler antwortet nach seiner Art, das Kind sagt etwas dazu (ohne weitere Frage), der Mitschüler antwortet noch einmal. Bei etwa jeder zweiten Frage mischt sich ein anderes Kind ein (`EINWURF`), und während der Arbeit beendet Frau Eule das Gespräch, streng, aber lustig (`SCHLUSS`); in der Pause nicht. Danach ist es bei der Arbeit 15 Sekunden still (`LAERM.stilleNachGespraechMs`); wer dann fragt, bekommt von Frau Eule ein Nein (`jetztNicht`). Das Gemurmel wartet, solange ein Gespräch läuft. Was das Kind sagt, steht in einer Blase über seinem Platz und wird mit seiner eigenen Stimme vorgelesen: der Stimme seiner Figur, nach dem Geschlecht wie ein Junge oder ein Mädchen (`js/stimmen.js`, wie der Spieler in der Eulenwelt).
5. **Gefragt werden.** Einmal je Stunde, nach der ersten fertigen Seite, fragt jemand das Kind, meist der Sitznachbar, mit einer der drei Fragen. Bei Bleistift und Radiergummi sind „Ja, hier“ und „Nein“ beide in Ordnung; bei den Karten antwortet das Kind „Ronaldo“, „Messi“ oder „Keinen“. Das Kind sagt seine Antwort mit eigener Stimme, der Mitschüler antwortet darauf. Das Spiel merkt sich je Kind die letzte Antwort (`schule.leihen`) und lässt es beim nächsten Mal darauf anspielen. Wer etwas geliehen hat, gibt es am Ende der Stunde zurück.
6. **Drei offene Übungsseiten: normal, Stern, Fehler.** Es liegen bis zu drei Seiten zum Üben offen (`schule.offen`, `PLAETZE` in `js/schule/noten.js`), jede auf ihrem Platz: eine normale Seite aus Klasse 3, eine Sternseite mit Stoff aus Klasse 4 und eine Fehlerseite mit genau den Aufgaben, die zuletzt auch nach drei Abgaben nicht stimmten (siehe [Fehlerseite](#fehlerseite)). Gibt es noch keinen Typ auf Niveau 4, liegt auf dem Sternplatz eine zweite normale Seite. Gibt es nichts nachzuholen, bleibt der Fehlerplatz leer, bis wieder etwas dazukommt. Unter dem eigenen Platz steht für jede ein Knopf (Seite und Thema, eine angefangene mit „angefangen“). Das Kind wählt selbst, welche es macht, und darf zwischendurch wechseln. Eine Seite geht erst weg, wenn sie ganz abgearbeitet ist: Jeder Teil ist richtig, im ersten Versuch oder nach einer Verbesserung, oder hat nach der dritten Abgabe die Lösung. Dann legt Frau Eule sofort eine neue Seite auf denselben Platz (`fuelleSeiten`), schreibt die offenen Seiten an die Tafel und sagt es („Seite 12 ist fertig. Dafür gibt es jetzt Seite 11.“). Eine angefangene Seite bleibt mit allen Antworten, Versuchen, Hilfen und Abgaben gespeichert, über Pause, Stundenende und Schulschluss hinweg, und geht beim nächsten Öffnen genau dort weiter. Eine Stunde ist vorbei, wenn drei Seiten fertig sind oder die Zeit um ist. Im Heft steht immer nur eine Aufgabe, oben springen nummerierte Knöpfe zu jeder Aufgabe, „Nächste Aufgabe“ führt weiter. Oben rechts im Heft führt „Klassenzimmer“ zurück in die Klasse; die Seite bleibt dabei, wie sie ist, und unter dem eigenen Platz lassen sich wieder alle offenen Seiten wählen. Rechts der Ziffernblock (eine echte Tastatur geht auch); Vollbild und Eltern-Blick liegen in der Schule oben rechts. Ein Antwortfeld nimmt bis zu sieben Ziffern (`MAX_ZIFFERN` in `js/schule/schule.js`), genug für die Zahlen bis 1 000 000 auf den Sternseiten. Das grüne Häkchen (✓) unten rechts am Ziffernblock bestätigt eine Antwort und springt zum nächsten Feld; ob sie stimmt, sagt es nicht. Bis zum Abgeben lässt sich jede Antwort ändern. Sind alle Felder ausgefüllt, kommt „Abgeben“, dann die Korrektur, siehe [Hilfen](#hilfen). Sind alle Teile erledigt, kommt „Fertig“.

   **Auf dem Smartphone steht das Heft immer hochkant** (`#quer.hochkant` in `css/schule.css`): oben das Blatt über die ganze Breite, darunter Flüstern und Ziffernblock, gut mit dem Daumen zu erreichen; das Klassenzimmer ist so lange weg. Hält das Kind das Telefon quer (Höhe bis 520 Pixel), dreht sich das Heft um 90 Grad zurück, sodass es zum Rechnen das Telefon hochkant nimmt. Das Klassenzimmer bleibt quer, Tablets bleiben, wie sie sind. Lange Zahlwörter wie „einhundertneunundsiebzigtausenddreiundvierzig“ trennen an tausend, hundert und „und“ (`zahlwortHtml` in `js/schule/heftansicht.js`), statt unter das Antwortfeld zu laufen. Eine Lücke ist nur ein „?“ für sich; ein Fragezeichen am Satzende bleibt Satzzeichen.
7. **Wertung.** Punkte je Aufgabe am Rand, unten Punkte, Note und ein kurzer Satz der Lehrerin.
8. **Pause.** Siehe [Zeit und Pausen](#zeit-und-pausen). In der Pause spielt das Kind, wenn es will, ein Spiel allein auf Zeit: Memory (8 Paare) oder Doppelt (10 Runden, genau ein Bild auf beiden Karten, jeder falsche Tipp kostet 2 Sekunden; die Karten sind so groß wie möglich, und die Bilder liegen wie bei „Gleiches Bild finden“, `js/quer/bildkarte.js`). Bestzeit, die letzten 20 Zeiten und Fehler werden gespeichert.
9. **Schluss.** Die Lehrerin verabschiedet sich, die Noten der Stunde stehen auf einer Karte, dazu „Notenheft“ und „Noch eine Stunde“. Ist die Schulzeit für heute um, steht dort „Schulzeit für heute um“ und nur „Notenheft“.

## Zeit und Pausen

`js/schule/zeit.js` zählt, wie lange das Kind heute in der Schule war (`schule.zeit = { tag, ms }`, an einem neuen Tag wieder null). Gezählt wird, solange eine Stunde läuft; zwischen zwei Takten der Uhr höchstens fünf Sekunden, damit ein schlafendes Gerät nicht mitzählt.

- **Pausen nach der Uhr:** Nach zehn Minuten Arbeit kommen fünf Minuten Pause, immer wieder: Pause ist in Minute 10 bis 15, 25 bis 30, 40 bis 45 und so weiter (`istPause`). Es klingelt, Frau Eule sagt es, und das Heft geht zu; was darin steht, bleibt. Das Kind entscheidet selbst, wo und wie es die Pause verbringt: weiter üben („Weiter üben“ öffnet das Heft wieder, sonst der Knopf unter dem eigenen Platz), Memory oder Doppelt spielen, so oft es will, oder im Klassenzimmer bleiben und die anderen etwas fragen (kein „Ruhe bitte“, mehr Gemurmel). Oben links steht „Pause in 7 Min.“ oder „Pause: noch 3:12“ mit „Weiter üben“ und „Spielen“. Ist die Pause um, geht das Heft wieder auf; ein Spiel, das gerade läuft, darf zu Ende gespielt werden.
- **Schulzeit pro Tag:** Eltern stellen sie beim Anlegen und unter „Profil bearbeiten“ ein, 30 Minuten bis 3 Stunden (`SCHULZEIT`, Vorschlag 1 Stunde, `schule.proTag`). Ist sie um, sagt es Frau Eule; eine angefangene Seite darf noch fertig werden, dann ist für heute Schluss. Eltern in der Schule haben keine Grenze, die Pausen gelten auch für sie.

## Aufgabentypen

`js/schule/aufgaben.js` baut jede Seite neu aus dem Zufall. Eine Seite hat einen Typ und ein Niveau (ein bis drei Sterne, bei vier Typen ein viertes, siehe [Übergang zu Klasse 4](#übergang-zu-klasse-4)) und bis zu fünf Aufgaben mit mehreren Teilen. „Start“ ist das Niveau eines neuen Schulkinds, „Braucht“ die Grundlagen, die sitzen müssen, bevor der Typ neu dazukommt (`TYPEN[t].start` und `TYPEN[t].braucht`).

| Typ | Inhalt | Start | Braucht |
| --- | --- | --- | --- |
| Stellenwerte und Bündeln | Zahl aus H, Z, E, auch gebündelt (16H 4Z 21E) und durcheinander; Umrechnen; Zahlwörter; wie viele Zehner insgesamt | ★★★ | – |
| Rechnen mit Zehnern, Hundertern, Tausendern | volle Zehner, Hunderter und Tausender plus, minus, ergänzen, Lücken, mal und geteilt (3 · 200, 800 : 4, 700 : 100), dazu ein Päckchen 3 + 4, 30 + 40, 300 + 400; ★ nur Zehner bis 100, ★★ Hunderter bis 1000 (dazu 80 + 50), ★★★ Tausender bis 10 000 (dazu 700 + 500). Hilfen rechnen in Einheiten („4 Hunderter − 2 Hunderter“), mit Bild | ★ | – |
| Nachbarn, Runden, Mitte | Vorgänger, Nachfolger, Nachbarzehner und -hunderter, Runden, Mitte; auf drei Sternen gemischt, damit man genau liest | ★★★ | Stellenwerte |
| Zahlenstrahl | Ausschnitt mit 20 Strichen, Schrittgröße 1 bis 50, Pfeile ablesen; Schrittgröße bestimmen | ★★ | Stellenwerte |
| Plus und Minus im Kopf | bis 1000, Ergänzen, Platzhalter, geschickt rechnen | ★★ | Stellenwerte, Zehner/Hunderter/Tausender |
| Schriftlich addieren | zwei oder drei Zahlen untereinander, mit Übertrag; Überschlag | ★★ | Kopfrechnen |
| Schriftlich subtrahieren | Abziehen mit Entbündeln (Tauschen): ★ ohne Tauschen, ★★ einmal, ★★★ zweimal, auch über die Null (503 − 248) und 1000 − …; Überschlag | ★ | Kopfrechnen, schriftlich addieren |
| Mal und Geteilt | Einmaleins, Platzhalter, Teilen mit Rest, Zehnereinmaleins, zerlegen | ★★ | – |
| Mal und Geteilt mit großen Zahlen | halbschriftlich: 37 · 6 als 30 · 6 + 7 · 6 (Malkreuz), 72 : 4 als 40 : 4 + 32 : 4; ★★★ auch dreistellig (243 · 4, 894 : 6); Sachaufgaben und Platzhalter | ★ | Einmaleins, Kopfrechnen |
| Zahlenrätsel | Bedingungen an H, Z, E („doppelt so viele Zehner“), Zahl denken, Ziffernkarten | ★★ | Stellenwerte, Einmaleins |
| Alle Möglichkeiten finden | Ziffernkarten, Plättchen in der Stellentafel, ein Plättchen wegnehmen | ★★ | Stellenwerte |
| Sachaufgaben | Geld in Cent, Längen in Zentimetern, Teilen in Gruppen; ab drei Sternen mit einer Angabe zu viel | ★★ | Kopfrechnen, Einmaleins |
| Uhr und Zeit | Uhr lesen (★ Viertelstunden, ★★ Fünfminuten, ★★★ jede Minute nach halb), Ende einer Zeitspanne, Dauer in Minuten, h, min und s umrechnen, Kalender (Wochen, Monatstage, Datum über das Monatsende) | ★ | Einmaleins, Kopfrechnen |
| Zahlenmauern und Vergleichen | Zahlenmauern mit drei oder vier Reihen (★★ und ★★★ auch nach unten rechnen), Rechendreiecke (★★★ innen alles gesucht), größte, kleinste und zweite Zahl beim Ordnen | ★ | Kopfrechnen |
| Diagramme und Zufall | Säulendiagramm lesen (★★ ein Kästchen sind 2 Kinder), Tabelle, „wie viele mehr“, Kugeln im Sack: wie viele ziehen, damit es sicher passt | ★ | Kopfrechnen |
| Symmetrie und Flächen | Figur an der Spiegelachse ergänzen (Kästchen zählen, Spalte des Spiegelbilds), Spiegelachsen von Formen, Fläche und Rand in Kästchen (★★★ L-Form) | ★ | Einmaleins |
| Würfel und Körper | Bauplan und Würfelgebäude (★★ wie viele fehlen zum Quader, ★★★ nur das Bild), Würfelnetz falten (gegenüber), Ecken, Kanten und Flächen von Würfel, Quader, Pyramide und Prisma, Augen eines Spielwürfels | ★ | Kopfrechnen |
| Gewicht und Länge | g und kg, mm, cm, m und km umrechnen, auch gemischt (2 kg 450 g); Äpfel im Korb, Runden auf dem Sportplatz | ★ | Stellenwerte, Einmaleins |

## Noten

- **Je Seite:** nach Punkten. Ab 95 % eine 1, ab 80 % eine 2, ab 65 % eine 3, ab 50 % eine 4, ab 25 % eine 5, sonst eine 6 (`SCHLUESSEL` in `js/schule/noten.js`).
- **Je Aufgabentyp:** Durchschnitt der letzten fünf Seiten dieses Typs, eine Stelle nach dem Komma.
- **Gesamt:** Durchschnitt der Typen, sodass jeder Typ gleich zählt.
- **Je Teil nach Versuchen:** richtig im 1. Versuch 1 Punkt, im 2. ½, im 3. ¼, nach der Lösung 0 (`PUNKTE` in `js/schule/hilfen.js`). Bei „Alle Möglichkeiten“ zählt jede Zahl der Liste einen Punkt, mal derselbe Faktor.

## Hilfen

Wie bei einer Klassenarbeit wird erst nach dem Abgeben geprüft. Beim Lösen sieht das Kind kein Richtig und kein Falsch, auch die Aufgabenknöpfe oben werden nur blau, nicht grün. Nach dem Abgeben kommt die Korrektur: Jede Antwort wird grün und fest oder rot durchgestrichen, und das Heft springt zur ersten Aufgabe mit etwas Rotem. Die abgegebene Antwort ist der 1. Versuch.

**Richtig:** Neben „Richtig.“ stehen die Knöpfe „Hilfe 1“ und „Hilfe 2“. Beide lassen sich sofort und in beliebiger Reihenfolge aufklappen (Hilfe 2 mit Bild, wo es eins gibt).

**Falsch:** Unter der roten Antwort steht Hilfe 1. Das Kind verbessert, bestätigt mit dem Häkchen und gibt noch einmal ab („Nochmal abgeben (2. Mal)“). Ist die Antwort wieder rot, kommt Hilfe 2 und eine dritte Abgabe. Insgesamt wird dreimal abgegeben; ist es dann noch rot, steht die Lösung, und der Teil ist nur noch zum Ansehen. Geprüft werden bei jeder Abgabe nur die Teile, die noch nicht grün sind.

1. Nach der 1. Abgabe mit Fehler steht unter der Aufgabe **Hilfe 1**: der Weg, ohne Ergebnis. Erkennt das Spiel einen typischen Fehler, steht davor ein gezielter Satz, etwa „Lies nochmal: Gefragt ist der Nachbarzehner, nicht der Nachbarhunderter“, „Übertrag vergessen?“ oder „Fast. Du liegst um eins daneben“.
2. Nach der 2. kommt **Hilfe 2**: der erste Schritt mit den echten Zahlen der Aufgabe, der letzte bleibt offen. Dazu, wo Zahlen allein nicht reichen, ein Bild.
3. Nach der 3. steht die **Lösung**: der kurze Rechenweg in einer Zeile, am Ende das Ergebnis. Der Teil ist dann erledigt.

Die Texte stehen nicht bei jeder Aufgabe, sondern je Rechenart (gut 100, `HILFEN` in `js/schule/hilfen.js`). Jeder Teil einer Aufgabe trägt in `teil.hilfe` seine Rechenart und seine Zahlen, die Vorlagen setzen sie ein. Effizient und knapp: kein Lob, kein Gerede, nur Mathematik.

Die Bilder (`js/schule/hilfbilder.js`): Hunderterplatten, Zehnerstangen und Einerwürfel für Stellenwerte und Bündeln, ein kurzer Zahlenstrahl für Nachbarn, Runden und Mitte, der Zahlenstrahl der Aufgabe mit gezählten Schritten, der Rechenstrich mit Sprüngen für Plus, Minus und Ergänzen, die Stellentafel mit rotem Übertrag für schriftliches Rechnen, ein Punktefeld für Mal und Geteilt (der Rest rot daneben), Plättchen in der Stellentafel für „Alle Möglichkeiten“. Vor der Lösung steht am letzten Schritt „?“.

Tests (`test/schule-hilfen.test.mjs`): Jede Rechenart hat alle drei Stufen, Hilfe 1 nennt nie das Ergebnis, die Lösung endet mit ihm, typische Fehler werden erkannt.

## Was die Lehrerin auswählt

Die Seiten werden zur Laufzeit erzeugt, nicht fest vorgegeben: Die Lehrerin wählt den Typ aus den Noten des Kindes, dann baut `baueSeite` in `js/schule/aufgaben.js` die Aufgaben mit Zufallszahlen neu. Sobald eine Seite offen liegt, ist sie mit ihren Aufgaben gespeichert und bleibt gleich, bis sie fertig ist.

`planeSeiten` in `js/schule/noten.js` wählt die zwei besten Typen in der besten Reihenfolge: erst üben, dann Neues. Für den normalen Platz nimmt `planeNaechste` den besten davon, der nicht schon offen liegt und keine Sternseite ist; passt keiner, den am längsten nicht geübten erlaubten Typ. Für den Sternplatz nimmt `planeStern` einen Typ auf Niveau 4: was dort wackelt zuerst, sonst den am längsten nicht geübten.

- **Erste Seite:** Was wackelt (schlechteste Note ab 2,5). Wackelt auch eine Grundlage davon, kommt zuerst die Grundlage, denn dort liegt meist der Fehler: Wackelt schriftlich subtrahieren und auch Minus im Kopf, übt das Kind zuerst Minus im Kopf. Wackelt nichts, kommt der am längsten nicht geübte Typ zur Wiederholung.
- **Zweite Seite:** Neues in der Reihenfolge des Buchs, aber nur, wenn alle Grundlagen sitzen (`TYPEN[t].braucht`, Spalte „Braucht“ in [Aufgabentypen](#aufgabentypen), Note besser als 2,5). So kommt etwa Plus und Minus im Kopf erst, wenn Stellenwerte und das Rechnen mit Zehnern, Hundertern, Tausendern sitzen, und schriftlich subtrahieren erst nach Kopfrechnen und schriftlich addieren. Gibt es nichts Neues, kommt der nächste am längsten nicht geübte Typ.
- An der Tafel steht hinter der Seite „neu“ oder „üben“, und Frau Eule sagt es dazu („Zuerst übt ihr Seite 34. Auf Seite 48 kommt dann etwas Neues.“). Die Wahl ist fest, ohne Zufall.

Ein neues Schulkind beginnt mit Stellenwerten (★★★) auf dem normalen Platz und dem Rechnen mit Zehnern auf ★ auf dem Sternplatz, der dann noch eine normale Seite trägt; so fängt das Rechnen klein an, nicht gleich mit großen Zahlen. Nach einer Seite mit mindestens 90 % steigt das Niveau des Typs, unter 60 % sinkt es. Die Seitenzahl kommt aus dem Kapitel des Typs und dem Niveau, wie in einem Schulbuch.

## Übergang zu Klasse 4

Klasse 3 wächst langsam in Klasse 4 hinein; eine eigene Klasse 4 gibt es noch nicht (siehe [Weitere Klassen](#weitere-klassen)):

- **Niveau 4 (Sternseiten):** Stellenwerte, Plus und Minus im Kopf, schriftlich addieren und schriftlich subtrahieren haben ein viertes Niveau mit Stoff aus Klasse 4 (`js/schule/vorgriff.js`): Zahlen bis 1 000 000 mit HT, ZT und T, Zahlwörter bis 999 999, Runden auf Tausender, Kopfrechnen mit Tausendern, Ergänzen bis 10 000, schriftlich mit vierstelligen Zahlen. Die Hilfen dazu stehen in `js/schule/hilfen-vorgriff.js`.
- **Nur wenn es sitzt:** Von Niveau 3 auf 4 geht es nur, wenn die Seite mindestens 90 % hat und der Typ insgesamt mit Note 2 oder besser sitzt.
- **Ein Sternplatz:** Von den offenen Seiten liegt eine Sternseite auf dem Sternplatz, nie eine zweite. Die normale Seite ist immer eine Übung aus Klasse 3. Ist noch kein Typ auf Niveau 4, liegt auf dem Sternplatz eine zweite normale Seite. An der Tafel steht „★ Klasse 4“, Frau Eule sagt es dazu.
- **Seitenzahlen:** Sternseiten stehen hinten im Buch, ab Seite 200.
- **Notenheft:** „Auf dem Weg zu Klasse 4: 2 von 4 Sternthemen sitzen.“ Sitzen alle, steht dort „Bereit für Klasse 4“ (`klasse4Stand` in `js/schule/noten.js`). Der Wechsel in eine Klasse 4 kommt erst, wenn es sie gibt.

## Notenheft und Eltern-Blick

**Korrigierte Seiten zum Nachschauen:** Jede korrigierte Seite bleibt mit Aufgaben, Antworten und Versuchen in `schule.hefte` (`verbucheHeft`, bis zu 1000 Seiten, etwa 1,5 bis 2,5 KB je Seite, zusammen etwa 2 MB). Im Notenheft, für Kind und Eltern, steht jede als aufklappbare Zeile, und das Kind kommt über den Knopf „Meine Seiten“ auf dem Schulstart direkt dorthin (`zeigeMeineSeiten`, `heftSeitenHtml`); der Inhalt wird erst beim Aufklappen gebaut (`js/schule/heftansicht.js`). Richtige Antworten zeigen darunter Hilfe 1 und 2 als Weg, falsche alle Hilfen bis zur Lösung. Wird der Speicher des Browsers knapp, kürzt `speichereNeubau` zuerst die ältesten gespeicherten Seiten; Noten und Lernstand bleiben.

**Richtige Antworten:** Im Heft lassen sich nach einer richtigen Antwort Hilfe 1 und Hilfe 2 über zwei Knöpfe aufklappen (`hilfeKnoepfeHtml`); im Notenheft stehen sie offen („Richtig. So geht der Weg:“), mit Bild, wo es eins gibt.

Das Notenheft zeigt Gesamtnote, Note, Niveau, Seiten und den Anteil richtiger Antworten im 1. Versuch je Typ, die letzten zehn Seiten und die Rekorde der Pause. Das Kind sieht es selbst (Start und Schluss der Stunde), die Eltern im Eltern-Blick auf der Seite des Kindes, darunter getrennt Lernbericht und Lernstand der Vorschule, dazu zurücksetzen und entfernen wie sonst auch.

## Ton

Trocken, frech, aus dem Schulalltag einer dritten Klasse, mit eigenen Figuren, Namen und Sprüchen. Die Satzregeln der Eulenwelt für Drei- bis Sechsjährige (keine Rechenzeichen, Zahlen als Wort, keine Wertung) gelten hier nicht, die Liste der verbotenen Laute schon.

## Fehlerseite

Auf dem Fehlerplatz liegen genau die Aufgaben, die zuletzt auch nach der dritten Abgabe nicht stimmten, mit denselben Zahlen wie damals (`sammleFehler`, `FEHLER_MAX` in `js/schule/noten.js`). Sie kommen aus den korrigierten Seiten in `schule.hefte`, die neuesten zuerst, höchstens fünf. Eine Aufgabe, die schon auf einer Fehlerseite stand, merkt sich die Heftseite (`nachgeholt`), damit sie nicht zweimal kommt. Stimmt sie auf der Fehlerseite wieder nicht, steht sie dort als neuer Fehler im Heft und kommt noch einmal.

- **Seitenzahl:** Fehlerseiten stehen im Übungsteil hinten, ab Seite 401. Über der Seite steht „Aufgaben von neulich“, an der Tafel „noch einmal“.
- **Noten:** Die Fehlerseite bekommt eine Note und steht im Notenheft, ändert aber kein Niveau und zählt für keinen Typ: Ihre Aufgaben gehören zu verschiedenen Themen. Ihre Sterne sind die höchsten ihrer Aufgaben, höchstens drei, damit sie nicht als Sternseite gilt.
- **Leer:** Gibt es nichts nachzuholen, bleibt der Platz leer. Sobald eine fertige Seite einen Fehler hat, legt Frau Eule gleich die Fehlerseite dazu.

## Daten

```js
daten.profile[i].schule = { version: 1, name, klasse: 3, angelegt, alter, geschlecht,
  niveau: { stellen: 3, … },                       // je Typ 1 bis 3, Typen mit Vorgriff bis 4
  seiten: [{ typ, nr, niveau, punkte, max, note, datum, erste }],   // höchstens 300; erste: Anteil im 1. Versuch
  hefte: [{ typ, nr, niveau, datum, note, punkte, max, aufgaben, eingaben, versuche,
    nachgeholt }],                                 // korrigierte Seiten; nachgeholt: Aufgaben, die schon auf einer Fehlerseite standen
  offen: [{ platz, typ, nr, niveau, warum, aufgaben, // bis zu drei offene Seiten mit ihren Aufgaben;
                                                   // platz: normal, stern oder fehler; typ der Fehlerseite: 'fehler'
    eingaben, stand, abgaben }],                   // was schon darin steht (erst, wenn sie geöffnet wurde)
  stunden, leihen: { Fiete: { ja, nein, zuletzt } },
  figur,                                           // Profilbild, eins der neun Tiere
  proTag, zeit: { tag, ms },                       // Schulzeit pro Tag in Minuten, heute schon in der Schule
  spiele: { memory: { zeiten: [{ ms, fehler, zuege, datum }], best, gespielt }, doppelt: { … } } }
```

Eltern, die selbst in der Schule spielen, haben denselben Stand unter `daten.elternSchule`; für sie gilt keine Schulzeit pro Tag.

## Weitere Klassen

Bisher gibt es nur die dritte Klasse. Klasse 1, 2 und 4 stehen als Platzhalter da: beim Anlegen eines Schulkinds, unter „Profil bearbeiten“ und auf dem Start der Schule als graue Knöpfe mit „bald“ (`KLASSEN`, `klassenWahl` in `js/schule/einstieg.js`), dazu ein Satz in „Hilfe & Infos“.

Vorschlag, wie sie dazukommen:

- **Eine Datei je Klasse** mit den Aufgabentypen: `js/schule/klasse1.js`, `klasse2.js`, `klasse4.js` neben dem heutigen `aufgaben.js` (Klasse 3). Jede liefert `TYPEN` und `baueSeite` in derselben Form; jeder Teil trägt wie heute `teil.hilfe = { art, … }`. Ein kleines Verzeichnis `js/schule/klassen.js` wählt nach `schule.klasse`.
- **Alles andere bleibt geteilt:** Klassenzimmer, Lehrerin, Pause, Noten, Notenheft, Hilfen (`hilfen.js`) und ihre Bilder. Neue Rechenarten bekommen dort ihre Vorlagen; viele gibt es schon (Plus, Minus, Ergänzen, Nachbarn, Einmaleins, Zahlenstrahl, Sachaufgaben).
- **Stand je Klasse:** `schule.klasse` bestimmt die Typen; `niveau` und `seiten` bekommen die Klasse dazu (`seiten[].klasse`), damit das Notenheft beim Wechsel nicht mischt. Eltern wechseln die Klasse unter „Profil bearbeiten“; das Alter schlägt sie nur vor.
- **Klasse 1 und 2:** Zahlenraum bis 20 und bis 100, Zehnerübergang, Verdoppeln und Halbieren, kleines Einmaleins (Klasse 2), Uhr und Geld. Wer noch kaum liest, braucht Vorlesen: Die Lehrerin spricht Titel und Aufgabe (wie die Eule), und Bilder ersetzen lange Sätze. Kürzere Seiten (3 statt 5 Aufgaben).
- **Klasse 4:** Zahlenraum bis zur Million, schriftliches Subtrahieren, Multiplizieren und Dividieren, Größen mit Komma (Euro, Meter), Sachaufgaben mit zwei Schritten, Brüche als Vorstufe.
- **Reihenfolge:** zuerst Klasse 4 (dasselbe Lesen wie Klasse 3, nur neue Typen), dann Klasse 2, zuletzt Klasse 1 (braucht das Vorlesen).

## Code

| Datei | Inhalt |
| --- | --- |
| `js/schule/aufgaben.js` | Aufgabentypen, Seiten bauen, werten (rein) |
| `js/schule/rechnen.js` | Schriftlich subtrahieren und halbschriftlich mal und geteilt (rein) |
| `js/schule/bausteine.js` | Zufall, Teile, Stellen beim Subtrahieren, Zerlegen zum Teilen (rein) |
| `js/schule/hilfen-rechnen.js` | Hilfen zu den Typen aus `rechnen.js` (rein) |
| `js/schule/groessen.js` | Uhr und Zeit, Gewicht und Länge (rein) |
| `js/schule/hilfen-groessen.js` | Hilfen zu den Größen (rein) |
| `js/schule/mauern.js` | Zahlenmauern, Rechendreiecke, Vergleichen, Diagramme und Zufall (rein) |
| `js/schule/hilfen-mauern.js` | Hilfen dazu (rein) |
| `js/schule/raum.js` | Symmetrie, Flächen, Würfelgebäude, Würfelnetze (falten mit `gegenueber`), Körper (rein) |
| `js/schule/hilfen-raum.js` | Hilfen dazu (rein) |
| `js/schule/raumbilder.js` | Bilder dazu: Gitter, Formen, Bauplan, Gebäude, Netz, Körper (rein) |
| `js/schule/heftansicht.js` | Aufgabenbild, Hilfe-Zeile und korrigierte Seiten zum Nachschauen als HTML (rein bis auf einen Hörer zum Aufklappen) |
| `js/schule/glatt.js` | Rechnen mit Zehnern, Hundertern, Tausendern, je Niveau eine Stufe (rein) |
| `js/schule/hilfen-glatt.js` | Hilfen dazu; das Bild `einheiten` in `hilfbilder.js` (rein) |
| `js/schule/vorgriff.js` | Niveau 4: Sternseiten mit Stoff aus Klasse 4 (rein) |
| `js/schule/hilfen-vorgriff.js` | Hilfen dazu (rein) |
| `js/schule/aufgbilder.js` | Bilder dazu: Mauer, Dreieck, Säulen, Tabelle, Kugeln (rein) |
| `js/schule/noten.js` | Stand, Noten, Wahl der Seiten, Rekorde (rein) |
| `js/schule/klasse.js` | Mitschüler, Lehrerin, die drei Fragen und Gespräche, Lärm, Leihen (rein) |
| `js/schule/zeit.js` | Schulzeit des Tages, Pausen, Grenze (rein) |
| `js/schule/hilfen.js` | Hilfe 1, Hilfe 2, Lösung je Rechenart, Fehler erkennen, Punkte nach Versuchen (rein) |
| `js/schule/hilfbilder.js` | Bilder der Hilfen als SVG-Text |
| `js/schule/spiele.js` | Karten für Memory und Doppelt (rein) |
| `js/schule/bilder.js` | Mitschüler und Eule aus `js/quer/figuren.js`, Klassenzimmer, Zahlenstrahl, Stellentafel als SVG-Text |
| `js/schule/schule.js` | Bild und Bedienung einer Stunde |
| `js/schule/notenheft.js` | Notenheft als HTML-Text |
| `js/schule/einstieg.js` | Anlegen, Start und Eltern-Blick im Rahmen |
| `css/schule.css` | Aussehen; der Raum ist immer 16 zu 9, Größen in `cqh` |
| `test/schule.test.mjs`, `test/schule-hilfen.test.mjs` | Tests der reinen Teile und der Hilfen |

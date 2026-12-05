# Änderungen

Was sich für Kinder, Eltern und Mitarbeitende geändert hat, neueste zuerst. Das Spiel hat keine Versionsnummern; die Abschnitte folgen den Tagen, an denen Pull Requests in `main` kamen. Ältere Schritte stehen in der Git-Geschichte.

## Unveröffentlicht

### Spiel

- Die Eule belehrt nicht mehr, sie ist nur gründlich. Merksätze wie „Wer zweimal zählt, ist sich sicherer.“ und „Halt, das ist doch eine Kugel.“ sind weg. Beim Einräumen schließt sie aus dem Ding, wohin es kommt („Die rollt. Also kommt sie zu den Kugeln.“), beim Prüfen denkt sie ab fünf laut („Dann müssten es eins mehr sein.“), und das Ergebnis heißt nur noch „Es sind fünf.“
- Warum die Eule nachprüft, erfährt das Kind selten und beiläufig: einmal am ersten Morgen die Nestgeschichte (ein übersehenes Ei unter einer Feder), manchmal nachdem sie sich selbst verzählt hat, und einmal je ungeduldigem Gast (Hase, Dino, Clown), der fragt, warum sie prüft. Höchstens einmal am Tag.

### Dokumentation

- Dokumentation mit dem Code abgeglichen: Datenmodell, Modell und Lernmodell sagen jetzt, dass die Steuerung entscheidet, was das Kind gefragt wird, und dass die Ankerprobe läuft; der Eltern-Blick zeigt die Vorschläge für den Alltag (Stationen, Konzept); zwanzig Figuren (UX und UI); Steuerung, Ankerprobe und Zustandsbaum in der Architektur; die Simulation läuft, bis der erreichbare Kern sitzt, nicht 60 Tage; die Ausgabe von `npm run pruefe` in Testen; zwei kaputte Links. Der [Simulationsbericht](docs/berichte/simulation-welt.md) ist neu erzeugt.

### Schule

- Der Start der Schule sagt jetzt „Heute drei Seiten Mathe.“ statt zwei, passend zu den drei offenen Seiten.
- Dokumentation auf den Stand gebracht: [Schule](docs/schule.md) mit der Spalte „Braucht“ je Aufgabentyp, Frau Eule als strenge, lustige Lehrerin, Heft hochkant auf dem Smartphone, Antwortfelder bis sieben Ziffern und „Meine Seiten“ am Start; README mit Schule und neunzehn Figuren; [Testen](docs/testen.md) mit allen Testdateien; A57 und A62 in den [Entscheidungen](docs/entscheidungen.md) angepasst.
- Schule: Statt zwei liegen jetzt drei Seiten offen, jede auf ihrem Platz: eine normale Seite, eine Sternseite mit Stoff aus Klasse 4 und eine Fehlerseite mit genau den Aufgaben, die zuletzt auch nach drei Abgaben nicht stimmten. Solange noch kein Thema einen Stern hat, liegt auf dem Sternplatz eine zweite normale Seite; gibt es nichts nachzuholen, fehlt die Fehlerseite, bis wieder etwas dazukommt.
- Neuer Aufgabentyp „Rechnen mit Zehnern, Hundertern, Tausendern“: plus, minus, Lücken, mal und geteilt mit vollen Zehnern, Hundertern und Tausendern. Er fängt klein an: ★ nur Zehner bis 100, ★★ Hunderter bis 1000, ★★★ Tausender bis 10 000. Ein Päckchen zeigt, warum es geht (3 + 4, 30 + 40, 300 + 400). Die Hilfen rechnen in Einheiten, mit einem Bild aus Zehnerstangen, Hunderterplatten oder Tausenderwürfeln. Plus und Minus im Kopf kommt erst neu dazu, wenn dieser Typ sitzt. Die Seitenzahlen der späteren Kapitel rücken dafür um sechs Seiten nach hinten.

### Auffindbarkeit

- Suchmaschinen finden das Spiel besser: Die Seite heißt „Eulentour – Mathe-Lernspiel für Kinder von 3 bis 6 Jahren“, hat eine Beschreibung, eine Vorschau mit der Eule beim Teilen in Messengern und eine Sitemap. Für Kinder ändert sich nichts.

### Sprache

- Die Eule glaubt nicht einfach: Stimmt eine Behauptung oder die Antwort darauf nicht, sagt die Eule oder der Gast „Das prüfen wir.“ und zählt nach. Wer prüft, wechselt sich ab wie beim Redeanteil. Kinder ab fünf hören vorher die Regel („Fünf waren da. Eine ist dazugekommen, das ist eins mehr.“). Stimmt alles, wird nicht geprüft. Gebaut am Teich, beim Picknick und an der Kreuzung.

### Figuren

- Neun neue Smileys zur Wahl, jedes mit eigener Stimme, eigenem Gruß und Abschied: Königin (Krone), Koch (Kochmütze und Schnurrbart), Zauberer (Spitzhut und Zauberstab), Clown (rote Nase), Schlafmütze (Zipfelmütze, gähnt), Sportlerin (Stirnband und Pfeife), Pirat (Kopftuch und Augenklappe), Taucherin (Taucherbrille und Schnorchel) und Astronautin (Helm aus Glas). Zusammen mit den neun Tieren und dem ersten Smiley stehen jetzt neunzehn Figuren zur Wahl, mit der Eule sind es zwanzig. Sie kommen wie die Tiere als Gast und Nebenfigur vor. Die Wahl zeigt sie in zwei Reihen, die Frage heißt jetzt „Welche Figur ist das Kind?“.
- Schule: Die Mitschüler im Klassenzimmer sind jetzt die zehn Smileys aus der Welt der Eule, die Lehrerin ist die Eule („Frau Eule“). Die Schule hat keine eigenen Figuren mehr.
- Schule: Die lustigen Sätze im Klassenzimmer werden jetzt vorgelesen. Jeder Mitschüler spricht mit der Stimme seines Smileys, Frau Eule mit der Stimme der Eule; eine Sprechblase bleibt, bis ihr Satz gesagt ist. Der Ton-Knopf steht in der Schule oben rechts. Beim Lösen im Heft ist weiter Ruhe.
- Schule: Das Kind kann Mitschüler antippen und ihnen eine von drei Fragen stellen: „Hast du Ronaldo oder Messi?“, „Darf ich bitte deinen Bleistift?“ und „Hast du einen Radiergummi?“. Danach folgt ein kurzes Gespräch, jeder Mitschüler auf seine Art; manchmal mischt sich ein anderes Kind ein, und während der Arbeit beendet Frau Eule das Gespräch, streng, aber lustig. Auch die Mitschüler reden untereinander nur über Karten, Bleistifte und Radiergummis, und wenn sie das Kind etwas fragen, dann eine dieser drei Fragen.
- Schule: Jedes Schulkind hat ein Profilbild, eins der neun Tiere. Wer noch keins hat, wählt es beim Start der Schule. Im Klassenzimmer sitzt das Kind damit selbst an seinem Platz, mit Heft und Bleistift. Das Bild gilt auch in der Vorschule bei der Eule.
- Schule: Das Kind spricht mit: Seine Fragen und Antworten werden mit seiner eigenen Stimme vorgelesen, wie ein Junge oder ein Mädchen.
- Schule: Pausen nach der Uhr. Nach zehn Minuten Arbeit klingelt es, dann sind fünf Minuten Pause (Minute 10 bis 15, 25 bis 30, 40 bis 45 und so weiter). Das Heft geht zu und bleibt, wie es war. Wie es die Pause verbringt, entscheidet das Kind selbst: weiter üben, Memory oder Doppelt spielen oder im Klassenzimmer die anderen etwas fragen. Oben links steht, wann die nächste Pause kommt.
- Schule: Es liegen immer zwei Seiten zum Üben offen. Eine Seite geht erst weg, wenn sie ganz abgearbeitet ist, also jede Aufgabe richtig ist oder nach drei Abgaben die Lösung steht. Dann legt Frau Eule sofort eine neue nach und schreibt sie an die Tafel. Eine angefangene Seite bleibt mit allen Antworten liegen, auch über Pause und Schulschluss hinweg, und das Kind darf zwischen den beiden Seiten wechseln.
- Schule: Eltern stellen beim Anlegen und unter „Profil bearbeiten“ die Schulzeit pro Tag ein, von 30 Minuten bis 3 Stunden (Vorschlag 1 Stunde). Ist sie um, darf die angefangene Seite noch fertig werden, dann ist für heute Schluss.

### Spielplatz

- Eiswagen: Es kommen nicht mehr alle Tiere. Mit Spieler, Gast und Verkäufer stehen jedes Mal fünf bis neun Tiere am Wagen, mit der Eule höchstens zehn Figuren, und jedes Mal andere.
- Eiswagen: Die Eule sagt nicht mehr „Jeder sucht sich seine Sorte aus.“ Sie nennt nur ihre eigene Sorte, wenn sie dran ist.

### Startseite und Elternbereich

- Eltern spielen selbst auch in der Schule: Im Eltern-Blick stehen „Bei der Eule spielen“ und „In der Schule spielen“. In der Schule bekommen Eltern ein eigenes Notenheft, getrennt von allen Kindern.
- Eltern-Blick neu geordnet, in drei Ebenen: Oben je Kind eine Karte mit einem Satz zum Lernstand und einem Vorschlag für den Alltag, passend zu dem, woran das Kind gerade übt. Ein Tipp öffnet das Kind mit drei Reitern: Lernstand, Profil und Daten. Unten eine ruhige Liste „Hilfe & Infos“ zum Aufklappen mit Über die App, Gut zu wissen beim Spielen, Datenschutz sowie Sicherung und Konto. Die Sätze und Vorschläge für Eltern aus der Welt stehen damit zum ersten Mal im Eltern-Blick.
- Starthinweis zum Zählen: Beim Anlegen und unter „Profil bearbeiten“ können Eltern freiwillig sagen, bis wohin ihr Kind sicher zählt (Weiß nicht, bis 3, 5, 10 oder 20). Die Eule fragt dann zuerst in diesem Zahlenraum statt nach dem Alter und prüft beim Spielen nach; was das Kind zeigt, gilt. Eine feste Grenze ist es nicht. Hat die Eule die Zählgrenze gefunden, verschwindet das Feld.
- Eltern-Blick: „Was das Kind gerade lernt“ zeigt jetzt dasselbe, wonach das Spiel wählt. „Kann schon“, „Übt gerade“, „Kommt als Nächstes“ und die Stufe bei den Zahlen kommen aus der Steuerung statt aus dem alten Lernstand. „Kommt als Nächstes“ folgt der Reihenfolge, in der die Eule die Ziele angeht. Vor dem ersten Spiel steht unter „Kann schon“, was die Eule nach dem Alter annimmt, mit einem Satz, dass sie das beim Spielen nachprüft. Liegt in einem Bereich nur noch etwas weit über dem Alter offen, steht dort „Kommt später“ statt „Hier ist alles geschafft“.
- Hochformat für Eltern und Schulaufgaben: Hält man das Handy oder Tablet hochkant, stehen der Eltern-Blick, „Kind hinzufügen“ und „Schulkind hinzufügen“ jetzt aufrecht über die ganze Breite, statt quer gedreht. In der Schule steht das Heft mit den Aufgaben aufrecht: oben das Blatt mit größerer Schrift und größeren Feldern, darunter der Ziffernblock. Startseite, Eulenwelt und Klassenzimmer bleiben quer. Im Vollbild hält das Spiel die passende Lage fest.
- Zur Startseite von überall: ein Haus als Papierknopf unten links neben dem Ton (in der Schule oben rechts), im Spiel, in der Schulstunde und im Elternmodus. Im Eltern-Blick steht oben „Zur Startseite“. Läuft gerade etwas, ist das Gelernte schon gespeichert; der Tag geht beim nächsten Tipp auf die Karte weiter. Die Sprechblase in der Leiste rückt dafür etwas nach rechts.
- Elternsperre: Vor dem Eltern-Blick steht eine Rechenaufgabe aus dem kleinen Einmaleins (3 bis 9 mal 3 bis 9) wie „Wie viel ist 7 mal 6?“, mit Ziffernblock. Danach bleibt er fünf Minuten offen. Das gilt für die Karte „Eltern“ und den Papierknopf.
- Eltern-Blick: Zwei Knöpfe, „Kind hinzufügen“ (3 bis 6 Jahre) und „Schulkind hinzufügen“ (7 bis 9 Jahre), mit einem Satz, was ein Schulkind ist. Das Formular für ein Schulkind fragt kein Tier ab und sagt, welches es bei der Eule bekommt. Beide Formulare haben „Abbrechen“. Nach „Hinzufügen“ steht das Kind auf der Startseite, statt dass gleich ein Spiel beginnt.
- Eltern-Blick: Wird ein Kind geändert, zurückgesetzt oder entfernt, während dahinter sein Klassenzimmer stand, kommt danach die Startseite. Bisher konnte „Los geht’s“ dort ins Leere führen.
- Eltern-Blick: Setzt man ein anderes Schulkind zurück, während ein Kind spielt, bleibt das spielende Kind gewählt.
- Neue Startseite: nur die Kinder des Geräts als Karten mit Figur und Name, dazu „Eltern“. Ein Tipp auf ein Kind startet sein Spiel, ein Schulkind kommt ins Klassenzimmer. Nach „Bis morgen“ führt „Zur Startseite“ zurück.
- Bis zu sechs Kinder je Gerät, jedes mit eigenem Lernstand und eigener Spielzeit. Ein neues Kind ersetzt die anderen nicht mehr. Angelegt, bearbeitet und entfernt wird im Eltern-Blick: Er zeigt zuerst alle Kinder, dann die Seite eines Kindes. Die Sicherung als Datei enthält alle Kinder. Ein Stand mit einem Kind wird beim Laden übernommen.
- Schulkinder dürfen auch bei der Eule spielen: Im Klassenzimmer steht der Link „Zur Eule (Vorschule)“. Ihr Lernstand dort ist ein eigener und wird getrennt vom Notenheft gemessen; der Eltern-Blick zeigt ihn unter „Vorschule in der Eulenwelt“. Ein Schulkind wählt kein Tier: Ein Mädchen ist die Katze, ein Junge der Fuchs, ohne Angabe das Smiley.

### Schule

- Schule, Heft: Antwortfelder nehmen bis zu sieben Ziffern, damit auch die Zahlen bis 1 000 000 im Vorgriff auf Klasse 4 ganz hineinpassen (bisher war nach fünf Ziffern Schluss). Lange Zahlwörter wie „einhundertneunundsiebzigtausenddreiundvierzig“ trennen auf dem Smartphone an tausend, hundert und und, statt unter das Antwortfeld zu laufen. Ein Fragezeichen am Ende einer Frage bleibt stehen und wird nicht mehr zum Antwortfeld, und Einheiten wie „g“ oder „min“ stehen nicht mehr doppelt hinter dem Feld.
- Auf dem Smartphone steht die Aufgabenseite immer hochkant. Hält das Kind das Telefon quer, dreht sich das Heft, sodass es zum Rechnen das Telefon hochkant nimmt; das Klassenzimmer bleibt quer. Tablets bleiben, wie sie sind.
- Im Heft steht oben rechts „Klassenzimmer“: Das Kind kann während einer Seite zurück in die Klasse und über den Knopf unter seinem Platz weitermachen, alle Antworten bleiben stehen.
- Abgeben wie bei einer Klassenarbeit: Am Ziffernblock steht statt „Prüfen“ ein grünes Häkchen. Es bestätigt die Antwort, ohne zu sagen, ob sie stimmt; bis zum Abgeben lässt sich alles ändern. Erst nach „Abgeben“ wird korrigiert: Richtige Antworten werden grün, und Hilfe 1 und Hilfe 2 lassen sich sofort aufklappen. Falsche werden rot und bekommen Hilfe 1; das Kind verbessert sie und gibt noch einmal ab, dann kommt Hilfe 2 und eine dritte Abgabe. Nach der dritten Abgabe steht die Lösung zum Ansehen. Die Punkte bleiben: 1 für richtig bei der ersten Abgabe, ½ bei der zweiten, ¼ bei der dritten.
- Korrigierte Seiten bleiben erhalten: Im Notenheft (auch im Elternbereich) lässt sich jede Seite aufklappen, mit Aufgaben, Antworten, Punkten und Hilfen. Bis zu 1000 Seiten, etwa 2 MB; wird der Speicher knapp, gehen zuerst die ältesten.
- Neuer Knopf „Meine Seiten“ auf dem Schulstart: Das Kind findet dort direkt seine schon geübten Seiten zum Nachschauen.
- Auch bei einer richtigen Antwort stehen jetzt Hilfe 1 und Hilfe 2 grün unter der Aufgabe, zum Nachlesen des Weges.
- Übergang zu Klasse 4: Sitzt ein Thema mit Note 2 oder besser, bekommt es einen vierten Stern mit Stoff aus Klasse 4 (Zahlen bis 1 000 000, Runden auf Tausender, Kopfrechnen mit Tausendern, schriftlich mit vierstelligen Zahlen). Höchstens eine solche Sternseite je Stunde, an der Tafel mit „★ Klasse 4“. Das Notenheft zeigt, wie viele Sternthemen schon sitzen.
- Zwei neue Seitentypen für Klasse 3: „Symmetrie und Flächen“ (Figur an der Spiegelachse ergänzen, Spiegelachsen von Formen, Fläche und Rand in Kästchen) und „Würfel und Körper“ (Bauplan und Würfelgebäude, Würfelnetz falten, Ecken, Kanten und Flächen, Augen eines Spielwürfels). Mit Hilfen, erkannten Fehlern und Bildern. Damit hat Klasse 3 alle Bereiche des Hamburger Bildungsplans.
- Zwei neue Seitentypen für Klasse 3: „Zahlenmauern und Vergleichen“ (Zahlenmauern, Rechendreiecke, Zahlen ordnen) und „Diagramme und Zufall“ (Säulendiagramm und Tabelle lesen, Kugeln im Sack: wie viele muss man ziehen, damit es sicher passt). Mit Hilfen, erkannten Fehlern und Bildern.
- Zwei neue Seitentypen für Klasse 3: „Uhr und Zeit“ (Uhr lesen mit einer gezeichneten Uhr, Zeitspannen, Umrechnen, Kalender) und „Gewicht und Länge“ (g, kg, mm, cm, m, km, auch gemischt wie 2 kg 450 g, dazu Sachaufgaben). Mit Hilfen und erkannten Fehlern, etwa „eine Stunde hat 60 Minuten, nicht 100“ oder „der kleine Zeiger ist noch nicht ganz bei 5“.
- Zwei neue Seitentypen für Klasse 3: „Schriftlich subtrahieren“ (Abziehen mit Tauschen, auch über die Null wie 503 − 248) und „Mal und Geteilt mit großen Zahlen“ (halbschriftlich mit Malkreuz, 37 · 6 und 72 : 4, auf drei Sternen auch dreistellig). Beide mit Hilfe 1, Hilfe 2, Lösung, erkannten Fehlern (unten minus oben, nach dem Tauschen nicht 1 weniger, Teilergebnisse nebeneinander geschrieben) und Bildern.
- Frau Eule empfiehlt die Seiten in der besten Reihenfolge: erst üben, was wackelt, und wackelt eine Grundlage, zuerst die Grundlage; Neues erst, wenn die Grundlagen sitzen. An der Tafel steht „neu“ oder „üben“ hinter der Seite.
- Platzhalter für Klasse 1, 2 und 4: beim Anlegen, unter „Profil bearbeiten“ und auf dem Start der Schule als graue Knöpfe mit „bald“, dazu ein Satz in „Hilfe & Infos“. Ein Vorschlag, wie sie dazukommen, steht in [docs/schule.md](docs/schule.md#weitere-klassen).
- Im Klassenzimmer je Seite von der Tafel ein Knopf; im Heft steht immer nur eine Aufgabe (Knöpfe 1 bis 5 oben, „Nächste Aufgabe“), damit es auch auf dem Smartphone passt. Vollbild und Eltern-Blick liegen in der Schule oben rechts, weg vom Ziffernblock.
- Hilfen: Jede Antwort wird sofort geprüft. Nach dem 1. Fehlversuch Hilfe 1 (der Weg), nach dem 2. Hilfe 2 (erster Schritt mit den echten Zahlen, mit Bild), nach dem 3. die Lösung. Typische Fehler bekommen einen gezielten Satz. Punkte 1, ½, ¼, 0; das Notenheft zeigt den Anteil im 1. Versuch.
- Beim Lösen ist Ruhe: kein Gemurmel, solange das Heft offen ist. Die Bitte um Bleistift oder Radiergummi kommt zwischen den Seiten.
- Neu: die [Schule](docs/schule.md), ein eigener Modus für Schulkinder der dritten Klasse. Im Klassenzimmer sitzen zehn Smileys, die Lehrerin schreibt zwei Seiten an die Tafel und bittet um Ruhe, wenn es laut wird; einmal je Stunde will sich jemand Bleistift oder Radiergummi leihen, und Nein ist erlaubt. Übungsseiten aus neun Aufgabentypen auf drei Niveaus, mit Ziffernblock, Korrektur und Note je Seite, je Typ und gesamt. Danach Pause mit Memory oder Doppelt allein auf Zeit, mit Rekorden. Eltern legen ein Schulkind beim Start an; `?quer=schule` spielt eine Stunde zum Ausprobieren.
- Alter 7, 8 und 9 im Anlegen und unter „Profil bearbeiten“: Ab 7 Jahren geht es in die Schule. Der eigene Knopf für ein Schulkind entfällt.
- Doppelt legt Karten und Bilder wie „Gleiches Bild finden“ (`js/quer/bildkarte.js`): größere Karten, größere Bilder.

### Darstellung

- Kuchen backen: Gleich nach dem Eierzählen fährt die Ansicht wieder hinaus. Aufschlagen und Rühren sieht das Kind in der weiten Küche mit allen Figuren. Nur für die Frage, wie viele Eier noch neben der Schüssel liegen, kommt die Ansicht kurz heran.
- Kuchen backen: Die Schüssel kommt jetzt zuerst zur Spüle, bevor die Eule fragt, was schwerer zu tragen ist. So liegen nur noch Rezept und Eierkarton auf dem Tisch, und die Frage ist eindeutig.
- Gleiches Bild finden: Die zwei runden Karten im Zelt sind so groß, wie der Bildschirm es erlaubt (auf dem Handy quer füllen sie die Höhe über der Leiste, auf dem Tablet die Breite), und die Bilder darauf etwas größer. Die gewonnenen Karten liegen kleiner am Rand oder oben. Die Auslegung steht in `js/quer/bildkarte.js`, damit auch „Doppelt“ in der Schule dieselben Karten nutzen kann.
- Backen: Beim Eierzählen fährt die Ansicht viel näher an den Tisch heran, und Eier und Eierkartons sind größer. Ein Ei ist jetzt etwa doppelt so breit wie vorher und lässt sich mit dem Finger leicht greifen.
- Gleiches Bild finden: Ein Tipp auf das gemeinsame Bild reicht, egal auf welcher Karte. Bisher deckten die Tippflächen der Nachbarbilder das Bild teilweise zu (besonders das Bild in der Mitte bei sechs Bildern), sodass ein Tipp darauf als anderes Bild zählte.
- Brotbrett am Teich und Eierkartons beim Backen haben jetzt die Farben des Picknick-Tabletts. Wenn das Kind damit arbeitet, fährt die Ansicht heran wie beim Picknick.
- Alles, was das Kind antippen oder ziehen kann, pulsiert etwas stärker: Dinge, Ringe, Knöpfe und Karten.

### Datenmodell

- Review der Steuerung, drei Korrekturen: (1) Ein freier Schritt mit Gekonntem prüft jetzt nach, seine Antwort kommt in den Wissensstand (zählt nicht für die Wahl). So kann das Spielen korrigieren, was Alter oder eine einzelne Ankerantwort annehmen. (2) Bei gleich langem Warten kommt jetzt das dem Alter Nächste zuerst, nicht mehr die Reihenfolge der Daten. (3) Der Zahlenraum eines Laufs ohne Raum kommt aus dem Wissensstand, nicht mehr aus dem alten Lernstand; vom alten Lernstand liest das Spiel nur noch, ob schon vorgemacht wurde. Doku: `modell.md` sagt jetzt, dass das Spiel mit der Steuerung wählt; `zeige-steuerung.mjs` weist darauf hin, dass Setup, Formulierung und Fragen am Weg im Spiel noch nicht laufen.
- Zuhause: Beim Aufräumen bittet jetzt die Figur des Spielers um Hilfe, nicht die Eule; Gast oder Eule sagen zu. Der Gast kann zu Hause 33 Sätze mehr sagen (beim Aufräumen, Backen und Tischdecken). Mit Gast redet die Eule dort wieder höchstens 1,3-mal so viel wie er (jetzt 1,24); die Grenze im Test ist zurück auf 1,3.
- Das Spiel wählt jetzt mit der [Steuerung](docs/steuerung.md): An allen Plätzen bekommt das Kind die Schritte, die zu seinen Zielen nach Alter, Ankerprobe und Wissensstand passen; Ankerfragen und lange Wartendes zuerst. Die Stationen werten über den neuen Wissensstand (`lernschritt`), das Warten zählt je Fähigkeit des Modells. Die Simulation prüft nach dem neuen Wissensstand. Der alte Lernstand wird noch geschrieben, entscheidet aber nichts mehr.
- Der Lernstand merkt sich jetzt auch den Wissensstand der Steuerung (die letzten acht Antworten je Fähigkeit des neuen Modells) und den Stand der Ankerprobe (`stand.wissen`, `stand.anker`). Jede gewertete Antwort im Spiel kommt hinein. Beide beginnen leer; der bisherige Lernstand wird nicht übersetzt.
- Neu: die [Steuerung](docs/steuerung.md) (`js/steuerung.js`). Aus Alter, Ankerprobe und Wissensstand (die letzten Antworten je Fähigkeit: neu, übt, sicher, wackelt) wählt sie Station, Vorhaben, Stellschrauben, die Frage an das Kind und ihre Formulierung je Altersgruppe; der Zustandsbaum prüft, dass die Ziele mit dem Setup wirklich gefragt werden können. Die Ankerprobe beginnt beim Alter und geht dann eine Stufe hoch oder runter. `node werkzeuge/zeige-steuerung.mjs` zeigt ausgedachte Kinder über mehrere Besuche. Das Spiel ruft sie noch nicht auf.
- Fragen vollständig: Jede der 332 Fragen hat je Altersgruppe (klein, mittel, gross, schule) mindestens zwei gleich schwere Formulierungen, gemeinsam für alle Zahlenräume einer Familie (`inhalt/modell/formulierungen/`). Jede Frage weiß, welche Figur sie stellt und beim Prüfen, wer behauptet (`figuren.js`), und welche Begriffe ein Kind dafür verstehen muss (`begriffe.js`). Die Prüfung hält die Satzregeln je Altersgruppe ein und meldet Formulierungen mit anderen Begriffen. 55 Ereignisse sind mit den echten Sätzen ihrer Station verknüpft (`stationssaetze.js`, erzeugt von `node werkzeuge/verknuepfe-saetze.mjs`). R1 (auf, unter, neben) und R2 (vor, hinter, zwischen) fragen jetzt verschieden.
- Neu: Zustandsmodelle für alle 18 Vorhaben. Das Picknick hat ein eigenes, die übrigen nutzen den Baustein `inhalt/modell/zustaende/ablauf.js` (Reihenfolge, Überspringen, höchstens fünf Ereignisse, Folgefrage mit Treffpunkt). Die Prüfung meldet jetzt auch Fragen, die sich in keiner Situation stellen lassen. Gefunden und behoben: Memory-Fragen bis 10 im Baumhaus (höchstens sechs Paare), Kugeln im Automaten beginnen bei drei.
- Neu: das Datenmodell nach dem [Modell](docs/modell.md) in `inhalt/modell/`, beschrieben in [Datenmodell](docs/datenmodell.md). Eine Fähigkeit je Zahlenraum (89 statt 55), mehr, weniger und gleich viele getrennt, Familien zur Übersicht, 332 Fragen mit Formulierungen je Altersgruppe, Stationen mit Setup und Stellschrauben, Vorhaben als Ereignisse, Gedächtnis der Welt mit Regeln zum Vergessen, Ankerleitern mit Einstufung in der Mitte (`js/ankerprobe.js`) und Gelegenheiten am Weg (Schafe, Vögel, Kühe). `npm run pruefe` prüft es mit. Das Spiel liest es noch nicht.
- Neu: Zustandsmodell für das Picknick (Zustand, Ereignisse mit Bedingung und Wirkung, Treffpunkte) und `js/zustandsbaum.js`, das alle Wege abläuft, gleiche Zustände zusammenführt und Sackgassen, Kreise und zu viele Fragen meldet. [Bilder des Datenmodells](docs/modell-bilder.md) zeigen das Abhängigkeitsnetz je Bereich und den Zustandsbaum, erzeugt von `node werkzeuge/zeichne-modell.mjs`.

### Spielwelt

- Wegweiser: Wer an der Kreuzung nach dem Weg fragt, lobt den Wegweiser nicht mehr („ohne Wegweiser wäre ich verloren“), denn er kann ihn ja nicht lesen. Mit fünf Jahren läuft er stattdessen im Kreis, ab sechs kommt er schon zum dritten Mal vorbei.
- Baumhaus: Die Eule spielt in allen drei Spielen selbst mit, wie beim „Gleichen Bild“ zu Hause. Am Kugelautomaten dreht jeder abwechselnd am Knopf (der Spieler fängt an), beim Memory sagt die Eule, wann sie dran ist, und überlegt kurz. Jedes Spiel hat seine eigene Kreidetafel an der Wand zwischen Regal und Fenster, mit dem Zeichen des Spiels auf einem Holzschild. Nach jedem Spiel fliegt die Eule hin, die Ansicht kommt nah heran, und wer gewonnen hat, bekommt einen Stern; bei gleich vielen bekommen beide einen. Die Sterne bleiben über Tage (`stand.welt.baumhaus.tafeln`).
- Muster zeigen sich langsam. Das Froschbaby: Die Eule nennt seinen Namen, als wüsste sie es genau, und sagt nie, dass sie ihn sich ausdenkt. Nach ein paar Besuchen zweifeln die anderen, dann fällt ihnen auf, dass Namen wiederkommen, dann vermuten sie ein Muster. Erst danach wird gefragt, wie er heute heißt.
- Begrüßungs-Rätsel: Am Anfang grüßt jeder mit seinem eigenen Wort, und es gibt kein Rätsel. Erst fällt jemandem ein geliehenes Wort auf, dann, wenn das Muster zweimal ganz zu hören war, vermuten alle ein Muster. Erst danach wird geraten.

### Eltern

- Neu im Eltern-Blick: „Lernstand zurücksetzen“ (das Kind bleibt mit Name, Alter und Tier, der Lernstand beginnt von vorn) und „Konto löschen“ (alles, was die Eulentour auf dem Gerät abgelegt hat). Beide fragen vorher nach und stehen nur da, wenn gerade kein Tag läuft.
- Neu im Eltern-Blick: „Daten sichern“. Der Abschnitt sagt, ob der Browser die Daten dauerhaft behält, und bittet auf Knopfdruck darum (`navigator.storage.persist`). Dazu eine Sicherung als Datei zum Herunterladen und Laden, auch auf einem anderen Gerät.
- Eltern, die selbst spielen, können jetzt ihr Geschlecht angeben (Frau, Mann oder nichts). Es wirkt wie beim Kind: Tonhöhe der eigenen Figur und Einrichtung des Kinderzimmers.

### Darstellung

- Die Antwortblase zeigt nur die Antwort, ohne Bild der Figur; die Spitze zeigt, wer spricht.

### Dokumentation

- Neu: [Modell](docs/modell.md) beschreibt das Zielmodell des Spiels (Stationen, Zustand und Ereignis, kontrolliertes Wachstum, Fähigkeiten, Stellschrauben, Fragen, Einstufung über Ankerfähigkeiten, Gelegenheiten am Weg) und listet, wo der Code heute noch abweicht.
- Die Dokumentation ist aus dem heutigen Code neu geschrieben: [Konzept](docs/konzept.md), [UX und UI](docs/ux-ui.md), [Spielwelt](docs/spielwelt.md), [Stationen](docs/stationen.md), [Lernmodell](docs/lernmodell.md), [Sprache](docs/sprache.md), [Elternbereich](docs/elternbereich.md), [Architektur](docs/architektur.md), [Testen](docs/testen.md), [Entscheidungen](docs/entscheidungen.md), dazu README, Leitfaden ([CONTRIBUTING.md](CONTRIBUTING.md)) und dieses Änderungsprotokoll.
- Entfernt: das alte Konzept (`KONZEPT.md`), Recherche, alte Entscheidungen, Fähigkeits- und Fragenlisten, Situationen, UX- und Gestaltungsleitfaden, Bauplan, Neubau- und Umsetzungsplan, Weltentwurf, Verläufe, Skript-Entwürfe, Reviews und alte Bildschirmfotos. Sie liegen in der Git-Geschichte.
- Die Berichte der Simulationen liegen in `docs/berichte/`. Code-Kommentare verweisen auf die neuen Dokumente; frühere Kennungen (D…, E…, N…) erklärt [Entscheidungen](docs/entscheidungen.md#frühere-kennungen).

## 2026-12-03

### Spielwelt und Stationen

- Kreuzung: Wer nach dem Weg fragt, geht beim Abschied auch dorthin. Das Zuhause ist das Haus des Spielers. Umkehrung ohne Zeichen beim Weggehen.
- Spielplatz: Froschteich statt Hüpfkästchen, Pip findet über die Seerosen nach Hause. Eiswagen mit langer Schlange ohne Nummern, jeder wählt seine Sorte, „Wie viele Kugeln mehr?“. Die Eule stellt sich an der Rutsche mit an und rutscht auch.
- Zuhause: Saft zum Essen in durchsichtigen, verschieden breiten Gläsern; Eier aus zwei Kartons beim Backen; Dazutun und Wegnehmen selbst machen. Kinderzimmer nach Geschlecht neu eingerichtet (Hochbett mit Versteck, Schloss, Ritterburg), Verstecken mit mehreren Versuchen, „Gleiches Bild“ mit Bildkarten im Zelt, die Eule spielt mit, Sterne an der Tafel.
- Bach: Bretter dazulegen und weiterzählen.
- Baumhaus: Kugelautomat mit Abwechslung.
- Stoff der ersten Klasse in vier Teilen: Zahlen bis zwanzig, Raum und Form, Geld, Uhr, Strichliste und Zufall, gleich große Gruppen und Rest.
- Muster, Lage und Gewicht an weiteren Orten.
- Alle begrüßen und verabschieden sich mit ihrem eigenen Wort. Wechselnde Grüße mit dem Begrüßungs-Rätsel „Ist das nicht der Bär?“. Das Froschbaby heißt jedes Mal anders, nach einem Muster aus sieben Namen.
- Neue Figur: ein lachendes Smiley mit Sonnenbrille.

### Lernen

- Mitlernende Schätzung des Wissensstands je Bereich, mit Antwortzeit an allen Stationen und eigener Schätzung für Begriffe.
- Spielfluss nach dem Tempo des Kindes: ruhig, normal, zügig.
- Fünf Fähigkeiten lassen sich wieder meistern (Z1, Z5, Z7, Z15, M4).
- Die Eule führt bei Gleichstand nicht an einen Platz, an dem das Kind nur zuschaut.

### Sprache und Darstellung

- Die Figur des Spielers sagt die Antwort des Kindes selbst. Sprechblasen nur noch für Antworten.
- Anrede mit „du“ bei jeder Bitte, der Name nur, um Aufmerksamkeit zu holen.
- Sprache nach Alter in vier Gruppen (unter 4, 4, 5, ab 6). Sätze an allen Orten überarbeitet: ganze Sätze, Perfekt statt Präteritum, Einzahl und Mehrzahl nach Zuhörern.
- Ist ein Gast da, sagt er Sätze der Eule, bis beide etwa gleich viel reden.
- Hervorhebung einheitlich und dezent. Spielerstimme nach Geschlecht. Der Bildschirm bleibt beim Spielen an.

### Eltern

- Eltern-Blick mit Lernstand aller Fähigkeiten, die erste Klasse als eigener Abschnitt.
- Profil bearbeiten (Name, Alter, Spielzeit, Geschlecht, Tier).
- Lernbericht mit Kennzahlen, Stand je Bereich und Verlauf über die Spieltage.
- Elternmodus: Eltern spielen selbst, ohne Grenzen und mit eigenem Spielstand.

## 2026-12-02

- Die neue Spielwelt ist die normale Adresse; der erste Prototyp ist entfernt.
- Kreuzung mit Wegweiser und dem ganzen Tag. Teich mit „Enten füttern“ und „Über den Graben“. Bach mit der Brücke, die repariert wird. Spielplatz mit Rutsche, Eiswagen, Wippe und Sandkasten, Weg über die Brücke. Zuhause mit Kuchen backen, Essen und Kinderzimmer aufräumen. Baumhaus mit Einladung und drei Spielen.
- Zehn Tiere mit Profil; die Eltern wählen das Tier des Kindes.
- Bedienung: größere Knöpfe, Ziehen mit dem Finger, gleichzeitige Bewegungen.

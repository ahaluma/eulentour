# UX- und UI-Leitfaden

Wie Eulentour aussieht, sich bedient und klingt. Abgeleitet aus `css/quer.css`, `js/quer/` und den Stationen. Für die Sprache selbst (Satzregeln, Sprachgruppen, Stimmen) siehe [Sprache und Stimmen](sprache.md).

## Leitbild

Ein Bilderbuch zum Mitspielen: warm, ruhig, eine einzige Szene, die den Bildschirm füllt. Kinder lesen nicht. Das Bild zeigt die Situation, die Figuren sprechen, und das Kind antwortet mit dem Finger. Nichts blinkt, um Aufmerksamkeit zu fangen, und nichts bewertet das Kind.

## Bildschirm

- **Querformat.** Die Szene ist ein SVG mit `viewBox="0 0 1600 900"`. Hält jemand das Gerät hochkant, dreht CSS die Seite um 90 Grad (`@media (orientation: portrait)`); es gibt keine zweite Anordnung. Ausgenommen sind der Eltern-Blick, „Kind/Schulkind hinzufügen“ und das Heft mit den Aufgaben der Schule: Dann trägt der Rahmen die Klasse `hochkant`, die Seite steht aufrecht, der Eltern-Blick füllt die Breite, und das Heft steht oben über der ganzen Breite mit Ziffernblock darunter. Auf dem Smartphone steht das Heft immer hochkant: Hält jemand ein Telefon quer (Höhe bis 520 px), dreht CSS das Heft um 90 Grad zurück, sodass man das Telefon zum Rechnen hochkant dreht (`css/schule.css`, Größen über `--kurz` und `--lang`). Tablets zeigen das Heft quer neben dem Ziffernblock. Im Vollbild und als App hält `halteLage()` die passende Lage fest (`screen.orientation.lock`). Das Manifest verlangt `fullscreen`, die Lage ist `any`.
- **Geprüfte Größen:** Telefon quer 800 × 360, 1280 × 720, Tablet 1024 × 768 und Telefon hochkant 360 × 640 (gedreht; Elternseiten und Heft aufrecht, dazu 390 × 844 und 768 × 1024). Ränder folgen `env(safe-area-inset-*)`.
- **Ansichten.** Eine Station kann zwischen einer weiten und einer nahen Ansicht wechseln (`ansicht`). Beim Picknick etwa: weit zum Ankommen und Aufräumen, nah am Tisch. Die nahe Ansicht hat eine breite Form (Telefon) und eine hohe Form (Tablet, Rechner); der Bildschirm bekommt die, in der ein Platz größer wird.
- **Ebenen** von hinten nach vorn: `welt`, `sitze`, `faecher`, `figuren`, `vorn`, `kisten`, `dinge`, `blasen`, `hinweise`, `ringe`. Die Ebene `vorn` liegt über Schwimmendem (Schilf am Teich).
- **Bildschirm bleibt an.** Während gespielt wird, hält die Screen Wake Lock API das Display wach (`js/quer/wachbleiben.js`); Kinder hören oft lange zu, ohne zu tippen.

## Anordnung einer Szene

- Figuren stehen in einer Reihe; die Eule meist links, der Spieler neben ihr, Gäste daneben. Was gerade bearbeitet wird, liegt vor ihnen, wo jeder es sieht. Wer über etwas spricht, kann es sehen (am Teich und am Bach stehen die Figuren deshalb oben am Ufer, das Wasser liegt vor ihnen).
- Ein Platz ist 60 Einheiten der Szene. Dinge liegen immer gleich, nur der Ausschnitt hängt vom Bildschirm ab.
- Links und rechts stimmen: An der Kreuzung liegen Haus und Teich links, Wiese und Spielplatz rechts. Wer losgeht, läuft in die Richtung seines Schildes. Solange von links und rechts die Rede ist, drehen sich die Figuren zu den Schildern um (Ansicht von hinten), damit ihr Links das Links des Kindes ist.
- **Nichts erscheint aus dem Nichts.** Dinge kommen aus einem sichtbaren Vorrat (Tablett, Kiste, Korb, Dose, Schrank) und gehen in einen Behälter, den Mülleimer oder den Mund. Jede Station hat einen festen Anfangs- und Endzustand; die Tests prüfen, dass am Ende nichts herumliegt.
- **Vollständige Handlungen.** Ändert sich eine Anzahl, dann durch etwas, das man sieht: Jemand kommt vorbei und fragt nach dem Weg, eine Ente landet, ein Gast geht heim. Keine Abkürzungen.

## Figuren

- Zwanzig Figuren als SVG (`js/quer/figuren.js`): die Eule und neunzehn zur Wahl (neun Tiere, zehn Smileys). Jede hat die Teile `atmen`, `kopf`, `lid` und `mund` (die Eule dazu Flügel), damit Atmen, Blinzeln, Kopfneigen und Sprechen überall gleich wirken. Jede hat eine Ansicht von hinten.
- Gesten: nicken, hüpfen, stutzen, winken, kauen, denken, gähnen.
- **Größe und Gewicht** sind feste Reihen: von groß nach klein Bär, Dino, Fuchs, Hase, Katze, Eichhörnchen, Igel, Frosch, Maus und danach die zehn Smileys, die alle gleich groß sind (Hüte zählen nicht); beim Gewicht ist der Hase leichter als die Katze, und die Smileys sind verschieden schwer, vom Koch bis zur Astronautin, ohne Gleichstand. Jede Figur steht im Maßstab ihrer Größe, damit Wippe und Messlatte stimmen.
- Wer spricht, bewegt Schnabel oder Maul und hüpft beim ersten Wort leicht.

## Sprechen und Blasen

- Gesprochen wird mit der Sprachausgabe des Geräts. Es gibt **keine Textblase für normale Sätze**: Die Figur spricht, und man sieht es an ihr.
- **Eine Sprechblase gibt es nur für Antworten** auf eine Rechenfrage. Darin steht nur die Antwort als Bild (Zahl als Punktbild oder Ziffer, Daumen, Ding), ohne Bild der Figur; wer spricht, zeigt die Spitze der Blase, die auf den Kopf weist. Antwortet das Kind, sagt seine Figur die Antwort in ihrer Stimme („Vier.“, „Ja.“), und die Blase zeigt das Gewählte. Wer gefragt hat, reagiert danach, ohne die Antwort zu wiederholen.
- **Denkblase** mit drei hüpfenden Punkten, wenn ein Gast überlegt (2 bis 3,4 Sekunden).
- **Ohne Ton** (`?stumm`) steht jeder Satz zum Lesen in der Blase oben links, so lange, wie er gesprochen ungefähr dauert.

## Eingabe

Alle Eingaben laufen über `js/quer/eingabe.js`. Vorher reagiert das Spiel nicht auf Tippen: Erst ist die Eule dran, dann das Kind.

| Art | Wie | Wofür |
| --- | --- | --- |
| Karten | drei Zahlenkarten (selten zwei) unten im Antwortfeld, oben Punktbild, darunter Ziffer | Anzahlen, Stellen, Längen in Einheiten |
| Daumen | zwei runde Knöpfe: Daumen hoch grün `#3DAA6D`, Daumen runter grau `#5B6170` (kein Rot, kein Kreuz) | Prüfen: Stimmt das? |
| Weiter | runder blauer Knopf `#3D8BD3` mit Pfeil, am Platz der Daumen | eine Handlung abschließen („fertig“) |
| Tippen | auf ein Ding, einen Platz oder eine Figur in der Szene | Auswahl in der Szene |
| Ziehen | ein Ding mit dem Finger an einen Platz ziehen; Antippen von Ding und Ziel zählt genauso | Verteilen, Sortieren, Legen |
| Ziehen bis Weiter | mehrere Züge, abgeschlossen mit Weiter | „Gib mir fünf Kekse.“ |

- **Ziehen und Tippen sind gleichwertig.** Bei nur einem Ding genügt ein Tipp aufs Ziel, bei nur einem Ziel ein Tipp aufs Ding, sonst erst Ding, dann Ziel.
- **Tippflächen** sind mindestens 60 Pixel groß, auch wenn das Bild kleiner ist, aber nie so groß, dass Nachbarn sich überdecken. Antwortknöpfe haben `clamp(96px, 26vh, 144px)`.
- **Daneben ist kein Fehler.** Ein Ding, das neben dem Ziel losgelassen wird, rutscht zurück. Tippt das Kind eine Figur oder daneben, schaut die Figur es an, und die Eule wiederholt die Bitte in anderen Worten.
- **Erst zeigen.** Bevor das Kind eine Bewegung (tippen, ziehen, Karten, Daumen, Weiter) zum ersten Mal machen soll, zeigt eine Figur sie vor (`zeigeTipp`). Das Profil merkt sich, welche Bewegungen schon gezeigt sind.
- **Wartezeiten.** Karten, Daumen, Weiter und Tippen warten 15 Sekunden, Ziehen 12 Sekunden, dann hilft die Eule oder macht es selbst. Der Spielfluss des Kindes streckt oder kürzt diese Zeiten (siehe unten).
- Nach der Wahl bleibt der gewählte Knopf stehen, der andere wird blass. Es gibt keinen Ton und keine Farbe für „falsch“.

## Hervorhebung

Einheitlich und gut sichtbar: Dinge, die das Kind anfassen kann, pulsieren selbst (bis 7 % größer, alle 2 Sekunden); Plätze, auf die etwas soll, haben einen hellen Ring, der langsam dicker und heller wird. Knöpfe und Karten pulsieren ebenso etwas kräftiger. Kein Ring, keine Wirkung. Hält das Kind nach einer Handlung inne, leuchtet hinter Weiter ein gelber Kreis auf. Bei `prefers-reduced-motion` entfallen Atmen, Blinzeln, Puls und Falter.

## Tabletts und Eierkartons

Jedes Feld mit Plätzen sieht aus wie das Tablett beim Picknick: hellgrün-blau mit dunklem Rand und runden Platzhaltern (`TABLETT` in `js/quer/picknickdinge.js`). Das gilt für das Brotbrett am Teich und die Eierkartons beim Backen. Wo das Kind mit einem solchen Feld arbeitet, fährt die Ansicht heran wie beim Picknick: am Teich beim Füttern (`brot`) und beim gerechten Verteilen (`buchten`), in der Küche beim Eierholen bis zum Aufschlagen und bei den Fragen zu den Kartons (`eier`). Die Küche fährt dabei doppelt so nah heran (nur noch der Tisch mit Rezept, Kartons, Eiern und Schüssel), und Eier und Kartons sind 1,35-mal so groß wie die übrigen Dinge (`EI` in `js/quer/hausdinge.js`). So ist ein Ei auf dem Handy quer etwa 40 Pixel breit und seine Tippfläche etwa 60, auf dem Tablet etwa 50 und 75.

## Rückmeldung

- Passt die Antwort, tut die Figur genau das Gesagte. Kein Lob als Urteil, höchstens ein Dank oder eine Bestätigung als ganzer Satz.
- Passt sie nicht, geschieht ebenfalls genau das Gesagte, und man sieht die Folge (ein Gast hat keinen Teller). Dann zählt die fragende Figur laut nach und zeigt dabei auf jedes Ding.
- Beim Prüfen irrt sich die Eule (oder ein Gast) in etwa der Hälfte der Fälle absichtlich. Sagt das Kind Ja zu einem Fehler, zeigt die Szene die Folge, und die Eule korrigiert sich selbst.

## Zeit und Tempo

- **Spielfluss** (`js/schaetzung.js`): ruhig, normal oder zügig, aus dem Tempo des Kindes und seinen letzten zehn Antworten. Zügig kürzt Pausen auf 80 % und Wartezeiten auf 70 %; ruhig streckt sie auf 120 % und 130 %. Wer oft schnell, aber falsch tippt, bekommt ruhig. Der Fluss wechselt nur zwischen Vorhaben, nie mitten in einem Gespräch. Die Sprache bleibt immer gleich schnell.
- **Zuschauen.** Antwortet das Kind an drei Stellen hintereinander nicht, läuft der Besuch als Zuschauen zu Ende.
- **Am Wegweiser** wartet die Eule dreimal 20 Sekunden auf eine Wahl. Kommt keine, ruht sie sich aus, und der Tag bleibt offen; nach dem Neuladen geht er am Wegweiser weiter.

## Rahmen um die Szene

- **Vier Papierknöpfe** (58 Pixel, auf kleinen Telefonen 50): unten links Ton an oder aus und daneben ein Haus „Zur Startseite“, unten rechts Vollbild (hält wo möglich das Querformat fest) und Eltern-Blick. In der Schule stehen sie oben rechts, ohne Ton. Das Haus fehlt auf der Startseite selbst und im Schaukasten. Ist Vollbild gesperrt, erklärt ein Hinweis, warum. Die Sprechblase in der Leiste beginnt rechts vom Haus.
- **Zur Startseite** geht von überall: das Haus im Spiel, in der Schulstunde und im Elternmodus (läuft etwas, ist alles Gelernte schon gespeichert, und die Seite beginnt neu auf der Startseite), „Zur Startseite“ im Klassenzimmer, nach „Bis morgen“ und oben im Eltern-Blick; Formulare haben „Abbrechen“ oder „Zurück“.
- **Startseite.** Nur die Kinder des Geräts als Karten mit Figur und Name und eine Karte „Eltern“. Ein Tipp auf ein Kind startet sein Spiel. Angelegt wird im Eltern-Blick mit „Kind hinzufügen“ oder „Schulkind hinzufügen“, jedes Formular mit „Abbrechen“: Name des Kindes (Pflicht, höchstens 20 Zeichen, nur Buchstaben, Bindestrich und Leerzeichen), Mädchen oder Junge (optional, ändert das Kinderzimmer und die Tonhöhe der Spielerfigur, beim Schulkind das Tier), Alter 3 bis 6 oder 7 bis 9, Spielzeit 5, 10, 15 oder 20 Minuten, Tier (nur 3 bis 6) ([Elternbereich](elternbereich.md#startseite)).
- **Bis morgen.** Nach dem Tag: „Die Eule schläft jetzt. Morgen geht der Ausflug weiter.“ Darunter „Zur Startseite“ und klein ein Knopf für Eltern, um heute noch einmal zu spielen.
- **Eltern-Blick** als Seitenleiste von rechts (`min(460px, 94vw)`), für den Lernbericht breiter. Drei Ebenen: Karten der Kinder oben, auf der Seite eines Kindes Reiter (Lernstand, Profil, Daten), unten „Hilfe & Infos“ zum Aufklappen. Schrift dort Nunito ([Elternbereich](elternbereich.md)).

## Farben und Schrift

| Zweck | Wert |
| --- | --- |
| Himmel | `#9fd8ff` nach `#e9f7ff` |
| Wiese | `#78c460` nach `#58a646` |
| Tinte (Text, Augen) | `#2b1a10` |
| Ring, Akzent | `#ffd23f`, Keksgold `#f2b23a` |
| Karte | `#fffaf0`, Rand `#e7d6b8` |
| Papierknopf | `#FFFDF8`, Rand `rgba(47,52,64,.15)` |
| Daumen hoch, Daumen runter, Weiter | `#3DAA6D`, `#5B6170`, `#3D8BD3` |
| Manifest, Startbild | `#CFE5BE` |

Schriften: **Fredoka** für alles im Spiel, **Nunito** für den Eltern-Blick. Beide liegen als `woff2` in `schrift/` (SIL OFL), damit nichts aus dem Netz geladen wird. Ersatz: `ui-rounded, "Arial Rounded MT Bold", system-ui`.

## Barrierearmut

- Szene mit `role="img"` und Beschriftung, Knöpfe mit `aria-label` und `aria-pressed`.
- Keine Information nur über Farbe: Daumen unterscheiden sich in der Richtung, Karten zeigen Punkte und Ziffer.
- Bewegung lässt sich über die Systemeinstellung reduzieren.
- Ohne Ton bleibt das Spiel lesbar (Blase oben links).

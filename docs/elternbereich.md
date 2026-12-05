# Elternbereich

Was Eltern sehen und einstellen können. Abgeleitet aus `js/quer/rahmen.js`, `js/quer/startseite.js`, `js/quer/elternblick.js`, `js/quer/elternhilfe.js`, `js/kinder.js`, `js/uebersicht.js`, `js/bericht.js`, `js/verlauf.js` und `js/profil.js`.

## Grundsätze

- **Das Kind sieht davon nichts.** Der Eltern-Blick ist eine Seitenleiste hinter dem Papierknopf unten rechts.
- **Alltagssprache statt Zahlen.** Keine Prozente, keine Noten. Was das Kind kann, steht als Satz („Ihr Kind zählt bis zehn.“), Anteile stehen als „8 von 10“, Stärken in Jahren („etwa 4½ Jahre“).
- **Alles bleibt auf dem Gerät.** Es gibt kein Konto auf einem Server. Eltern können eine Sicherung als Datei herunterladen.
- **Schätzung, kein Test.** Der Bericht sagt das ausdrücklich.

## Startseite

Die Startseite zeigt nur die Kinder des Geräts und „Eltern“: je Kind eine Karte mit seiner Figur und seinem Namen (beim Schulkind darunter „Schule, Klasse 3“), daneben eine Karte „Eltern“ mit zwei Erwachsenen. Ohne Kind steht dort nur „Eltern“.

- **Ein Kind der Eulenwelt antippen:** Sein Tag beginnt sofort.
- **Ein Schulkind antippen:** Es kommt ins Klassenzimmer mit „Los geht’s“, „Notenheft“, „Meine Seiten“, dem Link „Zur Eule (Vorschule)“ und „Zur Startseite“ ([Schule](schule.md)).
- **Eltern:** öffnet nach der [Elternsperre](#elternsperre) den Eltern-Blick mit allen Kindern. Dort wird auch angelegt.

Nach „Bis morgen“ führt „Zur Startseite“ zurück, damit das nächste Kind spielen kann. Von überall sonst geht es mit dem Haus unten links zurück (in der Schule oben rechts), auch mitten im Tag; der Tag geht beim nächsten Tipp auf die Karte weiter. Im Eltern-Blick steht oben „Zur Startseite“, wenn dahinter nicht schon die Startseite liegt.

## Elternsperre

Vor dem Eltern-Blick steht eine Rechenaufgabe, geschrieben, nicht gesprochen: „Wie viel ist 7 mal 6?“, zwei einstellige Zahlen von 3 bis 9 (`js/quer/elternsperre.js`). Kleine Kinder lesen und lösen sie nicht, Erwachsene sofort. Schulkinder, die das Einmaleins können, kommen damit hinein; das ist so gewollt, damit die Aufgabe für Eltern schnell bleibt. Die Antwort kommt über einen Ziffernblock oder die Tastatur. Eine falsche Antwort bringt eine neue Aufgabe. Nach einer gelösten Aufgabe bleibt der Eltern-Blick fünf Minuten ohne neue Aufgabe offen (`OFFEN_MS`). Die Sperre gilt für die Karte „Eltern“ auf der Startseite und den Papierknopf; innerhalb des Eltern-Blicks fragt sie nicht.

## Kinder

Auf einem Gerät können bis zu sechs Kinder spielen (`KINDER_MAX` in `js/kinder.js`). Jedes hat seinen eigenen Lernstand und seine eigene Spielzeit. Ein Kind ab 7 Jahren ist ein Schulkind: Es hat sein Notenheft der Schule und, sobald es zum ersten Mal bei der Eule spielt, einen eigenen Lernstand in der Eulenwelt (die Vorschule). Beides wird getrennt gemessen: Was es bei der Eule spielt, zählt nicht für die Noten, und die Noten nicht für den Lernbericht.

Ein Schulkind hat ein Profilbild, eins der neun Tiere; damit sitzt es im Klassenzimmer und spielt in der Vorschule. Hat es noch keins (etwa ein älteres Schulkind), wählt es das Bild beim nächsten Start der Schule selbst. Bis dahin steht es mit einem Tier nach dem Geschlecht da: ein Mädchen die Katze, ein Junge der Fuchs, ohne Angabe das Smiley (`TIER_FUER_SCHULKIND`). Die Aufgaben beginnen dort auf der Stufe von Sechsjährigen, und die Eule spricht wie mit Schulkindern.

## Anlegen

In der Übersicht des Eltern-Blicks stehen zwei Knöpfe: **Kind hinzufügen** (3 bis 6 Jahre, bei der Eule) und **Schulkind hinzufügen** (7 bis 9 Jahre, Klasse 3). Jeder öffnet sein Formular; unten führt ein Link zum anderen. „Kind hinzufügen“:

| Feld | Werte | Wirkung |
| --- | --- | --- |
| Name des Kindes | Pflicht, höchstens 20 Zeichen, Buchstaben, Bindestrich, Leerzeichen | Die Eule spricht das Kind mit Namen an, wenn sie seine Aufmerksamkeit braucht |
| Das Kind ist ein | Mädchen, Junge oder nichts | nur Einrichtung des Kinderzimmers und Tonhöhe der Spielerfigur |
| Alter | 3, 4, 5, 6 | Startwerte für Lernstand und Schätzung, Sprachgruppe |
| Spielzeit | 5, 10, 15, 20 Minuten | danach wird die Eule müde |
| Zählt sicher bis | Weiß nicht (vorgewählt), bis 3, 5, 10, 20 | freiwillig; die Eule beginnt die Zählprobe in diesem Zahlenraum statt beim Alter und prüft beim Spielen nach ([Steuerung](steuerung.md#2-was-als-nächstes-dran-ist-ziele)). Keine feste Grenze |
| Figur | eine von neunzehn (neun Tiere, zehn Smileys) | die Figur des Kindes |

„Schulkind hinzufügen“ hat Name, Geschlecht, Alter 7, 8 oder 9, die Spielzeit für die Vorschule, die Schulzeit pro Tag (30 Minuten bis 3 Stunden), die Klasse und das Profilbild aus den neun Tieren; ohne Bild geht „Hinzufügen“ nicht. Bei der Klasse ist nur die 3 wählbar; 1, 2 und 4 stehen grau mit „bald“ da, ebenso unter „Profil bearbeiten“ und auf dem Start der Schule ([Weitere Klassen](schule.md#weitere-klassen)). Das Profilbild gilt auch bei der Eule ([Kinder](#kinder), [Schule](schule.md)).

Beide Formulare haben „Abbrechen“ (zurück zum Eltern-Blick) und „Hinzufügen“ (erst mit Namen). Ein neues Kind kommt zu den anderen dazu; die bisherigen bleiben. Danach steht es auf der Startseite, ein Hinweis sagt das, und ein Tipp auf seine Karte startet das Spiel.

## Der Eltern-Blick

Hinter der Karte „Eltern“ auf der Startseite und dem Papierknopf unten rechts. Auf der Startseite zeigt er alle Kinder; während ein Kind spielt, gleich dessen Seite, mit „Alle Kinder“ zurück zur Übersicht. Er ist in drei Ebenen geordnet, damit alles da ist und es trotzdem übersichtlich bleibt: Beim Öffnen sehen Eltern nur ihre Kinder, alles andere liegt einen Tipp tiefer (`js/quer/elternblick.js`).

### Alle Kinder

1. **Kinder**: je Kind eine Karte mit Figur, Name, Alter und Eulenwelt oder Schule (dazu „Vorschule“, wenn das Schulkind schon bei der Eule war). Darunter ein Satz zum Lernstand und ein Vorschlag für den Alltag. Der Satz ist die Stufe bei den Zahlen aus der Steuerung („Zählt und vergleicht Mengen bis zehn.“), vor dem ersten Spiel „Noch nicht gespielt“; beim Schulkind die Stufe seiner Vorschule oder „Übt im Klassenzimmer, mit Notenheft“. Der Vorschlag ist der `eltern.vorschlag` des ersten Vorhabens in `inhalt/welt.js`, in dem die Fähigkeit vorkommt, an der das Kind gerade übt oder die als Nächstes kommt (ohne Folgefragen und ohne das Baumhaus; `alltagsTipp` in `js/uebersicht.js`). Ein Tipp auf die Karte öffnet die Seite des Kindes.
2. **Kind hinzufügen** und **Schulkind hinzufügen** (nur ohne laufendes Spiel, höchstens sechs Kinder).
3. **Selbst spielen** (nur ohne laufendes Spiel), mit dem Satz „Am besten spielen Sie selbst eine Runde und bringen die Ideen in Ihren Alltag“: Elternmodus, siehe unten.
4. **Hilfe & Infos**: eine ruhige Liste zum Aufklappen, alles zu Beginn geschlossen (`js/quer/elternhilfe.js`):
   - **Über die App**: was die Eulentour ist, worauf sie aufbaut (Krajewski, Purpura und Lonigan, Sprache der Mathematik, Elo-Einstufung wie Rekentuin), die fünf Perspektiven und die vier Bereiche.
   - **Gut zu wissen beim Spielen**: Ton und Querformat, Home-Bildschirm, jedes Kind auf seiner Karte, wie ein Tag läuft, Nichtstun ist kein Fehler, der Lernstand ist eine Schätzung, Schulkind.
   - **Datenschutz**: alles bleibt auf dem Gerät, kein Login, Stimme des Geräts, Elternsperre, Sichern.
   - **Sicherung und Konto**: Daten sichern für alle Kinder (siehe unten) und Konto löschen (nur ohne laufendes Spiel). Ohne Kind ist dieser Abschnitt offen, weil „Sicherung laden“ dann das Einzige zum Tun ist.

### Die Seite eines Kindes

Oben Figur, Name und die Zeile von der Karte, darunter drei Reiter. Der gewählte Reiter bleibt, solange es um dasselbe Kind geht: Nach „Abbrechen“ oder „Speichern“ im Profil oder einer Rückfrage beim Löschen steht man wieder dort, wo man war. Ein Tipp auf ein Kind in der Übersicht beginnt immer mit „Lernstand“.

**Lernstand** (für ein Kind der Eulenwelt):

1. **Für den Alltag**: derselbe Vorschlag wie auf der Karte, darunter der Satz für Eltern des Vorhabens („Beim Picknick verteilt Ihr Kind selbst …“).
2. **Lernbericht, kurz**: vier Kacheln (siehe unten) und ein Knopf zum ganzen Bericht.
3. **Was das Kind gerade lernt**: je Bereich (Zahlen und Mengen, Muster, Raum und Formen, Größen und Messen) „Übt gerade“, „Kommt als Nächstes“ (höchstens drei) und aufklappbar „Kann schon“, jeweils als Satz nach „Ihr Kind …“. Das alles kommt aus der [Steuerung](steuerung.md), also aus derselben Rechnung, nach der das Spiel wählt: „Kann schon“ ist, was die Steuerung als gekonnt annimmt (`koennen`: Alter, Ankerprobe, Wissensstand); „Übt gerade“ sind offene Fähigkeiten mit mindestens einer Antwort, auch was gerade wackelt; „Kommt als Nächstes“ sind offene Fähigkeiten ohne Antwort, in der Reihenfolge der Ziele (`ziele`). Die feinen Fähigkeiten des Modells (Z8-mehr-5, Z8-weniger-5 …) stehen je Familie als ein Satz; bei Zahlenräumen steht der größte, in dem die ganze Familie gekonnt ist, und der kleinste, in dem etwas offen ist. Ist in einem Bereich etwas offen, aber noch nicht dran (mehr als ein Jahr über dem Alter), steht dort „Kommt später“. Weil „Kann schon“ auch Annahmen nach dem Alter enthält, sagt ein Satz darunter, dass die Eule das beim Spielen nachprüft. Im Bereich Zahlen steht, sobald gespielt wurde, die Stufe als Satz (etwa „Zählt und vergleicht Mengen bis zehn.“), ebenfalls aus der Steuerung: Zählen bis 5, bis 10, oder schon Zerlegen. Der Stoff der ersten Klasse steht als eigener Abschnitt; er kommt von selbst, sobald die Grundlagen sicher sind. Darunter, wenn vorhanden: wie oft das Kind eine Antwort selbst verbessert hat, und welche Wörter es noch nicht sicher versteht („mehr“, „hinter“ …). Diese beiden Hinweise kennt die Steuerung nicht; sie kommen noch aus dem alten Lernstand und der Schätzung.

Für ein Schulkind steht hier das Notenheft und darunter getrennt „Vorschule in der Eulenwelt“ mit Vorschlag, Lernbericht und Lernstand wie oben (oder „Noch nicht gespielt“).

**Profil**: Name, Alter, Tier, Geschlecht, Spielzeit, mit „Profil bearbeiten“. Solange die Eule die Zählgrenze noch nicht selbst gefunden hat, steht dort auch der Starthinweis („bis 10, die Eule prüft das noch nach“ oder „nicht angegeben“). Beim Schulkind: Alter, Modus, Profilbild, Schulzeit pro Tag, Geschlecht, Stunden und das Tier und die Spielzeit seiner Vorschule.

**Daten**: Sicherung (dieselbe wie unter Hilfe & Infos, mit allen Kindern) und Löschen (nicht, während dieses Kind spielt): Lernstand zurücksetzen oder das Kind entfernen.

### Profil bearbeiten

Dieselben Felder wie beim Anlegen, beim Schulkind ohne Tier und ohne Starthinweis. „Zählt sicher bis“ steht nur da, solange die Eule die Zählgrenze noch nicht gefunden hat; danach zählt allein, was das Kind gezeigt hat. Gespeichert wird erst mit „Speichern“.

- **Alter ändern:** Die Eule spricht dann passend zum neuen Alter. Was das Kind selbst gezeigt hat, bleibt. Nur in Bereichen, in denen es noch kaum geantwortet hat (weniger als drei Antworten), rücken Schätzung und Annahmen um den Altersunterschied mit.
- **Tier ändern:** gilt ab dem nächsten Besuch einer Station. War das neue Tier heute Gast, kommt heute keiner mehr mit.
- **Alter ab 7 für ein Kind der Eulenwelt:** Es wird ein Schulkind mit leerem Notenheft. Sein Lernstand und sein Tier bleiben als Vorschule.
- **Alter unter 7 für ein Schulkind:** Es wird ein Kind der Eulenwelt. Das Notenheft wird gelöscht, die Vorschule wird sein Lernstand.
- **Profilbild eines Schulkinds ändern:** Das Tier in der Vorschule wechselt mit.
- **Geschlecht eines Schulkinds ändern:** Die Stimme des Kindes in der Schule klingt danach. Ohne Profilbild wechselt das Tier in der Vorschule mit.
- Während ein Kind spielt, gibt es für es nur die Alter seiner Art (3 bis 6 oder 7 bis 9).

## Daten sichern und löschen

Abgeleitet aus `js/quer/elterndaten.js` und `js/speicher.js`. Alles liegt im `localStorage` des Browsers unter `eulentour-v3`.

- **Dauerhaft speichern:** Der Abschnitt sagt, ob der Browser die Daten dauerhaft behält (`navigator.storage.persisted()`). Wenn nicht, bittet „Dauerhaft speichern“ darum (`persist()`). Der Browser entscheidet selbst: Chrome stimmt meist zu, wenn das Spiel auf dem Home-Bildschirm liegt oder oft gespielt wird; Firefox fragt nach. Dauerhaft heißt nur, dass der Browser nicht von sich aus löscht, etwa wenn der Speicher knapp wird oder Safari das Spiel wochenlang nicht gesehen hat. Wer die Browserdaten löscht, löscht auch die Eulentour.
- **Sicherung herunterladen:** eine Datei `eulentour-<Namen>-<Datum>.json` mit allem: alle Kinder, Spielstand der Eltern, Einstellungen. Geht auch, während ein Tag läuft.
- **Sicherung laden:** nur ohne laufenden Tag, auch wenn noch kein Kind angelegt ist. Eine Datei, die nicht von der Eulentour stammt oder kein Kind enthält, wird abgelehnt. Vor dem Laden fragt der Eltern-Blick nach, denn die Sicherung ersetzt alles auf dem Gerät.
- **Lernstand zurücksetzen:** Das Kind beginnt mit leerem Lernstand wie beim Anlegen, eingestuft nach seinem Alter. Name, Alter, Tier, Geschlecht und Spielzeit bleiben, die anderen Kinder und der Spielstand der Eltern auch. Beim Schulkind beginnen Notenheft und Vorschule neu.
- **Kind entfernen:** löscht ein Kind mit allem, was es gespielt hat. Die anderen bleiben.
- **Konto löschen:** löscht alles, was die Eulentour im Browser abgelegt hat (`eulentour-v3`, den Stand des alten Spiels und dessen Kopie `eulentour-alt`). Danach kommt der Start wie beim ersten Mal.

Jede Löschung und das Laden fragen einmal in der Seitenleiste nach, mit „Abbrechen“ und einem roten Knopf. Stand hinter dem Eltern-Blick ein Bildschirm des geänderten Kindes (Klassenzimmer, Bis morgen), kommt danach die Startseite.

## Der Lernbericht

Breiter als die Seitenleiste, damit die Bilder lesbar sind. Die Zahlen kommen aus dem Verlauf (`stand.verlauf`): je Spieltag ein Eintrag mit Aufgaben, gleich richtigen, Spielzeit (Lücken über drei Minuten zählen nicht), Stärke je Bereich, Tempo und Zahl der sicheren Lernschritte. Es bleiben die letzten 400 Spieltage.

| Teil | Inhalt |
| --- | --- |
| Kopf | seit wann, wie viele Aufgaben an wie vielen Tagen |
| Die letzten 7 Tage | Kacheln: Tage gespielt, Minuten Spielzeit (mit Vergleich zur Woche davor), Aufgaben gelöst und wie viele davon gleich beim ersten Versuch richtig („8 von 10“), Lernschritte sicher (mit Zuwachs seit Beginn) |
| Stand je Bereich | je Bereich eine Leiste in Jahren von 2,5 bis 7,5: Punkt am Anfang, Punkt jetzt, dahinter das Alter des Kindes als Feld. Solange ein Bereich weniger als drei Antworten hat: „wird noch eingeordnet“ |
| Entwicklung | je Bereich eine kleine Linie über die Spieltage, alle auf derselben Skala |
| Aufgaben je Tag | Balken der letzten 14 Tage, gleich richtige hervorgehoben |
| Übliche Antwortzeit | das Tempo über die Zeit. „Wird sie kürzer, sitzt das Wissen fester. Schneller muss es nicht werden.“ |
| Alle Zahlen als Tabelle | aufklappbar, je Tag |

Jedes Zeichen in den Bildern trägt einen Hinweis zum Antippen. `node werkzeuge/beispiel-bericht.mjs` erzeugt einen Beispielstand mit drei Wochen Spiel, um den Bericht anzusehen.

## Elternmodus: selbst spielen

Eltern können das Spiel ausprobieren, ohne den Lernstand der Kinder zu berühren. Im Eltern-Blick unter „Am besten spielen Sie selbst eine Runde“ stehen zwei Wege: **Bei der Eule spielen** und **In der Schule spielen**.

Bei der Eule:

- eigener Spielstand unter `daten.eltern`, mit eigenem Namen, Geschlecht (Frau, Mann oder nichts; wirkt wie beim Kind nur auf Tonhöhe der Spielerfigur und Kinderzimmer), Tier und „Aufgaben wie für“ 3 bis 6 Jahre,
- die Eule spricht immer wie mit Sechsjährigen,
- kein Zeitlimit, die Eule wird nie müde, die Eltern wählen jeden Weg selbst,
- ist überall alles gespielt, beginnt die Runde von vorn; am Ende lädt die Eule immer ins Baumhaus ein,
- nach einer Runde: „Noch eine Runde“ oder zurück zum Start.

In der Schule (`spieleElternSchule` in `js/schule/einstieg.js`):

- eigenes Notenheft unter `daten.elternSchule`, beim ersten Mal angelegt mit dem Namen aus dem Elternmodus (sonst „Eltern“), getrennt von allen Kindern,
- das Klassenzimmer heißt „Schule für Eltern“ und hat Notenheft und Meine Seiten wie bei einem Schulkind, aber keinen Weg zur Eule (dafür gibt es „Bei der Eule spielen“),
- Stunden, Noten und Rekorde der Pause zählen nur für dieses Notenheft; „Zur Startseite“ oder das Haus beendet den Elternmodus.

## Nach dem Tag

„Bis morgen“ beendet den Tag des Kindes. Für Eltern steht darunter klein „heute noch einmal spielen“: Der Tag beginnt neu, der Lernstand bleibt.


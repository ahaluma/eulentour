# Konzept

Stand: 3. Dezember 2026, abgeleitet aus dem Code auf `main` (nach PR #124). Wo dieses Dokument und der Code auseinandergehen, gilt der Code, und dieses Dokument wird angepasst.

## In einem Satz

Eulentour ist ein Mathe-Lernspiel für Kinder von 3 bis 6 Jahren: Das Kind geht als Tier mit einer Eule durch eine kleine Welt, erlebt dort alltägliche Situationen und löst dabei Mathe, ohne dass es sich wie ein Test anfühlt.

## Für wen

- **Kinder von 3 bis 6 Jahren**, dazu Stoff der ersten Klasse für Kinder, die schon weiter sind. Das Alter ist nur der Startpunkt.
- **Eltern** richten das Profil ein, legen die Spielzeit fest, sehen im Eltern-Blick, was ihr Kind kann, und bekommen Vorschläge für den Alltag. Sie können das Spiel auch selbst ausprobieren, ohne den Lernstand des Kindes zu berühren.

## Ziele

1. **Schnell und vollständig lernen.** Das Kind lernt die mathematischen Grundlagen vor der Schule: Zahl und Menge (der Kern), Muster, Raum und Form, Größen und Messen, dazu Stoff der ersten Klasse. Grundlage ist ein Katalog von 55 Fähigkeiten mit Vorstufen ([Lernmodell](lernmodell.md)).
2. **Freiwillig.** Lust geht vor Tempo. Es gibt keine Punkte, keine Sterne für richtige Antworten, kein Lob als Urteil und keine Tricks, die ein Kind am Bildschirm halten.
3. **Ein natürliches Ende.** Ein Spieltag ersetzt Bildschirmzeit, die es ohnehin gäbe. Das Kind kann jederzeit heimgehen; ist die Spielzeit der Eltern um, wird die Eule müde, denn sie ist ein Nachttier.
4. **Eltern sind Teil des Lernens.** Der Alltag ist der beste Lernort. Jedes Vorhaben hat in den Daten einen Satz, warum das Mathe ist, und einen Vorschlag ohne Extrazeit; der Eltern-Blick zeigt bisher Lernstand und Lernbericht, die Vorschläge noch nicht. Das Spiel lehrt aber auch allein vollständig.

## Grundideen

### Das Kind ist die Hauptfigur

Die Eltern wählen beim Anlegen eine von neunzehn Figuren: neun Tiere (Bär, Dino, Fuchs, Hase, Katze, Eichhörnchen, Igel, Frosch, Maus) und zehn Smileys (Smiley, Königin, Koch, Zauberer, Clown, Schlafmütze, Sportlerin, Pirat, Taucherin, Astronautin). Diese Figur ist in jeder Szene dabei und sagt die Antworten des Kindes mit eigener Stimme. Die Eule führt, zeigt, fragt, irrt sich beim Prüfen absichtlich und spielt mit, steht aber nicht im Mittelpunkt. Die übrigen Tiere kommen als Gast oder Nebenfigur vor.

### Eine Welt statt einer Fragenliste

Die Welt hat eine Kreuzung mit Wegweiser und vier Orte (Zuhause, Picknickwiese, Spielplatz, Teich), dazu den Bach mit Brücke auf dem Weg zum Spielplatz und das geheime Baumhaus der Eule. An jedem Ort gibt es Vorhaben: Picknick machen, Enten füttern, sich an der Rutsche anstellen, Kuchen backen. Ein Vorhaben besteht aus Schritten, und in einigen Schritten steckt eine Frage aus dem Katalog. Mathe ist nie ein eigenes Spiel, sondern das, was in der Situation ohnehin gebraucht wird ([Spielwelt](spielwelt.md), [Stationen](stationen.md)).

### Machen, Antworten, Zuschauen

Was zählt, ist selbst machen (ziehen, tippen) oder eine Frage beantworten (Zahlenkarten, Daumen hoch oder runter, auf etwas tippen). Den Weg wählen zählt nicht. Es gibt keine Frage „Machst du mit?“: Wer nichts tut, schaut zu, und die Szene läuft weiter. Nichtstun ist nie ein Fehler.

### Fünf Perspektiven auf jedes Konzept

Jede Fähigkeit wird aus bis zu fünf Richtungen gefragt: **Machen** (Ma), **Erkennen** (Er), **Vorhersagen** (Vo), **Prüfen** (Pr, die Eule oder ein Gast behauptet etwas) und **Anwenden** (An, in einer neuen Lage). Gemeistert ist eine Fähigkeit erst, wenn mehrere Perspektiven sicher sind, darunter Vorhersagen oder Anwenden, und wenn sie in zwei verschiedenen Situationen gelungen ist.

### Passend für jedes Kind

Eine mitlernende Schätzung (nach dem Elo-Verfahren) ordnet das Kind je Bereich ein, zuerst mit Aufgaben, die es etwa zur Hälfte schafft, danach mit solchen, die es zu etwa vier von fünf schafft. Eine Fähigkeit kommt erst, wenn ihre Vorstufen sicher sind. Neues macht die Eule einmal vor. Gemeistertes kommt in wachsenden Abständen kurz wieder. Was das Kind kann, macht die Eule selbst. Wie zügig die Szene läuft, richtet sich nach dem Tempo des Kindes, und wie die Figuren sprechen, nach seinem Alter.

### Geschichten aus Bausteinen, Muster zum Entdecken

Jeder Tag und jedes Vorhaben hat einen kurzen Anlass. Hinter Wiederkehrendem steckt ein Muster, das ein Kind mit der Zeit entdecken kann: Jedes Tier wechselt seine Grüße nach einem eigenen Muster („Servus, Servus, Moin moin“), und das Froschbaby am Teich heißt jedes Mal anders, nach einem Muster aus sieben Namen. Gesagt wird das Muster nie: Erst fällt den Figuren über mehrere Tage etwas auf, dann vermuten sie ein Muster, und erst dann wird geraten. Wer das Muster vorhersagt, übt Muster fortsetzen, ohne dass es eine Aufgabe ist.

### Das geheime Baumhaus

Geht das Kind heim, lädt die Eule manchmal in ihr Baumhaus ein, das an keinem Schild steht: nach dem ersten Spiel des Tages immer, danach in einem von drei Fällen, nie wenn sie müde ist. Dort wird aufgeräumt und ein kurzes Spiel gegen die Eule gespielt (Kugelautomat, Memory, Perlen klauen). Die Einladung hängt nie davon ab, wie gut das Kind geantwortet hat.

## Rahmenbedingungen

- **Browser, ohne Server.** Statisches HTML, CSS und JavaScript, als Web-App installierbar, läuft nach dem ersten Besuch ohne Netz.
- **Günstige Geräte.** Querformat auf dem Telefon ist der Normalfall; Tablet und Rechner gehen auch. Leichte SVG-Bilder, sparsame Bewegung, große Tippflächen.
- **Daten nur auf dem Gerät.** Lernstand, Schätzung und Verlauf liegen im `localStorage`. Alle Regeln rechnet das Gerät selbst. Es gibt kein Konto und kein Tracking.
- **Ton.** Alles wird gesprochen, mit der Sprachausgabe des Geräts; jede Figur hat eine eigene Stimme aus Tonhöhe und Tempo. Kinder lesen nicht: Das Bild erklärt die Situation, die Sprache die Bitte.
- **Deutsch, Deutschland.** Situationen kommen aus dem Alltag in Deutschland. Die Grüße der Tiere stammen aus verschiedenen Gegenden des deutschen Sprachraums.

## Grenzen und Ausblick

- **Bis zu sechs Kinder je Gerät**, jedes mit eigenem Lernstand; dazu kommt ein getrennter Spielstand für Eltern.
- **Nicht alle Vorhaben sind gebaut.** In den Daten stehen 24 Vorhaben. Im Tag laufen 14 (siehe [Spielwelt](spielwelt.md#was-gebaut-ist)); einige ältere Picknick-Vorhaben lassen sich nur einzeln aufrufen.
- **Erweiterbar auf die Grundschule.** Fähigkeiten, Zahlenräume und Lernstand sind so angelegt, dass größere Zahlenräume, die Uhr oder Rechnen mit Zeichen anschließen können, ohne Bestehendes umzubauen. Rechenzeichen gibt es bisher bewusst nicht: „drei Blätter nach vorne“ statt „plus drei“.

# Wechselnde Grüße und das Begrüßungs-Rätsel

Dez 3, 2026 · Wunsch aus dem Projekt: Die Tiere wechseln ihre Begrüßung und ihren Abschied, jedes nach einem eigenen, am Anfang festgelegten Muster. Dazu ein eigenes kleines Spiel: „Ist das nicht der Bär?“ Alle raten, wie er heute grüßt.

## Die Geschichte

Jedes Tier hat ein eigenes Grußwort (der Bär „Servus“, der Frosch „Moin moin“, die Katze „Grüezi“ …). Aber kein Tier bleibt lange dabei: Es leiht sich die Wörter der anderen und wechselt nach seinem Muster. Der Bär sagt vielleicht zweimal „Servus“ und dann einmal „Moin moin“, weil er sich das beim Frosch abgeschaut hat. Der Hase wechselt immer ab. Die Maus sagt erst ihr eigenes, dann das vom Igel, dann das vom Fuchs, und fängt wieder von vorn an.

Einmal am Tag, an irgendeiner Station, an der jemand ankommt (der Gast auf der Bank am Morgen, wer bei K1 vorbeikommt, der Besuch an der Haustür, der Eisverkäufer), spielt sich das ab:

1. Die Eule oder die Figur des Kindes stutzt: „Ist das nicht der Bär?“ – „Ja, da sitzt der Bär.“
2. Die Eule: „Der Bär grüßt mal so und mal so. So hat er zuletzt gegrüßt.“ Oben erscheint eine Reihe von Gesichtern: wessen Wort der Bär zuletzt gesagt hat, zwei ganze Runden seines Musters, dahinter ein Platz mit Fragezeichen. Die Eule liest die Reihe vor, ein Gesicht nach dem anderen: „Servus. Servus. Moin moin. Servus. Servus. Moin moin.“
3. Die Eule rät zuerst, und zwar Unsinn: „Vielleicht sagt er heute Kikeriki.“ Die Figur des Kindes hüpft.
4. „Mia, wie grüßt der Bär heute?“ Unten stehen Karten mit Gesichtern. Das Kind tippt eines, und seine Figur sagt die Vermutung laut: „Ich glaube, er sagt Servus.“ Neben ihr steht das Gesicht in einer Bildblase.
5. Der Bär steht auf, winkt und grüßt wirklich. Sein Gesicht oder das des Froschs füllt den Platz mit dem Fragezeichen.
6. Hat das Kind es vorhergesagt: „Das hast du vorhergesagt.“ Sonst: „Heute sagt er also Servus.“ Niemand urteilt.
7. Der Bär erklärt sein Muster: „Ich sage zweimal Servus. Dann einmal Moin moin.“ und „Moin moin sagt sonst der Frosch.“ Die Eule sagt das nächste voraus: „Dann sagt er beim nächsten Mal Servus.“
8. Dann grüßen Eule und Kind zurück, und der Bär stellt sich zu ihnen, wie an jedem Morgen.

### Und du?

Auch die Figur des Kindes hat ein Muster, und das Kind findet es zuerst heraus. Bis es seinen eigenen Gruß zweimal vorhergesagt hat, geht das Rätsel um die eigene Figur: Wer ankommt, grüßt und fragt „Mia, wie grüßt du mich heute?“ Die Eule zeigt die Reihe der eigenen Grüße, das Kind tippt ein Gesicht, die Figur sagt „Ich glaube, ich sage Moin moin.“ und grüßt dann, wie es ihr Muster will. Passt es nicht: „Das ist mir einfach so herausgerutscht.“ Danach geht es meistens um den, der ankommt, und jedes vierte Mal noch einmal um die eigene Figur.

### Geheimnisse werden geknackt

Hat das Kind das Muster eines Tiers zweimal vorhergesagt, ist sein Geheimnis geknackt: „Mein Geheimnis ist geknackt. Ab jetzt grüße ich mit einem neuen Muster.“ Das Tier (auch die Figur des Kindes) denkt sich ein anderes Muster mit anderen geliehenen Wörtern aus. So wechseln die Muster mit der Zeit.

## Regeln

- **Muster.** AB, AAB, ABB oder ABC. A ist das eigene Wort, B und C sind geliehen, nie das eigene und nie zweimal dasselbe. Die Muster werden beim ersten Spiel verteilt (`stand.gruesse`) und bleiben. Kinder unter 4 bekommen mehr AB-Muster (sieben von zehn Figuren), ältere drei AB, drei AAB, zwei ABB und zwei ABC. Kommt eine neue Figur dazu (das Smiley), behalten alle anderen ihr Muster.
- **Einmal am Tag.** An jeder Ankunft kommt das Rätsel mit 40 Prozent, spätestens an der dritten Ankunft des Tages. Danach nicht mehr bis morgen.
- **Jedes Mal.** Jeder Gruß und jeder Abschied zählt weiter, überall im Spiel, auch für die Figur des Kindes. Gruß und Abschied zählen getrennt. Die Eule grüßt immer gleich: Sie ist der feste Punkt.
- **Erinnerung.** Jedes Tier hat schon vor dem ersten Spiel zwei Runden lang gegrüßt. So gibt es von Anfang an etwas zum Erinnern.
- **Schwierigkeit.** Aus der Schätzung des Bereichs Muster (ohne Schätzung aus dem Alter): Trifft das Kind dieses Muster wohl seltener als jedes zweite Mal, stehen nur zwei Gesichter zur Wahl, beide aus dem Muster. Sonst drei; bei AB ist eines dabei, das das Tier nie sagt.
- **Wertung.** Die Vorhersage zählt als M3·Vo (AB-Muster fortsetzen) oder M5·Vo (Längere Muster), aber nur, wenn die Fähigkeit offen oder gemeistert ist, wie überall im Spiel.
- **Sprache.** Die Sätze stehen in `js/stationen/kreuzung/saetze.js`, mit Fassungen für die kleine und die große Sprachgruppe. „Ist das nicht der Bär?“ ist ein Ausruf und keine Frage an das Kind; die Satzprüfung lässt diese eine Form der verneinten Frage zu.

## Dateien

| Datei | Was sie tut |
| --- | --- |
| `js/grussmuster.js` | Muster verteilen, weiterzählen, das Rätsel planen (rein) |
| `js/skript/gruss.js` | `grussVon` folgt dem Muster, sobald `merkeGruesse(stand)` gesetzt ist |
| `js/stationen/raetsel.js` | das Rätsel als Szene, an jeder Station mit Ankunft |
| `js/skript/raetsel-saetze.js` | die Sätze des Rätsels, an jeder Station |
| `js/quer/grussreihe.js` | die Reihe der Gesichter und die Gesichterkarten auf der Bühne |
| `test/gruss-raetsel.test.mjs` | Tests |

## Offen

- Für Kinder, die M5 sicher können, wäre eine zweite Frage denkbar: „Und beim übernächsten Mal?“ oder „Welches Muster hat er?“ (M7 Musterkern erkennen).
- Am Picknick grüßen die Gäste noch nicht mit ihrem Wort; dort kommt das Rätsel deshalb nicht.

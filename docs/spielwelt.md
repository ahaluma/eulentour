# Spielwelt

Das Modell der Welt, wie es im Code steht: Plätze, Figuren, der Ablauf eines Tages, Vorhaben und Schritte, und die Muster, die ein Kind mit der Zeit entdecken kann. Die Daten stehen in `inhalt/welt.js`, die Regeln in `js/tag.js`, `js/tageszustand.js` und `js/weltwahl.js`, das Bild in `js/quer/tageslauf.js` und den Stationen. Wie jede Station im Einzelnen abläuft, steht in [Stationen](stationen.md).

## Begriffe

| Begriff | Bedeutung | Im Code |
| --- | --- | --- |
| **Platz** | ein Ort der Welt: Kreuzung, Orte am Wegweiser, Wegstation, geheimer Ort | `welt.plaetze`, `art`: `kreuzung`, `ort`, `weg`, `geheim` |
| **Station** | die Szene eines Platzes mit Kulisse, Rahmen und Sätzen | `js/stationen/<platz>/`, `js/quer/kulissen/` |
| **Vorhaben** | etwas, das man an einem Platz gemeinsam tut, mit Anlass und Ende | `welt.vorhaben`, IDs wie `T1`, `S2` |
| **Schritt** | ein Teil eines Vorhabens, in dem eine Frage stecken kann | `vorhaben.schritte`, IDs wie `T1.landen` |
| **Variante** | eine Frage aus dem Katalog, die ein Schritt spielen kann | `schritt.fragen`, etwa `Z16·Vo` |
| **Gewand** | die Situation, in der eine Fähigkeit vorkommt; meist gleich der Vorhaben-ID | `vorhaben.gewand` |
| **Lauf** | ein Besuch eines Vorhabens: Anlass, Gäste, Zahlenraum, Schritte des Kindes | `lauf` aus `waehleVorhaben` |
| **Besuch** | ein Lauf auf der Bühne, von der Ankunft bis zum Abschied | `Besuch` in `js/skript/ablauf.js` |
| **Tag** | ein Kalendertag mit Spielzeit, Gästen und gespielten Vorhaben | `stand.tag` |
| **Gast** | ein Tier, das heute mitkommt | `tag.gaeste` |
| **Nebenfigur** | ein Tier, das an einer Station vorkommt, aber nicht mitgeht (Spielplatzkinder, Eisverkäufer, Besuch beim Essen) | `kinderFuer`, `verkaeufer` |

Die IDs von Plätzen, Vorhaben und Schritten ändern sich nie, weil der Lernstand an ihnen hängt.

## Die Karte

```
            Zuhause ── ┐            ┌── Picknickwiese
                       │            │        │
                     Kreuzung (Wegweiser)    Bach mit Brücke
                       │            │        │
               Teich ──┘            └── Spielplatz

       Baumhaus der Eule: steht an keinem Schild
```

- Jeder Ort hängt an der Kreuzung. Haus und Teich liegen links, Wiese und Spielplatz rechts.
- Ein Querweg verbindet Picknickwiese und Spielplatz über den **Bach**. Im Tag führt der Weg zum Spielplatz immer über die Brücke: Ist sie kaputt, wird sie repariert (Vorhaben W1), sonst gehen alle ohne Halt hinüber, auf dem Rückweg von rechts. Diese Gänge zählen nicht als Vorhaben.
- Das **Baumhaus** erreicht man nur auf Einladung der Eule.

## Figuren

### Die Eule

Begleiterin und Vorbild, keine Lehrerin. Sie ist gründlich: Seit sie einmal ein Ei in ihrem Nest übersehen hat, schaut sie lieber zweimal hin (die Nestgeschichte, [Sprache](sprache.md#warum-die-eule-nachprüft)). Sie führt durch den Tag, macht Neues einmal vor, macht, was das Kind schon kann, irrt sich beim Prüfen absichtlich und spielt im Baumhaus gegen das Kind. Sie ist ein Nachttier und wird müde, wenn die Spielzeit um ist. Sie grüßt immer gleich („Hallo.“).

### Neun Tiere und zehn Smileys

| Tier | Wesen | mag | Gruß | Abschied |
| --- | --- | --- | --- | --- |
| Bär | gemütlich, gutmütig, hat immer Hunger | Honigkekse | Servus. | Servus. |
| Dino | stürmisch, fröhlich, will alles gleich ausprobieren | rutschen | Hallo zusammen. | Tschüss zusammen. |
| Fuchs | neugierig, hat Einfälle, schaut genau hin | Rätsel | Moin. | Tschüss, bis bald. |
| Hase | flink, ungeduldig, redet schnell | Möhren | Guten Tag. | Auf Wiedersehen. |
| Katze | ruhig, selbstständig, beobachtet erst | Sonne | Grüezi. | Ade. |
| Eichhörnchen | emsig, sammelt alles, vergisst, wo es liegt | Nüsse | Grüß euch. | Macht es gut. |
| Igel | bedächtig, genau, mag Ordnung | Äpfel | Grüß Gott. | Auf Wiederschauen. |
| Frosch | fröhlich, unbekümmert, liebt Wasser | den Teich | Moin moin. | Tschau. |
| Maus | klein und mutig, fragt nach | Käse | Hallöchen. | Bis bald. |
| Smiley | lacht gern, gut gelaunt, schwarze Sonnenbrille | Witze | Huhu. | Tschüssi. |
| Königin | vornehm, winkt gern, goldene Krone | Kuchen | Seid gegrüßt. | Lebt wohl. |
| Koch | hat immer Hunger, kostet alles, dicker Schnurrbart | Suppe | Mahlzeit. | Guten Appetit. |
| Zauberer | vergesslich, zaubert Sachen weg und findet sie nicht wieder | Zaubertricks | Simsalabim. | Hokuspokus. |
| Clown | albern, bunt, stolpert über seine großen Schuhe | Purzelbäume | Hallihallo. | Tschüsseldorf. |
| Schlafmütze | immer müde, gähnt viel, Zipfelmütze | Kissen | Guten Morgen. | Gute Nacht. |
| Sportlerin | flink, rennt überall hin, Pfeife um den Hals | Fußball | Hallo Team. | Bis gleich. |
| Pirat | abenteuerlustig, Augenklappe, sammelt Schätze | Gold | Ahoi. | Leinen los. |
| Taucherin | leise, staunt über alles, Taucherbrille und Schnorchel | Fische | Grüß dich. | Bis später. |
| Astronautin | mutig, zählt gern rückwärts, Helm aus Glas | Sterne | Hallo, Erde. | Drei, zwei, eins, tschüss. |

Die zehn Smileys sind gleich gebaut (gelber Kopf, kurze Arme und Beine) und gleich groß; Hüte, Kronen und Helme zählen nicht zur Größe. Schwer sind sie verschieden, vom Koch bis zur Astronautin (`GEWICHT`). Dieselben zehn Smileys sitzen in der [Schule](schule.md) als Mitschüler im Klassenzimmer.

Quelle: `js/besetzung.js` (Namen, Fälle, Größe, Wesen), `js/skript/saetze.js` (Grüße), `js/stimmen.js` (Stimmen).

- **Der Spieler** ist eine dieser neunzehn Figuren, gewählt von den Eltern. Im Code heißt er immer `ich` (`SPIELER`); `besetze(tier)` legt fest, welches Tier dahinter steht. So kann der Dino Gast sein, wenn das Kind die Maus ist, ohne dass sich ein Skript ändert.
- **Gäste** sind die anderen Tiere. Ein Gast muss sich in der Tonhöhe deutlich vom Spieler unterscheiden (`gaesteNeubau`), damit man am Klang hört, wer spricht.
- **Nebenfiguren** sind Tiere, die heute weder Spieler noch Gast sind: Kinder an der Rutsche und am Eiswagen, der Eisverkäufer (der Bär, sonst der Igel, sonst der Fuchs), Besuch beim Essen zu Hause, wer an der Kreuzung nach dem Weg fragt. Dazu kommen Tiere, die keine Figuren sind: Enten und Küken, das Froschbaby und seine Mama, Schmetterlinge, ein Käfer.

## Ein Tag

Ein Tag ist ein Kalendertag am Ort des Geräts. Er beginnt an der Kreuzung und endet, wenn das Kind heimgeht oder die Eule müde wird.

1. **Der Morgen.** Eule und Spieler kommen an der Kreuzung an. Ist ein Gast dabei, wartet er auf der Bank. Läuft das Vorhaben K1 („Wer kommt mit?“), wird gezählt, wer da ist, jemand kommt vorbei, fragt nach dem Weg und geht dorthin, und das Kind zeigt, wo links und rechts ist.
2. **Wege im Wechsel.** Am Wegweiser wählen Kind und Eule abwechselnd, das Kind zuerst. Das Kind tippt ein Schild oder das Haus. Die Eule nennt einen Wunsch („Ich möchte rutschen.“) und sagt immer „Nächstes Mal bist du dran.“; bei jeder dritten Wahl der Eule stehen zwei Wege zur Auswahl.
3. **An einem Ort** läuft ein Vorhaben, auf dem Spielplatz zwei bis drei nacheinander, zu Hause eines oder zwei (erst aufräumen, dann backen, das Essen immer zuletzt). Danach geht es zurück zur Kreuzung.
4. **Heimgehen.** Wählt das Kind das Haus und gibt es dort nichts mehr zu tun, geht es heim. Ist zu Hause noch etwas zu tun, gehen alle hin; am Ende fragt die Eule: „Gehen wir noch einmal raus?“ Bleibt das Kind, endet der Tag zu Hause.
5. **Müde.** Ist die Spielzeit der Eltern um (5 bis 20 Minuten Spielzeit in Vorhaben), wird die Eule nach dem laufenden Vorhaben müde, frühestens aber nach dem zweiten Ort. Gibt es heute nirgends mehr ein Vorhaben, wird sie ebenfalls müde.
6. **Einladung ins Baumhaus.** Geht das Kind heim (nicht wenn die Eule müde ist), lädt die Eule ein: nach dem ersten Spiel des Tages immer, danach in einem von drei Fällen. Kommt das Kind mit, läuft B1 oder B2.
7. **Bis morgen.** Ein beendeter Tag geht am nächsten Kalendertag weiter. Ein unterbrochener Tag (das Kind war weg, oder es kam lange nichts) geht beim nächsten Öffnen am Wegweiser weiter.

### Gäste des Tages

- Ein Tag hat **höchstens einen Gast**, an einem von vier Tagen keinen (`tagFuerNeubau`). Der Gast geht den ganzen Tag mit. Geht er nach dem Picknick heim, sind Eule und Spieler danach allein.
- Braucht ein Vorhaben einen Gast (die Wippe), kommt einer dazu.
- Die Regeln in `js/tageszustand.js` erlauben grundsätzlich bis zu vier Gäste, gestaffelt nach Zahlenraum (bis 3 einer, bis 5 drei, darüber vier). Die Stationen sind aber für höchstens einen Gast gebaut und kürzen die Liste.

### Elternmodus

Spielen Eltern selbst, gibt es kein Zeitlimit, die Eule wird nie müde, die Eltern wählen jeden Weg selbst, und ist überall alles gespielt, beginnt die Runde von vorn. Am Ende lädt die Eule immer ins Baumhaus ein. Der Stand der Eltern liegt getrennt vom Kind, und die Eule spricht wie mit Sechsjährigen.

## Plätze und Vorhaben

24 Vorhaben stehen in `inhalt/welt.js`. Ein Vorhaben hat einen Namen, einen Platz, ein Gewand, Zwillinge (nie am selben Tag), Zahlenräume, die Zahl der Gäste, mindestens zwei Anlässe, einen Satz und Vorschlag für Eltern, Schritte, offene Teile ohne falsche Antwort und ein Ende.

| Platz | Vorhaben | im Tag |
| --- | --- | --- |
| Kreuzung | K1 Wer kommt mit? | ja |
| Picknickwiese | PK Picknick | ja |
| | P1 Decken für alle, P2a Kekse für alle, P2b Naschen und Nachschub, P2c Kekse vor Krümel verstecken, P2d Zwei Teller für später | nein (`alt`), einzeln unter `?quer=P1` usw. |
| | P3 Saft einschenken, P4 Aufräumen, P5 Schmuck fürs Fest, P6 Äpfel pflücken | nein, nur Daten |
| Bach | W1 Brücke bauen | ja, auf dem Weg zum Spielplatz |
| Spielplatz | S1 Anstellen (Rutsche), S2 Eisstand, S3 Froschteich, S4 Wippe und Sandkasten | ja |
| Teich | T1 Enten füttern, T2 Über den Graben | ja |
| Zuhause | H1 Essen zu Hause, H2 Kinderzimmer aufräumen, H3 Eier für den Kuchen (Kuchen backen) | ja |
| überall | U1 Krümel versteckt sich | nein, nur Daten |
| Baumhaus | B1 Baumhaus: erst aufräumen, B2 Baumhaus: spielen und danach | ja, nach Einladung |

### Was gebaut ist

Im Tag laufen 14 Vorhaben: `GEBAUT_TAG` in `js/quer/tageslauf.js` (K1, PK, T1, T2, W1, S1 bis S4, H1 bis H3) und das Baumhaus (B1, B2). P1 und P2a bis P2d (`alt: true`) haben ältere Skripte und laufen nur einzeln; P4 trägt ebenfalls `alt: true`, hat aber kein Skript. P3, P4, P5, P6 und U1 haben noch kein Skript; ihre Fragen übernehmen die gebauten Stationen. `npm run simuliere:welt` rechnet trotzdem mit allen Vorhaben als gebaut, um die Regeln auf Vorrat zu prüfen.

### Schritte

Ein Schritt hat eine ID (Vorhaben-ID, Punkt, Name), einen Satz für Menschen (`was`), Varianten aus dem Fragenkatalog, einen Baustein (`verteilen`, `reihe`, `bahn`, `nebeneinander`) und optional:

- `folge` und `nurFolge`: eine Folgefrage nach einem Fehler („Wie viele fehlen noch?“), die nie von selbst kommt,
- `noetig`: die Eule darf ihn nicht weglassen,
- `raeume`: eigene Zahlenräume (20 nur für Zählen bis 20),
- `verdeckt`, `kommen`: Zustand Verdeckt (Serviette, Schilf, Laub) oder Kommen und Gehen (Gäste, Enten),
- `teil`, `stufe`: nur an der Brücke (Geländer, Boden, Treppe; Stufe des Bauplans).

Wer welchen Schritt macht, entscheidet die Auswahl ([Lernmodell](lernmodell.md#auswahl)): höchstens drei gehören dem Kind, die übrigen macht die Eule, höchstens fünf Schritte je Lauf.

## Abwechslung

- **Zwillinge**: Vorhaben, die dasselbe in anderem Gewand üben, laufen nie am selben Tag (H1 und das Picknick, H2 und P4, H3 und P6, W1 und P5).
- Das zuletzt an einem Platz gespielte Vorhaben ist beim nächsten Besuch dort gesperrt, solange es etwas anderes gibt.
- Ein neuer Lauf unterscheidet sich vom letzten desselben Vorhabens in mindestens zwei Dingen: Anlass, Gäste, Zahlen, Schritte des Kindes.
- Die Stationen haben je Teil mehrere Fassungen; dieselbe kommt nie zweimal hintereinander. Was sich eine Station merkt, steht in `stand.welt` (etwa `bach`, `froschname`, die Lage im Kinderzimmer).
- Was das Kind zuletzt gewählt hat (`kindWahlen`), nutzt die Eule: Sie führt bevorzugt dorthin, wo etwas liegt, das das Kind von selbst nicht erreicht.

## Muster zum Entdecken

### Wechselnde Grüße und das Begrüßungs-Rätsel

Jedes Tier leiht sich Grußwörter anderer Tiere und wechselt nach einem eigenen Muster (AB, AAB, ABB oder ABC), etwa der Bär „Servus, Servus, Moin moin“. Die Muster werden beim ersten Spiel fest verteilt; für Kinder unter vier gibt es mehr AB-Muster. Am Anfang hat noch niemand gegrüßt: Jedes Tier fängt mit seinem eigenen Wort an, und es gibt kein Rätsel. Das Muster zeigt sich langsam, höchstens ein Schritt am Tag, an irgendeiner Station, an der jemand ankommt:

1. **Ahnung** (zweimal): Wer grüßt, sagt ein geliehenes Wort, und jemandem fällt es auf: „Moin moin sagt doch sonst der Frosch.“ – „Das Wort gefällt mir.“ Von einem Muster spricht noch niemand.
2. **Verdacht** (zweimal): Das Muster dieses Tiers war zweimal ganz zu hören. Die Eule liest die Reihe der letzten Grüße vor, jemand sagt: „Ich glaube, da steckt ein Muster drin.“ Wer gegrüßt hat, verrät nichts.
3. **Rätsel**: Erst jetzt, und nur bei einem Tier, dessen Muster zweimal ganz zu hören war, raten alle, wie gleich gegrüßt wird: Oben steht die Reihe der Gesichter, deren Wörter zuletzt kamen, das Kind tippt ein Gesicht, die Figur des Spielers sagt die Vermutung, dann wird wirklich gegrüßt. Zuerst geht es um das eigene Muster des Spielers, danach meist um den, der kommt. Wer ein Muster zweimal selbst vorhergesagt hat, hat es geknackt, und das Tier bekommt ein neues, das man erst wieder zweimal ganz hören muss. Ein Spielstand, in dem schon geraten wurde, überspringt Ahnung und Verdacht. Das Rätsel übt Muster fortsetzen (M3, M5). Code: `js/grussmuster.js`, `js/stationen/raetsel.js`.

### Das Froschbaby

Am Froschteich auf dem Spielplatz nennt die Eule den kleinen Frosch bei jedem Besuch beim Namen, nach einem Muster aus zwei oder drei von sieben Namen (Pip, Lilo, Fips, Quaki, Mo, Kiki, Bobo); das erste Muster ist immer AB. Sie tut, als wüsste sie es genau, und sagt nie, dass sie sich die Namen ausdenkt. Das Baby kann nichts dazu sagen, es quakt nur. Was die anderen (der Gast, ohne Gast die Figur des Spielers) dazu sagen, ändert sich über die Besuche:

| Besuch | Phase | Was geschieht |
| --- | --- | --- |
| 1–2 | sicher | „Das ist Pip.“ – „Hallo, Pip.“ Niemand fragt nach. |
| 3–4 | Zweifel | „Heißt er wirklich Lilo? Letztes Mal hieß er Pip.“ – „Heute heißt er Lilo. Ganz bestimmt.“ |
| 5 | Ahnung | „Pip hieß er doch schon einmal.“ Von einem Muster ist noch keine Rede. |
| ab 6 | Verdacht | Sobald das Muster zweimal ganz zu hören war: Die Eule liest vor, wie sie ihn zuletzt genannt hat, die anderen sagen: „Ich glaube, die Namen kommen nach einem Muster.“ |
| danach | Raten | Der Gast (ohne Gast die Eule) fragt: „Heißt er heute Lilo?“ Die anderen sagen das Muster („Einmal Pip, einmal Lilo. So nennt die Eule ihn.“), die Eule bleibt dabei: „Er hat eben mehrere Namen.“ |

Ein Besuch am Teich ist meist ein Spieltag; bei einem AB-Muster kommt die erste Frage frühestens beim siebten Besuch. Nach zwei richtigen Vorhersagen ist das Muster geknackt („Dann heißt er ab jetzt anders.“), und neue Namen kommen. Beim neuen Muster zweifeln die anderen gleich, und nach einem Verdacht wird wieder gefragt. Ein Spielstand, in dem schon gefragt wurde, fragt weiter. Code: `js/froschname.js`.

### Geschichten aus Bausteinen

`js/geschichte.js` baut Anlässe aus Gast, Grund und Schluss in versetzten Reihenfolgen (5 Gäste und 6 Gründe wiederholen sich erst nach 30 Besuchen). Der Tag zieht die Geschichte noch (`beginneTag`), der Anlass im Bild kommt inzwischen aber aus den Anlässen der Vorhaben und den Fassungen der Stationen. Das Modul ist ein Rest des ersten Prototyps (siehe [Architektur](architektur.md#altlasten)).

## Das Baumhaus

- **Einladung**: siehe oben. Sie hängt nie davon ab, wie gut das Kind geantwortet hat.
- **B1** „erst aufräumen“: Kugeln, Karten und Perlen in ihre Kisten, die Kisten ins Regal und unter das Bett, dann ein Spiel.
- **B2** „spielen und danach“: das Spiel aussuchen, spielen, kurz darüber reden (wer hat mehr, wie viele mehr), wegräumen.
- **Drei Spiele** in fester, je Kind gemischter Reihenfolge (`js/baumhaus.js`):
  - *Kugelautomat*: Bälle in drei Farben (5 blaue für das Kind, 4 rote für die Eule, 3 gelbe für keinen), Ziel 5 oder 10.
  - *Memory*: 3 oder 6 Paare mit Würfelbildern; die Eule merkt sich Karten nur halb so gut wie nötig.
  - *Perlen klauen*: Kette mit 5 oder 10 Perlen; die Eule klaut 1 bis 2 (bis 4) und rät, wie viele das Kind geklaut hat.
- **Die Eule spielt aktiv mit** (am Kugelautomaten dreht sie jedes zweite Mal selbst), und jedes Spiel hat seine eigene Kreidetafel mit Sternen für Eule und Spieler, wie das „Gleiche Bild“ im Kinderzimmer. Die Sterne bleiben über Tage.
- **Schwierigkeit**: Dreijährige spielen immer leicht. Sonst wird es nach einem leichten Sieg schwer und nach einer schweren Niederlage wieder leicht.
- Im Spiel zählen höchstens die Fragen der Schritte für den Lernstand; die übrigen Fragen sind ohne Urteil.

## Was über Tage bleibt

`stand.welt` hält die Welt über Tage: Besuche je Platz, die letzten zehn Wahlen des Kindes, das zuletzt gespielte Vorhaben je Platz, den letzten Lauf je Vorhaben, wie viele Spieltage ein offener Lernschritt schon wartet, die Brücke, den Froschnamen und was die Stationen sich merken. `stand.tag` hält den laufenden Tag: Datum, Gäste, Platz, besuchte Plätze, gespielte Vorhaben, wer am Zug ist, Spielzeit, Verlauf der Antworten, ob er beendet ist. Das Datenformat steht in [Architektur](architektur.md#der-lernstand-version-3).

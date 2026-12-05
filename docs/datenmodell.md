# Datenmodell

Wie das [Modell](modell.md) als Daten aussieht. Alles liegt in `inhalt/modell/`, gebaut und geprüft von `inhalt/modell/index.js`. Die Einstufung über Ankerfähigkeiten rechnet `js/ankerprobe.js`, den Zustandsbaum eines Vorhabens `js/zustandsbaum.js`. Bilder des Abhängigkeitsnetzes und der Zustandsbäume stehen in [Bilder des Datenmodells](modell-bilder.md).

**Stand:** Das Datenmodell ist vollständig und geprüft, und das Spiel wählt damit: Über die [Steuerung](steuerung.md) bekommt das Kind an allen Plätzen seine Schritte aus den Fähigkeiten und Fragen dieses Modells (`kindNachSteuerung` in `js/weltwahl.js`), und jede gewertete Antwort kommt in `stand.wissen` und `stand.anker`. Plätze, Vorhaben, Schritte und Sätze kommen weiter aus `inhalt/index.js` ([Spielwelt](spielwelt.md)). Jede Fähigkeit und jede Frage trägt `frueher`, damit die Stationen, die noch in Lernschritten (`Z8@5`) melden, ins Modell übersetzt werden. Wie Station, Vorhaben, Setup, Frage und Formulierung aus dem Modell gewählt werden, beschreibt [Steuerung](steuerung.md).

## Dateien

| Datei | Inhalt | Modell |
| --- | --- | --- |
| `faehigkeiten.js` | 89 Fähigkeiten | Punkt 7, 8 |
| `familien.js` | 55 Familien | Punkt 7 |
| `fragen.js` | 332 Fragen | Punkt 10 |
| `formulierungen/` | Formulierungen je Frage und Altersgruppe | Punkt 10 |
| `figuren.js` | wer eine Frage stellt, wer beim Prüfen behauptet | Punkt 10 |
| `begriffe.js` | Begriffe, die ein Kind für eine Frage verstehen muss | Punkt 10 |
| `stationssaetze.js` | Ereignis → echte Sätze der Station (erzeugt) | Punkt 2, 10 |
| `perspektiven.js` | Perspektiven, Altersgruppen, Bereiche | Punkt 10 |
| `stationen.js` | 7 Stationen mit Setup, Stellschrauben und Begrenzung | Punkt 1, 5, 9 |
| `vorhaben.js` | 18 Vorhaben mit ihren Ereignissen | Punkt 2, 3, 5 |
| `gedaechtnis.js` | was die Welt sich merkt und wann sie es vergisst | Punkt 4, 5, 6 |
| `anker.js` | Ankerleitern | Punkt 11 |
| `gelegenheiten.js` | Schafe, Vögel, Kühe am Weg | Punkt 12 |
| `zustaende/` | Zustandsmodelle aller 18 Vorhaben | Punkt 2, 3, 5 |
| `index.js` | `baueModell`, `pruefeModell`, `formulierungen`, `alleVorstufen` | |

`npm run pruefe` prüft das Datenmodell und die Zustandsmodelle mit, `test/modell.test.mjs` und `test/zustandsbaum.test.mjs` testen sie. `node werkzeuge/zeichne-modell.mjs` erzeugt die Bilder neu, `node werkzeuge/verknuepfe-saetze.mjs` die Stationssätze; Tests melden, wenn eins davon veraltet ist.

## Fähigkeiten und Familien

```js
{ id: 'Z8-weniger-5', name: 'Weniger erkennen bis 5', familie: 'Z8', zahlenraum: 5, art: 'konzept',
  alter: 5, perspektiven: ['Ma', 'Er', 'Vo', 'Pr'], vorstufen: ['Z8-weniger-3', 'Z1-weniger', 'Z6-5'],
  frueher: 'Z8@5', kern: true }
```

- **Eine Fähigkeit ist das Kleinste.** Jeder bisherige Lernschritt (`Z5@3`) ist eine eigene Fähigkeit (`Z5-3`). `zahlenraum` beschreibt sie nur noch, es ist keine eigene Ebene mehr.
- **Getrennt, was getrennt gekonnt wird.** „Mengen grob vergleichen“ (Z1) ist jetzt *mehr erkennen* und *weniger erkennen*. „Mengen genau vergleichen“ (Z8) ist *mehr*, *weniger* und *gleich viele erkennen*. „Eins mehr, eins weniger“ (Z9) ist *eins mehr* und *eins weniger*. Die Weniger-Fassung beginnt ein halbes Jahr später, wie das Wort „weniger“ in der Schätzung der Begriffe.
- **Abhängigkeiten** zeigen direkt auf Fähigkeiten. Wo eine Vorstufe nur einen Teil braucht, steht nur der: Dazutun braucht *eins mehr*, Wegnehmen *eins weniger*.
- **Abhängigkeitsnetz:** Die Vorstufen bilden ein Netz, keinen Baum, denn eine Fähigkeit kann mehrere Vorstufen haben. Die Prüfung schließt Kreise aus. Das Bild zeigt je Bereich nur die direkten Pfeile ([Bilder](modell-bilder.md#abhängigkeitsnetz-der-fähigkeiten)).
- **Familien** sind die bisherigen Fähigkeiten (Z1 bis Z21, M, R, G, E) mit Bereich und Stufe. Sie ordnen nur für Menschen, etwa im Elternbereich, und haben keinen eigenen Lernstand.

## Fragen

```js
{ id: 'Z8-weniger-5·Er', faehigkeit: 'Z8-weniger-5', perspektive: 'Er', antwort: 'A2',
  katalog: 'Wer hat weniger {D}, du oder die Eule?', szene: 'Zwei Mengen …', frueher: 'Z8·Er',
  // von index.js angehängt:
  basis: 'Z8-weniger·Er', fragt: ['eule', 'gast'], begriffe: ['weniger'],
  formulierungen: { klein: ['Wer hat weniger {D}?', …], mittel: […], gross: […], schule: […] } }
```

- Eine Frage ist genau eine Fähigkeit in genau einer Perspektive; ihre ID ist `Fähigkeit·Perspektive`. Wird sie schwerer (anderer Zahlenraum), ist es eine andere Frage.
- **Welche** Frage kommt, entscheidet der Lernstand aus den Fragen, die ein Ereignis erlaubt (`modell.ereignisseJe`).
- **Wie** sie klingt, steht in `formulierungen/` je Altersgruppe (`klein`, `mittel`, `gross`, `schule`, dieselben wie in [Sprache](sprache.md#sprachgruppen-nach-alter)). Der Schlüssel ist die **Basis**: Familie (mit Teil wie `-mehr`) und Perspektive, ohne Zahlenraum. Zählen bis 3 und bis 10 fragen also mit denselben Sätzen; schwerer ist nur die Menge. Jede Gruppe hat mindestens zwei gleich schwere Formulierungen zur Abwechslung. `katalog` ist der bisherige Satz aus dem Fragenkatalog.
- **Gleich schwer** heißt: dieselben Begriffe. `begriffe.js` listet die Wörter, die ein Kind verstehen muss (mehr, weniger, gleich viele, dazu, weg, übrig, zusammen, fehlt, jeder, erste bis letzte, als Nächstes, unter, neben, vor, hinter, zwischen, links, rechts, Kreis, Dreieck, Quadrat, länger, kürzer, schwerer, leichter, nicht), mit der Familie, die sie einführt, und ihrem Alter aus der Schätzung. Eine Frage trägt die Begriffe ihrer Formulierungen; kommt in einer davon ein anderes vor (etwa ein beiläufiges „zusammen“), meldet die Prüfung das.
- **Satzregeln** nach [Sprache](sprache.md) prüft `pruefeSatz`: Wörter je Satz (klein 6, mittel 10, gross 12, schule 14; ein Platzhalter zählt als ein Wort), höchstens drei oder vier Sätze, bekannte Platzhalter, kein „oder?“, keine verneinte Frage, keine Laute und Urteile, keine Anführungszeichen.
- **Platzhalter:** `{D}` Dinge, `{F}` eine Figur, `{Wer}` wer handelt oder behauptet, `{n}` `{m}` `{k}` Zahlen, `{Ort}`, `{Versteck}`, `{Reihe}` (Kette oder gezählte Folge), `{Farbe}`, `{Form}`, `{Zahl}`.
- **Wer fragt:** `figuren.js` sagt je Perspektive, welche Figuren die Frage stellen dürfen (`fragt`), und beim Prüfen, wer die Behauptung aufstellt (`behauptet`). Grundsätzlich Eule und Gast; nur die Eule, wo sie mit dem Kind zählt, ein Bild kurz zeigt, ein Vorbild legt oder misst (die Liste steht in `AUSNAHMEN`). Jede Prüfen-Formulierung nennt `{Wer}`.
- **Echte Sätze:** `stationssaetze.js` verbindet Ereignisse mit den Sätzen, mit denen die Station heute fragt (`'T1.schilf': ['teich:schilf.frage', 'teich:schilf.stimmt']`, Schlüssel aus `js/stationen/<station>/saetze.js`). Erzeugt wird die Datei aus dem Code der Stationen: wo ein Aufruf `frage(k, { satz: '…', zaehlt: zaehltFuer(k, 'T1.schilf', …) })` beides fest nennt. Heute sind 55 von 154 Ereignissen verknüpft; bei den übrigen steht Satz oder Ereignis erst beim Spielen fest (Picknick, Erste Klasse, gemeinsame Teile). Ein Test prüft, dass jeder Schlüssel in der Station vorkommt.

## Stationen, Setup und Stellschrauben

```js
{ id: 'teich', name: 'Teich', art: 'ort', begrenzen: { fragen: 3 },
  setup: { id: 'teich', name: 'Teich mit zwei Buchten, Schilf und Graben',
           stellschrauben: [{ id: 'enten', was: 'Enten auf dem Teich', von: 1, bis: 20, lernstand: true, gedaechtnis: true }, …],
           vorhaben: ['T1', 'T2'] } }
```

- Jede Station hat ein Setup. Die Station gibt mit `von`/`bis` oder `werte` den Bereich jeder Stellschraube vor.
- `lernstand: true`: Der Lernstand stellt die Schraube so ein, dass die passenden Fragen möglich werden. `gedaechtnis: true`: Das Gedächtnis hält sie glaubwürdig.
- `begrenzen.fragen`: höchstens so viele gewertete Fragen an das Kind je Besuch.
- Die Prüfung achtet darauf, dass Zahlenräume und Gäste jedes Vorhabens im Bereich seines Setups liegen.

## Vorhaben und Ereignisse

Ein Vorhaben ist eine Folge von Ereignissen. Die Felder sind die des bisherigen `inhalt/welt.js` (Anlass, Reihenfolgen, Gäste, Gewand, Eltern-Satz), mit `station` statt `platz` und `ereignisse` statt `schritte`. Ein Ereignis nennt in `fragen` die Fragen, die seine Situation erlaubt, schon nach Zahlenraum aufgelöst.

**Zusammenführen:** Nach einer Antwort geht es an der nächsten Stelle der Reihenfolge weiter, egal wie die Antwort war. Eine Folgefrage (`folge` → ein Ereignis mit `nurFolge`) hat selbst keine Folge, sie führt also immer an denselben Punkt zurück. Die Prüfung stellt das sicher.

Die Laufzeit-Begriffe Zustand, Situation und Ereignis (mit den Arten `handlung`, `frage`, `antwort`) sind in `inhalt/modell/index.js` beschrieben. Sie sind Sache des Umbaus der Abläufe, nicht der Daten.

Die alten Vorhaben P1, P2a bis P2d und P4 sind nicht übernommen, sie laufen im Spiel schon nicht mehr.

## Zustände in einem Vorhaben

Ein **Zustandsmodell** (`inhalt/modell/zustaende/`) beschreibt, was in einem Vorhaben gerade *ist*, und wie Ereignisse es ändern. Jedes der 18 Vorhaben hat eines. Das Picknick hat ein eigenes (`picknick.js`), nachgebaut nach dem laufenden Spiel; die übrigen nutzen den Baustein `ablauf.js` (siehe unten).

| Teil | Bedeutung | Picknick |
| --- | --- | --- |
| `start(stellschrauben)` | der Anfangszustand aus den Werten der Stellschrauben | Tablett mit `stuecke`, leere Teller für Kind, Eule und Gast |
| Zustand | wenige Größen, nur was für Fragen zählt | `teil`, `tablett`, `teller`, `gespraeche` |
| Ereignis `wenn(z)` | Bedingung: geht das Ereignis in diesem Zustand? | „Wer hat mehr?“ nur, wenn nicht alle gleich viele haben und nichts übrig ist |
| Ereignis `dann(z)` | Wirkung: der neue Zustand, oder alle möglichen, wenn das Kind frei handelt | Geben: der mit den wenigsten bekommt eines |
| Ereignis `zahl(z)` | die Zahl der Frage; sie wählt den Zahlenraum | drei Stück auf dem Teller: Fragen bis 3 |
| `notausgang` | geht auch, wenn sonst nichts mehr möglich ist | essen, auch nach nur einem Gespräch |
| `schluessel(z)` | wann zwei Zustände für die Welt gleich sind (Zusammenführen) | Teil, Lage, Gast, welche Gespräche schon waren |
| `bild(z)` | gröber, für das Bild | Teil und Lage |
| `proben` | Werte der Stellschrauben, mit denen das Werkzeug den Baum abläuft | 4, 6, 9, 12, 15 Stück, mit und ohne Gast |

`js/zustandsbaum.js` rechnet daraus:

- `situation(modell, zm, z)`: welche Ereignisse möglich sind und welche Fragen des Modells sich darin stellen lassen, schon im passenden Zahlenraum. So bestimmt die Situation, welche Fähigkeiten sich zeigen lassen.
- `baum(modell, zm, start)`: läuft alle Wege ab und führt gleiche Zustände zusammen.
- `pruefeBaum`: keine Sackgasse, kein Kreis, jeder Weg endet, nicht mehr Fragen als erlaubt (Begrenzen).

**Treffpunkte** sind die Wechsel des Teils (anfang → verteilen → reden → ende): Jeder Weg kommt dort an, egal was vorher geschah. Die Antwort auf eine Frage verzweigt nie, denn `dann` hängt nicht von ihr ab. Wer gefragt wird, das Kind oder die Runde, entscheidet das Spiel beim Laufen; der Baum beschreibt nur die Welt.

Was das Zusammenführen bringt, zeigt das Picknick: Mit 15 Stück und einem Gast gibt es rund 65 000 genaue Zustände, zusammengeführt 161, im Bild 7. Die 161 sind für jede Probe gleich, der Baum wächst also nicht mit den Zahlen ([Bild und Zahlen](modell-bilder.md#pk-picknick)).

### Vorhaben mit fester Reihenfolge (`ablauf.js`)

Alle Vorhaben außer dem Picknick folgen einer ihrer Reihenfolgen, wie im Spiel (`js/weltwahl.js`). `ablauf({ … })` baut daraus ein Zustandsmodell; jede Datei in `zustaende/` beschreibt nur noch die **Welt** des Vorhabens und was sich an ihr ändert:

| Angabe | Bedeutung | Beispiel Enten füttern (T1) |
| --- | --- | --- |
| `start(p)` | die Welt aus den Stellschrauben | `{ enten, brot }` |
| `wenn` | Bedingung je Ereignis | Küken nur ab drei Enten, die große Schar nur ab elf |
| `dann` | Wirkung je Ereignis, eine Liste, wenn mehreres möglich ist | Enten landen oder fliegen weg: −1, +1, +2 |
| `zahlVon`, `zahl` | die Zahl der Frage, also ihr Zahlenraum | die Zahl der Enten; die Schar immer bis 20 |
| `lage` | wann zwei Welten gleich sind | der Zahlenraum der Enten |
| `passt` | Fähigkeiten, die die Welt nicht hergibt | AB-Muster nur bei zwei Farben, längere Muster nur bei drei (P5, W1) |

Der Baustein regelt den Rest wie im Spiel: An jeder Stelle wird das Ereignis gespielt, wenn es geht, oder übersprungen (`weiter`). Höchstens fünf Ereignisse je Lauf (**Begrenzen**), Nötiges (`noetig`) wird nie übersprungen. Was eine Reihenfolge nicht nennt, kommt danach. Nach einer Frage mit Folgefrage geht es auf zwei Wegen weiter, die sich an der nächsten Stelle wieder treffen (**Zusammenführen**). Hat ein Vorhaben Abschnitte (die Brücke: Boden, Geländer, Treppe), wählt der Anfang einen davon.

**Was die Prüfung meldet:** Ein Ereignis, das in keinem Zustand vorkommt, und eine Frage, die sich in keiner Situation stellen lässt. So hat das Zustandsmodell gezeigt, dass „Wer hat mehr Paare?“ im Baumhaus nie im Zahlenraum 10 gefragt werden kann, weil das Memory höchstens sechs Paare hat; diese Fragen sind aus B2 entfernt. Und die Kugeln im Automaten beginnen jetzt bei drei, damit „Eine Kugel fehlt“ auch bis 3 geht.

Größe und Bild jedes Baums stehen in [Bilder des Datenmodells](modell-bilder.md#zustandsbäume-der-vorhaben).

## Gedächtnis der Welt

Zwölf Einträge, jeder mit `wozu` (`richtung`, `glaubwuerdig`, `muster`, `abwechslung`) und einer Regel zum **Vergessen**: `{ behalten: n }` (nur die letzten n), `{ tage: n }` oder `'nie'`. `heute` nennt, wo der Eintrag im bisherigen Lernstand liegt. `anker` (Stand der Einstufung) liegt im Spiel schon in `stand.anker`, auch wenn `gedaechtnis.js` dort noch `heute: null` nennt. Noch ohne Platz im Lernstand sind `stellschrauben` (letzte Werte) und `gelegenheiten`, weil das Spiel Stellschrauben und Gelegenheiten am Weg noch nicht nutzt.

## Ankerfähigkeiten

Zwei Leitern, jede von leicht nach schwer, mit einer Frage je Stufe:

| Leiter | Stufen |
| --- | --- |
| `zaehlen` | Anzahl bestimmen bis 3, bis 5, bis 10, Zählen bis 20 |
| `zahlwortreihe` | Zahlwortreihe bis 3, bis 5, bis 10, Zählen bis 20 |

`js/ankerprobe.js` hält je Leiter nur `{ unten, oben }`: die höchste gekonnte und die niedrigste nicht gekonnte Stufe. `naechsteStufe` fragt die Mitte dazwischen, `merkeAntwort` springt hoch oder runter, `startwert` gibt den vorläufigen Startwert. Bei vier Stufen genügen höchstens drei Fragen. Antworten können aus jeder Station oder einer Gelegenheit am Weg kommen.

## Gelegenheiten am Weg

Schafe, Vögel und Kühe, jeweils mit den Wegen, an denen sie stehen können (`kreuzung-teich`, `picknick-spielplatz` …), einer Anzahl als Stellschraube, den Ankerleitern, die sie prüfen, und `hoechstens: 1`. Eine Figur fragt beiläufig, etwa „Schau mal, Schafe! Wie viele sind das?“. Die Antwort geht in die Ankerprobe und stellt die Stellschrauben der nächsten Station ein.

## Vom bisherigen Modell zum neuen

| bisher | neu |
| --- | --- |
| Fähigkeit mit Zahlenräumen, Lernschritt `Z5@3` | Familie `Z5`, Fähigkeit `Z5-3` |
| Z1, Z8, Z9 | je zwei oder drei Fähigkeiten (mehr, weniger, gleich viele) |
| Frage `Z5·Ma` mit einem `satz` | Frage `Z5-3·Ma` mit `formulierungen` je Altersgruppe |
| Platz | Station mit Setup und Stellschrauben |
| Schritt | Ereignis |
| `stand.welt` | Gedächtnis der Welt, mit Regeln zum Vergessen |
| Einstufung nur nach Alter | Ankerleitern und Ankerprobe |
| – | Gelegenheiten am Weg |

Schon umgestellt sind der Wissensstand je Fähigkeit (mit `frueher` übersetzt), die Wahl der Schritte des Kindes über die Ereignisse der Vorhaben und die Ankerprobe in den Stationen. Noch offen sind Stellschrauben aus dem Lernstand, die Formulierung nach Alter und die Gelegenheiten am Weg ([Steuerung: Was noch fehlt](steuerung.md#was-noch-fehlt)).

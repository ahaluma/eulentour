# Datenmodell

Wie das [Modell](modell.md) als Daten aussieht. Alles liegt in `inhalt/modell/`, gebaut und geprüft von `inhalt/modell/index.js`. Die Einstufung über Ankerfähigkeiten rechnet `js/ankerprobe.js`.

**Stand:** Das Datenmodell ist vollständig und geprüft, aber das Spiel liest es noch nicht. Der Tag, die Auswahl und der Lernstand laufen weiter über `inhalt/index.js` ([Lernmodell](lernmodell.md), [Spielwelt](spielwelt.md)). Jede Fähigkeit und jede Frage trägt `frueher`, damit der Umbau den bisherigen Lernstand übersetzen kann.

## Dateien

| Datei | Inhalt | Modell |
| --- | --- | --- |
| `faehigkeiten.js` | 89 Fähigkeiten | Punkt 7, 8 |
| `familien.js` | 55 Familien | Punkt 7 |
| `fragen.js` | 332 Fragen | Punkt 10 |
| `perspektiven.js` | Perspektiven, Altersgruppen, Bereiche | Punkt 10 |
| `stationen.js` | 7 Stationen mit Setup, Stellschrauben und Begrenzung | Punkt 1, 5, 9 |
| `vorhaben.js` | 18 Vorhaben mit ihren Ereignissen | Punkt 2, 3, 5 |
| `gedaechtnis.js` | was die Welt sich merkt und wann sie es vergisst | Punkt 4, 5, 6 |
| `anker.js` | Ankerleitern | Punkt 11 |
| `gelegenheiten.js` | Schafe, Vögel, Kühe am Weg | Punkt 12 |
| `index.js` | `baueModell`, `pruefeModell`, `formulierungen`, `alleVorstufen` | |

`npm run pruefe` prüft das Datenmodell mit, `test/modell.test.mjs` testet es.

## Fähigkeiten und Familien

```js
{ id: 'Z8-weniger-5', name: 'Weniger erkennen bis 5', familie: 'Z8', zahlenraum: 5, art: 'konzept',
  alter: 5, perspektiven: ['Ma', 'Er', 'Vo', 'Pr'], vorstufen: ['Z8-weniger-3', 'Z1-weniger', 'Z6-5'],
  frueher: 'Z8@5', kern: true }
```

- **Eine Fähigkeit ist das Kleinste.** Jeder bisherige Lernschritt (`Z5@3`) ist eine eigene Fähigkeit (`Z5-3`). `zahlenraum` beschreibt sie nur noch, es ist keine eigene Ebene mehr.
- **Getrennt, was getrennt gekonnt wird.** „Mengen grob vergleichen“ (Z1) ist jetzt *mehr erkennen* und *weniger erkennen*. „Mengen genau vergleichen“ (Z8) ist *mehr*, *weniger* und *gleich viele erkennen*. „Eins mehr, eins weniger“ (Z9) ist *eins mehr* und *eins weniger*. Die Weniger-Fassung beginnt ein halbes Jahr später, wie das Wort „weniger“ in der Schätzung der Begriffe.
- **Abhängigkeiten** zeigen direkt auf Fähigkeiten. Wo eine Vorstufe nur einen Teil braucht, steht nur der: Dazutun braucht *eins mehr*, Wegnehmen *eins weniger*.
- **Familien** sind die bisherigen Fähigkeiten (Z1 bis Z21, M, R, G, E) mit Bereich und Stufe. Sie ordnen nur für Menschen, etwa im Elternbereich, und haben keinen eigenen Lernstand.

## Fragen

```js
{ id: 'Z8-weniger-5·Er', faehigkeit: 'Z8-weniger-5', perspektive: 'Er', antwort: 'A2',
  formulierungen: { mittel: ['Wer hat weniger {D}, du oder die Eule?'] },
  szene: 'Zwei Mengen, die sich um 1 oder 2 unterscheiden …', frueher: 'Z8·Er' }
```

- Eine Frage ist genau eine Fähigkeit in genau einer Perspektive; ihre ID ist `Fähigkeit·Perspektive`. Wird sie schwerer (anderer Zahlenraum), ist es eine andere Frage.
- **Welche** Frage kommt, entscheidet der Lernstand aus den Fragen, die ein Ereignis erlaubt (`modell.ereignisseJe`).
- **Wie** sie klingt, steht in `formulierungen` je Altersgruppe (`klein`, `mittel`, `gross`, `schule`, dieselben wie in [Sprache](sprache.md#sprachgruppen-nach-alter)). Jede Liste hält gleich schwere Formulierungen für Abwechslung. Fehlt eine Gruppe, gilt ihr Ersatz: `klein` und `gross` fallen auf `mittel` zurück, `schule` auf `gross`. Heute ist nur `mittel` gefüllt, aus dem bisherigen Fragenkatalog.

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

## Gedächtnis der Welt

Zwölf Einträge, jeder mit `wozu` (`richtung`, `glaubwuerdig`, `muster`, `abwechslung`) und einer Regel zum **Vergessen**: `{ behalten: n }` (nur die letzten n), `{ tage: n }` oder `'nie'`. `heute` nennt, wo der Eintrag im bisherigen Lernstand liegt. Neu und noch ohne Platz im Lernstand sind `stellschrauben` (letzte Werte), `gelegenheiten` und `anker` (Stand der Einstufung).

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

Der nächste Schritt ist, das Spiel auf dieses Modell umzustellen: Lernstand je Fähigkeit statt je Lernschritt (mit `frueher` übersetzt), Auswahl über `ereignisseJe`, Stellschrauben aus dem Lernstand, und die Ankerprobe am Anfang und an den Gelegenheiten am Weg.

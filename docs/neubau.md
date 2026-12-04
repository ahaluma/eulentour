# Bauplan: Neubau der Eulentour

Dec 1, 2026 · Plan für den Bau durch Opus 5.5 im Repo ahaluma/eulentour

## 1. Auftrag und Rahmen

Das ganze Spiel wird neu gebaut. Vorlage für Bild, Bedienung und Erzählweise ist die freigegebene [Eulenwiese quer](https://claude.ai/artifact/F7EZBWFjZEYiYmknovRUbG). Gebaut wird im Repo `ahaluma/eulentour`, ein Paket nach dem anderen, jedes Paket als ein Pull Request.

**Der Kern in fünf Sätzen:**

1. Das Spiel läuft im Vollbild und im Querformat. Die Figuren sitzen oben in einer Reihe, Vorrat und Tabletts stehen unten, Antworten und Knöpfe schweben als Papierknöpfe über der Szene.
2. Jedes Vorhaben ist ein Skript nach dem Leitfaden: Jede Zeile hat einen Auslöser und eine Reaktion, und der Grundverlauf läuft auch ohne den Spieler von der Ankunft bis zum Abschied durch.
3. Der Spieler ist nur an Stellen dran, die aus einer Handlung entstehen. Die Eule schaut ihn dabei an und sagt „du“, den Namen nur für die Aufmerksamkeit (N163).
4. Der Rechenkern des Repos bleibt: 39 Fähigkeiten, 149 Fragen, 23 Vorhaben, Lernstand, Auswahl, Tag, Wegweiser und Baumhaus. Neu sind Bühne, Ablauf und alle Skripte.
5. Es gibt genau einen Lernstand, den des Repos.

### Was du nicht tust

- Du änderst keine Regel der Auswahl, des Lernstands oder des Tages, außer wo Abschnitt 7 und 8 es ausdrücklich sagen.
- Du erfindest keine Fähigkeit, keine Frage und kein Vorhaben dazu. Die Liste in `inhalt/welt.js` gilt.
- Du baust nichts im Hochformat. Hochkant wird die Seite gedreht (Abschnitt 3).

### Quellen und ihre Rangfolge

Widerspricht sich etwas, gilt die höhere Zeile.

| Rang | Quelle | Wofür |
| --- | --- | --- |
| 1 | Nachrichten der Person im Projekt | alles |
| 2 | Dieser Bauplan | Aufbau, Pakete, Entscheidungen |
| 3 | [Spielweltmodell](https://claude.ai/artifact/ETtstssC48BTJ77pQx5UWu) | Begriffe, globale Regeln G1 bis G14, Satzregeln |
| 4 | [Leitfaden für Skripte](https://claude.ai/artifact/85yjVEBsArJRKBTfqFo4Gk) | Form jedes Skripts, Reaktionsregel, Prüfliste |
| 5 | [Heuristik der Fragenauswahl](https://claude.ai/artifact/Ejbi98bSVQjLjzznzFZZi8) | wer gefragt wird, Formulierungen |
| 6 | [Eulenwiese quer](https://claude.ai/artifact/F7EZBWFjZEYiYmknovRUbG), der Quelltext | Bild, Bewegung, Maße, Farben, Verlauf des Picknicks |
| 7 | `docs/welt.md`, `docs/umsetzung.md` im Repo | Vorhaben, Schnittstellen des Rechenkerns |

Findest du eine Lücke, die das Spielerlebnis ändert, entscheide nicht still. Bau die naheliegendste Lesart, markiere sie im Code mit `// OFFEN:` und schreib die Frage in den Pull Request.

## 2. Bestand: was bleibt, was neu wird, was wegfällt

Stand des Repos ist `main` nach Pull Request 64 (Pakete 0a bis 1d des alten Umsetzungsplans). Die Zeilenzahlen stammen von dort.

### Bleibt unverändert

| Datei | Was sie tut |
| --- | --- |
| `inhalt/faehigkeiten.js`, `inhalt/fragen.js`, `inhalt/woerter.js` | 39 Fähigkeiten, 149 Fragen, Wörter |
| `inhalt/welt.js`, `inhalt/index.js` | 7 Plätze, 23 Vorhaben mit Schritten, Varianten, Folgen, Zwillingen |
| `js/auswahl.js`, `js/weltwahl.js` | Kandidaten, `rollen`, `waehleVorhaben`, `waehleWeg` |
| `js/tageszustand.js`, `js/einstufung.js`, `js/speicher.js` | Tag, Welt, Einstufung nach Alter, Speichern |
| `js/geschichte.js` | Anlass des Tages, Muster der Gäste |
| `werkzeuge/*`, `test/*` für diese Module | Inhaltsprüfung, Simulation, Tests |

### Bleibt, wird erweitert

| Datei | Änderung | Paket |
| --- | --- | --- |
| `js/lernstand.js` | Version 3: Name des Spielers, gesehene Sätze, gezeigte Bewegungen (Abschnitt 7) | Q0 |
| `js/tag.js` | Die Regeln bleiben. Es bekommt die neue Bühne über die vorhandenen Eingänge `neueBuehne`, `ui` und `spiele` | Q5 |
| `js/baumhaus.js` | `ladeEin` und die Spielregeln bleiben. Die drei Spiele werden auf der neuen Bühne neu gezeichnet | Q11 |
| `js/sprache.js` | bleibt, dazu Namen der neuen Gäste im Wer-, Wen- und Wem-Fall | Q0 |
| `sw.js`, `eulentour.webmanifest` | neue Dateien in die Liste, `orientation: landscape` | Q1 |

### Wird neu geschrieben

| Alt | Neu | Grund |
| --- | --- | --- |
| `js/buehne.js` (1422 Zeilen), `js/bilder.js`, `js/kulissen.js` | `js/quer/*` (Abschnitt 4) | andere Anordnung, andere Figuren, Ziehen und Tippen gleichwertig |
| `js/ablauf.js`, `js/antwort.js` | `js/skript/*` | Skriptzeilen mit Reaktion statt Schritt-Objekten mit `vor`, `tu`, `folge` |
| `js/vorhaben/*`, `js/bausteine/*` | `js/stationen/*` | jedes Vorhaben als Skript |
| `js/wegweiser.js` | `js/quer/wegweiser.js` | neue Bühne |
| `js/start.js`, `js/uebersicht.js`, `index.html`, `css/spiel.css` | neuer Start mit Namen, Eltern-Blick als Seitenleiste | Vollbild, Querformat |
| `js/eule.js` | `js/quer/sprechen.js` | jede Figur mit eigener Stimme, Filter für Laute |

### Fällt weg (erst in Paket Q12)

`js/spiel.js`, `js/orte/`, `inhalt/orte/`, die Karte, der Schalter `?welt`, die sechs alten Spielfiguren, die Lust-Frage „Machst du mit?“, die alten Tests je Ort und `werkzeuge/simuliere.mjs`. Bis Q12 bleiben der alte Prototyp und `?welt` spielbar, und kein Paket davor löscht alten Code.

### Was aus dem alten Code mitgenommen wird

Die Mathematik jedes Schritts ist schon einmal gebaut: Zahlen wählen, Karten bilden, prüfen, ob eine Handlung passt. Sie steht in `js/vorhaben/picknick.js`, `js/vorhaben/kreuzung.js`, `js/bausteine/gemeinsam.js` und für die übrigen Vorhaben in `js/orte/*.js` (Anhang A in `docs/umsetzung.md` nennt für jede der 149 Fragen die Stelle). Du übernimmst diese reinen Funktionen nach `js/stationen/gemeinsam.js` und schreibst nur Bild, Verlauf und Sätze neu.

## 3. UI-Design

Das Bild ist ein Bilderbuch zum Mitspielen: warm, ruhig, eine einzige Szene, die den ganzen Bildschirm füllt. Alle Maße unten stammen aus dem Quelltext der Eulenwiese quer. Wo dort ein Wert steht, übernimmst du ihn und erfindest keinen neuen.

### Bildschirm

- **Vollbild, kein Streifen.** Die Szene ist ein SVG mit `viewBox="0 0 1600 900"` und `preserveAspectRatio="xMidYMax slice"`. Der sichtbare Ausschnitt einer Station steht in ihrer Anordnung (bei der Wiese `300 400 1400 590`).
- **Nur Querformat.** Hält jemand das Gerät hochkant, dreht CSS die ganze Seite um 90 Grad (`@media (orientation: portrait)`, wie in der Eulenwiese quer). Es gibt keine zweite Anordnung.
- **Geprüfte Größen:** 800 × 360, 1280 × 720, 1024 × 768 und 360 × 640 hochkant (gedreht). Sichere Ränder über `env(safe-area-inset-*)`.

### Anordnung jeder Station

Jede Station hat dieselben drei Bänder. Das ist die feste Regel für alle sieben Szenen.

| Band | Was dort ist | Maß an der Wiese |
| --- | --- | --- |
| oben, Himmel | links die Sprechblase der Eule, rechts das Antwortfeld | Blase `min(600px, 46%)` breit, Antwortfeld höchstens 50 % |
| Mitte, Reihe | Eule, Spieler und bis zu vier Gäste nebeneinander, vor jedem sein Platz für Dinge | Figuren bei y 722, x 500, 700, 900, 1100, 1300, 1500. Plätze bei y 772 |
| unten, Vorrat | Tabletts, Dose, Korb, Kiste: alles, woraus etwas kommt und wohin etwas geht | Mitte x 1000, y 962, Tabletts 160, 120 und 100 breit, Lücke 12 |

Die Eule sitzt immer ganz links, der Spieler immer neben ihr. Gäste füllen von links nach rechts auf. An Stationen ohne Tisch (Teich, Bach, Spielplatz) stehen die Figuren in derselben Reihe, und das, woran gearbeitet wird, liegt zwischen Reihe und Vorrat.

### Ebenen der Szene

In dieser Reihenfolge von hinten nach vorn, wie in der Eulenwiese quer: `welt`, `sitze`, `faecher`, `figuren`, `vorn`, `kisten`, `dinge`, `blasen`, `hinweise`, `ringe`.

### Farben und Schrift

| Zweck | Wert |
| --- | --- |
| Himmel | `#9fd8ff` nach `#e9f7ff` |
| Wiese | `#78c460` nach `#58a646` |
| Tinte (Text, Augen) | `#2b1a10` |
| Akzent, gelber Ring | `#ffd23f`, Keksgold `#f2b23a` |
| Karte | `#fffaf0`, Rand `#e7d6b8` |
| Papierknopf | `#FFFDF8`, Rand `rgba(47,52,64,.15)` |

Schrift ist Fredoka für alles Große und Nunito für den Eltern-Blick. Weil das Spiel ohne Netz laufen muss, liegen beide als lokale `woff2`-Dateien in `schrift/` (Lizenz SIL OFL, Lizenztext dazulegen) und stehen in `sw.js`. Kannst du die Dateien nicht laden, nimm `ui-rounded, "Arial Rounded MT Bold", system-ui` und schreib das in den Pull Request.

### Figuren

Zehn Figuren, gezeichnet wie in der Eulenwiese quer (`FIG`): die Eule und neun Tiere zur Wahl (seit dem Paket „Tiere“, Abschnitt 17; vorher sechs mit dem Dino als Spieler). Jede hat die Teile `atmen`, `kopf`, `lid` und bei der Eule `fl` für die Flügel, damit Blinzeln, Kopfneigen (denkt), Nicken (isst) und Flattern überall gleich funktionieren. Neue Nebenfiguren (Enten, Krümel, Eisverkäuferin) bekommen dieselben Teile. Jede Figur hat einen Stempel (ihr Gesicht im Kreis) und eine eigene Stimmlage (`STIMME`).

### Sprechen

- Die Eule spricht in der Blase oben links: Text und Sprachausgabe zugleich.
- Gäste sprechen in einer Bildblase über ihrem Kopf: nur die Antwort als Bild (Zahl, Daumen, Keks), ohne Stempel der Figur, dazu die Sprachausgabe in ihrer Stimmlage. Denkt ein Gast nach, zeigt eine Denkblase drei hüpfende Punkte.

### Knöpfe für richtig, falsch und weiter

Diese drei kommen aus dem aktuellen Spiel im Repo (`js/bilder.js`: `daumen`, `weiterknopf`, und `js/buehne.js` Zeilen 264 und 876). Sie ersetzen den roten Daumen und den Textknopf „Fertig“ der Eulenwiese quer.

| Knopf | Aussehen | Platz |
| --- | --- | --- |
| richtig (Daumen hoch) | Kreis `#3DAA6D`, weißer Innenring 5 breit mit 50 % Deckkraft, weißer Daumen | links |
| falsch (Daumen runter) | derselbe Knopf um 180 Grad gedreht, Kreis `#5B6170` (grau, kein Rot, kein Kreuz) | rechts |
| weiter | Kreis `#3D8BD3`, weißer Pfeil nach rechts, Strich 20 breit | genau in der Mitte zwischen beiden |

- Alle drei sind gleich groß und rund. Durchmesser `clamp(84px, 22vh, 124px)`. Der Abstand der Mittelpunkte von Daumen hoch und Daumen runter ist das 2,6-Fache des Radius, wie im aktuellen Spiel (Mittelpunkte 680 und 920 bei Radius 92).
- Daumen und Weiter sind nie zugleich zu sehen. Weiter steht am Platz der Daumen.
- Die Gruppe steht mittig im Antwortfeld oben rechts.
- Hält der Spieler nach einer Handlung inne, leuchtet hinter Weiter ein Kreis in `#FFD23F` auf (`weiterRuft` im aktuellen Spiel). Nur die ersten Male sagt die Eule dazu einen Satz.
- Nach der Wahl bleibt der gewählte Knopf stehen, der andere wird blass (Deckkraft .45). Es gibt keinen Ton und keine Farbe für „falsch“.

### Karten

Zahlen wählt der Spieler mit Bildkarten im Antwortfeld: oben das Punktbild, darunter die Ziffer (`.karte` und `punkteBild` aus der Eulenwiese quer). Es sind immer drei Karten, bei zwei Möglichkeiten zwei.

### Papierknöpfe in den Ecken

Drei kleine Knöpfe, 48 Pixel, Ecken mit Radius 13: Ton unten links, Vollbild und Eltern-Blick unten rechts. Der Eltern-Blick ist eine Seitenleiste von rechts (`min(460px, 94vw)`).

### Bedienung

- **Ziehen und Tippen sind gleichwertig.** Alles, was von einem Ort zum anderen kommt, kann der Spieler hinziehen oder antippen. Loslassen auf einem Ziel zählt wie Antippen.
- **Gelber Ring.** Was der Spieler anfassen kann, pulsiert mit einem gelben Ring. Kein Ring, keine Wirkung.
- **Tippziele** sind mindestens 60 Pixel groß, auch wenn das Bild kleiner ist (`tippe` und `pxProEinheit`).
- **Erst zeigen.** Bevor der Spieler eine Bewegung zum ersten Mal macht, macht sie eine Figur mit demselben gelben Ring vor (`zeigeTipp`). Der Lernstand merkt sich je Bewegung, ob sie gezeigt ist.
- **Daneben ist kein Fehler.** Ein Ding, das neben dem Ziel losgelassen wird, rutscht zurück.
- **Bewegung nach Wunsch.** Bei `prefers-reduced-motion` entfallen Atmen, Blinzeln, Falter und Puls.

## 4. Architektur und Dateien

Drei Schichten, streng getrennt. Die obere kennt die untere, nie umgekehrt.

| Schicht | Ordner | Fasst das DOM an | Kennt den Lernstand |
| --- | --- | --- | --- |
| Regeln | `js/*.js`, `js/skript/besetzung.js`, `js/skript/saetze.js` | nein | ja |
| Ablauf | `js/skript/ablauf.js`, `js/skript/stelle.js`, `js/tag.js` | nein, nur über die Bühne | ja |
| Bühne | `js/quer/*` | ja | nein |

Die Skripte in `js/stationen/*` liegen zwischen Ablauf und Bühne: Sie rufen die Bühne auf und kennen weder Lernstand noch Auswahl.

```
index.html               ein SVG für die Szene, Blase, Antwortfeld, drei Papierknöpfe, Start, Eltern-Blick
css/quer.css             alles Aussehen außerhalb des SVG
schrift/                 Fredoka und Nunito als woff2
js/quer/
  buehne.js              Klasse Buehne: Ebenen, setze, fliege, laufe, Anordnung einer Station, Blick und Geste
  figuren.js             FIG, Stempel, Stimmlagen, Namen in allen Fällen
  dinge.js               Bilder der Dinge, Tabletts, Dose, Behälter
  eingabe.js             tippe, ziehe, karten, daumen, weiter, gelber Ring, Wartezeit
  sprechen.js            sag (Eule), gastSagt, denkt, Sprachausgabe, Filter für Laute
  rahmen.js              Start mit Namen, Papierknöpfe, Vollbild, Drehen, Eltern-Blick
  wegweiser.js           Kreuzung, Wegwahl, Gang, müde Eule, Einladung
  kulissen/              je Station eine Datei: Hintergrund und Anordnung (LAYOUT)
js/skript/
  ablauf.js              spieleVorhaben: Zeilen nacheinander, Reaktionspflicht, Abbruch
  stelle.js              eine Stelle mit den Zweigen a bis e, Wertung
  besetzung.js           rein: wer an einer Stelle dran ist
  saetze.js              rein: welche Formulierung, Name einsetzen, Wortzählung
js/stationen/
  gemeinsam.js           reine Hilfen: Zahlen wählen, Karten bilden (aus dem Bestand)
  picknick/              rahmen.js, P1.js, P2a.js … P6.js, saetze.js
  kreuzung/  teich/  bach/  spielplatz/  zuhause/  ueberall/  baumhaus/
  index.js               sammelt alle Skripte: GEBAUT, skript(vorhabenId)
docs/
  neubau.md              dieser Plan als Datei im Repo
  skripte/               je Vorhaben das Skript als Tabelle nach dem Leitfaden (P1.md …)
test/
  quer-*.test.mjs, skript-*.test.mjs, stationen.test.mjs, saetze.test.mjs
```

### Feste Regeln für den Code

1. Kein Framework, kein Build, ES-Module, SVG, `localStorage`, alles läuft ohne Netz. Jede neue Datei kommt in die Liste in `sw.js` (`test/ohne-netz.test.mjs` prüft das).
2. Alles, was entscheidet, ist eine reine Funktion mit Test. Zufall kommt immer als Argument `zufall` herein, nie aus `Math.random` direkt.
3. Die Bühne hat eine Attrappe für Tests (`test/hilfen.mjs`: `attrappeQuer(antworten)`). Sie erledigt jede Bewegung sofort, schreibt jeden Aufruf in ein Protokoll und liefert Antworten aus einer Liste.
4. `?schnell` lässt alle Wartezeiten auf 3 % schrumpfen, `?seed=7` macht den Zufall fest, `?stumm` schaltet die Sprachausgabe aus. So läuft ein Bot im Browser durch.
5. Keine Datei über 600 Zeilen. Ein Skript, das länger wird, teilt sich nach Lagen.
6. Bezeichner, Kommentare, Tests und Doku auf Deutsch, wie im Bestand. IDs von Fähigkeiten, Vorhaben und Schritten ändern sich nie.

### Die Schnittstelle der Bühne

Skripte benutzen nur diese Methoden. Braucht ein Skript mehr, kommt die Methode in die Bühne und in die Attrappe, nicht ins Skript.

| Gruppe | Methoden |
| --- | --- |
| Aufbau | `zeigeStation(kulisse)`, `setzeFigur(id, sitz)`, `stelleVorrat(art, n, ort)`, `raeumeAntworten()` |
| Figuren | `geheZu(wer, ort)`, `fliegeZu(wer, ort)` (nur Eule), `schaue(wer, ziel)`, `geste(wer, art)` mit `nicken`, `huepfen`, `stutzen`, `winken`, `kauen`, `denken` |
| Dinge | `nimm(wer, ding)`, `trage(wer, ding, ort)`, `lege(ding, ort)`, `rutscheZurueck(ding)`, `leuchte(ort)`, `oeffne(behaelter)` |
| Sprechen | `sag(satz)`, `gastSagt(wer, satz, bild)`, `denkt(wer, ms)`, `stille()` |
| Zeigen | `zeigeTipp(ort)`, `zaehleLaut(orte)` |
| Eingabe | `karten(zahlen)`, `daumen()`, `weiter()`, `tippe(ziele)`, `ziehe(dinge, ziele)`; jede liefert die Wahl oder `null` nach der Wartezeit, und `{ daneben: true }` oder `{ figur: id }` für Zweig e |

`geheZu` und `fliegeZu` enden erst, wenn die Figur angekommen ist. So hält sich jedes Skript von selbst an die Regel „erst hingehen, dann handeln“.

## 5. Datenmodell

Die Begriffe stehen im Spielweltmodell. Hier steht, wie sie im Code aussehen.

| Begriff | Wo er steht | Form |
| --- | --- | --- |
| Station | `inhalt/welt.js` (`plaetze`), `js/quer/kulissen/<platz>.js` | Daten und Anordnung |
| Vorhaben | `inhalt/welt.js` (`vorhaben`) | Daten, unverändert |
| Schritt | `inhalt/welt.js` (`schritte`) | Daten: Varianten `Fähigkeit·Perspektive`, `folge`, `nurFolge` |
| Rahmen | `js/stationen/<platz>/rahmen.js` | Skript: Ankunft, Kurzformen der Lagen, Abschied |
| Lage | ein Abschnitt im Skript | Liste von Zeilen mit einer Kennung |
| Zeile | Eintrag im Skript | Objekt, siehe unten |
| Stelle | Zeile mit `stelle: '<Schritt-ID>'` | Objekt mit den Zweigen a bis e |
| Umformulierung | `js/stationen/<platz>/saetze.js` | Liste von Sätzen je Schlüssel |

### Rahmen und Vorhaben

Ein Besuch an einer Station spielt genau ein Vorhaben, wie bisher. Neu ist der **Rahmen**: Er trägt den Besuch von der Ankunft bis zum Abschied und enthält jede Lage der Station in einer Kurzform, in der die Eule alles selbst tut. Das gewählte Vorhaben ersetzt eine oder zwei dieser Kurzformen durch seine ausführlichen Lagen.

Beispiel Wiese. Der Rahmen hat fünf Teile: Ankunft, Tisch decken, Kekse, Aufräumen, Abschied.

| Gewählt | Ausführlich | Kurz, die Eule macht es |
| --- | --- | --- |
| P1 Decken für alle | Tisch decken | Kekse, Aufräumen |
| P2a bis P2d Kekse | Kekse | Tisch decken, Aufräumen |
| P4 Aufräumen | Aufräumen | Tisch decken, Kekse |
| P3, P5, P6 | ihre eigene Lage nach dem Essen | Tisch decken, Kekse, Aufräumen |

Eine Kurzform dauert höchstens 20 Sekunden und hat keine Stelle. So sieht jeder Besuch wie ein ganzer Nachmittag aus, und der Grundverlauf läuft immer durch. Jede Station bekommt einen solchen Rahmen. Wo eine Station nur ein Thema hat (Bach), besteht der Rahmen aus Ankunft und Abschied.

### Ein Skript

```js
// js/stationen/picknick/P1.js
export default {
  id: 'P1',
  ersetzt: ['tisch'],            // welche Kurzformen des Rahmens dieses Vorhaben ersetzt
  anfang(lage) {},                // prüft und ergänzt den Anfangszustand, ohne Bild
  lagen: {
    tisch: [ /* Zeilen */ ],
  },
  ende(lage) {},                  // prüft den Endzustand: wirft im Test, wenn etwas fehlt
};
```

### Eine Zeile

Genau die sechs Spalten des Leitfadens.

```js
{
  nr: 7,
  wer: 'eule',                              // genau eine Figur oder 'ereignis'
  tu: async (b, lage) => {                  // Spalte Tut: was man sieht
    await b.fliegeZu('eule', 'tablett:teller');
    await b.nimm('eule', 'teller');
    await b.trage('eule', 'teller', 'platz:igel');
  },
  sagt: 'P1.hier',                          // Schlüssel in saetze.js, oder null
  reaktion: async (b, lage) => {            // Spalte Reaktion: nie leer
    await b.schaue('igel', 'platz:igel');
    await b.gastSagt('igel', 'allgemein.danke', 'hand');
  },
  danach: (lage) => { lage.teller.igel = 1; },   // Spalte Danach in der Szene
}
```

Regeln, die `spieleVorhaben` erzwingt und die ein Test für jedes Skript prüft:

1. `wer` nennt genau eine Figur. Zwei Figuren in `tu` sind ein Fehler.
2. `reaktion` fehlt nie und ruft mindestens eine Methode der Bühne auf. Die kleinste Reaktion ist `schaue`.
3. In `reaktion` kommt `sag` oder `gastSagt` nie vor `schaue`, `geste` oder einer Bewegung. Erst sehen, dann sagen.
4. `sagt` ist ein Schlüssel, nie ein fertiger Satz. Fertige Sätze stehen nur in `saetze.js`.
5. `danach` ändert nur die Lage, nie das Bild. Die Lage ist die einzige Wahrheit über die Szene, und `ende(lage)` prüft sie.
6. Sätze laufen streng nacheinander. Bewegungen ohne Satz dürfen zur selben Zeit laufen: gehen, essen, wegräumen (N129).

### Eine Stelle

Eine Stelle ist eine Zeile, an der statt der Eule der Spieler dran sein kann. Sie gehört zu genau einem Schritt aus `inhalt/welt.js`.

```js
{
  nr: 6,
  stelle: 'P1.klingel',
  kannGast: true,                           // ein Gast kann die Antwort wissen
  frage: (ctx, lage) => ({                  // rein: Zahlen, Karten, was richtig ist
    antwortart: 'karten', karten: [4, 5, 6], richtig: 5,
  }),
  davor: async (b, lage) => {},             // die Eule geht dorthin, wo sie die Antwort braucht
  bitte: 'P1.klingel',                      // Schlüssel der Umformulierungen, nach Perspektive
  eule: async (b, lage, f) => {},           // Grundverlauf: die Eule tut es selbst und denkt laut
  a: async (b, lage, f, wahl) => {},        // passend: die Eule tut genau das Gesagte, es geht auf
  b: async (b, lage, f, wahl) => {},        // unpassend: die Eule tut genau das Gesagte, die Folge ist zu sehen
  c: async (b, lage, f) => {},              // auch die Nachfrage unpassend: die Eule zählt laut und macht den Rest
  d: async (b, lage, f) => {},              // nichts getan: „Ich zähle mal.“, sie macht es selbst
  e: async (b, lage, f, was) => {},         // etwas anderes: Ding rutscht zurück, Figur schaut, Bitte in anderen Worten
  danach: (lage, f, ergebnis) => {},
}
```

- Nach jedem Zweig ist die Lage **stimmig**: Nach b oder c fehlt nichts mehr, weil die Eule es geholt hat.
- Eine freie Handlung (Kekse frei verteilen, wählen, was man wegräumt) hat `frei: true` und nur die Zweige a, d und e. Sie wird nie gewertet.
- Die fünf Antwortarten sind `karten`, `daumen`, `tippen`, `ziehen` und `ziehenBisWeiter` (der Spieler bewegt Dinge und tippt dann auf Weiter).

### Sätze

```js
// js/stationen/picknick/saetze.js
export default {
  'P1.klingel.Er': ['Wie viele sind wir jetzt?', 'Und jetzt? Wie viele sind wir?'],
  'P1.klingel.Vo': ['{Gast} kommt gleich. Wie viele sind wir dann?', 'Gleich kommt noch {gast}. Wie viele sind wir dann?'],
  'P1.hier': ['Hier, {gast}.'],
};
```

Der erste Satz jeder Liste ist der einfachste. Den Namen des Spielers setzt `saetze.js` selbst ein (Abschnitt 9). Platzhalter: `{gast}`, `{Gast}`, `{dem}` (Wem-Fall), `{D}` (Ding in der Mehrzahl), `{n}`, `{k}` (Anzahl Kekse als Wort).

## 6. Spielablauf

### Ein Besuch

```js
spieleVorhaben({ inhalt, stand, tag, vorhaben, rollen, lauf, buehne, skript, rahmen, sichere, jetzt, zufall })
  → { ende: 'fertig' | 'pause' | 'weg', ergebnisse: [{ schritt, key, perspektive, r, art, folge }] }
```

Die Rückgabe hat dieselbe Form wie heute in `js/ablauf.js`, damit `js/tag.js` und `merkeVorhaben` unverändert bleiben.

1. **Ankunft** aus dem Rahmen: Begrüßung mit Namen, Gäste kommen nacheinander herein oder sind schon da, der Anlass in ein bis zwei Sätzen aus `vorhaben.anlass`.
2. **Lagen** in der Reihenfolge des Rahmens. Für jede Lage: die ausführliche Fassung des Vorhabens, sonst die Kurzform.
3. **Zeile ohne Stelle:** `tu`, dann `sagt`, dann `reaktion`, dann `danach`.
4. **Zeile mit Stelle:** Die Besetzung entscheidet, wer dran ist (unten). Danach läuft der passende Zweig.
5. **Abschied** aus dem Rahmen: Wer kam, wird verabschiedet, oder die Gäste gehen mit zum nächsten Platz.
6. Danach `merkeVorhaben`, `sichere`, zurück an `js/tag.js`.

Es gibt keine Frage „Machst du mit?“ mehr. Wer nichts antippt, schaut zu, und der Besuch läuft trotzdem durch.

### Wer an einer Stelle dran ist

`rollen` aus `js/weltwahl.js` legt wie bisher fest, welche ein bis drei Schritte dem Spieler gehören (`wer: 'kind'`) und welche der Eule. Darauf setzt `besetzung(stelle, rolle, stand, lage, zufall)` auf und liefert einen von fünf Werten.

| Wert | Wann | Was geschieht | Wertung |
| --- | --- | --- | --- |
| `eule` | `rollen` sagt Eule, und kein Gast wird gefragt | Zweig `eule`: Sie tut es und denkt laut | keine |
| `gast` | `rollen` sagt Eule, die Stelle hat `kannGast`, ein Gast ist da, und der Zufall liegt unter 0,35 | Die Eule fragt einen Gast beim Namen. Er denkt 2 bis 3,4 Sekunden und antwortet in einem von drei Fällen unpassend. Dann läuft Zweig a oder b mit seiner Antwort | keine |
| `vormachen` | `rollen` meldet `vormachen` für einen Schritt des Spielers | Die Eule macht denselben Schritt zuerst mit anderen Zahlen als ihre eigene Tat. Danach ist der Spieler dran | keine für das Vormachen |
| `spieler` | `rollen` sagt Spieler | Zweige a bis e | ja |
| `gastPrueft` | `rollen` sagt Spieler, die Variante hat die Perspektive Pr, die Stelle hat `kannGast`, und der Zufall liegt unter 0,5 | Ein Gast statt der Eule macht die Behauptung. Die Eule fragt: „[Spielername], stimmt das?“ | ja, als Pr |

Drei feste Grenzen:

1. **Nie zwei Stellen direkt hintereinander.** Zwischen zwei Stellen, an denen der Spieler oder ein Gast gefragt wird, liegt mindestens eine Zeile ohne Stelle. Ein Test prüft das an jedem Skript.
2. **Höchstens eine Stelle je Lage** für den Spieler, außer die zweite ist die Nachfrage aus Zweig b.
3. **Höchstens ein Gast wird je Lage gefragt**, und nie derselbe Gast zweimal in einem Besuch, solange ein anderer da ist.

### Die fünf Zweige und ihre Wertung

| Zweig | Was der Spieler tut | Was folgt | Wertung des Schritts |
| --- | --- | --- | --- |
| a | antwortet passend | Die Eule tut genau das Gesagte. Kein Lob, höchstens ein Dank | `r: 1` |
| b | antwortet unpassend | Die Eule tut genau das Gesagte. Man sieht, was fehlt oder übrig ist. Der Betroffene oder die Eule sagt es. Dann genau eine Nachfrage | `r: 0` |
| c | antwortet auch auf die Nachfrage unpassend | Die Eule zählt laut, zeigt auf jedes Ding und macht den Rest | Art `'h'` |
| d | tut 12 bis 15 Sekunden nichts | „Ich zähle mal.“ Die Eule macht es selbst | keine |
| e | tippt daneben, tippt eine Figur an, lässt ein Ding neben dem Ziel los | Das Ding rutscht zurück, die Figur schaut den Spieler an, die Eule wiederholt ihre Bitte einmal in anderen Worten. Die Stelle bleibt offen | keine |

Die Nachfrage in Zweig b folgt der bestehenden Regel aus `docs/umsetzung.md` 5.7:

- Hat der Schritt im Inhalt eine `folge`, und ist deren Fähigkeit für den Spieler erreichbar, ist die Nachfrage diese Folgefrage („Wie viele fehlen noch?“). Sie wird für ihre eigene Fähigkeit gewertet und trägt `folge: true`.
- Sonst ist die Nachfrage dieselbe Stelle noch einmal, mit einer anderen Formulierung und mit der Folge vor Augen. Gelingt sie, wird die Art der ersten Antwort `'k'` (selbst korrigiert).

Die erste Antwort zählt immer. Tippt der Spieler die Eule an, wiederholt sie die Bitte (Zweig e). Tippt er sie ein zweites Mal an, zählt sie laut vor, und der Schritt wird nicht gewertet.

### Prüfen

Bei einer Stelle mit der Perspektive Pr macht die Eule oder ein Gast etwas und fragt, ob es passt. Ob dabei ein Fehler steckt, legt `fehlerDerEule` aus `rollen` fest (Wahrscheinlichkeit ½). Sagt der Spieler Ja zu einem Fehler, zeigt die Szene die Folge, und die Eule korrigiert sich laut selbst. Sagt er Nein, obwohl alles stimmt, zählt die Eule laut nach und sagt, was sie sieht.

### Zeiten

| Was | Dauer |
| --- | --- |
| Wartezeit auf den Spieler, bis Zweig d greift | 15 Sekunden |
| Ein Gast denkt nach | 2 bis 3,4 Sekunden |
| Pause nach einem Satz der Eule | 0,4 Sekunden |
| Laufen eines Gasts an seinen Platz | 1,5 Sekunden |
| Kurzform einer Lage | höchstens 20 Sekunden |

Antwortet der Spieler an drei Stellen hintereinander nicht, läuft der Besuch als Zuschauen zu Ende. Erst wenn er auch am Wegweiser 60 Sekunden nichts wählt, legt sich die Eule schlafen, und der Tag bleibt offen (`'pause'`).

## 7. Fragenauswahl und der eine Lernstand

### Die Entscheidung zu den zwei Lernständen

Bisher gab es zwei: den der Eulenwiese (acht Fähigkeiten, Schlüssel `eulenwiese-v2`, nur im Entwurf) und den des Repos (39 Fähigkeiten in fünf Perspektiven, Version 2). **Es gilt nur noch der Lernstand des Repos.** Gründe:

- Die acht Fähigkeiten der Eulenwiese sind eine Teilmenge der 39. Umgekehrt geht es nicht.
- Der Lernstand des Repos trägt schon, was der Neubau braucht: Gewänder, Wiederholung nach 2, 7, 21 und 60 Tagen, „selbst korrigiert“, Zwillinge, Warten.
- Seine Regeln sind getestet und mit simulierten Kindern geprüft.

**Kein alter Stand wird importiert.** Das neue Spiel beginnt mit einem leeren Lernstand. Das gilt für den Stand aus der Eulenwiese und ebenso für Lernstände der Version 1 und 2 aus dem bisherigen Spiel. Der Neubau speichert unter einem eigenen Schlüssel (`eulentour-v3`) und liest den alten Schlüssel nie. Das bisherige Spiel behält seinen Schlüssel, solange es bis Q12 noch spielbar ist. In Q12 wird der alte Schlüssel beim ersten Start gelöscht.

### Was aus der Heuristik der Eulenwiese bleibt

| Regel der Eulenwiese | Im Neubau |
| --- | --- |
| Stufe 1: höchstens drei Lücken je Besuch | `rollen`: ein bis drei Schritte des Spielers je Vorhaben, nie zwei derselben Fähigkeit |
| Stufe 2: je Lage höchstens eine Frage, gewichtetes Los | `rollen` wählt nach Rang (Wiederholung, Nachprüfung, Neues, Schnellprobe). Die Grenze „eine je Lage“ gilt weiter (Abschnitt 6) |
| Bedarf aus den letzten vier Antworten | ersetzt durch `kandidaten` und `istSicher` aus `js/auswahl.js` und `js/lernstand.js` |
| Zuschlag für lange nicht Gefragtes | ersetzt durch `WARTEN = 4` Spieltage in `js/weltwahl.js` |
| Erfolgsquote zwischen 70 und 90 % | bleibt: `QUOTE_NIEDRIG` und `QUOTE_HOCH` in `js/auswahl.js` |
| Stufe 3: wer gefragt wird (Eule, Gast, Gast und der Spieler prüft, der Spieler) | bleibt als `besetzung` (Abschnitt 6) |
| Ein Gast irrt in einem von drei Fällen | bleibt |
| Neues macht die Eule zuerst vor, höchstens einmal je Besuch | bleibt: `vormachen` aus `rollen`, begrenzt auf einmal je Vorhaben |
| Formulierungen wechseln, die einfachste zuerst | bleibt als `waehleSatz` (Abschnitt 9) |
| Höchstens sechs gewertete Stellen je Besuch | ersetzt: höchstens drei je Vorhaben, weil ein Tag mehrere Besuche hat |

Die Heuristik-Seite beschreibt also weiter, wie die Eulenwiese rechnet. Für den Neubau gelten die rechte Spalte und `docs/umsetzung.md` 5.5.

### Lernstand Version 3

`js/lernstand.js` bekommt drei Felder. Für Version 3 gibt es keine Migration: `leererStand()` liefert Version 3, und ein gespeicherter Stand mit anderer Version wird vom Neubau wie „kein Stand“ behandelt. `zieheUm` bleibt bis Q12 nur für das alte Spiel stehen und wird dort mit ihm gelöscht. Alle bisherigen Tests bleiben bis dahin grün.

```js
{
  version: 3,
  profil: {
    name: 'Mia',                   // neu: der Name des Spielers, Pflicht
    figur: 'dino',                 // fest, die alte Wahl wird überschrieben
    alter, eingestuft, gezeigt: {
      schritte: { 'P1.holen': 2 },                 // wie bisher
      bewegungen: { ziehen: true, karten: true }   // neu: welche Bedienung schon vorgemacht wurde
    },
  },
  saetze: { 'P1.klingel.Er': { n: 3, zuletzt: 1 } },   // neu: wie oft ein Schlüssel kam, welcher Satz zuletzt
  sitzungen, stand, tag, welt,                          // unverändert
}
```

Bewegungen sind `tippen`, `ziehen`, `karten`, `daumen`, `weiter`.

### Gäste und Figuren

- Der Spieler ist eines von neun Tieren; die Eltern wählen es beim Anlegen (Abschnitt 17, N101). Bis zum Paket „Tiere“ war es immer der Dino.
- Gäste sind Hase, Bär, Igel und Fuchs. `gaesteFuer(raum, figurId, zufall)` in `js/tageszustand.js` zieht aus dieser Liste. Die Regeln bleiben: ein Gast im Zahlenraum 3, bis zu drei im Zahlenraum 5, nie mehr als vier.
- `js/geschichte.js` nennt heute die alten Figuren. Ersetze die Liste, das Muster der Gäste bleibt.

### Eltern-Blick

Die Seitenleiste zeigt aus dem einen Lernstand: je Fähigkeit den Stand (offen, sicher, gemeistert, wartet), die letzten Antworten, „merkt es selbst“ (`merktSelbst`), und für den laufenden Besuch, welche Schritte `rollen` dem Spieler gegeben hat und warum (`grund`). Dazu der Satz und der Vorschlag für Eltern aus `vorhaben.eltern`. Der Spieler sieht davon nichts.

## 8. Der Tag: nächste Station, Baumhaus, Einladung

Diese Regeln bleiben, wie sie sind. Sie stehen in `js/tag.js`, `js/weltwahl.js`, `js/tageszustand.js` und `js/baumhaus.js` und sind in `docs/umsetzung.md` 5.4, 5.5 und 5.8 beschrieben. Der Neubau gibt ihnen nur ein neues Bild.

| Regel | Wo | Bleibt |
| --- | --- | --- |
| Ein Tag beginnt an der Kreuzung. K1 läuft, wenn es dort etwas zu lernen gibt | `spieleTag`, `beginneTag` | ja |
| Spieler und Eule wählen den Weg abwechselnd, der Spieler zuerst | `tag.amZug`, `naechsterGang` | ja |
| Die Eule wählt nach dem Lernstand und sagt „Nächstes Mal bist du dran.“ | `waehleWeg` | ja |
| Bei jeder dritten eigenen Wahl bietet die Eule zwei Wege an | `tag.eulenwahlen % 3 === 2` | ja |
| Nach jedem Vorhaben wechselt der Platz | `kindWege`, `waehleWeg` | ja |
| Am selben Platz nie zweimal dasselbe Vorhaben hintereinander, und ein Vorhaben kommt anders wieder | `waehleVorhaben`, `welt.zuletzt`, `welt.laeufe` | ja |
| Zwillinge nie am selben Tag | `ausgeschlossen` | ja |
| Die Eule wird nach der eingestellten Zeit müde, frühestens nach dem zweiten Platz, nie mitten im Vorhaben | `istMuede` | ja |
| Zuhause fragt die Eule: bleiben oder noch einmal raus | `spieleTag` | ja |
| Einladung ins Baumhaus nur, wenn der Spieler heimgeht: am ersten Besuch des Tages immer, sonst in einem von drei Fällen | `ladeEin` | ja |
| Die drei Spiele im Baumhaus wechseln und werten nie | `naechstesSpiel`, `SPIELE` | ja |

### Was sich am Bild ändert

- **Kreuzung:** dieselbe Anordnung wie überall. Die Figuren stehen in der Reihe, der Wegweiser steht rechts neben dem letzten Gast, seine vier Schilder sind groß genug zum Antippen (mindestens 60 Pixel) und tragen ein Bild des Ziels, kein Wort.
- **Wegwahl des Spielers:** Die Eule sagt „[Spielername], wohin gehen wir?“. Die Schilder der möglichen Ziele haben den gelben Ring. Noch nicht gebaute Ziele sind grau und ohne Ring.
- **Wegwahl der Eule:** Sie geht zum Wegweiser, schaut auf ein Schild, sagt ihren Wunsch und „Nächstes Mal bist du dran.“ Die Gäste schauen zum Schild.
- **Gang:** Die Figuren laufen nacheinander nach rechts aus dem Bild, die Eule fliegt voraus. Die neue Station erscheint, und sie kommen von links herein. Führt der Weg über den Bach, ist das eine eigene Szene.
- **Müde Eule:** halb geschlossene Lider, sie gähnt mit dem Flügel vor dem Schnabel. Der Satz aus `js/tag.js` bleibt, ohne Laute.
- **Einladung ins Baumhaus:** Die Eule kommt nah an den Spieler heran und sagt leise: „[Spielername], ich habe ein Geheimnis. Spielst du mit mir im Baumhaus?“ Antwort mit den Daumen. Der bisherige Anfang „Psst!“ entfällt.

### Reihenfolge beim Bau

Solange nur die Wiese gebaut ist, führt jeder zweite Weg über die Kreuzung zurück zur Wiese, wie in Paket 1d des alten Plans. Mit dem Teich (Q6) entfällt das von selbst.

## 9. Sprache und Stimmen

### Regeln für jeden Satz

1. **Anrede (N163):** Bittet oder fragt die Eule den Spieler, sagt sie „du“: „Wie viele Teller brauchen wir?“, „Gibst du dem Hasen einen?“. So sprechen Eltern, Erzieher und die Figuren in Kindersendungen. Den Namen sagt sie nur, um Aufmerksamkeit zu holen: zur Begrüßung, wenn eben ein Gast oder die ganze Runde gefragt war, wenn Gäste dabei sind und der Spieler in diesem Besuch zum ersten Mal dran ist, und wenn sie ihre Bitte wiederholt, weil der Spieler etwas anderes getan hat. Eine Bitte an den Spieler trägt im Satz die Marke `{du}` („{du}Wie viele Teller brauchen wir?“) oder wird mit `an: 'spieler'` gesagt. Die Marke, nicht der Name, sagt dem Ablauf, dass jetzt eine Antwort des Kindes kommt: Ab dort misst die Schätzung die Antwortzeit (`merkeBitte`), und die Bühne bekommt `{ anSpieler: true }` mit. Einen Gast ruft die Eule immer beim Namen („Hase, …“), sonst wüsste niemand, wer gemeint ist.
1a. **Einer oder mehrere (N164):** Wer „Schaut“, „Kommt“ oder „Lasst es euch schmecken“ sagt, meint mehrere. Ist das Kind allein mit der Eule, wäre das falsch. Solche Sätze tragen beide Formen: `{Schau|Schaut}, da landet noch eine.` Die erste gilt für einen Zuhörer, die zweite, sobald mindestens drei am Ort sind (Eule, Spieler und ein Gast). Der Ablauf setzt dafür `mehrere`.
1b. **Redeanteil (N165):** Ist ein Gast da, redet die Eule nicht mehr als er. Viele ihrer Sätze kann ein Gast genauso sagen: was alle sehen, was alle zusammen tun („Wir stellen uns hinten an.“), Erklärungen in der Szene, Reaktionen auf eine Wahl. Diese Schlüssel stehen je Station in `GAST_KANN` (`js/skript/redeanteil.js`). Ruft ein Skript `b.sag` mit einem solchen Schlüssel, sagt den Satz die Figur, die in diesem Besuch bisher am wenigsten Wörter gesagt hat: die Eule oder einer der Gäste, die gerade da sind. So reden Eule und Gast etwa gleich viel, und mit mehreren Gästen teilt sich das Gespräch auf alle auf. Bei der Eule bleiben die Bitten und Fragen an das Kind, was sie zählt oder vormacht, was sie über sich sagt und Sätze an oder über den Gast. Die Rechen-Bitten bleiben dadurch in allen Sprachgruppen wörtlich gleich, die Antworten des Spielers und seine Bitten ändern sich nicht. Sagt ein Gast eine Bitte an das Kind (`{du}`), gibt die Bühne wie bei der Eule `{ anSpieler: true }` mit, und die Antwortzeit wird ab dort gemessen. Ein Gast sagt solche Sätze ohne Bildblase (Blasen nur für Rechenantworten). Gemessen wird mit `node werkzeuge/redeanteile.mjs`.
2. **Länge:** höchstens zehn Wörter je Satz, der Name zählt nicht mit. Höchstens zwei Sätze am Stück. Das gilt für die mittlere Sprachgruppe (4 und 5 Jahre). Unter 4 und ab 6 gelten eigene Grenzen, siehe [Sprachgruppen](sprachgruppen.md).
3. **Keine Laute und Ausrufe:** Mmh, Mhm, Hm, Hmm, Psst, Pst, Aha, Oh, Oha, Ah, Tja, Puh, Uff, Ui, Hui, Hoppla, Ups, Juhu, Hurra, Na, Ach, Och, Huch, Wow, Ähm. Die Sprachausgabe buchstabiert sie. Was die Figur fühlt, zeigt ihre Bewegung.
4. **Kein Lob als Urteil:** nie „richtig“, „falsch“, „super“, „toll“, „prima“, „gut gemacht“, „leider“. Erlaubt ist Dank und was man sieht: „Jeder hat einen Teller.“
5. **Keine verneinte Frage** und kein „oder?“ am Ende.
6. **Zahlen** als Wort bis zwölf. Dinge heißen überall gleich (Teller, Becher, Löffel, Keks).
7. **Gäste** sprechen selten, höchstens fünf Wörter, und nur über das, was sie betrifft: „Ich habe keinen Becher.“

Regel 2 bis 5 prüft ein Test über alle `saetze.js` (Erweiterung von `test/sprache-kurz.test.mjs`). Die Liste aus Regel 3 steht als Konstante `VERBOTENE_LAUTE` in `js/sprache.js`.

### Welcher Satz kommt

`waehleSatz(schluessel, stand, zufall)`: Beim ersten Mal der erste Satz der Liste (der einfachste). Danach ein anderer als beim letzten Mal, zufällig aus den übrigen. Das Ergebnis wird in `stand.saetze` gemerkt.

### Eine eigene Stimme je Figur (feste Vorgabe)

Jede Figur hat eine eindeutig eigene Stimme. Sie entsteht nur aus **Tonhöhe** (`pitch`) und **Sprechtempo** (`rate`) der Sprachausgabe, damit es auch auf Geräten mit einer einzigen deutschen Stimme klappt. Alle Figuren benutzen dieselbe deutsche Stimme des Geräts (`lang: 'de-DE'`).

| Figur | `pitch` | `rate` | Wirkung |
| --- | --- | --- | --- |
| Eule | 1,0 | 0,85 | ruhig und klar, die Stimme, die man am meisten hört |
| Bär | 0,5 | 0,7 | sehr tief und langsam |
| Fuchs | 0,75 | 1,05 | etwas tief und zügig |
| Dino | 1,25 | 1,0 | etwas heller als die Eule |
| Igel | 1,5 | 0,8 | hell und bedächtig |
| Hase | 1,8 | 1,15 | sehr hoch und flink |

Seit dem Paket „Tiere“ sind es zehn Stimmen. Die ganze Tabelle und die neuen Regeln stehen in den [Tierprofilen](tierprofile.md), Abschnitt 4: Je zwei Figuren unterscheiden sich in Tonhöhe **oder** Tempo, jedes Tier klar von der Eule, der Gast klar vom Spieler.

Regeln dazu:

- Die Werte stehen als eine Tabelle `STIMMEN` in `js/stimmen.js`, sonst nirgends. `sag(figur, text)` setzt bei jeder Äußerung `utterance.pitch` und `utterance.rate` aus dieser Tabelle. Ein Aufruf ohne Figur ist ein Fehler.
- Ein Test prüft: Jede Figur aus der Figurenliste hat einen Eintrag, und je zwei Figuren liegen in der Tonhöhe mindestens 0,25 auseinander. Kommt später eine Figur dazu, muss sie diese Regel erfüllen.
- Die Stimme wird einmal je Sitzung gewählt (erste lokale deutsche Stimme, sonst die erste deutsche) und für alle Figuren benutzt. Stimmen verschiedener Hersteller werden nicht gemischt. Ausnahme (N158): Steht im Profil Junge oder Mädchen, spricht die Figur des Spielers mit einer männlichen oder weiblichen deutschen Stimme des Geräts, wenn es eine gibt (am Namen erkannt), sonst mit derselben Stimme und der Tonhöhe 0,5 (Junge) oder 1,65 (Mädchen). Gäste halten dann zu dieser Tonhöhe Abstand.
- Manche Geräte beachten die Tonhöhe nicht. Darum unterscheiden sich die Figuren auch im Tempo, und wer spricht, ist immer zu sehen: Der Schnabel oder das Maul bewegt sich, und die Figur hüpft beim ersten Wort leicht.
- `?stumm` schaltet die Sprachausgabe ab. Dann erscheint der Satz als Sprechblase über der Figur. Für die Tests schreibt die Attrappe mit, welche Figur mit welchen Werten gesprochen hat.
- Im Schaukasten (Paket Q1) gibt es je Figur einen Knopf, der einen Probesatz mit ihrer Stimme spricht, damit man die Stimmen nebeneinander anhören kann.

## 10. Pakete

Jedes Paket ist genau ein Pull Request. Die Reihenfolge ist fest. Ein Paket beginnt erst, wenn das vorige gemergt ist. Bis Q12 bleibt das bisherige Spiel unter der normalen Adresse spielbar, der Neubau läuft unter `?quer`.

Für jedes Paket mit einem Vorhaben gilt dieselbe Reihenfolge der Arbeit:

1. Das Skript als Tabelle in `docs/skripte/<ID>.md` schreiben, in der Form des Leitfadens: Kopf (Anlass, Anfangszustand, Endzustand), Zeilen mit den sechs Spalten, an jeder Stelle die Zweige a bis e.
2. Die Prüfliste des Leitfadens (zwölf Punkte) an dieser Tabelle abhaken und das Ergebnis in die Beschreibung des PR schreiben.
3. Erst dann `js/stationen/<platz>/<ID>.js` und `saetze.js` bauen, Zeile für Zeile nach der Tabelle.
4. Tests ohne Bild mit der Attrappe, dann Bildschirmfotos mit Playwright.

### Q0 Vorbereitung (keine sichtbare Änderung)

- Diesen Plan als `docs/neubau.md` ablegen, dazu Spielweltmodell, Leitfaden und Heuristik als `docs/spielweltmodell.md`, `docs/leitfaden-skripte.md`, `docs/heuristik.md`. In `docs/umsetzung.md` oben vermerken, welche Abschnitte weiter gelten (5.4, 5.5, 5.7, 5.8) und dass sonst `docs/neubau.md` gilt.
- Lernstand Version 3 unter eigenem Schlüssel, ohne Migration alter Stände (Abschnitt 7).
- Figurenliste auf Dino, Hase, Bär, Igel, Fuchs umstellen (`js/tageszustand.js`, `js/geschichte.js`).
- `js/sprache.js` mit `VERBOTENE_LAUTE`, `js/stimmen.js` mit `STIMMEN`, beide mit Tests. Die bestehenden Sätze des alten Spiels von verbotenen Lauten befreien.
- **Fertig, wenn:** `npm run pruefe`, `npm test` und `npm run simuliere:welt` grün sind, der Neubau mit einem leeren Lernstand der Version 3 beginnt, auch wenn ein alter Stand gespeichert ist, und das alte Spiel unverändert läuft.

### Q1 Bühne quer

- `js/quer/*`: Bühne mit den Ebenen und Maßen aus Abschnitt 3, Figuren Eule, Dino, Hase, Bär, Igel, Fuchs, Kulisse der Wiese, Tabletts, Papierknöpfe, Vollbild, Drehen im Hochformat.
- Knöpfe für passt, passt nicht und weiter in der Form des aktuellen Spiels (Abschnitt 3).
- Alle Methoden der Bühnen-Schnittstelle aus Abschnitt 4, dazu die Attrappe für Tests.
- Start: Eltern tippen den Namen des Spielers ein, wählen Alter und Spielzeit. Ohne Namen kein Start.
- Sprachausgabe mit eigener Stimme je Figur (Abschnitt 9).
- Schaukasten unter `?quer=buehne`: jede Figur, jede Geste, jedes Ding, jeder Knopf, je Figur ein Probesatz.
- **Fertig, wenn:** der Schaukasten bei 800×360, 1280×720, 1024×768 und im gedrehten Hochformat 360×640 ohne Überlappung und ohne Rollen aussieht (Bildschirmfotos im PR) und jede Figur hörbar anders klingt.

### Q2 Skript-Ablauf ohne Bild

- `js/skript/*`: `spieleVorhaben` nach Abschnitt 6, `besetzung`, `waehleSatz`, Prüfer für Skripte (Regeln 1 bis 6 aus Abschnitt 5, nie zwei Stellen hintereinander).
- Ein Probeskript mit drei Zeilen und einer Stelle nur für Tests.
- **Fertig, wenn:** Tests für alle fünf Zweige, alle fünf Werte der Besetzung, die Wertung und die Rückgabeform grün sind und kein Test ein Bild braucht.

### Q3 Wiese: Picknick ohne Mathe (neu nach dem Picknick-Verlauf)

Grundlage ist Abschnitt 13 und das Dokument „Picknick: Verlauf des Besuchs“. Zuerst als `docs/picknick-verlauf.md` ablegen.

- Zwei Ansichten der Wiese, weit und nah, mit der Fahrt dazwischen (Abschnitt 13.2).
- Neue Dinge: rechteckiger Teller mit zehn Plätzen, Tablett mit zwanzig Plätzen, Rucksack, Decke gerollt und ausgebreitet, Korb, Dose, Saftflasche, Becher, Papiertuch glatt und zerknüllt, Mülleimer, Keks, Weintraube.
- Die Teile 1, 2, 3, 7, 8 und 9 mit allen Fassungen aus dem Verlauf, dazu die Handgriffe des Spielers.
- Die Figur des Spielers spricht ihre Gesprächssätze mit der Stimme des Dinos.
- Zwischen Teil 3 und Teil 7 verteilt in diesem Paket die Eule selbst reihum, ohne Fragen.
- Spielbar unter `?quer=picknick`.
- **Fertig, wenn:** der Besuch ohne Berührung von der leeren Wiese bis zur leeren Wiese durchläuft, mit und ohne Gast, mit Keksen und mit Weintrauben; zwei Besuche hintereinander nie dieselbe Fassung eines Teils zeigen; und in der nahen Ansicht bei 800×360 jeder Platz auf Teller und Tablett mindestens 44 Pixel misst, bei 1280×720 mindestens 70 (Bildschirmfotos im PR).

### Q4 Wiese: Teilen und Mathegespräch

- Inhalt: In `inhalt/welt.js` ersetzt das eine Vorhaben `PK` die bisherigen P1, P2a bis P2d und P4 (Abschnitt 13.3). `npm run simuliere:welt` bleibt grün.
- Teil 4 (erste Frage), Teil 5 (der Spieler verteilt frei), Teil 6 mit den Gesprächen 6a bis 6f und allen Fassungen.
- Fragen an den Spieler und Fragen an die Gruppe, der Gast antwortet nach sechs Sekunden und irrt in einem von drei Fällen (Abschnitt 13.4).
- `waehleGespraeche` wählt nach Lage und Lernstand (Abschnitt 13.4). „Nur kleine Mengen“ nach der ersten Frage.
- Das Spiel merkt sich die letzte Verteilung (Abschnitt 13.5).
- **Fertig, wenn:** Tests ohne Bild jede der vier Lagen nach dem Verteilen abdecken; der Spieler in jedem Besuch zwei- bis dreimal gefragt wird, das erste Mal mit Namen, wenn ein Gast dabei ist (N163); nie zwei Fragen an ihn direkt aufeinander folgen; nach jeder Antwort, passend oder nicht, die Zahlen auf Tellern und Tablett zusammen die Anfangsmenge ergeben; und der Satz mit „Gestern“ nur fällt, wenn er stimmt.

### Q5 Kreuzung, K1, ganzer Tag

- Kreuzung mit Wegweiser, K1, Wegwahl von Spieler und Eule, Gang, müde Eule, Heimweg (Abschnitt 8). `js/tag.js` treibt den Neubau unter `?quer`.
- Kommt der Gast vom Picknick mit weiter, geht er mit zur Kreuzung. Geht er heim, sind Eule und Spieler allein.
- **Fertig, wenn:** ein ganzer Tag unter `?quer` vom Start bis „Bis morgen“ spielbar ist und nach dem Neuladen an der richtigen Stelle weitergeht.
- **Gebaut:** siehe Abschnitt 14 und die Entscheidungen N80 bis N87.
- **Halt:** Nach diesem Paket probiert die Person das Spiel mit einem Kind aus. Erst nach ihrer Rückmeldung geht es weiter.

### Q6 bis Q11 Die übrigen Stationen

| Paket | Station | Vorhaben | Neu an der Bühne |
| --- | --- | --- | --- |
| Q6 | Teich | T1, T2 | Kulisse Teich, Rahmen Teich. Gebaut, siehe Abschnitt 15 |
| Q7 | Bach | W1 | Kulisse Bach, Szene „über den Bach“ |
| Q8 | Spielplatz | S1, S2 | Kulisse Spielplatz, Rahmen Spielplatz |
| Q9 | Spielplatz und Wiese | S3, S4 | nichts Neues |
| Q10 | Zuhause | H1, H2, H3, U1 | Kulisse Zuhause, Rahmen Zuhause |
| Q11 | Baumhaus | B1, B2 und die drei Spiele Kugeln, Memory, Perlen | Kulisse Baumhaus, Einladung |

Für jedes gilt: **Fertig, wenn** jedes Vorhaben unter `?quer=<ID>` ohne Berührung durchläuft, jeder Schritt aus `inhalt/welt.js` als Stelle vorkommt, die Skript-Tabellen im PR liegen und die Station im ganzen Tag erreichbar ist.

### Q12 Umschalten und Aufräumen

**Stand: erledigt.** Was genau gelöscht wurde und was bleibt, steht in N135 bis N138.

- Der Neubau wird die normale Adresse. Gelöscht werden `js/buehne.js`, `js/ablauf.js`, `js/vorhaben/*`, `js/bausteine/*`, `js/orte/*`, die Figurenwahl in `js/start.js` und alle Tests, die nur diesen Code prüfen. `sw.js` und die Dateiliste werden angepasst.
- **Fertig, wenn:** kein Verweis auf gelöschte Dateien bleibt, das Spiel ohne Netz startet und alle Prüfungen grün sind.

## 11. Arbeitsregeln und Prüfliste je PR

### Arbeitsregeln

1. Ein Paket, ein PR. Nichts aus einem späteren Paket vorziehen.
2. Wo dieser Plan etwas nicht festlegt, gilt die Rangfolge aus Abschnitt 1. Bleibt es offen, wähle die einfachste Lösung und schreibe sie als neue Zeile in die Tabelle „Entscheidungen“ von `docs/neubau.md`. Frage die Person nur, wenn die Wahl ändert, was das Kind erlebt.
3. Der Rechenkern (`js/lernstand.js`, `js/auswahl.js`, `js/weltwahl.js`, `js/tageszustand.js`) wird nur dort geändert, wo dieser Plan es sagt.
4. Keine Datei über 600 Zeilen. Kein fertiger Satz außerhalb von `saetze.js`. Kein Wert für Stimme, Farbe oder Maß an zwei Stellen.
5. Kein Test wird übersprungen, abgeschaltet oder gelöscht, um grün zu werden. Tests für gelöschten Code fallen erst in Q12 weg.
6. Das alte Spiel bleibt bis Q12 spielbar.
7. Neue Dateien kommen in die Dateiliste von `sw.js`.

### Prüfliste für jeden PR

- [ ] `npm run pruefe`, `npm test` und `npm run simuliere:welt` sind grün.
- [ ] Jedes neue Skript besteht den Skript-Prüfer: eine Figur je Zeile, keine leere Reaktion, erst sehen und dann sagen, nie zwei Stellen hintereinander.
- [ ] Jedes neue Vorhaben läuft ohne Berührung ganz durch, und `ende(lage)` ist zufrieden.
- [ ] Jede Stelle wurde mit der Attrappe in den Zweigen a bis e gespielt, und die Lage ist danach stimmig.
- [ ] Die zwölf Punkte des Leitfadens sind an der Skript-Tabelle abgehakt.
- [ ] Kein Satz über zehn Wörter, kein verbotener Laut, kein Lob als Urteil.
- [ ] Jede sprechende Figur hat ihre Stimme aus `STIMMEN`.
- [ ] Bildschirmfotos bei 800×360, 1280×720, 1024×768 und 360×640 gedreht liegen im PR: nichts überlappt, nichts ist abgeschnitten, jedes Tippziel ist mindestens 60 Pixel groß.
- [ ] Die Knöpfe passt, passt nicht und weiter sehen aus wie im aktuellen Spiel, und nie sind Daumen und Weiter zugleich zu sehen.
- [ ] Nach dem Neuladen mitten im Besuch geht der Tag an der richtigen Station weiter.

## 12. Entscheidungen und offene Punkte

### Entscheidungen

Mit ★ markierte Zeilen sind Lesarten, die ich gewählt habe und die die Person ändern kann. Der Bau wartet nicht darauf.

| Nr. | Entscheidung | Grund |
| --- | --- | --- |
| N1 | Der Rechenkern bleibt, neu sind Bühne, Ablauf und Skripte | Er ist getestet und mit simulierten Kindern geprüft |
| N2 | Nur Querformat. Im Hochformat dreht sich das Bild um 90 Grad | Vorgabe: Eulenwiese quer |
| N3 ★ | Der Spieler ist immer der Dino. Die Figurenwahl entfällt. Gäste sind Hase, Bär, Igel, Fuchs | So ist die freigegebene Eulenwiese gebaut **Ersetzt durch N101.** |
| N4 | Der Name des Spielers ist Pflicht und wird beim Start von den Eltern eingetippt | Die Eule spricht den Spieler mit Namen an |
| N5 | Es gibt nur einen Lernstand: den des Repos, Version 3. Er beginnt leer. Weder der Stand der Eulenwiese noch ein alter Stand des bisherigen Spiels wird importiert | Abschnitt 7 |
| N6 | Wer an einer Stelle dran ist, entscheidet `rollen` und darauf `besetzung` | Abschnitt 6 |
| N7 | Ein bis drei gewertete Stellen je Vorhaben, höchstens eine je Lage, nie zwei hintereinander | Leitfaden und `rollen` |
| N8 ★ | Die Knöpfe passt, passt nicht und weiter kommen aus dem Spiel im Repo: runde Knöpfe, grüner Daumen hoch, grauer Daumen runter, blauer Pfeil. Der rote Daumen und der Textknopf „Fertig“ der Eulenwiese entfallen | Lesart von „vom aktuellen Spiel übernehmen“ |
| N9 | Es gibt keine Frage „Machst du mit?“. Wer nichts tut, schaut zu | Grundverlauf des Spielweltmodells |
| N10 ★ | Jeder Besuch spielt den ganzen Rahmen der Station. Das gewählte Vorhaben ist ausführlich, alles andere macht die Eule kurz | So fühlt sich jeder Besuch wie in der Eulenwiese an |
| N11 | Schriften liegen im Repo, nichts wird aus dem Netz geladen | Das Spiel läuft ohne Netz |
| N12 | Jede Figur hat eine eigene Stimme aus Tonhöhe und Tempo, mit festen Werten | Vorgabe der Person, Abschnitt 9 |
| N13 | Keine Laute und Ausrufe in gesprochenen Sätzen | Vorgabe der Person, Abschnitt 9 |
| N14 | Bis Q12 stehen die Figuren des Neubaus neben den alten: `GAESTE_NEUBAU` in `js/geschichte.js`, `FIGUREN_NEUBAU` in `js/tageszustand.js`. `neuerTag` zieht die Gäste aus der neuen Liste, wenn der Stand Version 3 hat. Die alten Listen fallen in Q12 weg | Das alte Spiel muss bis Q12 unverändert laufen und kennt Igel und Fuchs nicht (Paket Q0) |
| N15 | Der Neubau speichert mit `ladeNeubau` und `speichereNeubau` aus `js/speicher.js` unter `eulentour-v3`, in derselben Form wie bisher (Liste der Profile, Einstellungen). `leererStand(name)` verlangt den Namen | Abschnitt 7, einfachste Lösung (Paket Q0) |
| N16 | Mit vier Gästen und sechs Gründen wiederholt sich das Paar aus Gast und Grund nach zwölf Besuchen statt nach dreißig | Folge von N3, das Muster der Gäste bleibt (Paket Q0) |
| N17 | Die Sätze des alten Spiels mit „Oh“, „Mmh“, „Psst“, „Hm“ und „Huch“ sind umgeschrieben, sonst bleibt das alte Spiel gleich | Abschnitt 9, Regel 3 (Paket Q0) |
| N18 | Bis Q12 lädt `index.html` nur `js/weiche.js`: Mit `?quer` startet `js/quer/rahmen.js` und baut seine eigene Seite, sonst läuft `js/start.js` wie bisher | Eine Adresse, zwei Spiele, kein alter Code geändert (Paket Q1) |
| N19 | Orte heißen in Skripten als Wort: `sitz:hase`, `platz:hase`, `platz:hase:becher`, `bei:hase`, `vorrat:teller`, `dose`, `mitte`, `uebrig`, `aus`, oder der Name einer Figur. Die Bühne rechnet daraus die Stelle | So steht in einem Skript kein Maß (Paket Q1) |
| N20 | `stelleVorrat` zeigt den Vorrat: Teller, Becher und Löffel stehen sichtbar auf ihrem Tablett, und `nimm(wer, 'teller')` nimmt das nächste davon | Leitfaden R1: Nichts erscheint aus dem Nichts (Paket Q1) |
| N21 | Die Bildblase eines Gasts steht neben seinem Kopf und so hoch, dass sie dem Nachbarn nicht das Gesicht verdeckt. Ohne Ton steht sein Satz zum Lesen in der Blase oben links | In der Eulenwiese quer lag sie auf dem Nachbarn (Paket Q1) |
| N22 | `ziehe` liefert `{ ding, ziel, ort }`. Tippen zählt wie Ziehen: bei einem einzigen Ding genügt ein Tipp aufs Ziel, bei einem einzigen Ziel ein Tipp aufs Ding, sonst erst das Ding, dann das Ziel | Abschnitt 3, Bedienung (Paket Q1) |
| N23 | Ein Kind je Gerät. Ein neues Kind ersetzt das bisherige | Einfachste Lösung, bis die Person mehrere Kinder wünscht (Paket Q1) |
| N24 | Nach dem Start steht in Q1 nur das Ruhebild der Wiese. Der Tag beginnt dort ab Q5 | Ablauf und Skripte kommen mit Q2 bis Q5 (Paket Q1) |
| N25 | Ein Skript und ein Rahmen tragen ihre Sätze als Feld `saetze` mit. Skripte rufen `b.sag(schluessel, werte)` und `b.gastSagt(wer, schluessel, bild, werte)` mit einem Schlüssel auf; der Ablauf wählt den Satz, füllt die Platzhalter und setzt mit `an: 'spieler'` oder `an: '<gast>'` die Anrede vorn an. Eine Zeile gibt ihre Platzhalter mit `mit: (lage) => ({ gast })` | Regel 4 in Abschnitt 5: kein fertiger Satz im Skript (Paket Q2) |
| N26 | Hinter der Anrede wird das erste Wort klein („Mia, wie viele …“), außer es ist der Name einer Figur oder eines Dings | Deutsche Rechtschreibung, ohne dass jeder Satz doppelt in `saetze.js` steht (Paket Q2) |
| N27 | Ein Rahmen ist `{ platz, saetze, anfang(lage), aufbau(b, lage), teile: [{ id, zeilen }], ende(lage) }`. Ersetzt ein Vorhaben einen Teil, spielt der Ablauf dessen Lagen mit dem Namen des Teils (`tisch`) oder mit dem Teil als Vorsilbe (`tisch.holen`, `tisch.becher`), in der Reihenfolge des Skripts | Die Grenze „eine Stelle je Lage“ und bis zu drei Schritte des Spielers je Vorhaben gehen nur zusammen, wenn ein Teil mehrere Lagen haben kann (Paket Q2) |
| N28 | Eine Zeile kann `wenn: (lage) => …` tragen und entfällt dann, wenn die Bedingung nicht gilt. `wer` darf eine Funktion der Lage sein, weil die Gäste je Tag wechseln | Klingel und wechselnde Gäste (Paket Q2) |
| N29 | Eine Stelle kann zusätzlich tragen: `gast(b, lage, f, gast, wahl)` (zeigt die Antwort des Gasts, Pflicht bei `kannGast`), `vormachen(b, lage, f)` (ohne sie wird nicht vorgemacht), `zug` (ein Zug bei `ziehenBisWeiter`) und `mitFolge(lage, f, wahl)`. Folgefragen stehen im Skript unter `folgen: { '<Schritt-ID>': Stelle }` | Abschnitt 6 nennt das Verhalten, Abschnitt 5 hatte dafür noch kein Feld (Paket Q2) |
| N30 | `frage(ctx, lage)` liefert `{ antwortart, richtig oder passt(wahl, lage), karten, ziele, dinge, falsch, mit }`. `ctx` nennt `perspektive`, `raum`, `wer`, `behauptet`, `gast`, `fehlerDerEule`, `vormachen`, `nachfrage`, `ausfuehrlich` und `zufall` | Das Skript kennt weder Lernstand noch Auswahl (Paket Q2) |
| N31 | Bei zwei Möglichkeiten (Daumen, zwei Karten) gibt es keine Nachfrage: Nach Zweig b zählt die Eule sofort laut nach (Zweig c), Art `'h'`. Genauso nach der unpassenden Antwort eines Gasts | Die Nachfrage wäre nur das Gegenteil der ersten Antwort, wie bisher in `js/ablauf.js` (Paket Q2) |
| N32 | Bleibt der Spieler bei der Nachfrage still, macht die Eule es selbst (Zweig d), und die erste Antwort zählt mit Art `'h'`. Tut er an einer Stelle fünfmal etwas anderes, macht die Eule es ebenfalls selbst | „Die erste Antwort zählt immer“, und keine Stelle bleibt endlos offen (Paket Q2) |
| N33 | Die Zählung „drei Stellen ohne Antwort“ steht in `tag.ohneAntwort` und läuft über die Besuche eines Tages. Jede Antwort setzt sie auf null | Ein Besuch hat höchstens drei Stellen des Spielers (Paket Q2) |
| N34 | Eine freie Handlung (`frei: true`) gehört immer dem Spieler, solange er nicht zuschaut, und zählt nicht zur Grenze „eine Stelle je Lage“ | Sie wird nie gewertet (Paket Q2) |
| N35 | Die Bühne meldet einen Abbruch über `buehne.raus` (`'weg'` oder `'pause'`). Der Ablauf hört vor dem nächsten Aufruf auf, merkt das Gewertete und liefert dieses Ende | `spieleVorhaben` hat laut Abschnitt 6 kein eigenes Argument dafür (Paket Q2) |
| N36 | Ein Regelbruch im Skript wirft beim Laufen (`streng`, die Vorgabe). Mit `streng: false` wird er nur gemeldet, und der Besuch läuft weiter | Tests sollen jeden Bruch finden, ein Kind soll nie vor einem stehengebliebenen Spiel sitzen (Paket Q2) |
| N37 | `ziehenBisWeiter` ruft `ziehe(dinge, ziele, { weiter: true })` auf und erwartet `{ weiter: true }` als Ende. Die Bühne lernt den Weiter-Knopf beim Ziehen mit Q4, wo die Kekse ihn zum ersten Mal brauchen | Q2 hat kein Bild (Paket Q2) |
| N38 ★ (ersetzt durch N163) | Auch bei der Nachfrage und bei der wiederholten Bitte nennt die Eule den Namen des Spielers. Der Plan ließ ihn dort zuerst weg | Vorgabe der Person: Die Eule sagt immer den Namen, wenn der Spieler antworten oder handeln soll. Seit auch Gäste gefragt werden, wäre eine Frage ohne Namen missverständlich (Paket Q2) |
| N39 | Die Schritte von P1 laufen in fester Folge: Teller holen, Teller zählen, Becher, Klingel, Löffel. Die `reihenfolgen` des Vorhabens gelten im Neubau nicht | Im echten Ablauf deckt man erst die Teller, dann den Rest. Eine andere Folge hätte jede Zeile doppelt gebraucht (Paket Q3) |
| N40 | Kurzformen der Wiese: Ist P1 nicht gewählt, ist der Tisch schon gedeckt. Im Teil Kekse bekommt jeder einen Keks, alle essen. Beim Aufräumen bleibt das Geschirr stehen („Das räume ich später weg“) | Die Teile kommen mit Q4. Bis dahin muss der Besuch von der Ankunft bis zum Abschied stimmig sein (Paket Q3) |
| N41 | Die Gäste kommen immer einzeln an und werden einzeln begrüßt. Der späte Gast (Klingel) kommt nur, wenn mindestens zwei Gäste eingeladen sind | Sonst säße beim Decken kein Gast am Tisch (Paket Q3) |
| N42 | „Links“ beim Löffel heißt links auf dem Bildschirm, bei jedem Teller gleich | Das Kind sieht alle Plätze von vorn. Links aus Sicht der Figur wäre für es rechts (Paket Q3) |
| N43 | Auf jedem Tablett liegen 8 Stück, in der Dose 12 Kekse | Genug für jeden Zweig, in dem die Eule zu viele nimmt (Paket Q3) |
| N44 | Die Bühne hat eine Methode mehr: `iss(wer)` (26 statt 25). `lege` und `nimm` kennen `sofort` (ohne Bewegung, für einen schon gedeckten Tisch), `ziehe` kennt `weiter` (Weiter-Knopf beim Ziehen), und es gibt den Ort `platz:x:rechts` | Ohne sie ließ sich P1 nicht spielen. N37 ist damit erledigt: Der Weiter-Knopf beim Ziehen ist schon in Q3 gebaut (Paket Q3) |
| N45 | Eine Stelle kann mehr: `f.bitte` wählt einen anderen Satz für die Bitte, `f.fertig`/`zug` erlauben mehrere Züge bis Weiter, `nochmal(lage, f, wahl) === false` lässt die Nachfrage aus. Bei nur zwei Zielen gibt es keine Nachfrage, die Eule zeigt gleich | Nach „zu viele gegeben“ stimmt der Tisch schon, und bei zwei Zielen wäre die Nachfrage keine Frage mehr (Paket Q3) |
| N46 | Vorgemacht wird in P1 nur bei Teller holen und Becher: Die Eule deckt für den Spieler und sich, dann fragt sie nach dem Rest | Bei Zählen, Klingel und Löffel gibt es nichts, das sich zur Hälfte vormachen lässt (Paket Q3) |
| N47 | Zum Ausprobieren: `?quer=P1&stelle=P1.becher&frage=Z8·Pr` gibt dem Spieler genau diese Stelle, `?gaeste=2` lädt so viele Gäste ein | Sonst ließe sich eine einzelne Stelle nur durch Zufall treffen (Paket Q3) |
| N48 | Die vier Keks-Vorhaben teilen sich `js/stationen/picknick/kekse.js`: was die Eule mit Keksen tut, fünf Formen einer Frage (Karten, Daumen, Geben, Tippen, Zählen) und die Zweige a bis e für alle. Ein Skript beschreibt je Frage nur noch, was vorher geschieht (`vor`) und wie sie sich auflöst (`zeig`) | 51 Fragen in 17 Schritten wären einzeln nicht zu pflegen. Die Tabellen stehen in `docs/skripte/P2.md` (Paket Q4) |
| N49 | In P2a und P2b werden die Kekse am Ende jeder Lage gegessen. In P2c und P2d bleiben sie liegen. P2b, P2c und P2d enden mit der Runde aus dem Rahmen: Jeder bekommt einen Keks, alle essen auf | So beginnt jede Lage mit einem klaren Bild, und am Ende liegt bei niemandem ein Keks (Paket Q4) |
| N50 | Die Einstufung läuft in P2a über die Schritte `P2a.hunger` (drei, fünf, acht Kekse) und `P2a.mehr` (Z8). Sie wird nicht gewertet. Stille zählt nicht als Antwort: Wer nicht antwortet, bleibt uneingestuft | Bauplan Q4: als Bitten der Eule, nicht als Test. Aus Schweigen lässt sich kein Können ablesen (Paket Q4) |
| N51 | Vorhersagen (Vo) heißt bei den Keksen: Die Frage kommt, bevor die Eule handelt. Sie hält die Kekse schon oder nennt die Zahlen. Verdeckt wird nur, wo die Sache es verlangt (Serviette in P2b Weiterzählen und in P2c) | Das Kind sieht dann, wie die Antwort wahr wird (Paket Q4) |
| N52 | „Die Kekse sind verrutscht“ (Z7) heißt im Neubau: Die Eule trägt sie auf ihren eigenen Teller. „Welche zwei Teller sind zusammen so viele“ (Z14 Er) heißt: Wie viele sind es auf beiden Tellern zusammen | Mit den Mitteln der Bühne zeigbar, und die Sache bleibt dieselbe: Die Anzahl ändert sich beim Umlegen nicht (Paket Q4) |
| N53 | Bei „Wer hat mehr“ gibt es keine dritte Antwort „gleich viele“: Die Mengen sind immer verschieden, der Spieler tippt auf einen Teller | Eine Antwort, die man nicht antippen kann, bräuchte einen eigenen Knopf (Paket Q4) |
| N54 | Die Bühne hat drei Methoden mehr (29): `decke(ort, zu, { frei })` für die Serviette, `husche()` für die Maus Krümel, `zeigeBild(wer, bild, ms)` für das Würfelbild. Dazu die Orte `extra:0` und `extra:1` (Teller, die niemandem gehören), `iss(wer, n)` für einen Teil der Kekse, zehn Kekse je Teller, und ein Keks, der in die Dose zurückgelegt wird, verschwindet darin | Ohne sie ließen sich P2b bis P2d nicht spielen (Paket Q4) |
| N55 | Bevor die Eule jemanden an einer Keks-Stelle fragt, fliegt sie auf ihren Platz zurück | Sonst steht sie vor dem Teller, um den es geht (Paket Q4) |
| N56 | An einer Keks-Stelle behauptet beim Prüfen immer die Eule selbst, nie ein Gast. Ein Gast wird nur mit Karten gefragt | Die Behauptungen hängen an dem, was die Eule gerade getan hat (Paket Q4) |
| N57 | In der Dose sind 90 Kekse | Sie soll in keinem Besuch leer werden, auch wenn das Kind jeden Teller vollzieht (Paket Q4) |
| N58 | Das neue Picknick läuft in Q3 neben den alten Vorhaben: `?quer=picknick` spielt den Verlauf, `?quer=P1` und `?quer=P2a` bis `P2d` gibt es noch, bis in Q4 das Vorhaben PK sie im Inhalt ersetzt | Q4 nimmt die alten Skripte, ihren Rahmen und ihre Sätze heraus, wenn PK im Inhalt steht (Paket Q3 neu) |
| N59 | Technisch ist das Picknick ein Rahmen mit acht Teilen in fester Folge (ankommen, decke, auspacken, tablett, teilen, essen, aufraeumen, weiter). Jede Fassung ist eine Reihe von Zeilen mit `wenn`. Q4 ersetzt den Teil `teilen` durch Teil 4 bis 6 | So gelten Ablauf, Prüfer und die Regeln für Zeilen unverändert (Paket Q3 neu) |
| N60 | Ein Platz ist in der Szene 60 Einheiten groß. Die Dinge liegen immer gleich, nur der Ausschnitt hängt vom Bildschirm ab: nah 18,1 Plätze breit und 7,55 hoch (Band oben 1, vier Reihen und ein Zwischenraum 4,25, Band unten 0,95, Leiste 1,35), weit das 1,35-Fache. Das ergibt 44,2 Pixel bei 800×360, 70,7 bei 1280×720 und 56,6 bei 1024×768 | Abschnitt 13.2. Die Figuren sind 1,3 Plätze breit; mehr geht bei 800×360 nicht, wenn ein Platz 44 Pixel haben soll (Paket Q3 neu) |
| N61 | Die Sachen der Eule (Rucksack, Becher, Tuch, Korb, Dose) liegen im Band über ihrem Teller, die des Gasts im Band unter seinem, die des Spielers über und unter seinem Teller | So liegt nichts auf Tellern oder Tablett (Paket Q3 neu) |
| N62 | ~~Die leere Sprechblase steht über dem Kopf der Figur, die spricht.~~ Ersetzt durch N157. Der Satz steht nur mit `?stumm` zum Lesen da, beim Picknick klein in der Leiste unten | Über dem Kopf verdeckt sie weder Teller noch Tablett (Paket Q3 neu) |
| N63 | Neue Methoden der Bühne: `ansicht`, `hole` (ein Ding kommt aus einem Behälter), `packe` (es verschwindet in einem Behälter, im Mülleimer oder im Mund), `wandle` (es sieht anders aus: Rolle wird Decke, Tuch wird Knäuel, Becher wird voll). Eine Kulisse kann eigene Orte nennen (`teller:hase:3`, `tablett:7`, `muell`) | Rucksack, Korb, Dose und Mülleimer brauchen keinen sichtbaren Vorrat (Paket Q3 neu) |
| N64 | Ein Handgriff ist eine Zeile mit `handgriff: true`. Darin darf das Skript `tippe` und `ziehe` rufen, gewertet wird nichts. Das Kind hat fünf Sekunden; tippt es daneben, wartet das Spiel noch einmal | Verlauf Teil 2, 7 und 8. Eine Stelle wäre falsch, weil nichts gefragt wird (Paket Q3 neu) |
| N65 | Ohne Gast sagt die Eule oder die Figur des Spielers dessen Zeile, oder sie entfällt, so wie es je Fassung im Skript steht. Fassung D von „Weitergehen“ (der Gast geht heim) gibt es nur mit Gast | Verlauf Teil 1: „Ohne Gast fällt seine Zeile weg, oder die Eule sagt sie“ (Paket Q3 neu) |
| N66 | In Q3 verteilt die Eule reihum, bis es nicht mehr für alle reicht. Darum kommen von „Einigen“ nur die Fassungen A und D vor. B steht bereit, C („Gestern hattest du weniger“) braucht das Gedächtnis aus Q4 | Bauplan Q3: „verteilt in diesem Paket die Eule selbst reihum, ohne Fragen“ (Paket Q3 neu) |
| N67 | Wer die Tücher wegbringt: In Fassung A zieht das Kind, sonst trägt der Gast sie hin (ohne Gast die Figur des Spielers). In B zieht das Kind, sonst trägt seine Figur. In C trägt seine Figur von sich aus. „Danke“ sagt die Eule in A nur, wenn das Kind gezogen hat | Verlauf Teil 8 (Paket Q3 neu) |
| N68 | Die nahe Ansicht hat zwei Formen, und der Bildschirm bekommt die, in der ein Platz größer wird. Breit (Telefon quer): wie in N60. Hoch (Tablet, Rechner): links die Teller von Eule und Gast, daneben das Tablett, der Teller des Spielers liegt unter dem Tablett; 13,05 Plätze breit und 8,85 hoch. Das ergibt 81 Pixel bei 1280×720 (vorher 71) und 78 bei 1024×768 (vorher 57). Die Form wird beim Aufbau der Station gewählt | Rückmeldung der Person am 2. Dezember: Nach dem Hinsetzen war das Bild noch zu klein. Auf höheren Bildschirmen begrenzten die 15 Spalten nebeneinander die Größe (nach Paket Q3 neu) |
| N69 | Im Inhalt stehen das neue Vorhaben `PK` (`neu: true`) und die alten P1, P2a bis P2d und P4 (`alt: true`) nebeneinander. `npm run simuliere:welt` rechnet weiter mit den alten, `?quer=picknick` spielt PK | PK allein deckt den Katalog nicht: 26 Fragen gab es nur im alten Picknick, und ohne sie werden 26 von 63 Lernschritten in der Simulation nie gemeistert. Wer sie übernimmt, steht unter den offenen Punkten. Darum bleiben auch die alten Skripte bis dahin im Code, anders als N58 vorsah (Paket Q4) |
| N70 | Teil 4 bis 6 sind Zeilen mit `gespraech: (besuch, lage) => …`. Der Ablauf führt sie wie eine Stelle aus; wer fragt, wer antwortet und was gewertet wird, steht in `teile/fragen.js`. Welche Gespräche laufen, wählt `naechstesGespraech` in `gespraech.js` nach jedem Gespräch neu | Geben und Ausgleichen ändern die Lage. Eine Liste, die vorab feststeht, würde danach nicht mehr passen. `waehleGespraeche` gibt es weiter für den Fall, dass sich nichts ändert, und für die Tests (Paket Q4) |
| N71 | Sätze, die im Verlauf nur als Beispiel für eine Zahl oder einen Sprecher stehen, sind gebeugt: „Ich habe {n}, du hast {m}“ für jeden Sprecher, „Es ist {einer}“ neben „Es sind {n}“, „Letztes Mal hattest du weniger“ neben „Gestern …“, die Frage an die Gruppe ohne Namen. Der Test nennt sie einzeln | Sonst wären Sätze wie „Es sind eins“ gefallen (Paket Q4) |
| N72 | Teil 4 geht nur dann an die Gruppe, wenn der Spieler die erste Frage beim letzten Besuch nicht passend beantwortet hat und „bis zehn zählen“ noch nicht gemeistert ist. „Nur kleine Mengen“ gilt für Teil 6, wenn die erste Frage heute nicht passend beantwortet wurde | Nach der Einstufung nach Alter ist „bis zehn zählen“ bei fast jedem neuen Kind offen. Wörtlich nach 13.3 wäre die erste Frage dann nie an den Spieler gegangen. So ist sie die Einstufung, wie 13.1 es sagt (Paket Q4) |
| N73 | Es gibt keine Nachfrage. Passt die Antwort nicht oder bleibt sie aus, zählt die fragende Figur sofort laut nach, Stück für Stück mit Zeigen | Verlauf Teil 4: „Die Eule zählt mit“. Eine zweite Frage gleich danach wären zwei Fragen hintereinander (Paket Q4) |
| N74 | Beim Zählen kann das Kind die Stücke antippen. Sie leuchten kurz auf, gewertet wird nur die Zahlenkarte | So zählt es mit dem Finger, wie am Tisch (Paket Q4) |
| N75 | Für das Vergleichen (6c) rücken zwei Teller nur dann über das Tablett, wenn es leer ist. Sonst vergleichen die Figuren von ihrem Platz aus und zählen beide Teller | Auf dem Tablett liegende Stücke würden verdeckt (Paket Q4) |
| N76 | Reichen die passenden Gespräche nicht, um den Spieler zweimal zu fragen, lockert sich die Wahl in dieser Folge: Reihenfolge, Fassung vom letzten Besuch, Grenze für kleine Mengen, zuletzt darf ein Gespräch noch einmal kommen, aber nie zweimal hintereinander | „Zwei- bis dreimal gefragt“ geht den anderen Regeln vor (Paket Q4) |
| N77 | Die Wertung von „Wie viele sind es?“ folgt der Kette Zahlwortreihe, Eins-zu-eins-Zählen, Anzahl: Es zählt die unterste, die noch offen ist. Über zehn zählt „Zählen bis 20“. Gewertet wird nur, was im Lernstand offen oder gemeistert ist | Eine Antwort soll nichts werten, was das Kind laut Lernstand noch nicht lernt (Paket Q4) |
| N78 | Zahlenkarten über zehn zeigen die Punkte in Reihen zu je fünf, die ersten zehn abgesetzt | Teil 4 fragt nach zehn bis zwanzig Stück (Paket Q4) |
| N79 | Beim Verteilen hilft die Eule, wenn das Kind 15 Sekunden nichts tut: Sie legt reihum je ein Stück hin, bis es weitermacht oder es nicht mehr für alle reicht. Auf einen vollen Teller passt nichts: Das Stück rutscht zurück aufs Tablett | Der Besuch läuft auch ohne Berührung durch, und nichts verschwindet (Paket Q4) |
| N80 | Die Kreuzung hat eine Ansicht. Der Wegweiser steht rechts, links daneben eine Bank. Haus und Teich liegen links, Wiese und Spielplatz rechts. Wer losgeht, läuft in die Richtung seines Schildes | Links und rechts sollen stimmen, wenn die Eule das Schild vorliest (Paket Q5) |
| N81 | In K1 kommt jemand vorbei, fragt nach dem Weg und geht weiter. So ändert sich die Zahl der Anwesenden durch eine vollständige Handlung | Feste Vorgabe: keine Abkürzung, immer eine realistische Situation (Paket Q5) |
| N82 | Der Gast des Tages wartet am Morgen auf der Bank und geht den ganzen Tag mit. Geht er nach dem Picknick heim, sind Eule und Spieler danach allein. Im Neubau hat ein Tag höchstens einen Gast, an einem von vier Tagen keinen | Höchstens ein Gast am Picknick (N57); der Gast soll nicht ohne Grund auftauchen oder verschwinden (Paket Q5) |
| N83 | Solange nur Kreuzung und Wiese gebaut sind, hat ein Tag ein Picknick: Morgen, Wegwahl, Picknick, zurück zum Wegweiser, die Eule wird müde. Die Regeln in `js/tag.js` bleiben unverändert und füllen den Tag mit jeder neuen Station von selbst. Abschnitt 8 „Reihenfolge beim Bau“ ist damit überholt | Ein Vorhaben läuft höchstens einmal am Tag (Paket Q5) |
| N84 | Wählt der Spieler dreimal 20 Sekunden lang kein Schild, ruht die Eule sich aus, und der Tag bleibt offen. Nach dem Neuladen geht er am Wegweiser weiter | Der Tag läuft nie ohne den Spieler weiter (Paket Q5) |
| N85 | Die Einladung ins Baumhaus und „Zuhause bleiben oder noch einmal raus“ kommen erst mit Baumhaus und Zuhause (Q10, Q11). Bis dahin endet der Tag mit „Bis morgen“ | Beide Plätze sind noch nicht gebaut (Paket Q5) |
| N86 | Nach „Bis morgen“ steht für Eltern ein Knopf „heute noch einmal spielen“. Er beginnt den Tag neu, der Lernstand bleibt | Für den Test mit einem Kind soll ein zweiter Durchgang am selben Tag möglich sein (Paket Q5) |
| N87 | Nach dem Start ohne Wert hinter `?quer` beginnt der Tag an der Kreuzung. `?quer=picknick` zeigt weiter das Picknick allein | Löst N24 ab (Paket Q5) |
| N88 | Jede weitere Station bekommt vor dem Bau einen eigenen Verlauf, den die Person freigibt, Station für Station. Der Teich folgt `docs/teich-verlauf.md` | Entschieden am 2. Dezember nach dem Test mit einem Kind (offener Punkt 3) |
| N89 | Am Teich kommt die Gruppe von rechts und geht nach T1 nach rechts zurück. Der Graben liegt links, nach T2 geht sie dort weiter. Die Figuren stehen am Ufer, nicht auf einem Steg; eine Landzunge teilt die beiden Buchten | Der Teich liegt links der Kreuzung, und links und rechts sollen stimmen (Paket Q6) |
| N90 | Enten, Küken, Brotstücke und Bretter sind Dinge der Bühne. Neu in der Schnittstelle: `schiebe` (ein Ding gleitet oder fliegt an einen Ort) und `pause`. Eine Kulisse kann eine Ebene `vorn` malen, die über Schwimmendem liegt (Schilf) | Tiere bewegen sich von selbst und verschwinden hinter etwas (Paket Q6) |
| N91 | In T1 kommen je Besuch zwei oder drei Ereignisse auf dem Wasser: zuerst die, deren Schritt dem Spieler gehört, dann andere, möglichst nicht dieselben wie beim letzten Besuch. Der Spieler bekommt zwei bis drei Fragen; die Folgefrage nach fehlendem Brot zählt nicht mit | Verlauf Teil 5 und Gesprächsregel 6 (Paket Q6) |
| N92 | Übt der Spieler das Dazutun, landen Enten, übt er das Wegnehmen, fliegen welche weg. Es bleiben immer mindestens zwei Enten, und es werden nie mehr, als sein Zahlenraum hat. `T1.landen` hat dazu die Varianten Z16·Vo, Z16·Pr und Z17·Pr bekommen | Der Teich übernimmt Fragen des alten Picknicks (offener Punkt 5) |
| N93 | „Anders verteilt“ in den Buchten und die dritte Fläche für „gleich viele“ aus dem Entwurf sind nicht gebaut: In den Buchten sind nie gleich viele, und ob die Menge gleich bleibt, fragen die Küken (5e) | Sonst gäbe es dieselbe Frage zweimal, und für die eine gibt es keinen Schritt im Inhalt (Paket Q6) |
| N94 | Nach T2 bleibt das längste Brett als Brücke liegen. Beim nächsten Besuch liegen die Bretter wieder auf dem Stapel, und der Erste sagt: „Jemand hat die Bretter aufgeräumt.“ | Niemand geht ohne Grund zurück (Antwort der Person vom 2. Dezember) |
| N95 | Am Teich stehen die Figuren oben am Ufer, das Wasser liegt unten vor ihnen. Enten, Küken und fliegende Enten drehen sich in die Richtung, in die sie schwimmen oder fliegen (`wende` in `js/quer/tiere.js`). | Wer über die Enten redet, muss sie sehen können. Keine Ente schwimmt rückwärts. |
| N96 | Jede Figur hat eine Ansicht von hinten (`RUECKEN` in `js/quer/figuren.js`, `dreheUm` auf der Bühne). Am Wegweiser drehen sich alle zu den Schildern, solange von links und rechts die Rede ist. | Die Figuren schauen dann in dieselbe Richtung wie der Spieler: Ihr Links ist sein Links. Dass man ihre Gesichter so lange nicht sieht, ist in Ordnung. |
| N97 | Am Bach stehen die Figuren oben links am Ufer; Brücke, Kiste und Treppe liegen unten vor ihnen. Das Geländer steht an der hinteren Kante der Brücke. | Wer über etwas spricht, sieht es (wie N95). Wer auf der Brücke steht, verschwindet nicht hinter den Latten. |
| N98 | Je Besuch ist ein Teil der Brücke kaputt: Boden, Geländer oder Treppe. Das Spiel wählt den Teil, in dem dem Spieler ein Schritt gehört, möglichst nicht denselben wie beim letzten Besuch. Es merkt sich Teil, Fassungen und Besuche in `stand.welt.bach`. | Freigegeben im [Bach-Verlauf](bach-verlauf.md), B-A3. |
| N99 | Der Bach ist gebaut, steht aber nicht im Tag: `BACH` in `js/quer/tageslauf.js` kennt W1, der Tageslauf geht erst mit dem Spielplatz (Q8) über die Brücke. Bis dahin: `?quer=W1`. | Entscheidung der Person: „zuerst nur Bach“. Ohne Spielplatz führt kein Weg hinüber. |
| N100 | `tippe` kennt `weiter`: Der Spieler tippt mehrere Dinge an und schließt mit dem Weiter-Knopf ab (das Stück, das sich wiederholt). | Wie viele Latten zum Stück gehören, ist die Antwort; das Spiel darf die Zahl nicht vorgeben. |
| N101 | Zehn feste Tiere nach den [Tierprofilen](tierprofile.md): die Eule und neun zur Wahl (Bär, Dino, Fuchs, Hase, Katze, Eichhörnchen, Igel, Frosch, Maus). Die Eltern wählen beim Anlegen des Profils eines als Spieler; die Eule ist nicht wählbar. Ersetzt N3. | Wunsch der Person am 2. Dezember: Der Dino war nur ein Beispiel. Die übrigen acht kommen überall vor. |
| N102 | Im Code heißt der Spieler `ich` (`SPIELER`). Welches Tier dahinter steht, sagt `js/besetzung.js`; jede Tabelle je Tier (Bild, Rücken, Stimme, Name, Maße) hat über `mitSpieler` einen Eintrag, der dem gewählten Tier folgt. | So kann der Dino Gast sein, wenn der Spieler die Maus ist, und kein Skript musste sich ändern. |
| N103 | Größe und Gewicht sind feste Reihen ohne Gleichstand (`GROESSE`, `GEWICHT`). Im Bild steht jedes Tier im Maßstab seiner Größe (`MASSSTAB`); die Kulisse gibt nur noch ihren eigenen Maßstab dazu. Der Bär ist jetzt der Größte, der Hase kleiner als der Fuchs. | Wippe und Messlatte auf dem Spielplatz sollen immer dasselbe zeigen. |
| N104 | Der Gast unterscheidet sich in der Tonhöhe um mindestens 0,25 vom Spieler (`gaesteNeubau`). Zehn Stimmen aus einer Gerätestimme liegen sonst zu eng. | Wer miteinander spricht, muss am Klang zu unterscheiden sein. |
| N105 | Auf dem Spielplatz gibt es je Besuch zwei bis drei Vorhaben nacheinander (`JE_BESUCH`, `mehrere` in `js/tag.js`). Folgt noch eines, steht `lauf.folgt`, und die Gruppe geht nach rechts weiter; nach dem letzten geht sie zurück zur Brücke. | Entscheidung der Person am 2. Dezember. |
| N106 | Im Hüpfkästchen wird ein Stein geworfen, nicht gewürfelt. Der Schritt `S3.wuerfel` bleibt im Inhalt, wird aber nicht gespielt. | Entscheidung der Person am 2. Dezember: wie im echten Spiel. |
| N107 | Spielplatzkinder sind Nebenfiguren: Tiere, die heute weder Spieler noch Gast sind (`kinderFuer`). Sie stehen in der Schlange, rutschen, kommen und gehen und sagen höchstens einen kurzen Satz. S1 braucht deshalb keinen Gast mehr (`gaeste: [0, 4]`). | „An der Schlange kann jeder stehen.“ |
| N108 | Der Weg zum Spielplatz führt im Tag immer über die Brücke (`ueber` in `spieleTag`). Ist sie kaputt, läuft W1; sonst gehen alle ohne Halt hinüber. Zurück kommen sie von rechts (`zurueck` in W1). Diese Gänge zählen nicht als Vorhaben. Die Eule wählt den Bach nicht als eigenes Ziel (`nurUnterwegs`), weil der Wegweiser kein Schild dafür hat. | Links und rechts bleiben im ganzen Spiel gleich. |
| N109 | Die Bühne kennt `gleite`: Eine Figur rutscht oder springt an einen Ort, ohne zu laufen. Die Kulisse gibt mit `mass(wer)` an, wie groß eine Figur steht, auch wenn sie nicht auf ihrem Sitz angefangen hat. | Rutsche und Hüpfkästchen. |
| N110 | Am Eiswagen verkauft der Bär; ist er Spieler oder Gast, verkauft der Igel, sonst der Fuchs (`verkaeufer`). Der Verkäufer ist eine Nebenfigur und zählt nicht als Gast. | Entscheidung der Person am 2. Dezember. |
| N111 | Die Wippe braucht einen Gast. Kommt der Spieler ohne Gast zu S4, lädt der Lauf einen dazu (`spieleVerlauf`); mehr als einer wird es nie. Die Wippe kippt nach der Reihe `GEWICHT`, die Eule setzt sich auf die leichte Seite. | Zu zweit wippen; höchstens ein Gast im Gespräch. |
| N112 | Die Messlatte steht neben der Wippe und gehört zu S4, wie im Inhalt (`S4.messlatte`). Der Verlauf hatte sie an der Rutsche vorgeschlagen; dort hängt sie nur als Bild. Gemessen wird nur, wenn der Schritt für den Spieler dran ist. | Der Lernstand zählt den Schritt bei S4. |
| N113 | Das Zuhause ist ein Ziel wie die anderen: Wer das Haus wählt, geht hin. Nur wenn dort heute nichts mehr zu tun ist, heißt das Haus weiter „heimgehen“ (`kindWaehlt`). | Verlauf Zuhause, freigegeben am 2. Dezember. |
| N114 | Ob der Spieler zu Hause bleibt, fragt die Eule am Ende des letzten Vorhabens in der Küche (`schluss` in `js/stationen/zuhause/szene.js`): „Gehen wir noch einmal raus?“ Die Antwort steht in `lage.bleibt`; der Tag liest sie über `Wegweiser.daheim`. Bleibt er, endet der Tag zu Hause ohne Abschied an der Kreuzung. Ohne Antwort gehen alle hinaus. | So beendet ein Kind den Tag nie aus Versehen. |
| N115 | Zu Hause gibt es ein oder zwei Vorhaben je Besuch (`JE_BESUCH.zuhause`). Das Essen kommt immer zuletzt (`ZULETZT`, `zuletzt` in `js/tag.js`): erst backen, dann den Kuchen essen. | Entscheidung der Person am 2. Dezember. |
| N116 | Beim Essen kommen ein oder zwei Tiere als Besuch (`kinderFuer`). Sie grüßen, danken und verabschieden sich und reden sonst nicht mit. Im Zahlenraum bis 3 kommt kein Besuch. | Höchstens ein Gast im Gespräch; drei bis fünf Teller. |
| N117 | Die Haustür ist rechts, weil das Zuhause links der Kreuzung liegt. Wer kommt, steht erst in der offenen Tür (`kommHerein`). Gebacken und gegessen wird am selben Tisch; die Figuren stehen oder sitzen dahinter. | Links und rechts bleiben im ganzen Spiel gleich. Wer über etwas spricht, sieht es. |
| N118 | Zu Hause wird erst aufgeräumt, dann gebacken, und gegessen wird zuletzt. `ZULETZT.zuhause` ist dafür eine geordnete Reihe (`['H3', 'H1']`), und `js/tag.js` hält die Reihenfolge ein. Aus dem Kinderzimmer kommen alle von links in die Küche. | So ergibt jeder Besuch eine Geschichte: aufräumen und dann essen, aufräumen und dann backen, backen und dann essen. |
| N119 | Das Verstecken gehört zu H2 und wird nur mit Gast gespielt. Gewertet wird es als U1 (`U1.wo`, `U1.gesehen`, `U1.stimmt`) über `wertung`, ohne dass U1 ein eigenes Vorhaben im Tag ist. Welche Frage kommt, wechselt von Besuch zu Besuch (`merk.suchen`). | Entscheidung der Person am 2. Dezember: Die Maus Krümel entfällt, stattdessen versteckt sich der Gast. |
| N120 | Möbel, hinter denen sich jemand versteckt (Bett, Vorhang, Zelt, Kiste), liegen in der Ebene `vorn`, also vor den Figuren. Wer sich versteckt, geht an den Ort `in:i` dahinter. | Die Figur wird nicht ausgeblendet; etwas von ihr schaut heraus, und man sieht sie hineingehen. |
| N121 | Beim Aufräumen gehen höchstens zwei Fragen an den Spieler, eine dritte beim Verstecken. Weggeräumt wird trotzdem alles. | Zwei bis drei Fragen je Besuch (`FRAGEN_MAX`); der Endzustand „Boden frei“ gilt immer. |
| N122 | Die Deko im Kinderzimmer (Prinzessin, Einhorn, Schweinchen, Babypuppe) sind eigene Figuren im Stil des Spiels. | Wunsch der Person am 2. Dezember; bekannte Figuren aus Film und Handel werden nicht nachgebaut. |
| N123 | Das Baumhaus steht an keinem Schild und nicht in `GEBAUT_TAG`. Lädt die Eule ein und der Spieler kommt mit, wählt `spieleTagQuer` mit `waehleVorhaben` zwischen B1 und B2 (`BAUMHAUS`) und spielt den Besuch nach dem Ende des Tages. | Die Regeln der Einladung (`ladeEin`) bleiben; B1 und B2 wechseln sich über `welt.zuletzt` ab. |
| N124 | Die Einladung kommt nach dem Abschied (`Wegweiser.einladen`). An der Kreuzung bleiben Eule und Spieler dafür nach „Bis morgen.“ noch stehen und gehen erst mit `gehHeim` los. | `js/tag.js` entscheidet erst nach dem Abschied, ob die Eule einlädt; so bleibt es unverändert. |
| N125 | Die drei Spiele sind in `js/stationen/baumhaus/spiele.js` für die neue Bühne neu geschrieben. Die Regeln (`eulenzug`, `euleRaet`, `restKarten`, Stufen leicht und schwer) kommen weiter aus `js/baumhaus.js`. | Der Rechenkern bleibt, nur Bild und Sätze sind neu. |
| N126 | Niemand sagt „gewonnen“ oder „verloren“. Liegt der Spieler vorn, sagt die Eule, was geschehen ist. Liegt sie vorn, freut sie sich leise („Ich hatte Glück.“). | Entscheidung der Person am 2. Dezember. |
| N127 | Fragen mitten im Spiel zählen nicht für den Lernstand. Ausnahme: „Wie viele Perlen habe ich versteckt?“ in B2, wenn der Schritt `B2.geklaut` dem Spieler gehört. | Das Spiel ist keine Prüfung; B2 hat diesen Schritt im Inhalt. |
| N128 | Tippt der Spieler im Spiel 15 Sekunden nicht, zieht die Eule für ihn (`ZUG_MS`). | Ein Spiel darf nicht hängen bleiben, wenn das Kind weggeht. |
| N129 | Bewegungen ohne Satz laufen zur selben Zeit: Alle gehen zusammen los, kommen zusammen an, essen zusammen und räumen zusammen weg (`zugleich` in `js/skript/zugleich.js`, `alleGehen` und `gleichzeitig` in `js/stationen/teich/szene.js`, Zeilen mit `zugleich: true` im Picknick). Jeder beginnt einen Augenblick nach dem vorigen. Gesprochen wird weiter nacheinander. | Entscheidung der Person am 2. Dezember: Gehen, Essen und Aufräumen passen besser gleichzeitig. Das ändert Regel 6 in Abschnitt 5 und N64. |
| N130 | Handgriffe ohne Antwort macht die Figur des Spielers selbst: Decke ausrollen, auspacken, essen, einpacken, Tücher wegbringen, klettern und rutschen, weiterhüpfen, Stein werfen, wippen. Das Kind tippt und zieht nur noch, wo es etwas entscheidet oder gefragt ist. | Entscheidung der Person am 2. Dezember. |
| N131 | Die ganze Szene hat `touch-action:none`, dazu `preventDefault` bei `touchmove`. | Auf Geräten mit Finger brach jedes Ziehen sofort ab (`pointercancel`), weil der Browser die Geste für sich nahm. `touch-action` an einzelnen SVG-Formen wirkt nicht zuverlässig. |
| N132 | Knöpfe sind größer: `--knopf` bis 144 px, Karten und Kreise in der Leiste das 1,2- bis 1,3-Fache der Leiste (sie ragen nach oben über sie hinaus und stehen rechts), Eckknöpfe 58 px. | Entscheidung der Person am 2. Dezember. |
| N133 | Was auf den Spieler wartet, blinkt kräftiger: Ringe wechseln zwischen Gelb und Orange, wachsen und füllen sich; Karten und runde Knöpfe pulsieren, solange keine Wahl getroffen ist. Mit `prefers-reduced-motion` steht alles still. | Entscheidung der Person am 2. Dezember. |
| N134 | Im Perlenspiel zieht der Spieler die Perlen in seinen Beutel; Antippen geht weiter. | Was sich bewegt, lässt sich ziehen oder antippen. |
| N135 | Q12: Der Neubau ist die normale Adresse. `index.html` lädt `css/quer.css` und `js/los.js`, das `starte()` aus `js/quer/rahmen.js` ruft. `?quer=<ID>` spielt weiter ein einzelnes Vorhaben, ohne Angabe läuft der Tag. | Paket Q12 |
| N136 | Gelöscht sind `js/buehne.js`, `js/ablauf.js`, `js/vorhaben/`, `js/bausteine/`, `js/orte/`, `js/spiel.js`, `js/start.js`, `js/eule.js`, `js/kulissen.js`, `js/wegweiser.js`, `js/antwort.js`, `js/bilder.js`, `js/uebersicht.js`, `js/weiche.js`, `css/spiel.css`, `entwurf/`, `werkzeuge/simuliere.mjs` und die Tests, die nur diesen Code prüften. Aus `js/baumhaus.js` sind die alten Spiele entfernt, die Regeln bleiben. `js/tag.js` bekommt Wegweiser und Vorhaben immer vom Aufrufer; der Sonderweg des ersten Tages (P2a mit Einstufung) ist entfernt. | Kein Verweis auf alten Code bleibt. |
| N137 | `inhalt/orte/` bleibt vorerst. | `js/auswahl.js`, die Inhaltsprüfung und ihre Tests rechnen mit diesen Daten; der Rechenkern wird in Q12 nicht umgebaut (Arbeitsregel 3). Ein gespeicherter Stand des alten Spiels bleibt unberührt im Gerät liegen und wird nicht gelesen. |
| N138 | `js/skript/pruefer.js` bleibt, obwohl das Spiel ihn nicht lädt. | Er ist das Werkzeug der Tests für die Skriptregeln. |
| N139 | Im Kinderzimmer kommt beim Sortieren der Bereich nah heran: Kisten 1,7-fach, Formenbox 2,1-fach, Bücherregal 1,8-fach (`NAH` und `zimmerAusschnitte` in `js/quer/kulissen/zuhause.js`, `b.ansicht('kisten')`). Danach fährt das Bild zurück. Ball und Teddy bleiben in der weiten Ansicht, weil ihre Orte im ganzen Zimmer liegen. | Entscheidung der Person am 2. Dezember: So fällt das Ziehen leichter. |
| N140 | Verstecken: Niemand findet sofort. Die Eule fragt „Wo ist unser Gast?“, schaut an einer anderen Stelle nach („Hier ist niemand.“) und bittet dann: „[Spielername], weißt du, wo unser Gast ist? Zeig es mir.“ Ist der Spieler dran, sagt sie: „[Spielername], jetzt bist du dran. Versteck dich schnell!“ Der Gast sucht erst an einer anderen Stelle („Hier bist du nicht.“). | Entscheidung der Person am 2. Dezember. Der Name steht damit auch in Bitten, nicht nur in Fragen. |
| N141 | Die drei Lage-Fragen beim Verstecken (zeigen, prüfen, nachsehen) sind feste Schritte des Kinderzimmers: `H2.wo`, `H2.stimmt`, `H2.gesehen`. Ist einer für den Besuch geplant, fragt die Eule genau danach. | Vorher hingen sie am gestrichenen Vorhaben U1 und wurden nie gezielt eingeplant. Bild und Sätze bleiben gleich. |
| N142 | Inhalt vergleichen steht in der Küche: Nach dem Tischdecken gibt es Saft (`H1.saft`). Erkennen: zwei gleiche Gläser, verschieden voll. Vorhersagen: Wie hoch steht der Saft im breiten Glas? Prüfen: Ist es nach dem Umschütten weniger? In jedem Glas hat gleich viel Saft die gleiche Fläche. | Freigabe der Person am 2. Dezember (docs/luecken-verlauf.md). „Saft einschenken“ (P3) war nie gebaut, und das Picknick bleibt, wie es ist. |
| N143 | Zerlegen steht beim Backen: Die Eier kommen aus zwei Kartons (`H3.zerlegen`), als Machen, Erkennen, Vorhersagen oder Prüfen. Das geht nicht im selben Besuch wie „die Eier reichen nicht“ oder „alle Eier zählen“. | Wie N142. Vorher gab es Zerlegen nur als Anwenden am Teich. |
| N144 | Weiterzählen steht an der Brücke (`W1.weiter`): Die fehlenden Bretter liegen dann am Ende der Brücke, und jedes neue Brett bekommt die nächste Zahl. Nur auf der kurzen Brücke mit acht Brettern. | Wie N142. Liegt das Loch in der Mitte, wäre „zusammen acht“ nicht zu sehen. |
| N145 | Unterschied steht am Eiswagen (`S2.mehr`): Der andere bestellt weniger Kugeln als der Spieler. Gefragt wird beim Bestellen, wo die Waffeln nebeneinander im Halter stehen. Die ungewertete Frage auf der Bank, wer mehr hat, entfällt in diesem Besuch. | Wie N142. |
| N146 | Wer sich trifft oder trennt, grüßt von selbst, auch die Figur des Spielers, ohne dass der Spieler etwas tun muss. Jede Figur hat ihr eigenes Wort aus einer anderen Gegend (`js/skript/gruss.js`, Sätze in `js/skript/saetze.js`): Eule „Hallo“ und „Tschüss“ (morgens „Guten Morgen“, abends „Bis morgen“), Bär „Servus“, Dino „Hallo zusammen“ und „Tschüss zusammen“, Fuchs „Moin“ und „Tschüss, bis bald“, Hase „Guten Tag“ und „Auf Wiedersehen“, Katze „Grüezi“ und „Ade“, Eichhörnchen „Grüß euch“ und „Macht es gut“, Igel „Grüß Gott“ und „Auf Wiederschauen“, Frosch „Moin moin“ und „Tschau“, Maus „Hallöchen“ und „Bis bald“. Gegrüßt wird am Morgen, wenn der Gast dazukommt, wenn an der Kreuzung jemand vorbeikommt oder weitergeht, wenn Besuch zum Essen kommt und geht, am Eiswagen, beim Abschied am Abend und im Baumhaus. Am Picknick sagen beim Abschied des Gasts alle „Tschüss“. | Wunsch der Person am 2. Dezember. Gesprochen wird nacheinander (N129). |
| N147 | Fünf Fähigkeiten konnte ein Kind im Tag nie meistern, weil die nötige Frageart fehlte. Neu: Z1 Vorhersagen (Enten fliegen über die Buchten, `T1.mehr`), Z5 Prüfen (die Eule legt Brot hin, `T1.brot`), Z7 Vorhersagen (Küken vor dem Auseinanderschwimmen, `T1.auseinander`), Z15 Prüfen (Vermutung zum Schilf, `T1.schilf`), M4 Anwenden (Geländer ohne Plan mit einer vertauschten Latte, `W1.luecke`). Zerlegen gibt es in der Küche jetzt auch bis 3 und 5 (`H3.zerlegen`, eigene Zahlenräume am Schritt). | Review vom 3. Dezember; von der Person freigegeben. Zerlegen bis 5 ist Vorstufe von Fehlender Teil. |
| N148 | Das Zuhause ist das Haus des Spielers. Wählt er am Wegweiser das Haus, lädt seine Figur ein: „Komm, wir spielen bei mir zu Hause.“ (mit Gast „Kommt, …“), und die Eule antwortet: „Gut. Wir spielen bei dir zu Hause.“ Wünscht sich die Eule das Haus, sagt sie: „Ich möchte bei dir zu Hause spielen.“ und „Wir spielen bei dir zu Hause.“ „Dann gehen wir nach Hause.“ bleibt nur für das Ende des Tages. | Wunsch der Person am 3. Dezember. „Wir gehen nach Hause“ klang, als sei der Tag vorbei. |
| N149 | Muster, Lage und Gewicht haben je einen zweiten Ort (E42), dort, wo die Szene es schon trägt: Lage vor, hinter, zwischen in der Schlange an der Rutsche (`S1.lage`: Machen beim Anstellen, Erkennen und Prüfen beim Warten), längere Muster und Lücke oder Fehler in einer langen Reihe Kugeln am Eiswagen (`S2.muster`: M5 Erkennen, M4 Machen und Erkennen; Orte `muster:0` bis `muster:6`, das gemalte Eis am Wagen sitzt dafür rechts), Gewicht beim Aufräumen in der Küche (`H3.schwer`: G3 Anwenden und Prüfen, Eierkarton oder Rezept). | Auftrag der Person am 3. Dezember auf das Review `review-faehigkeiten-orte.md` (docs/luecken-verlauf.md, Teil 3). G3 Anwenden fehlte vorher ganz. |
| N150 | Der Eltern-Blick zeigt wieder den Lernstand (`js/uebersicht.js`): je Bereich „Übt gerade“, „Kommt als Nächstes“ (höchstens drei) und aufklappbar „Kann schon“, in Alltagssprache, ohne Prozente oder Noten. Der Stoff der ersten Klasse (E1 bis E13) steht als eigener Abschnitt; solange nichts davon freigeschaltet ist, steht dort nur, dass er von selbst kommt. Darunter, wie oft das Kind einen Fehler selbst bemerkt hat. | Mit Q12 war die alte Übersicht weggefallen; seitdem kamen die erste Klasse und die geschlossenen Lücken dazu (UX-Leitfaden 11). |
| N151 | Beim Verteilen am Picknick bedankt sich nur, wer das Stück von einem anderen bekommt. Legt der Spieler ein Stück auf den eigenen Teller, sagt seine Figur nichts. „Für mich, schön.“ heißt jetzt „Das nehme ich gern.“ | Wunsch der Person am 3. Dezember: Der alte Satz klang komisch, und niemand dankt sich selbst. |
| N152 | Das Tablett am Picknick ist jetzt hell türkis mit dunklem Rand statt holzfarben. | Wunsch der Person am 3. Dezember: Kekse hatten fast die Farbe des Tabletts und waren schlecht zu sehen. |
| N153 | Der Link „Schaukasten öffnen“ steht nicht mehr im Eltern-Blick. Die Prüfseite bleibt unter `?quer=buehne` erreichbar. | Entscheidung der Person am 3. Dezember: Eltern brauchen die Prüfseite nicht. |
| N154 | Drei Sprachgruppen nach dem Alter: unter 4 (`klein`), 4 und 5 (`mittel`, die bisherigen Sätze), ab 6 (`gross`). Eine Station gibt in `saetze-alter.js` Fassungen für `klein` und `gross` dazu; Bitten und Fragen an das Kind haben keine Fassung und bleiben wörtlich gleich. Die Gruppe ändert auch Sprechtempo und Pausen. `profil.sprache` legt die Gruppe fest, sonst entscheidet das Alter | Die Person will die Sprache ganz nach dem Alter, abgeleitet aus beliebten Kindermedien ([Sprachgruppen](sprachgruppen.md)) |
| N155 | Vier Sprachgruppen: unter 4 (`klein`), 4 (`mittel`), 5 (`gross`, die bisherige Fassung ab 6), ab 6 (`schule`, neu). `schule` erklärt mehr, nennt Fachwörter und spricht etwas schneller (× 1,1). Der Eltern-Modus spricht `schule`. Bitten bleiben in allen vier Gruppen gleich | Die Person: die Sprache für Sechsjährige passt zu ihrer fünfjährigen Tochter ([Sprachgruppen](sprachgruppen.md)) |
| N155 | Am Eiswagen gibt es keine Nummern mehr. Eule und Spieler stellen sich direkt hintereinander in eine lange Schlange (6 bis 9 Plätze, `S2.LANG`), der Gast vor oder hinter ihnen, vor und hinter der Gruppe stehen Spielplatzkinder. Beim Warten fragt die Eule nach der Stufe aus der Schätzung im Bereich Zahl (`stufeFuer`): Stufe 1 nur der Erste, der Zweite, der Letzte und „Wie viele stehen vor uns?“; Stufe 2 dazu an welcher Stelle Spieler oder Eule stehen, wer an der dritten Stelle steht und wie viele hinter uns; Stufe 3 auch, nachdem einer bedient ist, und ob der Gast seine Stelle richtig nennt. `S2.wievielte` fragt Z11 Er, An und Pr; `S2.zettel` entfällt, Z20·Er steht jetzt beim Hüpfkästchen (`S3.zahl`, „Auf welcher Zahl liegt der Stein?“). Jeder wählt seine Eissorte selbst: der Spieler tippt, Eule und Gast sagen ihre, der Reihe nach, wie sie anstehen. | Wunsch der Person am 3. Dezember, nach einem Spiel mit der Tochter. |
| N156 | Was das Kind antippt, sagt seine Figur selbst, mit ihrer eigenen Stimme und der Karte oder dem Daumen in der Bildblase (`js/skript/antwort.js`, zentral in `hoere`): bei Zahlenkarten die Zahl im Satz („Auf meinem Teller liegen vier.“, „Ich habe zwei Kugeln mehr.“), beim Daumen „Ja.“ oder „Nein.“, beim Antippen, wen oder was es meint („Ich habe mehr.“, „Da ist die Sechs.“). Wer gefragt hat, wiederholt die Antwort nicht mehr: Passt sie, nickt er, zeigt hin oder sagt etwas Neues dazu; passt sie nicht, zählt oder zeigt er wie bisher. Die Sätze der Figur haben keine Fassung nach Alter und bleiben kurz. | Wunsch der Person am 3. Dezember: Die Antwort des Spielers soll der Spieler sagen, nicht die Eule. |
| N157 | Keine leere Sprechblase mehr. Eine Blase erscheint nur, wenn jemand eine Rechenfrage beantwortet, und dann steht die Antwort darin (Bildblase mit Zahl, Daumen oder Ding). Gäste im Picknick (6a, 6b) und am Teich („Ich glaube, das reicht.“) zeigen ihre Antwort jetzt auch so | Wunsch der Person am 3. Dezember |
| N158 | Die Figur des Spielers klingt klar nach Junge oder Mädchen, je nach Profil: eigene männliche oder weibliche Stimme des Geräts (`waehleSpielerstimme`, Tonhöhe `TONHOEHE_EIGENE`), sonst nur über die Tonhöhe (`TONHOEHE_SPIELER`: 0,5 und 1,65). Das Tempo bleibt das des Tiers. Ohne Angabe wie bisher. Im Kinderzimmer steht beim Mädchen ein Prinzessinnenschloss, beim Jungen eine Ritterburg | Wunsch der Person am 3. Dezember |
| N159 | „Gleiches Bild finden“ im Kinderzimmer ist ein Wettspiel: Die Eule spielt mit statt zu fragen. Stapel mit 9 bis 17 Karten (ungerade, nach Alter und letztem Spiel), wer das gleiche Bild zuerst findet, bekommt die Karte, am Ende zählt die Eule die Karten. Ihr Tempo passt sich an, sodass das Kind etwa sechs von zehn Spielen gewinnt; manchmal irrt sie sich. Der Sieger bekommt einen Stern an der neuen Kreidetafel an der Zimmerwand (Spalte Eule, Spalte Spieler), gespeichert im Profil. Gewertet wird weiterhin nichts. Ablauf in `docs/zuhause-verlauf.md`, Code in `js/stationen/zuhause/bildspiel.js` und `js/quer/tafel.js`. | Wunsch der Person am 3. Dezember: „Mach, dass die Eule richtig mitspielt. Mindestens 9, höchstens 17 Karten. Am Ende werden Punkte gezählt. An der Wand gibt es eine Tafel, jedes gewonnene Spiel bringt einen Stern.“ |
| N160 | „Gleiches Bild finden“ spielen Eule und Spieler im Zelt: Drinnen geht ein Licht an, und die Ansicht `zelt` zeigt nur das Spiel (ein Bild vom Zeltinneren deckt alles andere ab). Karten und Bilder sind etwa doppelt so groß. Der Stapel hat zufällig 5, 7 oder 9 Karten statt 9 bis 17 nach dem Alter. Beim Suchen keine Ringe, Bilder und Karten pulsieren nur leicht (`tippe` mit `leise`). | Wunsch der Person am 3. Dezember: Die Sicht war ständig gestört, die Bilder waren schwer zu tippen. |
| N161 | Vor „Gleiches Bild finden“ verabschiedet sich ein Gast und geht hinaus (`gastGehtHeim` in `H2.js`). Danach ist `t.gast` leer, `t.ging` merkt sich, wer da war. Hinausgehen und die Frage am Ende rechnen nicht mehr mit ihm. | Fehler, den die Person am 3. Dezember gemeldet hat: Der Gast stand still daneben und wurde nicht beachtet. |
| N165 ★ | Ist ein Gast da, sagt er Sätze der Eule, die jeder am Ort sagen könnte (`GAST_KANN` in `js/skript/redeanteil.js`). Wer bisher am wenigsten gesagt hat, sagt den nächsten solchen Satz. Mit einem Gast reden Eule und Gast etwa gleich viel (vorher 1,5 : 1 in Wörtern, an der Kreuzung 2,8 : 1), mit mehreren teilt es sich auf alle auf. Der Anteil des Spielers bleibt gleich | Wunsch der Person am 3. Dezember: „Der Redeanteil von der Eule ist unnötig zu hoch.“ Und: Mit mehreren Gästen sinkt er weiter |
| N164 | Sätze an mehrere („Schaut“, „Kommt“) tragen beide Formen, `{Schau|Schaut}`. Die zweite gilt ab drei Figuren am Ort | Mit dem Kind allein klang „Schaut, Küken.“ oder „Packt eure Sachen aus.“ falsch |
| N163 ★ | Die Eule sagt bei einer Bitte an den Spieler „du“ und nennt seinen Namen nur, um Aufmerksamkeit zu holen (Begrüßung; nachdem ein Gast oder die Runde gefragt war; bei Gästen die erste Bitte des Besuchs; beim Wiederholen der Bitte). Eine Bitte an den Spieler ist im Satz mit `{du}` markiert oder wird mit `an: 'spieler'` gesagt. Daran, nicht am Namen im Text, erkennt der Ablauf die Bitte für die Antwortzeit (PR 103). Ersetzt N38 | Wunsch der Person am 3. Dezember: „In dieser Situation ist ‚Du‘ viel besser geeignet.“ So sprechen Erwachsene und Kindersendungen mit einem einzelnen Kind |
| N162 | Die Tafel zeigt genau so viele Sterne wie gewonnene Spiele. Über zehn kommt jeder volle Zehner in einen Sternbeutel mit Pinnadel (`sternLage` in `js/quer/tafel.js`), der Rest steht einzeln. Vorher standen bis 20 einzelne Sterne, darüber ein großer Stern mit Zahl. | Wunsch der Person am 3. Dezember. |
| N165 | Eine Regel für alles, was der Spieler ziehen oder antippen soll (`ziehe`, `tippe`, `zeigeTipp`): Ein Ding, das schon in der Szene liegt, pulsiert selbst sanft (Klasse `lockt`, wie die Bilder bei „Gleiches Bild finden“, N160). Plätze und Vorräte zeigt ein dünner, ruhiger Ring in Creme statt des kräftigen gelben Rings. Gewählt: das Ding etwas größer, der Ring gelb, beides ohne Puls. | Wunsch der Person am 3. Dezember: „Die gleiche Regel wie bei den Keksen, nur leicht hervorheben“, für alle zu bewegenden Gegenstände. |

### Offene Punkte

1. **Test mit einem Kind nach Q5.** Davon hängt ab, ob Tempo, Wartezeiten und Länge der Teile ohne Mathe stimmen.
2. **Stimmen auf dem echten Gerät.** Die Werte in Abschnitt 9 sind gesetzt, aber nicht auf dem Tablet der Familie gehört. Im Schaukasten von Q1 kann die Person sie anhören. Geändert wird dann nur die Tabelle `STIMMEN`.
3. **Die übrigen Stationen.** Bach, Spielplatz, Zuhause und Baumhaus sind noch nach dem alten Muster geplant. **Entschieden am 2. Dezember:** Jede bekommt vor dem Bau einen eigenen Verlauf wie das Picknick, den die Person freigibt, Station für Station (N88). Der Teich ist so gebaut.
4. ★ **P3, P5 und P6.** Diese drei Vorhaben der Wiese kommen im neuen Picknick nicht vor. Sie bleiben im Inhalt stehen, werden aber nicht gebaut, bis entschieden ist, ob sie in den Verlauf passen.
5. **Fragen, die nur das alte Picknick hatte.** Der freigegebene Verlauf fragt nach Zählen, Vergleichen, Geben, „anders hingelegt“ und gerechtem Teilen. Diese Fragen aus dem Katalog kommen darin nicht vor: Z1 (Ma, Vo), Z5 (Pr), Z7 (Vo), Z8 (Ma, Vo), Z9 (Pr), Z12 (Er), Z14 (alle), Z15 (Pr), Z16 (Ma, Vo, Pr), Z17 (Ma, Pr), Z18 (Vo), Z19 (Ma, Vo, Pr), M1 (Pr), G3 (An). **Entschieden am 2. Dezember:** Die Stationen aus Q6 bis Q11 übernehmen sie, der Verlauf des Picknicks bleibt, wie er freigegeben ist. Bis dahin rechnet die Simulation der Welt mit dem alten Picknick (N69). **Stand 3. Dezember:** Lage, Inhalt vergleichen, Zerlegen, Weiterzählen und Unterschied sind in Kinderzimmer, Küche, Bach und Eiswagen gebaut (N141 bis N145, docs/luecken-verlauf.md). Offen bleiben einzelne Fragearten: Z1 (Ma, Vo), Z5 (Pr), Z7 (Vo), Z8 (Ma, Vo), Z9 (Pr), Z12 (Er), Z15 (Pr), Z16 (Ma, Er), Z17 (Ma), M1 (Pr), M4 (An), G3 (An). **Stand 3. Dezember, später:** Z1 (Vo), Z5 (Pr), Z7 (Vo), Z15 (Pr) und M4 (An) sind gebaut, dazu Zerlegen bis 3 und 5 in der Küche (N147, docs/luecken-verlauf.md Teil 2). Ohne sie konnte ein Kind diese Fähigkeiten nie meistern. Offen bleiben Z8 (Ma, Vo), Z9 (Pr), Z12 (Er), Z16 (Ma, Er), Z17 (Ma), M1 (Pr), G3 (An); sie verhindern das Meistern nicht. **Stand 3. Dezember, abends:** G3 (An) ist in der Küche gebaut (N149).

## 13. Das Picknick nach dem freigegebenen Verlauf

Die Person hat am 2. Dezember den Verlauf „Picknick: Verlauf des Besuchs“ freigegeben: https://claude.ai/artifact/944gbbAWvPhv8z5Crkv42p. **Für die Wiese geht er allem vor, was weiter oben steht.** Dort stehen alle Teile, alle Fassungen und alle Sätze. Dieser Abschnitt sagt, was das für den Bau heißt.

### 13.1 Was sich gegenüber den Abschnitten 3 bis 9 ändert

| Thema | Bisher im Plan | Jetzt |
| --- | --- | --- |
| Gäste auf der Wiese | bis zu vier | höchstens einer, manchmal keiner. `gaesteFuer` liefert für die Wiese null oder einen Gast |
| Rahmen mit Kurzformen (Abschnitt 5) | Decken, Kekse, Aufräumen als Lagen, eine davon ausführlich | Entfällt für die Wiese. Das Picknick ist ein Skript mit neun Teilen, die immer alle in fester Reihenfolge laufen |
| Vorhaben der Wiese | P1, P2a bis P2d, P4 | ein Vorhaben `PK` |
| Figur des Spielers | stumm | spricht Gesprächssätze von allein und sagt laut, was das Kind antippt (N156); rechnet nie von sich aus |
| Name des Spielers | bei Bitten, Fragen, Begrüßung, Abschied | nur bei Fragen und Bitten an den Spieler. Gilt für alle Stationen |
| Wer fragt | Eule | Eule oder Gast, selten die Figur des Spielers einen Gast |
| Fragen an die Gruppe | gibt es nicht | neu, Abschnitt 13.4 |
| Fassungen | wechselnde Sätze je Schlüssel | wechselnde Fassungen je Teil: mehrere Zeilen mit wechselnden Sprechern. Gilt für alle Stationen |
| Geschirr | runde Teller, Tabletts unten | rechteckige Teller mit zehn Plätzen, ein Tablett mit zwanzig, Rucksäcke |
| Ansicht | eine feste Anordnung | weit und nah, Abschnitt 13.2 |
| Einstufung | Alter und Vorspann in P2a | die erste Frage in Teil 4 |

Unverändert gelten: alles läuft nacheinander, jede Zeile hat eine sichtbare Reaktion, kein Urteil, keine Laute, höchstens zehn Wörter je Satz, die Stimmen aus Abschnitt 9, die Knöpfe aus Abschnitt 3, die Regeln des Tages aus Abschnitt 8.

### 13.2 Darstellung: erst weit, dann nah

Vorgabe der Person: Am Anfang ist eine weite Wiese da. Sobald alle sitzen, wird nur noch der Teil gezeigt, der zählt. Teller und Tablett erscheinen so groß, wie der Bildschirm es zulässt.

- Die Bühne bekommt `b.ansicht('weit' | 'nah')`. Der Wechsel ist eine Fahrt von 1,2 Sekunden über die `viewBox`, kein Schnitt. In der Attrappe wird er protokolliert.
- **Weit:** Teil 1 und Teil 2, bis alle sitzen. Wieder ab dem Wegbringen der Tücher in Teil 8 bis zum Ende. In der weiten Ansicht sind Papiertücher und Mülleimer als Tippziele mindestens 60 Pixel groß und haben den gelben Ring.
- **Nah:** vom Hinsetzen bis alle eingepackt haben. Zu sehen sind Decke, Tablett, Teller, dazu Eule, Gast und Spieler als sitzende Figuren neben ihrem Teller, Becher und Rucksack. Kein Himmel, kein Baum.
- Anordnung nah: Das Tablett (fünf Spalten, vier Reihen) liegt in der Mitte. Links davon liegen die Teller von Eule (oben) und Gast (unten) übereinander, rechts der Teller des Spielers, jeweils fünf Spalten und zwei Reihen. Jede Figur sitzt außen neben ihrem Teller. Ohne Gast liegt links nur der Teller der Eule, mittig zur Höhe des Tabletts.
- Auf höheren Bildschirmen (Tablet, Rechner) gilt die hohe Form: Der Teller des Spielers liegt unter dem Tablett, seine Figur sitzt rechts daneben. So liegen nur zehn Spalten nebeneinander, und ein Platz wird größer (Entscheidung N68).
- Größe: Ein Platz ist ein Quadrat, auf Tellern und Tablett gleich groß. Seine Seite ist der größte Wert, bei dem 15 Spalten samt zwei Zwischenräumen und den Figuren in die Breite und vier Reihen samt Rändern und der Leiste für Karten und Daumen in die Höhe passen. Die Funktion dafür ist rein und hat Tests für 800×360, 1280×720 und 1024×768.
- Zahlenkarten und Daumen liegen am unteren Rand und verdecken nie einen Platz. Der Weiter-Knopf liegt an derselben Stelle.
- Beim Vergleichen (Gespräch 6c) rücken zwei Teller kurz nebeneinander über das Tablett und danach zurück. **Sprechblase (N157):** Eine Blase gibt es nur, wenn eine Figur eine Rechenfrage beantwortet: `b.gastSagt(wer, satz, bild)` zeigt die Antwort als Bildblase neben dem Kopf (Zahl, Daumen, Ding). Alle anderen Sätze kommen ohne Blase, auch ohne leere. Nur mit `?stumm` steht jeder Satz zum Lesen oben links.

### 13.3 Inhalt und Lernstand

In `inhalt/welt.js` steht für die Wiese das Vorhaben `PK` mit sieben Schritten. Jeder Schritt bekommt die Varianten (Fähigkeit und Perspektive), die zu den Fassungen im Verlauf passen.

| Schritt | Gespräch im Verlauf | Worum es geht | Antwort |
| --- | --- | --- | --- |
| `PK.menge` | Teil 4 | zehn bis zwanzig auf dem Tablett zählen | Zahlenkarte |
| `PK.teller` | 6a | Menge auf einem Teller, bis zehn | Zahlenkarte |
| `PK.rest` | 6b | Rest auf dem Tablett | Zahlenkarte |
| `PK.mehr` | 6c | zwei oder drei Mengen vergleichen | Teller antippen oder Daumen |
| `PK.geben` | 6d | eines oder zwei dazu oder weg, auch als Vorhersage | ziehen oder Zahlenkarte |
| `PK.gleich` | 6e | anders hingelegt ist nicht mehr | Daumen |
| `PK.gerecht` | 6f | gleich aufteilen, Rest | Daumen oder Zahlenkarte |

- Ordne jeden Schritt den passenden Fähigkeiten aus `faehigkeiten.js` zu und lege die Zuordnung als Tabelle in den PR. Fehlt eine Fähigkeit (voraussichtlich für „anders hingelegt“ und „Rest beim Aufteilen“), ergänze sie dort mit Voraussetzungen und Tests und passe `npm run simuliere:welt` an.
- Die drei Zahlenkarten sind die passende Zahl und zwei Nachbarn (eins oder zwei daneben), in aufsteigender Reihenfolge.
- **Nur kleine Mengen:** Antwortet der Spieler in Teil 4 unpassend oder gar nicht, oder ist „bis zehn zählen“ im Lernstand noch offen, fragt Teil 6 den Spieler nur nach Mengen bis fünf. Das Tablett trägt trotzdem zehn bis zwanzig Stück.
- Ist „bis zehn zählen“ schon vor dem Besuch offen, geht Teil 4 als Frage an die Gruppe, und die Eule zählt laut vor. Gebaut ist das enger, siehe Entscheidung N72.

### 13.4 Wer gefragt wird

`besetzung` aus Abschnitt 6 bekommt für das Picknick diese Werte:

| Wert | Was geschieht | Wertung |
| --- | --- | --- |
| `spieler` | Frage an den Spieler von Eule oder Gast, mit „du“ (N163). Alle schauen den Spieler an. Wartezeit 15 Sekunden, dann zählt der Fragende selbst nach | ja |
| `gruppe` | Frage an die ganze Runde. Antwortet das Kind binnen sechs Sekunden, zählt es wie `spieler`. Sonst antwortet der Gast, ohne Gast die Eule | nur wenn das Kind antwortet |
| `gastIrrt` | Der Gast antwortet auf eine Gruppenfrage um eins daneben (ein Fall von drei). Die Eule fragt: „[Spielername], stimmt das?“ | ja, als Prüfen |
| `spielerFragt` | Die Figur des Spielers fragt den Gast, der Gast antwortet passend | keine |
| `ohne` | Ein Gespräch läuft ganz unter den Figuren | keine |

`waehleGespraeche(lage, stand, zufall)` ist rein und liefert für Teil 6 zwei bis vier Gespräche in fester Reihenfolge:

1. Nur Gespräche, die zur Lage passen (Tabelle in Teil 6 des Verlaufs).
2. Davon zuerst die, deren Fähigkeit `rollen` für den Spieler vorsieht (Wiederholung, Nachprüfung, Neues).
3. Der Spieler wird je Besuch zwei- bis dreimal gefragt, Teil 4 mitgezählt. Die erste Frage an ihn trägt den Namen, wenn ein Gast am Tisch sitzt (N163).
4. Zwischen zwei Fragen an den Spieler liegt mindestens eine Zeile von jemand anderem.
5. Dieselbe Fassung eines Gesprächs kommt nicht in zwei Besuchen hintereinander.

Die Wertung der Antworten folgt Abschnitt 6: Die erste Antwort zählt, danach zählt die fragende Figur laut nach. Eine Nachfrage gibt es nicht (Entscheidung N73).

### 13.5 Was sich das Spiel merkt

Im Lernstand Version 3 kommt unter `welt` dazu:

```js
welt.picknick = {
  letzte: { tag: '2026-12-02', essen: 'kekse', spieler: 6, eule: 4, gast: 4, gastId: 'hase' },
  fassungen: { ankommen: 'A', decke: 'C', '6c': 'B' },   // zuletzt gespielte Fassung je Teil
};
```

- „Gestern hattest du weniger“ fällt nur, wenn `letzte.tag` der vorige Kalendertag ist und der Angesprochene damals weniger hatte als der Sprecher. Liegt der Besuch länger zurück, heißt es „Letztes Mal“. Gibt es keinen Eintrag, entfällt der Satz.
- Kekse und Weintrauben wechseln: nie dreimal hintereinander dasselbe.
- Wer die Decke trägt und ob ein Gast dabei ist, lost das Spiel je Besuch aus. Ob der Gast am Ende mitkommt oder heimgeht, ebenfalls. Niemand bleibt auf der Wiese zurück.

### 13.6 Form des Skripts

Ein Teil mit Fassungen sieht so aus. Die Regeln für Zeilen aus Abschnitt 5 gelten unverändert.

```js
// js/stationen/picknick/teile/ankommen.js
export default {
  teil: 'ankommen',
  fassungen: {
    A: [ zeile('gast', 'ankommen.A1'), zeile('spieler', 'ankommen.A2'), zeile('eule', 'ankommen.A3') ],
    B: [ /* ... */ ],
  },
  ohneGast: { A: ['spieler', 'eule'] },   // wer die Zeile des Gasts übernimmt oder dass sie entfällt
};
```

Jeder Satz aus dem Verlauf steht wörtlich in `js/stationen/picknick/saetze.js`. Ein Test vergleicht die Sätze dort mit `docs/picknick-verlauf.md`, damit beim Bau kein Satz verändert wird.

## 14. Die Kreuzung und der ganze Tag (Paket Q5)

![Der Gast wartet auf der Bank](bilder/q5/1-gast-auf-der-bank.png)

### 14.1 Darstellung

Die Kreuzung ist 20 Felder breit und 9 hoch und hat nur eine Ansicht. Von links nach rechts: die Reihe mit Eule, Spieler und Gast, die Bank, der Wegweiser. Die vier Schilder sind 2,7 mal 1,6 Felder groß, bei 800×360 also mindestens 60 Pixel, und tragen ein Bild des Ziels. Die beiden linken zeigen nach links (Haus, Teich), die beiden rechten nach rechts (Wiese, Spielplatz). Noch nicht gebaute Ziele sind grau.

Die Eule kann gähnen (Geste `gaehnen`): Flügel vor dem Schnabel, danach bleiben die Lider halb geschlossen.

### 14.2 Der Tag

`js/quer/tageslauf.js` ruft `spieleTag` aus `js/tag.js` mit der neuen Bühne auf. Die Regeln aus Abschnitt 8 bleiben unverändert. `js/stationen/kreuzung/wegweiser.js` gibt ihnen das Bild:

| Regel | Bild |
| --- | --- |
| Morgen | Eule fliegt herein, Spieler läuft hinterher, der Gast steht von der Bank auf. An Tagen mit Gast läuft K1 ([Skript](skripte/K1.md)) |
| Der Spieler wählt | „[Name], wohin gehen wir?“ Die Schilder der gebauten Ziele und das Haus haben den gelben Ring. Nach 20 Sekunden bittet die Eule noch zweimal, dann ruht sie sich aus (N84) |
| Die Eule wählt | Sie fliegt zum Wegweiser, schaut auf ein Schild, sagt ihren Wunsch und „Nächstes Mal bist du dran.“ Erreichbar wird das mit der zweiten Station (Q6) |
| Gang | Das Schild leuchtet, die Eule sagt das Ziel, dann laufen alle nacheinander in seine Richtung aus dem Bild |
| Zurück | Alle kommen wieder am Wegweiser an. „Da ist wieder der Wegweiser.“ |
| Müde | Die Eule gähnt, sagt, dass sie müde ist, der Gast verabschiedet sich nach rechts, Eule und Spieler gehen nach links nach Hause. „Bis morgen.“ |
| Heim | Wählt der Spieler das Haus, gehen sie ohne Gähnen heim |

Der Stand des Tages liegt wie bisher in `stand.tag` und wird nach jedem Vorhaben gespeichert. Nach dem Neuladen steht die Gruppe wieder am Wegweiser, ohne Morgengruß und ohne K1 zum zweiten Mal.

![Wegwahl](bilder/q5/4-wohin-gehen-wir.png)

## 15. Der Teich (Paket Q6)

![Füttern](bilder/q6/1-fuettern.png)

Der Teich folgt dem freigegebenen [Verlauf](teich-verlauf.md). Er steht dort mit allen Sätzen; hier steht nur, wo was im Code liegt.

| Datei | Inhalt |
| --- | --- |
| `js/quer/kulissen/teich.js` | Bild und Orte in zwei Formen: `teich` (T1) und `graben` (T2, gespiegelt) |
| `js/quer/teichdinge.js` | Enten, Küken, Brotstück, Brotbrett, Tüte, Bretter, Fußspur |
| `js/quer/tiere.js` | `schiebe` und `pause` für die Bühne |
| `js/stationen/teich/saetze.js` | alle Sätze, wörtlich nach dem Verlauf |
| `js/stationen/teich/szene.js` | Lage, Sprechen, Fragen, Zählen, Wertung |
| `js/stationen/teich/enten.js` | Handgriffe an Enten und Brot |
| `js/stationen/teich/T1.js` | T1: Ankommen, erste Frage, Brot, Füttern, Wegschwimmen, Weitergehen |
| `js/stationen/teich/ereignisse.js` | T1, Teil 5: Landen, Schilf, Tauchen, Buchten, Küken, Schar |
| `js/stationen/teich/T2.js` | T2: Graben, Bretter ordnen, Brett wählen, Hinübergehen, Weitergehen |

Zum Ausprobieren: `?quer=T1` und `?quer=T2` spielen einen Besuch allein. Mit `&stelle=T1.zerlegen` gehört dieser Schritt dem Spieler, mit `&frage=Z16·Vo` in dieser Variante. Im ganzen Tag ist das Schild zum Teich nicht mehr grau; die Eule wünscht sich den Teich, wenn dort etwas zu lernen ist.

![Über den Graben](bilder/q6/5-hinueber.png)

## 16. Der Bach (Paket Q7)

![Geländer](bilder/q7/1-gelaender.png)

Der Bach folgt dem freigegebenen [Verlauf](bach-verlauf.md). Dort stehen die Sätze und in Abschnitt 4, wo der Bau vom Entwurf abweicht; hier steht nur, wo was im Code liegt.

| Datei | Inhalt |
| --- | --- |
| `js/quer/kulissen/bach.js` | Bild und Orte: Ufer, Brücke mit Boden und Geländer, Kiste mit Plan, Treppe, Ablagen |
| `js/quer/bachdinge.js` | Latten (Farbe, Kopf, Punkte), halbe Latten, Pfosten, Bretter, Kiste, Tücher zum Sortieren |
| `js/stationen/bach/saetze.js` | alle Sätze |
| `js/stationen/bach/szene.js` | Lage, Gedächtnis, Wahl des kaputten Teils, Hinauf- und Hinabsteigen |
| `js/stationen/bach/boden.js` | Boden: messen, Brett wählen, einbauen |
| `js/stationen/bach/gelaender.js` | Geländer: Sortieren und die neun Fassungen, die wackelnde Latte |
| `js/stationen/bach/treppe.js` | Treppe: aufstellen, vergleichen, prüfen |
| `js/stationen/bach/W1.js` | der Besuch: Ankommen, Kiste, Reparieren, Hinübergehen, Weitergehen; dazu die heile Brücke |

Zum Ausprobieren: `?quer=W1` spielt einen Besuch allein, `&stelle=W1.treppe` gibt dem Spieler diesen Schritt, `&frage=M2·Pr` legt die Variante fest.

![Boden](bilder/q7/2-boden.png)

![Treppe](bilder/q7/3-treppe.png)

![Hinüber](bilder/q7/4-hinueber.png)

## 17. Die zehn Tiere (Paket „Tiere“)

![Die zehn Tiere](bilder/tiere/1-reihe.png)

Die Tiere folgen den freigegebenen [Tierprofilen](tierprofile.md). Dort steht in Abschnitt 6, was gebaut ist und was mit dem Spielplatz kommt; hier steht nur, wo was im Code liegt.

| Datei | Inhalt |
| --- | --- |
| `js/besetzung.js` | die neun Tiere mit Namen, Höhe, Wesen; Reihen für Größe und Gewicht; wer der Spieler ist (`besetze`, `tier`, `mitSpieler`) |
| `js/quer/figuren.js` | alle zehn Zeichnungen von vorn (`FIG`) und von hinten (`RUECKEN`), Maße und `MASSSTAB` |
| `js/stimmen.js` | zehn Stimmen, `verschieden` und `klingtAnders` |
| `js/tageszustand.js` | `gaesteNeubau`: wer mit dem Spieler mitkommen kann |
| `js/quer/rahmen.js` | die Wahl des Tiers beim Anlegen und im Eltern-Blick |
| `js/quer/schaukasten.js` | zwei Seiten, weil zehn Figuren nicht in eine Reihe passen (`?quer=buehne&tiere=2`) |

Zum Ausprobieren: `?quer=T1&gast=baer` legt den Gast fest. Das Tier des Spielers wählt man im Startbild.

![Von hinten](bilder/tiere/2-von-hinten.png)

![Die Maus am Teich, der Bär als Gast](bilder/tiere/4-teich.png)

## 18. Der Spielplatz, Teil 1 (Paket Q8)

![Die Schlange an der Rutsche](bilder/q8/1-rutsche.png)

Gebaut nach dem freigegebenen [Verlauf](spielplatz-verlauf.md): der Platz, S1 „Rutsche“ und S3 „Hüpfkästchen“, dazu der Weg über den Bach. S2 „Eiswagen“ und S4 „Wippe und Sandkasten“ mit der Messlatte stehen in Abschnitt 19.

| Datei | Inhalt |
| --- | --- |
| `js/quer/kulissen/spielplatz.js` | der Platz in zwei Formen (`rutsche`, `huepfen`), alle Orte |
| `js/quer/spielplatzdinge.js` | Stein und Blatt |
| `js/stationen/spielplatz/saetze.js` | alle Sätze, `r.*` für die Rutsche, `h.*` für das Hüpfkästchen |
| `js/stationen/spielplatz/szene.js` | Lage, Spielplatzkinder, die letzten Sätze und der Weg hinaus |
| `js/stationen/spielplatz/S1.js` | die Schlange: anstellen, drei Ereignisse beim Warten, rutschen, noch einmal |
| `js/stationen/spielplatz/S3.js` | Würfe bis zur Zehn, acht Fragen (`FRAGEN`), Laub |
| `js/stationen/bach/W1.js` | neu: `zurueck`, der Rückweg von rechts nach links |
| `js/quer/tageslauf.js` | `SPIELPLATZ`, `JE_BESUCH`, die Gänge über die Brücke |

Was bewusst anders ist als im Verlauf: Statt „der Erste“ und „der Vierte“ heißt es „vorne“ und „an vierter Stelle“, weil in der Schlange auch die Katze und die Maus stehen. Die Stelle zum Anstellen tippt der Spieler an; ziehen lässt sich eine Figur noch nicht.

Zum Ausprobieren: `?quer=S1` und `?quer=S3`, mit `&stelle=S1.kommen` oder `&stelle=S3.laub&frage=Z18·An` für eine bestimmte Frage, mit `&gast=maus` für den Gast.

![Das Hüpfkästchen mit Stein](bilder/q8/2-huepfkaestchen.png)

## 19. Der Spielplatz, Teil 2 (Paket Q8)

![Der Eiswagen mit dem Bären](bilder/q8/3-eiswagen.png)

Gebaut nach dem freigegebenen [Verlauf](spielplatz-verlauf.md): S2 „Eiswagen“ und S4 „Wippe und Sandkasten“ mit der Messlatte. Damit sind alle vier Vorhaben des Spielplatzes im Tag, je Besuch zwei bis drei davon.

| Datei | Inhalt |
| --- | --- |
| `js/quer/kulissen/spielplatz.js` | zwei weitere Formen (`eis`, `wippe`) mit ihren Orten |
| `js/quer/spielplatzdinge.js` | Eis, Kugel, Sorte, Eiswagen, Tafel, Zettel, Serviette, Wippe, Eimer, Schaufel, Form, Sandkuchen, Sandburg, Sandberg |
| `js/stationen/spielplatz/saetze.js` | `e.*` für den Eiswagen, `w.*` für Wippe, Messlatte und Sand |
| `js/stationen/spielplatz/S2.js` | der Wagen kommt, Nummer ziehen und warten (`WARTEN`), bestellen (`BESTELLEN`), auf der Bank essen, der Wagen fährt weiter |
| `js/stationen/spielplatz/S4.js` | wippen, messen, Sandkuchen backen (`SCHUETTEN`), frei bauen (`BAUTEN`), Kuchen verteilen |

Am Eiswagen stehen zwei Spielplatzkinder vor der Gruppe. Die Tafel zählt hoch, während sie ihr Eis bekommen. Der Spieler wählt seine Sorte frei; das ist keine Rechenfrage. Auf der Wippe sitzt der Gast links, der Spieler rechts, und beide Sitze lassen sich antippen. Im Sand passt der kleine Eimer viermal in die Form, der große zweimal.

Was bewusst anders ist als im Verlauf: Der Verkäufer trägt keine Schürze. Wie in Teil 1 heißt es „an vierter Stelle“ statt „der Vierte“. Die Messlatte steht bei der Wippe (N112).

Zum Ausprobieren: `?quer=S2` und `?quer=S4`, mit `&gaeste=1&gast=hase`, mit `&stelle=S2.kugeln&frage=Z12·Vo` oder `&stelle=S4.messlatte` für einen bestimmten Schritt.

![Die Wippe, daneben Messlatte und Sandkasten](bilder/q8/4-wippe.png)

## 20. Das Zuhause, Teil 1: die Küche (Paket Q10)

![Eier holen nach dem Rezept](bilder/q10/1-backen.png)

Gebaut nach dem freigegebenen [Verlauf](zuhause-verlauf.md): die Küche, H3 „Kuchen backen“ und H1 „Essen“. H2 „Kinderzimmer aufräumen“ mit dem Versteckspiel steht in Abschnitt 21.

| Datei | Inhalt |
| --- | --- |
| `js/quer/kulissen/zuhause.js` | die Küche: Rückwand, Tür, Tisch mit fünf Plätzen, alle Orte |
| `js/quer/hausdinge.js` | Ei, Eierkarton, Rezept, Schüssel, Backform, Kuchenstück, Topf, voller Teller, Serviette, Stuhl, Tür, Wasserstrahl, Ofenlicht |
| `js/stationen/zuhause/saetze.js` | alle Sätze: `b.*` Backen, `t.*` Essen, `z.*` Kommen und Gehen |
| `js/stationen/zuhause/szene.js` | Lage, Tür, Händewaschen und die Frage am Ende (`schluss`) |
| `js/stationen/zuhause/H3.js` | Eier holen (`HOLEN`), wie viele noch im Karton sind (`NOCH`), zu wenige Eier, zwei Kartons, aufschlagen, Ofen |
| `js/stationen/zuhause/H1.js` | Teller (`TELLER`), Stühle, Löffel (`LOEFFEL`), Servietten, Klingel, Essen (`ESSEN`), Kuchen teilen (`KUCHEN`), abräumen |
| `js/quer/tageslauf.js`, `js/tag.js` | `ZUHAUSE`, `ZULETZT`, die Antwort auf „noch einmal raus?“ |

Das Rezept zeigt bis fünf gemalte Eier, darüber nur die Ziffer. Reichen die Eier nicht, holt die Eule einen zweiten Karton aus dem Kühlschrank. Den Ofen fasst nur die Eule an. Was vom Verlauf abweicht, steht dort in Abschnitt 8.

Zum Ausprobieren: `?quer=H3` und `?quer=H1`, mit `&gaeste=1&gast=hase`, mit `&stelle=H3.reichen`, `&stelle=H1.klingel` oder `&stelle=H1.kuchen&frage=Z12·Ma` für einen bestimmten Schritt.

![Der Tisch ist gedeckt, der Besuch ist da](bilder/q10/2-essen.png)

## 21. Das Zuhause, Teil 2: das Kinderzimmer (Paket Q10)

![Spielsachen in die Kisten](bilder/q10/3-aufraeumen.png)

Gebaut nach dem freigegebenen [Verlauf](zuhause-verlauf.md), Abschnitt 4: H2 „Kinderzimmer aufräumen“ mit dem Versteckspiel.

| Datei | Inhalt |
| --- | --- |
| `js/quer/kulissen/zuhause.js` | das Kinderzimmer (`zimmerstelle`, `ZIMMER`, `VERSTECKE`): Bett, Regal, Fenster mit Vorhang, Zelt, Kiste, Teppich, Deko, alle Orte |
| `js/quer/hausdinge.js` | Spielzeug in drei Sorten (`SORTEN`), Kisten mit Bild, Klötze (`FORMEN`), Formenbox, fünf Bücher (`BUECHER`), Ball, Teddy |
| `js/stationen/zuhause/saetze.js` | dazu `a.*` Aufräumen und `v.*` Verstecken |
| `js/stationen/zuhause/H2.js` | Kisten (`KISTEN`), Formenbox (`BOX`), Bücher (`BUCH`), Ball und Teddy (`LAGE`), Verstecken (`SUCHEN`) |
| `js/quer/tageslauf.js`, `js/tag.js` | `ZUHAUSE.H2`, die geordnete Reihe `ZULETZT` |

Der Spieler zieht Spielsachen in die Kisten, Klötze auf die Löcher, Bücher auf die Plätze im Regal, den Ball unter das Bett und den Teddy zwischen die Kissen. Was falsch liegt, legen Gast oder Eule um und sagen, was man sieht. Beim Verstecken drehen sich Eule und Spieler weg, die Eule zählt bis drei, und der Gast läuft in sein Versteck. Danach versteckt sich der Spieler, wo er mag. Was vom Verlauf abweicht, steht dort in Abschnitt 9.

Zum Ausprobieren: `?quer=H2&gaeste=1&gast=hase`, mit `&stelle=H2.buecher&frage=G2·Ma` für einen bestimmten Schritt.

![Verstecken: Wo ist der Gast?](bilder/q10/4-verstecken.png)

## 22. Das Baumhaus (Paket Q11)

![Erst aufräumen](bilder/q11/1-aufraeumen.png)

Gebaut nach dem freigegebenen [Verlauf](baumhaus-verlauf.md): die Einladung, B1 „erst aufräumen“, B2 „spielen und danach“ und die drei Spiele.

| Datei | Inhalt |
| --- | --- |
| `js/quer/kulissen/baumhaus.js` | das Baumhaus: Nest, Regal, Fenster mit Fernrohr, Lichterkette, Luke mit Leiter, Teppich, alle Orte |
| `js/quer/baumhausdinge.js` | Kugel, Automat, Dose, Kugelbahn, Memorykarte, Perle, Schnur, Tuch, Beutel, Stern, Kiste |
| `js/stationen/baumhaus/saetze.js` | alle Sätze |
| `js/stationen/baumhaus/szene.js` | Lage, Hinaufklettern, Kiste holen und wegräumen, Abschied |
| `js/stationen/baumhaus/spiele.js` | Kugelautomat, Memory, Perlen verstecken |
| `js/stationen/baumhaus/B1.js`, `B2.js` | Aufräumen davor (`KISTEN`, `REGAL`, eine Kugel fehlt), Spielwahl und Gespräch danach |
| `js/stationen/kreuzung/wegweiser.js`, `js/quer/tageslauf.js` | die Einladung (`einladen`, `gehHeim`) und der Besuch am Ende des Tages (`BAUMHAUS`) |

Im Baumhaus sind nur Eule und Spieler. Wer die Leiter heraufkommt, taucht hinter einem Stück Boden auf, das in der Ebene `vorn` liegt. Was vom Verlauf abweicht, steht dort in Abschnitt 10.

Zum Ausprobieren: `?quer=B1` und `?quer=B2`, mit `&spiel=kugeln`, `&spiel=memory` oder `&spiel=perlen`.

![Der Kugelautomat](bilder/q11/2-kugelautomat.png)

![Perlen verstecken](bilder/q11/3-perlen.png)

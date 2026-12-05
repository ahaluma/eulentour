# Architektur

Wie der Code aufgebaut ist und wie die Teile zusammenspielen. Für das Modell dahinter siehe [Spielwelt](spielwelt.md) und [Lernmodell](lernmodell.md); wie man eine Station baut, steht im [Leitfaden](../CONTRIBUTING.md#eine-station-bauen).

## Technik in Kürze

- Statisches HTML, CSS und JavaScript als ES-Module, ohne Build-Schritt, ohne Framework, ohne Abhängigkeiten. Node.js ab 22 nur für Tests und Werkzeuge.
- Läuft auf jedem statischen Webserver. `index.html` lädt `css/quer.css`, `css/schule.css` und `js/los.js`, das `starte()` aus `js/quer/rahmen.js` aufruft.
- Web-App mit `eulentour.webmanifest` (Vollbild; das Querformat hält der Rahmen fest, Elternseiten und Heft der Schule stehen hochkant) und Service Worker `sw.js` für das Spiel ohne Netz.
- Bilder sind SVG, als Text im Code erzeugt. Schriften liegen in `schrift/`. Ton kommt aus der Web Speech API des Geräts.

## Verzeichnisse

```
index.html, css/quer.css, css/schule.css, sw.js, eulentour.webmanifest, symbol/, schrift/
inhalt/            Daten: Fähigkeiten, Fragen, Wörter, die Welt (welt.js); modell/ das Datenmodell
                   (docs/datenmodell.md); orte/ sind Daten des ersten Prototyps
js/                Rechenkern und Tag, rein: steuerung, ankerprobe, zustandsbaum, lernstand, einstufung,
                   schaetzung, verlauf, auswahl, weltwahl, tageszustand, tag, profil, kinder, baumhaus,
                   grussmuster, froschname, geschichte, besetzung, stimmen, sprache, sprachgruppe, bericht,
                   uebersicht; dazu speicher (localStorage) und los (Einstieg der Seite)
js/skript/         Ablauf eines Besuchs, Besetzung einer Stelle, Sätze, Grüße, Redeanteil, Prüfer, rein
js/stationen/      je Platz ein Ordner mit Rahmen, Skripten, Szene-Hilfen und Sätzen; erstklasse*.js, raetsel.js
js/schule/         die Schule (Modus „Klasse 3“): Aufgaben, Noten, Klasse, Spiele rein; schule.js und einstieg.js mit DOM
js/quer/           alles mit DOM: Bühne, Eingabe, Blasen, Sprecher, Figuren, Dinge, Kulissen, Rahmen, Tageslauf
werkzeuge/         Inhaltsprüfung, Simulationen, Redeanteile, Beispielbericht, Symbol
test/              node --test; hilfen.mjs enthält die Attrappe der Bühne
docs/              diese Dokumente
```

## Schichten

```
┌────────────────────────────────────────────────────────────────────────────┐
│ Rahmen (js/quer/rahmen.js): Start, Profil, Eltern-Blick, Papierknöpfe      │  DOM
│ Tageslauf (js/quer/tageslauf.js): verbindet Tag, Stationen und Bühne       │
├────────────────────────────────────────────────────────────────────────────┤
│ Bühne (js/quer/buehne.js + eingabe, blasen, tiere, grussreihe, sprechen)   │  DOM
│ Kulissen (js/quer/kulissen/), Bilder (figuren.js, *dinge.js)               │  SVG als Text
├────────────────────────────────────────────────────────────────────────────┤
│ Stationen (js/stationen/<platz>/): Rahmen, Skripte, Szene-Hilfen, Sätze    │  kein DOM
│ Besuch (js/skript/ablauf.js), Stelle, Besetzung, Sätze, Redeanteil         │  kein DOM
├────────────────────────────────────────────────────────────────────────────┤
│ Tag (js/tag.js), Tageszustand, Weltwahl, Auswahl                           │  rein
│ Steuerung (js/steuerung.js): Ziele, Wissensstand, Ankerprobe               │  rein
│ Lernstand, Einstufung, Schätzung, Verlauf, Profil                          │  rein
├────────────────────────────────────────────────────────────────────────────┤
│ Inhalt (inhalt/): Fähigkeiten, Fragen, Wörter, Welt, Datenmodell (modell/) │  Daten
└────────────────────────────────────────────────────────────────────────────┘
```

Feste Regeln:

1. **Rein heißt rein.** Rechenkern, Tag und Auswahl fassen weder DOM noch Speicher an. Sie bekommen `inhalt`, `stand`, Zeit (`jetzt`) und Zufall (`zufall`) hereingereicht und sind dadurch in Node testbar.
2. **Skripte kennen die Bühne nur über ihre Schnittstelle.** Stationen rufen nur Methoden aus `SCHNITTSTELLE` (`js/quer/buehne.js`). Die Attrappe in `test/hilfen.mjs` hat genau dieselben Methoden, zeichnet nichts und spielt Eingaben ab.
3. **Skripte kennen weder Lernstand noch Auswahl.** Was eine Stelle braucht, kommt als Kontext (`perspektive`, `raum`, `wer`, `fehlerDerEule`, `vormachen` …).
4. **Die Lage ist die einzige Wahrheit über die Szene.** Jede Station führt ihren Zustand in `lage` (etwa `lage.pk` im Picknick, `lage.t` am Teich). Die Bühne zeigt nur, was die Lage sagt.
5. **Feste IDs.** IDs von Fähigkeiten, Plätzen, Vorhaben und Schritten ändern sich nie, weil der Lernstand an ihnen hängt.
6. **Sätze nur über Schlüssel.** Skripte sagen Schlüssel, nie Text ([Sprache](sprache.md#satzregeln)).

## Ein Tag im Code

```
Rahmen.beginne()
 └─ spieleTagQuer()                      js/quer/tageslauf.js
     ├─ tagFuerNeubau()                  höchstens ein Gast, an einem von vier Tagen keiner
     ├─ merkeGruesse()                   Grußmuster verteilen
     ├─ new Wegweiser()                  Bild der Kreuzung, Wahl, Gang, müde, heim, Einladung
     └─ spieleTag()                      js/tag.js: die Regeln des Tages
         ├─ waehleVorhaben()             js/weltwahl.js: Vorhaben, Rollen, Lauf
         ├─ spiele() ─► spieleVorhaben() js/skript/ablauf.js: ein Besuch auf der Bühne
         │                └─ werte(), rechneEin(), rechneBegriff()   Lernstand und Schätzung
         ├─ merkeLauf(), zaehleZeit()    js/tageszustand.js
         ├─ naechsterGang()              Kind oder Eule wählt, zurück, nichts mehr
         └─ schluss()                    müde oder heim, merkeWarten(), ladeEin()
     └─ Baumhaus (B1/B2), wenn eingeladen
```

`spieleTag` gibt `heim`, `muede`, `baumhaus`, `weg` (das Kind hat die Seite verlassen) oder `pause` (lange Stille) zurück. Bei `weg` und `pause` bleibt der Tag offen und geht beim nächsten Aufruf am Wegweiser weiter. Nach jedem Vorhaben wird gespeichert.

## Ein Besuch

```js
spieleVorhaben({ inhalt, stand, tag, vorhaben, rollen, lauf, buehne, skript, rahmen, sichere, jetzt, zufall, gebaut, streng })
  → { ende: 'fertig' | 'pause' | 'weg', ergebnisse: [{ schritt, key, perspektive, r, art, folge }] }
```

Der `Besuch` (`js/skript/ablauf.js`) spielt den Rahmen der Station von der Ankunft bis zum Abschied: `anfang(lage)`, `aufbau(b, lage)`, die Teile in Reihenfolge, `ende(lage)`. Er wählt und füllt Sätze, setzt die Anrede, verteilt Sätze zwischen Eule und Gast, mischt das Begrüßungs-Rätsel dazu, misst Antwortzeiten, wertet Antworten (`werte`, `rechneEin`, `rechneBegriff`) und merkt sich, was im Besuch geschah (`lage.besuch`). Er erzwingt beim Laufen die Regeln einer Zeile: eine Figur je Zeile, keine leere Reaktion, erst sehen, dann sagen. Mit `streng` (Tests) wirft ein Regelbruch, sonst wird er nur gemeldet.

### Zwei Formate von Stationen

**Verlauf-Format** (alle Stationen im Tag): Der Rahmen hat Teile, jeder Teil ist eine Funktion `teil(id, async (k, lage) => …)`. Das Skript des Vorhabens ist leer (`{ id, ersetzt: [], lagen: {}, saetze: {} }`); die Fragen stellt die Station selbst über Hilfen in ihrer `szene.js` (`frage`, `sagt`, `zaehle`, `alleGehen` …) und wertet mit `werteAntwort`.

```js
export default {
  platz: 'teich', saetze,
  anfang(lage, besuch) { lage.t = neueLage(lage, besuch, FASSUNGEN); … },
  async aufbau(b, lage) { await b.zeigeStation(teichstelle(…)); … },
  teile: [teil('ankommen', ankommen), teil('erste', erste), …, teil('weiter', weiter)],
  ende(lage) { if (…) throw new Error('Am Ende liegt noch Brot …'); },
};
```

**Lagen-Format** (P1, P2a bis P2d, nur einzeln): Der Rahmen `js/stationen/picknick/rahmen.js` hat Teile aus Zeilen in Kurzform. Ein Skript ersetzt Teile durch ausführliche Lagen. Eine Zeile hat `wer`, `tu`, `sagt`, `reaktion`, `danach`; eine Stelle hat `stelle` (Schritt-ID), `frage`, `bitte`, die Zweige `eule`, `a` bis `e` und optional `kannGast`, `gast`, `vormachen`, `folgen`. `js/skript/pruefer.js` prüft dieses Format, ohne es zu spielen. Das Picknick PK nutzt den Rahmen mit Zeilen, deren Teile aus Fassungen gebaut werden (`teile/bau.js`), und Gespräche als Zeilen mit `gespraech`.

## Die Bühne

`Buehne` (`js/quer/buehne.js`) zeichnet eine Szene in einem SVG (`viewBox 0 0 1600 900`) mit festen Ebenen. Kulissen (`js/quer/kulissen/`) liefern Hintergrund, Orte und Maße einer Station. Orte heißen in Skripten als Wort (`sitz:hase`, `platz:hase:becher`, `tablett:7`, `ente:weit:3`, `muell` …); die Kulisse rechnet daraus die Stelle.

Die Schnittstelle (`SCHNITTSTELLE`):

| Gruppe | Methoden |
| --- | --- |
| Szene | `zeigeStation`, `setzeFigur`, `stelleVorrat`, `raeumeAntworten`, `ansicht`, `pause` |
| Bewegen | `geheZu`, `fliegeZu`, `schaue`, `geste`, `dreheUm`, `gleite`, `schiebe` |
| Dinge | `nimm`, `trage`, `lege`, `rutscheZurueck`, `leuchte`, `oeffne`, `iss`, `decke`, `husche`, `zeigeBild`, `hole`, `packe`, `wandle` |
| Sprechen | `sag`, `gastSagt`, `denkt`, `stille`, `zaehleLaut` |
| Zeigen | `zeigeTipp` |
| Eingabe | `karten`, `daumen`, `weiter`, `tippe`, `ziehe` |
| Begrüßungs-Rätsel | `gesichter`, `zeigeReihe`, `fuelleReihe`, `raeumeReihe` |

Die Bühne meldet einen Abbruch über `buehne.raus` (`'weg'` oder `'pause'`); der Besuch hört vor dem nächsten Aufruf auf. Zeit läuft über `takt` (`js/quer/werkzeug.js`): `tempo` (1 echt, 0,03 mit `?schnell`), `pausen` und `warten` aus dem Spielfluss.

## Daten und Speicher

### Schlüssel im `localStorage`

| Schlüssel | Inhalt |
| --- | --- |
| `eulentour-v3` | alles, was das Spiel heute liest und schreibt |
| `eulentour`, `eulentour-alt` | Stand des ersten Prototyps und eine Sicherungskopie; werden vom Spiel nicht mehr gelesen |

Laden verzeiht: Was `ladeNeubau` nicht versteht, gilt als „kein Stand“, und das Spiel beginnt leer. Ist kein Speicher da (privater Modus), läuft das Spiel weiter und merkt sich nichts.

### Gerätedaten

```js
{ version: 3,
  profile: [                       // bis zu sechs Kinder (js/kinder.js)
    { stand, minuten },            // ein Kind der Eulenwelt
    { schule, stand?, minuten } ], // ein Schulkind (docs/schule.md); stand ist seine Vorschule bei der Eule
  eltern: { stand } | null,        // Spielstand im Elternmodus, getrennt von den Kindern
  elternSchule: { … } | null,      // Notenheft der Eltern in der Schule (docs/schule.md), getrennt von den Kindern
  einstellungen: { minuten: 10, untertitel: false, zeitlimit: true, lautstaerke: 1 } }
```

Ein Stand aus der Zeit mit einem Kind je Gerät, mit dem Schulkind unter `schule`, wird beim Laden ein Kind in `profile`. `einstellungen.minuten` ist nur noch der Vorschlag beim Anlegen.

### Der Lernstand, Version 3

```js
{ version: 3,
  profil: { name, figur, alter, angelegt, geschlecht?, sprache?, eltern?, zaehltBis?, eingestuft,
            gezeigt: { schritte: {}, bewegungen: { tippen: true, … } },
            baumhaus: { tag, folge, nr, paare, ziel, kette } },
  stand: { 'Z5@3': { perspektiven, gelungen, gemeistert, angenommen, vorgemacht, wiederholung }, … },
  schaetzung: { bereiche: { zahl: { staerke, n, zuletzt }, …, begriffe }, tempo: { ms, proben },
                sprache: { bitten, nochmal }, letzte: [{ r, ms }], woerter: { mehr: { n, r } }, angelegt },
  verlauf: { beginn, tage: [{ d, a, r, zeit, s, n, tempo, sicher }], zuletzt },
  tag: { datum, gaeste, platz, besucht, gespielt, geuebt, amZug, eulenwahlen, spielzeit,
         muede, beendet, verlauf, ohneAntwort, neubau },
  welt: { besuche, kindWahlen, zuletzt, laeufe, wartet, bruecke,
          bach, teich, spielplatz, zuhause, picknick, kreuzung, baumhaus, froschname, geschichte, gruendlich },
          // gruendlich: { geschichte, verzaehlt: { gesagt, seit }, gaeste, zuletzt } (js/gruendlich.js)
          // baumhaus: { fassungen, tafeln: { kugeln: { eule, ich }, memory: { … }, perlen: { … } } }
  gruesse: { tiere: { … Muster und Zähler je Tier … }, raetsel: { tag, heute, chancen, selbst, ahnung, verdacht } },
  saetze: { '<Schlüssel>': { n, zuletzt } },
  wissen: { 'Z6-5': [{ r: 1, p: 'Er', tag: '2026-12-04' }, …] },   // Steuerung: die letzten 8 Antworten je Fähigkeit
  anker: { zaehlen: { unten, oben }, zahlwortreihe: { unten, oben } }, // Steuerung: Stand der Ankerprobe
  sitzungen: [] }
```

`profil.zaehltBis` (3, 5, 10 oder 20) ist der freiwillige Starthinweis der Eltern für die Ankerprobe ([A59](entscheidungen.md#lernmodell)); fehlt er, beginnt die Probe beim Alter. `wissen` und `anker` gehören zur [Steuerung](steuerung.md) und nutzen die Fähigkeiten des neuen Datenmodells. Sie kamen ohne neue Version dazu, weil sie nur ergänzen: Fehlen sie in einem älteren Stand, beginnen sie leer.

Einen alten Stand migriert das Spiel nicht: Ein Stand mit anderer Version gilt als „kein Stand“.

## Ohne Netz

`sw.js` legt beim ersten Besuch alle Dateien des Spiels in einen Vorrat (`VORRAT = 'eulentour-<Nummer>'`). Mit Netz kommt jede Datei frisch und erneuert den Vorrat; ohne Netz oder nach drei Sekunden Warten kommt sie aus dem Vorrat. `test/ohne-netz.test.mjs` prüft, dass die Dateiliste vollständig ist. Wer eine Datei hinzufügt oder entfernt, trägt sie in `DATEIEN` ein und zählt die Nummer des Vorrats hoch.

## Suchmaschinen

Das Spiel liegt auf GitHub Pages unter `https://ahaluma.github.io/eulentour/`. Damit Suchmaschinen es finden und richtig beschreiben, trägt `index.html` einen Titel mit dem, was das Spiel ist, eine Beschreibung, `lang="de"`, eine kanonische Adresse, Open-Graph-Angaben für die Vorschau beim Teilen und strukturierte Daten (`WebApplication`, kostenlos, für Kinder von 3 bis 6). Weil die Seite erst mit JavaScript etwas zeigt, steht in `<noscript>` ein kurzer Text über das Spiel. Die kanonische Adresse ist immer die Startseite, damit die Schalter unten (`?quer=…`) nicht als eigene Seiten gelten.

`sitemap.xml` nennt nur die Startseite. `robots.txt` erlaubt alles; Suchmaschinen lesen sie aber nur an der Wurzel der Domain, unter `/eulentour/` wirkt sie erst mit einer eigenen Domain. Beide sind keine Dateien des Spiels und stehen deshalb nicht in `DATEIEN` in `sw.js`. Zieht das Spiel um, ändern sich die Adressen in `index.html`, `robots.txt` und `sitemap.xml` mit.

## Schalter in der Adresse

| Schalter | Wirkung |
| --- | --- |
| `?quer=<ID>` | einen Besuch einzeln spielen: `picknick`, `T1`, `T2`, `W1`, `S1`–`S4`, `H1`–`H3`, `B1`, `B2`, `P1`, `P2a`–`P2d` |
| `?quer=schule` | eine Stunde in der Schule ([Schule](schule.md)); ohne Schulkind mit einem Probestand, der nicht bleibt |
| `?quer=buehne` | Schaukasten: jede Figur, Geste, jedes Ding und je Figur ein Probesatz (`&zeige=dinge`, `&tiere=2`) |
| `?stelle=<Schritt>&frage=<Variante>` | genau diese Stelle gehört dem Spieler, etwa `?quer=T1&stelle=T1.landen&frage=Z16·Vo` |
| `?gaeste=<n>`, `?gast=<tier>` | so viele Gäste, oder dieser Gast; `?gaeste=0` ohne Gast |
| `?spiel=memory` | das Spiel im Baumhaus festlegen (`kugeln`, `memory`, `perlen`) |
| `?schnell` | alle Wartezeiten auf 3 % (für Bots und Bildschirmfotos) |
| `?geduld` | mit `?schnell`: die Wartezeit auf den Spieler nicht kürzen |
| `?seed=7` | fester Zufall |
| `?stumm` | ohne Sprachausgabe, Sätze stehen zum Lesen da |
| `?ohnevorrat` | ohne Service Worker |

Mit `?schnell`, `?quer=buehne`, `?quer=schule` oder `?stelle` hängt der Rahmen als `globalThis.eulentour` an der Seite, damit ein Bot ihn steuern kann.

## Altlasten

Reste aus dem ersten Prototyp und der Umbauzeit, die noch im Code stehen. Sie stören nicht, sind aber Kandidaten zum Aufräumen:

- `inhalt/orte/` (sieben Orte des ersten Prototyps) und `inhalt.orte`: werden noch von `werkzeuge/pruefe-inhalt.mjs`, `vorschlag` in `js/auswahl.js` und einigen Tests gelesen, vom Spiel aber nicht gebraucht.
- `waehle` und `vorschlag` in `js/auswahl.js`: die Auswahl des ersten Prototyps. Das Spiel nutzt aus `auswahl.js` nur `kandidaten`, `proben` und `erfolgsquote` (über `js/weltwahl.js`).
- `VERSION = 2`, `neuerStand`, `zieheUm`, `lade` und `speichere` in `js/lernstand.js` und `js/speicher.js`: der Stand des ersten Prototyps. Das Spiel liest und schreibt nur Version 3.
- `js/geschichte.js` (Geschichten aus Bausteinen, `GAESTE`, `FIGUREN`): `beginneTag` zieht noch eine Geschichte, der Tag des Spiels überschreibt Gäste und Anlass aber in `tagFuerNeubau`.
- `neueEinstufung` in `js/einstufung.js`: die Keks-Einstufung, nur noch in P2a.
- Die Vorhaben P1, P2a bis P2d mit dem Lagen-Format und `js/stationen/index.js` (`GEBAUT`): laufen nur einzeln.
- Der Ruhebild-Zweig mit der alten Wiese in `Rahmen.ruhebild`.
- Namen aus der Umbauzeit: „Neubau“ (`ladeNeubau`, `VERSION_NEUBAU`, `gaesteNeubau`, `tag.neubau`) meint das heutige Spiel.

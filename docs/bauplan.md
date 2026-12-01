# Bauplan

Dieser Bauplan legt fest, **wie das Spiel technisch aufgebaut ist**, bevor Code entsteht: Aufbau, Daten, Lernstand, die Wahl der nächsten Frage, Sitzung, Ton, Dateien, Tests und die Reihenfolge des Baus.

Grundlage sind das [Konzept](../KONZEPT.md) (vor allem 21 bis 31), die [Entscheidungen](entscheidungen.md), die [Fähigkeiten](faehigkeiten.md), die [Fragen](fragen.md), die [Situationen](situationen.md) und der [UX-Leitfaden](ux-leitfaden.md).

Alle Zahlen sind Startwerte. Simulation und erste Tests mit Kindern können sie ändern.

---

## 1. Rahmen

| Vorgabe | Umsetzung |
|---|---|
| Nur statisches HTML, CSS, JavaScript, kein Server (26) | Reine Dateien, die jeder einfache Webserver ausliefert. Kein Framework, kein Build-Schritt. JavaScript als ES-Module. |
| Flüssig auf einem günstigen Handy (27) | Szenen als SVG, kein Canvas. Start unter 1 MB, jeder Ort unter 500 KB mit Bildern und Ton. Animationen nur über CSS-Transformationen. |
| Lernstand nur auf dem Gerät, alle Regeln rechnet das Handy (28) | Speicherung im Browser (localStorage). Keine Netzwerkanfragen nach dem Laden, keine Analyse, keine Werbung. |
| Offline nutzbar | Ein Service Worker legt alle Dateien beim ersten Besuch ab. Danach läuft das Spiel ohne Internet. |
| Erweiterbar auf die Grundschule (29) | Inhalte sind Daten, getrennt vom Code. Neue Fähigkeiten, Zahlenräume und Orte kommen als Daten dazu (siehe 3). |

---

## 2. Aufbau

Das Spiel besteht aus wenigen Teilen mit klaren Aufgaben:

| Teil | Aufgabe |
|---|---|
| **Inhalt** | Fähigkeiten, Fragen, Orte und Sätze als Daten. Kein Code. |
| **Lernstand** | Speichert und berechnet pro Kind, was sicher, in Übung oder gemeistert ist. Kennt keine Orte und keine Bilder. |
| **Auswahl** | Entscheidet, welche Frage als Nächstes kommt. Liest Inhalt und Lernstand, schreibt nichts. |
| **Ortsmaschine** | Führt einen Ort aus: fester Aufbau, Handlungen, Lage. Fragt die Auswahl, was als Nächstes passiert. |
| **Ablauf** | Der feste Ablauf einer Frage aus dem UX-Leitfaden: Eule ist dran, Zeichen, Kind ist dran, Rückmeldung, Zeiten bei Stille. |
| **Eule** | Spricht Sätze, zeigt, macht vor. Setzt Sätze aus Tonbausteinen zusammen. |
| **Geschichten** | Eine Engine für alle Orte: wählt je Sitzung und Ort eine Geschichte aus den Bausteinen des Orts und liefert ihre Sätze (UX 10). Reine Rechenregel. |
| **Baumhaus** | Der geheime Ort: Regel für die Einladung und die Spiele gegen die Eule (UX 10). Schreibt nichts in den Lernstand. |
| **Bildschirme** | Start, Profilwahl, Karte, Ort, Schluss, Elternbereich. |

**Lernstand und Auswahl sind reine Rechenregeln** ohne Bildschirm. Dadurch lassen sie sich mit simulierten Kindern testen, bevor es ein Bild gibt.

---

## 3. Inhalt als Daten

### Fähigkeiten

Jede Fähigkeit aus der Fähigkeitenliste ist ein Eintrag:

```js
{
  id: "Z14",                 // bleibt für immer gleich
  bereich: "zahl",           // zahl, muster, raum, groessen
  stufe: 4,
  vorstufen: ["Z7", "Z5"],   // mit Zahlenraum, wo nötig: "Z9@5"
  perspektiven: ["Ma", "Er", "Vo", "Pr", "An"],
  zahlenraeume: [3, 5, 10],  // leer, wenn nicht zahlengebunden
  ablauf: false,             // true für Z3, Z4, Z21, M2
  kern: true,                // false für Erweiterungen
  alter: 5                   // Startwert für die Einstufung
}
```

### Fragen

Jede Frage aus der Fragenliste ist ein Eintrag mit einer **Fragevorlage**. Die Vorlage hat Platzhalter, die der Ort füllt:

```js
{
  faehigkeit: "Z17",
  perspektive: "Vo",
  antwort: "A3",             // H, A3, A2, JN
  satz: ["unter", "{verdeckt}", "sind", "{n}", "…"],
  lage: { verdeckt: true },  // was die Szene braucht
  fehler: ["n-k+1", "n-k-1", "n"]  // typische falsche Antworten für A3
}
```

### Orte

Jeder Ort beschreibt seinen festen Aufbau und seine Handlungen. Eine Handlung hat eine Voraussetzung, eine Wirkung auf die Lage und die Fragen, die danach möglich sind:

```js
{
  id: "picknick",
  aufbau: { teller: 2, korb: "kekse", serviette: true },
  dinge: { D: "Kekse", verdeckt: "die Serviette" },
  handlungen: [
    {
      id: "eule-isst",
      wenn: { tellerEule: ">=2" },
      tut: { tellerEule: "-k" },
      fragen: ["Z17·Ma", "Z17·Er", "Z17·Pr"]
    }
  ]
}
```

### Erweiterung auf die Grundschule

- **Neue Fähigkeiten** sind neue Einträge mit Vorstufen auf bestehende Fähigkeiten, etwa eine Fähigkeit „Plus mit Zeichen“ mit der Vorstufe Z16.
- **Neue Zahlenräume** (20, 100) sind neue Werte in `zahlenraeume`.
- **Neue Orte** sind neue Ortsdateien.
- **IDs ändern sich nie.** Der Lernstand hängt an ihnen.
- Der Lernstand trägt eine **Versionsnummer.** Ändert sich sein Aufbau, übersetzt eine kleine Umzugsregel den alten Stand, damit kein Kind seinen Fortschritt verliert.

---

## 4. Lernstand

### Was gespeichert wird

Pro Kind (31):

```js
{
  version: 2,                                     // Version 1 zieht beim Laden um (zieheUm)
  profil: {
    figur: "dino", alter: 4, angelegt: "2026-12-01",
    gezeigt: {                                    // was das Kind schon einmal gesehen oder gehört hat
      orte: { picknick: "s5" },                   // Sitzung, in der die Geschichte des Orts zuletzt erzählt wurde
      geschichten: { picknick: { sitzung: "s5", nr: 4, gastFolge: [], grundFolge: [], gast: "baer", grund: "ball", schluss: 0, form: 1 } }
    },                                            // dazu die eingeführten Antwortformen (UX 12)
    baumhaus: { tag: "2026-12-01", folge: ["memory", "kugeln"], nr: 3, paare: 6, ziel: 10, kette: 5 }   // Einladung, Reihenfolge der Spiele, Stufen der Spiele
  },
  sitzungen: [{ id: "s1", start: 0, ende: 0 }],   // nur Beginn und Ende
  stand: {
    "Z14@5": {                                    // Fähigkeit@Zahlenraum
      perspektiven: {
        "Ma": [{ r: 1, s: "s3" }, { r: 1, s: "s3" }, { r: 0, s: "s5" }, { r: 1, s: "s5" }],
        "Vo": [{ r: 1, s: "s5" }, { r: 0, s: "2026-12-01", g: "T1", a: "k" }]
      },                                          // r: richtig, s: Sitzung, g: Gewand (fehlt = "alt"),
                                                  // a: "k" selbst korrigiert, "h" danach mit Hilfe
      gelungen: ["alt", "T1"],                    // Gewänder mit mindestens einer richtigen Antwort
      gemeistert: false,                          // gesperrt und offen werden berechnet
      angenommen: false,                          // aus Einstufung, noch nicht gezeigt
      vorgemacht: true,                           // die Eule hat es einmal gezeigt (E31)
      wiederholung: { stufe: 0, faellig: null }
    }
  },
  tag: null,                                      // Tageszustand der neuen Welt (umsetzung.md 5.4)
  welt: { bruecke: null, besuche: {}, kindWahlen: [], zuletzt: {}, laeufe: {} }   // bleibt über Tage
}
```

In der neuen Welt ist die Sitzung der Kalendertag (`tagVon`, D4); der alte Prototyp zählt bis zum Umschalten weiter `s1`, `s2` …. Versteht `lade` einen gespeicherten Stand nicht oder zieht es ihn um, legt es den Text vorher unverändert unter `eulentour-alt` ab.

Gespeichert werden nur die letzten acht Antworten pro Perspektive. Das hält den Stand klein (unter 50 KB pro Kind).

### Regeln

| Begriff | Regel | Grundlage |
|---|---|---|
| **Offen** | Alle Vorstufen sind gemeistert. Vorher ist die Fähigkeit gesperrt. | 22 |
| **Perspektive sicher** | Drei der letzten vier Antworten richtig, und mindestens eine richtige Antwort lag in einer anderen Sitzung als die erste. Bei Ja/Nein und Auswahl aus zwei: vier der letzten fünf. | E14, E24 |
| **Gemeistert** | Mindestens drei Perspektiven sicher, darunter Vorhersagen oder Anwenden. Bei den vier Abläufen und den zwei Blick-Fähigkeiten alle Perspektiven sicher. In der neuen Welt zusätzlich: Die richtigen Antworten stammen aus zwei Gewändern, solange zwei gebaut sind, sonst aus einem (`gewaenderNoetig`). | E10, E25, welt.md, D3 |
| **Selbst korrigiert** | Erst falsch, nach der Folge allein richtig. Zählt als falsch. Ist die Fähigkeit schon gemeistert, wackelt sie nicht und fällt nicht zurück; sie kommt am nächsten Tag wieder. | welt.md, D5, D6 |
| **Ja/Nein** | Prüfen zählt nur mit, wenn schon zwei andere Perspektiven sicher sind. Hat die Fähigkeit nur zwei Perspektiven, genügt die andere. | E11 |
| **Wiederholung** | Nach dem Meistern kommt die Fähigkeit nach 2, 7, 21 und 60 Tagen einmal kurz wieder. Gelingt sie, steigt die Stufe. Misslingt sie, kommt sie gleich noch einmal in einer anderen Lage, und der Abstand wächst diesmal nicht. Erst nach dem zweiten Fehler wird sie wieder offen, die Perspektive verliert „sicher“, und die Eule macht sie nicht mehr selbst. | E15, E16, E30, 25 |
| **Angenommen** | Aus dem Alter, der Einstufung oder einer Schnellprobe. Zählt wie gemeistert, wird aber einmal nachgeprüft. Misslingt die Nachprüfung, ist die Fähigkeit sofort wieder offen. | E13, E28 |
| **Vormachen** | Die Eule macht jede neue Fähigkeit einmal vor, bevor sie zum ersten Mal fragt. Nicht bei Schnellproben, Nachprüfungen und Wiederholungen. Nach einem Rückfall noch einmal. | E31 |
| **Nicht geantwortet** | Zählt nicht. Weder richtig noch falsch. | 12 |
| **Mit Hilfe geantwortet** | Hat die Eule den ersten Schritt vorgemacht, zählt eine richtige Antwort nicht als richtig, eine falsche nicht als falsch. | 12 |

---

## 5. Einstufung

Ziel ist, schnell und ohne Testgefühl den Startpunkt zu finden (21, E13).

1. **Alter als Startwert.** Alle Kernfähigkeiten, deren Alterswert mindestens zwei Jahre unter dem Alter des Kindes liegt, gelten als **angenommen sicher** (E29). Für ein Kind von 5 Jahren ist das alles, was Kinder mit 3 Jahren können.
2. **Zwei Einstufungshandlungen** beim ersten Besuch im Picknick:
   - **„Gib der Eule {n} Kekse“** (Z5·Ma), erst mit n = 3. Richtig, dann n = 5, dann n = 8. Falsch, dann eine Stufe kleiner. So steht nach zwei bis vier Fragen fest, in welchem Zahlenraum das Kind Anzahlen sicher gibt.
   - **„Wer hat mehr?“** (Z8·Er), mit knappen Mengen im gefundenen Zahlenraum.
3. **Ergebnis:** Was die Einstufung zeigt, gilt als angenommen sicher, mit allen Vorstufen.
4. **Angenommen heißt nicht gemeistert.** Angenommene Fähigkeiten werden zügig je einmal nachgeprüft, in der schwersten Form und im Wechsel mit neuen Fragen. Misslingt die Nachprüfung, wird die Fähigkeit offen.
5. **Die Einstufung läuft im Spiel weiter.** Wer fast alles richtig hat, bekommt Schnellproben (Abschnitt 6, Schritt 3). So findet auch ein Kind, das weit voraus ist, schnell seine Grenze.

---

## 6. Auswahl der nächsten Frage

Die Auswahl läuft jedes Mal, wenn in einem Ort eine Handlung zu Ende ist.

### Schritt 1: Kandidaten

Alle Fragen, die **im aktuellen Ort** möglich sind und zu einer der folgenden Gruppen gehören:

- **Fällige Wiederholungen** gemeisterter Fähigkeiten und **fällige Nachprüfungen** angenommener Fähigkeiten.
- **Offene Fähigkeiten**, bei denen die Perspektive noch nicht sicher ist. Die Reihenfolge der Perspektiven gilt: erst Machen und Erkennen, dann Vorhersagen und Prüfen, zuletzt Anwenden (E9). Anwenden kommt erst, wenn eine andere Perspektive der Fähigkeit sicher ist (E26).
- **Nicht in dieser Sitzung:** Eine Perspektive, die nur noch die richtige Antwort in einer späteren Sitzung braucht, ruht bis zur nächsten Sitzung.

### Schritt 2: Gewichten

| Regel | Wirkung |
|---|---|
| Fällige Wiederholung | höchste Priorität, aber höchstens eine pro fünf Fragen |
| Fällige Nachprüfung | im Wechsel mit neuen Fragen, die schwerste Perspektive zuerst |
| Niedrigere Stufe im Gerüst | vor höherer Stufe |
| Kleinerer Zahlenraum | vor größerem bei derselben Fähigkeit |
| Gleiche Fähigkeit dreimal hintereinander | gesperrt, damit es abwechslungsreich bleibt |
| Frage braucht keine neue Handlung | bevorzugt, damit eine Lage mehrere Fragen trägt |

### Schritt 3: Schwierigkeit nachregeln

Das Spiel führt eine laufende Erfolgsquote über die letzten zehn gewerteten Antworten (21, E12):

- **Über 90 %:** Die nächste Frage ist eine **Schnellprobe** (E28): eine offene Fähigkeit ohne bisherigen Fehler, aus der höchsten offenen Stufe, gleich in der schwersten Form. Richtig heißt angenommen, mit Nachprüfung in einer späteren Sitzung. Gibt es keine Schnellprobe, kommt die schwerste offene Stufe oder der größere Zahlenraum.
- **80 bis 90 %:** wie gewichtet.
- **Unter 70 %:** Die nächste Frage kommt aus einer leichteren Perspektive oder dem kleineren Zahlenraum, oder die Eule macht die nächste Handlung vor.

### Schritt 4: Handlung wählen

Die Ortsmaschine sucht die Handlung, die zur gewählten Frage führt, und bestimmt Zahlen und Dinge passend zum Zahlenraum. **Ist die Fähigkeit neu, macht die Eule sie zuerst einmal vor** (E31): Die Auswahl meldet das mit, und die Ortsmaschine spielt dieselbe Handlung erst mit der Eule und dann mit dem Kind, mit anderen Zahlen. **Gemeisterte Teile macht die Eule selbst** (23, E16): Hat das Kind Z4 gemeistert, zählt die Eule die Kekse selbst ab, bevor sie fragt, wie viele übrig sind.

### Wenn ein Ort nichts mehr bietet

Hat ein Ort keine Kandidaten (alles gemeistert oder gesperrt), spielt die Eule dort eine kurze Szene mit Gemeistertem und fliegt dann auf der Karte zu einem Ort mit offenen Fragen. Das Kind darf trotzdem bleiben (24).

---

## 7. Sitzung

| Phase | Ablauf |
|---|---|
| **Start** | Profil wählen (UX 10). Beim ersten Mal legt ein Elternteil das Profil an. |
| **Karte** | Das Kind wählt einen Ort. Beim allerersten Mal fliegt die Eule zum Picknick, wegen der Einstufung. |
| **Ort** | Zuerst die Geschichte von heute, einmal je Sitzung und Ort (UX 10). Dann Handlungen und Fragen nach Abschnitt 6. |
| **Ende** | Nach zehn Minuten (im Elternbereich änderbar) beendet die Eule die Sitzung an der nächsten natürlichen Stelle (7) und löst die Geschichte des Orts ein. |
| **Baumhaus** | Manchmal lädt die Eule danach in ihr Baumhaus ein: ein kurzes Spiel gegen die Eule, ohne Wertung (UX 10). |
| **Danach** | Schlussbild. Eine neue Sitzung ist frühestens nach einer Stunde möglich. Eltern können im Elternbereich jederzeit freigeben. |

Eine **neue Sitzung** im Sinne der Regel „sicher“ (E14) beginnt, wenn seit dem Ende der letzten mindestens eine Stunde vergangen ist.

---

## 8. Ton

- **Gesprochene Sätze bestehen aus Bausteinen:** feste Satzteile („Gib der Eule“), Zahlwörter („drei“), Dinge („Kekse“). Das Spiel reiht sie aneinander. So reichen einige hundert kurze Aufnahmen für alle Fragen.
- **Format:** Opus in WebM mit MP3 als Ersatz für ältere Geräte, Mono, niedrige Bitrate. Ein Baustein ist meist unter 10 KB.
- **Für den ersten Prototyp** spricht die Sprachausgabe des Geräts (Web Speech API). Echte Aufnahmen kommen mit der UI-Gestaltung.

---

## 9. Dateien

```
eulentour/
├── index.html
├── sw.js                      Spielen ohne Netz: Liste aller Dateien
├── eulentour.webmanifest      Angaben für den Startbildschirm
├── symbol/                    das Symbol der App
├── css/
│   └── spiel.css
├── js/
│   ├── start.js              Einstieg und Bildschirme: Start, Karte, Ort, Pause, Elternbereich
│   ├── lernstand.js          Regeln aus Abschnitt 4
│   ├── einstufung.js         Abschnitt 5
│   ├── auswahl.js            Abschnitt 6
│   ├── spiel.js              Ablauf im Ort: Einstufung, Geschichte, Ablauf einer Frage, Stille, Sitzung
│   ├── geschichte.js         Geschichten aus Bausteinen für alle Orte
│   ├── baumhaus.js           Einladung ins Baumhaus und die Spiele gegen die Eule
│   ├── uebersicht.js         Übersicht für Eltern
│   ├── buehne.js             Bild des Orts, Tippen nach UX 2 bis 4
│   ├── eule.js               Sprechen und Töne
│   ├── sprache.js            Zahlwörter und Satzbausteine
│   ├── bilder.js             Figuren, Dinge und Zeichen als Vektorgrafik
│   ├── speicher.js           localStorage
│   └── orte/
│       ├── picknick.js       die Fragen des Picknicks
│       ├── tisch.js          die Fragen am Küchentisch
│       ├── spielplatz.js     die Fragen auf dem Spielplatz
│       ├── wuerfelspiel.js   die Fragen beim Würfelspiel
│       ├── perlen.js         die Fragen beim Perlenfädeln
│       ├── bauecke.js        die Fragen in der Bauecke
│       └── teich.js          die Fragen am Teich im Park
├── inhalt/
│   ├── faehigkeiten.js
│   ├── fragen.js
│   ├── woerter.js            Mathe-Wortliste (E5)
│   ├── welt.js               die neue Spielwelt: Plätze, Wege, 23 Vorhaben mit Schritten (welt.md)
│   └── orte/
│       ├── picknick.js
│       └── …
├── entwurf/                  Entwürfe der Gestaltung zum Ansehen (docs/gestaltung.md)
├── werkzeuge/
│   ├── pruefe-inhalt.mjs     jede Frage hat einen Ort, Vorstufen ohne Kreis; prüft auch die Welt
│   ├── simuliere.mjs         simulierte Kinder
│   └── male-symbol.mjs       zeichnet das Symbol aus der Eule des Spiels
├── test/
└── docs/
```

Der Service Worker (`sw.js`) ist gebaut. Der Ordner `ton/` mit echten Aufnahmen kommt mit Meilenstein 6.

Die neue Spielwelt ([welt.md](welt.md)) bringt weitere Dateien. Welche das sind und in welcher Reihenfolge sie entstehen, steht im [Umsetzungsplan](umsetzung.md), Abschnitte 4 und 6. Bis Paket 4f bleiben die Dateien oben unverändert.

---

## 10. Tests und Prüfungen

- **Inhaltsprüfung** (`pruefe-inhalt.mjs`): Jede Fähigkeit hat ihre Fragen, jede Frage mindestens einen Ort, jede Zahl-Fähigkeit mindestens zwei Orte, alle Vorstufen existieren und bilden keinen Kreis, jede Fähigkeit kann gemeistert werden.
- **Regeltests** für Lernstand, Einstufung und Auswahl, mit dem in Node eingebauten Testwerkzeug, ohne zusätzliche Pakete.
- **Tests für das Spiel:** je Ort, dass jede Frage gültig ist; für die Sprache (Kurzform höchstens 10 Wörter, jede Frage ein ganzer Fragesatz mit Verb, „Wie viele“ nennt immer das Ding); für Zahlkarten (kein Satz mischt Punkte und Ziffern); für Ziehen, Geschichten, Baumhaus und die Dateiliste für das Spielen ohne Netz. Stand 30.11.2026: 118 Tests.
- **Aufwand im Blick:** Jede Fähigkeit braucht bis zum Meistern mindestens neun gewertete Antworten in zwei Sitzungen. Bei 63 Lernschritten sind das für ein Kind, das bei null anfängt, mindestens etwa 600 Fragen. Die [Simulation](simulation.md) kommt auf 1300 bis 1600 Fragen in 49 bis 59 Sitzungen und nennt Vorschläge, das zu verkürzen.
- **Simulierte Kinder** (`simuliere.mjs`): Kinder mit verschiedenen Startständen und Lerntempo spielen viele Sitzungen. Gemessen werden Fragen und Minuten bis zum Meistern jeder Fähigkeit, die Erfolgsquote pro Sitzung und ob ein Kind irgendwo festhängt.
- **Leistung:** Der erste Ort wird auf einem günstigen Android-Handy gemessen, Ziel ist eine Reaktion unter 0,1 Sekunden (UX 4).
- **Alle Prüfungen laufen vor jedem Pull Request,** auch als GitHub-Aktion.

---

## 11. Reihenfolge des Baus

| Meilenstein | Inhalt | Ergebnis |
|---|---|---|
| **1. Rechenkern** | Inhalt als Daten für alle 39 Fähigkeiten und 149 Fragen, Lernstand, Einstufung, Auswahl, Inhaltsprüfung, Simulation. Noch kein Bild. | Simulation zeigt, wie lange Kinder bis zum Meistern brauchen. |
| **2. UI-Gestaltung** | Bildstil, Farben, Figuren zur Auswahl, Eule, Stimme. | [Gestaltungsleitfaden](gestaltung.md) und Entwürfe in `entwurf/` zum Freigeben. |
| **3. Picknick als Prototyp** | Grundgerüst, Profil, Karte mit einem Ort, Picknick, Sprachausgabe des Geräts. Gebaut: alle 52 Fragen des Picknicks, dazu der Tisch mit 28 Fragen, der Spielplatz mit 19 Fragen, das Würfelspiel mit 18 Fragen, der Perlentisch mit 40 Fragen, die Bauecke mit 18 Fragen und der Teich im Park mit 14 Fragen; damit sind alle sieben Orte gebaut (siehe [prototyp.md](prototyp.md)). | Spielbar auf dem Handy, Test mit einigen Kindern. |
| **4. Nachschärfen** | Was der Test zeigt, in UX-Leitfaden und Bauplan übernehmen. | |
| **5. Weitere Orte** | Ein Ort pro Pull Request: Würfelspiel, Tisch decken, Perlen, Spielplatz, Teich, Bauecke. | |
| **6. Ton und Elternbereich** | Echte Aufnahmen, Elternbereich vollständig. | Erste Version für Familien. |

Vereinbart war die Folge Bauplan, UI-Gestaltung, erster Ort. Der Rechenkern kommt davor, weil er kein Bild braucht und die Simulation früh zeigt, ob die Regeln tragen.

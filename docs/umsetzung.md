# Umsetzungsplan: die neue Spielwelt

Stand: 1.12.2026. Dieser Plan beschreibt, wie der Entwurf aus [welt.md](welt.md) gebaut wird. Er ist für die Umsetzung durch Claude Opus 5.5 geschrieben und so gehalten, dass jede Sitzung ohne Vorwissen einsteigen kann.

> **Seit Paket Q0 gilt [neubau.md](neubau.md).** Von diesem Plan gelten nur noch die Abschnitte 5.4 (Tageszustand und Weltzustand), 5.5 (Auswahl und Rollen), 5.7 (Wegwahl) und 5.8 (Tag) weiter, dazu Anhang A als Fundstelle für die Mathematik jeder Frage. Alles andere, auch die Pakete in Abschnitt 6, ist durch den Bauplan für den Neubau ersetzt.

## 0. So arbeitest du mit diesem Plan

**Lies zuerst, in dieser Reihenfolge:** [welt.md](welt.md) ganz (das ist die Vorgabe), dann diesen Plan, dann [bauplan.md](bauplan.md) Abschnitte 3 bis 6 (Inhalt, Lernstand, Auswahl), [ux-leitfaden.md](ux-leitfaden.md) und [gestaltung.md](gestaltung.md). Sieh dir danach `js/spiel.js` und `js/orte/picknick.js` an: Dort steht der Ablauf, den du ersetzt, und das Muster, nach dem Fragen heute gebaut sind.

**Was gilt, wenn sich etwas widerspricht:** `welt.md` schlägt diesen Plan, dieser Plan schlägt `bauplan.md` und `situationen.md`. Findest du einen Widerspruch in `welt.md` selbst oder eine Lücke, die das Spielerlebnis ändert, dann entscheide nicht still: Schreib die Frage in die Beschreibung des Pull Requests, bau die naheliegendste Lesart und markiere sie im Code mit einem Kommentar `// OFFEN:`.

**Arbeitsregeln:**

1. **Ein Arbeitspaket ist ein Pull Request.** Die Pakete stehen in Abschnitt 6 und tragen Nummern (0a, 0b, 1a …). Halte die Reihenfolge ein. Fang ein Paket erst an, wenn das vorige gemergt ist.
2. **Vor jedem Pull Request laufen `npm run pruefe`, `npm test` und ab Paket 0d `npm run simuliere:welt`.** Alle drei müssen grün sein. Kein Test wird übersprungen, abgeschaltet oder abgeschwächt, um grün zu werden.
3. **Der alte Prototyp bleibt spielbar, bis Schritt 4 fertig ist.** Die neue Welt liegt bis dahin hinter der Adresse `?welt` und einem Schalter im Elternbereich (Abschnitt 5.9). Du löschst alten Code erst in dem Paket, das ihn ausdrücklich ersetzt.
4. **Regeln sind reine Funktionen und haben Tests.** Alles, was entscheidet (Auswahl, Rollen, Wegwahl, Wertung, Tageszustand), liegt in Modulen ohne DOM und wird mit `node --test` geprüft. Nur Bühne und Bausteine fassen das DOM an.
5. **Inhalt ist Daten.** Welche Vorhaben es gibt, welche Schritte sie haben und wofür ein Schritt zählt, steht in `inhalt/welt.js`, nicht im Code.
6. **Keine neuen Abhängigkeiten.** Kein Framework, kein Build, ES-Module, SVG, `localStorage`, alles läuft ohne Netz. Jede neue Datei kommt in die Liste in `sw.js` (der Test `test/ohne-netz.test.mjs` prüft das).
7. **IDs ändern sich nie.** Fähigkeiten (Z1 …), Perspektiven (Ma, Er, Vo, Pr, An) und, sobald vergeben, die IDs von Vorhaben und Schritten bleiben, weil der Lernstand an ihnen hängt.
8. **Sprache:** Bezeichner, Kommentare, Tests und Doku auf Deutsch wie im Bestand. Sätze der Eule sind kurz (die Kurzform höchstens zehn Wörter, `test/sprache-kurz.test.mjs`), Bitten statt Befehle, echte Fragen.
9. **Doku wandert mit.** Jedes Paket nennt die Doku, die es anpasst. `docs/prototyp.md` bekommt je Paket einen Absatz, was jetzt spielbar ist.
10. **Auf dem Handy prüfen.** Jedes Paket mit Bild wird im Browser bei 360 × 640 und 800 × 360 Pixeln durchgespielt (Playwright ist vorhanden), mit Bildschirmfotos im Pull Request. Tippziele sind mindestens 12 mm groß (UX-Leitfaden).

## 1. Das Ziel in zehn Sätzen

1. Die Welt hat sieben Szenen: Kreuzung, Zuhause, Picknickwiese, Spielplatz, Teich, Bach mit Brücke (Wegstation zwischen Picknick und Spielplatz) und das geheime Baumhaus.
2. Gespielt werden 23 **Vorhaben** mit einem Anlass und zwei bis fünf **Schritten**. Jeder Schritt gehört zu einer Zeile des Fragenkatalogs (Fähigkeit und Perspektive).
3. Die Eule ist Freundin: Sie übernimmt Schritte laut, die das Kind schon kann oder noch nicht erreichen kann, und überlässt dem Kind ein bis drei Schritte, an denen es gerade lernt.
4. Ein Fehler hat eine **Folge in der Welt** (ein Gast ohne Teller). Daraus entsteht, wenn erreichbar, eine **Folgefrage**. Erst dann zerlegt die Eule, erst zuletzt löst sie.
5. Ein Tag beginnt an der Kreuzung. Kind und Eule wählen den Weg **abwechselnd**, das Kind zuerst. Die Eule wählt nach dem Lernstand und sagt immer: „Nächstes Mal bist du dran.“
6. **Nach jedem Vorhaben wechselt der Platz.** Der Wegweiser bietet den Platz, an dem man gerade ist, nicht an. Kein Tag spielt sich an einer einzigen Station ab. **Auch am selben Platz läuft nie zweimal dieselbe Routine:** Der nächste Besuch bringt ein anderes Vorhaben, und ein Vorhaben, das wiederkommt, hat einen anderen Anlass, andere Gäste, andere Zahlen und andere Schritte für das Kind (D16).
7. Der Tag ist offen. Er endet, wenn das Kind zu Hause bleibt, oder wenn die Eule nach der eingestellten Zeit müde wird, nie mitten in einem Vorhaben und frühestens nach dem zweiten Platz.
8. **Zwillinge** (dieselbe Fähigkeit in einem anderen Gewand) kommen nie am selben Tag. Eine Fähigkeit ist erst gemeistert, wenn ihre richtigen Antworten aus zwei Gewändern stammen.
9. Die Gäste sind die nicht gewählten Figuren, höchstens vier, alle so alt wie das Kind, jeder mit seinem Stempel. Große Zahlen entstehen über Apfelkiste und Eierkarton mit zehn Fächern.
10. Das Lerntempo ist vorerst kein Ziel. Wichtig ist, dass die Eule jede Lücke des Kindes erreicht.

## 2. Was heute da ist

| Datei | Zeilen | Was sie tut | Was damit passiert |
|---|---|---|---|
| `inhalt/faehigkeiten.js`, `inhalt/fragen.js`, `inhalt/woerter.js` | 835, 1056 | 39 Fähigkeiten, 149 Fragen (Fähigkeit·Perspektive mit Antwortform und Satz) | bleiben unverändert; die Fragen sind der Prüfrahmen |
| `inhalt/orte/*.js` | 7 Dateien | je Ort Handlungen mit Fragenlisten (`"Z5·Ma"`) | bleiben für den alten Prototyp, werden in Paket 4f gelöscht |
| `inhalt/index.js` | | `baueInhalt` baut Nachschlagetabellen (`inhalt.faehigkeit`, `inhalt.frage`, `inhalt.ort`) | bekommt `inhalt.welt` |
| `js/lernstand.js` | 256 | `werte`, `istSicher`, `erfuelltMeisterung`, Wiederholung, Sitzungen | bleibt; Version 2 mit Art und Gewand je Antwort |
| `js/auswahl.js` | 190 | `kandidaten`, `proben`, `waehle` (Frage im Ort), `vorschlag` (Ort) | bleibt; neue Datei `js/weltwahl.js` baut darauf auf |
| `js/einstufung.js` | 89 | `nachAlter`, `neueEinstufung` | bleibt |
| `js/spiel.js` | 516 | Klasse `Spiel`: Schleife über Fragen, `frage`, `hoereAntwort`, `hilf`, `achteAufStille`, Geschichte, Lust-Frage | bleibt für den alten Prototyp; die neue Welt nutzt `js/ablauf.js` und `js/tag.js`. Gemeinsames (Stille, Antwort hören) wandert in `js/antwort.js` |
| `js/buehne.js` | 1383 | Klasse `Buehne`: Plätze, Legen, Ziehen, Karten, Daumen, Bahn, Kette, Memory … | bleibt als Werkzeugkasten; die Bausteine nutzen ihre Methoden |
| `js/orte/*.js` | 4264 | je Ort `fragen['Z5·Ma'] = (ctx) => q`, `KANN`, `erzeuge(name, ctx)` | Quelle für die Schritte. Die Logik wandert schrittweise nach `js/bausteine/` und `js/vorhaben/` |
| `js/geschichte.js` | 181 | Gäste, Anlässe aus Bausteinen, verstecktes Muster | wird zum Anlass des Tages (Paket 1e) |
| `js/baumhaus.js` | 308 | Einladung und drei Spiele | bleibt; dazu B1 und B2 (Schritt 5) |
| `js/start.js` | 325 | Bildschirme: Start, Karte, Ort, Schlaf, Eltern | bekommt den Einstieg in die neue Welt |
| `werkzeuge/pruefe-inhalt.mjs`, `werkzeuge/simuliere.mjs` | 128, 235 | Inhaltsprüfung, simulierte Kinder | werden um die Welt erweitert |

**Das Muster einer Frage heute** (`js/orte/picknick.js`), das du weiterverwendest:

```js
fragen['Z1·Ma'] = ({ zufall, raum, kind }) => ({
  form: 'H',                 // H Handlung, A3 drei Karten, A2 zwei Seiten oder Dinge, JN Daumen
  kurz: 'Nimm mehr Kekse als ich!',
  async vor(s, e) { … },     // Bühne einrichten, Satz sagen (s = Buehne, e = Eule)
  async tu(s, e) { … },      // nur H: wartet auf die Handlung, meldet wahr oder falsch
  richtig, karten,           // nur A3, A2, JN
  soll, async zeige(s, e),   // nur H: Hilfe und Vormachen
  async nach(s, e, ok) { … } // Auflösung
});
```

Der Anhang A zeigt für jede der 149 Fragen, in welchem alten Ortsprogramm sie schon gebaut ist. Jede Frage ist mindestens einmal gebaut. Du schreibst die Mathematik also nicht neu, du gibst ihr einen Anlass, eine Folge und einen gemeinsamen Unterbau.

## 3. Entscheidungen dieses Plans

Diese Punkte lässt `welt.md` offen. Sie sind hier festgelegt, damit alle Pakete dasselbe bauen. Punkte mit ★ ändern, was das Kind erlebt, und stehen deshalb zusätzlich in der Beschreibung des ersten Pull Requests, damit der Auftraggeber widersprechen kann.

| Nr. | Frage | Festlegung |
|---|---|---|
| D1 ★ | Wie lange lebt der alte Prototyp? | Bis Ende Schritt 4 ist er der Standard. Die neue Welt startet mit `?welt` oder dem Schalter „Neue Welt ausprobieren“ im Elternbereich. Paket 4f macht die neue Welt zum Standard und löscht den alten Ablauf. Beide schreiben denselben Lernstand. |
| D2 | Was ist ein Gewand? | Ein Feld `gewand` am Vorhaben. Meist gleich der ID. Die vier Keks-Vorhaben P2a bis P2d teilen sich das Gewand `kekse`, damit zwei von ihnen nicht als zwei Gewänder zählen. |
| D3 | Zwei Gewänder, solange erst ein Ort gebaut ist? | Die Regel verlangt `min(2, Zahl der gebauten Gewänder dieser Fähigkeit)`. So bleibt in Schritt 1 alles meisterbar, und die Regel greift von selbst, sobald das zweite Gewand gebaut ist. Alte Antworten ohne Gewand zählen als Gewand `alt`. |
| D4 | Was zählt als Sitzung (E14)? | Der Kalendertag. Die Sitzungs-ID ist das Datum (`tagVon(jetzt)` aus `js/baumhaus.js`, nach `js/lernstand.js` verschieben). |
| D5 | Wertung nach einem falschen ersten Versuch | Der erste Versuch zählt immer. Falsch und danach allein richtig: `r: 0, a: 'k'` (selbst korrigiert). Falsch und danach Hilfe: `r: 0, a: 'h'`. Hilfe vor dem ersten Versuch (Stille oder das Kind bittet): nicht gewertet. |
| D6 | „Selbst korrigiert“ bei schon Gemeistertem | Die Fähigkeit fällt nicht zurück und wackelt nicht. Die Wiederholung bleibt fällig und kommt am nächsten Tag in einem anderen Gewand wieder. |
| D7 | Zahlenraum eines Vorhabens | Jeder Lauf eines Vorhabens hat genau einen Zahlenraum (3, 5 oder 10; 20 nur für Z21). Ihn bestimmt der wichtigste Kind-Schritt. Schritte des Kindes sind nur solche, die in diesem Raum Kandidat sind oder keinen Zahlenraum haben; alle anderen macht die Eule. |
| D8 | Wie viele Schritte macht das Kind? | Mindestens einen, höchstens drei gewertete je Vorhaben, dazu Folgefragen und offene Teile. |
| D9 ★ | Wie oft bietet die Eule zwei Wege an? | Bei jeder dritten eigenen Wahl. Das ist berechenbar und testbar. |
| D10 ★ | Wo wird der Weg gewählt? | Am Wegweiser, der nach dem Ende eines Vorhabens am Rand der Szene erscheint. Die Kreuzung als eigene Szene gibt es morgens (K1) und wenn der Weg über sie führt (kurzer Gang ohne Aufgabe). |
| D11 ★ | Der allererste Tag | Die Eule führt wie heute zuerst zur Picknickwiese („Ich habe Kekse dabei.“). Dort läuft die Einstufung als Teil von P2a. Danach wählt das Kind. |
| D12 | Wenn das Kind nicht antwortet | Wie heute (UX 5): wiederholen, helfen, Pause anbieten, dann zum Startbildschirm. Das Vorhaben wird ohne Wertung abgebrochen. Kommt das Kind am selben Tag wieder, geht es am Wegweiser weiter. |
| D13 | Prüfen mit Fehlerstelle | Die Antwortform bleibt im Inhalt `JN`. Der Schritt kann `stellen` liefern (antippbare Stellen). Dann zeigt die Bühne nur Daumen hoch („alles richtig“) und die Stellen. Ohne `stellen` bleibt es bei Daumen hoch und runter. |
| D14 | Nach dem Ende des Tages | Bleibt das Kind zu Hause oder ist die Eule müde, ist der Tag zu Ende, und es geht am nächsten Kalendertag weiter. Eltern können wie heute freigeben; die Sitzung behält dann das Datum. |
| D16 | Abwechslung am selben Platz | Drei Regeln, alle in `js/weltwahl.js` und als Test: (1) Das zuletzt an einem Platz gespielte Vorhaben ist beim nächsten Besuch dieses Platzes gesperrt, auch über Tage hinweg, solange der Platz ein anderes spielbares Vorhaben hat. (2) Kommt ein Vorhaben wieder, unterscheidet sich der Lauf vom letzten Lauf desselben Vorhabens in mindestens zwei von vier Dingen: Anlass-Satz, Gäste, Zahlen, Menge der Kind-Schritte. (3) Jedes Vorhaben hat im Inhalt mindestens zwei Anlässe, und wo die Lage es erlaubt, mehrere Reihenfolgen der Schritte (`reihenfolgen`). Die Wegstation Bach hat nur W1; dort wechselt von Mal zu Mal der Teil, an dem gebaut wird (Geländer, Boden, Treppe), und die Stufe des Plans. |
| D15 | Hochwasser | Die Brücke ist kaputt, wenn W1 für das Kind mindestens einen Kandidaten hat und P5 heute nicht gespielt wurde. Sonst steht sie heil. Der gebaute Zustand bleibt über Tage gespeichert. |

## 4. Aufbau der Dateien

```
inhalt/
  welt.js              NEU  Plätze, Wege, Vorhaben, Schritte (reine Daten)
  index.js             GEÄNDERT  baut inhalt.welt mit Nachschlagetabellen
js/
  lernstand.js         GEÄNDERT  Version 2: Art und Gewand je Antwort, Regel „zwei Gewänder“, Tag als Sitzung
  weltwahl.js          NEU  Rollen, Vorhaben am Platz, Weg der Eule (rein, ohne DOM)
  tageszustand.js      NEU  Tageszustand und Weltzustand (rein, ohne DOM)
  ablauf.js            NEU  Ablauf eines Vorhabens: Schritte, Folge, Folgefrage, Hilfestufen
  tag.js               NEU  Ablauf eines Tages: Kreuzung, Wegweiser, Wechsel, Müdigkeit, Heimgehen
  antwort.js           NEU  aus spiel.js herausgelöst: hoereAntwort, achteAufStille, hilf
  bausteine/
    verteilen.js       NEU  Vorrat und Plätze
    reihe.js           NEU  Reihe nach Plan
    bahn.js            NEU  Zahlenbahn
    nebeneinander.js   NEU  Anlegen und Vergleichen
    gemeinsam.js       NEU  Zahlen wählen, Auswahlkarten, Verdeckt, Kommen und Gehen
  vorhaben/
    kreuzung.js        NEU  K1
    picknick.js        NEU  P1, P2a bis P2d, P3 bis P6
    teich.js           NEU  T1, T2
    bach.js            NEU  W1
    spielplatz.js      NEU  S1 bis S4
    zuhause.js         NEU  H1 bis H3
    ueberall.js        NEU  U1
    baumhaus.js        NEU  B1, B2
    index.js           NEU  sammelt alle Schritte: GEBAUT, baue(schrittId, ctx)
  kulissen.js          NEU  die festen Bilder der sieben Szenen (aus buehne.js herausgelöst, wo es sie schon gibt)
  wegweiser.js         NEU  Wegweiser und Gang zwischen den Plätzen
  buehne.js            GEÄNDERT  neue Methoden nur, wo ein Baustein sie braucht (Abschnitt 5.6)
  spiel.js, orte/*.js  BLEIBEN bis Paket 4f
werkzeuge/
  pruefe-inhalt.mjs    GEÄNDERT  prüft zusätzlich die Welt
  simuliere-welt.mjs   NEU  simulierte Kinder laufen Tage durch die Welt
test/
  welt.test.mjs, weltwahl.test.mjs, tageszustand.test.mjs, ablauf.test.mjs, tag.test.mjs,
  vorhaben.test.mjs, lernstand.test.mjs (erweitert), hilfen.mjs (erweitert: kleineWelt(), Attrappe der Bühne)
docs/
  welt.md              die Vorgabe
  umsetzung.md         dieser Plan
```

## 5. Schnittstellen

Diese Schnittstellen legt Schritt 0 fest. Spätere Pakete füllen sie nur aus. Wer eine Schnittstelle ändern muss, ändert sie hier im selben Pull Request und begründet es.

### 5.1 Inhalt: `inhalt/welt.js`

```js
export default {
  plaetze: [
    { id: 'kreuzung',   name: 'Kreuzung',      art: 'kreuzung' },
    { id: 'zuhause',    name: 'Zuhause',       art: 'ort',  wunsch: ['Ich möchte nach Hause. Ich habe Hunger.'] },
    { id: 'picknick',   name: 'Picknickwiese', art: 'ort',  wunsch: ['Lass uns zur Wiese gehen. Ich habe Kekse dabei.'] },
    { id: 'spielplatz', name: 'Spielplatz',    art: 'ort',  wunsch: ['Ich möchte rutschen.'] },
    { id: 'teich',      name: 'Teich',         art: 'ort',  wunsch: ['Ich möchte zum Teich. Die Enten warten bestimmt.'] },
    { id: 'bach',       name: 'Bach',          art: 'weg' },
    { id: 'baumhaus',   name: 'Baumhaus',      art: 'geheim' },
  ],
  // Jeder Ort hängt an der Kreuzung. Querwege verbinden zwei Orte direkt und führen über eine Wegstation.
  querwege: [{ von: 'picknick', nach: 'spielplatz', ueber: 'bach' }],
  vorhaben: [
    {
      id: 'P1', name: 'Decken für alle', platz: 'picknick',
      gewand: 'P1',                    // D2
      zwilling: ['H1'],                // ganze Zwillinge: nie am selben Tag
      raeume: [3, 5],                  // am Tisch sitzen höchstens sechs
      gaeste: [1, 4],                  // so viele Gäste braucht es mindestens und höchstens
      anlass: ['{Gaeste} haben Hunger. Alle brauchen einen Teller.', '{Gast} hat Geburtstag. Wir decken festlich.'],   // mindestens zwei (D16)
      reihenfolgen: [['P1.holen', 'P1.teller', 'P1.becher', 'P1.loeffel'], ['P1.becher', 'P1.holen', 'P1.teller', 'P1.loeffel']],   // wo die Lage es erlaubt (D16)
      eltern: { satz: '…', vorschlag: 'Lassen Sie Ihr Kind vorher sagen, wie viele Teller es braucht.' },
      schritte: [
        { id: 'P1.holen',   fragen: ['Z5·An', 'Z6·Vo'], baustein: 'verteilen', folge: 'P1.fehlen' },
        { id: 'P1.teller',  fragen: ['Z4·Ma'],          baustein: 'verteilen' },
        { id: 'P1.becher',  fragen: ['Z8·Ma', 'Z8·Pr', 'Z8·An'], baustein: 'verteilen', folge: 'P1.fehlen' },
        { id: 'P1.klingel', fragen: ['Z9·An'],          baustein: 'verteilen', kommen: true },
        { id: 'P1.loeffel', fragen: ['R3·Ma', 'R3·Er', 'R3·Pr'], baustein: 'verteilen' },
        { id: 'P1.fehlen',  fragen: ['Z15·An', 'Z19·An'], baustein: 'verteilen', nurFolge: true },
      ],
      offen: [{ id: 'P1.sitzen', satz: 'Wer sitzt wo?' }],
      ende: 'essen',
    },
    // … alle 23
  ],
};
```

Regeln für die Daten:

- **`fragen` eines Schritts sind Varianten.** In einem Lauf wird genau eine davon gespielt. Jeder Eintrag ist ein Name aus `inhalt/fragen.js`.
- **`folge`** nennt den Schritt, der als Folgefrage kommt, wenn das Kind diesen Schritt falsch macht. Schritte mit `nurFolge: true` kommen nie von selbst.
- **`raeume`** steht am Vorhaben und kann am Schritt überschrieben werden (T1 „große Schar“ mit 20).
- **`ueberall: true`** (nur U1) heißt: Das Vorhaben hat keinen festen Platz und kann an jedem Ort gespielt werden.
- **`zwilling`** ist gegenseitig: Steht H1 bei P1, steht P1 bei H1. Feste Paare aus `welt.md`: Essen auf der Wiese (P1, P2a bis P2d) und H1; P4 und H2; W1 und P5; P6 und H3.
- Die Tabellen in `welt.md` (Die 23 Vorhaben, Kekse teilen, Zuhause, Große Zahlen, Abdeckung) sind die Quelle. Wo die Abdeckungstabelle eine Perspektive nennt, die in der Vorhaben-Tabelle nicht ausdrücklich steht, legst du dafür einen Schritt an, der zum Anlass passt. Wo sie „alle“ sagt, bekommt jede Perspektive der Fähigkeit eine Variante.

- **Weitere Felder** (in Paket 0a dazugekommen, alle beschrieben am Kopf von `inhalt/welt.js`): `was` am Schritt (was in der Welt passiert, für Menschen), `verdeckt` und `kommen` für die beiden Zustände, `teil` und `stufe` nur am Bach (D16). Raum 20 steht nur an Schritten mit Z21. Ein Vorhaben ohne Zahlen hat kein `raeume`. Platzhalter im Anlass sind `{Gast}` und `{Gaeste}` und nur erlaubt, wenn das Vorhaben mindestens einen Gast braucht.

`inhalt/index.js` ergänzt: `inhalt.welt`, `inhalt.vorhaben[id]`, `inhalt.schritt[id]` (mit Rückverweis `vorhaben`, der ID des Vorhabens), `inhalt.gewaender[faehigkeitId]` (Menge der Gewänder), `inhalt.platz[id]`.

### 5.2 Ein Schritt im Code: `js/vorhaben/*.js`

Jede Datei exportiert `schritte`, ein Objekt von Schritt-ID zu Baufunktion. `js/vorhaben/index.js` sammelt sie und exportiert `GEBAUT` (alle Schritt-IDs, die es im Code gibt) und `baue(schrittId, ctx)`.

```js
// ctx: { frage: 'Z5·An', raum, wer: 'kind' | 'eule', lage, tag, zufall, kind (Bild), figurId, fehlerDerEule }
schritte['P1.holen'] = (ctx) => ({
  form: 'A3',                    // wie im Inhalt für ctx.frage
  kurz: 'Wie viele Teller brauchen wir?',
  karten, richtig,               // je nach Form, wie heute
  stellen,                       // nur Prüfen mit Fehlerstelle (D13): [{ platz, falsch: true|false }]
  async vor(s, e) {},            // richtet ein, was dieser Schritt zusätzlich braucht, und stellt die Bitte oder Frage
  async tu(s, e) {},             // nur Handlung
  async eule(s, e) {},           // die Eule macht den Schritt selbst und denkt laut, höchstens etwa fünf Sekunden
  async folge(s, e, ergebnis) {},// die Welt zeigt, was ist. ergebnis: { ok, wahl }. Sagt nur, was man sieht.
  async zerlege(s, e) {},        // Hilfestufe 3: der erste kleine Schritt, laut vorgemacht
  async loese(s, e) {},          // Hilfestufe 4: die Eule bringt es in Ordnung
  wirkung(lage, ergebnis) {},    // schreibt in die Lage, was jetzt gilt (z. B. lage.teller = 3)
});
```

Unterschiede zum heutigen Frage-Objekt:

- `vor` leert die Bühne **nicht**. Die Szene gehört dem Vorhaben und bleibt über alle Schritte stehen.
- `nach` heißt jetzt `folge` und urteilt nicht: kein „Das stimmt nicht“. Die Eule sagt, was sie sieht („Oh, der Hase hat keinen.“). Bei einem richtigen Ergebnis freut sich die Welt (der Gast bedankt sich, alle sitzen vor einem Teller).
- `zeige` teilt sich in `eule` (sie macht den ganzen Schritt als ihre Rolle), `zerlege` und `loese`.
- Am Ende von `folge`, `loese` und `eule` ist die Welt in einem **stimmigen Zustand**, mit dem der nächste Schritt weiterarbeiten kann. Nach `loese` fehlt kein Teller mehr.
- `ctx.fehlerDerEule` (wahr oder falsch) sagt einem Prüf-Schritt, ob die Eule sich diesmal vertut.

Jedes Vorhaben hat zusätzlich einen Eintrag `vorhaben['P1'] = { async aufbau(s, e, lage, tag), async anlass(s, e, lage, tag), async ende(s, e, lage, tag), offen: { 'P1.sitzen': async (s, e, lage) => {} } }`.

Umgesetzt in Paket 1b (P1). Was dabei festgelegt wurde:

- Jede Datei in `js/vorhaben/` exportiert `schritte` und `vorhaben`; `js/vorhaben/index.js` sammelt sie zu `schritte`, `szenen`, `GEBAUT` und `baue`.
- Die Lage gehört dem Vorhaben. `aufbau` richtet sie ein (`neueLage` in `js/vorhaben/picknick.js`: `personen`, `da`, `spaeter`, `gaeste`, `fehlt`). `folge` darf in die Lage schreiben, was die Welt gerade zeigt, etwa `lage.fehlt = { art: 'teller', ohne: ['hase'] }`; `wirkung` schreibt, was nach dem Schritt gilt.
- Zwei freiwillige Felder: `mitFolge(lage)` sagt, ob nach einem Fehler die Folgefrage passt (bei zu vielen Tellern fehlt nichts, also kein „Wie viele fehlen noch?“), und `stimmt(lage)` sagt nach der Folgefrage, ob die Welt schon in Ordnung ist (5.7).
- `soll(s)` gibt wie im alten Prototyp der Hilfe der Bühne an, wohin es geht (bei `verteile` eine Funktion, die den leeren Platz nennt).
- Eine Folge bei drei Karten verrät die Zahl möglichst nicht, damit der zweite Versuch etwas zählt: Beim Vorhersagen schaut die Eule nur kurz unter die Serviette, beim Klingeln zeigt sie den leeren Platz des neuen Gasts. Nur bei „Reichen die Becher?“ teilt sie aus, denn das ist die Folge. Bei einer Handlung zeigt sie, was passiert ist.
- Der Anlass bekommt die Namen der Gäste, die schon da sind; bei einem Gast heißt es „hat“ statt „haben“, ohne Gast „Wir haben Hunger.“.

Ergänzt in Paket 1c (P2a bis P2d):

- Die meisten Keks-Schritte bauen eine alte Frage um: `ausFrage(anlass)` in `js/vorhaben/picknick.js` nimmt die Frage aus `js/orte/picknick.js` (oder, wo das alte Picknick sie nicht hat, aus `js/orte/perlen.js` mit Keksen statt Perlen) und gibt ihr die Form eines Schritts. `vor` erzählt zuerst den Anlass des Schritts, dann kommt die alte Frage; `eule` macht sie vor wie `Spiel.macheVor`; `folge` freut sich nur, ein Fehler zeigt sich über den zweiten Versuch und `loese` wie im Prototyp. Eine Folgefrage gibt es dort nicht (`mitFolge` ist falsch).
- `keksWorte(text)` tauscht in allen Sätzen der geliehenen Fragen Perle gegen Keks, Matte gegen Teller und „Das stimmt nicht.“ gegen „Da habe ich mich vertan.“, damit die Eule nicht urteilt.
- Geliehen aus dem Perlentisch: Z1·Vo, Z8·Vo und Z19 (alle Perspektiven). Z15·An ist ein eigener Schritt `P2a.noch`: Die Eule hat zu wenig Kekse und fragt „Wie viele Kekse fehlen noch?“; er kommt auch als Folgefrage nach `P2a.hunger`, wenn die Eule zu wenige bekam.
- Prüf-Fragen aus dem alten Prototyp würfeln selbst, ob sich die Eule vertut; `ctx.fehlerDerEule` gilt nur für neu gebaute Schritte.

### 5.3 Lernstand Version 2: `js/lernstand.js`

```js
{
  version: 2,
  profil: { … wie heute … },
  sitzungen: [{ id: '2026-12-01', start, ende }],     // D4: der Tag
  stand: { 'Z14@5': { perspektiven: { Ma: [{ r: 1, s: '2026-12-01', g: 'kekse' }, { r: 0, s: '…', g: 'T1', a: 'k' }] }, … } },
  tag:  { … Abschnitt 5.4 … },
  welt: { … Abschnitt 5.4 … },
}
```

- `werte(inhalt, stand, { key, perspektive, richtig, sitzung, jetzt, mitHilfe, probe, gewand, art })`: `gewand` und `art` (`'k'`, `'h'` oder nichts) werden mitgespeichert. Ohne `gewand` (alter Prototyp) wird `'alt'` gespeichert.
- `erfuelltMeisterung` verlangt zusätzlich: Die richtigen Antworten der Fähigkeit über alle Perspektiven kommen aus mindestens `gewaenderNoetig(inhalt, id, gebaut)` Gewändern (D3). `gebaut` ist die Menge der gebauten Gewänder; ohne Angabe gilt 1, damit alte Aufrufe und Tests unverändert bleiben.
- `art: 'k'` bei einer gemeisterten Fähigkeit: kein `wackelt`, kein `zurueck`; `wiederholung.faellig = jetzt + TAG` (D6).
- `zieheUm(stand)`: Version 1 wird Version 2. Antworten bekommen `g: 'alt'`, Sitzungs-IDs bleiben, `tag` und `welt` werden angelegt. `js/speicher.js` ruft das beim Laden auf.
- `gelungenIn(stand, key)`: Menge der Gewänder mit mindestens einer richtigen Antwort. Die Auswahl braucht sie.
- Für den Elternbereich: `merktSelbst(stand, key)` zählt Antworten mit `a: 'k'` (Anzeige „merkt es selbst“ kommt in Paket 4f).
- Umgesetzt in Paket 0b, mit zwei Abweichungen: Ohne `gewand` speichert `werte` kein Feld `g`, eine Antwort ohne `g` zählt überall als `'alt'` (so bleiben die Erwartungen der alten Tests unverändert, wie Paket 0b verlangt). Weil von jeder Perspektive nur acht Antworten bleiben, merkt sich der Eintrag die Gewänder mit Gelingen zusätzlich in `gelungen`. `werte` liefert bei selbst korrigiert und gemeistert das Ereignis `'selbst'`.
- Nachgetragen in Paket 0d: `gewaenderNoetig(inhalt, key, gebaut)` nimmt den Lernschritt (`'Z5@3'`), nicht die Fähigkeit. Gezählt werden nur Gewänder, in denen dieser Lernschritt von selbst kommt: kein Schritt mit `nurFolge`, nicht im geheimen Baumhaus, und der Schritt erlaubt den Raum. `baueWelt` legt dafür `inhalt.gewaenderJe[key]` an. Vorher zählte etwa für Z3@10 im Stand von Schritt 1 das Gewand K1 mit, das nur die Räume 3 und 5 hat; das Kind konnte Z3@10 dann nie meistern.

### 5.4 Tageszustand und Weltzustand: `js/tageszustand.js`

```js
stand.tag = {
  datum: '2026-12-01',
  gaeste: ['baer', 'hase'],        // heute dabei, in fester Reihenfolge
  anlass: { gast: 'baer', grund: 'hunger' },   // aus js/geschichte.js
  platz: 'picknick',               // wo Kind und Eule gerade sind
  besucht: ['picknick'],           // Plätze in der Reihenfolge des Tages
  gespielt: ['P1'],                // Vorhaben von heute
  geuebt: { Z5: 'P1' },            // Fähigkeit: Gewand, in dem sie heute gewertet wurde
  amZug: 'eule',                   // wer als Nächstes den Weg wählt
  eulenwahlen: 0,                  // für D9
  spielzeit: 184000,               // Millisekunden in Vorhaben und auf Wegen, ohne Pausen
  muede: false, beendet: false,
  verlauf: [],                     // die gewerteten Antworten des Tages, für die Erfolgsquote
};
stand.welt = {
  bruecke: { bretter: 6, gelaender: ['kreis-rot', …], kaputt: null },   // was gebaut ist, bleibt
  besuche: { picknick: 12, teich: 3, … },                               // für „Lieblingsort“
  kindWahlen: ['picknick', 'picknick', 'spielplatz'],                   // die letzten zehn Wahlen des Kindes
  zuletzt: { picknick: 'P2b' },                                         // das letzte Vorhaben je Platz (D16)
  laeufe: { P1: { anlass: 0, gaeste: ['baer', 'hase'], raum: 5, kind: ['P1.holen'], reihenfolge: 0 } },   // der letzte Lauf je Vorhaben (D16)
};
```

Reine Funktionen: `neuerTag(stand, jetzt, zufall)`, `heute(stand, jetzt)` (liefert den laufenden Tag oder legt einen neuen an), `merkeVorhaben(tag, vorhaben, ergebnisse)`, `merkeWeg(tag, welt, platz, wer)`, `zaehleZeit(tag, ms)`, `istMuede(tag, dauer)` (wahr, wenn `spielzeit >= dauer` und `besucht.length >= 2`), `gaesteFuer(raum, figurId, zufall)` (1 Gast im Raum 3, bis 3 im Raum 5, nie mehr als 4), `ausgeschlossen(inhalt, tag)` (Vorhaben, deren Zwilling heute gespielt ist).

Umgesetzt in Paket 0c, mit diesen Ergänzungen: `neuerTag` und `heute` nehmen als viertes Argument den Zahlenraum, nach dem die Gäste kommen (ohne Angabe 5). Ein neuer Tag steht an der Kreuzung (`platz: 'kreuzung'`, `besucht: []`); `istMuede` zählt die Kreuzung nicht als Platz. `merkeWeg(tag, welt, platz, null)` ist ein Gang ohne Wahl und wechselt nicht, wer am Zug ist. Neu ist `merkeLauf(welt, vorhaben, platz, lauf)` für `welt.zuletzt` und `welt.laeufe` (D16); ein Lauf hat zusätzlich `teil`, `zahlenAnders` und `datum`.

Nachgetragen in Paket 0d: `stand.welt.wartet` zählt je offenem Lernschritt die Spieltage, an denen er kein Schritt des Kindes war (`{ 'Z5@3': 3 }`). `merkeWarten(inhalt, stand, tag, gebaut)` läuft am Ende jedes Spieltags (`gebaut`: die gebauten Gewänder); gezählt werden nur Lernschritte, die in einem gebauten Gewand von selbst kommen. Eine Folgefrage setzt nicht zurück, nur ein Schritt des Kindes; deshalb trägt ein Ergebnis aus `js/ablauf.js` bei einer Folgefrage `folge: true`, und `merkeVorhaben` übernimmt das in den Verlauf.

### 5.5 Auswahl in der Welt: `js/weltwahl.js`

Alles hier ist rein und nutzt `kandidaten`, `proben`, `erfolgsquote` aus `js/auswahl.js` weiter. Der Kniff: Ein Vorhaben lässt sich als „Ort“ im alten Sinn darstellen (`alsOrt(vorhaben)` liefert `{ id, handlungen: [{ id: schritt.id, fragen }] }`), dann gelten alle bestehenden Regeln (offen, sicher, ruht, Wiederholung, Nachprüfung, Rang der Perspektiven, Schnellprobe) ohne Änderung.

```js
// Welche Schritte übernimmt wer? ctx: { sitzung, jetzt, verlauf, zufall, gebaut }
rollen(inhalt, stand, tag, vorhaben, ctx) →
  { raum, wert, schritte: [{ id, wer: 'kind' | 'eule', frage, key, art, vormachen, grund }] }
```

Regeln für `rollen`, in dieser Reihenfolge:

1. Kandidaten des Vorhabens bestimmen. Kandidaten, deren Fähigkeit heute schon in einem anderen Gewand gewertet wurde (`tag.geuebt`), fallen weg: Diesen Schritt macht die Eule.
2. Den wichtigsten Kandidaten wählen wie `waehle` heute (Wiederholung, Nachprüfung, Neues nach Stufe, Schnellprobe bei hoher Quote). Bei gleichem Rang gewinnt der, dessen Fähigkeit in diesem Gewand noch nicht gelungen ist (`gelungenIn`). Sein Zahlenraum ist der Raum des Laufs (D7).
3. Bis zu zwei weitere Kind-Schritte aus den Kandidaten desselben Raums, je Schritt höchstens eine Variante, keine zwei Schritte derselben Fähigkeit (D8).
4. Gibt es keinen Kandidaten, bekommt das Kind einen Schritt, dessen Fähigkeit es gemeistert hat, ohne Wertung (`art: 'frei'`), sonst nur den offenen Teil.
5. Alle übrigen Schritte ohne `nurFolge` macht die Eule (`wer: 'eule'`), in der Reihenfolge der Daten. Wird ein Vorhaben mit vielen Schritten zu lang, darf `rollen` Eulen-Schritte weglassen, die für die Lage nicht nötig sind (Feld `noetig: true` am Schritt hält die anderen); mehr als fünf Schritte hat kein Lauf.
6. Ist die Perspektive eines Kind-Schritts `Pr`, wird `fehlerDerEule` mit der Wahrscheinlichkeit ½ gesetzt.
7. `wert` ist die Summe über die Kind-Schritte: fällige Wiederholung oder Nachprüfung 3, Neues im zweiten Gewand (in einem anderen schon gelungen, hier noch nicht) 4, sonstiges Neues 2, Schnellprobe 2, frei 0.

```js
waehleVorhaben(inhalt, stand, tag, platz, ctx) → { vorhaben, rollen } | null
```

Nimmt die gebauten Vorhaben des Platzes (und U1), ohne die heute gespielten, ohne `ausgeschlossen` und ohne das zuletzt an diesem Platz gespielte (`welt.zuletzt`, D16; diese letzte Sperre fällt nur weg, wenn sonst nichts spielbar ist). Für das gewählte Vorhaben wählt es Anlass, Reihenfolge und, bei gleichwertigen Kandidaten, die Kind-Schritte so, dass sich der Lauf vom letzten Lauf (`welt.laeufe`) nach D16 unterscheidet. Wählt den höchsten `wert`; bei Gleichstand das am längsten nicht gespielte. Hat keines einen Wert über 0, wählt es eines mit freiem Schritt, damit der Besuch nie leer ist.

```js
waehleWeg(inhalt, stand, tag, ctx) → { ziel, zweites: platz | null, satz }
kindWege(inhalt, stand, tag, ctx) → [{ platz, gebaut: true | false }]
```

Regeln für `waehleWeg`:

1. Möglich sind alle gebauten Orte außer dem aktuellen Platz (Regel 6 in Abschnitt 1) und außer Orten, an denen `waehleVorhaben` nichts findet.
2. Der Wert eines Orts ist der Wert seines besten Vorhabens, plus 2, wenn dessen wichtigste Fähigkeit an keinem der Orte liegt, die das Kind bei seinen letzten zehn eigenen Wahlen gewählt hat (die Lücke, die das Kind von selbst nicht erreicht). Liegt der Weg über den Bach und ist die Brücke heute kaputt (D15), zählt der Wert von W1 zur Hälfte dazu.
3. Bei Gleichstand gewinnt der Ort, der heute noch nicht besucht wurde, dann der am längsten nicht besuchte.
4. Das Zuhause wählt die Eule nur, wenn es den höchsten Wert hat; müde wird sie über `istMuede`, nicht über die Wegwahl.
5. Bei jeder dritten Wahl (`tag.eulenwahlen % 3 === 2`) liefert sie zusätzlich `zweites`, den Ort mit dem zweithöchsten Wert, und das Kind wählt zwischen beiden (D9).
6. `satz` ist ein Wunsch des Ziels aus `plaetze[].wunsch`, dazu immer „Nächstes Mal bist du dran.“

`kindWege` liefert alle Orte außer dem aktuellen. Nicht gebaute Orte kommen mit `gebaut: false` und werden am Wegweiser grau gezeigt.

Umgesetzt in Paket 0c. Was dabei festgelegt wurde:

- `ctx.gebaut` ist die Menge der gebauten **Vorhaben** (IDs); ohne Angabe gelten alle als gebaut. `gebauteGewaender(inhalt, gebaut)` macht daraus die Menge der Gewänder, die `werte` für „zwei Gewänder“ braucht.
- Hat der wichtigste Kind-Schritt keinen Zahlenraum, ist der Raum des Laufs der größte Raum des Vorhabens, in dem das Kind eine seiner Fähigkeiten erreicht (offen oder gemeistert), sonst der kleinste.
- Am Bach gehört ein Lauf zu einem Teil (`teil`): Alle Kind-Schritte stammen aus dem Teil des wichtigsten; ohne Kind-Schritt ein anderer Teil als beim letzten Lauf.
- Ein Vorhaben ist an einem Platz nur spielbar, wenn die Gäste des Tages für seine Mindestzahl reichen.
- D16 (2): Der Anlass wechselt immer. Reicht das nicht, wechseln die Gäste (andere Auswahl aus den Gästen des Tages), sonst die Kind-Schritte (bei gleichem Rang gewinnt, was beim letzten Lauf nicht dran war). Hilft beides nicht, setzt der Lauf `zahlenAnders: true`, und die Schritte wählen andere Zahlen als beim letzten Lauf (ab Paket 1b). `unterschiede(lauf, letzter)` zählt die Unterschiede.
- `brueckeKaputt(inhalt, stand, tag, ctx)` setzt D15 um, `wegUeber(inhalt, a, b)` nennt die Wegstation zwischen zwei Orten. `waehleWeg` liefert zusätzlich `werte` je Ort, damit Tests und Simulation die Wegwahl nachvollziehen können.

Nachgetragen in Paket 0d, weil die Simulation Lücken zeigte, die die Eule sonst nie erreicht hätte:

- **Zweites Gewand (Regel 1):** `js/auswahl.js` bietet sichere Perspektiven nicht mehr an. Ist ein Lernschritt in allen Perspektiven sicher, aber erst in einem Gewand gelungen, bietet `rollen` ihn in einem Vorhaben eines anderen Gewands wieder als `'neu'` an (Wert 4 wie jedes zweite Gewand). Ohne das blieb ein Kind, das Z1 ganz beim Kekse teilen gelernt hatte, für immer offen.
- **Wer lange wartet, kommt zuerst (Regel 2 und 7):** Wartet ein Lernschritt seit `WARTEN = 4` Spieltagen (`stand.welt.wartet`), steht er vor allen anderen Kandidaten, der am längsten wartende zuerst, und sein Schritt zählt 5 mehr. So legt er auch den Zahlenraum fest. Ohne das kam Z5@3 bei einem langsamen Kind nie dran, weil Z3@10 (kleinere Stufe) jeden Tag den Raum 10 festlegte.
- **Freier Schritt (Regel 4):** Gibt es keinen gemeisterten Schritt, darf das Kind ohne Wertung einen Schritt machen, dessen Fähigkeit heute schon in einem anderen Gewand gewertet wurde. Sonst stand ein Kind in U1 nur daneben.
- **Zwilling (waehleVorhaben):** Ein Vorhaben, das heute seinen Zwilling sperren würde, obwohl dort ein lange wartender Lernschritt drankäme, den es selbst nicht bietet, kommt nach allen anderen. Sonst sperrte Schmuck fürs Fest (P5) jeden Tag die Brücke, und R5·Pr liegt nur dort. Bei gleichem Wert kommt ein Vorhaben mit Schritt des Kindes vor einem mit nur offenem Teil.
- **Zum Bach (waehleWeg):** Ist die Brücke kaputt, kann die Eule auch zum Bach führen, mit dem Wert von W1 (und dem Bonus für Lücken nach Regel 2). Sonst erreichte sie Fähigkeiten, die nur an der Brücke liegen (etwa G2, G5 und R5·Pr), nur auf dem Weg zwischen Picknick und Spielplatz, und vor Schritt 4 gar nicht.

### 5.6 Bausteine: `js/bausteine/*.js`

Ein Baustein ist ein Modul mit Funktionen, die auf der Bühne arbeiten und von den Schritten aufgerufen werden. Er kennt keine Fähigkeit und keinen Lernstand. Er entsteht, indem du die Hilfsfunktionen aus den alten Ortsprogrammen zusammenführst und verallgemeinerst, nicht indem du sie neu erfindest.

| Baustein | Muss können | Woher der Code kommt |
|---|---|---|
| `verteilen.js` | Vorrat und Plätze aufstellen (Plätze mit Bild und Stempel); das Kind zieht n Dinge vom Vorrat auf Plätze (`ziehe`), verteilt reihum (`verteile`), die Eule tut es (`gibAus`, auch mit Absicht falsch); zählen mit Antippen; prüfen, ob jeder Platz eins hat (`ohne()` liefert die leeren Plätze); eine Stelle antippen; Zehner-Behälter (zwei Reihen zu fünf Fächern) als Vorrat oder Ziel | `picknick.js` (`zeigeAnzahl`, `pruefeAnzahl`, `richte`, `teileAus`, `verteilt`), `tisch.js`, `teich.js`; Bühne: `lege`, `schiebe`, `verteile`, `gib`, `zaehle`, `leuchtePlatz` |
| `reihe.js` | Eine Reihe von Plätzen mit Plan darüber (ganz, nur Anfang, mit Lücke, mit Fehler); Teile mit Form, Farbe, Punkten, Größe; das Kind setzt Teile ein, auch gedreht; die Eule setzt fort; Stelle antippen; „der Wievielte“ | `perlen.js` (Muster, Kette), `bauecke.js` (Formen, Drehen, `ordne`), `spielplatz.js` (Schlange) |
| `bahn.js` | Felder 1 bis 10 (20), Figuren darauf, hüpfen mit Mitzählen, Felder verdecken, Feld wählen, Würfel oder Zahlkarte als Auftrag | `wuerfelspiel.js`, `spielplatz.js`; Bühne: `zeigeBahn`, `huepfe`, `waehleFeld`, `deckeBahn` |
| `nebeneinander.js` | Zwei oder drei Dinge mit einer Größe (Länge, Gewicht, Inhalt); anlegen an eine Lücke, Wippe kippt, umschütten; das passende wählen; mit Einheiten auslegen und zählen | `teich.js` (`zweiStoecke`), `spielplatz.js` (Wippe), `picknick.js` (`becher`), `bauecke.js` (Messen) |
| `gemeinsam.js` | `anzahl`, `zw`, `muenze`, `optionen`, `knapp`, `rechnung` (heute in `picknick.js`); **Verdeckt** (`decke`, `luefte`, Schild mit Zahl); **Kommen und Gehen** (ein Gast, eine Ente kommt oder geht, mit Platz in der Szene) | `picknick.js`, Bühne: `decke`, `setzeGast` |

Umgesetzt in Paket 1b: `gemeinsam.js` hat die reinen Hilfen aus `picknick.js`, `verteilen.js` dazu `richte` und `teileAus` (beide aus `picknick.js`, das alte Picknick holt sie von dort) und für die neue Welt `ohne`, `gibAus`, `raeumeZurueck`, `alleAuf`, `zaehleAlle`, `tippeJeden`, `entmarke`. Die Bühne kann `zeigeKulisse(bild)` (ein Bild aus `js/kulissen.js`, keine ID), `richtePlatz(name, platz)` (ein Platz, den eine Szene zur Laufzeit festlegt, etwa der Teller jedes Gasts), `setzeGaeste(liste)` und `gastBild(id)`; `stempel(id)` steht in `js/bilder.js`. Verdeckt nutzt vorerst die Serviette der Bühne (`decke`), Kommen und Gehen der Gäste macht P1 selbst; beides wandert in Paket 1c nach `gemeinsam.js`.

Ergänzt in Paket 1c: `gemeinsam.js` hat **Verdeckt** (`verdecke(s, platz, schild)`, `deckeAuf`, `luefte(s, platz, ms)`: kurz drunter schauen) über die Serviette der Bühne und **Kommen und Gehen** als reine Regeln auf der Lage (`kommt(lage, wer)` hält die Reihenfolge der Sitze, `geht(lage, wer)`). P1 nutzt beides. Die vier Keks-Vorhaben spielen vorerst auf der alten Picknickdecke mit zwei Tellern und Korb (`kulisse: 'picknick'` im Eintrag der Szene, siehe 5.9), weil die geliehenen Fragen deren Plätze brauchen. Der Gast winkt hinter der Decke, solange die Eule den Anlass erzählt, und sitzt beim Essen am Ende mit am Teller, wie im Prototyp.

Neue Methoden der Bühne nur für das, was mehreren Bausteinen fehlt: `zeigeKulisse(id)`, `setzeGaeste(liste)` (bis zu vier Gäste mit Stempel und festem Platz), `stempel(figurId)` als kleines Bild in `js/bilder.js`, `waehleStelleOderDaumen(stellen)` (D13), `zeigeWegweiser(wege)`, `geheNach(platz)`. Halte `js/buehne.js` unter 1500 Zeilen; was nur ein Baustein braucht, steht im Baustein.

**Platz auf dem Bildschirm.** Sechs Figuren am Tisch mit Teller, Becher und Stempel sind die engste Szene. Prüfe sie zuerst bei 360 × 640 Pixeln. Kein Ding, das das Kind anfassen muss, ist kleiner als heute ein Keks.

### 5.7 Ablauf eines Vorhabens: `js/ablauf.js`

```js
spieleVorhaben({ inhalt, stand, tag, vorhaben, rollen, buehne, eule, baue, sichere, jetzt, zufall })
  → { ende: 'fertig' | 'pause' | 'weg', ergebnisse: [{ schritt, key, perspektive, r, art }] }
```

Der Ablauf:

1. `aufbau` stellt die Szene, `anlass` erzählt ein bis zwei Sätze. Dann fragt die Eule einmal, ob das Kind mitmacht (die heutige Lust-Frage, E34). Bei Nein macht die Eule alle Schritte selbst, das Kind schaut zu, nichts wird gewertet.
2. Die Schritte laufen in der Reihenfolge aus `rollen`.
3. **Schritt der Eule:** `q.eule(s, e)`. Sie denkt beim ersten Mal ausführlich laut, später knapp (`stand.profil.gezeigt.schritte[id]` zählt mit).
4. **Schritt des Kindes:**
   1. Braucht die Fähigkeit das Vormachen (E31, `vormachen` aus `rollen`), macht die Eule denselben Schritt zuerst einmal mit anderen Zahlen als ihre eigene Tat („Ich hole die Becher. Wir sind vier, also vier.“), dann ist das Kind dran. `merkeVorgemacht` wie heute.
   2. `q.vor`, dann `hoereAntwort` (aus `js/antwort.js`, mit den Zeiten der Stille). Tippt das Kind ein zweites Mal auf die Eule oder greift die Hilfe nach Stille, gilt der Schritt als „mit Hilfe“ und wird nicht gewertet (D5).
   3. **Richtig:** `q.folge` mit `ok: true`, `q.wirkung`, werten mit `r: 1`.
   4. **Falsch:** `q.folge` mit `ok: false` zeigt die Folge (Hilfestufe 1). Werten mit `r: 0`. Dann:
      - Hat der Schritt eine `folge` und ist deren Fähigkeit für das Kind **erreichbar** (offen oder gemeistert, im Raum des Laufs), kommt die Folgefrage als eigener Schritt des Kindes (Hilfestufe 2) und wird für ihre eigene Fähigkeit normal gewertet. Danach bringt `loese` die Welt in Ordnung, falls sie es noch nicht ist.
      - Sonst bekommt das Kind einen zweiten Versuch am selben Schritt. Gelingt er, wird die Art der gespeicherten Antwort `'k'`.
      - Gelingt er nicht: `q.zerlege` (Hilfestufe 3), dritter Versuch. Gelingt auch der nicht: `q.loese` (Hilfestufe 4). In beiden Fällen ist die Art `'h'`.
   5. Bei Prüfen (D13): Hat sich die Eule vertan und das Kind merkt es nicht, zeigt `folge` den Fehler, und die Eule korrigiert sich laut selbst.
5. Offene Teile (`offen`) kommen an der Stelle, die das Vorhaben festlegt. Jede Antwort gilt, die Eule nimmt sie mit einem Satz auf.
6. `ende` zeigt, was Freude macht (alle essen, rutschen, über die Brücke gehen). Danach `merkeVorhaben`, `sichere`.
7. Abbruch: Verlässt das Kind die Szene oder antwortet lange nicht, endet der Lauf ohne weitere Wertung (D12).

`werte` wird für jeden gewerteten Schritt sofort aufgerufen, mit `gewand: vorhaben.gewand`, `sitzung: tag.datum`. Der Eintrag kommt in `tag.verlauf` und `tag.geuebt`.

Umgesetzt in Paket 1a. Was dabei festgelegt wurde:

- `spieleVorhaben` nimmt zusätzlich `szene` (der Eintrag des Vorhabens im Code mit `aufbau`, `anlass`, `ende`, `offen`), `gewaender` (die gebauten Gewänder für `werte`, D3), `kind` und `figurId`. Die Klasse `Ablauf` erweitert `Zuhoeren` aus `js/antwort.js`, wie `Spiel` im alten Prototyp.
- Die Lust-Frage heißt „Machst du mit?“. Ohne Antwort geht es weiter wie bei Ja.
- Ein offener Teil kommt nach dem Schritt, den sein Feld `nach` nennt; ohne `nach` nach dem letzten Schritt, vor `ende`.
- Die Eule bekommt beim ersten Mal je Schritt `ctx.ausfuehrlich`, beim Vormachen `ctx.vormachen`.
- Zweites Tippen auf die Eule: `Zuhoeren` hat dafür den Schalter `zweiterRufHilft`. Der Ablauf setzt ihn; der alte Prototyp bleibt, wie er war.
- Folgefrage: Ihr Ergebnis trägt `folge: true`. Der falsche erste Versuch des Schritts wird ohne Art gewertet (die Folgefrage ist kein zweiter Versuch am selben Schritt). Danach löst `loese` des Schritts, wenn die Folgefrage falsch war oder `q.stimmt(lage)` falsch meldet (`stimmt` ist freiwillig).
- Zweiter Versuch gibt es wie im alten Prototyp nur bei drei Karten und Handlungen (`zweiterVersuch`). Bei Daumen und zwei Seiten löst die Eule gleich, Art `'h'`. Bei Prüfen mit Fehler der Eule bekommt `folge` zusätzlich `fehlerDerEule: true`.
- Nach einem Abbruch kommt, was schon gewertet ist, mit `merkeVorhaben` in den Tag; das Vorhaben gilt dann als heute gespielt.

Ergänzt in Paket 1b:

- `spieleVorhaben` nimmt zusätzlich `lauf` (aus `waehleVorhaben`). Die Lage beginnt als `{ lauf, raum, schritte, figurId }` (`schritte`: die Schritt-IDs des Laufs), `aufbau` richtet den Rest ein.
- Eine Folgefrage kommt nur, wenn `q.mitFolge?.(lage)` nicht falsch ist.
- Gelingt der dritte Versuch nach dem Zerlegen, kommt `q.folge` mit `ok: true` wie nach einem gelungenen zweiten Versuch, damit die Welt danach stimmt.

Ergänzt in Paket 1c:

- **Einstufung (D11)** als Vorspann: Hat der Eintrag der Szene `einstufung` (Fähigkeit-Variante zu Schritt-ID, bei P2a `{ 'Z5·Ma': 'P2a.hunger', 'Z8·Er': 'P2a.mehr' }`) und ist das Kind noch nicht eingestuft, macht die Eule nach der Lust-Frage einmal „Gibst du mir … Kekse?“ mit kleinen Zahlen vor, sagt „Jetzt du.“ und stellt dann die Bitten aus `neueEinstufung` wie `Spiel.stufeEin`. Danach gilt `profil.eingestuft`. Schaut das Kind nur zu, gibt es keine Einstufung.
- Nach jeder Frage räumt der Ablauf Karten und Daumen weg (`raeumeAntworten`), die Szene bleibt.

### 5.8 Ablauf eines Tages: `js/tag.js`

```js
spieleTag({ inhalt, stand, buehne, eule, einstellungen, sichere, jetzt, zufall }) → 'heim' | 'muede' | 'pause' | 'baumhaus'
```

1. **Neuer Tag:** Kulisse Kreuzung, Gäste kommen, die Eule erzählt den Anlass des Tages. K1 läuft, wenn `waehleVorhaben` an der Kreuzung etwas findet. Am allerersten Tag gilt D11. Ein angefangener Tag geht am Wegweiser weiter.
2. **Wegwahl:** Ist `tag.amZug === 'kind'`, zeigt der Wegweiser `kindWege` (gebaute Orte farbig, nicht gebaute grau und nicht antippbar; das Zuhause ist dabei, wenn es gebaut ist; vor Schritt 4 steht dort stattdessen ein Bild „heimgehen“, das den Tag beendet). Sonst `waehleWeg`: Die Eule sagt ihren Wunsch und „Nächstes Mal bist du dran.“, oder sie zeigt zwei Wege zur Wahl. Danach wechselt `amZug`.
3. **Gang:** kurzer Gang zum Ziel. Führt er über den Bach (Picknick ↔ Spielplatz) und ist die Brücke kaputt, läuft dort W1; ist sie heil, gehen alle hinüber. Gäste und Rucksäcke gehen mit.
4. **Am Platz:** `waehleVorhaben`, `spieleVorhaben`. Genau ein Vorhaben je Besuch.
5. **Am Zuhause** fragt die Eule nach dem Vorhaben: „Bleibst du zu Hause, oder gehen wir noch mal raus?“ (zwei Bilder, ohne Wertung). Bleiben beendet den Tag (`'heim'`). Diese Frage kommt auch, wenn die Eule hingeführt hat.
6. **Müdigkeit:** Nach jedem Vorhaben `istMuede(tag, einstellungen.minuten * 60000)`. Ist sie müde: „Ich bin ein Nachttier, am Tag schlafe ich. Ich bin langsam müde und muss schlafen. Morgen treffen wir uns wieder.“ Die Gäste packen, Ende (`'muede'`). Ist das Zeitlimit im Elternbereich aus, wird sie nie müde.
7. **Baumhaus:** Nur bei `'heim'` und wenn `ladeEin` aus `js/baumhaus.js` ja sagt, lädt die Eule ein. Bei `'muede'` nie.
8. Sonst weiter bei 2.

Umgesetzt in Paket 1d. Was dabei festgelegt wurde:

- `spieleTag` nimmt statt `buehne` die Funktion `neueBuehne(kulisse)` (jede Szene bekommt eine neue Bühne), dazu `gebaut` (die ganz gebauten Vorhaben, `gebauteVorhaben` aus `js/vorhaben/index.js`), `kind`, `figurId` und für Tests `ui` (die Bühnenteile aus `js/wegweiser.js`) und `spiele` (`spieleVorhaben`). Es liefert zusätzlich `'weg'`, wenn das Kind die Szene verlässt; dann bleibt der Tag offen.
- Die reinen Regeln: `beginneTag` (neuer Tag mit Anlass aus `waehleGeschichte` am Picknick; der Gast der Geschichte steht vorn in `tag.gaeste`, die Geschichte von gestern in `welt.geschichte`, so bleibt das Muster der Gäste), `naechsterGang` (Wahl des Kindes, Wahl der Eule, zurück zur Kreuzung oder nichts mehr) und `tagesRaum` (wie in der Simulation).
- Die Bühnenteile stehen in `js/wegweiser.js`, nicht in der Bühne: `zeigeKreuzung`, `kindWaehlt`, `euleWaehlt`, `gehe` (ein Satz und kurz dunkel, noch ohne Laufen), `muede` (das Bild der müden Eule: halb geschlossene Augen, `figur('eule', { muede: true })`), `heim`, `einladen`, `bleiben`. Die Wahl zeigt immer die Kreuzung mit dem Wegweiser; die Schilder sind Teil der Kulisse (`js/kulissen.js`), beim Wählen liegen Tippflächen mit Schein darüber.
- Am Wegweiser wartet die Eule ohne Frist; ein Tipp auf die Eule wiederholt „Wohin gehen wir?“, der Knopf oben links verlässt den Tag (`'weg'`). Bietet die Eule zwei Wege an, gilt ohne Antwort ihr Wunsch.
- Ein angefangener Tag beginnt an der Kreuzung (`merkeWeg` ohne Wahl) und geht am Wegweiser weiter, ohne Morgen und ohne K1.
- Gibt es heute nirgends mehr ein Vorhaben, wird die Eule müde.
- Die Einladung ins Baumhaus fragt wie im Prototyp „Psst! Spielst du mit mir im Baumhaus?“; nur bei Ja liefert der Tag `'baumhaus'`.
- Der Knopf „Pause überspringen“ im Elternbereich öffnet auch den beendeten Tag wieder (D14: Er behält sein Datum).

### 5.9 Einstieg: `js/start.js`

- `?welt` oder `daten.einstellungen.welt === true` startet nach der Wahl des Kindes `spieleTag` statt der Karte. Der Schalter „Neue Welt ausprobieren“ steht im Elternbereich.
- `?welt&vorhaben=P1` spielt ein Vorhaben direkt, `?welt&vorhaben=P1&rollen=kind` gibt dem Kind alle Schritte, `&raum=5` legt den Zahlenraum fest. Das ist nur zum Ansehen und wertet nicht, wie heute `?alle`.
- Umgesetzt in Paket 1b, dazu: `&rollen=eule` (die Eule macht alles), `&gaeste=baer,hase`, `&reihenfolge=1` und `&frage=Z8·Pr` (diese Variante, wo der Schritt sie hat). Das Spiel arbeitet auf einer Kopie des Lernstands. `window.eulentour = { ablauf, buehne }`, nach dem Ende auch `ende`.
- Ergänzt in Paket 1c: `?welt&vorhaben=P2a` bis `P2d`; die Bühne nimmt die Kulisse aus dem Eintrag der Szene (`kulisse`, sonst `'welt'`).
- Ergänzt in Paket 1d: `?welt` ohne `vorhaben` oder `einstellungen.welt` spielt einen Tag (`spieleWelt`), gewertet auf dem echten Lernstand. Ist der Tag beendet, schläft die Eule. `?welt&vorhaben=K1` zeigt K1; der Lauf bekommt dort wie im Tag `grau`, die grauen Schilder.
- `window.eulentour = { tag, buehne }` bleibt für das Ausprobieren im Browser.

## 6. Die Arbeitspakete

Jedes Paket nennt, was gebaut wird, welche Dateien es berührt und woran man erkennt, dass es fertig ist. „Fertig“ heißt immer auch: Regeln 2 und 10 aus Abschnitt 0 sind erfüllt.

### Schritt 0: das Gerüst (kein Bild, nichts ändert sich für Kinder)

**0a. Die Welt als Daten und ihre Prüfung.**

- `inhalt/welt.js` mit allen Plätzen, dem Querweg und allen 23 Vorhaben samt Schritten, Varianten, Folgen, Zwillingen, Räumen, Gästezahl, Anlass-Sätzen und Elterntexten (Abschnitt 5.1). `inhalt/index.js` baut die Nachschlagetabellen.
- `werkzeuge/pruefe-inhalt.mjs` prüft zusätzlich (Funktion `pruefeWelt`):
  1. Jede der 149 Fragen kommt in mindestens einem Schritt vor.
  2. Jede Fähigkeit hat mindestens zwei Gewänder; jede Fähigkeit mit Zahlenräumen hat **in jedem ihrer Räume** mindestens zwei Gewänder.
  3. Jede Fähigkeit aus dem Bereich Zahl liegt an mindestens zwei verschiedenen Plätzen (E20).
  4. Jede `folge` zeigt auf einen vorhandenen Schritt desselben Vorhabens mit `nurFolge`; jeder `nurFolge`-Schritt wird von einer Folge benutzt.
  5. `zwilling` ist gegenseitig; Zwillinge liegen an verschiedenen Plätzen oder sind als Paar in `welt.md` genannt.
  6. Jedes Vorhaben hat Platz (oder `ueberall`), mindestens zwei Anlässe (D16), Elterntext, mindestens zwei Schritte ohne `nurFolge` und höchstens einen Platz. Schritt-IDs sind eindeutig und beginnen mit der Vorhaben-ID.
  7. Jeder Ort hat mindestens drei Vorhaben (U1 zählt an jedem Ort mit), damit die Abwechslung am Platz (D16) nie an der Auswahl scheitert. `reihenfolgen` enthalten nur Schritte des Vorhabens und jede Reihenfolge enthält alle Schritte mit `noetig`.
  8. Für jede Fähigkeit und jeden Raum gibt es ein Vorhaben, in dem ihr Schritt von selbst kommt, nicht nur als Folgefrage. (Geändert in Paket 0a: Die ursprüngliche Fassung verlangte, dass kein Lernziel nur an einem Zwillingspaar hängt. Das widerspricht `welt.md`, wo M2 bis M7 genau an W1 und P5 hängen. Unkritisch, weil sich Zwillinge nur am selben Tag sperren und Meistern ohnehin mehrere Tage braucht.)
  9. Die Ausgabe nennt je Fähigkeit die Gewänder, damit die Tabelle „Abdeckung“ in `welt.md` aus dem Skript nachgezogen werden kann.
- `test/welt.test.mjs` ruft `pruefeWelt` auf der echten Welt und auf einer kleinen kaputten Welt auf (jede Regel hat einen Test, der sie auslöst). `test/hilfen.mjs` bekommt `kleineWelt()`.
- Doku: `docs/welt.md` Abschnitt Abdeckung aus der Ausgabe des Skripts nachziehen, wo sie abweicht. `README.md` und `docs/bauplan.md` Abschnitt 9 verweisen auf `welt.md` und diesen Plan.
- **Fertig, wenn:** `npm run pruefe` meldet „23 Vorhaben“ und keine Fehler; die alten Prüfungen laufen unverändert.

**0b. Lernstand Version 2.**

- `js/lernstand.js` nach Abschnitt 5.3, `js/speicher.js` ruft `zieheUm`. `tagVon` zieht nach `js/lernstand.js`.
- Der alte Prototyp läuft unverändert weiter (er speichert `g: 'alt'`, seine Sitzungen bleiben `s1`, `s2`, bis Paket 4f).
- Tests in `test/lernstand.test.mjs`: Umzug von Version 1; Meistern braucht zwei Gewänder, wenn zwei gebaut sind, und eines, wenn nur eines gebaut ist; `a: 'k'` lässt Gemeistertes stehen; „mit Hilfe“ wertet nicht; alle bisherigen Tests bleiben grün, ohne dass ihre Erwartungen geändert werden.
- **Fertig, wenn:** ein gespeicherter Stand der Version 1 nach dem Laden weiterspielbar ist (Test mit einem echten Beispielstand in `test/`).

**0c. Tageszustand und Auswahl in der Welt.**

- `js/tageszustand.js` (5.4) und `js/weltwahl.js` (5.5), beide rein.
- Tests (`test/tageszustand.test.mjs`, `test/weltwahl.test.mjs`) mit `kleineWelt()`, mindestens:
  - Das Kind bekommt je Lauf ein bis drei gewertete Schritte; nie zwei derselben Fähigkeit; alle im selben Zahlenraum.
  - Gemeistertes und Unerreichbares macht die Eule; ohne Kandidaten gibt es einen freien Schritt.
  - Eine heute im Gewand A gewertete Fähigkeit ist im Gewand B heute Sache der Eule.
  - Ganze Zwillinge sind am selben Tag gesperrt, am nächsten wieder frei.
  - Das zweite Gewand wird bevorzugt, wenn das erste gelungen ist.
  - `waehleWeg` wählt nie den aktuellen Platz und nie einen ungebauten; es findet die Fähigkeit, die an den Lieblingsorten des Kindes nicht liegt; jede dritte Wahl hat ein `zweites`; der Satz enthält „Nächstes Mal bist du dran.“
  - `istMuede` ist vor dem zweiten Platz nie wahr.
  - Abwechslung (D16): Zwei Besuche desselben Platzes hintereinander, auch an verschiedenen Tagen, spielen verschiedene Vorhaben, wenn der Platz zwei spielbare hat; zwei Läufe desselben Vorhabens unterscheiden sich in mindestens zwei von Anlass, Gästen, Zahlen und Kind-Schritten.
  - Gästezahl: 1 im Raum 3, höchstens 3 im Raum 5, nie mehr als 4; die Figur des Kindes ist nie Gast.
- **Fertig, wenn:** alle diese Tests grün sind und `js/auswahl.js` nur erweitert, nicht umgeschrieben wurde.

**0d. Simulation der Welt.**

- `werkzeuge/simuliere-welt.mjs`, npm-Skript `simuliere:welt`. Das Kind-Modell (`ANNAHMEN`, `KINDER`, Lernen, Raten) kommt aus `werkzeuge/simuliere.mjs`; teile es in ein gemeinsames Modul, statt es zu kopieren. Neu ist die Tagesschleife: `neuerTag`, Wegwahl im Wechsel (das simulierte Kind wählt mit einstellbarer Vorliebe, im härtesten Fall **immer denselben Ort**), `waehleVorhaben`, `rollen`, Antworten, Folgefrage, `werte`, Müdigkeit nach Zeit. Die Simulation rechnet mit allen 23 Vorhaben als gebaut und zusätzlich mit dem Stand jedes Bauschritts (nur Schritt 1 gebaut, Schritte 1 und 2 …).
- Sie bricht mit Fehler ab, wenn:
  1. ein Kind 30 Tage lang nichts Neues mehr gewertet bekommt, obwohl Kernfähigkeiten offen sind (es hängt fest);
  2. eine offene, erreichbare Fähigkeit 15 Spieltage lang nie als Kind-Schritt drankommt (die Eule erreicht die Lücke nicht);
  3. an einem Tag ein ganzes Zwillingspaar gespielt wird oder eine Fähigkeit in zwei Gewändern gewertet wird;
  4. zwei Vorhaben nacheinander am selben Platz laufen;
  5. ein Vorhaben ohne Schritt des Kindes läuft;
  6. an einem Platz zweimal hintereinander dasselbe Vorhaben läuft, obwohl ein anderes spielbar war, oder zwei Läufe desselben Vorhabens nach D16 gleich sind.
- Sie berichtet (ohne Schwelle, das Tempo ist kein Ziel): Tage und gewertete Antworten bis zum Meistern des Kerns, Antworten je Tag, Anteil der Schritte des Kindes, Besuche je Platz, wie oft die Brücke kaputt war. Mit `--md` schreibt sie `docs/simulation-welt.md`.
- Die GitHub-Aktion `.github/workflows/pruefen.yml` ruft `npm run simuliere:welt` zusätzlich auf.
- **Fertig, wenn:** alle sieben simulierten Kinder, auch das mit festem Lieblingsort, ohne Abbruch durchlaufen, und der Bericht im Repository liegt. Zeigt die Simulation, dass eine Regel aus Abschnitt 5.5 eine Lücke nicht erreicht, wird die Regel angepasst und hier nachgetragen, nicht die Prüfung gelockert.
- **Umgesetzt in Paket 0d.** Das Kind-Modell liegt in `werkzeuge/kindmodell.mjs`; `werkzeuge/simuliere.mjs` nutzt es und rechnet wie vorher. Die Simulation rechnet jedes der sieben Kinder drei Mal in fünf Ständen (Schritt 1, 1–2, 1–3, 1–4, alle 23) und mit zwei Vorlieben (gemischt, treu). Erreichbar heißt: Die gebauten Schritte, die von selbst kommen, decken genug Perspektiven ab, um zu meistern, und das gilt auch für alle Vorstufen. Im Stand von Schritt 1 fehlt etwa Z2·Pr ganz; Z2 zählt dort nicht zum Kern. Ein Lauf endet spätestens nach 365 Spieltagen; die langsamen Kinder brauchen mit allen 23 Vorhaben gut 200. Die Simulation fand diese Lücken, nachgetragen in 5.3 bis 5.5:
  - Regeln: zweites Gewand, „wer lange wartet, kommt zuerst“, freier Schritt ohne Gemeistertes, Zwilling mit lange Wartendem, zum Bach bei kaputter Brücke, Gewänder je Lernschritt statt je Fähigkeit.
  - Daten: P3 braucht nur noch einen Gast (an Tagen im Raum 3 gibt es nur einen, G4 lag sonst brach) und hat einen neuen ersten Anlass; T1.brot fragt zusätzlich Z19·An, H1.stuehle nur noch Z8·An und Z19·An (Z19 kam sonst nur als Folgefrage in ein zweites Gewand).
  - `npm run pruefe`, Regel 8 ist strenger: Jede Fähigkeit braucht in jedem Raum zwei Gewänder, in denen ein Schritt von selbst kommt; Folgefragen und das Baumhaus zählen nicht.
  - Laufzeit: gut eine Minute.

### Schritt 1: Kreuzung und Picknick mit P1 und P2 (erster Test mit Kindern)

**1a. Ablauf eines Vorhabens, ohne Bild.**

- `js/antwort.js`: `hoereAntwort`, `achteAufStille`, `hilf`, `fuehreEin` aus `js/spiel.js` herauslösen, so dass `Spiel` und der neue Ablauf sie beide nutzen. `test/spiel.test.mjs` bleibt unverändert grün.
- `js/ablauf.js` nach 5.7. `test/hilfen.mjs` bekommt eine Attrappe der Bühne und der Eule (alle Methoden sofort erledigt, Antworten aus einer Liste) und zwei kleine Test-Schritte.
- Tests (`test/ablauf.test.mjs`): gleich richtig; falsch mit erreichbarer Folgefrage (beide gewertet, je für ihre Fähigkeit); falsch ohne Folgefrage und selbst korrigiert (`a: 'k'`); falsch bis zur Lösung (`a: 'h'`); Hilfe vor dem ersten Versuch (nicht gewertet); Schritt der Eule und offener Teil (nicht gewertet); Nein auf die Lust-Frage; Abbruch mitten im Schritt; Vormachen genau einmal je neuer Fähigkeit; nach `loese` ist die Lage stimmig; Prüfen mit und ohne Fehler der Eule.
- **Fertig, wenn:** die Tests grün sind und der alte Prototyp im Browser unverändert spielt.
- **Umgesetzt in Paket 1a.** `js/antwort.js` enthält die Klasse `Zuhoeren` (`verlasse`, `hoereAntwort`, `fuehreEin`, `hilf`, `achteAufStille`) und `STILLE`, `FERTIG_SATZ`, `SO_ANTWORTEST_DU`, `antwortArt`, `zweiterVersuch`; `js/spiel.js` erweitert sie und gibt die Namen weiter, `test/spiel.test.mjs` ist unverändert. `test/hilfen.mjs` hat `attrappe(antworten)` und `testSchritte(log)`. Der alte Prototyp zeigt im Browser Bild für Bild dasselbe wie vorher. Details in 5.7.

**1b. Baustein Verteilen, Kulisse Picknickwiese, P1.**

- `js/bausteine/gemeinsam.js` und `verteilen.js` (5.6). Die Funktionen ziehen aus `js/orte/picknick.js` und `tisch.js` um; die alten Dateien importieren sie von dort, damit nichts doppelt ist.
- `js/kulissen.js` mit der Picknickwiese: Decke, Kiste am Baum, Rucksäcke mit Stempel, Korb, Apfelbaum (für P6, schon im Bild). `js/bilder.js`: Stempel für die sechs Figuren, Rucksack, Kiste, Teller, Becher, Löffel.
- `js/vorhaben/picknick.js` mit P1 ganz: alle Schritte und Varianten aus den Daten, Folge „ein Gast ohne Teller“, Folgefrage „Wie viele fehlen noch?“, offener Teil „wer sitzt wo“, Ende „alle essen“.
- `?welt&vorhaben=P1` (5.9).
- `test/vorhaben.test.mjs`: für jeden gebauten Schritt, jede Variante, jeden Raum und 300 Zufälle (wie `test/picknick.test.mjs`): Form wie im Inhalt, `vor`, `eule`, `folge`, `loese` sind Funktionen, `kurz` ist ein ganzer Satz ohne `undefined`, Karten sind verschieden und im Zahlenraum, Zahlen passen zur Zahl der Gäste. Dazu: `GEBAUT` enthält nur Schritte, die es im Inhalt gibt.
- **Fertig, wenn:** P1 im Browser mit einem, zwei und drei Gästen in jeder Rollenverteilung durchspielbar ist, der Fehler „ein Teller zu wenig“ sichtbar einen Gast ohne Teller lässt, und die Szene mit sechs Figuren bei 360 × 640 lesbar ist (Bildschirmfotos).
- **Umgesetzt in Paket 1b.** Die Szene: Kiste mit Tellern unter dem Apfelbaum (oben rechts), Korb mit Bechern (oben links), Decke in der Mitte, die Gäste hinten auf der Decke mit Rucksack und Stempel, die Eule links und das Kind rechts, jeder mit einem Platz für Teller und Becher. Klingelt es im Lauf, kommt der letzte Gast erst dann; so bleibt „einer mehr“ im Zahlenraum. Die Eule teilt die Teller in der Reihenfolge Eule, Kind, Gäste aus; holt das Kind einen zu wenig, sitzt der letzte Gast ohne da. Der offene Teil fragt „Wer soll neben dir sitzen?“, der Gast setzt sich um, sein Geschirr wandert mit. Am Ende liegt auf jedem Teller ein Stück Kuchen, und alle essen. Details in 5.2, 5.6, 5.7 und 5.9.

**1c. Die vier Keks-Vorhaben P2a bis P2d.**

- Schritte in `js/vorhaben/picknick.js`. Die Mathematik kommt aus den 52 Fragen in `js/orte/picknick.js` (Anhang A). Jeder Schritt bekommt seinen Anlass aus `welt.md` (die Eule hat Hunger, die Eule nascht, Krümel schleicht herum, Bär und Hase kommen später).
- Baustein-Zustände **Verdeckt** (Serviette, Dose mit Deckel) und **Kommen und Gehen** in `gemeinsam.js`.
- Die Einstufung (D11) als Vorspann von P2a: `neueEinstufung` wie in `Spiel.stufeEin`, aber als Bitten der Eule („Ich habe Hunger. Gibst du mir drei Kekse?“).
- Der offene Teil „7 Kekse für zwei aufteilen“: Jede Aufteilung gilt, die Eule kommentiert freundlich („Du hast ja auch mehr Hunger.“).
- **Fertig, wenn:** alle Varianten den Test aus 1b bestehen und jedes der vier Vorhaben im Browser durchspielbar ist.
- **Umgesetzt in Paket 1c.** Alle Schritte von P2a bis P2d sind gebaut und bestehen den Test aus 1b. Im Browser liefen alle vier Vorhaben mit einem Bot durch: Kind, Eule oder Lernschritte am Zug, richtig oder erst falsch, mit und ohne Gast, Raum 3, 5 und 10 (144 Läufe ohne Fehler). Die Einstufung läuft als Vorspann von P2a. Der offene Teil von P2a ist „Sieben Kekse für zwei“, von P2b der letzte Keks, von P2c das Versteck unter der Serviette, von P2d das Aufteilen. Details in 5.2, 5.6, 5.7 und 5.9.

**1d. Kreuzung, Wegweiser, Tag.**

- `js/tag.js` (5.8), `js/wegweiser.js`, Kulisse Kreuzung, K1 in `js/vorhaben/kreuzung.js`, `js/start.js` (5.9), Schalter im Elternbereich. Bild der müden Eule.
- Anlass des Tages aus `js/geschichte.js`: `waehleGeschichte` liefert Gast und Grund; weitere Gäste nach `gaesteFuer`. Das versteckte Muster der Gäste bleibt.
- Weil in Schritt 1 nur Picknick und Kreuzung gebaut sind, gilt für diesen Zwischenstand: Die anderen Orte sind am Wegweiser grau. Damit der Platz trotzdem wechselt (Regel 6), führt jeder zweite Weg über die Kreuzung zurück zur Wiese: Nach einem Vorhaben auf der Wiese geht es zur Kreuzung (dort kommt oder geht ein Gast, K1 kann laufen), dann wieder zur Wiese. Dieses Hin und Her verschwindet von selbst mit Schritt 2. Schreib das als Kommentar an die Stelle.
- Tests (`test/tag.test.mjs`) mit Attrappen: Das Kind wählt zuerst; danach strenger Wechsel; nie zweimal derselbe Platz hintereinander; die Eule wird nie mitten im Vorhaben und nie vor dem zweiten Platz müde; „heimgehen“ beendet den Tag; ein unterbrochener Tag geht am Wegweiser weiter; am nächsten Kalendertag beginnt ein neuer Tag mit neuen Gästen; kein Baumhaus, wenn die Eule müde ist.
- Doku: `docs/prototyp.md` (wie man die neue Welt startet), `docs/entscheidungen.md` bekommt die Entscheidungen vom 1.12. als E35 und folgende (aus der Tabelle „Was sich im Konzept und in den Entscheidungen ändert“ in `welt.md`), `KONZEPT.md` die geänderten Punkte 7, 12, 15, 17, 24, 32, 33.
- **Fertig, wenn:** ein ganzer Tag mit `?welt` auf dem Handy spielbar ist: Kreuzung, Wahl des Kindes, P1 oder ein Keks-Vorhaben, Wahl der Eule mit „Nächstes Mal bist du dran.“, bis das Kind heimgeht oder die Eule müde wird. **Danach hält die Umsetzung an, bis der Auftraggeber den Test mit Kindern gemacht und freigegeben hat.** Schreib das in den Pull Request.
- **Umgesetzt in Paket 1d.** Ein ganzer Tag ist mit `?welt` spielbar. Die Kreuzung: vier Wege, der Wegweiser mit vier Schildern (Zuhause oben, Teich links, Spielplatz rechts, Wiese unten), rechts die Bank für die Gäste. K1 in `js/vorhaben/kreuzung.js`: zählen (Z6 Er), einer kommt (Z9 Er, Z16 An; es kommt immer einer), die Eule zählt und verzählt sich vielleicht (Z3 Pr: ein Zahlwort fehlt, Z4 Pr: einer doppelt), einer muss heim (Z17 An; ist nur ein Gast da, holt er schnell seinen Rucksack und kommt am Ende wieder), wo ist rechts (R3 An: zwei Pfeile). Der offene Teil „Wohin möchtest du zuerst?“ ist die Wahl am Wegweiser gleich danach. Tests in `test/tag.test.mjs`; im Browser liefen K1 in allen Varianten und ganze Tage mit einem Bot durch. Details in 5.8 und 5.9.

### Schritt 2: Teich, Wegwahl der Eule, zwei Gewänder

**2a. Teich mit T1.** Kulisse (zwei Buchten, Schilf, Graben, Stöcke), T1 mit Baustein Verteilen (Brot an Enten), Verdeckt (Schilf), Kommen und Gehen (landen, wegfliegen), große Schar für Z21. Quelle: `js/orte/teich.js`, dazu Fragen, die heute nur am Picknick gebaut sind (Anhang A).
**2b. Baustein Nebeneinander und T2.** Stöcke am Graben (G1, G2, G5). Quelle: `teich.js`, `bauecke.js`.
**2c. Wegwahl und Gewänder scharf.** Mit zwei Orten greifen `waehleWeg` und D3 zum ersten Mal wirklich. Das Hin und Her aus 1d entfällt. Die Simulation läuft mit dem Stand „Schritte 1 und 2 gebaut“.

- **Fertig, wenn:** ein Tag zwischen Wiese und Teich wechselt; ein Kind, das immer die Wiese wählt, von der Eule zum Teich geführt wird; eine am Picknick gewertete Fähigkeit am selben Tag am Teich von der Eule gemacht wird (im Browser nachgestellt und als Test).

### Schritt 3: Bach mit Brücke, Aufräumen, Schmuck fürs Fest

**3a. Baustein Reihe nach Plan.** Aus `js/orte/perlen.js` (Muster, Lücke, Fehler, Kern, Übertragen) und `bauecke.js` (Formen, Drehen, Zusammensetzen, Ordnen nach Länge). Ein Plan hat drei Stufen (Form; Form und Farbe; dazu Punkte) nach `welt.md`. Farbe ist nie das einzige Merkmal (UX 8).
**3b. W1 Brücke.** Kulisse Bach, Boden aus Brettern (Baustein Bahn für Z10 kommt in 4b; hier nur Messen und Lücke: G1, G5), Geländer aus Formsteinen nach Plan, Treppe aus Pfosten (G2), wackelnder Stein (Z11). Weltzustand `bruecke` bleibt gespeichert, Hochwasser nach D15. Der Gang Picknick ↔ Spielplatz über den Bach ist da, auch wenn der Spielplatz noch grau ist: Die Brücke kann schon gebaut werden, wenn die Eule „zum Bach“ führt.
**3c. P5 Schmuck fürs Fest.** Girlande oder Kette mit denselben Plänen. Zwilling von W1. Offener Teil: Das Kind erfindet ein Muster, die Eule setzt es fort, das Kind prüft sie (das ist ein gewerteter Prüf-Schritt nur, wenn `rollen` ihn so vergeben hat).
**3d. P4 Aufräumen.** Sortieren nach Stempel und nach Art (M1), Brotdose mit Formfächern (R4, R5, R6), schwerer Korb (G3 An).

- **Fertig, wenn:** die Brücke über mehrere Tage stehen bleibt; W1 und P5 nie am selben Tag laufen; alle Muster- und Formfragen aus Anhang A in mindestens einem der beiden Gewänder spielbar sind.

### Schritt 4: Spielplatz, Zuhause, große Zahlen, Krümel, Saft

**4a. Spielplatz: S1 Anstellen, S2 Eisstand.** Reihe (Schlange), Verteilen (Waffeln, Kugeln), neue Figur Eisverkäuferin, Nummernzettel.
**4b. Baustein Bahn, S3 Hüpfkästchen,** dazu die Bretter der fertigen Brücke als Bahn in W1 (Z10 Er, An). Quelle: `wuerfelspiel.js`, `spielplatz.js`.
**4c. S4 Wippe und Sandkasten, P3 Saft.** Nebeneinander für Gewicht und Inhalt.
**4d. Zuhause: H1, H2, H3.** Kulisse mit Esstisch, Schrank, Kinderzimmer, Küche mit Eierkarton. Die Frage „Bleibst du zu Hause, oder gehen wir noch mal raus?“ ersetzt das Bild „heimgehen“ am Wegweiser.
**4e. P6 Äpfel pflücken und U1 Krümel.** Zehner-Behälter im Baustein Verteilen. U1 an jedem gebauten Ort (Verstecke je Kulisse: unter, hinter, neben, zwischen).
**4f. Umschalten und Aufräumen.** Die neue Welt wird Standard (D1). Gelöscht werden: `js/spiel.js` (bis auf das, was nach `js/antwort.js` und `js/tag.js` gewandert ist), `js/orte/`, `inhalt/orte/`, die Karte in `js/start.js`, `docs/situationen.md` (ersetzt durch `welt.md`), die alten Tests je Ort. `werkzeuge/simuliere.mjs` wird durch `simuliere-welt.mjs` ersetzt. Der Elternbereich zeigt Satz und Vorschlag je Vorhaben und „merkt es selbst“. `docs/bauplan.md` wird auf die neue Welt umgeschrieben (Abschnitte 2, 3, 6, 7, 9, 11). Vor dem Löschen prüft ein Test, dass `GEBAUT` jede der 149 Fragen abdeckt.

- **Fertig, wenn:** `npm run pruefe` ohne die Einschränkung „gebaut“ grün ist (jede Frage ist in zwei Gewändern spielbar), die Simulation mit dem echten `GEBAUT` läuft, und im Repository kein Verweis auf die alten Orte mehr steht (`grep` auf `orte/`, `tisch`, `wuerfelspiel`, `bauecke`).

### Schritt 5: Baumhaus

**5a. B1 Aufräumen davor.** Kommt nur, wenn es dafür einen Kandidaten gibt; sonst geht es gleich zum Spiel.
**5b. B2 Fragen im Gespräch und Wegräumen danach.** Höchstens zwei Fragen, die sich aus dem gespielten Spiel ergeben (Paare beim Memory: Z8, Z19; Perlen klauen: Z17; Kugeln zurück: Z5, Z15). Sie zählen für den Lernstand. Die Einladung hängt nie von Antworten ab, das Spiel selbst wertet nie (`test/baumhaus.test.mjs` bleibt grün).

Danach, als eigener Auftrag: Zaun (Spielplatz–Teich) und Trittsteine (Teich–Picknick) als weitere Querwege. Das Datenformat `querwege` trägt sie schon.

## 7. Woran sich jedes Paket messen lässt

Diese Liste gehört in jede Pull-Request-Beschreibung, abgehakt oder mit Begründung:

- [ ] `npm run pruefe`, `npm test`, `npm run simuliere:welt` sind grün; kein Test wurde abgeschwächt.
- [ ] Jeder neue Schritt hat alle Varianten aus `inhalt/welt.js` und besteht `test/vorhaben.test.mjs`.
- [ ] Kein Satz der Eule urteilt („falsch“, „Das stimmt nicht“) außerhalb der letzten Hilfestufe; keine Anweisung ohne Anlass.
- [ ] Jede Entscheidung liegt in einem reinen Modul mit Test; Bausteine kennen keinen Lernstand.
- [ ] Der alte Prototyp spielt unverändert (bis 4f).
- [ ] Neue Dateien stehen in `sw.js`; das Spiel läuft ohne Netz.
- [ ] Im Browser bei 360 × 640 und 800 × 360 durchgespielt, Bildschirmfotos angehängt; Reaktion auf Tippen unter 0,1 Sekunden.
- [ ] Doku des Pakets ist angepasst; offene Fragen stehen in der Beschreibung.

## 8. Risiken beim Bau und was du dagegen tust

| Risiko | Gegenmittel |
|---|---|
| Die Bausteine werden zu allgemein und fressen Zeit. | Verallgemeinere erst, wenn zwei Vorhaben dasselbe brauchen. In 1b darf `verteilen.js` genau das können, was P1 braucht; 1c und 2a erweitern es. |
| Ein Vorhaben wird zu lang (viel Sprechen). | Höchstens fünf Schritte je Lauf, Schritte der Eule höchstens etwa fünf Sekunden, lautes Denken nur bei den ersten Malen ausführlich. Miss in der Simulation die Sekunden je Vorhaben und nenne sie im Bericht. |
| Die Lage wird zwischen Schritten unstimmig (drei Teller, vier Gäste, niemand merkt es). | `wirkung` ist die einzige Stelle, die die Lage schreibt. `test/vorhaben.test.mjs` spielt jedes Vorhaben mit zufälligen Rollen und Antworten durch und prüft am Ende eine Bedingung je Vorhaben (`stimmig(lage)`). |
| Die Zwei-Gewänder-Regel blockiert das Meistern. | D3, die Prüfung 0a Nr. 2 und 7 und die Simulation je Bauschritt. |
| Ein Platz fühlt sich nach einigen Tagen wie Routine an. | D16 mit Prüfung, Test und Abbruch in der Simulation. Der Bericht der Simulation nennt je Platz, wie viele verschiedene Läufe (Vorhaben, Anlass, Kind-Schritte) in 20 Tagen vorkamen. |
| Die Eule erreicht eine Lücke nicht, weil das Kind immer denselben Ort wählt. | Die Simulation hat genau dieses Kind (0d). Die Eule ist jedes zweite Mal dran, und der Platz wechselt immer. |
| Der parallele Auftrag am alten Prototyp kollidiert. | Bis 4f fasst du `js/spiel.js`, `js/orte/` und `inhalt/orte/` nur an, um Funktionen herauszulösen, die dann von dort importiert werden. Vor jedem Paket `main` holen. |
| Der Lernstand echter Kinder geht beim Umzug verloren. | `zieheUm` mit Test auf einem echten Beispielstand; `lade` wirft nie weg, was es nicht versteht, sondern behält eine Kopie unter `eulentour-alt`. |

## Anhang A: Wo jede Frage heute gebaut ist

Die Tabelle zeigt für jede Fähigkeit ihre Zahlenräume, ihre Art (für die Meisterungsregel) und je Perspektive die alten Ortsprogramme in `js/orte/`, in denen die Frage schon gebaut ist (`fragen['Z5·Ma']`). Dort holst du die Mathematik, die Zahlenwahl und die typischen Fehler für die Auswahlkarten.

| Fähigkeit | Räume | Art | Gebaut in |
|---|---|---|---|
| Z1 | – | konzept | Ma: picknick; Er: picknick, perlen; Vo: perlen; Pr: picknick |
| Z2 | – | blick | Er: picknick, wuerfelspiel; Pr: picknick |
| Z3 | 3, 5, 10 | ablauf | Ma: picknick, wuerfelspiel; Pr: picknick, wuerfelspiel |
| Z4 | 3, 5, 10 | ablauf | Ma: picknick, tisch, wuerfelspiel, perlen; Pr: picknick, wuerfelspiel |
| Z5 | 3, 5, 10 | konzept | Ma: picknick, tisch, perlen; Pr: picknick; An: tisch |
| Z6 | 3, 5, 10 | konzept | Er: picknick, tisch, teich; Vo: picknick; Pr: picknick, tisch; An: teich |
| Z7 | 3, 5, 10 | konzept | Er: picknick, perlen; Vo: picknick; Pr: picknick, perlen |
| Z8 | 3, 5, 10 | konzept | Ma: picknick, tisch; Er: picknick, tisch, perlen; Vo: perlen; Pr: picknick; An: tisch |
| Z9 | 3, 5, 10 | konzept | Ma: picknick, wuerfelspiel; Er: picknick; Vo: picknick; Pr: picknick; An: tisch |
| Z10 | – | konzept | Ma: spielplatz, wuerfelspiel; Er: spielplatz, wuerfelspiel; Vo: spielplatz, wuerfelspiel; Pr: spielplatz, wuerfelspiel; An: spielplatz |
| Z11 | – | konzept | Ma: spielplatz; Er: spielplatz, teich; Pr: spielplatz; An: spielplatz |
| Z12 | – | konzept | Ma: picknick, tisch, perlen; Er: picknick; Vo: picknick, tisch; Pr: picknick; An: picknick |
| Z13 | – | blick | Er: picknick, wuerfelspiel; Pr: picknick, wuerfelspiel |
| Z14 | 3, 5, 10 | konzept | Ma: picknick; Er: picknick, perlen; Vo: picknick; Pr: picknick, perlen; An: teich |
| Z15 | 3, 5, 10 | konzept | Er: picknick; Vo: picknick; Pr: picknick; An: tisch |
| Z16 | 3, 5, 10 | konzept | Ma: picknick; Er: picknick, teich; Vo: picknick; Pr: picknick; An: tisch, spielplatz |
| Z17 | 3, 5, 10 | konzept | Ma: picknick; Er: picknick, teich; Vo: picknick; Pr: picknick; An: spielplatz, teich |
| Z18 | – | konzept | Ma: picknick; Vo: picknick; An: wuerfelspiel |
| Z19 | 3, 5, 10 | konzept | Ma: perlen; Er: perlen; Vo: perlen; Pr: perlen; An: tisch |
| Z20 | – | konzept | Ma: wuerfelspiel; Er: wuerfelspiel; Pr: wuerfelspiel; An: spielplatz |
| Z21 | – | ablauf | Ma: wuerfelspiel, perlen; Pr: wuerfelspiel |
| M1 | – | konzept | Ma: tisch, perlen; Er: tisch, perlen; Pr: tisch, perlen; An: tisch |
| M2 | – | ablauf | Ma: perlen; Pr: perlen |
| M3 | – | konzept | Ma: perlen; Er: perlen; Vo: perlen; Pr: perlen |
| M4 | – | konzept | Ma: perlen; Er: perlen; Pr: perlen; An: perlen |
| M5 | – | konzept | Ma: perlen; Er: perlen; Vo: perlen; Pr: perlen |
| M6 | – | konzept | Ma: perlen; Pr: perlen; An: perlen |
| M7 | – | konzept | Ma: perlen; Er: perlen; Pr: perlen; An: perlen |
| R1 | – | konzept | Ma: tisch; Er: tisch; Pr: tisch; An: spielplatz |
| R2 | – | konzept | Ma: tisch; Er: tisch; Pr: tisch; An: spielplatz |
| R3 | – | konzept | Ma: tisch; Er: tisch; Pr: tisch; An: teich |
| R4 | – | konzept | Er: bauecke; Pr: bauecke; An: tisch |
| R5 | – | konzept | Ma: bauecke; Vo: bauecke; Pr: bauecke; An: bauecke |
| R6 | – | konzept | Ma: bauecke; Er: bauecke; Vo: bauecke; Pr: bauecke |
| G1 | – | konzept | Ma: teich; Er: teich; Vo: teich; Pr: teich; An: spielplatz |
| G2 | – | konzept | Ma: bauecke, teich; Er: bauecke; Pr: bauecke; An: bauecke |
| G3 | – | konzept | Er: spielplatz; Vo: spielplatz; Pr: spielplatz; An: picknick |
| G4 | – | konzept | Er: picknick; Vo: picknick; Pr: picknick; An: spielplatz |
| G5 | – | konzept | Ma: bauecke; Er: bauecke; Vo: bauecke; Pr: bauecke; An: teich |

## Anhang B: Zuordnung der Vorhaben zu den Paketen

| Paket | Vorhaben | Baustein | Neue Kulisse |
|---|---|---|---|
| 1b | P1 | Verteilen | Picknickwiese |
| 1c | P2a, P2b, P2c, P2d | Verteilen, Verdeckt, Kommen und Gehen | – |
| 1d | K1 | Verteilen | Kreuzung |
| 2a | T1 | Verteilen | Teich |
| 2b | T2 | Nebeneinander | – |
| 3b | W1 | Reihe nach Plan, Nebeneinander | Bach mit Brücke |
| 3c | P5 | Reihe nach Plan | – |
| 3d | P4 | Verteilen, Reihe nach Plan | – |
| 4a | S1, S2 | Reihe nach Plan, Verteilen | Spielplatz |
| 4b | S3, W1 (Bretter) | Bahn | – |
| 4c | S4, P3 | Nebeneinander | – |
| 4d | H1, H2, H3 | Verteilen, Reihe nach Plan | Zuhause |
| 4e | P6, U1 | Verteilen | – |
| 5a, 5b | B1, B2 | Verteilen | Baumhaus (vorhanden) |

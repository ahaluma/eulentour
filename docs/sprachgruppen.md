# Sprachgruppen nach dem Alter

Die Eule und ihre Gäste sprechen je nach Alter des Kindes anders. Die Gruppe kommt nur aus dem Alter, das die Eltern beim Start eingeben, nie aus der Mathe-Einstufung. `profil.sprache` kann sie festlegen.

| Gruppe | Alter | Vorbild (beliebteste Sendungen dieses Alters) | Wörter je Satz | Sätze am Stück | Nebensätze | Tempo | Pause nach jedem Satz |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `klein` | unter 4 | Peppa Wutz, Sandmännchen, Sendung mit dem Elefanten | höchstens 6 | 1, oder 2 mit zusammen höchstens 7 Wörtern | nein | × 0,85 | + 0,5 s |
| `mittel` | 4 und 5 | Paw Patrol, Sesamstraße, Bluey | höchstens 10 | 2 | ja | × 1 | – |
| `gross` | ab 6 | Sendung mit der Maus, Wissen macht Ah! | höchstens 12 | 3 | ja | × 1,08 | – |

Der Tempofaktor gilt für alle Figuren gleich, damit ihre Stimmen unterscheidbar bleiben (`js/stimmen.js`).

## Was sich ändert und was nicht

- **Gleich in allen Gruppen:** jede Bitte und jede Frage an das Kind, also die Mathe-Aufgaben. Sonst misst der Lernstand je Gruppe etwas anderes. Technisch: Ein Satz mit `?` oder `{name}`, ein Satz mit Anrede und jede `bitte` aus den Skripten des Picknicks hat keine Fassung.
- **Anders:** das Gespräch drumherum. Ankommen, Erzählen, Erklären, Rückmeldung, Humor, Abschied.
  - `klein`: nur was man gerade sieht, kurze Hauptsätze, das Ding beim Namen statt „es“ oder „sie“, Zahlen und Rechenwege eher weglassen als erklären.
  - `gross`: Begründungen („…, darum gehört sie hierhin“), kleine Erklärungen wie in einer Sachgeschichte, Vergleiche und leiser Humor.

## Wo die Sätze stehen

- `js/stationen/<ort>/saetze.js`: die Sätze der mittleren Gruppe, wie bisher.
- `js/stationen/<ort>/saetze-alter.js`: `KLEIN` und `GROSS`, je Schlüssel eine eigene Liste. Fehlt ein Schlüssel, gilt die mittlere Fassung.
- `gruppiere()` in `js/skript/saetze.js` meldet sie an und weist eine Fassung zurück, wenn sie zu einer Bitte gehört oder Platzhalter braucht, die der Ablauf nicht mitgibt.
- `test/sprachgruppen.test.mjs` prüft die Regeln der Tabelle für jede Fassung und für jeden Satz, den ein Kind unter 4 hört. Ganze Tage für 3- und 6-Jährige laufen durch.

Herleitung und Quellen: Projektordner `sprachniveau/` (Recherche zu Kindermedien und Methode).

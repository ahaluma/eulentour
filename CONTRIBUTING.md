# Mitmachen

Der Leitfaden für alle, die am Spiel arbeiten, Menschen wie Claude. Er sagt, wie gearbeitet wird, welche Regeln für Code und Sätze gelten, wie eine Station entsteht und was jeder Pull Request erfüllen muss.

## Arbeitsweise

- **Der Code ist die einzige Wahrheit.** Die Dokumente in `docs/` beschreiben, was gebaut ist. Wer Verhalten ändert, ändert im selben Pull Request das passende Dokument. Pläne und Entwürfe gehören in den Pull Request oder ein Issue, nicht als eigenes Dokument ins Repository. Einzige Ausnahme ist das [Modell](docs/modell.md), das Zielbild, an dem sich der Code ausrichtet; es nennt selbst, wo der Code noch abweicht.
- **Kleine Pull Requests**, je ein Thema. Der Titel sagt in einem deutschen Satz, was sich für das Kind oder die Eltern ändert („Rutsche: Die Eule stellt sich mit an“).
- **Zweige** heißen nach dem Thema; `main` ist immer grün und spielbar.
- **Eine neue tragende Entscheidung** (eine Regel, die das Lernen, die Welt oder die Technik prägt) kommt mit Grund in [docs/entscheidungen.md](docs/entscheidungen.md).
- **Was sich für Nutzer ändert**, kommt in den Abschnitt „Unveröffentlicht“ in [CHANGELOG.md](CHANGELOG.md).

## Sprache im Projekt

Code, Kommentare, Tests, Commits und Dokumente sind auf Deutsch. Bezeichner sind deutsche Wörter ohne Umlaute (`zaehle`, `waehleVorhaben`, `groessen`), Texte für Menschen mit Umlauten. Kommentare sagen, warum etwas so ist, nicht was die nächste Zeile tut.

## Regeln für den Code

Die Begründung steht in [Architektur](docs/architektur.md#schichten). Kurz:

1. Keine Abhängigkeiten, kein Build. Was im Browser läuft, ist ein ES-Modul, wie es im Repository liegt.
2. Rechenkern, Tag und Auswahl sind rein: Sie bekommen `inhalt`, `stand`, `jetzt` und `zufall` hereingereicht und fassen weder DOM noch Speicher an.
3. Stationen und Skripte sprechen die Bühne nur über `SCHNITTSTELLE` an. Eine neue Bühnenmethode kommt gleichzeitig in die Bühne, in `SCHNITTSTELLE` und in die Attrappe in `test/hilfen.mjs`.
4. Die Lage einer Station ist die einzige Wahrheit über die Szene. Die Bühne zeigt, was die Lage sagt.
5. IDs von Fähigkeiten, Plätzen, Vorhaben und Schritten ändern sich nie: Der Lernstand der Kinder hängt an ihnen. Eine neue Fähigkeit bekommt eine neue ID.
6. Zeit und Zufall kommen immer von außen, damit Tests und Simulationen gleich ablaufen.
7. Ändert sich das Schema des Lernstands, steigt `VERSION_NEUBAU` in `js/lernstand.js`, und `docs/architektur.md` beschreibt das neue Schema.
8. Wer eine Datei hinzufügt, umbenennt oder entfernt, die der Browser lädt, trägt sie in `DATEIEN` in `sw.js` ein und zählt `VORRAT` hoch.

## Regeln für Sätze

Alles, was eine Figur sagt, folgt [Sprache](docs/sprache.md). Die wichtigsten Punkte:

- Skripte sagen Schlüssel, nie Text. Die Sätze stehen in der `saetze.js` der Station.
- Ganze, kurze Sätze im Präsens oder Perfekt. Keine Laute und Ausrufe („Oh“, „Hm“, „Juhu“), kein Lob als Urteil, kein „richtig“ oder „falsch“.
- Bitten an das Kind mit `{du}`; der Name nur, um Aufmerksamkeit zu holen.
- Jede Bitte hat mindestens zwei Formulierungen, jede Sprachgruppe hält ihre Grenzen; eine Bitte ist in allen Gruppen wörtlich gleich.
- Zahlen bis zwölf als Wort. Keine Rechenzeichen.
- Mathe-Wörter nur aus der Wortliste in `inhalt/woerter.js`.

`pruefeSatz` und die Sprachgruppen-Tests fangen die meisten Verstöße ab.

## Eine Station bauen

Neue Stationen nutzen das Verlauf-Format ([Architektur](docs/architektur.md#zwei-formate-von-stationen)).

1. **Vorhaben in die Welt eintragen.** In `inhalt/welt.js`: Platz, Name, Gewand, Zahlenraum, Schritte mit Fähigkeit, Perspektive und Varianten, Satz und Vorschlag für Eltern. Jede Variante braucht eine Frage in `inhalt/fragen.js`. `npm run pruefe` muss grün sein.
2. **Den Ablauf beschreiben.** Im Pull Request in wenigen Sätzen: Anfangszustand, was geschieht, welche Stellen dem Kind gehören können, was die Eule sonst macht, Endzustand. Jede Änderung einer Anzahl hat einen sichtbaren Grund.
3. **Rahmen schreiben.** `js/stationen/<platz>/<ID>.js` mit `anfang`, `aufbau`, `teile` (`teil(id, fn)`) und `ende`, das wirft, wenn am Ende etwas herumliegt. Das Skript (`SKRIPT`) bleibt leer. Fragen stellt die Station über die Hilfen ihrer `szene.js` und wertet mit `werteAntwort`.
4. **Sätze schreiben** in `saetze.js` der Station, für alle Sprachgruppen.
5. **Kulisse und Dinge** in `js/quer/kulissen/` und `js/quer/*dinge.js`, wenn neue gebraucht werden.
6. **Anmelden.** In der Liste des Platzes in `js/quer/tageslauf.js` (etwa `TEICH`), damit das Vorhaben in `GEBAUT_TAG` steht und mit `?quer=<ID>` einzeln läuft.
7. **Tests** in `test/<platz>.test.mjs`: ohne Berührung bis zum Ende, mit und ohne Gast, jede Variante als Stelle des Spielers, jeder Satz nach den Satzregeln.
8. **Ausprobieren** im Browser mit `?quer=<ID>`, `?stelle=…&frage=…` und auf einem Handy im Querformat.
9. **Dokumentieren** in [docs/stationen.md](docs/stationen.md) und, wenn sich die Welt ändert, in [docs/spielwelt.md](docs/spielwelt.md).

## Prüfliste für jeden Pull Request

- [ ] `npm run pruefe`, `npm test` und `npm run simuliere:welt` sind grün (laufen auch in GitHub Actions, die Simulation dort auf vier Rechner verteilt).
- [ ] Im Browser ausprobiert, wenn sich etwas Sichtbares oder Hörbares ändert; bei Bildern ein Bildschirmfoto im Pull Request.
- [ ] Keine Punkte, keine Belohnung für richtige Antworten, kein Druck. Nichtstun ist kein Fehler.
- [ ] Sätze halten die Satzregeln, neue Bitten haben zwei Formulierungen.
- [ ] Neue oder entfernte Dateien stehen in `sw.js`, `VORRAT` ist hochgezählt.
- [ ] Keine ID geändert; bei neuem Schema die Version des Lernstands erhöht.
- [ ] Das passende Dokument in `docs/` ist angepasst, `CHANGELOG.md` ergänzt, eine neue Entscheidung eingetragen.
- [ ] Keine personenbezogenen Daten, kein Netzwerkzugriff außer dem Laden der eigenen Dateien.

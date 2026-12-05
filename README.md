# Eulentour

Ein Mathe-Lernspiel für Kinder von 3 bis 6 Jahren, mit dem Stoff der ersten Klasse für die, die weiter sind. Das Kind geht als eine von neunzehn Figuren (neun Tiere, zehn Smileys) mit der Eule durch eine kleine Welt: eine Kreuzung, das Picknick, den Teich, den Spielplatz hinter dem Bach, das Zuhause und manchmal ein geheimes Baumhaus. Unterwegs zählt, teilt, vergleicht und misst es in Alltagssituationen, ohne Punkte, ohne Rechenzeichen. Das Spiel merkt sich, was das Kind schon kann, und wählt danach aus.

Für Schulkinder ab 7 gibt es dazu die Schule: Mathe der dritten Klasse im Klassenzimmer mit Frau Eule und zehn Smileys als Mitschülern, mit Übungsseiten, Noten, Hilfen und Pausen nach der Uhr ([Schule](docs/schule.md)).

Es läuft im Browser auf Handy und Tablet im Querformat (Elternseiten und das Heft der Schule stehen hochkant), ohne Server, ohne Konto und auch ohne Netz. Der Lernstand bleibt auf dem Gerät. Gespielt wird unter https://ahaluma.github.io/eulentour/.

## Ausprobieren

Das Spiel ist eine statische Seite. Jeder einfache Webserver im Projektordner reicht:

```sh
python3 -m http.server 8000
# dann http://localhost:8000 öffnen
```

Die Startseite zeigt die Kinder des Geräts und „Eltern“; dort legen die Eltern Kinder an (Tier, Name, Alter). Einzelne Stationen lassen sich direkt spielen, etwa `?quer=T1` für den Teich oder `?quer=buehne` für alle Figuren; die vollständige Liste der Schalter steht in [Architektur](docs/architektur.md#schalter-in-der-adresse).

## Prüfen

Benötigt Node.js ab Version 22, keine weiteren Pakete.

```sh
npm run pruefe           # stimmen die Inhalte in sich?
npm test                 # alle Tests, ohne Browser
npm run simuliere:welt   # simulierte Kinder spielen, bis sie können, was gebaut ist
```

Dieselben drei Befehle laufen bei jedem Pull Request in GitHub Actions. Mehr in [Testen](docs/testen.md).

## Aufbau

```
index.html, sw.js, eulentour.webmanifest, symbol/, schrift/   die Seite, ohne Netz spielbar
css/          Gestaltung im Querformat, css/schule.css für die Schule
inhalt/       Fähigkeiten, Fragen, Welt und Wörter als Daten; inhalt/modell/ das neue Datenmodell
js/           Rechenkern (Lernstand, Schätzung, Auswahl), Tag, Sprache, Stimmen, Speicher
js/quer/      Bühne: Kulissen, Figuren, Dinge, Eingabe, Rahmen mit Start und Eltern-Blick
js/skript/    Ablauf eines Besuchs, Satzregeln, Prüfer
js/stationen/ Kreuzung, Picknick, Teich, Bach, Spielplatz, Zuhause, Baumhaus, erste Klasse
js/schule/    die Schule: Aufgabentypen, Hilfen, Noten, Klassenzimmer, Pause
werkzeuge/    Inhaltsprüfung, Simulationen, Beispielbericht, Symbol
test/         Tests mit einer Attrappe der Bühne
docs/         Dokumentation
```

## Dokumentation

| Dokument | Worum es geht |
| --- | --- |
| [Modell](docs/modell.md) | Das Zielmodell: Stationen, Zustand und Ereignis, kontrolliertes Wachstum, Fähigkeiten, Stellschrauben, Fragen, Einstufung; und wo der Code noch abweicht |
| [Datenmodell](docs/datenmodell.md) | Das Modell als Daten in `inhalt/modell/`: Fähigkeiten, Familien, Fragen, Stationen, Gedächtnis, Anker, Gelegenheiten am Weg |
| [Steuerung](docs/steuerung.md) | Wie aus Alter, Ankerprobe und Wissensstand Station, Vorhaben, Setup, Frage und Formulierung gewählt werden |
| [Bilder des Datenmodells](docs/modell-bilder.md) | Abhängigkeitsnetz der Fähigkeiten und Zustandsbäume aller Vorhaben, erzeugt |
| [Konzept](docs/konzept.md) | Wofür das Spiel da ist, für wen, die Grundideen und Grenzen |
| [UX und UI](docs/ux-ui.md) | Bildschirm, Figuren, Eingabe, Rückmeldung, Farben, Barrierefreiheit |
| [Spielwelt](docs/spielwelt.md) | Orte, Figuren, Ablauf eines Tages, Gäste, Vorhaben, Grüße, Baumhaus |
| [Stationen](docs/stationen.md) | Jede gebaute Station: Handlung, Schritte, Fähigkeiten |
| [Lernmodell](docs/lernmodell.md) | Fähigkeiten, Perspektiven, Lernstand, Schätzung, Antwortzeit, Auswahl |
| [Sprache](docs/sprache.md) | Satzregeln, Anrede, Sprachgruppen nach Alter, Stimmen |
| [Elternbereich](docs/elternbereich.md) | Startseite, mehrere Kinder, Anlegen, Eltern-Blick, Lernbericht, Elternmodus |
| [Architektur](docs/architektur.md) | Schichten, Stationsformate, Bühne, Speicher, Schalter, Altlasten |
| [Testen](docs/testen.md) | Inhaltsprüfung, Tests, Simulationen, Prüfen im Browser |
| [Entscheidungen](docs/entscheidungen.md) | Die tragenden Entscheidungen mit Grund, und was frühere Kennungen im Code meinen |
| [Berichte](docs/berichte/) | Erzeugte Ergebnisse der Simulationen |
| [Schule](docs/schule.md) | Der Modus „Klasse 3“: Klassenzimmer mit Frau Eule und Smileys, drei offene Seiten (normal, Stern, Fehler), Abgeben und Hilfen, Noten, Pausen nach der Uhr, Übergang zu Klasse 4 |
| [Mitmachen](CONTRIBUTING.md) | Arbeitsweise, Regeln für Code und Sätze, eine Station bauen, Prüfliste |
| [Änderungen](CHANGELOG.md) | Was sich wann geändert hat |

Der Code ist die einzige Wahrheit; die Dokumente beschreiben ihn und werden mit ihm geändert. Die Ausnahme ist das [Modell](docs/modell.md): Es beschreibt, wohin das Spiel will, und nennt selbst, wo der Code noch abweicht.

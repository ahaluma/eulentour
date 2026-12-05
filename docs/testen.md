# Testen und Prüfen

Wie man prüft, dass das Spiel stimmt: automatisch, mit Simulationen und von Hand im Browser.

## Schnell

Benötigt Node.js ab Version 22, keine Pakete.

```sh
npm run pruefe            # stimmen die Inhalte in sich?          (unter 1 s)
npm test                  # alle Tests                             (etwa 20 s)
npm run simuliere:welt    # simulierte Kinder spielen die Welt    (etwa 2 min)
```

Dieselben drei Befehle laufen in GitHub Actions bei jedem Pull Request und jedem Push auf `main` (`.github/workflows/pruefen.yml`). Ein Pull Request ist erst fertig, wenn alle drei grün sind.

Einzelne Tests: `node --test test/teich.test.mjs`, oder mit Namensfilter `node --test --test-name-pattern="Brot" test/teich.test.mjs`.

## Die Inhaltsprüfung

`werkzeuge/pruefe-inhalt.mjs` prüft die Daten in `inhalt/`, ohne zu spielen: eindeutige IDs, Bereiche, Arten, Stufen und Perspektiven; Vorstufen, die es gibt, im passenden Zahlenraum und ohne Kreis; zu jeder Perspektive eine Frage, Ja/Nein genau bei Prüfen, Machen immer als Handlung; jede Variante eines Schritts im Fragenkatalog; Plätze, Querwege, Gäste, Anlässe mit erlaubten Platzhaltern, Sätze für Eltern, mindestens zwei Schritte, die von selbst kommen. Ausgabe bei Erfolg:

```
55 Fähigkeiten, 79 Lernschritte, 196 Fragen, 7 Orte, 68 Handlungen.
Welt: 7 Plätze, 24 Vorhaben, 184 Schritte.
Datenmodell: 89 Fähigkeiten in 55 Familien, 332 Fragen, 7 Stationen, 18 Vorhaben.
Zustandsmodelle: K1, PK, P3, P5, P6, S1, S2, S3, S4, T1, T2, W1, H1, H2, H3, U1, B1, B2.
✓ Inhalte stimmen.
```

## Die Tests

`node --test` findet alle `test/*.test.mjs`. Sie spielen ohne Browser: Die Bühne ist durch die **Attrappe** in `test/hilfen.mjs` ersetzt, die dieselbe Schnittstelle hat, nichts zeichnet, Aufrufe mitschreibt (`b.rufe('ansicht')`) und Eingaben nach Vorgabe abspielt. Zeit und Zufall sind fest, damit jeder Lauf gleich ist.

| Gebiet | Dateien |
| --- | --- |
| Inhalt und Welt als Daten | `inhalt`, `welt`, `modell`, `zustandsbaum` |
| Rechenkern | `lernstand`, `lernstand-v2`, `einstufung`, `schaetzung`, `profil`, `verlauf`, `uebersicht` |
| Auswahl und Tag | `auswahl`, `weltwahl`, `steuerung`, `tageszustand`, `tag`, `kreuzung` |
| Besuch und Skripte | `skript-regeln`, `skript-ablauf`, `redeanteil`, `stationen`, `kekse` |
| Stationen | `picknick-verlauf`, `teich`, `bach`, `spielplatz`, `zuhause`, `kinderzimmer`, `bildspiel`, `bildkarte`, `baumhaus`, `baumhaus-quer`, `erstklasse` |
| Muster und Grüße | `gruss`, `gruss-raetsel`, `geschichte` |
| Figuren, Stimmen, Sprache | `tiere`, `neubau-q0`, `stimme-kind`, `sprachgruppen`, `gruendlich` |
| Bühne und Gerät | `quer-buehne`, `ohne-netz`, `wachbleiben` |
| Kinder und Elternbereich | `kinder`, `elternsperre`, `eltern-daten`, `eltern-uebersicht` |
| Schule | `schule` (Aufgaben, Noten, offene Seiten, Fehlerseite, Klasse, Zeit, Heft), `schule-hilfen` (jede Rechenart mit drei Stufen, typische Fehler) |

Was die Stationstests typischerweise prüfen:

- **Ohne Berührung** läuft jeder Besuch vom Anfangs- bis zum Endzustand durch, mit und ohne Gast, über viele Saaten. `ende(lage)` wirft, wenn am Ende etwas herumliegt.
- **Jede Variante** jedes Schritts lässt sich als Stelle des Spielers spielen und wertet die richtige Fähigkeit.
- **Jeder Satz** hält die Satzregeln (`pruefeSatz`), jede Bitte hat zwei Formulierungen, jeder Platzhalter einen Wert, jede Sprachgruppe ihre Grenzen.
- **Regeln des Ablaufs**: nie zwei Stellen hintereinander, die erste Antwort zählt, Zuschauen nach drei Stellen ohne Antwort, Redeanteil.
- **Dateiliste des Service Workers** ist vollständig.

Hilfen: `test/hilfen.mjs` (kleiner Inhalt, Attrappe), `test/erstklasse-hilfe.mjs` (ein Besuch, in dem genau bestimmte Schritte dem Spieler gehören), `test/probe/skript.mjs` (ein Probeskript), `test/beispiel-stand-v1.json` (ein Stand des ersten Prototyps).

## Simulationen

Das Kind-Modell in `werkzeuge/kindmodell.mjs` ist eine Annahme, keine Messung.

| Werkzeug | Was es zeigt |
| --- | --- |
| `npm run simuliere:welt` | Simulierte Kinder (3 bis 6 Jahre, verschieden weit, treu oder wechselhaft) spielen Tag für Tag, bis sie den mit den gebauten Vorhaben erreichbaren Kern können, höchstens ein Jahr; das für jeden Bauschritt (`STAENDE`) und mit allen Vorhaben als gebaut. Prüft, dass niemand festhängt, die Eule jede Lücke erreicht, der Platz wechselt und sich nichts wiederholt. Endet mit Fehlercode, wenn etwas nicht trägt. `--md` schreibt [berichte/simulation-welt.md](berichte/simulation-welt.md). |
| `node werkzeuge/simuliere-schaetzung.mjs` | Wie schnell die Schätzung den wahren Stand findet, für drei Schrittweiten. `--md` schreibt [berichte/simulation-schaetzung.md](berichte/simulation-schaetzung.md). |
| `node werkzeuge/redeanteile.mjs` | Wer wie viel spricht (Eule, Gast, Spieler), je Station, in Sätzen und Wörtern. `--json` für Zahlen. |
| `node werkzeuge/beispiel-bericht.mjs [Tage]` | ein Beispielstand für den Lernbericht, als JSON für `localStorage['eulentour-v3']` |

## Im Browser ausprobieren

Jeder statische Webserver genügt, etwa:

```sh
python3 -m http.server 8000      # dann http://localhost:8000/
```

Auf dem Telefon im selben Netz die Adresse des Rechners öffnen; für den Service Worker braucht es `localhost` oder HTTPS.

Nützliche Adressen (alle Schalter in [Architektur](architektur.md#schalter-in-der-adresse)):

| Adresse | Wofür |
| --- | --- |
| `/` | das Spiel, wie ein Kind es sieht |
| `/?quer=T1&stumm&seed=3` | einen Besuch ohne Ton mit festem Zufall |
| `/?quer=S2&stelle=S2.mehr&frage=Z19·Vo` | eine bestimmte Frage als Stelle des Spielers |
| `/?quer=H2&gast=frosch` | mit einem bestimmten Gast |
| `/?quer=B2&spiel=perlen` | ein bestimmtes Spiel im Baumhaus |
| `/?quer=buehne` | Schaukasten aller Figuren, Gesten, Dinge und Stimmen |
| `/?schnell&geduld` | schneller Lauf für Bots, Wartezeit auf den Spieler ungekürzt |

Den Lernstand löschen: in den Entwicklerwerkzeugen `localStorage.removeItem('eulentour-v3')`, oder im Eltern-Blick „Konto löschen“.

### Bildschirmfotos

Für Playwright: Chromium ist in der Entwicklungsumgebung vorinstalliert. Geprüfte Größen sind 800 × 360, 1280 × 720, 1024 × 768 und 360 × 640 (hochkant, gedreht). Mit `?schnell&seed=…` werden Läufe reproduzierbar; `globalThis.eulentour` gibt Zugriff auf den Rahmen.

## Prüfliste vor einem Pull Request

Siehe [Leitfaden](../CONTRIBUTING.md#prüfliste-für-jeden-pull-request).

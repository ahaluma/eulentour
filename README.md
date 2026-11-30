# Eulentour

Ein Mathe-Lernspiel für Vorschulkinder von 3 bis 6 Jahren. Es läuft im Browser auf dem Smartphone, ohne Server, und speichert den Lernstand nur auf dem Gerät.

## Stand

Meilenstein 1 von 6 ist gebaut: der **Rechenkern**. Er enthält die Inhalte als Daten und die Regeln für Lernstand, Einstufung und Auswahl der nächsten Frage. Es gibt noch nichts zu sehen und nichts zu spielen.

## Dokumente

Die Herleitung, in dieser Reihenfolge:

1. [Konzept](KONZEPT.md): was das Spiel soll, in 31 Punkten
2. [Recherche](docs/research.md): was die Lernforschung vorgibt
3. [Entscheidungen](docs/entscheidungen.md): was daraus für Eulentour gilt
4. [Fähigkeiten](docs/faehigkeiten.md): 39 Fähigkeiten mit Vorstufen
5. [Fragen](docs/fragen.md): 149 Fragen in fünf Perspektiven
6. [Situationen](docs/situationen.md): sieben Orte und ihre Handlungen
7. [UX-Leitfaden](docs/ux-leitfaden.md): wie man das Spiel bedient
8. [Bauplan](docs/bauplan.md): wie es technisch aufgebaut ist
9. [Gestaltungsleitfaden](docs/gestaltung.md): wie es aussieht und klingt, mit Entwürfen in `entwurf/`
10. [Simulation](docs/simulation.md): ob die Regeln tragen

Dazu das [Review vom 30.11.2026](docs/review-2026-11-30.md).

## Aufbau

```
inhalt/      Fähigkeiten, Fragen, Orte und Wörter als Daten
js/          lernstand.js, einstufung.js, auswahl.js
werkzeuge/   Inhaltsprüfung und Simulation
test/        Regeltests
docs/        Dokumente
```

## Prüfen

Benötigt Node.js ab Version 22, keine weiteren Pakete.

```
npm run pruefe      # stimmen die Inhalte in sich?
npm test            # Regeltests
npm run simuliere   # simulierte Kinder
```

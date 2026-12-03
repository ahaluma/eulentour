# Eulentour

Ein Mathe-Lernspiel für Vorschulkinder von 3 bis 6 Jahren. Es läuft im Browser auf dem Smartphone, ohne Server, und speichert den Lernstand nur auf dem Gerät.

## Stand

Drei von sechs Meilensteinen sind begonnen oder fertig: der **Rechenkern** (Inhalte als Daten, Regeln für Lernstand, Einstufung und Auswahl), die **Gestaltung** (Figuren, Farben, Zeichen) und der **Prototyp**: das Picknick mit allen 52 Fragen, der Küchentisch mit 28 Fragen, der Spielplatz mit 19 Fragen, das Würfelspiel mit 18 Fragen, der Perlentisch mit 40 Fragen, die Bauecke mit 18 Fragen und der Teich im Park mit 14 Fragen, spielbar im Browser und auf dem Handy. Jeder Ort erzählt bei jedem Besuch eine andere kurze Geschichte aus Bausteinen, und manchmal lädt die Eule in ihr geheimes Baumhaus zu einem Spiel ein (Kugelautomat, Memory, Perlen klauen). Wie man es ausprobiert, steht in [docs/prototyp.md](docs/prototyp.md).

## Dokumente

Die Herleitung, in dieser Reihenfolge:

1. [Konzept](KONZEPT.md): was das Spiel soll, in 33 Punkten
2. [Recherche](docs/research.md): was die Lernforschung vorgibt
3. [Entscheidungen](docs/entscheidungen.md): was daraus für Eulentour gilt
4. [Fähigkeiten](docs/faehigkeiten.md): 39 Fähigkeiten mit Vorstufen
5. [Fragen](docs/fragen.md): 149 Fragen in fünf Perspektiven
6. [Situationen](docs/situationen.md): sieben Orte und ihre Handlungen
7. [UX-Leitfaden](docs/ux-leitfaden.md): wie man das Spiel bedient
8. [Bauplan](docs/bauplan.md): wie es technisch aufgebaut ist
9. [Gestaltungsleitfaden](docs/gestaltung.md): wie es aussieht und klingt (die Entwürfe des ersten Prototyps sind mit ihm entfernt)
10. [Simulation](docs/simulation.md): ob die Regeln tragen
11. [Prototyp](docs/prototyp.md): was schon spielbar ist und wie man es ausprobiert
12. [Entwurf der neuen Spielwelt](docs/welt.md): eine Kreuzung, vier Orte, 23 Vorhaben statt einzelner Fragen (im Bau: die Welt steht als Daten in `inhalt/welt.js`)
13. [Umsetzungsplan](docs/umsetzung.md): wie die neue Spielwelt in Arbeitspaketen gebaut wird

Dazu das [Review vom 30.11.2026](docs/review-2026-11-30.md) vor dem ersten Code und das [Review von Konzept und Leitfäden gegen das Spiel](docs/review-produkt.md).
- [Review: Versteht ein dreijähriges Kind das Spiel?](docs/review-dreijaehrige.md)
- [Wechselnde Grüße und das Begrüßungs-Rätsel](docs/gruss-raetsel.md): „Ist das nicht der Bär?“

## Aufbau

```
index.html     das Spiel; js/los.js startet es, css/quer.css, sw.js (ohne Netz), eulentour.webmanifest, symbol/
inhalt/        Fähigkeiten, Fragen, die Welt (welt.js) und Wörter als Daten
js/            Rechenkern (lernstand.js, einstufung.js, auswahl.js, weltwahl.js, tageszustand.js), der Tag (tag.js),
               Figuren und Stimmen (besetzung.js, stimmen.js, sprache.js), Regeln im Baumhaus (baumhaus.js), Speicher
js/quer/       Bühne im Querformat, Eingabe, Figuren, Dinge, Kulissen, Rahmen mit Start und Eltern-Blick
js/skript/     Ablauf eines Besuchs, Regeln und Prüfer für Skripte
js/stationen/  die Stationen: Kreuzung, Picknick, Teich, Bach, Spielplatz, Zuhause, Baumhaus
werkzeuge/     Inhaltsprüfung, Simulation, Symbol zeichnen
test/          Tests für Regeln, Stationen, Sprache und Bühne
docs/        Dokumente
```

## Prüfen

Benötigt Node.js ab Version 22, keine weiteren Pakete.

```
npm run pruefe      # stimmen die Inhalte in sich?
npm test            # alle Tests
npm run simuliere:welt   # simulierte Kinder spielen Tage in der Welt
```

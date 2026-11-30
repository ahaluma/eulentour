# Prototyp: Stand

Der Prototyp ist Meilenstein 3 aus dem [Bauplan](bauplan.md): das Picknick, spielbar im Browser und auf dem Handy.

## Ausprobieren

Im Ordner des Projekts:

```
python3 -m http.server 8000
```

Dann `http://localhost:8000` öffnen. Auf dem Handy geht es am einfachsten über GitHub Pages: in den Einstellungen des Repositorys unter „Pages“ den Zweig `main` wählen, dann ist das Spiel unter `https://ahaluma.github.io/eulentour/` erreichbar.

- Beim ersten Öffnen legt ein Elternteil ein Kind an: Figur und Alter.
- **Pause überspringen:** Nach einer Sitzung schläft die Eule eine Stunde. Im Elternbereich gibt es dafür im Prototyp einen Knopf.
- **Sätze als Text:** im Elternbereich einschaltbar. Hat das Gerät keine deutsche Stimme, erscheint der Text von selbst.
- Mit `?schnell` an der Adresse läuft das Spiel ohne Sprache und fast ohne Pausen. Das ist für automatische Tests gedacht.

## Was gebaut ist

| Teil | Stand |
|---|---|
| Start mit den Figuren der Kinder, Elternsperre, Elternbereich | gebaut |
| Karte | gebaut, mit einem Ort |
| Einstufung im Picknick | gebaut: „Gib der Eule n Kekse“ und „Wer hat mehr?“ |
| Auswahl der nächsten Frage, Lernstand, Wiederholungen | gebaut, das ist der Rechenkern aus Meilenstein 1 |
| Vormachen bei neuen Fähigkeiten (E31) | gebaut |
| Ablauf einer Frage mit „du bist dran“, Rückmeldung, Zeiten bei Stille | gebaut |
| Sitzung von zehn Minuten, danach schlafende Eule | gebaut |
| Sprache | Sprachausgabe des Geräts |

### Fragen im Picknick

Gebaut sind 28 der 53 Fragen, aus den ersten fünf Handlungen:

| Fähigkeit | Perspektiven |
|---|---|
| Z1 Mengen grob vergleichen | Machen, Erkennen, Prüfen |
| Z2 Kleine Mengen auf einen Blick | Erkennen, Prüfen |
| Z3 Zahlwortreihe | Machen, Prüfen |
| Z4 Eins-zu-eins zählen | Machen, Prüfen |
| Z5 Anzahl geben | Machen, Prüfen |
| Z6 Anzahl bestimmen | Erkennen, Vorhersagen, Prüfen |
| Z8 Mengen genau vergleichen | Erkennen, Prüfen |
| Z9 Eins mehr, eins weniger | Machen, Erkennen, Vorhersagen, Prüfen |
| Z16 Dazutun | Machen, Erkennen, Vorhersagen, Prüfen |
| Z17 Wegnehmen | Machen, Erkennen, Vorhersagen, Prüfen |

## Was noch fehlt

1. **Sieben Handlungen des Picknicks:** Auseinanderschieben (Z7), Verteilen (Z12), Zerlegen (Z14), Fehlender Teil (Z15), Fingerbild (Z13), Keksdose (Z18), Saft (G4), Korb tragen (G3).
2. **Hilfe bei Stille:** Nach sechs und nach vierzehn Sekunden wiederholt die Eule die Frage. Dass sie den ersten Schritt vormacht oder leichter fragt (UX 5), fehlt noch.
3. **Einführung jeder Antwortform** beim ersten Mal (UX 12). Bisher macht die Eule nur neue Fähigkeiten vor.
4. **Offline** ohne Netz (Service Worker).
5. **Gäste** ab Zahlenraum 5 und die Fragen mit „weniger“ beim Vergleichen.

## Was der Prototyp schon gezeigt hat

- **Tippflächen:** Der UX-Leitfaden verlangt 15 mm. Zehn Kekse nebeneinander passen damit auf kein Handy. Im Prototyp sind die Kekse etwa 8 mm groß mit 9 mm Abstand. Ob das für Dreijährige reicht, muss der Test zeigen.
- **Ein Ort allein reicht nicht zum Meistern.** Viele Fähigkeiten brauchen Vorhersagen oder Anwenden, und das liegt oft in einem anderen Ort (E20). Mit nur dem Picknick bleiben etwa Z1 und Z5 offen. Ist im Picknick nichts Neues mehr möglich, spielt das Kind dort frei weiter, ohne Wertung.

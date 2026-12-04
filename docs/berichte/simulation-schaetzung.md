# Simulation der mitlernenden Schätzung

Erzeugt mit `node werkzeuge/simuliere-schaetzung.mjs --md`. Das Kind-Modell ist eine Annahme, keine Messung.

### Kind lernt nicht dazu

Mittlere Abweichung der geschätzten von der wahren Stärke in Jahren, je Bereich, nach so vielen Antworten in diesem Bereich (40 Läufe je Kind).

| Schrittweite | Kind | am Start | nach 3 | nach 5 | nach 10 | nach 20 | nach 40 | auf ½ Jahr genau nach 10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| K = 1 / (1 + 0,1 n) | 3 Jahre | 0,63 | 0,48 | 0,46 | 0,48 | 0,44 | 0,35 | 61 % |
| K = 1 / (1 + 0,1 n) | 4 Jahre | 0,60 | 0,47 | 0,43 | 0,35 | 0,32 | 0,25 | 75 % |
| K = 1 / (1 + 0,1 n) | 5 Jahre | 0,67 | 0,50 | 0,49 | 0,39 | 0,32 | 0,23 | 68 % |
| K = 1 / (1 + 0,1 n) | 6 Jahre | 0,68 | 0,49 | 0,45 | 0,43 | 0,35 | 0,26 | 68 % |
| K = 1 / (1 + 0,2 n) (Startwert) | 3 Jahre | 0,63 | 0,47 | 0,45 | 0,41 | 0,36 | 0,30 | 69 % |
| K = 1 / (1 + 0,2 n) (Startwert) | 4 Jahre | 0,60 | 0,46 | 0,41 | 0,33 | 0,28 | 0,23 | 76 % |
| K = 1 / (1 + 0,2 n) (Startwert) | 5 Jahre | 0,67 | 0,48 | 0,46 | 0,39 | 0,30 | 0,22 | 72 % |
| K = 1 / (1 + 0,2 n) (Startwert) | 6 Jahre | 0,68 | 0,49 | 0,44 | 0,40 | 0,34 | 0,26 | 72 % |
| K = 1 / (1 + 0,4 n) | 3 Jahre | 0,63 | 0,47 | 0,44 | 0,38 | 0,34 | 0,28 | 72 % |
| K = 1 / (1 + 0,4 n) | 4 Jahre | 0,60 | 0,45 | 0,40 | 0,32 | 0,28 | 0,24 | 79 % |
| K = 1 / (1 + 0,4 n) | 5 Jahre | 0,67 | 0,48 | 0,45 | 0,39 | 0,32 | 0,26 | 68 % |
| K = 1 / (1 + 0,4 n) | 6 Jahre | 0,68 | 0,49 | 0,44 | 0,39 | 0,34 | 0,29 | 70 % |

### Kind lernt dazu (ein Hundertstel Jahr je Antwort)

Mittlere Abweichung der geschätzten von der wahren Stärke in Jahren, je Bereich, nach so vielen Antworten in diesem Bereich (40 Läufe je Kind).

| Schrittweite | Kind | am Start | nach 3 | nach 5 | nach 10 | nach 20 | nach 40 | auf ½ Jahr genau nach 10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| K = 1 / (1 + 0,1 n) | 3 Jahre | 0,63 | 0,48 | 0,45 | 0,46 | 0,43 | 0,39 | 64 % |
| K = 1 / (1 + 0,1 n) | 4 Jahre | 0,60 | 0,48 | 0,44 | 0,39 | 0,35 | 0,34 | 68 % |
| K = 1 / (1 + 0,1 n) | 5 Jahre | 0,67 | 0,50 | 0,49 | 0,41 | 0,36 | 0,33 | 64 % |
| K = 1 / (1 + 0,1 n) | 6 Jahre | 0,68 | 0,51 | 0,46 | 0,45 | 0,39 | 0,37 | 67 % |
| K = 1 / (1 + 0,2 n) (Startwert) | 3 Jahre | 0,63 | 0,47 | 0,44 | 0,41 | 0,40 | 0,40 | 68 % |
| K = 1 / (1 + 0,2 n) (Startwert) | 4 Jahre | 0,60 | 0,47 | 0,43 | 0,37 | 0,34 | 0,38 | 71 % |
| K = 1 / (1 + 0,2 n) (Startwert) | 5 Jahre | 0,67 | 0,49 | 0,47 | 0,42 | 0,38 | 0,41 | 64 % |
| K = 1 / (1 + 0,2 n) (Startwert) | 6 Jahre | 0,68 | 0,51 | 0,46 | 0,43 | 0,40 | 0,45 | 65 % |
| K = 1 / (1 + 0,4 n) | 3 Jahre | 0,63 | 0,48 | 0,45 | 0,40 | 0,40 | 0,46 | 66 % |
| K = 1 / (1 + 0,4 n) | 4 Jahre | 0,60 | 0,46 | 0,42 | 0,37 | 0,37 | 0,45 | 71 % |
| K = 1 / (1 + 0,4 n) | 5 Jahre | 0,67 | 0,49 | 0,47 | 0,45 | 0,44 | 0,53 | 64 % |
| K = 1 / (1 + 0,4 n) | 6 Jahre | 0,68 | 0,51 | 0,46 | 0,43 | 0,44 | 0,53 | 63 % |

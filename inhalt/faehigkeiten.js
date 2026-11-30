// Fähigkeiten mit Vorstufen. Beschreibung: docs/faehigkeiten.md
// Die id einer Fähigkeit ändert sich nie, weil der Lernstand daran hängt.
// art: konzept | ablauf | blick (siehe E25). alter: Startwert für die Einstufung,
// als Zahl oder je Zahlenraum.
export default [
  {
    "id": "Z1",
    "name": "Mengen grob vergleichen",
    "bereich": "zahl",
    "stufe": 1,
    "vorstufen": [],
    "perspektiven": [
      "Ma",
      "Er",
      "Vo",
      "Pr"
    ],
    "zahlenraeume": [],
    "art": "konzept",
    "kern": true,
    "alter": 3
  },
  {
    "id": "Z2",
    "name": "Kleine Mengen auf einen Blick",
    "bereich": "zahl",
    "stufe": 1,
    "vorstufen": [],
    "perspektiven": [
      "Er",
      "Pr"
    ],
    "zahlenraeume": [],
    "art": "blick",
    "kern": true,
    "alter": 3
  },
  {
    "id": "Z3",
    "name": "Zahlwortreihe",
    "bereich": "zahl",
    "stufe": 1,
    "vorstufen": [],
    "perspektiven": [
      "Ma",
      "Pr"
    ],
    "zahlenraeume": [
      3,
      5,
      10
    ],
    "art": "ablauf",
    "kern": true,
    "alter": {
      "3": 3,
      "5": 3,
      "10": 4
    }
  },
  {
    "id": "Z4",
    "name": "Eins-zu-eins zählen",
    "bereich": "zahl",
    "stufe": 2,
    "vorstufen": [
      "Z3"
    ],
    "perspektiven": [
      "Ma",
      "Pr"
    ],
    "zahlenraeume": [
      3,
      5,
      10
    ],
    "art": "ablauf",
    "kern": true,
    "alter": {
      "3": 3,
      "5": 3.5,
      "10": 4
    }
  },
  {
    "id": "Z5",
    "name": "Anzahl geben",
    "bereich": "zahl",
    "stufe": 2,
    "vorstufen": [
      "Z4"
    ],
    "perspektiven": [
      "Ma",
      "Pr",
      "An"
    ],
    "zahlenraeume": [
      3,
      5,
      10
    ],
    "art": "konzept",
    "kern": true,
    "alter": {
      "3": 3.5,
      "5": 4,
      "10": 4.5
    }
  },
  {
    "id": "Z6",
    "name": "Anzahl bestimmen",
    "bereich": "zahl",
    "stufe": 2,
    "vorstufen": [
      "Z4"
    ],
    "perspektiven": [
      "Er",
      "Vo",
      "Pr",
      "An"
    ],
    "zahlenraeume": [
      3,
      5,
      10
    ],
    "art": "konzept",
    "kern": true,
    "alter": {
      "3": 3.5,
      "5": 4,
      "10": 4.5
    }
  },
  {
    "id": "Z7",
    "name": "Anzahl bleibt gleich",
    "bereich": "zahl",
    "stufe": 2,
    "vorstufen": [
      "Z6"
    ],
    "perspektiven": [
      "Er",
      "Vo",
      "Pr"
    ],
    "zahlenraeume": [
      3,
      5,
      10
    ],
    "art": "konzept",
    "kern": true,
    "alter": {
      "3": 4.5,
      "5": 4.5,
      "10": 5
    }
  },
  {
    "id": "Z8",
    "name": "Mengen genau vergleichen",
    "bereich": "zahl",
    "stufe": 3,
    "vorstufen": [
      "Z1",
      "Z6"
    ],
    "perspektiven": [
      "Ma",
      "Er",
      "Vo",
      "Pr",
      "An"
    ],
    "zahlenraeume": [
      3,
      5,
      10
    ],
    "art": "konzept",
    "kern": true,
    "alter": {
      "3": 4,
      "5": 4.5,
      "10": 5
    }
  },
  {
    "id": "Z9",
    "name": "Eins mehr, eins weniger",
    "bereich": "zahl",
    "stufe": 3,
    "vorstufen": [
      "Z6",
      "Z3"
    ],
    "perspektiven": [
      "Ma",
      "Er",
      "Vo",
      "Pr",
      "An"
    ],
    "zahlenraeume": [
      3,
      5,
      10
    ],
    "art": "konzept",
    "kern": true,
    "alter": {
      "3": 4.5,
      "5": 4.5,
      "10": 5
    }
  },
  {
    "id": "Z10",
    "name": "Zahlenbahn",
    "bereich": "zahl",
    "stufe": 3,
    "vorstufen": [
      "Z3@10",
      "Z9@5"
    ],
    "perspektiven": [
      "Ma",
      "Er",
      "Vo",
      "Pr",
      "An"
    ],
    "zahlenraeume": [],
    "art": "konzept",
    "kern": true,
    "alter": 5
  },
  {
    "id": "Z11",
    "name": "Ordnungszahlen",
    "bereich": "zahl",
    "stufe": 3,
    "vorstufen": [
      "Z4@5"
    ],
    "perspektiven": [
      "Ma",
      "Er",
      "Pr",
      "An"
    ],
    "zahlenraeume": [],
    "art": "konzept",
    "kern": true,
    "alter": 5
  },
  {
    "id": "Z12",
    "name": "Gerecht verteilen",
    "bereich": "zahl",
    "stufe": 3,
    "vorstufen": [
      "Z4@5",
      "Z8@5"
    ],
    "perspektiven": [
      "Ma",
      "Er",
      "Vo",
      "Pr",
      "An"
    ],
    "zahlenraeume": [],
    "art": "konzept",
    "kern": true,
    "alter": 4.5
  },
  {
    "id": "Z13",
    "name": "Strukturiert erfassen",
    "bereich": "zahl",
    "stufe": 4,
    "vorstufen": [
      "Z2",
      "Z6@5"
    ],
    "perspektiven": [
      "Er",
      "Pr"
    ],
    "zahlenraeume": [],
    "art": "blick",
    "kern": true,
    "alter": 5
  },
  {
    "id": "Z14",
    "name": "Zerlegen",
    "bereich": "zahl",
    "stufe": 4,
    "vorstufen": [
      "Z7",
      "Z5"
    ],
    "perspektiven": [
      "Ma",
      "Er",
      "Vo",
      "Pr",
      "An"
    ],
    "zahlenraeume": [
      3,
      5,
      10
    ],
    "art": "konzept",
    "kern": true,
    "alter": {
      "3": 5,
      "5": 5,
      "10": 6
    }
  },
  {
    "id": "Z15",
    "name": "Fehlender Teil",
    "bereich": "zahl",
    "stufe": 4,
    "vorstufen": [
      "Z14"
    ],
    "perspektiven": [
      "Er",
      "Vo",
      "Pr",
      "An"
    ],
    "zahlenraeume": [
      3,
      5,
      10
    ],
    "art": "konzept",
    "kern": true,
    "alter": {
      "3": 5.5,
      "5": 5.5,
      "10": 6
    }
  },
  {
    "id": "Z16",
    "name": "Dazutun",
    "bereich": "zahl",
    "stufe": 5,
    "vorstufen": [
      "Z9",
      "Z6"
    ],
    "perspektiven": [
      "Ma",
      "Er",
      "Vo",
      "Pr",
      "An"
    ],
    "zahlenraeume": [
      3,
      5,
      10
    ],
    "art": "konzept",
    "kern": true,
    "alter": {
      "3": 4.5,
      "5": 5,
      "10": 6
    }
  },
  {
    "id": "Z17",
    "name": "Wegnehmen",
    "bereich": "zahl",
    "stufe": 5,
    "vorstufen": [
      "Z9",
      "Z6"
    ],
    "perspektiven": [
      "Ma",
      "Er",
      "Vo",
      "Pr",
      "An"
    ],
    "zahlenraeume": [
      3,
      5,
      10
    ],
    "art": "konzept",
    "kern": true,
    "alter": {
      "3": 4.5,
      "5": 5,
      "10": 6
    }
  },
  {
    "id": "Z18",
    "name": "Weiterzählen",
    "bereich": "zahl",
    "stufe": 5,
    "vorstufen": [
      "Z16@5",
      "Z10"
    ],
    "perspektiven": [
      "Ma",
      "Vo",
      "An"
    ],
    "zahlenraeume": [],
    "art": "konzept",
    "kern": true,
    "alter": 5.5
  },
  {
    "id": "Z19",
    "name": "Unterschied",
    "bereich": "zahl",
    "stufe": 5,
    "vorstufen": [
      "Z8",
      "Z15"
    ],
    "perspektiven": [
      "Ma",
      "Er",
      "Vo",
      "Pr",
      "An"
    ],
    "zahlenraeume": [
      3,
      5,
      10
    ],
    "art": "konzept",
    "kern": true,
    "alter": {
      "3": 6,
      "5": 6,
      "10": 6
    }
  },
  {
    "id": "Z20",
    "name": "Ziffern",
    "bereich": "zahl",
    "stufe": 5,
    "vorstufen": [
      "Z6@10"
    ],
    "perspektiven": [
      "Ma",
      "Er",
      "Pr",
      "An"
    ],
    "zahlenraeume": [],
    "art": "konzept",
    "kern": false,
    "alter": 5.5
  },
  {
    "id": "Z21",
    "name": "Zählen bis 20",
    "bereich": "zahl",
    "stufe": 5,
    "vorstufen": [
      "Z3@10",
      "Z4@10",
      "Z5@10"
    ],
    "perspektiven": [
      "Ma",
      "Pr"
    ],
    "zahlenraeume": [],
    "art": "ablauf",
    "kern": false,
    "alter": 6
  },
  {
    "id": "M1",
    "name": "Sortieren",
    "bereich": "muster",
    "stufe": 1,
    "vorstufen": [],
    "perspektiven": [
      "Ma",
      "Er",
      "Pr",
      "An"
    ],
    "zahlenraeume": [],
    "art": "konzept",
    "kern": true,
    "alter": 3
  },
  {
    "id": "M2",
    "name": "Muster nachlegen",
    "bereich": "muster",
    "stufe": 2,
    "vorstufen": [
      "M1"
    ],
    "perspektiven": [
      "Ma",
      "Pr"
    ],
    "zahlenraeume": [],
    "art": "ablauf",
    "kern": true,
    "alter": 3.5
  },
  {
    "id": "M3",
    "name": "AB-Muster fortsetzen",
    "bereich": "muster",
    "stufe": 2,
    "vorstufen": [
      "M2"
    ],
    "perspektiven": [
      "Ma",
      "Er",
      "Vo",
      "Pr"
    ],
    "zahlenraeume": [],
    "art": "konzept",
    "kern": true,
    "alter": 4
  },
  {
    "id": "M4",
    "name": "Lücke und Fehler finden",
    "bereich": "muster",
    "stufe": 3,
    "vorstufen": [
      "M3"
    ],
    "perspektiven": [
      "Ma",
      "Er",
      "Pr",
      "An"
    ],
    "zahlenraeume": [],
    "art": "konzept",
    "kern": true,
    "alter": 4.5
  },
  {
    "id": "M5",
    "name": "Längere Muster",
    "bereich": "muster",
    "stufe": 4,
    "vorstufen": [
      "M4"
    ],
    "perspektiven": [
      "Ma",
      "Er",
      "Vo",
      "Pr"
    ],
    "zahlenraeume": [],
    "art": "konzept",
    "kern": true,
    "alter": 5
  },
  {
    "id": "M6",
    "name": "Muster übertragen",
    "bereich": "muster",
    "stufe": 4,
    "vorstufen": [
      "M3"
    ],
    "perspektiven": [
      "Ma",
      "Pr",
      "An"
    ],
    "zahlenraeume": [],
    "art": "konzept",
    "kern": true,
    "alter": 5.5
  },
  {
    "id": "M7",
    "name": "Musterkern erkennen",
    "bereich": "muster",
    "stufe": 5,
    "vorstufen": [
      "M5"
    ],
    "perspektiven": [
      "Ma",
      "Er",
      "Pr",
      "An"
    ],
    "zahlenraeume": [],
    "art": "konzept",
    "kern": true,
    "alter": 5.5
  },
  {
    "id": "R1",
    "name": "Lage I: auf, unter, in, neben",
    "bereich": "raum",
    "stufe": 1,
    "vorstufen": [],
    "perspektiven": [
      "Ma",
      "Er",
      "Pr",
      "An"
    ],
    "zahlenraeume": [],
    "art": "konzept",
    "kern": true,
    "alter": 3
  },
  {
    "id": "R2",
    "name": "Lage II: vor, hinter, zwischen",
    "bereich": "raum",
    "stufe": 2,
    "vorstufen": [
      "R1"
    ],
    "perspektiven": [
      "Ma",
      "Er",
      "Pr",
      "An"
    ],
    "zahlenraeume": [],
    "art": "konzept",
    "kern": true,
    "alter": 4
  },
  {
    "id": "R3",
    "name": "Links und rechts",
    "bereich": "raum",
    "stufe": 5,
    "vorstufen": [
      "R2"
    ],
    "perspektiven": [
      "Ma",
      "Er",
      "Pr",
      "An"
    ],
    "zahlenraeume": [],
    "art": "konzept",
    "kern": false,
    "alter": 5.5
  },
  {
    "id": "R4",
    "name": "Formen erkennen",
    "bereich": "raum",
    "stufe": 2,
    "vorstufen": [
      "M1"
    ],
    "perspektiven": [
      "Er",
      "Pr",
      "An"
    ],
    "zahlenraeume": [],
    "art": "konzept",
    "kern": true,
    "alter": 4
  },
  {
    "id": "R5",
    "name": "Formen zusammensetzen",
    "bereich": "raum",
    "stufe": 4,
    "vorstufen": [
      "R4"
    ],
    "perspektiven": [
      "Ma",
      "Vo",
      "Pr",
      "An"
    ],
    "zahlenraeume": [],
    "art": "konzept",
    "kern": true,
    "alter": 5
  },
  {
    "id": "R6",
    "name": "Gleich, nur gedreht",
    "bereich": "raum",
    "stufe": 5,
    "vorstufen": [
      "R4"
    ],
    "perspektiven": [
      "Ma",
      "Er",
      "Vo",
      "Pr"
    ],
    "zahlenraeume": [],
    "art": "konzept",
    "kern": true,
    "alter": 5.5
  },
  {
    "id": "G1",
    "name": "Länge direkt vergleichen",
    "bereich": "groessen",
    "stufe": 1,
    "vorstufen": [],
    "perspektiven": [
      "Ma",
      "Er",
      "Vo",
      "Pr",
      "An"
    ],
    "zahlenraeume": [],
    "art": "konzept",
    "kern": true,
    "alter": 3.5
  },
  {
    "id": "G2",
    "name": "Nach Länge ordnen",
    "bereich": "groessen",
    "stufe": 3,
    "vorstufen": [
      "G1"
    ],
    "perspektiven": [
      "Ma",
      "Er",
      "Pr",
      "An"
    ],
    "zahlenraeume": [],
    "art": "konzept",
    "kern": true,
    "alter": 4.5
  },
  {
    "id": "G3",
    "name": "Gewicht vergleichen",
    "bereich": "groessen",
    "stufe": 2,
    "vorstufen": [],
    "perspektiven": [
      "Er",
      "Vo",
      "Pr",
      "An"
    ],
    "zahlenraeume": [],
    "art": "konzept",
    "kern": true,
    "alter": 4
  },
  {
    "id": "G4",
    "name": "Inhalt vergleichen",
    "bereich": "groessen",
    "stufe": 3,
    "vorstufen": [
      "Z1"
    ],
    "perspektiven": [
      "Er",
      "Vo",
      "Pr",
      "An"
    ],
    "zahlenraeume": [],
    "art": "konzept",
    "kern": true,
    "alter": 4.5
  },
  {
    "id": "G5",
    "name": "Mit Einheiten messen",
    "bereich": "groessen",
    "stufe": 5,
    "vorstufen": [
      "G1",
      "Z6@10"
    ],
    "perspektiven": [
      "Ma",
      "Er",
      "Vo",
      "Pr",
      "An"
    ],
    "zahlenraeume": [],
    "art": "konzept",
    "kern": true,
    "alter": 5.5
  }
];

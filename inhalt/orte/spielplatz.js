// Ort „Spielplatz“. Altlast des ersten Prototyps (docs/architektur.md, Altlasten)
export default {
  "id": "spielplatz",
  "name": "Spielplatz",
  "aufbau": "Eine Rutsche mit Leiter, eine Bank, eine Wippe, ein Sandkasten mit zwei Eimern, ein gemaltes Hüpfkästchen mit Feldern von 1 bis 10 in einer geraden Reihe, ein Zaun.",
  "vorgeschichte": "Wir sind auf dem Spielplatz. Andere Tiere spielen auch.",
  "eltern": {
    "satz": "Beim Anstellen und Hüpfen lernt Ihr Kind Reihenfolge und Zahlenreihe.",
    "vorschlag": "Beim Warten an der Rutsche fragen „Der Wievielte bist du?“."
  },
  "handlungen": [
    {
      "id": "spielplatz-1",
      "handlung": "Tiere stellen sich an der Rutsche an.",
      "lage": "Eine Reihe mit Anfang an der Leiter.",
      "fragen": [
        "Z11·Ma",
        "Z11·Er",
        "Z11·Pr",
        "Z11·An"
      ]
    },
    {
      "id": "spielplatz-2",
      "handlung": "Tiere setzen sich auf die Bank, andere kommen dazu.",
      "lage": "Bank füllt sich.",
      "fragen": [
        "Z16·An"
      ]
    },
    {
      "id": "spielplatz-3",
      "handlung": "Vögel sitzen auf dem Zaun, einige fliegen weg.",
      "lage": "Weniger Vögel.",
      "fragen": [
        "Z17·An"
      ]
    },
    {
      "id": "spielplatz-4",
      "handlung": "Die Figur des Kindes oder die Eule hüpft im Hüpfkästchen.",
      "lage": "Figur auf einem Feld.",
      "fragen": [
        "Z10·Ma",
        "Z10·Er",
        "Z10·Vo",
        "Z10·Pr"
      ]
    },
    {
      "id": "spielplatz-5",
      "handlung": "Beide stehen im Hüpfkästchen auf verschiedenen Feldern.",
      "lage": "Zwei Figuren, Ende der Bahn sichtbar.",
      "fragen": [
        "Z10·An"
      ]
    },
    {
      "id": "spielplatz-6",
      "handlung": "Die Eule ruft eine Ziffer, das Kind springt.",
      "lage": "Felder mit Ziffern.",
      "fragen": [
        "Z20·An"
      ]
    },
    {
      "id": "spielplatz-7",
      "handlung": "Zwei Tiere setzen sich auf die Wippe.",
      "lage": "Wippe waagerecht oder geneigt.",
      "fragen": [
        "G3·Er",
        "G3·Vo",
        "G3·Pr"
      ]
    },
    {
      "id": "spielplatz-8",
      "handlung": "Tiere stellen sich nebeneinander.",
      "lage": "Zwei verschieden große Tiere.",
      "fragen": [
        "G1·An"
      ]
    },
    {
      "id": "spielplatz-9",
      "handlung": "Der Sandkasten soll voll werden.",
      "lage": "Zwei verschieden große Eimer.",
      "fragen": [
        "G4·An"
      ]
    },
    {
      "id": "spielplatz-10",
      "handlung": "Ein Tier versteckt sich.",
      "lage": "Viele mögliche Verstecke.",
      "fragen": [
        "R1·An",
        "R2·An"
      ]
    }
  ]
};

// Ort „Teich im Park“. Altlast des ersten Prototyps (docs/architektur.md, Altlasten)
export default {
  "id": "teich",
  "name": "Teich im Park",
  "aufbau": "Ein Teich mit zwei Buchten, ein schmaler Bach daneben, Stöcke am Ufer, ein Weg mit einer Abzweigung, Enten.",
  "vorgeschichte": "Wir gehen im Park spazieren und schauen den Enten zu.",
  "eltern": {
    "satz": "Beim Spazierengehen ist überall Mathematik: Wie viele Enten? Welcher Stock ist länger?",
    "vorschlag": "Am Teich Enten zählen und fragen, wie viele noch da sind, wenn welche wegfliegen."
  },
  "handlungen": [
    {
      "id": "teich-1",
      "handlung": "Enten schwimmen auf dem Teich.",
      "lage": "Eine Gruppe Enten.",
      "fragen": [
        "Z6·Er",
        "Z6·An"
      ]
    },
    {
      "id": "teich-2",
      "handlung": "Enten verteilen sich auf die zwei Buchten.",
      "lage": "Ganzes in zwei Teilen.",
      "fragen": [
        "Z14·An"
      ]
    },
    {
      "id": "teich-3",
      "handlung": "Enten fliegen weg oder landen.",
      "lage": "Mehr oder weniger Enten.",
      "fragen": [
        "Z16·Er",
        "Z17·Er",
        "Z17·An"
      ]
    },
    {
      "id": "teich-4",
      "handlung": "Entenküken schwimmen hinter der Mama in einer Reihe.",
      "lage": "Reihe mit klarem Anfang.",
      "fragen": [
        "Z11·Er"
      ]
    },
    {
      "id": "teich-5",
      "handlung": "Die Eule will über den Bach.",
      "lage": "Zwei Stöcke, ein Abstand.",
      "fragen": [
        "G1·Ma",
        "G1·Er",
        "G1·Vo",
        "G1·Pr"
      ]
    },
    {
      "id": "teich-6",
      "handlung": "Stöcke werden gesammelt.",
      "lage": "Drei bis fünf Stöcke.",
      "fragen": [
        "G2·Ma"
      ]
    },
    {
      "id": "teich-7",
      "handlung": "Die Eule läuft über den Sand.",
      "lage": "Fußspuren auf dem Weg.",
      "fragen": [
        "G5·An"
      ]
    },
    {
      "id": "teich-8",
      "handlung": "Der Weg teilt sich.",
      "lage": "Abzweigung, Blick in Laufrichtung.",
      "fragen": [
        "R3·An"
      ]
    }
  ]
};

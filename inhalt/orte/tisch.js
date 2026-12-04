// Ort „Tisch decken“. Altlast des ersten Prototyps (docs/architektur.md, Altlasten)
export default {
  "id": "tisch",
  "name": "Tisch decken",
  "aufbau": "Ein Küchentisch mit Stühlen, ein Schrank mit Tellern, Bechern und Löffeln. Eine Katze schläft in der Ecke.",
  "vorgeschichte": "Gleich gibt es Essen. Der Tisch muss gedeckt werden, und die Familie kommt.",
  "eltern": {
    "satz": "Tischdecken ist Zuordnen: zu jedem Teller ein Becher.",
    "vorschlag": "Ihr Kind deckt den Tisch und sagt vorher, wie viele Teller es braucht."
  },
  "handlungen": [
    {
      "id": "tisch-1",
      "handlung": "Die Eule bittet um Teller aus dem Schrank.",
      "lage": "Leerer Tisch, Teller im Schrank.",
      "fragen": [
        "Z5·Ma",
        "Z4·Ma"
      ]
    },
    {
      "id": "tisch-2",
      "handlung": "Teller stehen auf dem Tisch.",
      "lage": "Eine Reihe Teller.",
      "fragen": [
        "Z6·Er",
        "Z6·Pr"
      ]
    },
    {
      "id": "tisch-3",
      "handlung": "Die Eule sagt, wie viele zum Essen kommen.",
      "lage": "Leerer Tisch, Anzahl nur gesagt.",
      "fragen": [
        "Z5·An"
      ]
    },
    {
      "id": "tisch-4",
      "handlung": "Teller stehen schon, Becher kommen dazu.",
      "lage": "Zwei Arten von Dingen, die zueinander gehören.",
      "fragen": [
        "Z8·Ma",
        "Z8·Er",
        "Z8·An",
        "Z19·An"
      ]
    },
    {
      "id": "tisch-5",
      "handlung": "Noch jemand klingelt.",
      "lage": "Ein Gast mehr.",
      "fragen": [
        "Z9·An"
      ]
    },
    {
      "id": "tisch-6",
      "handlung": "Ein Teil der Familie sitzt schon.",
      "lage": "Volle und leere Plätze.",
      "fragen": [
        "Z15·An",
        "Z16·An"
      ]
    },
    {
      "id": "tisch-7",
      "handlung": "Kuchen wird verteilt.",
      "lage": "Ein Kuchen in Stücken, mehrere Teller.",
      "fragen": [
        "Z12·Ma",
        "Z12·Vo"
      ]
    },
    {
      "id": "tisch-8",
      "handlung": "Das Besteck wird ausgeteilt.",
      "lage": "Teller mit oder ohne Löffel daneben.",
      "fragen": [
        "R3·Ma",
        "R3·Er",
        "R3·Pr"
      ]
    },
    {
      "id": "tisch-9",
      "handlung": "Die Katze wacht auf und versteckt sich.",
      "lage": "Katze unter, auf, neben, hinter etwas.",
      "fragen": [
        "R1·Ma",
        "R1·Er",
        "R1·Pr",
        "R2·Ma",
        "R2·Er",
        "R2·Pr"
      ]
    },
    {
      "id": "tisch-10",
      "handlung": "Nach dem Essen wird aufgeräumt.",
      "lage": "Gemischtes Geschirr und Besteck.",
      "fragen": [
        "M1·Ma",
        "M1·Er",
        "M1·Pr",
        "M1·An"
      ]
    },
    {
      "id": "tisch-11",
      "handlung": "Die Eule fragt nach Formen am Tisch.",
      "lage": "Runder Teller, eckige Serviette, Fenster.",
      "fragen": [
        "R4·An"
      ]
    }
  ]
};

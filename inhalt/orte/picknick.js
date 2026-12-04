// Ort „Picknick“. Altlast des ersten Prototyps (docs/architektur.md, Altlasten)
export default {
  "id": "picknick",
  "name": "Picknick",
  "aufbau": "Eine Decke auf der Wiese. Darauf zwei Teller, ein Korb mit Keksen, eine Serviette. Die Eule sitzt auf einer Seite, die Figur des Kindes mit eigenem Teller auf der anderen. Ab Zahlenraum 5 kommen ein oder zwei Kuscheltiere als Gäste dazu, jedes mit eigenem Teller.",
  "vorgeschichte": "Wir picknicken. Im Korb sind Kekse, und alle wollen etwas essen.",
  "eltern": {
    "satz": "Beim Essen teilen lernt Ihr Kind zählen und rechnen.",
    "vorschlag": "Beim nächsten Snack fragen „Gibst du mir drei Apfelstücke?“ und danach „Wie viele hast du noch?“."
  },
  "handlungen": [
    {
      "id": "picknick-1",
      "handlung": "Die Eule legt Kekse auf beide Teller.",
      "lage": "Zwei Teller mit verschieden vielen Keksen.",
      "fragen": [
        "Z1·Er",
        "Z1·Pr",
        "Z8·Er",
        "Z8·Pr",
        "Z6·Er",
        "Z6·Pr"
      ]
    },
    {
      "id": "picknick-2",
      "handlung": "Die Eule hat Hunger und bittet um Kekse.",
      "lage": "Leerer Teller, voller Korb.",
      "fragen": [
        "Z5·Ma",
        "Z5·Pr",
        "Z4·Ma",
        "Z4·Pr",
        "Z3·Ma",
        "Z3·Pr",
        "Z1·Ma"
      ]
    },
    {
      "id": "picknick-3",
      "handlung": "Die Eule legt Kekse dazu.",
      "lage": "Mehr Kekse auf dem Teller.",
      "fragen": [
        "Z9·Ma",
        "Z9·Er",
        "Z9·Pr",
        "Z16·Ma",
        "Z16·Er",
        "Z16·Pr"
      ]
    },
    {
      "id": "picknick-4",
      "handlung": "Die Eule isst Kekse.",
      "lage": "Weniger Kekse auf dem Teller.",
      "fragen": [
        "Z17·Ma",
        "Z17·Er",
        "Z17·Pr"
      ]
    },
    {
      "id": "picknick-5",
      "handlung": "Die Serviette deckt Kekse zu.",
      "lage": "Kekse verdeckt, Anzahl vorher gesehen.",
      "fragen": [
        "Z2·Er",
        "Z2·Pr",
        "Z6·Vo",
        "Z9·Vo",
        "Z15·Er",
        "Z15·Vo",
        "Z15·Pr",
        "Z16·Vo",
        "Z17·Vo"
      ]
    },
    {
      "id": "picknick-6",
      "handlung": "Die Eule schiebt Kekse auf dem Teller auseinander.",
      "lage": "Gleiche Anzahl, andere Anordnung.",
      "fragen": [
        "Z7·Er",
        "Z7·Vo",
        "Z7·Pr"
      ]
    },
    {
      "id": "picknick-7",
      "handlung": "Gäste kommen, die Kekse werden verteilt.",
      "lage": "Zwei oder drei Teller, eine Menge.",
      "fragen": [
        "Z12·Ma",
        "Z12·Er",
        "Z12·Vo",
        "Z12·Pr",
        "Z12·An",
        "Z8·Ma"
      ]
    },
    {
      "id": "picknick-8",
      "handlung": "Die Eule legt Kekse auf zwei Teller.",
      "lage": "Eine Menge in zwei Teilen.",
      "fragen": [
        "Z14·Ma",
        "Z14·Er",
        "Z14·Vo",
        "Z14·Pr"
      ]
    },
    {
      "id": "picknick-9",
      "handlung": "Die Eule zeigt mit den Flügelfedern, wie viele sie will.",
      "lage": "Fingerbild kurz sichtbar.",
      "fragen": [
        "Z13·Er",
        "Z13·Pr"
      ]
    },
    {
      "id": "picknick-10",
      "handlung": "Die Keksdose kommt mit Zahl am Deckel.",
      "lage": "Ein Teil verdeckt, ein Teil sichtbar.",
      "fragen": [
        "Z18·Ma",
        "Z18·Vo"
      ]
    },
    {
      "id": "picknick-11",
      "handlung": "Saft wird in Becher geschenkt.",
      "lage": "Zwei Becher, verschieden voll.",
      "fragen": [
        "G4·Er",
        "G4·Vo",
        "G4·Pr"
      ]
    },
    {
      "id": "picknick-12",
      "handlung": "Die Eule fragt, wer vom Picknick zurück den Korb trägt.",
      "lage": "Feder, Buch, voller Korb.",
      "fragen": [
        "G3·An"
      ]
    }
  ]
};

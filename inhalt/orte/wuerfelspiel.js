// Ort „Würfelspiel“. Altlast des ersten Prototyps (docs/architektur.md, Altlasten)
export default {
  "id": "wuerfelspiel",
  "name": "Würfelspiel",
  "aufbau": "Ein Spielbrett mit einer geraden Bahn von 1 bis 10 (Erweiterung bis 20), ein Würfel, zwei Spielfiguren: die Eule und die Figur des Kindes. Die Felder zeigen Punkte, ab Z20 Ziffern.",
  "vorgeschichte": "Die Eule und das Kind spielen ein Würfelspiel. Wer zuerst am Ende ist, darf das nächste Spiel aussuchen. Wer gewinnt, ist offen.",
  "eltern": {
    "satz": "Würfelspiele auf einer geraden Bahn stärken das Zahlenverständnis nachweislich.",
    "vorschlag": "Beim Ziehen laut weiterzählen lassen, also „fünf, sechs, sieben“ statt „eins, zwei, drei“."
  },
  "handlungen": [
    {
      "id": "wuerfelspiel-1",
      "handlung": "Würfeln.",
      "lage": "Würfelbild sichtbar oder kurz sichtbar.",
      "fragen": [
        "Z2·Er",
        "Z13·Er",
        "Z13·Pr"
      ]
    },
    {
      "id": "wuerfelspiel-2",
      "handlung": "Die Punkte auf dem Würfel werden gezählt.",
      "lage": "Würfel groß im Bild, Punkte antippbar.",
      "fragen": [
        "Z3·Ma",
        "Z3·Pr",
        "Z4·Ma",
        "Z4·Pr"
      ]
    },
    {
      "id": "wuerfelspiel-3",
      "handlung": "Ziehen.",
      "lage": "Figur auf neuem Feld.",
      "fragen": [
        "Z10·Ma",
        "Z10·Pr"
      ]
    },
    {
      "id": "wuerfelspiel-4",
      "handlung": "Beide Figuren stehen auf der Bahn.",
      "lage": "Zwei Positionen.",
      "fragen": [
        "Z10·Er",
        "Z10·Vo"
      ]
    },
    {
      "id": "wuerfelspiel-5",
      "handlung": "Die Eule würfelt, bevor sie zieht.",
      "lage": "Augenzahl bekannt, Ziel offen.",
      "fragen": [
        "Z9·Ma",
        "Z18·An"
      ]
    },
    {
      "id": "wuerfelspiel-6",
      "handlung": "Die Felder sind abgedeckt, nur die Figur ist sichtbar.",
      "lage": "Zahlenbahn im Kopf.",
      "fragen": [
        "Z18·An"
      ]
    },
    {
      "id": "wuerfelspiel-7",
      "handlung": "Die Felder zeigen Ziffern.",
      "lage": "Ziffern statt Punkte.",
      "fragen": [
        "Z20·Ma",
        "Z20·Er",
        "Z20·Pr"
      ]
    },
    {
      "id": "wuerfelspiel-8",
      "handlung": "Die lange Bahn bis 20.",
      "lage": "Mehr Felder.",
      "fragen": [
        "Z21·Ma",
        "Z21·Pr"
      ]
    }
  ]
};

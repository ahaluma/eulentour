// Ort „Bauecke“. Altlast des ersten Prototyps (docs/architektur.md, Altlasten)
export default {
  "id": "bauecke",
  "name": "Bauecke",
  "aufbau": "Ein Teppich, eine Kiste mit Bauklötzen in einfachen Formen, eine Bildkarte mit einem Umriss, eine Spielzeugbank.",
  "vorgeschichte": "Wir bauen. Die Eule hat eine Bildkarte, was heute gebaut wird.",
  "eltern": {
    "satz": "Beim Bauen übt Ihr Kind Formen, Raum und Messen.",
    "vorschlag": "Fragen „Wie viele Klötze hoch ist dein Turm?“ und „Welcher Turm ist höher?“."
  },
  "handlungen": [
    {
      "id": "bauecke-1",
      "handlung": "Klötze werden aus der Kiste gekippt.",
      "lage": "Gemischte Formen.",
      "fragen": [
        "R4·Er",
        "R4·Pr"
      ]
    },
    {
      "id": "bauecke-2",
      "handlung": "Die Eule zeigt eine Bildkarte.",
      "lage": "Umriss zum Füllen.",
      "fragen": [
        "R5·Ma",
        "R5·Vo",
        "R5·Pr",
        "R5·An"
      ]
    },
    {
      "id": "bauecke-3",
      "handlung": "Ein Teil passt nicht gleich.",
      "lage": "Lücke und gedrehte Teile.",
      "fragen": [
        "R6·Ma",
        "R6·Er",
        "R6·Vo",
        "R6·Pr"
      ]
    },
    {
      "id": "bauecke-4",
      "handlung": "Die Eule baut Türme.",
      "lage": "Türme verschieden hoch.",
      "fragen": [
        "G2·Ma",
        "G2·Er",
        "G2·Pr"
      ]
    },
    {
      "id": "bauecke-5",
      "handlung": "Die Klötze werden an die Bank gelegt.",
      "lage": "Eine Länge in Klotz-Einheiten.",
      "fragen": [
        "G5·Ma",
        "G5·Er",
        "G5·Vo",
        "G5·Pr"
      ]
    },
    {
      "id": "bauecke-6",
      "handlung": "Die Kuscheltiere sollen der Größe nach sitzen.",
      "lage": "Verschieden große Kuscheltiere.",
      "fragen": [
        "G2·An"
      ]
    }
  ]
};

// Formulierungen: Zahl und Menge, Teil 2 (Z10 bis Z21). Regeln wie in zahl-a.js.
export default {
  // Z10 Zahlenbahn. Begriffe: keine besonderen (Felder, weiter, vorn)
  'Z10·Ma': {
    klein: ['Du hast {n} gewürfelt. Geh {n} Felder.', 'Eine {n}! Hüpf {n} Felder weit.'],
    mittel: ['Du hast {n} gewürfelt. Geh {n} Felder weiter.', 'Der Würfel zeigt {n}. Hüpf {n} Felder weit.'],
    gross: ['Du hast eine {n} gewürfelt. Geh {n} Felder weiter.', 'Der Würfel zeigt {n}. Zieh deine Figur {n} Felder weit.'],
    schule: ['Du hast eine {n} gewürfelt. Zieh deine Figur {n} Felder weiter.', 'Der Würfel zeigt {n}. Geh von deinem Feld aus {n} Felder weit.'],
  },
  'Z10·Er': {
    klein: ['Wer ist weiter vorn?', 'Wer ist schon weiter?'],
    mittel: ['Wer ist weiter vorn, du oder {Wer}?', 'Schau auf die Felder. Wer ist weiter vorn?'],
    gross: ['Schau auf die Zahlen der Felder. Wer ist weiter vorn?', 'Du stehst hier, {Wer} dort. Wer ist weiter vorn?'],
    schule: ['Vergleich die Zahlen auf euren Feldern. Wer ist weiter vorn?', 'Du stehst auf einem Feld, {Wer} auf einem anderen. Wer ist weiter vorn?'],
  },
  'Z10·Vo': {
    klein: ['{Wer} würfelt {m}. Wohin?', 'Von {n} aus {m} weiter. Wohin?'],
    mittel: ['{Wer} steht auf {n} und würfelt {m}. Wo wird {Wer} landen?', 'Von der {n} aus geht es {m} weiter. Wo landet {Wer}?'],
    gross: ['{Wer} steht auf der {n} und würfelt eine {m}. Wo wird {Wer} landen?', 'Von Feld {n} geht {Wer} gleich {m} weiter. Wo landet {Wer}?'],
    schule: ['{Wer} steht auf Feld {n} und hat eine {m} gewürfelt. Wo wird {Wer} landen?', 'Von Feld {n} aus zieht {Wer} gleich {m} Felder. Wo wird {Wer} ankommen?'],
  },
  'Z10·Pr': {
    klein: ['{Wer} geht {m} weiter. Stimmt das?', '{Wer} ist {m} gehüpft. Stimmt das?'],
    mittel: ['{Wer} ist von {n} {m} weiter gegangen. Ist {Wer} richtig gegangen?', '{Wer} stand auf {n} und ist {m} weiter. Ist {Wer} richtig gegangen?'],
    gross: ['{Wer} ist von der {n} aus {m} Felder gegangen. Ist {Wer} richtig gegangen?', '{Wer} stand auf {n}, ist {m} weiter und steht jetzt hier. Ist {Wer} richtig gegangen?'],
    schule: ['{Wer} ist von Feld {n} aus {m} Felder weiter gegangen. Ist {Wer} richtig gegangen?', '{Wer} stand auf {n} und ist {m} Felder gezogen. Ist {Wer} richtig gegangen?'],
  },
  'Z10·An': {
    klein: ['Du {n}, {Wer} {m}. Wer muss weiter?', 'Wer muss noch weiter hüpfen?'],
    mittel: ['Du stehst auf {n}, {Wer} auf {m}. Wer muss noch weiter hüpfen?', 'Ihr wollt beide ans Ende. Wer muss noch weiter hüpfen?'],
    gross: ['Du stehst auf {n}, {Wer} auf {m}. Wer muss bis zum Ende noch weiter hüpfen?', 'Ihr hüpft beide bis ans Ende. Wer muss noch weiter hüpfen?'],
    schule: ['Du stehst auf Feld {n}, {Wer} auf Feld {m}. Wer muss bis zum Ende weiter hüpfen?', 'Ihr wollt beide ans Ende der Bahn. Wer muss noch weiter hüpfen?'],
  },
  // Z11 Ordnungszahlen. Begriffe: die Ordnungszahl der Frage ({Stelle} kommt nicht vor, die Wörter stehen da)
  'Z11·Ma': {
    klein: ['Stell {F} an die dritte Stelle.', '{F} kommt an die dritte Stelle.'],
    mittel: ['Stell {F} an die dritte Stelle.', 'Setz {F} an die dritte Stelle in der Reihe.'],
    gross: ['Stell {F} in der Reihe an die dritte Stelle.', '{F} möchte an der dritten Stelle stehen. Stell {F} dorthin.'],
    schule: ['Stell {F} genau an die dritte Stelle der Reihe.', '{F} soll in der Reihe an dritter Stelle stehen. Stell {F} dorthin.'],
  },
  'Z11·Er': {
    klein: ['Wer ist der Erste?', 'Wer steht als Erster da?'],
    mittel: ['Wer ist der Erste in der Reihe?', 'Schau dir die Reihe an. Wer ist der Erste?'],
    gross: ['Schau dir die Reihe an. Wer steht als Erster da?', 'Alle stehen hintereinander. Wer ist der Erste?'],
    schule: ['Alle stehen in einer Reihe. Wer ist der Erste?', 'Schau genau, wo die Reihe anfängt. Wer steht als Erster?'],
  },
  'Z11·Pr': {
    klein: ['{Wer} sagt: {F} ist Zweiter. Stimmt das?', '{Wer} meint: {F} ist der Zweite. Stimmt das?'],
    mittel: ['{Wer} sagt: {F} ist der Zweite. Stimmt das?', '{Wer} zeigt auf {F}: Das ist der Zweite. Stimmt das?'],
    gross: ['{Wer} schaut auf die Reihe und sagt: {F} ist der Zweite. Stimmt das?', '{Wer} ist sich sicher: {F} steht als Zweiter da. Stimmt das?'],
    schule: ['{Wer} behauptet: {F} steht an zweiter Stelle. Stimmt das?', '{Wer} zählt die Reihe ab und sagt: {F} ist der Zweite. Stimmt das?'],
  },
  'Z11·An': {
    klein: ['Kinder warten. Wer ist der Letzte?', 'Wer ist als Letzter dran?'],
    mittel: ['Bei der Rutsche warten Kinder. Wer ist als Letzter dran?', 'Alle warten an der Rutsche. Wer kommt als Letzter dran?'],
    gross: ['An der Rutsche warten viele Kinder. Wer ist als Letzter dran?', 'Die Kinder rutschen der Reihe nach. Wer kommt als Letzter dran?'],
    schule: ['An der Rutsche stehen Kinder an. Wer kommt als Letzter dran?', 'Die Kinder rutschen nacheinander. Wer ist als Letzter an der Reihe?'],
  },
  // Z12 Gerecht verteilen. Begriffe: gleich viele, jeder
  'Z12·Ma': {
    klein: ['Gib jedem gleich viele {D}.', 'Jeder kriegt gleich viele {D}.'],
    mittel: ['Gib jedem gleich viele {D}.', 'Verteil die {D}: Jeder soll gleich viele haben.'],
    gross: ['Verteil die {D} so, dass jeder gleich viele hat.', 'Gib jedem von uns gleich viele {D}.'],
    schule: ['Verteil die {D} gerecht, sodass jeder gleich viele bekommt.', 'Teil die {D} so auf, dass jeder gleich viele hat.'],
  },
  'Z12·Er': {
    klein: ['Hat jeder gleich viele?', 'Haben jetzt jeder gleich viele?'],
    mittel: ['Hat jeder gleich viele {D}?', 'Schau auf die Teller. Hat jeder gleich viele?'],
    gross: ['Schau dir alle Teller an. Hat jeder gleich viele {D}?', 'Die {D} sind verteilt. Hat jeder gleich viele?'],
    schule: ['Die {D} sind verteilt. Hat jeder gleich viele bekommen?', 'Vergleich die Teller. Hat jeder gleich viele {D}?'],
  },
  'Z12·Vo': {
    klein: ['{n} {D} für zwei. Wie viele kriegt jeder?', 'Zwei teilen {n} {D}. Wie viele für jeden?'],
    mittel: ['{Wer} verteilt {n} {D} an zwei. Wie viele bekommt jeder?', 'Zwei teilen sich {n} {D}. Wie viele bekommt jeder?'],
    gross: ['{Wer} will {n} {D} an zwei verteilen. Wie viele bekommt jeder?', 'Gleich werden {n} {D} gerecht an zwei verteilt. Wie viele bekommt jeder?'],
    schule: ['{Wer} verteilt gleich {n} {D} gerecht an zwei. Wie viele bekommt jeder?', 'Zwei sollen sich {n} {D} gerecht teilen. Wie viele bekommt jeder?'],
  },
  'Z12·Pr': {
    klein: ['{Wer} sagt: Das ist gerecht. Stimmt das?', '{Wer} meint: Jetzt ist es gerecht. Stimmt das?'],
    mittel: ['{Wer} hat verteilt. {Wer} sagt: Jetzt ist es gerecht. Stimmt das?', '{Wer} sagt: So ist es gerecht. Stimmt das?'],
    gross: ['{Wer} hat die {D} verteilt und sagt: Jetzt ist es gerecht. Stimmt das?', '{Wer} ist fertig und meint: So ist es gerecht. Stimmt das?'],
    schule: ['{Wer} hat die {D} verteilt und behauptet: Das ist gerecht. Stimmt das?', '{Wer} sagt über die Teller: So ist es gerecht. Stimmt das?'],
  },
  'Z12·An': {
    klein: ['Zwei wollen gerecht teilen. Welcher Korb?', 'Welchen Korb können zwei gerecht teilen?'],
    mittel: ['Zwei Kuscheltiere wollen gerecht teilen. Welchen Korb können sie teilen?', 'Welchen Korb können zwei Kuscheltiere gerecht teilen?'],
    gross: ['Zwei Kuscheltiere möchten gerecht teilen. Welcher Korb geht gerecht auf?', 'Welchen Korb können sich zwei Kuscheltiere gerecht teilen?'],
    schule: ['Zwei Kuscheltiere wollen gerecht teilen. Bei welchem Korb geht das genau auf?', 'Welchen Korb können sich zwei Kuscheltiere gerecht teilen, ohne Rest?'],
  },
  // Z13 Strukturiert erfassen. Begriffe: wie viele
  'Z13·Er': {
    klein: ['Schau genau! Wie viele Punkte?', 'Schnell geschaut! Wie viele Punkte?'],
    mittel: ['Schau genau hin! Wie viele Punkte waren es?', 'Das Bild verschwindet gleich. Wie viele Punkte waren es?'],
    gross: ['Schau ganz genau, es geht schnell! Wie viele Punkte waren es?', 'Das Bild war nur kurz da. Wie viele Punkte waren es?'],
    schule: ['Das Bild ist nur einen Augenblick zu sehen. Wie viele Punkte waren es?', 'Merk dir die Punkte, sie verschwinden gleich. Wie viele waren es?'],
  },
  'Z13·Pr': {
    klein: ['{Wer} sagt: {n} Punkte. Stimmt das?', '{Wer} meint: {n} Punkte. Stimmt das?'],
    mittel: ['{Wer} sagt: Das sind {n} Punkte. Stimmt das?', '{Wer} hat kurz geschaut: {n} Punkte. Stimmt das?'],
    gross: ['{Wer} hat nur kurz geschaut und sagt: {n} Punkte. Stimmt das?', '{Wer} ist sich sicher: Das waren {n} Punkte. Stimmt das?'],
    schule: ['{Wer} hat das Bild nur kurz gesehen und sagt: {n} Punkte. Stimmt das?', '{Wer} behauptet: Es waren genau {n} Punkte. Stimmt das?'],
  },
  // Z14 Zerlegen. Begriffe: zusammen
  'Z14·Ma': {
    klein: ['{n} {D}, zwei Teller. Leg sie hin.', 'Leg die {D} auf zwei Teller.'],
    mittel: ['Hier sind {n} {D}. Leg sie auf beide Teller, anders als {Wer}.', 'Verteil die {n} {D} auf zwei Teller, anders als {Wer}.'],
    gross: ['Hier liegen {n} {D}. Leg sie auf zwei Teller, aber anders als {Wer}.', 'Verteil die {n} {D} auf beide Teller. Mach es anders als {Wer}.'],
    schule: ['Leg die {n} {D} auf zwei Teller, und zwar anders als {Wer}.', 'Teil die {n} {D} auf beide Teller auf, aber anders als {Wer}.'],
  },
  'Z14·Er': {
    klein: ['Wo sind es zusammen {n}?', 'Welche Teller sind zusammen {n}?'],
    mittel: ['{n} {D} auf zwei Tellern. Wo sind es zusammen {n}?', 'Welche zwei Teller haben zusammen {n} {D}?'],
    gross: ['Hier sind Teller mit {D}. Wo sind es zusammen {n}?', 'Schau dir die Tellerpaare an. Wo sind es zusammen {n}?'],
    schule: ['Bei welchem Tellerpaar liegen zusammen genau {n} {D}?', 'Vergleich die Tellerpaare. Wo sind es zusammen {n}?'],
  },
  'Z14·Vo': {
    klein: ['Hier sind {m}. Zusammen {n}. Wie viele dort?', 'Zusammen {n}. Hier {m}. Wie viele dort?'],
    mittel: ['{Wer} legt {m} hierhin. Zusammen sind es {n}. Wie viele kommen dorthin?', 'Zusammen sind es {n}, hier liegen {m}. Wie viele kommen auf den anderen Teller?'],
    gross: ['{Wer} legt {m} auf diesen Teller. Zusammen sollen es {n} sein. Wie viele kommen auf den anderen?', 'Hier liegen {m}, zusammen sollen es {n} werden. Wie viele kommen auf den anderen Teller?'],
    schule: ['Auf dem einen Teller liegen {m}. Zusammen sollen es {n} sein. Wie viele kommen auf den anderen?', '{Wer} legt {m} hierhin, und zusammen sollen es {n} sein. Wie viele kommen dorthin?'],
  },
  'Z14·Pr': {
    klein: ['{Wer} sagt: zusammen {n}. Stimmt das?', '{Wer} meint: zusammen {n}. Stimmt das?'],
    mittel: ['{Wer} sagt: {m} und {k} sind zusammen {n}. Stimmt das?', '{Wer} legt {m} und {k} hin: zusammen {n}. Stimmt das?'],
    gross: ['{Wer} schaut auf beide Teller und sagt: zusammen {n}. Stimmt das?', '{Wer} rechnet: {m} und {k} sind zusammen {n}. Stimmt das?'],
    schule: ['{Wer} behauptet: {m} und {k} sind zusammen {n}. Stimmt das?', '{Wer} zählt beide Teller und sagt: zusammen {n}. Stimmt das?'],
  },
  'Z14·An': {
    klein: ['{n} Enten, zwei Teiche. Wie geht das?', 'Verteil {n} Enten auf zwei Teiche.'],
    mittel: ['{n} Enten und zwei Teiche. Wie können sie sich verteilen?', 'Verteil {n} Enten auf zwei Teiche. Geht es noch anders?'],
    gross: ['{n} Enten schwimmen auf zwei Teichen. Wie können sie sich verteilen?', 'Verteil {n} Enten auf zwei Teiche. Zeig noch eine andere Art.'],
    schule: ['{n} Enten verteilen sich auf zwei Teiche. Welche Möglichkeiten gibt es?', 'Verteil {n} Enten auf zwei Teiche und zeig danach eine andere Art.'],
  },
  // Z15 Fehlender Teil. Begriffe: fehlt / wie viele
  'Z15·Er': {
    klein: ['Es sind {n}. Wie viele fehlen?', 'Hier fehlen welche. Wie viele fehlen?'],
    mittel: ['Es sind {n} {D}. Wie viele fehlen hier noch?', 'Eigentlich sind es {n} {D}. Wie viele fehlen noch?'],
    gross: ['Es sollen {n} {D} sein. Wie viele fehlen hier noch?', 'Hier gehören {n} {D} hin. Wie viele fehlen noch?'],
    schule: ['Es sollen genau {n} {D} sein. Wie viele fehlen noch?', 'Hier gehören {n} {D} hin, ein paar sind schon da. Wie viele fehlen?'],
  },
  'Z15·Vo': {
    klein: ['Es sind {n}. Du siehst {m}. Wie viele sind versteckt?', 'Es sind {n}, hier {m}. Wie viele sind versteckt?'],
    mittel: ['Es sind {n} {D}. Du siehst {m}. Wie viele sind versteckt?', 'Im Korb sind {n}. Du siehst {m}. Wie viele sind versteckt?'],
    gross: ['Es sind {n} {D}, aber du siehst nur {m}. Wie viele sind versteckt?', 'Im Korb sind {n}. Du siehst {m}. Wie viele sind versteckt?'],
    schule: ['Insgesamt sind es {n} {D}, sichtbar sind {m}. Wie viele sind versteckt?', 'Im Korb sind {n}, und {m} siehst du. Wie viele sind versteckt?'],
  },
  'Z15·Pr': {
    klein: ['{Wer} sagt: Versteckt sind {k}. Stimmt das?', '{Wer} meint: {k} sind versteckt. Stimmt das?'],
    mittel: ['{Wer} sagt: Darunter sind {k} versteckt. Stimmt das?', '{Wer} meint: {k} sind versteckt. Stimmt das?'],
    gross: ['{Wer} schaut genau und sagt: {k} sind versteckt. Stimmt das?', '{Wer} ist sich sicher: Darunter sind {k} versteckt. Stimmt das?'],
    schule: ['{Wer} behauptet: Genau {k} sind versteckt. Stimmt das?', '{Wer} überlegt und sagt: {k} sind versteckt. Stimmt das?'],
  },
  'Z15·An': {
    klein: ['{n} Teller, {m} Kinder. Wie viele kommen noch?', '{m} sitzen schon. Wie viele kommen noch?'],
    mittel: ['{n} Teller, {m} Kinder sitzen schon. Wie viele kommen noch?', 'Es gibt {n} Teller. {m} Kinder sitzen schon. Wie viele kommen noch?'],
    gross: ['Für {n} Kinder ist gedeckt, {m} sitzen schon. Wie viele kommen noch?', 'Es stehen {n} Teller da, und {m} Kinder sitzen. Wie viele kommen noch?'],
    schule: ['Der Tisch ist für {n} gedeckt, {m} Kinder sitzen schon. Wie viele kommen noch?', 'Es gibt {n} Teller, und {m} sind besetzt. Wie viele Kinder kommen noch?'],
  },
  // Z16 Dazutun. Begriffe: dazu / wie viele (außer Ma)
  'Z16·Ma': {
    klein: ['Hier sind {m}. Leg dazu, bis es {n} sind.', 'Leg dazu. Es sollen {n} sein.'],
    mittel: ['Hier sind {m}. Leg so viele dazu, dass es {n} sind.', 'Es sind {m} {D}. Leg dazu, bis es {n} sind.'],
    gross: ['Hier liegen {m} {D}. Leg so viele dazu, dass es {n} werden.', 'Es sollen {n} {D} sein. Leg dazu, was noch gebraucht wird.'],
    schule: ['Hier liegen {m} {D}. Leg genau so viele dazu, dass es {n} sind.', 'Es sollen genau {n} {D} werden. Leg so viele dazu, wie gebraucht werden.'],
  },
  'Z16·Er': {
    klein: ['Hier sind {m}. {k} kommen dazu. Wie viele jetzt?', '{m} und {k} dazu. Wie viele jetzt?'],
    mittel: ['Hier sind {m}. {Wer} legt {k} dazu. Wie viele sind es jetzt?', 'Es sind {m} {D}, {k} kommen dazu. Wie viele sind es jetzt?'],
    gross: ['Hier liegen {m} {D}, und {Wer} legt {k} dazu. Wie viele sind es jetzt?', 'Zu den {m} {D} kommen {k} dazu. Wie viele sind es jetzt?'],
    schule: ['Es lagen {m} {D} da, und {Wer} legt {k} dazu. Wie viele sind es jetzt?', 'Zu {m} {D} kommen {k} dazu. Wie viele sind es jetzt?'],
  },
  'Z16·Vo': {
    klein: ['Versteckt sind {m}. {k} kommen dazu. Wie viele?', 'Da drin sind {m}. {k} dazu. Wie viele?'],
    mittel: ['Unter {Versteck} sind {m}. {Wer} schiebt {k} dazu. Wie viele sind es jetzt?', 'Versteckt sind {m}. {k} kommen dazu. Wie viele sind es jetzt?'],
    gross: ['Unter {Versteck} liegen {m}, und {Wer} schiebt {k} dazu. Wie viele sind es jetzt?', 'Du siehst sie gerade kaum: {m} und {k} dazu. Wie viele sind es jetzt?'],
    schule: ['Unter {Versteck} liegen {m}. {Wer} schiebt {k} dazu. Wie viele sind es jetzt darunter?', 'Ohne nachzuschauen: {m} {D} und {k} dazu. Wie viele sind es jetzt?'],
  },
  'Z16·Pr': {
    klein: ['{m} und {k} dazu. {Wer} sagt: {n}. Stimmt das?', '{Wer} legt {k} dazu: {n}. Stimmt das?'],
    mittel: ['{m} und {k} dazu. {Wer} sagt: {n}. Stimmt das?', '{Wer} rechnet: {m} und {k} dazu sind {n}. Stimmt das?'],
    gross: ['Es waren {m}, und {k} kamen dazu. {Wer} sagt: {n}. Stimmt das?', '{Wer} rechnet laut: {m} und {k} dazu sind {n}. Stimmt das?'],
    schule: ['Zu {m} {D} kommen {k} dazu. {Wer} sagt: Jetzt sind es {n}. Stimmt das?', '{Wer} behauptet: {m} und {k} dazu ergeben {n}. Stimmt das?'],
  },
  'Z16·An': {
    klein: ['{m} sitzen da. {k} kommen dazu. Wie viele jetzt?', '{m} Kinder, {k} dazu. Wie viele jetzt?'],
    mittel: ['{m} Kinder sitzen auf der Bank, {k} kommen dazu. Wie viele sitzen jetzt da?', 'Auf der Bank sind {m} Kinder. {k} kommen dazu. Wie viele sind es jetzt?'],
    gross: ['Auf der Bank sitzen {m} Kinder, dann kommen {k} dazu. Wie viele sitzen jetzt da?', 'Es sitzen schon {m} Kinder da, und {k} kommen dazu. Wie viele sind es jetzt?'],
    schule: ['Auf der Bank sitzen {m} Kinder. Dann kommen {k} dazu. Wie viele sitzen jetzt da?', 'Zu den {m} Kindern auf der Bank kommen {k} dazu. Wie viele sitzen jetzt da?'],
  },
  // Z17 Wegnehmen. Begriffe: weg / übrig / wie viele
  'Z17·Ma': {
    klein: ['Nimm weg. {m} sollen übrig sein.', 'Nimm weg, bis {m} übrig sind.'],
    mittel: ['Hier sind {n} {D}. Nimm so viele weg, dass {m} übrig bleiben.', 'Nimm von den {n} {D} weg, bis {m} übrig sind.'],
    gross: ['Hier liegen {n} {D}. Nimm so viele weg, dass {m} übrig bleiben.', 'Von den {n} {D} sollen {m} übrig bleiben. Nimm die anderen weg.'],
    schule: ['Hier liegen {n} {D}. Nimm genau so viele weg, dass {m} übrig bleiben.', 'Am Ende sollen {m} von {n} {D} übrig sein. Nimm die anderen weg.'],
  },
  'Z17·Er': {
    klein: ['{n} {D}. {k} sind weg. Wie viele übrig?', '{k} weg. Wie viele sind übrig?'],
    mittel: ['{n} {D}. {Wer} nimmt {k} weg. Wie viele sind übrig?', 'Es sind {n} {D}, {k} kommen weg. Wie viele sind übrig?'],
    gross: ['Hier liegen {n} {D}, und {Wer} nimmt {k} weg. Wie viele sind übrig?', 'Von den {n} {D} kommen {k} weg. Wie viele sind übrig?'],
    schule: ['Es lagen {n} {D} da, und {Wer} nimmt {k} weg. Wie viele sind übrig?', 'Von {n} {D} kommen {k} weg. Wie viele sind übrig?'],
  },
  'Z17·Vo': {
    klein: ['Versteckt sind {n}. {k} weg. Wie viele übrig?', 'Da drin sind {n}. {k} weg. Wie viele übrig?'],
    mittel: ['Unter {Versteck} sind {n}. {Wer} holt {k} weg. Wie viele sind übrig?', 'Versteckt sind {n}. {k} kommen weg. Wie viele sind übrig?'],
    gross: ['Unter {Versteck} liegen {n}, und {Wer} holt {k} weg. Wie viele sind übrig?', 'Du siehst sie gerade kaum: {n} und {k} weg. Wie viele sind übrig?'],
    schule: ['Unter {Versteck} liegen {n}. {Wer} holt {k} weg. Wie viele sind darunter übrig?', 'Ohne nachzuschauen: {n} {D} und {k} weg. Wie viele sind übrig?'],
  },
  'Z17·Pr': {
    klein: ['{n} und {k} weg. {Wer} sagt: {m} übrig. Stimmt das?', '{Wer} sagt: {m} übrig, {k} weg. Stimmt das?'],
    mittel: ['{n} und {k} weg. {Wer} sagt: {m} übrig. Stimmt das?', '{Wer} rechnet: {n} und {k} weg, {m} übrig. Stimmt das?'],
    gross: ['Es waren {n}, und {k} kamen weg. {Wer} sagt: {m} übrig. Stimmt das?', '{Wer} rechnet laut: {n} und {k} weg, dann {m} übrig. Stimmt das?'],
    schule: ['Von {n} {D} kommen {k} weg. {Wer} sagt: {m} sind übrig. Stimmt das?', '{Wer} behauptet: {n} und {k} weg, dann sind {m} übrig. Stimmt das?'],
  },
  'Z17·An': {
    klein: ['{n} Vögel, {k} fliegen weg. Wie viele übrig?', '{k} Vögel sind weg. Wie viele übrig?'],
    mittel: ['{n} Vögel sitzen auf dem Zaun, {k} fliegen weg. Wie viele sind übrig?', 'Auf dem Zaun sind {n} Vögel. {k} fliegen weg. Wie viele sind übrig?'],
    gross: ['Auf dem Zaun sitzen {n} Vögel, dann fliegen {k} weg. Wie viele sind übrig?', 'Es sitzen {n} Vögel auf dem Zaun, und {k} fliegen weg. Wie viele sind übrig?'],
    schule: ['Auf dem Zaun sitzen {n} Vögel. Dann fliegen {k} weg. Wie viele sind übrig?', 'Von den {n} Vögeln auf dem Zaun fliegen {k} weg. Wie viele sind übrig?'],
  },
  // Z18 Weiterzählen. Begriffe: zusammen (Vo), keine (Ma, An)
  'Z18·Ma': {
    klein: ['In der Dose sind {m}. Zähl weiter.', '{m} sind drin. Zähl weiter.'],
    mittel: ['In der Dose sind {m}. Tipp die anderen an und zähl weiter.', 'Es sind schon {m} in der Dose. Zähl ab da weiter.'],
    gross: ['In der Dose sind schon {m}. Tipp die anderen an und zähl weiter.', 'Du musst nur weiterzählen: {m} sind in der Dose. Zähl weiter.'],
    schule: ['In der Dose liegen schon {m}. Tipp die übrigen an und zähl einfach weiter.', 'In der Dose sind {m}. Zähl ab da weiter, ohne neu anzufangen.'],
  },
  'Z18·Vo': {
    klein: ['{m} und {k}. Wie viele zusammen?', 'Dose {m}, hier {k}. Wie viele zusammen?'],
    mittel: ['In der Dose sind {m}. Hier sind {k}. Wie viele sind es zusammen?', '{m} in der Dose und {k} hier. Wie viele sind das zusammen?'],
    gross: ['In der Dose sind {m}, und hier liegen {k}. Wie viele sind es zusammen?', 'Die Dose bleibt zu, darin sind {m}. Mit den {k} hier, wie viele zusammen?'],
    schule: ['In der geschlossenen Dose sind {m}, daneben liegen {k}. Wie viele sind es zusammen?', 'Ohne die Dose zu öffnen: {m} darin und {k} hier. Wie viele zusammen?'],
  },
  'Z18·An': {
    klein: ['Du stehst auf {m}. Eine {k}! Wohin?', 'Auf {m} und {k} weiter. Wohin?'],
    mittel: ['Du stehst auf Feld {m} und würfelst {k}. Wo kommst du hin?', 'Du bist auf der {m}. Der Würfel zeigt {k}. Wo kommst du hin?'],
    gross: ['Du stehst auf Feld {m} und hast eine {k} gewürfelt. Wo kommst du hin?', 'Von der {m} aus geht es {k} Felder weiter. Wo kommst du hin?'],
    schule: ['Du stehst auf Feld {m} und würfelst eine {k}. Auf welchem Feld landest du?', 'Von Feld {m} aus ziehst du {k} Felder weiter. Wo landest du?'],
  },
  // Z19 Unterschied. Begriffe: mehr / gleich viele (Ma), mehr (Er, Vo, Pr), fehlt (An)
  'Z19·Ma': {
    klein: ['Gib {Wer} welche. Dann gleich viele.', 'Mach gleich viele: Gib {Wer} welche.'],
    mittel: ['Du hast {n}, {Wer} hat {m}. Gib so viele, dass ihr gleich viele habt.', 'Gib {Wer} so viele {D}, dass ihr gleich viele habt.'],
    gross: ['Du hast {n}, {Wer} hat {m}. Gib {Wer} so viele, dass ihr gleich viele habt.', 'Gib {Wer} so viele {D}, dass ihr am Ende gleich viele habt.'],
    schule: ['Du hast {n} {D}, {Wer} hat {m}. Gib so viele ab, dass ihr gleich viele habt.', 'Gib {Wer} genau so viele {D}, dass ihr danach gleich viele habt.'],
  },
  'Z19·Er': {
    klein: ['Wie viele mehr hast du?', 'Du hast mehr. Wie viele mehr?'],
    mittel: ['Wie viele mehr hast du als {Wer}?', 'Du hast mehr {D} als {Wer}. Wie viele mehr?'],
    gross: ['Schau auf eure {D}. Wie viele mehr hast du als {Wer}?', 'Du hast mehr {D} als {Wer}. Wie viele mehr sind es?'],
    schule: ['Vergleich eure {D}. Wie viele mehr hast du als {Wer}?', 'Bei dir liegen mehr {D} als bei {Wer}. Wie viele mehr sind es?'],
  },
  'Z19·Vo': {
    klein: ['Du hast {n}, {Wer} {m}. Wie viele mehr?', 'In deiner Dose {n}, dort {m}. Wie viele mehr?'],
    mittel: ['Du hast {n} in deiner Dose, {Wer} {m}. Wie viele mehr hast du?', 'In deiner Dose sind {n}, bei {Wer} {m}. Wie viele mehr hast du?'],
    gross: ['In deiner Dose sind {n}, in der von {Wer} sind {m}. Wie viele mehr hast du?', 'Die Dosen bleiben zu: {n} bei dir, {m} bei {Wer}. Wie viele mehr hast du?'],
    schule: ['Ohne die Dosen zu öffnen: {n} bei dir, {m} bei {Wer}. Wie viele mehr hast du?', 'In deiner Dose liegen {n}, bei {Wer} {m}. Wie viele mehr hast du?'],
  },
  'Z19·Pr': {
    klein: ['{Wer} sagt: Du hast {k} mehr. Stimmt das?', '{Wer} meint: {k} mehr bei dir. Stimmt das?'],
    mittel: ['{Wer} sagt: Du hast {k} mehr. Stimmt das?', '{Wer} vergleicht: Du hast {k} mehr. Stimmt das?'],
    gross: ['{Wer} schaut auf eure {D} und sagt: Du hast {k} mehr. Stimmt das?', '{Wer} ist sich sicher: Du hast {k} mehr. Stimmt das?'],
    schule: ['{Wer} behauptet: Du hast genau {k} mehr als ich. Stimmt das?', '{Wer} vergleicht eure {D} und sagt: {k} mehr bei dir. Stimmt das?'],
  },
  'Z19·An': {
    klein: ['{n} Kinder, {m} Stühle. Wie viele fehlen?', 'Zu wenig Stühle. Wie viele fehlen?'],
    mittel: ['{n} Kinder, {m} Stühle. Wie viele Stühle fehlen?', 'Es sind {n} Kinder, aber nur {m} Stühle. Wie viele fehlen?'],
    gross: ['Es kommen {n} Kinder, und es gibt {m} Stühle. Wie viele Stühle fehlen?', 'Für {n} Kinder sind nur {m} Stühle da. Wie viele fehlen?'],
    schule: ['Am Tisch sollen {n} Kinder sitzen, es gibt aber {m} Stühle. Wie viele fehlen?', 'Für {n} Kinder stehen {m} Stühle bereit. Wie viele Stühle fehlen?'],
  },
  // Z20 Ziffern. Begriffe: wie viele (Er), keine sonst
  'Z20·Ma': {
    klein: ['Schau aufs Schild. Leg so viele.', 'Schau aufs Schild. Leg so viele hin.'],
    mittel: ['Leg so viele {D} hin, wie auf dem Schild steht.', 'Auf dem Schild steht eine Zahl. Leg so viele {D} hin.'],
    gross: ['Schau auf das Schild. Leg so viele {D} hin, wie dort steht.', 'Auf dem Schild steht eine Zahl. Leg genau so viele {D} hin.'],
    schule: ['Lies die Zahl auf dem Schild und leg genau so viele {D} hin.', 'Das Schild zeigt eine Ziffer. Leg so viele {D} hin, wie sie angibt.'],
  },
  'Z20·Er': {
    klein: ['Welches Schild sagt, wie viele?', 'Wie viele sind es? Welches Schild?'],
    mittel: ['Auf welchem Schild steht, wie viele {D} das sind?', 'Wie viele {D} sind das? Welches Schild passt?'],
    gross: ['Zähl die {D}. Auf welchem Schild steht, wie viele es sind?', 'Welches Schild zeigt, wie viele {D} hier liegen?'],
    schule: ['Welches Schild gibt an, wie viele {D} hier liegen?', 'Zähl die {D} und such das Schild, das zeigt, wie viele es sind.'],
  },
  'Z20·Pr': {
    klein: ['{Wer} hängt eine {n} dran. Stimmt das?', '{Wer} sagt: {n}. Stimmt das?'],
    mittel: ['{Wer} hat eine {n} an den Korb gehängt. Stimmt das?', '{Wer} meint, das Schild {n} passt. Stimmt das?'],
    gross: ['{Wer} hat das Schild mit der {n} an den Korb gehängt. Stimmt das?', '{Wer} sagt: Zu diesem Korb passt die {n}. Stimmt das?'],
    schule: ['{Wer} hat das Schild {n} an den Korb gehängt. Stimmt das?', '{Wer} behauptet: Zu diesem Korb gehört die {n}. Stimmt das?'],
  },
  'Z20·An': {
    klein: ['Der Bus {n} kommt. Welcher ist es?', 'Wir warten auf Bus {n}. Welcher?'],
    mittel: ['Der Bus mit der Nummer {n} kommt. Welcher ist es?', 'Wir fahren mit Bus {n}. Welcher ist es?'],
    gross: ['Gleich kommt der Bus mit der Nummer {n}. Welcher ist es?', 'Wir müssen in den Bus {n}. Welcher ist das?'],
    schule: ['Wir nehmen den Bus mit der Nummer {n}. Welcher ist es?', 'Drei Busse stehen da. Welcher hat die Nummer {n}?'],
  },
  // Z21 Zählen bis 20: wie Z4, nur mehr Dinge
  'Z21·Ma': {
    klein: ['Tipp jedes {D} einmal an.', 'Jedes {D} einmal antippen!'],
    mittel: ['Tipp jedes {D} einmal an. Ich zähle mit.', 'Tipp die {D} an, jedes nur einmal. Ich zähle mit.'],
    gross: ['Das sind viele. Tipp jedes {D} einmal an, ich zähle mit.', 'Du tippst die {D} an, jedes nur einmal. Ich zähle dabei.'],
    schule: ['Das sind viele {D}. Tipp jedes genau einmal an, ich zähle mit.', 'Tipp die {D} der Reihe nach an, jedes genau einmal. Ich zähle mit.'],
  },
  'Z21·Pr': {
    klein: ['{Wer} zählt. Jedes einmal?', '{Wer} zählt. Hat {Wer} jedes einmal?'],
    mittel: ['{Wer} zählt. Hat {Wer} jedes einmal gezählt?', 'Schau, wie {Wer} zählt. Hat {Wer} jedes einmal gezählt?'],
    gross: ['Das sind viele. Hat {Wer} jedes einmal gezählt?', '{Wer} zeigt beim Zählen auf die {D}. Hat {Wer} jedes einmal gezählt?'],
    schule: ['Schau {Wer} beim Zählen genau zu. Hat {Wer} jedes {D} genau einmal gezählt?', '{Wer} zählt alle {D}. Hat {Wer} jedes genau einmal gezählt?'],
  },
};

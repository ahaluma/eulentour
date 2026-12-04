// Formulierungen: Erste Klasse (E1 bis E16). Regeln wie in zahl-a.js.
// Diese Fragen kommen fast nur in der Gruppe „schule“; die kürzeren Gruppen sind für Kinder, die früh so weit sind.
export default {
  // E1 Zehn und ein paar. Begriffe: wie viele (Er), dazu, wie viele (Vo), keine (Pr)
  'E1·Er': {
    klein: ['Ein Karton voll, daneben {m}. Wie viele?', 'Zehn im Karton, {m} daneben. Wie viele?'],
    mittel: ['Ein Karton ist voll, im anderen sind {m}. Wie viele Eier sind es?', 'Ein voller Karton und {m} Eier. Wie viele sind es?'],
    gross: ['Ein Karton ist ganz voll, im anderen liegen {m}. Wie viele Eier sind es?', 'Hier sind ein voller Karton und {m} Eier. Wie viele sind es?'],
    schule: ['Ein Karton ist voll, im anderen Karton liegen {m}. Wie viele Eier sind es?', 'Ohne zu zählen: ein voller Karton und {m} Eier. Wie viele sind es?'],
  },
  'E1·Vo': {
    klein: ['Ein voller Karton kommt dazu. Wie viele?', 'Zehn kommen dazu. Wie viele dann?'],
    mittel: ['Gleich kommt ein voller Karton dazu. Wie viele sind es dann?', 'Hier sind {m}. Ein voller Karton kommt dazu. Wie viele sind es?'],
    gross: ['Hier liegen {m} Eier. Gleich kommt ein voller Karton dazu. Wie viele sind es dann?', '{Wer} bringt gleich einen vollen Karton dazu. Wie viele sind es dann?'],
    schule: ['Zu den {m} Eiern kommt gleich ein voller Karton dazu. Wie viele sind es dann?', '{Wer} stellt gleich einen vollen Karton dazu. Wie viele Eier sind es dann?'],
  },
  'E1·Pr': {
    klein: ['{Wer} sagt: Zehn und {m}, {n}. Stimmt das?', '{Wer} meint: {n} Eier. Stimmt das?'],
    mittel: ['{Wer} sagt: Zehn und {m} sind {n}. Stimmt das?', '{Wer} schaut auf die Kartons: {n} Eier. Stimmt das?'],
    gross: ['{Wer} schaut auf die Kartons und sagt: {n} Eier. Stimmt das?', '{Wer} rechnet: Zehn und {m} sind {n}. Stimmt das?'],
    schule: ['{Wer} behauptet: Zehn und {m} sind zusammengerechnet {n}. Stimmt das?', '{Wer} sieht einen vollen Karton und {m} Eier: {n}. Stimmt das?'],
  },
  // E2 Bis zehn ergänzen. Begriffe: wie viele (Er, Vo), fehlt (Pr)
  'E2·Er': {
    klein: ['Wie viele Plätze sind leer?', 'Wie viele Löcher sind leer?'],
    mittel: ['Wie viele Plätze sind noch leer?', 'Schau in den Karton. Wie viele Plätze sind leer?'],
    gross: ['Schau dir den Karton an. Wie viele Plätze sind noch leer?', 'Der Karton ist halb voll. Wie viele Plätze sind leer?'],
    schule: ['Im Karton ist noch Platz. Wie viele Plätze sind noch leer?', 'Schau dir den Eierkarton genau an. Wie viele Plätze sind leer?'],
  },
  'E2·Vo': {
    klein: ['Drin sind {m}. Wie viele passen noch?', 'Im Karton {m}. Wie viele passen noch?'],
    mittel: ['Im Karton sind {m}. Wie viele passen noch hinein?', 'Der Karton ist zu. Drin sind {m}. Wie viele passen noch?'],
    gross: ['Der Karton ist zu, und darin sind {m}. Wie viele passen noch hinein?', 'Im geschlossenen Karton liegen {m}. Wie viele passen noch hinein?'],
    schule: ['In den geschlossenen Karton passen zehn, drin sind {m}. Wie viele passen noch?', 'Ohne hineinzuschauen: Im Karton sind {m}. Wie viele passen noch hinein?'],
  },
  'E2·Pr': {
    klein: ['{Wer} sagt: Es fehlen {k}. Stimmt das?', '{Wer} meint: {k} fehlen. Stimmt das?'],
    mittel: ['{Wer} sagt: Bis zehn fehlen {k}. Stimmt das?', '{Wer} schaut in den Karton: {k} fehlen. Stimmt das?'],
    gross: ['{Wer} schaut in den Karton und sagt: Bis zehn fehlen {k}. Stimmt das?', '{Wer} ist sich sicher: Es fehlen {k} bis zehn. Stimmt das?'],
    schule: ['{Wer} behauptet: Bis der Karton voll ist, fehlen {k}. Stimmt das?', '{Wer} zählt die leeren Plätze und sagt: {k} fehlen. Stimmt das?'],
  },
  // E3 Zahlen bis zwanzig. Begriffe: unter (Er), keine (Vo), zwischen (An)
  'E3·Er': {
    klein: ['Welche Zahl ist unter dem Blatt?', 'Was ist unter dem Blatt?'],
    mittel: ['Welche Zahl ist unter dem Blatt?', 'Eine Zahl ist zugedeckt. Welche ist unter dem Blatt?'],
    gross: ['In der Reihe ist eine Zahl zugedeckt. Welche Zahl ist unter dem Blatt?', 'Schau dir die Reihe an. Welche Zahl ist unter dem Blatt?'],
    schule: ['In der Zahlenreihe ist eine Zahl zugedeckt. Welche liegt unter dem Blatt?', 'Lies die Reihe von vorn. Welche Zahl ist unter dem Blatt?'],
  },
  'E3·Vo': {
    klein: ['{Wer} hüpft nach {n}. Wohin?', 'Die Zahl nach {n}. Wo?'],
    mittel: ['{Wer} hüpft auf die Zahl nach {n}. Wo landet {Wer}?', 'Gleich hüpft {Wer} auf die Zahl nach {n}. Wo ist das?'],
    gross: ['{Wer} hüpft gleich auf die Zahl direkt nach {n}. Wo landet {Wer}?', 'Gleich geht es auf die Zahl nach {n}. Tipp an, wo das ist.'],
    schule: ['{Wer} hüpft gleich auf die Zahl, die direkt nach {n} kommt. Wo ist das?', 'Tipp vorher an: Wo landet {Wer} auf der Zahl nach {n}?'],
  },
  'E3·An': {
    klein: ['Stell dich zwischen {m} und {k}.', 'Hüpf zwischen {m} und {k}.'],
    mittel: ['Stell dich auf die Zahl zwischen {m} und {k}.', 'Hüpf auf die Zahl zwischen {m} und {k}.'],
    gross: ['Hier ist eine Reihe bis zwanzig. Stell dich auf die Zahl zwischen {m} und {k}.', 'Hüpf auf die Zahl, die zwischen {m} und {k} liegt.'],
    schule: ['Such auf der Reihe die Zahl zwischen {m} und {k} und stell dich darauf.', 'Welche Zahl liegt zwischen {m} und {k}? Hüpf auf sie.'],
  },
  // E4 Rückwärts und in Schritten. Begriffe: keine
  'E4·Ma': {
    klein: ['Wir zählen rückwärts. Was kommt jetzt?', 'Rückwärts: {Reihe}. Was kommt jetzt?'],
    mittel: ['Wir zählen rückwärts: {Reihe}. Welche Zahl kommt jetzt?', 'Ich zähle und stocke: {Reihe}. Welche Zahl kommt jetzt?'],
    gross: ['Wir zählen gemeinsam rückwärts: {Reihe}. Welche Zahl kommt jetzt?', 'Ich zähle und stocke: {Reihe}. Tipp die nächste Zahl an.'],
    schule: ['Wir zählen rückwärts oder in Schritten: {Reihe}. Welche Zahl kommt jetzt?', 'Ich bleibe beim Zählen hängen: {Reihe}. Tipp die nächste Zahl an.'],
  },
  'E4·Pr': {
    klein: ['Hör zu: {Reihe}. Hat {Wer} gut gezählt?', '{Wer} zählt: {Reihe}. Stimmt das?'],
    mittel: ['Hör gut zu: {Reihe}. Hat {Wer} richtig gezählt?', '{Wer} zählt rückwärts: {Reihe}. Stimmt das?'],
    gross: ['Hör gut zu, wie {Wer} zählt: {Reihe}. Hat {Wer} richtig gezählt?', '{Wer} zählt in Schritten: {Reihe}. Stimmt das?'],
    schule: ['{Wer} zählt rückwärts oder in Schritten: {Reihe}. Hat {Wer} richtig gezählt?', 'Hör genau zu: {Reihe}. Ist {Wer} beim Zählen ein Fehler passiert?'],
  },
  // E5 Verdoppeln und halbieren. Begriffe: wie viele, zusammen (Er), jeder, wie viele (Vo), keine (Pr)
  'E5·Er': {
    klein: ['Beide Seiten {m}. Wie viele zusammen?', 'Hier {m}, dort {m}. Wie viele zusammen?'],
    mittel: ['Auf beiden Seiten sind {m}. Wie viele sind es zusammen?', 'Hier sind {m} und im Spiegel auch. Wie viele zusammen?'],
    gross: ['Auf beiden Seiten liegen {m}. Wie viele sind es zusammen?', 'Hier sind {m}, und der Spiegel zeigt sie noch einmal. Wie viele zusammen?'],
    schule: ['Auf beiden Seiten liegen {m}. Wie viele sind es zusammen?', 'Der Spiegel verdoppelt die {m} Kugeln. Wie viele sind es zusammen?'],
  },
  'E5·Vo': {
    klein: ['{n} in zwei Becher. Wie viele in jeden?', 'Zwei Becher, {n} Kugeln. Wie viele in jeden?'],
    mittel: ['{n} Kugeln kommen gerecht in zwei Becher. Wie viele kommen in jeden?', '{Wer} teilt {n} Kugeln auf zwei Becher auf. Wie viele in jeden?'],
    gross: ['Gleich kommen {n} Kugeln gerecht in zwei Becher. Wie viele kommen in jeden?', '{Wer} verteilt gleich {n} Kugeln auf zwei Becher. Wie viele in jeden?'],
    schule: ['{Wer} verteilt gleich {n} Kugeln gerecht auf zwei Becher. Wie viele kommen in jeden?', 'Bevor verteilt wird: {n} Kugeln, zwei Becher. Wie viele kommen in jeden?'],
  },
  'E5·Pr': {
    klein: ['{Wer} sagt: {m} und {m}, {n}. Stimmt das?', '{Wer} meint: doppelt {n}. Stimmt das?'],
    mittel: ['{Wer} sagt: {m} und {m} sind {n}. Stimmt das?', '{Wer} verdoppelt die {m}: {n}. Stimmt das?'],
    gross: ['{Wer} schaut auf beide Seiten und sagt: {m} und {m} sind {n}. Stimmt das?', '{Wer} ist sich sicher: Das Doppelte von {m} ist {n}. Stimmt das?'],
    schule: ['{Wer} behauptet: Das Doppelte von {m} ist {n}. Stimmt das?', '{Wer} rechnet: {m} und noch einmal {m} sind {n}. Stimmt das?'],
  },
  // E6 Gerade und ungerade. Begriffe: jeder (Er, Pr), keine (Vo)
  'E6·Er': {
    klein: ['Wo hat jeder einen Partner?', 'Wo hat jeder einen Freund?'],
    mittel: ['In welcher Gruppe hat jeder einen Partner?', 'Die Kinder gehen zu zweit. Wo hat jeder einen Partner?'],
    gross: ['Die Kinder stehen zu zweit. In welcher Gruppe hat jeder einen Partner?', 'Schau dir beide Gruppen an. Wo hat jeder einen Partner?'],
    schule: ['Beide Gruppen stellen sich in Paaren auf. Wo hat jeder einen Partner?', 'Vergleich die Gruppen. In welcher hat jeder einen Partner?'],
  },
  'E6·Vo': {
    klein: ['Alle gehen zu zweit. Wo bleibt einer allein?', 'Zu zweit! Wo bleibt einer allein?'],
    mittel: ['Gleich gehen alle zu zweit. Wo bleibt einer allein?', 'Gleich stellen sich alle zu zweit auf. Wo bleibt einer allein?'],
    gross: ['Gleich stellen sich alle in Paaren auf. In welcher Gruppe bleibt einer allein?', 'Die Kinder laufen noch durcheinander. Wo bleibt beim Paarebilden einer allein?'],
    schule: ['Gleich bilden alle Paare. In welcher Gruppe bleibt einer allein?', 'Bevor sich die Kinder zu zweit aufstellen: Wo bleibt einer allein?'],
  },
  'E6·Pr': {
    klein: ['{Wer} sagt: Bei {n} jeder einen. Stimmt das?', '{Wer} meint: Jeder hat einen. Stimmt das?'],
    mittel: ['{Wer} sagt: Bei {n} hat jeder einen Partner. Stimmt das?', '{Wer} schaut die Gruppe an: Jeder hat einen Partner. Stimmt das?'],
    gross: ['{Wer} schaut die Gruppe an und sagt: Jeder hat einen Partner. Stimmt das?', '{Wer} ist sich sicher: Bei {n} hat jeder einen Partner. Stimmt das?'],
    schule: ['{Wer} behauptet: Bei {n} Kindern hat jeder einen Partner. Stimmt das?', '{Wer} sagt über die Gruppe: Jeder findet einen Partner. Stimmt das?'],
  },
  // E7 Symmetrie. Begriffe: keine (Er, Pr), dazu, fehlt (Vo)
  'E7·Er': {
    klein: ['Wo sind beide Flügel gleich?', 'Welcher hat gleiche Flügel?'],
    mittel: ['Bei welchem Schmetterling sind beide Flügel gleich?', 'Schau dir die Schmetterlinge an. Wo sind beide Flügel gleich?'],
    gross: ['Schau dir die Schmetterlinge genau an. Wo sind beide Flügel gleich?', 'Bei einem Schmetterling passen die Flügel genau. Bei welchem?'],
    schule: ['Bei welchem Schmetterling ist die eine Seite das Spiegelbild der anderen?', 'Vergleich die Flügel. Bei welchem Schmetterling sind beide gleich?'],
  },
  'E7·Vo': {
    klein: ['Hier fehlt ein Flügel. Welcher passt dazu?', 'Ein Flügel fehlt. Welcher passt dazu?'],
    mittel: ['Hier fehlt ein Flügel. Welcher passt dazu?', 'Dem Schmetterling fehlt ein Flügel. Welcher passt dazu?'],
    gross: ['Dem Schmetterling fehlt ein Flügel. Welcher von den dreien passt dazu?', 'Hier fehlt ein Flügel. Welcher passt dazu, damit beide gleich sind?'],
    schule: ['Dem Schmetterling fehlt ein Flügel. Welcher passt dazu, als Spiegelbild?', 'Ein Flügel fehlt noch. Welcher passt dazu, sodass beide Seiten gleich sind?'],
  },
  'E7·Pr': {
    klein: ['{Wer} legt einen Flügel an. Gleich?', '{Wer} legt an. Sind beide gleich?'],
    mittel: ['{Wer} legt einen Flügel an. Sind jetzt beide Seiten gleich?', '{Wer} sagt: Jetzt sind beide Flügel gleich. Stimmt das?'],
    gross: ['{Wer} hat einen Flügel angelegt. Sind jetzt beide Seiten gleich?', '{Wer} ist sich sicher: Beide Flügel sind jetzt gleich. Stimmt das?'],
    schule: ['{Wer} behauptet: Der angelegte Flügel ist das Spiegelbild. Stimmt das?', '{Wer} hat einen Flügel angelegt. Sind beide Seiten jetzt gleich?'],
  },
  // E8 Körper. Begriffe: keine
  'E8·Er': {
    klein: ['Welches ist ein Würfel?', 'Wo ist der Würfel?'],
    mittel: ['Welches davon ist ein Würfel?', 'Hier sind drei Dinge. Welches ist ein Würfel?'],
    gross: ['Schau dir die drei Körper an. Welcher davon ist ein Würfel?', 'Hier liegen eine Kugel und andere Dinge. Welches ist ein Würfel?'],
    schule: ['Von den drei Körpern ist einer ein Würfel. Welcher ist es?', 'Schau dir Ecken und Flächen an. Welcher Körper ist ein Würfel?'],
  },
  'E8·Vo': {
    klein: ['Was rollt die Rutsche hinunter?', 'Welches rollt hinunter?'],
    mittel: ['Welches rollt die Rutsche hinunter?', 'Gleich kommen alle auf die Rutsche. Welches rollt hinunter?'],
    gross: ['Gleich legen wir alle oben auf die Rutsche. Welches rollt hinunter?', 'Bevor wir es ausprobieren: Welches rollt die Rutsche hinunter?'],
    schule: ['Überleg, bevor wir es ausprobieren: Welcher Körper rollt hinunter?', 'Gleich kommen alle Körper auf die Rutsche. Welcher rollt hinunter?'],
  },
  'E8·Pr': {
    klein: ['{Wer} sagt: Der Würfel rollt. Stimmt das?', '{Wer} meint: Würfel rollt. Stimmt das?'],
    mittel: ['{Wer} sagt: Der Würfel rollt hinunter. Stimmt das?', '{Wer} legt den Würfel oben hin: Er rollt. Stimmt das?'],
    gross: ['{Wer} legt den Würfel auf die Rutsche und sagt: Er rollt. Stimmt das?', '{Wer} ist sich sicher: Der Würfel rollt hinunter. Stimmt das?'],
    schule: ['{Wer} behauptet: Der Würfel rollt die Rutsche hinunter. Stimmt das?', '{Wer} sagt, bevor wir es ausprobieren: Der Würfel rollt. Stimmt das?'],
  },
  // E9 Wege beschreiben. Begriffe: keine (Ma), rechts (Vo), links (Pr)
  'E9·Ma': {
    klein: ['Eins geradeaus. Wohin krabbelt er?', 'Ein Schritt geradeaus. Wohin?'],
    mittel: ['Eins geradeaus. Wohin krabbelt der Käfer jetzt?', 'Der Käfer geht einen Stein geradeaus. Tipp hin.'],
    gross: ['Der Käfer krabbelt einen Stein geradeaus. Tipp an, wohin.', 'Ich sage den Weg an: eins geradeaus. Wohin krabbelt der Käfer?'],
    schule: ['Ich sage den Weg an, du tippst: eins geradeaus. Wo ist der Käfer?', 'Der Käfer krabbelt einen Stein geradeaus. Auf welchem Stein ist er jetzt?'],
  },
  'E9·Vo': {
    klein: ['Zweimal geradeaus, dann rechts. Wo?', 'Geradeaus, dann rechts. Wo ist er?'],
    mittel: ['Zwei geradeaus, dann eins nach rechts. Wo kommt der Käfer an?', 'Der Käfer geht zwei geradeaus und eins nach rechts. Wo ist er?'],
    gross: ['Der Käfer krabbelt zwei geradeaus und dann eins nach rechts. Wo kommt er an?', 'Zwei Steine geradeaus, dann einer nach rechts. Wo kommt der Käfer an?'],
    schule: ['Bevor er losläuft: zwei geradeaus, dann eins nach rechts. Wo kommt der Käfer an?', 'Der Käfer geht zwei Steine geradeaus und einen nach rechts. Wo endet er?'],
  },
  'E9·Pr': {
    klein: ['{Wer} sagt: geradeaus, dann links. Stimmt das?', '{Wer} meint: dann links. Stimmt das?'],
    mittel: ['{Wer} sagt: Er ist zweimal geradeaus und dann links. Stimmt das?', '{Wer} beschreibt den Weg: geradeaus, dann links. Stimmt das?'],
    gross: ['{Wer} hat den Käfer beobachtet: zweimal geradeaus, dann links. Stimmt das?', '{Wer} ist sich sicher: Der Käfer ist am Ende links gekrabbelt. Stimmt das?'],
    schule: ['{Wer} behauptet: Der Käfer ging zweimal geradeaus und dann links. Stimmt das?', '{Wer} beschreibt den Weg des Käfers: geradeaus, geradeaus, links. Stimmt das?'],
  },
  // E10 Geld. Begriffe: keine
  'E10·Er': {
    klein: ['Wie viel Geld ist das?', 'Wie viel Geld liegt da?'],
    mittel: ['Wie viel Geld ist das?', 'Schau dir die Münzen an. Wie viel Geld ist das?'],
    gross: ['Hier liegen Münzen und ein Schein. Wie viel Geld ist das?', 'Schau dir die Münzen genau an. Wie viel Geld ist das?'],
    schule: ['Schau auf Münzen und Schein. Wie viel Geld ist das?', 'Hier liegen verschiedene Münzen. Wie viel Geld ist das?'],
  },
  'E10·Vo': {
    klein: ['Das Eis kostet {n} Euro. Welche Münzen?', 'Eis für {n} Euro. Welches Geld passt?'],
    mittel: ['Das Eis kostet {n} Euro. Welche Münzen passen genau?', 'Wir kaufen ein Eis für {n} Euro. Welches Geld passt genau?'],
    gross: ['Das Eis kostet {n} Euro. Welches Häufchen Münzen passt genau?', 'Wir kaufen ein Eis für {n} Euro. Mit welchen Münzen geht es genau?'],
    schule: ['Ein Eis kostet {n} Euro. Mit welchem Häufchen bezahlst du genau?', 'Du willst genau {n} Euro für das Eis zahlen. Welche Münzen passen?'],
  },
  'E10·Pr': {
    klein: ['{Wer} sagt: {n} Euro. Stimmt das?', '{Wer} meint: Das sind {n} Euro. Stimmt das?'],
    mittel: ['{Wer} sagt: Das sind {n} Euro. Stimmt das?', '{Wer} zählt das Geld: {n} Euro. Stimmt das?'],
    gross: ['{Wer} schaut auf die Münzen und sagt: {n} Euro. Stimmt das?', '{Wer} ist sich sicher: Hier liegen {n} Euro. Stimmt das?'],
    schule: ['{Wer} behauptet: Die Münzen ergeben {n} Euro. Stimmt das?', '{Wer} zählt die Münzen und sagt: {n} Euro. Stimmt das?'],
  },
  // E11 Uhr. Begriffe: keine
  'E11·Er': {
    klein: ['Wie viel Uhr ist es?', 'Was zeigt die Uhr?'],
    mittel: ['Wie viel Uhr ist es?', 'Schau auf die Uhr. Wie viel Uhr ist es?'],
    gross: ['Schau auf die Wanduhr. Wie viel Uhr ist es gerade?', 'Der große Zeiger steht oben. Wie viel Uhr ist es?'],
    schule: ['Lies die Uhrzeit auf der Wanduhr ab. Wie viel Uhr ist es?', 'Schau, wohin der kleine Zeiger zeigt. Wie viel Uhr ist es?'],
  },
  'E11·Vo': {
    klein: ['Es ist {n} Uhr. Eine Stunde später?', '{n} Uhr, eine Stunde warten. Wann?'],
    mittel: ['Es ist {n} Uhr. Der Kuchen braucht eine Stunde. Wie viel Uhr ist es dann?', 'Jetzt ist es {n} Uhr. In einer Stunde ist es wie viel Uhr?'],
    gross: ['Es ist {n} Uhr, und der Kuchen braucht eine Stunde. Wie viel Uhr ist es dann?', 'Jetzt ist es {n} Uhr. Wie viel Uhr ist es nach einer Stunde?'],
    schule: ['Es ist {n} Uhr. Der Kuchen braucht eine Stunde im Ofen. Wann ist er fertig?', 'Jetzt ist es {n} Uhr. Wie viel Uhr zeigt die Uhr eine Stunde später?'],
  },
  'E11·Pr': {
    klein: ['{Wer} sagt: {n} Uhr. Stimmt das?', '{Wer} meint: Es ist {n} Uhr. Stimmt das?'],
    mittel: ['{Wer} sagt: Es ist {n} Uhr. Stimmt das?', '{Wer} schaut auf die Uhr: {n} Uhr. Stimmt das?'],
    gross: ['{Wer} schaut auf die Wanduhr und sagt: {n} Uhr. Stimmt das?', '{Wer} ist sich sicher: Es ist gerade {n} Uhr. Stimmt das?'],
    schule: ['{Wer} behauptet: Die Uhr zeigt {n} Uhr. Stimmt das?', '{Wer} liest die Uhr ab und sagt: {n} Uhr. Stimmt das?'],
  },
  // E12 Strichliste. Begriffe: wie viele (Er, Vo), keine (Pr)
  'E12·Er': {
    klein: ['Wie viele Striche sind das?', 'Wie viele Striche siehst du?'],
    mittel: ['Wie viele Striche sind das?', 'Schau dir die Strichliste an. Wie viele Striche sind das?'],
    gross: ['Immer fünf Striche sind gebündelt. Wie viele Striche sind das?', 'Schau dir die Strichliste genau an. Wie viele Striche sind das?'],
    schule: ['Die Striche sind in Fünferbündeln. Wie viele Striche sind das?', 'Lies die Strichliste ab. Wie viele Striche sind das?'],
  },
  'E12·Vo': {
    klein: ['Noch {k} Enten. Wie viele Striche?', '{k} Enten kommen. Wie viele Striche?'],
    mittel: ['Gleich kommen noch {k} Enten. Wie viele Striche sind es dann?', 'Es kommen noch {k} Enten. Wie viele Striche sind es dann?'],
    gross: ['Gleich schwimmen noch {k} Enten heran. Wie viele Striche sind es dann?', '{k} Enten kommen noch. Wie viele Striche werden es?'],
    schule: ['Gleich kommen noch {k} Enten. Wie viele Striche stehen dann da?', 'Es kommen noch {k} Enten. Wie viele Striche hat die Liste dann?'],
  },
  'E12·Pr': {
    klein: ['{Wer} sagt: {n} Striche. Stimmt das?', '{Wer} meint: Das sind {n}. Stimmt das?'],
    mittel: ['{Wer} sagt: Das sind {n} Striche. Stimmt das?', '{Wer} zählt die Liste: {n} Striche. Stimmt das?'],
    gross: ['{Wer} schaut auf die Strichliste und sagt: {n} Striche. Stimmt das?', '{Wer} ist sich sicher: Das sind {n} Striche. Stimmt das?'],
    schule: ['{Wer} behauptet: Auf der Liste stehen {n} Striche. Stimmt das?', '{Wer} zählt in Fünfern und sagt: {n} Striche. Stimmt das?'],
  },
  // E13 Sicher, möglich, unmöglich. Begriffe: keine
  'E13·Er': {
    klein: ['Wo kommt sicher eine {Farbe} raus?', 'Welches Glas: sicher {Farbe}?'],
    mittel: ['Aus welchem Glas kommt sicher eine {Farbe} Kugel?', 'Schau in die Gläser. Wo kommt sicher eine {Farbe} heraus?'],
    gross: ['Schau dir die drei Gläser an. Wo kommt sicher eine {Farbe} heraus?', 'Aus welchem Glas kommt ganz sicher eine {Farbe} Kugel?'],
    schule: ['Aus welchem der drei Gläser kommt ganz sicher eine {Farbe} Kugel?', 'Vergleich die Gläser. Bei welchem kommt sicher eine {Farbe} Kugel?'],
  },
  'E13·Vo': {
    klein: ['Kann eine {Farbe} rauskommen?', 'Kommt vielleicht eine {Farbe}?'],
    mittel: ['Kann eine {Farbe} Kugel herauskommen?', '{Wer} zieht gleich eine Kugel. Kann sie {Farbe} sein?'],
    gross: ['{Wer} zieht gleich eine Kugel aus dem Glas. Kann sie {Farbe} sein?', 'Schau ins Glas. Kann gleich eine {Farbe} Kugel herauskommen?'],
    schule: ['Bevor gezogen wird: Kann eine {Farbe} Kugel aus diesem Glas kommen?', '{Wer} greift gleich ins Glas. Ist eine {Farbe} Kugel möglich?'],
  },
  'E13·Pr': {
    klein: ['{Wer} sagt: Sicher {Farbe}. Stimmt das?', '{Wer} meint: Es kommt {Farbe}. Stimmt das?'],
    mittel: ['{Wer} sagt: Gleich kommt sicher eine {Farbe}. Stimmt das?', '{Wer} greift ins Glas: sicher {Farbe}. Stimmt das?'],
    gross: ['{Wer} greift ins Glas und sagt: Sicher eine {Farbe}. Stimmt das?', '{Wer} ist sich sicher: Gleich kommt eine {Farbe}. Stimmt das?'],
    schule: ['{Wer} behauptet: Aus diesem Glas kommt sicher eine {Farbe}. Stimmt das?', '{Wer} schaut ins Glas und sagt: sicher {Farbe}. Stimmt das?'],
  },
  // E14 Gleich große Gruppen zählen. Begriffe: wie viele, zusammen (Er), jeder, wie viele, zusammen (Vo), zusammen (Pr)
  'E14·Er': {
    klein: ['Immer {m} zusammen. Wie viele zusammen?', 'Gruppen mit {m}. Wie viele zusammen?'],
    mittel: ['Immer {m} sind zusammen. Wie viele sind es zusammen?', 'Hier sind Gruppen mit {m}. Wie viele sind es zusammen?'],
    gross: ['Die Enten schwimmen immer zu {m}. Wie viele sind es zusammen?', 'Hier sind gleich große Gruppen mit {m}. Wie viele sind es zusammen?'],
    schule: ['Es sind gleich große Gruppen mit je {m}. Wie viele sind es zusammen?', 'Immer {m} sind zusammen. Zähl in Schritten: Wie viele zusammen?'],
  },
  'E14·Vo': {
    klein: ['{k} Gruppen, in jeder {m}. Wie viele zusammen?', 'Jede Gruppe {m}. Wie viele zusammen?'],
    mittel: ['Gleich kommen {k} Gruppen, in jeder {m}. Wie viele sind es zusammen?', '{k} Gruppen kommen, jede mit {m}. Wie viele sind es zusammen?'],
    gross: ['Gleich kommen {k} Gruppen. In jeder Gruppe sind {m}. Wie viele sind es zusammen?', 'Es kommen {k} Gruppen, jede mit {m}. Wie viele sind es dann zusammen?'],
    schule: ['Gleich kommen {k} Gruppen, in jeder {m}. Wie viele sind es dann zusammen?', 'Bevor sie da sind: {k} Gruppen, jede mit {m}. Wie viele zusammen?'],
  },
  'E14·Pr': {
    klein: ['{Wer} sagt: zusammen {n}. Stimmt das?', '{Wer} meint: {n} zusammen. Stimmt das?'],
    mittel: ['{Wer} sagt: Das sind zusammen {n}. Stimmt das?', '{Wer} zählt die Gruppen: zusammen {n}. Stimmt das?'],
    gross: ['{Wer} schaut auf die Gruppen und sagt: zusammen {n}. Stimmt das?', '{Wer} ist sich sicher: Das sind zusammen {n}. Stimmt das?'],
    schule: ['{Wer} zählt in Schritten und sagt: zusammen {n}. Stimmt das?', '{Wer} behauptet: Die Gruppen sind zusammen {n}. Stimmt das?'],
  },
  // E15 Aufteilen in Gruppen. Begriffe: wie viele, zusammen (Er, Vo), keine (Pr)
  'E15·Er': {
    klein: ['Immer {m} zusammen. Wie viele Gruppen?', 'Gruppen mit {m} zusammen. Wie viele?'],
    mittel: ['Immer {m} sind zusammen. Wie viele Gruppen sind das?', 'Hier stehen immer {m} zusammen. Wie viele Gruppen sind das?'],
    gross: ['Die Enten schwimmen immer zu {m} zusammen. Wie viele Gruppen sind das?', 'Immer {m} stehen zusammen. Wie viele Gruppen siehst du?'],
    schule: ['Immer {m} sind zusammen in einer Gruppe. Wie viele Gruppen sind das?', 'Es stehen immer {m} zusammen. Wie viele Gruppen sind es?'],
  },
  'E15·Vo': {
    klein: ['Hier {n}. Immer {m} zusammen. Wie viele Gruppen?', 'Immer {m} zusammen. Wie viele Gruppen?'],
    mittel: ['Hier sind {n}. Immer {m} sollen zusammen. Wie viele Gruppen werden es?', 'Gleich gehen immer {m} zusammen. Wie viele Gruppen werden es?'],
    gross: ['Hier sind {n}, und gleich gehen immer {m} zusammen. Wie viele Gruppen werden es?', 'Gleich stellen sich immer {m} zusammen. Wie viele Gruppen werden es?'],
    schule: ['Hier sind {n}. Gleich stellen sich immer {m} zusammen. Wie viele Gruppen werden es?', 'Bevor sie sich ordnen: {n}, immer {m} zusammen. Wie viele Gruppen?'],
  },
  'E15·Pr': {
    klein: ['{Wer} sagt: {k} Gruppen. Stimmt das?', '{Wer} meint: Das sind {k} Gruppen. Stimmt das?'],
    mittel: ['{Wer} sagt: Das werden {k} Gruppen. Stimmt das?', '{Wer} schaut auf die {n}: {k} Gruppen. Stimmt das?'],
    gross: ['{Wer} schaut auf die {n} und sagt: Das werden {k} Gruppen. Stimmt das?', '{Wer} ist sich sicher: Es werden {k} Gruppen. Stimmt das?'],
    schule: ['{Wer} behauptet: Aus den {n} werden {k} Gruppen. Stimmt das?', '{Wer} überlegt und sagt: {k} Gruppen. Stimmt das?'],
  },
  // E16 Rest. Begriffe: übrig, wie viele, zusammen (Er, Vo), übrig (Pr)
  'E16·Er': {
    klein: ['Immer {m} zusammen. Wie viele übrig?', 'Gruppen mit {m} zusammen. Wie viele übrig?'],
    mittel: ['Immer {m} sind zusammen. Wie viele bleiben übrig?', 'Hier stehen immer {m} zusammen. Wie viele bleiben übrig?'],
    gross: ['Die Enten schwimmen immer zu {m} zusammen. Wie viele bleiben übrig?', 'Immer {m} stehen zusammen. Wie viele bleiben übrig?'],
    schule: ['Immer {m} sind zusammen in einer Gruppe. Wie viele bleiben übrig?', 'Es stehen immer {m} zusammen, ein paar abseits. Wie viele sind übrig?'],
  },
  'E16·Vo': {
    klein: ['Hier {n}. Immer {m} zusammen. Wie viele übrig?', 'Immer {m} zusammen. Wie viele übrig?'],
    mittel: ['Hier sind {n}. Immer {m} sollen zusammen. Wie viele bleiben übrig?', 'Gleich gehen immer {m} zusammen. Wie viele bleiben übrig?'],
    gross: ['Hier sind {n}, und gleich gehen immer {m} zusammen. Wie viele bleiben übrig?', 'Gleich stellen sich immer {m} zusammen. Wie viele bleiben übrig?'],
    schule: ['Hier sind {n}. Gleich stellen sich immer {m} zusammen. Wie viele bleiben übrig?', 'Bevor sie sich ordnen: {n}, immer {m} zusammen. Wie viele übrig?'],
  },
  'E16·Pr': {
    klein: ['{Wer} sagt: Keine bleibt übrig. Stimmt das?', '{Wer} meint: {k} übrig. Stimmt das?'],
    mittel: ['{Wer} sagt: Da bleibt keine übrig. Stimmt das?', '{Wer} schaut auf die Gruppen: {k} übrig. Stimmt das?'],
    gross: ['{Wer} schaut auf die Gruppen und sagt: {k} bleiben übrig. Stimmt das?', '{Wer} ist sich sicher: Da bleibt keine übrig. Stimmt das?'],
    schule: ['{Wer} behauptet: Beim Aufteilen bleiben {k} übrig. Stimmt das?', '{Wer} überlegt und sagt: Es bleibt keine übrig. Stimmt das?'],
  },
};

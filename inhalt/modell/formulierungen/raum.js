// Formulierungen: Raum und Form (R1 bis R6). Regeln wie in zahl-a.js.
// R1 übt auf, unter, neben; R2 vor, hinter, zwischen. Die Bilder der Antwort tragen die Wörter, die Frage nennt eins.
export default {
  // R1 Lage I. Begriffe: unter (Ma, Pr), keine (Er), neben (An)
  'R1·Ma': {
    klein: ['Setz {F} unter den Tisch.', 'Bring {F} unter den Tisch.'],
    mittel: ['Setz {F} unter den Tisch.', '{F} will sich verstecken. Setz {F} unter den Tisch.'],
    gross: ['{F} möchte sich verstecken. Setz {F} unter den Tisch.', 'Bring {F} an den Tisch, und zwar unter den Tisch.'],
    schule: ['{F} sucht ein Versteck. Setz {F} unter den Tisch.', 'Schau dir den Tisch an und setz {F} genau unter den Tisch.'],
  },
  'R1·Er': {
    klein: ['Wo ist {F}? Zeig das Bild.', 'Wo sitzt {F}? Zeig es.'],
    mittel: ['Wo ist {F}? Zeig das passende Bild.', 'Schau, wo {F} sitzt. Welches Bild passt?'],
    gross: ['Schau genau, wo {F} sitzt. Welches Bild passt?', 'Wo hat sich {F} hingesetzt? Zeig das passende Bild.'],
    schule: ['Schau genau, wo {F} gerade sitzt. Welches Bild passt?', '{F} hat sich einen Platz gesucht. Welches Bild zeigt den Platz?'],
  },
  'R1·Pr': {
    klein: ['{Wer} sagt: unter dem Tisch. Stimmt das?', '{Wer} meint: unter dem Tisch. Stimmt das?'],
    mittel: ['{Wer} sagt: {F} ist unter dem Tisch. Stimmt das?', '{Wer} sucht {F} und sagt: unter dem Tisch. Stimmt das?'],
    gross: ['{Wer} schaut sich um und sagt: {F} ist unter dem Tisch. Stimmt das?', '{Wer} ist sich sicher: {F} sitzt unter dem Tisch. Stimmt das?'],
    schule: ['{Wer} behauptet: {F} sitzt unter dem Tisch. Stimmt das?', '{Wer} hat {F} gesucht und sagt: unter dem Tisch. Stimmt das?'],
  },
  'R1·An': {
    klein: ['Such {F}. {F} ist neben dem Baum.', '{F} ist neben dem Baum. Such!'],
    mittel: ['Such {F}. {F} sitzt neben dem Baum.', '{F} hat sich versteckt, neben dem Baum. Such {F}.'],
    gross: ['{F} hat sich im Wald versteckt, neben dem Baum. Such {F}.', 'Such {F} im Wald. {F} sitzt neben dem Baum.'],
    schule: ['Im Wald hat sich {F} versteckt, und zwar neben dem Baum. Wo ist {F}?', 'Such {F} im Wald. {F} sitzt neben dem Baum.'],
  },
  // R2 Lage II. Begriffe: hinter (Ma), keine (Er), vor (Pr), zwischen (An)
  'R2·Ma': {
    klein: ['Stell {F} hinter den Baum.', 'Bring {F} hinter den Baum.'],
    mittel: ['Stell {F} hinter den Baum.', '{F} spielt Verstecken. Stell {F} hinter den Baum.'],
    gross: ['{F} spielt Verstecken. Stell {F} hinter den Baum.', 'Bring {F} zum Baum, und zwar hinter den Baum.'],
    schule: ['{F} spielt Verstecken und braucht einen Platz hinter dem Baum.', 'Stell {F} so, dass {F} genau hinter dem Baum steht.'],
  },
  'R2·Er': {
    klein: ['Wo steht {F}? Zeig das Bild.', 'Wo versteckt sich {F}?'],
    mittel: ['Wo versteckt sich {F}? Zeig das passende Bild.', 'Schau, wo {F} steht. Welches Bild passt?'],
    gross: ['Schau genau, wo {F} steht. Welches Bild passt?', 'Wo hat sich {F} versteckt? Zeig das passende Bild.'],
    schule: ['Schau genau, wo {F} gerade steht. Welches Bild passt?', '{F} hat sich versteckt. Welches Bild zeigt das Versteck?'],
  },
  'R2·Pr': {
    klein: ['{Wer} sagt: vor dem Haus. Stimmt das?', '{Wer} meint: vor dem Haus. Stimmt das?'],
    mittel: ['{Wer} sagt: {F} steht vor dem Haus. Stimmt das?', '{Wer} sucht {F} und sagt: vor dem Haus. Stimmt das?'],
    gross: ['{Wer} schaut sich um und sagt: {F} steht vor dem Haus. Stimmt das?', '{Wer} ist sich sicher: {F} steht vor dem Haus. Stimmt das?'],
    schule: ['{Wer} behauptet: {F} steht vor dem Haus. Stimmt das?', '{Wer} hat {F} gesucht und sagt: vor dem Haus. Stimmt das?'],
  },
  'R2·An': {
    klein: ['Such {F}. {F} ist zwischen zwei Bäumen.', '{F} ist zwischen zwei Bäumen. Such!'],
    mittel: ['Such {F}. {F} steht zwischen zwei Bäumen.', '{F} hat sich versteckt, zwischen zwei Bäumen. Such {F}.'],
    gross: ['{F} hat sich im Wald versteckt, zwischen zwei Bäumen. Such {F}.', 'Such {F} im Wald. {F} steht zwischen zwei Bäumen.'],
    schule: ['Im Wald hat sich {F} versteckt, und zwar zwischen zwei Bäumen. Wo ist {F}?', 'Such {F} im Wald. {F} steht zwischen zwei Bäumen.'],
  },
  // R3 Links und rechts. Begriffe: neben, rechts (Ma), links, rechts (Er), links (Pr), rechts (An)
  'R3·Ma': {
    klein: ['Löffel rechts neben den Teller.', 'Leg ihn rechts neben den Teller.'],
    mittel: ['Leg den Löffel rechts neben den Teller.', 'Wir decken den Tisch. Der Löffel kommt rechts neben den Teller.'],
    gross: ['Wir decken den Tisch. Leg den Löffel rechts neben den Teller.', 'Beim Tischdecken kommt der Löffel rechts neben den Teller. Leg ihn hin.'],
    schule: ['Wir decken den Tisch richtig. Leg den Löffel rechts neben den Teller.', 'Der Löffel gehört rechts neben den Teller. Leg ihn an seinen Platz.'],
  },
  'R3·Er': {
    klein: ['Tasse links oder rechts vom Teller?', 'Ist die Tasse links oder rechts?'],
    mittel: ['Ist die Tasse links oder rechts vom Teller?', 'Schau auf den Teller. Ist die Tasse links oder rechts?'],
    gross: ['Schau dir den Tisch an. Steht die Tasse links oder rechts vom Teller?', 'Vom Teller aus gesehen: Ist die Tasse links oder rechts?'],
    schule: ['Schau dir den Tisch an. Steht die Tasse links oder rechts vom Teller?', 'Stell dir vor, du sitzt am Teller. Ist die Tasse links oder rechts?'],
  },
  'R3·Pr': {
    klein: ['{Wer} sagt: Der Ball ist links. Stimmt das?', '{Wer} meint: links. Stimmt das?'],
    mittel: ['{Wer} sagt: Der Ball liegt links. Stimmt das?', '{Wer} zeigt auf den Ball: Der ist links. Stimmt das?'],
    gross: ['{Wer} schaut auf den Ball und sagt: Er liegt links. Stimmt das?', '{Wer} ist sich sicher: Der Ball liegt links. Stimmt das?'],
    schule: ['{Wer} behauptet: Von dir aus liegt der Ball links. Stimmt das?', '{Wer} zeigt auf den Ball und sagt: links. Stimmt das?'],
  },
  'R3·An': {
    klein: ['Wir gehen spazieren. Bieg rechts ab.', 'Hier rechts abbiegen!'],
    mittel: ['Wir gehen spazieren. Bieg hier rechts ab.', 'Hier teilt sich der Weg. Geh nach rechts.'],
    gross: ['Wir gehen spazieren, und hier teilt sich der Weg. Bieg rechts ab.', 'Am Abzweig geht es weiter. Bieg hier rechts ab.'],
    schule: ['Beim Spaziergang teilt sich hier der Weg. Bieg rechts ab.', 'Wir gehen in Laufrichtung weiter. Am Abzweig biegen wir rechts ab.'],
  },
  // R4 Formen. Begriffe: Dreieck (Er), Quadrat (Pr), Kreis (An)
  'R4·Er': {
    klein: ['Tipp alle Dreiecke an.', 'Wo sind Dreiecke? Tipp sie an.'],
    mittel: ['Tipp alle Dreiecke an.', 'Hier sind viele Formen. Tipp alle Dreiecke an.'],
    gross: ['Hier sind viele Formen. Tipp alle Dreiecke an, auch die schiefen.', 'Such alle Dreiecke, auch die großen und die gedrehten.'],
    schule: ['Such bei den Formen alle Dreiecke, auch gedrehte und schmale.', 'Tipp alle Formen an, die ein Dreieck sind, egal wie sie liegen.'],
  },
  'R4·Pr': {
    klein: ['{Wer} sagt: Das ist ein Quadrat. Stimmt das?', '{Wer} meint: ein Quadrat. Stimmt das?'],
    mittel: ['{Wer} sagt: Das ist ein Quadrat. Stimmt das?', '{Wer} zeigt auf die Form: ein Quadrat. Stimmt das?'],
    gross: ['{Wer} schaut sich die Form an und sagt: ein Quadrat. Stimmt das?', '{Wer} ist sich sicher: Diese Form ist ein Quadrat. Stimmt das?'],
    schule: ['{Wer} behauptet: Diese Form ist ein Quadrat. Stimmt das?', '{Wer} dreht die Form und sagt: Es bleibt ein Quadrat. Stimmt das?'],
  },
  'R4·An': {
    klein: ['Welches Fenster ist ein Kreis?', 'Wo ist ein Kreis am Haus?'],
    mittel: ['Welches Fenster ist ein Kreis?', 'Schau dir das Haus an. Welches Fenster ist ein Kreis?'],
    gross: ['Schau dir das Haus genau an. Welches Fenster ist ein Kreis?', 'Am Haus sind viele Fenster. Welches davon ist ein Kreis?'],
    schule: ['Das Haus hat Fenster in vielen Formen. Welches ist ein Kreis?', 'Schau dir alle Fenster am Haus an. Welches hat die Form Kreis?'],
  },
  // R5 Legen und zusammensetzen. Begriffe: keine (Ma, An), Quadrat, zusammen (Vo), Dreieck, Quadrat (Pr)
  'R5·Ma': {
    klein: ['Füll das Dach mit den Steinen.', 'Leg die Steine ins Dach.'],
    mittel: ['Füll das Dach mit den Steinen.', 'Hier ist ein Dach. Leg die Steine hinein.'],
    gross: ['Hier ist der Umriss von einem Dach. Füll ihn mit den Steinen.', 'Leg die Steine so, dass sie das Dach ganz füllen.'],
    schule: ['Füll den Umriss des Dachs ganz mit den Steinen, ohne Lücke.', 'Leg die Steine so in das Dach, dass keine Lücke bleibt.'],
  },
  'R5·Vo': {
    klein: ['Welche zwei sind zusammen ein Quadrat?', 'Zusammen ein Quadrat: welche zwei?'],
    mittel: ['Welche zwei Steine ergeben zusammen dieses Quadrat?', 'Schau dir das Quadrat an. Welche zwei passen zusammen hinein?'],
    gross: ['Hier ist ein Quadrat. Welche zwei Steine ergeben es zusammen?', 'Welche zwei Steine passen zusammen genau in dieses Quadrat?'],
    schule: ['Überleg, ohne zu legen: Welche zwei Steine ergeben zusammen das Quadrat?', 'Welches Paar Steine füllt zusammen genau dieses Quadrat?'],
  },
  'R5·Pr': {
    klein: ['{Wer} sagt: Dreiecke, ein Quadrat. Stimmt das?', '{Wer} meint: Dreiecke machen ein Quadrat. Stimmt das?'],
    mittel: ['{Wer} sagt: Mit zwei Dreiecken wird es ein Quadrat. Stimmt das?', '{Wer} zeigt die Dreiecke: Das gibt ein Quadrat. Stimmt das?'],
    gross: ['{Wer} hält zwei Dreiecke hoch und sagt: Das gibt ein Quadrat. Stimmt das?', '{Wer} ist sich sicher: Diese Dreiecke ergeben ein Quadrat. Stimmt das?'],
    schule: ['{Wer} behauptet: Aus diesen zwei Dreiecken wird ein Quadrat. Stimmt das?', '{Wer} legt in Gedanken die Dreiecke an: ein Quadrat. Stimmt das?'],
  },
  'R5·An': {
    klein: ['Bau ein Haus aus den Steinen.', 'Bau das Haus mit den Steinen.'],
    mittel: ['Bau ein Haus aus diesen Steinen.', 'Hier ist der Umriss von einem Haus. Bau es.'],
    gross: ['Hier ist nur der Umriss von einem Haus. Bau es aus den Steinen.', 'Bau aus diesen Steinen ein Haus, das in den Umriss passt.'],
    schule: ['Bau aus den Steinen ein Haus, das genau in den Umriss passt.', 'Vom Haus siehst du nur den Umriss. Bau es mit den Steinen.'],
  },
  // R6 Drehen. Begriffe: keine
  'R6·Ma': {
    klein: ['Dreh das Teil, bis es passt.', 'Dreh das Teil. Passt es?'],
    mittel: ['Dreh das Teil, bis es passt.', 'Das Teil liegt verdreht. Dreh es, bis es passt.'],
    gross: ['Das Puzzleteil liegt falsch herum. Dreh es, bis es passt.', 'Tipp das Teil an, damit es sich dreht, bis es passt.'],
    schule: ['Dreh das Puzzleteil so lange, bis es genau in die Lücke passt.', 'Das Teil liegt verdreht. Dreh es, bis es in die Lücke passt.'],
  },
  'R6·Er': {
    klein: ['Welches Teil passt in die Lücke?', 'Welches passt hier rein?'],
    mittel: ['Welches Teil passt in die Lücke?', 'Schau dir die Lücke an. Welches Teil passt?'],
    gross: ['Die Teile liegen gedreht. Welches passt in die Lücke?', 'Schau dir die Lücke genau an. Welches Teil passt hinein?'],
    schule: ['Die Teile sind verschieden gedreht. Welches passt in die Lücke?', 'Dreh die Teile in Gedanken. Welches passt in die Lücke?'],
  },
  'R6·Vo': {
    klein: ['{Wer} dreht das Bild. Wie sieht es aus?', 'Das Bild wird gedreht. Welches?'],
    mittel: ['{Wer} dreht das Bild einmal. Wie sieht es dann aus?', 'Gleich dreht sich das Bild einmal. Wie sieht es dann aus?'],
    gross: ['{Wer} dreht das Bild gleich einmal herum. Wie sieht es dann aus?', 'Stell dir vor, das Bild dreht sich einmal. Wie sieht es dann aus?'],
    schule: ['{Wer} dreht das Bild gleich um eine Vierteldrehung. Wie sieht es dann aus?', 'Dreh das Bild in Gedanken einmal herum. Welches Bild ist es dann?'],
  },
  'R6·Pr': {
    klein: ['{Wer} sagt: Die zwei sind gleich. Stimmt das?', '{Wer} meint: Nur gedreht. Stimmt das?'],
    mittel: ['{Wer} sagt: Das sind zwei gleiche Teile, nur gedreht. Stimmt das?', '{Wer} vergleicht die Teile: nur gedreht. Stimmt das?'],
    gross: ['{Wer} schaut beide Teile an und sagt: nur gedreht. Stimmt das?', '{Wer} ist sich sicher: Die Teile sind gleich, nur gedreht. Stimmt das?'],
    schule: ['{Wer} behauptet: Das ist dasselbe Teil, nur gedreht. Stimmt das?', '{Wer} vergleicht beide Teile und sagt: nur gedreht. Stimmt das?'],
  },
};

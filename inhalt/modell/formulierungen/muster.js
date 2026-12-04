// Formulierungen: Muster und Ordnen (M1 bis M7). Regeln wie in zahl-a.js.
// {Reihe} eine Kette oder Reihe, {Farbe} eine Farbe.

// M3 (Muster aus zwei) und M5 (Muster aus drei) fragen gleich; schwerer ist nur die Kette.
const weiter = {
  Ma: {
    klein: ['Mach die Kette weiter.', 'Mach {Reihe} weiter.'],
    mittel: ['Mach die Kette weiter, so wie sie anfängt.', 'Schau dir die Kette an und mach sie weiter.'],
    gross: ['Schau, wie die Kette geht, und mach sie weiter.', 'Die Kette hat ein Muster. Mach sie genauso weiter.'],
    schule: ['Finde heraus, wie die Kette geht, und mach sie weiter.', 'Die Kette folgt einem Muster. Setz sie richtig fort.'],
  },
  Er: {
    klein: ['Was kommt als Nächstes?', 'Welche Perle kommt als Nächstes?'],
    mittel: ['Schau dir die Kette an. Was kommt als Nächstes?', 'Welche Perle kommt als Nächstes an die Kette?'],
    gross: ['Schau genau, wie die Kette geht. Was kommt als Nächstes?', 'Die Kette hat ein Muster. Welche Perle kommt als Nächstes?'],
    schule: ['Finde das Muster der Kette. Welche Perle kommt als Nächstes?', 'Die Kette folgt einem Muster. Was kommt als Nächstes?'],
  },
  Vo: {
    klein: ['Die Kette wird lang. Was kommt hier?', '{Wer} macht weiter. Was kommt hier?'],
    mittel: ['{Wer} macht die Kette ganz lang. Was kommt an diese Stelle?', 'Die Kette wird lang. Welche Perle kommt an diese Stelle?'],
    gross: ['{Wer} macht die Kette ganz lang. Welche Perle kommt an diese Stelle?', 'Die Kette geht weit weiter. Was kommt an diese Stelle?'],
    schule: ['Denk dir die Kette ein Stück weiter. Was kommt an diese Stelle?', '{Wer} verlängert die Kette um drei Perlen. Was kommt an diese Stelle?'],
  },
  Pr: {
    klein: ['{Wer} sagt: Jetzt kommt {Farbe}. Stimmt das?', '{Wer} meint: {Farbe} kommt. Stimmt das?'],
    mittel: ['{Wer} sagt: Jetzt kommt {Farbe}. Stimmt das?', '{Wer} zeigt auf {Farbe}: Die kommt jetzt. Stimmt das?'],
    gross: ['{Wer} schaut auf die Kette und sagt: Jetzt kommt {Farbe}. Stimmt das?', '{Wer} ist sich sicher: Jetzt kommt {Farbe}. Stimmt das?'],
    schule: ['{Wer} behauptet: Die Kette geht mit {Farbe} weiter. Stimmt das?', '{Wer} hat das Muster angeschaut und sagt: Jetzt {Farbe}. Stimmt das?'],
  },
};

export default {
  // M1 Sortieren. Begriffe: keine (Ma, Pr), nicht und dazu (Er), zusammen (An)
  'M1·Ma': {
    klein: ['Die {Farbe} hierhin, die anderen dorthin.', 'Sortier die {D} nach Farbe.'],
    mittel: ['Leg die {Farbe} {D} hierhin, die anderen dorthin.', 'Sortier die {D}: Eine Farbe in einen Korb.'],
    gross: ['Sortier die {D}: Die {Farbe} hierhin, die anderen dorthin.', 'Räum die {D} so ein, dass in einem Korb eine Farbe ist.'],
    schule: ['Sortier die {D} so, dass die {Farbe} in einem Korb liegen.', 'Ordne die {D} nach Farben, eine Farbe in einen eigenen Korb.'],
  },
  'M1·Er': {
    klein: ['Was gehört nicht dazu?', 'Welches gehört nicht dazu?'],
    mittel: ['Welches gehört nicht dazu?', 'Schau dir alle an. Was gehört nicht dazu?'],
    gross: ['Schau dir alle {D} an. Welches gehört nicht dazu?', 'Hier ist eins anders. Welches gehört nicht dazu?'],
    schule: ['Fast alle {D} sind ähnlich, bis auf eins. Welches gehört nicht dazu?', 'Überleg, was gleich ist. Welches gehört nicht dazu?'],
  },
  'M1·Pr': {
    klein: ['{Wer} hat sortiert. Ist alles gut?', '{Wer} ist fertig. Passt alles?'],
    mittel: ['{Wer} hat sortiert. Ist alles am richtigen Platz?', '{Wer} hat aufgeräumt. Passt alles in den Körben?'],
    gross: ['{Wer} hat die {D} sortiert. Ist alles am richtigen Platz?', '{Wer} sagt: Ich bin fertig mit Sortieren. Passt alles?'],
    schule: ['{Wer} hat die {D} nach Farben sortiert. Liegt alles am richtigen Platz?', '{Wer} behauptet: Alles ist richtig sortiert. Stimmt das?'],
  },
  'M1·An': {
    klein: ['Räum auf. Was gehört zusammen?', 'Was gehört zusammen? Räum auf.'],
    mittel: ['Räum die Sachen auf: Was gehört zusammen?', 'Hier liegt alles durcheinander. Was gehört zusammen?'],
    gross: ['Im Zimmer liegt alles herum. Räum auf: Was gehört zusammen?', 'Räum die Spielsachen auf. Was gehört zusammen in eine Kiste?'],
    schule: ['Im Kinderzimmer ist Chaos. Überleg dir, was zusammen in eine Kiste gehört.', 'Räum die Spielsachen auf. Was gehört zusammen, und warum?'],
  },
  // M2 Nachlegen. Begriffe: keine
  'M2·Ma': {
    klein: ['Mach deine Kette wie meine.', 'Leg es genauso wie ich.'],
    mittel: ['Mach deine Kette genauso wie meine.', 'Schau dir meine Kette an. Mach deine genauso.'],
    gross: ['Schau dir meine Kette genau an. Mach deine genauso.', 'Leg deine Perlen so, dass deine Kette aussieht wie meine.'],
    schule: ['Schau dir meine Kette genau an und leg deine ganz genauso.', 'Deine Kette soll am Ende genau aussehen wie meine.'],
  },
  'M2·Pr': {
    klein: ['{Wer} hat nachgemacht. Ist es gleich?', '{Wer} hat nachgelegt. Ist es gleich?'],
    mittel: ['{Wer} hat nachgemacht. Ist es genauso?', '{Wer} hat die Kette nachgelegt. Ist sie genauso?'],
    gross: ['{Wer} hat meine Kette nachgemacht. Ist sie genauso?', '{Wer} sagt: Meine Kette ist genauso. Stimmt das?'],
    schule: ['{Wer} hat die Kette nachgelegt. Ist sie genauso wie das Vorbild?', '{Wer} behauptet: Meine Kette ist genauso wie deine. Stimmt das?'],
  },
  'M3·Ma': weiter.Ma, 'M3·Er': weiter.Er, 'M3·Vo': weiter.Vo, 'M3·Pr': weiter.Pr,
  // M4 Fehler im Muster. Begriffe: fehlt (Ma), keine sonst
  'M4·Ma': {
    klein: ['Hier fehlt eine Perle. Leg sie rein.', 'Eine Perle fehlt. Leg sie hin.'],
    mittel: ['Hier fehlt eine Perle. Leg sie hinein.', 'In der Kette fehlt eine Perle. Leg sie hin.'],
    gross: ['In der Kette fehlt eine Perle. Leg die passende hinein.', 'Schau dir das Muster an. Hier fehlt eine Perle.'],
    schule: ['In der Kette fehlt eine Perle. Leg die passende in die Lücke.', 'Das Muster hat eine Lücke, eine Perle fehlt. Leg sie hinein.'],
  },
  'M4·Er': {
    klein: ['Wo hat sich {Wer} vertan?', 'Wo ist ein Fehler?'],
    mittel: ['Wo hat sich {Wer} vertan?', 'In der Kette ist ein Fehler. Wo ist er?'],
    gross: ['{Wer} hat die Kette gemacht. Wo hat sich {Wer} vertan?', 'Schau dir das Muster an. Wo ist der Fehler?'],
    schule: ['Die Kette folgt einem Muster. An welcher Stelle ist der Fehler?', 'Schau genau auf das Muster. Wo hat sich {Wer} vertan?'],
  },
  'M4·Pr': {
    klein: ['{Wer} sagt: Meine Kette passt. Stimmt das?', '{Wer} meint: Die Kette passt. Stimmt das?'],
    mittel: ['{Wer} sagt: Meine Kette ist richtig. Stimmt das?', '{Wer} ist fertig: Alles passt. Stimmt das?'],
    gross: ['{Wer} zeigt die Kette und sagt: Sie ist richtig. Stimmt das?', '{Wer} ist sich sicher: In meiner Kette ist kein Fehler. Stimmt das?'],
    schule: ['{Wer} behauptet: Meine Kette folgt genau dem Muster. Stimmt das?', '{Wer} sagt: In dieser Kette ist kein Fehler. Stimmt das?'],
  },
  'M4·An': {
    klein: ['Hör zu: klatsch, stampf. Wo war der Fehler?', 'Hör gut zu. Wo war der Fehler?'],
    mittel: ['Hör gut zu: klatsch, stampf, klatsch, stampf, stampf. Wo war der Fehler?', 'Hör gut zu, ich klatsche ein Muster. Wo war der Fehler?'],
    gross: ['Hör gut zu: klatsch, stampf, klatsch, stampf, stampf. Wo war der Fehler?', 'Ich klatsche und stampfe ein Muster. Wo war der Fehler?'],
    schule: ['Hör genau zu: klatsch, stampf, klatsch, stampf, stampf. Wo war der Fehler?', 'Ich klatsche und stampfe ein Muster. An welcher Stelle war der Fehler?'],
  },
  'M5·Ma': weiter.Ma, 'M5·Er': weiter.Er, 'M5·Vo': weiter.Vo, 'M5·Pr': weiter.Pr,
  // M6 Muster übertragen. Begriffe: keine
  'M6·Ma': {
    klein: ['Mach das Muster mit Blättern.', 'Leg das Muster mit Blättern.'],
    mittel: ['Mach das gleiche Muster mit den Blättern.', 'Leg das Muster der Kette mit Blättern nach.'],
    gross: ['Hier ist eine Kette. Mach das gleiche Muster mit den Blättern.', 'Leg mit den Blättern ein Muster, das geht wie die Kette.'],
    schule: ['Übertrag das Muster der Kette auf die Blätter.', 'Leg mit den Blättern das gleiche Muster, nur mit anderen Dingen.'],
  },
  'M6·Pr': {
    klein: ['{Wer} sagt: Das gleiche Muster. Stimmt das?', '{Wer} meint: Gleiches Muster. Stimmt das?'],
    mittel: ['{Wer} sagt: Das ist das gleiche Muster. Stimmt das?', '{Wer} vergleicht: gleiches Muster. Stimmt das?'],
    gross: ['{Wer} vergleicht beide und sagt: Das gleiche Muster. Stimmt das?', '{Wer} ist sich sicher: Beide haben das gleiche Muster. Stimmt das?'],
    schule: ['{Wer} behauptet: Die Kette und die Blätter haben das gleiche Muster. Stimmt das?', '{Wer} vergleicht beide Reihen: das gleiche Muster. Stimmt das?'],
  },
  'M6·An': {
    klein: ['Welche Kette hat das Muster?', 'Wo ist das gleiche Muster?'],
    mittel: ['Welche Kette hat das gleiche Muster?', 'Hör zu: klatsch, stampf. Welche Kette passt?'],
    gross: ['Hör gut zu: klatsch, stampf, klatsch, stampf. Welche Kette passt?', 'Welche Kette hat das gleiche Muster wie das Klatschen?'],
    schule: ['Ich klatsche ein Muster. Welche Kette hat das gleiche Muster?', 'Hör genau zu: klatsch, stampf, klatsch, stampf. Welche Kette passt?'],
  },
  // M7 Wiederkehrende Einheit. Begriffe: keine
  'M7·Ma': {
    klein: ['Tipp das Stück, das wiederkommt.', 'Was kommt immer wieder? Tipp es an.'],
    mittel: ['Tipp das Stück an, das immer wieder kommt.', 'Ein Stück kommt immer wieder. Tipp es an.'],
    gross: ['Schau dir die Kette an. Tipp das Stück an, das immer wiederkommt.', 'Die Kette ist aus einem Stück gebaut. Tipp es an.'],
    schule: ['Die Kette besteht aus einem Stück, das sich wiederholt. Tipp es an.', 'Finde das Stück, das immer wieder kommt, und tipp es an.'],
  },
  'M7·Er': {
    klein: ['Welches Stück kommt immer wieder?', 'Was kommt immer wieder?'],
    mittel: ['Welches Stück kommt immer wieder?', 'Schau dir die Kette an. Was kommt immer wieder?'],
    gross: ['Schau dir die ganze Kette an. Welches Stück kommt immer wieder?', 'Die Kette wiederholt sich. Welches Stück kommt immer wieder?'],
    schule: ['Die Kette wiederholt sich. Aus welchem Stück ist sie gebaut?', 'Schau dir die ganze Kette an. Welches Stück wiederholt sich?'],
  },
  'M7·Pr': {
    klein: ['{Wer} sagt: Das kommt wieder. Stimmt das?', '{Wer} meint: Das kommt wieder. Stimmt das?'],
    mittel: ['{Wer} sagt: Dieses Stück kommt immer wieder. Stimmt das?', '{Wer} zeigt auf ein Stück: Das kommt wieder. Stimmt das?'],
    gross: ['{Wer} zeigt auf ein Stück und sagt: Das kommt immer wieder. Stimmt das?', '{Wer} ist sich sicher: Dieses Stück wiederholt sich. Stimmt das?'],
    schule: ['{Wer} behauptet: Die Kette ist aus diesem Stück gebaut. Stimmt das?', '{Wer} zeigt auf ein Stück und sagt: Es wiederholt sich. Stimmt das?'],
  },
  'M7·An': {
    klein: ['{Wer} baut mit diesem Stück. Welche Kette?', 'Welche Kette ist aus diesem Stück?'],
    mittel: ['{Wer} baut ein Muster aus diesem Stück. Welche Kette ist es?', 'Welche Kette ist aus diesem Stück gebaut?'],
    gross: ['{Wer} baut ein Muster aus diesem Stück. Welche Kette ist das?', 'Hier ist ein Stück. Welche Kette ist daraus gebaut?'],
    schule: ['{Wer} wiederholt dieses Stück immer wieder. Welche Kette entsteht?', 'Aus diesem Stück wird eine Kette gebaut. Welche ist es?'],
  },
};

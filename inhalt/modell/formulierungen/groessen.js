// Formulierungen: Größen und Messen (G1 bis G5). Regeln wie in zahl-a.js.
export default {
  // G1 Länge vergleichen. Begriffe: länger (Ma, Er, Pr), keine (Vo, An)
  'G1·Ma': {
    klein: ['Leg die Stöcke: Welcher ist länger?', 'Zeig, welcher Stock länger ist.'],
    mittel: ['Leg die Stöcke so, dass man sieht, welcher länger ist.', 'Schieb die Stöcke an ein Ende. Zeig, welcher länger ist.'],
    gross: ['Leg die Stöcke so nebeneinander, dass man sieht, welcher länger ist.', 'Schieb die Stöcke an einem Ende gleich. Welcher ist länger?'],
    schule: ['Leg die Stöcke an einer Seite bündig, damit man sieht, welcher länger ist.', 'Schieb die Stöcke so hin, dass man ablesen kann, welcher länger ist.'],
  },
  'G1·Er': {
    klein: ['Welcher Stock ist länger?', 'Welcher ist länger?'],
    mittel: ['Welcher Stock ist länger?', 'Schau dir beide Stöcke an. Welcher ist länger?'],
    gross: ['Die Stöcke liegen nebeneinander. Welcher ist länger?', 'Schau dir beide Stöcke genau an. Welcher ist länger?'],
    schule: ['Vergleich die beiden Stöcke. Welcher ist länger?', 'Die Stöcke liegen an einer Seite gleich. Welcher ist länger?'],
  },
  'G1·Vo': {
    klein: ['Welcher Stock reicht über den Bach?', 'Welcher reicht bis drüben?'],
    mittel: ['Welcher Stock reicht über den Bach?', 'Wir wollen über den Bach. Welcher Stock reicht?'],
    gross: ['Wir wollen eine Brücke bauen. Welcher Stock reicht über den Bach?', 'Bevor wir es ausprobieren: Welcher Stock reicht bis ans andere Ufer?'],
    schule: ['Schätz, bevor wir es ausprobieren: Welcher Stock reicht über den Bach?', 'Für die Brücke brauchen wir einen Stock. Welcher reicht bis ans Ufer?'],
  },
  'G1·Pr': {
    klein: ['{Wer} sagt: Der {Farbe} ist länger. Stimmt das?', '{Wer} meint: {Farbe} ist länger. Stimmt das?'],
    mittel: ['{Wer} sagt: Der {Farbe} ist länger. Stimmt das?', '{Wer} zeigt auf den {Farbe}: Der ist länger. Stimmt das?'],
    gross: ['{Wer} schaut auf die Stöcke und sagt: Der {Farbe} ist länger. Stimmt das?', '{Wer} ist sich sicher: Der {Farbe} ist länger. Stimmt das?'],
    schule: ['{Wer} behauptet: Der {Farbe} Stock ist länger. Stimmt das?', '{Wer} vergleicht die Stöcke und sagt: Der {Farbe} ist länger. Stimmt das?'],
  },
  'G1·An': {
    klein: ['Wer ist größer, Igel oder Hase?', 'Wer ist größer?'],
    mittel: ['Wer ist größer, der Igel oder der Hase?', 'Igel und Hase stehen da. Wer ist größer?'],
    gross: ['Der Igel und der Hase stehen nebeneinander. Wer ist größer?', 'Schau dir die Tiere an. Wer ist größer, der Igel oder der Hase?'],
    schule: ['Der Igel und der Hase messen sich. Wer von beiden ist größer?', 'Vergleich die beiden Tiere. Wer ist größer, der Igel oder der Hase?'],
  },
  // G2 Der Länge nach ordnen. Begriffe: keine
  'G2·Ma': {
    klein: ['Leg sie: erst kurz, dann lang.', 'Erst der kurze, dann die langen.'],
    mittel: ['Leg die Stöcke vom kürzesten zum längsten.', 'Ordne die Stöcke: der kürzeste zuerst, der längste am Ende.'],
    gross: ['Ordne die Stöcke der Länge nach, vom kürzesten zum längsten.', 'Leg die Stöcke in eine Reihe, vom kürzesten bis zum längsten.'],
    schule: ['Ordne alle Stöcke der Länge nach, angefangen beim kürzesten.', 'Bring die Stöcke in eine Reihe, vom kürzesten bis zum längsten.'],
  },
  'G2·Er': {
    klein: ['Welcher ist der längste?', 'Welcher Stock ist am längsten?'],
    mittel: ['Welcher Stock ist der längste?', 'Schau dir alle Stöcke an. Welcher ist am längsten?'],
    gross: ['Die Stöcke liegen durcheinander. Welcher ist der längste?', 'Schau dir alle Stöcke an. Welcher ist am längsten?'],
    schule: ['Vergleich alle Stöcke miteinander. Welcher ist der längste?', 'Die Stöcke liegen ungeordnet. Welcher ist am längsten?'],
  },
  'G2·Pr': {
    klein: ['{Wer} hat geordnet. Passt das?', '{Wer} ist fertig. Passt die Reihe?'],
    mittel: ['{Wer} hat die Stöcke geordnet. Passt die Reihe?', '{Wer} sagt: Meine Reihe ist geordnet. Stimmt das?'],
    gross: ['{Wer} hat die Stöcke der Länge nach geordnet. Passt die Reihe?', '{Wer} ist sich sicher: Die Reihe ist geordnet. Stimmt das?'],
    schule: ['{Wer} behauptet: Die Stöcke liegen vom kürzesten zum längsten. Stimmt das?', '{Wer} hat die Stöcke geordnet. Ist die Reihe ohne Fehler?'],
  },
  'G2·An': {
    klein: ['Stell die Tiere nach Größe auf.', 'Erst das kleine, dann die großen.'],
    mittel: ['Stell die Kuscheltiere der Größe nach auf.', 'Die Kuscheltiere wollen ein Foto. Stell sie der Größe nach auf.'],
    gross: ['Für das Foto stellen sich die Kuscheltiere der Größe nach auf.', 'Stell die Kuscheltiere in eine Reihe, vom kleinsten zum größten.'],
    schule: ['Für ein Gruppenfoto sollen die Kuscheltiere der Größe nach stehen.', 'Stell die Kuscheltiere in eine Reihe, angefangen beim kleinsten.'],
  },
  // G3 Gewicht. Begriffe: schwerer (Er, Pr, An), keine (Vo)
  'G3·Er': {
    klein: ['Wer ist schwerer?', 'Wer von beiden ist schwerer?'],
    mittel: ['Schau auf die Wippe. Wer ist schwerer?', 'Die Wippe ist schief. Wer ist schwerer?'],
    gross: ['Die Wippe neigt sich zu einer Seite. Wer ist schwerer?', 'Schau genau, wie die Wippe steht. Wer ist schwerer?'],
    schule: ['Die Wippe neigt sich zu einer Seite. Wer von beiden ist schwerer?', 'Schau, wie die Waage steht. Was ist schwerer?'],
  },
  'G3·Vo': {
    klein: ['Igel und Maus auf der Wippe. Welche Seite?', 'Welche Seite geht runter?'],
    mittel: ['Gleich setzen sich Igel und Maus auf die Wippe. Welche Seite geht runter?', 'Igel und Maus wollen wippen. Welche Seite geht runter?'],
    gross: ['Gleich setzen sich der Igel und die Maus auf die Wippe. Welche Seite geht runter?', 'Bevor sie sich setzen: Welche Seite der Wippe geht runter?'],
    schule: ['Gleich setzen sich der Igel und die Maus auf die Wippe. Welche Seite sinkt?', 'Bevor sich die beiden setzen: Welche Seite der Wippe geht runter?'],
  },
  'G3·Pr': {
    klein: ['{Wer} sagt: Der Ball ist schwerer. Stimmt das?', '{Wer} meint: Ball schwerer. Stimmt das?'],
    mittel: ['{Wer} sagt: Der Ball ist schwerer als der Stein. Stimmt das?', '{Wer} hebt beide hoch: Der Ball ist schwerer. Stimmt das?'],
    gross: ['{Wer} hebt beide hoch und sagt: Der Ball ist schwerer. Stimmt das?', '{Wer} ist sich sicher: Der Ball ist schwerer als der Stein. Stimmt das?'],
    schule: ['{Wer} behauptet: Der Ball ist schwerer als der Stein. Stimmt das?', '{Wer} vergleicht Ball und Stein: Der Ball ist schwerer. Stimmt das?'],
  },
  'G3·An': {
    klein: ['Was ist schwerer, Feder oder Buch?', 'Feder oder Buch: Was ist schwerer?'],
    mittel: ['Was ist schwerer zu tragen, die Feder oder das Buch?', 'Du trägst eine Feder und ein Buch. Was ist schwerer?'],
    gross: ['Du musst eine Feder und ein Buch tragen. Was ist schwerer?', 'Was ist schwerer zu tragen, die Feder oder das dicke Buch?'],
    schule: ['Stell dir vor, du trägst eine Feder und ein Buch. Was ist schwerer?', 'Ohne Waage: Was ist schwerer zu tragen, die Feder oder das Buch?'],
  },
  // G4 Menge in Gefäßen. Begriffe: mehr (Er, Pr), keine (Vo, An)
  'G4·Er': {
    klein: ['In welchem Becher ist mehr Saft?', 'Wo ist mehr Saft drin?'],
    mittel: ['In welchem Becher ist mehr Saft?', 'Schau dir die Becher an. Wo ist mehr Saft?'],
    gross: ['Schau dir beide Becher genau an. In welchem ist mehr Saft?', 'Die Becher sind verschieden voll. Wo ist mehr Saft?'],
    schule: ['Vergleich die beiden Becher. In welchem ist mehr Saft?', 'Die Becher sind unterschiedlich gefüllt. Wo ist mehr Saft?'],
  },
  'G4·Vo': {
    klein: ['{Wer} schüttet um. Wie hoch steht es?', 'Saft in den breiten Becher. Wie hoch?'],
    mittel: ['{Wer} schüttet den Saft in den breiten Becher. Wie hoch wird er stehen?', 'Gleich kommt der Saft in den breiten Becher. Wie hoch steht er dann?'],
    gross: ['{Wer} schüttet den Saft gleich in den breiten Becher. Wie hoch wird er stehen?', 'Der Saft kommt gleich in den breiten Becher. Wie hoch steht er dann?'],
    schule: ['{Wer} gießt den Saft gleich in den breiten Becher um. Wie hoch wird er stehen?', 'Bevor umgeschüttet wird: Wie hoch steht der Saft im breiten Becher?'],
  },
  'G4·Pr': {
    klein: ['{Wer} sagt: Im hohen ist mehr. Stimmt das?', '{Wer} meint: Hohes Glas, mehr Saft. Stimmt das?'],
    mittel: ['{Wer} sagt: Im hohen Glas ist mehr, es steht höher. Stimmt das?', '{Wer} zeigt auf das hohe Glas: Da ist mehr drin. Stimmt das?'],
    gross: ['{Wer} zeigt auf das hohe Glas und sagt: Da ist mehr drin. Stimmt das?', '{Wer} ist sich sicher: Im hohen Glas ist mehr. Stimmt das?'],
    schule: ['{Wer} behauptet: Im hohen Glas ist mehr, weil es höher steht. Stimmt das?', '{Wer} vergleicht die Gläser: Im hohen ist mehr. Stimmt das?'],
  },
  'G4·An': {
    klein: ['Welcher Eimer füllt den Sandkasten schneller?', 'Welcher Eimer ist schneller?'],
    mittel: ['Mit welchem Eimer füllen wir den Sandkasten schneller?', 'Wir füllen den Sandkasten. Welcher Eimer geht schneller?'],
    gross: ['Wir wollen den Sandkasten füllen. Mit welchem Eimer geht es schneller?', 'Welcher Eimer füllt den Sandkasten schneller, der hohe oder der breite?'],
    schule: ['Der Sandkasten soll voll werden. Mit welchem Eimer geht es schneller?', 'Überleg, wie viel in die Eimer passt. Welcher füllt schneller?'],
  },
  // G5 Messen mit Einheiten. Begriffe: keine (Ma, Pr), wie viele (Er, An), mehr, weniger, gleich viele, länger (Vo)
  'G5·Ma': {
    klein: ['Leg Klötze an die Bank.', 'Leg Klötze von Ende zu Ende.'],
    mittel: ['Leg Klötze an die Bank, von Ende zu Ende.', 'Miss die Bank mit Klötzen. Leg sie ohne Lücke an.'],
    gross: ['Miss die Bank: Leg Klötze von einem Ende bis zum anderen.', 'Leg Klötze ohne Lücke an, bis die Bank zu Ende ist.'],
    schule: ['Miss die Bank mit Klötzen, ohne Lücke, von einem Ende bis zum anderen.', 'Leg die Klötze lückenlos an die Bank, bis sie von Ende zu Ende reichen.'],
  },
  'G5·Er': {
    klein: ['Die Bank. Wie viele Klötze lang?', 'Wie viele Klötze lang ist das?'],
    mittel: ['Wie viele Klötze lang ist die Bank?', 'Die Klötze liegen schon an. Wie viele Klötze lang ist die Bank?'],
    gross: ['An der Bank liegen Klötze. Wie viele Klötze lang ist sie?', 'Schau dir die Klötze an der Bank an. Wie viele sind es?'],
    schule: ['Die Bank ist mit Klötzen gemessen. Wie viele Klötze lang ist sie?', 'Zähl die Klötze an der Bank. Wie viele Klötze lang ist sie?'],
  },
  'G5·Vo': {
    klein: ['Der Tisch ist länger. Mehr, weniger, gleich viele Klötze?', 'Der Tisch ist länger. Mehr, weniger, gleich viele?'],
    mittel: ['Der Tisch ist länger als die Bank. Braucht er mehr, weniger oder gleich viele?', 'Die Bank ist {n} Klötze lang. Der Tisch ist länger. Mehr, weniger oder gleich viele?'],
    gross: ['Die Bank ist {n} Klötze lang, der Tisch ist länger. Mehr, weniger oder gleich viele?', 'Der Tisch ist länger als die Bank. Braucht er mehr, weniger oder gleich viele Klötze?'],
    schule: ['Die Bank ist {n} Klötze lang. Der Tisch ist länger. Braucht er mehr, weniger oder gleich viele?', 'Der Tisch ist länger als die Bank mit {n} Klötzen. Mehr, weniger oder gleich viele Klötze?'],
  },
  'G5·Pr': {
    klein: ['{Wer} hat gemessen: {n} Klötze. Stimmt das?', '{Wer} meint: {n} Klötze lang. Stimmt das?'],
    mittel: ['{Wer} hat gemessen: {n} Klötze. Stimmt das?', '{Wer} hat Klötze gelegt und sagt: {n} lang. Stimmt das?'],
    gross: ['{Wer} hat die Bank gemessen und sagt: {n} Klötze. Stimmt das?', '{Wer} ist sich sicher: Die Bank ist {n} Klötze lang. Stimmt das?'],
    schule: ['{Wer} behauptet: Die Bank ist {n} Klötze lang. Stimmt das?', '{Wer} hat mit Klötzen gemessen und sagt: {n}. Stimmt das?'],
  },
  'G5·An': {
    klein: ['Der Weg. Wie viele Schritte lang?', 'Wie viele Schritte lang ist das?'],
    mittel: ['Wie viele Schritte ist der Weg lang?', 'Hier sind Fußspuren. Wie viele Schritte ist der Weg lang?'],
    gross: ['Auf dem Weg sind Fußspuren. Wie viele Schritte ist er lang?', 'Zähl die Fußspuren. Wie viele Schritte ist der Weg lang?'],
    schule: ['Der Weg ist mit Fußspuren gemessen. Wie viele Schritte ist er lang?', 'Zähl die Fußspuren auf dem Weg. Wie viele Schritte ist er lang?'],
  },
};

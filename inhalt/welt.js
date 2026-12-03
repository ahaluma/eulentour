// Die neue Spielwelt als Daten. Vorgabe: docs/welt.md, Format: docs/umsetzung.md Abschnitt 5.1.
// Die IDs von Plätzen, Vorhaben und Schritten ändern sich nie, weil der Lernstand an ihnen hängt.
//
// Ein Vorhaben:
//   id, name, platz (oder ueberall: true), gewand (D2; meist gleich der id)
//   zwilling     ganze Zwillinge, nie am selben Tag (gegenseitig)
//   raeume       Zahlenräume eines Laufs (D7); fehlt, wenn kein Schritt einen Zahlenraum braucht
//   gaeste       [mindestens, höchstens] Gäste, die das Vorhaben braucht
//   anlass       mindestens zwei Sätze (D16). Platzhalter: {Gast} (ein Gast), {Gaeste} (alle Gäste);
//                nur erlaubt, wenn mindestens ein Gast dabei ist
//   reihenfolgen mögliche Reihenfolgen der Schritte (D16); ohne Angabe gilt die Reihenfolge der Daten
//   eltern       Satz und Vorschlag für den Elternbereich
//   schritte     siehe unten
//   offen        Teile ohne falsche Antwort, nie gewertet
//   ende         was danach Freude macht
//
// Ein Schritt:
//   id           beginnt mit der Vorhaben-ID und einem Punkt
//   was          was in der Welt passiert (für Menschen, nicht für die Eule)
//   fragen       Varianten aus inhalt/fragen.js; ein Lauf spielt genau eine
//   baustein     verteilen | reihe | bahn | nebeneinander
//   folge        Schritt mit nurFolge, der nach einem Fehler als Folgefrage kommt
//   nurFolge     kommt nie von selbst
//   noetig       die Eule darf ihn nicht weglassen, auch wenn der Lauf zu lang wird
//   raeume       überschreibt die Räume des Vorhabens (20 nur für Z21)
//   verdeckt     Zustand Verdeckt (Serviette, Schilf, Dose, Laub)
//   kommen       Zustand Kommen und Gehen (Gäste, Enten)
//   teil, stufe  nur am Bach: welcher Teil der Brücke, welche Stufe des Plans (D16, welt.md)

export default {
  plaetze: [
    { id: 'kreuzung', name: 'Kreuzung', art: 'kreuzung' },
    { id: 'zuhause', name: 'Zuhause', art: 'ort', wunsch: ['Ich möchte nach Hause. Ich habe Hunger.', 'Lass uns nach Hause gehen. Da ist es gemütlich.'] },
    { id: 'picknick', name: 'Picknickwiese', art: 'ort', wunsch: ['Lass uns zur Wiese gehen. Ich habe Kekse dabei.', 'Ich möchte zur Wiese. Da ist so viel Platz.'] },
    { id: 'spielplatz', name: 'Spielplatz', art: 'ort', wunsch: ['Ich möchte rutschen.', 'Lass uns zum Spielplatz gehen. Ich möchte hüpfen.'] },
    { id: 'teich', name: 'Teich', art: 'ort', wunsch: ['Ich möchte zum Teich. Die Enten warten bestimmt.', 'Lass uns zum Teich gehen. Ich habe Brot dabei.'] },
    { id: 'bach', name: 'Bach', art: 'weg' },
    { id: 'baumhaus', name: 'Baumhaus', art: 'geheim' },
  ],

  // Jeder Ort hängt an der Kreuzung. Querwege verbinden zwei Orte direkt und führen über eine Wegstation.
  querwege: [{ von: 'picknick', nach: 'spielplatz', ueber: 'bach' }],

  vorhaben: [
    // ——— Kreuzung ———
    {
      id: 'K1', name: 'Wer kommt mit?', platz: 'kreuzung', gewand: 'K1', zwilling: [],
      raeume: [3, 5], gaeste: [1, 4],
      anlass: ['Guten Morgen! {Gaeste} kommen heute mit.', '{Gast} wartet schon auf der Bank.'],
      reihenfolgen: [
        ['K1.zaehlen', 'K1.kommt', 'K1.verzaehlt', 'K1.geht', 'K1.richtung'],
        ['K1.verzaehlt', 'K1.kommt', 'K1.zaehlen', 'K1.geht', 'K1.richtung'],
      ],
      eltern: {
        satz: 'Beim Begrüßen zählt Ihr Kind, wer heute dabei ist.',
        vorschlag: 'Fragen Sie beim Losgehen: „Wie viele sind wir heute?“',
      },
      schritte: [
        { id: 'K1.zaehlen', was: 'Der Bär fragt, wie viele sie heute sind.', fragen: ['Z6·Er'], baustein: 'verteilen' },
        { id: 'K1.kommt', was: 'Noch ein Gast kommt dazu.', fragen: ['Z9·Er', 'Z16·An'], baustein: 'verteilen', kommen: true },
        { id: 'K1.geht', was: 'Ein Gast muss heim. Vorher: Wie viele sind wir dann? Wieder so viele wie vorher.', fragen: ['Z17·An', 'Z17·Vo'], baustein: 'verteilen', kommen: true },
        { id: 'K1.verzaehlt', was: 'Die Eule zählt die Freunde und verzählt sich vielleicht.', fragen: ['Z3·Pr', 'Z4·Pr'], baustein: 'verteilen' },
        { id: 'K1.richtung', was: 'Die Eule möchte nach rechts, das Kind zeigt den Weg.', fragen: ['R3·An'], baustein: 'verteilen' },
      ],
      offen: [{ id: 'K1.weg', satz: 'Wohin möchtest du zuerst?' }],
      ende: 'losgehen',
    },

    // ——— Picknickwiese ———
    // Das Picknick nach dem freigegebenen Verlauf (docs/picknick-verlauf.md, docs/neubau.md Abschnitt 13).
    // Es ersetzt P1, P2a bis P2d und P4. Die tragen „alt“ und werden im Tag nicht mehr gespielt; einzeln
    // laufen P1 und P2a bis P2d noch unter ?quer=<ID>. PK trägt „neu“.
    // sekunden: so lange dauert der Besuch ohne die Fragen. Offen ist, welche Stationen die Fragen
    // übernehmen, die nur das alte Picknick hatte (docs/neubau.md, Offene Punkte).
    {
      id: 'PK', name: 'Picknick', platz: 'picknick', gewand: 'picknick', zwilling: ['H1'], neu: true,
      raeume: [3, 5, 10], gaeste: [0, 1], sekunden: 150,
      anlass: ['Ich habe etwas Leckeres dabei. Wir machen Picknick.', 'Auf der Wiese ist Platz für unsere Decke.'],
      eltern: {
        satz: 'Beim Picknick verteilt Ihr Kind selbst und spricht darüber, wer wie viele hat.',
        vorschlag: 'Lassen Sie Ihr Kind beim Essen austeilen und fragen Sie: „Hat jeder gleich viele?“',
      },
      schritte: [
        { id: 'PK.menge', was: 'Auf dem Tablett liegen zehn bis zwanzig Stück. Wie viele sind das?', fragen: ['Z21·Ma', 'Z3·Ma', 'Z4·Ma', 'Z6·Er'], baustein: 'verteilen' },
        { id: 'PK.teller', was: 'Wie viele liegen auf einem Teller?', fragen: ['Z3·Ma', 'Z3·Pr', 'Z4·Ma', 'Z4·Pr', 'Z6·Er', 'Z6·Pr', 'Z6·An'], baustein: 'verteilen' },
        { id: 'PK.rest', was: 'Wie viele liegen noch auf dem Tablett?', fragen: ['Z3·Ma', 'Z3·Pr', 'Z4·Ma', 'Z4·Pr', 'Z6·Er', 'Z6·Pr', 'Z21·Ma', 'Z21·Pr'], baustein: 'verteilen' },
        { id: 'PK.mehr', was: 'Wer hat mehr? Haben alle gleich viele?', fragen: ['Z1·Er', 'Z1·Pr', 'Z8·Er', 'Z8·Pr'], baustein: 'nebeneinander' },
        { id: 'PK.geben', was: 'Einer bekommt eines oder zwei dazu. Wie viele hat er dann?', fragen: ['Z5·Ma', 'Z9·Ma', 'Z9·Er', 'Z9·Vo', 'Z17·Er'], baustein: 'verteilen' },
        { id: 'PK.gleich', was: 'Die Stücke liegen anders auf dem Teller. Es sind nicht mehr geworden.', fragen: ['Z7·Pr'], baustein: 'verteilen' },
        { id: 'PK.gerecht', was: 'Bekommt jeder gleich viele? Wie viele bleiben übrig?', fragen: ['Z12·Pr', 'Z12·An'], baustein: 'verteilen' },
        { id: 'PK.zehner', was: 'Zwei volle Reihen sind zehn. Wie viele liegen auf dem Tablett?', fragen: ['E1·Er', 'E1·Pr'], baustein: 'verteilen' },
      ],
      offen: [{ id: 'PK.verteilen', satz: 'Wer bekommt wie viele?' }],
      ende: 'weitergehen',
    },
    {
      id: 'P1', name: 'Decken für alle', platz: 'picknick', gewand: 'P1', zwilling: ['H1'], alt: true,
      raeume: [3, 5], gaeste: [1, 4],
      anlass: ['{Gaeste} haben Hunger. Alle brauchen einen Teller.', '{Gast} hat Geburtstag. Wir decken festlich.'],
      reihenfolgen: [
        ['P1.holen', 'P1.teller', 'P1.becher', 'P1.klingel', 'P1.loeffel'],
        ['P1.becher', 'P1.holen', 'P1.teller', 'P1.klingel', 'P1.loeffel'],
      ],
      eltern: {
        satz: 'Tischdecken ist Zuordnen: Zu jedem Gast gehört ein Teller.',
        vorschlag: 'Lassen Sie Ihr Kind vorher sagen, wie viele Teller es braucht.',
      },
      schritte: [
        { id: 'P1.holen', was: 'Die Teller sind in der Kiste am Baum. Wie viele holen wir?', fragen: ['Z5·An', 'Z6·Vo'], baustein: 'verteilen', folge: 'P1.fehlen', noetig: true },
        { id: 'P1.teller', was: 'Die Teller werden verteilt und dabei gezählt.', fragen: ['Z4·Ma'], baustein: 'verteilen', noetig: true },
        { id: 'P1.becher', was: 'Becher zu den Tellern, oder die Eule verteilt und fragt, ob sie an alle gedacht hat.', fragen: ['Z8·Ma', 'Z8·Pr', 'Z8·An'], baustein: 'verteilen', folge: 'P1.fehlen' },
        { id: 'P1.klingel', was: 'Es klingelt, noch jemand kommt. Wie viele Teller jetzt?', fragen: ['Z9·An'], baustein: 'verteilen', kommen: true },
        { id: 'P1.loeffel', was: 'Der Löffel liegt rechts neben dem Teller.', fragen: ['R3·Ma', 'R3·Er', 'R3·Pr'], baustein: 'verteilen' },
        { id: 'P1.fehlen', was: 'Ein Gast hat keinen. Wie viele fehlen noch?', fragen: ['Z15·An', 'Z19·An'], baustein: 'verteilen', nurFolge: true },
      ],
      offen: [{ id: 'P1.sitzen', satz: 'Wer sitzt wo?' }],
      ende: 'essen',
    },
    {
      id: 'P2a', name: 'Kekse für alle', platz: 'picknick', gewand: 'kekse', zwilling: ['H1'], alt: true,
      raeume: [3, 5, 10], gaeste: [0, 4],
      anlass: ['Der Korb ist voll Kekse. Jeder soll etwas bekommen.', 'Ich habe so einen Hunger. Und der Korb ist voll.'],
      reihenfolgen: [
        ['P2a.hunger', 'P2a.federn', 'P2a.mehr', 'P2a.gerecht', 'P2a.gleich'],
        ['P2a.mehr', 'P2a.gleich', 'P2a.hunger', 'P2a.federn', 'P2a.gerecht'],
      ],
      eltern: {
        satz: 'Beim Teilen lernt Ihr Kind zählen, vergleichen und gerecht verteilen.',
        vorschlag: 'Fragen Sie beim nächsten Snack: „Gibst du mir drei Apfelstücke?“',
      },
      schritte: [
        { id: 'P2a.hunger', was: 'Die Eule hat Hunger und bittet um Kekse.', fragen: ['Z5·Ma', 'Z5·Pr', 'Z3·Ma', 'Z3·Pr', 'Z4·Ma', 'Z4·Pr'], baustein: 'verteilen', folge: 'P2a.noch' },
        { id: 'P2a.federn', was: 'Die Eule zeigt mit den Federn, wie viele sie möchte.', fragen: ['Z13·Er', 'Z13·Pr'], baustein: 'verteilen' },
        { id: 'P2a.mehr', was: 'Ein Gast fragt, wer mehr Kekse hat.', fragen: ['Z1·Ma', 'Z1·Er', 'Z1·Vo', 'Z1·Pr', 'Z8·Er', 'Z8·Vo'], baustein: 'verteilen' },
        { id: 'P2a.gerecht', was: 'Die Kekse sollen gerecht für alle reichen.', fragen: ['Z12·Ma', 'Z12·Er', 'Z12·Vo', 'Z12·Pr', 'Z12·An'], baustein: 'verteilen' },
        { id: 'P2a.gleich', was: 'Wie viele mehr hast du? Mach, dass wir gleich viele haben.', fragen: ['Z19·Ma', 'Z19·Er', 'Z19·Vo', 'Z19·Pr'], baustein: 'verteilen' },
        { id: 'P2a.noch', was: 'Auf dem Teller der Eule liegen zu wenige. Wie viele fehlen noch?', fragen: ['Z15·An'], baustein: 'verteilen', nurFolge: true },
      ],
      offen: [{ id: 'P2a.sieben', satz: 'Wie möchtest du die sieben Kekse aufteilen?' }],
      ende: 'essen',
    },
    {
      id: 'P2b', name: 'Naschen und Nachschub', platz: 'picknick', gewand: 'kekse', zwilling: ['H1'], alt: true,
      raeume: [3, 5, 10], gaeste: [0, 4],
      anlass: ['Ich nasche ein bisschen. Zum Glück gibt es Nachschub.', 'Die Keksdose hat einen Deckel. Da ist Nachschub drin.'],
      reihenfolgen: [
        ['P2b.einer', 'P2b.nascht', 'P2b.dazu', 'P2b.dose'],
        ['P2b.dose', 'P2b.dazu', 'P2b.nascht', 'P2b.einer'],
      ],
      eltern: {
        satz: 'Dazutun und Wegnehmen sind die Wurzeln von Plus und Minus.',
        vorschlag: 'Essen Sie einen Keks vom Teller Ihres Kindes und fragen Sie: „Wie viele hast du noch?“',
      },
      schritte: [
        { id: 'P2b.einer', was: 'Einer kommt weg, einer kommt dazu.', fragen: ['Z9·Ma', 'Z9·Er', 'Z9·Vo', 'Z9·Pr'], baustein: 'verteilen', kommen: true },
        { id: 'P2b.nascht', was: 'Die Eule isst heimlich zwei Kekse.', fragen: ['Z17·Ma', 'Z17·Er', 'Z17·Vo', 'Z17·Pr'], baustein: 'verteilen', kommen: true },
        { id: 'P2b.dazu', was: 'Aus der Dose kommen Kekse dazu.', fragen: ['Z16·Ma', 'Z16·Er', 'Z16·Vo', 'Z16·Pr'], baustein: 'verteilen', kommen: true },
        { id: 'P2b.dose', was: 'In der Dose sind schon vier. Wir zählen weiter.', fragen: ['Z18·Ma', 'Z18·Vo'], baustein: 'verteilen', verdeckt: true },
      ],
      offen: [{ id: 'P2b.letzter', satz: 'Wer bekommt den letzten Keks?' }],
      ende: 'essen',
    },
    {
      id: 'P2c', name: 'Kekse vor Krümel verstecken', platz: 'picknick', gewand: 'kekse', zwilling: ['H1'], alt: true,
      raeume: [3, 5, 10], gaeste: [0, 4],
      anlass: ['Die Maus Krümel schleicht um die Decke. Schnell, unter die Serviette!', 'Ich glaube, Krümel hat Hunger. Wir verstecken die Kekse.'],
      reihenfolgen: [
        ['P2c.drunter', 'P2c.schauen', 'P2c.verrutscht', 'P2c.lueften'],
        ['P2c.lueften', 'P2c.verrutscht', 'P2c.drunter', 'P2c.schauen'],
      ],
      eltern: {
        satz: 'Wer sich eine versteckte Menge vorstellt, rechnet schon im Kopf.',
        vorschlag: 'Legen Sie Kekse unter ein Tuch, lassen Sie zwei herausschauen und fragen Sie, wie viele versteckt sind.',
      },
      schritte: [
        { id: 'P2c.drunter', was: 'Wie viele liegen unter der Serviette?', fragen: ['Z6·Vo', 'Z6·Pr'], baustein: 'verteilen', verdeckt: true },
        { id: 'P2c.schauen', was: 'Zwei schauen heraus. Wie viele sind versteckt?', fragen: ['Z15·Er', 'Z15·Vo', 'Z15·Pr'], baustein: 'verteilen', verdeckt: true },
        { id: 'P2c.verrutscht', was: 'Die Kekse sind verrutscht. Sind es noch alle?', fragen: ['Z7·Er', 'Z7·Vo', 'Z7·Pr'], baustein: 'verteilen', verdeckt: true },
        { id: 'P2c.lueften', was: 'Die Serviette wird kurz gelüftet.', fragen: ['Z2·Er'], baustein: 'verteilen', verdeckt: true },
      ],
      offen: [{ id: 'P2c.wo', satz: 'Wo verstecken wir die Kekse?' }],
      ende: 'essen',
    },
    {
      id: 'P2d', name: 'Zwei Teller für später', platz: 'picknick', gewand: 'kekse', zwilling: ['H1'], alt: true,
      raeume: [3, 5, 10], gaeste: [0, 4],
      anlass: ['Gleich kommen noch zwei Freunde. Wir legen Kekse für sie zurück.', 'Zwei Freunde kommen später. Jeder bekommt einen Teller.'],
      reihenfolgen: [
        ['P2d.anders', 'P2d.andere', 'P2d.sagt', 'P2d.zusammen'],
        ['P2d.zusammen', 'P2d.sagt', 'P2d.anders', 'P2d.andere'],
      ],
      eltern: {
        satz: 'Zerlegen heißt: Fünf kann drei und zwei sein, oder vier und eins.',
        vorschlag: 'Fragen Sie beim Verteilen auf zwei Teller: „Geht das auch anders?“',
      },
      schritte: [
        { id: 'P2d.anders', was: 'Auf zwei Teller legen, anders als die Eule.', fragen: ['Z14·Ma'], baustein: 'verteilen' },
        { id: 'P2d.andere', was: 'Auf einem Teller liegen schon welche. Wie viele kommen auf den anderen?', fragen: ['Z14·Vo'], baustein: 'verteilen', verdeckt: true },
        { id: 'P2d.sagt', was: 'Die Eule sagt, wie viele es zusammen sind, und ist unsicher.', fragen: ['Z14·Pr'], baustein: 'verteilen' },
        { id: 'P2d.zusammen', was: 'Welche zwei Teller sind zusammen so viele?', fragen: ['Z14·Er'], baustein: 'verteilen' },
      ],
      offen: [{ id: 'P2d.aufteilen', satz: 'Wie viele bekommt jeder?' }],
      ende: 'essen',
    },
    {
      id: 'P3', name: 'Saft einschenken', platz: 'picknick', gewand: 'P3', zwilling: [],
      gaeste: [1, 4],
      anlass: ['{Gast} und ich streiten, wer mehr Saft hat.', '{Gast} kann den hohen Becher nicht halten. Wir nehmen den breiten.'],
      reihenfolgen: [
        ['P3.mehr', 'P3.umschuetten', 'P3.weniger'],
        ['P3.umschuetten', 'P3.mehr', 'P3.weniger'],
      ],
      eltern: {
        satz: 'Ob mehr drin ist, sieht man nicht nur an der Höhe.',
        vorschlag: 'Schütten Sie Wasser von einem hohen in ein breites Glas und fragen Sie, ob es jetzt mehr ist.',
      },
      schritte: [
        { id: 'P3.mehr', was: 'Zwei Becher stehen nebeneinander. Wer hat mehr Saft?', fragen: ['G4·Er'], baustein: 'nebeneinander' },
        { id: 'P3.umschuetten', was: 'Der Saft kommt in den breiten Becher. Wie hoch steht er?', fragen: ['G4·Vo'], baustein: 'nebeneinander' },
        { id: 'P3.weniger', was: 'Die Eule meint, jetzt ist es weniger.', fragen: ['G4·Pr'], baustein: 'nebeneinander' },
      ],
      offen: [{ id: 'P3.becher', satz: 'Wer bekommt welchen Becher?' }],
      ende: 'trinken',
    },
    {
      id: 'P4', name: 'Aufräumen', platz: 'picknick', gewand: 'P4', zwilling: ['H2'], alt: true,
      gaeste: [1, 4],
      anlass: ['Wir haben gegessen. Jetzt packt jeder seinen Rucksack.', 'Gleich gehen wir weiter. Alles muss in die Rucksäcke.'],
      reihenfolgen: [
        ['P4.rucksack', 'P4.kiste', 'P4.dose', 'P4.dreiecke', 'P4.korb', 'P4.ablegen'],
        ['P4.dose', 'P4.dreiecke', 'P4.kiste', 'P4.rucksack', 'P4.ablegen', 'P4.korb'],
      ],
      eltern: {
        satz: 'Beim Aufräumen sortiert Ihr Kind nach Besitzer, Art und Form.',
        vorschlag: 'Lassen Sie Ihr Kind die Wäsche sortieren: Was gehört wem?',
      },
      schritte: [
        { id: 'P4.rucksack', was: 'Das Geschirr kommt in den Rucksack mit demselben Stempel, oder die Eule packt.', fragen: ['M1·Ma', 'M1·Pr'], baustein: 'verteilen' },
        { id: 'P4.kiste', was: 'Geschirr nach Art in die Kiste. Was gehört hier nicht rein?', fragen: ['M1·An', 'M1·Er'], baustein: 'verteilen' },
        { id: 'P4.dose', was: 'Die Brote passen in die Formfächer der Dose, manche nur gedreht.', fragen: ['R4·Er', 'R4·An', 'R6·Ma', 'R6·Er'], baustein: 'reihe' },
        { id: 'P4.dreiecke', was: 'Zwei Dreiecke füllen das viereckige Fach.', fragen: ['R5·Ma', 'R5·Vo'], baustein: 'reihe' },
        { id: 'P4.korb', was: 'Wer trägt den schweren Korb?', fragen: ['G3·An'], baustein: 'nebeneinander' },
        { id: 'P4.ablegen', was: 'Der Korb kommt unter den Baum, die Decke neben den Korb.', fragen: ['R1·Ma', 'R2·Ma'], baustein: 'verteilen' },
      ],
      offen: [{ id: 'P4.zuerst', satz: 'Was packen wir zuerst ein?' }],
      ende: 'aufbrechen',
    },
    {
      id: 'P5', name: 'Schmuck fürs Fest', platz: 'picknick', gewand: 'P5', zwilling: ['W1'],
      gaeste: [1, 4],
      anlass: ['{Gast} hat Geburtstag. Wir machen eine Girlande.', '{Gast} hat Geburtstag. Wir fädeln eine Kette als Geschenk.'],
      reihenfolgen: [
        ['P5.nachlegen', 'P5.fortsetzen', 'P5.fehler', 'P5.blaetter', 'P5.kern'],
        ['P5.kern', 'P5.fortsetzen', 'P5.blaetter', 'P5.nachlegen', 'P5.fehler'],
      ],
      eltern: {
        satz: 'Muster erkennen ist eine Vorstufe von Mathematik, die oft vergessen wird.',
        vorschlag: 'Suchen Sie Muster in Zäunen oder Pflastersteinen und fragen Sie: „Was kommt als Nächstes?“',
      },
      schritte: [
        { id: 'P5.nachlegen', was: 'Die Girlande nach dem Plan nachlegen.', fragen: ['M2·Ma', 'M2·Pr'], baustein: 'reihe' },
        { id: 'P5.fortsetzen', was: 'Die Kette ist angefangen. Wie geht es weiter?', fragen: ['M3·Ma', 'M3·Er', 'M3·Vo', 'M3·Pr', 'M5·Ma', 'M5·Er', 'M5·Vo', 'M5·Pr'], baustein: 'reihe' },
        { id: 'P5.fehler', was: 'Ein Wimpel fehlt oder sitzt falsch.', fragen: ['M4·Ma', 'M4·Er', 'M4·Pr', 'M4·An'], baustein: 'reihe' },
        { id: 'P5.blaetter', was: 'Die roten Wimpel sind alle. Wir nehmen Blätter.', fragen: ['M6·Ma', 'M6·Pr', 'M6·An'], baustein: 'reihe' },
        { id: 'P5.kern', was: 'Welches Stück kommt immer wieder?', fragen: ['M7·Ma', 'M7·Er', 'M7·Pr', 'M7·An'], baustein: 'reihe' },
      ],
      offen: [{ id: 'P5.erfinden', satz: 'Erfindest du ein Muster? Ich mache weiter.' }],
      ende: 'feiern',
    },
    {
      id: 'P6', name: 'Äpfel pflücken', platz: 'picknick', gewand: 'P6', zwilling: ['H3'],
      raeume: [10], gaeste: [0, 4],
      anlass: ['Der Apfelbaum hängt voll. Die Kiste soll voll werden.', 'Wir wollen einen Apfelkuchen backen. Dafür brauchen wir eine volle Kiste.'],
      reihenfolgen: [
        ['P6.pfluecken', 'P6.drin', 'P6.faellt', 'P6.voll', 'P6.wurm', 'P6.mehr', 'P6.deckel', 'P6.zweite', 'P6.verteilen'],
        ['P6.pfluecken', 'P6.wurm', 'P6.drin', 'P6.mehr', 'P6.faellt', 'P6.voll', 'P6.verteilen', 'P6.deckel', 'P6.zweite'],
      ],
      eltern: {
        satz: 'Ein Eierkarton oder eine Kiste mit zehn Fächern macht große Zahlen sichtbar.',
        vorschlag: 'Füllen Sie gemeinsam einen Eierkarton und fragen Sie: „Wie viele fehlen noch, bis er voll ist?“',
      },
      schritte: [
        { id: 'P6.pfluecken', was: 'Äpfel pflücken und mitzählen.', fragen: ['Z3·Ma', 'Z4·Ma'], baustein: 'verteilen', noetig: true },
        { id: 'P6.drin', was: 'Wie viele sind schon in der Kiste? Eine volle Reihe und zwei.', fragen: ['Z6·Er', 'Z13·Er'], baustein: 'verteilen' },
        { id: 'P6.voll', was: 'Wie viele fehlen noch, bis die Kiste voll ist?', fragen: ['Z15·An'], baustein: 'verteilen' },
        { id: 'P6.faellt', was: 'Ein Apfel fällt von selbst dazu.', fragen: ['Z9·Er', 'Z16·Er'], baustein: 'verteilen', kommen: true },
        { id: 'P6.wurm', was: 'Einer hat einen Wurm und muss raus.', fragen: ['Z17·An'], baustein: 'verteilen', kommen: true },
        { id: 'P6.mehr', was: 'Wer hat mehr gepflückt, und wie viele mehr?', fragen: ['Z8·Er', 'Z19·Er'], baustein: 'verteilen' },
        { id: 'P6.deckel', was: 'Deckel zu, drei liegen lose daneben. Wir zählen weiter.', fragen: ['Z18·Ma'], baustein: 'verteilen', verdeckt: true },
        { id: 'P6.zweite', was: 'Eine zweite Kiste wird voll.', fragen: ['Z21·Ma'], baustein: 'verteilen', raeume: [20] },
        { id: 'P6.verteilen', was: 'Jeder Gast bekommt zwei Äpfel.', fragen: ['Z12·Ma'], baustein: 'verteilen' },
      ],
      offen: [{ id: 'P6.welche', satz: 'Welchen Apfel pflückst du?' }],
      ende: 'essen',
    },

    // ——— Spielplatz ———
    {
      id: 'S1', name: 'Anstellen', platz: 'spielplatz', gewand: 'S1', zwilling: [],
      raeume: [3, 5], gaeste: [0, 4],
      anlass: ['Vor der Rutsche warten schon welche.', 'Alle wollen rutschen. Wir stellen uns an.'],
      reihenfolgen: [
        ['S1.erster', 'S1.anstellen', 'S1.lage', 'S1.ruecken', 'S1.kommen', 'S1.gehen'],
        ['S1.anstellen', 'S1.kommen', 'S1.lage', 'S1.erster', 'S1.gehen', 'S1.ruecken'],
      ],
      eltern: {
        satz: 'Beim Anstellen lernt Ihr Kind Ordnungszahlen: der Erste, der Zweite, der Dritte.',
        vorschlag: 'Fragen Sie beim Warten an der Rutsche: „Der Wievielte bist du?“',
      },
      schritte: [
        { id: 'S1.erster', was: 'Wer ist der Erste? Wer ist vor mir?', fragen: ['Z11·Er', 'Z11·Pr'], baustein: 'reihe' },
        { id: 'S1.anstellen', was: 'Du kamst als Dritter. Stell dich an die dritte Stelle.', fragen: ['Z11·Ma'], baustein: 'reihe' },
        { id: 'S1.ruecken', was: 'Die Schlange rückt zusammen. Sind es noch gleich viele?', fragen: ['Z7·Er', 'Z7·Pr'], baustein: 'reihe' },
        { id: 'S1.kommen', was: 'Noch Kinder kommen dazu.', fragen: ['Z16·An'], baustein: 'reihe', kommen: true },
        { id: 'S1.gehen', was: 'Kinder gehen nach Hause.', fragen: ['Z17·An'], baustein: 'reihe', kommen: true },
        { id: 'S1.lage', was: 'Stell dich zwischen zwei. Wer steht vor dir, wer hinter dir?', fragen: ['R2·Ma', 'R2·Er', 'R2·Pr'], baustein: 'reihe' },
        { id: 'S1.falter', was: 'Schmetterlinge am Zaun: Sind beide Flügel gleich?', fragen: ['E7·Er', 'E7·Vo', 'E7·Pr'], baustein: 'nebeneinander' },
        { id: 'S1.rollen', was: 'Was rollt die Rutsche hinunter: Kugel, Würfel, Zylinder, Quader?', fragen: ['E8·Er', 'E8·Vo', 'E8·Pr'], baustein: 'nebeneinander' },
        { id: 'S1.striche', was: 'Für jedes Rutschen ein Strich: Wie viele sind es?', fragen: ['E12·Er', 'E12·Vo', 'E12·Pr'], baustein: 'reihe' },
      ],
      offen: [],
      ende: 'rutschen',
    },
    {
      id: 'S2', name: 'Eisstand', platz: 'spielplatz', gewand: 'S2', zwilling: [],
      raeume: [3, 5], gaeste: [0, 4],
      anlass: ['Alle wollen ein Eis. Am Stand gibt es Nummernzettel.', 'Es ist so heiß. Wir holen uns ein Eis.'],
      reihenfolgen: [
        ['S2.zettel', 'S2.wievielte', 'S2.waffel', 'S2.kugeln', 'S2.stapel', 'S2.muster', 'S2.mehr'],
        ['S2.wievielte', 'S2.zettel', 'S2.mehr', 'S2.muster', 'S2.stapel', 'S2.waffel', 'S2.kugeln'],
      ],
      eltern: {
        satz: 'Nummern lesen und gerecht verteilen: Beim Eisholen steckt viel Mathematik.',
        vorschlag: 'Fragen Sie in der Warteschlange: „Welche Nummer haben wir? Sind wir gleich dran?“',
      },
      schritte: [
        { id: 'S2.zettel', was: 'Wir haben die Vier. Sind wir dran?', fragen: ['Z20·Er', 'Z20·An'], baustein: 'verteilen' },
        { id: 'S2.wievielte', was: 'Der Wievielte bin ich in der Schlange?', fragen: ['Z11·An'], baustein: 'reihe' },
        { id: 'S2.waffel', was: 'Jeder bekommt eine Waffel.', fragen: ['Z5·An'], baustein: 'verteilen' },
        { id: 'S2.kugeln', was: 'Die Kugeln werden gerecht verteilt.', fragen: ['Z12·Ma', 'Z12·Vo'], baustein: 'verteilen' },
        { id: 'S2.mehr', was: 'Du hast drei Kugeln, der Gast eine. Wie viele hast du mehr?', fragen: ['Z19·Ma', 'Z19·Er', 'Z19·Vo', 'Z19·Pr'], baustein: 'nebeneinander' },
        { id: 'S2.stapel', was: 'Die Verkäuferin stapelt die Kugeln im Muster.', fragen: ['M3·Er', 'M3·Vo'], baustein: 'reihe' },
        { id: 'S2.muster', was: 'Eine lange Reihe Kugeln mit drei Stücken im Muster: Welche kommt als nächste? Eine fehlt, eine ist vertauscht.', fragen: ['M5·Er', 'M4·Ma', 'M4·Er'], baustein: 'reihe' },
        { id: 'S2.doppelt', was: 'Zwei Teller mit gleich vielen Kugeln: Wie viele sind es zusammen?', fragen: ['E5·Er', 'E5·Vo', 'E5·Pr'], baustein: 'nebeneinander' },
        { id: 'S2.paare', was: 'Die Kugeln liegen zu zweit. Bleibt eine allein?', fragen: ['E6·Er', 'E6·Vo', 'E6·Pr'], baustein: 'nebeneinander' },
        { id: 'S2.gruppen', was: 'Die Kugeln liegen in gleich großen Gruppen: Wie viele sind es zusammen?', fragen: ['E14·Er', 'E14·Vo', 'E14·Pr'], baustein: 'nebeneinander' },
        { id: 'S2.aufteilen', was: 'Immer zwei oder drei Kugeln sollen zusammen: Wie viele Gruppen werden es?', fragen: ['E15·Er', 'E15·Vo', 'E15·Pr'], baustein: 'nebeneinander' },
        { id: 'S2.rest', was: 'Immer drei Kugeln sollen zusammen: Bleiben welche übrig?', fragen: ['E16·Er', 'E16·Vo', 'E16·Pr'], baustein: 'nebeneinander' },
        { id: 'S2.bezahlen', was: 'Das Eis bezahlen: Wie viel Geld ist das? Welche Münzen passen?', fragen: ['E10·Er', 'E10·Vo', 'E10·Pr'], baustein: 'nebeneinander' },
        { id: 'S2.glas', was: 'Ein Glas mit Kaugummikugeln: Was kommt sicher, was kann kommen?', fragen: ['E13·Er', 'E13·Vo', 'E13·Pr'], baustein: 'nebeneinander' },
      ],
      offen: [{ id: 'S2.sorte', satz: 'Welche Sorte möchtest du?' }],
      ende: 'eis',
    },
    {
      id: 'S3', name: 'Froschteich', platz: 'spielplatz', gewand: 'S3', zwilling: [],
      gaeste: [0, 4],
      anlass: ['Am Teich sitzt ein kleiner Frosch. Er findet nicht nach Hause.', 'Pip ist noch klein und kennt die Zahlen nicht. Wir helfen ihm.'],
      reihenfolgen: [
        ['S3.zaehlen', 'S3.zahl', 'S3.wer', 'S3.laub', 'S3.huepfen', 'S3.fehlen', 'S3.zurueck', 'S3.zehn'],
        ['S3.zahl', 'S3.zaehlen', 'S3.laub', 'S3.wer', 'S3.huepfen', 'S3.zurueck', 'S3.fehlen', 'S3.zehn'],
      ],
      eltern: {
        satz: 'Ein Frosch auf nummerierten Seerosen ist ein Zahlenstrahl: Vorwärts heißt dazu, rückwärts heißt weg.',
        vorschlag: 'Malen Sie mit Kreide Kreise von null bis zehn und lassen Sie Ihr Kind „drei Sprünge nach vorne“ hüpfen.',
      },
      // Stufe 1 (Vorschule): Zahlen finden und lesen, größer und kleiner, der Reihe nach zählen.
      // Stufe 2 (erste Klasse): Sprünge nach vorne und zurück, wie viele Sprünge fehlen. Rechenzeichen gibt es nicht.
      // S3.wuerfel stammt aus dem Hüpfkästchen und wird nicht gespielt; er bleibt, weil Z2·Pr sonst keinen Ort hat.
      schritte: [
        { id: 'S3.wuerfel', was: 'Der Würfel bestimmt die Sprünge.', fragen: ['Z2·Er', 'Z2·Pr', 'Z13·Er', 'Z13·Pr'], baustein: 'bahn' },
        { id: 'S3.zahl', was: 'Wo ist die Seerose mit der Sechs? Auf welcher Seerose sitzt Pip jetzt?', fragen: ['Z20·Ma', 'Z20·An', 'Z20·Er'], baustein: 'bahn' },
        { id: 'S3.zaehlen', was: 'Pip hüpft der Reihe nach, und wir zählen mit. Wohin hüpft er jetzt? Hat jemand falsch gezählt?', fragen: ['Z3·Ma', 'Z3·Pr'], baustein: 'bahn', raeume: [5, 10] },
        { id: 'S3.wer', was: 'Pip sitzt auf der Fünf. Wo ist eine Zahl, die größer ist? Wo eine, die kleiner ist?', fragen: ['Z10·Er', 'Z10·An'], baustein: 'bahn' },
        { id: 'S3.huepfen', was: 'Pip macht drei Sprünge nach vorne: Wo landet er? Ist er so weit gehüpft?', fragen: ['Z10·Ma', 'Z10·Vo', 'Z10·Pr'], baustein: 'bahn' },
        { id: 'S3.laub', was: 'Ein Blatt treibt auf eine Seerose und deckt die Zahl zu.', fragen: ['Z18·An'], baustein: 'bahn', verdeckt: true },
        { id: 'S3.zurueck', was: 'Pip sitzt auf der Neun und hüpft drei Blätter zurück zur Fliege. Wo landet er?', fragen: ['Z17·Vo', 'Z17·An', 'Z17·Pr'], baustein: 'bahn', raeume: [5, 10] },
        { id: 'S3.fehlen', was: 'Die Fliege sitzt auf der Sieben, Pip auf der Vier. Wie viele Sprünge braucht er?', fragen: ['Z15·An'], baustein: 'bahn', raeume: [5, 10] },
        { id: 'S3.zehn', was: 'Wie viele Sprünge fehlen Pip noch bis nach Hause, zur Zehn?', fragen: ['E2·Er', 'E2·Pr'], baustein: 'bahn' },
        { id: 'S3.reihe', was: 'Am Ufer liegen Steine mit den Zahlen bis zwanzig.', fragen: ['E3·Er', 'E3·Vo', 'E3·An'], baustein: 'bahn' },
        { id: 'S3.rueckwaerts', was: 'Auf den Steinen am Ufer rückwärts oder in Zweierschritten zählen.', fragen: ['E4·Ma', 'E4·Pr'], baustein: 'bahn' },
      ],
      offen: [],
      ende: 'frosch',
    },
    {
      id: 'S4', name: 'Wippe und Sandkasten', platz: 'spielplatz', gewand: 'S4', zwilling: [],
      gaeste: [1, 4],
      anlass: ['Wippen geht nur, wenn es passt.', 'Im Sandkasten backen wir einen Kuchen für alle.'],
      reihenfolgen: [
        ['S4.wippe', 'S4.eimer', 'S4.messlatte', 'S4.kuchen'],
        ['S4.eimer', 'S4.kuchen', 'S4.messlatte', 'S4.wippe'],
      ],
      eltern: {
        satz: 'Auf der Wippe spürt Ihr Kind, was schwerer ist.',
        vorschlag: 'Fragen Sie beim Einkaufen: „Was ist schwerer, die Milch oder das Brot?“',
      },
      schritte: [
        { id: 'S4.wippe', was: 'Wer ist schwerer? Welche Seite geht runter?', fragen: ['G3·Er', 'G3·Vo', 'G3·Pr'], baustein: 'nebeneinander' },
        { id: 'S4.eimer', was: 'Mit welchem Eimer wird die Form schneller voll?', fragen: ['G4·An'], baustein: 'nebeneinander' },
        { id: 'S4.messlatte', was: 'Bist du groß genug für die Rutsche? Die Messlatte zeigt es.', fragen: ['G1·An'], baustein: 'nebeneinander' },
        { id: 'S4.kuchen', was: 'Der Sandkuchen wird verteilt, die Eule ist unsicher.', fragen: ['Z12·Pr'], baustein: 'verteilen' },
        { id: 'S4.turm', was: 'Ein Turm aus Klötzen: Was bleibt oben, was rollt herunter?', fragen: ['E8·Er', 'E8·Vo', 'E8·Pr'], baustein: 'nebeneinander' },
        { id: 'S4.kaefer', was: 'Ein Käfer krabbelt über Trittsteine: geradeaus, links, rechts.', fragen: ['E9·Ma', 'E9·Vo', 'E9·Pr'], baustein: 'bahn' },
      ],
      offen: [{ id: 'S4.bauen', satz: 'Was möchtest du im Sand bauen?' }],
      ende: 'wippen',
    },

    // ——— Teich ———
    {
      id: 'T1', name: 'Enten füttern', platz: 'teich', gewand: 'T1', zwilling: [],
      raeume: [3, 5, 10], gaeste: [0, 4],
      anlass: ['Die Enten haben Hunger. Jede soll ein Stück Brot bekommen.', 'Schau, die Enten kommen angeschwommen. Ich habe Brot dabei.'],
      reihenfolgen: [
        ['T1.wieviele', 'T1.brot', 'T1.tauchen', 'T1.landen', 'T1.schilf', 'T1.buchten', 'T1.mehr', 'T1.zerlegen', 'T1.kueken', 'T1.auseinander', 'T1.schar'],
        ['T1.schilf', 'T1.wieviele', 'T1.landen', 'T1.brot', 'T1.kueken', 'T1.auseinander', 'T1.mehr', 'T1.buchten', 'T1.zerlegen', 'T1.tauchen', 'T1.schar'],
      ],
      eltern: {
        satz: 'Beim Spazierengehen ist überall Mathematik: Wie viele Enten? Reicht das Brot?',
        vorschlag: 'Zählen Sie am Teich die Enten und fragen Sie, wie viele noch da sind, wenn welche wegfliegen.',
      },
      schritte: [
        { id: 'T1.wieviele', was: 'Wie viele Enten sind da?', fragen: ['Z6·Er', 'Z6·An', 'Z4·Ma'], baustein: 'verteilen' },
        { id: 'T1.brot', was: 'Jede Ente bekommt ein Stück Brot. Reicht das Brot? Oder: Hat die Eule so viele hingelegt, wie sie sagt?', fragen: ['Z5·An', 'Z8·An', 'Z19·An', 'Z5·Pr'], baustein: 'verteilen', folge: 'T1.fehlt' },
        { id: 'T1.fehlt', was: 'Eine Ente hat nichts bekommen. Wie viele Stücke fehlen?', fragen: ['Z19·An'], baustein: 'verteilen', nurFolge: true },
        { id: 'T1.tauchen', was: 'Enten tauchen kurz auf und wieder unter.', fragen: ['Z2·Er'], baustein: 'verteilen', verdeckt: true },
        { id: 'T1.landen', was: 'Enten landen, andere fliegen weg.', fragen: ['Z16·An', 'Z17·An', 'Z16·Vo', 'Z16·Pr', 'Z17·Pr'], baustein: 'verteilen', kommen: true },
        { id: 'T1.schilf', was: 'Ein paar Enten schwimmen hinter das Schilf. Wie viele sind dort? Oder: Stimmt, was jemand vermutet?', fragen: ['Z15·Vo', 'Z15·An', 'Z15·Pr'], baustein: 'verteilen', verdeckt: true },
        { id: 'T1.buchten', was: 'Das Brot soll gerecht für zwei Buchten reichen.', fragen: ['Z12·An'], baustein: 'verteilen' },
        { id: 'T1.mehr', was: 'In welcher Bucht sind mehr Enten? Oder: Die Enten fliegen über die Buchten. Wo werden mehr landen?', fragen: ['Z1·Er', 'Z1·Vo'], baustein: 'verteilen' },
        { id: 'T1.zerlegen', was: 'Die Enten verteilen sich auf zwei Buchten. Geht es auch anders?', fragen: ['Z14·An'], baustein: 'verteilen' },
        { id: 'T1.kueken', was: 'Die Küken schwimmen hinter der Mama. Welches ist das dritte?', fragen: ['Z11·Er'], baustein: 'reihe' },
        { id: 'T1.auseinander', was: 'Die Küken schwimmen auseinander. Sind es noch gleich viele? Oder vorher: Wie viele sind es dann?', fragen: ['Z7·Er', 'Z7·Vo'], baustein: 'verteilen' },
        { id: 'T1.schar', was: 'Eine große Schar landet.', fragen: ['Z21·Ma'], baustein: 'verteilen', raeume: [20], kommen: true },
        { id: 'T1.doppelt', was: 'Gleich viele Enten auf beiden Seiten, oder gerecht auf beide.', fragen: ['E5·Er', 'E5·Vo', 'E5·Pr'], baustein: 'nebeneinander' },
        { id: 'T1.paare', was: 'Die Enten schwimmen zu zweit. Bleibt eine allein?', fragen: ['E6·Er', 'E6·Vo', 'E6·Pr'], baustein: 'nebeneinander' },
        { id: 'T1.gruppen', was: 'Die Enten schwimmen in gleich großen Gruppen: Wie viele sind es zusammen?', fragen: ['E14·Er', 'E14·Vo', 'E14·Pr'], baustein: 'nebeneinander' },
        { id: 'T1.aufteilen', was: 'Immer zwei oder drei Enten schwimmen zusammen: Wie viele Gruppen werden es?', fragen: ['E15·Er', 'E15·Vo', 'E15·Pr'], baustein: 'nebeneinander' },
        { id: 'T1.rest', was: 'Immer drei Enten schwimmen zusammen: Bleiben welche übrig?', fragen: ['E16·Er', 'E16·Vo', 'E16·Pr'], baustein: 'nebeneinander' },
        { id: 'T1.falter', was: 'Schmetterlinge am Teich: Sind beide Flügel gleich?', fragen: ['E7·Er', 'E7·Vo', 'E7·Pr'], baustein: 'nebeneinander' },
        { id: 'T1.striche', was: 'Für jede Ente ein Strich: Wie viele sind es?', fragen: ['E12·Er', 'E12·Vo', 'E12·Pr'], baustein: 'reihe' },
      ],
      offen: [{ id: 'T1.locken', satz: 'In welche Bucht lockst du die Enten?' }],
      ende: 'schwimmen',
    },
    {
      id: 'T2', name: 'Über den Graben', platz: 'teich', gewand: 'T2', zwilling: [],
      gaeste: [0, 4],
      anlass: ['Der Graben ist zu breit zum Springen. Wir legen einen Stock darüber.', 'Auf der anderen Seite blühen Blumen. Wie kommen wir hinüber?'],
      reihenfolgen: [
        ['T2.ordnen', 'T2.stock', 'T2.schritte'],
        ['T2.schritte', 'T2.ordnen', 'T2.stock'],
      ],
      eltern: {
        satz: 'Länger, kürzer, gleich lang: Messen beginnt mit Nebeneinanderlegen.',
        vorschlag: 'Sammeln Sie Stöcke und lassen Sie Ihr Kind sie der Länge nach ordnen.',
      },
      schritte: [
        { id: 'T2.stock', was: 'Welcher Stock reicht über den Graben?', fragen: ['G1·Ma', 'G1·Er', 'G1·Vo', 'G1·Pr'], baustein: 'nebeneinander', noetig: true },
        { id: 'T2.ordnen', was: 'Die Stöcke der Länge nach legen, damit wir den richtigen schnell finden.', fragen: ['G2·Ma'], baustein: 'nebeneinander' },
        { id: 'T2.schritte', was: 'Wie viele Schritte breit ist der Graben? Fußspuren zeigen es.', fragen: ['G5·An'], baustein: 'nebeneinander' },
        { id: 'T2.zahlen', was: 'Am Weg liegen Steine mit den Zahlen elf bis zwanzig.', fragen: ['E3·Er', 'E3·Vo', 'E3·An'], baustein: 'bahn' },
        { id: 'T2.zweier', was: 'Über die Zahlensteine rückwärts oder in Zweierschritten.', fragen: ['E4·Ma', 'E4·Pr'], baustein: 'bahn' },
        { id: 'T2.kaefer', was: 'Ein Käfer krabbelt über Steine: geradeaus, links, rechts.', fragen: ['E9·Ma', 'E9·Vo', 'E9·Pr'], baustein: 'bahn' },
      ],
      offen: [],
      ende: 'hinueber',
    },

    // ——— Bach mit Brücke (Wegstation zwischen Picknick und Spielplatz) ———
    {
      id: 'W1', name: 'Brücke bauen', platz: 'bach', gewand: 'W1', zwilling: ['P5'],
      gaeste: [0, 4],
      anlass: ['Das Hochwasser hat Steine weggespült. Ich hole den Werkzeugkasten.', 'Die Brücke bekommt ein neues Stück. Hier ist der Bauplan.'],
      eltern: {
        satz: 'Nach Plan bauen übt Muster, Formen und Messen auf einmal.',
        vorschlag: 'Bauen Sie mit Klötzen nach einem gezeichneten Plan und fragen Sie: „Welcher Stein kommt jetzt?“',
      },
      schritte: [
        { id: 'W1.sortieren', was: 'Die Steine aus dem Werkzeugkasten werden sortiert.', fragen: ['M1·Er'], baustein: 'reihe', teil: 'gelaender' },
        { id: 'W1.nachlegen', was: 'Das Geländer nach dem Bauplan nachlegen.', fragen: ['M2·Ma', 'M2·Pr'], baustein: 'reihe', teil: 'gelaender', stufe: [1, 2] },
        { id: 'W1.fortsetzen', was: 'Der Plan zeigt nur den Anfang und „so weiter“.', fragen: ['M3·Ma', 'M3·Er', 'M3·Vo', 'M3·Pr', 'M5·Ma', 'M5·Er', 'M5·Vo', 'M5·Pr'], baustein: 'reihe', teil: 'gelaender', stufe: [2] },
        { id: 'W1.luecke', was: 'Ein Stein fehlt oder sitzt falsch. Ohne Bauplan: Welche Latte sitzt falsch?', fragen: ['M4·Ma', 'M4·Er', 'M4·Pr', 'M4·An'], baustein: 'reihe', teil: 'gelaender', stufe: [2] },
        { id: 'W1.material', was: 'Die roten Steine sind alle. Wir nehmen andere.', fragen: ['M6·Ma', 'M6·Pr', 'M6·An'], baustein: 'reihe', teil: 'gelaender', stufe: [2] },
        { id: 'W1.kern', was: 'Welches Stück kommt im Geländer immer wieder?', fragen: ['M7·Ma', 'M7·Er', 'M7·Pr', 'M7·An'], baustein: 'reihe', teil: 'gelaender', stufe: [2] },
        { id: 'W1.formen', was: 'Der Plan zeigt nur Formen. Welcher Stein passt?', fragen: ['R4·Er', 'R4·Pr'], baustein: 'reihe', teil: 'gelaender', stufe: [1] },
        { id: 'W1.zusammen', was: 'Die Lücke ist nur als Umriss da. Zwei Steine füllen sie.', fragen: ['R5·Ma', 'R5·Vo', 'R5·Pr', 'R5·An'], baustein: 'reihe', teil: 'gelaender', stufe: [1] },
        { id: 'W1.drehen', was: 'Der Stein passt, wenn man ihn dreht.', fragen: ['R6·Ma', 'R6·Er', 'R6·Vo', 'R6·Pr'], baustein: 'reihe', teil: 'gelaender', stufe: [1] },
        { id: 'W1.punkte', was: 'Die Steine haben Punkte oder Ziffern.', fragen: ['Z13·Er', 'Z20·Pr'], baustein: 'reihe', teil: 'gelaender', stufe: [3] },
        { id: 'W1.wackelt', was: 'Ein Stein wackelt. Es ist der dritte.', fragen: ['Z11·Er'], baustein: 'reihe', teil: 'gelaender' },
        { id: 'W1.messen', was: 'Wie viele Bretter lang ist die Lücke?', fragen: ['G5·Ma', 'G5·Er', 'G5·Vo', 'G5·Pr'], baustein: 'nebeneinander', teil: 'boden' },
        { id: 'W1.weiter', was: 'Vier Bretter liegen schon. Die anderen kommen dazu, und die Eule zählt weiter.', fragen: ['Z18·Ma', 'Z18·Vo'], baustein: 'bahn', teil: 'boden' },
        { id: 'W1.brett', was: 'Reicht das Brett über die Lücke?', fragen: ['G1·Vo'], baustein: 'nebeneinander', teil: 'boden' },
        { id: 'W1.bretter', was: 'Auf der fertigen Brücke: Ich bin auf dem vierten Brett, du auf dem siebten.', fragen: ['Z10·Er', 'Z10·An'], baustein: 'bahn', teil: 'boden' },
        { id: 'W1.lang', was: 'Die lange Brücke hat viele Bretter. Die Eule zählt sie.', fragen: ['Z21·Pr'], baustein: 'bahn', teil: 'boden', raeume: [20] },
        { id: 'W1.treppe', was: 'Die Treppe aus Pfosten, der Höhe nach.', fragen: ['G2·Ma', 'G2·Er', 'G2·Pr', 'G2·An'], baustein: 'nebeneinander', teil: 'treppe' },
      ],
      offen: [],
      ende: 'hinueber',
    },

    // ——— Zuhause ———
    {
      id: 'H1', name: 'Essen zu Hause', platz: 'zuhause', gewand: 'H1', zwilling: ['P1', 'P2a', 'P2b', 'P2c', 'P2d', 'PK'],
      raeume: [3, 5], gaeste: [1, 4],
      anlass: ['Es gibt Mittagessen. {Gaeste} essen mit.', 'Heute gibt es Kuchen. {Gast} kommt zu Besuch.'],
      reihenfolgen: [
        ['H1.teller', 'H1.stuehle', 'H1.klingel', 'H1.sitzt', 'H1.kuchen', 'H1.loeffel', 'H1.servietten', 'H1.saft'],
        ['H1.stuehle', 'H1.sitzt', 'H1.teller', 'H1.saft', 'H1.loeffel', 'H1.servietten', 'H1.klingel', 'H1.kuchen'],
      ],
      eltern: {
        satz: 'Beim Tischdecken zu Hause übt Ihr Kind dasselbe wie beim Picknick, nur in einem anderen Gewand.',
        vorschlag: 'Lassen Sie Ihr Kind die Stühle zählen: „Reichen sie für alle?“',
      },
      schritte: [
        { id: 'H1.teller', was: 'Die Teller stehen im Schrank. Wie viele holen wir?', fragen: ['Z5·An', 'Z6·Vo'], baustein: 'verteilen', folge: 'H1.fehlen', noetig: true },
        { id: 'H1.stuehle', was: 'Reichen die Stühle für alle? Wie viele fehlen?', fragen: ['Z8·An', 'Z19·An'], baustein: 'verteilen', folge: 'H1.fehlen' },
        { id: 'H1.klingel', was: 'Es klingelt, noch jemand kommt.', fragen: ['Z9·An'], baustein: 'verteilen', kommen: true },
        { id: 'H1.sitzt', was: 'Ein Teil sitzt schon. Wie viele kommen noch?', fragen: ['Z15·An', 'Z16·An'], baustein: 'verteilen' },
        { id: 'H1.kuchen', was: 'Der Kuchen wird gerecht geteilt.', fragen: ['Z12·Ma', 'Z12·Vo'], baustein: 'verteilen' },
        { id: 'H1.loeffel', was: 'Der Löffel liegt rechts neben dem Teller.', fragen: ['R3·Ma', 'R3·Er', 'R3·Pr'], baustein: 'verteilen' },
        { id: 'H1.servietten', was: 'Runde Teller, eckige Servietten.', fragen: ['R4·An'], baustein: 'verteilen' },
        { id: 'H1.saft', was: 'Saft zum Essen: In welchem Glas ist mehr? Und nach dem Umschütten?', fragen: ['G4·Er', 'G4·Vo', 'G4·Pr'], baustein: 'nebeneinander' },
        { id: 'H1.uhr', was: 'Die Küchenuhr: Wie viel Uhr ist es, wann kommen die Nachbarn?', fragen: ['E11·Er', 'E11·Vo', 'E11·Pr'], baustein: 'reihe' },
        { id: 'H1.fehlen', was: 'Einer hat keinen Stuhl. Wie viele fehlen?', fragen: ['Z19·An'], baustein: 'verteilen', nurFolge: true },
      ],
      offen: [{ id: 'H1.nachbarn', satz: 'Wer sitzt neben wem?' }],
      ende: 'essen',
    },
    {
      id: 'H2', name: 'Kinderzimmer aufräumen', platz: 'zuhause', gewand: 'H2', zwilling: ['P4'],
      gaeste: [0, 4],
      anlass: ['Gleich kommt Besuch. Der Boden muss frei sein.', 'Im Kinderzimmer liegt alles herum. Wir räumen zusammen auf.'],
      reihenfolgen: [
        ['H2.kisten', 'H2.box', 'H2.buecher', 'H2.lage', 'H2.wo', 'H2.gesehen', 'H2.stimmt'],
        ['H2.lage', 'H2.buecher', 'H2.kisten', 'H2.box', 'H2.gesehen', 'H2.stimmt', 'H2.wo'],
      ],
      eltern: {
        satz: 'Aufräumen ist Sortieren: Was gehört zusammen?',
        vorschlag: 'Fragen Sie beim Aufräumen: „Wohin gehören die Autos, wohin die Bücher?“',
      },
      schritte: [
        { id: 'H2.kisten', was: 'Spielsachen nach Art in die Kisten.', fragen: ['M1·Ma', 'M1·An'], baustein: 'verteilen' },
        { id: 'H2.box', was: 'Klötze in die Formsortierbox, manche nur gedreht.', fragen: ['R4·Er', 'R6·Ma', 'R6·Er'], baustein: 'reihe' },
        { id: 'H2.buecher', was: 'Die Bücher kommen der Größe nach ins Regal.', fragen: ['G2·Ma', 'G2·An'], baustein: 'nebeneinander' },
        { id: 'H2.lage', was: 'Der Ball unter das Bett, der Teddy zwischen die Kissen.', fragen: ['R1·Ma', 'R2·Ma'], baustein: 'verteilen' },
        // Verstecken: Der Gast versteckt sich. Die drei Fragen kamen aus „Krümel versteckt sich“ (U1).
        { id: 'H2.wo', was: 'Der Gast hat sich versteckt. Zeig, wo er ist.', fragen: ['R1·Er', 'R2·Er'], baustein: 'verteilen' },
        { id: 'H2.gesehen', was: 'Die Eule sagt, wo sie etwas sieht. Wo schauen wir nach?', fragen: ['R1·An', 'R2·An'], baustein: 'verteilen' },
        { id: 'H2.stimmt', was: 'Er ist hinter dem Vorhang, meint die Eule.', fragen: ['R1·Pr', 'R2·Pr'], baustein: 'verteilen' },
        { id: 'H2.geld', was: 'Aus dem Sparschwein ist Geld gefallen. Wie viel ist es?', fragen: ['E10·Er', 'E10·Vo', 'E10·Pr'], baustein: 'verteilen' },
        { id: 'H2.glas', was: 'Ein Glas mit Murmeln: Was kommt sicher, was kann kommen?', fragen: ['E13·Er', 'E13·Vo', 'E13·Pr'], baustein: 'nebeneinander' },
      ],
      offen: [{ id: 'H2.zuerst', satz: 'Was räumen wir zuerst auf?' }],
      ende: 'spielen',
    },
    {
      id: 'H3', name: 'Eier für den Kuchen', platz: 'zuhause', gewand: 'H3', zwilling: ['P6'],
      raeume: [10], gaeste: [0, 4],
      anlass: ['Wir backen einen Kuchen. Das Rezept zeigt, wie viele Eier es braucht.', 'Heute wird gebacken. Der Eierkarton steht schon bereit.'],
      reihenfolgen: [
        ['H3.holen', 'H3.noch', 'H3.schuessel', 'H3.reichen', 'H3.neu', 'H3.zweiter', 'H3.zerlegen', 'H3.schwer'],
        ['H3.noch', 'H3.zerlegen', 'H3.reichen', 'H3.holen', 'H3.schuessel', 'H3.schwer', 'H3.neu', 'H3.zweiter'],
      ],
      eltern: {
        satz: 'Der Eierkarton mit zehn Plätzen zeigt große Zahlen auf einen Blick.',
        vorschlag: 'Lassen Sie Ihr Kind beim Backen die Eier abzählen und fragen Sie, wie viele im Karton bleiben.',
      },
      schritte: [
        { id: 'H3.holen', was: 'So viele Eier holen, wie das Rezept zeigt.', fragen: ['Z5·An', 'Z20·An'], baustein: 'verteilen', noetig: true },
        { id: 'H3.noch', was: 'Wie viele sind noch im Karton?', fragen: ['Z6·Er', 'Z13·Pr'], baustein: 'verteilen' },
        { id: 'H3.schuessel', was: 'Zwei kommen in die Schüssel. Wie viele bleiben? Oder: So viele hineinlegen, dass noch zwei liegen.', fragen: ['Z17·An', 'Z17·Ma'], baustein: 'verteilen', kommen: true },
        { id: 'H3.reichen', was: 'Reichen die Eier für das Rezept?', fragen: ['Z8·An'], baustein: 'verteilen', folge: 'H3.fehlen' },
        { id: 'H3.fehlen', was: 'Es reicht nicht. Wie viele fehlen?', fragen: ['Z15·An', 'Z19·An'], baustein: 'verteilen', nurFolge: true },
        { id: 'H3.neu', was: 'Ein neuer Karton kommt dazu. Wie viele sind es zusammen? Oder: So viele dazuholen, dass es genug sind.', fragen: ['Z16·An', 'Z16·Er', 'Z16·Ma'], baustein: 'verteilen', kommen: true },
        { id: 'H3.zerlegen', was: 'Die Eier kommen aus zwei Kartons: drei und zwei sind fünf.', fragen: ['Z14·Ma', 'Z14·Er', 'Z14·Vo', 'Z14·Pr'], baustein: 'verteilen', raeume: [3, 5, 10] },
        { id: 'H3.zweiter', was: 'Zwei Kartons zusammen: Die Eule zählt alle Eier.', fragen: ['Z21·Ma'], baustein: 'verteilen', raeume: [20] },
        { id: 'H3.schwer', was: 'Beim Aufräumen: Was ist schwerer zu tragen, der Eierkarton oder das Rezept?', fragen: ['G3·An', 'G3·Pr'], baustein: 'nebeneinander' },
        { id: 'H3.zehner', was: 'Ein voller Karton und ein halber: Wie viele Eier sind es?', fragen: ['E1·Er', 'E1·Vo', 'E1·Pr'], baustein: 'verteilen' },
        { id: 'H3.zehn', was: 'Wie viele Eier fehlen, bis der Karton voll ist?', fragen: ['E2·Er', 'E2·Vo', 'E2·Pr'], baustein: 'verteilen' },
        { id: 'H3.uhr', was: 'Der Kuchen braucht eine Stunde. Wie viel Uhr ist es dann?', fragen: ['E11·Er', 'E11·Vo', 'E11·Pr'], baustein: 'reihe' },
      ],
      offen: [{ id: 'H3.aufschlagen', satz: 'Wer schlägt die Eier auf?' }],
      ende: 'backen',
    },

    // ——— Überall ———
    {
      id: 'U1', name: 'Krümel versteckt sich', ueberall: true, gewand: 'U1', zwilling: [],
      gaeste: [1, 4],
      anlass: ['Die Maus Krümel hat einen Keks stibitzt. Wo ist sie?', '{Gast} sucht Krümel. Sie hat sich versteckt.'],
      reihenfolgen: [
        ['U1.wo', 'U1.gesehen', 'U1.stimmt', 'U1.korb'],
        ['U1.gesehen', 'U1.wo', 'U1.korb', 'U1.stimmt'],
      ],
      eltern: {
        satz: 'Auf, unter, neben, hinter: Lagewörter helfen beim Beschreiben und Rechnen.',
        vorschlag: 'Verstecken Sie ein Kuscheltier und beschreiben Sie, wo es ist: „Es sitzt hinter dem Sofa.“',
      },
      schritte: [
        { id: 'U1.wo', was: 'Ein Gast fragt, wo Krümel ist.', fragen: ['R1·Er', 'R2·Er'], baustein: 'verteilen' },
        { id: 'U1.gesehen', was: 'Die Eule sagt, wo sie Krümel gesehen hat.', fragen: ['R1·An', 'R2·An'], baustein: 'verteilen' },
        { id: 'U1.korb', was: 'Krümel soll mit. Setz sie in den Korb.', fragen: ['R1·Ma', 'R2·Ma'], baustein: 'verteilen' },
        { id: 'U1.stimmt', was: 'Sie sitzt hinter dem Baum, meint die Eule.', fragen: ['R1·Pr', 'R2·Pr'], baustein: 'verteilen' },
      ],
      offen: [],
      ende: 'gefunden',
    },

    // ——— Baumhaus (geheim) ———
    {
      id: 'B1', name: 'Baumhaus: erst aufräumen', platz: 'baumhaus', gewand: 'B1', zwilling: [],
      raeume: [3, 5, 10], gaeste: [0, 0],
      anlass: ['Der Boden liegt voll. So können wir nicht spielen.', 'Hier sieht es ja aus! Erst räumen wir auf.'],
      eltern: {
        satz: 'Vor dem Spielen aufräumen: Sortieren und Lagewörter ganz nebenbei.',
        vorschlag: 'Fragen Sie vor dem Spielen: „Welche Kiste gehört unter das Bett?“',
      },
      schritte: [
        { id: 'B1.kisten', was: 'Kugeln, Karten und Perlen in ihre Kisten.', fragen: ['M1·Ma', 'M1·Er', 'M1·An'], baustein: 'verteilen' },
        { id: 'B1.regal', was: 'Die Kisten ins Regal und unter das Bett.', fragen: ['R1·Ma', 'R2·Ma'], baustein: 'verteilen' },
        { id: 'B1.kugel', was: 'Eine Kugel fehlt.', fragen: ['Z15·Er'], baustein: 'verteilen' },
      ],
      offen: [],
      ende: 'spielen',
    },
    {
      id: 'B2', name: 'Baumhaus: spielen und danach', platz: 'baumhaus', gewand: 'B2', zwilling: [],
      raeume: [3, 5, 10], gaeste: [0, 0],
      anlass: ['Ein Spiel gegen mich? Danach räumen wir zusammen weg.', 'Was spielen wir heute? Danach gehört alles zurück.'],
      eltern: {
        satz: 'Nach dem Spiel ein kurzes Gespräch: Wer hat mehr, wie viele mehr?',
        vorschlag: 'Fragen Sie nach einem Spiel: „Wer hat mehr Karten? Wie viele mehr?“',
      },
      schritte: [
        { id: 'B2.paare', was: 'Wer hat mehr Paare?', fragen: ['Z8·Er'], baustein: 'verteilen' },
        { id: 'B2.mehr', was: 'Wie viele Paare mehr?', fragen: ['Z19·Er'], baustein: 'verteilen' },
        { id: 'B2.geklaut', was: 'Wie viele Perlen hat die Eule geklaut?', fragen: ['Z17·Vo'], baustein: 'verteilen' },
        { id: 'B2.zurueck', was: 'Die Kugeln kommen zurück in den Automaten.', fragen: ['Z5·Ma'], baustein: 'verteilen', folge: 'B2.fehlt' },
        { id: 'B2.fehlt', was: 'Der Automat ist nicht voll. Wie viele fehlen?', fragen: ['Z15·An'], baustein: 'verteilen', nurFolge: true },
      ],
      offen: [{ id: 'B2.spiel', satz: 'Welches Spiel spielen wir?' }],
      ende: 'wegraeumen',
    },
  ],
};

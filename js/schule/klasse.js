// Die Klasse (docs/schule.md): die zehn Smileys der Eulenwelt mit eigener Art, die Eule als Lehrerin, was sie sagen,
// wie laut es wird und wer sich etwas leihen will. Der Ton ist trocken und frech, aus dem Schulalltag einer
// dritten Klasse. Rein: Zeit und Zufall kommen von außen.

// Jeder Mitschüler ist eines der zehn Smileys aus der Welt der Eule (js/besetzung.js), mit einer Art, die zu ihm
// passt. js/schule/bilder.js zeichnet sie mit denselben Figuren wie in der Vorschule.
export const MITSCHUELER = [
  { name: 'Fiete', figur: 'zauberer', art: 'vergisst alles' },
  { name: 'Ida', figur: 'koenigin', art: 'weiß alles' },
  { name: 'Kerem', figur: 'koch', art: 'hat immer Hunger' },
  { name: 'Lotta', figur: 'clown', art: 'malt heimlich' },
  { name: 'Ben', figur: 'schlafmuetze', art: 'ist müde' },
  { name: 'Malia', figur: 'sportlerin', art: 'spielt Fußball' },
  { name: 'Jonte', figur: 'smiley', art: 'macht Witze' },
  { name: 'Yusuf', figur: 'pirat', art: 'sammelt Karten' },
  { name: 'Pia', figur: 'taucherin', art: 'flüstert' },
  { name: 'Emil', figur: 'astronautin', art: 'zählt die Minuten' },
];
export const NAMEN = MITSCHUELER.map((m) => m.name);
// Die Lehrerin ist die Eule.
export const LEHRERIN = { name: 'Frau Eule', figur: 'eule' };

// Was die Mitschüler so vor sich hin sagen. Geredet wird in der Klasse nur über drei Dinge (docs/schule.md):
// Fußballkarten (Ronaldo oder Messi), Bleistifte und Radiergummis. Jeder hat dabei seine eigene Art.
export const GEMURMEL = {
  Fiete: ['Hat jemand meinen Bleistift gesehen? Er ist gelb. Und weg.', 'Wo ist mein Radiergummi? Gerade lag er noch hier.', 'Ich hatte einen Ronaldo. Oder war es Messi? Egal, er ist weg.'],
  Ida: ['Ronaldo oder Messi, das kann man ausrechnen. Mit Toren.', 'Ein Bleistift muss spitz sein. Sonst ist es ein Stock.', 'Mein Radiergummi ist noch fast neu. Ich mache ja kaum Fehler.'],
  Kerem: ['Mein Radiergummi riecht nach Erdbeere. Jetzt hab ich Hunger.', 'Ich tausche meinen Ronaldo gegen einen Keks. Sofort.', 'Mein Bleistift hat Bissspuren. Das war ich nicht. Also, fast nicht.'],
  Lotta: ['Ich male mit dem Bleistift nur Hilfslinien. Mit Ohren.', 'Mein Radiergummi heißt Rudi. Er hat heute viel zu tun.', 'Ich male Messi gerade einen Schnurrbart.'],
  Ben: ['Mein Bleistift ist auch müde. Er liegt schon.', 'Ich hab Ronaldo unter dem Kissen. Für schöne Träume.', 'Der Radiergummi ist so weich. Ich könnte darauf schlafen.'],
  Malia: ['Ronaldo oder Messi? Ich bin für mich selbst.', 'Mit einem Radiergummi kann man super Elfmeter üben.', 'Zwei Bleistifte sind ein Tor. Ich brauche nur noch einen Ball.'],
  Jonte: ['Warum ging der Bleistift zum Arzt? Er war so stumpf.', 'Was ist klein und macht alle Fehler weg? Ein Radiergummi. Oder die Pause.', 'Wer schießt mehr Tore als Ronaldo? Ronaldo mit zwei Bällen.'],
  Yusuf: ['Ich hab Messi in Glitzer. Wer will tauschen?', 'Tausche Ronaldo gegen zwei Radiergummis. Oder drei.', 'Ich verleihe auch Bleistifte. Gegen eine Karte.'],
  Pia: ['Ich weiß, wer heimlich einen Messi hat. Ich sag es aber nicht.', 'Mein Bleistift hat ein Geheimfach.', 'Ich hab einen Radiergummi, der Geheimschrift wegmacht.'],
  Emil: ['Ich hab vierundachtzig Karten. Ronaldo ist Nummer siebzehn.', 'Mein Bleistift ist noch neun Zentimeter lang. Ich hab gemessen.', 'Ich hab heute schon elfmal radiert. Ich zähle mit.'],
};

// Die Lehrerin sagt nur das Nötigste.
export const LEHRERIN_SAGT = {
  tafel: ['Heute übt ihr Seite {a} und Seite {b}.', 'Bitte Seite {a} und dann Seite {b}. Wer fertig ist, ist fertig.'],
  tafelNeu: ['Zuerst übt ihr Seite {a}. Auf Seite {b} kommt dann etwas Neues.', 'Erst Seite {a}, dann lernt ihr auf Seite {b} etwas Neues.'],
  tafelUeben: ['Seite {a} üben wir noch einmal, das sitzt noch nicht ganz. Dann Seite {b}.', 'Zuerst noch einmal Seite {a}, damit das sitzt. Dann Seite {b}.'],
  tafelStern: ['Heute ist eine Sternseite dabei: Das ist schon Stoff aus Klasse 4. Probier es einfach.', 'Seite {s} hat einen Stern: Das kommt eigentlich erst in Klasse 4.'],
  // Die Fehlerseite: Aufgaben, die beim letzten Mal auch nach drei Abgaben nicht gestimmt haben.
  tafelFehler: ['Auf Seite {f} stehen Aufgaben von neulich. Die probiert ihr noch einmal.', 'Seite {f} kennt ihr schon: Aufgaben von neulich, noch einmal zum Probieren.'],
  // Eine Seite ist ganz fertig, Frau Eule legt auf ihren Platz eine neue.
  nachlegen: ['Seite {a} ist fertig. Dafür gibt es jetzt Seite {b}.', 'Seite {a} ist erledigt. Neu an der Tafel: Seite {b}.'],
  nachlegenNeu: ['Seite {a} ist fertig. Auf Seite {b} kommt jetzt etwas Neues.', 'Seite {a} ist erledigt. Dafür lernt ihr auf Seite {b} etwas Neues.'],
  nachlegenFehler: ['Seite {a} ist fertig. Auf Seite {b} stehen Aufgaben von neulich, noch einmal zum Probieren.', 'Seite {a} ist erledigt. Neu ist Seite {b}: Aufgaben von neulich, noch einmal.'],
  // Die Fehlerseite ist fertig, und es gibt gerade nichts nachzuholen: Ihr Platz bleibt leer.
  fertig: ['Seite {a} ist fertig. Die anderen Seiten bleiben an der Tafel.', 'Seite {a} ist erledigt. Weiter geht es mit den anderen Seiten.'],
  nachlegenStern: ['Seite {a} ist fertig. Seite {b} hat einen Stern: Das ist schon Stoff aus Klasse 4.', 'Seite {a} ist erledigt. Neu ist Seite {b}, eine Sternseite aus Klasse 4.'],
  ruhe: ['Ruhe bitte. Ich höre euch bis hierher.', 'So. Jetzt ist bitte wieder Ruhe.', 'Ich warte, bis es leise ist.', 'Ruhe bitte. Die Aufgaben lösen sich nicht von allein.',
    'Ruhe bitte. Ich bin eine Eule. Ich höre sogar eine Maus flüstern.', 'Ich kann meinen Kopf ganz herumdrehen. Ich sehe alles. Ruhe bitte.'],
  // Wer fragen will, während es still sein soll.
  jetztNicht: ['Jetzt nicht. Ich habe um Ruhe gebeten, und Eulen vergessen so etwas nie.', 'Erst rechnen, dann reden. So ist das bei Frau Eule.', 'Fragen gern. Aber nach der Ruhe. Ich zähle mit.'],
  korrektur: { 1: ['Sehr gut.', 'Stark.'], 2: ['Gut gemacht.', 'Gut.'], 3: ['Befriedigend. Lies die Aufgaben genau.', 'Geht noch besser. Lies genau, was gefragt ist.'], 4: ['Ausreichend. Schau dir die Fehler an.', 'Da üben wir noch.'], 5: ['Das üben wir noch einmal.', 'Schau dir die Fehler in Ruhe an.'], 6: ['Das üben wir noch einmal.', 'Schau dir die Fehler in Ruhe an.'] },
  pause: ['Pause. Raus mit euch.', 'Es hat geklingelt. Pause.', 'Es hat geklingelt. Raus mit euch, bevor ich es mir anders überlege.'],
  pauseEnde: ['Die Pause ist vorbei. Zurück an die Plätze.', 'Es hat geklingelt. Weiter geht es mit Mathe.', 'Pause vorbei. Karten weg, Hefte raus.'],
  zeitUm: ['Für heute ist die Schulzeit um. Wer noch an einer Seite sitzt, macht sie fertig.', 'Die Zeit für heute ist um. Die Seite im Heft darf noch fertig werden.'],
  ende: ['Die Stunde ist vorbei. Bis zum nächsten Mal.', 'Für heute ist Schluss. Tschüss.', 'Für heute ist Schluss. Hausaufgabe für Ben: gut schlafen.'],
};

// Jemand fragt das Kind etwas, mit einer der drei Fragen. Bei Bleistift und Radiergummi hängt die Antwort davon
// ab, was das letzte Mal passiert ist.
export const LEIHEN = {
  dinge: ['Bleistift', 'Radiergummi', 'Karten'],
  bitte: {
    Bleistift: ['Darf ich bitte deinen Bleistift?'],
    Radiergummi: ['Hast du einen Radiergummi?'],
    Karten: ['Hast du Ronaldo oder Messi?'],
  },
  nochmal: ['Ich schon wieder. Letztes Mal hat es ja geklappt.', 'Du warst letztes Mal so nett.'],
  nachNein: ['Letztes Mal hast du Nein gesagt. Ich frag trotzdem.', 'Vielleicht ist heute ein Ja-Tag.'],
  ja: ['Danke! Du kriegst ihn gleich zurück. Wahrscheinlich.', 'Danke. Du bist echt okay.', 'Danke. Ich pass auf ihn auf. Versprochen.'],
  nein: ['Okay. Dann frag ich jemand anderen.', 'Verstehe. Ich radiere einfach mit dem Finger.', 'Schon gut. Ich schreib dann einfach nichts falsch.'],
  zurueck: ['Hier, zurück. Er ist jetzt ein bisschen kleiner.', 'Danke nochmal. Hier ist er wieder.'],
  // Was das Kind auf die Frage nach den Karten antworten kann, und was der Mitschüler dazu sagt.
  karten: {
    Ronaldo: ['Ronaldo! Den suche ich schon ewig. Zeigst du ihn mir in der Pause?', 'Ronaldo ist gut. Aber Messi ist kleiner. Passt besser in die Tasche.'],
    Messi: ['Messi! Den hab ich doppelt. Wollen wir mal tauschen?', 'Messi ist super. Der schießt sogar im Schlaf Tore.'],
    Keinen: ['Keinen? Dann schenk ich dir einen Torwart. Davon hab ich zu viele.', 'Macht nichts. Dann bist du der Einzige ohne. Das ist auch selten.'],
  },
};
// Was das Kind sagt, wenn es antwortet. Es spricht mit seiner eigenen Stimme.
export const KIND_SAGT = { ja: 'Ja, hier.', nein: 'Nein, tut mir leid.', Ronaldo: 'Ronaldo.', Messi: 'Messi.', Keinen: 'Keinen von beiden.' };

// Das Kind darf die Mitschüler etwas fragen (docs/schule.md): Es tippt ein Kind an und wählt eine der drei Fragen.
// Mehr Fragen gibt es nicht. Danach folgt ein kurzes Gespräch: Der Mitschüler antwortet nach seiner Art, das
// Kind sagt etwas dazu (mit seiner eigenen Stimme), der Mitschüler antwortet noch einmal.
export const FRAGEN = [
  { id: 'karten', text: 'Hast du Ronaldo oder Messi?' },
  { id: 'bleistift', text: 'Darf ich bitte deinen Bleistift?' },
  { id: 'radiergummi', text: 'Hast du einen Radiergummi?' },
];

// Je Mitschüler und Frage ein Gespräch: Mitschüler, Kind, Mitschüler. Das Kind fragt darin nichts mehr.
export const GESPRAECHE = {
  Fiete: {
    karten: ['Ronaldo. Glaube ich. Ich hab ihn so gut versteckt, dass ich ihn selbst nicht finde.', 'Vielleicht steckt er in deinem Mathebuch.', 'Mein Mathebuch liegt zu Hause. Dann macht Ronaldo heute wohl Hausaufgaben.'],
    bleistift: ['Klar. Moment. Ich hatte gerade noch einen. Er war gelb.', 'Du hast da was hinter dem Ohr.', 'Tatsächlich. Da war er den ganzen Tag. Hier, bitte.'],
    radiergummi: ['Ich hatte einen. Er ist in meiner Federmappe. Und die ist zu Hause.', 'Dann frag ich jemand anderen.', 'Warte. In meiner Tasche ist was Weiches. Nein, das ist mein Käsebrot.'],
  },
  Ida: {
    karten: ['Beide. Nach Nummern sortiert, in einer Mappe mit Register.', 'Ich finde Ronaldo besser.', 'Das kann man nicht finden, das muss man ausrechnen. Ich mach dir eine Tabelle.'],
    bleistift: ['Natürlich. Ich habe drei. Gespitzt und nach Länge sortiert.', 'Dann nehme ich den kürzesten.', 'Gute Wahl. Der hat am meisten Erfahrung.'],
    radiergummi: ['Ja. Aber ich brauche ihn kaum. Ich verschreibe mich selten.', 'Ich brauche ihn nur ganz kurz.', 'Gut. Bitte nur in eine Richtung radieren. Sonst krümelt es.'],
  },
  Kerem: {
    karten: ['Ronaldo. Ich hab ihn gegen ein halbes Käsebrot getauscht.', 'Ein halbes Brot für Ronaldo ist ziemlich billig.', 'Finde ich auch. Die andere Hälfte hab ich aber schon gegessen. Tauschen geht also nicht mehr.'],
    bleistift: ['Klar. Aber nicht drauf herumkauen. Da war schon jemand dran.', 'Der sieht aus wie ein Maiskolben.', 'Das war eine schwere Aufgabe. Beim Nachdenken krieg ich Hunger.'],
    radiergummi: ['Ja, einer riecht nach Banane. Ich hab schon reingebissen.', 'Bitte nicht noch mal reinbeißen.', 'Keine Sorge. Er schmeckt gar nicht nach Banane. Eher nach Radiergummi.'],
  },
  Lotta: {
    karten: ['Ich hab mir selbst einen gemalt. Messi mit Hut.', 'Der ist ja richtig gut.', 'Danke. Yusuf will ihn tauschen. Es gibt ihn ja nur einmal auf der Welt.'],
    bleistift: ['Ja, aber er malt nur Pferde. Rechnen kann er nicht.', 'Ich probier es trotzdem.', 'Pass auf. Aus deiner Acht wird gleich ein Schneemann. Mit Pferd.'],
    radiergummi: ['Ja. Er hat ein Gesicht und heißt Rudi.', 'Hallo, Rudi.', 'Er sagt Hallo zurück. Bitte radier nicht über sein Gesicht.'],
  },
  Ben: {
    karten: ['Ronaldo. Er liegt unter meinem Kopfkissen.', 'Unter dem Kissen wird er doch ganz platt.', 'Dafür träume ich jede Nacht von Fußball. Gestern hab ich ein Tor geschossen. Dann kam der Wecker.'],
    bleistift: ['Hier. Er ist ein bisschen stumpf. Wie ich am Morgen.', 'Danke. Ich spitz ihn dir an.', 'Super. Weck mich, wenn du fertig bist.'],
    radiergummi: ['Ja. Er ist ganz weich. Manchmal ist er mein Kissen.', 'Dafür ist er doch viel zu klein.', 'Stimmt. Mein Ohr hatte danach einen Abdruck. Rückwärts.'],
  },
  Malia: {
    karten: ['Beide. Und mich selbst. Ich hab mir eine eigene Karte gemacht.', 'Zeig mal deine Karte.', 'Malia, Kapitänin, zwei Tore gestern. Eins davon für die anderen. Das steht aber nicht drauf.'],
    bleistift: ['Klar. Aber nicht damit aufs Tor schießen. Das hab ich schon probiert.', 'Ich will damit nur rechnen.', 'Auch gut. Rechnen ist wie Fußball. Nur ohne Ball. Und ohne Tor.'],
    radiergummi: ['Ja. Er ist rund. Fast wie ein Ball.', 'Ich will damit aber radieren.', 'Schade. In der Pause schießen wir Elfmeter damit. Du bist im Tor.'],
  },
  Jonte: {
    karten: ['Ronaldo. Weißt du, warum er eine Leiter mitnimmt?', 'Sag es mir.', 'Weil er in die höchste Liga will. Danke, ich bin die ganze Woche hier.'],
    bleistift: ['Klar. Was sagt ein Bleistift zum anderen? Du siehst spitze aus.', 'Der Witz war ziemlich stumpf.', 'Dann spitz ihn an. Der Bleistift liegt ja jetzt bei dir.'],
    radiergummi: ['Ja. Weißt du, was er am liebsten macht? Fehler weglachen.', 'Du meinst wegradieren.', 'Bei meinen Witzen ist das dasselbe.'],
  },
  Yusuf: {
    karten: ['Beide. Ronaldo dreimal, Messi einmal in Glitzer. Willst du tauschen?', 'Ich hab nur einen Torwart.', 'Torwarte hab ich schon elf. Ich könnte eine ganze Mannschaft nur aus Torwarten machen.'],
    bleistift: ['Klar. Was gibst du mir dafür? Eine Karte reicht.', 'Ich geb ihn dir nach der Stunde zurück.', 'Auch gut. Aber dann leihe ich mir deinen Radiergummi. Ohne Zinsen.'],
    radiergummi: ['Ja. Ich tausch ihn gegen einen halben Ronaldo.', 'Eine Karte kann man nicht halbieren.', 'Weiß ich jetzt auch. Mein Bruder hat es probiert. Jetzt haben wir einen Ronaldo ohne Beine.'],
  },
  Pia: {
    karten: ['Ich hab Messi. Aber das ist geheim.', 'Ich verrate es keinem.', 'Gut. Er ist in meinem Schuh. Nach dem Sport riecht er ein bisschen nach Turnhalle.'],
    bleistift: ['Ja. Ich geb ihn dir ganz leise.', 'Danke. Ich nehme ihn auch ganz leise.', 'Oben ist ein Geheimfach. Was drin ist, flüstere ich dir in der Pause.'],
    radiergummi: ['Ja. Er macht sogar Geheimschrift weg.', 'Ich hab keine Geheimschrift.', 'Das sagen alle, die Geheimschrift haben.'],
  },
  Emil: {
    karten: ['Ronaldo. Ich hab genau vierundachtzig Karten. Er ist Nummer siebzehn.', 'Das sind ganz schön viele.', 'Und Yusuf braucht für einen Tausch drei Minuten und zwölf Sekunden. Ich hab gestoppt.'],
    bleistift: ['Ja. Er ist noch genau neun Zentimeter lang.', 'Ich bring ihn gleich zurück.', 'Bitte mit neun Zentimetern. Ich messe nach.'],
    radiergummi: ['Ja. Er hat schon dreihundertzwölf Fehler weggemacht.', 'Dann kommt jetzt einer dazu.', 'Dreihundertdreizehn. Ich schreib es auf.'],
  },
};

// Manchmal mischt sich ein anderes Kind ein, jedes auf seine Art, und auch nur über die drei Dinge.
export const EINWURF = {
  Fiete: 'Hat jemand meinen Bleistift gesehen? Oder meinen Radiergummi? Oder meinen Ronaldo?',
  Ida: 'Messi hat übrigens mehr Tore geschossen. Nur so als Info.',
  Kerem: 'Wenn hier Karten getauscht werden: Ich nehme auch Kekse.',
  Lotta: 'Ich kann euch einen Ronaldo malen. Mit Glitzer.',
  Ben: 'Redet ihr über Ronaldo? Ich hab gerade von ihm geträumt.',
  Malia: 'Ronaldo oder Messi ist egal. Hauptsache, ich bin im Sturm.',
  Jonte: 'Was macht ein Radiergummi beim Fußball? Er spielt in der Abwehr.',
  Yusuf: 'Ich hab beide, Ronaldo und Messi. Wer will tauschen?',
  Pia: 'Ich hab alles gehört. Ich sag es aber nicht weiter.',
  Emil: 'Dieses Gespräch dauert jetzt schon zwanzig Sekunden.',
};

// Frau Eule beendet jedes Gespräch während der Arbeit: streng, aber lustig. {name} ist das gefragte Kind. In der
// Pause redet sie nicht dazwischen.
export const SCHLUSS = {
  karten: ['{name}, Fußballkarten bleiben in der Tasche. Ich bin eine Eule, ich sehe auch die im Ärmel.', 'Ronaldo und Messi machen jetzt Pause. Ihr nicht. Zurück ins Heft.'],
  bleistift: ['Schön, dass ihr teilt. Jetzt bitte auch mit dem Heft.', '{name}, ein Bleistift ist zum Rechnen da. Nicht zum Erzählen.'],
  radiergummi: ['Radiert wird leise, {name}. Erzählt wird in der Pause.', 'Ein Radiergummi macht Fehler weg, aber kein Gerede. Zurück ins Heft.'],
};

// Ein ganzes Gespräch: wer was sagt, der Reihe nach. Die Frage selbst sagt das Kind; hier steht, was danach
// kommt. DU ist das Kind. Mit etwa jeder zweiten Frage mischt sich ein anderes Kind ein, nie das gefragte.
// In der Pause beendet Frau Eule das Gespräch nicht.
export const DU = 'Du';
export function gespraech(zufall, name, frage, { pause = false } = {}) {
  const [a, du, b] = GESPRAECHE[name][frage];
  const zeilen = [{ wer: name, satz: a }, { wer: DU, satz: du }, { wer: name, satz: b }];
  if (zufall() < 0.5) {
    const anderer = aus(zufall, NAMEN.filter((n) => n !== name));
    zeilen.push({ wer: anderer, satz: EINWURF[anderer] });
  }
  if (!pause) zeilen.push({ wer: LEHRERIN.name, satz: fuelle(aus(zufall, SCHLUSS[frage]), { name }) });
  return zeilen;
}

// Die Mitschüler reden auch untereinander nur über die drei Dinge: Mal sagt einer etwas vor sich hin, mal fragt
// einer einen anderen mit einer der drei Fragen, und der antwortet wie im Gespräch mit dem Kind.
export function plauderei(zufall, wer) {
  if (zufall() < 0.6) return [{ wer, satz: aus(zufall, GEMURMEL[wer]) }];
  const anderer = aus(zufall, NAMEN.filter((n) => n !== wer)), f = aus(zufall, FRAGEN);
  return [{ wer, satz: `${anderer}, ${f.text[0].toLowerCase()}${f.text.slice(1)}` }, { wer: anderer, satz: GESPRAECHE[anderer][f.id][0] }];
}

const aus = (zufall, l) => l[Math.floor(zufall() * l.length)];
export const fuelle = (satz, werte) => satz.replace(/\{(\w+)\}/g, (_, k) => String(werte[k] ?? ''));

// Der Lärm in der Klasse: Jeder Satz eines Mitschülers macht es lauter, mit der Zeit wird es von selbst leiser.
// Ab der Grenze bittet die Lehrerin um Ruhe, danach ist es eine Weile still.
// Nach einem Gespräch mit dem Kind ist es kürzer still, damit es bald wieder fragen kann.
export const LAERM = { proSatz: 1, leiserJeSekunde: 1 / 30, grenze: 2.5, stilleMs: 45000, stilleNachGespraechMs: 15000 };

export function neuerLaerm() {
  return { pegel: 0, zuletzt: 0, stillBis: 0, ruhe: 0 };
}

// Wie laut es jetzt ist (rein: ändert l).
export function abklingen(l, jetzt) {
  l.pegel = Math.max(0, l.pegel - ((jetzt - l.zuletzt) / 1000) * LAERM.leiserJeSekunde);
  l.zuletzt = jetzt;
  return l.pegel;
}

// Ein Mitschüler sagt etwas. Liefert, ob die Lehrerin jetzt um Ruhe bittet.
export function sagtWas(l, jetzt) {
  abklingen(l, jetzt);
  l.pegel += LAERM.proSatz;
  if (l.pegel >= LAERM.grenze) {
    l.pegel = 0;
    l.stillBis = jetzt + LAERM.stilleMs;
    l.ruhe += 1;
    return true;
  }
  return false;
}
export const darfReden = (l, jetzt) => jetzt >= l.stillBis;

// Wer etwas sagt: nicht zweimal hintereinander derselbe.
export function naechsterSprecher(zufall, vorher = null) {
  return aus(zufall, NAMEN.filter((n) => n !== vorher));
}
export const gemurmel = (zufall, name) => aus(zufall, GEMURMEL[name]);

// Ein Mitschüler fragt das Kind mit einer der drei Fragen. Höchstens einmal je Stunde; der Sitznachbar fragt
// meistens, sonst ein anderer. leihen ist schule.leihen. Bei den Karten zählt kein Ja oder Nein.
export function bitte(zufall, leihen, nachbar) {
  const wer = zufall() < 0.6 ? nachbar : aus(zufall, NAMEN);
  const ding = aus(zufall, LEIHEN.dinge);
  const vorher = ding === 'Karten' ? null : leihen[wer]?.zuletzt;
  const vorweg = vorher === 'ja' ? aus(zufall, LEIHEN.nochmal) : vorher === 'nein' ? aus(zufall, LEIHEN.nachNein) : null;
  return { wer, ding, satz: [vorweg, aus(zufall, LEIHEN.bitte[ding])].filter(Boolean).join(' ') };
}

// Was der Mitschüler sagt, wenn das Kind seine Karte nennt (Ronaldo, Messi oder Keinen).
export const kartenAntwort = (zufall, wahl) => aus(zufall, LEIHEN.karten[wahl]);

// Die Antwort merken. ja: true oder false. Liefert, was der Mitschüler darauf sagt. Nein ist in Ordnung.
export function antworte(zufall, leihen, wer, ja) {
  const m = (leihen[wer] ??= { ja: 0, nein: 0 });
  m[ja ? 'ja' : 'nein'] += 1;
  m.zuletzt = ja ? 'ja' : 'nein';
  return aus(zufall, ja ? LEIHEN.ja : LEIHEN.nein);
}

export const lehrerinSagt = (zufall, art, werte = {}) => fuelle(aus(zufall, LEHRERIN_SAGT[art]), werte);
// Was Frau Eule zu Beginn an der Tafel sagt. seiten: die offenen Seiten (schule.offen), normal, Stern, Fehler.
// Eine Sternseite sagt sie zuerst an, dann eine Fehlerseite, sonst die ersten zwei Seiten wie bisher.
export function tafelSatz(zufall, seiten) {
  const stern = seiten.find((x) => x.niveau >= 4), fehler = seiten.find((x) => x.warum === 'fehler');
  if (stern) return lehrerinSagt(zufall, 'tafelStern', { s: stern.nr });
  if (fehler) return lehrerinSagt(zufall, 'tafelFehler', { f: fehler.nr });
  const [sa, sb = sa] = seiten;
  return lehrerinSagt(zufall, sb.warum === 'neu' ? 'tafelNeu' : sa.warum === 'ueben' ? 'tafelUeben' : 'tafel', { a: sa.nr, b: sb.nr });
}

// Was Frau Eule sagt, wenn eine Seite fertig ist. neu: die Seiten, die sie dafür hinlegt (auch keine).
export function nachlegenSatz(zufall, fertig, neu) {
  const n = neu.find((x) => x.platz === fertig.platz) ?? neu[0];
  if (!n) return lehrerinSagt(zufall, 'fertig', { a: fertig.nr });
  const art = n.niveau >= 4 ? 'nachlegenStern' : n.warum === 'fehler' ? 'nachlegenFehler' : n.warum === 'neu' ? 'nachlegenNeu' : 'nachlegen';
  return lehrerinSagt(zufall, art, { a: fertig.nr, b: n.nr });
}

export const korrektur = (zufall, n) => aus(zufall, LEHRERIN_SAGT.korrektur[n]);
export const zurueckGeben = (zufall) => aus(zufall, LEIHEN.zurueck);

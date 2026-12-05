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

// Was die Mitschüler so vor sich hin sagen, während gearbeitet wird. Jeder hat seine eigene Art.
export const GEMURMEL = {
  Fiete: ['Hat jemand meinen Stift gesehen? Er ist gelb. Und weg.', 'Ich hab mein Heft vergessen. Also, zu Hause. Ganz bestimmt.', 'Moment. Welche Seite war das nochmal?'],
  Ida: ['Ich bin schon fertig. Nur so als Info.', 'Das ist doch voll einfach.', 'Man schreibt das mit Lineal. Steht da nicht, ist aber so.'],
  Kerem: ['Ich hab Hunger. Und es ist erst kurz nach acht.', 'Riecht hier jemand Pizza, oder bin das nur ich?', 'Wenn ich groß bin, erfinde ich Mathe, die man essen kann.'],
  Lotta: ['Ich male nicht. Ich mache Hilfslinien.', 'Die Null sieht aus wie ein Donut. Ich mal da mal Streusel drauf.', 'Mein Radiergummi riecht nach Erdbeere. Riech mal. Nein, doch nicht.'],
  Ben: ['Wenn ich die Augen zumache, sieht das aus wie Nachdenken, oder?', 'Ich bin wach. Fast.', 'Ich hab gestern bis neun gelesen. Ich bin quasi ein Erwachsener.'],
  Malia: ['Wer spielt in der Pause Fußball? Ich bin Kapitän.', 'Ich hab gestern zwei Tore geschossen. Eins davon für uns.', 'Wenn die Pause länger wäre, wäre ich Profi.'],
  Jonte: ['Warum war das Matheheft traurig? Es hatte zu viele Probleme.', 'Was ist ein Zahlenstrahl ohne Zahlen? Ein Strich mit Ambitionen.', 'Ich hab einen Witz über Null. Aber der bringt nichts.'],
  Yusuf: ['Ich hab die seltene Karte doppelt. Doppelt selten.', 'Tausche zwei Glitzerkarten gegen eine normale. War ein Scherz.', 'Wenn ich alle Karten habe, bin ich reich. Oder zumindest voll.'],
  Pia: ['Ich weiß was, was du nicht weißt. Ich sag es aber nicht.', 'Ich flüstere nur. Das zählt nicht als laut.', 'Die Uhr geht vor. Hat mir jemand geflüstert.'],
  Emil: ['Noch ein paar Minuten bis zur Pause. Ich zähle mit.', 'Die Uhr hier hängt. Ganz sicher.', 'Wenn jede Minute sechzig Sekunden hat, dauert das noch ewig.'],
};

// Die Lehrerin sagt nur das Nötigste.
export const LEHRERIN_SAGT = {
  tafel: ['Heute übt ihr Seite {a} und Seite {b}. Danach ist Pause.', 'Bitte Seite {a} und dann Seite {b}. Wer beides hat, darf in die Pause.'],
  tafelNeu: ['Zuerst übt ihr Seite {a}. Auf Seite {b} kommt dann etwas Neues.', 'Erst Seite {a}, dann lernt ihr auf Seite {b} etwas Neues. Danach ist Pause.'],
  tafelUeben: ['Seite {a} üben wir noch einmal, das sitzt noch nicht ganz. Dann Seite {b}.', 'Zuerst noch einmal Seite {a}, damit das sitzt. Dann Seite {b}.'],
  tafelStern: ['Heute ist eine Sternseite dabei: Das ist schon Stoff aus Klasse 4. Probier es einfach.', 'Seite {a} und Seite {b}. Eine davon hat einen Stern: Das kommt eigentlich erst in Klasse 4.'],
  ruhe: ['Ruhe bitte. Ich höre euch bis hierher.', 'So. Jetzt ist bitte wieder Ruhe.', 'Ich warte, bis es leise ist.', 'Ruhe bitte. Die Aufgaben lösen sich nicht von allein.',
    'Ruhe bitte. Ich bin eine Eule. Ich höre sogar eine Maus flüstern.', 'Ich kann meinen Kopf ganz herumdrehen. Ich sehe alles. Ruhe bitte.'],
  // Wer fragen will, während es still sein soll.
  jetztNicht: ['Jetzt nicht. Ich habe um Ruhe gebeten, und Eulen vergessen so etwas nie.', 'Erst rechnen, dann reden. So ist das bei Frau Eule.', 'Fragen gern. Aber nach der Ruhe. Ich zähle mit.'],
  korrektur: { 1: ['Sehr gut.', 'Stark.'], 2: ['Gut gemacht.', 'Gut.'], 3: ['Befriedigend. Lies die Aufgaben genau.', 'Geht noch besser. Lies genau, was gefragt ist.'], 4: ['Ausreichend. Schau dir die Fehler an.', 'Da üben wir noch.'], 5: ['Das üben wir noch einmal.', 'Schau dir die Fehler in Ruhe an.'], 6: ['Das üben wir noch einmal.', 'Schau dir die Fehler in Ruhe an.'] },
  pause: ['Pause. Raus mit euch.', 'Es hat geklingelt. Pause.', 'Es hat geklingelt. Raus mit euch, bevor ich es mir anders überlege.'],
  ende: ['Die Stunde ist vorbei. Bis zum nächsten Mal.', 'Für heute ist Schluss. Tschüss.', 'Für heute ist Schluss. Hausaufgabe für Ben: gut schlafen.'],
};

// Jemand will sich etwas leihen. Die Antwort hängt davon ab, was das letzte Mal passiert ist.
export const LEIHEN = {
  dinge: ['Bleistift', 'Radiergummi'],
  bitte: {
    Bleistift: ['Kann ich mal deinen Bleistift haben? Meiner ist abgebrochen. Also, ganz.', 'Hast du einen Bleistift für mich? Meiner ist irgendwie verschwunden.'],
    Radiergummi: ['Kann ich kurz deinen Radiergummi? Meiner ist … weg.', 'Leihst du mir deinen Radiergummi? Ich hab mich verschrieben. Zweimal.'],
  },
  nochmal: ['Ich schon wieder. Letztes Mal hat es ja geklappt.', 'Du warst letztes Mal so nett. Deshalb frag ich wieder.'],
  nachNein: ['Letztes Mal hast du Nein gesagt. Ich frag trotzdem.', 'Ich versuch es nochmal. Vielleicht ist heute ein Ja-Tag.'],
  ja: ['Danke! Du kriegst ihn gleich zurück. Wahrscheinlich.', 'Danke. Du bist echt okay.', 'Danke. Ich pass auf ihn auf. Versprochen.'],
  nein: ['Okay. Dann frag ich jemand anderen.', 'Verstehe. Ich radiere einfach mit dem Finger.', 'Schon gut. Ich schreib dann einfach nichts falsch.'],
  zurueck: ['Hier, zurück. Er ist jetzt ein bisschen kleiner.', 'Danke nochmal. Hier ist er wieder.'],
};

// Das Kind darf die Mitschüler etwas fragen (docs/schule.md): Es tippt ein Kind an und wählt eine der Fragen.
// Das Kind antwortet nach seiner Art, manchmal mischt sich ein anderes ein, und am Ende beendet Frau Eule das
// Gespräch, streng, aber lustig.
export const FRAGEN = [
  { id: 'pause', text: 'Was machst du in der Pause?' },
  { id: 'hilfe', text: 'Weißt du, wie Aufgabe drei geht?' },
  { id: 'essen', text: 'Was hast du heute zum Essen dabei?' },
  { id: 'gross', text: 'Was willst du werden, wenn du groß bist?' },
];

export const ANTWORTEN = {
  Fiete: {
    pause: 'Haben wir heute Pause? Das hab ich ganz vergessen.',
    hilfe: 'Aufgabe drei? Ich weiß nicht mal mehr, wo Aufgabe eins war.',
    essen: 'Ein Brot. Glaube ich. Oder es liegt zu Hause. Schon wieder.',
    gross: 'Das wusste ich gestern noch. Ganz sicher.',
  },
  Ida: {
    pause: 'Ich lese im Lexikon. Band zwei. Band eins kann ich schon.',
    hilfe: 'Natürlich. Aber dann lernst du ja nichts. Das wäre unfair von mir.',
    essen: 'Gurkensticks. Die sind gesund. Hab ich gelesen.',
    gross: 'Lehrerin. Dann darf ich immer recht haben. Offiziell.',
  },
  Kerem: {
    pause: 'Essen. Und danach überlegen, was ich als Nächstes esse.',
    hilfe: 'Nein. Aber ich weiß, was es heute zum Mittag gibt. Nudeln.',
    essen: 'Zwei Brote, einen Apfel und einen Keks. Also, jetzt nur noch den Apfel.',
    gross: 'Koch. Dann ist die Küche mein Klassenzimmer.',
  },
  Lotta: {
    pause: 'Ich male mit Kreide einen Drachen auf den Hof. So groß wie ein Bus.',
    hilfe: 'Ich hab neben die Aufgabe einen Hund gemalt. Frag den mal.',
    essen: 'Ein Brot mit Gesicht. Die Gurke ist der Mund.',
    gross: 'Malerin. Dann ist Malen keine Ausrede mehr, sondern Arbeit.',
  },
  Ben: {
    pause: 'Ich setz mich auf die Bank und mache die Augen zu. Das heißt Ausruhen.',
    hilfe: 'Ich war bei Aufgabe eins kurz weg. Sehr kurz. Zwanzig Minuten.',
    essen: 'Am liebsten hätte ich ein Kissen dabei. Essen geht aber auch.',
    gross: 'Ausgeschlafen. Das ist mein Traum.',
  },
  Malia: {
    pause: 'Fußball. Ich bin im Tor, im Sturm und Schiedsrichterin.',
    hilfe: 'Klar. Einfach aufs Tor schießen. Moment, das war Mathe? Dann nein.',
    essen: 'Eine Banane. Die essen die Profis in der Halbzeit.',
    gross: 'Fußballprofi. Und in der Halbzeit rechne ich die Tore zusammen.',
  },
  Jonte: {
    pause: 'Ich erzähle Witze. Die anderen lachen. Manchmal sogar über die Witze.',
    hilfe: 'Aufgabe drei kommt nach Aufgabe zwei. Bitte, gern geschehen.',
    essen: 'Ein Pausenbrot. Das hat aber gerade selbst Pause.',
    gross: 'Witzeerzähler. Frau Eule sagt, das bin ich schon. Leider.',
  },
  Yusuf: {
    pause: 'Karten tauschen. Ich hab heute drei Glitzerkarten dabei. Nicht weitersagen.',
    hilfe: 'Ich tausch dir die Lösung gegen eine Glitzerkarte.',
    essen: 'Ein Brot. Aber ich würde es sofort gegen eine Karte tauschen.',
    gross: 'Kartenkönig. Mit einem Schloss aus Karten.',
  },
  Pia: {
    pause: 'Das ist geheim. Nur so viel: Es hat mit dem Klettergerüst zu tun.',
    hilfe: 'Ja. Aber nur geflüstert. So leise, dass ich es selbst nicht höre.',
    essen: 'Das verrate ich nicht. Nur so viel: Es ist rund und rot.',
    gross: 'Geheimagentin. Das hast du jetzt aber nicht gehört.',
  },
  Emil: {
    pause: 'Ich zähle, wie lange sie dauert. Letztes Mal waren es fünfzehn Minuten und drei Sekunden.',
    hilfe: 'Nein. Aber in zwölf Minuten ist Pause.',
    essen: 'Ein Brot. Ich esse es genau um zehn Uhr. Keine Sekunde früher.',
    gross: 'Astronaut. Da oben zählt man rückwärts. Zehn, neun, acht, los!',
  },
};

// Die lustige Wendung: Ein anderes Kind mischt sich ein, jedes auf seine Art.
export const EINWURF = {
  Fiete: 'Worüber reden wir? Ich hab es schon wieder vergessen.',
  Ida: 'Eigentlich redet man im Unterricht gar nicht. Nur so als Info.',
  Kerem: 'Hat hier jemand Essen gesagt?',
  Lotta: 'Halt, nicht bewegen. Ich male euch gerade.',
  Ben: 'Ist schon Pause? Dann weckt mich bitte.',
  Malia: 'Ich spiel auch mit. Ich bin Kapitän.',
  Jonte: 'Dazu kenne ich einen Witz. Aber Frau Eule guckt schon.',
  Yusuf: 'Ich tausche die Antwort gegen eine Glitzerkarte.',
  Pia: 'Ich hab alles gehört. Ich flüstere es aber nicht weiter.',
  Emil: 'Dieses Gespräch dauert jetzt schon zwanzig Sekunden.',
};

// Frau Eule beendet jedes Gespräch: streng, aber lustig. {name} ist das gefragte Kind.
export const SCHLUSS = {
  pause: ['{name}, die Pause kommt nach der Arbeit. Ich bin eine Eule, ich weiß, wann Pause ist.', 'Über die Pause reden wir in der Pause. Jetzt wird gerechnet.'],
  hilfe: ['Helfen ist erlaubt, Vorsagen nicht. Ich höre jedes Flüstern, ich habe Federohren.', '{name}, wer erklärt, erklärt leise. Und jetzt zurück ins Heft.'],
  essen: ['Gegessen wird in der Pause. Auch nicht in Gedanken, {name}.', 'Hier wird nur Mathe gefuttert. Zurück ins Heft, bitte.'],
  gross: ['Was ihr werden wollt, ist schön. Bis dahin werdet ihr erst einmal fertig.', '{name}, große Pläne. Zuerst kommt die Seite im Heft.'],
};

// Ein ganzes Gespräch: wer was sagt, der Reihe nach. Die Frage selbst sagt das Kind; hier stehen die Antworten.
// Mit etwa jeder zweiten Frage mischt sich ein anderes Kind ein, nie das gefragte.
export function gespraech(zufall, name, frage) {
  const zeilen = [{ wer: name, satz: ANTWORTEN[name][frage] }];
  if (zufall() < 0.5) {
    const anderer = aus(zufall, NAMEN.filter((n) => n !== name));
    zeilen.push({ wer: anderer, satz: EINWURF[anderer] });
  }
  zeilen.push({ wer: LEHRERIN.name, satz: fuelle(aus(zufall, SCHLUSS[frage]), { name }) });
  return zeilen;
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

// Die Bitte um Bleistift oder Radiergummi. Höchstens eine je Stunde; der Sitznachbar fragt meistens, sonst ein
// anderer. leihen ist schule.leihen.
export function bitte(zufall, leihen, nachbar) {
  const wer = zufall() < 0.6 ? nachbar : aus(zufall, NAMEN);
  const ding = aus(zufall, LEIHEN.dinge);
  const vorher = leihen[wer]?.zuletzt;
  const vorweg = vorher === 'ja' ? aus(zufall, LEIHEN.nochmal) : vorher === 'nein' ? aus(zufall, LEIHEN.nachNein) : null;
  return { wer, ding, satz: [vorweg, aus(zufall, LEIHEN.bitte[ding])].filter(Boolean).join(' ') };
}

// Die Antwort merken. ja: true oder false. Liefert, was der Mitschüler darauf sagt. Nein ist in Ordnung.
export function antworte(zufall, leihen, wer, ja) {
  const m = (leihen[wer] ??= { ja: 0, nein: 0 });
  m[ja ? 'ja' : 'nein'] += 1;
  m.zuletzt = ja ? 'ja' : 'nein';
  return aus(zufall, ja ? LEIHEN.ja : LEIHEN.nein);
}

export const lehrerinSagt = (zufall, art, werte = {}) => fuelle(aus(zufall, LEHRERIN_SAGT[art]), werte);
export const korrektur = (zufall, n) => aus(zufall, LEHRERIN_SAGT.korrektur[n]);
export const zurueckGeben = (zufall) => aus(zufall, LEIHEN.zurueck);

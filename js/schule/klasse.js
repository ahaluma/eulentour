// Die Klasse (docs/schule.md): zehn Smileys mit eigenem Aussehen und eigener Art, die Lehrerin, was sie sagen,
// wie laut es wird und wer sich etwas leihen will. Der Ton ist trocken und frech, aus dem Schulalltag einer
// dritten Klasse. Rein: Zeit und Zufall kommen von außen.

// Aussehen: farbe des Gesichts, pulli, und ein Merkmal, das js/schule/bilder.js zeichnet.
export const MITSCHUELER = [
  { name: 'Fiete', farbe: '#ffd23f', pulli: '#3d8bd3', merkmal: 'kappe', art: 'vergisst alles' },
  { name: 'Ida', farbe: '#ffd84f', pulli: '#8e44ad', merkmal: 'zoepfe', art: 'weiß alles' },
  { name: 'Kerem', farbe: '#ffcf33', pulli: '#e9782f', merkmal: 'locken', art: 'hat immer Hunger' },
  { name: 'Lotta', farbe: '#ffda5c', pulli: '#5fae3a', merkmal: 'schleife', art: 'malt heimlich' },
  { name: 'Ben', farbe: '#ffd23f', pulli: '#7a8796', merkmal: 'strubbel', art: 'ist müde' },
  { name: 'Malia', farbe: '#ffcc2e', pulli: '#e23b36', merkmal: 'stirnband', art: 'spielt Fußball' },
  { name: 'Jonte', farbe: '#ffd84f', pulli: '#f2b23a', merkmal: 'zahnluecke', art: 'macht Witze' },
  { name: 'Yusuf', farbe: '#ffcf33', pulli: '#2f9e8f', merkmal: 'brille', art: 'sammelt Karten' },
  { name: 'Pia', farbe: '#ffda5c', pulli: '#e98aa0', merkmal: 'pony', art: 'flüstert' },
  { name: 'Emil', farbe: '#ffd23f', pulli: '#4a5bb5', merkmal: 'scheitel', art: 'zählt die Minuten' },
];
export const NAMEN = MITSCHUELER.map((m) => m.name);
export const LEHRERIN = { name: 'Frau Brandt', farbe: '#ffd23f', pulli: '#2f6f9f', merkmal: 'dutt' };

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
  ruhe: ['Ruhe bitte. Ich höre euch bis hierher.', 'So. Jetzt ist bitte wieder Ruhe.', 'Ich warte, bis es leise ist.', 'Ruhe bitte. Die Aufgaben lösen sich nicht von allein.'],
  korrektur: { 1: ['Sehr gut.', 'Stark.'], 2: ['Gut gemacht.', 'Gut.'], 3: ['Befriedigend. Lies die Aufgaben genau.', 'Geht noch besser. Lies genau, was gefragt ist.'], 4: ['Ausreichend. Schau dir die Fehler an.', 'Da üben wir noch.'], 5: ['Das üben wir noch einmal.', 'Schau dir die Fehler in Ruhe an.'], 6: ['Das üben wir noch einmal.', 'Schau dir die Fehler in Ruhe an.'] },
  pause: ['Pause. Raus mit euch.', 'Es hat geklingelt. Pause.'],
  ende: ['Die Stunde ist vorbei. Bis zum nächsten Mal.', 'Für heute ist Schluss. Tschüss.'],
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

const aus = (zufall, l) => l[Math.floor(zufall() * l.length)];
export const fuelle = (satz, werte) => satz.replace(/\{(\w+)\}/g, (_, k) => String(werte[k] ?? ''));

// Der Lärm in der Klasse: Jeder Satz eines Mitschülers macht es lauter, mit der Zeit wird es von selbst leiser.
// Ab der Grenze bittet die Lehrerin um Ruhe, danach ist es eine Weile still.
export const LAERM = { proSatz: 1, leiserJeSekunde: 1 / 30, grenze: 2.5, stilleMs: 45000 };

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

// Alle Sätze des Teichs, wörtlich nach docs/stationen.md. Der Name des Spielers steht nur in Fragen und
// Bitten an ihn. Platzhalter: {name} der Spieler, {n} und {Z} Zahlen, {a} und {b} zwei Teilmengen,
// {te} eine Ordnungszahl („dritte“).
import ERSTE_KLASSE from '../erstklasse-saetze.js';

import { gruppiere } from '../../skript/saetze.js';
import { KLEIN, GROSS, SCHULE } from './saetze-alter.js';

export default gruppiere({
  ...ERSTE_KLASSE,
  // ---------- T1 Teil 1: Ankommen, die Enten kommen
  'ankommen.A1': ['Da ist der Teich. Die Enten sind weit draußen.'], 'ankommen.A2': ['Ich sehe sie. Dort draußen schwimmen sie.'],
  'ankommen.A3': ['Ich habe Brot dabei.'], 'ankommen.A4': ['{Schau|Schaut}, sie kommen schon.'],
  'ankommen.B1': ['Wo sind denn die Enten?'], 'ankommen.B2': ['Dort draußen. {Warte|Wartet}, ich hole das Brot.'], 'ankommen.B3': ['Jetzt haben sie uns gesehen.'],
  'ankommen.C1': ['Ich mag den Teich. Hier ist es still.'], 'ankommen.C2': ['Die Enten haben bestimmt Hunger.'], 'ankommen.C3': ['Da kommen sie angeschwommen.'],

  // ---------- Teil 2: Die erste Frage
  'erste.A1': ['{du}Wie viele Enten sind da?'],
  'erste.B1': ['So viele Enten.'], 'erste.B2': ['{du}Wie viele sind es?'],
  'erste.C1': ['Ich muss wissen, wie viel Brot wir brauchen.'], 'erste.C2': ['{du}Wie viele Enten sind es?'],
  // Die Figur des Spielers sagt die Antwort, die das Kind antippt (js/stationen/picknick/teile/fragen.js).
  'erste.ich': ['{Z} Enten sind da.'], 'erste.ich1': ['Eine Ente ist da.'],
  'zaehlen.ich': ['Ich zähle sie.'], 'zaehlen.zahl': ['{Z}.'], 'zaehlen.sind': ['{Z} Enten sind da.'],

  // ---------- Teil 3: Brot bereitlegen
  'brot.jede': ['Jede Ente soll ein Brotstück bekommen.'], 'brot.frage': ['{du}Reicht das Brot für alle Enten?'],
  'brot.fragG': ['Reicht das Brot für alle Enten?'], 'brot.glaube': ['Ich glaube, das reicht.'], 'brot.sehen': ['Das sehen wir gleich.'],
  'brot.lege': ['Ich lege {Z} Brotstücke hin.'], 'brot.genau': ['{du}Liegen da {n} Brotstücke?'],
  'brot.sind': ['{Z} Brotstücke.'], 'brot.sind1': ['Ein Brotstück.'], 'brot.wenig': ['Da habe ich eines zu wenig hingelegt.'], 'brot.viel': ['Da habe ich eines zu viel hingelegt.'],
  'brot.moechte': ['Ich möchte sie füttern.'], 'brot.gern': ['Gern. Gib jeder Ente ein Brotstück.'],

  // ---------- Teil 4: Füttern
  'fuettern.helfe': ['Ich helfe dir beim Füttern.'],
  'fuettern.jede': ['Jede Ente hat ein Brotstück bekommen.'], 'fuettern.gereicht': ['Das Brot hat genau gereicht.'],
  'fuettern.nichts': ['Die Ente hier hat noch nichts.'], 'fuettern.fehlen': ['{du}Wie viele Brotstücke fehlen?'],
  'fuettern.fehlt1': ['Ein Brotstück fehlt.'], 'fuettern.fehltN': ['{Z} Brotstücke fehlen.'], 'fuettern.hole': ['Ich hole noch Brot aus der Tüte.'],
  'fuettern.uebrig1': ['Ein Brotstück ist noch da.'], 'fuettern.uebrigN': ['Es ist noch Brot da.'], 'fuettern.aufheben': ['Das heben wir auf.'],

  // ---------- Teil 5: Zuschauen. Vor jedem Ereignis ein Satz ohne Mathe.
  'schauen.1': ['Die schwimmen aber schnell.'], 'schauen.2': ['Die kleine dort gefällt mir.'], 'schauen.3': ['Jetzt sind alle satt.'], 'schauen.4': ['Das Wasser glitzert in der Sonne.'],
  // 5a Landen und wegfliegen
  'landen.plus1': ['{Schau|Schaut}, da landet noch eine.'], 'landen.plus2': ['{Schau|Schaut}, da landen noch zwei.'],
  'landen.minus1': ['{Schau|Schaut}, eine fliegt weg.'], 'landen.minus2': ['{Schau|Schaut}, zwei fliegen weg.'],
  'landen.frage': ['{du}Wie viele Enten sind es jetzt?'], 'landen.jetzt': ['Jetzt sind es {n}.'],
  'landen.gleich1': ['Gleich landet eine.'], 'landen.gleich2': ['Gleich landen zwei.'], 'landen.dann': ['{du}Wie viele sind es dann?'],
  'landen.ichDann': ['Dann sind es {n}.'],
  'landen.stimmt': ['{du}Stimmt das?'], 'landen.nicht': ['Es sind {n}.'],
  // Die Regel, mit der die Eule ab fünf eine Behauptung prüft, bevor sie nachzählt. {A} so viele waren da.
  'landen.regel1': ['{A} waren da, eine ist dazugekommen. Dann müssten es eins mehr sein.'], 'landen.regel2': ['{A} waren da, zwei sind dazugekommen. Dann müssten es zwei mehr sein.'],
  'landen.regelWeg1': ['{A} waren da, eine ist weggeflogen. Dann müssten es eins weniger sein.'], 'landen.regelWeg2': ['{A} waren da, zwei sind weggeflogen. Dann müssten es zwei weniger sein.'],
  // 5b Schilf
  'schilf.wohin': ['Wo schwimmen die denn hin?'], 'schilf.waren': ['{Z} Enten waren da. {B} sehe ich noch.'],
  'schilf.frage': ['{du}Wie viele sind im Schilf?'], 'schilf.glaube': ['Ich glaube, {n} sind im Schilf.'], 'schilf.glaube1': ['Ich glaube, eine ist im Schilf.'], 'schilf.stimmt': ['{du}Stimmt das?'],
  'schilf.regel': ['{A} waren da, {B} sehe ich. Dann müssten {c} im Schilf sein.'], 'schilf.regel1': ['{A} waren da, {B} sehe ich. Dann müsste eine im Schilf sein.'],
  'schilf.kommen': ['{Schau|Schaut}, sie kommen wieder heraus.'], 'schilf.war1': ['Eine war im Schilf.'], 'schilf.warN': ['{Z} waren im Schilf.'],
  // 5c Tauchen
  'tauchen.kruemel': ['Sie tauchen nach den Krümeln.'], 'tauchen.frage': ['{du}Wie viele sind getaucht?'],
  'tauchen.sind': ['{Z} sind getaucht.'], 'tauchen.ich1': ['Eine ist getaucht.'], 'tauchen.nochmal': ['Schau, sie tauchen noch einmal.'], 'tauchen.wieder': ['Jetzt sind sie wieder oben.'],
  // 5d Zwei Buchten
  'buchten.schaut': ['Die einen schwimmen hierhin, die anderen dorthin.'],
  'buchten.mehr': ['{du}Wo sind mehr Enten?'], 'buchten.dieseMehr': ['In dieser Bucht sind mehr.'], 'buchten.ichMehr': ['Hier sind mehr.'], 'buchten.ichWerden': ['Hier werden mehr schwimmen.'], 'buchten.hier': ['Hier sind {a}.'], 'buchten.dort': ['Dort sind {b}.'],
  'buchten.auf': ['{Schau|Schaut}, sie fliegen auf.'], 'buchten.gleichLanden': ['Gleich landen sie in den Buchten.'], 'buchten.werden': ['{du}Wo werden mehr Enten schwimmen?'],
  'buchten.hier1': ['Hier ist eine.'], 'buchten.dort1': ['Dort ist eine.'],
  'buchten.zerlege': ['{Z} Enten. {A} sind hier.'], 'buchten.zerlege1': ['{Z} Enten. Eine ist hier.'], 'buchten.wieDort': ['{du}Wie viele sind dort?'],
  'buchten.zusammen': ['{A} und {b} sind zusammen {n}.'],
  'buchten.noch': ['Ich habe noch {n} Brotstücke.'], 'buchten.gerecht': ['{du}Gibst du jeder Bucht gleich viele?'],
  'buchten.gleich': ['Beide Buchten haben gleich viele bekommen.'], 'buchten.ungleich': ['Hier sind {a} gelandet, dort {b}.'], 'buchten.ichGebe': ['Ich werfe sie hinein.'],
  // 5e Küken
  'kueken.schaut': ['{Schau|Schaut}, da sind Küken.'], 'kueken.hinter': ['Sie schwimmen alle hintereinander.'],
  'kueken.welches': ['{du}Welches Küken ist das {te}?'], 'kueken.das': ['Das ist das {te}.'], 'kueken.zeige': ['Das {te}.'],
  'kueken.sind': ['Es sind {n} Küken.'], 'kueken.mehr': ['Jetzt sind es mehr.'], 'kueken.stimmt': ['{du}Stimmt das?'],
  'kueken.regel': ['Keins ist dazugekommen, keins ist weggeschwommen. Dann müssten es gleich viele sein.'],
  'kueken.gleichAuseinander': ['Gleich schwimmen sie auseinander.'], 'kueken.dann': ['{du}Wie viele Küken sind es dann?'],
  'kueken.gleich': ['{Z} Küken. Es sind gleich viele geblieben.'], 'kueken.weg': ['Sie schwimmen zurück ins Schilf.'],
  // 5f Schar
  'schar.viele': ['So viele Enten habe ich noch nie gesehen.'], 'schar.frage': ['{du}Wie viele sind es?'], 'schar.sind': ['{Z} Enten sind es.'],

  // ---------- Teil 6: Die Enten schwimmen weg
  'weg.A1': ['Das Brot ist alle.'], 'weg.A1rest': ['Jetzt haben sie genug.'], 'weg.A2': ['Die Enten sind satt.'], 'weg.A3': ['Tschüss, Enten.'],
  'weg.B1': ['Jetzt schwimmen die Enten wieder hinaus.'], 'weg.B2': ['Sie haben genug. Die Tüte ist leer.'], 'weg.B2rest': ['Sie haben genug. Den Rest nehmen wir mit.'], 'weg.B3': ['Bis zum nächsten Mal, Enten.'],

  // ---------- Teil 7: Weitergehen
  'weiter.A1': ['Zeit zum Weitergehen.'],
  'weiter.B1': ['Das war schön. Wohin gehen wir jetzt?'], 'weiter.B2': ['Zurück zum Wegweiser.'],
  'weiter.C1': ['Ich komme bald wieder her.'], 'weiter.C2': ['Dann gehen wir jetzt weiter.'],

  // ---------- T2 Über den Graben
  'graben.wieder': ['Jemand hat die Bretter aufgeräumt.'],
  'graben.A1': ['{Schau|Schaut}, drüben blühen Blumen.'], 'graben.A2': ['Da möchte ich hin.'], 'graben.A3': ['Der Graben ist zu breit zum Springen.'], 'graben.A4': ['Dort liegen Bretter. Eines legen wir hinüber.'],
  'graben.B1': ['Hier geht der Weg nicht weiter.'], 'graben.B2': ['Ich kann fliegen. Zu Fuß braucht man eine Brücke.'], 'graben.B3': ['Dort liegen Bretter.'],
  'ordnen.sehen': ['Durcheinander sieht man nicht, welches das längste ist.'], 'ordnen.frage': ['{du}Legst du sie der Länge nach hin?'],
  'ordnen.gut': ['Jetzt sieht man es gut.'], 'ordnen.kurz': ['Das kurze zuerst.'], 'ordnen.dann': ['Dann das hier.'], 'ordnen.lang': ['Das längste zuletzt.'],
  'brett.welches': ['{du}Welches Brett reicht hinüber?'], 'brett.nehme': ['Ich nehme das hier.'], 'brett.reicht': ['{du}Reicht das?'],
  'brett.kurze': ['Das kurze reicht bestimmt.'], 'brett.stimmt': ['{du}Stimmt das?'], 'brett.probieren': ['Das probieren wir aus.'], 'brett.laengste': ['Wir nehmen das längste.'],
  'brett.liegt': ['Es liegt auf beiden Seiten.'], 'brett.zuKurz': ['Es ist zu kurz.'], 'brett.laenger': ['Wir nehmen ein längeres.'],
  'hinueber.vor': ['Ich gehe vor.'], 'hinueber.schritte': ['{du}Wie viele Schritte waren das?'], 'hinueber.waren': ['{Z} Schritte waren es.'],
  'hinueber.zaehle': ['Ich zähle die Spuren.'], 'hinueber.komme': ['Jetzt komme ich.'],
  'drueben.A1': ['Die Blumen riechen gut.'], 'drueben.A2': ['Hier ist es schön.'], 'drueben.A3': ['Der Weg geht hier weiter. {Komm|Kommt}.'],
  'drueben.B1': ['Jetzt sind wir alle drüben.'], 'drueben.B2': ['Das Brett lassen wir liegen.'], 'drueben.B3': ['Ja. Dann kommen auch andere hinüber.'],
  // Ein ungeduldiger Gast fragt, warum die Eule prüft (js/gruendlich.js).
  'grund.warum': ['Warum prüfst du das?', 'Warum willst du das prüfen?'], 'grund.ei': ['Ich will es ganz sicher wissen. Wie damals bei meinem Ei.'],
}, { klein: KLEIN, gross: GROSS, schule: SCHULE });

// Alle Sätze auf dem Spielplatz, nach docs/stationen.md. Der Name des Spielers steht nur in Fragen und
// Bitten an ihn. Platzhalter: {name} der Spieler, {Z} und {Y} Zahlen am Satzanfang, {zahl} mitten im Satz, {te} eine Ordnungszahl („dritte“),
// {ter} „dritter“, {Wer} eine Figur („Der Hase“). r.* gehört zur Rutsche, h.* zum Hüpfkästchen,
// e.* zum Eiswagen, w.* zu Wippe und Sandkasten. {Sorte} ist eine Eissorte.
import ERSTE_KLASSE from '../erstklasse-saetze.js';

import { gruppiere } from '../../skript/saetze.js';
import { KLEIN, GROSS, SCHULE } from './saetze-alter.js';

export default gruppiere({
  ...ERSTE_KLASSE,
  'zahl': ['{Z}.'], 'stimmt': ['{du}Stimmt das?'],

  // ---------- S1 Rutsche, Teil 1: Ankommen
  'r.ankommen.A1': ['{Schau|Schaut}, da ist die Rutsche.'], 'r.ankommen.A2': ['Da warten schon welche.'], 'r.ankommen.A3': ['Dann stellen wir uns an.'],
  'r.ankommen.B1': ['Ich möchte rutschen.'], 'r.ankommen.B2': ['Alle wollen rutschen. Wir stellen uns hinten an.'], 'r.ankommen.B3': ['Ich komme mit.'],
  'r.dran': ['Ich bin dran.'],

  // ---------- Teil 2: Anstellen
  'r.vorne': ['{du}Wer steht vorne in der Reihe?'], 'r.vorneIst': ['Vorne steht, wer an der Leiter ist.'], 'r.ichVorne': ['{Gast} steht vorne.'],
  'r.ichStelle': ['Ich stehe an {ter} Stelle.'], 'r.zaehle': ['Ich zähle von der Leiter her.'], 'r.duStelle': ['Du stehst an {ter} Stelle.'],
  'r.komm': ['Komm, hier ist Platz.'], 'r.stell': ['{du}Stellst du dich an die {te} Stelle?'], 'r.dasIst': ['Das ist die {te} Stelle.'],
  'r.hierStelle': ['Hier ist die {te} Stelle.'], 'r.ichHier': ['Hier ist mein Platz.'],
  'r.hinten': ['Ich stelle mich hinten an.'], 'r.ichAuch': ['Ich stelle mich auch an.'],
  // Lage in der Reihe (R2). {a}, {b} und {den}: Figuren im Wen-Fall, {gast} und {Gast} im Wer-Fall.
  'r.zwischen': ['{du}Stellst du dich zwischen {a} und {b}?'], 'r.duZwischen': ['Jetzt stehst du zwischen {a} und {b}.'],
  'r.vor': ['{du}Stellst du dich vor {den}?'], 'r.duVor': ['Jetzt stehst du vor {dem}.'],
  'r.werVor': ['{du}Wer steht vor dir?'], 'r.werHinter': ['{du}Wer steht hinter dir?'],
  'r.stehtVor': ['{Gast} steht vor dir.'], 'r.stehtHinter': ['{Gast} steht hinter dir.'],
  'r.vorMir': ['{Gast} steht vor mir.'], 'r.hinterMir': ['{Gast} steht hinter mir.'],
  'r.ichVor': ['Ich stehe vor dir.'], 'r.ichHinter': ['Ich stehe hinter dir.'],

  // ---------- Teil 3: Warten
  'r.wievielte': ['{du}An welcher Stelle stehst du jetzt?'], 'r.duJetzt': ['Du stehst jetzt an {ter} Stelle.'],
  'r.eng': ['Rückt ruhig näher zusammen.'], 'r.weniger': ['Jetzt sind wir weniger.'], 'r.gleich': ['{du}Sind es noch gleich viele?'],
  'r.zaehleNach': ['Ich zähle nach.'], 'r.immer': ['Es sind immer noch {zahl}.'],
  'r.kommen2': ['{Z} warten. Zwei kommen dazu.'], 'r.kommen1': ['{Z} warten. Eines kommt dazu.'], 'r.kommen2e': ['Einer wartet. Zwei kommen dazu.'], 'r.kommen1e': ['Einer wartet. Eines kommt dazu.'], 'r.jetzt1': ['Jetzt wartet einer.'], 'r.wieJetzt': ['{du}Wie viele warten jetzt?'], 'r.jetzt': ['Jetzt warten {zahl}.'],
  'r.gehen2': ['Zwei gehen nach Hause.'], 'r.gehen1': ['Eines geht nach Hause.'], 'r.wieNoch': ['{du}Wie viele warten noch?'], 'r.noch': ['Jetzt warten noch {zahl}.'],

  // ---------- Teil 4: Rutschen
  'r.ichDran': ['Jetzt bin ich dran.'], 'r.duDran': ['Jetzt bist du an der Reihe.'], 'r.klettere': ['Ich klettere hinauf.'],
  'r.nochmal': ['{du}Möchtest du noch einmal rutschen?'], 'r.hintenNochmal': ['Dann stelle ich mich wieder hinten an.'],

  // ---------- Teil 5: Weitergehen. Z: Es war das letzte Gerät, alle gehen zurück zur Brücke.
  'r.weiter.A1': ['Das war schnell.'], 'r.weiter.A2': ['{Komm|Kommt}, wir gehen weiter.'], 'r.weiter.A2Z': ['{Komm|Kommt}, wir gehen zurück zur Brücke.'],
  'r.weiter.B1': ['Jetzt sind die anderen dran.'], 'r.weiter.B2': ['Ja. Wir gehen weiter.'], 'r.weiter.B2Z': ['Ja. Wir gehen zurück zur Brücke.'],

  // ---------- S3 Froschteich, Teil 1: Ankommen. Pip ist ein kleiner Frosch und kennt die Zahlen noch nicht.
  'f.ankommen.A1': ['{Hörst du|Hört ihr} das? Da quakt jemand.'], 'f.ankommen.A2': ['Da sitzt ein ganz kleiner Frosch.'],
  'f.ankommen.A3': ['Er quakt ganz traurig. Ich glaube, er findet nicht nach Hause.'],
  'f.ankommen.B1': ['{Schau|Schaut}, ein Teich mit Seerosen.'], 'f.ankommen.B2': ['Und da sitzt ein ganz kleiner Frosch.'],
  'f.ankommen.B3': ['Er sieht traurig aus. Ich glaube, er findet nicht nach Hause.'],

  // ---------- Wie heißt das Froschbaby? Die Eule nennt es jedes Mal anders, nach einem Muster aus sieben Namen,
  // und tut, als wüsste sie es genau (js/froschname.js). Die anderen zweifeln erst, dann vermuten sie ein Muster.
  // {baby} der Name von heute, {vorher} der vom letzten Mal, {wer} ein Name aus der Reihe, {kandidat} ein Vorschlag,
  // {a} {b} {c} die Namen des Musters.
  'f.name.heisst': ['Das ist {baby}.', 'Er heißt {baby}.'],
  'f.name.hallo': ['Hallo, {baby}.', 'Guten Tag, kleiner {baby}.'],
  'f.name.woher': ['Woher weißt du, wie er heißt?', 'Kennst du ihn denn?'],
  'f.name.sieht': ['Das sieht man doch. Er sieht aus wie {baby}.', 'Ich kenne ihn. Das ist {baby}.'],
  'f.name.zweifel': ['Heißt er wirklich {baby}? Letztes Mal hieß er {vorher}.', 'Letztes Mal hieß er {vorher}. Weißt du wirklich, wie er heißt?'],
  'f.name.sicher': ['Heute heißt er {baby}. Ganz bestimmt.', 'Heute ist er {baby}. Das sieht man doch.'],
  'f.name.fragen': ['Wir fragen ihn einfach.', 'Frag ihn doch selbst.'],
  'f.name.quak': ['Er kann noch nicht sprechen. Er sagt nur Quak.'],
  'f.name.ahnung': ['{baby} hieß er doch schon einmal.', 'Den Namen {baby} kenne ich schon.'],
  'f.name.immerWieder': ['Die Eule sagt immer wieder dieselben Namen.', 'Seine Namen kommen immer wieder.'],
  'f.name.zuletzt': ['So hieß er zuletzt.', 'So habe ich ihn zuletzt genannt.'], 'f.name.einer': ['{wer}.'],
  'f.name.verdacht': ['Ich glaube, die Namen kommen nach einem Muster.', 'Da steckt bestimmt ein Muster drin.'],
  'f.name.aufpassen': ['Beim nächsten Mal passen wir gut auf.', 'Mal sehen, wie er beim nächsten Mal heißt.'],
  'f.name.malSehen': ['Mal sehen, ob die Namen wieder nach dem Muster kommen.', 'Mal sehen, wie die Eule ihn heute nennt.'],
  'f.name.frage': ['{du}Heißt er heute {kandidat}?'],
  'f.name.heute': ['Heute heißt er {baby}.'], 'f.name.gewusst': ['Das hast du dir gemerkt.', 'Genau so heißt er heute.'],
  'f.name.AB': ['Einmal {a}, einmal {b}. So nennt die Eule ihn.'], 'f.name.AAB': ['Zweimal {a}, dann einmal {b}. So nennt die Eule ihn.'],
  'f.name.ABB': ['Einmal {a}, dann zweimal {b}. So nennt die Eule ihn.'], 'f.name.ABC': ['Erst {a}, dann {b}, dann {c}. Und wieder von vorn.'],
  'f.name.mal': ['Er heißt eben mal so und mal so.', 'Er hat eben mehrere Namen.'],
  'f.name.geknackt': ['Jetzt kennen wir dein Namens-Muster, Eule.'], 'f.name.neues': ['Dann heißt er ab jetzt anders.'],

  'f.zuhause': ['{baby} wohnt auf der großen Seerose. Da wartet seine Mama.'],
  'f.zahlen': ['Auf jeder Seerose steht eine Zahl. Sein Zuhause ist die Zehn.'],
  'f.klein': ['Aber {baby} ist noch klein. Er kennt die Zahlen noch nicht.'],
  'f.helfen': ['Wir helfen dir, {baby}.', 'Wir zeigen dir den Weg, {baby}.'],

  // ---------- Teil 2: Pip über die Seerosen helfen
  'f.huepfAuf': ['{baby}, hüpf auf die {Z}!'], 'f.fliege': ['{Schau|Schaut}, eine Fliege.', 'Da kommt eine Fliege.'],
  'f.schnapp': ['Schnapp! {baby} hat die Fliege gefangen.', 'Schnapp! Die Fliege schmeckt {baby}.'],
  'f.wohin': ['{baby} weiß nicht, wohin.'], 'f.suche': ['{du}Wo ist die Seerose mit der {Z}?'], 'f.hier': ['Hier ist die {Z}.'], 'f.ichDa': ['Da ist die {Z}.'], 'f.ichAuf': ['Er hüpft auf die {Z}.'], 'f.ichLandet': ['Er landet auf der {Z}.'],
  'f.ichBrauche': ['Er braucht {zahl} Sprünge.'], 'f.ichBrauche1': ['Er braucht einen Sprung.'],
  'f.lesen': ['{du}Auf welcher Seerose sitzt {baby} jetzt?'], 'f.sitzt': ['Er sitzt jetzt auf der {Z}.'],
  'f.zaehlenMit': ['{baby} hüpft immer ein Blatt weiter. Wir zählen mit.'], 'f.weiterZ': ['{du}Wohin hüpft {baby} jetzt?'], 'f.dann': ['Nach der {A} kommt die {B}.'],
  'f.ichZaehle': ['Ich zähle mit, wie {baby} hüpft.'], 'f.nochmalZaehlen': ['Ich zähle noch einmal.'],
  'f.vorne': ['Vorne summen Fliegen. {baby} will nach vorne.'], 'f.groesser': ['{du}Wo ist eine Zahl, die größer ist als {zahl}?'],
  'f.istGroesser': ['Die {A} ist größer als die {B}.'],
  'f.hinten': ['Hinten summen Fliegen. {baby} will ein Stück zurück.'], 'f.kleiner': ['{du}Wo ist eine Zahl, die kleiner ist als {zahl}?'],
  'f.istKleiner': ['Die {A} ist kleiner als die {B}.'],
  'f.wind': ['Der Wind weht ein Blatt auf den Teich.'], 'f.laub': ['Das Blatt liegt auf einer Zahl.'],
  'f.unter': ['{du}Welche Zahl ist unter dem Blatt?'], 'f.unterIst': ['Unter dem Blatt ist die {Z}.'],
  'f.blaetterVor': ['{baby}, hüpf {zahl} Blätter nach vorne!'], 'f.einVor': ['{baby}, hüpf ein Blatt nach vorne!'],
  'f.blaetterZurueck': ['{baby}, hüpf {zahl} Blätter zurück!'], 'f.einZurueck': ['{baby}, hüpf ein Blatt zurück!'],
  'f.tippLanden': ['{du}Tippst du an, wo {baby} landet?'], 'f.landet': ['{du}Wo landet {baby}?'],
  'f.soVieleSpruenge': ['{du}Hat {baby} {zahl} Sprünge gemacht?'],
  'f.genau': ['{baby} hat {zahl} Sprünge gemacht.'], 'f.genau1': ['{baby} hat einen Sprung gemacht.'],
  'f.zuWeit': ['{baby} ist einen zu weit gehüpft. Er hüpft zurück.'],
  'f.fliegeSitzt': ['Die Fliege sitzt auf der {Z}.'], 'f.bisFliege': ['{du}Wie viele Sprünge braucht {baby} bis zur Fliege?'],
  'f.waren': ['Das waren {zahl} Sprünge.'], 'f.waren1': ['Das war ein Sprung.'],
  'f.hintenFliege': ['Hinter {baby} summt eine Fliege.'], 'f.glaube': ['Ich glaube, {baby} landet auf der {Z}.'],
  'f.muede': ['{baby} ist schon ein bisschen müde.'], 'f.bisHause': ['{du}Wie viele Sprünge fehlen {baby} noch bis nach Hause?'],
  'f.fehlt': ['Es fehlen noch {zahl} Sprünge.'], 'f.fehlt1': ['Es fehlt noch ein Sprung.'],
  'f.mirScheint': ['{baby} fehlen noch {zahl} Sprünge bis nach Hause.'], 'f.mirScheint1': ['{baby} fehlt noch ein Sprung bis nach Hause.'],

  // ---------- Teil 3: Nach Hause
  'f.nachHause': ['Und jetzt hüpf nach Hause, {baby}!'], 'f.daheim': ['{baby} ist zu Hause. Seine Mama freut sich.'],
  'f.danke': ['Er quakt ganz fröhlich. Das heißt bestimmt Danke.'], 'f.abtauchen': ['{baby} und seine Mama springen jetzt ins Wasser.'],
  'f.dreiZweiEins': ['Drei, zwei, eins!'], 'f.platsch': ['Platsch! Weg sind sie.'],

  // ---------- Teil 4: Weitergehen
  'f.weiter.A1': ['Tschüss, kleiner Frosch.'], 'f.weiter.A2': ['{Komm|Kommt}, wir gehen weiter.'], 'f.weiter.A2Z': ['{Komm|Kommt}, wir gehen zurück zur Brücke.'],
  'f.weiter.B1': ['Jetzt ist er wieder bei seiner Mama.'], 'f.weiter.B2': ['Ja. Wir gehen weiter.'], 'f.weiter.B2Z': ['Ja. Wir gehen zurück zur Brücke.'],

  // ---------- S2 Eiswagen, Teil 1: Der Eiswagen kommt
  'e.ankommen.A1': ['Der Eiswagen ist da!'], 'e.ankommen.A2': ['Es ist so heiß heute.'], 'e.ankommen.A3': ['Dann holen wir uns ein Eis.'],
  'e.ankommen.B1': ['{Schau|Schaut}, da kommt der Eiswagen.'], 'e.ankommen.B2': ['Ich möchte ein Eis.'], 'e.ankommen.B3': ['Wir gehen hin und stellen uns an.'],

  // ---------- Teil 2: Anstellen und warten. {ter}: „dritter“, {te}: „dritte“, {wer}: eine Figur („der Hase“).
  'e.lang': ['Die Schlange ist aber lang. Wir stellen uns hinten an.'], 'e.nochWelche': ['{Schau|Schaut}, hinter uns kommen noch welche.'],
  'e.bitte': ['Der Nächste, bitte.'], 'e.danke': ['Danke schön.'], 'e.wirDran': ['Jetzt sind wir dran.'],
  'e.erster': ['{du}Wer ist der Erste in der Schlange?'], 'e.zweiter': ['{du}Wer ist der Zweite in der Schlange?'],
  'e.letzter': ['{du}Wer ist der Letzte in der Schlange?'], 'e.werAn': ['{du}Wer steht an {ter} Stelle?'],
  'e.stehtAn': ['An {ter} Stelle steht {wer}.'], 'e.hintenSteht': ['Ganz hinten steht {wer}.'], 'e.hintenIch': ['Ganz hinten stehe ich.'],
  'e.vorUns': ['{du}Wie viele stehen vor uns?'], 'e.vorUnsSind': ['Vor uns stehen {zahl}.'], 'e.vorUnsSind1': ['Vor uns steht nur einer.'],
  'e.hinterUns': ['{du}Wie viele stehen hinter uns?'], 'e.hinterUnsSind': ['Hinter uns stehen {zahl}.'], 'e.hinterUnsSind1': ['Hinter uns steht nur einer.'],
  'e.stelle': ['{du}An welcher Stelle stehst du in der Schlange?'], 'e.stelleJetzt': ['{du}An welcher Stelle stehst du jetzt?'],
  'e.euleStelle': ['{du}An welcher Stelle stehe ich?'],
  'e.duStelle': ['Du stehst an {ter} Stelle.'], 'e.ichStelle': ['Ich stehe an {ter} Stelle.'], 'e.zaehle': ['Ich zähle von vorne.'],

  // ---------- Teil 3: Bestellen
  'e.gutenTag': ['Was darf es sein?'], 'e.jederSorte': ['Jeder sucht sich seine Sorte aus.'], 'e.ichNehme': ['Ich nehme {Sorte}.'],
  'e.sorte': ['{du}Welche Sorte möchtest du?'], 'e.gern': ['{Sorte}, gern.'],
  'e.reichen': ['{du}Reichen die Waffeln für alle?'], 'e.reichenJa': ['Jeder hat eine Waffel.'], 'e.uebrig': ['Eine Waffel bleibt übrig.'],
  'e.fehlt': ['Eine Waffel fehlt noch.'], 'e.hole': ['Ich hole noch eine.'],
  'e.habe': ['Ich habe noch {zahl} Kugeln übrig.'], 'e.gleich': ['{du}Gibst du jedem gleich viele?'], 'e.fuerDich': ['Eine für dich.'],
  'e.jederHat': ['Jetzt hat jeder {zahl}.'], 'e.jederEine': ['Jetzt hat jeder eine.'],
  'e.fuer': ['{Z} Kugeln für {zahl}.'], 'e.wieViele': ['{du}Wie viele bekommt jeder?'],
  'e.welche': ['Welche kommt jetzt?'], 'e.naechste': ['{du}Welche Kugel kommt als nächste?'], 'e.muster': ['{A}, {b}, {a}, {b}. Dann kommt {a}.'],
  // Muster in der langen Reihe (M4, M5). {a}, {b}, {c}: die drei Kugeln des Musters, {Sorte} die gesuchte.
  'e.reihe': ['Ich lege die Kugeln schön in eine Reihe.'], 'e.luecke': ['Eine Kugel fehlt noch in meiner Reihe.'],
  'e.legstDu': ['{du}Legst du die passende Kugel in die Lücke?'], 'e.passt': ['Danke. Jetzt ist die Reihe ganz.'],
  'e.stimmtNicht': ['In der Reihe stimmt etwas nicht.'], 'e.wo': ['{du}Welche Kugel ist vertauscht?'], 'e.vertan': ['Da habe ich mich vertan.'],
  'e.kernZwei': ['{a}, {b}, {c}, {a}, {b}, {c}.'], 'e.dannKommt': ['Dann kommt {Sorte}.'],
  'e.inDieLuecke': ['In die Lücke kommt {Sorte}.'], 'e.hierhin': ['Hierhin gehört {Sorte}.'],
  'e.schmecken': ['{Lass es dir|Lasst es euch} schmecken.'],

  // ---------- Teil 4: Auf der Bank
  'e.kalt': ['Mein Eis ist kalt und süß.'], 'e.meins': ['Meins schmeckt nach {Sorte}.'],
  // Unterschied: Wie viele Kugeln mehr?
  'e.nur1': ['Ich möchte nur eine Kugel.'], 'e.nurN': ['Ich möchte nur {zahl} Kugeln.'], 'e.duBekommst': ['Du bekommst {zahl} Kugeln.'],
  'e.hastMehr.G': ['{du}Wie viele Kugeln hast du mehr als {gast}?'], 'e.hastMehr.E': ['{du}Wie viele Kugeln hast du mehr als ich?'],
  'e.bekommstMehr.G': ['{du}Wie viele Kugeln bekommst du mehr als {gast}?'], 'e.bekommstMehr.E': ['{du}Wie viele Kugeln bekommst du mehr als ich?'],
  'e.eineMehr': ['Du hast eine Kugel mehr.'], 'e.nMehr': ['Du hast {zahl} Kugeln mehr.'],
  'e.ichEineMehr': ['Ich habe eine Kugel mehr.'], 'e.ichNMehr': ['Ich habe {n} Kugeln mehr.'], 'e.ichEineBekomme': ['Ich bekomme eine Kugel mehr.'], 'e.ichNBekomme': ['Ich bekomme {n} Kugeln mehr.'], 'e.sollGleich': ['Beide Waffeln sollen gleich viele Kugeln haben.'],
  'e.legstKugeln': ['{du}Legst du Kugeln auf diese Waffel?'], 'e.eineZuViel': ['Das ist eine zu viel. Ich nehme sie wieder.'], 'e.legeDazu': ['Ich lege sie dazu.'], 'e.jetztGleich': ['Jetzt sind es gleich viele.'],
  'e.duMehr': ['Du hast mehr als ich.'], 'e.werMehr': ['{du}Wer hat mehr Kugeln?'], 'e.hierMehr': ['Hier sind es mehr Kugeln.'],

  // ---------- Teil 5: Weitergehen
  'e.weiter.A1': ['Das Eis war lecker.'], 'e.weiter.A2': ['{Komm|Kommt}, wir gehen weiter.'], 'e.weiter.A2Z': ['{Komm|Kommt}, wir gehen zurück zur Brücke.'],
  'e.weiter.B1': ['{Schau|Schaut}, der Eiswagen fährt weiter.'], 'e.weiter.B2': ['Wir gehen auch weiter.'], 'e.weiter.B2Z': ['Wir gehen auch. Zurück über die Brücke.'],

  // ---------- S4 Wippe und Sandkasten, Teil 1: Ankommen
  'w.ankommen.A1': ['Die Wippe ist frei.'], 'w.ankommen.A2': ['Ich setze mich auf diese Seite.'],
  'w.ankommen.B1': ['Wollen wir wippen?'], 'w.ankommen.B2': ['Ja. Ich nehme den anderen Sitz.'],

  // ---------- Teil 2: Wippen
  'w.welche': ['{du}Welche Seite geht hinunter?'], 'w.wer': ['{du}Wer ist schwerer?'], 'w.unten': ['Wer unten sitzt, ist schwerer.'],
  'w.ichSchwerer': ['Ich bin schwerer als du.'], 'w.ichBin': ['Ich bin schwerer.'], 'w.istSchwerer': ['{Gast} ist schwerer.'], 'w.soNicht': ['So geht es nicht auf und ab.'], 'w.dazu': ['Ich setze mich dazu.'], 'w.jetzt': ['Jetzt wippt es.'],

  // ---------- Die Messlatte
  'w.gross': ['Bin ich groß genug für die große Rutsche?'], 'w.strich': ['{du}Reicht der Kopf bis an den Strich?'],
  'w.reicht': ['Der Kopf reicht bis an den Strich.'], 'w.reichtNicht': ['Bis zum Strich fehlt noch ein Stück.'],

  // ---------- Teil 3: Im Sand
  'w.backen': ['Wir backen einen Sandkuchen.'], 'w.voll': ['Die Form muss voll werden.'],
  'w.eimer': ['{du}Mit welchem Eimer geht es schneller?'], 'w.mal': ['{Z} Eimer. Die Form ist voll.'],
  'w.wieOft': ['{du}Wie oft muss der kleine Eimer schütten?'], 'w.jetztKlein': ['Jetzt nehme ich den kleinen Eimer.'],
  'w.bauen': ['{du}Was möchtest du im Sand bauen?'], 'w.schoen': ['Das ist schön geworden.'],

  // ---------- Teil 4: Kuchen verteilen
  'w.jederGleich': ['Jetzt hat jeder gleich viele.'], 'w.duHast': ['Du hast {zahl}.'], 'w.ichHabe': ['Und du hast {zahl}.'], 'w.schiebe': ['Ich schiebe einen hinüber.'],
  'w.fuerDich': ['Einer für dich. Einer für mich.'], 'w.nichtEssen': ['Die essen wir aber nur zum Spaß.'],

  // ---------- Teil 5: Weitergehen
  'w.weiter.A1': ['Ich habe Sand in den Schuhen.'], 'w.weiter.A2': ['{Klopf dich|Klopft euch} ab. Dann gehen wir weiter.'], 'w.weiter.A2Z': ['{Klopf dich|Klopft euch} ab. Dann gehen wir zurück.'],
  'w.weiter.B1': ['Die Kuchen bleiben hier stehen.'], 'w.weiter.B2': ['Vielleicht freut sich jemand darüber. {Komm|Kommt} weiter.'], 'w.weiter.B2Z': ['Vielleicht freut sich jemand darüber. Zurück zur Brücke.'],
}, { klein: KLEIN, gross: GROSS, schule: SCHULE });

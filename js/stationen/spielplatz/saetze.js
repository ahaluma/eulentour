// Alle Sätze auf dem Spielplatz, nach docs/spielplatz-verlauf.md. Der Name des Spielers steht nur in Fragen und
// Bitten an ihn. Platzhalter: {name} der Spieler, {Z} und {Y} Zahlen am Satzanfang, {zahl} mitten im Satz, {te} eine Ordnungszahl („dritte“),
// {ter} „dritter“, {Wer} eine Figur („Der Hase“). r.* gehört zur Rutsche, h.* zum Hüpfkästchen,
// e.* zum Eiswagen, w.* zu Wippe und Sandkasten. {Sorte} ist eine Eissorte.
import ERSTE_KLASSE from '../erstklasse-saetze.js';

import { gruppiere } from '../../skript/saetze.js';
import { KLEIN, GROSS } from './saetze-alter.js';

export default gruppiere({
  ...ERSTE_KLASSE,
  'zahl': ['{Z}.'], 'stimmt': ['{name}, stimmt das?'],

  // ---------- S1 Rutsche, Teil 1: Ankommen
  'r.ankommen.A1': ['Schaut, da ist die Rutsche.'], 'r.ankommen.A2': ['Da warten schon welche.'], 'r.ankommen.A3': ['Dann stellen wir uns an.'],
  'r.ankommen.B1': ['Ich möchte rutschen.'], 'r.ankommen.B2': ['Alle wollen rutschen. Wir stellen uns hinten an.'], 'r.ankommen.B3': ['Ich komme mit.'],
  'r.dran': ['Ich bin dran.'],

  // ---------- Teil 2: Anstellen
  'r.vorne': ['{name}, wer steht vorne in der Reihe?'], 'r.vorneIst': ['Vorne steht, wer an der Leiter ist.'],
  'r.ichStelle': ['Ich stehe an {ter} Stelle.'], 'r.zaehle': ['Ich zähle von der Leiter her.'], 'r.duStelle': ['Du stehst an {ter} Stelle.'],
  'r.komm': ['Komm, hier ist Platz.'], 'r.stell': ['{name}, stellst du dich an die {te} Stelle?'], 'r.dasIst': ['Das ist die {te} Stelle.'],
  'r.hinten': ['Ich stelle mich hinten an.'],
  // Lage in der Reihe (R2). {a}, {b} und {den}: Figuren im Wen-Fall, {gast} und {Gast} im Wer-Fall.
  'r.zwischen': ['{name}, stellst du dich zwischen {a} und {b}?'], 'r.duZwischen': ['Jetzt stehst du zwischen {a} und {b}.'],
  'r.vor': ['{name}, stellst du dich vor {den}?'], 'r.duVor': ['Jetzt stehst du vor {dem}.'],
  'r.werVor': ['{name}, wer steht vor dir?'], 'r.werHinter': ['{name}, wer steht hinter dir?'],
  'r.stehtVor': ['{Gast} steht vor dir.'], 'r.stehtHinter': ['{Gast} steht hinter dir.'],
  'r.ichVor': ['Ich stehe vor dir.'], 'r.ichHinter': ['Ich stehe hinter dir.'],

  // ---------- Teil 3: Warten
  'r.wievielte': ['{name}, an welcher Stelle stehst du jetzt?'], 'r.duJetzt': ['Du stehst jetzt an {ter} Stelle.'],
  'r.eng': ['Rückt ruhig näher zusammen.'], 'r.weniger': ['Jetzt sind wir weniger.'], 'r.gleich': ['{name}, sind es noch gleich viele?'],
  'r.zaehleNach': ['Ich zähle nach.'], 'r.immer': ['Es sind immer noch {zahl}.'],
  'r.kommen2': ['{Z} warten. Zwei kommen dazu.'], 'r.kommen1': ['{Z} warten. Eines kommt dazu.'], 'r.wieJetzt': ['{name}, wie viele warten jetzt?'], 'r.jetzt': ['Jetzt warten {zahl}.'],
  'r.gehen2': ['Zwei gehen nach Hause.'], 'r.gehen1': ['Eines geht nach Hause.'], 'r.wieNoch': ['{name}, wie viele warten noch?'], 'r.noch': ['Jetzt warten noch {zahl}.'],

  // ---------- Teil 4: Rutschen
  'r.ichDran': ['Jetzt bin ich dran.'], 'r.duDran': ['Jetzt bist du an der Reihe.'], 'r.klettere': ['Ich klettere hinauf.'],
  'r.nochmal': ['{name}, möchtest du noch einmal rutschen?'], 'r.hintenNochmal': ['Dann stelle ich mich wieder hinten an.'],

  // ---------- Teil 5: Weitergehen. Z: Es war das letzte Gerät, alle gehen zurück zur Brücke.
  'r.weiter.A1': ['Das war schnell.'], 'r.weiter.A2': ['Kommt, wir gehen weiter.'], 'r.weiter.A2Z': ['Kommt, wir gehen zurück zur Brücke.'],
  'r.weiter.B1': ['Jetzt sind die anderen dran.'], 'r.weiter.B2': ['Ja. Wir gehen weiter.'], 'r.weiter.B2Z': ['Ja. Wir gehen zurück zur Brücke.'],

  // ---------- S3 Hüpfkästchen, Teil 1: Ankommen
  'h.ankommen.A1': ['Da hat jemand ein Hüpfkästchen gemalt.'], 'h.ankommen.A2': ['Wir werfen den Stein. Dann hüpfen wir zu ihm.'], 'h.ankommen.A3': ['Ich fange vorne an.'],
  'h.ankommen.B1': ['Schaut, ein Hüpfkästchen.'], 'h.ankommen.B2': ['Und hier liegt ein Stein.'], 'h.ankommen.B3': ['Wer wirft, hüpft bis zum Stein.'],

  // ---------- Teil 2: Stein werfen und hüpfen
  'h.ichWerfe': ['Ich werfe zuerst.'],
  'h.lesen': ['{name}, auf welcher Zahl liegt der Stein?'], 'h.liegt': ['Der Stein liegt auf der {Z}.'],
  'h.wieViele': ['{name}, wie viele Felder sind es bis zum Stein?'], 'h.sind': ['Es sind {zahl} Felder.'], 'h.sind1': ['Es ist ein Feld.'],
  'h.huepf': ['{name}, hüpfst du bis zum Stein?'],
  'h.waren': ['Das waren {zahl} Felder.'], 'h.waren1': ['Das war ein Feld.'], 'h.nochmal': ['Ich hüpfe noch einmal.'],
  'h.werWeiter': ['{name}, wer ist weiter?'], 'h.duWeiter': ['Du bist weiter.'], 'h.ichWeiter': ['Ich bin weiter.'], 'h.gastWeiter': ['{Wer} ist weiter.'],
  'h.nichtWeit': ['Bis zur Zehn ist es nicht mehr weit.'], 'h.fehlen': ['{name}, wie viele Felder fehlen noch?'],
  'h.fehlt': ['Es fehlen noch {zahl} Felder.'], 'h.mirFehlen': ['Bis zur Zehn fehlen mir noch {zahl} Felder.'], 'h.mirFehlt1': ['Bis zur Zehn fehlt mir noch ein Feld.'],
  'h.bisZehn': ['{name}, wie viele Felder fehlen dir bis zur Zehn?'], 'h.fehlt1': ['Es fehlt noch ein Feld.'], 'h.zaehle': ['Ich zähle die Felder.'],
  'h.wind': ['Der Wind bringt Laub.'], 'h.laub': ['Das Laub liegt auf einer Zahl.'], 'h.unter': ['{name}, welche Zahl liegt unter dem Blatt?'], 'h.unterIst': ['Unter dem Blatt steht die {Z}.'],
  'h.spring': ['{name}, springst du auf die {Z}?'], 'h.hier': ['Hier steht die {Z}.'],

  // ---------- Teil 3: Am Ende
  'h.zehn': ['Ich bin auf der Zehn.'], 'h.gleich': ['Ich komme gleich nach.'], 'h.beide': ['Jetzt seid ihr beide am Ende.'], 'h.wirBeide': ['Jetzt sind wir beide am Ende.'],

  // ---------- Teil 4: Weitergehen
  'h.weiter.A1': ['Der Stein bleibt hier. Für die anderen.'], 'h.weiter.A2': ['Kommt, wir gehen weiter.'], 'h.weiter.A2Z': ['Kommt, wir gehen zurück zur Brücke.'],
  'h.weiter.B1': ['Meine Beine sind ganz müde.'], 'h.weiter.B2': ['Dann gehen wir langsam weiter.'], 'h.weiter.B2Z': ['Dann gehen wir langsam zurück zur Brücke.'],

  // ---------- S2 Eiswagen, Teil 1: Der Eiswagen kommt
  'e.ankommen.A1': ['Der Eiswagen ist da!'], 'e.ankommen.A2': ['Es ist so heiß heute.'], 'e.ankommen.A3': ['Dann holen wir uns ein Eis.'],
  'e.ankommen.B1': ['Schaut, da kommt der Eiswagen.'], 'e.ankommen.B2': ['Ich möchte ein Eis.'], 'e.ankommen.B3': ['Wir gehen hin und stellen uns an.'],

  // ---------- Teil 2: Anstellen und warten. {ter}: „dritter“, {te}: „dritte“, {wer}: eine Figur („der Hase“).
  'e.lang': ['Die Schlange ist aber lang. Wir stellen uns hinten an.'], 'e.nochWelche': ['Schaut, hinter uns kommen noch welche.'],
  'e.bitte': ['Der Nächste, bitte.'], 'e.danke': ['Danke schön.'], 'e.wirDran': ['Jetzt sind wir dran.'],
  'e.erster': ['{name}, wer ist der Erste in der Schlange?'], 'e.zweiter': ['{name}, wer ist der Zweite in der Schlange?'],
  'e.letzter': ['{name}, wer ist der Letzte in der Schlange?'], 'e.werAn': ['{name}, wer steht an {ter} Stelle?'],
  'e.stehtAn': ['An {ter} Stelle steht {wer}.'], 'e.hintenSteht': ['Ganz hinten steht {wer}.'],
  'e.vorUns': ['{name}, wie viele stehen vor uns?'], 'e.vorUnsSind': ['Vor uns stehen {zahl}.'], 'e.vorUnsSind1': ['Vor uns steht nur einer.'],
  'e.hinterUns': ['{name}, wie viele stehen hinter uns?'], 'e.hinterUnsSind': ['Hinter uns stehen {zahl}.'], 'e.hinterUnsSind1': ['Hinter uns steht nur einer.'],
  'e.stelle': ['{name}, an welcher Stelle stehst du in der Schlange?'], 'e.stelleJetzt': ['{name}, an welcher Stelle stehst du jetzt?'],
  'e.euleStelle': ['{name}, an welcher Stelle stehe ich?'],
  'e.duStelle': ['Du stehst an {ter} Stelle.'], 'e.ichStelle': ['Ich stehe an {ter} Stelle.'], 'e.zaehle': ['Ich zähle von vorne.'],

  // ---------- Teil 3: Bestellen
  'e.gutenTag': ['Was darf es sein?'], 'e.jederSorte': ['Jeder sucht sich seine Sorte aus.'], 'e.ichNehme': ['Ich nehme {Sorte}.'],
  'e.sorte': ['{name}, welche Sorte möchtest du?'], 'e.gern': ['{Sorte}, gern.'],
  'e.reichen': ['{name}, reichen die Waffeln für alle?'], 'e.reichenJa': ['Jeder hat eine Waffel.'], 'e.uebrig': ['Eine Waffel bleibt übrig.'],
  'e.fehlt': ['Eine Waffel fehlt noch.'], 'e.hole': ['Ich hole noch eine.'],
  'e.habe': ['Ich habe noch {zahl} Kugeln übrig.'], 'e.gleich': ['{name}, gibst du jedem gleich viele?'], 'e.fuerDich': ['Eine für dich.'],
  'e.jederHat': ['Jetzt hat jeder {zahl}.'], 'e.jederEine': ['Jetzt hat jeder eine.'],
  'e.fuer': ['{Z} Kugeln für {zahl}.'], 'e.wieViele': ['{name}, wie viele bekommt jeder?'],
  'e.welche': ['Welche kommt jetzt?'], 'e.naechste': ['{name}, welche Kugel kommt als nächste?'], 'e.muster': ['{A}, {b}, {a}, {b}. Dann kommt {a}.'],
  // Muster in der langen Reihe (M4, M5). {a}, {b}, {c}: die drei Kugeln des Musters, {Sorte} die gesuchte.
  'e.reihe': ['Ich lege die Kugeln schön in eine Reihe.'], 'e.luecke': ['Eine Kugel fehlt noch in meiner Reihe.'],
  'e.legstDu': ['{name}, legst du die passende Kugel in die Lücke?'], 'e.passt': ['Danke. Jetzt ist die Reihe ganz.'],
  'e.stimmtNicht': ['In der Reihe stimmt etwas nicht.'], 'e.wo': ['{name}, welche Kugel ist vertauscht?'], 'e.vertan': ['Da habe ich mich vertan.'],
  'e.kernZwei': ['{a}, {b}, {c}, {a}, {b}, {c}.'], 'e.dannKommt': ['Dann kommt {Sorte}.'],
  'e.inDieLuecke': ['In die Lücke kommt {Sorte}.'], 'e.hierhin': ['Hierhin gehört {Sorte}.'],
  'e.schmecken': ['Lasst es euch schmecken.'],

  // ---------- Teil 4: Auf der Bank
  'e.kalt': ['Mein Eis ist kalt und süß.'], 'e.meins': ['Meins schmeckt nach {Sorte}.'],
  // Unterschied: Wie viele Kugeln mehr?
  'e.nur1': ['Ich möchte nur eine Kugel.'], 'e.nurN': ['Ich möchte nur {zahl} Kugeln.'], 'e.duBekommst': ['Du bekommst {zahl} Kugeln.'],
  'e.hastMehr.G': ['{name}, wie viele Kugeln hast du mehr als unser Gast?'], 'e.hastMehr.E': ['{name}, wie viele Kugeln hast du mehr als ich?'],
  'e.bekommstMehr.G': ['{name}, wie viele Kugeln bekommst du mehr als unser Gast?'], 'e.bekommstMehr.E': ['{name}, wie viele Kugeln bekommst du mehr als ich?'],
  'e.eineMehr': ['Du hast eine Kugel mehr.'], 'e.nMehr': ['Du hast {zahl} Kugeln mehr.'], 'e.sollGleich': ['Beide Waffeln sollen gleich viele Kugeln haben.'],
  'e.legstKugeln': ['{name}, legst du Kugeln auf diese Waffel?'], 'e.eineZuViel': ['Das ist eine zu viel. Ich nehme sie wieder.'], 'e.legeDazu': ['Ich lege sie dazu.'], 'e.jetztGleich': ['Jetzt sind es gleich viele.'],
  'e.duMehr': ['Du hast mehr als ich.'], 'e.werMehr': ['{name}, wer hat mehr Kugeln?'], 'e.hierMehr': ['Hier sind es mehr Kugeln.'],

  // ---------- Teil 5: Weitergehen
  'e.weiter.A1': ['Das Eis war lecker.'], 'e.weiter.A2': ['Kommt, wir gehen weiter.'], 'e.weiter.A2Z': ['Kommt, wir gehen zurück zur Brücke.'],
  'e.weiter.B1': ['Schaut, der Eiswagen fährt weiter.'], 'e.weiter.B2': ['Wir gehen auch weiter.'], 'e.weiter.B2Z': ['Wir gehen auch. Zurück über die Brücke.'],

  // ---------- S4 Wippe und Sandkasten, Teil 1: Ankommen
  'w.ankommen.A1': ['Die Wippe ist frei.'], 'w.ankommen.A2': ['Ich setze mich auf diese Seite.'],
  'w.ankommen.B1': ['Wollen wir wippen?'], 'w.ankommen.B2': ['Ja. Ich nehme den anderen Sitz.'],

  // ---------- Teil 2: Wippen
  'w.welche': ['{name}, welche Seite geht hinunter?'], 'w.wer': ['{name}, wer ist schwerer?'], 'w.unten': ['Wer unten sitzt, ist schwerer.'],
  'w.ichSchwerer': ['Ich bin schwerer als du.'], 'w.soNicht': ['So geht es nicht auf und ab.'], 'w.dazu': ['Ich setze mich dazu.'], 'w.jetzt': ['Jetzt wippt es.'],

  // ---------- Die Messlatte
  'w.gross': ['Bin ich groß genug für die große Rutsche?'], 'w.strich': ['{name}, reicht der Kopf bis an den Strich?'],
  'w.reicht': ['Der Kopf reicht bis an den Strich.'], 'w.reichtNicht': ['Bis zum Strich fehlt noch ein Stück.'],

  // ---------- Teil 3: Im Sand
  'w.backen': ['Wir backen einen Sandkuchen.'], 'w.voll': ['Die Form muss voll werden.'],
  'w.eimer': ['{name}, mit welchem Eimer geht es schneller?'], 'w.mal': ['{Z} Mal. Die Form ist voll.'],
  'w.wieOft': ['{name}, wie oft muss der kleine Eimer schütten?'], 'w.jetztKlein': ['Jetzt nehme ich den kleinen Eimer.'],
  'w.bauen': ['{name}, was möchtest du im Sand bauen?'], 'w.schoen': ['Das ist schön geworden.'],

  // ---------- Teil 4: Kuchen verteilen
  'w.jederGleich': ['Jetzt hat jeder gleich viele.'], 'w.duHast': ['Du hast {zahl}.'], 'w.ichHabe': ['Und du hast {zahl}.'], 'w.schiebe': ['Ich schiebe einen hinüber.'],
  'w.fuerDich': ['Einer für dich. Einer für mich.'], 'w.nichtEssen': ['Die essen wir aber nur zum Spaß.'],

  // ---------- Teil 5: Weitergehen
  'w.weiter.A1': ['Ich habe Sand in den Schuhen.'], 'w.weiter.A2': ['Klopft euch ab. Dann gehen wir weiter.'], 'w.weiter.A2Z': ['Klopft euch ab. Dann gehen wir zurück.'],
  'w.weiter.B1': ['Die Kuchen bleiben hier stehen.'], 'w.weiter.B2': ['Vielleicht freut sich jemand darüber. Kommt weiter.'], 'w.weiter.B2Z': ['Vielleicht freut sich jemand darüber. Zurück zur Brücke.'],
}, { klein: KLEIN, gross: GROSS });

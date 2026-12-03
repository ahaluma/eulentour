// Alle Sätze an der Brücke, nach docs/bach-verlauf.md. Der Name des Spielers steht nur in Fragen und Bitten an
// ihn. Platzhalter: {name} der Spieler, {n} und {Z} Zahlen, {f} eine Farbe („rot“), {F} dieselbe groß,
// {fe} „rote“, {fen} „roten“, {kopf} ein Kopf („rund“), {te} eine Ordnungszahl („dritte“), {ten} „dritten“.
import { gruppiere } from '../../skript/saetze.js';
import { KLEIN, GROSS, SCHULE } from './saetze-alter.js';

export default gruppiere({
  // ---------- Teil 1: Ankommen
  'ankommen.A1': ['Schaut, die Brücke ist kaputt.'], 'ankommen.A2': ['Das Hochwasser war in der Nacht hier.'],
  'ankommen.A3': ['So kommen wir nicht hinüber.'], 'ankommen.A4': ['Wir reparieren sie. Dort steht die Brückenkiste.'],
  'ankommen.B1': ['Da fehlt etwas an der Brücke.'], 'ankommen.B2': ['Das Wasser hat es mitgenommen.'],
  'ankommen.B3': ['Können wir das reparieren?'], 'ankommen.B4': ['Ja. In der Kiste ist alles, was wir brauchen.'],
  // Ist die Treppe umgefallen, braucht es die Kiste nicht.
  'ankommen.T4': ['Wir reparieren sie zusammen.'], 'ankommen.T5': ['Ja. Das schaffen wir zusammen.'],
  'schaden.boden': ['Im Boden ist ein Loch.'], 'schaden.gelaender': ['Im Geländer fehlen Latten.'], 'schaden.gelaender1': ['Im Geländer fehlt eine Latte.'],
  'schaden.falsch': ['Am Geländer stimmt etwas nicht.'],
  'schaden.treppe': ['Die Treppe ist umgefallen.'],

  // ---------- Teil 2: Die Kiste
  'kiste.plan': ['Hier ist der Bauplan.'], 'kiste.bretter': ['Hier sind Bretter.'], 'kiste.hole': ['Ich hole sie heraus.'],
  'kiste.pfosten': ['Hier liegen die Pfosten.'], 'kiste.aufstellen': ['Ich stelle sie auf.'],
  'sort.wirr': ['So finden wir keine.'], 'sort.frage': ['{name}, legst du gleiche Farben zusammen?'],
  'sort.gut': ['Jetzt liegt {F} bei {F}.'], 'sort.zu': ['Die {fe} zu den {fen}.'],

  // ---------- Teil 3a: Der Boden
  'boden.fehlen': ['{name}, wie viele Bretter fehlen?'], 'boden.fehlenN': ['{Z} Bretter fehlen.'], 'boden.fehlt1': ['Ein Brett fehlt.'], 'boden.zaehle': ['Ich zähle die Plätze.'],
  'zahl': ['{Z}.'],
  'boden.breit': ['Ein Brett ist so breit.'], 'boden.passen': ['{name}, wie viele passen in das Loch?'], 'boden.passenN': ['{Z} Bretter passen hinein.'],
  'boden.glaube': ['Ich glaube, {n} Bretter fehlen.'], 'stimmt': ['{name}, stimmt das?'],
  'boden.nehme': ['Ich nehme das hier.'], 'boden.reicht': ['{name}, reicht das über die Balken?'],
  'boden.reichtJa': ['Es reicht über beide Balken.'], 'boden.zuKurz': ['Es ist zu kurz.'], 'boden.langes': ['Ich nehme ein langes.'],
  'boden.schon': ['{Z} Bretter liegen schon.'], 'boden.nochHier': ['{Z} Bretter liegen noch hier.'], 'boden.zusammen': ['{name}, wie viele sind es zusammen?'], 'boden.ichZusammen': ['Es sind {zahl} Bretter.'],
  'boden.zaehleWeiter': ['Ich lege sie dazu und zähle weiter. {Z}.'], 'boden.gleich': ['Ich zähle gleich weiter.'], 'boden.dazu': ['{name}, legst du die anderen dazu?'], 'boden.zusammenN': ['Zusammen sind es {zahl} Bretter.'],
  'boden.lege': ['{name}, legst du die Bretter hinein?'], 'boden.legeG': ['Ich lege die Bretter hinein.'], 'boden.ganz': ['Jetzt ist der Boden wieder ganz.'],

  // ---------- Teil 3b: Das Geländer
  'gel.welche': ['{name}, welche Latte kommt in die Lücke?'], 'gel.planHier': ['Auf dem Plan ist hier eine {fe}.'],
  'gel.planHoert': ['Der Plan hört hier auf.'], 'gel.weiter': ['{name}, wie geht es weiter?'],
  'gel.wort': ['{F}.'], 'gel.dann': ['Dann kommt {f}.'],
  'gel.stimmtNicht': ['Hier stimmt etwas nicht.'], 'gel.gehoert': ['{name}, welche Latte gehört hierhin?'],
  'gel.keinPlan': ['Heute ist kein Plan in der Kiste.'], 'gel.falschDrin': ['Eine Latte ist vertauscht.'],
  'gel.welcheFalsch': ['{name}, welche Latte tauschen wir aus?'], 'gel.dieHier': ['Diese Latte tauschen wir aus.'],
  'gel.passt': ['Die passt.'], 'gel.andere': ['Ich nehme eine andere.'], 'gel.rest': ['Die anderen setze ich ein.'],
  'gel.keine': ['Es sind keine {fen} mehr da.'], 'gel.nehmen': ['Dann nehmen wir {fe}.'], 'gel.wohin': ['{name}, wo kommen die {fen} hin?'],
  'gel.ueberall': ['Überall, wo {f} war.'],
  'gel.kern': ['{name}, welches Stück kommt immer wieder?'],
  'gel.kern2': ['{A} und {b}. Dann wieder {a} und {b}.'], 'gel.kern3': ['{A}, {b} und {c}. Dann wieder von vorn.'],
  'gel.koepfe': ['Der Plan zeigt nur die Köpfe.'], 'gel.kopf': ['{name}, welche Latte hat so einen Kopf?'], 'gel.kopfHier': ['Der Kopf hier ist {kopf}.'],
  'gel.passtNicht': ['Die passt nicht.'], 'gel.drehen': ['{name}, passt sie, wenn man sie dreht?'],
  'gel.gedreht': ['Jetzt passt sie.'], 'gel.auchNicht': ['Sie passt auch gedreht nicht.'],
  'gel.gebrochen': ['Die Latte hier ist durchgebrochen.'], 'gel.stuecke': ['{name}, welche zwei Stücke sind zusammen so lang?'],
  'gel.probiere': ['Ich probiere es aus.'], 'gel.zusammen': ['Die zwei sind zusammen so lang.'],
  'gel.punkte': ['Jede Latte hat Punkte.'], 'gel.nach': ['{name}, welche Latte kommt nach der {Z}?'], 'gel.nachIst': ['Nach der {Z} kommt die {Y}.'],
  'gel.wiePlan': ['Jetzt sieht es aus wie auf dem Plan.'], 'gel.ganz': ['Das Geländer ist wieder ganz.'],
  'gel.wackelt': ['Da wackelt eine.'], 'gel.wievielte': ['{name}, die wievielte ist das?'], 'gel.te': ['Die {te}.'], 'gel.locker': ['Die {te} war locker.'], 'gel.ichTe': ['Die {te} wackelt.'],

  // ---------- Teil 3c: Die Treppe
  'treppe.klein': ['Die Treppe geht von klein nach groß.'], 'treppe.stell': ['{name}, stellst du die Pfosten der Höhe nach hin?'],
  'treppe.ist': ['Jetzt ist es eine Treppe.'], 'treppe.kleinste': ['Der kleinste zuerst.'], 'treppe.dann': ['Dann der hier.'], 'treppe.groesste': ['Der größte zuletzt.'],
  'treppe.welcherG': ['Welcher ist höher?'], 'treppe.welcher': ['{name}, welcher ist höher?'], 'treppe.hoeher': ['Der hier ist höher.'],
  'treppe.fertig': ['Fertig.'], 'treppe.stimmt': ['{name}, stimmt die Treppe?'],
  'treppe.runter': ['Hier geht es wieder nach unten.'], 'treppe.stelleUm': ['Ich stelle sie um.'],

  // ---------- Teil 4: Ausprobieren und hinübergehen
  'hin.haelt': ['Sie hält.'],
  'hin.ich': ['Ich stehe auf dem {ten} Brett.'], 'hin.du': ['{name}, auf welchem stehst du?'], 'hin.duBist': ['Du stehst auf dem {ten} Brett.'],
  'hin.ichGehe': ['Ich gehe auf das {te} Brett.'],
  'hin.zaehle': ['Ich zähle die Bretter.'], 'hin.geh': ['{name}, gehst du auf das {te} Brett?'], 'hin.dasIst': ['Das ist das {te} Brett.'],
  'hin.lang': ['{Z} Bretter.'], 'hin.nach': ['Ich zähle beim Gehen nach.'], 'hin.sind': ['{Z} Bretter sind es.'],
  'hin.wackelt': ['Die Brücke wackelt gar nicht mehr.'],

  // ---------- Teil 5: Weitergehen
  'weiter.A1': ['Die Kiste bleibt hier. Für das nächste Mal.'], 'weiter.A2': ['Jetzt kommen alle wieder hinüber.'], 'weiter.A3': ['Kommt, wir gehen weiter.'],
  'weiter.B1': ['Das haben wir zusammen geschafft.'], 'weiter.B2': ['Ja. Die Brücke ist wieder heil.'], 'weiter.B3': ['Dann los.'],

  // ---------- Die Brücke ist heil
  'heil.A1': ['Die Brücke ist noch heil.'], 'heil.A2': ['Dann gehen wir gleich hinüber.'],
  // ---------- Der Rückweg vom Spielplatz
  'zurueck.1': ['Da ist wieder die Brücke.'], 'zurueck.2': ['Dahinter liegt die Wiese.'],
  'heil.B1': ['Ich höre den Bach rauschen.'], 'heil.B2': ['Kommt, über die Brücke.'],
}, { klein: KLEIN, gross: GROSS, schule: SCHULE });

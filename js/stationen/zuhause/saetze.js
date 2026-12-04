// Alle Sätze im Zuhause, nach docs/stationen.md. Der Name des Spielers steht nur in Fragen und Bitten an
// ihn. Platzhalter: {name} der Spieler, {Z} eine Zahl am Satzanfang, {zahl}, {habe} und {rest} mitten im Satz,
// {Essen} das Gericht, {wo} ein Ort mit Lagewort, {gast} der versteckte Gast. a.* gehört zum Aufräumen, v.* zum Verstecken, b.* zum Backen,
// t.* zum Essen am Tisch, z.* zu allen.
import ERSTE_KLASSE from '../erstklasse-saetze.js';

import { gruppiere } from '../../skript/saetze.js';
import { KLEIN, GROSS, SCHULE } from './saetze-alter.js';

export default gruppiere({
  ...ERSTE_KLASSE,
  'zahl': ['{Z}.'], 'stimmt': ['{du}Stimmt das?'],

  // ---------- Hereinkommen und Gehen
  'z.haende': ['Zuerst waschen wir uns die Hände.'],
  'z.raus': ['{du}Gehen wir noch einmal raus?'], 'z.rausJa': ['Dann gehen wir wieder zur Kreuzung.'],
  'z.bleiben': ['Dann bleiben wir zu Hause.'], 'z.heim': ['Dann gehe ich jetzt nach Hause.'], 'z.bisMorgenGast': ['Komm gut nach Hause.'], 'z.schlafGut': ['Du bist müde. Schlaf gut.'], 'z.bisMorgen': ['Ich schlafe mich jetzt aus. Bis morgen.'],

  // ---------- H2 Kinderzimmer aufräumen, Teil 1
  'a.an.A1': ['Hier liegt alles auf dem Boden.'], 'a.an.A2': ['Da kann man gar nicht spielen. {Hilfst du|Helft ihr} mir beim Aufräumen?'], 'a.an.A3': ['Klar. Zusammen geht das schnell.'],
  'a.an.B1': ['Mein Zimmer ist unordentlich. {Hilfst du|Helft ihr} mir beim Aufräumen?'], 'a.an.B2': ['Wir helfen dir.'], 'a.an.B3': ['Ich fange bei den Autos an.'],
  'a.zuerst': ['{du}Was räumen wir zuerst auf?'], 'a.damit': ['Damit fangen wir an.'],
  // Teil 2: In die Kisten
  'a.jedes': ['Jedes Ding hat seine Kiste.'], 'a.raeumst': ['{du}Räumst du die Spielsachen ein?'],
  'a.falsch.0': ['Das ist ein Auto. Es gehört hierhin.', 'Halt, das ist doch ein Auto. Das kommt hier hinein.'], 'a.falsch.1': ['Das ist ein Ball. Er gehört hierhin.', 'Halt, das ist doch ein Ball. Der kommt hier hinein.'], 'a.falsch.2': ['Das ist ein Kuscheltier. Es gehört hierhin.', 'Halt, das ist doch ein Kuscheltier. Das kommt hier hinein.'],
  'a.wohin': ['Wohin kommt das?'], 'a.welcheKiste': ['{du}In welche Kiste gehört das?'],
  'a.zu.0': ['Das Auto kommt zu den Autos.'], 'a.ichKiste': ['Das kommt in diese Kiste.'], 'a.ichKlotz': ['Dieser Klotz passt.'], 'a.ichBuch': ['Dieses kommt jetzt.'], 'a.zu.1': ['Der Ball kommt zu den Bällen.'], 'a.zu.2': ['Das Kuscheltier kommt zu den Kuscheltieren.'],
  'a.ohne1': ['Die Autos zu den Autos.'], 'a.ohne2': ['Die Bälle zu den Bällen.'], 'a.rest': ['Den Rest räumen wir zusammen ein.'],
  // Teil 3: Formenbox, Bücher, Ball und Teddy
  'a.box': ['Die Klötze kommen in die Box.'], 'a.steckst': ['{du}Steckst du jeden Klotz in sein Loch?'], 'a.passtHier': ['Hier passt er nicht hinein.'],
  'a.passtNicht': ['Der passt nicht.'], 'a.drehen': ['{du}Passt der Klotz, wenn wir ihn drehen?'], 'a.jetztPasst': ['Gedreht passt er.'],
  'a.welcherKlotz': ['{du}Welcher Klotz passt in dieses Loch?'], 'a.form.0': ['Das Loch ist rund. Der runde Klotz passt.'], 'a.form.1': ['Das Loch hat drei Ecken. Das Dreieck passt.'], 'a.form.2': ['Das Loch hat vier Ecken. Das Viereck passt.'],
  'a.klotzOhne': ['Die Klötze kommen in die Box.'],
  'a.buecher': ['Die Bücher stehen der Größe nach im Regal.'], 'a.stellst': ['{du}Stellst du sie vom kleinsten zum größten?'], 'a.geordnet': ['Jetzt stehen die Bücher vom kleinsten zum größten.'], 'a.vergleiche': ['Dieses ist kleiner. Es kommt weiter nach links.'],
  'a.welchesJetzt': ['Welches kommt jetzt?'], 'a.naechstes': ['{du}Welches Buch kommt als nächstes?'], 'a.kleiner': ['Dieses ist das kleinere. Es kommt zuerst.'],
  'a.ball': ['{du}Legst du den Ball unter das Bett?'], 'a.ballIst': ['Jetzt liegt der Ball unter dem Bett.'], 'a.teddy': ['{du}Setzt du den Teddy zwischen die Kissen?'], 'a.teddyIst': ['Jetzt sitzt der Teddy zwischen den Kissen.'],
  'a.ballOhne': ['Der Ball kommt unter das Bett.'], 'a.teddyOhne': ['Der Teddy sitzt zwischen den Kissen.'],
  'a.frei': ['Jetzt ist der Boden frei.'], 'a.spielen': ['Jetzt können wir spielen.'],
  // Teil 4: Verstecken. {wo} ist ein Ort mit Lagewort: „hinter dem Vorhang“.
  'v.spielen': ['Wir spielen Verstecken. Ich verstecke mich.'], 'v.zaehlen': ['Wir schauen weg und zählen bis drei.'],
  'v.woIst': ['Wo ist {gast}?'], 'v.ichDort': ['Ich schaue dort nach.'], 'v.ichHier': ['Ich verstecke mich hier.'], 'v.niemand': ['Hier ist niemand.'], 'v.wo': ['{du}Weißt du, wo {gast} ist? Zeig es mir.'], 'v.gefunden': ['Du hast mich gefunden.'], 'v.hier': ['Hier bin ich.'], 'v.ichWar': ['Ich war {wo}.'],
  'v.glaube': ['Ich glaube, {gast} ist {wo}.'], 'v.sehe': ['Ich sehe etwas {wo}.'], 'v.nachsehen': ['{du}Wo schauen wir nach?'],
  'v.du': ['{du}Jetzt bist du dran. Versteck dich schnell!'], 'v.suche': ['Ich suche dich.'], 'v.nichtHier': ['Hier bist du nicht.'], 'v.duWarst': ['Gefunden. Du warst {wo}.'],
  // Teil 5: Gleiches Bild finden. {Was} ein Bild mit Artikel am Satzanfang („Der Ball“), {was} mitten im Satz.
  'k.dose': ['In der Dose sind unsere Bildkarten.', 'Wir spielen mit den Bildkarten.'], 'k.regel': ['Ein Bild ist auf beiden Karten.'],
  'k.zelt': ['Wir spielen im Zelt.', 'Komm, wir kriechen ins Zelt.'],
  'k.gastHeim': ['Ich muss jetzt nach Hause.', 'Ich gehe jetzt heim.'], 'k.gastBisBald': ['Bis bald.'],
  'k.wette': ['Wir spielen um die Wette.', 'Wir suchen beide gleichzeitig.'], 'k.wer': ['Wer es zuerst findet, bekommt die Karte.'], 'k.los': ['Achtung, fertig, los!'],
  'k.ruf': ['{Was}!'], 'k.nur': ['{Was} ist nur auf einer Karte.'], 'k.irrt': ['Ich habe mich geirrt. {Was} ist nur auf einer Karte.'],
  'k.duSchneller': ['Du warst schneller.', 'Die Karte ist für dich.', 'Gut gesehen.'], 'k.ichSchneller': ['Ich war schneller.', 'Die Karte ist für mich.'],
  'k.spaeter': ['Wir spielen ein andermal weiter.'],
  // Am Ende: Punkte zählen und der Stern an der Tafel.
  'k.zaehlen': ['Jetzt zählen wir die Karten.'], 'k.meineSind': ['Das sind meine Karten.'], 'k.deineSind': ['Und das sind deine Karten.'],
  'k.duMehr': ['Du hast mehr Karten. Du hast gewonnen.'], 'k.ichMehr': ['Ich habe mehr Karten. Diesmal habe ich gewonnen.'], 'k.naechstes': ['Nächstes Mal gewinnst du vielleicht.'],
  'k.weg': ['Die Karten kommen wieder in die Dose.'], 'k.sternDu': ['Dein Stern kommt an die Tafel.'], 'k.sternIch': ['Mein Stern kommt an die Tafel.'],
  // Teil 5: Hinausgehen
  'a.ab.A1': ['Das Zimmer ist aufgeräumt.'], 'a.ab.A2': ['Jetzt habe ich Hunger.'],
  'a.ab.B1': ['Aufgeräumt spielt es sich viel schöner.'], 'a.ab.B2': ['{Komm|Kommt}, wir gehen in die Küche.'],

  // ---------- H3 Kuchen backen, Teil 1
  'b.an.A1': ['Heute backen wir einen Kuchen.'], 'b.an.A2': ['Ich backe gern.'],
  'b.an.B1': ['Wir backen einen Kuchen.'], 'b.an.B2': ['Was brauchen wir dafür?'], 'b.an.B3': ['Das steht im Rezept.'],
  // Teil 2: Eier holen
  'b.rezept': ['Das Rezept zeigt, wie viele Eier wir brauchen.'], 'b.holst': ['{du}Holst du so viele Eier aus dem Karton?'],
  'b.welche': ['Welche Zahl steht da?'], 'b.wieViele': ['{du}Wie viele Eier brauchen wir?'], 'b.brauchen': ['Wir brauchen {zahl} Eier.'],
  'b.ichHole': ['Ich hole sie.'], 'b.zuWenig': ['Es fehlen noch welche. Ich hole sie.'], 'b.zuViel': ['Das sind zu viele. Ich lege welche zurück.'],
  'b.nichtVoll': ['Der Karton ist nicht mehr voll.'], 'b.nochKarton': ['{du}Wie viele Eier sind noch im Karton?'],
  'b.reiheUnd': ['Eine volle Reihe und {rest}. Das sind {zahl}.'], 'b.imKarton': ['Im Karton sind noch {zahl} Eier.'], 'b.imKarton1': ['Im Karton ist noch ein Ei.'],
  'b.sindNoch': ['Es sind noch {zahl}.'],
  'b.neuerKarton': ['Im Kühlschrank ist noch ein Karton.'], 'b.zaehlMit': ['{du}Tippst du alle Eier an und zählst mit mir?'], 'b.alleSind': ['In beiden Kartons sind {zahl} Eier.'],
  // Erste Klasse (E1, E2): Während der Kuchen backt.
  'b.warten': ['Der Kuchen braucht noch. Wir schauen nach den Eiern.'],
  'b.wieVieleLeer': ['{du}Wie viele Plätze im Karton sind leer?'], 'b.leerSind': ['{A} Eier und {b} leere Plätze. Das sind zehn.'],
  'b.leerMeint': ['Im Karton sind noch {a} Plätze leer.'], 'b.ichLeer': ['{Z} Plätze sind leer.'], 'b.ichLeer1': ['Ein Platz ist leer.'],
  'b.nochEinKarton': ['Im Kühlschrank ist ein Karton mit {a} Eiern.'], 'b.passenNoch': ['{du}Wie viele Eier passen da noch hinein?'],
  'b.vollerKarton': ['Ich hole einen vollen Karton für morgen.'], 'b.dannZusammen': ['{du}Wie viele Eier haben wir dann zusammen?'],
  'b.zusammenEier': ['{du}Wie viele Eier sind es zusammen?'], 'b.dasSind': ['Das sind {a} Eier.'],
  'b.zehnUnd': ['Zehn und {a} sind {b}.'],
  // Es reicht nicht
  'b.braucht': ['Das Rezept braucht {zahl}. Wir haben {habe}.'], 'b.reichen': ['{du}Reichen die Eier?'], 'b.reichenNein': ['Die Eier reichen noch nicht.'],
  'b.fehlen': ['{du}Wie viele Eier fehlen?'], 'b.fehlenSind': ['Es fehlen {zahl}.'], 'b.fehlt1': ['Es fehlt eins.'],
  'b.dazu': ['{Z} und {zahl} dazu.'], 'b.dazu1': ['{Z} und eins dazu.'], 'b.zusammen': ['{du}Wie viele sind es zusammen?'], 'b.zusammenSind': ['Zusammen sind es {zahl}.'], 'b.genug': ['Jetzt haben wir genug.'],
  // Teil 3: Aufschlagen und rühren
  'b.wer': ['{du}Wer schlägt die Eier auf?'], 'b.ich': ['Ich schlage sie auf.'], 'b.duSchlaegst': ['{Gast} schlägt sie auf.'],
  'b.zweiDrin': ['Zwei sind schon drin.'], 'b.liegenNoch': ['{du}Wie viele Eier liegen noch da?'], 'b.liegen': ['Da liegen noch {zahl}.'], 'b.liegt1': ['Da liegt noch eins.'],
  // Dazutun und Wegnehmen selbst machen (docs/stationen.md).
  'b.hierSind': ['Hier sind {zahl} Eier.'], 'b.holstDazu': ['{du}Holst du Eier dazu, bis es {zahl} sind?'],
  'b.legstBis': ['{du}Legst du Eier hinein, bis noch {zahl} liegen?'], 'b.legstBis1': ['{du}Legst du Eier hinein, bis noch eins liegt?'],
  'b.ichLege': ['Ich lege noch welche hinein.'],
  'b.alleDrin': ['Alle Eier sind drin.'], 'b.ruehren1': ['Darf ich rühren?'], 'b.ruehren2': ['Ja. Ich halte die Schüssel fest.'], 'b.ruehren3': ['Der Teig ist schön glatt.'],
  // Teil 4: In den Ofen
  'b.ofen1': ['Der Kuchen muss jetzt backen. Das dauert eine Weile.'], 'b.ofen2': ['Wir räumen solange auf.'], 'b.ofen3': ['Es riecht schon gut.'], 'b.ofen4': ['Die Uhr klingelt. Der Kuchen ist fertig.'],
  // Gewicht beim Aufräumen: der Eierkarton oder das Rezept?
  'b.schwerTragen': ['Ich trage das Schwere.'], 'b.wasSchwerer': ['{du}Was ist schwerer zu tragen?'],
  'b.kartonIst': ['Der Eierkarton ist schwerer.'], 'b.rezeptIst': ['Das Rezept ist schwerer.'],
  'b.kartonSchwer': ['Der Eierkarton ist schwerer. Da sind Eier drin.'], 'b.eierDrin': ['Da sind Eier drin.'], 'b.ichTrage': ['Ich trage den Karton mit beiden Händen.'],
  // Teil 5: Der Kuchen kühlt ab
  'b.heissTisch': ['Er ist noch heiß. Wir decken solange den Tisch.'], 'b.heissWarten': ['Er ist noch heiß. Wir warten kurz.'], 'b.fuerJeden': ['Für jeden ein Stück.'], 'b.gutGeworden': ['Der ist gut geworden.'],

  // ---------- H1 Essen, Teil 1
  't.an.A1': ['Ich habe Hunger.'], 't.an.A2': ['Es gibt {Essen}. Gleich kommt noch Besuch.'], 't.an.A2ohne': ['Es gibt {Essen}.'], 't.an.A3': ['Dann decken wir den Tisch.'],
  't.an.B1': ['Was gibt es heute?'], 't.an.B2': ['{Essen}. Und es kommt noch Besuch.'], 't.an.B2ohne': ['Heute gibt es {Essen}.'], 't.an.B3': ['Wir decken den Tisch.'],
  // Teil 2: Tisch decken
  't.wirSind': ['Wir sind drei.'], 't.wirSind1': ['Wir sind drei, und einer kommt noch.'], 't.wirSind2': ['Wir sind drei, und zwei kommen noch.'],
  't.schrank': ['Die Teller stehen im Schrank.'], 't.holstTeller': ['{du}Holst du für jeden einen Teller?'],
  't.platzLeer': ['Hier fehlt noch ein Teller.'], 't.zuViel': ['Ein Teller ist übrig. Er kommt zurück.'], 't.jederTeller': ['Jeder Platz hat einen Teller.'],
  't.ichHoleTeller': ['Ich hole die Teller.'], 't.wieVieleTeller': ['{du}Wie viele Teller brauchen wir?'], 't.brauchenTeller': ['Wir brauchen {zahl} Teller.'],
  't.fehltWas': ['{Schau|Schaut} einmal auf die Stühle.'], 't.stuehle': ['{du}Reichen die Stühle für alle?'], 't.ohneStuhl': ['Dieser Teller hat keinen Stuhl.'], 't.stuehleJa': ['Jeder Teller hat einen Stuhl.'],
  't.wieVieleStuehle': ['{du}Wie viele Stühle fehlen?'], 't.fehlenStuehle': ['Es fehlen {zahl} Stühle.'], 't.fehltStuhl': ['Es fehlt ein Stuhl.'], 't.holeStuehle': ['Ich hole sie von der Wand.'],
  't.loeffelRechts': ['Der Löffel liegt rechts neben dem Teller.'], 't.legstLoeffel': ['{du}Legst du die Löffel hin?'], 't.dasRechts': ['Das ist rechts.'],
  't.fertig': ['Die Löffel liegen.'], 't.alleRechts': ['{du}Liegen alle Löffel rechts?'], 't.dieserLinks': ['Dieser Löffel liegt links.'], 't.jetztRechts': ['Jetzt liegen alle rechts.'], 't.alleRechtsJa': ['Alle Löffel liegen rechts.'],
  't.eckig': ['Die Servietten sind eckig.'], 't.wasRund': ['{du}Was auf dem Tisch ist rund?'], 't.tellerRund': ['Der Teller ist rund.'],
  // Eier aus zwei Kartons: Zerlegen.
  'ze.nehme': ['Ich nehme {zahl} aus diesem Karton.'], 'ze.und': ['Und {zahl} aus dem anderen.'], 'ze.zurueck': ['Ich lege sie zurück.'],
  'ze.anders': ['{du}Holst du {zahl} Eier anders aus den zwei Kartons?'], 'ze.sind': ['{Z} und {zahl} sind zusammen {summe}.'],
  'ze.ausBeiden': ['Ich hole Eier aus beiden Kartons.'], 'ze.zusammen': ['{du}Wie viele Eier sind es zusammen?'], 'ze.anderen': ['{du}Wie viele nehmen wir aus dem anderen?'],
  'ze.andersherum': ['Jetzt machen wir es andersherum.'], 'ze.dann': ['{du}Wie viele Eier sind es dann zusammen?'], 'ze.gleich': ['Wieder gleich viele. Egal, womit wir anfangen.'],
  'ze.meint': ['{Z} und {zahl} sind {summe}.'], 'ze.zuViel': ['Eines ist zu viel. Ich lege es zurück.'],
  // Saft zum Essen: Inhalt vergleichen.
  'sa.durst': ['Ich habe Durst.'], 'sa.hier': ['Hier ist Saft.'], 'sa.ichMehr': ['Hier ist mehr Saft.'], 'sa.ichBis': ['Bis hierhin geht er.'], 'sa.mehr': ['{du}In welchem Glas ist mehr Saft?'], 'sa.hoeher': ['Hier steht der Saft höher. Hier ist mehr.'], 'sa.breiter': ['Das Glas ist viel breiter. Hier ist mehr.'],
  'sa.schuette': ['Ich schütte den Saft in das breite Glas.'], 'sa.wieHoch': ['{du}Wie hoch steht er dann?'], 'sa.tiefer': ['Der Saft steht jetzt tiefer. Das Glas ist breiter.'],
  'sa.gleichVoll': ['Die zwei Gläser sind gleich voll.'], 'sa.weniger': ['Jetzt ist es weniger Saft.'], 'sa.immerNoch': ['Es ist immer noch gleich viel Saft.'],
  'sa.zurueck': ['Ich schütte den Saft zurück.'], 'sa.gleich': ['Es ist gleich viel. Das Glas ist nur breiter.'], 'sa.fuerEuch': ['Der Saft ist für euch.'],
  't.ohne1': ['Ein Teller für jeden. Ein Löffel für jeden.'], 't.ohne2': ['Die Servietten lege ich hin.'],
  // Teil 3: Es klingelt
  't.klingelt': ['Es klingelt. Ich mache auf.'], 't.komm': ['Schön, dass du da bist. Komm herein.'], 't.kommt': ['Schön, dass ihr da seid. Kommt herein.'],
  't.nochJemand': ['Da ist noch jemand mitgekommen.'], 't.tellerJetzt': ['{du}Wie viele Teller brauchen wir jetzt?'], 't.jetztTeller': ['Jetzt brauchen wir {zahl} Teller.'],
  't.sitzen': ['{Z} sitzen schon.'], 't.kommenNoch': ['{du}Wie viele kommen noch an den Tisch?'], 't.kommenNochSind': ['Es kommen noch {zahl}.'], 't.kommtNoch1': ['Einer kommt noch.'],
  't.setzt': ['Setzt euch. Für jeden ist ein Platz da.'], 't.neben': ['{du}Neben wem möchtest du sitzen?'], 't.zuMir': ['Komm, setz dich zu mir.'], 't.ichNeben': ['Ich sitze neben {dem}.'],
  // Teil 4: Essen
  't.appetit': ['Guten Appetit.'], 't.warm.Suppe': ['Die Suppe ist schön warm.'], 't.warm.Nudeln': ['Die Nudeln sind schön warm.'], 't.schmeckt': ['Danke schön. Das schmeckt gut.'],
  't.geschnitten': ['Ich habe {zahl} Stücke geschnitten.'], 't.gleich': ['{du}Gibst du jedem gleich viele?'], 't.fuerDich': ['Eins für dich.'],
  't.jederHat': ['Jeder hat {zahl} Stücke.'], 't.jederEins': ['Jeder hat ein Stück.'], 't.fuer': ['{Z} Stücke für {zahl}.'], 't.wieVieleJeder': ['{du}Wie viele bekommt jeder?'],
  't.ohneKuchen': ['Für jeden ein Stück. Und dann noch eines.'], 't.kuchenGut': ['Der Kuchen schmeckt gut.'],
  // Teil 5: Abräumen
  't.ab.A1': ['Danke für das Essen.'], 't.ab.A3': ['Ich bin satt.'],
  't.ab.B1': ['Ich trage die Teller zum Waschbecken.'], 't.ab.B2': ['Ich wische den Tisch ab.'], 't.ab.B3': ['Das war schön bei euch.'],
}, { klein: KLEIN, gross: GROSS, schule: SCHULE });

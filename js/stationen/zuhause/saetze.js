// Alle Sätze im Zuhause, nach docs/zuhause-verlauf.md. Der Name des Spielers steht nur in Fragen und Bitten an
// ihn. Platzhalter: {name} der Spieler, {Z} eine Zahl am Satzanfang, {zahl}, {habe} und {rest} mitten im Satz,
// {Essen} das Gericht. b.* gehört zum Backen, t.* zum Essen am Tisch, z.* zu beiden.
export default {
  'zahl': ['{Z}.'], 'stimmt': ['{name}, stimmt das?'],

  // ---------- Hereinkommen und Gehen
  'z.haende': ['Zuerst waschen wir uns die Hände.'],
  'z.raus': ['{name}, gehen wir noch einmal raus?'], 'z.rausJa': ['Dann gehen wir wieder zur Kreuzung.'],
  'z.bleiben': ['Dann bleiben wir zu Hause.'], 'z.tschuess': ['Tschüss. Bis morgen.'], 'z.bisMorgen': ['Ich schlafe mich jetzt aus. Bis morgen.'],

  // ---------- H3 Kuchen backen, Teil 1
  'b.an.A1': ['Heute backen wir einen Kuchen.'], 'b.an.A2': ['Ich backe gern.'],
  'b.an.B1': ['Wir backen einen Kuchen.'], 'b.an.B2': ['Was brauchen wir dafür?'], 'b.an.B3': ['Das steht im Rezept.'],
  // Teil 2: Eier holen
  'b.rezept': ['Das Rezept zeigt, wie viele Eier wir brauchen.'], 'b.holst': ['{name}, holst du so viele Eier aus dem Karton?'],
  'b.welche': ['Welche Zahl steht da?'], 'b.wieViele': ['{name}, wie viele Eier brauchen wir?'], 'b.brauchen': ['Wir brauchen {zahl} Eier.'],
  'b.ichHole': ['Ich hole sie.'], 'b.zuWenig': ['Es fehlen noch welche. Ich hole sie.'], 'b.zuViel': ['Das sind zu viele. Ich lege welche zurück.'],
  'b.nichtVoll': ['Der Karton ist nicht mehr voll.'], 'b.nochKarton': ['{name}, wie viele Eier sind noch im Karton?'],
  'b.reiheUnd': ['Eine volle Reihe und {rest}. Das sind {zahl}.'], 'b.imKarton': ['Im Karton sind noch {zahl} Eier.'], 'b.imKarton1': ['Im Karton ist noch ein Ei.'],
  'b.sindNoch': ['Es sind noch {zahl}.'],
  'b.neuerKarton': ['Im Kühlschrank ist noch ein Karton.'], 'b.zaehlMit': ['{name}, tippst du alle Eier an und zählst mit mir?'], 'b.alleSind': ['In beiden Kartons sind {zahl} Eier.'],
  // Es reicht nicht
  'b.braucht': ['Das Rezept braucht {zahl}. Wir haben {habe}.'], 'b.reichen': ['{name}, reichen die Eier?'], 'b.reichenNein': ['Die Eier reichen noch nicht.'],
  'b.fehlen': ['{name}, wie viele Eier fehlen?'], 'b.fehlenSind': ['Es fehlen {zahl}.'], 'b.fehlt1': ['Es fehlt eins.'],
  'b.dazu': ['{Z} und {zahl} dazu.'], 'b.dazu1': ['{Z} und eins dazu.'], 'b.zusammen': ['{name}, wie viele sind es zusammen?'], 'b.zusammenSind': ['Zusammen sind es {zahl}.'], 'b.genug': ['Jetzt haben wir genug.'],
  // Teil 3: Aufschlagen und rühren
  'b.wer': ['{name}, wer schlägt die Eier auf?'], 'b.ich': ['Ich schlage sie auf.'],
  'b.zweiDrin': ['Zwei sind schon drin.'], 'b.liegenNoch': ['{name}, wie viele Eier liegen noch da?'], 'b.liegen': ['Da liegen noch {zahl}.'], 'b.liegt1': ['Da liegt noch eins.'],
  'b.alleDrin': ['Alle Eier sind drin.'], 'b.ruehren1': ['Darf ich rühren?'], 'b.ruehren2': ['Ja. Ich halte die Schüssel fest.'], 'b.ruehren3': ['Der Teig ist schön glatt.'],
  // Teil 4: In den Ofen
  'b.ofen1': ['Der Kuchen muss jetzt backen. Das dauert eine Weile.'], 'b.ofen2': ['Wir räumen solange auf.'], 'b.ofen3': ['Es riecht schon gut.'], 'b.ofen4': ['Die Uhr klingelt. Der Kuchen ist fertig.'],
  // Teil 5: Der Kuchen kühlt ab
  'b.heissTisch': ['Er ist noch heiß. Wir decken solange den Tisch.'], 'b.heissWarten': ['Er ist noch heiß. Wir warten kurz.'], 'b.fuerJeden': ['Für jeden ein Stück.'], 'b.gutGeworden': ['Der ist gut geworden.'],

  // ---------- H1 Essen, Teil 1
  't.an.A1': ['Ich habe Hunger.'], 't.an.A2': ['Es gibt {Essen}. Gleich kommt noch Besuch.'], 't.an.A2ohne': ['Es gibt {Essen}.'], 't.an.A3': ['Dann decken wir den Tisch.'],
  't.an.B1': ['Was gibt es heute?'], 't.an.B2': ['{Essen}. Und es kommt noch Besuch.'], 't.an.B2ohne': ['Heute gibt es {Essen}.'], 't.an.B3': ['Wir decken den Tisch.'],
  // Teil 2: Tisch decken
  't.wirSind': ['Wir sind drei.'], 't.wirSind1': ['Wir sind drei, und einer kommt noch.'], 't.wirSind2': ['Wir sind drei, und zwei kommen noch.'],
  't.schrank': ['Die Teller stehen im Schrank.'], 't.holstTeller': ['{name}, holst du für jeden einen Teller?'],
  't.platzLeer': ['Hier fehlt noch ein Teller.'], 't.zuViel': ['Ein Teller ist übrig. Er kommt zurück.'], 't.jederTeller': ['Jeder Platz hat einen Teller.'],
  't.ichHoleTeller': ['Ich hole die Teller.'], 't.wieVieleTeller': ['{name}, wie viele Teller brauchen wir?'], 't.brauchenTeller': ['Wir brauchen {zahl} Teller.'],
  't.fehltWas': ['Schaut einmal auf die Stühle.'], 't.stuehle': ['{name}, reichen die Stühle für alle?'], 't.ohneStuhl': ['Dieser Teller hat keinen Stuhl.'], 't.stuehleJa': ['Jeder Teller hat einen Stuhl.'],
  't.wieVieleStuehle': ['{name}, wie viele Stühle fehlen?'], 't.fehlenStuehle': ['Es fehlen {zahl} Stühle.'], 't.fehltStuhl': ['Es fehlt ein Stuhl.'], 't.holeStuehle': ['Ich hole sie von der Wand.'],
  't.loeffelRechts': ['Der Löffel liegt rechts neben dem Teller.'], 't.legstLoeffel': ['{name}, legst du die Löffel hin?'], 't.dasRechts': ['Das ist rechts.'],
  't.fertig': ['Die Löffel liegen.'], 't.alleRechts': ['{name}, liegen alle Löffel rechts?'], 't.dieserLinks': ['Dieser Löffel liegt links.'], 't.jetztRechts': ['Jetzt liegen alle rechts.'], 't.alleRechtsJa': ['Alle Löffel liegen rechts.'],
  't.eckig': ['Die Servietten sind eckig.'], 't.wasRund': ['{name}, was auf dem Tisch ist rund?'], 't.tellerRund': ['Der Teller ist rund.'],
  't.ohne1': ['Ein Teller für jeden. Ein Löffel für jeden.'], 't.ohne2': ['Die Servietten lege ich hin.'],
  // Teil 3: Es klingelt
  't.klingelt': ['Es klingelt. Ich mache auf.'], 't.gutenTag': ['Guten Tag.'], 't.komm': ['Schön, dass du da bist. Komm herein.'], 't.kommt': ['Schön, dass ihr da seid. Kommt herein.'],
  't.nochJemand': ['Da ist noch jemand mitgekommen.'], 't.tellerJetzt': ['{name}, wie viele Teller brauchen wir jetzt?'], 't.jetztTeller': ['Jetzt brauchen wir {zahl} Teller.'],
  't.sitzen': ['{Z} sitzen schon.'], 't.kommenNoch': ['{name}, wie viele kommen noch an den Tisch?'], 't.kommenNochSind': ['Es kommen noch {zahl}.'], 't.kommtNoch1': ['Einer kommt noch.'],
  't.setzt': ['Setzt euch. Für jeden ist ein Platz da.'], 't.neben': ['{name}, neben wem möchtest du sitzen?'], 't.zuMir': ['Komm, setz dich zu mir.'],
  // Teil 4: Essen
  't.appetit': ['Guten Appetit.'], 't.warm.Suppe': ['Die Suppe ist schön warm.'], 't.warm.Nudeln': ['Die Nudeln sind schön warm.'], 't.schmeckt': ['Danke schön. Das schmeckt gut.'],
  't.geschnitten': ['Ich habe {zahl} Stücke geschnitten.'], 't.gleich': ['{name}, gibst du jedem gleich viele?'], 't.fuerDich': ['Eins für dich.'],
  't.jederHat': ['Jeder hat {zahl} Stücke.'], 't.jederEins': ['Jeder hat ein Stück.'], 't.fuer': ['{Z} Stücke für {zahl}.'], 't.wieVieleJeder': ['{name}, wie viele bekommt jeder?'],
  't.ohneKuchen': ['Für jeden ein Stück. Und dann noch eines.'], 't.kuchenGut': ['Der Kuchen schmeckt gut.'],
  // Teil 5: Abräumen
  't.ab.A1': ['Danke für das Essen. Auf Wiedersehen.'], 't.ab.A2': ['Auf Wiedersehen.'], 't.ab.A3': ['Ich bin satt.'],
  't.ab.B1': ['Ich trage die Teller zum Waschbecken.'], 't.ab.B2': ['Ich wische den Tisch ab.'], 't.ab.B3': ['Das war schön bei euch. Auf Wiedersehen.'],
};

// Alle Sätze auf dem Spielplatz, nach docs/spielplatz-verlauf.md. Der Name des Spielers steht nur in Fragen und
// Bitten an ihn. Platzhalter: {name} der Spieler, {Z} und {Y} Zahlen am Satzanfang, {zahl} mitten im Satz, {te} eine Ordnungszahl („dritte“),
// {ter} „dritter“, {Wer} eine Figur („Der Hase“). r.* gehört zur Rutsche, h.* zum Hüpfkästchen.
export default {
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
  'h.fehlt': ['Es fehlen noch {zahl} Felder.'], 'h.fehlt1': ['Es fehlt noch ein Feld.'], 'h.zaehle': ['Ich zähle die Felder.'],
  'h.wind': ['Der Wind bringt Laub.'], 'h.laub': ['Das Laub liegt auf einer Zahl.'], 'h.unter': ['{name}, welche Zahl liegt unter dem Blatt?'], 'h.unterIst': ['Unter dem Blatt steht die {Z}.'],
  'h.spring': ['{name}, springst du auf die {Z}?'], 'h.hier': ['Hier steht die {Z}.'],

  // ---------- Teil 3: Am Ende
  'h.zehn': ['Ich bin auf der Zehn.'], 'h.gleich': ['Ich komme gleich nach.'], 'h.beide': ['Jetzt seid ihr beide am Ende.'], 'h.wirBeide': ['Jetzt sind wir beide am Ende.'],

  // ---------- Teil 4: Weitergehen
  'h.weiter.A1': ['Der Stein bleibt hier. Für die anderen.'], 'h.weiter.A2': ['Kommt, wir gehen weiter.'], 'h.weiter.A2Z': ['Kommt, wir gehen zurück zur Brücke.'],
  'h.weiter.B1': ['Meine Beine sind ganz müde.'], 'h.weiter.B2': ['Dann gehen wir langsam weiter.'], 'h.weiter.B2Z': ['Dann gehen wir langsam zurück zur Brücke.'],
};

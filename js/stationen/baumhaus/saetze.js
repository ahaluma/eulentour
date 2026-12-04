// Alle Sätze im Baumhaus (docs/stationen.md). {name} ist der Spielername und steht nur in Fragen und
// Bitten an ihn. {Z} ist eine Zahl am Satzanfang, {zahl} eine Zahl im Satz. an.* und ab.* gehören zu Kommen
// und Gehen, r.* und k.* zum Aufräumen, w.* zur Wahl des Spiels, d.* zum Gespräch danach, ku.* zum
// Kugelautomaten, me.* zum Memory, pe.* zu den Perlen, ta.* zum Stern an der Tafel.
import { gruppiere } from '../../skript/saetze.js';
import { KLEIN, GROSS, SCHULE } from './saetze-alter.js';

export default gruppiere({
  'zahl': ['{Z}.'],
  // ---------- Hinaufklettern
  'an.A1': ['Hier wohne ich.'], 'an.A2': ['Hier oben sieht uns keiner.'],
  'an.B1': ['Das ist aber hoch.'], 'an.B2': ['Hier bin ich am liebsten.'],
  // ---------- B1 Erst aufräumen. Teil 2: In die Kisten
  'r.voll': ['Der Boden liegt voll. So können wir hier nicht spielen.'], 'r.erst': ['Dann räumen wir erst auf.'],
  'r.jedes': ['Jedes Ding hat seine Kiste.'], 'r.raeumst': ['{du}Räumst du alles ein?'],
  'r.falsch.0': ['Das ist eine Kugel. Sie gehört hierhin.', 'Halt, das ist doch eine Kugel. Die kommt hier hinein.'], 'r.falsch.1': ['Das ist eine Karte. Sie gehört hierhin.', 'Halt, das ist doch eine Karte. Die kommt hier hinein.'], 'r.falsch.2': ['Das ist eine Perle. Sie gehört hierhin.', 'Halt, das ist doch eine Perle. Die kommt hier hinein.'],
  'r.wasGehoert': ['{du}Was gehört in diese Kiste?'], 'r.hinein.0': ['In diese Kiste kommen die Kugeln.'], 'r.hinein.1': ['In diese Kiste kommen die Karten.'], 'r.hinein.2': ['In diese Kiste kommen die Perlen.'],
  'r.welche': ['{du}In welche Kiste gehört das?'], 'r.zu.0': ['Die Kugel kommt zu den Kugeln.'], 'r.ichKiste': ['Das kommt in diese Kiste.'], 'r.zu.1': ['Die Karte kommt zu den Karten.'], 'r.zu.2': ['Die Perle kommt zu den Perlen.'],
  'r.ohne1': ['Die Kugeln zu den Kugeln.'], 'r.ohne2': ['Die Karten zu den Karten.'], 'r.rest': ['Den Rest räumen wir zusammen ein.'],
  // Teil 3: Die Kisten an ihren Platz
  'r.regal': ['Die Kisten kommen ins Regal.'], 'r.unter': ['{du}Schiebst du die Kiste unter das Nest?'], 'r.unterIst': ['Jetzt steht die Kiste unter dem Nest.'],
  'r.zwischen': ['{du}Stellst du die Kiste zwischen die beiden?'], 'r.zwischenIst': ['Jetzt steht die Kiste zwischen den beiden anderen.'],
  // Teil 4: Eine Kugel fehlt
  'k.bahn': ['Wir prüfen, ob alle Kugeln da sind.'], 'k.alle': ['Jetzt sind alle Kugeln da.'], 'k.nichtVoll': ['Die Bahn ist noch nicht voll.'], 'k.fehlen': ['{du}Wie viele Kugeln fehlen?'],
  'k.leer1': ['Ein Platz ist leer.'], 'k.leer': ['{Z} Plätze sind leer.'], 'k.unterNest': ['Da liegt noch etwas unter dem Nest.'], 'k.voll': ['Jetzt ist die Bahn voll.'],
  // Teil 5: Ein Spiel
  'r.platz': ['Jetzt ist Platz. Wir spielen.'], 'heute.0': ['Heute nehmen wir die Kugeln.'], 'heute.1': ['Heute nehmen wir die Karten.'], 'heute.2': ['Heute nehmen wir die Perlen.'],
  // ---------- B2 Spielen und danach
  'w.welches': ['{du}Welches Spiel spielen wir?'], 'w.dann': ['Dann spielen wir das.'], 'w.ich.0': ['Ich nehme die Kugeln.'], 'w.ich.1': ['Ich nehme die Karten.'], 'w.ich.2': ['Ich nehme die Perlen.'],
  'd.neben': ['Oben liegen meine Paare. Unten liegen deine.'], 'd.wer': ['{du}Wer hat mehr Paare?'], 'd.du': ['Deine Reihe ist länger.'], 'd.ich': ['Meine Reihe ist länger.'],
  'd.wieviele': ['{du}Wie viele Paare sind es mehr?'], 'd.mehr1': ['Ein Paar mehr.'], 'd.mehr': ['{Z} Paare mehr.'],
  'd.zurueck': ['Die Kugeln kommen zurück in die Kugelbahn.'], 'd.legst1': ['{du}Legst du eine Kugel hinein?'], 'd.legst': ['{du}Legst du {zahl} Kugeln hinein?'],
  'd.liegen0': ['Die Bahn ist noch leer.'], 'd.liegen1': ['In der Bahn liegt eine Kugel.'], 'd.liegen': ['In der Bahn liegen {zahl} Kugeln.'], 'd.dazu': ['Ich lege meine dazu.'],
  'd.fehlen': ['{du}Wie viele Kugeln fehlen noch?'], 'd.weg': ['Wir räumen das Spiel in die Kiste.'], 'd.platz': ['Alles ist wieder an seinem Platz.'],
  // ---------- Abschied
  'ab.A1': ['Das war schön. Jetzt bin ich müde.'], 'ab.A2': ['Ich komme gern wieder.'], 'ab.A3': ['Schlaf gut. Bis morgen.'],
  'ab.B1': ['Es wird schon dunkel.'], 'ab.B2': ['Dann schlafen wir jetzt. Bis morgen.'],
  // ---------- Der Kugelautomat
  'ku.an1': ['Blau ist für dich. Rot ist für mich.'], 'ku.an2': ['Wessen Dose zuerst {zahl} Kugeln hat, ist als Erstes fertig.'], 'ku.dreh': ['{du}Drehst du am Knopf?'],
  'ku.ichDran': ['Jetzt drehe ich.', 'Ich bin dran.'], 'ku.duDran': ['Jetzt bist du dran.', 'Du bist wieder dran.'],
  'ku.blau': ['Blau. Die ist für dich.', 'Eine blaue. Die bekommst du.'], 'ku.rot': ['Rot. Die ist für mich.', 'Eine rote. Die bekomme ich.'], 'ku.gelb': ['Gelb. Die ist für keinen.', 'Eine gelbe. Die zählt nicht.'],
  'ku.noch': ['{du}Wie viele Kugeln brauchst du noch?'], 'ku.leer1': ['Ein Platz ist noch leer.'], 'ku.leer': ['{Z} Plätze sind noch leer.'],
  // Wer vorn liegt: Die Eule sagt, was geschehen ist. Liegt sie selbst vorn, freut sie sich leise.
  'ku.kind': ['Deine Dose ist zuerst voll geworden.', 'Deine Dose ist voll. Du warst schneller da.'],
  'ku.eule': ['Meine Dose ist voll. Das war Zufall.', 'Meine Dose ist voll. Ich hatte Glück.', 'Dieses Mal war ich schneller als du.'], 'ku.knapp': ['Das war knapp.'],
  // ---------- Memory. {deins} und {meins}: „ein Paar“, „zwei Paare“.
  'me.an': ['Wir suchen zwei gleiche Karten.'], 'me.fang': ['{du}Fängst du an?'], 'me.dein': ['Zwei gleiche. Das Paar gehört dir.'], 'me.mein': ['Zwei gleiche. Das Paar gehört mir.'],
  'me.verschieden': ['Die sind verschieden.'],
  'me.ichDran': ['Jetzt bin ich dran.', 'Ich decke zwei Karten auf.'], 'me.duDran': ['Jetzt bist du dran.', 'Du bist wieder dran.'], 'me.stand': ['Du hast {deins}. Ich habe {meins}.'],
  'me.kind': ['Du hast mehr Paare gefunden.', 'Du hast dir mehr Karten gemerkt.'], 'me.eule': ['Dieses Mal hatte ich Glück.', 'Dieses Mal habe ich mehr gefunden.'], 'me.gleich': ['Wir haben gleich viele Paare.'],
  // ---------- Perlen verstecken. {deins} und {meins}: „einen Stern“, „zwei Sterne“.
  'pe.an': ['An der Kette sind {zahl} Perlen.'], 'pe.decke': ['Ich decke sie zu und verstecke welche.'], 'pe.wieder': ['Ich verstecke wieder welche.'],
  'pe.wieviele': ['{du}Wie viele Perlen habe ich versteckt?'], 'pe.waren1': ['Eine Perle war im Beutel.'], 'pe.waren': ['{Z} Perlen waren im Beutel.'], 'pe.stern.kind': ['Der Stern ist für dich.'],
  'pe.um': ['Jetzt drehe ich mich um.'], 'pe.du': ['{du}Versteckst du welche?'], 'pe.rate1': ['{du}Hast du eine Perle versteckt?'], 'pe.rate': ['{du}Hast du {zahl} Perlen versteckt?'],
  'pe.es0': ['Alle Perlen sind noch da.'], 'pe.es1': ['Es war eine Perle.'], 'pe.es': ['Es waren {zahl} Perlen.'], 'pe.stern.eule': ['Der Stern ist für mich.'],
  'pe.stand': ['Du hast {deins}. Ich habe {meins}.'],
  'pe.kind': ['Du hast mehr Sterne gesammelt.', 'Du hast genauer hingeschaut.'], 'pe.eule': ['Dieses Mal hatte ich Glück.', 'Dieses Mal habe ich mehr gesammelt.'], 'pe.gleich': ['Wir haben gleich viele Sterne.'],
  // ---------- Der Stern an der Tafel des Spiels
  'ta.du': ['Dein Stern kommt an die Tafel.', 'Ich male dir einen Stern an die Tafel.'], 'ta.ich': ['Mein Stern kommt an die Tafel.', 'Ich male mir einen Stern an die Tafel.'],
  'ta.beide': ['Wir bekommen beide einen Stern.', 'Für jeden von uns kommt ein Stern an die Tafel.'],
}, { klein: KLEIN, gross: GROSS, schule: SCHULE });

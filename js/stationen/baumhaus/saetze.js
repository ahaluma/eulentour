// Alle Sätze im Baumhaus (docs/baumhaus-verlauf.md). {name} ist der Spielername und steht nur in Fragen und
// Bitten an ihn. {Z} ist eine Zahl am Satzanfang, {zahl} eine Zahl im Satz. an.* und ab.* gehören zu Kommen
// und Gehen, r.* und k.* zum Aufräumen, w.* zur Wahl des Spiels, d.* zum Gespräch danach, ku.* zum
// Kugelautomaten, me.* zum Memory, pe.* zu den Perlen.
import { gruppiere } from '../../skript/saetze.js';
import { KLEIN, GROSS, SCHULE } from './saetze-alter.js';

export default gruppiere({
  'zahl': ['{Z}.'],
  // ---------- Hinaufklettern
  'an.A1': ['Hier wohne ich.'], 'an.A2': ['Hier oben sieht uns keiner.'],
  'an.B1': ['Das ist aber hoch.'], 'an.B2': ['Hier bin ich am liebsten.'],
  // ---------- B1 Erst aufräumen. Teil 2: In die Kisten
  'r.voll': ['Der Boden liegt voll. So können wir hier nicht spielen.'], 'r.erst': ['Dann räumen wir erst auf.'],
  'r.jedes': ['Jedes Ding hat seine Kiste.'], 'r.raeumst': ['{name}, räumst du alles ein?'],
  'r.falsch.0': ['Das ist eine Kugel. Sie gehört hierhin.'], 'r.falsch.1': ['Das ist eine Karte. Sie gehört hierhin.'], 'r.falsch.2': ['Das ist eine Perle. Sie gehört hierhin.'],
  'r.wasGehoert': ['{name}, was gehört in diese Kiste?'], 'r.hinein.0': ['In diese Kiste kommen die Kugeln.'], 'r.hinein.1': ['In diese Kiste kommen die Karten.'], 'r.hinein.2': ['In diese Kiste kommen die Perlen.'],
  'r.welche': ['{name}, in welche Kiste gehört das?'], 'r.zu.0': ['Die Kugel kommt zu den Kugeln.'], 'r.ichKiste': ['Das kommt in diese Kiste.'], 'r.zu.1': ['Die Karte kommt zu den Karten.'], 'r.zu.2': ['Die Perle kommt zu den Perlen.'],
  'r.ohne1': ['Die Kugeln zu den Kugeln.'], 'r.ohne2': ['Die Karten zu den Karten.'], 'r.rest': ['Den Rest räumen wir zusammen ein.'],
  // Teil 3: Die Kisten an ihren Platz
  'r.regal': ['Die Kisten kommen ins Regal.'], 'r.unter': ['{name}, schiebst du die Kiste unter das Nest?'], 'r.unterIst': ['Das ist unter dem Nest.'],
  'r.zwischen': ['{name}, stellst du die Kiste zwischen die beiden?'], 'r.zwischenIst': ['Das ist zwischen den beiden Kisten.'],
  // Teil 4: Eine Kugel fehlt
  'k.bahn': ['Wir prüfen, ob alle Kugeln da sind.'], 'k.alle': ['Jetzt sind alle Kugeln da.'], 'k.nichtVoll': ['Die Bahn ist noch nicht voll.'], 'k.fehlen': ['{name}, wie viele Kugeln fehlen?'],
  'k.leer1': ['Ein Platz ist leer.'], 'k.leer': ['{Z} Plätze sind leer.'], 'k.unterNest': ['Da liegt noch etwas unter dem Nest.'], 'k.voll': ['Jetzt ist die Bahn voll.'],
  // Teil 5: Ein Spiel
  'r.platz': ['Jetzt ist Platz. Wir spielen.'], 'heute.0': ['Heute nehmen wir die Kugeln.'], 'heute.1': ['Heute nehmen wir die Karten.'], 'heute.2': ['Heute nehmen wir die Perlen.'],
  // ---------- B2 Spielen und danach
  'w.welches': ['{name}, welches Spiel spielen wir?'], 'w.dann': ['Dann spielen wir das.'], 'w.ich.0': ['Ich nehme die Kugeln.'], 'w.ich.1': ['Ich nehme die Karten.'], 'w.ich.2': ['Ich nehme die Perlen.'],
  'd.neben': ['Oben liegen meine Paare. Unten liegen deine.'], 'd.wer': ['{name}, wer hat mehr Paare?'], 'd.du': ['Deine Reihe ist länger.'], 'd.ich': ['Meine Reihe ist länger.'],
  'd.wieviele': ['{name}, wie viele Paare sind es mehr?'], 'd.mehr1': ['Ein Paar mehr.'], 'd.mehr': ['{Z} Paare mehr.'],
  'd.zurueck': ['Die Kugeln kommen zurück in die Kugelbahn.'], 'd.legst1': ['{name}, legst du eine Kugel hinein?'], 'd.legst': ['{name}, legst du {zahl} Kugeln hinein?'],
  'd.liegen0': ['Die Bahn ist noch leer.'], 'd.liegen1': ['In der Bahn liegt eine Kugel.'], 'd.liegen': ['In der Bahn liegen {zahl} Kugeln.'], 'd.dazu': ['Ich lege meine dazu.'],
  'd.fehlen': ['{name}, wie viele Kugeln fehlen noch?'], 'd.weg': ['Wir räumen das Spiel in die Kiste.'], 'd.platz': ['Alles ist wieder an seinem Platz.'],
  // ---------- Abschied
  'ab.A1': ['Das war schön. Jetzt bin ich müde.'], 'ab.A2': ['Ich komme gern wieder.'], 'ab.A3': ['Schlaf gut. Bis morgen.'],
  'ab.B1': ['Es wird schon dunkel.'], 'ab.B2': ['Dann schlafen wir jetzt. Bis morgen.'],
  // ---------- Der Kugelautomat
  'ku.an1': ['Blau ist für dich. Rot ist für mich.'], 'ku.an2': ['Wer zuerst {zahl} Kugeln hat, ist Erster.'], 'ku.dreh': ['{name}, drehst du am Knopf?'],
  'ku.blau': ['Blau. Die ist für dich.'], 'ku.rot': ['Rot. Die ist für mich.'], 'ku.gelb': ['Gelb. Die ist für keinen.'],
  'ku.noch': ['{name}, wie viele Kugeln brauchst du noch?'], 'ku.leer1': ['Ein Platz ist noch leer.'], 'ku.leer': ['{Z} Plätze sind noch leer.'],
  // Wer vorn liegt: Die Eule sagt, was geschehen ist. Liegt sie selbst vorn, freut sie sich leise.
  'ku.kind': ['Deine Dose ist voll. Du bist Erster geworden.', 'Deine Dose ist voll. Du warst schneller da.'],
  'ku.eule': ['Meine Dose ist voll. Das war Zufall.', 'Meine Dose ist voll. Ich hatte Glück.', 'Dieses Mal war ich schneller als du.'], 'ku.knapp': ['Das war knapp.'],
  // ---------- Memory. {du} und {ich}: „ein Paar“, „zwei Paare“.
  'me.an': ['Wir suchen zwei gleiche Karten.'], 'me.fang': ['{name}, fängst du an?'], 'me.dein': ['Zwei gleiche. Das Paar gehört dir.'], 'me.mein': ['Zwei gleiche. Das Paar gehört mir.'],
  'me.verschieden': ['Die sind verschieden.'], 'me.stand': ['Du hast {du}. Ich habe {ich}.'],
  'me.kind': ['Du hast mehr Paare gefunden.', 'Du hast dir mehr Karten gemerkt.'], 'me.eule': ['Dieses Mal hatte ich Glück.', 'Dieses Mal habe ich mehr gefunden.'], 'me.gleich': ['Wir haben gleich viele Paare.'],
  // ---------- Perlen verstecken. {du} und {ich}: „einen Stern“, „zwei Sterne“.
  'pe.an': ['An der Kette sind {zahl} Perlen.'], 'pe.decke': ['Ich decke sie zu und verstecke welche.'], 'pe.wieder': ['Ich verstecke wieder welche.'],
  'pe.wieviele': ['{name}, wie viele Perlen habe ich versteckt?'], 'pe.waren1': ['Eine Perle war im Beutel.'], 'pe.waren': ['{Z} Perlen waren im Beutel.'], 'pe.stern.kind': ['Der Stern ist für dich.'],
  'pe.um': ['Jetzt drehe ich mich um.'], 'pe.du': ['{name}, versteckst du welche?'], 'pe.rate1': ['{name}, hast du eine Perle versteckt?'], 'pe.rate': ['{name}, hast du {zahl} Perlen versteckt?'],
  'pe.es0': ['Alle Perlen sind noch da.'], 'pe.es1': ['Es war eine Perle.'], 'pe.es': ['Es waren {zahl} Perlen.'], 'pe.stern.eule': ['Der Stern ist für mich.'],
  'pe.stand': ['Du hast {du}. Ich habe {ich}.'],
  'pe.kind': ['Du hast mehr Sterne gesammelt.', 'Du hast genauer hingeschaut.'], 'pe.eule': ['Dieses Mal hatte ich Glück.', 'Dieses Mal habe ich mehr gesammelt.'], 'pe.gleich': ['Wir haben gleich viele Sterne.'],
}, { klein: KLEIN, gross: GROSS, schule: SCHULE });

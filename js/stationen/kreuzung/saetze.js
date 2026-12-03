// Alle Sätze der Kreuzung (docs/neubau.md, Abschnitt 9 und 14; docs/skripte/K1.md). Der Name des Spielers
// steht nur in Fragen und Bitten an ihn. Platzhalter: {name} der Spieler, {ruf} der Gast des Tages, {p} wer
// vorbeikommt, {n} und {Z} eine Zahl, {zum} und {Zum} das Ziel („zum Teich“), {seite} links oder rechts.
import { gruppiere } from '../../skript/saetze.js';
import { KLEIN, GROSS } from './saetze-alter.js';

export default gruppiere({
  // ---------- Der Morgen: Eule und Spieler kommen an
  'morgen.gruss': ['Guten Morgen.'], 'morgen.A1': ['Heute machen wir einen Ausflug.'], 'morgen.A2': ['Ich freue mich schon.'],
  'morgen.B1': ['Die Sonne scheint schon.'], 'morgen.B2': ['Das wird ein schöner Tag.'],
  'morgen.C1': ['Da ist schon der Wegweiser.'], 'morgen.C2': ['Hier beginnt unser Ausflug.'],
  // Der Gast des Tages wartet auf der Bank.
  'gast.A1': ['Ich warte schon auf euch.'], 'gast.A2': ['Guten Morgen, {ruf}. Komm mit uns.'],
  'gast.B1': ['Da sitzt ja {ruf}.'], 'gast.B2': ['Darf ich mitkommen?'], 'gast.B3': ['Ja, gern.'], 'gast.B4': ['Guten Morgen, {ruf}.'],

  // ---------- Das Begrüßungs-Rätsel (raetsel.js, docs/gruss-raetsel.md). {gast} der Gast auf der Bank,
  // {er} sein Fürwort, {wort} ein Grußwort („Moin moin“), {a} {b} {c} die Wörter seines Musters,
  // {B} und {Bdem} das Tier, dem das Wort {b} gehört, {naechstes} sein Wort beim nächsten Mal.
  'raetsel.wer': ['Ist das nicht {gast}?', 'Ist das da auf der Bank nicht {gast}?'],
  'raetsel.ja': ['Ja, da sitzt {gast}.', 'Stimmt, da sitzt {gast}.'],
  'raetsel.mal': ['{Gast} grüßt mal so und mal so.', '{Gast} grüßt nicht jedes Mal gleich.'],
  'raetsel.zuletzt': ['So hat {er} zuletzt gegrüßt.', 'Das hat {er} zuletzt gesagt.'],
  'raetsel.eule': ['Vielleicht sagt {er} heute Kikeriki.', 'Vielleicht brummt {er} heute nur.', 'Vielleicht sagt {er} heute Gute Nacht.', 'Vielleicht singt {er} heute ein Lied.'],
  'raetsel.frage': ['{name}, wie grüßt {gast} heute?'],
  'raetsel.ich': ['Ich glaube, {er} sagt {wort}.', 'Bestimmt sagt {er} heute {wort}.'],
  'raetsel.still': ['Gleich hören wir es.'],
  'raetsel.gewusst': ['Das hast du vorhergesagt.', 'Genau das hast du gesagt.'],
  'raetsel.anders': ['Heute sagt {er} also {wort}.', 'Heute ist also ein {wort}-Tag.'],
  'raetsel.AB': ['Ich wechsle immer ab. Einmal {a}, einmal {b}.'],
  'raetsel.AAB': ['Ich sage zweimal {a}. Dann einmal {b}.'],
  'raetsel.ABB': ['Ich sage einmal {a}. Dann zweimal {b}.'],
  'raetsel.ABC': ['Erst {a}, dann {b}, dann {c}. Und immer so weiter.'],
  'raetsel.von': ['{b} sagt sonst {B}.', 'Das {b} habe ich mir bei {Bdem} abgeschaut.'],
  'raetsel.naechstes': ['Dann sagt {er} beim nächsten Mal {naechstes}.', 'Beim nächsten Mal kommt bestimmt {naechstes}.'],

  // ---------- K1 „Wer kommt mit?“
  'zaehlen.frage': ['{name}, wie viele sind wir heute?'], 'zaehlen.heute': ['Heute sind wir {n}.'],
  'zaehlen.ich': ['Ich zähle uns.'], 'zaehlen.zahl': ['{Z}.'], 'zaehlen.sind': ['{Z} sind wir.'],
  'kommt.A1': ['Schaut, da kommt {p}.'], 'kommt.A2': ['Schön, euch zu sehen.'],
  'kommt.B1': ['Da kommt jemand.'], 'kommt.B3': ['Guten Morgen, {p}.'],
  'weg.ichLinks': ['Nach links.'], 'weg.ichRechts': ['Nach rechts.'],
  'kommt.frage': ['{name}, wie viele sind wir jetzt?'], 'kommt.jetzt': ['Jetzt sind wir {n}.'],
  'verzaehlt.wir': ['Wir sind {n}.'], 'verzaehlt.frage': ['{name}, stimmt das?'],
  'verzaehlt.vergessen': ['Du hast dich selbst vergessen.'], 'verzaehlt.mich': ['Stimmt. Mich habe ich vergessen.'],
  'verzaehlt.noch': ['Ich zähle noch einmal.'],
  'weg.suche': ['Ich suche den Weg {zum}.'], 'weg.schild': ['Der Wegweiser zeigt es.'],
  'weg.zeigt': ['{Zum} geht es nach {seite}.'], 'weg.frage': ['{name}, wo ist {seite}?'],
  'weg.dort': ['Dort ist {seite}.'], 'weg.danke': ['Danke. Jetzt weiß ich es.'],
  'geht.1': ['Ich muss jetzt weiter.'], 'geht.2': ['Tschüss, {p}.'],
  'geht.frage': ['{name}, wie viele sind wir noch?'], 'geht.noch': ['Jetzt sind wir wieder {n}.'],
  // Vorhersagen und Umkehrung: Einer kam dazu, einer geht wieder. Dann sind es so viele wie vorher.
  'geht.gleich': ['{p} geht gleich weiter.'], 'geht.dann': ['{name}, wie viele sind wir dann?'], 'geht.sehen': ['Wir schauen gleich nach.'],
  'geht.kamGing': ['Einer ist gekommen, und einer ist gegangen.'], 'geht.wieVorher': ['Jetzt sind wir wieder {n}. So viele wie vorher.'],

  // ---------- Der Weg: Wer wählt, und wohin es geht
  'wahl.frage': ['{name}, wohin gehen wir?'], 'wahl.nochmal': ['{name}, tippst du auf ein Schild?'],
  'los.picknick': ['Wir gehen zur Wiese.'], 'los.teich': ['Wir gehen zum Teich.'], 'los.spielplatz': ['Wir gehen zum Spielplatz.'],
  'los.zuhause': ['Wir spielen bei dir zu Hause.'], 'los.heim': ['Wir gehen nach Hause.'],
  // Das Zuhause ist das Haus des Spielers: Wählt er es selbst, lädt seine Figur die anderen ein.
  'los.beiMir': ['Komm, wir spielen bei mir zu Hause.'], 'los.beiMirAlle': ['Kommt, wir spielen bei mir zu Hause.'], 'los.beiDir': ['Gut. Wir spielen bei dir zu Hause.'], 'los.komm': ['Ja, komm.'],
  'wunsch.picknick': ['Ich möchte zur Wiese. Dort ist viel Platz.'], 'wunsch.teich': ['Ich möchte zum Teich. Die Enten warten bestimmt.'],
  'wunsch.spielplatz': ['Ich möchte zum Spielplatz. Ich möchte rutschen.'], 'wunsch.zuhause': ['Ich möchte bei dir zu Hause spielen.'],
  'wunsch.naechstes': ['Nächstes Mal bist du dran.'], 'wunsch.zwei': ['{name}, was möchtest du lieber?'],
  'zurueck.1': ['Da ist wieder der Wegweiser.'],

  // ---------- Das Ende des Tages
  'muede.1': ['Ich bin langsam müde und muss schlafen.', 'Ich bin ein Nachttier. Am Tag schlafe ich.'],
  'muede.2': ['Dann gehen wir nach Hause.'], 'muede.3': ['Morgen treffen wir uns wieder.'],
  'heim.1': ['Dann schlafe ich mich aus.'], 'heim.gast': ['Ich gehe jetzt auch nach Hause.'], 'heim.gastEule': ['Bis morgen, {ruf}.'], 'heim.2': ['Bis morgen.'],
  // Die Einladung ins Baumhaus kommt nach dem Abschied.
  'bh.warte': ['Warte. Ich habe noch ein Geheimnis.'], 'bh.frage': ['{name}, spielst du mit mir im Baumhaus?'],
  'bh.ja': ['Komm mit. Es ist hinter dem Haus.'], 'bh.nein': ['Dann ein anderes Mal. Bis morgen.'],
  'pause.1': ['Ich ruhe mich kurz aus.'],
}, { klein: KLEIN, gross: GROSS });

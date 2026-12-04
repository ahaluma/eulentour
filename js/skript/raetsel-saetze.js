// Die Sätze des Begrüßungs-Rätsels (js/stationen/raetsel.js, docs/spielwelt.md). Das Rätsel kann an jeder
// Station kommen, an der jemand ankommt; deshalb gelten die Sätze überall (js/skript/ablauf.js mischt sie dazu).
// {gast} wessen Gruß erraten wird, {er} sein Fürwort, {wort} ein Grußwort („Moin moin“), {a} {b} {c} die Wörter
// seines Musters, {B} und {Bdem} das Tier, dem das Wort {b} gehört, {naechstes} sein Wort beim nächsten Mal.
// In „…Du“ geht es um die Figur des Spielers selbst.
import { gruppiere } from './saetze.js';

export default gruppiere({
  // ---------- Vor dem ersten Rätsel. Ahnung: Jemand grüßt mit einem geliehenen Wort, {von} sagt es sonst.
  'raetsel.ahnung': ['{wort} sagt doch sonst {von}.', 'So grüßt doch sonst {von}.'],
  'raetsel.ahnungAntwort': ['Das Wort gefällt mir.', 'Das habe ich mir ausgeliehen.'],
  'raetsel.ahnungAntwortDu': ['Das ist mir so herausgerutscht.', 'Das Wort gefällt mir.'],
  'raetsel.ahnungEule': ['Ich grüße immer gleich.', 'Das Wort klingt lustig.'],
  // Verdacht: Das Muster war zweimal ganz zu hören. Noch wird nicht geraten.
  'raetsel.verdachtMal': ['{Gast} grüßt nicht immer gleich.', '{Gast} grüßt mal so und mal so.'],
  'raetsel.verdachtMalDu': ['Du grüßt nicht immer gleich.', 'Du grüßt mal so und mal so.'],
  'raetsel.verdacht': ['Ich glaube, da steckt ein Muster drin.', 'Vielleicht grüßt {er} nach einem Muster.'],
  'raetsel.verdachtDu': ['Ich glaube, da steckt ein Muster drin.', 'Vielleicht grüßt du nach einem Muster.'],
  'raetsel.geheim': ['Das ist mein Geheimnis.', 'Das verrate ich nicht.'],
  'raetsel.geheimDu': ['Das passiert mir einfach so.', 'Das merke ich gar nicht.'],
  'raetsel.aufpassen': ['Beim nächsten Mal hören wir genau hin.', 'Beim nächsten Mal passen wir gut auf.'],

  // ---------- Jemand kommt: Wie grüßt er heute?
  'raetsel.wer': ['Ist das nicht {gast}?', 'Ist das da drüben nicht {gast}?'],
  'raetsel.ja': ['Ja, da ist {gast}.', 'Stimmt, da ist {gast}.'],
  'raetsel.mal': ['{Gast} grüßt mal so und mal so.', '{Gast} grüßt nicht jedes Mal gleich.'],
  'raetsel.zuletzt': ['So hat {er} zuletzt gegrüßt.', 'Das hat {er} zuletzt gesagt.'],
  'raetsel.eule': ['Vielleicht sagt {er} heute Kikeriki.', 'Vielleicht brummt {er} heute nur.', 'Vielleicht sagt {er} heute Gute Nacht.', 'Vielleicht singt {er} heute ein Lied.'],
  'raetsel.frage': ['{du}Wie grüßt {gast} heute?'],
  'raetsel.ich': ['Ich glaube, {er} sagt {wort}.', 'Bestimmt sagt {er} heute {wort}.'],
  'raetsel.still': ['Gleich hören wir es.'],
  'raetsel.gewusst': ['Das hast du vorhergesagt.', 'Genau das hast du gesagt.'],
  'raetsel.anders': ['Heute sagt {er} also {wort}.', 'Heute ist also ein {wort}-Tag.'],
  // Wer gegrüßt hat, erklärt sein Muster (auch die Figur des Spielers).
  'raetsel.AB': ['Ich wechsle immer ab. Einmal {a}, einmal {b}.'],
  'raetsel.AAB': ['Ich sage zweimal {a}. Dann einmal {b}.'],
  'raetsel.ABB': ['Ich sage einmal {a}. Dann zweimal {b}.'],
  'raetsel.ABC': ['Erst {a}, dann {b}, dann {c}. Und immer so weiter.'],
  'raetsel.von': ['{b} sagt sonst {B}.', 'Das {b} habe ich mir bei {Bdem} abgeschaut.'],
  'raetsel.naechstes': ['Dann sagt {er} beim nächsten Mal {naechstes}.', 'Beim nächsten Mal kommt bestimmt {naechstes}.'],
  // Zum zweiten Mal vorhergesagt: Das Geheimnis ist geknackt, ein neues Muster muss her.
  'raetsel.geknackt': ['Mein Geheimnis ist geknackt.', 'Jetzt kennt ihr mein Muster.'],
  'raetsel.neues': ['Ab jetzt grüße ich mit einem neuen Muster.', 'Ich denke mir ein neues Muster aus.'],
  'raetsel.wiederRaten': ['Dann gibt es bald wieder etwas zu raten.', 'Das neue finden wir auch noch heraus.'],

  // ---------- Und du? Die Figur des Spielers rät ihren eigenen Gruß.
  'raetsel.duAuch': ['{du}Wie grüßt du mich heute?'],
  'raetsel.duMal': ['Du grüßt auch mal so und mal so.', 'Auch du grüßt nicht jedes Mal gleich.'],
  'raetsel.duZuletzt': ['So hast du zuletzt gegrüßt.', 'Das hast du zuletzt gesagt.'],
  'raetsel.euleDu': ['Vielleicht sagst du heute Kikeriki.', 'Vielleicht brummst du heute nur.', 'Vielleicht singst du heute ein Lied.'],
  'raetsel.frageDu': ['{du}Was sagst du heute?'],
  'raetsel.ichDu': ['Ich glaube, ich sage {wort}.', 'Heute sage ich bestimmt {wort}.'],
  'raetsel.andersDu': ['Heute sagst du also {wort}.', 'Heute ist bei dir also ein {wort}-Tag.'],
  'raetsel.rausgerutscht': ['Das ist mir einfach so herausgerutscht.', 'Mein Mund wollte heute etwas anderes.'],
  'raetsel.naechstesDu': ['Dann sagst du beim nächsten Mal {naechstes}.', 'Beim nächsten Mal kommt bei dir {naechstes}.'],
}, {
  klein: {
    'raetsel.ahnung': ['Das sagt sonst {von}.'],
    'raetsel.ahnungAntwortDu': ['Das kam einfach so.'],
    'raetsel.verdachtMal': ['{Gast} grüßt mal so, mal so.'],
    'raetsel.verdachtMalDu': ['Du grüßt mal so, mal so.'],
    'raetsel.verdacht': ['Das ist ein Muster.'],
    'raetsel.verdachtDu': ['Das ist ein Muster.'],
    'raetsel.aufpassen': ['Wir passen gut auf.'],
    'raetsel.mal': ['{Gast} grüßt mal so, mal so.'],
    'raetsel.zuletzt': ['So hat {er} gegrüßt.'],
    'raetsel.eule': ['Vielleicht sagt {er} Kikeriki.', 'Vielleicht brummt {er} nur.'],
    'raetsel.ich': ['Ich glaube: {wort}.'],
    'raetsel.gewusst': ['Das hast du gewusst.'],
    'raetsel.anders': ['Heute sagt {er} {wort}.'],
    'raetsel.AB': ['Einmal {a}. Einmal {b}.'],
    'raetsel.AAB': ['Zweimal {a}. Dann {b}.'],
    'raetsel.ABB': ['Einmal {a}. Dann zweimal {b}.'],
    'raetsel.ABC': ['{a}, {b}, {c}. Immer so.'],
    'raetsel.von': ['{b} sagt sonst {B}.'],
    'raetsel.naechstes': ['Dann kommt {naechstes}.'],
    'raetsel.geknackt': ['Ihr kennt mein Muster.'],
    'raetsel.neues': ['Jetzt mache ich ein neues.'],
    'raetsel.wiederRaten': ['Dann raten wir bald wieder.'],
    'raetsel.duMal': ['Du grüßt auch mal so, mal so.'],
    'raetsel.duZuletzt': ['So hast du gegrüßt.'],
    'raetsel.euleDu': ['Vielleicht sagst du Kikeriki.'],
    'raetsel.ichDu': ['Ich glaube: {wort}.'],
    'raetsel.andersDu': ['Heute sagst du {wort}.'],
    'raetsel.rausgerutscht': ['Das kam einfach so.'],
    'raetsel.naechstesDu': ['Dann kommt {naechstes}.'],
  },
  gross: {
    'raetsel.mal': ['{Gast} grüßt nie lange gleich. Mal sehen, ob wir das Muster herausfinden.', '{Gast} hat ein Gruß-Muster. Mal sehen, ob wir es herausfinden.'],
    'raetsel.eule': ['Vielleicht sagt {er} heute Kikeriki. Wie ein Hahn.', 'Vielleicht brummt {er} heute nur. Das wäre ein neues Muster.'],
    'raetsel.gewusst': ['Das hast du vorhergesagt. Du hast das Muster durchschaut.'],
    'raetsel.anders': ['Heute sagt {er} also {wort}. Das Muster ist knifflig.'],
    'raetsel.ABC': ['Erst {a}, dann {b}, dann {c}. Danach fange ich wieder von vorn an.'],
    'raetsel.naechstes': ['Dann sagt {er} beim nächsten Mal {naechstes}. Das passt zum Muster.'],
    'raetsel.duMal': ['Auch du grüßt nie lange gleich. Dein Muster finden wir jetzt heraus.'],
    'raetsel.andersDu': ['Heute sagst du also {wort}. Dein Muster ist knifflig.'],
    'raetsel.rausgerutscht': ['Das ist mir einfach so herausgerutscht. Mein Muster war schneller als ich.'],
    'raetsel.neues': ['Ab jetzt grüße ich mit einem neuen Muster. Das wird nicht so leicht.'],
  },
});

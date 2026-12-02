// Geschichten aus Bausteinen (UX 10): Aus wenigen Teilen entsteht bei jedem Besuch ein anderer Anlass.
// Eine Geschichte hat drei Bausteine: wer kommt (Gast), was dazu (zweite Reihe) und wie es ausgeht (Schluss).
// Eine Engine für alle Orte: Jeder Ort liefert nur seine Bausteine (ORTE). Je Ort 5 Gäste × 6 × 2 Schlüsse
// = 60 Geschichten, an sieben Orten 420.
//
// Dahinter steckt ein Muster, das ein Kind mit der Zeit entdecken kann, aber nicht sofort (Muster sind
// selbst Mathe, M3 bis M7): Die Gäste kommen in einer festen Reihenfolge, die sich nach 5 Besuchen
// wiederholt. Die Gründe kommen in einer eigenen festen Reihenfolge, die sich nach 6 Besuchen wiederholt.
// Weil 5 und 6 keinen gemeinsamen Teiler haben, kommt dasselbe Paar erst nach 30 Besuchen wieder.
// Wer nur auf den Gast achtet, findet das Muster nach etwa zehn Besuchen; beide zusammen sind schwer.
// Die Reihenfolgen sind für jedes Kind anders gemischt. Schluss und Satzform sind Zufall.

import { TIERE } from './besetzung.js';

// Gast: Name mit Artikel (wer), im vierten Fall (wen) und das Fürwort dazu. Der Gast ist nie die Figur des Kindes.
export const GAESTE = {
  baer: ['der Bär', 'den Bären', 'er'],
  hase: ['der Hase', 'den Hasen', 'er'],
  einhorn: ['das Einhorn', 'das Einhorn', 'es'],
  dino: ['der Dino', 'den Dino', 'er'],
  katze: ['die Katze', 'die Katze', 'sie'],
  roboter: ['der Roboter', 'den Roboter', 'er'],
};

// Die Tiere des Neubaus (docs/tierprofile.md): Eines ist der Spieler, die anderen kommen als Gast. Das alte Spiel
// behält bis Paket Q12 seine Liste oben.
export const GAESTE_NEUBAU = Object.fromEntries(Object.entries(TIERE).map(([t, p]) => [t, [p.name[0], p.name[1], p.name[3]]]));
const ALLE_GAESTE = { ...GAESTE, ...GAESTE_NEUBAU };

// Die Bausteine jedes Orts. Die Engine darunter ist für alle Orte dieselbe; ein neuer Ort oder ein neuer
// Baustein ist nur eine Zeile hier.
//   gleich: der Abschluss kommt gleich am Anfang (Picknick: erst essen alle zusammen, dann geht der Gast)
//   kommt:  zwei Anfänge für denselben Inhalt, damit der Satzbau das Muster nicht verrät
//   da:     der erste Satz des Abschlusses
//   was:    die zweite Reihe: [Satz, Bild oder nichts, zwei mögliche Schlüsse]
// Platzhalter: {wer} {Wer} {wen} {er} {Er} {sein} {Sein} (sein oder ihr, die Endung steht dahinter).
export const ORTE = {
  picknick: {
    gleich: true,
    kommt: ['Gleich kommt {wer}.', 'Heute besucht uns {wer}.'],
    da: '{Wer} ist da!',
    was: {
      hunger: ['{Er} hat großen Hunger.', null, ['Jetzt essen wir Kekse.', 'Guten Appetit!']],
      geburtstag: ['{Er} hat Geburtstag.', 'geschenk', ['Alles Gute zum Geburtstag!', 'Wir feiern mit Keksen.']],
      wandern: ['{Er} war lange wandern.', 'rucksack', ['Jetzt ruhen wir uns aus.', 'Kekse machen wieder stark.']],
      ball: ['{Er} bringt einen Ball mit.', 'ball', ['Erst essen wir, dann spielen wir Ball.', 'Nach den Keksen spielen wir.']],
      blumen: ['{Er} bringt Blumen mit.', 'blumen', ['Danke für die Blumen!', 'Die Blumen sind schön.']],
      drachen: ['{Er} bringt einen Drachen mit.', 'drachen', ['Nach dem Essen fliegt der Drachen.', 'Der Drachen ist schön bunt.']],
    },
  },
  tisch: {
    kommt: ['Gleich kommt {wer} zum Essen.', 'Heute isst {wer} mit.'],
    da: '{Wer} ist da!',
    was: {
      suppe: ['Es gibt Suppe.', 'suppe', ['Die Suppe ist schön warm.', 'Guten Appetit!']],
      nudeln: ['Es gibt Nudeln.', 'nudeln', ['Die Nudeln schmecken gut.', 'Lass es dir schmecken!']],
      pfannkuchen: ['Es gibt Pfannkuchen.', 'pfannkuchen', ['Die Pfannkuchen duften gut.', 'Guten Appetit!']],
      brei: ['Es gibt Brei.', 'brei', ['Der Brei ist schön süß.', 'Lass es dir schmecken!']],
      kuchen: ['Es gibt Kuchen.', 'kuchen', ['Der Kuchen ist für alle.', 'Guten Appetit!']],
      obstsalat: ['Es gibt Obstsalat.', 'obstsalat', ['Der Obstsalat ist schön bunt.', 'Lass es dir schmecken!']],
    },
  },
  bauecke: {
    kommt: ['Heute baut {wer} mit.', '{Wer} baut heute mit.'],
    da: 'Fertig gebaut!',
    was: {
      puppe: ['{Er} baut für {sein}e Puppe.', null, ['Die Puppe wohnt jetzt schön.', 'Die Puppe sagt Danke.']],
      auto: ['{Er} baut für {sein} Auto.', null, ['Das Auto hat einen Platz.', 'Das Auto parkt jetzt hier.']],
      teddy: ['{Er} baut für {sein}en Teddy.', null, ['Der Teddy hat ein Zuhause.', 'Der Teddy schläft schon.']],
      maus: ['{Er} baut für {sein}e Maus.', null, ['Die Maus zieht gleich ein.', 'Die Maus piepst vor Freude.']],
      vogel: ['{Er} baut für {sein}en Vogel.', null, ['Der Vogel landet oben.', 'Der Vogel singt ein Lied.']],
      ente: ['{Er} baut für {sein}e Ente.', null, ['Die Ente watschelt hinein.', 'Die Ente quakt Danke.']],
    },
  },
  perlen: {
    kommt: ['Die Kette ist für {wen}.', 'Heute fädeln wir für {wen}.'],
    da: 'Die Kette ist fertig!',
    was: {
      geburtstag: ['{Er} hat Geburtstag.', 'geschenk', ['Alles Gute zum Geburtstag!', '{Wer} freut sich sehr.']],
      fest: ['{Er} feiert ein Fest.', null, ['Viel Spaß beim Fest!', 'Sie glitzert schön.']],
      tanzen: ['{Er} geht tanzen.', null, ['Sie tanzt mit.', 'Viel Spaß beim Tanzen!']],
      oma: ['{Er} besucht {sein}e Oma.', null, ['Oma wird staunen.', 'Liebe Grüße an Oma!']],
      danke: ['Wir sagen damit Danke.', 'blumen', ['So sagen wir Danke.', '{Wer} freut sich sehr.']],
      verkleiden: ['{Er} will sich verkleiden.', null, ['{Wer} sieht toll aus.', 'Was für ein Kostüm!']],
    },
  },
  spielplatz: {
    kommt: ['Heute ist {wer} da.', '{Wer} spielt heute mit.'],
    da: '{Wer} ruft uns.',
    was: {
      rutschen: ['{Er} will zuerst rutschen.', null, ['Jetzt rutschen wir alle zusammen.', 'Die Rutsche ist frei!']],
      wippen: ['{Er} will zuerst wippen.', null, ['Jetzt wippen wir zusammen.', 'Auf die Wippe, fertig, los!']],
      huepfen: ['{Er} will zuerst hüpfen.', null, ['Jetzt hüpfen wir alle.', 'Wir hüpfen bis zur Zehn.']],
      buddeln: ['{Er} will im Sand buddeln.', null, ['Jetzt buddeln wir ein Loch.', 'Der Sand ist schön weich.']],
      eimer: ['{Er} will Eimer füllen.', null, ['Jetzt füllen wir die Eimer.', 'Die Eimer werden voll.']],
      ball: ['{Er} bringt einen Ball mit.', 'ball', ['Jetzt spielen wir Ball.', 'Der Ball rollt schon.']],
    },
  },
  teich: {
    kommt: ['Heute geht {wer} mit.', '{Wer} kommt heute mit.'],
    da: 'Schau!',
    was: {
      fernglas: ['{Er} hat ein Fernglas dabei.', 'fernglas', ['{Wer} schaut den Enten nach.', 'Mit dem Fernglas sieht {er} alles.']],
      boot: ['{Er} hat ein Boot dabei.', 'boot', ['Das Boot schwimmt zu den Enten.', '{Sein} Boot schwimmt weit.']],
      kescher: ['{Er} hat einen Kescher dabei.', 'kescher', ['{Wer} fischt ein Blatt heraus.', 'Der Kescher ist ganz nass.']],
      lupe: ['{Er} hat eine Lupe dabei.', 'lupe', ['{Wer} findet einen Käfer.', 'Mit der Lupe ist alles groß.']],
      schirm: ['{Er} hat einen Schirm dabei.', 'schirm', ['Es regnet nicht. So ein Glück!', '{Wer} tanzt mit dem Schirm.']],
      stiefel: ['{Er} hat Gummistiefel an.', 'stiefel', ['{Wer} springt in eine Pfütze.', 'Die Stiefel sind ganz nass.']],
    },
  },
  wuerfelspiel: {
    kommt: ['Heute schaut {wer} zu.', '{Wer} schaut heute zu.'],
    da: 'Das Spiel ist aus!',
    was: {
      daumen: ['{Er} drückt uns die Daumen.', null, ['Das Daumendrücken hat geholfen.', '{Wer} freut sich mit uns.']],
      zaehlt: ['{Er} zählt leise mit.', null, ['{Wer} hat gut mitgezählt.', 'Wir haben alle gezählt.']],
      apfel: ['{Er} isst einen Apfel.', 'apfel', ['Der Apfel ist aufgegessen.', '{Wer} ist jetzt satt.']],
      still: ['{Er} sitzt ganz still.', null, ['{Wer} darf wieder zappeln.', 'So still war {er} noch nie.']],
      klatscht: ['{Er} klatscht für uns.', null, ['{Wer} klatscht noch einmal.', 'Danke fürs Klatschen!']],
      kakao: ['{Er} trinkt Kakao.', 'kakao', ['Der Kakao ist leer.', '{Wer} hat einen Kakaobart.']],
    },
  },
};

const gross = (text) => text[0].toUpperCase() + text.slice(1);

const mische = (liste, zufall) => {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const k = Math.floor(zufall() * (i + 1));
    [a[i], a[k]] = [a[k], a[i]];
  }
  return a;
};

// Setzt den Gast in einen Satz ein.
function setze(satz, gast) {
  const [wer, wen, er] = ALLE_GAESTE[gast];
  const sein = er === 'sie' ? 'ihr' : 'sein';
  const teile = { wer, Wer: gross(wer), wen, er, Er: gross(er), sein, Sein: gross(sein) };
  return satz.replace(/\{(\w+)\}/g, (_, k) => teile[k]);
}

// Wählt die Geschichte für den nächsten Besuch eines Orts. figurId: die Figur des Kindes; letzte: die
// Geschichte vom letzten Besuch dieses Orts (oder nichts). Die beiden Reihenfolgen werden beim ersten Mal
// gemischt und dann behalten, an jedem Ort eigene.
// alle: die Liste, aus der die Gäste kommen (im Neubau Object.keys(GAESTE_NEUBAU)).
export function waehleGeschichte({ ort = 'picknick', figurId, letzte = null, zufall = Math.random, alle = Object.keys(GAESTE) }) {
  const gaeste = alle.filter((g) => g !== figurId);
  const gruende = Object.keys(ORTE[ort].was);
  const passt = (folge, alle) => Array.isArray(folge) && folge.length === alle.length && alle.every((x) => folge.includes(x));
  const weiter = letzte && passt(letzte.gastFolge, gaeste) && passt(letzte.grundFolge, gruende);
  const gastFolge = weiter ? letzte.gastFolge : mische(gaeste, zufall);
  const grundFolge = weiter ? letzte.grundFolge : mische(gruende, zufall);
  const nr = weiter ? letzte.nr + 1 : 0;
  const grund = grundFolge[nr % grundFolge.length];
  return {
    ort, nr, gastFolge, grundFolge,
    gast: gastFolge[nr % gastFolge.length], grund,
    schluss: Math.floor(zufall() * ORTE[ort].was[grund][2].length),
    form: Math.floor(zufall() * ORTE[ort].kommt.length),
  };
}

// Die Sätze einer Geschichte. kurz: bei jedem Besuch; ende: der Abschluss; tschuess: der Gast geht (Picknick);
// ding: das Bild, das der Gast dabeihat.
export function erzaehle({ ort = 'picknick', gast, grund, schluss, form = 0 }) {
  const o = ORTE[ort];
  const [satz, ding, schluesse] = o.was[grund];
  return {
    kurz: setze(`${o.kommt[form]} ${satz}`, gast),
    ende: setze(`${o.da} ${schluesse[schluss]}`, gast),
    tschuess: setze('{Wer} geht nach Hause. Tschüss!', gast),
    ding,
  };
}

// Nur der Grund, mit dem Namen statt des Fürworts: „Der Bär hat großen Hunger.“ (der Anlass des Tages an
// der Kreuzung, Paket 1d).
export function grundSatz({ ort = 'picknick', gast, grund }) {
  return setze(ORTE[ort].was[grund][0].replace('{Er}', '{Wer}'), gast);
}

// Ab diesem Besuch (gezählt ab 0) darf das Kind manchmal raten, wer kommt: Dann war jeder Gast schon einmal da.
export const RATEN_AB = 5;

// Drei Gäste zur Wahl: der richtige und zwei andere aus der Reihenfolge des Kindes, gemischt.
export function rateGaeste(g, zufall = Math.random) {
  const andere = mische(g.gastFolge.filter((x) => x !== g.gast), zufall).slice(0, 2);
  const gaeste = mische([g.gast, ...andere], zufall);
  return { gaeste, richtig: gaeste.indexOf(g.gast) };
}

// Wie viele verschiedene Geschichten ein Kind an einem Ort hören kann.
export const anzahlGeschichten = (ort = 'picknick') => (Object.keys(GAESTE).length - 1) * Object.values(ORTE[ort].was).reduce((n, w) => n + w[2].length, 0);

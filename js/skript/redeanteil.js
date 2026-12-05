// Wer einen Satz sagt, wenn Gäste da sind (docs/entscheidungen.md, N165). Die Eule soll nicht mehr reden als ein Gast:
// Mit einem Gast reden beide etwa gleich viel, mit mehreren Gästen teilt sich das Gespräch auf alle auf. Der
// Anteil des Spielers bleibt, wie er ist: Seine Antworten und die Bitten an ihn ändern sich nicht.
//
// Ein Skript schreibt weiter b.sag('schluessel'). Steht der Schlüssel für seine Station in GAST_KANN, sagt den Satz die Figur,
// die in diesem Besuch bisher am wenigsten gesprochen hat: die Eule oder einer der Gäste, die gerade da sind.
// Bei Gleichstand bleibt der Satz bei der Eule. Rein: fasst kein DOM an.
import { woerter } from './saetze.js';

// Sätze, die ein Gast genauso sagen kann wie die Eule: was alle sehen, was alle zusammen tun („wir“),
// Erklärungen in der Szene, Reaktionen auf eine Wahl, Abschiede an alle. Nicht hier stehen:
//   - Bitten und Fragen an das Kind ({du}, „?“) und alles, was die Eule zählt, misst oder als Ergebnis nennt
//     („Ein Brotstück fehlt.“ nach ihrem Zählen): Wer zählt, sagt auch, was herauskommt,
//   - was die Eule über sich sagt („ich“, „mich“) oder nur sie wissen kann (ihr Plan, ihr Baumhaus, ihr Irrtum),
//   - Sätze an oder über den Gast ({gast}, {ruf}, …) und die Grüße und Rätsel jeder Figur.
export const GAST_KANN = {
  kreuzung: ['zurueck.1', 'weg.zeigt', 'weg.schild', 'weg.dort', 'geht.noch', 'los.beiDir', 'los.zuhause',
    'los.teich', 'los.picknick', 'los.spielplatz', 'morgen.B2', 'morgen.C1', 'morgen.gruss',
    'heim.2', 'muede.3'],
  picknick: ['aufraeumen.A1', 'aufraeumen.B3', 'aufraeumen.C2', 'ankommen.D3', 'einigen.D1', 'einigen.B2',
    'satt.D1', 'appetit.A1', 'appetit.B1', 'decke.C2', 'tablett.C2', 'tablett.D2', 'auspacken.C1',
    'saft.C2', 'frage.passtE', 'dank.A1', 'dank.C1', 'tuecher.A3', 'tuecher.C2'],
  teich: ['brot.jede', 'brot.gern', 'fuettern.nichts', 'ordnen.sehen',
    'ankommen.C2', 'ankommen.A1', 'ankommen.A4', 'weiter.A1', 'weiter.B2', 'weiter.C2', 'weg.A1', 'weg.B2',
    'tauchen.nochmal', 'drueben.A3', 'drueben.B3', 'brett.liegt', 'brett.laenger', 'graben.A3', 'graben.A4',
    'kueken.weg', 'schilf.kommen', 'buchten.gleichLanden'],
  bach: ['kiste.plan', 'kiste.bretter', 'sort.wirr', 'gel.planHoert', 'hin.haelt', 'heil.A2', 'heil.B2',
    'weiter.A3', 'ankommen.B4', 'zurueck.1', 'zurueck.2', 'sort.zu', 'gel.planHier',
    'ankommen.A1', 'ankommen.A2', 'weiter.A1', 'weiter.B2'],
  spielplatz: ['e.lang', 'e.ankommen.B3', 'e.ankommen.A3', 'e.nochWelche', 'e.weiter.A2',
    'e.weiter.A2Z', 'e.weiter.B2', 'e.weiter.B2Z', 'f.klein', 'f.name.quak',
    'f.zahlen', 'f.zuhause', 'f.daheim', 'f.abtauchen', 'f.danke', 'f.schnapp', 'f.zaehlenMit', 'f.platsch',
    'f.vorne', 'f.ankommen.A2', 'f.fliege', 'f.wohin', 'f.hintenFliege',
    'f.weiter.A2', 'f.weiter.A2Z', 'f.weiter.B2', 'f.weiter.B2Z', 'r.eng', 'r.ankommen.A3', 'r.ankommen.B2',
    'r.duDran', 'r.vorneIst', 'r.weiter.A2', 'r.weiter.A2Z', 'r.weiter.B2', 'r.weiter.B2Z', 'w.voll',
    'w.unten', 'w.schoen', 'w.weiter.A2', 'w.weiter.A2Z', 'w.weiter.B2', 'w.weiter.B2Z',
    'w.reichtNicht'],
  zuhause: ['z.haende', 'z.rausJa', 'z.bleiben', 'a.geordnet', 'a.jedes', 'a.an.A3', 'a.an.B2', 'a.ballIst',
    'a.ab.A1', 'a.ab.B2', 'a.teddyIst', 'a.damit', 'a.rest', 'a.form.1', 'a.form.2', 'b.rezept',
    'b.ofen1', 'b.ofen4', 'b.heissWarten', 'b.heissTisch', 'b.kartonSchwer', 'b.ruehren3', 'b.an.A1', 'b.an.B3',
    'b.fuerJeden', 'b.eierDrin', 'k.regel', 'k.wer', 'k.wette', 'k.dose', 'k.zelt', 'k.los', 'k.spaeter',
    'sa.breiter', 'sa.hoeher', 'sa.hier', 't.schrank', 't.jederTeller', 't.eckig', 't.tellerRund', 't.appetit',
    'a.zu.0', 'z.raus',
    // Mehr für den Gast zu Hause (dort redete die Eule mit Gast zu viel): was er beim Aufräumen, Backen und
    // Tischdecken sieht, ohne von sich zu reden.
    'a.passtHier', 'a.passtNicht', 'a.jetztPasst', 'a.vergleiche', 'a.kleiner', 'a.box', 'a.klotzOhne', 'a.buecher',
    'a.ballOhne', 'a.teddyOhne', 'a.ohne1', 'a.ohne2', 'a.zu.1', 'a.zu.2', 'a.frei', 'a.spielen', 'a.ab.B1',
    'b.nichtVoll', 'b.neuerKarton', 'b.reichenNein', 'b.genug', 'b.alleDrin', 'b.zweiDrin', 'b.kartonIst',
    'b.gutGeworden', 'b.warten', 'b.ofen3', 't.platzLeer', 't.stuehleJa', 't.ohneStuhl', 't.loeffelRechts',
    't.jetztRechts', 't.alleRechtsJa', 't.kuchenGut'],
  // Die Aufgaben der ersten Klasse an jeder Station
  // „Das prüfen wir.“ (docs/sprache.md, „Prüfen statt glauben“): Stimmt etwas nicht, sagt das die Eule oder ein Gast.
  alle: ['ek.koerper.kloetze', 'ek.koerper.spielsachen', 'pruef.an'],
};

// Ein neues Gedächtnis für einen Besuch: wie viele Wörter jede Figur schon gesagt hat.
export const neueRede = () => ({});

export function merkeRede(rede, wer, text) {
  if (!wer || !text) return;
  rede[wer] = (rede[wer] ?? 0) + woerter(text);
}

// Wer den Satz zu diesem Schlüssel sagt: 'eule' oder ein Gast aus gaeste (die gerade da sind).
// platz: die Station, deren Sätze gelten.
export const gastKann = (platz, schluessel) => Boolean(GAST_KANN[platz]?.includes(schluessel) || GAST_KANN.alle.includes(schluessel));

export function redner(rede, platz, schluessel, gaeste = []) {
  if (!gaeste.length || !gastKann(platz, schluessel)) return 'eule';
  return pruefer(rede, gaeste);
}

// Wer eine Behauptung prüft, die nicht stimmt (docs/sprache.md, „Prüfen statt glauben“): wie beim Redeanteil die
// Figur, die bisher am wenigsten gesagt hat, die Eule oder ein Gast. Bei Gleichstand die Eule. Wer prüft, zählt
// auch selbst und sagt, was herauskommt.
export function pruefer(rede, gaeste = []) {
  let wer = 'eule';
  for (const g of gaeste) if ((rede[g] ?? 0) < (rede[wer] ?? 0)) wer = g;
  return wer;
}

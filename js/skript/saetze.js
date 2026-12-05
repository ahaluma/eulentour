// Welche Formulierung kommt, wie der Name hineinkommt und wie lang ein Satz ist (docs/architektur.md,
// Abschnitt 9). Rein: fasst kein DOM an. Die Sätze selbst stehen je Station in js/stationen/<platz>/saetze.js;
// hier stehen nur die wenigen, die der Ablauf an jeder Station braucht.
import { merkeSatz } from '../lernstand.js';
import { figurName, anrede, gross, zahl, mehrere, menge, kekse, findeLaute } from '../sprache.js';
import { WAHL } from '../besetzung.js';
import { gruppeVon } from '../sprachgruppe.js';

export const ALLGEMEIN = {
  'allgemein.jetztDu': ['Jetzt du.', 'Jetzt bist du dran.'],
  // Die Figur des Spielers sagt, was das Kind angetippt hat (js/stationen/picknick/teile/fragen.js).
  'antwort.zahl': ['{Z}.'], 'antwort.ja': ['Ja.'], 'antwort.nein': ['Nein.'],
  // Die Eule glaubt nicht einfach, sie prüft: nach jeder Behauptung, auch wenn sie stimmt (docs/sprache.md,
  // Abschnitt „Prüfen statt glauben“). Immer dieselben Worte, damit das Kind das Prüfen wiedererkennt.
  'pruef.an': ['Das prüfen wir.'], 'pruef.stimmt': ['Das stimmt.'],
  // Jede Figur grüßt mit ihrem eigenen Wort (js/skript/gruss.js).
  'gruss.eule': ['Hallo.'], 'gruss.baer': ['Servus.'], 'gruss.dino': ['Hallo zusammen.'], 'gruss.fuchs': ['Moin.'], 'gruss.hase': ['Guten Tag.'],
  'gruss.katze': ['Grüezi.'], 'gruss.eichhoernchen': ['Grüß euch.'], 'gruss.igel': ['Grüß Gott.'], 'gruss.frosch': ['Moin moin.'], 'gruss.maus': ['Hallöchen.'], 'gruss.smiley': ['Huhu.'],
  'gruss.koenigin': ['Seid gegrüßt.'], 'gruss.koch': ['Mahlzeit.'], 'gruss.zauberer': ['Simsalabim.'], 'gruss.clown': ['Hallihallo.'], 'gruss.schlafmuetze': ['Guten Morgen.'],
  'gruss.sportlerin': ['Hallo Team.'], 'gruss.pirat': ['Ahoi.'], 'gruss.taucherin': ['Grüß dich.'], 'gruss.astronautin': ['Hallo, Erde.'],
  'tschuess.eule': ['Tschüss.'], 'tschuess.baer': ['Servus.'], 'tschuess.dino': ['Tschüss zusammen.'], 'tschuess.fuchs': ['Tschüss, bis bald.'], 'tschuess.hase': ['Auf Wiedersehen.'],
  'tschuess.katze': ['Ade.'], 'tschuess.eichhoernchen': ['Macht es gut.'], 'tschuess.igel': ['Auf Wiederschauen.'], 'tschuess.frosch': ['Tschau.'], 'tschuess.maus': ['Bis bald.'], 'tschuess.smiley': ['Tschüssi.'],
  'tschuess.koenigin': ['Lebt wohl.'], 'tschuess.koch': ['Guten Appetit.'], 'tschuess.zauberer': ['Hokuspokus.'], 'tschuess.clown': ['Tschüsseldorf.'], 'tschuess.schlafmuetze': ['Gute Nacht.'],
  'tschuess.sportlerin': ['Bis gleich.'], 'tschuess.pirat': ['Leinen los.'], 'tschuess.taucherin': ['Bis später.'], 'tschuess.astronautin': ['Drei, zwei, eins, tschüss.'],
};

export const WOERTER_MAX = 10;
export const SAETZE_MAX = 2;

// ---------- Sprachgruppen (js/sprachgruppe.js, docs/sprache.md)
// Die Sätze in saetze.js sind die der mittleren Gruppe. Eine Station gibt mit gruppiere() Fassungen für die
// kleine und die große Gruppe dazu, je Schlüssel eine eigene Liste. Gemerkt wird die Liste der mittleren
// Gruppe selbst (nicht ihr Schlüssel): So findet die Fassung auch dann zu ihr, wenn eine Station die Sätze
// mit anderen zusammenlegt ({ ...ALLGEMEIN, ...saetze }).
const FASSUNG = { klein: new WeakMap(), gross: new WeakMap(), schule: new WeakMap() };

// Wörter in geschweiften Klammern, die ein Satz braucht.
export const platzhalter = (text) => new Set([...String(text).matchAll(/\{(\p{L}+)\}/gu)].map((m) => m[1]));
// Eine Bitte oder Frage an jemanden: Sie bleibt in allen Gruppen wörtlich gleich.
export const istBitte = (text) => /\?|\{name\}|\{du\}/u.test(text);
// {du} markiert eine Bitte an das Kind (N163). Dort darf die Anrede stehen: Meist fällt sie weg, und die Eule
// sagt „du“. Den Namen setzt der Besuch nur ein, wenn er Aufmerksamkeit braucht (js/skript/ablauf.js).
export const anDich = (l) => (Array.isArray(l) ? l : [l]).some((s) => String(s).includes('{du}'));

export function gruppiere(basis, fassungen = {}) {
  for (const [gruppe, tabelle] of Object.entries(fassungen)) {
    if (!FASSUNG[gruppe]) throw new Error(`Unbekannte Sprachgruppe: ${gruppe}`);
    for (const [schluessel, l] of Object.entries(tabelle)) {
      const mitte = basis[schluessel];
      if (!Array.isArray(mitte)) throw new Error(`Fassung ${gruppe} für einen Schlüssel ohne Satz: ${schluessel}`);
      if (mitte.some(istBitte)) throw new Error(`Eine Bitte bleibt in allen Gruppen gleich: ${schluessel}`);
      if (!Array.isArray(l) || !l.length) throw new Error(`Fassung ${gruppe} ohne Satz: ${schluessel}`);
      // Die Fassung braucht keine Werte, die der Ablauf für diesen Satz nicht mitgibt. Weglassen darf sie
      // welche: „Du hast zwei mehr.“ statt „Du hast fünf, ich habe drei. Du hast zwei mehr.“
      const da = platzhalter(mitte.join(' ')), fremd = [...platzhalter(l.join(' '))].filter((p) => !da.has(p));
      if (fremd.length) throw new Error(`Fassung ${gruppe} für ${schluessel} braucht andere Platzhalter: ${fremd.join(', ')}`);
      FASSUNG[gruppe].set(mitte, l);
    }
  }
  return basis;
}

// Die Fassung einer Liste für eine Gruppe, sonst die Liste selbst.
// Ab 6 gilt die Fassung „schule“, wo es keine gibt, die von „gross“.
export const fassung = (l, gruppe) => FASSUNG[gruppe]?.get(l) ?? (gruppe === 'schule' ? FASSUNG.gross.get(l) : null) ?? l;

// Die Liste zu einem Schlüssel in der Fassung der Gruppe. Fehlt er, ist das ein Fehler im Skript.
export function liste(saetze, schluessel, gruppe = 'mittel') {
  const l = saetze[schluessel];
  if (!Array.isArray(l) || !l.length) throw new Error(`Kein Satz für den Schlüssel: ${schluessel}`);
  return fassung(l, gruppe);
}

// Beim ersten Mal der erste Satz der Liste (der einfachste). Danach ein anderer als beim letzten Mal,
// zufällig aus den übrigen. Das Ergebnis wird in stand.saetze gemerkt. Die Gruppe kommt aus dem Alter.
export function waehleSatz(schluessel, stand, zufall, saetze = ALLGEMEIN, gruppe = gruppeVon(stand)) {
  const l = liste(saetze, schluessel, gruppe);
  const e = stand.saetze?.[schluessel];
  let nummer = 0;
  if (e && l.length > 1) {
    const uebrig = l.map((_, i) => i).filter((i) => i !== e.zuletzt);
    nummer = uebrig[Math.min(uebrig.length - 1, Math.floor(zufall() * uebrig.length))];
  }
  merkeSatz(stand, schluessel, nummer);
  return l[nummer];
}

// Die Wörter, die für die Platzhalter eingesetzt werden. werte: { gast, ding, n, k, name, … }.
// {gast} „der Hase“, {Gast} „Der Hase“, {dem} „dem Hasen“, {den} „den Hasen“, {ruf} „Hase“ (Anrede),
// {D} „Teller“ (Mehrzahl), {einD} „ein Teller“, {EinD}, {einenD} „einen Teller“, {keinD} „keinen Teller“,
// {n} Zahl als Wort, {N} dasselbe groß, {nD} „einen Teller“ oder „drei Teller“, {ND} „Ein Teller“, {k} „drei Kekse“, {name} der Name des Spielers.
// Jeder weitere Wert gilt unter seinem Namen.
function ersatz(werte) {
  const e = { ...werte };
  if (werte.gast) Object.assign(e, { gast: figurName(werte.gast), Gast: gross(figurName(werte.gast)), dem: figurName(werte.gast, 'wem'), den: figurName(werte.gast, 'wen'), ruf: anrede(werte.gast) });
  if (werte.ding) {
    const ein = menge(1, werte.ding, 'wer'), einen = menge(1, werte.ding, 'wen');
    Object.assign(e, { D: mehrere(werte.ding), einD: ein, EinD: gross(ein), einenD: einen, keinD: `k${einen}` });
  }
  if (werte.n != null) Object.assign(e, { n: zahlwort(werte.n), N: gross(zahlwort(werte.n)) });
  if (werte.n != null && werte.ding && werte.n <= 20) Object.assign(e, { nD: menge(werte.n, werte.ding, 'wen'), ND: gross(menge(werte.n, werte.ding, 'wer')) });
  if (werte.k != null) e.k = kekse(werte.k);
  return e;
}

// Eine Form für einen Zuhörer und eine für mehrere: {Schau|Schaut}, {Komm|Kommt}, {Lass es dir|Lasst es euch}.
export const FORM = /\{([^{}|]*)\|([^{}|]*)\}/gu;

// Zahlen als Wort bis zwölf, darüber als Ziffern.
export const zahlwort = (n) => (Number.isInteger(n) && n >= 0 && n <= 12 ? zahl(n) : String(n));

export function fuelle(satz, werte = {}) {
  const e = ersatz(werte);
  // {Schau|Schaut}: Die erste Form spricht einen an, die zweite mehrere (werte.mehrere: Es hören mindestens zwei zu).
  // {du}: ohne Namen nichts, mit Namen „Mia, “ und das nächste Wort klein (N26).
  const text = satz.replace(FORM, (_, eins, viele) => (werte.mehrere ? viele : eins)).replace(/\{du\}\s*(\p{L}*)/gu, (_, w) => (werte.du ? `${werte.du}, ${NAMEN.has(w) ? w : w.charAt(0).toLowerCase() + w.slice(1)}` : w));
  return text.replace(/\{(\p{L}+)\}/gu, (_, k) => {
    if (e[k] == null) throw new Error(`Für {${k}} fehlt der Wert im Satz: ${satz}`);
    return String(e[k]);
  });
}

// Wörter, die auch hinter dem Namen groß bleiben: Namen der Figuren und der Dinge.
const NAMEN = new Set([...['eule', ...WAHL].map(anrede), ...['teller', 'becher', 'loeffel', 'keks'].map(mehrere), 'Keks']);

// Setzt eine Anrede vorn an: „Mia, wie viele Teller brauchen wir?“ Das erste Wort wird klein, außer es
// ist der Name einer Figur oder eines Dings.
export function mitAnrede(satz, name) {
  if (!name) throw new Error('Die Anrede braucht einen Namen.');
  const erstes = satz.match(/^[\p{L}]+/u)?.[0] ?? '';
  const rest = NAMEN.has(erstes) ? satz : satz.charAt(0).toLowerCase() + satz.slice(1);
  return `${name}, ${rest}`;
}

// Der fertige Satz zu einem Schlüssel. werte.anrede: der Name, der vorn angesetzt wird (Spieler oder Gast).
// Mit Anrede ist der Satz eine Bitte an jemanden und bleibt in allen Gruppen gleich.
export function satz(schluessel, stand, zufall, saetze, werte = {}) {
  const { anrede: an, ...rest } = werte;
  const text = fuelle(waehleSatz(schluessel, stand, zufall, saetze, an ? 'mittel' : gruppeVon(stand)), rest);
  return an ? mitAnrede(text, an) : text;
}

// ---------- Prüfen eines Satzes (Regeln 2 bis 5)

export const woerter = (text) => (String(text).replace(FORM, '$1').replace(/\{du\}/gu, '').replace(/\{\p{L}+\}/gu, 'x').match(/[\p{L}\p{N}]+/gu) ?? []).length;
export const teilsaetze = (text) => String(text).split(/[.!?…]+/).map((t) => t.trim()).filter(Boolean);

const LOB = /(?<![\p{L}])(richtig|falsch|super|toll|prima|gut gemacht|leider)(?![\p{L}])/iu;
// „Ist das nicht der Bär?“ fragt niemanden etwas: Eine Figur erkennt jemanden (Begrüßungs-Rätsel).
const ERKENNEN = /^Ist das( da[^?]*)? nicht \{\p{L}+\}\?$|^Ist das( da[^?]*)? nicht (der|die|das) \p{L}+\?$/u;
const VERNEINT = /(?<![\p{L}])(nicht|kein|keine|keinen|keinem|keiner|nie)(?![\p{L}])[^.!?]*\?/iu;

// Die Mängel eines Satzes als Liste von Wörtern. Leer heißt: Der Satz hält alle Regeln.
export function pruefeSatz(text) {
  const maengel = [];
  const teile = teilsaetze(text);
  if (teile.length > SAETZE_MAX) maengel.push(`mehr als ${SAETZE_MAX} Sätze`);
  if (teile.some((t) => woerter(t) > WOERTER_MAX)) maengel.push(`mehr als ${WOERTER_MAX} Wörter`);
  const laute = findeLaute(text);
  if (laute.length) maengel.push(`Laut: ${laute.join(', ')}`);
  if (LOB.test(text)) maengel.push('Lob als Urteil');
  if (VERNEINT.test(text) && !ERKENNEN.test(text)) maengel.push('verneinte Frage');
  if (/,\s*oder\s*\?/iu.test(text)) maengel.push('„oder?“ am Ende');
  return maengel;
}

// Alle Mängel einer Satztabelle: [{ schluessel, satz, maengel }].
export function pruefeSaetze(saetze) {
  const liste = [];
  for (const [schluessel, l] of Object.entries(saetze)) {
    if (!Array.isArray(l) || !l.length) { liste.push({ schluessel, satz: null, maengel: ['keine Liste von Sätzen'] }); continue; }
    for (const s of l) {
      const maengel = pruefeSatz(s);
      if (maengel.length) liste.push({ schluessel, satz: s, maengel });
    }
  }
  return liste;
}

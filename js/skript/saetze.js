// Welche Formulierung kommt, wie der Name hineinkommt und wie lang ein Satz ist (docs/neubau.md,
// Abschnitt 9). Rein: fasst kein DOM an. Die Sätze selbst stehen je Station in js/stationen/<platz>/saetze.js;
// hier stehen nur die wenigen, die der Ablauf an jeder Station braucht.
import { merkeSatz } from '../lernstand.js';
import { figurName, anrede, gross, zahl, mehrere, menge, kekse, findeLaute } from '../sprache.js';
import { WAHL } from '../besetzung.js';

export const ALLGEMEIN = {
  'allgemein.jetztDu': ['Jetzt du.', 'Jetzt bist du dran.'],
  // Jede Figur grüßt mit ihrem eigenen Wort (js/skript/gruss.js).
  'gruss.eule': ['Hallo.'], 'gruss.baer': ['Servus.'], 'gruss.dino': ['Hallo zusammen.'], 'gruss.fuchs': ['Moin.'], 'gruss.hase': ['Guten Tag.'],
  'gruss.katze': ['Grüezi.'], 'gruss.eichhoernchen': ['Grüß euch.'], 'gruss.igel': ['Grüß Gott.'], 'gruss.frosch': ['Moin moin.'], 'gruss.maus': ['Hallöchen.'],
  'tschuess.eule': ['Tschüss.'], 'tschuess.baer': ['Servus.'], 'tschuess.dino': ['Tschüss zusammen.'], 'tschuess.fuchs': ['Tschüss, bis bald.'], 'tschuess.hase': ['Auf Wiedersehen.'],
  'tschuess.katze': ['Ade.'], 'tschuess.eichhoernchen': ['Macht es gut.'], 'tschuess.igel': ['Auf Wiederschauen.'], 'tschuess.frosch': ['Tschau.'], 'tschuess.maus': ['Bis bald.'],
};

export const WOERTER_MAX = 10;
export const SAETZE_MAX = 2;

// Die Liste zu einem Schlüssel. Fehlt er, ist das ein Fehler im Skript.
export function liste(saetze, schluessel) {
  const l = saetze[schluessel];
  if (!Array.isArray(l) || !l.length) throw new Error(`Kein Satz für den Schlüssel: ${schluessel}`);
  return l;
}

// Beim ersten Mal der erste Satz der Liste (der einfachste). Danach ein anderer als beim letzten Mal,
// zufällig aus den übrigen. Das Ergebnis wird in stand.saetze gemerkt.
export function waehleSatz(schluessel, stand, zufall, saetze = ALLGEMEIN) {
  const l = liste(saetze, schluessel);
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

// Zahlen als Wort bis zwölf, darüber als Ziffern.
export const zahlwort = (n) => (Number.isInteger(n) && n >= 0 && n <= 12 ? zahl(n) : String(n));

export function fuelle(satz, werte = {}) {
  const e = ersatz(werte);
  return satz.replace(/\{(\p{L}+)\}/gu, (_, k) => {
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
export function satz(schluessel, stand, zufall, saetze, werte = {}) {
  const { anrede: an, ...rest } = werte;
  const text = fuelle(waehleSatz(schluessel, stand, zufall, saetze), rest);
  return an ? mitAnrede(text, an) : text;
}

// ---------- Prüfen eines Satzes (Regeln 2 bis 5)

export const woerter = (text) => (String(text).replace(/\{\p{L}+\}/gu, 'x').match(/[\p{L}\p{N}]+/gu) ?? []).length;
export const teilsaetze = (text) => String(text).split(/[.!?…]+/).map((t) => t.trim()).filter(Boolean);

const LOB = /(?<![\p{L}])(richtig|falsch|super|toll|prima|gut gemacht|leider)(?![\p{L}])/iu;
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
  if (VERNEINT.test(text)) maengel.push('verneinte Frage');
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

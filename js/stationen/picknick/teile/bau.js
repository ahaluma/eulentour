// Baut die Zeilen eines Teils aus seinen Fassungen (docs/neubau.md, Abschnitt 13.6). Eine Fassung ist eine
// Folge von Zeilen mit wechselnden Sprechern. Im Skript stehen die Kürzel E (Eule), S (Figur des Spielers)
// und G (Gast). Die Regeln für Zeilen aus Abschnitt 5 gelten unverändert.
import { SPIELER } from '../../../lernstand.js';
import { andere, werte } from '../besuch.js';
import { zugleich as gleich } from '../../../skript/zugleich.js';

export const figur = (lage, kuerzel) => (typeof kuerzel === 'function' ? kuerzel(lage) : kuerzel === 'E' ? 'eule' : kuerzel === 'S' ? SPIELER : kuerzel === 'G' ? lage.pk.gast : kuerzel);
// Wer die Zeile spricht. Ohne Gast übernimmt sie, wen „ohne“ nennt; fehlt „ohne“, entfällt die Zeile.
const sprecher = (lage, z) => figur(lage, z.wer === 'G' && !lage.pk.gast ? z.ohne ?? null : z.wer);
// Die sichtbare Reaktion, wenn das Skript keine eigene nennt: Der Nächste am Platz schaut den Sprecher an.
const schautHin = (b, lage, wer) => b.schaue(andere(lage, wer)[0], wer);

// Eine Zeile mit Satz: Sie sagt '<teil>.<Fassung><Nummer>' aus js/stationen/picknick/saetze.js und kommt nur
// in dieser Fassung vor. z: { wer: 'G', ohne: 'E', tu, reaktion, mit, wenn, handgriff }.
export function zeile(teil, f, nr, z) {
  return {
    wer: (lage) => sprecher(lage, z),
    wenn: (lage) => lage.pk.fassung[teil] === f && Boolean(sprecher(lage, z)) && (z.wenn ? Boolean(z.wenn(lage)) : true),
    ...(z.tu ? { tu: (b, lage) => z.tu(b, lage, sprecher(lage, z)) } : {}),
    ...(z.handgriff ? { handgriff: true } : {}),
    sagt: z.satz ?? `${teil}.${f}${nr}`,
    mit: (lage) => werte(lage, z.mit?.(lage)),
    reaktion: (b, lage) => (z.reaktion ?? schautHin)(b, lage, sprecher(lage, z)),
  };
}

// tabelle: { A: [Zeile, Zeile, …], B: […] }: je Fassung die Zeilen in ihrer Reihenfolge.
export function fassungen(teil, tabelle) {
  return Object.entries(tabelle).flatMap(([f, zeilen]) => zeilen.map((z, i) => zeile(teil, f, i + 1, z)));
}

// Eine Zeile ohne Satz: Jemand tut etwas, und ein anderer schaut hin. wer: ein Kürzel oder 'ereignis'.
export function still(wer, tu, { ohne = null, wenn = null, handgriff = false, zugleich = false, reaktion = null } = {}) {
  const ich = (lage) => (wer === 'ereignis' ? null : sprecher(lage, { wer, ohne }));
  return {
    wer: wer === 'ereignis' ? wer : ich,
    wenn: (lage) => (wer === 'ereignis' || Boolean(ich(lage))) && (wenn ? Boolean(wenn(lage)) : true),
    tu: (b, lage) => tu(b, lage, ich(lage)),
    ...(handgriff ? { handgriff: true } : {}),
    ...(zugleich ? { zugleich: true } : {}),
    reaktion: (b, lage) => (reaktion ? reaktion(b, lage, ich(lage)) : schautHin(b, lage, ich(lage) ?? 'eule')),
  };
}

// Alle am Platz tun dasselbe zur selben Zeit. wer(lage): wer mitmacht, sonst alle.
export const alle = (tu, { wer = (lage) => lage.pk.da, ...rest } = {}) => still('ereignis', (b, lage) => gleich(b, wer(lage), (ich) => tu(b, lage, ich)), { zugleich: true, ...rest });

// Gibt den Zeilen eines Teils ihre Nummern.
export const teil = (id, zeilen) => ({ id, zeilen: zeilen.map((z, i) => ({ nr: i + 1, ...z })) });

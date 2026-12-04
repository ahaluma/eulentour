// Hilfen für test/erstklasse.test.mjs: ein Besuch an einer Station, in dem genau die genannten Schritte dem
// Spieler gehören. Alle Vorstufen gelten als gemeistert.
import { inhalt } from '../inhalt/index.js';
import * as L from '../js/lernstand.js';
import { nachAlter } from '../js/einstufung.js';
import { spieleVorhaben } from '../js/skript/ablauf.js';
import { TEICH, SPIELPLATZ, ZUHAUSE } from '../js/quer/tageslauf.js';
import picknick, { SKRIPT as PK_SKRIPT } from '../js/stationen/picknick/verlauf.js';
import { attrappeQuer, lies, kannAusser } from './hilfen.mjs';

const VERLAEUFE = { ...TEICH, ...SPIELPLATZ, ...ZUHAUSE, PK: { rahmen: picknick, skript: PK_SKRIPT } };
export const zufallMit = (saat) => { let a = saat >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// Antwortet zufällig: Karten, Tippen und Ziehen aus dem Angebot, Daumen hoch oder runter.
export const zufaellig = (saat) => { const z = zufallMit(saat + 99); return (m, a) => {
  if (m === 'karten' || m === 'tippe') { const l = a[0]; const w = l[Math.floor(z() * l.length)]; return w && typeof w === 'object' && 'wert' in w ? w.wert : w; }
  if (m === 'daumen') return z() < 0.5;
  if (m === 'ziehe') return { ding: a[0].at(-1), ziel: a[1][Math.floor(z() * a[1].length)], ort: null };
  return true;
}; };

// Ein Besuch, in dem genau die genannten Schritte dem Spieler gehören, jeder in der genannten Perspektive.
export async function besuch(id, kind, { saat = 1, gast = 'hase', antwort = zufaellig(saat), lage: fest = {} } = {}) {
  const stand = L.leererStand('Mia', { alter: 6 });
  nachAlter(inhalt, stand, 6);
  let lage;
  const vorhaben = inhalt.vorhaben[id], b = attrappeQuer(Array.from({ length: 400 }, () => antwort));
  const schritte = vorhaben.schritte.map((s) => {
    const fr = kind[s.id] ?? s.fragen[0], [f, p] = fr.split('·'), fa = inhalt.faehigkeit[f];
    return { id: s.id, wer: s.id in kind ? 'kind' : 'eule', frage: fr, key: L.schluessel(f, fa.zahlenraeume.length ? 10 : null), art: 'neu', perspektive: p };
  });
  const tag = { datum: '2026-12-02', gespielt: [], geuebt: {}, verlauf: [], gaeste: gast ? [gast] : [] };
  const { rahmen, skript } = VERLAEUFE[id];
  // Alles außer den gefragten Fähigkeiten gilt als gemeistert, damit diese offen sind.
  const gefragt = new Set(Object.values(kind).map((x) => x.split('·')[0]));
  for (const key of L.alleSchluessel(inhalt)) if (!gefragt.has(L.teile(key).id)) stand.stand[key] = { perspektiven: {}, gemeistert: true, angenommen: true, wiederholung: { stufe: -1, faellig: 9e15 } };
  kannAusser(stand, gefragt);
  const r = await spieleVorhaben({
    inhalt, stand, tag, vorhaben, rollen: { raum: 10, schritte }, lauf: { gaeste: tag.gaeste }, buehne: b, skript, streng: true,
    rahmen: { ...rahmen, anfang: (l, be) => { lage = l; Object.assign(l, fest); rahmen.anfang(l, be); } }, jetzt: () => 1000, zufall: zufallMit(saat),
  });
  return { r, b, lage, t: lage.t, txt: b.gesprochen.map((g) => lies(g)) };
}


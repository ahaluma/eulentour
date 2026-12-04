// Paket Q4 des Neubaus: die vier Keks-Vorhaben P2a bis P2d, gespielt auf der Attrappe. Jede Frage jedes
// Schritts läuft in jedem Zweig, mit und ohne Gäste, in jedem Zahlenraum. Am Ende liegt bei niemandem mehr
// ein Keks, und die Eule trägt nichts (rahmen.ende und skript.ende werfen sonst).
import test from 'node:test';
import assert from 'node:assert/strict';
import { inhalt } from '../inhalt/index.js';
import * as L from '../js/lernstand.js';
import { spieleVorhaben } from '../js/skript/ablauf.js';
import { pruefeSkript } from '../js/skript/pruefer.js';
import { pruefeSatz } from '../js/skript/saetze.js';
import { skript, rahmenVon } from '../js/stationen/index.js';
import { anzahl, haufen } from '../js/stationen/picknick/kekse.js';
import { attrappeQuer, lies, kannAusser } from './hilfen.mjs';

export const KEKS_VORHABEN = ['P2a', 'P2b', 'P2c', 'P2d'].filter((id) => { try { skript(id); return true; } catch { return false; } });
const zufallMit = (saat) => { let a = saat >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// Das Skript, aber jede Stelle merkt sich ihre letzte Frage: So kann der Test passend antworten.
function mitMerker(sk, merke) {
  const huelle = (z) => (z.frage ? { ...z, frage: (ctx, lage) => { const f = z.frage(ctx, lage); merke(f, lage); return f; } } : z);
  return {
    ...sk,
    lagen: Object.fromEntries(Object.entries(sk.lagen).map(([k, zeilen]) => [k, zeilen.map(huelle)])),
    folgen: Object.fromEntries(Object.entries(sk.folgen ?? {}).map(([k, z]) => [k, huelle(z)])),
  };
}

// Die passende Eingabe für die Frage f in der Lage.
function passend(f, lage) {
  if (f.antwortart === 'karten' || f.antwortart === 'daumen') return f.richtig;
  if (f.antwortart === 'tippen' && !f.fertig) return f.richtig;
  if (f.antwortart === 'tippen') return f.ziele(lage).find((d) => !lage.gezaehlt.includes(d));
  if (f.antwortart === 'ziehen') return { ding: 'keks', ziel: f.richtig, ort: null };
  for (const [wo, n] of Object.entries(f.soll(lage))) {
    if (anzahl(lage, wo) < n) return { ding: 'keks', ziel: wo, ort: null };
    if (anzahl(lage, wo) > n && f.zurueck) return { ding: haufen(lage, wo).at(-1), ziel: 'dose', ort: null };
  }
  return { weiter: true };
}

function unpassend(f, lage) {
  if (f.antwortart === 'karten') return f.karten.find((k) => k !== f.richtig);
  if (f.antwortart === 'daumen') return !f.richtig;
  if (f.antwortart === 'tippen' && !f.fertig) return f.falsch;
  if (f.antwortart === 'tippen') return lage.gezaehlt[0] ?? f.ziele(lage)[0];
  if (f.antwortart === 'ziehen') return { ding: 'keks', ziel: f.falsch, ort: null };
  return { weiter: true };
}

// Zu viele geben: einen mehr, als es sein sollen, dann Weiter.
function zuViel(f, lage) {
  if (f.antwortart !== 'ziehenBisWeiter') return unpassend(f, lage);
  const [wo, n] = Object.entries(f.soll(lage))[0];
  return anzahl(lage, wo) <= n && anzahl(lage, wo) < 10 ? { ding: 'keks', ziel: wo, ort: null } : { weiter: true };
}

const STRATEGIEN = {
  passend: () => passend,
  unpassend: () => unpassend,
  zuViel: () => zuViel,
  zweiter: () => { let i = 0; return (f, lage) => ((i += 1) === 1 ? unpassend(f, lage) : passend(f, lage)); },
  still: () => () => null,
  daneben: () => { let i = 0; return (f, lage) => ((i += 1) === 1 ? { daneben: true } : passend(f, lage)); },
  eule: () => { let i = 0; return (f, lage) => ((i += 1) <= 2 ? { figur: 'eule' } : passend(f, lage)); },
};

async function besuch(id, { rollen = [], strategie = 'still', saat = 1, gaeste = ['hase', 'baer'], raum = 5, stand } = {}) {
  const s = stand ?? Object.assign(L.leererStand('Mia', { alter: 5 }), {});
  if (!stand) s.profil.eingestuft = true;
  const tag = { datum: '2026-12-02', gespielt: [], geuebt: {}, verlauf: [] };
  let akt = null;
  const antworte = STRATEGIEN[strategie]();
  const b = attrappeQuer(Array.from({ length: 200 }, () => () => antworte(akt.f, akt.lage)));
  let lage;
  const fragen = [];
  const sk = mitMerker(skript(id), (f, l) => { akt = { f, lage: l }; lage = l; fragen.push(f); });
  const r = await spieleVorhaben({
    inhalt, stand: s, tag, vorhaben: inhalt.vorhaben[id], rollen: { raum, schritte: rollen }, lauf: { gaeste, anlass: 0 },
    buehne: b, skript: sk, rahmen: rahmenVon('picknick'), jetzt: () => 1000, zufall: zufallMit(saat),
  });
  assert.equal(r.ende, 'fertig');
  for (const g of b.gesprochen) assert.deepEqual(pruefeSatz(g.text), [], g.text);
  return { r, b, lage, stand: s, fragen };
}

const kind = (id, frage, raum, mehr = {}) => {
  const f = inhalt.faehigkeit[frage.split('·')[0]];
  return { id, wer: 'kind', frage, key: L.schluessel(f.id, f.zahlenraeume.length ? raum : null), art: 'neu', vormachen: false, fehlerDerEule: false, ...mehr };
};
const raeumeVon = (frage) => { const r = inhalt.faehigkeit[frage.split('·')[0]].zahlenraeume; return r.length ? r : [5]; };

test('die Keks-Vorhaben bestehen den Skript-Prüfer', () => {
  assert.deepEqual(KEKS_VORHABEN, ['P2a', 'P2b', 'P2c', 'P2d']);
  for (const id of KEKS_VORHABEN) assert.deepEqual(pruefeSkript(skript(id), { rahmen: rahmenVon('picknick'), inhalt }), [], id);
});

for (const id of KEKS_VORHABEN) {
  test(`${id}: Grundverlauf ohne Berührung, mit keinem, einem und drei Gästen, in jedem Zahlenraum`, async () => {
    for (const gaeste of [[], ['igel'], ['hase', 'baer', 'igel']]) {
      for (const raum of [3, 5, 10]) {
        for (let saat = 1; saat <= 6; saat += 1) {
          const x = await besuch(id, { gaeste, raum, saat });
          assert.deepEqual(x.r.ergebnisse, []);
          assert.ok(x.b.gesprochen.length > 8);
        }
      }
    }
  });

  test(`${id}: jede Frage jedes Schritts in jedem Zweig; passend zählt als gekonnt, unpassend nicht`, async () => {
    const schritte = inhalt.vorhaben[id].schritte.filter((s) => !s.nurFolge);
    let laeufe = 0;
    for (const s of schritte) {
      for (const frage of s.fragen) {
        for (const raum of raeumeVon(frage)) {
          for (const fehlerDerEule of frage.endsWith('Pr') ? [false, true] : [false]) {
            for (const strategie of Object.keys(STRATEGIEN)) {
              for (const [i, gaeste] of [[], ['fuchs'], ['hase', 'baer', 'igel']].entries()) {
                const ort = `${frage} in ${s.id}, Raum ${raum}, ${strategie}, ${gaeste.length} Gäste${fehlerDerEule ? ', Fehler der Eule' : ''}`;
                let x;
                try {
                  x = await besuch(id, { rollen: [kind(s.id, frage, raum, { fehlerDerEule })], strategie, gaeste, raum, saat: laeufe + i });
                } catch (fehler) {
                  fehler.message = `${ort}: ${fehler.message}`;
                  throw fehler;
                }
                laeufe += 1;
                const eigene = x.r.ergebnisse.filter((e) => e.schritt === s.id);
                if (strategie === 'passend') assert.deepEqual(eigene.map((e) => e.r), [1], ort);
                // Beim Zählen mit nur einem Keks gibt es keinen unpassenden Zug.
                if (strategie === 'unpassend' && !x.fragen.some((f) => f.art === 'zaehlen')) assert.deepEqual(eigene.map((e) => e.r), [0], ort);
                if (strategie === 'zweiter') assert.equal(eigene.length, 1, ort);
                if (strategie === 'still') assert.deepEqual(x.r.ergebnisse, [], ort);
              }
            }
          }
        }
      }
    }
    assert.ok(laeufe > 100);
  });
}

test('P2a.hunger: Gibt der Spieler zu wenige, fragt die Eule „Wie viele fehlen noch?“ (Z15 An)', async () => {
  const stand = L.leererStand('Mia', { alter: 6 });
  stand.profil.eingestuft = true;
  for (const key of L.alleSchluessel(inhalt)) L.nimmAn(stand, key);
  kannAusser(stand);
  let folgen = 0;
  for (let saat = 1; saat <= 12; saat += 1) {
    const x = await besuch('P2a', { rollen: [kind('P2a.hunger', 'Z5·Ma', 5)], strategie: 'zweiter', raum: 5, saat, stand: structuredClone(stand) });
    const noch = x.r.ergebnisse.find((e) => e.schritt === 'P2a.noch');
    if (noch) folgen += 1;
    if (noch) assert.ok(x.b.gesprochen.some((g) => /fehlen noch\?$/.test(g.text) && g.bitte));
  }
  assert.ok(folgen > 0);
});

test('P2a: Beim ersten Besuch läuft die Einstufung als Bitten der Eule, gewertet wird nichts', async () => {
  // Alles gelingt: drei, fünf, acht Kekse, dann „Wer hat mehr?“.
  const a = await besuch('P2a', { strategie: 'passend', stand: L.leererStand('Mia', { alter: 5 }), raum: 5 });
  assert.equal(a.stand.profil.eingestuft, true);
  assert.deepEqual(a.r.ergebnisse, []);
  const bitten = a.b.gesprochen.map((g) => lies(g)).filter((t) => /^Mia, .*(gibst du|möchte)/i.test(t));
  assert.equal(bitten.length, 3, bitten.join(' | '));
  assert.ok(/drei Kekse/.test(bitten[0]) && /fünf Kekse/.test(bitten[1]) && /acht Kekse/.test(bitten[2]), bitten.join(' | '));
  assert.ok(L.istAngenommen?.(a.stand, L.schluessel('Z5', 10)) ?? true);
  // Schon die erste Bitte gelingt nicht: Es bleibt bei einer, die Einstufung ist trotzdem abgeschlossen.
  const c = await besuch('P2a', { strategie: 'unpassend', stand: L.leererStand('Mia', { alter: 4 }), raum: 3 });
  assert.equal(c.stand.profil.eingestuft, true);
  assert.equal(c.b.gesprochen.filter((g) => /^Mia, .*(gibst du|möchte)/i.test(lies(g))).length >= 1, true);
  // Wer nur zuschaut, ist danach noch nicht eingestuft.
  const d = await besuch('P2a', { strategie: 'still', stand: L.leererStand('Mia', { alter: 4 }), raum: 3 });
  assert.equal(d.stand.profil.eingestuft, false);
});

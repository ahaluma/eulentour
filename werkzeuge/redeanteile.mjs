// Wer wie viel spricht: Eule, Gast und Spieler, je Station. Simulierte Kinder spielen ganze Tage auf der
// Attrappe der Bühne (test/hilfen.mjs), und jeder gesprochene Satz wird gezählt, in Sätzen und in Wörtern.
//   node werkzeuge/redeanteile.mjs           Tabelle auf der Konsole
//   node werkzeuge/redeanteile.mjs --json    dieselben Zahlen als JSON
// Gezählt wird nur, was gesprochen wird. Das laute Zählen der Eule („eins, zwei, drei“) zählt mit, ein Wort je Ding.
import { inhalt } from '../inhalt/index.js';
import * as L from '../js/lernstand.js';
import { nachAlter } from '../js/einstufung.js';
import { spieleTagQuer } from '../js/quer/tageslauf.js';
import { woerter } from '../js/skript/saetze.js';
import { attrappeQuer } from '../test/hilfen.mjs';

const zufallMit = (saat) => { let a = saat >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// Ein Kind, das zum Ziel geht und sonst zufällig antwortet, wie in test/sprachgruppen.test.mjs.
function kind(ziel, saat) {
  const z = zufallMit(saat + 77);
  return (m, a) => {
    if (m === 'tippe' && String(a[0][0]).startsWith('schild:')) return a[0].includes(`schild:${ziel}`) ? `schild:${ziel}` : a[0][0];
    if (m === 'karten') return a[0][Math.floor(z() * a[0].length)];
    if (m === 'daumen') return z() < 0.5;
    if (m === 'tippe') return a[0][Math.floor(z() * a[0].length)];
    if (m === 'ziehe') return { ding: a[0].at(-1), ziel: a[1][Math.floor(z() * a[1].length)], ort: null };
    if (m === 'gesichter') return a[0][Math.floor(z() * a[0].length)];
    return true;
  };
}

export const ZIELE = ['picknick', 'teich', 'spielplatz', 'zuhause', 'bach'];
export const ALTER = [3, 4, 5, 6];
const SPIELER = 'ich';

// Spielt Tage und liefert jeden gesprochenen Satz: { station, figur, rolle, woerter, gastDa }.
// rolle: 'eule', 'spieler' oder 'gast' (jede andere Figur).
export async function sammle({ saaten = [1, 2, 3, 4], alter = ALTER, ziele = ZIELE } = {}) {
  const saetze = [];
  for (const a of alter) for (const [i, ziel] of ziele.entries()) for (const s of saaten) {
    const saat = 100 * s + 10 * i + a, stand = L.leererStand('Mia', { alter: a });
    nachAlter(inhalt, stand, a);
    const b = attrappeQuer(Array.from({ length: 4000 }, () => kind(ziel, saat)));
    const gastDa = () => Object.entries(b.wo).some(([w, o]) => w !== 'eule' && w !== SPIELER && o !== 'aus');
    const merke = (figur, text) => saetze.push({
      station: b.station ?? '?', figur, rolle: figur === 'eule' ? 'eule' : figur === SPIELER ? 'spieler' : 'gast', woerter: woerter(text), gastDa: gastDa(),
    });
    const { sag, gastSagt, zaehleLaut } = b;
    b.sag = async (satz, mehr) => { merke('eule', satz); return sag(satz, mehr); };
    b.gastSagt = async (wer, satz, bild, mehr) => { if (satz) merke(wer, satz); return gastSagt(wer, satz, bild, mehr); };
    b.zaehleLaut = async (orte, ...r) => { saetze.push({ station: b.station ?? '?', figur: 'eule', rolle: 'eule', woerter: orte.length, gastDa: gastDa() }); return zaehleLaut(orte, ...r); };
    let t = Date.parse('2026-12-02T08:00:00Z');
    await spieleTagQuer({ inhalt, stand, buehne: b, minuten: 10, jetzt: () => (t += 500), zufall: zufallMit(saat) });
  }
  return saetze;
}

// Summen je Station und zusammen, getrennt nach „mit Gast“ und „ohne Gast“.
export function zaehle(saetze) {
  const t = {};
  for (const s of saetze) {
    for (const station of [s.station, 'alle']) {
      const k = `${station}|${s.gastDa ? 'mit' : 'ohne'}`;
      const z = (t[k] ??= { eule: { s: 0, w: 0 }, gast: { s: 0, w: 0 }, spieler: { s: 0, w: 0 } });
      z[s.rolle].s += 1;
      z[s.rolle].w += s.woerter;
    }
  }
  return t;
}

const pz = (x, summe) => (summe ? `${Math.round((100 * x) / summe)} %` : '–');
export function tabelle(t) {
  const zeilen = ['| Station | Gast | Eule Sätze | Gast Sätze | Spieler Sätze | Eule Wörter | Gast Wörter | Spieler Wörter | Eule : Gast (Wörter) |', '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |'];
  for (const k of Object.keys(t).sort()) {
    const [station, mit] = k.split('|'), z = t[k];
    const w = z.eule.w + z.gast.w + z.spieler.w;
    const verhaeltnis = mit === 'mit' && z.gast.w ? (z.eule.w / z.gast.w).toFixed(2) : '–';
    zeilen.push(`| ${station} | ${mit} | ${z.eule.s} | ${z.gast.s} | ${z.spieler.s} | ${z.eule.w} (${pz(z.eule.w, w)}) | ${z.gast.w} (${pz(z.gast.w, w)}) | ${z.spieler.w} (${pz(z.spieler.w, w)}) | ${verhaeltnis} |`);
  }
  return zeilen.join('\n');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const t = zaehle(await sammle());
  console.log(process.argv.includes('--json') ? JSON.stringify(t, null, 1) : tabelle(t));
}

// Teil 4 und Teil 5 des Verlaufs: die erste Frage („Wie viele sind das?“) und das freie Verteilen. Der Spieler
// zieht Stücke einzeln vom Tablett auf die Teller. Es gibt keine falsche Verteilung.
import { istGemeistert } from '../../../lernstand.js';
import { anzahl, stuecke, legeStueck } from '../besuch.js';
import { dreiKarten, wertungZaehlen } from '../gespraech.js';
import { fassungen, teil } from './bau.js';
import { frage, sagt, zaehle, Z } from './fragen.js';

// So lange wartet das Spiel beim Verteilen auf den nächsten Zug, bevor die Eule hilft, und danach je Runde.
export const VERTEILEN_MS = 15000, HELFEN_MS = 4000;
const DANK = ['dank.A1', 'dank.B1', 'dank.C1'];

// Teil 4. Zählt der Spieler laut Lernstand noch nicht bis zehn, geht die Frage an die Gruppe, und die Eule
// zählt selbst vor. Nach einer unpassenden oder keiner Antwort fragt Teil 6 nur nach kleinen Mengen.
async function ersteFrage(k, lage) {
  const pk = lage.pk, n = pk.menge, dinge = stuecke(lage, 'tablett'), f = pk.fassung.frage;
  // Das Spiel weiß aus einem früheren Besuch, dass der Spieler noch nicht so weit zählt.
  const anGruppe = Boolean(pk.merk.klein) && !istGemeistert(k.stand, 'Z4@10');
  const fragt = !anGruppe && 'CD'.includes(f) ? pk.gast : 'eule';
  const zeige = async (wahl) => {
    if (!anGruppe) await sagt(k, 'eule', wahl == null ? 'frage.mal' : 'frage.mit');
    await zaehle(k, 'eule', dinge);
    await sagt(k, 'eule', 'frage.sind', { Z: Z(n) });
  };
  const r = await frage(k, {
    fragt, satz: anGruppe ? 'frage.gruppe' : `frage.${f}1`, an: anGruppe ? 'gruppe' : 'spieler', zaehlt: 'eule',
    antwort: { art: 'karten', karten: dreiKarten(n, k.zufall), richtig: n, zaehlen: dinge },
    wertung: wertungZaehlen(k, 'PK.menge', n),
    // Passt die Zahl, bestätigt die Eule oder der Gast.
    passt: () => (pk.gast && k.zufall() < 0.5 ? sagt(k, pk.gast, 'frage.passtG', { Z: Z(n) }) : sagt(k, 'eule', 'frage.passtE', { Z: Z(n) })),
    zeige,
  });
  pk.klein = pk.merk.klein = !r.richtig;
}

export const erste = teil('erste', [{ gespraech: ersteFrage }]);

// Teil 5. Der Spieler verteilt. Wer sein erstes Stück bekommt, bedankt sich. Auf einen vollen Teller passt
// nichts mehr: Das Stück rutscht zurück. Fertig ist er, wenn das Tablett leer ist oder mit Weiter, sobald
// jeder mindestens ein Stück hat. Tut er lange nichts, hilft die Eule und legt reihum je ein Stück hin.
async function verteile(k, lage) {
  const { b } = k, pk = lage.pk, bedankt = new Set();
  const lege = async (d, wer) => {
    await legeStueck(b, lage, d, wer);
    if (bedankt.has(wer)) return;
    bedankt.add(wer);
    // „Der sieht lecker aus“ passt nur zum Keks.
    const moeglich = DANK.filter((s) => pk.essen === 'keks' || s !== 'dank.C1');
    await sagt(k, wer, moeglich[Math.floor(k.zufall() * moeglich.length)]);
  };
  let hilft = false;
  for (let zuege = 0; zuege < 200; zuege += 1) {
    const da = stuecke(lage, 'tablett');
    if (!da.length) break;
    const jederHat = pk.da.every((w) => anzahl(lage, w) >= 1);
    const w = await b.ziehe(da, pk.da.map((x) => `teller:${x}`), { ms: hilft ? HELFEN_MS : VERTEILEN_MS, weiter: jederHat });
    if (w?.weiter) break;
    if (w?.daneben || w?.figur) continue;
    if (w == null) {
      // Die Eule hilft, bis das Kind weitermacht oder das Tablett fast leer ist.
      const frei = pk.da.filter((x) => anzahl(lage, x) < 10);
      if (hilft && (da.length < pk.da.length || !frei.length)) break;
      if (!hilft) await sagt(k, 'eule', 'helfe.A1');
      hilft = true;
      for (const wer of frei) if (anzahl(lage, 'tablett')) await lege(stuecke(lage, 'tablett').at(-1), wer);
      continue;
    }
    const wer = String(w.ziel).split(':')[1];
    if (anzahl(lage, wer) >= 10) {
      await b.rutscheZurueck(w.ding);
      await sagt(k, wer, 'voll.A1');
    } else await lege(w.ding, wer);
  }
  await b.raeumeAntworten();
}

export const verteilen = teil('verteilen', [
  ...fassungen('verteilen', {
    A: [{ wer: 'G' }, { wer: 'E' }, { wer: 'S' }],
    B: [{ wer: 'G' }, { wer: 'E' }, { wer: 'S' }],
    C: [{ wer: 'E' }, { wer: 'G', ohne: 'E' }, { wer: 'S' }],
  }),
  { gespraech: verteile },
]);

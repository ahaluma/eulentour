// Ein Beispielkind für den Lernbericht: drei Wochen Spiel mit einem einfachen Modell, als Speicherstand.
// Ausgabe: JSON für localStorage['eulentour-v3']. Aufruf: node werkzeuge/beispiel-bericht.mjs [Tage] > stand.json
import { inhalt } from '../inhalt/index.js';
import { leererStand, alleSchluessel, TAG } from '../js/lernstand.js';
import { nachAlter } from '../js/einstufung.js';
import { starteSchaetzung, rechneEin, rechneBegriff, bereichVon, schwierigkeit, erwartung, BEGRIFFE } from '../js/schaetzung.js';
import { leerNeubau } from '../js/speicher.js';
import { zufallsquelle } from './kindmodell.mjs';

const tage = Number(process.argv[2] ?? 21);
const zufall = zufallsquelle(7);
const ende = new Date(); ende.setHours(17, 0, 0, 0);
const beginn = ende.getTime() - (tage - 1) * TAG;
const stand = leererStand('Mia', { alter: 4, tier: 'katze', angelegt: new Date(beginn).toISOString().slice(0, 10) });
nachAlter(inhalt, stand, 4);
starteSchaetzung(stand, 4, beginn);
// Das wahre Können je Bereich in Jahren, es wächst über die Tage.
const kann = { zahl: 4.3, muster: 4.6, raum: 4.0, groessen: 4.4, begriffe: 4.1 };
const wachstum = { zahl: 0.03, muster: 0.02, raum: 0.035, groessen: 0.015, begriffe: 0.03 };
const keys = alleSchluessel(inhalt).filter((k) => inhalt.faehigkeit[k.split('@')[0]].kern);
for (let t = 0; t < tage; t++) {
  if (zufall() < 0.3 && t < tage - 1) continue; // nicht jeden Tag
  let jetzt = beginn + t * TAG - 2 * 3600e3 + zufall() * 3600e3;
  const n = 12 + Math.floor(zufall() * 18);
  for (let i = 0; i < n; i++) {
    const b = Object.keys(kann)[i % 4];
    const s = stand.schaetzung.bereiche[b].staerke;
    const passend = keys.filter((k) => bereichVon(inhalt, k) === b && Math.abs(schwierigkeit(inhalt, k) - s) < 0.8);
    const key = passend[Math.floor(zufall() * passend.length)] ?? keys[0];
    const p = erwartung(kann[b] + wachstum[b] * t, schwierigkeit(inhalt, key));
    const richtig = zufall() < p;
    const ms = 1500 + (1 - p) * 4000 + zufall() * 1500 - t * 40;
    if (zufall() < 0.4) {
      const w = BEGRIFFE[Math.floor(zufall() * BEGRIFFE.length)];
      rechneBegriff(stand, { text: `Wer hat ${w.wort}?`, p: 0.9, richtig: zufall() < erwartung(kann.begriffe + wachstum.begriffe * t, w.b), antwortart: 'karten', jetzt });
    }
    rechneEin(inhalt, stand, { key, richtig, art: richtig ? undefined : zufall() < 0.3 ? 'k' : 'h', ms, antwortart: 'karten', jetzt });
    jetzt += 20000 + zufall() * 40000;
  }
}
const daten = leerNeubau();
daten.profile = [{ stand }];
process.stdout.write(JSON.stringify(daten));

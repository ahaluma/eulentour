// Die Fragen beim Würfelspiel (docs/situationen.md, Ort 4; docs/fragen.md).
// Aufbau jeder Frage wie beim Picknick (js/orte/picknick.js).
// Gezählt werden Spielsteine. Die Bahn ist dieselbe gerade Zahlenbahn wie das
// Hüpfkästchen auf dem Spielplatz; Fragen, die dort schon gebaut sind, werden hier geliehen.
import { wuerfel, WUERFELBECHER } from '../bilder.js';
import { zahl, gross, menge } from '../sprache.js';
import { zw, muenze, fragen as picknick } from './picknick.js';
import { fragen as spielplatz, ziffer, AEHNLICH } from './spielplatz.js';

export const fragen = {};

function mische(z, liste) {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = zw(z, 0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Leiht eine Frage von einem anderen Ort: stellt die Möbel dieses Orts hin und
// tauscht Wörter in allem, was die Eule sagt.
export function leihe(quelle, moebel, tausche = (t) => t) {
  return (ctx) => {
    const q = quelle(ctx);
    const eule = (e) => ({ sag: (t) => e.sag(tausche(t)), ruf: (t) => e.ruf(tausche(t)) });
    const mit = (fn) => fn && ((s, e, ...rest) => fn(s, eule(e), ...rest));
    return {
      ...q,
      kurz: tausche(q.kurz),
      vor(s, e) {
        s.zeigeMoebel(moebel);
        return q.vor(s, eule(e));
      },
      tu: mit(q.tu), zeige: mit(q.zeige), nach: mit(q.nach),
    };
  };
}

const STEINE = ['platte', 'schrank', 'teller'];
const BRETT = ['platte', 'brett'];
const steinStattKeks = (t) => t.replace(/Kekse/g, 'Steine').replace(/Keks/g, 'Stein');
const ziehen = (t) => t.replace('Wir hüpfen zur Fahne.', 'Wir ziehen zur Fahne.');

// ---------- Zählen mit Spielsteinen (wie beim Picknick, nur mit anderen Dingen)

for (const name of ['Z3·Ma', 'Z3·Pr', 'Z4·Ma', 'Z4·Pr', 'Z9·Ma']) fragen[name] = leihe(picknick[name], STEINE, steinStattKeks);

// ---------- Die Zahlenbahn auf dem Spielbrett (wie das Hüpfkästchen)

for (const name of ['Z10·Ma', 'Z10·Pr', 'Z10·Er', 'Z10·Vo']) fragen[name] = leihe(spielplatz[name], BRETT, ziehen);

// ---------- Würfeln: Z2 und Z13, Mengen auf einen Blick

const GROSS = (bild) => [{ bild, x: 800 - 150, y: 330, g: 1.5, tippbar: false }];

async function wuerfle(s, e, n) {
  await e.sag('Die Eule würfelt. Schau genau!');
  s.stelle(GROSS(wuerfel(n)));
  await s.warte(1000);
  s.stelle(GROSS(WUERFELBECHER));
}

function aufEinenBlick(von, bis) {
  return ({ zufall: z }) => {
    const n = zw(z, von, bis);
    const zahlen = bis <= 3 ? [1, 2, 3] : [n === 4 ? 6 : n - 1, n, n === 6 ? 4 : n + 1].sort((a, b) => a - b);
    return {
      form: 'A3', richtig: zahlen.indexOf(n), kurz: 'Wie viele Punkte waren es?',
      // Die Karten zeigen die Punkte in einer Reihe, nicht als Würfelbild: Sonst vergliche das Kind nur zwei gleiche Bilder.
      karten: zahlen.map((punkte) => ({ punkte, reihe: true })),
      async vor(s, e) {
        await wuerfle(s, e, n);
        await e.sag('Wie viele Punkte waren es?');
      },
      async nach(s, e, ok) {
        s.stelle(GROSS(wuerfel(n)));
        await e.sag(ok ? `Ja, ${zahl(n)}.` : `Es waren ${zahl(n)}.`);
      },
    };
  };
}

fragen['Z2·Er'] = aufEinenBlick(1, 3);
fragen['Z13·Er'] = aufEinenBlick(4, 6);

fragen['Z13·Pr'] = ({ zufall: z }) => {
  const n = zw(z, 4, 6);
  const sagt = muenze(z) ? n : n === 4 ? 5 : n === 6 ? 5 : n + (muenze(z) ? 1 : -1);
  return {
    form: 'JN', richtig: sagt === n, kurz: `Die Eule sagt: Das waren ${zahl(sagt)} Punkte. Stimmt das?`,
    async vor(s, e) {
      await wuerfle(s, e, n);
      await e.sag(`Die Eule sagt: Das waren ${zahl(sagt)} Punkte. Stimmt das?`);
    },
    async nach(s, e) {
      s.stelle(GROSS(wuerfel(n)));
      await e.sag(`Es waren ${zahl(n)}. ${sagt === n ? 'Das stimmt.' : 'Das stimmt nicht.'}`);
    },
  };
};

// ---------- Z18 Weiterzählen: Die Felder vor der Figur sind verdeckt

fragen['Z18·An'] = ({ zufall: z }) => {
  const m = zw(z, 3, 6);
  const k = zw(z, 2, Math.min(4, 10 - m));
  const werte = [m + k - 1, m + k, m + k + 1].filter((x) => x <= 10);
  if (werte.length < 3) werte.unshift(m + k - 2);
  return {
    form: 'A3', karten: werte.map((punkte) => ({ punkte })), richtig: werte.indexOf(m + k),
    kurz: `Du stehst auf der ${gross(zahl(m))} und würfelst ${zahl(k)}. Wo kommst du hin?`,
    async vor(s, e) {
      s.zeigeMoebel(BRETT);
      s.zeigeBahn({ kind: m });
      s.deckeBahn(m);
      await e.sag(`Die Felder sind zugedeckt. Du stehst auf der ${gross(zahl(m))} und würfelst ${zahl(k)}. Wo kommst du hin?`);
    },
    async nach(s, e) {
      s.deckeBahn(null);
      await e.sag(zahl(m));
      await s.huepfe('kind', k);
      s.leuchteFeld(m + k, true);
      await e.sag(`Du kommst auf die ${gross(zahl(m + k))}.`);
    },
  };
};

// ---------- Z20 Ziffern: Schilder mit Zahlen

const SCHILD = (n) => `<rect x="14" y="24" width="172" height="192" rx="22" fill="#FFFDF8" stroke="#2F3440" stroke-opacity=".3" stroke-width="6"/>${ziffer(n)}`;

fragen['Z20·Ma'] = ({ zufall: z }) => {
  const n = zw(z, 1, 9);
  return {
    form: 'H', kurz: 'Leg so viele Steine hin, wie auf dem Schild steht.',
    soll: () => n,
    async vor(s, e) {
      s.zeigeMoebel(STEINE);
      s.lege('korb', Math.min(12, n + 3));
      s.zeigeKarten([{ bild: ziffer(n) }]);
      s.leuchtePlatz('eule', true);
      await e.sag('Schau auf das Schild. Leg so viele Steine hin, wie auf dem Schild steht.');
    },
    async tu(s) {
      await s.schiebe('korb', 'eule');
      return s.auf('eule').length === n;
    },
    async zeige(s, e) {
      await e.sag(`Auf dem Schild steht die ${gross(zahl(n))}.`);
      for (let i = 1; i <= n; i += 1) {
        await s.gib('korb', 'eule', 1);
        await e.sag(zahl(i));
      }
    },
    async nach(s, e, ok) {
      s.leuchtePlatz('eule', false);
      while (s.auf('eule').length > n) await s.gib('eule', 'korb', 1);
      while (s.auf('eule').length < n) await s.gib('korb', 'eule', 1);
      if (!ok) await s.zaehle('eule');
      await e.sag(`${ok ? 'Ja. ' : ''}Auf dem Schild steht die ${gross(zahl(n))}.`);
    },
  };
};

fragen['Z20·Er'] = ({ zufall: z }) => {
  const n = zw(z, 1, 10);
  const zahlen = mische(z, [n, ...AEHNLICH[n]]);
  return {
    form: 'A3', richtig: zahlen.indexOf(n), kurz: 'Auf welchem Schild steht, wie viele Steine das sind?',
    karten: zahlen.map((k) => ({ bild: ziffer(k) })),
    async vor(s, e) {
      s.zeigeMoebel(['platte', 'teller']);
      s.lege('eule', n);
      await e.sag('Auf welchem Schild steht, wie viele Steine das sind?');
    },
    async nach(s, e, ok) {
      if (!ok) await s.zaehle('eule');
      await e.sag(`${ok ? 'Ja. ' : ''}Es ${n === 1 ? 'ist' : 'sind'} ${menge(n, 'stein', 'wer')}. Das ist die ${gross(zahl(n))}.`);
    },
  };
};

fragen['Z20·Pr'] = ({ zufall: z }) => {
  const n = zw(z, 2, 9);
  const schild = muenze(z) ? n : n + (muenze(z) ? 1 : -1);
  return {
    form: 'JN', richtig: schild === n, kurz: 'Steht auf dem Schild, wie viele Steine das sind? Stimmt das?',
    async vor(s, e) {
      s.zeigeMoebel(['platte', 'teller']);
      s.lege('eule', n);
      s.stelle([{ bild: SCHILD(schild), x: 800 - 100, y: 330, g: 1, tippbar: false }]);
      await e.sag('Die Eule hat ein Schild zu den Steinen gestellt. Steht darauf, wie viele Steine das sind? Stimmt das?');
    },
    async nach(s, e) {
      await s.zaehle('eule');
      await e.sag(`Es sind ${zahl(n)}. Auf dem Schild steht die ${gross(zahl(schild))}. ${schild === n ? 'Das stimmt.' : 'Das stimmt nicht.'}`);
    },
  };
};

// ---------- Z21 Zählen bis 20: beide Zehnerfelder

fragen['Z21·Ma'] = ({ zufall: z }) => {
  const n = zw(z, 11, 20);
  return {
    form: 'H', kurz: 'Tipp jeden Stein einmal an.',
    async vor(s, e) {
      s.zeigeMoebel(['platte', 'teller']);
      s.lege('zwanzig', n);
      await e.sag('Das sind viele Steine. Tipp jeden Stein einmal an. Ich zähle mit.');
    },
    async tu(s, e) {
      let tipps = 0;
      const r = await s.tippeAn('zwanzig', () => {
        tipps += 1;
        e.ruf(zahl(Math.min(tipps, 20)));
      });
      return r.doppelt === 0;
    },
    async zeige(s) {
      for (const k of s.auf('zwanzig')) {
        s.markiere(k, true);
        await s.eule.sag(zahl(s.auf('zwanzig').filter((x) => x.markiert).length));
      }
    },
    async nach(s, e, ok) {
      for (const k of s.auf('zwanzig')) s.markiere(k, false);
      if (!ok) await s.zaehle('zwanzig');
      await e.sag(ok ? `Ja, ${zahl(n)} Steine.` : `Jeden nur einmal. Es sind ${zahl(n)}.`);
    },
  };
};

fragen['Z21·Pr'] = ({ zufall: z }) => {
  const n = zw(z, 11, 20);
  const fehler = muenze(z) ? null : muenze(z) ? 'aus' : 'doppelt';
  const stelle = zw(z, 2, n - 2);
  return {
    form: 'JN', richtig: fehler === null, kurz: 'Hat die Eule jeden einmal gezählt?',
    async vor(s, e) {
      s.zeigeMoebel(['platte', 'teller']);
      const liste = s.lege('zwanzig', n);
      await e.sag('Die Eule zählt.');
      let wort = 0;
      for (let i = 0; i < n; i += 1) {
        if (fehler === 'aus' && i === stelle) continue;
        const mal = fehler === 'doppelt' && i === stelle ? 2 : 1;
        for (let j = 0; j < mal; j += 1) {
          wort += 1;
          s.markiere(liste[i], true);
          s.leuchte(liste[i], true);
          await e.sag(zahl(Math.min(wort, 20)));
          s.leuchte(liste[i], false);
        }
      }
      await e.sag('Hat sie jeden einmal gezählt?');
    },
    async nach(s, e) {
      for (const k of s.auf('zwanzig')) s.markiere(k, false);
      await s.zaehle('zwanzig');
      await e.sag(fehler === null ? 'Jeden einmal. Das stimmt.' : fehler === 'aus' ? 'Die Eule hat einen ausgelassen.' : 'Die Eule hat einen zweimal gezählt.');
    },
  };
};

export const KANN = Object.keys(fragen);

// Baut eine Frage. ctx: { raum, zufall, kind (Bild der Figur), figurId }
export function erzeuge(name, ctx) {
  return fragen[name]({ zufall: Math.random, ...ctx });
}

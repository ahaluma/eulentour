// Die Fragen beim Perlenfädeln (docs/situationen.md, Ort 5; docs/fragen.md).
// Aufbau jeder Frage wie beim Picknick (js/orte/picknick.js).
// Neu hier: Ketten mit Mustern (M2 bis M7) und der Unterschied zweier Mengen (Z19).
// Zählfragen, die es an anderen Orten schon gibt, werden mit Perlen geliehen.
import { figur, ding, dingBild, saeckchen } from '../bilder.js';
import { zahl, gross } from '../sprache.js';
import { zw, muenze, anzahl, optionen, knapp, richte, fragen as picknick } from './picknick.js';
import { fragen as tisch, raeumeAuf } from './tisch.js';
import { fragen as wuerfelspiel, leihe } from './wuerfelspiel.js';

const fragen = {};

function mische(z, liste) {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = zw(z, 0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- Geliehene Fragen: dieselben Aufgaben mit Perlen

const MATTEN = ['platte', 'schrank', 'teller'];
const perlenStattKekse = (t) => t
  .replace(/jeden Keks/g, 'jede Perle').replace(/einen Keks/g, 'eine Perle').replace(/[Ee]in Keks/g, (m) => `${m[0]}ine Perle`)
  .replace(/Kekse/g, 'Perlen').replace(/Keks/g, 'Perle')
  .replace('Jeden nur einmal', 'Jede nur einmal').replace('auf zwei Tellern', 'auf zwei Matten')
  .replace('Die Eule hat Hunger. Gib ihr', 'Die Eule braucht Perlen für ihre Kette. Gib ihr')
  .replace('ihr teilt alle Perlen', 'ihr teilt die Perlen')
  .replace(/ha(s?)t eins\b/g, 'ha$1t eine');
const perlenStattSteine = (t) => t.replace('jeden Stein', 'jede Perle').replace(/Steine/g, 'Perlen').replace('Jeden nur einmal', 'Jede nur einmal');
const perlenStattBecher = (t) => t.replace('die Becher', 'die Perlen').replace('Dieser Becher', 'Diese Perle');

for (const name of ['Z1·Er', 'Z8·Er', 'Z5·Ma', 'Z4·Ma', 'Z12·Ma', 'Z14·Er', 'Z14·Pr', 'Z7·Er', 'Z7·Pr']) fragen[name] = leihe(picknick[name], MATTEN, perlenStattKekse);
fragen['Z21·Ma'] = leihe(wuerfelspiel['Z21·Ma'], ['platte', 'teller'], perlenStattSteine);

// ---------- M1 Sortieren

const PERLEN = ['perleBlau', 'perleOrange', 'perleWeiss'];
const FARBE = { perleBlau: 'blau', perleOrange: 'orange', perleWeiss: 'weiß', blattGruen: 'grün', blattRot: 'rot', hand: 'klatsch', fuss: 'stampf' };

fragen['M1·Ma'] = (ctx) => {
  const q = raeumeAuf('perlen', 'Räum die Perlen auf.')(ctx);
  return { ...q, vor: (s, e) => { s.zeigeMoebel(MATTEN); return q.vor(s, e); } };
};

fragen['M1·Pr'] = (ctx) => {
  const q = leihe(tisch['M1·Pr'], ['platte', 'teller'], perlenStattBecher)(ctx);
  return { ...q, vor: (s, e) => { s.artTausch = { becher: 'perleBlau', becherOrange: 'perleOrange' }; return q.vor(s, e); } };
};

fragen['M1·Er'] = ({ zufall: z }) => {
  const [viele, eine] = mische(z, PERLEN);
  const richtig = zw(z, 0, 2);
  return {
    form: 'A3', richtig, kurz: 'Welche Perle gehört nicht dazu?',
    karten: [0, 1, 2].map((i) => ({ bild: dingBild(i === richtig ? eine : viele) })),
    async vor(s, e) {
      await e.sag('Schau dir die drei Perlen an. Welche gehört nicht dazu?');
    },
    async nach(s, e) {
      await e.sag(`Diese Perle ist ${FARBE[eine]}. Die anderen sind ${FARBE[viele]}.`);
    },
  };
};

// ---------- Z1 Vorhersagen: zwei Säckchen

fragen['Z1·Vo'] = ({ zufall: z }) => {
  const [wenig, viel] = [[2, 6], [3, 8], [2, 7], [3, 9]][zw(z, 0, 3)];
  const richtig = zw(z, 0, 1); // Seite des prallen Säckchens
  const platz = ['eule', 'kind'];
  return {
    form: 'A2', dinge: true, richtig, kurz: 'Wo werden mehr Perlen sein?',
    async vor(s, e) {
      s.zeigeMoebel(['platte', 'teller']);
      s.zeigeDinge([0, 1].map((i) => saeckchen(i === richtig)));
      await e.sag('Die Eule schüttet gleich beide Säckchen aus. Wo werden mehr Perlen sein?');
    },
    async nach(s, e, ok) {
      s.lege(platz[richtig], viel);
      s.lege(platz[1 - richtig], wenig);
      s.leuchtePlatz(platz[richtig], true);
      await e.sag(`${ok ? 'Ja. ' : ''}Im dicken Säckchen waren mehr Perlen.`);
    },
  };
};

// ---------- Ketten: Bilder und Bausteine

const R = 44;
const DX = 110;
const OBEN = 300; // Kette der Eule
const UNTEN = 440; // Kette des Kindes
const xVon = (n, i) => 800 - ((n - 1) * DX) / 2 + i * DX;
const perle = (art, x, y, tippbar = false) => ({ bild: `<g transform="translate(50 50)">${ding(art, R)}</g>`, x: x - 50, y: y - 50, g: 1, b: 100, h: 100, tippbar });
const LEER = `<circle cx="50" cy="50" r="${R}" fill="#FFD23F" opacity=".3"/><circle cx="50" cy="50" r="${R}" fill="none" stroke="#FFD23F" stroke-width="6" stroke-dasharray="12 9"/>`;
const leer = (x, y) => ({ bild: LEER, x: x - 50, y: y - 50, g: 1, b: 100, h: 100, tippbar: false });
const schnur = (n, y) => ({ bild: `<path d="M3 10 H${(n - 1) * DX + 117}" stroke="#8A6248" stroke-width="6" stroke-linecap="round"/>`, x: xVon(n, 0) - 60, y: y - 10, g: 1, b: (n - 1) * DX + 120, h: 20, tippbar: false });
// Eine Kette als Liste von Bildern: zuerst die Schnur, dann je Platz eine Perle oder ein leerer Platz (null).
const kette = (arten, y, tippbar = false) => [schnur(arten.length, y), ...arten.map((a, i) => (a ? perle(a, xVon(arten.length, i), y, tippbar) : leer(xVon(arten.length, i), y)))];
// Der Vorrat: von jeder Sorte eine große Perle zum Antippen, unten auf dem Tisch.
const vorrat = (sorten) => sorten.map((a, i) => ({ bild: `<g transform="translate(60 60)">${ding(a, 54)}</g>`, x: 800 + (i - (sorten.length - 1) / 2) * 210 - 60, y: 640, g: 1, b: 120, h: 120 }));
const folge = (kern, n) => Array.from({ length: n }, (_, i) => kern[i % kern.length]);
// Anzahl von Perlen im Satz: eine, zwei, drei.
const eine = (n) => (n === 1 ? 'eine' : zahl(n));
const sage = (arten) => arten.map((a) => FARBE[a]).join(', ');

// Das Kind füllt die leeren Plätze der Reihe nach: Ein Tipp auf eine Sorte im Vorrat legt eine Perle.
// ziel: die richtigen Sorten der Reihe nach, oder eine Funktion, die zur Lage die nächste richtige Sorte nennt.
// Damit weiß die Eule, was sie bei Stille zeigen kann. Ohne ziel wiederholt sie nur die Frage.
async function fuelle(s, szene, plaetze, sorten, ziel = null) {
  const gelegt = [];
  while (gelegt.length < plaetze) {
    const bilder = szene(gelegt);
    s.stelle([...bilder, ...vorrat(sorten)]);
    const richtig = typeof ziel === 'function' ? ziel(gelegt) : ziel?.[gelegt.length];
    if (richtig) s.tipp = bilder.length + sorten.indexOf(richtig);
    gelegt.push(sorten[(await s.waehleDing({ leuchten: false })) - bilder.length]);
  }
  s.stelle(szene(gelegt));
  await s.warte(400);
  return gelegt;
}

const gleich = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
// Dieselbe Bauart, auch mit anderen Dingen: gleiche Stellen sind gleich, verschiedene verschieden.
const gleichGebaut = (a, b) => a.length === b.length && a.every((x, i) => a.every((y, j) => (x === y) === (b[i] === b[j])));

// ---------- M2 Muster nachlegen

fragen['M2·Ma'] = ({ zufall: z }) => {
  const sorten = mische(z, PERLEN).slice(0, 2);
  const vorbild = mische(z, [sorten[0], sorten[0], sorten[1], sorten[1], sorten[zw(z, 0, 1)]]).slice(0, 4);
  if (vorbild.every((a) => a === vorbild[0])) vorbild[3] = sorten.find((a) => a !== vorbild[0]);
  const szene = (gelegt) => [...kette(vorbild, OBEN), ...kette([...gelegt, ...Array(4 - gelegt.length).fill(null)], UNTEN)];
  return {
    form: 'H', kurz: 'Mach deine Kette genauso wie die Eule.',
    async vor(s, e) {
      s.stelle([...szene([]), ...vorrat(sorten)]);
      await e.sag('Oben ist die Kette der Eule. Mach deine Kette genauso wie die Eule.');
    },
    async tu(s) {
      return gleich(await fuelle(s, szene, 4, sorten, vorbild), vorbild);
    },
    async zeige(s, e) {
      for (let i = 1; i <= 4; i += 1) {
        s.stelle(szene(vorbild.slice(0, i)));
        await e.sag(FARBE[vorbild[i - 1]]);
      }
    },
    async nach(s, e, ok) {
      s.stelle(szene(vorbild));
      await e.sag(ok ? 'Ja, genauso.' : `Schau: ${sage(vorbild)}. So ist es genauso.`);
    },
  };
};

fragen['M2·Pr'] = ({ zufall: z }) => {
  const sorten = mische(z, PERLEN).slice(0, 2);
  const vorbild = [sorten[0], sorten[1], sorten[zw(z, 0, 1)], sorten[zw(z, 0, 1)]];
  const stimmt = muenze(z);
  const stelle = zw(z, 0, 3);
  const nachbau = vorbild.map((a, i) => (!stimmt && i === stelle ? sorten.find((x) => x !== a) : a));
  return {
    form: 'JN', richtig: stimmt, kurz: 'Die Eule hat die Kette nachgemacht. Ist sie genauso?',
    async vor(s, e) {
      s.stelle([...kette(vorbild, OBEN), ...kette(nachbau, UNTEN)]);
      await e.sag('Die Eule hat die obere Kette nachgemacht. Ist die untere genauso?');
    },
    async nach(s, e) {
      if (!stimmt) {
        s.leuchteDing(1 + stelle, true);
        s.leuchteDing(6 + stelle, true);
      }
      await e.sag(stimmt ? 'Beide Ketten sind gleich. Das stimmt.' : 'Hier sind die Ketten verschieden. Das stimmt nicht.');
    },
  };
};

// ---------- M3 AB-Muster und M5 längere Muster fortsetzen

function kern(z, id) {
  const [a, b, c] = mische(z, PERLEN);
  if (id === 'M3') return { kern: [a, b], sorten: [a, b], dritte: c };
  const k = [[a, a, b], [a, b, b], [a, b, c]][zw(z, 0, 2)];
  return { kern: k, sorten: k.includes(c) ? [a, b, c] : [a, b], dritte: c };
}

for (const id of ['M3', 'M5']) {
  const einstieg = 'Die Eule fädelt ein Muster.';

  fragen[`${id}·Ma`] = ({ zufall: z }) => {
    const m = kern(z, id);
    const p = m.kern.length;
    const da = folge(m.kern, 2 * p);
    const ziel = folge(m.kern, 3 * p).slice(2 * p);
    const szene = (gelegt) => kette([...da, ...gelegt, ...Array(p - gelegt.length).fill(null)], OBEN);
    return {
      form: 'H', kurz: 'Mach die Kette weiter.',
      async vor(s, e) {
        s.stelle([...szene([]), ...vorrat(m.sorten)]);
        await e.sag(`${einstieg} Mach die Kette weiter.`);
      },
      async tu(s) {
        return gleich(await fuelle(s, szene, p, m.sorten, ziel), ziel);
      },
      async zeige(s, e) {
        await e.sag(`Immer ${sage(m.kern)}.`);
        for (let i = 1; i <= p; i += 1) {
          s.stelle(szene(ziel.slice(0, i)));
          await e.sag(FARBE[ziel[i - 1]]);
        }
      },
      async nach(s, e, ok) {
        s.stelle(szene(ziel));
        await e.sag(ok ? `Ja, immer ${sage(m.kern)}.` : `Schau: immer ${sage(m.kern)}. So geht die Kette weiter.`);
      },
    };
  };

  // Was kommt als Nächstes (Er) oder drei Plätze weiter (Vo)?
  const wasKommt = (weit) => ({ zufall: z }) => {
    const m = kern(z, id);
    const p = m.kern.length;
    const da = folge(m.kern, 2 * p);
    const stelle = 2 * p + (weit ? 2 : 0);
    const loesung = m.kern[stelle % p];
    const karten = mische(z, PERLEN);
    const frage = weit ? 'Die Eule macht die Kette ganz lang. Was kommt an die leuchtende Stelle?' : 'Was kommt als Nächstes?';
    return {
      form: 'A3', richtig: karten.indexOf(loesung), kurz: frage,
      karten: karten.map((a) => ({ bild: dingBild(a) })),
      async vor(s, e) {
        s.stelle(kette([...da, ...Array(weit ? 3 : 1).fill(null)], UNTEN));
        s.leuchteDing(stelle + 1, true);
        await e.sag(`${einstieg} ${frage}`);
      },
      async nach(s, e, ok) {
        s.stelle(kette(folge(m.kern, stelle + 1), UNTEN));
        s.leuchteDing(stelle + 1, true);
        await e.sag(`${ok ? 'Ja. ' : ''}Immer ${sage(m.kern)}. Hier kommt ${FARBE[loesung]}.`);
      },
    };
  };
  fragen[`${id}·Er`] = wasKommt(false);
  fragen[`${id}·Vo`] = wasKommt(true);

  fragen[`${id}·Pr`] = ({ zufall: z }) => {
    const m = kern(z, id);
    const p = m.kern.length;
    const da = folge(m.kern, 2 * p);
    const loesung = m.kern[0];
    const sagt = muenze(z) ? loesung : mische(z, PERLEN.filter((a) => a !== loesung))[0];
    return {
      form: 'JN', richtig: sagt === loesung, kurz: 'Die Eule sagt: Jetzt kommt diese Perle. Stimmt das?',
      async vor(s, e) {
        s.stelle(kette([...da, sagt], UNTEN));
        s.leuchteDing(2 * p + 1, true);
        await e.sag(`${einstieg} Die Eule sagt: Jetzt kommt diese Perle. Stimmt das?`);
      },
      async nach(s, e) {
        s.stelle(kette([...da, loesung], UNTEN));
        s.leuchteDing(2 * p + 1, true);
        await e.sag(`Immer ${sage(m.kern)}. Jetzt kommt ${FARBE[loesung]}. ${sagt === loesung ? 'Das stimmt.' : 'Das stimmt nicht.'}`);
      },
    };
  };
}

// ---------- M4 Lücke und Fehler finden

function mitFehler(z, sorten) {
  const k = muenze(z) ? [sorten[0], sorten[1]] : [sorten[0], sorten[1], sorten[1]];
  const richtig = folge(k, k.length === 2 ? 6 : 7);
  const stelle = zw(z, 2, richtig.length - 2);
  const falsch = richtig.map((a, i) => (i === stelle ? sorten.find((x) => x !== a) : a));
  return { k, richtig, stelle, falsch };
}

fragen['M4·Ma'] = ({ zufall: z }) => {
  const sorten = mische(z, PERLEN);
  const m = mitFehler(z, sorten);
  const mitLuecke = m.richtig.map((a, i) => (i === m.stelle ? null : a));
  return {
    form: 'H', kurz: 'Hier fehlt eine Perle. Leg sie hinein.',
    async vor(s, e) {
      s.stelle([...kette(mitLuecke, OBEN), ...vorrat(sorten)]);
      await e.sag('Die Eule hat eine Perle vergessen. Hier fehlt eine Perle. Leg sie hinein.');
    },
    async tu(s) {
      const [wahl] = await fuelle(s, (gelegt) => kette(m.richtig.map((a, i) => (i === m.stelle ? gelegt[0] ?? null : a)), OBEN), 1, sorten);
      return wahl === m.richtig[m.stelle];
    },
    async zeige(s, e) {
      s.stelle(kette(m.richtig, OBEN));
      s.leuchteDing(m.stelle + 1, true);
      await e.sag(`Immer ${sage(m.k)}. Hier fehlt ${FARBE[m.richtig[m.stelle]]}.`);
    },
    async nach(s, e, ok) {
      s.stelle(kette(m.richtig, OBEN));
      s.leuchteDing(m.stelle + 1, true);
      await e.sag(`${ok ? 'Ja. ' : 'Schau: '}Immer ${sage(m.k)}. Hier fehlt ${FARBE[m.richtig[m.stelle]]}.`);
    },
  };
};

// Das Kind tippt die Stelle an, die nicht ins Muster passt. Mit Klang: Die Eule klatscht und stampft das Muster vor.
function findeFehler(sortenVon, auftrag, klang) {
  return ({ zufall: z }) => {
    const m = mitFehler(z, sortenVon(z));
    const spiele = async (s, e, arten) => {
      for (let i = 0; i < arten.length; i += 1) {
        s.leuchteDing(i + 1, true);
        await e.sag(FARBE[arten[i]]);
        s.leuchteDing(i + 1, false);
      }
    };
    return {
      form: 'H', kurz: auftrag,
      async vor(s, e) {
        s.stelle(kette(m.falsch, UNTEN, true));
        if (klang) {
          await e.sag('Die Eule klatscht und stampft ein Muster. Hör gut zu.');
          await spiele(s, e, m.falsch);
        }
        await e.sag(auftrag);
      },
      async tu(s) {
        const wahl = (await s.waehleDing({ leuchten: false })) - 1;
        s.leuchteDing(wahl + 1, true);
        await s.warte(400);
        return wahl === m.stelle;
      },
      async zeige(s, e) {
        s.leuchteDing(m.stelle + 1, true);
        await e.sag(`Immer ${sage(m.k)}. Hier passt es nicht.`);
      },
      async nach(s, e, ok) {
        s.stelle(kette(m.falsch, UNTEN));
        s.leuchteDing(m.stelle + 1, true);
        await e.sag(`${ok ? 'Ja. ' : 'Schau: '}Immer ${sage(m.k)}. Hier passt es nicht.`);
        s.stelle(kette(m.richtig, UNTEN));
        if (klang) await spiele(s, e, m.richtig);
        else await e.sag(`Richtig ist ${FARBE[m.richtig[m.stelle]]}.`);
      },
    };
  };
}

fragen['M4·Er'] = findeFehler((z) => mische(z, PERLEN), 'Wo hat die Eule sich vertan? Tipp die Perle an.', false);
fragen['M4·An'] = findeFehler((z) => mische(z, ['hand', 'fuss']), 'Wo war der Fehler? Tipp das Bild an.', true);

fragen['M4·Pr'] = ({ zufall: z }) => {
  const m = mitFehler(z, mische(z, PERLEN));
  const stimmt = muenze(z);
  return {
    form: 'JN', richtig: stimmt, kurz: 'Die Eule sagt: Meine Kette ist richtig. Stimmt das?',
    async vor(s, e) {
      s.stelle(kette(stimmt ? m.richtig : m.falsch, UNTEN));
      await e.sag('Die Eule sagt: Meine Kette ist richtig. Stimmt das?');
    },
    async nach(s, e) {
      if (!stimmt) s.leuchteDing(m.stelle + 1, true);
      await e.sag(`Immer ${sage(m.k)}. ${stimmt ? 'Die Kette ist richtig. Das stimmt.' : 'Hier passt es nicht. Das stimmt nicht.'}`);
    },
  };
};

// ---------- M6 Muster übertragen: dasselbe Muster mit Blättern

const BLAETTER = ['blattGruen', 'blattRot'];
const KERNE = [[0, 1], [0, 0, 1], [0, 1, 1]];
const mit = (k, sorten) => k.map((i) => sorten[i]);

fragen['M6·Ma'] = ({ zufall: z }) => {
  const perlen = mische(z, PERLEN);
  const k = KERNE[zw(z, 0, 2)];
  const n = k.length === 2 ? 4 : 6;
  const vorbild = folge(mit(k, perlen), n);
  const loesung = folge(mit(k, BLAETTER), n);
  // Das nächste passende Blatt: dasselbe wie an der Stelle, an der oben dieselbe Perle hängt, sonst ein noch freies.
  const passend = (gelegt) => {
    const frueher = vorbild.indexOf(vorbild[gelegt.length]);
    return frueher < gelegt.length ? gelegt[frueher] : BLAETTER.find((b) => !gelegt.includes(b)) ?? BLAETTER[0];
  };
  const szene = (gelegt) => [...kette(vorbild, OBEN), ...kette([...gelegt, ...Array(n - gelegt.length).fill(null)], UNTEN)];
  return {
    form: 'H', kurz: 'Mach das gleiche Muster mit den Blättern.',
    async vor(s, e) {
      s.stelle([...szene([]), ...vorrat(BLAETTER)]);
      await e.sag('Die Eule hat ein Muster aus Perlen. Mach das gleiche Muster mit den Blättern.');
    },
    async tu(s) {
      return gleichGebaut(await fuelle(s, szene, n, BLAETTER, passend), vorbild);
    },
    async zeige(s, e) {
      for (let i = 1; i <= n; i += 1) {
        s.stelle(szene(loesung.slice(0, i)));
        await e.sag(FARBE[loesung[i - 1]]);
      }
    },
    async nach(s, e, ok) {
      if (!ok) s.stelle(szene(loesung));
      await e.sag(ok ? 'Ja, das ist das gleiche Muster.' : `Schau: ${sage(vorbild.slice(0, k.length))}. Und unten: ${sage(loesung.slice(0, k.length))}. Das ist das gleiche Muster.`);
    },
  };
};

fragen['M6·Pr'] = ({ zufall: z }) => {
  const perlen = mische(z, PERLEN);
  const [k, anders] = mische(z, KERNE);
  const stimmt = muenze(z);
  const oben = folge(mit(k, perlen), 6);
  const unten = folge(mit(stimmt ? k : anders, BLAETTER), 6);
  return {
    form: 'JN', richtig: stimmt, kurz: 'Die Eule sagt: Das ist das gleiche Muster. Stimmt das?',
    async vor(s, e) {
      s.stelle([...kette(oben, OBEN), ...kette(unten, UNTEN)]);
      await e.sag('Oben sind Perlen, unten Blätter. Die Eule sagt: Das ist das gleiche Muster. Stimmt das?');
    },
    async nach(s, e) {
      await e.sag(`Oben: immer ${sage(mit(k, perlen))}. Unten: immer ${sage(mit(stimmt ? k : anders, BLAETTER))}. ${stimmt ? 'Das ist das gleiche Muster. Das stimmt.' : 'Das ist ein anderes Muster. Das stimmt nicht.'}`);
    },
  };
};

// Drei Ketten untereinander zum Antippen: jede Kette ist ein Bild.
const ZEILEN = [470, 600, 730];
const RZ = 34;
const DXZ = 88;
const zeile = (arten, y) => ({ bild: `<path d="M10 50 H${arten.length * DXZ + 10}" stroke="#8A6248" stroke-width="6" stroke-linecap="round"/>${arten.map((a, i) => `<g transform="translate(${54 + i * DXZ} 50)">${ding(a, RZ)}</g>`).join('')}`, x: 800 - (arten.length * DXZ + 20) / 2, y: y - 50, g: 1, b: arten.length * DXZ + 20, h: 100 });
const dreiZeilen = (oben, ketten) => [...ketten.map((arten, i) => zeile(arten, ZEILEN[i])), ...kette(oben, 270)];

fragen['M6·An'] = ({ zufall: z }) => {
  const perlen = mische(z, PERLEN);
  const kerne = mische(z, KERNE);
  const richtig = zw(z, 0, 2);
  const reihenfolge = [0, 1, 2].map((i) => kerne[(i - richtig + 3) % 3]); // an der Stelle richtig steht kerne[0]
  const bilder = dreiZeilen(folge(mit(kerne[0], perlen), 6), reihenfolge.map((k) => folge(mit(k, mische(z, BLAETTER)), 6)));
  return {
    form: 'A3', richtig, kurz: 'Welche Kette aus Blättern hat das gleiche Muster?',
    waehle: (s) => s.waehleDing(),
    async vor(s, e) {
      s.zeigeMoebel([]);
      s.stelle(bilder);
      await e.sag('Oben ist die Kette der Eule. Welche Kette aus Blättern hat das gleiche Muster?');
    },
    async nach(s, e, ok) {
      s.zeigeMoebel([]);
      s.leuchteDing(richtig, true);
      await e.sag(`${ok ? 'Ja, diese' : 'Diese'} Kette hat das gleiche Muster.`);
    },
  };
};

// ---------- M7 Musterkern erkennen

function langeKette(z) {
  const perlen = mische(z, PERLEN);
  const k = mit(KERNE[zw(z, 0, 2)], perlen);
  return { k, p: k.length, lang: folge(k, k.length === 2 ? 8 : 9), perlen };
}

fragen['M7·Ma'] = ({ zufall: z }) => {
  const m = langeKette(z);
  const anfang = Array.from({ length: m.p }, (_, i) => i + 1); // die ersten Perlen der Kette
  return {
    form: 'H', kurz: 'Tipp das Stück an, das immer wieder kommt. Dann tipp auf den Daumen.',
    async vor(s, e) {
      s.stelle(kette(m.lang, UNTEN, true));
      await e.sag('Die Eule hat eine lange Kette. Tipp das Stück an, das immer wieder kommt. Dann tipp auf den Daumen.');
    },
    async tu(s) {
      s.tipp = anfang;
      const wahl = await s.waehleMehrere();
      return wahl.length === m.p && wahl.at(-1) - wahl[0] === m.p - 1;
    },
    async zeige(s, e) {
      for (let i = 0; i < m.p; i += 1) s.leuchteDing(i + 1, true);
      await e.sag(`Immer wieder ${sage(m.k)}.`);
    },
    async nach(s, e, ok) {
      s.stelle(kette(m.lang, UNTEN));
      for (let i = 0; i < m.p; i += 1) s.leuchteDing(i + 1, true);
      await e.sag(`${ok ? 'Ja. ' : 'Schau: '}Dieses Stück kommt immer wieder: ${sage(m.k)}.`);
    },
  };
};

fragen['M7·Er'] = ({ zufall: z }) => {
  const m = langeKette(z);
  const stuecke = mische(z, [m.k, m.p === 2 ? [m.k[0], m.k[0]] : m.k.slice(0, m.p - 1), [...m.k, m.k[0]]]);
  const richtig = stuecke.indexOf(m.k);
  return {
    form: 'A3', richtig, kurz: 'Welches Stück kommt immer wieder?',
    waehle: (s) => s.waehleDing(),
    async vor(s, e) {
      s.zeigeMoebel([]);
      s.stelle(dreiZeilen(m.lang, stuecke));
      await e.sag('Oben ist die lange Kette der Eule. Welches Stück kommt immer wieder?');
    },
    async nach(s, e, ok) {
      s.zeigeMoebel([]);
      s.leuchteDing(richtig, true);
      await e.sag(`${ok ? 'Ja. ' : ''}Immer wieder ${sage(m.k)}.`);
    },
  };
};

fragen['M7·Pr'] = ({ zufall: z }) => {
  const m = langeKette(z);
  const stimmt = muenze(z);
  const laenge = stimmt ? m.p : m.p + (muenze(z) ? 1 : -1);
  return {
    form: 'JN', richtig: stimmt, kurz: 'Die Eule sagt: Das leuchtende Stück kommt immer wieder. Stimmt das?',
    async vor(s, e) {
      s.stelle(kette(m.lang, UNTEN));
      for (let i = 0; i < laenge; i += 1) s.leuchteDing(i + 1, true);
      await e.sag('Die Eule sagt: Das leuchtende Stück kommt immer wieder. Stimmt das?');
    },
    async nach(s, e) {
      s.stelle(kette(m.lang, UNTEN));
      for (let i = 0; i < m.p; i += 1) s.leuchteDing(i + 1, true);
      await e.sag(`Immer wieder ${sage(m.k)}. ${stimmt ? 'Das stimmt.' : 'Das stimmt nicht.'}`);
    },
  };
};

fragen['M7·An'] = ({ zufall: z }) => {
  const perlen = mische(z, PERLEN);
  const kerne = mische(z, KERNE);
  const richtig = zw(z, 0, 2);
  const reihenfolge = [0, 1, 2].map((i) => kerne[(i - richtig + 3) % 3]);
  const k = mit(kerne[0], perlen);
  return {
    form: 'A3', richtig, kurz: 'Die Eule baut ein Muster aus dem Stück oben. Welche Kette ist es?',
    waehle: (s) => s.waehleDing(),
    async vor(s, e) {
      s.zeigeMoebel([]);
      s.stelle(dreiZeilen(k, reihenfolge.map((x) => folge(mit(x, perlen), 6))));
      await e.sag('Die Eule baut ein Muster aus dem Stück oben. Welche Kette ist es?');
    },
    async nach(s, e, ok) {
      s.zeigeMoebel([]);
      s.leuchteDing(richtig, true);
      await e.sag(`${ok ? 'Ja. ' : ''}Hier kommt immer wieder ${sage(k)}.`);
    },
  };
};

// ---------- Z8 Vorhersagen: Die Eule zählt zwei verdeckte Mengen vor

fragen['Z8·Vo'] = ({ zufall: z, raum, kind }) => {
  const m = knapp(z, raum);
  const eule = figur('eule');
  const beide = `<g transform="translate(-14 60) scale(.56)">${eule}</g><g transform="translate(102 60) scale(.56)">${kind}</g>`;
  return {
    form: 'A3', kurz: 'Wer hat mehr Perlen, du oder die Eule? Oder gleich viele?',
    karten: [{ bild: eule }, { bild: beide }, { bild: kind }],
    richtig: m.eule > m.kind ? 0 : m.eule === m.kind ? 1 : 2,
    async vor(s, e) {
      s.zeigeMoebel(['platte', 'teller']);
      for (const p of ['eule', 'kind']) {
        s.lege(p, m[p]);
        s.decke(p);
      }
      await e.sag('Unter jedem Tuch sind Perlen. Die Eule zählt sie dir vor.');
      for (const p of ['eule', 'kind']) {
        await e.sag(p === 'eule' ? 'Die Perlen der Eule:' : 'Deine Perlen:');
        for (let i = 1; i <= m[p]; i += 1) await e.sag(zahl(i));
      }
      await e.sag('Wer hat mehr Perlen, du oder die Eule? Oder gleich viele?');
    },
    async nach(s, e) {
      s.decke('eule', false);
      s.decke('kind', false);
      const ende = m.eule === m.kind ? 'Das sind gleich viele.' : m.eule > m.kind ? 'Die Eule hat mehr.' : 'Du hast mehr.';
      await e.sag(`Die Eule hat ${eine(m.eule)}. Du hast ${eine(m.kind)}. ${ende}`);
    },
  };
};

// ---------- Z19 Unterschied: Wie viele mehr?

function unterschied(z, raum) {
  const kind = anzahl(z, raum, { min: 2 });
  const d = zw(z, 1, Math.min(3, kind - 1));
  return { kind, eule: kind - d, d };
}
const mehr = (d) => `${eine(d)} mehr`;

// Zeigt den Überstand: Die Perlen des Kindes, zu denen die Eule keine hat, leuchten.
async function zeigeUnterschied(s, e, u, zaehlen) {
  const ueber = s.auf('kind').slice(u.eule);
  for (let i = 0; i < ueber.length; i += 1) {
    s.leuchte(ueber[i], true);
    if (zaehlen) await e.sag(zahl(i + 1));
  }
  await e.sag(`Du hast ${eine(u.kind)}, die Eule ${eine(u.eule)}. Du hast ${mehr(u.d)}.`);
}

fragen['Z19·Er'] = ({ zufall: z, raum }) => {
  const u = unterschied(z, raum);
  return {
    form: 'A3', ...optionen(u.d, [u.eule, u.kind]), kurz: 'Wie viele Perlen hast du mehr als die Eule?',
    async vor(s, e) {
      s.zeigeMoebel(['platte', 'teller']);
      s.lege('eule', u.eule);
      s.lege('kind', u.kind);
      await e.sag('Links sind die Perlen der Eule, rechts deine. Wie viele Perlen hast du mehr als die Eule?');
    },
    nach: (s, e, ok) => zeigeUnterschied(s, e, u, !ok),
  };
};

fragen['Z19·Pr'] = ({ zufall: z, raum }) => {
  const u = unterschied(z, raum);
  const sagt = muenze(z) ? u.d : u.d + (muenze(z) || u.d === 1 ? 1 : -1);
  return {
    form: 'JN', richtig: sagt === u.d, kurz: `Die Eule sagt: Du hast ${mehr(sagt)}. Stimmt das?`,
    async vor(s, e) {
      s.zeigeMoebel(['platte', 'teller']);
      s.lege('eule', u.eule);
      s.lege('kind', u.kind);
      await e.sag(`Links sind die Perlen der Eule, rechts deine. Die Eule sagt: Du hast ${mehr(sagt)}. Stimmt das?`);
    },
    async nach(s, e) {
      await zeigeUnterschied(s, e, u, true);
      await e.sag(sagt === u.d ? 'Das stimmt.' : 'Das stimmt nicht.');
    },
  };
};

fragen['Z19·Vo'] = ({ zufall: z, raum }) => {
  const u = unterschied(z, raum);
  return {
    form: 'A3', ...optionen(u.d, [u.eule, u.kind]), kurz: `Du hast ${eine(u.kind)}, die Eule ${eine(u.eule)}. Wie viele hast du mehr?`,
    async vor(s, e) {
      s.zeigeMoebel(['platte', 'teller']);
      s.lege('eule', u.eule);
      s.lege('kind', u.kind);
      s.decke('eule', true, { schild: u.eule });
      s.decke('kind', true, { schild: u.kind });
      await e.sag(`Die Perlen sind zugedeckt. Du hast ${eine(u.kind)}, die Eule ${eine(u.eule)}. Wie viele hast du mehr?`);
    },
    async nach(s, e, ok) {
      s.decke('eule', false);
      s.decke('kind', false);
      await zeigeUnterschied(s, e, u, !ok);
    },
  };
};

fragen['Z19·Ma'] = ({ zufall: z, raum }) => {
  const u = unterschied(z, raum);
  return {
    form: 'H', kurz: 'Gib der Eule so viele Perlen, dass wir gleich viele haben.',
    soll: () => u.kind,
    async vor(s, e) {
      s.zeigeMoebel(MATTEN);
      s.lege('eule', u.eule);
      s.lege('kind', u.kind);
      s.lege('korb', u.d + 2);
      s.leuchtePlatz('eule', true);
      await e.sag(`Du hast ${eine(u.kind)}, die Eule ${eine(u.eule)}. Gib der Eule so viele Perlen, dass wir gleich viele haben.`);
    },
    async tu(s) {
      await s.schiebe('korb', 'eule');
      return s.auf('eule').length === u.kind;
    },
    async zeige(s, e) {
      for (let i = 1; i <= u.d; i += 1) {
        await s.gib('korb', 'eule', 1);
        await e.sag(zahl(i));
      }
      await e.sag(`${gross(eine(u.d))} dazu. Jetzt haben wir gleich viele.`);
    },
    async nach(s, e, ok) {
      s.leuchtePlatz('eule', false);
      if (!ok) await richte(s, 'eule', u.kind, 'korb');
      await e.sag(ok ? `Ja, ${eine(u.d)} dazu. Jetzt haben wir gleich viele.` : `Schau: Die Eule braucht ${eine(u.d)} dazu. Jetzt haben wir gleich viele.`);
    },
  };
};

export const KANN = Object.keys(fragen);

// Baut eine Frage. ctx: { raum, zufall, kind (Bild der Figur), figurId }
export function erzeuge(name, ctx) {
  return fragen[name]({ zufall: Math.random, ...ctx });
}

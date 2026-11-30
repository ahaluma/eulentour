// Die Fragen am Küchentisch (docs/situationen.md, Ort 2; docs/fragen.md).
// Aufbau jeder Frage wie beim Picknick (js/orte/picknick.js).
// Dinge: Teller, Becher, Löffel, Kuchenstücke und Gäste. Die Maus zeigt Lagen im Raum.
import { figur, dingBild, maus, FORMDING, FARBEN as F } from '../bilder.js';
import { zahl, gross, menge, jedes } from '../sprache.js';
import { BEREICH, zw, muenze, anzahl, optionen, knapp, richte, zeigeAnzahl, zeigeHandlung, teileAus, fragen as picknick } from './picknick.js';

export const fragen = {};

function mische(z, liste) {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = zw(z, 0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- Z4 Eins-zu-eins zählen, Z5 Anzahl geben, Z6 Anzahl bestimmen

fragen['Z4·Ma'] = ({ zufall: z, raum }) => {
  const n = anzahl(z, raum, { min: raum === 10 ? 6 : 2 });
  return {
    form: 'H', kurz: `Tipp ${jedes('teller')} einmal an.`,
    async vor(s, e) {
      s.lege('korb', n, { wackel: 12, zufall: z });
      await e.sag(`Im Schrank stehen Teller. Tipp ${jedes('teller')} einmal an. Ich zähle mit.`);
    },
    async tu(s, e) {
      let tipps = 0;
      const r = await s.tippeAn('korb', () => {
        tipps += 1;
        e.ruf(zahl(Math.min(tipps, 12)));
      });
      return r.doppelt === 0;
    },
    async zeige(s) {
      for (const k of s.auf('korb')) {
        s.markiere(k, true);
        await s.eule.sag(zahl(s.auf('korb').filter((x) => x.markiert).length));
      }
    },
    async nach(s, e, ok) {
      for (const k of s.auf('korb')) s.markiere(k, false);
      if (!ok) await s.zaehle('korb');
      await e.sag(ok ? `Ja, ${menge(n, 'teller', 'wer')}.` : `Jeden nur einmal. Es sind ${zahl(n)}.`);
    },
  };
};

// Teller aus dem Schrank auf den Tisch stellen: einmal mit Auftrag (Ma), einmal aus der Lage heraus (An).
function decke(auftrag, einstieg) {
  return ({ zufall: z, raum, n: fest }) => {
    const n = fest ?? anzahl(z, raum, { min: { 3: 2, 5: 4, 10: 6 }[raum], max: 9 });
    return {
      form: 'H', kurz: auftrag(n),
      async vor(s, e) {
        s.lege('korb', Math.min(12, n + 3));
        s.leuchtePlatz('eule', true);
        await e.sag(`${einstieg(n)} ${auftrag(n)}`);
      },
      soll: () => n,
      async tu(s) {
        await s.schiebe('korb', 'eule');
        return s.auf('eule').length === n;
      },
      async zeige(s, e) {
        for (let i = 1; i <= n; i += 1) {
          await s.gib('korb', 'eule', 1);
          await e.sag(zahl(i));
        }
        await e.sag(`Das sind ${zahl(n)}.`);
      },
      async nach(s, e, ok) {
        s.leuchtePlatz('eule', false);
        await zeigeHandlung(s, e, ok, 'eule', n, 'korb');
      },
    };
  };
}

fragen['Z5·Ma'] = decke((n) => `Stell ${menge(n, 'teller')} auf den Tisch.`, () => 'Gleich gibt es Essen.');
fragen['Z5·An'] = decke(() => 'Stell für jeden einen Teller hin.', (n) => `Gleich kommen ${zahl(n)} zum Essen.`);

fragen['Z6·Er'] = ({ zufall: z, raum }) => {
  const n = anzahl(z, raum);
  return {
    form: 'A3', ...optionen(n), kurz: 'Wie viele Teller stehen auf dem Tisch?',
    async vor(s, e) {
      s.lege('eule', n);
      s.leuchteAlle('eule', true);
      await e.sag('Wie viele Teller stehen auf dem Tisch?');
    },
    async nach(s, e, ok) {
      s.leuchteAlle('eule', false);
      await zeigeAnzahl(s, e, ok, 'eule', n);
    },
  };
};

// Die Eule zählt Teller und verzählt sich manchmal: dieselbe Frage wie beim Picknick.
fragen['Z6·Pr'] = picknick['Z6·Pr'];

// ---------- Z8 Mengen genau vergleichen, Z19 Unterschied: Teller und Becher gehören zusammen

fragen['Z8·Ma'] = ({ zufall: z, raum }) => {
  const teller = anzahl(z, raum, { min: 2 });
  const versuch = Math.max(0, Math.min(10, teller + [-2, -1, 1][zw(z, 0, 2)]));
  const becher = versuch === teller ? teller - 1 : versuch;
  return {
    form: 'H', kurz: 'Mach, dass es gleich viele Becher wie Teller sind.',
    async vor(s, e) {
      s.lege('eule', teller);
      s.lege('kind', becher, { art: 'becher' });
      s.lege('korb', 4, { art: 'becher' });
      s.leuchtePlatz('kind', true);
      await e.sag('Zu jedem Teller gehört ein Becher. Mach, dass es gleich viele Becher wie Teller sind.');
    },
    soll: () => teller,
    async tu(s) {
      await s.schiebe('korb', 'kind');
      return s.auf('kind').length === teller;
    },
    async zeige(s, e) {
      await richte(s, 'kind', teller, 'korb');
      await e.sag('Jetzt sind es gleich viele.');
    },
    async nach(s, e, ok) {
      s.leuchtePlatz('kind', false);
      if (!ok) await richte(s, 'kind', teller, 'korb');
      await e.sag(ok ? 'Ja, gleich viele.' : `Schau: ${zahl(teller)} und ${zahl(teller)}. Jetzt sind es gleich viele.`);
    },
  };
};

fragen['Z8·Er'] = ({ zufall: z, raum, kind }) => {
  const m = knapp(z, raum);
  const eule = figur('eule');
  const beide = `<g transform="translate(-14 60) scale(.56)">${eule}</g><g transform="translate(102 60) scale(.56)">${kind}</g>`;
  return {
    form: 'A3', kurz: 'Wer hat mehr Becher, du oder die Eule? Oder gleich viele?',
    karten: [{ bild: eule }, { bild: beide }, { bild: kind }],
    richtig: m.eule > m.kind ? 0 : m.eule === m.kind ? 1 : 2,
    async vor(s, e) {
      s.lege('eule', m.eule, { art: 'becher' });
      s.lege('kind', m.kind, { art: 'becher' });
      await e.sag('Wir tragen Becher zum Tisch. Wer hat mehr Becher, du oder die Eule? Oder gleich viele?');
    },
    async nach(s, e, ok) {
      if (!ok) {
        await s.zaehle('eule');
        await s.zaehle('kind');
      }
      const ende = m.eule === m.kind ? 'Das sind gleich viele.' : m.eule > m.kind ? 'Die Eule hat mehr.' : 'Du hast mehr.';
      await e.sag(`Die Eule hat ${zahl(m.eule)}. Du hast ${zahl(m.kind)}. ${ende}`);
    },
  };
};

const PAAR = `<g transform="translate(-10 60) scale(.52)">${dingBild('teller')}</g><g transform="translate(106 60) scale(.52)">${dingBild('becher')}</g>`;

fragen['Z8·An'] = ({ zufall: z, raum }) => {
  const m = knapp(z, raum);
  const [teller, becher] = [m.eule, m.kind];
  return {
    form: 'A3', kurz: 'Wovon sind es mehr, Teller oder Becher? Oder gleich viele?',
    karten: [{ bild: dingBild('teller') }, { bild: PAAR }, { bild: dingBild('becher') }],
    richtig: teller > becher ? 0 : teller === becher ? 1 : 2,
    async vor(s, e) {
      s.lege('eule', teller);
      s.lege('kind', becher, { art: 'becher' });
      await e.sag('Zu jedem Teller gehört ein Becher. Wovon sind es mehr, Teller oder Becher? Oder gleich viele?');
    },
    async nach(s, e, ok) {
      if (!ok) {
        await s.zaehle('eule');
        await s.zaehle('kind');
      }
      const ende = teller === becher ? 'Das sind gleich viele.' : teller > becher ? 'Es sind mehr Teller.' : 'Es sind mehr Becher.';
      await e.sag(`${gross(menge(teller, 'teller', 'wer'))} und ${menge(becher, 'becher', 'wer')}. ${ende}`);
    },
  };
};

fragen['Z19·An'] = ({ zufall: z, raum }) => {
  const teller = anzahl(z, raum, { min: 2 });
  const fehlen = zw(z, 1, Math.min(3, teller - 1));
  const becher = teller - fehlen;
  return {
    form: 'A3', ...optionen(fehlen, [becher, teller]), kurz: 'Wie viele Becher fehlen?',
    async vor(s, e) {
      s.lege('eule', teller);
      s.lege('kind', becher, { art: 'becher' });
      await e.sag('Zu jedem Teller gehört ein Becher. Wie viele Becher fehlen?');
    },
    async nach(s, e, ok) {
      const ohne = s.auf('eule').slice(becher);
      const neu = s.lege('kind', fehlen, { art: 'becher' });
      for (let i = 0; i < fehlen; i += 1) {
        s.leuchte(ohne[i], true);
        s.leuchte(neu[i], true);
        if (!ok) await e.sag(zahl(i + 1));
      }
      await e.sag(fehlen === 1 ? 'Es fehlt ein Becher.' : `Es fehlen ${zahl(fehlen)} Becher.`);
    },
  };
};

// ---------- Z9, Z15, Z16 in einer anderen Lage: Gäste kommen

fragen['Z9·An'] = ({ zufall: z, raum }) => {
  const [a, b] = BEREICH[raum];
  const n = zw(z, Math.max(1, a - 1), b - 1);
  return {
    form: 'A3', ...optionen(n + 1, [n, n + 2]), kurz: 'Noch einer kommt. Wie viele Teller brauchen wir jetzt?',
    async vor(s, e) {
      s.lege('eule', n);
      await e.sag(`Auf dem Tisch ${n === 1 ? 'steht' : 'stehen'} ${menge(n, 'teller', 'wer')}. Es klingelt. Noch einer kommt zum Essen. Wie viele Teller brauchen wir jetzt?`);
    },
    async nach(s, e, ok) {
      const [neu] = s.lege('eule', 1);
      s.leuchte(neu, true);
      if (!ok) await s.zaehle('eule');
      s.leuchte(neu, true);
      await e.sag(`${gross(zahl(n))} und noch einer: Wir brauchen ${zahl(n + 1)}.`);
    },
  };
};

const sitzen = (n) => (n === 1 ? 'Einer sitzt' : `${gross(zahl(n))} sitzen`);

fragen['Z15·An'] = ({ zufall: z, raum }) => {
  const n = { 3: 3, 5: zw(z, 4, 5), 10: zw(z, 6, 10) }[raum];
  const da = zw(z, 1, n - 1);
  const noch = n - da;
  return {
    form: 'A3', ...optionen(noch, [da, n]), kurz: 'Wie viele kommen noch?',
    async vor(s, e) {
      s.lege('eule', n);
      s.lege('kind', da, { art: 'gast' });
      await e.sag(`Der Tisch ist für ${zahl(n)} gedeckt. ${sitzen(da)} schon. Wie viele kommen noch?`);
    },
    async nach(s, e, ok) {
      const neu = s.lege('kind', noch, { art: 'gast' });
      for (let i = 0; i < noch; i += 1) {
        s.leuchte(neu[i], true);
        if (!ok) await e.sag(zahl(i + 1));
      }
      await e.sag(noch === 1 ? 'Es kommt noch einer.' : `Es kommen noch ${zahl(noch)}.`);
    },
  };
};

fragen['Z16·An'] = ({ zufall: z, raum }) => {
  const max = BEREICH[raum][1];
  const dazu = zw(z, 2, Math.max(2, Math.min(5, max - 1)));
  const da = zw(z, 1, max - dazu);
  return {
    form: 'A3', ...optionen(da + dazu, [da, dazu, da + dazu + 1]), kurz: 'Wie viele sitzen dann am Tisch?',
    async vor(s, e) {
      s.zeigeMoebel(['platte', 'teller']);
      s.lege('kind', da, { art: 'gast' });
      s.lege('korb', dazu, { art: 'gast' });
      await e.sag(`${sitzen(da)} schon am Tisch. ${gross(zahl(dazu))} kommen dazu. Wie viele sitzen dann am Tisch?`);
    },
    async nach(s, e, ok) {
      await s.gib('korb', 'kind', dazu);
      await zeigeAnzahl(s, e, ok, 'kind', da + dazu);
    },
  };
};

// ---------- Z12 Gerecht verteilen: Kuchen

const KUCHEN = ['platte', 'platter', 'teller'];

fragen['Z12·Ma'] = ({ zufall: z }) => {
  const n = [4, 6, 8][zw(z, 0, 2)];
  return {
    form: 'H', kurz: 'Gib jedem gleich viele Stücke Kuchen.',
    async vor(s, e) {
      s.zeigeMoebel(KUCHEN);
      s.lege('korb', n, { art: 'kuchen' });
      await e.sag('Die Eule und du, ihr teilt den Kuchen. Gib jedem gleich viele Stücke.');
    },
    async tu(s) {
      await s.verteile('korb', ['eule', 'kind']);
      return s.auf('korb').length === 0 && s.auf('eule').length === s.auf('kind').length;
    },
    async zeige(s, e) {
      await teileAus(s, n);
      await e.sag(`Jeder hat ${zahl(n / 2)}. Das ist gerecht.`);
    },
    async nach(s, e, ok) {
      if (!ok) await teileAus(s, n);
      await e.sag(ok ? `Ja, jeder hat ${zahl(n / 2)}.` : `So hat jeder ${zahl(n / 2)}. Das ist gerecht.`);
    },
  };
};

fragen['Z12·Vo'] = ({ zufall: z }) => {
  const n = [4, 6, 8, 10][zw(z, 0, 3)];
  return {
    form: 'A3', ...optionen(n / 2, [n, n / 2 + 1]), kurz: 'Wie viele Stücke bekommt jeder?',
    async vor(s, e) {
      s.zeigeMoebel(KUCHEN);
      s.lege('korb', n, { art: 'kuchen' });
      await e.sag(`Die Eule verteilt ${menge(n, 'kuchen')} an uns zwei. Wie viele Stücke bekommt jeder?`);
    },
    async nach(s, e, ok) {
      await teileAus(s, n);
      if (!ok) await s.zaehle('kind');
      await e.sag(`Jeder bekommt ${zahl(n / 2)}.`);
    },
  };
};

// ---------- M1 Sortieren: nach Farbe (Ma, Pr) und nach Art (An)

const SORTEN = {
  farbe: { arten: ['becher', 'becherOrange'], auftrag: 'Die blauen Becher zu den blauen, die orangen zu den orangen.' },
  art: { arten: ['teller', 'loeffel'], auftrag: 'Teller zu Tellern, Löffel zu Löffeln.' },
  perlen: { arten: ['perleBlau', 'perleOrange'], auftrag: 'Die blauen Perlen zu den blauen, die orangen zu den orangen.' },
};

async function sortiere(s, links, rechts) {
  const ziel = (k) => (k.art === links ? 'eule' : 'kind');
  for (const k of [...s.auf('eule'), ...s.auf('kind')]) if (k.platz !== ziel(k)) await s.bewege(k, 'korb');
  for (const k of s.auf('korb')) await s.bewege(k, ziel(k));
}

export function raeumeAuf(sorte, einstieg) {
  return ({ zufall: z }) => {
    const [links, rechts] = mische(z, SORTEN[sorte].arten);
    const mischung = mische(z, [...Array(zw(z, 2, 3)).fill(links), ...Array(zw(z, 2, 3)).fill(rechts)]);
    const stimmt = (s) => s.auf('korb').length === 0 && s.auf('eule').every((k) => k.art === links) && s.auf('kind').every((k) => k.art === rechts);
    return {
      form: 'H', kurz: SORTEN[sorte].auftrag,
      async vor(s, e) {
        for (const art of mischung) s.lege('korb', 1, { art });
        s.lege('eule', 1, { art: links });
        s.lege('kind', 1, { art: rechts });
        await e.sag(`${einstieg} ${SORTEN[sorte].auftrag}`);
      },
      soll: () => (k) => (k.art === links ? 'eule' : 'kind'),
      async tu(s) {
        await s.verteile('korb', ['eule', 'kind']);
        return stimmt(s);
      },
      async zeige(s, e) {
        await sortiere(s, links, rechts);
        await e.sag('So gehört es zusammen.');
      },
      async nach(s, e, ok) {
        if (!ok) await sortiere(s, links, rechts);
        await e.sag(ok ? 'Ja, alles ist aufgeräumt.' : 'Schau, so gehört es zusammen.');
      },
    };
  };
}

fragen['M1·Ma'] = raeumeAuf('farbe', 'Räum die Becher auf.');
fragen['M1·An'] = raeumeAuf('art', 'Nach dem Essen räumen wir auf. Was gehört zusammen?');

fragen['M1·Pr'] = ({ zufall: z }) => {
  const [links, rechts] = mische(z, SORTEN.farbe.arten);
  const falsch = muenze(z) ? null : muenze(z) ? 'eule' : 'kind';
  return {
    form: 'JN', richtig: falsch === null, kurz: 'Die Eule hat die Becher sortiert. Ist alles richtig?',
    async vor(s, e) {
      for (const [platz, art, fremd] of [['eule', links, rechts], ['kind', rechts, links]]) {
        const reihe = Array(3).fill(art);
        if (falsch === platz) reihe.splice(zw(z, 0, 3), 0, fremd);
        for (const a of reihe) s.lege(platz, 1, { art: a });
      }
      await e.sag('Die Eule hat die Becher sortiert. Ist alles richtig?');
    },
    async nach(s, e) {
      if (falsch === null) {
        await e.sag('Blau bei Blau, Orange bei Orange. Alles ist richtig.');
        return;
      }
      const fremd = s.auf(falsch).find((k) => k.art !== (falsch === 'eule' ? links : rechts));
      s.leuchte(fremd, true);
      await e.sag('Dieser Becher gehört nicht hierhin.');
      s.leuchte(fremd, false);
      await s.bewege(fremd, falsch === 'eule' ? 'kind' : 'eule');
    },
  };
};

fragen['M1·Er'] = ({ zufall: z }) => {
  const [viele, einer, grund] = [
    ['becher', 'becherOrange', 'Dieser Becher hat eine andere Farbe.'],
    ['becherOrange', 'becher', 'Dieser Becher hat eine andere Farbe.'],
    ['teller', 'loeffel', 'Das ist ein Löffel. Die anderen sind Teller.'],
    ['loeffel', 'becher', 'Das ist ein Becher. Die anderen sind Löffel.'],
  ][zw(z, 0, 3)];
  const richtig = zw(z, 0, 2);
  return {
    form: 'A3', richtig, kurz: 'Welches gehört nicht dazu?',
    karten: [0, 1, 2].map((i) => ({ bild: dingBild(i === richtig ? einer : viele) })),
    async vor(s, e) {
      await e.sag('Schau dir die drei Bilder an. Welches gehört nicht dazu?');
    },
    async nach(s, e) {
      await e.sag(grund);
    },
  };
};

// ---------- R1 und R2 Lage: Die Maus versteckt sich

const TISCH = `<rect x="124" y="126" width="14" height="136" fill="#B98F58"/><rect x="262" y="126" width="14" height="136" fill="#B98F58"/><rect x="104" y="110" width="192" height="20" rx="8" fill="#C99A5B"/>`;
const KORB_HINTEN = `<ellipse cx="352" cy="204" rx="46" ry="12" fill="#A87C48"/>`;
const KORB_VORN = `<path d="M306 204 Q352 222 398 204 L388 262 H316 Z" fill="#D9B27C"/><path d="M310 224 Q352 240 394 224 M314 244 Q352 258 390 244" fill="none" stroke="#B98F58" stroke-width="5"/>`;
const kiste = (x) => `<rect x="${x}" y="142" width="120" height="120" rx="8" fill="#D9B27C" stroke="#B98F58" stroke-width="6"/><path d="M${x + 6} 182 H${x + 114} M${x + 6} 222 H${x + 114}" stroke="#B98F58" stroke-width="5"/>`;
const an = (x, y) => `<g transform="translate(${x} ${y})">${maus()}</g>`;
const BODEN = `<rect x="0" y="258" width="400" height="10" rx="5" fill="#000" opacity=".1"/>`;

// Jede Lage: Wörter für „wohin“ und „wo“, Ort der Maus im Raster 400 × 300 und das Bild dazu.
const LAGEN = {
  R1: {
    auf: { wohin: 'auf den Tisch', wo: 'auf dem Tisch', ort: [200, 80] },
    unter: { wohin: 'unter den Tisch', wo: 'unter dem Tisch', ort: [200, 234] },
    neben: { wohin: 'neben den Tisch', wo: 'neben dem Tisch', ort: [52, 234] },
    in: { wohin: 'in den Korb', wo: 'im Korb', ort: [352, 190] },
  },
  R2: {
    hinter: { wohin: 'hinter die Kiste', wo: 'hinter der Kiste', ort: [110, 124] },
    zwischen: { wohin: 'zwischen die Kisten', wo: 'zwischen den Kisten', ort: [205, 234] },
    vor: { wohin: 'vor die Kiste', wo: 'vor der Kiste', ort: [300, 240] },
  },
};

// Das Bild der Ecke mit der Maus an einer Lage (oder ohne Maus).
function ecke(id, lage) {
  const m = lage ? an(...LAGEN[id][lage].ort) : '';
  if (id === 'R1') return `${BODEN}${TISCH}${KORB_HINTEN}${lage === 'in' ? m : ''}${KORB_VORN}${lage && lage !== 'in' ? m : ''}`;
  return `${BODEN}${lage === 'hinter' ? m : ''}${kiste(50)}${kiste(240)}${lage && lage !== 'hinter' ? m : ''}`;
}

const G = 2.1; // Maßstab des großen Bilds
const ECKE = [380, 232];
const gross0 = (id, lage) => ({ bild: ecke(id, lage), x: ECKE[0], y: ECKE[1], g: G, b: 400, h: 300, tippbar: false });
const ZONE = `<circle cx="40" cy="40" r="34" fill="${F.leuchten}" opacity=".35"/><circle cx="40" cy="40" r="34" fill="none" stroke="${F.leuchten}" stroke-width="6" stroke-dasharray="14 10"/>`;
const zone = ([x, y]) => ({ bild: ZONE, x: ECKE[0] + x * G - 80, y: ECKE[1] + y * G - 80, g: 2, b: 80, h: 80 });
const WARTET = { bild: `<g transform="translate(50 40)">${maus()}</g>`, x: 800 - 100, y: 70, g: 2, b: 100, h: 80, tippbar: false };
const karte = (id, lage) => ({ gross: true, bild: `<g transform="translate(-40 15) scale(.7)">${ecke(id, lage)}</g>` });

function lageFragen(id) {
  const namen = Object.keys(LAGEN[id]);
  const L = LAGEN[id];

  fragen[`${id}·Ma`] = ({ zufall: z }) => {
    const ziel = namen[zw(z, 0, namen.length - 1)];
    const zeigeMaus = (s, lage) => s.stelle([gross0(id, lage)]);
    return {
      form: 'H', kurz: `Setz die Maus ${L[ziel].wohin}.`,
      async vor(s, e) {
        s.zeigeMoebel([]);
        s.stelle([gross0(id, null), ...namen.map((n) => zone(L[n].ort)), WARTET]);
        s.leuchteDing(namen.length + 1, true);
        await e.sag(`Die Maus will sich verstecken. Setz die Maus ${L[ziel].wohin}.`);
      },
      async tu(s) {
        const wahl = namen[(await s.waehleDing({ leuchten: false })) - 1];
        zeigeMaus(s, wahl);
        await s.warte(500);
        return wahl === ziel;
      },
      async zeige(s, e) {
        zeigeMaus(s, ziel);
        await e.sag(`Jetzt ist die Maus ${L[ziel].wo}.`);
      },
      async nach(s, e, ok) {
        s.zeigeMoebel([]);
        zeigeMaus(s, ziel);
        await e.sag(ok ? `Ja, die Maus ist ${L[ziel].wo}.` : `Schau: Jetzt ist die Maus ${L[ziel].wo}.`);
      },
    };
  };

  fragen[`${id}·Er`] = ({ zufall: z }) => {
    const drei = mische(z, namen).slice(0, 3);
    const richtig = zw(z, 0, 2);
    const frage = `Auf welchem Bild ist die Maus ${L[drei[richtig]].wo}?`;
    return {
      form: 'A3', richtig, kurz: frage, karten: drei.map((n) => karte(id, n)),
      async vor(s, e) {
        s.zeigeMoebel([]);
        await e.sag(frage);
      },
      async nach(s, e, ok) {
        s.zeigeMoebel([]);
        await e.sag(`${ok ? 'Ja, hier' : 'Hier'} ist die Maus ${L[drei[richtig]].wo}.`);
      },
    };
  };

  fragen[`${id}·Pr`] = ({ zufall: z }) => {
    const ist = namen[zw(z, 0, namen.length - 1)];
    const andere = namen.filter((n) => n !== ist);
    const sagt = muenze(z) ? ist : andere[zw(z, 0, andere.length - 1)];
    return {
      form: 'JN', richtig: sagt === ist, kurz: `Die Eule sagt: Die Maus ist ${L[sagt].wo}. Stimmt das?`,
      async vor(s, e) {
        s.zeigeMoebel([]);
        s.stelle([gross0(id, ist)]);
        await e.sag(`Die Eule sagt: Die Maus ist ${L[sagt].wo}. Stimmt das?`);
      },
      async nach(s, e) {
        s.zeigeMoebel([]);
        await e.sag(`Die Maus ist ${L[ist].wo}. ${sagt === ist ? 'Das stimmt.' : 'Das stimmt nicht.'}`);
      },
    };
  };
}

lageFragen('R1');
lageFragen('R2');

// ---------- R3 Links und rechts: neben dem Teller

const SEITE = ['links', 'rechts'];
const MITTE_Y = 716;
const X = [500, 1100];
const grossTeller = { bild: dingBild('teller', 90), x: 800 - 120, y: MITTE_Y - 144, g: 1.2, tippbar: false };
const neben = (art, seite, tippbar = false) => ({ bild: dingBild(art, 70), x: X[seite] - 100, y: MITTE_Y - 120, g: 1, tippbar });
const NUR_PLATTE = ['platte'];

fragen['R3·Ma'] = ({ zufall: z }) => {
  const ziel = zw(z, 0, 1);
  const [art, wen, wer] = muenze(z) ? ['loeffel', 'den Löffel', 'der Löffel'] : ['becher', 'den Becher', 'der Becher'];
  const verb = art === 'loeffel' ? ['Leg', 'liegt'] : ['Stell', 'steht'];
  return {
    form: 'H', kurz: `${verb[0]} ${wen} ${SEITE[ziel]} neben den Teller.`,
    async vor(s, e) {
      s.zeigeMoebel(NUR_PLATTE);
      s.stelle([grossTeller, ...[0, 1].map((i) => ({ bild: ZONE, x: X[i] - 90, y: MITTE_Y - 90, g: 2.25, b: 80, h: 80 })), { bild: dingBild(art, 70), x: 700, y: 300, g: 1, tippbar: false }]);
      s.leuchteDing(3, true);
      await e.sag(`${verb[0]} ${wen} ${SEITE[ziel]} neben den Teller.`);
    },
    async tu(s) {
      const wahl = (await s.waehleDing({ leuchten: false })) - 1;
      s.stelle([grossTeller, neben(art, wahl)]);
      await s.warte(500);
      return wahl === ziel;
    },
    async zeige(s, e) {
      s.stelle([grossTeller, neben(art, ziel)]);
      await e.sag(`Jetzt ${verb[1]} ${wer} ${SEITE[ziel]}.`);
    },
    async nach(s, e, ok) {
      s.zeigeMoebel(NUR_PLATTE);
      s.stelle([grossTeller, neben(art, ziel)]);
      await e.sag(ok ? `Ja, ${wer} ${verb[1]} ${SEITE[ziel]}.` : `Schau: Jetzt ${verb[1]} ${wer} ${SEITE[ziel]}.`);
    },
  };
};

fragen['R3·Er'] = ({ zufall: z }) => {
  const richtig = zw(z, 0, 1);
  return {
    form: 'A2', dinge: true, richtig, kurz: `Welcher Becher steht ${SEITE[richtig]} vom Teller?`,
    async vor(s, e) {
      s.zeigeMoebel(NUR_PLATTE);
      s.stelle([neben('becher', 0, true), neben('becher', 1, true), grossTeller]);
      await e.sag(`Welcher Becher steht ${SEITE[richtig]} vom Teller?`);
    },
    async nach(s, e, ok) {
      s.zeigeMoebel(NUR_PLATTE);
      s.leuchteDing(richtig, true);
      await e.sag(`${ok ? 'Ja, dieser' : 'Dieser'} Becher steht ${SEITE[richtig]}.`);
    },
  };
};

fragen['R3·Pr'] = ({ zufall: z }) => {
  const ist = zw(z, 0, 1);
  const sagt = muenze(z) ? ist : 1 - ist;
  return {
    form: 'JN', richtig: sagt === ist, kurz: `Die Eule sagt: Der Becher steht ${SEITE[sagt]} vom Teller. Stimmt das?`,
    async vor(s, e) {
      s.zeigeMoebel(NUR_PLATTE);
      s.stelle([grossTeller, neben('becher', ist)]);
      await e.sag(`Die Eule sagt: Der Becher steht ${SEITE[sagt]} vom Teller. Stimmt das?`);
    },
    async nach(s, e) {
      s.zeigeMoebel(NUR_PLATTE);
      s.leuchteDing(1, true);
      await e.sag(`Der Becher steht ${SEITE[ist]}. ${sagt === ist ? 'Das stimmt.' : 'Das stimmt nicht.'}`);
    },
  };
};

// ---------- R4 Formen in Alltagsdingen

const FORMNAME = { Kreis: 'Der Teller', Viereck: 'Die Serviette', Dreieck: 'Das Brot' };

fragen['R4·An'] = ({ zufall: z }) => {
  const formen = mische(z, Object.keys(FORMDING));
  const richtig = zw(z, 0, 2);
  const form = formen[richtig];
  return {
    form: 'A3', richtig, kurz: `Was sieht aus wie ein ${form}?`,
    karten: formen.map((f) => ({ bild: FORMDING[f] })),
    async vor(s, e) {
      await e.sag(`Schau dich am Tisch um. Was sieht aus wie ein ${form}?`);
    },
    async nach(s, e, ok) {
      await e.sag(`${ok ? 'Ja. ' : ''}${FORMNAME[form]} sieht aus wie ein ${form}.`);
    },
  };
};

export const KANN = Object.keys(fragen);

// Baut eine Frage. ctx: { raum, zufall, kind (Bild der Figur) }
export function erzeuge(name, ctx) {
  return fragen[name]({ zufall: Math.random, ...ctx });
}

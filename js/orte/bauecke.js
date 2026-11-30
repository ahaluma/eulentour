// Die Fragen in der Bauecke (docs/situationen.md, Ort 6; docs/fragen.md).
// Aufbau jeder Frage wie beim Picknick (js/orte/picknick.js).
// Hier geht es um Formen (R4 bis R6), um Größe (G2) und ums Messen (G5).
// Alles liegt als freies Bild auf dem Teppich (Buehne.stelle).
import { figur } from '../bilder.js';
import { zahl, gross } from '../sprache.js';
import { zw, muenze, optionen } from './picknick.js';

const fragen = {};

function mische(z, liste) {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = zw(z, 0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const eins = (z, liste) => liste[zw(z, 0, liste.length - 1)];

// ---------- Formen zeichnen

const BUNT = ['#2E7DD1', '#F28C28', '#5DB075', '#E0485B', '#9B7FD1', '#F2C230'];
const RAND = 'stroke="#000" stroke-opacity=".18" stroke-width="4" stroke-linejoin="round"';

// Eine Form um den Punkt (0, 0). typ: kreis, viereck, dreieck, eck (rechtwinkliges Dreieck).
function form({ typ, b, h = b, dreh = 0 }, fuellung) {
  const umriss = {
    kreis: `<ellipse rx="${b / 2}" ry="${h / 2}" ${fuellung}/>`,
    viereck: `<rect x="${-b / 2}" y="${-h / 2}" width="${b}" height="${h}" rx="4" ${fuellung}/>`,
    dreieck: `<path d="M${-b / 2} ${h / 2} H${b / 2} L0 ${-h / 2} Z" ${fuellung}/>`,
    eck: `<path d="M${-b / 2} ${-h / 2} V${h / 2} H${b / 2} Z" ${fuellung}/>`,
  }[typ];
  return `<g transform="rotate(${dreh})">${umriss}</g>`;
}
const voll = (f, farbe) => form(f, `fill="${farbe}" ${RAND}`);
const platzhalter = (f, leuchtet = false) => form(f, `fill="${leuchtet ? '#FFD23F' : '#fff'}" fill-opacity="${leuchtet ? 0.7 : 0.55}" stroke="${leuchtet ? '#E0A800' : '#8E9BA8'}" stroke-width="5" stroke-dasharray="14 10"`);
const schatten = (f) => form(f, 'fill="#fff" fill-opacity=".8"');

// Ein freies Bild mit der Mitte (x, y) in einem Kasten der Größe g.
const bild = (inhalt, x, y, g, tippbar = false) => ({ bild: `<g transform="translate(${g / 2} ${g / 2})">${inhalt}</g>`, x: x - g / 2, y: y - g / 2, g: 1, b: g, h: g, tippbar });
const kleiner = (f, m) => ({ ...f, b: f.b * m, h: (f.h ?? f.b) * m });
const kasten = (f) => Math.max(f.b, f.h ?? f.b) + 30;

// ---------- R4 Formen erkennen

const SORTE = {
  dreieck: {
    viele: 'Dreiecke', ein: 'ein Dreieck', merkmal: 'Ein Dreieck hat drei Ecken.',
    arten: [{ b: 130, h: 120 }, { b: 70, h: 150 }, { b: 150, h: 130, dreh: 180 }, { b: 110, h: 140, dreh: 90 }, { b: 160, h: 80 }],
  },
  viereck: {
    viele: 'Vierecke', ein: 'ein Viereck', merkmal: 'Ein Viereck hat vier Ecken.',
    arten: [{ b: 120 }, { b: 160, h: 70 }, { b: 60, h: 150 }, { b: 100, dreh: 45 }, { b: 150, h: 110 }],
  },
  kreis: {
    viele: 'Kreise', ein: 'ein Kreis', merkmal: 'Ein Kreis ist rund und hat keine Ecke.',
    arten: [{ b: 70 }, { b: 110 }, { b: 150 }, { b: 130 }, { b: 90 }],
  },
};

fragen['R4·Er'] = ({ zufall: z }) => {
  const [ziel, ...andere] = mische(z, Object.keys(SORTE));
  const wie = (typ, n) => mische(z, SORTE[typ].arten).slice(0, n).map((a) => ({ typ, ...a }));
  const n = zw(z, 3, 4);
  const rest = zw(z, 2, 8 - n - 2);
  const formen = mische(z, [...wie(ziel, n), ...wie(andere[0], rest), ...wie(andere[1], 8 - n - rest)]);
  const farben = formen.map(() => eins(z, BUNT));
  const gesucht = formen.flatMap((f, i) => (f.typ === ziel ? [i] : []));
  const szene = () => formen.map((f, i) => bild(voll(f, farben[i]), 440 + (i % 4) * 240, i < 4 ? 380 : 610, 200, true));
  const auftrag = `Tipp alle ${SORTE[ziel].viele} an. Dann tipp auf den Daumen.`;
  return {
    form: 'H', kurz: auftrag,
    async vor(s, e) {
      s.stelle(szene());
      await e.sag(`Die Klötze sind aus der Kiste gefallen. ${auftrag}`);
    },
    async tu(s) {
      s.tipp = gesucht;
      const wahl = await s.waehleMehrere();
      return wahl.length === gesucht.length && wahl.every((i, k) => i === gesucht[k]);
    },
    async zeige(s, e) {
      for (const i of gesucht) {
        s.leuchteDing(i, true);
        await e.sag(SORTE[ziel].ein);
      }
    },
    async nach(s, e, ok) {
      s.stelle(szene().map((b) => ({ ...b, tippbar: false })));
      for (const i of gesucht) s.leuchteDing(i, true);
      await e.sag(`${ok ? 'Ja. ' : 'Schau: '}Das sind alle ${SORTE[ziel].viele}. ${SORTE[ziel].merkmal}`);
    },
  };
};

fragen['R4·Pr'] = ({ zufall: z }) => {
  const fall = eins(z, [
    { sagt: 'ein Quadrat', f: { typ: 'viereck', b: 230 }, stimmt: true, weil: 'Vier Ecken und vier gleich lange Seiten. Das ist ein Quadrat.' },
    { sagt: 'ein Quadrat', f: { typ: 'viereck', b: 210, dreh: 45 }, stimmt: true, weil: 'Vier Ecken und vier gleich lange Seiten. Das ist ein Quadrat, auch wenn es gedreht ist.' },
    { sagt: 'ein Quadrat', f: { typ: 'viereck', b: 300, h: 150 }, stimmt: false, weil: 'Zwei Seiten sind länger. Das ist ein Rechteck.' },
    { sagt: 'ein Quadrat', f: { typ: 'viereck', b: 130, h: 280 }, stimmt: false, weil: 'Zwei Seiten sind länger. Das ist ein Rechteck.' },
    { sagt: 'ein Dreieck', f: { typ: 'dreieck', b: 130, h: 280, dreh: 180 }, stimmt: true, weil: 'Drei Ecken. Das ist ein Dreieck, auch wenn es schmal ist.' },
    { sagt: 'ein Dreieck', f: { typ: 'viereck', b: 240, h: 170 }, stimmt: false, weil: 'Das hat vier Ecken. Es ist ein Viereck.' },
    { sagt: 'ein Kreis', f: { typ: 'kreis', b: 250 }, stimmt: true, weil: 'Rund und ohne Ecke. Das ist ein Kreis.' },
    { sagt: 'ein Kreis', f: { typ: 'viereck', b: 220 }, stimmt: false, weil: 'Das hat vier Ecken. Es ist ein Quadrat.' },
  ]);
  const farbe = eins(z, BUNT);
  return {
    form: 'JN', richtig: fall.stimmt, kurz: `Die Eule sagt: Das ist ${fall.sagt}. Stimmt das?`,
    async vor(s, e) {
      s.stelle([bild(voll(fall.f, farbe), 800, 520, 340)]);
      await e.sag(`Die Eule sagt: Das ist ${fall.sagt}. Stimmt das?`);
    },
    async nach(s, e) {
      await e.sag(`${fall.weil} ${fall.stimmt ? 'Das stimmt.' : 'Das stimmt nicht.'}`);
    },
  };
};

// ---------- R5 Formen zusammensetzen

const STEINFARBE = { dreieck: '#E0485B', viereck: '#2E7DD1', kreis: '#F2C230', eck: '#5DB075' };
// Jede Figur: Teile mit Ort (dx, dy) um die Mitte und ein Stein, der nicht dazugehört.
const FIGUR = {
  haus: { das: 'das Haus', ein: 'ein Haus', teile: [{ typ: 'viereck', b: 210, dx: 0, dy: 75 }, { typ: 'dreieck', b: 210, h: 140, dx: 0, dy: -100 }], fremd: { typ: 'kreis', b: 150 } },
  rakete: { das: 'die Rakete', ein: 'eine Rakete', teile: [{ typ: 'viereck', b: 140, h: 230, dx: 0, dy: 60 }, { typ: 'dreieck', b: 140, h: 120, dx: 0, dy: -115 }], fremd: { typ: 'kreis', b: 150 } },
  wagen: { das: 'den Wagen', ein: 'einen Wagen', teile: [{ typ: 'viereck', b: 320, h: 140, dx: 0, dy: -30 }, { typ: 'kreis', b: 100, dx: -90, dy: 90 }, { typ: 'kreis', b: 100, dx: 90, dy: 90 }], fremd: { typ: 'dreieck', b: 150, h: 130 } },
};
const MITTE = [800, 440];

function bauen(mitUmriss) {
  return ({ zufall: z }) => {
    const fig = FIGUR[eins(z, Object.keys(FIGUR))];
    const { teile } = fig;
    const steine = mische(z, [...teile.filter((t, i) => teile.findIndex((u) => u.typ === t.typ) === i), fig.fremd]);
    const teil = (t, inhalt) => bild(inhalt, MITTE[0] + t.dx, MITTE[1] + t.dy, kasten(t));
    const vorrat = () => steine.map((t, i) => bild(voll(kleiner(t, 0.6), STEINFARBE[t.typ]), 800 + (i - (steine.length - 1) / 2) * 260, 750, 190, true));
    // belegt[i]: der Stein auf Platz i, sonst leer. Mit Umriss leuchtet der nächste freie Platz.
    const szene = (belegt) => {
      const frei = belegt.findIndex((b) => !b);
      return teile.map((t, i) => teil(t, belegt[i] ? voll({ ...t, ...belegt[i], dx: 0, dy: 0 }, STEINFARBE[belegt[i].typ]) : mitUmriss ? platzhalter(t, i === frei) : schatten(t)));
    };
    const fertigesBild = () => szene(teile);
    const auftrag = mitUmriss ? `Füll ${fig.das} mit den Steinen.` : `Bau ${fig.ein} aus diesen Steinen.`;
    return {
      form: 'H', kurz: auftrag,
      async vor(s, e) {
        s.stelle([...szene(teile.map(() => null)), ...vorrat()]);
        await e.sag(`Die Eule zeigt eine Bildkarte. ${auftrag}`);
      },
      async tu(s) {
        const belegt = teile.map(() => null);
        let gut = true;
        for (let k = 0; k < teile.length; k += 1) {
          s.stelle([...szene(belegt), ...vorrat()]);
          const fehlt = teile[belegt.findIndex((b) => !b)].typ;
          s.tipp = teile.length + steine.findIndex((st) => st.typ === fehlt);
          const stein = steine[(await s.waehleDing({ leuchten: false })) - teile.length];
          // Mit Umriss kommt der Stein auf den leuchtenden Platz, ohne Umriss auf einen freien Platz seiner Form.
          const platz = mitUmriss ? belegt.findIndex((b) => !b) : teile.findIndex((t, i) => !belegt[i] && t.typ === stein.typ);
          if (platz < 0 || teile[platz].typ !== stein.typ) gut = false;
          if (platz >= 0) belegt[platz] = teile[platz].typ === stein.typ ? teile[platz] : stein;
        }
        s.stelle(szene(belegt));
        await s.warte(400);
        return gut;
      },
      async zeige(s, e) {
        const belegt = teile.map(() => null);
        for (let i = 0; i < teile.length; i += 1) {
          belegt[i] = teile[i];
          s.stelle(szene(belegt));
          await e.sag(SORTE[teile[i].typ].ein);
        }
      },
      async nach(s, e, ok) {
        s.stelle(fertigesBild());
        await e.sag(ok ? `Ja, das ist ${fig.ein}.` : `Schau, so wird es ${fig.ein}.`);
      },
    };
  };
}
fragen['R5·Ma'] = bauen(true);
fragen['R5·An'] = bauen(false);

// Zwei Steine, die ein Quadrat ergeben, und Paare, die es nicht tun.
const Q = 220;
const PAARE = {
  ecken: { passt: true, steine: [{ typ: 'eck', b: Q }, { typ: 'eck', b: Q, dreh: 180 }], orte: [[0, 0], [0, 0]] },
  haelften: { passt: true, steine: [{ typ: 'viereck', b: Q / 2, h: Q }, { typ: 'viereck', b: Q / 2, h: Q }], orte: [[-Q / 4, 0], [Q / 4, 0]] },
  kreise: { passt: false, steine: [{ typ: 'kreis', b: Q * 0.7 }, { typ: 'kreis', b: Q * 0.7 }] },
  gemischt: { passt: false, steine: [{ typ: 'dreieck', b: Q * 0.8, h: Q * 0.75 }, { typ: 'kreis', b: Q * 0.7 }] },
  spitzen: { passt: false, steine: [{ typ: 'dreieck', b: Q * 0.6, h: Q }, { typ: 'kreis', b: Q * 0.55 }] },
  ungleich: { passt: false, steine: [{ typ: 'viereck', b: Q * 0.45 }, { typ: 'dreieck', b: Q * 0.8, h: Q * 0.75 }] },
};
const paarbild = (paar) => paar.steine.map((f, i) => `<g transform="translate(${[52, 148][i]} 120)">${voll(kleiner(f, 0.4), STEINFARBE[f.typ])}</g>`).join('');
const umrissQuadrat = (x, y) => bild(platzhalter({ typ: 'viereck', b: Q }), x, y, Q + 30);
const zusammen = (paar, x, y) => paar.steine.map((f, i) => bild(voll(f, STEINFARBE[f.typ]), x + paar.orte[i][0], y + paar.orte[i][1], Q + 30));

fragen['R5·Vo'] = ({ zufall: z }) => {
  const gut = eins(z, ['ecken', 'haelften']);
  const schlecht = mische(z, ['kreise', 'gemischt', 'spitzen', 'ungleich']).slice(0, 2);
  const wahl = mische(z, [gut, ...schlecht]);
  return {
    form: 'A3', richtig: wahl.indexOf(gut), kurz: 'Welche zwei Steine ergeben zusammen dieses Quadrat?',
    karten: wahl.map((id) => ({ bild: paarbild(PAARE[id]), gross: true })),
    async vor(s, e) {
      s.stelle([umrissQuadrat(800, 540)]);
      await e.sag('Welche zwei Steine ergeben zusammen dieses Quadrat?');
    },
    async nach(s, e, ok) {
      s.stelle(zusammen(PAARE[gut], 800, 540));
      await e.sag(`${ok ? 'Ja. ' : 'Schau: '}Diese zwei Steine ergeben zusammen das Quadrat.`);
    },
  };
};

fragen['R5·Pr'] = ({ zufall: z }) => {
  const id = muenze(z) ? eins(z, ['ecken', 'haelften']) : eins(z, ['kreise', 'gemischt', 'spitzen', 'ungleich']);
  const paar = PAARE[id];
  return {
    form: 'JN', richtig: paar.passt, kurz: 'Die Eule sagt: Mit diesen zwei Steinen wird es ein Quadrat. Stimmt das?',
    async vor(s, e) {
      s.stelle([umrissQuadrat(560, 540), ...paar.steine.map((f, i) => bild(voll(kleiner(f, 0.8), STEINFARBE[f.typ]), [940, 1150][i], 540, Q))]);
      await e.sag('Die Eule sagt: Mit diesen zwei Steinen wird es ein Quadrat. Stimmt das?');
    },
    async nach(s, e) {
      if (paar.passt) s.stelle(zusammen(paar, 560, 540));
      await e.sag(paar.passt ? 'Die zwei Steine füllen das Quadrat genau. Das stimmt.' : 'Die zwei Steine füllen das Quadrat nicht. Das stimmt nicht.');
    },
  };
};

// ---------- R6 Gleich, nur gedreht: Teile aus Kästchen

const TEIL = {
  L: [[0, 0], [0, 1], [0, 2], [1, 2]],
  T: [[0, 0], [1, 0], [2, 0], [1, 1]],
  S: [[1, 0], [2, 0], [0, 1], [1, 1]],
};
const TEILFARBE = { L: '#F28C28', T: '#9B7FD1', S: '#5DB075' };
const richte = (zellen) => {
  const [mx, my] = [Math.min(...zellen.map((c) => c[0])), Math.min(...zellen.map((c) => c[1]))];
  return zellen.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
};
// Eine Vierteldrehung im Uhrzeigersinn, k-mal.
const drehe = (zellen, k) => (k % 4 === 0 ? richte(zellen) : drehe(zellen.map(([x, y]) => [-y, x]), (k % 4) - 1));
const spiegle = (zellen) => richte(zellen.map(([x, y]) => [-x, y]));
const gleicheZellen = (a, b) => JSON.stringify(richte(a)) === JSON.stringify(richte(b));
// Zeichnet ein Teil um den Punkt (0, 0); c ist die Seite eines Kästchens.
function teilbild(zellen, c, fuellung) {
  const z = richte(zellen);
  const [b, h] = [Math.max(...z.map((p) => p[0])) + 1, Math.max(...z.map((p) => p[1])) + 1];
  return z.map(([x, y]) => `<rect x="${(x - b / 2) * c}" y="${(y - h / 2) * c}" width="${c}" height="${c}" rx="6" ${fuellung}/>`).join('');
}
const C = 84;
const stein = (id, zellen, c = C) => teilbild(zellen, c, `fill="${TEILFARBE[id]}" stroke="#fff" stroke-opacity=".7" stroke-width="5"`);
const luecke = (zellen) => `<rect x="-200" y="-200" width="400" height="400" rx="26" fill="#C99A5B"/><rect x="-184" y="-184" width="368" height="368" rx="16" fill="#E4C08A"/>${teilbild(zellen, C, 'fill="#6E4C37" fill-opacity=".55"')}`;
const PFEIL = '<path d="M-70 -20 A74 74 0 0 1 66 -30" fill="none" stroke="#2F3440" stroke-width="12" stroke-linecap="round" opacity=".6"/><path d="M40 -52 L72 -24 L84 -66 Z" fill="#2F3440" opacity=".6"/>';

fragen['R6·Ma'] = ({ zufall: z }) => {
  const id = eins(z, Object.keys(TEIL));
  const ziel = TEIL[id];
  const anfang = eins(z, [1, 2, 3].filter((k) => !gleicheZellen(drehe(ziel, k), ziel)));
  const szene = (k, tippbar = true) => [bild(luecke(ziel), 540, 500, 420), bild(stein(id, drehe(ziel, k)), 1040, 500, 340, tippbar)];
  const auftrag = 'Tipp das Teil an. Dann dreht es sich. Dreh es, bis es in die Lücke passt. Dann tipp auf den Daumen.';
  return {
    form: 'H', kurz: 'Dreh das Teil, bis es passt. Dann tipp auf den Daumen.',
    async vor(s, e) {
      s.stelle(szene(anfang));
      await e.sag(auftrag);
    },
    async tu(s) {
      let k = anfang;
      for (;;) {
        s.stelle(szene(k));
        if (!gleicheZellen(drehe(ziel, k), ziel)) s.tipp = 1;
        if ((await s.waehleDing({ leuchten: false, fertig: true })) === null) break;
        k += 1;
      }
      return gleicheZellen(drehe(ziel, k), ziel);
    },
    async zeige(s, e) {
      for (let k = anfang; ; k += 1) {
        s.stelle(szene(k, false));
        if (gleicheZellen(drehe(ziel, k), ziel)) break;
        await e.sag('Ich drehe das Teil.');
      }
      await e.sag('Jetzt passt es.');
    },
    async nach(s, e, ok) {
      s.stelle([bild(luecke(ziel), 540, 500, 420), bild(stein(id, ziel), 540, 500, 340)]);
      await e.sag(ok ? 'Ja, so passt das Teil in die Lücke.' : 'Schau, so herum passt das Teil in die Lücke.');
    },
  };
};

fragen['R6·Er'] = ({ zufall: z }) => {
  const ids = mische(z, Object.keys(TEIL));
  const richtig = zw(z, 0, 2);
  const passend = ids[richtig];
  const gedreht = ids.map((id) => drehe(TEIL[id], id === passend ? eins(z, [1, 2, 3].filter((k) => !gleicheZellen(drehe(TEIL[id], k), TEIL[id]))) : zw(z, 0, 3)));
  return {
    form: 'A3', richtig, kurz: 'Welches Teil passt in die Lücke?',
    karten: ids.map((id, i) => ({ bild: `<g transform="translate(100 120)">${stein(id, gedreht[i], 46)}</g>`, gross: true })),
    async vor(s, e) {
      s.stelle([bild(luecke(TEIL[passend]), 800, 540, 420)]);
      await e.sag('Welches Teil passt in die Lücke? Du darfst es im Kopf drehen.');
    },
    async nach(s, e, ok) {
      s.stelle([bild(luecke(TEIL[passend]), 800, 540, 420), bild(stein(passend, TEIL[passend]), 800, 540, 340)]);
      await e.sag(`${ok ? 'Ja. ' : 'Schau: '}Gedreht passt dieses Teil in die Lücke.`);
    },
  };
};

fragen['R6·Vo'] = ({ zufall: z }) => {
  const id = eins(z, ['L', 'T']);
  const jetzt = drehe(TEIL[id], zw(z, 0, 3));
  const danach = drehe(jetzt, 1);
  // Falsch: zweimal gedreht und, beim L, gespiegelt; beim T (sein Spiegelbild ist es selbst) nicht gedreht.
  const karten = mische(z, [danach, drehe(jetzt, 2), id === 'L' ? spiegle(danach) : jetzt]);
  return {
    form: 'A3', richtig: karten.indexOf(danach), kurz: 'Die Eule dreht das Teil einmal. Wie sieht es dann aus?',
    karten: karten.map((zellen) => ({ bild: `<g transform="translate(100 120)">${stein(id, zellen, 46)}</g>`, gross: true })),
    async vor(s, e) {
      s.stelle([bild(stein(id, jetzt), 800, 620, 340), bild(PFEIL, 800, 420, 200)]);
      await e.sag('Die Eule dreht das Teil einmal, so wie der Pfeil zeigt. Wie sieht es dann aus?');
    },
    async nach(s, e, ok) {
      s.stelle([bild(stein(id, danach), 800, 620, 340), bild(PFEIL, 800, 420, 200)]);
      await e.sag(`${ok ? 'Ja. ' : 'Schau: '}So sieht das Teil nach dem Drehen aus.`);
    },
  };
};

fragen['R6·Pr'] = ({ zufall: z }) => {
  const stimmt = muenze(z);
  const erstes = drehe(TEIL.L, zw(z, 0, 3));
  const k = zw(z, 1, 3);
  const zweites = drehe(stimmt ? erstes : spiegle(erstes), k);
  const szene = (b) => [bild(stein('L', erstes), 560, 520, 340), bild(stein('L', b), 1040, 520, 340)];
  return {
    form: 'JN', richtig: stimmt, kurz: 'Die Eule sagt: Das sind zwei gleiche Teile, nur gedreht. Stimmt das?',
    async vor(s, e) {
      s.stelle(szene(zweites));
      await e.sag('Die Eule sagt: Das sind zwei gleiche Teile, nur gedreht. Stimmt das?');
    },
    async nach(s, e) {
      await e.sag('Ich drehe das rechte Teil zurück.');
      s.stelle(szene(drehe(zweites, 4 - k)));
      await s.warte(500);
      await e.sag(stimmt ? 'Jetzt sehen beide gleich aus. Das stimmt.' : 'Das rechte Teil ist anders herum, wie im Spiegel. Das stimmt nicht.');
    },
  };
};

// ---------- G2 Der Größe nach ordnen: Türme und Kuscheltiere

const OBEN = 470; // hier stehen die Dinge durcheinander
const UNTEN = 810; // hier stellt das Kind sie der Größe nach auf
const KLOTZ = [96, 52];
// Ein Turm aus n Klötzen, der auf der Linie y steht.
const turm = (n, x, y, tippbar = false) => ({
  bild: Array.from({ length: n }, (_, i) => `<rect x="3" y="${(n - 1 - i) * KLOTZ[1] + 2}" width="${KLOTZ[0]}" height="${KLOTZ[1] - 3}" rx="7" fill="${BUNT[i % 2 ? 1 : 0]}" ${RAND}/>`).join(''),
  x: x - KLOTZ[0] / 2 - 3, y: y - n * KLOTZ[1], g: 1, b: KLOTZ[0] + 6, h: n * KLOTZ[1] + 2, tippbar,
});
// Ein Kuscheltier in der Größe n (1 bis 5), das auf der Linie y steht.
const tier = (id) => (n, x, y, tippbar = false) => {
  const g = 0.4 + n * 0.15;
  return { bild: figur(id), x: x - 100 * g, y: y - 232 * g, g, b: 200, h: 240, tippbar };
};
const xIn = (n, i, abstand) => 800 + (i - (n - 1) / 2) * abstand;
const marke = (x) => ({ bild: '<rect x="6" y="4" width="108" height="12" rx="6" fill="#fff" opacity=".85"/>', x: x - 60, y: UNTEN, g: 1, b: 120, h: 20, tippbar: false });

export function ordne({ zeichne, groessen, hoechstens, abstand, auftrag, einstieg, lob, wort }) {
  return ({ zufall: z, figurId }) => {
    const mal = zeichne(figurId);
    const sorten = mische(z, groessen).slice(0, zw(z, 3, hoechstens));
    const richtig = [...sorten].sort((a, b) => a - b);
    const n = sorten.length;
    // gestellt: Nummern (in sorten) der Dinge, die schon unten stehen, in ihrer Reihenfolge.
    const szene = (gestellt) => [
      ...sorten.map((g, i) => (gestellt.includes(i) ? null : mal(g, xIn(n, i, abstand), OBEN, true))).filter(Boolean),
      ...sorten.map((_, i) => marke(xIn(n, i, abstand))),
      ...gestellt.map((i, platz) => mal(sorten[i], xIn(n, platz, abstand), UNTEN)),
    ];
    const reihe = sorten.map((_, i) => i).sort((a, b) => sorten[a] - sorten[b]);
    return {
      form: 'H', kurz: auftrag,
      async vor(s, e) {
        s.stelle(szene([]));
        await e.sag(`${einstieg} ${auftrag}`);
      },
      async tu(s) {
        const gestellt = [];
        while (gestellt.length < n) {
          s.stelle(szene(gestellt));
          const offen = sorten.map((_, i) => i).filter((i) => !gestellt.includes(i));
          s.tipp = offen.indexOf(reihe.find((i) => !gestellt.includes(i)));
          gestellt.push(offen[await s.waehleDing({ leuchten: false })]);
        }
        s.stelle(szene(gestellt));
        await s.warte(400);
        return gestellt.every((i, k) => sorten[i] === richtig[k]);
      },
      async zeige(s, e) {
        for (let k = 1; k <= n; k += 1) {
          s.stelle(szene(reihe.slice(0, k)));
          await e.sag(k === 1 ? `Zuerst ${wort[0]}.` : k === n ? `Zuletzt ${wort[1]}.` : 'Dann der nächste.');
        }
      },
      async nach(s, e, ok) {
        s.stelle(szene(reihe));
        await e.sag(ok ? `Ja. ${lob}` : `Schau: ${lob}`);
      },
    };
  };
}

fragen['G2·Ma'] = ordne({
  zeichne: () => turm, groessen: [1, 2, 3, 4, 5], hoechstens: 4, abstand: 260,
  einstieg: 'Die Eule hat Türme gebaut.',
  auftrag: 'Stell die Türme der Größe nach auf. Tipp immer den kleinsten an, der noch oben steht.',
  lob: 'Vom kleinsten Turm zum größten.', wort: ['der kleinste', 'der größte'],
});

const KUSCHELTIER = (figurId) => tier(figurId === 'baer' ? 'hase' : 'baer');
fragen['G2·An'] = ordne({
  zeichne: KUSCHELTIER, groessen: [1, 2, 3, 4, 5], hoechstens: 3, abstand: 330,
  einstieg: 'Die Kuscheltiere wollen der Größe nach sitzen.',
  auftrag: 'Stell die Kuscheltiere der Größe nach auf. Tipp immer das kleinste an, das noch oben sitzt.',
  lob: 'Vom kleinsten Kuscheltier zum größten.', wort: ['das kleinste', 'das größte'],
});

fragen['G2·Er'] = ({ zufall: z }) => {
  const hoehen = mische(z, [1, 2, 3, 4, 5, 6]).slice(0, 3);
  const hoch = muenze(z);
  const richtig = hoehen.indexOf((hoch ? Math.max : Math.min)(...hoehen));
  const frage = hoch ? 'Welcher Turm ist der höchste?' : 'Welcher Turm ist der niedrigste?';
  return {
    form: 'A3', richtig, kurz: `${frage} Tipp ihn an.`,
    waehle: (s) => s.waehleDing(),
    async vor(s, e) {
      s.stelle(hoehen.map((n, i) => turm(n, xIn(3, i, 330), 720, true)));
      await e.sag(`Die Eule hat drei Türme gebaut. ${frage} Tipp ihn an.`);
    },
    async nach(s, e, ok) {
      s.leuchteDing(richtig, true);
      await e.sag(`${ok ? 'Ja. ' : ''}Dieser Turm ist der ${hoch ? 'höchste' : 'niedrigste'}.`);
    },
  };
};

fragen['G2·Pr'] = ({ zufall: z }) => {
  const sortiert = mische(z, [1, 2, 3, 4, 5, 6]).slice(0, 4).sort((a, b) => a - b);
  const stimmt = muenze(z);
  const stelle = zw(z, 0, 2);
  const reihe = sortiert.map((n, i) => (stimmt ? n : i === stelle ? sortiert[i + 1] : i === stelle + 1 ? sortiert[i - 1] : n));
  return {
    form: 'JN', richtig: stimmt, kurz: 'Die Eule hat die Türme der Größe nach aufgestellt. Ist es richtig?',
    async vor(s, e) {
      s.stelle(reihe.map((n, i) => turm(n, xIn(4, i, 240), 760)));
      await e.sag('Die Eule hat die Türme der Größe nach aufgestellt. Ist es richtig?');
    },
    async nach(s, e) {
      if (!stimmt) {
        s.leuchteDing(stelle, true);
        s.leuchteDing(stelle + 1, true);
      }
      await e.sag(stimmt ? 'Vom kleinsten Turm zum größten. Das ist richtig.' : 'Diese zwei Türme sind vertauscht. Das ist nicht richtig.');
    },
  };
};

// ---------- G5 Mit Klötzen messen

const U = 100; // Länge eines Klotzes
const links = (n) => 800 - (n * U) / 2;
// Eine Bank (oder ein Tisch) von n Klötzen Länge; y ist die Linie, auf der die Klötze liegen.
const moebel = (n, y, tisch = false) => ({
  bild: `<rect x="14" y="${tisch ? 34 : 58}" width="20" height="${tisch ? 96 : 72}" rx="6" fill="#A87C48"/><rect x="${n * U - 34}" y="${tisch ? 34 : 58}" width="20" height="${tisch ? 96 : 72}" rx="6" fill="#A87C48"/>
    <rect y="${tisch ? 6 : 34}" width="${n * U}" height="30" rx="10" fill="#C99A5B"/>`,
  x: links(n), y: y - 130, g: 1, b: n * U, h: 130, tippbar: false,
});
const klotz = (x, y, breite = U, farbe = BUNT[0]) => ({ bild: `<rect x="2" y="2" width="${breite - 4}" height="56" rx="8" fill="${farbe}" ${RAND}/>`, x, y, g: 1, b: breite, h: 60, tippbar: false });
const kloetze = (k, n, y, breite = U) => Array.from({ length: k }, (_, i) => klotz(links(n) + i * breite, y, breite, breite === U ? BUNT[0] : BUNT[4]));
// Klötze mit Lücken: k Klötze über die Länge von n verteilt.
const mitLuecken = (k, n, y) => Array.from({ length: k }, (_, i) => klotz(links(n) + (i * (n - 1) * U) / (k - 1), y));
const KISTE = { bild: `<rect x="10" y="50" width="180" height="100" rx="14" fill="#C99A5B"/><rect x="10" y="50" width="180" height="26" rx="10" fill="#A87C48"/><rect x="34" y="10" width="76" height="46" rx="8" fill="${BUNT[0]}" ${RAND}/><rect x="96" y="22" width="76" height="46" rx="8" fill="${BUNT[0]}" ${RAND}/>`, x: 700, y: 610, g: 1, b: 200, h: 160 };
const lang = (n) => `${zahl(n)} Klötze lang`;
const MESS = 470; // auf dieser Linie liegen die Klötze

async function zaehleKloetze(s, e, n, y = MESS) {
  for (let i = 1; i <= n; i += 1) {
    s.stelle([moebel(n, y), ...kloetze(i, n, y)]);
    await e.sag(zahl(i));
  }
}

fragen['G5·Ma'] = ({ zufall: z }) => {
  const n = zw(z, 3, 7);
  const szene = (k) => [moebel(n, MESS), ...kloetze(k, n, MESS), KISTE];
  return {
    form: 'H', kurz: 'Leg Klötze an die Bank, von einem Ende bis zum anderen. Dann tipp auf den Daumen.',
    async vor(s, e) {
      s.stelle(szene(0));
      await e.sag('Wie lang ist die Bank? Tipp auf die Kiste. Leg Klötze an die Bank, von einem Ende bis zum anderen. Dann tipp auf den Daumen.');
    },
    async tu(s) {
      let k = 0;
      for (;;) {
        s.stelle(szene(k));
        if (k < n) s.tipp = szene(k).length - 1; // die Kiste
        if ((await s.waehleDing({ leuchten: false, fertig: true })) === null) break;
        k = Math.min(k + 1, n + 2);
      }
      return k === n;
    },
    async zeige(s, e) {
      await zaehleKloetze(s, e, n);
      await e.sag(`Von einem Ende bis zum anderen. Die Bank ist ${lang(n)}.`);
    },
    async nach(s, e, ok) {
      if (!ok) await zaehleKloetze(s, e, n);
      else s.stelle([moebel(n, MESS), ...kloetze(n, n, MESS)]);
      await e.sag(`${ok ? 'Ja. ' : ''}Die Bank ist ${lang(n)}.`);
    },
  };
};

fragen['G5·Er'] = ({ zufall: z }) => {
  const n = zw(z, 3, 7);
  return {
    form: 'A3', ...optionen(n, [n - 1, n + 1]), kurz: 'Wie viele Klötze lang ist die Bank?',
    async vor(s, e) {
      s.stelle([moebel(n, 560), ...kloetze(n, n, 560)]);
      await e.sag('Die Klötze liegen an der Bank. Wie viele Klötze lang ist die Bank?');
    },
    async nach(s, e, ok) {
      if (!ok) await zaehleKloetze(s, e, n, 560);
      await e.sag(`${ok ? 'Ja. ' : ''}Die Bank ist ${lang(n)}.`);
    },
  };
};

fragen['G5·Pr'] = ({ zufall: z }) => {
  const n = zw(z, 4, 7);
  const stimmt = muenze(z);
  const k = stimmt ? n : n >= 6 ? n - 2 : n - 1; // mit Lücken gelegt, also zu wenige
  return {
    form: 'JN', richtig: stimmt, kurz: `Die Eule hat gemessen: ${zahl(k)} Klötze. Stimmt das?`,
    async vor(s, e) {
      s.stelle([moebel(n, 560), ...(stimmt ? kloetze(n, n, 560) : mitLuecken(k, n, 560))]);
      await e.sag(`Die Eule hat die Bank gemessen: ${zahl(k)} Klötze. Stimmt das?`);
    },
    async nach(s, e) {
      if (!stimmt) {
        await e.sag('Zwischen den Klötzen sind Lücken. So misst man nicht richtig.');
        await zaehleKloetze(s, e, n, 560);
      }
      await e.sag(stimmt ? `Kein Klotz fehlt, und es gibt keine Lücke. ${gross(zahl(n))} Klötze. Das stimmt.` : `Ohne Lücken sind es ${zahl(n)} Klötze. Das stimmt nicht.`);
    },
  };
};

// Antwortkarten für weniger, gleich viele, mehr: oben so viele Klötze wie an der Bank, darunter die Antwort.
function mengenkarte(n, m) {
  const g = Math.min(30, 176 / Math.max(n, m));
  const reihe = (k, y, farbe) => Array.from({ length: k }, (_, i) => `<rect x="${12 + i * g}" y="${y}" width="${g - 3}" height="${g - 3}" rx="4" fill="${farbe}"/>`).join('');
  return reihe(n, 84, '#B8C2CC') + reihe(m, 132, BUNT[0]);
}

fragen['G5·Vo'] = ({ zufall: z }) => {
  const grosseKloetze = muenze(z);
  const n = grosseKloetze ? eins(z, [4, 6]) : zw(z, 3, 5);
  const m = grosseKloetze ? n / 2 : n + zw(z, 1, 2); // so viele Klötze braucht es wirklich
  const karten = [Math.max(1, n - 2), n, n + 2].map((k) => ({ bild: mengenkarte(n, k), gross: true }));
  const frage = grosseKloetze
    ? `Die Bank ist ${lang(n)}. Jetzt nimmt die Eule größere Klötze. Braucht sie davon weniger, gleich viele oder mehr?`
    : `Die Bank ist ${lang(n)}. Der Tisch ist länger. Braucht er weniger Klötze, gleich viele oder mehr?`;
  const oben = [moebel(n, 490), ...kloetze(n, n, 490)];
  const unten = (k) => (grosseKloetze ? [moebel(n, 740), ...kloetze(k, n, 740, 2 * U)] : [moebel(m, 740, true), ...kloetze(k, m, 740)]);
  return {
    form: 'A3', richtig: grosseKloetze ? 0 : 2, karten, kurz: frage,
    async vor(s, e) {
      s.stelle([...oben, ...unten(grosseKloetze ? 1 : 0)]);
      await e.sag(frage);
    },
    async nach(s, e) {
      for (let i = 1; i <= m; i += 1) {
        s.stelle([...oben, ...unten(i)]);
        await e.sag(zahl(i));
      }
      await e.sag(grosseKloetze
        ? `Von den großen Klötzen braucht sie nur ${zahl(m)}. Das sind weniger.`
        : `Der Tisch ist ${lang(m)}. Das sind mehr.`);
    },
  };
};

export const KANN = Object.keys(fragen);

// Baut eine Frage. ctx: { raum, zufall, kind (Bild der Figur), figurId }
export function erzeuge(name, ctx) {
  return fragen[name]({ zufall: Math.random, ...ctx });
}

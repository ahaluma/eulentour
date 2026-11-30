// Die Fragen am Teich im Park (docs/situationen.md, Ort 7; docs/fragen.md).
// Aufbau jeder Frage wie beim Picknick (js/orte/picknick.js).
// Enten zählen, verteilen und wegfliegen lassen; Stöcke vergleichen; ein Weg mit Schritten und einer Abzweigung.
import { ding } from '../bilder.js';
import { zahl, gross } from '../sprache.js';
import { zw, muenze, anzahl, optionen, rechnung, zeigeAnzahl } from './picknick.js';
import { fragen as spielplatz } from './spielplatz.js';
import { leihe } from './wuerfelspiel.js';
import { ordne } from './bauecke.js';

const fragen = {};

function mische(z, liste) {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = zw(z, 0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const enten = (n) => (n === 1 ? 'eine Ente' : `${zahl(n)} Enten`);
const TEICH = ['teich'];
const BUCHTEN = ['teich', 'teller'];

// ---------- Z6 Enten zählen

fragen['Z6·Er'] = ({ zufall: z, raum }) => {
  const n = anzahl(z, raum);
  return {
    form: 'A3', ...optionen(n), kurz: 'Wie viele Enten sind auf dem Teich?',
    async vor(s, e) {
      s.zeigeMoebel(TEICH);
      s.lege('korb', n, { wackel: 26, zufall: z, slots: mische(z, [...Array(12).keys()]) });
      await e.sag('Die Enten schwimmen auf dem Teich. Wie viele Enten sind auf dem Teich?');
    },
    async nach(s, e, ok) {
      s.zeigeMoebel(TEICH);
      await zeigeAnzahl(s, e, ok, 'korb', n);
    },
  };
};

fragen['Z6·An'] = ({ zufall: z, raum }) => {
  const n = anzahl(z, raum);
  return {
    form: 'A3', ...optionen(n), kurz: 'Wo ist ein Bild mit genauso vielen?',
    async vor(s, e) {
      s.zeigeMoebel(TEICH);
      s.lege('reihe', n);
      await e.sag('Die Enten schwimmen in einer Reihe. Wo ist ein Bild mit genauso vielen?');
    },
    async nach(s, e, ok) {
      s.zeigeMoebel(TEICH);
      await zeigeAnzahl(s, e, ok, 'reihe', n);
    },
  };
};

// ---------- Z14 Zerlegen: Enten auf zwei Buchten, zwei verschiedene Arten

async function zurueck(s) {
  for (const p of ['eule', 'kind']) while (s.auf(p).length) await s.gib(p, 'korb', 1);
}

fragen['Z14·An'] = ({ zufall: z, raum }) => {
  const n = { 3: 3, 5: zw(z, 4, 5), 10: zw(z, 6, 10) }[raum];
  const lage = (s) => [s.auf('eule').length, s.auf('kind').length];
  const gilt = (s) => s.auf('korb').length === 0 && lage(s).every((x) => x >= 1);
  const auftrag = 'Verteil alle Enten auf die zwei Buchten. Dann tipp auf den Daumen.';
  return {
    form: 'H', kurz: auftrag,
    async vor(s, e) {
      s.zeigeMoebel(BUCHTEN);
      s.lege('korb', n);
      await e.sag(`${gross(enten(n))}. Wie können sie sich auf die zwei Buchten verteilen? ${auftrag}`);
    },
    async tu(s, e) {
      await s.verteile('korb', ['eule', 'kind']);
      if (!gilt(s)) return false;
      const [a, b] = lage(s);
      await e.sag(`${gross(zahl(a))} und ${zahl(b)}. Zeig noch eine andere Art.`);
      await zurueck(s);
      await s.verteile('korb', ['eule', 'kind']);
      return gilt(s) && lage(s)[0] !== a;
    },
    async zeige(s, e) {
      for (const a of [1, 2]) {
        await zurueck(s);
        await s.gib('korb', 'eule', a);
        await s.gib('korb', 'kind', n - a);
        await e.sag(`${gross(zahl(a))} und ${zahl(n - a)} sind ${zahl(n)}.${a === 1 ? ' Und noch eine andere Art.' : ''}`);
      }
    },
    async nach(s, e, ok) {
      s.zeigeMoebel(BUCHTEN);
      if (ok) {
        const [a, b] = lage(s);
        await e.sag(`Ja, ${zahl(a)} und ${zahl(b)} sind auch ${zahl(n)}.`);
        return;
      }
      await zurueck(s);
      await s.gib('korb', 'eule', 1);
      await s.gib('korb', 'kind', n - 1);
      await e.sag(`Schau: Eins und ${zahl(n - 1)} sind ${zahl(n)}.`);
      await s.gib('kind', 'eule', 1);
      await e.sag(`Und zwei und ${zahl(n - 2)} sind auch ${zahl(n)}.`);
    },
  };
};

// ---------- Z16 und Z17: Enten landen und fliegen weg

fragen['Z16·Er'] = ({ zufall: z, raum }) => {
  const r = rechnung(z, 'Z16', raum);
  return {
    form: 'A3', ...optionen(r.ergebnis, [r.start, r.k, r.ergebnis + 1]), kurz: 'Wie viele Enten sind jetzt auf dem Teich?',
    async vor(s, e) {
      s.zeigeMoebel(TEICH);
      s.lege('korb', r.start);
      await e.sag(`${r.start === 1 ? 'Eine Ente schwimmt' : `${gross(zahl(r.start))} Enten schwimmen`} auf dem Teich. ${gross(zahl(r.k))} landen dazu.`);
      for (const k of s.lege('korb', r.k)) s.leuchte(k, true);
      await s.warte(900);
      s.leuchteAlle('korb', false);
      await e.sag('Wie viele Enten sind jetzt auf dem Teich?');
    },
    async nach(s, e, ok) {
      s.zeigeMoebel(TEICH);
      await zeigeAnzahl(s, e, ok, 'korb', r.ergebnis);
    },
  };
};

fragen['Z17·Er'] = ({ zufall: z, raum }) => {
  const r = rechnung(z, 'Z17', raum);
  return {
    form: 'A3', ...optionen(r.ergebnis, [r.start, r.k, r.ergebnis + 1]), kurz: 'Wie viele Enten sind noch auf dem Teich?',
    async vor(s, e) {
      s.zeigeMoebel(TEICH);
      s.lege('korb', r.start);
      await e.sag(`${gross(zahl(r.start))} Enten schwimmen auf dem Teich. ${r.k === 1 ? 'Eine fliegt' : `${gross(zahl(r.k))} fliegen`} weg.`);
      await s.iss('korb', r.k, [1500, 60]);
      await e.sag('Wie viele Enten sind noch auf dem Teich?');
    },
    async nach(s, e, ok) {
      s.zeigeMoebel(TEICH);
      await zeigeAnzahl(s, e, ok, 'korb', r.ergebnis);
    },
  };
};

// Die Vögel auf dem Zaun gibt es schon am Spielplatz; hier steht der Zaun am Teich.
fragen['Z17·An'] = leihe(spielplatz['Z17·An'], ['zaun']);

// ---------- Z11 Ordnungszahlen: Küken hinter der Mama

const KUEKEN = [
  { farbe: '#F7D154', rand: '#D9A441', das: 'Das gelbe Küken' },
  { farbe: '#FFFFFF', rand: '#AEBBC7', das: 'Das weiße Küken' },
  { farbe: '#B98F58', rand: '#8A6248', das: 'Das braune Küken' },
  { farbe: '#5B6472', rand: '#2F3440', das: 'Das dunkle Küken' },
];
const kueken = (k, r) => ding('ente', r, k.farbe, k.rand);

fragen['Z11·Er'] = ({ zufall: z }) => {
  const reihe = mische(z, KUEKEN); // reihe[0] schwimmt gleich hinter der Mama
  const [stelle, wort] = [[0, 'erste'], [1, 'zweite'], [2, 'dritte'], [3, 'letzte']][zw(z, 0, 3)];
  const karten = mische(z, [reihe[stelle], ...mische(z, reihe.filter((_, i) => i !== stelle)).slice(0, 2)]);
  const frage = `Welches Küken ist das ${wort} hinter der Mama?`;
  const szene = [
    { bild: `<g transform="translate(110 110)">${ding('ente', 86)}</g>`, x: 1060, y: 500, g: 1, b: 220, h: 220, tippbar: false },
    ...reihe.map((k, i) => ({ bild: `<g transform="translate(70 70)">${kueken(k, 48)}</g>`, x: 880 - i * 150, y: 570, g: 1, b: 140, h: 140, tippbar: false })),
  ];
  return {
    form: 'A3', richtig: karten.indexOf(reihe[stelle]), kurz: frage,
    karten: karten.map((k) => ({ bild: `<g transform="translate(92 124)">${kueken(k, 70)}</g>` })),
    async vor(s, e) {
      s.zeigeMoebel(TEICH);
      s.stelle(szene);
      await e.sag(`Die Küken schwimmen hinter der Mama her. ${frage}`);
    },
    async nach(s, e, ok) {
      s.zeigeMoebel(TEICH);
      s.leuchteDing(stelle + 1, true);
      await e.sag(`${ok ? 'Ja. ' : ''}${reihe[stelle].das} ist das ${wort}.`);
    },
  };
};

// ---------- G1 Länge direkt vergleichen: zwei Stöcke

const ROT = { farbe: '#E0485B', der: 'der rote Stock', gross: 'Der rote Stock' };
const BLAU = { farbe: '#2E7DD1', der: 'der blaue Stock', gross: 'Der blaue Stock' };
const DICK = 40;
// Ein Stock, der bei x beginnt und in der Höhe y liegt.
const stock = (st, laenge, x, y, tippbar = false) => ({
  bild: `<rect y="4" width="${laenge}" height="${DICK}" rx="${DICK / 2}" fill="#000" opacity=".1"/><rect width="${laenge}" height="${DICK}" rx="${DICK / 2}" fill="${st.farbe}"/><rect x="14" y="8" width="${laenge - 28}" height="8" rx="4" fill="#fff" opacity=".3"/>`,
  x, y: y - DICK / 2, g: 1, b: laenge, h: DICK + 4, tippbar,
});
const LINIE = { bild: '<path d="M4 0 V330" stroke="#fff" stroke-width="8" stroke-dasharray="18 14" stroke-linecap="round"/>', x: 396, y: 400, g: 1, b: 8, h: 330, tippbar: false };
const ZEILE = [500, 640];
const ANFANG = 400;

// Zwei Stöcke: wer oben liegt, wie lang sie sind und welcher länger ist.
function zweiStoecke(z) {
  const farben = mische(z, [ROT, BLAU]);
  const kurz = zw(z, 4, 7) * 60;
  const laengen = mische(z, [kurz, kurz + zw(z, 1, 3) * 60]);
  const laenger = laengen[0] > laengen[1] ? 0 : 1;
  const szene = (versatz = [0, 0], tippbar = false) => [0, 1].map((i) => stock(farben[i], laengen[i], ANFANG + versatz[i], ZEILE[i], tippbar));
  return { farben, laengen, laenger, szene };
}

fragen['G1·Er'] = ({ zufall: z }) => {
  const p = zweiStoecke(z);
  return {
    form: 'A2', dinge: true, richtig: p.laenger, kurz: 'Welcher Stock ist länger? Tipp ihn an.',
    async vor(s, e) {
      s.stelle([...p.szene([0, 0], true), LINIE]);
      await e.sag('Am Ufer liegen zwei Stöcke. Welcher Stock ist länger? Tipp ihn an.');
    },
    async nach(s, e, ok) {
      s.leuchteDing(p.laenger, true);
      await e.sag(`${ok ? 'Ja. ' : ''}${p.farben[p.laenger].gross} ist länger. Er ragt weiter hinaus.`);
    },
  };
};

fragen['G1·Pr'] = ({ zufall: z }) => {
  const p = zweiStoecke(z);
  const sagt = zw(z, 0, 1);
  // Manchmal liegt der kürzere weiter rechts, dann trügt der Schein.
  const versatz = [0, 0];
  if (muenze(z)) versatz[1 - p.laenger] = Math.abs(p.laengen[0] - p.laengen[1]) + 60;
  return {
    form: 'JN', richtig: sagt === p.laenger, kurz: `Die Eule sagt: ${p.farben[sagt].gross} ist länger. Stimmt das?`,
    async vor(s, e) {
      s.stelle(p.szene(versatz));
      await e.sag(`Die Eule sagt: ${p.farben[sagt].gross} ist länger. Stimmt das?`);
    },
    async nach(s, e) {
      s.stelle([...p.szene(), LINIE]);
      s.leuchteDing(p.laenger, true);
      await e.sag(`Beide fangen jetzt an derselben Stelle an. ${p.farben[p.laenger].gross} ist länger. ${sagt === p.laenger ? 'Das stimmt.' : 'Das stimmt nicht.'}`);
    },
  };
};

fragen['G1·Ma'] = ({ zufall: z }) => {
  const p = zweiStoecke(z);
  const SCHRITT = 90;
  const start = mische(z, [[0, 1], [1, 0], [0, 2], [2, 0], [1, 2], [2, 1]])[0];
  const szene = (lage, tippbar = true) => [...p.szene(lage.map((k) => k * SCHRITT), tippbar), LINIE];
  return {
    form: 'H', kurz: 'Tipp einen Stock an, dann rutscht er. Leg beide so, dass sie an derselben Stelle anfangen. Dann tipp auf den Daumen.',
    async vor(s, e) {
      s.stelle(szene(start));
      await e.sag('Welcher Stock ist länger? So sieht man es schlecht. Tipp einen Stock an, dann rutscht er. Leg beide so, dass sie an derselben Stelle anfangen. Dann tipp auf den Daumen.');
    },
    async tu(s) {
      const lage = [...start];
      for (;;) {
        s.stelle(szene(lage));
        if (lage[0] !== lage[1]) s.tipp = lage[0] > lage[1] ? 0 : 1; // der Stock, der weiter rechts anfängt
        const wahl = await s.waehleDing({ leuchten: false, fertig: true });
        if (wahl === null) break;
        lage[wahl] = (lage[wahl] + 2) % 3; // ein Stück nach links, vom Anfang wieder nach rechts
      }
      return lage[0] === lage[1];
    },
    async zeige(s, e) {
      s.stelle(szene([0, 0], false));
      await e.sag('Beide Stöcke fangen an der Linie an.');
    },
    async nach(s, e, ok) {
      s.stelle(szene([0, 0], false));
      s.leuchteDing(p.laenger, true);
      await e.sag(`${ok ? 'Ja. ' : 'Schau: '}Beide fangen an derselben Stelle an. Jetzt sieht man es: ${p.farben[p.laenger].gross} ist länger.`);
    },
  };
};

// Der Bach fließt von oben nach unten; die Stöcke liegen links davon.
const BACH = [900, 250]; // linkes Ufer und Breite
const bach = { bild: `<rect width="${BACH[1]}" height="470" rx="30" fill="#9FD3EA"/><path d="M60 80 q30 -14 60 0 M130 250 q30 -14 60 0 M50 400 q30 -14 60 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>`, x: BACH[0], y: 380, g: 1, b: BACH[1], h: 470, tippbar: false };

fragen['G1·Vo'] = ({ zufall: z }) => {
  const farben = mische(z, [ROT, BLAU]);
  const richtig = zw(z, 0, 1);
  const laengen = [0, 1].map((i) => (i === richtig ? BACH[1] + 100 : BACH[1] - zw(z, 1, 2) * 50));
  // Vorher liegen beide versetzt am Ufer, der kürzere weiter rechts.
  const vorher = [0, 1].map((i) => stock(farben[i], laengen[i], i === richtig ? 420 : 420 + zw(z, 2, 4) * 40, ZEILE[i], true));
  const drueber = [0, 1].map((i) => stock(farben[i], laengen[i], BACH[0] - 50, ZEILE[i]));
  return {
    form: 'A2', dinge: true, richtig, kurz: 'Welcher Stock reicht über den Bach? Tipp ihn an.',
    async vor(s, e) {
      s.stelle([...vorher, bach]);
      await e.sag('Die Eule will über den Bach. Welcher Stock reicht über den Bach? Tipp ihn an.');
    },
    async nach(s, e, ok) {
      s.stelle([bach, ...drueber]);
      s.leuchteDing(1 + richtig, true);
      await e.sag(`${ok ? 'Ja. ' : 'Wir probieren es aus. '}${farben[richtig].gross} reicht über den Bach. ${farben[1 - richtig].gross} ist zu kurz.`);
    },
  };
};

// ---------- G2 Stöcke der Länge nach ordnen (wie die Türme in der Bauecke)

const stehend = (n, x, y, tippbar = false) => ({
  bild: `<rect x="17" width="36" height="${n * 50}" rx="18" fill="#A87C48"/><rect x="24" y="12" width="8" height="${n * 50 - 24}" rx="4" fill="#fff" opacity=".25"/>`,
  x: x - 35, y: y - n * 50, g: 1, b: 70, h: n * 50, tippbar,
});
fragen['G2·Ma'] = ordne({
  zeichne: () => stehend, groessen: [1, 2, 3, 4, 5], hoechstens: 5, abstand: 200,
  einstieg: 'Wir haben Stöcke gesammelt.',
  auftrag: 'Stell die Stöcke der Länge nach auf: vom kürzesten zum längsten. Tipp immer den kürzesten an, der noch oben steht.',
  lob: 'Vom kürzesten Stock zum längsten.', wort: ['der kürzeste', 'der längste'],
});

// ---------- G5 Messen mit Schritten

const SPUR = '<ellipse cx="30" cy="34" rx="15" ry="24" fill="#8A6248" opacity=".75"/><circle cx="16" cy="8" r="6" fill="#8A6248" opacity=".75"/><circle cx="30" cy="4" r="6" fill="#8A6248" opacity=".75"/><circle cx="44" cy="8" r="6" fill="#8A6248" opacity=".75"/>';

fragen['G5·An'] = ({ zufall: z }) => {
  const n = zw(z, 3, 8);
  const laenge = n * 110;
  const x0 = 800 - laenge / 2;
  const weg = { bild: `<rect width="${laenge + 40}" height="150" rx="40" fill="#E8D5B5"/>`, x: x0 - 20, y: 555, g: 1, b: laenge + 40, h: 150, tippbar: false };
  // Die Spuren zeigen in Laufrichtung nach rechts, abwechselnd linker und rechter Fuß.
  const spuren = Array.from({ length: n }, (_, i) => ({ bild: `<g transform="rotate(90 30 30)">${SPUR}</g>`, x: x0 + i * 110 + 25, y: i % 2 ? 640 : 580, g: 1, b: 60, h: 60, tippbar: false }));
  return {
    form: 'A3', ...optionen(n, [n - 1, n + 1]), kurz: 'Wie viele Schritte ist der Weg lang?',
    async vor(s, e) {
      s.stelle([weg, ...spuren]);
      await e.sag('Die Eule ist über den Sand gelaufen. Wie viele Schritte ist der Weg lang?');
    },
    async nach(s, e, ok) {
      if (!ok) {
        for (let i = 1; i <= n; i += 1) {
          s.leuchteDing(i, true);
          await e.sag(zahl(i));
        }
      }
      await e.sag(`${ok ? 'Ja. ' : ''}Der Weg ist ${zahl(n)} Schritte lang.`);
    },
  };
};

// ---------- R3 Links und rechts: Der Weg teilt sich

const WEG = { bild: '<path d="M400 520 V300 M400 300 Q400 200 250 150 L120 110 M400 300 Q400 200 550 150 L680 110" fill="none" stroke="#E8D5B5" stroke-width="110" stroke-linecap="round" stroke-linejoin="round"/>', x: 400, y: 330, g: 1, b: 800, h: 540, tippbar: false };
const ZIEL = '<circle cx="70" cy="70" r="60" fill="#FFD23F" opacity=".4"/><circle cx="70" cy="70" r="60" fill="none" stroke="#FFD23F" stroke-width="7" stroke-dasharray="16 12"/>';
const ziel = (i) => ({ bild: ZIEL, x: [520, 1080][i] - 70, y: 440 - 70, g: 1, b: 140, h: 140 });
const SEITE = ['links', 'rechts'];

fragen['R3·An'] = ({ zufall: z, kind }) => {
  const richtig = zw(z, 0, 1);
  const figur = (x, y) => ({ bild: kind, x: x - 100, y: y - 210, g: 1, tippbar: false });
  const auftrag = `Bieg hier ${SEITE[richtig]} ab. Tipp auf den Weg.`;
  return {
    form: 'H', kurz: auftrag,
    async vor(s, e) {
      // Die Ziele liegen über dem Weg, damit man sie sieht und antippen kann.
      s.stelle([WEG, figur(800, 800), ziel(0), ziel(1)]);
      await e.sag(`Wir gehen spazieren. Der Weg teilt sich. ${auftrag}`);
    },
    async tu(s) {
      const wahl = (await s.waehleDing({ leuchten: false })) - 2;
      s.stelle([WEG, figur([520, 1080][wahl], 460)]);
      await s.warte(500);
      return wahl === richtig;
    },
    async zeige(s, e) {
      s.stelle([WEG, figur([520, 1080][richtig], 460)]);
      await e.sag(`Hier geht es nach ${SEITE[richtig]}.`);
    },
    async nach(s, e, ok) {
      s.stelle([WEG, figur([520, 1080][richtig], 460)]);
      await e.sag(ok ? `Ja, das ist ${SEITE[richtig]}.` : `Schau: Hier ist ${SEITE[richtig]}.`);
    },
  };
};

export const KANN = Object.keys(fragen);

// Baut eine Frage. ctx: { raum, zufall, kind (Bild der Figur), figurId }
export function erzeuge(name, ctx) {
  return fragen[name]({ zufall: Math.random, ...ctx });
}

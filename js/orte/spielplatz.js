// Die Fragen auf dem Spielplatz (docs/situationen.md, Ort 3; docs/fragen.md).
// Aufbau jeder Frage wie beim Picknick (js/orte/picknick.js).
// Neu hier: das Hüpfkästchen als gerade Zahlenbahn (E19), die Reihe an der Rutsche,
// die Wippe, Bank und Zaun als Reihe mit zehn Plätzen.
import { figur, dingBild, maus, FARBEN as F } from '../bilder.js';
import { zahl, gross } from '../sprache.js';
import { zw, muenze, optionen, rechnung, zeigeAnzahl } from './picknick.js';

export const fragen = {};

function mische(z, liste) {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = zw(z, 0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Die anderen Tiere auf dem Spielplatz: die Spielfiguren außer der eigenen. [wer, wen]
const TIERE = {
  dino: ['der Dino', 'den Dino'], baer: ['der Bär', 'den Bären'], hase: ['der Hase', 'den Hasen'],
  katze: ['die Katze', 'die Katze'], roboter: ['der Roboter', 'den Roboter'], einhorn: ['das Einhorn', 'das Einhorn'],
};
const andere = (z, figurId, n) => mische(z, Object.keys(TIERE).filter((id) => id !== figurId)).slice(0, n);
const wer = (id) => TIERE[id][0];
const artikel = (id) => wer(id).split(' ')[0];

// ---------- Z11 Ordnungszahlen: die Reihe an der Rutsche

const BODEN = 792;
const RUTSCHE = { bild: `<path d="M24 400 V70 M70 400 V70" stroke="#8E9BA8" stroke-width="12" stroke-linecap="round"/><path d="M24 130 H70 M24 190 H70 M24 250 H70 M24 310 H70 M24 370 H70" stroke="#8E9BA8" stroke-width="10"/><rect x="10" y="56" width="90" height="18" rx="8" fill="#8E9BA8"/><path d="M92 66 Q150 80 190 250 Q214 350 262 380" fill="none" stroke="#F25F5C" stroke-width="30" stroke-linecap="round"/><path d="M10 56 V10 H100 V56" fill="none" stroke="#8E9BA8" stroke-width="10" stroke-linejoin="round"/>`, x: 1010, y: BODEN - 400, g: 1, b: 270, h: 400, tippbar: false };
const SCHAUKEL = { bild: `<path d="M20 400 L90 20 L160 400 M90 20 H250 M250 20 L180 400 M250 20 L320 400" fill="none" stroke="#8E9BA8" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M150 20 V290 M210 20 V290" stroke="${F.tinte}" stroke-width="5" opacity=".6"/><rect x="134" y="286" width="92" height="18" rx="8" fill="#F28C28"/>`, x: 320, y: BODEN - 400, g: 1, b: 340, h: 400, tippbar: false };
// Plätze in der Reihe, der vorderste zuerst.
const AN_RUTSCHE = [930, 780, 630, 480];
const AN_SCHAUKEL = [720, 860, 1000, 1140];
const TIER_G = 0.62;
const tier = (id, x, tippbar = false) => ({ bild: figur(id), x: x - 100 * TIER_G, y: BODEN - 240 * TIER_G, g: TIER_G, tippbar });
const STELLE = `<ellipse cx="60" cy="30" rx="54" ry="24" fill="${F.leuchten}" opacity=".35"/><ellipse cx="60" cy="30" rx="54" ry="24" fill="none" stroke="${F.leuchten}" stroke-width="6" stroke-dasharray="14 10"/>`;
const stelle = (x) => ({ bild: STELLE, x: x - 78, y: BODEN - 58, g: 1.3, b: 120, h: 60 });
const ORD = ['Erste', 'Zweite', 'Dritte', 'Vierte'];
const ORD_STELLE = ['erste', 'zweite', 'dritte', 'vierte'];

function reihe(z, figurId, plaetze, geraet) {
  const tiere = andere(z, figurId, 4);
  return {
    tiere,
    zeige: (s) => s.stelle([geraet, ...tiere.map((id, i) => tier(id, plaetze[i]))]),
    leuchte: (s, i) => s.leuchteDing(i + 1, true),
  };
}

// Fragt nach dem Ersten, einem mittleren oder dem Letzten und antwortet mit drei Tierkarten.
function werIst(plaetze, geraet, einstieg, stellen) {
  return ({ zufall: z, figurId }) => {
    const r = reihe(z, figurId, plaetze, geraet);
    const stelleNr = stellen[zw(z, 0, stellen.length - 1)];
    const wort = stelleNr === 3 ? 'Letzte' : ORD[stelleNr];
    const karten = mische(z, [stelleNr, ...mische(z, [0, 1, 2, 3].filter((i) => i !== stelleNr)).slice(0, 2)]);
    const frage = geraet === SCHAUKEL ? `Wer ist als ${wort}r dran?` : `Wer ist der ${wort} in der Reihe?`;
    return {
      form: 'A3', richtig: karten.indexOf(stelleNr), kurz: frage,
      karten: karten.map((i) => ({ bild: figur(r.tiere[i]) })),
      async vor(s, e) {
        r.zeige(s);
        await e.sag(`${einstieg} ${frage}`);
      },
      async nach(s, e, ok) {
        r.leuchte(s, stelleNr);
        const id = r.tiere[stelleNr];
        await e.sag(`${ok ? 'Ja, ' : ''}${ok ? wer(id) : gross(wer(id))} ist ${artikel(id)} ${wort}.`);
      },
    };
  };
}

fragen['Z11·Er'] = werIst(AN_RUTSCHE, RUTSCHE, 'Die Tiere stehen an der Rutsche an.', [0, 1, 2, 3]);
fragen['Z11·An'] = werIst(AN_SCHAUKEL, SCHAUKEL, 'Die Tiere warten an der Schaukel.', [0, 3, 3]);

fragen['Z11·Pr'] = ({ zufall: z, figurId }) => {
  const r = reihe(z, figurId, AN_RUTSCHE, RUTSCHE);
  const ist = zw(z, 0, 3);
  const sagt = muenze(z) ? ist : (ist + zw(z, 1, 3)) % 4;
  const id = r.tiere[ist];
  const satz = (nr) => `${gross(wer(id))} ist ${artikel(id)} ${ORD[nr]}.`;
  return {
    form: 'JN', richtig: sagt === ist, kurz: `Die Eule sagt: ${satz(sagt)} Stimmt das?`,
    async vor(s, e) {
      r.zeige(s);
      r.leuchte(s, ist);
      await e.sag(`Die Tiere stehen an der Rutsche an. Die Eule sagt: ${satz(sagt)} Stimmt das?`);
    },
    async nach(s, e) {
      await e.sag(`${satz(ist)} ${sagt === ist ? 'Das stimmt.' : 'Das stimmt nicht.'}`);
    },
  };
};

fragen['Z11·Ma'] = ({ zufall: z, figurId }) => {
  const [id] = andere(z, figurId, 1);
  const ziel = zw(z, 0, 3);
  const auftrag = `Stell ${TIERE[id][1]} an die ${ORD_STELLE[ziel]} Stelle.`;
  const zeigeTier = (s, nr) => s.stelle([RUTSCHE, ...AN_RUTSCHE.map((x, i) => (i === nr ? tier(id, x) : { ...stelle(x), tippbar: false }))]);
  return {
    form: 'H', kurz: auftrag,
    async vor(s, e) {
      s.stelle([RUTSCHE, ...AN_RUTSCHE.map((x) => stelle(x)), { bild: figur(id), x: 700 - 100 * TIER_G, y: 250, g: TIER_G, tippbar: false }]);
      s.leuchteDing(5, true);
      await e.sag(`Vorn ist die Leiter. ${auftrag}`);
    },
    async tu(s) {
      const wahl = (await s.waehleDing({ leuchten: false })) - 1;
      zeigeTier(s, wahl);
      await s.warte(500);
      return wahl === ziel;
    },
    async zeige(s, e) {
      zeigeTier(s, ziel);
      await e.sag(`Das ist die ${ORD_STELLE[ziel]} Stelle.`);
    },
    async nach(s, e, ok) {
      zeigeTier(s, ziel);
      await e.sag(ok ? `Ja, das ist die ${ORD_STELLE[ziel]} Stelle.` : `Schau: Das ist die ${ORD_STELLE[ziel]} Stelle.`);
    },
  };
};

// ---------- Z16 Dazutun und Z17 Wegnehmen in einer anderen Lage: Bank und Zaun

const sitzen = (n, was) => (n === 1 ? `${was[0]} sitzt` : `${gross(zahl(n))} ${was[1]} sitzen`);
const KINDER = ['Ein Kind', 'Kinder'];
const VOEGEL = ['Ein Vogel', 'Vögel'];

fragen['Z16·An'] = ({ zufall: z, raum }) => {
  const r = rechnung(z, 'Z16', raum);
  return {
    form: 'A3', ...optionen(r.ergebnis, [r.start, r.k, r.ergebnis + 1]), kurz: 'Wie viele sitzen jetzt auf der Bank?',
    async vor(s, e) {
      s.zeigeMoebel(['bank']);
      s.lege('reihe', r.start);
      s.lege('korb', r.k);
      await e.sag(`${sitzen(r.start, KINDER)} auf der Bank. ${gross(zahl(r.k))} kommen dazu.`);
      await s.gib('korb', 'reihe', r.k);
      await e.sag('Wie viele sitzen jetzt auf der Bank?');
    },
    async nach(s, e, ok) {
      s.zeigeMoebel(['bank']);
      await zeigeAnzahl(s, e, ok, 'reihe', r.ergebnis);
    },
  };
};

fragen['Z17·An'] = ({ zufall: z, raum }) => {
  const r = rechnung(z, 'Z17', raum);
  return {
    form: 'A3', ...optionen(r.ergebnis, [r.start, r.k, r.ergebnis + 1]), kurz: 'Wie viele Vögel sitzen noch auf dem Zaun?',
    async vor(s, e) {
      s.zeigeMoebel(['zaun']);
      s.lege('reihe', r.start, { art: 'vogel' });
      await e.sag(`${sitzen(r.start, VOEGEL)} auf dem Zaun. ${r.k === 1 ? 'Einer fliegt' : `${gross(zahl(r.k))} fliegen`} weg.`);
      await s.iss('reihe', r.k, [1500, 60]);
      await e.sag('Wie viele Vögel sitzen noch auf dem Zaun?');
    },
    async nach(s, e, ok) {
      s.zeigeMoebel(['zaun']);
      await zeigeAnzahl(s, e, ok, 'reihe', r.ergebnis);
    },
  };
};

// ---------- Z10 Zahlenbahn: das Hüpfkästchen

fragen['Z10·Ma'] = ({ zufall: z }) => {
  const m = zw(z, 1, 4);
  const n = zw(z, 1, 10 - m - 1);
  return {
    form: 'H', kurz: `Du hast ${zahl(m)} gewürfelt. Geh ${m === 1 ? 'ein Feld' : `${zahl(m)} Felder`} weiter.`,
    soll: () => n + m,
    async vor(s, e) {
      s.zeigeBahn({ kind: n });
      s.zeigeKarten([{ punkte: m }]);
      await e.sag(`Du stehst auf der ${gross(zahl(n))}. Du hast ${zahl(m)} gewürfelt. Geh ${m === 1 ? 'ein Feld' : `${zahl(m)} Felder`} weiter.`);
    },
    async tu(s) {
      return (await s.geheAufBahn('kind')) === n + m;
    },
    async zeige(s, e) {
      await s.huepfe('kind', m);
      await e.sag(`Jetzt stehst du auf der ${gross(zahl(n + m))}.`);
    },
    async nach(s, e, ok) {
      if (!ok) {
        s.stelleStein('kind', n);
        await s.warte(500);
        await s.huepfe('kind', m);
      }
      s.leuchteFeld(n + m, true);
      await e.sag(ok ? `Ja, du stehst auf der ${gross(zahl(n + m))}.` : `So landest du auf der ${gross(zahl(n + m))}.`);
    },
  };
};

function zweiAufDerBahn(z) {
  const a = zw(z, 1, 9);
  let b = zw(z, 1, 9);
  if (b === a) b = a + 1;
  return muenze(z) ? { eule: a, kind: b } : { eule: b, kind: a };
}

fragen['Z10·Er'] = ({ zufall: z }) => {
  const wo = zweiAufDerBahn(z);
  const vorn = wo.eule > wo.kind ? 'eule' : 'kind';
  return {
    form: 'A2', richtig: vorn, kurz: 'Wer ist weiter vorn, du oder die Eule?',
    waehle: (s) => s.waehleStein(),
    async vor(s, e) {
      s.zeigeBahn(wo);
      await e.sag('Wir hüpfen zur Fahne. Wer ist weiter vorn, du oder die Eule?');
    },
    async nach(s, e, ok) {
      s.leuchteStein(vorn, true);
      await e.sag(`${ok ? 'Ja. ' : ''}${vorn === 'eule' ? 'Die Eule ist' : 'Du bist'} weiter vorn, auf der ${gross(zahl(wo[vorn]))}.`);
    },
  };
};

fragen['Z10·An'] = ({ zufall: z }) => {
  const wo = zweiAufDerBahn(z);
  const hinten = wo.eule < wo.kind ? 'eule' : 'kind';
  return {
    form: 'A2', richtig: hinten, kurz: 'Wer muss noch weiter hüpfen bis zur Fahne?',
    waehle: (s) => s.waehleStein(),
    async vor(s, e) {
      s.zeigeBahn(wo);
      await e.sag('Bei der Fahne ist das Ziel. Wer muss noch weiter hüpfen bis zur Fahne, du oder die Eule?');
    },
    async nach(s, e, ok) {
      s.leuchteStein(hinten, true);
      await e.sag(`${ok ? 'Ja. ' : ''}${hinten === 'eule' ? 'Die Eule muss' : 'Du musst'} noch weiter hüpfen.`);
    },
  };
};

fragen['Z10·Vo'] = ({ zufall: z }) => {
  const m = zw(z, 1, 4);
  const n = zw(z, 1, 10 - m);
  return {
    form: 'A3', ...optionen(n + m, [n + m + 1, n + m - 1]), kurz: `Die Eule steht auf der ${gross(zahl(n))} und würfelt ${zahl(m)}. Wo wird sie landen?`,
    async vor(s, e) {
      s.zeigeBahn({ eule: n });
      await e.sag(`Die Eule steht auf der ${gross(zahl(n))} und würfelt ${zahl(m)}. Wo wird sie landen?`);
    },
    async nach(s, e) {
      await s.huepfe('eule', m);
      s.leuchteFeld(n + m, true);
      await e.sag(`Sie landet auf der ${gross(zahl(n + m))}.`);
    },
  };
};

fragen['Z10·Pr'] = ({ zufall: z }) => {
  const m = zw(z, 1, 4);
  const n = zw(z, 1, 10 - m - 1);
  const geht = muenze(z) ? m : m + 1;
  return {
    form: 'JN', richtig: geht === m, kurz: `Die Eule sollte ${m === 1 ? 'ein Feld' : `${zahl(m)} Felder`} weiter gehen. Ist sie richtig gegangen?`,
    async vor(s, e) {
      s.zeigeBahn({ eule: n });
      s.leuchteFeld(n, true);
      s.zeigeKarten([{ punkte: m }]);
      await e.sag(`Die Eule steht auf der ${gross(zahl(n))} und würfelt ${zahl(m)}.`);
      await s.huepfe('eule', geht, false);
      await e.sag('Ist sie richtig gegangen?');
    },
    async nach(s, e) {
      s.stelleStein('eule', n);
      await s.warte(500);
      await s.huepfe('eule', m);
      s.leuchteFeld(n, false);
      s.leuchteFeld(n + m, true);
      await e.sag(`Sie muss auf der ${gross(zahl(n + m))} stehen. ${geht === m ? 'Das stimmt.' : 'Sie ist eins zu weit gegangen.'}`);
    },
  };
};

// ---------- Z20 Ziffern: Die Eule ruft eine Zahl

export const ziffer = (n) => `<text x="100" y="190" font-size="${n === 10 ? 150 : 200}" font-weight="700" text-anchor="middle" fill="${F.tinte}" font-family="system-ui, sans-serif">${n}</text>`;
export const AEHNLICH = { 1: [7, 4], 2: [5, 7], 3: [8, 5], 4: [1, 9], 5: [2, 3], 6: [9, 8], 7: [1, 2], 8: [3, 6], 9: [6, 4], 10: [1, 8] };

fragen['Z20·An'] = ({ zufall: z }) => {
  const n = zw(z, 1, 10);
  const zahlen = mische(z, [n, ...AEHNLICH[n]]);
  return {
    form: 'A3', richtig: zahlen.indexOf(n), kurz: `Welches Feld ist die ${gross(zahl(n))}?`,
    karten: zahlen.map((k) => ({ bild: ziffer(k) })),
    async vor(s, e) {
      s.zeigeBahn({});
      await e.sag(`Die Eule ruft: Spring auf die ${gross(zahl(n))}! Welches Feld ist die ${gross(zahl(n))}?`);
    },
    async nach(s, e, ok) {
      s.leuchteFeld(n, true);
      await e.sag(`${ok ? 'Ja, das' : 'Das'} ist die ${gross(zahl(n))}.`);
    },
  };
};

// ---------- G3 Gewicht vergleichen: die Wippe

const SCHWER = ['baer', 'dino', 'roboter'];
const LEICHT = {
  maus: { name: 'die Maus', bild: `<g transform="translate(110 196) scale(1.7)">${maus()}</g>` },
  vogel: { name: 'der Vogel', bild: `<g transform="translate(0 76)">${dingBild('vogel', 70)}</g>` },
};
const ENDE = [520, 1080];

// neigung: -1 links unten, 0 waagerecht, 1 rechts unten
function wippe(neigung) {
  return { bild: `<path d="M330 150 L290 220 H370 Z" fill="#8E9BA8"/><rect x="10" y="134" width="640" height="20" rx="10" fill="#F28C28" transform="rotate(${neigung * 8} 330 144)"/>`, x: 800 - 330, y: BODEN - 220, g: 1, b: 660, h: 220, tippbar: false };
}

function paar(z, figurId) {
  const schwer = mische(z, SCHWER.filter((id) => id !== figurId))[0];
  const leicht = muenze(z) ? 'maus' : 'vogel';
  const seite = zw(z, 0, 1); // Seite des Schweren
  const name = [null, null];
  name[seite] = wer(schwer);
  name[1 - seite] = LEICHT[leicht].name;
  // Bilder der beiden Tiere: auf der Wippe (neigung gesetzt) oder daneben auf dem Boden.
  const tiere = (neigung, tippbar) => [0, 1].map((i) => {
    const fuss = neigung == null ? BODEN : BODEN - 86 + (i === 0 ? -1 : 1) * neigung * 40;
    const x = neigung == null ? [430, 1170][i] : ENDE[i];
    return i === seite
      ? { bild: figur(schwer), x: x - 100 * 0.8, y: fuss - 240 * 0.8, g: 0.8, tippbar }
      : { bild: LEICHT[leicht].bild, x: x - 100 * 0.7, y: fuss - 240 * 0.7, g: 0.7, tippbar };
  });
  const neigung = seite === 0 ? -1 : 1;
  return { seite, name, tiere, neigung };
}

fragen['G3·Er'] = ({ zufall: z, figurId }) => {
  const p = paar(z, figurId);
  return {
    form: 'A2', dinge: true, richtig: p.seite, kurz: 'Wer ist schwerer?',
    async vor(s, e) {
      s.stelle([...p.tiere(p.neigung, true), wippe(p.neigung)]);
      await e.sag(`${gross(p.name[0])} und ${p.name[1]} wippen. Wer ist schwerer?`);
    },
    async nach(s, e, ok) {
      s.leuchteDing(p.seite, true);
      await e.sag(`${ok ? 'Ja. ' : ''}${gross(p.name[p.seite])} ist unten. ${gross(p.name[p.seite])} ist schwerer.`);
    },
  };
};

fragen['G3·Vo'] = ({ zufall: z, figurId }) => {
  const p = paar(z, figurId);
  return {
    form: 'A2', dinge: true, richtig: p.seite, kurz: 'Welche Seite geht runter?',
    async vor(s, e) {
      s.stelle([...p.tiere(null, true), wippe(0)]);
      await e.sag(`Gleich setzen sich ${p.name[0]} und ${p.name[1]} auf die Wippe. Welche Seite geht runter?`);
    },
    async nach(s, e, ok) {
      s.stelle([...p.tiere(p.neigung, false), wippe(p.neigung)]);
      s.leuchteDing(p.seite, true);
      await e.sag(`${ok ? 'Ja. ' : ''}${gross(p.name[p.seite])} ist schwerer. Diese Seite geht runter.`);
    },
  };
};

fragen['G3·Pr'] = ({ zufall: z, figurId }) => {
  const p = paar(z, figurId);
  const stimmt = muenze(z);
  const [a, b] = stimmt ? [p.seite, 1 - p.seite] : [1 - p.seite, p.seite];
  const satz = `${gross(p.name[a])} ist schwerer als ${p.name[b]}.`;
  return {
    form: 'JN', richtig: stimmt, kurz: `Die Eule sagt: ${satz} Stimmt das?`,
    async vor(s, e) {
      s.stelle([...p.tiere(p.neigung, false), wippe(p.neigung)]);
      await e.sag(`Die Eule sagt: ${satz} Stimmt das?`);
    },
    async nach(s, e) {
      s.leuchteDing(p.seite, true);
      await e.sag(`${gross(p.name[p.seite])} ist unten. ${gross(p.name[p.seite])} ist schwerer. ${stimmt ? 'Das stimmt.' : 'Das stimmt nicht.'}`);
    },
  };
};

// ---------- G1 Größe und G4 Inhalt in einer anderen Lage

fragen['G1·An'] = ({ zufall: z, figurId }) => {
  const tiere = andere(z, figurId, 2);
  const richtig = zw(z, 0, 1);
  const g = (i) => (i === richtig ? 1.25 : 0.95);
  return {
    form: 'A2', dinge: true, richtig, kurz: `Wer ist größer, ${wer(tiere[0])} oder ${wer(tiere[1])}?`,
    async vor(s, e) {
      s.stelle(tiere.map((id, i) => ({ bild: figur(id), x: [620, 980][i] - 100 * g(i), y: BODEN - 240 * g(i), g: g(i) })));
      await e.sag(`Die Tiere stellen sich nebeneinander. Wer ist größer, ${wer(tiere[0])} oder ${wer(tiere[1])}?`);
    },
    async nach(s, e, ok) {
      s.leuchteDing(richtig, true);
      await e.sag(`${ok ? 'Ja, ' : ''}${ok ? wer(tiere[richtig]) : gross(wer(tiere[richtig]))} ist größer.`);
    },
  };
};

const EIMER = `<path d="M40 70 Q100 -10 160 70" fill="none" stroke="#8E9BA8" stroke-width="8"/><path d="M30 70 H170 L150 230 H50 Z" fill="#2E7DD1"/><ellipse cx="100" cy="70" rx="70" ry="16" fill="#E8D5B5"/><path d="M52 120 L60 200" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".4"/>`;

fragen['G4·An'] = ({ zufall: z }) => {
  const richtig = zw(z, 0, 1);
  const g = (i) => (i === richtig ? 1.2 : 0.7);
  return {
    form: 'A2', dinge: true, richtig, kurz: 'Mit welchem Eimer füllen wir den Sandkasten schneller?',
    async vor(s, e) {
      s.stelle([0, 1].map((i) => ({ bild: EIMER, x: [600, 1000][i] - 100 * g(i), y: BODEN - 20 - 240 * g(i), g: g(i) })));
      await e.sag('Der Sandkasten soll voll werden. Mit welchem Eimer füllen wir ihn schneller?');
    },
    async nach(s, e, ok) {
      s.leuchteDing(richtig, true);
      await e.sag(`${ok ? 'Ja. ' : ''}In den großen Eimer passt mehr Sand. Mit ihm geht es schneller.`);
    },
  };
};

// ---------- R1 und R2 Lage in einer anderen Szene: Die Maus hat sich versteckt

const an = (x, y) => `<g transform="translate(${x} ${y})">${maus()}</g>`;
const BANK = `<rect x="110" y="170" width="14" height="92" fill="#A87C48"/><rect x="266" y="170" width="14" height="92" fill="#A87C48"/><rect x="90" y="156" width="210" height="20" rx="8" fill="#C99A5B"/>`;
const EIMER_HINTEN = `<ellipse cx="352" cy="196" rx="44" ry="11" fill="#1F5FA6"/>`;
const EIMER_VORN = `<path d="M308 196 Q352 212 396 196 L384 262 H320 Z" fill="#2E7DD1"/>`;
const busch = (x) => `<circle cx="${x}" cy="196" r="62" fill="#8CC66B"/><circle cx="${x - 44}" cy="226" r="40" fill="#8CC66B"/><circle cx="${x + 44}" cy="226" r="40" fill="#8CC66B"/><circle cx="${x - 16}" cy="176" r="8" fill="#F27FA8"/><circle cx="${x + 26}" cy="206" r="8" fill="#F27FA8"/>`;

const LAGEN = {
  R1: {
    auf: { wo: 'auf der Bank', ort: [195, 126] },
    unter: { wo: 'unter der Bank', ort: [195, 236] },
    neben: { wo: 'neben der Bank', ort: [46, 236] },
    in: { wo: 'im Eimer', ort: [352, 182] },
  },
  R2: {
    hinter: { wo: 'hinter dem Busch', ort: [100, 118] },
    zwischen: { wo: 'zwischen den Büschen', ort: [205, 236] },
    vor: { wo: 'vor dem Busch', ort: [310, 244] },
  },
};

function ecke(id, lage) {
  const m = lage ? an(...LAGEN[id][lage].ort) : '';
  if (id === 'R1') return `${BANK}${EIMER_HINTEN}${lage === 'in' ? m : ''}${EIMER_VORN}${lage && lage !== 'in' ? m : ''}`;
  return `${lage === 'hinter' ? m : ''}${busch(100)}${busch(310)}${lage && lage !== 'hinter' ? m : ''}`;
}

const G = 2.1;
const ECKE = [380, BODEN - 262 * G];
const bild = (id, lage) => ({ bild: ecke(id, lage), x: ECKE[0], y: ECKE[1], g: G, b: 400, h: 300, tippbar: false });
const ZONE = `<circle cx="40" cy="40" r="34" fill="${F.leuchten}" opacity=".35"/><circle cx="40" cy="40" r="34" fill="none" stroke="${F.leuchten}" stroke-width="6" stroke-dasharray="14 10"/>`;
const zone = ([x, y]) => ({ bild: ZONE, x: ECKE[0] + x * G - 80, y: ECKE[1] + y * G - 80, g: 2, b: 80, h: 80 });

for (const id of ['R1', 'R2']) {
  const L = LAGEN[id];
  const namen = Object.keys(L);
  fragen[`${id}·An`] = ({ zufall: z }) => {
    const ziel = namen[zw(z, 0, namen.length - 1)];
    return {
      form: 'H', kurz: `Such die Maus. Sie ist ${L[ziel].wo}.`,
      async vor(s, e) {
        s.stelle([bild(id, null), ...namen.map((n) => zone(L[n].ort))]);
        await e.sag(`Die Maus hat sich versteckt. Such die Maus. Sie ist ${L[ziel].wo}.`);
      },
      async tu(s) {
        const wahl = namen[(await s.waehleDing({ leuchten: false })) - 1];
        if (wahl === ziel) s.stelle([bild(id, ziel)]);
        return wahl === ziel;
      },
      async zeige(s, e) {
        s.stelle([bild(id, ziel)]);
        await e.sag(`Da ist die Maus, ${L[ziel].wo}.`);
      },
      async nach(s, e, ok) {
        s.stelle([bild(id, ziel)]);
        await e.sag(ok ? `Ja, da ist die Maus, ${L[ziel].wo}.` : `Schau: Da ist die Maus, ${L[ziel].wo}.`);
      },
    };
  };
}

export const KANN = Object.keys(fragen);

// Baut eine Frage. ctx: { raum, zufall, kind (Bild der Figur), figurId (die eigene Figur) }
export function erzeuge(name, ctx) {
  return fragen[name]({ zufall: Math.random, ...ctx });
}

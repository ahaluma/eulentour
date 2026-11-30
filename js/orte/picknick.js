// Die Fragen des Picknicks (docs/situationen.md, Ort 1; docs/fragen.md).
// Jeder Eintrag baut aus Zahlenraum und Zufall eine Frage:
//   form      H (Handlung), A3 (drei Karten), A2 (zwei Teller), JN (Ja/Nein)
//   vor       die Eule stellt die Lage her und fragt
//   kurz      die Frage in Kurzform, zum Wiederholen
//   richtig   die richtige Antwort (A3: Nummer der Karte, A2: Platz, JN: wahr/falsch)
//   tu        nur H: wartet auf das Kind und meldet, ob es stimmt
//   zeige     nur H: die Eule macht es vor (E31)
//   nach      Rückmeldung; bei Fehlern zeigt die Eule die Lösung (E18)
import { figur } from '../bilder.js';
import { zahl, kekse, gross } from '../sprache.js';

const BEREICH = { 3: [1, 3], 5: [2, 5], 10: [4, 10] };
const zw = (z, a, b) => a + Math.floor(z() * (b - a + 1));
const muenze = (z) => z() < 0.5;

function anzahl(z, raum, { min = 1, max = 10 } = {}) {
  const [a, b] = BEREICH[raum];
  return zw(z, Math.max(a, min), Math.max(Math.max(a, min), Math.min(b, max)));
}

// Drei Karten: die richtige Zahl und zwei typische Fehler (docs/fragen.md).
export function optionen(richtig, typischeFehler = []) {
  const werte = [richtig];
  for (const f of [...typischeFehler, richtig + 1, richtig - 1, richtig + 2, richtig - 2]) {
    if (werte.length === 3) break;
    if (f >= 1 && f <= 10 && !werte.includes(f)) werte.push(f);
  }
  werte.sort((a, b) => a - b);
  return { karten: werte.map((punkte) => ({ punkte })), richtig: werte.indexOf(richtig) };
}

// ---------- Rückmeldungen

async function zeigeAnzahl(s, e, ok, platz, n) {
  s.decke(platz, false);
  if (ok) {
    await e.sag(`Ja, ${zahl(n)}.`);
  } else {
    await s.zaehle(platz);
    await e.sag(`Es sind ${zahl(n)}.`);
  }
}

async function pruefeAnzahl(s, e, platz, n, stimmt, zaehlen = true) {
  s.decke(platz, false);
  if (zaehlen) await s.zaehle(platz);
  await e.sag(`${gross(zahl(n))}. ${stimmt ? 'Das stimmt.' : 'Das stimmt nicht.'}`);
}

// Bringt einen Platz auf n Kekse, mit dem Vorrat als Gegenstück.
async function richte(s, platz, n, vorrat) {
  while (s.auf(platz).length > n) await s.gib(platz, vorrat, 1);
  while (s.auf(platz).length < n && s.auf(vorrat).length) await s.gib(vorrat, platz, 1);
}

async function zeigeHandlung(s, e, ok, platz, n, vorrat) {
  if (ok) {
    await e.sag(`Ja, ${zahl(n)}.`);
    return;
  }
  await richte(s, platz, n, vorrat);
  await s.zaehle(platz);
  await e.sag(`So sind es ${zahl(n)}.`);
}

const fragen = {};

// ---------- Z1 Mengen grob vergleichen

function deutlich(z) {
  const [wenig, viel] = [[1, 3], [1, 4], [2, 5], [2, 6], [3, 7], [3, 8]][zw(z, 0, 5)];
  return muenze(z) ? { eule: viel, kind: wenig, mehr: 'eule' } : { eule: wenig, kind: viel, mehr: 'kind' };
}

fragen['Z1·Er'] = ({ zufall: z }) => {
  const m = deutlich(z);
  return {
    form: 'A2', richtig: m.mehr, kurz: 'Wo sind mehr Kekse?',
    async vor(s, e) {
      s.lege('eule', m.eule);
      s.lege('kind', m.kind);
      await e.sag('Wo sind mehr Kekse?');
    },
    async nach(s, e, ok) {
      s.leuchtePlatz(m.mehr, true);
      await e.sag(ok ? 'Ja, hier sind mehr.' : 'Schau, hier sind mehr.');
    },
  };
};

fragen['Z1·Pr'] = ({ zufall: z }) => {
  const m = deutlich(z);
  const seite = muenze(z) ? 'eule' : 'kind';
  return {
    form: 'JN', richtig: seite === m.mehr, kurz: 'Sind hier mehr? Stimmt das?',
    async vor(s, e) {
      s.lege('eule', m.eule);
      s.lege('kind', m.kind);
      s.leuchtePlatz(seite, true);
      await e.sag('Die Eule sagt: Hier sind mehr. Stimmt das?');
    },
    async nach(s, e) {
      s.leuchtePlatz(seite, false);
      s.leuchtePlatz(m.mehr, true);
      await e.sag(`Hier sind mehr. ${seite === m.mehr ? 'Das stimmt.' : 'Das stimmt nicht.'}`);
    },
  };
};

fragen['Z1·Ma'] = ({ zufall: z }) => {
  const eule = zw(z, 1, 3);
  return {
    form: 'H', kurz: 'Mach, dass du mehr Kekse hast als die Eule.',
    async vor(s, e) {
      s.lege('eule', eule);
      s.lege('korb', 8);
      s.leuchtePlatz('kind', true);
      await e.sag('Mach, dass du mehr Kekse hast als die Eule.');
    },
    async tu(s) {
      await s.schiebe('korb', 'kind');
      return s.auf('kind').length > eule;
    },
    async zeige(s, e) {
      await s.gib('korb', 'kind', eule + 2);
      await e.sag('Jetzt hast du mehr.');
    },
    async nach(s, e, ok) {
      s.leuchtePlatz('kind', false);
      if (!ok) await richte(s, 'kind', eule + 2, 'korb');
      await e.sag(ok ? 'Ja, du hast mehr.' : 'Schau, jetzt hast du mehr.');
    },
  };
};

// ---------- Z2 Kleine Mengen auf einen Blick

fragen['Z2·Er'] = ({ zufall: z }) => {
  const n = zw(z, 1, 3);
  return {
    form: 'A3', karten: [1, 2, 3].map((punkte) => ({ punkte })), richtig: n - 1, kurz: 'Wie viele waren es?',
    async vor(s, e) {
      await e.sag('Schau genau!');
      s.lege('eule', n);
      await s.warte(1000);
      s.decke('eule');
      await e.sag('Wie viele waren es?');
    },
    nach: (s, e, ok) => zeigeAnzahl(s, e, ok, 'eule', n),
  };
};

fragen['Z2·Pr'] = ({ zufall: z }) => {
  const n = zw(z, 1, 3);
  const sagt = muenze(z) ? n : [1, 2, 3].filter((x) => x !== n)[zw(z, 0, 1)];
  return {
    form: 'JN', richtig: sagt === n, kurz: `Die Eule sagt: ${zahl(sagt)}. Stimmt das?`,
    async vor(s, e) {
      await e.sag('Schau genau!');
      s.lege('eule', n);
      await s.warte(1000);
      s.decke('eule');
      await e.sag(`Die Eule hat ganz kurz geschaut. Sie sagt: ${zahl(sagt)}. Stimmt das?`);
    },
    nach: (s, e) => pruefeAnzahl(s, e, 'eule', n, sagt === n, false),
  };
};

// ---------- Z3 Zahlwortreihe

const reihe = (z, raum) => ({ 3: 3, 5: 5, 10: zw(z, 7, 10) }[raum]);

fragen['Z3·Ma'] = ({ zufall: z, raum }) => {
  const n = reihe(z, raum);
  return {
    form: 'H', kurz: 'Tipp bei jeder Zahl einen Keks an.',
    async vor(s, e) {
      s.lege('korb', n);
      await e.sag('Wir zählen zusammen. Tipp bei jeder Zahl einen Keks an.');
    },
    async tu(s) {
      const r = await s.tippeImTakt('korb', n);
      return r.tipps === n && r.markiert === n;
    },
    async zeige(s) {
      await s.zaehle('korb');
    },
    async nach(s, e, ok) {
      for (const k of s.auf('korb')) s.markiere(k, false);
      if (!ok) await s.zaehle('korb');
      await e.sag(ok ? `Ja, bis ${zahl(n)}.` : `So zählen wir bis ${zahl(n)}.`);
    },
  };
};

fragen['Z3·Pr'] = ({ zufall: z, raum }) => {
  const n = reihe(z, raum);
  const stimmt = muenze(z);
  const luecke = zw(z, 1, n - 1); // ab hier lässt die Eule eine Zahl aus
  const folge = Array.from({ length: n }, (_, i) => (stimmt || i < luecke ? i + 1 : i + 2));
  return {
    form: 'JN', richtig: stimmt, kurz: 'Hat die Eule richtig gezählt?',
    async vor(s, e) {
      s.lege('korb', n);
      await e.sag('Hör gut zu.');
      await s.zaehle('korb', { folge });
      await e.sag('Hat die Eule richtig gezählt?');
    },
    async nach(s, e) {
      await s.zaehle('korb');
      await e.sag(stimmt ? 'Die Eule hat richtig gezählt.' : 'Die Eule hat eine Zahl ausgelassen.');
    },
  };
};

// ---------- Z4 Eins-zu-eins zählen

fragen['Z4·Ma'] = ({ zufall: z, raum }) => {
  const n = anzahl(z, raum, { min: raum === 10 ? 6 : 2 });
  return {
    form: 'H', kurz: 'Tipp jeden Keks einmal an.',
    async vor(s, e) {
      s.lege('korb', n, { wackel: 16, zufall: z });
      await e.sag('Tipp jeden Keks einmal an. Ich zähle mit.');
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
      await e.sag(ok ? `Ja, ${kekse(n, 'wer')}.` : `Jeden nur einmal. Es sind ${zahl(n)}.`);
    },
  };
};

fragen['Z4·Pr'] = ({ zufall: z, raum }) => {
  const n = anzahl(z, raum, { min: raum === 10 ? 6 : 2 });
  const fehler = muenze(z) ? null : muenze(z) ? 'aus' : 'doppelt';
  const stelle = zw(z, 0, n - 1);
  return {
    form: 'JN', richtig: fehler === null, kurz: 'Hat die Eule jeden einmal gezählt?',
    async vor(s, e) {
      const liste = s.lege('korb', n, { wackel: 16, zufall: z });
      await e.sag('Die Eule zählt.');
      let wort = 0;
      for (let i = 0; i < n; i += 1) {
        if (fehler === 'aus' && i === stelle) continue;
        const mal = fehler === 'doppelt' && i === stelle ? 2 : 1;
        for (let j = 0; j < mal; j += 1) {
          wort += 1;
          s.markiere(liste[i], true);
          s.leuchte(liste[i], true);
          await e.sag(zahl(wort));
          s.leuchte(liste[i], false);
        }
      }
      await e.sag('Hat sie jeden einmal gezählt?');
    },
    async nach(s, e) {
      for (const k of s.auf('korb')) s.markiere(k, false);
      await s.zaehle('korb');
      await e.sag(fehler === null ? 'Jeden einmal. Das stimmt.' : fehler === 'aus' ? 'Die Eule hat einen ausgelassen.' : 'Die Eule hat einen zweimal gezählt.');
    },
  };
};

// ---------- Z5 Anzahl geben

fragen['Z5·Ma'] = ({ zufall: z, raum, n: fest }) => {
  const n = fest ?? anzahl(z, raum, { min: { 3: 2, 5: 4, 10: 6 }[raum], max: 9 });
  return {
    form: 'H', kurz: `Gib der Eule ${kekse(n)}.`,
    async vor(s, e) {
      s.lege('korb', Math.min(12, n + 3));
      s.leuchtePlatz('eule', true);
      await e.sag(`Die Eule hat Hunger. Gib ihr ${kekse(n)}.`);
    },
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

fragen['Z5·Pr'] = ({ zufall: z, raum }) => {
  const n = anzahl(z, raum, { min: 2, max: 9 });
  const gibt = muenze(z) ? n : n + (muenze(z) ? 1 : -1);
  return {
    form: 'JN', richtig: gibt === n, kurz: `Sind das ${kekse(n, 'wer')}? Stimmt das?`,
    async vor(s, e) {
      s.lege('korb', Math.min(12, n + 2));
      await e.sag(`Die Eule gibt dir ${kekse(n)}.`);
      await s.gib('korb', 'kind', gibt);
      await e.sag('Stimmt das?');
    },
    nach: (s, e) => pruefeAnzahl(s, e, 'kind', gibt, gibt === n),
  };
};

// ---------- Z6 Anzahl bestimmen

fragen['Z6·Er'] = ({ zufall: z, raum }) => {
  const n = anzahl(z, raum);
  return {
    form: 'A3', ...optionen(n), kurz: 'Wie viele Kekse sind auf dem Teller?',
    async vor(s, e) {
      s.lege('eule', n);
      s.leuchteAlle('eule', true);
      await e.sag('Wie viele Kekse sind auf dem Teller?');
    },
    async nach(s, e, ok) {
      s.leuchteAlle('eule', false);
      await zeigeAnzahl(s, e, ok, 'eule', n);
    },
  };
};

fragen['Z6·Pr'] = ({ zufall: z, raum }) => {
  const n = anzahl(z, raum, { min: 2 });
  const sagt = muenze(z) ? n : n + (muenze(z) && n < 10 ? 1 : -1);
  const stelle = zw(z, 0, n - 1);
  return {
    form: 'JN', richtig: sagt === n, kurz: `Die Eule hat gezählt: ${zahl(sagt)}. Stimmt das?`,
    async vor(s, e) {
      const liste = s.lege('eule', n);
      await e.sag('Die Eule zählt.');
      let wort = 0;
      for (let i = 0; i < n; i += 1) {
        if (sagt < n && i === stelle) continue; // einen übersehen
        const mal = sagt > n && i === stelle ? 2 : 1; // einen doppelt
        for (let j = 0; j < mal; j += 1) {
          wort += 1;
          s.leuchte(liste[i], true);
          await e.sag(zahl(wort));
          s.leuchte(liste[i], false);
        }
      }
      await e.sag(`Die Eule hat gezählt: ${zahl(sagt)}. Stimmt das?`);
    },
    nach: (s, e) => pruefeAnzahl(s, e, 'eule', n, sagt === n),
  };
};

fragen['Z6·Vo'] = ({ zufall: z, raum }) => {
  const n = anzahl(z, raum, { min: 2 });
  return {
    form: 'A3', ...optionen(n), kurz: 'Wie viele sind unter der Serviette?',
    async vor(s, e) {
      s.lege('eule', n);
      s.leuchteAlle('eule', true);
      await e.sag('Zähl die Kekse.');
      await s.warte(1200 + 800 * n);
      s.leuchteAlle('eule', false);
      s.decke('eule');
      await e.sag('Jetzt deckt die Eule sie zu. Wie viele sind darunter?');
    },
    nach: (s, e, ok) => zeigeAnzahl(s, e, ok, 'eule', n),
  };
};

// ---------- Z8 Mengen genau vergleichen

function knapp(z, raum, nurEins = false) {
  const a = anzahl(z, raum);
  const [min, max] = BEREICH[raum];
  const moeglich = (nurEins ? [0, 0, 1, -1] : [0, 1, -1, 2, -2]).map((d) => a + d).filter((b) => b >= Math.max(1, min - 1) && b <= max);
  return muenze(z) ? { eule: a, kind: moeglich[zw(z, 0, moeglich.length - 1)] } : { kind: a, eule: moeglich[zw(z, 0, moeglich.length - 1)] };
}

fragen['Z8·Er'] = ({ zufall: z, raum, kind }) => {
  const m = knapp(z, raum);
  const eule = figur('eule');
  const beide = `<g transform="translate(-14 60) scale(.56)">${eule}</g><g transform="translate(102 60) scale(.56)">${kind}</g>`;
  return {
    form: 'A3', kurz: 'Wer hat mehr Kekse, du oder die Eule? Oder gleich viele?',
    karten: [{ bild: eule }, { bild: beide }, { bild: kind }],
    richtig: m.eule > m.kind ? 0 : m.eule === m.kind ? 1 : 2,
    async vor(s, e) {
      s.lege('eule', m.eule);
      s.lege('kind', m.kind);
      await e.sag('Wer hat mehr Kekse, du oder die Eule? Oder gleich viele?');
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

fragen['Z8·Pr'] = ({ zufall: z, raum }) => {
  const m = knapp(z, raum, true);
  return {
    form: 'JN', richtig: m.eule === m.kind, kurz: 'Haben wir gleich viele? Stimmt das?',
    async vor(s, e) {
      s.lege('eule', m.eule);
      s.lege('kind', m.kind);
      await e.sag('Die Eule sagt: Wir haben gleich viele. Stimmt das?');
    },
    async nach(s, e) {
      await s.zaehle('eule');
      await s.zaehle('kind');
      await e.sag(`${gross(zahl(m.eule))} und ${zahl(m.kind)}. ${m.eule === m.kind ? 'Das sind gleich viele.' : 'Das sind nicht gleich viele.'}`);
    },
  };
};

// ---------- Z9 Eins mehr, eins weniger; Z16 Dazutun; Z17 Wegnehmen

// Wählt Anfang, Veränderung und Ergebnis im Zahlenraum. Das Ergebnis ist mindestens eins.
function rechnung(z, id, raum) {
  const max = BEREICH[raum][1];
  if (id === 'Z9') {
    const dazu = muenze(z);
    const start = dazu ? zw(z, 1, max - 1) : zw(z, 2, max);
    return { start, k: 1, dazu, ergebnis: start + (dazu ? 1 : -1) };
  }
  if (id === 'Z16') {
    const k = zw(z, 2, Math.max(2, Math.min(5, max - 1)));
    const start = zw(z, 1, max - k);
    return { start, k, dazu: true, ergebnis: start + k };
  }
  const start = zw(z, Math.min(3, max), max);
  const k = zw(z, raum === 3 ? 1 : 2, start - 1);
  return { start, k, dazu: false, ergebnis: start - k };
}

function rechne(id, perspektive) {
  return ({ zufall: z, raum }) => {
    const r = rechnung(z, id, raum);
    const fehler = [r.start, r.k, r.ergebnis + 1, r.ergebnis - 1].filter((x) => x !== r.ergebnis);
    const verdeckt = perspektive === 'Vo';
    const frage = verdeckt
      ? (r.dazu ? 'Wie viele sind es jetzt?' : 'Wie viele sind noch darunter?')
      : (r.dazu ? 'Wie viele sind es jetzt?' : 'Wie viele sind übrig?');

    async function lage(s, e) {
      s.lege('eule', r.start);
      if (r.dazu) s.lege('korb', r.k + 1);
      if (verdeckt) {
        s.decke('eule');
        await e.sag(`Unter der Serviette sind ${kekse(r.start, 'wer')}.`);
      } else {
        await e.sag(`${gross(kekse(r.start, 'wer'))}.`);
      }
      if (r.dazu) {
        await e.sag(verdeckt ? `Die Eule schiebt ${kekse(r.k)} dazu.` : `Die Eule legt ${kekse(r.k)} dazu.`);
        await s.gib('korb', 'eule', r.k);
      } else {
        await e.sag(verdeckt ? `Die Eule holt ${kekse(r.k)} heraus.` : `Die Eule isst ${kekse(r.k)}.`);
        await s.iss('eule', r.k);
      }
    }

    if (perspektive === 'Er' || perspektive === 'Vo') {
      return {
        form: 'A3', ...optionen(r.ergebnis, fehler), kurz: frage,
        async vor(s, e) {
          await lage(s, e);
          await e.sag(frage);
        },
        nach: (s, e, ok) => zeigeAnzahl(s, e, ok, 'eule', r.ergebnis),
      };
    }

    if (perspektive === 'Pr') {
      const daneben = id === 'Z9' && r.dazu ? r.ergebnis + 1 : r.ergebnis + (muenze(z) || r.ergebnis === 1 ? 1 : -1);
      const sagt = muenze(z) ? r.ergebnis : daneben;
      return {
        form: 'JN', richtig: sagt === r.ergebnis, kurz: `Die Eule sagt: ${zahl(sagt)}. Stimmt das?`,
        async vor(s, e) {
          await lage(s, e);
          await e.sag(`Die Eule sagt: Jetzt sind es ${zahl(sagt)}. Stimmt das?`);
        },
        nach: (s, e) => pruefeAnzahl(s, e, 'eule', r.ergebnis, sagt === r.ergebnis),
      };
    }

    // Machen: Das Kind legt dazu oder nimmt weg.
    const auftrag = id === 'Z9'
      ? `Mach, dass es einer ${r.dazu ? 'mehr' : 'weniger'} ist.`
      : r.dazu
        ? `Leg so viele dazu, dass es ${zahl(r.ergebnis)} sind.`
        : `Nimm so viele weg, dass ${zahl(r.ergebnis)} übrig ${r.ergebnis === 1 ? 'bleibt' : 'bleiben'}.`;
    return {
      form: 'H', kurz: auftrag,
      async vor(s, e) {
        s.lege('eule', r.start);
        s.lege('korb', r.dazu ? Math.min(12, r.k + 3) : 2);
        s.leuchtePlatz('eule', true);
        await e.sag(`Hier sind ${kekse(r.start, 'wer')}. ${auftrag}`);
      },
      async tu(s) {
        await s.schiebe('korb', 'eule');
        return s.auf('eule').length === r.ergebnis;
      },
      async zeige(s, e) {
        await richte(s, 'eule', r.ergebnis, 'korb');
        await s.zaehle('eule');
        await e.sag(`Jetzt sind es ${zahl(r.ergebnis)}.`);
      },
      async nach(s, e, ok) {
        s.leuchtePlatz('eule', false);
        await zeigeHandlung(s, e, ok, 'eule', r.ergebnis, 'korb');
      },
    };
  };
}

for (const id of ['Z9', 'Z16', 'Z17']) {
  for (const p of ['Ma', 'Er', 'Vo', 'Pr']) fragen[`${id}·${p}`] = rechne(id, p);
}

export const KANN = Object.keys(fragen);

// Baut eine Frage. ctx: { raum, zufall, kind (Bild der Figur), n (nur Einstufung) }
export function erzeuge(name, ctx) {
  return fragen[name]({ zufall: Math.random, ...ctx });
}

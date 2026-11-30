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

export const BEREICH = { 3: [1, 3], 5: [2, 5], 10: [4, 10] };
export const zw = (z, a, b) => a + Math.floor(z() * (b - a + 1));
export const muenze = (z) => z() < 0.5;

export function anzahl(z, raum, { min = 1, max = 10 } = {}) {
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

export async function zeigeAnzahl(s, e, ok, platz, n) {
  s.decke(platz, false);
  if (ok) {
    await e.sag(`Ja, ${zahl(n)}.`);
  } else {
    await s.zaehle(platz);
    await e.sag(`Es ${n === 1 ? 'ist' : 'sind'} ${zahl(n)}.`);
  }
}

export async function pruefeAnzahl(s, e, platz, n, stimmt, zaehlen = true) {
  s.decke(platz, false);
  if (zaehlen) await s.zaehle(platz);
  await e.sag(`${gross(zahl(n))}. ${stimmt ? 'Das stimmt.' : 'Das stimmt nicht.'}`);
}

// Bringt einen Platz auf n Kekse, mit dem Vorrat als Gegenstück.
export async function richte(s, platz, n, vorrat) {
  while (s.auf(platz).length > n) await s.gib(platz, vorrat, 1);
  while (s.auf(platz).length < n && s.auf(vorrat).length) await s.gib(vorrat, platz, 1);
}

export async function zeigeHandlung(s, e, ok, platz, n, vorrat) {
  if (ok) {
    await e.sag(`Ja, ${zahl(n)}.`);
    return;
  }
  await richte(s, platz, n, vorrat);
  await s.zaehle(platz);
  await e.sag(`So sind es ${zahl(n)}.`);
}

export const fragen = {};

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
    soll: () => eule + 1,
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

export function knapp(z, raum, nurEins = false) {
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
export function rechnung(z, id, raum) {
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
      soll: () => r.ergebnis,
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

// ---------- Z7 Anzahl bleibt gleich

const ENG = (n) => Array.from({ length: n }, (_, i) => i);
const WEIT = { 2: [0, 4], 3: [0, 2, 4], 4: [0, 4, 5, 9], 5: [0, 2, 4, 6, 8] };
// Auseinanderschieben braucht freie Plätze: höchstens fünf Kekse.
const wenige = (z, raum) => (raum === 3 ? zw(z, 2, 3) : zw(z, 4, 5));

fragen['Z7·Er'] = ({ zufall: z, raum }) => {
  const n = wenige(z, raum);
  return {
    form: 'A3', ...optionen(n, [n + 1, n + 2]), kurz: 'Wie viele sind es jetzt?',
    async vor(s, e) {
      s.lege('eule', n);
      await e.sag(`Hier sind ${kekse(n, 'wer')}. Die Eule schiebt sie auseinander.`);
      await s.ordne('eule', WEIT[n]);
      await e.sag('Wie viele sind es jetzt?');
    },
    nach: (s, e, ok) => zeigeAnzahl(s, e, ok, 'eule', n),
  };
};

fragen['Z7·Vo'] = ({ zufall: z, raum }) => {
  const n = wenige(z, raum);
  return {
    form: 'A3', ...optionen(n, [n - 1, n - 2]), kurz: 'Wie viele werden es dann sein?',
    async vor(s, e) {
      s.lege('eule', n, { slots: WEIT[n] });
      await e.sag(`Hier sind ${kekse(n, 'wer')}. Die Eule wird sie ganz eng zusammenschieben. Wie viele werden es dann sein?`);
    },
    async nach(s, e, ok) {
      await s.ordne('eule', ENG(n));
      await zeigeAnzahl(s, e, ok, 'eule', n);
    },
  };
};

fragen['Z7·Pr'] = ({ zufall: z, raum }) => {
  const n = wenige(z, raum);
  const stimmt = muenze(z);
  const satz = stimmt ? 'Die Eule sagt: Wir haben gleich viele. Stimmt das?' : 'Die Eule sagt: Du hast mehr, weil deine Kekse weiter auseinander liegen. Stimmt das?';
  return {
    form: 'JN', richtig: stimmt, kurz: stimmt ? 'Haben wir gleich viele? Stimmt das?' : 'Hast du mehr? Stimmt das?',
    async vor(s, e) {
      s.lege('eule', n);
      s.lege('kind', n, { slots: WEIT[n] });
      await e.sag(satz);
    },
    async nach(s, e) {
      await s.zaehle('eule');
      await s.zaehle('kind');
      await e.sag(`${gross(zahl(n))} und ${zahl(n)}. Das sind gleich viele.`);
    },
  };
};

// ---------- Z8 Mengen genau vergleichen: Machen

fragen['Z8·Ma'] = ({ zufall: z, raum }) => {
  const eule = anzahl(z, raum, { min: 2 });
  const versuch = Math.max(0, Math.min(10, eule + [-2, -1, 1][zw(z, 0, 2)]));
  const kind = versuch === eule ? eule - 1 : versuch;
  return {
    form: 'H', kurz: 'Mach, dass wir gleich viele Kekse haben.',
    async vor(s, e) {
      s.lege('eule', eule);
      s.lege('kind', kind);
      s.lege('korb', 4);
      s.leuchtePlatz('kind', true);
      await e.sag('Mach, dass wir gleich viele Kekse haben.');
    },
    soll: () => eule,
    async tu(s) {
      await s.schiebe('korb', 'kind');
      return s.auf('kind').length === eule;
    },
    async zeige(s, e) {
      await richte(s, 'kind', eule, 'korb');
      await e.sag('Jetzt haben wir gleich viele.');
    },
    async nach(s, e, ok) {
      s.leuchtePlatz('kind', false);
      if (!ok) await richte(s, 'kind', eule, 'korb');
      await e.sag(ok ? 'Ja, gleich viele.' : `Schau: ${zahl(eule)} und ${zahl(eule)}. Jetzt haben wir gleich viele.`);
    },
  };
};

// ---------- Z12 Gerecht verteilen
// Mit Gästen (ctx.gaeste, nur beim Picknick selbst) kommt manchmal ein Kuscheltier dazu.
// Dann wird an drei verteilt: auf drei kleinere Teller für die Eule, den Gast und das Kind.

const ZWEI = ['eule', 'kind'];
const DREI = ['eule3', 'gast', 'kind3'];
const MIT_GAST = ['schrank', 'dritt'];
const zuDritt = (z, gaeste) => Boolean(gaeste) && muenze(z);
const jeder = (n) => (n === 1 ? 'einen' : zahl(n)); // „Jeder hat einen.“

export async function teileAus(s, n, plaetze = ZWEI) {
  for (const p of plaetze) while (s.auf(p).length) await s.gib(p, 'korb', 1);
  for (let i = 0; i < n; i += 1) await s.gib('korb', plaetze[i % plaetze.length], 1);
}

function verteilt(z) {
  const h = zw(z, 2, 4);
  const art = zw(z, 0, 2); // 0 gleich, 1 die Eule hat weniger, 2 das Kind hat weniger
  const d = zw(z, 1, 2);
  return { eule: art === 1 ? h - Math.min(d, h - 1) : h, kind: art === 2 ? h - Math.min(d, h - 1) : h };
}

// Zu dritt: alle gleich, oder einer hat weniger oder mehr.
function verteiltZuDritt(z) {
  const h = zw(z, 2, 3);
  const mengen = [h, h, h];
  if (muenze(z)) mengen[zw(z, 0, 2)] += muenze(z) ? 1 : -1;
  return mengen;
}

fragen['Z12·Ma'] = ({ zufall: z, gaeste }) => {
  const dritt = zuDritt(z, gaeste);
  const plaetze = dritt ? DREI : ZWEI;
  const n = dritt ? [3, 6, 9][zw(z, 0, 2)] : [4, 6, 8][zw(z, 0, 2)];
  const je = n / plaetze.length;
  return {
    form: 'H', kurz: 'Gib jedem gleich viele Kekse.',
    async vor(s, e) {
      if (dritt) s.zeigeMoebel(MIT_GAST);
      s.lege('korb', n);
      await e.sag(dritt
        ? `Schau, ${s.gastName} ist zu Besuch. Die Eule, ${s.gastName} und du, ihr teilt alle Kekse. Gib jedem gleich viele.`
        : 'Die Eule und du, ihr teilt alle Kekse. Gib jedem gleich viele.');
    },
    async tu(s) {
      await s.verteile('korb', plaetze);
      return s.auf('korb').length === 0 && plaetze.every((p) => s.auf(p).length === je);
    },
    async zeige(s, e) {
      await teileAus(s, n, plaetze);
      await e.sag(`Jeder hat ${jeder(je)}. Das ist gerecht.`);
    },
    async nach(s, e, ok) {
      if (!ok) await teileAus(s, n, plaetze);
      await e.sag(ok ? `Ja, jeder hat ${jeder(je)}.` : `So hat jeder ${jeder(je)}. Das ist gerecht.`);
    },
  };
};

fragen['Z12·Er'] = ({ zufall: z, kind }) => {
  const m = verteilt(z);
  const eule = figur('eule');
  const beide = `<g transform="translate(-14 60) scale(.56)">${eule}</g><g transform="translate(102 60) scale(.56)">${kind}</g>`;
  return {
    form: 'A3', kurz: 'Wer hat weniger? Oder haben beide gleich viele?',
    karten: [{ bild: eule }, { bild: beide }, { bild: kind }],
    richtig: m.eule < m.kind ? 0 : m.eule === m.kind ? 1 : 2,
    async vor(s, e) {
      s.lege('eule', m.eule);
      s.lege('kind', m.kind);
      await e.sag('Die Eule hat verteilt. Wer hat weniger? Oder haben beide gleich viele?');
    },
    async nach(s, e, ok) {
      if (!ok) {
        await s.zaehle('eule');
        await s.zaehle('kind');
      }
      const ende = m.eule === m.kind ? 'Das sind gleich viele.' : m.eule < m.kind ? 'Die Eule hat weniger.' : 'Du hast weniger.';
      await e.sag(`Die Eule hat ${zahl(m.eule)}. Du hast ${zahl(m.kind)}. ${ende}`);
    },
  };
};

fragen['Z12·Vo'] = ({ zufall: z, gaeste }) => {
  const dritt = zuDritt(z, gaeste);
  const plaetze = dritt ? DREI : ZWEI;
  const n = dritt ? [6, 9, 12][zw(z, 0, 2)] : [4, 6, 8, 10][zw(z, 0, 3)];
  const je = n / plaetze.length;
  return {
    form: 'A3', ...optionen(je, dritt ? [je + 1, je - 1] : [n, je + 1]), kurz: 'Wie viele bekommt jeder?',
    async vor(s, e) {
      if (dritt) s.zeigeMoebel(MIT_GAST);
      s.lege('korb', n);
      await e.sag(dritt
        ? `Schau, ${s.gastName} ist zu Besuch. Die Eule verteilt ${kekse(n)} an uns drei. Wie viele bekommt jeder?`
        : `Die Eule verteilt ${kekse(n)} an uns zwei. Wie viele bekommt jeder?`);
    },
    async nach(s, e, ok) {
      await teileAus(s, n, plaetze);
      if (!ok) await s.zaehle(plaetze.at(-1));
      await e.sag(`Jeder bekommt ${jeder(je)}.`);
    },
  };
};

fragen['Z12·Pr'] = ({ zufall: z, gaeste }) => {
  const dritt = zuDritt(z, gaeste);
  const plaetze = dritt ? DREI : ZWEI;
  const paar = verteilt(z);
  const mengen = dritt ? verteiltZuDritt(z) : [paar.eule, paar.kind];
  const gerecht = mengen.every((m) => m === mengen[0]);
  return {
    form: 'JN', richtig: gerecht, kurz: 'Ist es gerecht? Stimmt das?',
    async vor(s, e) {
      if (dritt) s.zeigeMoebel(MIT_GAST);
      plaetze.forEach((p, i) => s.lege(p, mengen[i]));
      await e.sag(dritt
        ? `Schau, ${s.gastName} ist zu Besuch. Die Eule hat verteilt. Sie sagt: Jetzt ist es gerecht. Stimmt das?`
        : 'Die Eule hat verteilt. Sie sagt: Jetzt ist es gerecht. Stimmt das?');
    },
    async nach(s, e) {
      for (const p of plaetze) await s.zaehle(p);
      const reihe = mengen.length === 3 ? `${gross(zahl(mengen[0]))}, ${zahl(mengen[1])} und ${zahl(mengen[2])}` : `${gross(zahl(mengen[0]))} und ${zahl(mengen[1])}`;
      await e.sag(`${reihe}. ${gerecht ? 'Das ist gerecht.' : 'Das ist nicht gerecht.'}`);
    },
  };
};

fragen['Z12·An'] = ({ zufall: z, gaeste }) => {
  const dritt = zuDritt(z, gaeste);
  const plaetze = dritt ? DREI : ZWEI;
  const passt = dritt ? [3, 6, 9][zw(z, 0, 2)] : [4, 6, 8][zw(z, 0, 2)];
  const je = passt / plaetze.length;
  return {
    form: 'A3', karten: [passt - 1, passt, passt + 1].map((punkte) => ({ punkte })), richtig: 1,
    kurz: 'Welche Kekse können wir gerecht teilen?',
    async vor(s, e) {
      if (dritt) s.zeigeMoebel(MIT_GAST);
      await e.sag(dritt
        ? `Schau, ${s.gastName} ist zu Besuch. Die Eule, ${s.gastName} und du, ihr wollt gleich viele Kekse. Welche Kekse könnt ihr gerecht teilen?`
        : 'Die Eule und du, ihr wollt gleich viele Kekse. Welche Kekse könnt ihr gerecht teilen?');
    },
    async nach(s, e) {
      s.lege('korb', passt);
      await teileAus(s, passt, plaetze);
      await e.sag(`${gross(kekse(passt, 'wer'))}: Jeder bekommt ${jeder(je)}. Das ist gerecht.`);
    },
  };
};

// ---------- Z14 Zerlegen

const ganzes = (z, raum) => ({ 3: 3, 5: zw(z, 4, 5), 10: zw(z, 6, 10) }[raum]);

async function zerlege(s, n, a) {
  for (const p of ['eule', 'kind']) while (s.auf(p).length) await s.gib(p, 'korb', 1);
  await s.gib('korb', 'eule', a);
  await s.gib('korb', 'kind', n - a);
}

fragen['Z14·Ma'] = ({ zufall: z, raum }) => {
  const n = ganzes(z, raum);
  const a = zw(z, 1, n - 1);
  const anders = a > 1 ? a - 1 : a + 1;
  return {
    form: 'H', kurz: 'Leg alle Kekse auf beide Teller, anders als die Eule.',
    async vor(s, e) {
      s.lege('eule', a);
      s.lege('kind', n - a);
      s.zeigeKarten([{ paar: [a, n - a] }]);
      await e.sag(`Hier sind ${kekse(n, 'wer')}. Die Eule legt sie so: ${zahl(a)} und ${zahl(n - a)}.`);
      await s.gib('eule', 'korb', a);
      await s.gib('kind', 'korb', n - a);
      await e.sag('Leg alle Kekse auf beide Teller, anders als die Eule.');
    },
    async tu(s) {
      await s.verteile('korb', ['eule', 'kind']);
      const [x, y] = [s.auf('eule').length, s.auf('kind').length];
      return s.auf('korb').length === 0 && x >= 1 && y >= 1 && x !== a;
    },
    async zeige(s, e) {
      await zerlege(s, n, anders);
      await e.sag(`${gross(zahl(anders))} und ${zahl(n - anders)} sind auch ${zahl(n)}.`);
    },
    async nach(s, e, ok) {
      const x = s.auf('eule').length;
      if (ok) {
        await e.sag(`Ja, ${zahl(x)} und ${zahl(n - x)} sind auch ${zahl(n)}.`);
      } else {
        await zerlege(s, n, anders);
        await e.sag(`So geht es auch: ${zahl(anders)} und ${zahl(n - anders)} sind ${zahl(n)}.`);
      }
    },
  };
};

fragen['Z14·Er'] = ({ zufall: z, raum }) => {
  const n = ganzes(z, raum);
  const a = zw(z, 1, n - 1);
  const mehr = zw(z, 1, n);
  const weniger = zw(z, 1, n - 2);
  const paare = [[a, n - a], [mehr, n + 1 - mehr], [weniger, n - 1 - weniger]];
  const folge = [[0, 1, 2], [1, 0, 2], [1, 2, 0]][zw(z, 0, 2)];
  return {
    form: 'A3', karten: folge.map((i) => ({ paar: paare[i] })), richtig: folge.indexOf(0),
    kurz: `Wo sind es zusammen ${zahl(n)}?`,
    async vor(s, e) {
      await e.sag(`${gross(kekse(n, 'wer'))} auf zwei Tellern. Wo sind es zusammen ${zahl(n)}?`);
    },
    async nach(s, e, ok) {
      s.lege('eule', a);
      s.lege('kind', n - a);
      if (!ok) {
        await s.zaehle('eule');
        await s.zaehle('kind', { ab: a });
      }
      await e.sag(`${gross(zahl(a))} und ${zahl(n - a)} sind zusammen ${zahl(n)}.`);
    },
  };
};

fragen['Z14·Vo'] = ({ zufall: z, raum }) => {
  const n = ganzes(z, raum);
  const m = zw(z, 1, n - 1);
  return {
    form: 'A3', ...optionen(n - m, [n, m]), kurz: `Wie viele kommen auf den anderen Teller, damit es zusammen ${zahl(n)} sind?`,
    async vor(s, e) {
      s.lege('eule', m);
      s.leuchtePlatz('kind', true);
      await e.sag(`Zusammen sollen es ${kekse(n, 'wer')} sein. Die Eule legt ${zahl(m)} auf diesen Teller. Wie viele kommen auf den anderen?`);
    },
    async nach(s, e, ok) {
      s.leuchtePlatz('kind', false);
      s.lege('kind', n - m);
      if (!ok) {
        await s.zaehle('eule');
        await s.zaehle('kind', { ab: m });
      }
      await e.sag(`${gross(zahl(m))} und ${zahl(n - m)} sind zusammen ${zahl(n)}.`);
    },
  };
};

fragen['Z14·Pr'] = ({ zufall: z, raum }) => {
  const n = ganzes(z, raum);
  const a = zw(z, 1, n - 1);
  const sagt = muenze(z) ? n : n + (muenze(z) && n < 10 ? 1 : -1);
  return {
    form: 'JN', richtig: sagt === n, kurz: `Sind ${zahl(a)} und ${zahl(n - a)} zusammen ${zahl(sagt)}? Stimmt das?`,
    async vor(s, e) {
      s.lege('eule', a);
      s.lege('kind', n - a);
      await e.sag(`Die Eule sagt: ${gross(zahl(a))} und ${zahl(n - a)} sind zusammen ${zahl(sagt)}. Stimmt das?`);
    },
    async nach(s, e) {
      await s.zaehle('eule');
      await s.zaehle('kind', { ab: a });
      await e.sag(`${gross(zahl(a))} und ${zahl(n - a)} sind zusammen ${zahl(n)}. ${sagt === n ? 'Das stimmt.' : 'Das stimmt nicht.'}`);
    },
  };
};

// ---------- Z15 Fehlender Teil

function teil(z, raum) {
  const n = ganzes(z, raum);
  const sichtbar = zw(z, 1, n - 1);
  return { n, sichtbar, fehlt: n - sichtbar };
}

fragen['Z15·Er'] = ({ zufall: z, raum }) => {
  const t = teil(z, raum);
  return {
    form: 'A3', ...optionen(t.fehlt, [t.n, t.sichtbar]), kurz: 'Wie viele fehlen noch?',
    async vor(s, e) {
      s.lege('eule', t.sichtbar);
      await e.sag(`Die Eule will ${kekse(t.n)}. Hier sind ${zahl(t.sichtbar)}. Wie viele fehlen noch?`);
    },
    async nach(s, e, ok) {
      const neu = s.lege('eule', t.fehlt);
      for (let i = 0; i < neu.length; i += 1) {
        s.leuchte(neu[i], true);
        if (!ok) await e.sag(zahl(i + 1));
      }
      await e.sag(ok ? `Ja, ${zahl(t.fehlt)}.` : `Es fehlen ${zahl(t.fehlt)}.`);
    },
  };
};

async function verstecke(s, e, t) {
  s.lege('eule', t.n);
  await e.sag(`Es sind ${kekse(t.n, 'wer')}.`);
  s.decke('kind');
  await e.sag('Die Eule versteckt einige unter der Serviette.');
  await s.gib('eule', 'kind', t.fehlt);
}

fragen['Z15·Vo'] = ({ zufall: z, raum }) => {
  const t = teil(z, raum);
  return {
    form: 'A3', ...optionen(t.fehlt, [t.sichtbar, t.n]), kurz: 'Wie viele sind unter der Serviette?',
    async vor(s, e) {
      await verstecke(s, e, t);
      await e.sag(`Du siehst ${zahl(t.sichtbar)}. Wie viele sind unter der Serviette?`);
    },
    nach: (s, e, ok) => zeigeAnzahl(s, e, ok, 'kind', t.fehlt),
  };
};

fragen['Z15·Pr'] = ({ zufall: z, raum }) => {
  const t = teil(z, raum);
  const sagt = muenze(z) ? t.fehlt : t.fehlt + (muenze(z) || t.fehlt === 1 ? 1 : -1);
  return {
    form: 'JN', richtig: sagt === t.fehlt, kurz: `Die Eule sagt: Darunter sind ${zahl(sagt)}. Stimmt das?`,
    async vor(s, e) {
      await verstecke(s, e, t);
      await e.sag(`Die Eule sagt: Darunter sind ${zahl(sagt)}. Stimmt das?`);
    },
    nach: (s, e) => pruefeAnzahl(s, e, 'kind', t.fehlt, sagt === t.fehlt),
  };
};

// ---------- Z13 Strukturiert erfassen: Die Kekse liegen im Zehnerfeld und blitzen kurz auf.

async function blitz(s, e, n) {
  await e.sag('Schau genau!');
  s.lege('eule', n);
  await s.warte(1000);
  s.decke('eule');
}

fragen['Z13·Er'] = ({ zufall: z }) => {
  const n = zw(z, 4, 7);
  return {
    form: 'A3', ...optionen(n), kurz: 'Wie viele waren es?',
    async vor(s, e) {
      await blitz(s, e, n);
      await e.sag('Wie viele waren es?');
    },
    nach: (s, e, ok) => zeigeAnzahl(s, e, ok, 'eule', n),
  };
};

fragen['Z13·Pr'] = ({ zufall: z }) => {
  const n = zw(z, 4, 7);
  const sagt = muenze(z) ? n : n + (muenze(z) ? 1 : -1);
  return {
    form: 'JN', richtig: sagt === n, kurz: `Die Eule sagt: Das waren ${zahl(sagt)}. Stimmt das?`,
    async vor(s, e) {
      await blitz(s, e, n);
      await e.sag(`Die Eule sagt: Das waren ${zahl(sagt)}. Stimmt das?`);
    },
    nach: (s, e) => pruefeAnzahl(s, e, 'eule', n, sagt === n),
  };
};

// ---------- Z18 Weiterzählen: Ein Teil ist verdeckt, ein Punktbild sagt, wie viele es sind.

function weiter(z) {
  const m = zw(z, 3, 6);
  const k = zw(z, 2, Math.min(4, 10 - m));
  return { m, k, n: m + k };
}

fragen['Z18·Ma'] = ({ zufall: z }) => {
  const w = weiter(z);
  return {
    form: 'H', kurz: 'Leg die anderen dazu und zähl weiter.',
    async vor(s, e) {
      s.lege('eule', w.m);
      s.decke('eule', true, { schild: w.m });
      s.lege('korb', w.k);
      await e.sag(`Unter der Serviette sind ${zahl(w.m)}. Leg die anderen dazu und zähl weiter.`);
    },
    async tu(s, e) {
      let dazu = 0;
      const r = await s.tippeAn('korb', (k) => {
        if (k.platz !== 'korb') return;
        dazu += 1;
        e.ruf(zahl(w.m + dazu));
        s.bewege(k, 'kind', 260);
      });
      return r.doppelt === 0;
    },
    async zeige(s, e) {
      for (let i = 1; i <= w.k; i += 1) {
        await s.gib('korb', 'kind', 1);
        await e.sag(zahl(w.m + i));
      }
    },
    async nach(s, e) {
      s.decke('eule', false);
      for (const k of s.auf('kind')) s.markiere(k, false);
      await e.sag(`${gross(zahl(w.m))} und ${zahl(w.k)} sind zusammen ${zahl(w.n)}.`);
    },
  };
};

fragen['Z18·Vo'] = ({ zufall: z }) => {
  const w = weiter(z);
  return {
    form: 'A3', ...optionen(w.n, [w.m, w.k]), kurz: 'Wie viele sind es zusammen?',
    async vor(s, e) {
      s.lege('eule', w.m);
      s.decke('eule', true, { schild: w.m });
      s.lege('kind', w.k);
      await e.sag(`Unter der Serviette sind ${zahl(w.m)}. Hier sind ${zahl(w.k)}. Wie viele sind es zusammen?`);
    },
    async nach(s, e, ok) {
      s.decke('eule', false);
      if (!ok) {
        await e.sag(zahl(w.m));
        await s.zaehle('kind', { ab: w.m });
      }
      await e.sag(ok ? `Ja, ${zahl(w.n)}.` : `Zusammen sind es ${zahl(w.n)}.`);
    },
  };
};

// ---------- G4 Inhalt vergleichen: Saft in Bechern

function becher(breite, fuell, hoehe = 190) {
  const x = 100 - breite / 2;
  const oben = 226 - hoehe;
  const saft = hoehe * fuell;
  return `<ellipse cx="100" cy="230" rx="${breite * 0.6}" ry="8" fill="#000" opacity=".1"/>
    <rect x="${x}" y="${oben}" width="${breite}" height="${hoehe}" rx="10" fill="#fff" opacity=".7"/>
    ${saft > 0 ? `<rect x="${x + 5}" y="${226 - saft}" width="${breite - 10}" height="${saft - 5}" rx="6" fill="#F6A93B"/>` : ''}
    <rect x="${x}" y="${oben}" width="${breite}" height="${hoehe}" rx="10" fill="none" stroke="#9FB3C2" stroke-width="6"/>`;
}
const SCHMAL = 64;
const BREIT = 150;
const HOCH = 0.8;
const FLACH = (HOCH * (SCHMAL - 10)) / (BREIT - 10); // gleich viel Saft im breiten Becher

fragen['G4·Er'] = ({ zufall: z }) => {
  const [wenig, viel] = [[0.3, 0.75], [0.2, 0.6], [0.45, 0.85]][zw(z, 0, 2)];
  const richtig = zw(z, 0, 1);
  return {
    form: 'A2', dinge: true, richtig, kurz: 'In welchem Becher ist mehr Saft?',
    async vor(s, e) {
      s.zeigeDinge(richtig === 0 ? [becher(100, viel), becher(100, wenig)] : [becher(100, wenig), becher(100, viel)]);
      await e.sag('In welchem Becher ist mehr Saft?');
    },
    async nach(s, e, ok) {
      s.leuchteDing(richtig, true);
      await e.sag(ok ? 'Ja, hier ist mehr Saft.' : 'Schau, hier ist mehr Saft.');
    },
  };
};

fragen['G4·Vo'] = ({ zufall: z }) => {
  const hoehen = muenze(z) ? [0.12, FLACH, HOCH] : [FLACH, 0.55, HOCH];
  return {
    form: 'A3', karten: hoehen.map((h) => ({ bild: becher(BREIT, h) })), richtig: hoehen.indexOf(FLACH),
    kurz: 'Wie hoch wird der Saft im breiten Becher stehen?',
    async vor(s, e) {
      s.zeigeDinge([becher(SCHMAL, HOCH), becher(BREIT, 0)]);
      await e.sag('Die Eule schüttet den Saft in den breiten Becher. Wie hoch wird er stehen?');
    },
    async nach(s, e) {
      s.zeigeDinge([becher(SCHMAL, 0), becher(BREIT, FLACH)]);
      await e.sag('So hoch. Es ist gleich viel Saft, aber der Becher ist breiter.');
    },
  };
};

fragen['G4·Pr'] = ({ zufall: z }) => {
  if (z() < 0.34) {
    return {
      form: 'JN', richtig: false, kurz: 'Ist im hohen Becher mehr Saft? Stimmt das?',
      async vor(s, e) {
        s.zeigeDinge([becher(SCHMAL, HOCH), becher(BREIT, 0)]);
        await e.sag('Schau: Die Eule schüttet den Saft um.');
        s.zeigeDinge([becher(SCHMAL, 0), becher(BREIT, FLACH)]);
        await s.warte(900);
        await e.sag('Und wieder zurück.');
        s.zeigeDinge([becher(SCHMAL, HOCH), becher(BREIT, 0)]);
        await e.sag('Die Eule sagt: Im hohen Becher ist mehr Saft als vorher im breiten, weil er höher steht. Stimmt das?');
      },
      async nach(s, e) {
        await e.sag('Es ist derselbe Saft. Es ist gleich viel. Das stimmt nicht.');
      },
    };
  }
  const voller = zw(z, 0, 1);
  const zeigt = zw(z, 0, 1);
  return {
    form: 'JN', richtig: zeigt === voller, kurz: 'Ist in diesem Becher mehr Saft? Stimmt das?',
    async vor(s, e) {
      s.zeigeDinge(voller === 0 ? [becher(100, 0.7), becher(100, 0.35)] : [becher(100, 0.35), becher(100, 0.7)]);
      s.leuchteDing(zeigt, true);
      await e.sag('Die Eule sagt: In diesem Becher ist mehr Saft. Stimmt das?');
    },
    async nach(s, e) {
      s.leuchteDing(zeigt, false);
      s.leuchteDing(voller, true);
      await e.sag(`Hier ist mehr Saft. ${zeigt === voller ? 'Das stimmt.' : 'Das stimmt nicht.'}`);
    },
  };
};

// ---------- G3 Gewicht vergleichen: Anwenden mit Alltagswissen

const FEDER = '<path d="M100 226 Q52 120 100 24 Q148 120 100 226 Z" fill="#fff" stroke="#9FB3C2" stroke-width="5"/><path d="M100 236 V60 M100 190 l-22 -24 M100 190 l22 -24 M100 150 l-26 -26 M100 150 l26 -26 M100 110 l-22 -22 M100 110 l22 -22" fill="none" stroke="#9FB3C2" stroke-width="4" stroke-linecap="round"/>';
const BUCH = '<rect x="34" y="56" width="132" height="172" rx="10" fill="#2E7DD1"/><rect x="50" y="56" width="116" height="160" rx="6" fill="#FFFDF8"/><rect x="34" y="56" width="124" height="160" rx="10" fill="#2E7DD1"/><rect x="62" y="92" width="68" height="14" rx="5" fill="#fff" opacity=".8"/><rect x="62" y="116" width="44" height="10" rx="5" fill="#fff" opacity=".6"/>';
const EIN_KEKS = '<circle cx="100" cy="186" r="40" fill="#C98A4B"/><circle cx="84" cy="174" r="5" fill="#6B4226"/><circle cx="114" cy="170" r="5" fill="#6B4226"/><circle cx="102" cy="190" r="5" fill="#6B4226"/><circle cx="86" cy="202" r="5" fill="#6B4226"/><circle cx="118" cy="200" r="5" fill="#6B4226"/>';
const VOLLER_KORB = '<path d="M30 140 Q100 30 170 140" fill="none" stroke="#B98F58" stroke-width="12"/><circle cx="70" cy="132" r="24" fill="#C98A4B"/><circle cx="104" cy="122" r="24" fill="#C98A4B"/><circle cx="136" cy="134" r="24" fill="#C98A4B"/><path d="M20 136 H180 L160 228 H40 Z" fill="#D9B27C"/><path d="M26 160 H174 M32 190 H168" stroke="#B98F58" stroke-width="6"/>';

fragen['G3·An'] = ({ zufall: z }) => {
  const [leicht, schwer] = [
    [{ bild: FEDER, name: 'die Feder' }, { bild: BUCH, name: 'das Buch' }],
    [{ bild: EIN_KEKS, name: 'der Keks' }, { bild: VOLLER_KORB, name: 'der volle Korb' }],
  ][zw(z, 0, 1)];
  const richtig = zw(z, 0, 1);
  const folge = richtig === 0 ? [schwer, leicht] : [leicht, schwer];
  return {
    form: 'A2', dinge: true, richtig, kurz: 'Was ist schwerer zu tragen?',
    async vor(s, e) {
      s.zeigeDinge(folge.map((d) => d.bild));
      await e.sag(`Was ist schwerer zu tragen, ${folge[0].name} oder ${folge[1].name}?`);
    },
    async nach(s, e, ok) {
      s.leuchteDing(richtig, true);
      await e.sag(`${ok ? 'Ja, ' : ''}${ok ? schwer.name : gross(schwer.name)} ist schwerer.`);
    },
  };
};

export const KANN = Object.keys(fragen);

// Baut eine Frage. ctx: { raum, zufall, kind (Bild der Figur), n (nur Einstufung) }
export function erzeuge(name, ctx) {
  return fragen[name]({ zufall: Math.random, gaeste: true, ...ctx }); // Gäste gibt es nur hier, nicht in geliehenen Fragen
}

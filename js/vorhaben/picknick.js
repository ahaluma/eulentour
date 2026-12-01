// Die Vorhaben auf der Picknickwiese (docs/welt.md, docs/umsetzung.md 5.2). Paket 1b: P1 „Decken für alle“.
// Jeder Schritt baut aus ctx (frage, raum, wer, lage, zufall, kind, figurId, fehlerDerEule, ausfuehrlich,
// vormachen) ein Objekt mit vor, tu, eule, folge, zerlege, loese, wirkung. Die Szene bleibt über alle Schritte
// stehen; die Lage (ctx.lage) sagt, wer da ist und was fehlt.
import welt from '../../inhalt/welt.js';
import { FARBEN as F, figur, ding, dingBild, stempel } from '../bilder.js';
import { zahl, gross, menge } from '../sprache.js';
import { GAESTE } from '../geschichte.js';
import { Abbruch } from '../buehne.js';
import { STILLE } from '../antwort.js';
import { zw, optionen, verdecke, luefte, kommt as kommtDazu } from '../bausteine/gemeinsam.js';
import { ohne, gibAus, raeumeZurueck, alleAuf, zaehleAlle, tippeJeden, entmarke, teileAus } from '../bausteine/verteilen.js';
import * as altPicknick from '../orte/picknick.js';
import * as perlen from '../orte/perlen.js';
import { picknickwiese, WIESE } from '../kulissen.js';

export const schritte = {};
export const vorhaben = {};

// ---------- Die Lage: wer am Picknick sitzt

const KISTE = 'kiste';
const KORB = 'becherkorb';
const STAPEL = 'stapel';
const TELLER = (p) => `teller:${p}`;
const BECHER = (p) => `becher:${p}`;
const ESSEN = (p) => `essen:${p}`;
const SEITE = ['links', 'rechts'];
const LOEFFEL = { start: 'loeffel:start', links: 'loeffel:links', rechts: 'loeffel:rechts' };
// Links und rechts neben dem Teller des Kindes (sein Platz steht fest, sitze()).
const NEBEN = { links: [1068, 798], rechts: [1252, 798] };
const istGast = (p) => p !== 'eule' && p !== 'kind';
const P1 = welt.vorhaben.find((v) => v.id === 'P1');

// Die Lage eines Laufs: alle Personen (die Eule, das Kind, die Gäste), wer schon da ist, und wer erst klingelt.
// Eingaben wie aus js/ablauf.js: { lauf, raum, schritte, figurId }. Am Tisch sitzen nie mehr, als der
// Zahlenraum erlaubt. Klingelt es im Lauf, kommt der letzte Gast erst dann (P1.klingel, Z9 An: einer mehr).
export function neueLage({ lauf = null, raum = null, schritte: ids = [], figurId = null } = {}) {
  const r = raum ?? lauf?.raum ?? 5;
  let gaeste = (lauf?.gaeste ?? []).filter((g) => g !== figurId && GAESTE[g]);
  gaeste = [...new Set(gaeste)].slice(0, Math.max(1, r - 2));
  if (!gaeste.length) gaeste = [Object.keys(GAESTE).find((g) => g !== figurId)];
  const spaeter = ids.includes('P1.klingel') ? gaeste.at(-1) : null;
  const personen = ['eule', 'kind', ...gaeste];
  return { personen, da: personen.filter((p) => p !== spaeter), spaeter, gaeste, fehlt: null, teller: false, becher: false, loeffel: null };
}

// Wo jeder sitzt, im Raster der Bühne (1600 × 900): die Eule links, das Kind rechts, die Gäste hinten auf
// der Decke. Ein Platz für den Teller, einer für den Becher, beim Gast auch die Figur und der Mund.
export function sitze(personen) {
  const gaeste = personen.filter(istGast);
  const xs = { 1: [800], 2: [690, 910], 3: [580, 800, 1020], 4: [500, 700, 900, 1100] }[gaeste.length] ?? [];
  const sitz = {
    eule: { teller: [440, 790], becher: [440, 690], mund: [158, 668] },
    kind: { teller: [1160, 790], becher: [1160, 690], mund: [1445, 680] },
  };
  gaeste.forEach((g, i) => {
    const x = xs[i];
    sitz[g] = { teller: [x - 48, 548], becher: [x + 52, 540], figur: { x: x - 75, y: 300, g: 0.75 }, mund: [x, 370], rucksack: [x - 95, 452] };
  });
  return sitz;
}

const name = (p) => (p === 'eule' ? 'ich' : p === 'kind' ? 'du' : GAESTE[p][0]);

// „Oh, der Bär hat keinen Teller.“ Die Folge sagt nur, was man sieht.
export function keinerSatz(liste, art) {
  if (liste.length !== 1) return `Oh, ${zahl(liste.length)} haben keinen ${art}.`;
  const p = liste[0];
  const verb = p === 'eule' ? 'habe' : p === 'kind' ? 'hast' : 'hat';
  return `Oh, ${name(p)} ${verb} keinen ${art}.`;
}

// Der Anlass mit den Namen der Gäste, die schon da sind. Ist es einer, heißt es „hat“ statt „haben“.
export function anlassSatz(vorlage, lage) {
  const da = lage.da.filter(istGast).map((g) => GAESTE[g][0]);
  const liste = da.length > 1 ? `${da.slice(0, -1).join(', ')} und ${da.at(-1)}` : da[0];
  const erster = GAESTE[lage.gaeste[0]][0];
  let satz = vorlage;
  if (da.length === 0) satz = satz.replace('{Gaeste} haben', 'Wir haben');
  if (da.length === 1) satz = satz.replace('{Gaeste} haben', '{Gast} hat');
  return satz.replace('{Gaeste}', gross(liste ?? '')).replace('{Gast}', gross(da.length ? GAESTE[lage.da.find(istGast)][0] : erster));
}

// ---------- Das Bild der Szene

const spot = (platz, [x, y], r) => `<circle class="schein" data-platz="${platz}" cx="${x}" cy="${y}" r="${r + 16}" fill="${F.leuchten}" opacity="0"/>
  <circle class="teller" data-platz="${platz}" cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity=".45" stroke="${F.deckeStreifen}" stroke-width="4" stroke-dasharray="10 8"/>`;

function matte(p, z, figurId) {
  const [tx, ty] = z.teller;
  const [bx, by] = z.becher;
  const x = Math.min(tx, bx) - 64;
  const y = Math.min(ty, by) - 60;
  const id = p === 'kind' ? figurId : p;
  const marke = id ? `<g transform="translate(${tx - 54} ${ty + 44})">${stempel(id, 16)}</g>` : '';
  const sack = z.rucksack ? `<g transform="translate(${z.rucksack[0]} ${z.rucksack[1]})">${ding('rucksack', 24)}<g transform="translate(0 6)">${stempel(p, 13)}</g></g>` : '';
  return `<g class="sitz" data-sitz="${p}"><rect x="${x}" y="${y}" width="${Math.abs(tx - bx) + 128}" height="${Math.abs(ty - by) + 120}" rx="30" fill="#fff" opacity=".35"/>
    ${spot(TELLER(p), z.teller, 48)}${spot(BECHER(p), z.becher, 40)}${marke}${sack}</g>`;
}

const ablage = `<rect class="schein" data-platz="${STAPEL}" x="556" y="636" width="488" height="218" rx="40" fill="${F.leuchten}" opacity="0"/>
  <rect x="570" y="650" width="460" height="190" rx="32" fill="#fff" opacity=".3"/>
  <rect class="schein" data-platz="${KISTE}" x="1166" y="266" width="408" height="214" rx="24" fill="${F.leuchten}" opacity="0"/>`;

// Richtet die Plätze ein, zeichnet die Kulisse mit den Sitzen der Anwesenden und setzt die Gäste.
// Ändern sich die Sitze (es klingelt, jemand setzt sich um), rutschen Teller und Becher mit.
export function zeigeSzene(s, lage) {
  const sitz = sitze(lage.personen);
  for (const [name2, platz] of Object.entries(WIESE)) s.richtePlatz(name2 === 'korb' ? KORB : name2, platz);
  for (const p of lage.personen) {
    const z = sitz[p];
    s.richtePlatz(TELLER(p), { mitte: z.teller, slots: [z.teller] });
    s.richtePlatz(ESSEN(p), { mitte: z.teller, slots: [z.teller] });
    s.richtePlatz(BECHER(p), { mitte: z.becher, slots: [z.becher] });
  }
  s.richtePlatz(LOEFFEL.start, { mitte: [1050, 600], slots: [[1050, 600]] });
  for (const seite of SEITE) s.richtePlatz(LOEFFEL[seite], { mitte: NEBEN[seite], slots: [NEBEN[seite]] });
  s.zeigeKulisse(picknickwiese() + ablage + lage.da.map((p) => matte(p, sitz[p], lage.figurId)).join(''));
  s.setzeGaeste(lage.da.filter(istGast).map((g) => ({ id: g, ...sitz[g].figur })));
  for (const k of s.kekse) s.zurueck(k);
}

const leuchteGast = (s, g, an) => s.gastBild(g)?.querySelector('.schein')?.setAttribute('opacity', an ? '.75' : '0');
const leuchteLeere = (s, plaetze, an = true) => plaetze.forEach((p) => s.leuchtePlatz(p, an));
const tellerVon = (liste) => liste.map(TELLER);
const becherVon = (liste) => liste.map(BECHER);
const person = (platz) => platz.split(':')[1];

// Die Eule zählt, wer da ist: Der Platz von jedem leuchtet zu seinem Zahlwort.
async function zaehleUns(s, e, da) {
  for (let i = 0; i < da.length; i += 1) {
    s.leuchtePlatz(TELLER(da[i]), true);
    await e.sag(zahl(i + 1));
    s.leuchtePlatz(TELLER(da[i]), false);
  }
}

// Die Welt in Ordnung bringen: Jeder Anwesende hat ein Ding, was übrig ist, geht in den Vorrat zurück.
async function fuelle(s, plaetze, vorrat, lage) {
  await gibAus(s, STAPEL, plaetze);
  await gibAus(s, vorrat, plaetze);
  await raeumeZurueck(s, [STAPEL], vorrat);
  leuchteLeere(s, plaetze, false);
  lage.fehlt = null;
}

// Nach dem Verteilen: Wem fehlt etwas? Das steht in lage.fehlt, bis jemand es bringt (Folgefrage P1.fehlen).
async function zeigeFehlende(s, e, lage, plaetze, art) {
  const leer = ohne(s, plaetze);
  if (!leer.length) return false;
  leuchteLeere(s, leer, true);
  lage.fehlt = { art, ohne: leer.map(person) };
  await e.sag(keinerSatz(lage.fehlt.ohne, art === 'teller' ? 'Teller' : 'Becher'));
  return true;
}

async function zeigeRest(s, e, art, vorrat) {
  const rest = s.auf(STAPEL).length;
  if (!rest) return;
  s.leuchteAlle(STAPEL, true);
  await e.sag(rest === 1 ? `${gross(menge(1, art, 'wer'))} ist übrig.` : `${gross(menge(rest, art))} sind übrig.`);
  s.leuchteAlle(STAPEL, false);
  await raeumeZurueck(s, [STAPEL], vorrat);
}

// ---------- P1.holen: Die Teller sind in der Kiste am Baum (Z5 An, Z6 Vo)

schritte['P1.holen'] = (ctx) => (ctx.frage === 'Z6·Vo' ? holenVerdeckt(ctx) : holenSelbst(ctx));

function holenGemeinsam(ctx, n, da) {
  const { lage } = ctx;
  return {
    async eule(s, e) {
      if (ctx.vormachen) {
        // Vormachen mit anderen Zahlen als die eigene Tat (E31), dann ist alles wieder in der Kiste.
        const m = n === 2 ? 3 : 2;
        await e.sag(`Schau, so geht es. Für ${zahl(m)} hole ich ${zahl(m)}.`);
        for (let i = 1; i <= m; i += 1) {
          await s.gib(KISTE, STAPEL, 1);
          await e.sag(zahl(i));
        }
        await raeumeZurueck(s, [STAPEL], KISTE);
        return;
      }
      if (ctx.ausfuehrlich) {
        await e.sag('Die Teller sind in der Kiste. Wie viele brauchen wir?');
        await zaehleUns(s, e, da);
      }
      await e.sag(`Wir sind ${zahl(n)}. Ich hole ${menge(n, 'teller')}.`);
      await s.gib(KISTE, STAPEL, n);
      await gibAus(s, STAPEL, tellerVon(da));
    },
    async loese(s, e) {
      s.decke(STAPEL, false);
      s.leuchtePlatz(STAPEL, false);
      await fuelle(s, tellerVon(da), KISTE, lage);
      await e.sag('Jetzt hat jeder einen Teller.');
    },
    stimmt: (l) => !l.fehlt?.ohne?.length,
    wirkung(l) {
      l.teller = true;
      l.fehlt = null;
    },
  };
}

function holenSelbst(ctx) {
  const { lage } = ctx;
  const da = lage.da;
  const n = da.length;
  const kurz = 'Hol für jeden einen Teller aus der Kiste.';
  return {
    ...holenGemeinsam(ctx, n, da),
    form: 'H', kurz,
    soll: () => n,
    async vor(s, e) {
      lage.fehlt = null;
      leuchteLeere(s, tellerVon(da), false);
      await raeumeZurueck(s, [STAPEL, ...tellerVon(da)], KISTE);
      s.leuchtePlatz(STAPEL, true);
      await e.sag(`Die Teller sind in der Kiste. ${kurz}`);
    },
    async tu(s) {
      await s.schiebe(KISTE, STAPEL);
      s.leuchtePlatz(STAPEL, false);
      return s.auf(STAPEL).length === n;
    },
    // Die Welt zeigt, was ist: Die Eule teilt aus, und wer keinen bekommt, sitzt ohne da.
    async folge(s, e, { ok }) {
      s.leuchtePlatz(STAPEL, false);
      await gibAus(s, STAPEL, tellerVon(da));
      if (ok) {
        await e.sag('Jeder hat einen Teller.');
        return;
      }
      await zeigeFehlende(s, e, lage, tellerVon(da), 'teller');
      await zeigeRest(s, e, 'teller', KISTE);
    },
    mitFolge: (l) => Boolean(l.fehlt?.ohne?.length),
    // Hilfestufe 3: Wer ist da? Die Eule zählt alle, dann holt das Kind.
    async zerlege(s, e) {
      lage.fehlt = null;
      leuchteLeere(s, tellerVon(da), false);
      await raeumeZurueck(s, [STAPEL, ...tellerVon(da)], KISTE);
      await e.sag('Wer ist da? Ich zähle.');
      await zaehleUns(s, e, da);
      s.leuchtePlatz(STAPEL, true);
    },
  };
}

function holenVerdeckt(ctx) {
  const { lage } = ctx;
  const da = lage.da;
  const n = da.length;
  const kurz = 'Wie viele Teller sind unter der Serviette?';
  return {
    ...holenGemeinsam(ctx, n, da),
    form: 'A3', ...optionen(n, [n - 1, n + 1]), kurz,
    async vor(s, e) {
      await raeumeZurueck(s, [STAPEL, ...tellerVon(da)], KISTE);
      await e.sag('Ich hole Teller. Schau genau!');
      await s.gib(KISTE, STAPEL, n);
      await s.warte(900);
      verdecke(s, STAPEL);
      await e.sag(kurz);
    },
    async folge(s, e, { ok }) {
      if (!ok) {
        // Hilfestufe 1: kurz unter die Serviette schauen.
        await e.sag('Ich schaue kurz drunter.');
        await luefte(s, STAPEL);
        return;
      }
      s.decke(STAPEL, false);
      await e.sag(`Ja, ${menge(n, 'teller', 'wer')}.`);
      await gibAus(s, STAPEL, tellerVon(da));
    },
    mitFolge: () => false,
    async zerlege(s, e) {
      s.decke(STAPEL, false);
      const [erster] = s.auf(STAPEL);
      s.leuchte(erster, true);
      await e.sag('Eins. Zähl du weiter.');
      s.leuchte(erster, false);
    },
    async loese(s, e) {
      s.decke(STAPEL, false);
      await s.zaehle(STAPEL);
      await e.sag(`Es sind ${menge(n, 'teller')}.`);
      await fuelle(s, tellerVon(da), KISTE, lage);
    },
  };
}

// ---------- P1.teller: Die Teller werden gezählt (Z4 Ma)

schritte['P1.teller'] = (ctx) => {
  const { lage } = ctx;
  const da = lage.da;
  const n = da.length;
  const plaetze = tellerVon(da);
  const kurz = 'Tipp jeden Teller einmal an.';
  return {
    form: 'H', kurz,
    async vor(s, e) {
      await gibAus(s, KISTE, plaetze); // fehlt einer, bringt ihn die Eule still
      entmarke(s, plaetze);
      await e.sag(`Wir zählen die Teller. ${kurz}`);
    },
    async tu(s, e) {
      const r = await tippeJeden(s, plaetze, (m) => e.ruf(zahl(m)));
      return r.doppelt === 0;
    },
    async eule(s, e) {
      if (ctx.ausfuehrlich) await e.sag('Ich zähle die Teller.');
      await zaehleAlle(s, e, plaetze, zahl);
      await e.sag(`${gross(menge(n, 'teller', 'wer'))}. Für jeden einen.`);
    },
    async folge(s, e, { ok }) {
      entmarke(s, plaetze);
      if (ok) {
        await e.sag(`Ja, ${menge(n, 'teller', 'wer')}.`);
        return;
      }
      await e.sag('Jeden nur einmal.');
    },
    mitFolge: () => false,
    async zerlege(s, e) {
      entmarke(s, plaetze);
      const [erster] = alleAuf(s, plaetze);
      if (erster) s.markiere(erster, true);
      await e.sag('Eins. Mach weiter.');
    },
    async loese(s, e) {
      entmarke(s, plaetze);
      await zaehleAlle(s, e, plaetze, zahl);
      await e.sag(`Es sind ${menge(n, 'teller')}.`);
    },
    wirkung(l) {
      l.teller = true;
    },
  };
};

// ---------- P1.becher: zu jedem ein Becher (Z8 Ma, Pr, An)

const WIR = (kind) => `<g transform="translate(-14 60) scale(.56)">${figur('eule')}</g><g transform="translate(102 60) scale(.56)">${kind || figur('baer')}</g>`;
const GLEICH = (kind) => `<g transform="translate(-10 60) scale(.52)">${kind || figur('baer')}</g><g transform="translate(106 60) scale(.52)">${dingBild('becher')}</g>`;

schritte['P1.becher'] = (ctx) => {
  const { lage, frage, zufall: z } = ctx;
  const da = lage.da;
  const n = da.length;
  const plaetze = becherVon(da);
  const gemeinsam = {
    async eule(s, e) {
      if (ctx.ausfuehrlich) await e.sag('Jeder braucht einen Becher.');
      await e.sag('Ich stelle für jeden einen hin.');
      const vorher = ohne(s, plaetze);
      await gibAus(s, KORB, plaetze);
      if (ctx.vormachen) {
        await s.warte(600);
        await raeumeZurueck(s, vorher, KORB);
      }
    },
    async zerlege(s, e) {
      await e.sag('Wer ist da? Ich zähle.');
      await zaehleUns(s, e, da);
    },
    async loese(s, e) {
      await fuelle(s, plaetze, KORB, lage);
      await e.sag('Jetzt hat jeder einen Becher.');
    },
    mitFolge: (l) => Boolean(l.fehlt?.ohne?.length),
    stimmt: (l) => !l.fehlt?.ohne?.length,
    wirkung(l) {
      l.becher = true;
      l.fehlt = null;
    },
  };

  if (frage === 'Z8·Pr') {
    // Die Eule verteilt und vergisst sich vielleicht selbst (D13: ctx.fehlerDerEule).
    const fehler = Boolean(ctx.fehlerDerEule);
    const vergisst = fehler ? 'eule' : null;
    const kurz = 'Hat jetzt jeder einen Becher?';
    return {
      ...gemeinsam,
      form: 'JN', richtig: !fehler, kurz,
      async vor(s, e) {
        await e.sag('Ich verteile die Becher.');
        await gibAus(s, KORB, plaetze.filter((p) => person(p) !== vergisst));
        await e.sag(kurz);
      },
      async folge(s, e, { ok }) {
        if (!fehler) {
          await e.sag(ok ? 'Ja, jeder hat einen Becher.' : 'Schau: Jeder hat einen Becher.');
          return;
        }
        if (ok) {
          await e.sag('Stimmt, ich habe keinen. Ich hole mir einen.');
          await gibAus(s, KORB, plaetze);
          return;
        }
        await zeigeFehlende(s, e, lage, plaetze, 'becher');
      },
    };
  }

  if (frage === 'Z8·An') {
    // Die Eule hat Becher geholt: Reichen sie? Wir sind mehr, gleich viele, oder es sind mehr Becher.
    const moeglich = [n - 1, n, n + 1].filter((m) => m >= 1 && m <= Math.min(8, ctx.raum ?? 5));
    const m = moeglich[zw(z, 0, moeglich.length - 1)];
    const kurz = 'Sind wir mehr, oder die Becher? Oder gleich viele?';
    return {
      ...gemeinsam,
      form: 'A3', kurz, m,
      karten: [{ bild: WIR(ctx.kind) }, { bild: GLEICH(ctx.kind) }, { bild: dingBild('becher') }],
      richtig: n > m ? 0 : n === m ? 1 : 2,
      async vor(s, e) {
        await e.sag('Ich habe Becher geholt.');
        await s.gib(KORB, STAPEL, m);
        await e.sag(kurz);
      },
      async folge(s, e, { ok }) {
        if (ok) await e.sag(n > m ? 'Ja, wir sind mehr.' : n === m ? 'Ja, gleich viele.' : 'Ja, es sind mehr Becher.');
        await gibAus(s, STAPEL, plaetze);
        if (ok) {
          if (ohne(s, plaetze).length) {
            await e.sag('Ich hole noch einen.');
            await gibAus(s, KORB, plaetze);
          }
          await raeumeZurueck(s, [STAPEL], KORB);
          return;
        }
        if (!(await zeigeFehlende(s, e, lage, plaetze, 'becher'))) await e.sag('Jeder hat einen Becher.');
        await zeigeRest(s, e, 'becher', KORB);
      },
    };
  }

  // Z8 Ma: Für jeden einen Becher.
  const kurz = 'Stell für jeden einen Becher hin.';
  return {
    ...gemeinsam,
    form: 'H', kurz,
    // Hilfe (Buehne.verteile): Die Eule stellt den ersten Becher auf einen leeren Platz.
    soll: (s) => () => ohne(s, plaetze)[0] ?? plaetze[0],
    async vor(s, e) {
      leuchteLeere(s, plaetze, false);
      await e.sag(lage.teller ? `Zu jedem Teller ein Becher. ${kurz}` : kurz);
    },
    async tu(s) {
      await s.verteile(KORB, plaetze);
      return ohne(s, plaetze).length === 0;
    },
    async folge(s, e, { ok }) {
      if (ok) await e.sag('Jeder hat einen Becher.');
      else await zeigeFehlende(s, e, lage, plaetze, 'becher');
    },
  };
};

// ---------- P1.klingel: Noch jemand kommt (Z9 An)

schritte['P1.klingel'] = (ctx) => {
  const { lage } = ctx;
  const da = lage.da;
  const n = da.length;
  const gast = lage.spaeter ?? Object.keys(GAESTE).find((g) => g !== ctx.figurId && !lage.personen.includes(g));
  const kurz = 'Wie viele Teller brauchen wir jetzt?';
  const kommt = (s) => {
    kommtDazu(lage, gast);
    zeigeSzene(s, lage);
  };
  const bringe = async (s) => {
    await gibAus(s, KISTE, [TELLER(gast)]);
    if (lage.becher) await gibAus(s, KORB, [BECHER(gast)]);
    s.leuchtePlatz(TELLER(gast), false);
  };
  const wer = gross(GAESTE[gast][0]);
  return {
    form: 'A3', ...optionen(n + 1, [n, n + 2]), kurz,
    async vor(s, e) {
      kommt(s);
      await e.sag(`Da kommt noch ${GAESTE[gast][0]}!`);
      await e.sag(kurz);
    },
    async eule(s, e) {
      kommt(s);
      await e.sag(`Da kommt noch ${GAESTE[gast][0]}!`);
      await e.sag(`Wir brauchen ${menge(n + 1, 'teller')}.`);
      await bringe(s);
    },
    async folge(s, e, { ok }) {
      if (ok) {
        await e.sag(`Ja, ${zahl(n + 1)}. ${wer} bekommt einen.`);
        await bringe(s);
        return;
      }
      s.leuchtePlatz(TELLER(gast), true);
      await e.sag(`${wer} hat noch keinen.`);
    },
    mitFolge: () => false,
    async zerlege(s, e) {
      await e.sag('Wer ist jetzt da? Ich zähle.');
      await zaehleUns(s, e, lage.da);
    },
    async loese(s, e) {
      await zaehleUns(s, e, lage.da);
      await e.sag(`Wir brauchen ${menge(n + 1, 'teller')}.`);
      await bringe(s);
    },
    wirkung(l) {
      kommtDazu(l, gast);
    },
  };
};

// ---------- P1.loeffel: Der Löffel neben dem Teller des Kindes (R3 Ma, Er, Pr)

const ZONE = `<g transform="translate(100 120)"><circle r="80" fill="${F.leuchten}" opacity=".35"/><circle r="80" fill="none" stroke="${F.leuchten}" stroke-width="10" stroke-dasharray="26 18"/></g>`;
const seitenBilder = (s, bild, tippbar = true) => SEITE.map((seite) => ({ bild, x: NEBEN[seite][0] - 50, y: NEBEN[seite][1] - 60, g: 0.5, tippbar }));

// Den Löffel an einen Platz bringen; liegt noch keiner, kommt er aus dem Korb.
async function legeLoeffel(s, wohin) {
  const k = [LOEFFEL.start, LOEFFEL.links, LOEFFEL.rechts].flatMap((p) => s.auf(p))[0] ?? s.lege(LOEFFEL.start, 1, { art: 'loeffel' })[0];
  if (k.platz !== wohin) await s.bewege(k, wohin);
}

schritte['P1.loeffel'] = (ctx) => {
  const { lage, frage, zufall: z } = ctx;
  const ziel = zw(z, 0, 1);
  const gemeinsam = {
    async eule(s, e) {
      if (ctx.ausfuehrlich) await e.sag('Jetzt fehlt noch dein Löffel.');
      await e.sag(`Der Löffel kommt ${SEITE[ziel]} neben den Teller.`);
      await legeLoeffel(s, LOEFFEL[SEITE[ziel]]);
    },
    async zerlege(s, e) {
      s.stelle(seitenBilder(s, ZONE, false));
      for (const i of [0, 1]) {
        s.leuchteDing(i, true);
        await e.sag(`Das ist ${SEITE[i]}.`);
        s.leuchteDing(i, false);
      }
    },
    mitFolge: () => false,
    wirkung(l) {
      l.loeffel = SEITE[ziel];
    },
  };

  if (frage === 'R3·Er') {
    const kurz = `Welcher Becher steht ${SEITE[ziel]}?`;
    let gezeigt = false;
    const zeige = async (s, e, ok) => {
      if (gezeigt) return;
      gezeigt = true;
      s.leuchteDing(ziel, true);
      await e.sag(`${ok ? 'Ja, dieser' : 'Dieser'} Becher steht ${SEITE[ziel]}.`);
      s.stelle([]);
    };
    return {
      ...gemeinsam,
      form: 'A2', dinge: true, richtig: ziel, kurz,
      async vor(s, e) {
        const [blau, orange] = seitenBilder(s, '', true);
        s.stelle([{ ...blau, bild: dingBild('becher', 80) }, { ...orange, bild: dingBild('becherOrange', 80) }]);
        await e.sag(kurz);
      },
      folge: (s, e, { ok }) => zeige(s, e, ok),
      loese: (s, e) => zeige(s, e, false),
      wirkung() {},
    };
  }

  if (frage === 'R3·Pr') {
    const ist = ziel;
    const sagt = ctx.fehlerDerEule ? 1 - ist : ist;
    const kurz = `Der Löffel liegt ${SEITE[sagt]}. Stimmt das?`;
    let gezeigt = false;
    const zeige = async (s, e, ok) => {
      if (gezeigt) return;
      gezeigt = true;
      if (sagt !== ist && !ok) await e.sag(`Oh, ich habe mich vertan. Er liegt ${SEITE[ist]}.`);
      else await e.sag(`${ok ? 'Ja, er' : 'Schau, er'} liegt ${SEITE[ist]}.`);
    };
    return {
      ...gemeinsam,
      form: 'JN', richtig: sagt === ist, kurz,
      async vor(s, e) {
        await legeLoeffel(s, LOEFFEL[SEITE[ist]]);
        await e.sag(kurz);
      },
      folge: (s, e, { ok }) => zeige(s, e, ok),
      loese: (s, e) => zeige(s, e, false),
    };
  }

  // R3 Ma: Das Kind legt den Löffel auf eine Seite.
  const kurz = `Leg den Löffel ${SEITE[ziel]} neben deinen Teller.`;
  let wahl = null;
  return {
    ...gemeinsam,
    form: 'H', kurz,
    async vor(s, e) {
      await legeLoeffel(s, LOEFFEL.start);
      await e.sag(kurz);
    },
    async tu(s) {
      s.stelle(seitenBilder(s, ZONE, true));
      s.tipp = ziel;
      wahl = await s.waehleDing({ leuchten: false });
      s.stelle([]);
      await legeLoeffel(s, LOEFFEL[SEITE[wahl]]);
      return wahl === ziel;
    },
    async folge(s, e, { ok }) {
      await e.sag(ok ? `Ja, der Löffel liegt ${SEITE[ziel]}.` : `Der Löffel liegt jetzt ${SEITE[wahl]}.`);
    },
    async loese(s, e) {
      await legeLoeffel(s, LOEFFEL[SEITE[ziel]]);
      await e.sag(`Jetzt liegt der Löffel ${SEITE[ziel]}.`);
    },
  };
};

// ---------- P1.fehlen: Folgefrage „Wie viele fehlen noch?“ (Z15 An, Z19 An)

schritte['P1.fehlen'] = (ctx) => {
  const { lage, frage } = ctx;
  const da = lage.da;
  const n = da.length;
  const fehlt = lage.fehlt?.ohne?.length ? lage.fehlt : { art: 'teller', ohne: [da.at(-1)] };
  const k = fehlt.ohne.length;
  const haben = n - k;
  const Art = fehlt.art === 'teller' ? 'Teller' : 'Becher';
  const plaetze = fehlt.ohne.map(fehlt.art === 'teller' ? TELLER : BECHER);
  const alle = da.map(fehlt.art === 'teller' ? TELLER : BECHER);
  const vorrat = fehlt.art === 'teller' ? KISTE : KORB;
  const kurz = `Wie viele ${Art} fehlen noch?`;
  const satz = frage === 'Z19·An' ? `Wir sind ${zahl(n)}. Es sind ${zahl(haben)} ${Art}. ${kurz}` : kurz;
  const bringe = async (s) => {
    await fuelle(s, alle, vorrat, lage);
  };
  return {
    form: 'A3', ...optionen(k, [haben, n]), kurz,
    async vor(s, e) {
      leuchteLeere(s, plaetze, true);
      await e.sag(satz);
    },
    async eule(s, e) {
      await e.sag(k === 1 ? `Es fehlt einer. Ich hole ${menge(1, fehlt.art)}.` : `Es fehlen ${zahl(k)}. Ich hole ${menge(k, fehlt.art)}.`);
      await bringe(s);
    },
    async folge(s, e, { ok }) {
      if (ok) {
        await e.sag(k === 1 ? 'Ja, einer fehlt. Ich hole ihn.' : `Ja, ${zahl(k)} fehlen. Ich hole sie.`);
        await bringe(s);
        return;
      }
      for (let i = 0; i < plaetze.length; i += 1) {
        s.leuchtePlatz(plaetze[i], false);
        await e.sag(zahl(i + 1));
        s.leuchtePlatz(plaetze[i], true);
      }
      await e.sag(k === 1 ? 'Es fehlt einer.' : `Es fehlen ${zahl(k)}.`);
    },
    mitFolge: () => false,
    async zerlege(s, e) {
      await e.sag('Schau, wo einer fehlt.');
      leuchteLeere(s, plaetze, true);
    },
    async loese(s, e) {
      await bringe(s);
      await e.sag(`Jetzt hat jeder einen ${Art}.`);
    },
    wirkung(l) {
      l.fehlt = null;
    },
  };
};

// ---------- Das Vorhaben P1 im Code: Aufbau, Anlass, offener Teil, Ende

vorhaben.P1 = {
  async aufbau(s, e, lage) {
    Object.assign(lage, neueLage(lage));
    zeigeSzene(s, lage);
    const vorrat = Math.min(8, lage.personen.length + 2);
    s.lege(KISTE, vorrat, { art: 'teller' });
    s.lege(KORB, vorrat, { art: 'becher' });
  },
  async anlass(s, e, lage) {
    await e.sag(anlassSatz(P1.anlass[lage.lauf?.anlass ?? 0] ?? P1.anlass[0], lage));
  },
  offen: {
    // Wer sitzt wo? Das Kind tippt auf einen Gast, der setzt sich neben es. Jede Antwort gilt.
    async 'P1.sitzen'(s, e, lage) {
      const gaeste = lage.da.filter(istGast);
      const nachbar = gaeste.at(-1);
      if (gaeste.length < 2) {
        await e.sag(`${gross(name(nachbar))} sitzt neben dir.`);
        return;
      }
      await e.sag('Wer soll neben dir sitzen?');
      gaeste.forEach((g) => leuchteGast(s, g, true));
      let still = false;
      const genug = setTimeout(() => {
        still = true;
        s.wartend?.abbrechen();
      }, STILLE.frage);
      let wahl = null;
      try {
        wahl = await s.warteAuf((hoere, ende) => gaeste.forEach((g) => hoere(s.gastBild(g), () => ende(g))));
      } catch (fehler) {
        if (!(fehler instanceof Abbruch)) throw fehler;
      }
      clearTimeout(genug);
      gaeste.forEach((g) => leuchteGast(s, g, false));
      if (!wahl && !still) return; // das Kind ist gegangen
      wahl ??= nachbar;
      if (wahl === nachbar) {
        await e.sag(`${gross(name(wahl))} sitzt schon neben dir.`);
        return;
      }
      // Die beiden tauschen die Plätze; ihre Teller und Becher wandern mit.
      const i = lage.personen.indexOf(wahl);
      const j = lage.personen.indexOf(nachbar);
      [lage.personen[i], lage.personen[j]] = [lage.personen[j], lage.personen[i]];
      const a = lage.da.indexOf(wahl);
      const b = lage.da.indexOf(nachbar);
      [lage.da[a], lage.da[b]] = [lage.da[b], lage.da[a]];
      zeigeSzene(s, lage);
      await s.warte(400);
      await e.sag(`${gross(name(wahl))} sitzt jetzt neben dir.`);
    },
  },
  // Alle essen: Auf jedem Teller liegt ein Stück Kuchen, und alle essen zugleich.
  async ende(s, e, lage) {
    const sitz = sitze(lage.personen);
    for (const p of lage.da) s.lege(ESSEN(p), 1, { art: 'kuchen' });
    await e.sag('Guten Appetit!');
    await Promise.all(lage.da.map((p) => s.iss(ESSEN(p), 1, sitz[p].mund)));
    await e.sag('Mmh, lecker!');
  },
};


// ---------- Die vier Keks-Vorhaben P2a bis P2d (Paket 1c)
// Die Mathematik kommt aus den Keks-Fragen des alten Picknicks (js/orte/picknick.js, Anhang A); wo dort eine
// Frage fehlt, aus dem Perlenfädeln (mit Keksen statt Perlen). ausFrage macht aus einer alten Frage einen
// Schritt: Die Szene (Decke, Korb, die Teller von Eule und Kind) bleibt, die Kekse legt jeder Schritt neu.
// Die alte Rückmeldung (nach) kommt erst, wenn es richtig ist oder die Eule löst; nach einem Fehler sagt die
// Folge nichts, damit der zweite Versuch etwas zählt.

const QUELLEN = [altPicknick, perlen];
const quelleVon = (frage) => QUELLEN.find((q) => q.KANN.includes(frage));

// Geliehene Fragen sprechen von Perlen und Matten; am Picknick sind es Kekse und Teller. Und die Eule
// urteilt nicht über sich, sie merkt es: „Da habe ich mich vertan.“
const WORTE = [
  [/eine Perle\b/g, 'einen Keks'], [/[Ee]ine Perle\b/g, 'Einen Keks'], [/jede Perle\b/g, 'jeden Keks'], [/Perlen/g, 'Kekse'], [/Perle\b/g, 'Keks'],
  [/die rote Matte/g, 'den roten Teller'], [/der roten Matte/g, 'dem roten Teller'], [/Matten/g, 'Teller'], [/Matte/g, 'Teller'],
  [/\beine mehr\b/g, 'einen mehr'], [/\b([Dd]u|[Ii]ch) eine\b/g, '$1 einen'],
  [/Das stimmt nicht\./g, 'Da habe ich mich vertan.'],
];
export const keksWorte = (text) => WORTE.reduce((t, [a, b]) => t.replace(a, b), text);
const mitWorten = (e) => new Proxy(e, {
  get(ziel, name) {
    if (name === 'sag' || name === 'ruf') return (text) => ziel[name](keksWorte(text));
    const wert = ziel[name];
    return typeof wert === 'function' ? wert.bind(ziel) : wert;
  },
});

// anlass(ctx): ein kurzer Satz aus welt.md vor der Bitte. Mehr: Felder, die den Schritt ergänzen (mit q und s).
export function ausFrage(anlass = null, mehr = () => ({})) {
  return (ctx) => {
    const quelle = quelleVon(ctx.frage);
    const q = quelle.erzeuge(ctx.frage, {
      raum: ctx.raum, zufall: ctx.zufall, kind: ctx.kind || figur('baer'), figurId: ctx.figurId, n: ctx.n, gaeste: (ctx.lage.gaeste?.length ?? 0) > 0,
    });
    const buehne = { s: null };
    const satz = anlass?.(ctx);
    const schritt = {
      form: q.form, kurz: keksWorte(q.kurz), karten: q.karten, richtig: q.richtig, soll: q.soll, waehle: q.waehle, dinge: q.dinge, alle: q.alle, loesung: q.loesung,
      tu: q.tu && ((s, e) => q.tu(s, mitWorten(e))),
      async vor(s, e) {
        buehne.s = s;
        s.leere();
        if (satz) await e.sag(satz);
        await q.vor(s, mitWorten(e));
      },
      // Die Eule macht den Schritt selbst, wie im alten Prototyp beim Vormachen (Spiel.macheVor).
      async eule(s, e) {
        buehne.s = s;
        s.leere();
        if (ctx.ausfuehrlich || ctx.vormachen) await e.sag(ctx.vormachen ? 'Schau, ich zeige es dir.' : 'Das mache ich. Schau zu.');
        else if (satz) await e.sag(satz);
        await q.vor(s, mitWorten(e));
        if (q.form === 'H') {
          await q.zeige(s, mitWorten(e));
        } else {
          if (q.form === 'A3' && q.karten) {
            s.zeigeKarten(q.karten);
            await s.warte(700);
            s.zeigeKarte(q.richtig);
          }
          await q.nach(s, mitWorten(e), false);
        }
        await s.warte(500);
        s.raeumeAntworten();
      },
      async folge(s, e, { ok }) {
        s.eulenkopf(ok ? 'nickt' : 'schaut');
        if (!ok) return;
        e.ton('richtig');
        await q.nach(s, mitWorten(e), true);
      },
      async zerlege(s, e) {
        await e.sag(q.form === 'H' ? 'Ich helfe dir.' : `Schau genau. ${schritt.kurz}`);
      },
      async loese(s, e) {
        s.eulenkopf('schaut');
        if (q.form === 'A3' && q.karten) s.zeigeKarte(q.richtig);
        if (q.form !== 'JN') s.zeigeLoesung(q);
        await q.nach(s, mitWorten(e), false);
      },
      mitFolge: () => false,
    };
    return Object.assign(schritt, mehr(q, buehne, ctx));
  };
}

const gast = (ctx) => (ctx.lage.gaeste?.[0] ? gross(GAESTE[ctx.lage.gaeste[0]][0]) : null);

// P2a Kekse für alle
schritte['P2a.hunger'] = ausFrage(() => 'Ich habe Hunger.', (q, b, ctx) => ({
  // Folge „zu wenig“: Liegen auf dem roten Teller weniger als gewünscht, fragt die Eule, wie viele noch fehlen.
  mitFolge(lage) {
    const hat = b.s?.auf('eule').length ?? 0;
    const soll = q.soll?.();
    if (ctx.frage !== 'Z5·Ma' || soll == null || hat >= soll || hat === 0) return false;
    lage.noch = { soll, hat };
    return true;
  },
  stimmt: () => ctx.frage !== 'Z5·Ma' || b.s?.auf('eule').length === q.soll?.(),
}));
schritte['P2a.federn'] = ausFrage(() => 'Ich zeige es mit meinen Federn.');
schritte['P2a.mehr'] = ausFrage((ctx) => (gast(ctx) ? `${gast(ctx)} will wissen: Wer hat mehr?` : null));
schritte['P2a.gerecht'] = ausFrage(() => 'Alle sollen gleich viele bekommen.');
schritte['P2a.gleich'] = ausFrage(() => 'Ich möchte so viele wie du.');

// Folgefrage nach „Gib mir n Kekse“ mit zu wenigen: Wie viele fehlen noch? (Z15 An)
schritte['P2a.noch'] = (ctx) => {
  const { lage, raum, zufall: z } = ctx;
  const soll0 = Math.max(2, zw(z, 2, Math.min(raum ?? 5, 9)));
  const noch = lage.noch ?? { soll: soll0, hat: zw(z, 1, soll0 - 1) };
  const k = noch.soll - noch.hat;
  const kurz = 'Wie viele Kekse fehlen noch?';
  const fuelle2 = async (s, e, zaehlen) => {
    for (let i = 1; i <= k; i += 1) {
      if (!s.auf('korb').length) s.lege('korb', 1);
      await s.gib('korb', 'eule', 1);
      if (zaehlen) await e.sag(zahl(noch.hat + i));
    }
  };
  return {
    form: 'A3', ...optionen(k, [noch.hat, noch.soll]), kurz,
    async vor(s, e) {
      if (s.auf('eule').length !== noch.hat) {
        s.leere();
        s.lege('eule', noch.hat);
      }
      if (!s.auf('korb').length) s.lege('korb', k + 2);
      s.leuchtePlatz('eule', true);
      await e.sag(`Ich wollte ${zahl(noch.soll)}. ${kurz}`);
    },
    async eule(s, e) {
      await e.sag(k === 1 ? 'Es fehlt einer.' : `Es fehlen ${zahl(k)}.`);
      await fuelle2(s, e, false);
    },
    async folge(s, e, { ok }) {
      if (!ok) return;
      s.leuchtePlatz('eule', false);
      await e.sag(k === 1 ? 'Ja, einer fehlt.' : `Ja, ${zahl(k)} fehlen.`);
      await fuelle2(s, e, false);
    },
    mitFolge: () => false,
    async zerlege(s, e) {
      await e.sag(`Ich habe ${zahl(noch.hat)}. Zähl weiter bis ${zahl(noch.soll)}.`);
    },
    async loese(s, e) {
      s.leuchtePlatz('eule', false);
      await e.sag(`Ich habe ${zahl(noch.hat)}. Ich zähle weiter.`);
      await fuelle2(s, e, true);
      await e.sag(k === 1 ? 'Es fehlt einer.' : `Es fehlen ${zahl(k)}.`);
    },
    wirkung(l) {
      l.noch = null;
    },
  };
};

// P2b Naschen und Nachschub
schritte['P2b.einer'] = ausFrage(() => 'Schau genau hin.');
schritte['P2b.nascht'] = ausFrage(() => 'Psst, ich nasche ein bisschen.');
schritte['P2b.dazu'] = ausFrage(() => 'Aus der Dose gibt es Nachschub.');
schritte['P2b.dose'] = ausFrage(() => 'In der Dose sind schon welche.');

// P2c Kekse vor Krümel verstecken
schritte['P2c.drunter'] = ausFrage(() => 'Schnell, Krümel kommt!');
schritte['P2c.schauen'] = ausFrage(() => 'Krümel schleicht herum.');
schritte['P2c.verrutscht'] = ausFrage(() => 'Oh, die Kekse sind verrutscht.');
schritte['P2c.lueften'] = ausFrage(() => 'Ich lüfte die Serviette kurz.');

// P2d Zwei Teller für später
schritte['P2d.anders'] = ausFrage(() => 'Wir legen Kekse für später zurück.');
schritte['P2d.andere'] = ausFrage(() => 'Auf einem Teller liegen schon welche.');
schritte['P2d.sagt'] = ausFrage(() => 'Ich zähle zusammen.');
schritte['P2d.zusammen'] = ausFrage(() => 'Welche Teller passen zusammen?');

// ---------- Szene der Keks-Vorhaben: die alte Picknickdecke, ein Gast, am Ende essen alle

// Ein offener Teil wartet höchstens so lange wie eine Frage. Liefert das Ergebnis, 'still' nach langer
// Stille, oder undefined, wenn das Kind gegangen ist.
async function offeneWahl(s, warte) {
  let still = false;
  const uhr = setTimeout(() => {
    still = true;
    s.wartend?.abbrechen();
  }, STILLE.frage);
  try {
    return await warte();
  } catch (fehler) {
    if (!(fehler instanceof Abbruch)) throw fehler;
    return still ? 'still' : undefined;
  } finally {
    clearTimeout(uhr);
  }
}

function keksSzene(id, offen) {
  return {
    kulisse: 'picknick',
    async aufbau(s, e, lage) {
      const gaeste = (lage.lauf?.gaeste ?? []).filter((g) => g !== lage.figurId && GAESTE[g]);
      Object.assign(lage, { gaeste, noch: null });
      if (gaeste[0]) s.setzeGast(gaeste[0]);
      s.leere();
    },
    async anlass(s, e, lage) {
      const saetze = welt.vorhaben.find((x) => x.id === id).anlass;
      const satz = saetze[lage.lauf?.anlass ?? 0] ?? saetze[0];
      // Wie im alten Picknick: Der Gast winkt, solange die Eule den Anlass erzählt. Auf der alten Decke ist
      // neben den beiden Tellern kein Platz für ihn; beim Essen am Ende sitzt er mit am Teller.
      if (lage.gaeste.length) s.zeigeBesuch(true);
      if (satz) await e.sag(satz);
      s.zeigeBesuch(false);
    },
    offen,
    async ende(s, e) {
      s.leere();
      s.zeigeAbschluss();
      await e.sag('Jetzt essen wir.');
      await s.esseKekse();
      await e.sag('Mmh, lecker!');
    },
  };
}

const anteil = (a, b) => (b > a ? 'Du hast ja auch mehr Hunger.' : a > b ? 'Oh, so viele für mich. Danke!' : 'Gleich viele für uns.');

vorhaben.P2a = {
  ...keksSzene('P2a', {
    // Sieben Kekse für zwei: Jede Aufteilung gilt, die Eule nimmt sie freundlich auf.
    async 'P2a.sieben'(s, e) {
      s.leere();
      s.lege('korb', 7);
      await e.sag('Hier sind sieben Kekse. Teil sie für uns zwei auf.');
      const r = await offeneWahl(s, () => s.verteile('korb', ['eule', 'kind']).then(() => true));
      if (r === undefined) return;
      if (r === 'still' && !s.auf('eule').length && !s.auf('kind').length) await teileAus(s, 7, ['kind', 'eule']);
      await e.sag(anteil(s.auf('eule').length, s.auf('kind').length));
    },
  }),
  // Vor dem ersten Schritt: die Einstufung als Bitten der Eule (D11), wenn das Kind noch nicht eingestuft ist.
  einstufung: { 'Z5·Ma': 'P2a.hunger', 'Z8·Er': 'P2a.mehr' },
};

vorhaben.P2b = keksSzene('P2b', {
  async 'P2b.letzter'(s, e) {
    s.leere();
    s.lege('eule', 2);
    s.lege('kind', 2);
    s.lege('korb', 1);
    await e.sag('Einer ist noch übrig. Wer bekommt den letzten Keks?');
    let wer = await offeneWahl(s, () => s.waehlePlatz());
    if (wer === undefined) return;
    if (wer === 'still') wer = 'kind';
    await s.gib('korb', wer, 1);
    await e.sag(wer === 'kind' ? 'Lass ihn dir schmecken!' : 'Danke, das ist lieb!');
  },
});

vorhaben.P2c = keksSzene('P2c', {
  async 'P2c.wo'(s, e) {
    s.leere();
    s.lege('korb', 4);
    await e.sag('Wo verstecken wir die Kekse? Tipp auf einen Teller.');
    let wo = await offeneWahl(s, () => s.waehlePlatz());
    if (wo === undefined) return;
    if (wo === 'still') wo = 'eule';
    await s.gib('korb', wo, 4);
    s.decke(wo);
    await e.sag('Gut versteckt. Krümel findet sie nicht.');
  },
});

vorhaben.P2d = keksSzene('P2d', {
  async 'P2d.aufteilen'(s, e, lage) {
    const n = (lage.raum ?? 5) >= 5 ? 5 : 3;
    s.leere();
    s.lege('korb', n);
    await e.sag(`Hier sind ${zahl(n)} Kekse für die zwei Teller. Wie viele bekommt jeder?`);
    const r = await offeneWahl(s, () => s.verteile('korb', ['eule', 'kind']).then(() => true));
    if (r === undefined) return;
    if (r === 'still' && !s.auf('eule').length && !s.auf('kind').length) await teileAus(s, n, ['kind', 'eule']);
    const a = s.auf('eule').length;
    const b = s.auf('kind').length;
    await e.sag(`${gross(zahl(a))} und ${zahl(b)}. Zusammen ${zahl(a + b)}.`);
  },
});

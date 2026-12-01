// Das Vorhaben an der Kreuzung (docs/welt.md, docs/umsetzung.md 5.2, Paket 1d): K1 „Wer kommt mit?“.
// Morgens warten die Gäste auf der Bank. Sie werden gezählt, einer kommt dazu, einer muss heim, und die Eule
// fragt nach dem Weg nach rechts. Danach wählt das Kind am Wegweiser (js/tag.js).
import welt from '../../inhalt/welt.js';
import { zahl, gross } from '../sprache.js';
import { GAESTE, erzaehle, grundSatz } from '../geschichte.js';
import { optionen, kommt as kommtDazu, geht as gehtWeg } from '../bausteine/gemeinsam.js';
import { zeigeKreuzung } from '../wegweiser.js';

export const schritte = {};
export const vorhaben = {};

const K1 = welt.vorhaben.find((v) => v.id === 'K1');
const istGast = (p) => p !== 'eule' && p !== 'kind';
const wer = (g) => GAESTE[g][0];
const SEITE = ['links', 'rechts'];

// Die Lage eines Laufs wie bei P1 (js/vorhaben/picknick.js): alle Personen, wer schon da ist, wer später
// kommt. Kommt im Lauf jemand dazu (K1.kommt), ist es der letzte Gast; so bleibt „einer mehr“ im Zahlenraum.
export function neueLage({ lauf = null, raum = null, schritte: ids = [], figurId = null } = {}) {
  const r = raum ?? lauf?.raum ?? 5;
  let gaeste = (lauf?.gaeste ?? []).filter((g) => g !== figurId && GAESTE[g]);
  gaeste = [...new Set(gaeste)].slice(0, Math.max(1, r - 2));
  if (!gaeste.length) gaeste = [Object.keys(GAESTE).find((g) => g !== figurId)];
  const spaeter = ids.includes('K1.kommt') ? gaeste.at(-1) : null;
  const personen = ['eule', 'kind', ...gaeste];
  return { personen, da: personen.filter((p) => p !== spaeter), spaeter, gaeste, kam: null, heim: null, holt: null };
}

// Wer bei K1.geht heimgeht: nicht der, der gerade kam, und möglichst nicht der Gast des Tages. Ist nur ein
// Gast da, geht er nur kurz seinen Rucksack holen und kommt am Ende wieder (holt), damit der Tag Gäste hat.
export function werGeht(lage) {
  const da = lage.da.filter(istGast);
  if (da.length < 2) return { gast: da[0], kommtWieder: true };
  const ohne = da.filter((g) => g !== lage.kam);
  const lieber = ohne.filter((g) => g !== lage.gaeste[0]);
  return { gast: (lieber.length ? lieber : ohne).at(-1), kommtWieder: false };
}

// Der Anlass an der Kreuzung: der Gruß mit den Gästen (welt.js), dann der Grund des Tages (js/geschichte.js).
export function anlassSatz(vorlage, lage, tag = null) {
  const alle = lage.gaeste.map(wer);
  const liste = alle.length > 1 ? `${alle.slice(0, -1).join(', ')} und ${alle.at(-1)}` : alle[0];
  const ersterDa = lage.da.find(istGast) ?? lage.gaeste[0];
  let satz = vorlage;
  if (alle.length === 1) satz = satz.replace('{Gaeste} kommen', '{Gaeste} kommt');
  satz = satz.replace('{Gaeste}', gross(liste)).replace('{Gast}', gross(wer(ersterDa)));
  if (!satz.startsWith('Guten Morgen')) satz = `Guten Morgen! ${satz}`;
  const grund = tag?.anlass?.grund && lage.gaeste.includes(tag.anlass.gast) ? ` ${grundSatz(tag.anlass)}` : '';
  return satz + grund;
}

// Der Satz am Morgen, wenn K1 nicht läuft: „Guten Morgen! Heute besucht uns der Bär. Er hat großen Hunger.“
export function morgenSatz(tag) {
  if (!tag?.anlass?.gast) return 'Guten Morgen!';
  if (!tag.anlass.grund) return `Guten Morgen! ${gross(wer(tag.anlass.gast))} kommt heute mit.`;
  return `Guten Morgen! ${erzaehle({ ort: 'picknick', ...tag.anlass }).kurz}`;
}

// ---------- Das Bild

const zeige = (s, lage) => zeigeKreuzung(s, { gaeste: lage.da.filter(istGast), grau: lage.lauf?.grau ?? [] });

function leuchte(s, p, an) {
  if (istGast(p)) s.gastBild(p)?.querySelector('.schein')?.setAttribute('opacity', an ? '.75' : '0');
  else s.leuchtePlatz(`person:${p}`, an);
}

// Die Eule zählt, wer da ist. worte: was sie zu jedem sagt (sonst eins, zwei, drei …); doppelt: diesen
// zählt sie zweimal; aus: diesen lässt sie aus.
async function zaehleUns(s, e, da, { worte = null, doppelt = null, aus = null } = {}) {
  const folge = da.flatMap((p) => (p === aus ? [] : p === doppelt ? [p, p] : [p]));
  for (let i = 0; i < folge.length; i += 1) {
    leuchte(s, folge[i], true);
    await e.sag(zahl(worte ? worte[i] : i + 1));
    leuchte(s, folge[i], false);
  }
}

// ---------- K1.zaehlen: Wie viele sind wir heute? (Z6 Er)

schritte['K1.zaehlen'] = (ctx) => {
  const { lage } = ctx;
  const n = lage.da.length;
  const kurz = 'Wie viele sind wir heute?';
  const frager = lage.da.find(istGast);
  return {
    form: 'A3', ...optionen(n, [n - 1, n + 1]), kurz,
    async vor(s, e) {
      await e.sag(frager ? `${gross(wer(frager))} fragt: ${kurz}` : kurz);
    },
    async eule(s, e) {
      if (ctx.ausfuehrlich) await e.sag('Ich zähle, wer da ist.');
      await zaehleUns(s, e, lage.da);
      await e.sag(`Wir sind ${zahl(n)}.`);
    },
    async folge(s, e, { ok }) {
      if (ok) await e.sag(`Ja, wir sind ${zahl(n)}.`);
      else await e.sag('Schau, wer auf der Bank sitzt.');
    },
    mitFolge: () => false,
    async zerlege(s, e) {
      await e.sag('Ich fange an. Ich bin eins.');
      leuchte(s, 'eule', true);
      await s.warte(600);
      leuchte(s, 'eule', false);
    },
    async loese(s, e) {
      await zaehleUns(s, e, lage.da);
      await e.sag(`Wir sind ${zahl(n)}.`);
    },
    wirkung() {},
  };
};

// ---------- K1.kommt: Noch einer kommt dazu (Z9 Er, Z16 An)

schritte['K1.kommt'] = (ctx) => {
  const { lage, frage } = ctx;
  const n = lage.da.length;
  const gast = lage.spaeter ?? lage.gaeste.find((g) => !lage.da.includes(g)) ?? Object.keys(GAESTE).find((g) => g !== ctx.figurId && !lage.personen.includes(g));
  const kurz = 'Wie viele sind wir jetzt?';
  const kommt = (s) => {
    kommtDazu(lage, gast);
    lage.kam = gast;
    zeige(s, lage);
  };
  // Z9 Er: Die Eule nennt die Zahl vorher, das Kind soll nicht neu zählen. Z16 An: Jemand kommt dazu.
  const anfang = frage === 'Z9·Er' ? `Wir sind ${zahl(n)}. Da kommt noch ${wer(gast)}!` : `${gross(zahl(n))} warten an der Kreuzung. ${gross(wer(gast))} kommt dazu.`;
  return {
    form: 'A3', ...optionen(n + 1, [n, n + 2]), kurz,
    async vor(s, e) {
      kommt(s);
      await e.sag(anfang);
      await e.sag(kurz);
    },
    async eule(s, e) {
      kommt(s);
      await e.sag(`Da kommt noch ${wer(gast)}!`);
      await e.sag(`Einer mehr. Jetzt sind wir ${zahl(n + 1)}.`);
    },
    async folge(s, e, { ok }) {
      if (ok) await e.sag(`Ja, ${zahl(n + 1)}. Hallo, ${wer(gast).split(' ')[1]}!`);
      else await e.sag(`${gross(wer(gast))} sitzt jetzt auch auf der Bank.`);
    },
    mitFolge: () => false,
    async zerlege(s, e) {
      await e.sag(`Wir waren ${zahl(n)}. Einer kam dazu.`);
      leuchte(s, gast, true);
      await s.warte(600);
      leuchte(s, gast, false);
    },
    async loese(s, e) {
      await zaehleUns(s, e, lage.da);
      await e.sag(`Jetzt sind wir ${zahl(n + 1)}.`);
    },
    wirkung(l) {
      kommtDazu(l, gast);
      l.kam = gast;
    },
  };
};

// ---------- K1.geht: Ein Gast muss heim (Z17 An)

schritte['K1.geht'] = (ctx) => {
  const { lage } = ctx;
  // Sitzt noch kein Gast da (K1.kommt lief nicht oder kommt erst später), ist der späte Gast schon da.
  if (!lage.da.some(istGast) && lage.spaeter) kommtDazu(lage, lage.spaeter);
  const n = lage.da.length;
  const { gast, kommtWieder } = werGeht(lage);
  const Wer = gross(wer(gast));
  const kurz = 'Wie viele sind wir jetzt?';
  const anfang = kommtWieder ? `${Wer} holt schnell den Rucksack. Tschüss!` : `${Wer} muss heim. Tschüss!`;
  const geht = (s) => {
    gehtWeg(lage, gast);
    if (kommtWieder) lage.holt = gast;
    else lage.heim = gast;
    zeige(s, lage);
  };
  return {
    form: 'A3', ...optionen(n - 1, [n, n - 2]), kurz,
    async vor(s, e) {
      await e.sag(anfang);
      geht(s);
      await e.sag(kurz);
    },
    async eule(s, e) {
      await e.sag(anfang);
      geht(s);
      await e.sag(`Einer weniger. Jetzt sind wir ${zahl(n - 1)}.`);
    },
    async folge(s, e, { ok }) {
      if (ok) await e.sag(`Ja, jetzt sind wir ${zahl(n - 1)}.`);
      else await e.sag(`Schau, ${wer(gast)} ist weg.`);
    },
    mitFolge: () => false,
    async zerlege(s, e) {
      await e.sag(`Wir waren ${zahl(n)}. Einer ist gegangen.`);
    },
    async loese(s, e) {
      await zaehleUns(s, e, lage.da);
      await e.sag(`Jetzt sind wir ${zahl(n - 1)}.`);
    },
    wirkung(l) {
      if (!l.da.includes(gast)) return;
      gehtWeg(l, gast);
      if (kommtWieder) l.holt = gast;
      else l.heim = gast;
    },
  };
};

// ---------- K1.verzaehlt: Die Eule zählt die Freunde (Z3 Pr: die Zahlwörter, Z4 Pr: jeden einmal)

schritte['K1.verzaehlt'] = (ctx) => {
  const { lage, frage, fehlerDerEule } = ctx;
  const da = lage.da;
  const n = da.length;
  const kurz = 'Habe ich richtig gezählt?';
  // Z3: Sie lässt beim letzten ein Zahlwort aus („eins, zwei, vier“). Z4: Sie zählt einen doppelt.
  const fehler = !fehlerDerEule ? {} : frage === 'Z3·Pr' ? { worte: [...da.slice(0, -1).map((_, i) => i + 1), n + 1] } : { doppelt: da.at(-1) };
  const gesagt = fehlerDerEule ? n + 1 : n;
  let gezeigt = false;
  const richtigZaehlen = async (s, e) => {
    if (gezeigt) return;
    gezeigt = true;
    await zaehleUns(s, e, da);
    await e.sag(`Wir sind ${zahl(n)}.`);
  };
  return {
    form: 'JN', richtig: !fehlerDerEule, kurz,
    async vor(s, e) {
      await e.sag('Ich zähle uns.');
      await zaehleUns(s, e, da, fehler);
      await e.sag(`Wir sind ${zahl(gesagt)}. ${kurz}`);
    },
    async eule(s, e) {
      await e.sag('Ich zähle uns.');
      await zaehleUns(s, e, da);
      await e.sag(`Wir sind ${zahl(n)}.`);
    },
    async folge(s, e, { ok }) {
      if (ok && !fehlerDerEule) {
        gezeigt = true;
        await e.sag(`Ja, wir sind ${zahl(n)}.`);
        return;
      }
      if (fehlerDerEule) await e.sag(ok ? 'Stimmt, ich habe mich verzählt.' : 'Oh! Ich habe mich verzählt.');
      else await e.sag('Ich zähle noch mal.');
      await richtigZaehlen(s, e);
    },
    mitFolge: () => false,
    async zerlege(s, e) {
      await e.sag('Ich zähle langsam. Hör gut zu.');
    },
    loese: richtigZaehlen,
    wirkung() {},
  };
};

// ---------- K1.richtung: Die Eule möchte nach rechts, das Kind zeigt den Weg (R3 An)

const PFEIL = (seite) => `<g transform="translate(100 120) scale(${seite === 'links' ? -1 : 1} 1)"><circle r="96" fill="#FFFDF8" opacity=".85"/>
  <path d="M-60 -22 H14 V-58 L70 0 L14 58 V22 H-60 Z" fill="#3D8BD3" stroke="#2E6FAF" stroke-width="6" stroke-linejoin="round"/></g>`;
const pfeile = (tippbar) => SEITE.map((seite, i) => ({ bild: PFEIL(seite), x: i ? 1090 : 330, y: 560, g: 0.8, tippbar }));

schritte['K1.richtung'] = (ctx) => {
  const kurz = 'Zeig mir den Weg nach rechts.';
  let wahl = null;
  return {
    form: 'H', kurz,
    async vor(s, e) {
      s.stelle(pfeile(true));
      await e.sag('Ich möchte nach rechts schauen.');
      await e.sag(kurz);
    },
    async tu(s) {
      s.tipp = 1;
      wahl = await s.waehleDing({ leuchten: false });
      return wahl === 1;
    },
    async eule(s, e) {
      s.stelle(pfeile(false));
      if (ctx.ausfuehrlich) await e.sag('Wo ist rechts? Auf der Seite, wo du stehst.');
      s.leuchteDing(1, true);
      await e.sag('Hier geht es nach rechts.');
      s.stelle([]);
    },
    async folge(s, e, { ok }) {
      s.leuchteDing(wahl ?? 1, true);
      await e.sag(ok ? 'Ja, da ist rechts.' : `Da ist ${SEITE[wahl ?? 0]}.`);
      s.leuchteDing(wahl ?? 1, false);
      if (ok) s.stelle([]);
    },
    mitFolge: () => false,
    async zerlege(s, e) {
      s.stelle(pfeile(true));
      for (const i of [0, 1]) {
        s.leuchteDing(i, true);
        await e.sag(`Das ist ${SEITE[i]}.`);
        s.leuchteDing(i, false);
      }
    },
    async loese(s, e) {
      s.stelle(pfeile(false));
      s.leuchteDing(1, true);
      await e.sag('Hier ist rechts.');
      s.stelle([]);
    },
    wirkung() {},
  };
};

// ---------- Die Szene

vorhaben.K1 = {
  kulisse: 'welt',
  async aufbau(s, e, lage) {
    Object.assign(lage, neueLage(lage));
    zeige(s, lage);
  },
  async anlass(s, e, lage, tag) {
    await e.sag(anlassSatz(K1.anlass[lage.lauf?.anlass ?? 0] ?? K1.anlass[0], lage, tag));
  },
  offen: {
    // „Wohin möchtest du zuerst?“ fragt js/tag.js gleich danach am Wegweiser.
    async 'K1.weg'() {},
  },
  // Wer heimging, fehlt den Rest des Tages; wer nur den Rucksack holte, ist wieder da.
  async ende(s, e, lage, tag) {
    if (lage.holt) {
      kommtDazu(lage, lage.holt);
      zeige(s, lage);
      await e.sag(`Da ist ${wer(lage.holt)} wieder. Los geht's!`);
    } else await e.sag("Los geht's!");
    if (tag) tag.gaeste = lage.da.filter(istGast);
  },
};

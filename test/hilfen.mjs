// Ein kleiner Inhalt für Tests, damit die Regeln einzeln prüfbar sind.
import { baueInhalt } from '../inhalt/index.js';
import { Abbruch } from '../js/buehne.js';

export function kleinerInhalt() {
  const f = (id, perspektiven, mehr = {}) => ({
    id, name: id, bereich: 'zahl', stufe: 1, vorstufen: [], perspektiven: perspektiven.split(' '),
    zahlenraeume: [], art: 'konzept', kern: true, alter: 3, ...mehr,
  });
  const faehigkeiten = [
    f('A', 'Ma Er Vo Pr An'),
    f('B', 'Ma Er Vo Pr', { vorstufen: ['A'], stufe: 2, alter: 4 }),
    f('C', 'Ma Pr', { art: 'ablauf', zahlenraeume: [3, 5], alter: { 3: 3, 5: 4 } }),
    f('D', 'Ma Er Vo', { vorstufen: ['C'], zahlenraeume: [3, 5], stufe: 3, alter: { 3: 4, 5: 5 } }),
  ];
  const form = { Ma: 'H', Er: 'A3', Vo: 'A3', Pr: 'JN', An: 'A3' };
  const fragen = faehigkeiten.flatMap((x) =>
    x.perspektiven.map((p) => ({ faehigkeit: x.id, perspektive: p, antwort: form[p], satz: '…', szene: '' })),
  );
  const orte = [
    { id: 'eins', eltern: { satz: 's', vorschlag: 'v' }, handlungen: [
      { id: 'eins-1', fragen: ['A·Ma', 'A·Er', 'A·Vo', 'A·Pr', 'B·Ma', 'B·Er', 'B·Vo', 'B·Pr'] },
      { id: 'eins-2', fragen: ['C·Ma', 'C·Pr', 'D·Ma', 'D·Er', 'D·Vo'] },
    ] },
    { id: 'zwei', eltern: { satz: 's', vorschlag: 'v' }, handlungen: [{ id: 'zwei-1', fragen: ['A·An'] }] },
  ];
  return baueInhalt({ faehigkeiten, fragen, orte });
}

// Trägt Antworten ein: richtige('A', 'Ma', ['s1', 's1', 's2'])
export function antworte(L, inhalt, stand, key, perspektive, sitzungen, richtig = true, jetzt = 0) {
  let letzte;
  for (const sitzung of sitzungen) letzte = L.werte(inhalt, stand, { key, perspektive, richtig, sitzung, jetzt });
  return letzte;
}

// Eine kleine Welt zum kleinen Inhalt: zwei Orte, eine Kreuzung, ein Bach und fünf Vorhaben.
// Sie besteht pruefeWelt. aendere(welt) darf eine Kopie verändern, damit ein Test eine Regel bricht.
export function kleineWelt(aendere = () => {}) {
  const v = (id, platz, schritte, mehr = {}) => ({
    id, name: id, platz, gewand: id, zwilling: [], raeume: [3, 5], gaeste: [1, 4],
    anlass: ['{Gast} ist da.', 'Wir fangen an.'],
    eltern: { satz: 's', vorschlag: 'v' },
    schritte, offen: [], ende: 'fertig', ...mehr,
  });
  const s = (id, fragen, mehr = {}) => ({ id, was: id, fragen, baustein: 'verteilen', ...mehr });
  const welt = {
    plaetze: [
      { id: 'kreuzung', name: 'Kreuzung', art: 'kreuzung' },
      { id: 'eins', name: 'Eins', art: 'ort', wunsch: ['Ich möchte zu eins.'] },
      { id: 'zwei', name: 'Zwei', art: 'ort', wunsch: ['Ich möchte zu zwei.'] },
      { id: 'bach', name: 'Bach', art: 'weg' },
    ],
    querwege: [{ von: 'eins', nach: 'zwei', ueber: 'bach' }],
    vorhaben: [
      v('E1', 'eins', [
        s('E1.a', ['A·Ma', 'A·Er'], { noetig: true }),
        s('E1.c', ['C·Ma', 'C·Pr'], { folge: 'E1.f' }),
        s('E1.f', ['D·Er'], { nurFolge: true }),
      ], { zwilling: ['N1'], reihenfolgen: [['E1.a', 'E1.c'], ['E1.c', 'E1.a']] }),
      v('E2', 'eins', [
        s('E2.b', ['B·Ma', 'B·Er', 'B·Vo', 'B·Pr']),
        s('E2.d', ['D·Ma', 'D·Vo']),
      ]),
      v('N1', 'zwei', [
        s('N1.a', ['A·Vo', 'A·Pr', 'A·An']),
        s('N1.c', ['C·Ma']),
        s('N1.d', ['D·Ma', 'D·Er']),
      ], { zwilling: ['E1'] }),
      v('N2', 'zwei', [s('N2.b', ['B·Ma']), s('N2.a', ['A·Ma'])], { raeume: undefined, gaeste: [0, 4], anlass: ['Los.', 'Auf geht es.'] }),
      v('U', undefined, [s('U.a', ['A·Er']), s('U.b', ['B·Er'])], { ueberall: true, raeume: undefined }),
    ],
  };
  const kopie = structuredClone(welt);
  aendere(kopie);
  const k = kleinerInhalt();
  return baueInhalt({ faehigkeiten: k.faehigkeiten, fragen: k.fragen, orte: k.orte, welt: kopie });
}

// Attrappe der Bühne und der Eule für den Ablauf eines Vorhabens (Paket 1a): Alles ist sofort erledigt,
// die Antworten des Kindes kommen der Reihe nach aus der Liste. Eine Antwort ist
//   true oder false   (bei Karten: die richtige Karte oder eine falsche)
//   { eule: 2, dann } das Kind tippt zweimal auf die Eule, dann antwortet es mit dann
//   { weg: true }     das Kind verlässt die Szene
// log sammelt, was geschieht, in Kurzform.
export function attrappe(antworten = []) {
  const log = [];
  const naechste = () => {
    if (!antworten.length) throw new Error('keine Antwort mehr in der Liste');
    const a = antworten.shift();
    if (a?.weg) {
      s.beiKarte();
      throw new Abbruch();
    }
    if (a?.eule) {
      for (let i = 0; i < a.eule; i += 1) s.beiEule();
      return a.dann;
    }
    return a;
  };
  const s = {
    log, wartend: null, reif: false, hilfe: null,
    beiKarte() {}, beiEule() {}, beiTipp() {}, beiFertigBereit() {},
    leere() {}, dran() {}, abbrechen() {}, zeigeAntworten() {},
    warte: async () => {},
    eulenkopf: (a) => log.push(`kopf ${a}`),
    jaNein: async () => naechste(),
    waehleKarte: async (karten, weg) => (naechste() ? 1 : weg === 0 ? 2 : 0),
    tue: async () => naechste(),
  };
  const eule = { log, sag: async (t) => log.push(`sagt: ${t}`), ruf: (t) => log.push(`ruft: ${t}`), ton() {}, schweig() {} };
  return { s, eule, log };
}

// Test-Schritte zu kleineWelt(): ein Schritt je ID, die Form kommt aus der Frage (Ma Handlung, Er Vo An
// drei Karten, Pr Daumen). Die richtige Karte ist 1. Beim Prüfen ist „alles richtig“ (Daumen hoch) nur
// richtig, wenn sich die Eule nicht vertan hat (D13). Jede Methode schreibt in log; loese und wirkung
// schreiben in die Lage, damit ein Test sehen kann, ob die Welt stimmig ist.
export function testSchritte(log) {
  const FORM = { Ma: 'H', Er: 'A3', Vo: 'A3', An: 'A3', Pr: 'JN' };
  return (id, ctx) => {
    const perspektive = ctx.frage.split('·')[1];
    const form = FORM[perspektive];
    return {
      form, kurz: `${id}?`, karten: [{}, {}, {}], richtig: form === 'JN' ? !ctx.fehlerDerEule : 1,
      async vor() { log.push(`vor ${id} ${ctx.frage}`); },
      async tu(s) { return s.tue(); },
      async eule() { log.push(`eule ${id}${ctx.vormachen ? ' vormachen' : ''}${ctx.ausfuehrlich ? ' ausführlich' : ''}`); },
      async folge(s, e, r) { log.push(`folge ${id} ${r.ok}${r.fehlerDerEule ? ' eule-vertan' : ''}`); },
      async zerlege() { log.push(`zerlege ${id}`); },
      async loese() { log.push(`loese ${id}`); ctx.lage[id] = 'in Ordnung'; },
      wirkung(lage) { lage[id] ??= 'in Ordnung'; },
    };
  };
}

// ---------- Neubau: die Attrappe der Bühne im Querformat (docs/neubau.md, Abschnitt 4)

// Hat genau die Methoden aus SCHNITTSTELLE in js/quer/buehne.js. Sie erledigt jede Bewegung sofort, schreibt
// jeden Aufruf ins Protokoll und liefert Antworten aus einer Liste. Dazu führt sie ein kleines Modell der
// Szene, damit Tests die Lage prüfen können:
//   protokoll    [{ m: 'geheZu', a: ['hase', 'sitz:hase'] }, …]
//   gesprochen   [{ figur, text, pitch, rate }]   welche Figur mit welchen Werten gesprochen hat
//   wo           { hase: 'sitz:hase', eule: 'vorrat:teller' }   wo jede Figur steht
//   dinge        [{ art, nr, ort, traeger }]      ort: wo es liegt; traeger: wer es gerade hält
//   vorrat       { teller: 3 }
// antworten: der Reihe nach für karten, daumen, weiter, tippe und ziehe. Ist die Liste leer, kommt null
// (der Spieler tut nichts). Eine Funktion in der Liste bekommt (methode, argumente) und liefert die Antwort.
import { SCHNITTSTELLE, GESTEN } from '../js/quer/buehne.js';
import { stimmeVon } from '../js/stimmen.js';
import { fuerOhr } from '../js/quer/sprechen.js';
import { FIG } from '../js/quer/figuren.js';

export function attrappeQuer(antworten = []) {
  const offen = [...antworten];
  const b = {
    protokoll: [], gesprochen: [], rueck: {}, wo: {}, sitz: {}, dinge: [], vorrat: {}, offen: {}, zugedeckt: {}, station: null, blase: null, antwortfeld: null,
    rufe: (m) => b.protokoll.filter((p) => p.m === m).map((p) => p.a),
    liegtAuf: (ort) => b.dinge.filter((d) => d.ort === ort && !d.traeger),
    restAntworten: () => offen.length,
  };
  const figur = (wer) => {
    if (!(wer in b.wo)) throw new Error(`Die Figur ist nicht auf der Bühne: ${wer}`);
  };
  const sprich = (wer, satz) => {
    figur(wer);
    b.gesprochen.push({ figur: wer, text: fuerOhr(satz), ...stimmeVon(wer) });
  };
  const frage = (m, a) => {
    b.antwortfeld = m;
    if (!offen.length) return null;
    const w = offen.shift();
    return typeof w === 'function' ? w(m, a) : w;
  };
  let nr = 0;
  const neuesDing = (art, ort) => {
    const d = { art, nr: (nr += 1), ort, traeger: null, heim: null };
    b.dinge.push(d);
    return d;
  };
  const tu = {
    zeigeStation(kulisse) {
      Object.assign(b, { wo: {}, sitz: {}, dinge: [], vorrat: {}, offen: {}, station: kulisse?.id ?? kulisse?.LAYOUT?.id ?? null, blase: null, antwortfeld: null, ansichtName: kulisse?.ausschnitte ? 'weit' : null });
    },
    setzeFigur(id, sitz, { draussen = false } = {}) {
      if (!FIG[id]) throw new Error(`Unbekannte Figur: ${id}`);
      b.sitz[id] = sitz;
      b.wo[id] = draussen ? 'aus' : `sitz:${id}`;
    },
    stelleVorrat(art, n, ort = art === 'keks' ? 'dose' : 'vorrat') {
      b.vorrat[art] = n;
      if (ort === 'dose') b.offen.dose ??= false;
    },
    raeumeAntworten() { b.antwortfeld = null; },
    geheZu(wer, ort) { figur(wer); b.wo[wer] = ort; },
    fliegeZu(wer, ort) {
      if (wer !== 'eule') throw new Error(`Nur die Eule fliegt, nicht: ${wer}`);
      figur(wer);
      b.wo[wer] = ort;
    },
    schaue(wer) { figur(wer); },
    dreheUm(wer, um = true) { figur(wer); b.rueck[wer] = um; },
    geste(wer, art) {
      figur(wer);
      if (!GESTEN.includes(art)) throw new Error(`Unbekannte Geste: ${art}`);
    },
    nimm(wer, ding) {
      figur(wer);
      let d = ding;
      if (typeof ding === 'string') {
        if (!(b.vorrat[ding] > 0)) throw new Error(`Kein Vorrat mehr: ${ding}`);
        b.vorrat[ding] -= 1;
        d = neuesDing(ding, null);
      } else if (d.ort?.startsWith('vorrat:')) b.vorrat[d.art] -= 1;
      d.heim = d.ort;
      d.ort = null;
      d.traeger = wer;
      return d;
    },
    trage(wer, ding, ort) {
      const d = typeof ding === 'string' || ding.traeger !== wer ? tu.nimm(wer, ding) : ding;
      b.wo[wer] = ort;
      return d;
    },
    lege(ding, ort) {
      if (ding.ort?.startsWith('vorrat:') && !ding.traeger) b.vorrat[ding.art] -= 1;
      ding.heim = ding.traeger ? ding.heim : ding.ort;
      ding.traeger = null;
      ding.ort = ort;
      if (ort === 'dose' && ding.art === 'keks') {
        b.vorrat.keks += 1;
        b.dinge = b.dinge.filter((d) => d !== ding);
      }
      if (typeof ort === 'string' && ort.startsWith('vorrat:')) b.vorrat[ort.split(':')[1]] = (b.vorrat[ort.split(':')[1]] ?? 0) + 1;
    },
    rutscheZurueck(ding) {
      ding.ort = ding.heim;
      ding.traeger = null;
    },
    leuchte() {},
    iss(wer, n = Infinity) {
      figur(wer);
      const da = b.dinge.filter((d) => d.art === 'keks' && d.ort === `platz:${wer}` && !d.traeger);
      const weg = da.slice(Math.max(0, da.length - n));
      b.dinge = b.dinge.filter((d) => !weg.includes(d));
    },
    decke(ort, zu = true) { b.zugedeckt[ort] = zu; },
    husche() {},
    zeigeBild(wer) { figur(wer); },
    ansicht(name) {
      if (name !== 'weit' && name !== 'nah') throw new Error(`Unbekannte Ansicht: ${name}`);
      b.ansichtName = name;
    },
    hole(art, ort) { return neuesDing(art, ort); },
    packe(ding, ort) {
      ding.traeger = null;
      ding.ort = null;
      ding.wegIn = ort;
      b.dinge = b.dinge.filter((d) => d !== ding);
    },
    wandle(ding, art) { ding.art = art; },
    schiebe(ding, ort) { ding.traeger = null; ding.ort = ort; },
    gleite(wer, ort) { figur(wer); b.wo[wer] = ort; },
    pause() {},
    oeffne(behaelter, auf = true) {
      if (!(behaelter in b.offen)) throw new Error(`Kein Behälter: ${behaelter}`);
      b.offen[behaelter] = auf;
    },
    sag(satz) {
      sprich('eule', satz);
      b.blase = satz;
    },
    gastSagt(wer, satz) { sprich(wer, satz); },
    denkt(wer) { figur(wer); },
    stille() { b.blase = null; },
    zeigeTipp() {},
    zaehleLaut(orte) { return orte.length; },
    karten: (zahlen, o) => frage('karten', [zahlen, o]),
    daumen: (o) => frage('daumen', [o]),
    weiter: (o) => frage('weiter', [o]),
    tippe: (ziele, o) => frage('tippe', [ziele, o]),
    ziehe: (dinge, ziele, o) => frage('ziehe', [dinge, ziele, o]),
  };
  for (const m of SCHNITTSTELLE) {
    if (!tu[m]) throw new Error(`Der Attrappe fehlt die Methode ${m}`);
    b[m] = async (...a) => {
      b.protokoll.push({ m, a });
      return tu[m](...a);
    };
  }
  return b;
}

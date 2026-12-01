// Ein kleiner Inhalt für Tests, damit die Regeln einzeln prüfbar sind.
import { baueInhalt } from '../inhalt/index.js';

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

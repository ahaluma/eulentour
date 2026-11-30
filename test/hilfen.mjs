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

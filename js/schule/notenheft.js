// Das Notenheft der Schule (docs/schule.md#notenheft-und-eltern-blick) als HTML-Text. Rein: kein DOM.
import { TYPEN, TYP_IDS, seitenName } from './aufgaben.js';
import { typStand, gesamtNote, alsText, sekunden, klasse4Stand } from './noten.js';
import { heftSeiteHtml } from './heftansicht.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const sterne = (n) => '★'.repeat(n) + '☆'.repeat(Math.max(0, 3 - n));

// Das Notenheft: Gesamtnote, Noten je Aufgabentyp, die letzten Seiten und die Rekorde der Pause. Für das Kind und
// für die Eltern gleich.
export function notenheftHtml(schule) {
  const typen = TYP_IDS.map((t) => ({ t, ...typStand(schule, t) }));
  const spiel = (s, name) => {
    const x = schule.spiele[s] ?? { zeiten: [] };
    return `<tr><td>${name}</td><td>${x.best ? sekunden(x.best.ms) : '–'}</td><td>${x.gespielt ?? 0}</td><td>${x.zeiten.slice(-5).reverse().map((z) => sekunden(z.ms)).join(' · ') || '–'}</td></tr>`;
  };
  const k4 = klasse4Stand(schule);
  const weg = k4.bereit ? `Bereit für Klasse 4: Alle ${k4.von} Sternthemen sitzen.` : `Auf dem Weg zu Klasse 4: ${k4.sitzt} von ${k4.von} Sternthemen sitzen. Ein Thema bekommt den vierten Stern (Stoff aus Klasse 4), wenn es mit Note 2 oder besser sitzt.`;
  return `<div class="notenheft"><p class="gesamt">Gesamtnote <span class="note">${alsText(gesamtNote(schule))}</span></p><p class="klasse4">${weg}</p>
    <h3>Je Aufgabentyp</h3><table><tr><th>Thema</th><th>Niveau</th><th>Seiten</th><th>1. Versuch</th><th>Note</th></tr>
    ${typen.map((x) => `<tr><td>${esc(TYPEN[x.t].name)}</td><td class="sterne">${sterne(x.niveau)}</td><td>${x.seiten}</td><td>${x.erste == null ? '–' : `${Math.round(x.erste * 100)} %`}</td><td class="note">${alsText(x.note)}</td></tr>`).join('')}</table>
    <h3>Letzte Seiten</h3>${schule.seiten.length ? `<table><tr><th>Tag</th><th>Seite</th><th>Thema</th><th>Punkte</th><th>Note</th></tr>
    ${schule.seiten.slice(-10).reverse().map((s) => `<tr><td>${s.datum.split('-').reverse().slice(0, 2).join('.')}.</td><td>${s.nr}</td><td>${esc(seitenName(s.typ))}</td><td>${String(s.punkte).replace('.', ',')} / ${s.max}</td><td class="note">${s.note}</td></tr>`).join('')}</table>` : '<p>Noch keine Seite.</p>'}
    ${schule.hefte?.length ? `<h3>Korrigierte Seiten zum Nachschauen</h3>${heftSeitenHtml(schule)}` : ''}
    <h3>Pause</h3><table><tr><th>Spiel</th><th>Rekord</th><th>Gespielt</th><th>Zuletzt</th></tr>${spiel('memory', 'Memory')}${spiel('doppelt', 'Doppelt')}</table>
    <p class="leise">Note je Thema: Durchschnitt der letzten fünf Seiten. Gesamtnote: Durchschnitt der Themen. 1. Versuch: Anteil der Antworten, die gleich beim ersten Mal stimmten (letzte fünf Seiten). Notenschlüssel: ab 95 % eine 1, ab 80 % eine 2, ab 65 % eine 3, ab 50 % eine 4, ab 25 % eine 5.</p></div>`;
}

// Die korrigierten Seiten, neueste zuerst: im Notenheft und auf dem eigenen Knopf „Meine Seiten“ des Kindes.
export function heftSeitenHtml(schule) {
  if (!schule.hefte?.length) return '<p>Noch keine korrigierte Seite. Nach der ersten Stunde liegt sie hier.</p>';
  return `<p class="leise">Antippen zum Aufklappen. Bei richtigen Antworten steht der Weg darunter, bei falschen die Hilfen und die Lösung.</p>${[...schule.hefte].reverse().map((h) => heftSeiteHtml(h, seitenName(h.typ))).join('')}`;
}

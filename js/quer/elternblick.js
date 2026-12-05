// Der Eltern-Blick (docs/elternbereich.md): eine Seitenleiste in drei Ebenen. Oben je Kind eine Karte mit dem
// Wichtigsten (ein Satz zum Lernstand, ein Vorschlag für den Alltag), darunter Anlegen und „Selbst spielen“, ganz
// unten ruhig „Hilfe & Infos“ zum Aufklappen. Ein Tipp auf eine Karte öffnet die Seite des Kindes mit drei Reitern:
// Lernstand, Profil und Daten. So sehen Eltern beim Öffnen nur ihre Kinder, alles andere liegt einen Tipp tiefer.
import { TIERE } from '../besetzung.js';
import { gross } from '../sprache.js';
import { inhalt } from '../../inhalt/index.js';
import { lernstandHtml, kurzSatz, alltagsTipp } from '../uebersicht.js';
import { berichtHtml, berichtKurz } from '../bericht.js';
import { notenheftHtml } from '../schule/schule.js';
import { SCHULALTER, SCHUL_HINWEIS, klassenWahl, KLASSEN_HINWEIS, spieleElternSchule, SCHUL_FIGUREN, SCHULZEIT_HINWEIS } from '../schule/einstieg.js';
import { SCHULZEIT, proTag, schulzeitText } from '../schule/zeit.js';
import { istSchulkind, nameVon, alterVon, geschlechtVon, figurVon, KINDER_MAX } from '../kinder.js';
import { ALTER, MINUTEN, GESCHLECHT, NAME_LAENGE, ZAEHLT_BIS, ZAEHLT_HINWEIS, zaehltBisText, sauberName, tierwahl, wahlKnoepfe, verdrahteWahl, figurSvg, zeigeAuswahl, zeigeAnlegen, zeigeElternStart } from './startseite.js';
import { sicherungHtml, kontoHtml, kindDatenHtml, verdrahteDaten } from './elterndaten.js';
import { hilfeHtml } from './elternhilfe.js';
import { modell } from '../../inhalt/modell/index.js';
import { zaehlenGeprueft } from '../steuerung.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const zeichen = (pfade, breite = 2.4) => `<svg viewBox="0 0 24 24" fill="none" stroke="#5a3a22" stroke-width="${breite}" stroke-linecap="round" stroke-linejoin="round">${pfade}</svg>`;
const tiername = (t) => gross(TIERE[t].name[0].split(' ')[1]);
const minutenVon = (r, kind) => kind.minuten ?? r.daten.einstellungen.minuten;

// Zur Startseite steht oben, sobald dahinter nicht schon die Startseite liegt: im Spiel, in der Schule, im
// Klassenzimmer eines Kindes.
export function kopfHtml(r) {
  const startseite = r.laeuft || !r.$('#start .auswahl') || r.$('#start').hidden;
  return `<button class="papier zu" id="elternZu" aria-label="Schließen">${zeichen('<path d="M6 6l12 12M18 6L6 18"/>', 2.6)}</button>
      <h2>Eltern-Blick</h2><p class="leise">Die Kinder sehen davon nichts.${startseite ? ` <button class="klein" id="zurStartseite">Zur Startseite${r.laeuft ? ', das Spiel endet' : ''}</button>` : ''}</p>`;
}

// Steht dahinter die Startseite, zeigt sie die Kinder so, wie sie nach einer Änderung sind.
function frischeStartseite(r) {
  if (!r.laeuft && !r.$('#start').hidden && r.$('#start .auswahl')) zeigeAuswahl(r);
}

// Nach einer Änderung an einem Kind: Stand dahinter ein Bildschirm dieses Kindes (Klassenzimmer, Bis morgen),
// passt er vielleicht nicht mehr. Dann kommt die Startseite.
export function nachAenderung(r) {
  if (r.laeuft || r.$('#start').hidden || r.$('#start .auswahl')) return;
  r.zeigeStart();
}

function oeffne(r, breit = false) {
  frischeStartseite(r);
  const e = r.$('#eltern');
  e.hidden = false;
  e.classList.toggle('breit', breit);
  e.scrollTop = 0;
  return e;
}

const schliesse = (r, e) => {
  e.querySelector('#elternZu').onclick = () => { e.hidden = true; frischeStartseite(r); };
  const heim = e.querySelector('#zurStartseite');
  if (heim) heim.onclick = () => r.heimgehen();
};
const knopf = (e, id, tun) => { const k = e.querySelector(id); if (k) k.onclick = tun; };

export const REITER = { lernstand: 'Lernstand', profil: 'Profil', daten: 'Daten' };

const unterzeile = (k) => `${alterVon(k) ? `${alterVon(k)} Jahre, ` : ''}${istSchulkind(k) ? `Schule, Klasse ${k.schule.klasse}${k.stand ? ', dazu Vorschule' : ''}` : 'Eulenwelt'}`;

// kind null: alle Kinder. Sonst die Seite dieses Kindes, mit bearbeiten das Formular. Der Reiter bleibt, solange es
// dasselbe Kind ist, damit „Abbrechen“ und „Speichern“ dorthin zurückführen, wo man war.
export function zeigeEltern(r, kind, bearbeiten = false, reiter = null) {
  if (kind && !r.daten.profile.includes(kind)) kind = null;
  if (kind !== r.elternKind) r.elternReiter = 'lernstand';
  if (reiter in REITER) r.elternReiter = reiter;
  r.elternKind = kind;
  const e = oeffne(r), kopf = kopfHtml(r);
  if (!kind) return zeigeUebersicht(r, e, kopf);
  if (bearbeiten) return zeigeProfilForm(r, e, kopf, kind);
  const name = esc(nameVon(kind));
  const zurueck = r.daten.profile.length > 1 || !r.laeuft ? '<button class="klein" id="alleKinder">Alle Kinder</button>' : '';
  const profil = istSchulkind(kind)
    ? `<tr><th>Name</th><td>${name}</td></tr>${kind.schule.alter ? `<tr><th>Alter</th><td>${kind.schule.alter} Jahre</td></tr>` : ''}<tr><th>Modus</th><td>Schule, Klasse ${kind.schule.klasse}</td></tr><tr><th>Profilbild</th><td>${kind.schule.figur ? tiername(kind.schule.figur) : 'noch keins, das Kind wählt es beim nächsten Start'}</td></tr><tr><th>Schulzeit</th><td>${schulzeitText(proTag(kind.schule))} pro Tag</td></tr><tr><th>Geschlecht</th><td>${GESCHLECHT[geschlechtVon(kind)] ?? 'nicht gewählt'}</td></tr><tr><th>Stunden</th><td>${kind.schule.stunden}</td></tr>`
    : `<tr><th>Name</th><td>${name}</td></tr><tr><th>Alter</th><td>${kind.stand.profil.alter} Jahre</td></tr><tr><th>Tier</th><td>${tiername(kind.stand.profil.figur)}</td></tr><tr><th>Geschlecht</th><td>${GESCHLECHT[geschlechtVon(kind)] ?? 'nicht gewählt'}</td></tr><tr><th>Spielzeit</th><td>${minutenVon(r, kind)} Minuten</td></tr>${zaehltZeile(kind.stand)}`;
  const vorschule = istSchulkind(kind) ? `<tr><th>Vorschule</th><td>${TIERE[figurVon(kind)].name[0]}, Spielzeit ${minutenVon(r, kind)} Minuten</td></tr>` : '';
  const lernen = (stand) => `${tippHtml(stand)}${berichtKurz(inhalt, stand)}<button class="klein" id="bericht">Bericht mit Verlauf ansehen</button>
      <h3>Was ${name} gerade lernt</h3>${lernstandHtml(inhalt, stand, nameVon(kind))}`;
  const lernstand = istSchulkind(kind)
    ? `<h3>Notenheft</h3>${notenheftHtml(kind.schule)}
      <h3>Vorschule in der Eulenwelt</h3><p class="leise">Getrennt von der Schule gemessen. Die Noten zählen hier nicht, und was ${name} in der Eulenwelt spielt, zählt nicht für die Noten.</p>
      ${kind.stand ? lernen(kind.stand) : '<p class="leise">Noch nicht gespielt. Der Weg dorthin steht im Klassenzimmer unter „Zur Eule“.</p>'}`
    : lernen(kind.stand);
  const teile = {
    lernstand,
    profil: `<table>${profil}${vorschule}</table><button class="klein" id="bearbeiten">Profil bearbeiten</button>`,
    daten: `<p class="titel">Sicherung</p>${sicherungHtml(true, r.laeuft)}${kindDatenHtml(kind, r.laeuft && kind === r.profil)}`,
  };
  const jetzt = r.elternReiter;
  e.innerHTML = `${kopf}${zurueck}<div class="kindkopf">${figurSvg(figurVon(kind))}<div><h3>${name}</h3><small>${unterzeile(kind)}</small></div></div>
      <div class="reiter" role="tablist">${Object.entries(REITER).map(([id, titel]) => `<button role="tab" data-reiter="${id}" aria-selected="${id === jetzt}">${titel}</button>`).join('')}</div>
      ${Object.entries(teile).map(([id, html]) => `<section class="teil" data-teil="${id}" role="tabpanel"${id === jetzt ? '' : ' hidden'}>${html}</section>`).join('')}`;
  schliesse(r, e);
  for (const k of e.querySelectorAll('[data-reiter]')) {
    k.onclick = () => {
      r.elternReiter = k.dataset.reiter;
      for (const x of e.querySelectorAll('[data-reiter]')) x.setAttribute('aria-selected', String(x === k));
      for (const t of e.querySelectorAll('[data-teil]')) t.hidden = t.dataset.teil !== k.dataset.reiter;
    };
  }
  knopf(e, '#alleKinder', () => zeigeEltern(r, null));
  knopf(e, '#bearbeiten', () => zeigeEltern(r, kind, true));
  knopf(e, '#bericht', () => zeigeBericht(r, kind));
  verdrahteDaten(r, e, kopf, kind);
}

// Ein Vorschlag für den Alltag, passend zu dem, woran das Kind gerade übt (inhalt/welt.js, eltern).
function tippHtml(stand) {
  const t = alltagsTipp(inhalt, stand);
  return t ? `<div class="alltag"><p class="titel">Für den Alltag</p><p>${esc(t.vorschlag)}</p><p class="leise">${esc(t.satz)}</p></div>` : '';
}

// Die Karte eines Kindes in der Übersicht: wer es ist, ein Satz zum Lernstand, ein Vorschlag für den Alltag.
function karteHtml(k, i) {
  const stand = k.stand;
  const satz = istSchulkind(k)
    ? (stand ? `Vorschule: ${kurzSatz(inhalt, stand)}` : 'Übt im Klassenzimmer, mit Notenheft.')
    : kurzSatz(inhalt, stand);
  const tipp = stand ? alltagsTipp(inhalt, stand) : null;
  return `<button class="kindkarte" data-i="${i}"><span class="wer">${figurSvg(figurVon(k))}<span><b>${esc(nameVon(k))}</b><small>${unterzeile(k)}</small></span><span class="pfeil" aria-hidden="true">›</span></span>
      <span class="satz">${esc(satz)}</span>${tipp ? `<span class="alltag"><b>Für den Alltag:</b> ${esc(tipp.vorschlag)}</span>` : ''}</button>`;
}

// Alle Kinder des Geräts als Karten, dazu Anlegen und selbst spielen. Darunter ruhig Hilfe & Infos mit der
// Sicherung und dem Konto des ganzen Geräts.
function zeigeUebersicht(r, e, kopf) {
  const kinder = r.daten.profile;
  const neu = r.laeuft ? '' : kinder.length >= KINDER_MAX ? `<p class="leise">Mehr als ${KINDER_MAX} Kinder passen nicht auf ein Gerät.</p>`
    : `<div class="neu"><button class="gross" id="neuesKind">Kind hinzufügen<small>3 bis 6 Jahre, bei der Eule</small></button><button class="gross schule" id="neuesSchulkind">Schulkind hinzufügen<small>7 bis 9 Jahre, Klasse 3 (1, 2 und 4 bald)</small></button></div>`;
  const selbst = r.laeuft ? '' : `<div class="selbst"><p><b>Am besten spielen Sie selbst eine Runde</b> und bringen die Ideen in Ihren Alltag. Ein eigener Spielstand ohne Zeitlimit, der Lernstand der Kinder bleibt unberührt.</p><div class="knoepfe"><button class="klein" id="selbst">Bei der Eule spielen</button><button class="klein" id="selbstSchule">In der Schule spielen</button></div><p class="leise">In der Schule mit eigenem Notenheft, getrennt von den Kindern.</p></div>`;
  const daten = `${sicherungHtml(kinder.length > 0, r.laeuft)}${kontoHtml(kinder.length > 0, r.laeuft)}`;
  e.innerHTML = `${kopf}<h3>Kinder</h3>${kinder.length ? `<div class="kinderkarten">${kinder.map(karteHtml).join('')}</div>` : '<p>Noch kein Kind angelegt.</p>'}${neu}
      ${selbst}${hilfeHtml(daten, !kinder.length)}`;
  schliesse(r, e);
  for (const k of e.querySelectorAll('.kindkarte')) k.onclick = () => zeigeEltern(r, kinder[Number(k.dataset.i)]);
  knopf(e, '#neuesKind', () => zeigeAnlegen(r, 'kind'));
  knopf(e, '#neuesSchulkind', () => zeigeAnlegen(r, 'schule'));
  knopf(e, '#selbst', () => zeigeElternStart(r));
  knopf(e, '#selbstSchule', () => spieleElternSchule(r));
  verdrahteDaten(r, e, kopf, null);
}

// Der Lernbericht: Kennzahlen und Bilder zum Wissensstand und seiner Entwicklung (js/bericht.js), breiter
// als die Seitenleiste, damit die Bilder lesbar sind.
export function zeigeBericht(r, kind, jetzt = Date.now()) {
  const stand = kind?.stand;
  if (!stand) return zeigeEltern(r, kind);
  const e = oeffne(r, true);
  e.innerHTML = `<button class="papier zu" id="elternZu" aria-label="Schließen">${zeichen('<path d="M6 6l12 12M18 6L6 18"/>', 2.6)}</button>
      <button class="klein" id="zurueck">Zurück</button><h2>Lernbericht für ${esc(nameVon(kind))}${istSchulkind(kind) ? ' (Vorschule)' : ''}</h2>${berichtHtml(inhalt, stand, nameVon(kind), jetzt)}`;
  schliesse(r, e);
  knopf(e, '#zurueck', () => zeigeEltern(r, kind));
}

// Der Starthinweis zum Zählen, solange er wirkt. Hat die Eule die Zählgrenze selbst gefunden, zeigt der
// Lernstand, was sie gefunden hat, und der Hinweis verschwindet.
function zaehltZeile(stand) {
  if (zaehlenGeprueft(modell, stand.anker)) return '';
  return `<tr><th>Zählt sicher bis</th><td>${stand.profil.zaehltBis ? `${zaehltBisText(stand.profil.zaehltBis)}, die Eule prüft das noch nach` : 'nicht angegeben'}</td></tr>`;
}

// „Profil bearbeiten“: dieselben Felder wie beim Anlegen. Gespeichert wird erst mit Speichern. Ein Schulkind
// wählt sein Profilbild aus den Tieren; es gilt auch in der Vorschule. Dazu die Schulzeit pro Tag.
function zeigeProfilForm(r, e, kopf, kind) {
  const schulkind = istSchulkind(kind), alt = alterVon(kind), laeuftGerade = r.laeuft && kind === r.profil;
  const wahl = { alter: alt, minuten: minutenVon(r, kind), tier: schulkind ? kind.schule.figur ?? null : kind.stand?.profil.figur ?? null, geschlecht: geschlechtVon(kind), zaehltBis: kind.stand?.profil.zaehltBis ?? 0, proTag: schulkind ? proTag(kind.schule) : null };
  const geprueft = !schulkind && zaehlenGeprueft(modell, kind.stand?.anker);
  const knoepfe = (art, werte, text) => wahlKnoepfe(wahl, art, werte, text);
  const alter = laeuftGerade ? (schulkind ? SCHULALTER : ALTER) : [...ALTER, ...SCHULALTER];
  e.innerHTML = `${kopf}<form class="profil" autocomplete="off"><h3>Profil bearbeiten</h3>
      <label for="profilName">Name des Kindes</label><input id="profilName" maxlength="${NAME_LAENGE}" enterkeyhint="done" autocapitalize="words" spellcheck="false">
      <span class="frage">Alter</span>${knoepfe('alter', alter, (w) => w)}
      <p class="leise" id="schulHinweis" hidden>${SCHUL_HINWEIS} Der Lernstand der Eulenwelt bleibt als Vorschule. ${KLASSEN_HINWEIS}</p>
      ${schulkind ? `<span class="frage">Klasse</span>${klassenWahl()}<p class="leise">${KLASSEN_HINWEIS}</p>` : ''}
      ${schulkind ? `<span class="frage">Schulzeit pro Tag</span>${knoepfe('proTag', SCHULZEIT, schulzeitText)}<p class="leise">${SCHULZEIT_HINWEIS}</p>` : ''}
      <p class="leise" id="zurEule" hidden>Unter 7 Jahren geht es zur Eule. Das Notenheft wird dabei gelöscht.</p>
      <p class="leise" id="alterHinweis" hidden>Die Eule spricht dann passend zum Alter. Was das Kind schon gezeigt hat, bleibt; nur wo es noch kaum gespielt hat, beginnen die Aufgaben auf der neuen Stufe.</p>
      <span class="frage">Spielzeit in Minuten${schulkind ? ' (Vorschule)' : ''}</span>${knoepfe('minuten', MINUTEN, (w) => w)}
      ${schulkind || geprueft ? '' : `<span class="frage">Zählt sicher bis</span>${knoepfe('zaehltBis', ZAEHLT_BIS, zaehltBisText)}<p class="leise">${ZAEHLT_HINWEIS}</p>`}
      <span class="frage">Das Kind ist ein</span>${knoepfe('geschlecht', Object.keys(GESCHLECHT), (w) => GESCHLECHT[w])}
      <p class="leise">${schulkind ? 'Das Geschlecht bestimmt, wie die Stimme des Kindes klingt.' : 'Das Geschlecht ändert nur die Bilder und Farben im Kinderzimmer.'}</p>
      ${schulkind ? `<span class="frage">Profilbild des Kindes</span>${tierwahl(wahl.tier, SCHUL_FIGUREN)}<p class="leise">Damit sitzt das Kind im Klassenzimmer an seinem Platz. Es gilt auch in der Vorschule bei der Eule.</p>` : `<span class="frage">Welche Figur ist das Kind?</span>${tierwahl(wahl.tier)}<p class="leise">Die neue Figur gilt ab dem nächsten Besuch einer Station.</p>`}
      <div class="knoepfe"><button class="klein" type="button" id="abbrechen">Abbrechen</button><button class="gross" id="speichern">Speichern</button></div></form>`;
  const feld = e.querySelector('#profilName'), speichern = e.querySelector('#speichern');
  feld.value = nameVon(kind);
  feld.oninput = () => { speichern.disabled = !sauberName(feld.value); };
  verdrahteWahl(e, wahl, () => {
    e.querySelector('#schulHinweis').hidden = schulkind || wahl.alter < 7;
    e.querySelector('#zurEule').hidden = !schulkind || wahl.alter >= 7;
    e.querySelector('#alterHinweis').hidden = wahl.alter === alt || wahl.alter >= 7 || schulkind;
  });
  schliesse(r, e);
  knopf(e, '#abbrechen', () => zeigeEltern(r, kind));
  e.querySelector('form').onsubmit = (ev) => {
    ev.preventDefault();
    if (!sauberName(feld.value)) return;
    r.aendereProfil(kind, { name: feld.value, ...wahl });
    zeigeEltern(r, kind);
  };
}

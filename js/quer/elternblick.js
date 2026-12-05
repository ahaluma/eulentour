// Der Eltern-Blick (docs/elternbereich.md): eine Seitenleiste. Ohne gewähltes Kind zeigt sie alle Kinder des Geräts,
// „Kind hinzufügen“, „Selbst spielen“ und die Daten des Geräts. Für ein Kind zeigt sie sein Profil und, je nach
// Kind, Lernbericht und Lernstand oder das Notenheft der Schule und darunter getrennt seine Vorschule.
import { TIERE } from '../besetzung.js';
import { gross } from '../sprache.js';
import { inhalt } from '../../inhalt/index.js';
import { lernstandHtml } from '../uebersicht.js';
import { berichtHtml, berichtKurz } from '../bericht.js';
import { notenheftHtml } from '../schule/schule.js';
import { SCHULALTER, SCHUL_HINWEIS } from '../schule/einstieg.js';
import { istSchulkind, nameVon, alterVon, geschlechtVon, figurVon, tierFuerSchulkind, KINDER_MAX } from '../kinder.js';
import { ALTER, MINUTEN, GESCHLECHT, NAME_LAENGE, ZAEHLT_BIS, ZAEHLT_HINWEIS, zaehltBisText, sauberName, tierwahl, wahlKnoepfe, verdrahteWahl, figurSvg, zeigeAuswahl, zeigeAnlegen, zeigeElternStart } from './startseite.js';
import { datenHtml, kindDatenHtml, verdrahteDaten } from './elterndaten.js';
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

// kind null: alle Kinder. Sonst die Seite dieses Kindes, mit bearbeiten das Formular.
export function zeigeEltern(r, kind, bearbeiten = false) {
  if (kind && !r.daten.profile.includes(kind)) kind = null;
  r.elternKind = kind;
  const e = oeffne(r), kopf = kopfHtml(r);
  if (!kind) return zeigeUebersicht(r, e, kopf);
  if (bearbeiten) return zeigeProfilForm(r, e, kopf, kind);
  const name = esc(nameVon(kind));
  const zurueck = r.daten.profile.length > 1 || !r.laeuft ? '<button class="klein" id="alleKinder">Alle Kinder</button>' : '';
  const profil = istSchulkind(kind)
    ? `<tr><th>Name</th><td>${name}</td></tr>${kind.schule.alter ? `<tr><th>Alter</th><td>${kind.schule.alter} Jahre</td></tr>` : ''}<tr><th>Modus</th><td>Schule, Klasse ${kind.schule.klasse}</td></tr><tr><th>Geschlecht</th><td>${GESCHLECHT[geschlechtVon(kind)] ?? 'nicht gewählt'}</td></tr><tr><th>Stunden</th><td>${kind.schule.stunden}</td></tr>`
    : `<tr><th>Name</th><td>${name}</td></tr><tr><th>Alter</th><td>${kind.stand.profil.alter} Jahre</td></tr><tr><th>Tier</th><td>${tiername(kind.stand.profil.figur)}</td></tr><tr><th>Geschlecht</th><td>${GESCHLECHT[geschlechtVon(kind)] ?? 'nicht gewählt'}</td></tr><tr><th>Spielzeit</th><td>${minutenVon(r, kind)} Minuten</td></tr>${zaehltZeile(kind.stand)}`;
  const lernen = (stand) => `${berichtKurz(inhalt, stand)}<button class="klein" id="bericht">Bericht mit Verlauf ansehen</button>
      <h3>Was ${name} gerade lernt</h3>${lernstandHtml(inhalt, stand, nameVon(kind))}`;
  const inhaltHtml = istSchulkind(kind)
    ? `<h3>Notenheft</h3>${notenheftHtml(kind.schule)}
      <h3>Vorschule in der Eulenwelt</h3><p class="leise">Getrennt von der Schule gemessen. Die Noten zählen hier nicht, und was ${name} in der Eulenwelt spielt, zählt nicht für die Noten. Dort ist ${name} ${TIERE[figurVon(kind)].name[0]}, Spielzeit ${minutenVon(r, kind)} Minuten.</p>
      ${kind.stand ? lernen(kind.stand) : '<p class="leise">Noch nicht gespielt. Der Weg dorthin steht im Klassenzimmer unter „Zur Eule“.</p>'}`
    : `<h3>Lernbericht</h3>${lernen(kind.stand)}`;
  e.innerHTML = `${kopf}${zurueck}<h3>${name}</h3><table>${profil}</table>
      <button class="klein" id="bearbeiten">Profil bearbeiten</button>${inhaltHtml}
      ${kindDatenHtml(kind, r.laeuft && kind === r.profil)}`;
  schliesse(r, e);
  knopf(e, '#alleKinder', () => zeigeEltern(r, null));
  knopf(e, '#bearbeiten', () => zeigeEltern(r, kind, true));
  knopf(e, '#bericht', () => zeigeBericht(r, kind));
  verdrahteDaten(r, e, kopf, kind);
}

// Alle Kinder des Geräts, dazu Anlegen, selbst spielen und die Daten des ganzen Geräts.
function zeigeUebersicht(r, e, kopf) {
  const kinder = r.daten.profile;
  const zeile = (k, i) => `<button class="kindzeile" data-i="${i}">${figurSvg(figurVon(k))}<span><b>${esc(nameVon(k))}</b><small>${alterVon(k) ? `${alterVon(k)} Jahre, ` : ''}${istSchulkind(k) ? `Schule, Klasse ${k.schule.klasse}${k.stand ? ', dazu Vorschule' : ''}` : 'Eulenwelt'}</small></span></button>`;
  const neu = r.laeuft ? '' : kinder.length >= KINDER_MAX ? `<p class="leise">Mehr als ${KINDER_MAX} Kinder passen nicht auf ein Gerät.</p>`
    : `<div class="neu"><button class="gross" id="neuesKind">Kind hinzufügen<small>3 bis 6 Jahre, bei der Eule</small></button><button class="gross schule" id="neuesSchulkind">Schulkind hinzufügen<small>7 bis 9 Jahre, Klasse 3</small></button></div>
      <p class="leise">Ein Schulkind übt im Klassenzimmer mit Noten und darf auch bei der Eule spielen. Das wird getrennt gemessen.</p>`;
  e.innerHTML = `${kopf}<h3>Kinder</h3>${kinder.length ? `<div class="kinderliste">${kinder.map(zeile).join('')}</div>` : '<p>Noch kein Kind angelegt.</p>'}${neu}
      ${r.laeuft ? '' : `<h3>Selbst spielen</h3><p class="leise">Eltern spielen ohne Zeitlimit und wählen jeden Weg selbst. Das zählt für keinen Lernstand der Kinder.</p><button class="klein" id="selbst">Für Eltern: selbst spielen</button>`}
      ${datenHtml(kinder.length > 0, r.laeuft)}`;
  schliesse(r, e);
  for (const k of e.querySelectorAll('.kindzeile')) k.onclick = () => zeigeEltern(r, kinder[Number(k.dataset.i)]);
  knopf(e, '#neuesKind', () => zeigeAnlegen(r, 'kind'));
  knopf(e, '#neuesSchulkind', () => zeigeAnlegen(r, 'schule'));
  knopf(e, '#selbst', () => zeigeElternStart(r));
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
// wählt kein Tier; seins in der Eulenwelt folgt dem Geschlecht.
function zeigeProfilForm(r, e, kopf, kind) {
  const schulkind = istSchulkind(kind), alt = alterVon(kind), laeuftGerade = r.laeuft && kind === r.profil;
  const wahl = { alter: alt, minuten: minutenVon(r, kind), tier: kind.stand?.profil.figur ?? null, geschlecht: geschlechtVon(kind), zaehltBis: kind.stand?.profil.zaehltBis ?? 0 };
  const geprueft = !schulkind && zaehlenGeprueft(modell, kind.stand?.anker);
  const knoepfe = (art, werte, text) => wahlKnoepfe(wahl, art, werte, text);
  const alter = laeuftGerade ? (schulkind ? SCHULALTER : ALTER) : [...ALTER, ...SCHULALTER];
  e.innerHTML = `${kopf}<form class="profil" autocomplete="off"><h3>Profil bearbeiten</h3>
      <label for="profilName">Name des Kindes</label><input id="profilName" maxlength="${NAME_LAENGE}" enterkeyhint="done" autocapitalize="words" spellcheck="false">
      <span class="frage">Alter</span>${knoepfe('alter', alter, (w) => w)}
      <p class="leise" id="schulHinweis" hidden>${SCHUL_HINWEIS} Der Lernstand der Eulenwelt bleibt als Vorschule.</p>
      <p class="leise" id="zurEule" hidden>Unter 7 Jahren geht es zur Eule. Das Notenheft wird dabei gelöscht.</p>
      <p class="leise" id="alterHinweis" hidden>Die Eule spricht dann passend zum Alter. Was das Kind schon gezeigt hat, bleibt; nur wo es noch kaum gespielt hat, beginnen die Aufgaben auf der neuen Stufe.</p>
      <span class="frage">Spielzeit in Minuten${schulkind ? ' (Vorschule)' : ''}</span>${knoepfe('minuten', MINUTEN, (w) => w)}
      ${schulkind || geprueft ? '' : `<span class="frage">Zählt sicher bis</span>${knoepfe('zaehltBis', ZAEHLT_BIS, zaehltBisText)}<p class="leise">${ZAEHLT_HINWEIS}</p>`}
      <span class="frage">Das Kind ist ein</span>${knoepfe('geschlecht', Object.keys(GESCHLECHT), (w) => GESCHLECHT[w])}
      <p class="leise">${schulkind ? `Das Geschlecht bestimmt das Tier in der Vorschule: ${tiername(tierFuerSchulkind('maedchen'))} oder ${tiername(tierFuerSchulkind('junge'))}, ohne Angabe das Smiley.` : 'Das Geschlecht ändert nur die Bilder und Farben im Kinderzimmer.'}</p>
      ${schulkind ? '' : `<span class="frage">Welches Tier ist das Kind?</span>${tierwahl(wahl.tier)}<p class="leise">Das neue Tier gilt ab dem nächsten Besuch einer Station.</p>`}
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

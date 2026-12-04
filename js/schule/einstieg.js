// Der Weg in die Schule aus dem Rahmen (js/quer/rahmen.js): Anlegen eines Schulkinds, Start, Notenheft und der
// Eltern-Blick im Modus „Klasse 3“. Die Schule hat ihren eigenen Stand in daten.schule; die Welt der Eule und ihr
// Lernstand bleiben unberührt. Ein Kind je Gerät: Ein Schulkind ersetzt ein Kind der Eulenwelt und umgekehrt.
import { neueSchule } from './noten.js';
import { Schule, notenheftHtml } from './schule.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const heute = (d = new Date()) => d.toISOString().slice(0, 10);

// Im Anlegen und im Profil gibt es neben 3 bis 6 auch 7, 8 und 9 Jahre: Diese Kinder kommen in die Schule.
export const SCHULALTER = [7, 8, 9];
export const SCHUL_HINWEIS = 'Ab 7 Jahren geht es in die Schule: Mathe der dritten Klasse im Klassenzimmer, mit Noten, ohne Eule. Tier und Spielzeit gelten dort nicht.';

export function legeSchuleAn(r, name, jetzt = new Date(), alter = null) {
  r.daten.schule = neueSchule(name, { klasse: 3, angelegt: heute(jetzt), alter });
  r.daten.profile = [];
  r.daten.eltern = null;
  r.sichere();
  return r.daten.schule;
}

// Aus dem Formular mit einem Alter ab 7: ein Schulkind anlegen und gleich ins Klassenzimmer.
export function waehleSchule(r, name, alter) {
  legeSchuleAn(r, name, new Date(), alter);
  r.$('#eltern').hidden = true;
  return spieleSchule(r);
}

// Der Start eines Schulkinds: weiter in die nächste Stunde oder ins Notenheft.
export function zeigeSchulStart(r) {
  const s = r.daten.schule, start = r.$('#start');
  r.wurzel.classList.add('schulmodus');
  // Hinter dem Start steht schon das Klassenzimmer, nicht die Welt der Eule.
  if (!r.schule) {
    r.schule = neueSchuleImBild(r);
    r.schule.zeigeKlasse();
  }
  start.hidden = false;
  start.innerHTML = `<div class="tafel"><h1>Schule</h1><p>Klasse ${s.klasse}. Heute zwei Seiten Mathe, dann Pause.</p>
    <button class="gross" id="los">Los geht’s, ${esc(s.name)}</button><button class="klein" id="notenheft">Notenheft</button></div>`;
  start.querySelector('#los').onclick = () => spieleSchule(r);
  start.querySelector('#notenheft').onclick = () => zeigeNotenheft(r, () => zeigeSchulStart(r));
}

export function zeigeNotenheft(r, zurueck) {
  const start = r.$('#start');
  start.hidden = false;
  start.innerHTML = `<div class="tafel breit"><h1>Notenheft</h1>${notenheftHtml(r.daten.schule)}<button class="gross" id="zurueck">Zurück</button></div>`;
  start.querySelector('#zurueck').onclick = zurueck;
}

const neueSchuleImBild = (r) => new Schule(r.wurzel, r.daten.schule, { sichere: () => r.sichere(), zufall: r.zufall, tempo: r.s.tempo });

// Eine Stunde nach der anderen, bis das Kind aufhört. Gespeichert wird nach jeder Seite und jedem Spiel.
export async function spieleSchule(r) {
  r.$('#start').hidden = true;
  r.wurzel.classList.add('schulmodus');
  r.wachhalter?.wach();
  r.laeuft = true;
  r.schule?.weg();
  r.schule = neueSchuleImBild(r);
  try {
    for (;;) {
      const weiter = await r.schule.stunde();
      if (weiter === 'nochmal') continue;
      r.laeuft = false;
      r.schule.zeigeKlasse();
      r.wachhalter?.frei();
      zeigeNotenheft(r, () => zeigeSchulStart(r));
      return;
    }
  } catch (fehler) {
    r.laeuft = false;
    r.hinweis(fehler.message);
  }
}

// Der Eltern-Blick eines Schulkinds: Notenheft, Daten sichern, neu beginnen, löschen.
export function schulElternHtml(r, e, kopf, datenHtml) {
  const s = r.daten.schule;
  e.innerHTML = `${kopf}<table><tr><th>Name</th><td>${esc(s.name)}</td></tr>${s.alter ? `<tr><th>Alter</th><td>${s.alter} Jahre</td></tr>` : ''}<tr><th>Modus</th><td>Schule, Klasse ${s.klasse}</td></tr><tr><th>Stunden</th><td>${s.stunden}</td></tr><tr><th>Seiten</th><td>${s.seiten.length}</td></tr></table>
    <h3>Notenheft</h3>${notenheftHtml(s)}
    ${datenHtml({ name: s.name }, r.laeuft)}`;
  e.querySelector('#elternZu').onclick = () => { e.hidden = true; };
  const neu = e.querySelector('#neuesKind');
  if (neu) neu.onclick = () => { e.hidden = true; r.zeigeStart(true); };
}

// ?quer=schule: die Schule zum Ausprobieren, auch ohne Schulkind (dann mit einem Probestand, der nicht bleibt).
export function probiereSchule(r) {
  if (!r.daten.schule) {
    r.daten = { ...r.daten, schule: neueSchule('Probe', { angelegt: heute() }) };
    r.lager = null;
  }
  spieleSchule(r);
  return r;
}

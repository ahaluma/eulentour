// Der Weg in die Schule aus dem Rahmen (js/quer/rahmen.js): Anlegen eines Schulkinds, Start, Notenheft und der
// Eltern-Blick im Modus „Klasse 3“. Die Schule hat ihren eigenen Stand in daten.schule; die Welt der Eule und ihr
// Lernstand bleiben unberührt. Ein Kind je Gerät: Ein Schulkind ersetzt ein Kind der Eulenwelt und umgekehrt.
import { neueSchule } from './noten.js';
import { Schule, notenheftHtml } from './schule.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const heute = (d = new Date()) => d.toISOString().slice(0, 10);

export function legeSchuleAn(r, name, jetzt = new Date()) {
  r.daten.schule = neueSchule(name, { klasse: 3, angelegt: heute(jetzt) });
  r.daten.profile = [];
  r.daten.eltern = null;
  r.sichere();
  return r.daten.schule;
}

// Das Formular für Eltern: nur der Name. Die Klasse ist in der ersten Version immer die dritte.
export function zeigeSchulAnlegen(r, sauberName) {
  const start = r.$('#start');
  start.hidden = false;
  start.innerHTML = `<form class="tafel" autocomplete="off"><h1>Schule</h1><p>Für Eltern: Ein Schulkind übt Mathe der dritten Klasse im Klassenzimmer, mit Noten. Ohne Eule und ohne Tiere.</p>
    <label for="name">Name des Kindes</label><input id="name" maxlength="20" enterkeyhint="done" autocapitalize="words" spellcheck="false">
    <span class="frage">Klasse</span><div class="wahl"><button type="button" aria-pressed="true">3</button></div>
    <p class="leise">Auf diesem Gerät gibt es ein Kind. Ein Kind der Eulenwelt wird dabei ersetzt.</p>
    <button class="gross" id="los" disabled>Los geht’s</button><button class="klein" type="button" id="zurueck">Zurück</button></form>`;
  const feld = start.querySelector('#name'), los = start.querySelector('#los');
  feld.oninput = () => { los.disabled = !sauberName(feld.value); };
  start.querySelector('#zurueck').onclick = () => r.zeigeStart(true);
  start.querySelector('form').onsubmit = (e) => {
    e.preventDefault();
    const name = sauberName(feld.value);
    if (!name) return;
    legeSchuleAn(r, name);
    spieleSchule(r);
  };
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
  e.innerHTML = `${kopf}<table><tr><th>Name</th><td>${esc(s.name)}</td></tr><tr><th>Modus</th><td>Schule, Klasse ${s.klasse}</td></tr><tr><th>Stunden</th><td>${s.stunden}</td></tr><tr><th>Seiten</th><td>${s.seiten.length}</td></tr></table>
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

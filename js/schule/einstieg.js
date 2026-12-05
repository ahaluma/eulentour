// Der Weg in die Schule aus dem Rahmen (js/quer/rahmen.js): Anlegen eines Schulkinds, Start und Notenheft im
// Modus „Klasse 3“. Ein Schulkind ist ein Eintrag { schule, stand? } in daten.profile (js/kinder.js): Die Schule hat
// ihren eigenen Stand, die Eulenwelt (Vorschule) einen anderen. Vom Klassenzimmer führt ein Link zur Eule.
import { neueSchule } from './noten.js';
import { Schule, notenheftHtml } from './schule.js';
import { heftSeitenHtml } from './notenheft.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const heute = (d = new Date()) => d.toISOString().slice(0, 10);

// Im Anlegen und im Profil gibt es neben 3 bis 6 auch 7, 8 und 9 Jahre: Diese Kinder kommen in die Schule.
export const SCHULALTER = [7, 8, 9];
// Die Klassen der Schule. Bisher gibt es nur die dritte; 1, 2 und 4 stehen als Platzhalter da (docs/schule.md#weitere-klassen).
export const KLASSEN = [1, 2, 3, 4], KLASSE_DA = 3;
export const KLASSEN_HINWEIS = 'Klasse 1, 2 und 4 kommen bald. Bis dahin übt jedes Schulkind den Stoff der 3. Klasse.';
export const klassenWahl = () => `<div class="wahl klassen" data-art="klasse">${KLASSEN.map((k) => (k === KLASSE_DA
  ? `<button type="button" data-wert="${k}" aria-pressed="true">${k}</button>`
  : `<button type="button" disabled title="Kommt bald">${k}<small>bald</small></button>`)).join('')}</div>`;
export const SCHUL_HINWEIS = 'Ab 7 Jahren geht es in die Schule: Mathe der dritten Klasse im Klassenzimmer, mit Noten. Bei der Eule spielt das Kind getrennt davon in der Vorschule.';

// Ein neues Schulkind kommt zu den anderen Kindern dazu. Mit kind beginnt dieses Schulkind neu.
export function legeSchuleAn(r, name, jetzt = new Date(), alter = null, geschlecht = null, kind = null, minuten = null) {
  const schule = neueSchule(name, { klasse: 3, angelegt: heute(jetzt), alter, geschlecht });
  if (kind) kind.schule = schule;
  else {
    kind = { schule, ...(minuten ? { minuten } : {}) };
    r.daten.profile.push(kind);
    r.gewaehlt = kind;
  }
  r.sichere();
  return schule;
}

// Wessen Notenheft gilt: das der Eltern, wenn sie selbst in der Schule spielen, sonst das des Schulkinds.
const schulkind = (r) => (r.elternSchule ? r.daten.elternSchule : r.profil.schule);

// Eltern spielen selbst in der Schule (Eltern-Blick, „Selbst spielen“): mit eigenem Notenheft in
// daten.elternSchule, getrennt von allen Kindern. Es entsteht beim ersten Mal, mit dem Namen aus dem Elternmodus.
export function spieleElternSchule(r, jetzt = new Date()) {
  r.daten.elternSchule ??= neueSchule(r.daten.eltern?.stand.profil.name ?? 'Eltern', { klasse: 3, angelegt: heute(jetzt) });
  r.sichere();
  r.elternSchule = true;
  r.elternSpielen = false;
  r.$('#eltern').hidden = true;
  zeigeSchulStart(r);
}

// Der Start eines Schulkinds: weiter in die nächste Stunde oder ins Notenheft.
export function zeigeSchulStart(r) {
  const s = schulkind(r), start = r.$('#start');
  r.wurzel.classList.add('schulmodus');
  // Hinter dem Start steht schon das Klassenzimmer, nicht die Welt der Eule.
  if (r.schule?.schule !== s) {
    r.schule?.weg();
    r.schule = neueSchuleImBild(r);
    r.schule.zeigeKlasse();
  }
  start.hidden = false;
  const eltern = Boolean(r.elternSchule);
  start.innerHTML = `<div class="tafel"><h1>${eltern ? 'Schule für Eltern' : 'Schule'}</h1><p>${eltern ? 'Ihr eigenes Notenheft. Es zählt für kein Kind. ' : ''}Klasse ${s.klasse}. Heute zwei Seiten Mathe, dann Pause.</p>${klassenWahl()}<p class="leise">${KLASSEN_HINWEIS}</p>
    <button class="gross" id="los">Los geht’s, ${esc(s.name)}</button><button class="klein" id="notenheft">Notenheft</button><button class="klein" id="meineSeiten">Meine Seiten</button>
    ${eltern ? '' : '<div class="zureule"><a href="#" id="vorschule">Zur Eule (Vorschule)</a></div>'}<button class="klein" id="startseite">Zur Startseite</button></div>`;
  start.querySelector('#los').onclick = () => spieleSchule(r);
  start.querySelector('#notenheft').onclick = () => zeigeNotenheft(r, () => zeigeSchulStart(r));
  start.querySelector('#meineSeiten').onclick = () => zeigeMeineSeiten(r, () => zeigeSchulStart(r));
  // Schulkinder dürfen auch bei der Eule spielen. Was sie dort tun, zählt für ihren eigenen Lernstand der
  // Eulenwelt, nicht für die Noten (js/kinder.js).
  if (!eltern) start.querySelector('#vorschule').onclick = (e) => { e.preventDefault(); r.spieleVorschule(); };
  start.querySelector('#startseite').onclick = () => { verlasseSchule(r); r.ruhebild(); r.zeigeStart(); };
}

// Das Klassenzimmer hinter der Startseite räumen, wenn das Schulkind geht.
export function verlasseSchule(r) {
  r.schule?.weg();
  r.schule = null;
  r.wurzel.classList.remove('schulmodus');
}

export function zeigeNotenheft(r, zurueck) {
  const start = r.$('#start');
  start.hidden = false;
  start.innerHTML = `<div class="tafel breit"><h1>Notenheft</h1>${notenheftHtml(schulkind(r))}<button class="gross" id="zurueck">Zurück</button></div>`;
  start.querySelector('#zurueck').onclick = zurueck;
}

// Die schon geübten Seiten zum Nachschauen, ohne Notentabellen davor: der Weg des Kindes zu seinen Heftseiten.
export function zeigeMeineSeiten(r, zurueck) {
  const start = r.$('#start');
  start.hidden = false;
  start.innerHTML = `<div class="tafel breit"><h1>Meine Seiten</h1><div class="notenheft">${heftSeitenHtml(schulkind(r))}</div><button class="gross" id="zurueck">Zurück</button></div>`;
  start.querySelector('#zurueck').onclick = zurueck;
}

// Die Mitschüler und Frau Eule sprechen mit der Sprachausgabe des Rahmens, im Tempo der Sprachgruppe „schule“.
const neueSchuleImBild = (r) => {
  if (r.sprecher) {
    r.sprecher.gruppe = 'schule';
    r.sprecher.wecke();
  }
  return new Schule(r.wurzel, schulkind(r), { sichere: () => r.sichere(), zufall: r.zufall, tempo: r.s.tempo, sprecher: r.sprecher });
};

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

// ?quer=schule: die Schule zum Ausprobieren, auch ohne Schulkind (dann mit einem Probestand, der nicht bleibt).
export function probiereSchule(r) {
  const da = r.daten.profile.find((k) => k.schule);
  if (da) r.gewaehlt = da;
  else {
    r.gewaehlt = { schule: neueSchule('Probe', { angelegt: heute() }) };
    r.daten = { ...r.daten, profile: [...r.daten.profile, r.gewaehlt] };
    r.lager = null;
  }
  spieleSchule(r);
  return r;
}

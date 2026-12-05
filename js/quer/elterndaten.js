// Eltern-Blick, „Sicherung und Konto“ unter Hilfe & Infos und Reiter „Daten“ eines Kindes (docs/elternbereich.md#daten-sichern-und-löschen):
// dauerhaft speichern, Sicherung als Datei, Konto löschen; je Kind Lernstand zurücksetzen und Kind entfernen. Jede Löschung und das
// Laden einer Sicherung fragen einmal nach. Während ein Tag läuft, gibt es nur „Sicherung herunterladen“,
// damit dem laufenden Spiel nichts unter den Füßen wegkommt.
import { sicherungText, leseSicherung } from '../speicher.js';
import { istSchulkind, nameVon } from '../kinder.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const dateiFeld = '<input type="file" id="sicherungDatei" accept=".json,application/json" hidden>';

// Sicherung und dauerhaftes Speichern, für alle Kinder des Geräts. Steht unten in der Übersicht und im Reiter
// „Daten“ jedes Kindes. kinder: ob schon ein Kind angelegt ist.
export function sicherungHtml(kinder, laeuft) {
  if (!kinder) return `<p class="leise">Wer eine Sicherung als Datei hat, kann sie hier laden.</p><button class="klein" id="laden">Sicherung laden</button>${dateiFeld}`;
  return `<p class="leise">Alles liegt nur in diesem Browser auf diesem Gerät. Es geht nichts ins Netz.</p>
      <p class="leise" id="dauerhaft">Wird geprüft …</p><button class="klein" id="dauerhaftKnopf" hidden>Dauerhaft speichern</button>
      <p class="leise">Eine Sicherung als Datei enthält alle Kinder. Sie übersteht auch das Löschen der Browserdaten und zieht mit auf ein neues Gerät.</p>
      <div class="knoepfe"><button class="klein" id="sichern">Sicherung herunterladen</button>${laeuft ? '' : '<button class="klein" id="laden">Sicherung laden</button>'}</div>${dateiFeld}`;
}

// Konto löschen, nur in der Übersicht und nur ohne laufendes Spiel.
export function kontoHtml(kinder, laeuft) {
  if (!kinder || laeuft) return '';
  return `<p class="titel">Konto löschen</p>
      <p class="leise">Alle Kinder mit ihrem Lernstand, der Spielstand der Eltern und die Einstellungen werden von diesem Gerät gelöscht.</p><button class="klein" id="kontoLoeschen">Konto löschen</button>`;
}

// Löschen für ein Kind, auf seiner Seite. Während es spielt, gibt es nichts zu löschen.
export function kindDatenHtml(kind, laeuft) {
  if (laeuft) return '';
  const name = esc(nameVon(kind));
  return `<p class="titel">Löschen</p>
      <p class="leise">Lernstand zurücksetzen: ${name} bleibt mit Name und Alter, beginnt aber wieder von vorn wie am ersten Tag${istSchulkind(kind) ? ', in der Schule und in der Vorschule' : ''}.</p><button class="klein" id="zuruecksetzen">Lernstand zurücksetzen</button>
      <p class="leise">Kind entfernen: ${name} und alles, was ${name} gespielt hat, werden von diesem Gerät gelöscht. Die anderen Kinder bleiben.</p><button class="klein" id="kindLoeschen">Kind entfernen</button>`;
}

export function verdrahteDaten(r, e, kopf, kind) {
  if (e.querySelector('#dauerhaft')) zeigeDauerhaft(e);
  const knopf = (id, tun) => {
    const k = e.querySelector(id);
    if (k) k.onclick = tun;
  };
  const zurueck = () => r.zeigeEltern(kind);
  knopf('#sichern', () => ladeHerunter(r));
  const datei = e.querySelector('#sicherungDatei');
  knopf('#laden', () => datei.click());
  if (datei) datei.onchange = async () => {
    const text = await datei.files[0]?.text();
    datei.value = '';
    if (text != null) frageSicherung(r, e, kopf, text);
  };
  const name = kind ? esc(nameVon(kind)) : '';
  knopf('#zuruecksetzen', () => frage(r, e, kopf, zurueck, {
    titel: 'Lernstand zurücksetzen?',
    text: `Alles, was ${name} bisher gezeigt hat, und der Lernbericht${istSchulkind(kind) ? ' und das Notenheft' : ''} werden gelöscht. Name und Alter bleiben. Das lässt sich nicht rückgängig machen.`,
    ja: 'Ja, zurücksetzen',
    tun: () => { r.setzeZurueck(kind); r.zeigeEltern(kind); r.hinweis('Der Lernstand ist zurückgesetzt.'); },
  }));
  knopf('#kindLoeschen', () => frage(r, e, kopf, zurueck, {
    titel: `${name} entfernen?`,
    text: `${name} und der ganze Lernstand${istSchulkind(kind) ? ' mit Notenheft' : ''} werden von diesem Gerät gelöscht. Die anderen Kinder bleiben. Das lässt sich nicht rückgängig machen.`,
    ja: 'Ja, entfernen',
    tun: () => { r.loescheKind(kind); r.zeigeEltern(null); r.hinweis(`${nameVon(kind)} ist entfernt.`); },
  }));
  knopf('#kontoLoeschen', () => frage(r, e, kopf, zurueck, {
    titel: 'Konto löschen?',
    text: 'Alle Kinder, ihr ganzer Lernstand, der Spielstand der Eltern und alle Einstellungen werden von diesem Gerät gelöscht. Das lässt sich nicht rückgängig machen. Wer sicher gehen will, lädt vorher eine Sicherung herunter.',
    ja: 'Ja, alles löschen',
    tun: () => { r.loescheKonto(); e.hidden = true; r.zeigeStart(); },
  }));
}

// Die Rückfrage steht in der Seitenleiste statt in einem Fenster des Browsers.
function frage(r, e, kopf, zurueck, { titel, text, ja, tun }) {
  e.innerHTML = `${kopf}<div class="rueckfrage"><h3>${titel}</h3><p>${text}</p>
    <div class="knoepfe"><button class="klein" id="abbrechen">Abbrechen</button><button class="gross gefahr" id="ja">${ja}</button></div></div>`;
  e.querySelector('#elternZu').onclick = () => { e.hidden = true; };
  e.querySelector('#abbrechen').onclick = zurueck;
  e.querySelector('#ja').onclick = tun;
}

// Ob der Browser die Daten von sich aus löschen darf (Speicher knapp, Safari nach Wochen ohne Besuch).
// navigator.storage.persist() bittet darum, dass er es nicht tut; der Browser entscheidet selbst.
async function zeigeDauerhaft(e) {
  const satz = e.querySelector('#dauerhaft'), knopf = e.querySelector('#dauerhaftKnopf'), speicher = globalThis.navigator?.storage;
  if (!speicher?.persisted) {
    satz.textContent = 'Dieser Browser kann nicht dauerhaft speichern. Eine Sicherung als Datei hilft.';
    return;
  }
  const zeige = (fest) => {
    satz.textContent = fest
      ? 'Dauerhaft gespeichert: Der Browser löscht die Daten nicht von sich aus, nur wenn jemand die Browserdaten löscht.'
      : 'Noch nicht dauerhaft: Wird der Speicher knapp oder das Spiel lange nicht geöffnet, darf der Browser die Daten löschen.';
    knopf.hidden = fest;
  };
  zeige(await speicher.persisted().catch(() => false));
  knopf.onclick = async () => {
    const fest = await speicher.persist().catch(() => false);
    zeige(fest);
    if (!fest) satz.textContent = 'Der Browser hat abgelehnt. Liegt das Spiel auf dem Home-Bildschirm oder wird es öfter gespielt, stimmt er meist zu. Bis dahin hilft eine Sicherung als Datei.';
  };
}

// Die Sicherung als Datei, benannt nach den Kindern und dem Tag, damit mehrere Sicherungen auseinanderzuhalten sind.
function ladeHerunter(r, jetzt = new Date()) {
  const name = r.daten.profile.map(nameVon).join('-') || 'kinder';
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([sicherungText(r.daten, jetzt)], { type: 'application/json' }));
  a.download = `eulentour-${name.replace(/\s+/g, '-')}-${jetzt.toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// Eine Sicherung ersetzt alles auf dem Gerät, darum fragt das Laden vorher nach.
function frageSicherung(r, e, kopf, text) {
  const daten = leseSicherung(text);
  if (!daten) {
    r.zeigeEltern(null);
    r.hinweis('Diese Datei ist keine Sicherung der Eulentour.');
    return;
  }
  const liste = (d) => d.profile.map((k) => esc(nameVon(k))).join(', ').replace(/, ([^,]*)$/, ' und $1');
  const name = liste(daten), bisher = liste(r.daten);
  frage(r, e, kopf, () => r.zeigeEltern(null), {
    titel: 'Sicherung laden?',
    text: `Die Sicherung enthält ${name}.${bisher ? ` Alles, was jetzt auf diesem Gerät liegt, auch der Lernstand von ${bisher}, wird dabei ersetzt.` : ''}`,
    ja: 'Ja, laden',
    tun: () => {
      r.ersetzeDaten(daten);
      r.zeigeEltern(null);
      r.hinweis(`Die Sicherung mit ${daten.profile.map(nameVon).join(', ')} ist geladen.`);
    },
  });
}

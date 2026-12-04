// Eltern-Blick, Abschnitte „Daten sichern“ und „Löschen“ (docs/elternbereich.md#daten-sichern-und-löschen):
// dauerhaft speichern, Sicherung als Datei, Lernstand zurücksetzen, Konto löschen. Jede Löschung und das
// Laden einer Sicherung fragen einmal nach. Während ein Tag läuft, gibt es nur „Sicherung herunterladen“,
// damit dem laufenden Spiel nichts unter den Füßen wegkommt.
import { sicherungText, leseSicherung } from '../speicher.js';

const dateiFeld = '<input type="file" id="sicherungDatei" accept=".json,application/json" hidden>';

// p ist das Profil des Kindes oder null, wenn noch keins angelegt ist.
export function datenHtml(p, laeuft) {
  if (!p) return `<h3>Daten sichern</h3><p class="leise">Wer eine Sicherung als Datei hat, kann sie hier laden.</p><button class="klein" id="laden">Sicherung laden</button>${dateiFeld}`;
  return `<h3>Daten sichern</h3><p class="leise">Alles liegt nur in diesem Browser auf diesem Gerät. Es geht nichts ins Netz.</p>
      <p class="leise" id="dauerhaft">Wird geprüft …</p><button class="klein" id="dauerhaftKnopf" hidden>Dauerhaft speichern</button>
      <p class="leise">Eine Sicherung als Datei übersteht auch das Löschen der Browserdaten und zieht mit auf ein neues Gerät.</p>
      <div class="knoepfe"><button class="klein" id="sichern">Sicherung herunterladen</button>${laeuft ? '' : '<button class="klein" id="laden">Sicherung laden</button>'}</div>${dateiFeld}
      ${laeuft ? '' : `<h3>Neu beginnen</h3><p class="leise">Ein neues Kind beginnt mit einem leeren Lernstand. Der bisherige wird gelöscht.</p><button class="klein" id="neuesKind">Neues Kind anlegen</button>
      <h3>Löschen</h3>
      <p class="leise">Lernstand zurücksetzen: ${p.name} bleibt mit Name, Alter und Tier, beginnt aber wieder von vorn wie am ersten Tag.</p><button class="klein" id="zuruecksetzen">Lernstand zurücksetzen</button>
      <p class="leise">Konto löschen: ${p.name}, der Lernstand, der Spielstand der Eltern und die Einstellungen werden von diesem Gerät gelöscht.</p><button class="klein" id="kontoLoeschen">Konto löschen</button>`}`;
}

export function verdrahteDaten(r, e, kopf, p) {
  if (p) zeigeDauerhaft(e);
  const knopf = (id, tun) => {
    const k = e.querySelector(id);
    if (k) k.onclick = tun;
  };
  knopf('#sichern', () => ladeHerunter(r));
  const datei = e.querySelector('#sicherungDatei');
  knopf('#laden', () => datei.click());
  datei.onchange = async () => {
    const text = await datei.files[0]?.text();
    datei.value = '';
    if (text != null) frageSicherung(r, e, kopf, text);
  };
  knopf('#zuruecksetzen', () => frage(r, e, kopf, {
    titel: 'Lernstand zurücksetzen?',
    text: `Alles, was ${p.name} bisher gezeigt hat, und der Lernbericht werden gelöscht. Name, Alter und Tier bleiben. Das lässt sich nicht rückgängig machen.`,
    ja: 'Ja, zurücksetzen',
    tun: () => { r.setzeZurueck(); r.zeigeEltern(); r.hinweis('Der Lernstand ist zurückgesetzt.'); },
  }));
  knopf('#kontoLoeschen', () => frage(r, e, kopf, {
    titel: 'Konto löschen?',
    text: `${p.name}, der ganze Lernstand, der Spielstand der Eltern und alle Einstellungen werden von diesem Gerät gelöscht. Das lässt sich nicht rückgängig machen. Wer sicher gehen will, lädt vorher eine Sicherung herunter.`,
    ja: 'Ja, alles löschen',
    tun: () => { r.loescheKonto(); e.hidden = true; r.zeigeStart(true); },
  }));
}

// Die Rückfrage steht in der Seitenleiste statt in einem Fenster des Browsers.
function frage(r, e, kopf, { titel, text, ja, tun }) {
  e.innerHTML = `${kopf}<div class="rueckfrage"><h3>${titel}</h3><p>${text}</p>
    <div class="knoepfe"><button class="klein" id="abbrechen">Abbrechen</button><button class="gross gefahr" id="ja">${ja}</button></div></div>`;
  e.querySelector('#elternZu').onclick = () => { e.hidden = true; };
  e.querySelector('#abbrechen').onclick = () => r.zeigeEltern();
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

// Die Sicherung als Datei, benannt nach Kind und Tag, damit mehrere Sicherungen auseinanderzuhalten sind.
function ladeHerunter(r, jetzt = new Date()) {
  const name = r.profil?.stand.profil.name ?? r.daten.schule?.name ?? 'kind';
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
    r.zeigeEltern();
    r.hinweis('Diese Datei ist keine Sicherung der Eulentour.');
    return;
  }
  const name = daten.profile[0]?.stand.profil.name ?? daten.schule.name, bisher = r.profil?.stand.profil.name ?? r.daten.schule?.name;
  frage(r, e, kopf, {
    titel: 'Sicherung laden?',
    text: `Die Sicherung enthält ${name}.${bisher ? ` Alles, was jetzt auf diesem Gerät liegt, auch der Lernstand von ${bisher}, wird dabei ersetzt.` : ''}`,
    ja: 'Ja, laden',
    tun: () => {
      r.ersetzeDaten(daten);
      r.zeigeEltern();
      r.hinweis(`Die Sicherung von ${name} ist geladen.`);
    },
  });
}

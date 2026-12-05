// Die Elternsperre (docs/elternbereich.md#elternsperre): Vor dem Eltern-Blick steht eine Rechenaufgabe, die
// Kinder bis zur dritten Klasse nicht im Kopf lösen, Erwachsene aber schnell. Wer sie gelöst hat, kommt einige
// Minuten ohne neue Aufgabe wieder hinein. Die Aufgabe ist geschrieben, nicht gesprochen.

// So lange bleibt der Eltern-Blick nach einer gelösten Aufgabe offen.
export const OFFEN_MS = 5 * 60 * 1000;

// Eine zweistellige Zahl von 12 bis 19 mal eine Zahl von 6 bis 9: Das kleine Einmaleins reicht dafür nicht,
// das Ergebnis liegt zwischen 72 und 171. Rein; zufall liefert Zahlen in [0, 1).
export function sperrAufgabe(zufall) {
  const a = 12 + Math.floor(zufall() * 8), b = 6 + Math.floor(zufall() * 4);
  return { a, b, loesung: a * b };
}

// Ob die Eingabe stimmt: nur Ziffern zählen.
export const geloest = (aufgabe, eingabe) => Number(String(eingabe ?? '').replace(/\D/g, '')) === aufgabe.loesung && /\d/.test(String(eingabe ?? ''));

export const istOffen = (r, jetzt = Date.now()) => (r.elternOffenBis ?? 0) > jetzt;

// Zeigt die Aufgabe in der Seitenleiste und ruft weiter(), sobald sie gelöst ist. Ein Fehler bringt eine neue
// Aufgabe. Ist die Sperre gerade offen, geht es gleich weiter.
export function zeigeSperre(r, weiter, zeichen) {
  if (istOffen(r)) return weiter();
  const e = r.$('#eltern');
  e.hidden = false;
  e.classList.remove('breit');
  const neu = (fehler = false) => {
    const aufgabe = sperrAufgabe(r.zufall);
    e.innerHTML = `<button class="papier zu" id="elternZu" aria-label="Schließen">${zeichen('<path d="M6 6l12 12M18 6L6 18"/>', 2.6)}</button>
      <h2>Für Eltern</h2><p class="leise">Bitte lösen, dann öffnet sich der Eltern-Blick.</p>
      <form class="sperre" autocomplete="off"><label for="sperreAntwort">Wie viel ist ${aufgabe.a} mal ${aufgabe.b}?</label>
      <div class="zeile"><input id="sperreAntwort" inputmode="numeric" maxlength="4" enterkeyhint="done" readonly><button type="button" class="klein" id="sperreLoeschen">Löschen</button></div>
      <div class="ziffern">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((z) => `<button type="button" data-z="${z}">${z}</button>`).join('')}</div>
      ${fehler ? '<p class="leise" id="sperreFehler">Das war nicht richtig. Hier ist eine neue Aufgabe.</p>' : ''}
      <button class="gross" id="sperreOk">Öffnen</button></form>`;
    const feld = e.querySelector('#sperreAntwort');
    for (const k of e.querySelectorAll('.ziffern button')) k.onclick = () => { if (feld.value.length < 4) feld.value += k.dataset.z; };
    e.querySelector('#sperreLoeschen').onclick = () => { feld.value = ''; };
    e.querySelector('#elternZu').onclick = () => { e.hidden = true; };
    // Eine echte Tastatur geht auch.
    e.querySelector('form').onkeydown = (ev) => {
      if (/^\d$/.test(ev.key) && feld.value.length < 4) feld.value += ev.key;
      else if (ev.key === 'Backspace') feld.value = feld.value.slice(0, -1);
    };
    e.querySelector('form').onsubmit = (ev) => {
      ev.preventDefault();
      if (!geloest(aufgabe, feld.value)) return neu(true);
      r.elternOffenBis = Date.now() + OFFEN_MS;
      weiter();
    };
  };
  neu();
}

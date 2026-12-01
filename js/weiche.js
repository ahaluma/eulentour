// Bis Paket Q12 gibt es zwei Spiele unter einer Adresse (docs/neubau.md, Abschnitt 10): Mit ?quer läuft der
// Neubau, sonst das bisherige Spiel.
if (new URLSearchParams(location.search).has('quer')) import('./quer/rahmen.js').then((m) => m.starte());
else import('./start.js');

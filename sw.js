// Eulentour ohne Netz: Der Service Worker legt beim ersten Besuch alle Dateien
// des Spiels ab. Mit Netz kommt jede Datei frisch vom Server und der Vorrat wird
// dabei erneuert. Ohne Netz, oder wenn das Netz zu lange braucht, kommt sie aus
// dem Vorrat. Ein Test prüft, dass die Liste vollständig ist.
const VORRAT = 'eulentour-81';
const GEDULD = 3000; // so lange wartet das Spiel auf das Netz
const DATEIEN = [
  './',
  'index.html',
  'js/los.js',
  'inhalt/faehigkeiten.js',
  'inhalt/fragen.js',
  'inhalt/index.js',
  'inhalt/modell/anker.js',
  'inhalt/modell/begriffe.js',
  'inhalt/modell/faehigkeiten.js',
  'inhalt/modell/familien.js',
  'inhalt/modell/figuren.js',
  'inhalt/modell/formulierungen/erste-klasse.js',
  'inhalt/modell/formulierungen/groessen.js',
  'inhalt/modell/formulierungen/index.js',
  'inhalt/modell/formulierungen/muster.js',
  'inhalt/modell/formulierungen/raum.js',
  'inhalt/modell/formulierungen/zahl-a.js',
  'inhalt/modell/formulierungen/zahl-b.js',
  'inhalt/modell/fragen.js',
  'inhalt/modell/gedaechtnis.js',
  'inhalt/modell/gelegenheiten.js',
  'inhalt/modell/index.js',
  'inhalt/modell/perspektiven.js',
  'inhalt/modell/stationen.js',
  'inhalt/modell/stationssaetze.js',
  'inhalt/modell/vorhaben.js',
  'inhalt/modell/zustaende/ablauf.js',
  'inhalt/modell/zustaende/bach.js',
  'inhalt/modell/zustaende/baumhaus.js',
  'inhalt/modell/zustaende/index.js',
  'inhalt/modell/zustaende/kreuzung.js',
  'inhalt/modell/zustaende/picknick.js',
  'inhalt/modell/zustaende/picknickwiese.js',
  'inhalt/modell/zustaende/spielplatz.js',
  'inhalt/modell/zustaende/teich.js',
  'inhalt/modell/zustaende/ueberall.js',
  'inhalt/modell/zustaende/zuhause.js',
  'inhalt/orte/bauecke.js',
  'inhalt/orte/perlen.js',
  'inhalt/orte/picknick.js',
  'inhalt/orte/spielplatz.js',
  'inhalt/orte/teich.js',
  'inhalt/orte/tisch.js',
  'inhalt/orte/wuerfelspiel.js',
  'inhalt/welt.js',
  'inhalt/woerter.js',
  'js/ankerprobe.js',
  'js/auswahl.js',
  'js/baumhaus.js',
  'js/einstufung.js',
  'js/geschichte.js',
  'js/kinder.js',
  'js/lernstand.js',
  'js/profil.js',
  'js/schaetzung.js',
  'js/speicher.js',
  'js/sprache.js',
  'js/besetzung.js',
  'js/stimmen.js',
  'js/sprachgruppe.js',
  'js/tag.js',
  'js/tageszustand.js',
  'js/uebersicht.js',
  'js/verlauf.js',
  'js/bericht.js',
  'js/weltwahl.js',
  'js/zustandsbaum.js',
  'js/steuerung.js',
  'eulentour.webmanifest',
  'symbol/eule.svg',
  'symbol/eule-180.png',
  'symbol/eule-192.png',
  'symbol/eule-512.png',
  'css/quer.css',
  'css/schule.css',
  'js/schule/aufgaben.js', 'js/schule/noten.js', 'js/schule/klasse.js', 'js/schule/spiele.js', 'js/schule/bilder.js', 'js/schule/schule.js', 'js/schule/einstieg.js', 'js/schule/hilfen.js', 'js/schule/hilfbilder.js', 'js/schule/notenheft.js', 'js/schule/bausteine.js', 'js/schule/rechnen.js', 'js/schule/hilfen-rechnen.js', 'js/schule/groessen.js', 'js/schule/hilfen-groessen.js', 'js/schule/mauern.js', 'js/schule/hilfen-mauern.js', 'js/schule/aufgbilder.js', 'js/schule/raum.js', 'js/schule/hilfen-raum.js', 'js/schule/raumbilder.js', 'js/schule/heftansicht.js', 'js/schule/vorgriff.js', 'js/schule/hilfen-vorgriff.js', 'js/schule/zeit.js', 'js/schule/glatt.js', 'js/schule/hilfen-glatt.js',
  'schrift/fredoka.woff2',
  'schrift/nunito.woff2',
  'js/quer/blasen.js', 'js/quer/grussreihe.js', 'js/quer/buehne.js', 'js/quer/bildkarte.js',
  'js/quer/dinge.js',
  'js/quer/eingabe.js',
  'js/quer/figuren.js',
  'js/quer/elterndaten.js',
  'js/quer/elternblick.js',
  'js/quer/elternhilfe.js',
  'js/quer/elternsperre.js',
  'js/quer/startseite.js',
  'js/quer/rahmen.js',
  'js/quer/schaukasten.js',
  'js/quer/sprechen.js',
  'js/quer/werkzeug.js',
  'js/quer/wachbleiben.js',
  'js/quer/kulissen/picknick.js', 'js/quer/kulissen/wiese.js', 'js/quer/picknickdinge.js',
  'js/skript/antwort.js',
  'js/skript/ablauf.js',
  'js/skript/besetzung.js',
  'js/skript/pruefer.js',
  'js/skript/zugleich.js', 'js/skript/gruss.js',
  'js/skript/saetze.js',
  'js/skript/stelle.js',
  'js/skript/redeanteil.js',
  'js/stationen/gemeinsam.js',
  'js/stationen/index.js',
  'js/stationen/picknick/P1.js',
  'js/stationen/picknick/P2a.js',
  'js/stationen/picknick/P2b.js',
  'js/stationen/picknick/P2c.js',
  'js/stationen/picknick/P2d.js',
  'js/stationen/picknick/kekse.js',
  'js/stationen/picknick/rahmen.js',
  'js/stationen/picknick/saetze.js', 'js/stationen/picknick/saetze-alter.js',
  'js/stationen/picknick/tisch.js', 'js/stationen/picknick/besuch.js', 'js/stationen/picknick/verlauf.js',
  'js/stationen/picknick/teile/bau.js', 'js/stationen/picknick/teile/ankommen.js', 'js/stationen/picknick/teile/auspacken.js', 'js/stationen/picknick/teile/essen.js', 'js/stationen/picknick/teile/aufraeumen.js',
  'js/quer/kulissen/kreuzung.js', 'js/quer/tageslauf.js', 'js/stationen/kreuzung/saetze.js', 'js/stationen/kreuzung/saetze-alter.js', 'js/stationen/kreuzung/szenen.js', 'js/stationen/kreuzung/K1.js', 'js/stationen/kreuzung/wegweiser.js', 'js/stationen/raetsel.js', 'js/skript/raetsel-saetze.js', 'js/grussmuster.js', 'js/gruendlich.js', 'js/froschname.js',
  'js/quer/teichdinge.js', 'js/quer/tiere.js', 'js/quer/kulissen/teich.js', 'js/stationen/teich/saetze.js', 'js/stationen/teich/saetze-alter.js', 'js/stationen/teich/szene.js', 'js/stationen/teich/enten.js', 'js/stationen/teich/ereignisse.js', 'js/stationen/teich/T1.js', 'js/stationen/teich/T2.js',
  'js/quer/bachdinge.js', 'js/quer/kulissen/bach.js', 'js/stationen/bach/saetze.js', 'js/stationen/bach/saetze-alter.js', 'js/stationen/bach/szene.js', 'js/stationen/bach/boden.js', 'js/stationen/bach/gelaender.js', 'js/stationen/bach/treppe.js', 'js/stationen/bach/W1.js',
  'js/quer/spielplatzdinge.js', 'js/quer/kulissen/spielplatz.js', 'js/stationen/spielplatz/saetze.js', 'js/stationen/spielplatz/saetze-alter.js', 'js/stationen/spielplatz/szene.js', 'js/stationen/spielplatz/S1.js', 'js/stationen/spielplatz/S3.js', 'js/stationen/spielplatz/S2.js', 'js/stationen/spielplatz/S4.js',
  'js/quer/hausdinge.js', 'js/quer/kulissen/zuhause.js', 'js/quer/kulissen/kinderzimmer.js', 'js/stationen/zuhause/saetze.js', 'js/stationen/zuhause/saetze-alter.js', 'js/stationen/zuhause/szene.js', 'js/stationen/zuhause/H3.js', 'js/stationen/zuhause/H1.js', 'js/stationen/zuhause/saft.js', 'js/stationen/zuhause/zerlegen.js', 'js/stationen/zuhause/H2.js', 'js/stationen/zuhause/bildspiel.js', 'js/quer/tafel.js',
  'js/quer/baumhausdinge.js', 'js/quer/kulissen/baumhaus.js', 'js/stationen/baumhaus/saetze.js', 'js/stationen/baumhaus/saetze-alter.js', 'js/stationen/baumhaus/szene.js', 'js/stationen/baumhaus/spiele.js', 'js/stationen/baumhaus/B1.js', 'js/stationen/baumhaus/B2.js',
  'js/stationen/picknick/gespraech.js', 'js/stationen/picknick/teile/fragen.js', 'js/stationen/picknick/teile/verteilen.js', 'js/stationen/picknick/teile/reden.js',
  'js/quer/erstklassedinge.js', 'js/stationen/erstklasse.js', 'js/stationen/erstklasse-raum.js', 'js/stationen/erstklasse-alltag.js', 'js/stationen/erstklasse-saetze.js', 'js/stationen/erstklasse-saetze-alter.js',
];

self.addEventListener('install', (ev) => {
  ev.waitUntil(
    caches.open(VORRAT)
      .then((c) => c.addAll(DATEIEN.map((d) => new Request(d, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (ev) => {
  ev.waitUntil(
    caches.keys()
      .then((namen) => Promise.all(namen.filter((n) => n !== VORRAT).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

async function hole(anfrage) {
  const vorrat = await caches.open(VORRAT);
  // Die Seite selbst liegt nur einmal im Vorrat, egal mit welchen Parametern.
  const schluessel = anfrage.mode === 'navigate' ? './' : anfrage;
  // Am Zwischenspeicher des Browsers vorbei: Sonst käme bis zu zehn Minuten lang die alte Fassung.
  const netz = fetch(anfrage.url, { cache: 'no-cache' }).then((antwort) => {
    if (antwort.ok) vorrat.put(schluessel, antwort.clone());
    return antwort;
  });
  const gespart = await vorrat.match(schluessel);
  if (!gespart) return netz;
  netz.catch(() => {}); // läuft weiter und erneuert den Vorrat, wenn es noch klappt
  const zuSpaet = new Promise((_, nein) => setTimeout(nein, GEDULD));
  return Promise.race([netz, zuSpaet]).then((a) => (a.ok ? a : gespart), () => gespart);
}

self.addEventListener('fetch', (ev) => {
  const { request } = ev;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  ev.respondWith(hole(request));
});

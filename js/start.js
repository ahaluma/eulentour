// Einstieg und Bildschirme: Start, Karte, Ort, schlafende Eule, Elternbereich
// (docs/ux-leitfaden.md 10 bis 12).
import { spieleBaumhaus, naechstesSpiel, memoryPaare, merkeMemory, kugelZiel, merkeKugeln, ketteLaenge, merkePerlen } from './baumhaus.js';
import { inhalt } from '../inhalt/index.js';
import { FARBEN as F, FIGUREN, SPIELFIGUREN, figur, figurSvg, keks, ding, wuerfel } from './bilder.js';
import { neuerStand, STUNDE } from './lernstand.js';
import { nachAlter } from './einstufung.js';
import { vorschlag } from './auswahl.js';
import { uebersicht } from './uebersicht.js';
import { lade, speichere } from './speicher.js';
import { Eule } from './eule.js';
import { Buehne } from './buehne.js';
import { Spiel, sitzungsLage, gebauterOrt } from './spiel.js';
import { Ablauf } from './ablauf.js';
import { rollen } from './weltwahl.js';
import { gaesteFuer } from './tageszustand.js';
import { schluessel } from './lernstand.js';
import { baue, szenen, gebauteVorhaben } from './vorhaben/index.js';
import { spieleTag, grauePlaetze } from './tag.js';
import * as picknick from './orte/picknick.js';
import * as tisch from './orte/tisch.js';
import * as spielplatz from './orte/spielplatz.js';
import * as wuerfelspiel from './orte/wuerfelspiel.js';
import * as perlen from './orte/perlen.js';
import * as bauecke from './orte/bauecke.js';
import * as teich from './orte/teich.js';

// Die gebauten Orte, in der Reihenfolge auf der Karte.
const ORTE = { picknick, tisch, spielplatz, wuerfelspiel, perlen, bauecke, teich };

const TUCH = '#F25F5C';
const parameter = new URLSearchParams(location.search);
const schnell = parameter.has('schnell'); // nur für Tests: keine Sprache, kaum Pausen
const daten = lade();
const sichere = () => speichere(daten);
const $ = (id) => document.getElementById(id);
const eule = new Eule({ untertitel: $('untertitel'), tempo: schnell ? 0.02 : 1, stumm: schnell });
eule.zeigeText = daten.einstellungen.untertitel || parameter.has('text');
eule.laut = daten.einstellungen.lautstaerke;
let kind = null; // das gewählte Profil

function zeige(id) {
  for (const el of document.querySelectorAll('.schirm')) el.classList.toggle('an', el.id === id);
}

function tippe(el, fn) {
  el.addEventListener('pointerdown', (ev) => {
    if (!ev.isPrimary) return;
    if (ev.pointerType === 'touch') document.documentElement.requestFullscreen?.().catch(() => {});
    eule.wecke();
    fn(ev);
  });
}

const an = (x, y, s, inhaltSvg, klasse = '') => `<g class="${klasse}" transform="translate(${x} ${y}) scale(${s})">${inhaltSvg}</g>`;
const bildVon = (p, opt = {}) => figur(p.figur, { zweite: p.zweite, tuch: p.zweite ? TUCH : null, ...opt });
const wiese = `
  <rect width="1600" height="900" fill="${F.himmel}"/>
  <circle cx="1380" cy="130" r="70" fill="#FFF3C4"/>
  <path d="M0 420 Q400 300 800 400 T1600 360 V900 H0 Z" fill="${F.wieseDunkel}" opacity=".6"/>
  <path d="M0 470 Q500 400 900 460 T1600 440 V900 H0 Z" fill="${F.wiese}"/>`;
const elternzeichen = `<g id="zu-eltern" class="knopf" transform="translate(1470 40)"><rect width="90" height="90" rx="22" fill="${F.papier}" stroke="${F.tinte}" stroke-opacity=".15" stroke-width="3"/><circle cx="34" cy="34" r="12" fill="${F.tinte}" opacity=".55"/><path d="M14 72 q20 -34 40 0 Z" fill="${F.tinte}" opacity=".55"/><circle cx="62" cy="44" r="9" fill="${F.tinte}" opacity=".35"/><path d="M48 72 q14 -24 28 0 Z" fill="${F.tinte}" opacity=".35"/></g>`;

// ---------- Start: Jedes Kind tippt auf seine Figur.

function zeigeStart() {
  kind = null;
  if (!daten.profile.length) return zeigeEltern(true);
  const svg = $('start').querySelector('svg');
  const n = daten.profile.length;
  const groesse = n <= 3 ? 2.1 : 1.5;
  const breite = 200 * groesse;
  const luecke = (1600 - n * breite) / (n + 1);
  svg.innerHTML = `${wiese}${an(40, 30, 0.8, figur('eule'))}${elternzeichen}${daten.profile
    .map((p, i) => an(luecke + i * (breite + luecke), 820 - 240 * groesse, groesse, bildVon(p), `knopf profil-${i}`)).join('')}`;
  daten.profile.forEach((p, i) => tippe(svg.querySelector(`.profil-${i}`), () => waehleKind(p)));
  tippe(svg.querySelector('#zu-eltern'), () => zeigeEltern(false));
  zeige('start');
  return undefined;
}

function waehleKind(p) {
  kind = p;
  if (parameter.has('welt') && parameter.get('vorhaben')) return zeigeVorhaben(parameter.get('vorhaben'));
  if (parameter.has('welt') || daten.einstellungen.welt) return spieleWelt();
  const lage = sitzungsLage(p.stand, Date.now(), daten.einstellungen.minuten * 60000, { zeitlimit: daten.einstellungen.zeitlimit });
  sichere();
  if (!lage) return zeigeSchlaf();
  return zeigeKarte(lage);
}

// ---------- Karte: vier Orte. Alle außer dem Picknick kommen dazu, sobald das Kind eingestuft ist
// (die ersten Fragen stellt die Eule immer beim Picknick).

const ORTSBILD = {
  picknick: `<path d="M-150 10 H150 L190 130 H-190 Z" fill="${F.decke}" stroke="${F.deckeStreifen}" stroke-width="10"/>${keks(-56, 48, 42)}${keks(52, 66, 42)}`,
  tisch: `<path d="M-150 -30 H150 Q164 -30 168 -14 L190 130 H-190 L-168 -14 Q-164 -30 -150 -30 Z" fill="${F.holz}"/>
    <rect x="-130" y="-6" width="260" height="112" rx="20" fill="${F.set}"/>
    <g transform="translate(-62 50)">${ding('teller', 46)}</g><g transform="translate(58 50)">${ding('becher', 40)}</g>`,
  spielplatz: `<path d="M-200 120 Q0 90 200 120 L170 160 H-170 Z" fill="${F.wiese}"/>
    <path d="M-150 120 V-90 M-104 120 V-90 M-150 -40 H-104 M-150 10 H-104 M-150 60 H-104" stroke="#8E9BA8" stroke-width="10" stroke-linecap="round"/>
    <path d="M-104 -84 Q-30 -70 0 40 Q16 100 60 116" fill="none" stroke="#F25F5C" stroke-width="26" stroke-linecap="round"/>
    ${[0, 1, 2].map((i) => `<rect x="${52 + i * 44}" y="20" width="40" height="44" rx="8" fill="${F.papier}" stroke="${F.tinte}" stroke-opacity=".3" stroke-width="4"/><text x="${72 + i * 44}" y="54" font-size="28" font-weight="700" text-anchor="middle" fill="${F.tinte}" opacity=".6" font-family="system-ui, sans-serif">${i + 1}</text>`).join('')}`,
  wuerfelspiel: `<rect x="-190" y="40" width="380" height="110" rx="24" fill="#8CC6A0" stroke="#6BAA84" stroke-width="8"/>
    ${[0, 1, 2, 3, 4].map((i) => `<rect x="${-170 + i * 70}" y="64" width="60" height="62" rx="10" fill="${F.papier}" stroke="${F.tinte}" stroke-opacity=".25" stroke-width="4"/>`).join('')}
    <g transform="translate(-74 -150) scale(.74)">${wuerfel(5)}</g>`,
  perlen: `<path d="M-190 -20 Q0 150 190 -20" fill="none" stroke="#8A6248" stroke-width="10" stroke-linecap="round"/>
    ${[[-150, 12, 'perleBlau'], [-90, 50, 'perleOrange'], [-30, 70, 'perleBlau'], [30, 70, 'perleOrange'], [90, 50, 'perleBlau'], [150, 12, 'perleOrange']].map(([x, y, art]) => `<g transform="translate(${x} ${y})">${ding(art, 34)}</g>`).join('')}`,
  bauecke: `<rect x="-150" y="60" width="130" height="80" rx="12" fill="#2E7DD1"/><rect x="-10" y="60" width="130" height="80" rx="12" fill="#F28C28"/>
    <rect x="-80" y="-24" width="130" height="80" rx="12" fill="#5DB075"/><path d="M-90 -30 H60 L-15 -130 Z" fill="#E0485B"/><circle cx="130" cy="-40" r="46" fill="#F2C230"/>`,
  teich: `<ellipse cx="0" cy="50" rx="200" ry="100" fill="#E8D5B5"/><ellipse cx="0" cy="50" rx="184" ry="86" fill="#9FD3EA"/>
    <g transform="translate(-50 30)">${ding('ente', 62)}</g><g transform="translate(90 80)">${ding('ente', 34, '#F7D154', '#D9A441')}</g>`,
};

function zeigeKarte(lage) {
  const svg = $('karte').querySelector('svg');
  const offen = Object.keys(ORTE).filter((id) => id === 'picknick' || kind.stand.profil.eingestuft);
  const n = offen.length;
  const mitten = n === 1 ? [[800, 470]] : n === 2 ? [[610, 500], [1190, 500]] : n === 3 ? [[470, 560], [860, 420], [1250, 560]] : n === 4 ? [[440, 600], [740, 380], [1060, 620], [1360, 400]] : n === 5 ? [[400, 640], [600, 350], [900, 620], [1160, 340], [1400, 620]] : n === 6 ? [[400, 640], [600, 360], [800, 640], [1000, 360], [1200, 640], [1400, 360]] : Array.from({ length: n }, (_, i) => [380 + i * 172, i % 2 ? 360 : 640]);
  const g = [1, 0.86, 0.66, 0.56, 0.5, 0.45, 0.42][n - 1];
  const weg = mitten.map(([x, y]) => `${x} ${y}`).join(' L');
  // Die Eule fliegt zu dem Ort, an dem es am meisten Neues gibt (UX 10). Das Kind muss nicht folgen.
  const tipp = n > 1 ? offen.indexOf(vorschlag(inhalt, kind.stand, { sitzung: lage.id, jetzt: Date.now() })) : -1;
  const eulenplatz = tipp >= 0
    ? an(mitten[tipp][0] + 60 * g, mitten[tipp][1] - 470 * g, 0.62, figur('eule'))
    : an(n === 1 ? 870 : n === 2 ? 810 : n === 3 ? 1180 : n === 4 ? 960 : n === 5 ? 780 : n === 6 ? 712 : 240, n === 1 ? 110 : n >= 4 ? 30 : 60, 0.9, figur('eule'));
  svg.innerHTML = `
    <rect width="1600" height="900" fill="${F.wiese}"/>
    <path d="M0 0 H1600 V120 Q1200 190 800 130 T0 150 Z" fill="${F.himmel}"/>
    <g fill="${F.wieseDunkel}" opacity=".7"><circle cx="150" cy="330" r="60"/><circle cx="1480" cy="300" r="70"/><circle cx="900" cy="830" r="50"/></g>
    ${n > 1 ? `<path d="M${weg}" fill="none" stroke="${F.decke}" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
    ${offen.map((id, i) => `<g id="zu-${id}" class="knopf" transform="translate(${mitten[i][0]} ${mitten[i][1]}) scale(${g})">
      ${i === tipp ? `<circle class="pulsiert" r="290" fill="${F.leuchten}" opacity=".8"/>` : ''}
      <ellipse cy="246" rx="230" ry="26" fill="#000" opacity=".08"/><circle r="250" fill="${F.papier}" stroke="#fff" stroke-width="14"/>${ORTSBILD[id]}</g>`).join('')}
    ${eulenplatz}
    ${an(n === 1 ? 380 : 30, n >= 3 ? 600 : 560, n >= 3 ? 1.1 : 1.2, bildVon(kind))}`;
  for (const id of offen) tippe(svg.querySelector(`#zu-${id}`), () => spieleOrt(lage, id));
  zeige('karte');
}

// ---------- Ort

async function spieleOrt(lage, id) {
  // Nur zum Ausprobieren: ?baumhaus=kugeln-5, kugeln-10, memory-3, memory-6, perlen-5 oder perlen-10 führt von jedem Ort direkt ins Baumhaus.
  if (parameter.get('baumhaus')) {
    await spieleImBaumhaus(parameter.get('baumhaus'));
    return zeigeSchlaf();
  }
  zeige('ort');
  const { KANN, erzeuge } = ORTE[id];
  const buehne = new Buehne($('buehne'), { figurId: kind.figur, zweite: kind.zweite, tuch: kind.zweite ? TUCH : null, eule, kulisse: id });
  const spiel = new Spiel({
    inhalt, ort: gebauterOrt(inhalt.ort[id], KANN), erzeuge: (name, ctx) => erzeuge(name, { ...ctx, figurId: kind.figur }), stand: kind.stand, lage, buehne, eule, kindBild: bildVon(kind), sichere,
  });
  window.eulentour = { spiel, buehne }; // zum Ausprobieren und für Tests
  const ausgang = parameter.has('alle') ? await spiel.zeigeAlle(parameter.get('alle')) : await spiel.spiele();
  eule.schweig();
  sichere();
  if (ausgang === 'baumhaus') await spieleImBaumhaus();
  if (ausgang === 'ende' || ausgang === 'baumhaus') zeigeSchlaf();
  else zeigeKarte(lage);
}

// ---------- Neue Welt, nur zum Ansehen (docs/umsetzung.md 5.9): ?welt&vorhaben=P1 spielt ein Vorhaben
// direkt. &rollen=kind gibt dem Kind alle Schritte, &rollen=eule der Eule; &raum=5 legt den Zahlenraum fest,
// &gaeste=baer,hase die Gäste, &reihenfolge=1 die Reihenfolge, &frage=Z8·Pr die Variante eines Schritts.
// Gewertet wird nichts: Das Spiel arbeitet auf einer Kopie des Lernstands.

async function zeigeVorhaben(id) {
  const v = inhalt.vorhaben[id];
  if (!v || !szenen[id]) return zeigeStart();
  zeige('ort');
  const zufall = Math.random;
  const stand = structuredClone(kind.stand);
  const raum = Number(parameter.get('raum')) || (v.raeume.includes(5) ? 5 : v.raeume[0]);
  const gaeste = parameter.get('gaeste')?.split(',').filter((g) => g !== kind.figur) ?? gaesteFuer(raum, kind.figur, zufall);
  const tag = { datum: 'ansehen', gaeste, geuebt: {}, verlauf: [], gespielt: [], besucht: [] };
  const reihenfolge = parameter.has('reihenfolge') ? Number(parameter.get('reihenfolge')) : Math.floor(zufall() * (v.reihenfolgen?.length ?? 1));
  const wunsch = parameter.get('frage');
  const wer = parameter.get('rollen');
  let r;
  if (wer === 'kind' || wer === 'eule') {
    const folge = v.reihenfolgen?.[reihenfolge] ?? v.schritte.filter((x) => !x.nurFolge).map((x) => x.id);
    r = {
      raum,
      schritte: folge.map((sid) => {
        const schritt = inhalt.schritt[sid];
        const passt = schritt.fragen.filter((n) => {
          const f = inhalt.faehigkeit[n.split('·')[0]];
          return !f.zahlenraeume.length || f.zahlenraeume.includes(raum);
        });
        const frage = passt.includes(wunsch) ? wunsch : passt[Math.floor(zufall() * passt.length)];
        const f = inhalt.faehigkeit[frage.split('·')[0]];
        return { id: sid, wer, frage, key: schluessel(f.id, f.zahlenraeume.length ? raum : null), art: 'frei', vormachen: false, fehlerDerEule: zufall() < 0.5 };
      }),
    };
  } else r = rollen(inhalt, stand, tag, v, { zufall, reihenfolge });
  const grau = grauePlaetze(inhalt, stand, tag, { gebaut: gebauteVorhaben(inhalt) });
  const lauf = { anlass: Math.floor(zufall() * v.anlass.length), gaeste, raum: r.raum, reihenfolge, grau };
  const buehne = new Buehne($('buehne'), { figurId: kind.figur, zweite: kind.zweite, tuch: kind.zweite ? TUCH : null, eule, kulisse: szenen[id].kulisse ?? 'welt' });
  const ablauf = new Ablauf({
    inhalt, stand, tag, vorhaben: v, rollen: r, buehne, eule, baue, szene: szenen[id], lauf, kind: bildVon(kind), figurId: kind.figur,
  });
  window.eulentour = { ablauf, buehne }; // zum Ausprobieren und für Tests
  const ende = await ablauf.spiele();
  window.eulentour.ende = ende;
  eule.schweig();
  return zeigeStart();
}

// ---------- Neue Welt (docs/umsetzung.md 5.9, Paket 1d): ein ganzer Tag mit Kreuzung, Wegweiser und Vorhaben.
// Startet mit ?welt oder mit dem Schalter „Neue Welt ausprobieren“ im Elternbereich. Gewertet wird wie im
// Spiel. Ist der Tag zu Ende (heimgegangen oder die Eule müde), schläft die Eule bis morgen (D14).

async function spieleWelt() {
  zeige('ort');
  window.eulentour = {};
  const neueBuehne = (kulisse) => {
    const buehne = new Buehne($('buehne'), { figurId: kind.figur, zweite: kind.zweite, tuch: kind.zweite ? TUCH : null, eule, kulisse });
    Object.assign(window.eulentour, { buehne, tag: kind.stand.tag });
    return buehne;
  };
  const spiele = (eingaben) => {
    const ablauf = new Ablauf(eingaben);
    window.eulentour.ablauf = ablauf; // zum Ausprobieren und für Tests
    return ablauf.spiele();
  };
  const ausgang = await spieleTag({
    inhalt, stand: kind.stand, eule, neueBuehne, einstellungen: daten.einstellungen, sichere, gebaut: gebauteVorhaben(inhalt), kind: bildVon(kind), figurId: kind.figur, spiele,
  });
  window.eulentour.ende = ausgang;
  eule.schweig();
  sichere();
  if (ausgang === 'baumhaus') await spieleImBaumhaus();
  if (ausgang === 'weg' || ausgang === 'pause') return zeigeStart();
  return zeigeSchlaf();
}

// ---------- Das geheime Baumhaus: ein Spiel gegen die Eule, nur auf Einladung (baumhaus.js)

async function spieleImBaumhaus(wunsch = null) {
  zeige('ort');
  const buehne = new Buehne($('buehne'), { figurId: kind.figur, zweite: kind.zweite, tuch: kind.zweite ? TUCH : null, eule, kulisse: 'baumhaus' });
  buehne.karte.style.display = 'none'; // das Baumhaus steht nicht auf der Karte; das Spiel ist kurz
  const b = (kind.stand.profil.baumhaus ??= {});
  const [name, stufe] = (wunsch ?? naechstesSpiel(b)).split('-');
  const paare = Number(stufe) || memoryPaare(b, kind.stand.profil.alter);
  const ziel = Number(stufe) || kugelZiel(b, kind.stand.profil.alter);
  const kette = Number(stufe) || ketteLaenge(b, kind.stand.profil.alter);
  window.eulentour = { buehne };
  const ausgang = await spieleBaumhaus({ s: buehne, e: eule, name, paare, ziel, kette });
  if (name === 'memory') merkeMemory(b, ausgang);
  if (name === 'kugeln') merkeKugeln(b, ausgang);
  if (name === 'perlen') merkePerlen(b, ausgang);
  sichere();
  await eule.sag('Das war lustig! Ich bin müde. Bis bald!');
  eule.schweig();
}

// ---------- Pause: Die Eule schläft, es gibt keine Uhr (UX 10).

function zeigeSchlaf() {
  const svg = $('schlaf').querySelector('svg');
  svg.innerHTML = `
    <rect width="1600" height="900" fill="#C9D6E8"/>
    <circle cx="1320" cy="150" r="60" fill="#FFF3C4"/><circle cx="1345" cy="135" r="52" fill="#C9D6E8"/>
    <path d="M0 520 Q500 440 900 500 T1600 480 V900 H0 Z" fill="#B4CDA6"/>
    ${an(520, 380, 1.7, figur('eule', { schlaeft: true }), 'knopf eule')}
    ${kind ? an(880, 430, 1.5, bildVon(kind)) : ''}
    ${elternzeichen}`;
  tippe(svg.querySelector('#zu-eltern'), () => zeigeEltern(false));
  // Ein Tipp lässt die Eule kurz blinzeln, dann schläft sie weiter (UX 10).
  const schlaefer = svg.querySelector('.eule');
  tippe(schlaefer, () => {
    schlaefer.innerHTML = figur('eule');
    setTimeout(() => { schlaefer.innerHTML = figur('eule', { schlaeft: true }); }, 500);
  });
  zeige('schlaf');
}

// ---------- Elternbereich

const WORTE = ['Eins', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun'];

function zeigeEltern(ohneSperre) {
  const innen = $('eltern').querySelector('.innen');
  zeige('eltern');
  if (ohneSperre) return zeigeElternInhalt(innen);
  // Elternsperre: Zahlwörter lesen (UX 11).
  const a = Math.floor(Math.random() * 9);
  const b = (a + 1 + Math.floor(Math.random() * 8)) % 9;
  let schritt = 0;
  innen.innerHTML = `<h1>Für Eltern</h1><p>Tippe auf <b>${WORTE[a]}</b>, dann auf <b>${WORTE[b]}</b>.</p>
    <div class="reihe tor">${[...WORTE].sort(() => Math.random() - 0.5).map((w) => `<button data-w="${w}">${w}</button>`).join('')}</div>
    <p><button id="zurueck">Zurück</button></p>`;
  for (const knopf of innen.querySelectorAll('.tor button')) {
    knopf.onclick = () => {
      if (knopf.dataset.w === WORTE[[a, b][schritt]]) {
        schritt += 1;
        if (schritt === 2) zeigeElternInhalt(innen);
      } else {
        zeigeStart();
      }
    };
  }
  innen.querySelector('#zurueck').onclick = zeigeStart;
  return undefined;
}

// Was ein Kind gerade lernt: pro Bereich in Alltagssprache, ohne Prozente oder Noten (UX 11).
function lernstandFuerEltern(p) {
  const liste = (titel, saetze, klasse = '') => (saetze.length ? `<p class="titel ${klasse}">${titel}</p><ul>${saetze.map((s) => `<li>${s}</li>`).join('')}</ul>` : '');
  const sitzungen = p.stand.sitzungen.length;
  const bereiche = uebersicht(inhalt, p.stand).map((b) => {
    const kann = b.kann.length ? `<details><summary>Kann schon (${b.kann.length})</summary><ul>${b.kann.map((s) => `<li>${s}</li>`).join('')}</ul></details>` : '';
    const innen = liste('Übt gerade', b.uebt, 'uebt') + liste('Kommt als Nächstes', b.kommt.slice(0, 3)) + kann;
    return `<div class="bereich"><h3>${b.name}</h3>${innen || '<p class="hinweis">Hier ist alles geschafft.</p>'}</div>`;
  }).join('');
  return `<div class="lernstand"><h2 class="mitfigur">${figurSvg(p.figur, { zweite: p.zweite, tuch: p.zweite ? TUCH : null })} Was Ihr Kind gerade lernt</h2>
    <p class="hinweis">${sitzungen ? `${sitzungen === 1 ? 'Eine Sitzung' : `${sitzungen} Sitzungen`} bisher. Ihr Kind …` : 'Noch nicht gespielt. Zu Beginn schaut die Eule, was Ihr Kind schon kann.'}</p>
    ${bereiche}</div>`;
}

function zeigeElternInhalt(innen) {
  let wahl = null;
  const frei = (id) => daten.profile.filter((p) => p.figur === id).length < 2;
  const male = () => {
    innen.innerHTML = `<h1>Für Eltern</h1>
      <h2>Kinder auf diesem Gerät</h2>
      ${daten.profile.map((p, i) => `<div class="profil">${figurSvg(p.figur, { zweite: p.zweite, tuch: p.zweite ? TUCH : null })}
        <label>Figur: <select data-neue-figur="${i}">${SPIELFIGUREN.filter((id) => id === p.figur || frei(id)).map((id) => `<option value="${id}" ${id === p.figur ? 'selected' : ''}>${FIGUREN[id].name}</option>`).join('')}</select></label>
        <label>Alter: <select data-neues-alter="${i}">${[3, 4, 5, 6].map((a) => `<option value="${a}" ${a === p.stand.profil.alter ? 'selected' : ''}>${a} Jahre</option>`).join('')}</select></label>
        <button data-weg="${i}">Löschen</button></div>`).join('') || '<p class="hinweis">Noch kein Kind angelegt.</p>'}
      ${daten.profile.map((p) => lernstandFuerEltern(p)).join('')}
      <h2>Neues Kind</h2>
      <p>Wählen Sie zusammen mit Ihrem Kind eine Figur.</p>
      <div class="reihe">${SPIELFIGUREN.map((id) => `<button class="figur ${wahl === id ? 'gewaehlt' : ''}" data-figur="${id}" ${frei(id) ? '' : 'disabled'} aria-label="${FIGUREN[id].name}">
        ${figurSvg(id, { zweite: daten.profile.some((p) => p.figur === id), tuch: daten.profile.some((p) => p.figur === id) ? TUCH : null })}</button>`).join('')}</div>
      <p class="reihe"><label>Alter: <select id="alter">${[3, 4, 5, 6].map((a) => `<option value="${a}" ${a === 4 ? 'selected' : ''}>${a} Jahre</option>`).join('')}</select></label>
        <button id="anlegen" class="haupt" ${wahl ? '' : 'disabled'}>Kind anlegen</button></p>
      <h2>Einstellungen</h2>
      <p class="reihe"><label>Länge einer Sitzung: <select id="minuten">${[5, 10, 15].map((m) => `<option value="${m}" ${m === daten.einstellungen.minuten ? 'selected' : ''}>${m} Minuten</option>`).join('')}</select></label></p>
      <p><label><input type="checkbox" id="zeitlimit" ${daten.einstellungen.zeitlimit ? 'checked' : ''}> Zeitlimit: Sitzung endet nach dieser Zeit, danach eine Stunde Pause</label></p>
      ${daten.einstellungen.zeitlimit ? '' : '<p class="hinweis">Das Zeitlimit ist aus. Das Spiel endet nicht von selbst und es gibt keine Pause. Das ist zum Ausprobieren gedacht.</p>'}
      <p class="reihe"><label>Lautstärke: <select id="laut">${[[1, 'laut'], [0.6, 'mittel'], [0.3, 'leise']].map(([w, n]) => `<option value="${w}" ${w === daten.einstellungen.lautstaerke ? 'selected' : ''}>${n}</option>`).join('')}</select></label></p>
      <p><label><input type="checkbox" id="text" ${daten.einstellungen.untertitel ? 'checked' : ''}> Sätze der Eule auch als Text zeigen</label></p>
      <p><label><input type="checkbox" id="welt" ${daten.einstellungen.welt ? 'checked' : ''}> Neue Welt ausprobieren</label></p>
      <p class="hinweis">Statt der Karte beginnt der Tag an der Kreuzung. Gebaut sind bisher die Kreuzung und die Picknickwiese.</p>
      <p><button id="pause-weg">Pause überspringen</button> <span class="hinweis">Nur im Prototyp, zum Ausprobieren.</span></p>
      ${Object.keys(ORTE).map((id) => inhalt.ort[id]).map((ort) => `<h2>${ort.name}</h2>
      <p>${ort.eltern.satz}</p><p class="hinweis">${ort.eltern.vorschlag}</p>`).join('')}
      <p><button id="fertig" class="haupt" ${daten.profile.length ? '' : 'disabled'}>Zum Spiel</button></p>`;
    for (const k of innen.querySelectorAll('[data-figur]')) k.onclick = () => { wahl = k.dataset.figur; male(); };
    for (const k of innen.querySelectorAll('[data-weg]')) {
      k.onclick = () => {
        if (!confirm('Dieses Kind und seinen Lernstand löschen?')) return;
        daten.profile.splice(Number(k.dataset.weg), 1);
        sichere();
        male();
      };
    }
    innen.querySelector('#anlegen').onclick = () => {
      const alter = Number(innen.querySelector('#alter').value);
      const stand = neuerStand({ figur: wahl, alter, angelegt: new Date().toISOString().slice(0, 10) });
      nachAlter(inhalt, stand, alter);
      daten.profile.push({ figur: wahl, zweite: daten.profile.some((p) => p.figur === wahl), stand });
      wahl = null;
      sichere();
      male();
    };
    for (const s of innen.querySelectorAll('[data-neue-figur]')) {
      s.onchange = () => {
        const p = daten.profile[Number(s.dataset.neueFigur)];
        p.figur = s.value;
        p.stand.profil.figur = s.value;
        // Die zweite Farbe bekommt, wer eine Figur wählt, die schon ein anderes Kind in der ersten Farbe hat.
        p.zweite = daten.profile.some((o) => o !== p && o.figur === p.figur && !o.zweite);
        sichere();
        male();
      };
    }
    for (const s of innen.querySelectorAll('[data-neues-alter]')) {
      s.onchange = () => { daten.profile[Number(s.dataset.neuesAlter)].stand.profil.alter = Number(s.value); sichere(); male(); };
    }
    innen.querySelector('#zeitlimit').onchange = (ev) => { daten.einstellungen.zeitlimit = ev.target.checked; sichere(); male(); };
    innen.querySelector('#laut').onchange = (ev) => { daten.einstellungen.lautstaerke = Number(ev.target.value); eule.laut = daten.einstellungen.lautstaerke; eule.wecke(); eule.ruf('So laut spricht die Eule.'); sichere(); };
    innen.querySelector('#minuten').onchange = (ev) => { daten.einstellungen.minuten = Number(ev.target.value); sichere(); };
    innen.querySelector('#text').onchange = (ev) => { daten.einstellungen.untertitel = ev.target.checked; eule.zeigeText = ev.target.checked; sichere(); };
    innen.querySelector('#welt').onchange = (ev) => { daten.einstellungen.welt = ev.target.checked; sichere(); };
    innen.querySelector('#pause-weg').onclick = () => {
      for (const p of daten.profile) {
        const letzte = p.stand.sitzungen.at(-1);
        if (letzte) letzte.ende = Date.now() - STUNDE;
        // Neue Welt (D14): Der Tag geht weiter und behält sein Datum; die Eule ist wieder wach.
        if (p.stand.tag) Object.assign(p.stand.tag, { beendet: false, muede: false, spielzeit: 0 });
      }
      sichere();
      innen.querySelector('#pause-weg').textContent = 'Pause übersprungen';
    };
    innen.querySelector('#fertig').onclick = zeigeStart;
  };
  male();
}

// Auch ein Klick im Elternbereich schaltet Sprache und Ton frei.
document.addEventListener('pointerdown', () => eule.wecke(), { once: true });

// Ohne Netz spielbar: Der Service Worker legt alle Dateien ab (siehe sw.js).
if ('serviceWorker' in navigator && !parameter.has('ohnevorrat')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

zeigeStart();

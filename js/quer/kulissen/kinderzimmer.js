// Die Einrichtung des Kinderzimmers (docs/zuhause-verlauf.md, H2). Diese Datei malt nur und fasst das DOM nicht an.
//
// Links steht ein Hochbett mit Leiter. Unter dem Bett hängt ein Vorhang, dahinter kann man sich verstecken; daneben
// steht beim Mädchen ein Schminktisch, beim Jungen eine Polizeistation. Oben auf dem Bett steht ein Prinzessinnenschloss
// oder eine Ritterburg. Über dem Bett klebt eine Weltkarte mit Tieren an der Wand, dazu Kompass, Ballons und ein
// Adler. Im Regal: oben Krone, Frisierkopf und Perlenkette oder Drehwürfel, Sammelkarten und ein Sportauto; in
// der Mitte die Bücher; unten für alle eine Hörbox, Kopfhörer, ein Telefon und die Dose mit den Bildkarten. Auf
// dem Regal sitzt ein Plüschkänguru mit Baby im Beutel. Links vorn ein Puppenhaus oder ein Flughafen, davor eine
// Platte mit Bausteinen. Rechts vorn ein Pool mit Palme oder ein Parkplatz mit Autos.
//
// Beide Fassungen liegen im Bild; css/quer.css blendet je nach data-zimmer am Rahmen eine aus. Alles sind eigene,
// einfache Formen ohne Marken. Orte in Feldern, Q Bildpunkte je Feld.
import { Q } from './kreuzung.js';

// Das Hochbett: Pfosten links und rechts, die Liegefläche oben, die Leiter links daneben, der Vorhang darunter.
export const HOCHBETT = { x0: 0.75, x1: 5.9, oben: 1.0, liege: 1.8, unter: 2.45, boden: 4.3, kissen: [1.45, 2.6], vorhang: [0.95, 2.75], leiter: [0.12, 0.6] };

const at = (x, y, inner, s = 1) => `<g transform="translate(${x * Q} ${y * Q})${s === 1 ? '' : ` scale(${s})`}">${inner}</g>`;
const linie = 'stroke-linejoin="round" stroke-linecap="round"';
const holz = '#b98a5a', holzRand = '#8a6248';

// ---------- Für beide

// Die Weltkarte als Wandsticker über dem Bett: zwei Landstücke mit Bäumen, ein Eisbär und ein Elch.
function weltkarte() {
  const baum = (x, y) => `<path d="M${x} ${y} l-6 12 h12Z" fill="#3f9a5a"/><path d="M${x} ${y + 12} v4" stroke="#7d4a22" stroke-width="2"/>`;
  const eisbaer = `<g transform="translate(118 30)"><ellipse cx="0" cy="0" rx="16" ry="9" fill="#fff" stroke="#9fb4c8" stroke-width="2"/><circle cx="15" cy="-5" r="6.5" fill="#fff" stroke="#9fb4c8" stroke-width="2"/><circle cx="14" cy="-11" r="2.2" fill="#fff" stroke="#9fb4c8" stroke-width="1.5"/>
    <circle cx="18" cy="-6" r="1.2" fill="#2b1a10"/><circle cx="21" cy="-4" r="1.3" fill="#2b1a10"/><path d="M-10 7 v6 M-3 8 v5 M5 8 v5 M11 7 v6" stroke="#9fb4c8" stroke-width="3.5" stroke-linecap="round"/></g>`;
  const elch = `<g transform="translate(206 26)"><ellipse cx="0" cy="2" rx="15" ry="8" fill="#9b6a3e" stroke="#6d4524" stroke-width="2"/><path d="M12 -2 L19 -12 L26 -9 L22 -2Z" fill="#9b6a3e" stroke="#6d4524" stroke-width="2" ${linie}/>
    <path d="M18 -12 q-6 -10 -12 -8 M18 -12 q-1 -10 -6 -14 M20 -12 q6 -10 12 -8 M20 -12 q2 -9 7 -12" fill="none" stroke="#6d4524" stroke-width="2.4" stroke-linecap="round"/><circle cx="22" cy="-8" r="1.3" fill="#2b1a10"/><path d="M-9 8 v9 M-3 9 v8 M5 9 v8 M10 8 v9" stroke="#6d4524" stroke-width="3" stroke-linecap="round"/></g>`;
  return at(0.95, 0.12, `<path d="M6 34 Q0 14 22 10 Q40 0 70 8 Q96 2 112 14 Q140 8 150 22 Q160 40 138 46 Q100 52 70 46 Q30 52 14 46 Q2 44 6 34Z" fill="#bfe1f5" stroke="#7fb4d8" stroke-width="2.5"/>
    <path d="M164 20 Q170 6 196 8 Q222 2 236 14 Q250 26 240 40 Q222 50 196 46 Q170 46 166 36Z" fill="#d6eefa" stroke="#7fb4d8" stroke-width="2.5"/>
    ${baum(40, 18)}${baum(54, 22)}${baum(70, 16)}${baum(180, 18)}${baum(232, 20)}<circle cx="88" cy="26" r="5" fill="#fff" opacity=".9"/><circle cx="98" cy="30" r="3" fill="#fff" opacity=".9"/>${eisbaer}${elch}`, 0.74);
}

function kompass() {
  return at(11.25, 0.8, `<circle r="26" fill="#f6fbff" stroke="#3f78b5" stroke-width="3"/><circle r="20" fill="none" stroke="#9cc3e6" stroke-width="2"/>
    <path d="M0 -24 L6 -6 L0 0 L-6 -6Z" fill="#e2574c"/><path d="M0 24 L6 6 L0 0 L-6 6Z" fill="#3f78b5"/><path d="M24 0 L6 6 L0 0 L6 -6Z M-24 0 L-6 6 L0 0 L-6 -6Z" fill="#f2c230" stroke="#a9843c" stroke-width="1"/><circle r="3" fill="#2b3a55"/>`);
}

const ballon = (x, y, a, b) => at(x, y, `<path d="M0 -18 Q16 -18 16 -2 Q16 10 4 18 H-4 Q-16 10 -16 -2 Q-16 -18 0 -18Z" fill="${a}" stroke="#5f6770" stroke-width="2"/><path d="M0 -18 Q-6 0 -4 18 M0 -18 Q6 0 4 18" fill="none" stroke="${b}" stroke-width="4"/>
  <path d="M-4 18 L-4 24 M4 18 L4 24" stroke="#5f6770" stroke-width="1.5"/><rect x="-5" y="24" width="10" height="7" rx="2" fill="#b98a5a" stroke="#8a6248" stroke-width="1.5"/>`);

const adler = (x, y) => at(x, y, `<path d="M-26 -2 Q-14 -14 -2 -4 Q10 -14 26 -2 Q12 -6 4 4 L0 10 L-4 4 Q-12 -6 -26 -2Z" fill="#6d4524" stroke="#4a2c14" stroke-width="1.5" ${linie}/><circle cx="0" cy="-7" r="4.5" fill="#fff" stroke="#b9b0a4" stroke-width="1"/><path d="M3 -7 l4 2 l-4 1Z" fill="#f2c230"/>`);

// Unten im Regal: Hörbox mit Ohren, Kopfhörer, ein Telefon mit Wählscheibe und die runde Dose mit den Bildkarten.
function regalUnten() {
  const boden = 3.82;
  const hoerbox = at(7.35, boden, `<rect x="-17" y="-34" width="34" height="34" rx="6" fill="#4fb3a9" stroke="#2f7f78" stroke-width="2.5"/><path d="M-11 -34 v-6 h6 v6 M5 -34 v-6 h6 v6" fill="#4fb3a9" stroke="#2f7f78" stroke-width="2.5"/><rect x="-8" y="-37" width="16" height="4" rx="2" fill="#2f7f78"/><circle cx="0" cy="-15" r="5" fill="#2f7f78" opacity=".5"/>`);
  const kopfhoerer = at(8.15, boden, `<path d="M-13 -8 V-18 Q-13 -34 0 -34 Q13 -34 13 -18 V-8" fill="none" stroke="#8e9ba8" stroke-width="4"/><rect x="-18" y="-16" width="9" height="16" rx="4" fill="#5f8fc0" stroke="#3f6a98" stroke-width="2"/><rect x="9" y="-16" width="9" height="16" rx="4" fill="#5f8fc0" stroke="#3f6a98" stroke-width="2"/>`);
  const telefon = at(9.0, boden, `<path d="M-20 0 L-14 -20 H14 L20 0Z" fill="#e2574c" stroke="#a8352c" stroke-width="2.5" ${linie}/><path d="M-18 -24 Q0 -34 18 -24 L14 -20 H-14Z" fill="#f2c230" stroke="#a9843c" stroke-width="2" ${linie}/>
    <circle cx="0" cy="-10" r="8" fill="#fff" stroke="#a8352c" stroke-width="2"/><circle cx="0" cy="-10" r="2" fill="#a8352c"/><circle cx="0" cy="-15" r="1.4" fill="#a8352c"/><circle cx="5" cy="-11" r="1.4" fill="#a8352c"/><circle cx="-5" cy="-11" r="1.4" fill="#a8352c"/>`);
  const dose = at(9.85, boden, `<path d="M-20 -22 V-4 Q-20 2 0 2 Q20 2 20 -4 V-22Z" fill="#8cc152" stroke="#5f8f2e" stroke-width="2.5"/><ellipse cx="0" cy="-22" rx="20" ry="6" fill="#b6dd84" stroke="#5f8f2e" stroke-width="2.5"/>
    <circle cx="-9" cy="-11" r="3.5" fill="#e2574c"/><path d="M0 -15 l3 6 h-6Z" fill="#f2c230"/><rect x="7" y="-14" width="6" height="6" rx="1" fill="#5f8fc0"/>`);
  return hoerbox + kopfhoerer + telefon + dose;
}

// Auf dem Regal: das Plüschkänguru mit Horn und Baby im Beutel, daneben zwei kleine Tierfiguren.
function aufRegal() {
  const kaenguru = at(9.75, 0.8, `<path d="M-10 -40 Q-16 -58 -8 -60 Q-2 -52 -4 -40Z M10 -40 Q16 -58 8 -60 Q2 -52 4 -40Z" fill="#f2a24a" stroke="#c47a1e" stroke-width="2"/><path d="M-7 -44 Q-10 -54 -7 -56 M7 -44 Q10 -54 7 -56" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="0" cy="-18" rx="21" ry="20" fill="#f2a24a" stroke="#c47a1e" stroke-width="2.5"/><path d="M-3 -38 L0 -52 L3 -38Z" fill="#f2c230" stroke="#a9843c" stroke-width="1.2"/>
    <circle cx="-8" cy="-26" r="4.5" fill="#2b1a10"/><circle cx="8" cy="-26" r="4.5" fill="#2b1a10"/><circle cx="-7" cy="-27.5" r="1.4" fill="#fff"/><circle cx="9" cy="-27.5" r="1.4" fill="#fff"/>
    <circle cx="0" cy="-12" r="7" fill="#f7c38a" stroke="#c47a1e" stroke-width="1.5"/><circle cx="-2.5" cy="-13" r="1.2" fill="#2b1a10"/><circle cx="2.5" cy="-13" r="1.2" fill="#2b1a10"/>
    <path d="M-14 -8 Q0 4 14 -8 Q12 2 0 4 Q-12 2 -14 -8Z" fill="#e8c34a" stroke="#a9843c" stroke-width="1.8"/>`, 0.72);
  const elefant = at(7.25, 0.8, `<ellipse cx="0" cy="-9" rx="11" ry="8" fill="#a9b4bf" stroke="#6f7c88" stroke-width="2"/><circle cx="10" cy="-13" r="6" fill="#a9b4bf" stroke="#6f7c88" stroke-width="2"/><path d="M15 -11 q4 6 1 10" fill="none" stroke="#6f7c88" stroke-width="3" stroke-linecap="round"/><path d="M-7 -2 v4 M6 -2 v4" stroke="#6f7c88" stroke-width="3.5"/>`);
  const loewe = at(7.85, 0.8, `<ellipse cx="0" cy="-8" rx="10" ry="7" fill="#e8b04a" stroke="#a9843c" stroke-width="2"/><circle cx="9" cy="-14" r="7.5" fill="#b8732c"/><circle cx="9" cy="-14" r="4.5" fill="#e8b04a"/><path d="M-6 -1 v3 M5 -1 v3" stroke="#a9843c" stroke-width="3"/>`);
  return kaenguru + elefant + loewe;
}

// ---------- Mädchen

function regalMaedchen() {
  const boden = 1.52;
  const krone = at(7.4, boden, `<path d="M-16 0 V-16 L-9 -8 L0 -20 L9 -8 L16 -16 V0Z" fill="#f2c230" stroke="#a9843c" stroke-width="2" ${linie}/><circle cx="0" cy="-8" r="3" fill="#e05a8a"/><circle cx="-9" cy="-5" r="2" fill="#5fb0e0"/><circle cx="9" cy="-5" r="2" fill="#5fb0e0"/>`);
  const kopf = at(8.5, boden, `<path d="M-14 0 Q-14 -10 0 -10 Q14 -10 14 0Z" fill="#f4a6c0" stroke="#c97489" stroke-width="2"/><path d="M-13 -22 Q-16 -40 0 -40 Q16 -40 13 -22 L14 -4 Q10 -14 9 -24 H-9 Q-10 -14 -14 -4Z" fill="#f6dc7a" stroke="#c9a23a" stroke-width="1.8"/>
    <circle cx="0" cy="-24" r="10" fill="#f3d2b3" stroke="#c9a27c" stroke-width="1.5"/><circle cx="-3.5" cy="-25" r="1.4" fill="#2b5aa8"/><circle cx="3.5" cy="-25" r="1.4" fill="#2b5aa8"/><path d="M-3 -19 Q0 -17 3 -19" fill="none" stroke="#d9667a" stroke-width="1.5" stroke-linecap="round"/><path d="M-10 -33 Q0 -40 10 -33" fill="none" stroke="#e8c45a" stroke-width="3"/>`);
  let perlen = '';
  ['#e05a8a', '#f2c230', '#5fb0e0', '#8cc152', '#b48be0', '#e05a8a', '#f2c230'].forEach((f, i) => { perlen += `<circle cx="${-18 + i * 6}" cy="${-4 - Math.sin((i / 6) * Math.PI) * 12}" r="3.6" fill="${f}" stroke="#fff" stroke-width="1"/>`; });
  return krone + kopf + at(9.6, boden, perlen);
}

// Der rosa Schminktisch unter dem Hochbett: ein runder Spiegel mit Krone, eine Schublade, Haarspangen obendrauf.
function schminktisch() {
  return at(4.65, 4.28, `<path d="M-40 -52 V-4 M40 -52 V-4" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M-40 -52 V-4 M40 -52 V-4" stroke="#e7c2cf" stroke-width="2" stroke-linecap="round" opacity=".6"/>
    <path d="M-46 -60 H46 Q50 -60 50 -55 V-46 Q50 -42 46 -42 H-46 Q-50 -42 -50 -46 V-55 Q-50 -60 -46 -60Z" fill="#e0457f" stroke="#a82a5a" stroke-width="2.5"/><rect x="-14" y="-56" width="28" height="11" rx="3" fill="#f7a8c4" stroke="#a82a5a" stroke-width="1.5"/><circle cx="0" cy="-50" r="2.2" fill="#a82a5a"/>
    <ellipse cx="0" cy="-80" rx="17" ry="19" fill="#d7eef8" stroke="#e0457f" stroke-width="5"/><path d="M-7 -88 L3 -74" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>
    <path d="M-10 -96 V-104 L-5 -99 L0 -106 L5 -99 L10 -104 V-96Z" fill="#f2c230" stroke="#a9843c" stroke-width="1.5" ${linie}/>
    <path d="M-36 -62 l8 -3 M-26 -63 l7 2" stroke="#8cc152" stroke-width="3" stroke-linecap="round"/><path d="M24 -63 l9 -2" stroke="#5fb0e0" stroke-width="3" stroke-linecap="round"/><circle cx="34" cy="-64" r="3" fill="#f2c230"/>`);
}

// Oben auf dem Hochbett, hinter dem Geländer: ein Prinzessinnenschloss. Zwei weiße Türme mit Balkon, darauf ein
// rosa Dach, das unten weit ausschwingt, mit goldenem Rand, darüber eine schmale Spitze mit Fahne. Unten eine rosa
// Mauer mit weißem Geländer, ein Tor mit Herz und eine geschwungene Treppe.
function schloss() {
  const turm = (x, h, herz) => {
    const o = -h;
    const fenster = herz
      ? `<path d="M${x} ${o + 46} c-7 -5 -7 -12 -2 -12 c1 0 2 1 2 2 c0 -1 1 -2 2 -2 c5 0 5 7 -2 12Z" fill="#e0457f"/>`
      : `<path d="M${x - 5} ${o + 46} v-8 a5 5 0 0 1 10 0 v8Z" fill="#b48be0" stroke="#8a64b8" stroke-width="1.2"/>`;
    return `<rect x="${x - 14}" y="${o}" width="28" height="${h - 30}" fill="#fff8ee" stroke="#e2c9ad" stroke-width="2"/>${fenster}
    <rect x="${x - 19}" y="${o + 14}" width="38" height="5" rx="2" fill="#f4a6c4" stroke="#d27a9e" stroke-width="1.5"/><path d="M${x - 15} ${o + 19} v6 M${x - 8} ${o + 19} v6 M${x} ${o + 19} v6 M${x + 8} ${o + 19} v6 M${x + 15} ${o + 19} v6 M${x - 17} ${o + 25} H${x + 17}" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
    <path d="M${x - 25} ${o + 2} Q${x - 14} ${o - 6} ${x - 9} ${o - 20} H${x + 9} Q${x + 14} ${o - 6} ${x + 25} ${o + 2} Q${x} ${o - 3} ${x - 25} ${o + 2}Z" fill="#ee7fae" stroke="#c45a88" stroke-width="2" ${linie}/>
    <path d="M${x - 25} ${o + 2} Q${x} ${o - 3} ${x + 25} ${o + 2}" fill="none" stroke="#f2c230" stroke-width="3" stroke-linecap="round"/>
    <path d="M${x - 9} ${o - 20} L${x} ${o - 36} L${x + 9} ${o - 20}Z" fill="#f6a8c8" stroke="#c45a88" stroke-width="2" ${linie}/><path d="M${x - 10} ${o - 20} H${x + 10}" stroke="#f2c230" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M${x} ${o - 36} v-8" stroke="#a9843c" stroke-width="2"/><circle cx="${x}" cy="${o - 36}" r="2.4" fill="#f2c230"/><path d="M${x} ${o - 44} l11 3 l-11 3Z" fill="#f08cb4"/>`;
  };
  const mauer = `<rect x="-54" y="-30" width="108" height="30" fill="#f8cfe0" stroke="#d98aaa" stroke-width="2"/>
    <path d="M-54 -30 H54" stroke="#fff" stroke-width="4"/><path d="M-50 -30 v-7 M-42 -30 v-7 M-34 -30 v-7 M34 -30 v-7 M42 -30 v-7 M50 -30 v-7 M-52 -37 H-30 M30 -37 H52" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M-10 0 V-14 a10 10 0 0 1 20 0 V0Z" fill="#c76a98" stroke="#a24a78" stroke-width="2"/><path d="M0 -15 c-5 -3.5 -5 -8 -1.5 -8 c.8 0 1.5 .7 1.5 1.4 c0 -.7 .7 -1.4 1.5 -1.4 c3.5 0 3.5 4.5 -1.5 8Z" fill="#f6d2e2"/>
    <path d="M22 0 Q26 -12 40 -14 Q50 -15 54 -22" fill="none" stroke="#f4a6c4" stroke-width="7" stroke-linecap="round"/><path d="M26 -4 h4 M30 -9 h4 M36 -12 h4 M44 -14 h4" stroke="#fff" stroke-width="1.5"/>`;
  return at(4.6, 1.82, `${turm(-32, 74, false)}${turm(32, 68, true)}${mauer}`, 0.9);
}

// Das Puppenhaus, aufgeklappt: oben Schlafzimmer und Bad, unten die Küche.
function puppenhaus() {
  return at(1.35, 6.05, `<path d="M-64 -64 L0 -104 L64 -64Z" fill="#e2574c" stroke="#a8352c" stroke-width="3" ${linie}/><rect x="-58" y="-64" width="116" height="64" fill="#fff3dc" stroke="#c9a474" stroke-width="3"/>
    <path d="M-58 -32 H58 M0 -64 V-32" stroke="#c9a474" stroke-width="3"/>
    <rect x="-50" y="-48" width="30" height="12" rx="3" fill="#5f8fc0"/><rect x="-50" y="-52" width="10" height="6" rx="2" fill="#fff"/>
    <ellipse cx="30" cy="-40" rx="16" ry="6" fill="#bfe6f5" stroke="#8e9ba8" stroke-width="2"/><rect x="12" y="-58" width="8" height="10" rx="2" fill="#fff" stroke="#8e9ba8" stroke-width="1.5"/>
    <rect x="-50" y="-22" width="34" height="22" fill="#a6d07a" stroke="#6f9a46" stroke-width="2"/><rect x="-6" y="-14" width="30" height="5" rx="2" fill="#c9a474"/><path d="M0 -9 v9 M18 -9 v9" stroke="#8a6248" stroke-width="2.5"/><rect x="32" y="-28" width="18" height="28" fill="#cfd8de" stroke="#8e9ba8" stroke-width="2"/>`);
}

// Rechts vorn: ein kleiner Pool mit Figuren und einer Palme.
function pool() {
  return at(18.0, 7.32, `<ellipse cx="0" cy="0" rx="62" ry="15" fill="#5fc3e4" stroke="#2f8fb8" stroke-width="4"/><path d="M-40 -2 q10 -5 20 0 q10 5 20 0 M8 3 q10 -5 20 0" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>
    <circle cx="-26" cy="-4" r="6" fill="#f3d2b3" stroke="#c9a27c" stroke-width="1.5"/><path d="M-32 -6 Q-26 -14 -20 -6" fill="#6d4524"/><circle cx="14" cy="-3" r="6" fill="#c98d62" stroke="#8a5a2c" stroke-width="1.5"/><path d="M8 -5 Q14 -13 20 -5" fill="#2b1a10"/>
    <ellipse cx="-2" cy="2" rx="8" ry="4" fill="#f2c230" stroke="#c47a1e" stroke-width="1.5"/>
    <g transform="translate(76 8)"><path d="M0 0 Q-4 -30 2 -56" fill="none" stroke="#9b6a3e" stroke-width="6" stroke-linecap="round"/><path d="M2 -56 Q-22 -62 -34 -44 Q-16 -54 2 -54 Q-12 -40 -16 -26 Q-2 -42 4 -54 Q22 -48 26 -30 Q16 -46 4 -56 Q24 -66 34 -54 Q18 -60 2 -56Z" fill="#4caf50" stroke="#2e7d32" stroke-width="2" ${linie}/></g>`);
}

// ---------- Junge

function regalJunge() {
  const boden = 1.52;
  const farben = ['#e2574c', '#f2c230', '#5f8fc0', '#8cc152', '#fff', '#f2a03a', '#5f8fc0', '#e2574c', '#8cc152'];
  let wuerfel = '';
  farben.forEach((f, i) => { wuerfel += `<rect x="${-15 + (i % 3) * 10}" y="${-31 + Math.floor(i / 3) * 10}" width="9" height="9" rx="1.5" fill="${f}"/>`; });
  wuerfel = at(7.4, boden, `<rect x="-17" y="-33" width="34" height="33" rx="4" fill="#2b2f36"/>${wuerfel}`);
  let karten = '';
  for (let i = 0; i < 4; i += 1) karten += `<rect x="${-14 + i * 2}" y="${-38 + i * 2}" width="26" height="36" rx="3" fill="${['#9fd3f0', '#f6d77a', '#f4a6b8', '#fff'][i]}" stroke="#5f6770" stroke-width="1.5" transform="rotate(${-8 + i * 5} 0 -18)"/>`;
  karten = at(8.5, boden, `${karten}<circle cx="0" cy="-22" r="7" fill="#e2574c" stroke="#5f6770" stroke-width="1.5"/><path d="M-7 -22 h14" stroke="#5f6770" stroke-width="1.5"/><circle cx="0" cy="-22" r="2.4" fill="#fff" stroke="#5f6770" stroke-width="1.2"/>`);
  const sportauto = at(9.6, boden, `<path d="M-26 -4 V-10 Q-26 -14 -20 -15 L-8 -22 H6 L16 -15 Q26 -14 26 -9 V-4Z" fill="#e2574c" stroke="#a8352c" stroke-width="2" ${linie}/><path d="M-6 -20 H4 L12 -15 H-12Z" fill="#bfe6f5"/><path d="M-26 -12 h-4" stroke="#a8352c" stroke-width="3"/>
    <circle cx="-14" cy="-4" r="5.5" fill="#3a4148"/><circle cx="14" cy="-4" r="5.5" fill="#3a4148"/><circle cx="-14" cy="-4" r="2" fill="#cfd8de"/><circle cx="14" cy="-4" r="2" fill="#cfd8de"/>`);
  return wuerfel + karten + sportauto;
}

// Die Polizeistation unter dem Hochbett: ein Haus mit Schild und Blaulicht-Turm, davor ein Polizeiauto.
function polizei() {
  return at(4.6, 4.25, `<rect x="-48" y="-62" width="64" height="62" fill="#fff" stroke="#5f6770" stroke-width="2.5"/><rect x="-50" y="-70" width="68" height="10" rx="3" fill="#3f78b5" stroke="#2b5a8c" stroke-width="2"/>
    <rect x="-40" y="-56" width="48" height="12" rx="2" fill="#3f78b5"/><text x="-16" y="-46.5" font-size="9" font-weight="700" fill="#fff" text-anchor="middle" font-family="sans-serif">POLIZEI</text>
    <rect x="-38" y="-38" width="14" height="14" fill="#bfe6f5" stroke="#5f6770" stroke-width="1.5"/><rect x="-14" y="-30" width="18" height="30" fill="#8e9ba8" stroke="#5f6770" stroke-width="1.5"/>
    <rect x="22" y="-84" width="20" height="84" fill="#fff" stroke="#5f6770" stroke-width="2.5"/><rect x="18" y="-90" width="28" height="8" rx="2" fill="#3f78b5"/><rect x="26" y="-100" width="12" height="10" rx="3" fill="#5fb0f0" stroke="#2b5a8c" stroke-width="1.5"/>
    <g transform="translate(-6 2)"><path d="M-18 -2 V-9 Q-18 -12 -13 -12 L-8 -18 H6 L11 -12 Q16 -12 16 -8 V-2Z" fill="#fff" stroke="#5f6770" stroke-width="2" ${linie}/><path d="M-18 -7 H16" stroke="#3f78b5" stroke-width="3"/><rect x="-3" y="-22" width="6" height="4" rx="1" fill="#3f78b5"/><circle cx="-10" cy="-1" r="4" fill="#3a4148"/><circle cx="9" cy="-1" r="4" fill="#3a4148"/></g>`);
}

// Oben auf dem Hochbett, hinter dem Geländer: eine Ritterburg aus grauem Stein. Zwei eckige Türme mit Zinnen und
// Fahnen, dazwischen die Mauer mit Tor, Fallgitter und heruntergelassener Zugbrücke, daneben ein Wappenschild.
function ritterburg() {
  const stein = '#bdb7ac', fuge = '#8d867a';
  const zinnen = (x0, x1, y) => {
    let d = `M${x0} ${y}`;
    for (let x = x0; x + 8 <= x1 + 0.5; x += 8) d += ` v-6 h4 v6 h4`;
    return `<path d="${d} H${x1} V${y}Z" fill="${stein}" stroke="${fuge}" stroke-width="2" ${linie}/>`;
  };
  const steine = (x0, x1, y0, y1) => {
    let d = '';
    for (let y = y0 + 9, i = 0; y < y1; y += 9, i += 1) {
      d += `M${x0 + 2} ${y} H${x1 - 2} `;
      for (let x = x0 + (i % 2 ? 6 : 12); x < x1 - 3; x += 12) d += `M${x} ${y} v-9 `;
    }
    return `<path d="${d}" stroke="${fuge}" stroke-width="1" opacity=".55"/>`;
  };
  const turm = (x, h, farbe) => `<rect x="${x - 15}" y="${-h}" width="30" height="${h}" fill="${stein}" stroke="${fuge}" stroke-width="2"/>${steine(x - 15, x + 15, -h, 0)}${zinnen(x - 17, x + 17, -h)}
    <rect x="${x - 17}" y="${-h}" width="34" height="5" fill="${stein}" stroke="${fuge}" stroke-width="2"/><path d="M${x - 3} ${-h + 28} v-10 a3 3 0 0 1 6 0 v10Z" fill="#3a3f47"/>
    <path d="M${x} ${-h - 6} v-22" stroke="#6d4524" stroke-width="2.2"/><path d="M${x} ${-h - 28} h15 l-4 5 l4 5 h-15Z" fill="${farbe}" stroke="#4a2c14" stroke-width="1"/>`;
  const mauer = `<rect x="-36" y="-44" width="72" height="44" fill="${stein}" stroke="${fuge}" stroke-width="2"/>${steine(-36, 36, -44, 0)}${zinnen(-36, 36, -44)}
    <path d="M-13 0 V-18 a13 13 0 0 1 26 0 V0Z" fill="#3a3f47"/><path d="M-13 -6 V-18 a13 13 0 0 1 26 0 V-6" fill="none" stroke="#7d5a3a" stroke-width="2"/><path d="M-8 -28 V-8 M-3 -31 V-8 M3 -31 V-8 M8 -28 V-8 M-12 -22 H12 M-13 -14 H13" stroke="#8e9ba8" stroke-width="1.6"/>
    <path d="M-15 0 L-19 8 H19 L15 0Z" fill="#9b6a3e" stroke="#6d4524" stroke-width="2" ${linie}/><path d="M-12 -20 L-17 2 M12 -20 L17 2" stroke="#5f6770" stroke-width="1.2" stroke-dasharray="2 1.5"/>
    <path d="M18 -38 h14 v9 q0 9 -7 12 q-7 -3 -7 -12Z" fill="#3f78b5" stroke="#2b5a8c" stroke-width="1.5"/><path d="M25 -38 v21 M18 -30 h14" stroke="#f2c230" stroke-width="2.2"/>`;
  return at(4.6, 1.82, `${turm(-36, 78, '#e2574c')}${turm(36, 70, '#3f78b5')}${mauer}`, 0.9);
}

// Links vorn: ein Flughafen auf einer grauen Platte, mit Landebahn, Tower und einem großen Flugzeug.
function flughafen() {
  return at(1.35, 6.05, `<path d="M-66 0 L-56 -26 H66 L70 0Z" fill="#a9b1b9" stroke="#6f7c88" stroke-width="2.5" ${linie}/><path d="M-50 -12 H62" stroke="#fff" stroke-width="3" stroke-dasharray="10 8"/>
    <rect x="40" y="-86" width="16" height="62" fill="#e8edf2" stroke="#6f7c88" stroke-width="2"/><path d="M34 -98 H62 L58 -84 H38Z" fill="#9fd3f0" stroke="#3f6a98" stroke-width="2" ${linie}/><path d="M36 -98 H60" stroke="#3f6a98" stroke-width="4"/>
    <g transform="translate(-10 -46)"><path d="M-52 4 Q-56 -6 -42 -8 H34 Q52 -8 56 2 Q52 10 34 10 H-44 Q-52 10 -52 4Z" fill="#fff" stroke="#6f7c88" stroke-width="2.5"/><path d="M-50 -6 L-58 -26 H-46 L-34 -8Z" fill="#2f5a8c" stroke="#203f66" stroke-width="2" ${linie}/>
      <path d="M-8 6 L-24 30 H-12 L14 6Z" fill="#e8edf2" stroke="#6f7c88" stroke-width="2" ${linie}/><path d="M42 -4 Q50 -4 52 0 H42Z" fill="#bfe6f5"/><path d="M-30 0 H30" stroke="#8cc152" stroke-width="3" stroke-dasharray="5 5"/><ellipse cx="-4" cy="20" rx="7" ry="4" fill="#8cc152" stroke="#5f8f2e" stroke-width="1.5"/></g>`);
}

// Rechts vorn: ein Parkplatz mit Sportauto, Abschleppwagen und Bus.
function parkplatz() {
  const rad = (x) => `<circle cx="${x}" cy="0" r="5" fill="#3a4148"/><circle cx="${x}" cy="0" r="1.8" fill="#cfd8de"/>`;
  const sport = `<g transform="translate(-50 2)"><path d="M-20 0 V-6 Q-20 -9 -15 -10 L-6 -16 H4 L12 -10 Q20 -9 20 -5 V0Z" fill="#e2574c" stroke="#a8352c" stroke-width="2" ${linie}/><path d="M-4 -14 H3 L9 -10 H-9Z" fill="#bfe6f5"/>${rad(-11)}${rad(11)}</g>`;
  const abschlepp = `<g transform="translate(6 2)"><rect x="-22" y="-14" width="22" height="14" rx="3" fill="#f2c230" stroke="#a9843c" stroke-width="2"/><rect x="-6" y="-24" width="16" height="24" rx="3" fill="#f2c230" stroke="#a9843c" stroke-width="2"/><rect x="-2" y="-20" width="9" height="7" rx="1.5" fill="#bfe6f5"/>
    <path d="M-16 -14 L-28 -30 M-28 -30 v8" fill="none" stroke="#5f6770" stroke-width="3" stroke-linecap="round"/><rect x="0" y="-28" width="6" height="4" rx="1" fill="#f2a03a"/>${rad(-14)}${rad(4)}</g>`;
  const bus = `<g transform="translate(58 2)"><rect x="-26" y="-24" width="52" height="22" rx="5" fill="#5f8fc0" stroke="#3f6a98" stroke-width="2"/><path d="M-20 -19 h8 v7 h-8Z M-8 -19 h8 v7 h-8Z M4 -19 h8 v7 h-8Z M16 -19 h6 v7 h-6Z" fill="#bfe6f5"/>${rad(-15)}${rad(15)}</g>`;
  return at(18.45, 7.42, `<rect x="-84" y="-14" width="168" height="22" rx="5" fill="#a9b1b9" stroke="#6f7c88" stroke-width="2.5"/><path d="M-28 -14 v22 M28 -14 v22" stroke="#fff" stroke-width="3"/>${sport}${abschlepp}${bus}`);
}

// ---------- Was hinter den Figuren liegt und was davor

// Hinten: Wandsticker, Regalinhalt, unter dem Bett, oben auf dem Bett, links das Puppenhaus oder der Flughafen.
export function hinten() {
  const gemein = `${weltkarte()}${kompass()}${ballon(6.38, 0.75, '#f2a03a', '#e2574c')}${ballon(12.2, 1.55, '#9fd3f0', '#f2c230')}${adler(6.38, 1.9)}${aufRegal()}${regalUnten()}`;
  return `${gemein}<g class="deko-maedchen">${regalMaedchen()}${schloss()}${schminktisch()}${puppenhaus()}</g>
  <g class="deko-junge">${regalJunge()}${ritterburg()}${polizei()}${flughafen()}</g>`;
}

// Die Bausteine: eine grüne Platte mit zwei Türmen aus bunten Steinen.
function bausteine() {
  const stein = (x, y, f, r) => `<rect x="${x}" y="${y}" width="30" height="14" rx="2" fill="${f}" stroke="${r}" stroke-width="2"/><rect x="${x + 4}" y="${y - 4}" width="8" height="4" rx="1" fill="${f}" stroke="${r}" stroke-width="1.5"/><rect x="${x + 18}" y="${y - 4}" width="8" height="4" rx="1" fill="${f}" stroke="${r}" stroke-width="1.5"/>`;
  const turm1 = [['#e2574c', '#a8352c'], ['#f2c230', '#a9843c'], ['#5f8fc0', '#3f6a98'], ['#8cc152', '#5f8f2e']].map(([f, r], i) => stein(-52, -26 - i * 14, f, r)).join('');
  const turm2 = [['#5f8fc0', '#3f6a98'], ['#e2574c', '#a8352c']].map(([f, r], i) => stein(8, -26 - i * 14, f, r)).join('');
  return at(1.4, 7.45, `<path d="M-66 -12 H66 L72 0 H-72Z" fill="#6fbf6a" stroke="#3f8a3c" stroke-width="2.5" ${linie}/>${turm1}${turm2}${stein(30, -6, '#f2a03a', '#c47a1e')}`);
}

// Vorn: das Hochbett mit Leiter, Kissen, Geländer und Vorhang; die Bausteine; rechts der Pool oder der Parkplatz.
export function vorn() {
  const H = HOCHBETT, y = (v) => v * Q, x = (v) => v * Q;
  let latten = '', falten = '', sprossen = '';
  for (let v = H.x0 + 0.45; v < H.x1 - 0.2; v += 0.55) latten += `<rect x="${x(v) - 5}" y="${y(H.oben) + 6}" width="10" height="${y(H.liege - H.oben) - 6}" rx="3" fill="${holz}" stroke="${holzRand}" stroke-width="2"/>`;
  for (let v = H.vorhang[0] + 0.3; v < H.vorhang[1]; v += 0.35) falten += `M${x(v)} ${y(H.unter)} V${y(H.boden) - 6} `;
  for (let v = H.oben + 0.45; v < H.boden; v += 0.55) sprossen += `M${x(H.leiter[0])} ${y(v)} H${x(H.leiter[1])} `;
  const bett = `<rect x="${x(H.vorhang[0])}" y="${y(H.unter)}" width="${x(H.vorhang[1] - H.vorhang[0])}" height="${y(H.boden - H.unter) - 4}" rx="6" class="zimmer-vorhang" fill="#f2b6a0" stroke="#d98a70" stroke-width="3"/><path class="zimmer-falten" d="${falten}" stroke="#d98a70" stroke-width="2" opacity=".7"/>
  <rect x="${x(H.kissen[0])}" y="${y(H.liege) - 26}" width="${0.65 * Q}" height="28" rx="11" fill="#fff" stroke="#c9c2b4" stroke-width="3"/><rect x="${x(H.kissen[1])}" y="${y(H.liege) - 26}" width="${0.65 * Q}" height="28" rx="11" fill="#fff" stroke="#c9c2b4" stroke-width="3"/>
  ${latten}<rect x="${x(H.x0)}" y="${y(H.oben)}" width="${x(H.x1 - H.x0)}" height="12" rx="6" fill="${holz}" stroke="${holzRand}" stroke-width="3"/>
  <rect x="${x(H.x0) + 10}" y="${y(H.liege)}" width="${x(H.x1 - H.x0) - 20}" height="${y(0.4)}" rx="8" fill="#8fb8e0" stroke="#5f8fc0" stroke-width="3"/>
  <rect x="${x(H.x0)}" y="${y(H.liege + 0.38)}" width="${x(H.x1 - H.x0)}" height="${y(H.unter - H.liege - 0.38)}" rx="5" fill="#f4efe6" stroke="#c9b48a" stroke-width="3"/>
  <rect x="${x(H.x0) - 8}" y="${y(H.oben) - 6}" width="16" height="${y(H.boden - H.oben) + 6}" rx="6" fill="${holz}" stroke="${holzRand}" stroke-width="3"/><rect x="${x(H.x1) - 8}" y="${y(H.oben) - 6}" width="16" height="${y(H.boden - H.oben) + 6}" rx="6" fill="${holz}" stroke="${holzRand}" stroke-width="3"/>
  <path d="M${x(H.leiter[0])} ${y(H.oben) - 10} V${y(H.boden)} M${x(H.leiter[1])} ${y(H.oben) - 10} V${y(H.boden)}" stroke="${holzRand}" stroke-width="8" stroke-linecap="round"/><path d="M${x(H.leiter[0])} ${y(H.oben) - 10} V${y(H.boden)} M${x(H.leiter[1])} ${y(H.oben) - 10} V${y(H.boden)}" stroke="${holz}" stroke-width="4" stroke-linecap="round"/><path d="${sprossen}" stroke="${holzRand}" stroke-width="5" stroke-linecap="round"/>`;
  return `${bett}${bausteine()}<g class="deko-maedchen">${pool()}</g><g class="deko-junge">${parkplatz()}</g>`;
}

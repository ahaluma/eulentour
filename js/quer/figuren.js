// Die zwanzig Figuren des Neubaus mit der Eule (docs/spielwelt.md), gezeichnet wie in der Eulenwiese quer (docs/architektur.md).
// Jede hat die Teile atmen, kopf, lid und mund, die Eule dazu fl für die Flügel. Der Nullpunkt ist der Boden
// unter der Figur. Diese Datei fasst das DOM nicht an: Sie liefert nur SVG als Text.
import { STIMMEN } from '../stimmen.js';
import { TIERE, SMILEYS, mitSpieler } from '../besetzung.js';

export const FIG = {
  eule: () => `<g class="atmen"><ellipse cx="0" cy="-118" rx="92" ry="116" fill="#8a5a3c"/>
    <g class="fl l"><path d="M-84 -170 Q-128 -110 -92 -40 Q-70 -90 -60 -150Z" fill="#6e4429"/></g>
    <g class="fl r"><path d="M84 -170 Q128 -110 92 -40 Q70 -90 60 -150Z" fill="#6e4429"/></g>
    <ellipse cx="0" cy="-92" rx="58" ry="74" fill="#f3dfc1"/>
    <g fill="none" stroke="#c9a27a" stroke-width="4" stroke-linecap="round"><path d="M-24 -110 q8 8 16 0"/><path d="M8 -110 q8 8 16 0"/><path d="M-16 -82 q8 8 16 0"/><path d="M-30 -56 q8 8 16 0"/><path d="M14 -56 q8 8 16 0"/></g>
    <g class="kopf"><path d="M-70 -206 L-58 -250 L-34 -214Z M70 -206 L58 -250 L34 -214Z" fill="#6e4429"/>
    <circle cx="-38" cy="-168" r="36" fill="#fff"/><circle cx="38" cy="-168" r="36" fill="#fff"/>
    <circle cx="-34" cy="-166" r="22" fill="#f2a33a"/><circle cx="34" cy="-166" r="22" fill="#f2a33a"/>
    <circle cx="-32" cy="-166" r="13" fill="#2b1a10"/><circle cx="32" cy="-166" r="13" fill="#2b1a10"/>
    <circle cx="-27" cy="-172" r="5" fill="#fff"/><circle cx="37" cy="-172" r="5" fill="#fff"/>
    <rect class="lid" x="-76" y="-206" width="76" height="76" rx="36" fill="#8a5a3c"/><rect class="lid" x="0" y="-206" width="76" height="76" rx="36" fill="#8a5a3c"/>
    <path class="mund" d="M-12 -142 L12 -142 L0 -118Z" fill="#f08a24"/></g>
    <g fill="#f08a24"><ellipse cx="-30" cy="-2" rx="20" ry="8"/><ellipse cx="30" cy="-2" rx="20" ry="8"/></g></g>`,
  hase: () => `<g class="atmen"><ellipse cx="0" cy="-54" rx="52" ry="56" fill="#d9d4cc"/><ellipse cx="0" cy="-44" rx="30" ry="38" fill="#f4f1ea"/>
    <g class="kopf"><ellipse cx="-18" cy="-206" rx="13" ry="46" transform="rotate(-8 -18 -206)" fill="#d9d4cc"/><ellipse cx="18" cy="-206" rx="13" ry="46" transform="rotate(8 18 -206)" fill="#d9d4cc"/>
    <ellipse cx="-18" cy="-204" rx="6" ry="32" transform="rotate(-8 -18 -204)" fill="#f4b6c2"/><ellipse cx="18" cy="-204" rx="6" ry="32" transform="rotate(8 18 -204)" fill="#f4b6c2"/>
    <circle cx="0" cy="-130" r="44" fill="#d9d4cc"/><ellipse cx="0" cy="-116" rx="22" ry="15" fill="#f4f1ea"/>
    <circle cx="-15" cy="-138" r="6" fill="#2b1a10"/><circle cx="15" cy="-138" r="6" fill="#2b1a10"/>
    <rect class="lid" x="-22" y="-145" width="14" height="14" rx="7" fill="#d9d4cc"/><rect class="lid" x="8" y="-145" width="14" height="14" rx="7" fill="#d9d4cc"/>
    <path class="mund" d="M-6 -124 h12 l-6 7z" fill="#e98aa0"/><circle cx="-26" cy="-120" r="7" fill="#f4b6c2" opacity=".7"/><circle cx="26" cy="-120" r="7" fill="#f4b6c2" opacity=".7"/></g>
    <ellipse cx="-24" cy="-4" rx="20" ry="10" fill="#f4f1ea"/><ellipse cx="24" cy="-4" rx="20" ry="10" fill="#f4f1ea"/></g>`,
  baer: () => `<g class="atmen"><ellipse cx="0" cy="-60" rx="62" ry="62" fill="#a86b3c"/><ellipse cx="0" cy="-50" rx="36" ry="40" fill="#d9a877"/>
    <g class="kopf"><circle cx="-38" cy="-180" r="17" fill="#a86b3c"/><circle cx="38" cy="-180" r="17" fill="#a86b3c"/><circle cx="-38" cy="-180" r="8" fill="#d9a877"/><circle cx="38" cy="-180" r="8" fill="#d9a877"/>
    <circle cx="0" cy="-140" r="50" fill="#a86b3c"/><ellipse cx="0" cy="-124" rx="24" ry="17" fill="#e3c193"/><ellipse class="mund" cx="0" cy="-132" rx="9" ry="6" fill="#3b2416"/>
    <circle cx="-18" cy="-152" r="6" fill="#2b1a10"/><circle cx="18" cy="-152" r="6" fill="#2b1a10"/>
    <rect class="lid" x="-25" y="-159" width="14" height="14" rx="7" fill="#a86b3c"/><rect class="lid" x="11" y="-159" width="14" height="14" rx="7" fill="#a86b3c"/></g>
    <ellipse cx="-30" cy="-4" rx="22" ry="11" fill="#8f5a31"/><ellipse cx="30" cy="-4" rx="22" ry="11" fill="#8f5a31"/></g>`,
  igel: () => {
    let st = '';
    for (let i = 0; i <= 12; i++) { const a = Math.PI + (i / 12) * Math.PI, r1 = 66, r2 = 96; st += `M${(Math.cos(a - .12) * r1).toFixed(1)} ${(Math.sin(a - .12) * r1 - 60).toFixed(1)} L${(Math.cos(a) * r2).toFixed(1)} ${(Math.sin(a) * r2 - 60).toFixed(1)} L${(Math.cos(a + .12) * r1).toFixed(1)} ${(Math.sin(a + .12) * r1 - 60).toFixed(1)}Z `; }
    return `<g class="atmen"><path d="${st}" fill="#6b4a32"/><ellipse cx="0" cy="-48" rx="70" ry="50" fill="#6b4a32"/>
    <g class="kopf"><ellipse cx="0" cy="-62" rx="42" ry="38" fill="#ecd5b0"/><circle cx="-14" cy="-72" r="5" fill="#2b1a10"/><circle cx="14" cy="-72" r="5" fill="#2b1a10"/>
    <rect class="lid" x="-20" y="-78" width="12" height="12" rx="6" fill="#ecd5b0"/><rect class="lid" x="8" y="-78" width="12" height="12" rx="6" fill="#ecd5b0"/>
    <circle class="mund" cx="0" cy="-56" r="6" fill="#2b1a10"/><circle cx="-24" cy="-54" r="6" fill="#f4b6c2" opacity=".7"/><circle cx="24" cy="-54" r="6" fill="#f4b6c2" opacity=".7"/></g>
    <ellipse cx="-24" cy="-4" rx="16" ry="8" fill="#ecd5b0"/><ellipse cx="24" cy="-4" rx="16" ry="8" fill="#ecd5b0"/></g>`;
  },
  fuchs: () => `<g class="atmen"><path d="M40 -30 Q130 -40 110 -120 Q96 -60 40 -64Z" fill="#e9782f"/><path d="M104 -104 Q120 -120 110 -126 Q98 -112 96 -100Z" fill="#fff"/>
    <ellipse cx="0" cy="-58" rx="52" ry="58" fill="#e9782f"/><ellipse cx="0" cy="-50" rx="28" ry="40" fill="#fff4ea"/>
    <g class="kopf"><path d="M-40 -150 L-34 -204 L-6 -168Z M40 -150 L34 -204 L6 -168Z" fill="#e9782f"/><path d="M-34 -160 L-30 -192 L-14 -170Z M34 -160 L30 -192 L14 -170Z" fill="#3b2416"/>
    <circle cx="0" cy="-132" r="42" fill="#e9782f"/><path d="M-36 -122 Q0 -84 36 -122 Q0 -112 -36 -122Z" fill="#fff4ea"/>
    <circle cx="-15" cy="-140" r="6" fill="#2b1a10"/><circle cx="15" cy="-140" r="6" fill="#2b1a10"/>
    <rect class="lid" x="-22" y="-147" width="14" height="14" rx="7" fill="#e9782f"/><rect class="lid" x="8" y="-147" width="14" height="14" rx="7" fill="#e9782f"/>
    <ellipse class="mund" cx="0" cy="-112" rx="7" ry="5" fill="#2b1a10"/></g>
    <ellipse cx="-24" cy="-4" rx="18" ry="9" fill="#3b2416"/><ellipse cx="24" cy="-4" rx="18" ry="9" fill="#3b2416"/></g>`,
};
FIG.dino = () => `<g class="atmen">
    <path d="M40 -22 Q112 -14 122 -62 Q126 -78 114 -74 Q104 -36 44 -48Z" fill="#4aa84d"/>
    <g fill="#ff7a2f" stroke="#c9561a" stroke-width="3" stroke-linejoin="round"><path d="M-16 -196 Q-6 -226 0 -232 Q6 -226 16 -196Z"/><path d="M-44 -184 Q-42 -208 -36 -214 Q-28 -206 -22 -190Z"/><path d="M44 -184 Q42 -208 36 -214 Q28 -206 22 -190Z"/></g>
    <ellipse cx="0" cy="-58" rx="56" ry="60" fill="#5cbf5a"/><ellipse cx="0" cy="-48" rx="34" ry="42" fill="#d8f0b8"/>
    <g fill="none" stroke="#b5d894" stroke-width="4" stroke-linecap="round"><path d="M-22 -66 h44"/><path d="M-26 -46 h52"/><path d="M-22 -26 h44"/></g>
    <ellipse cx="-52" cy="-62" rx="12" ry="22" transform="rotate(18 -52 -62)" fill="#4aa84d"/><ellipse cx="52" cy="-62" rx="12" ry="22" transform="rotate(-18 52 -62)" fill="#4aa84d"/>
    <g class="kopf"><ellipse cx="0" cy="-146" rx="52" ry="46" fill="#5cbf5a"/>
    <ellipse cx="0" cy="-126" rx="34" ry="22" fill="#6fd06c"/>
    <circle cx="-20" cy="-156" r="11" fill="#fff"/><circle cx="20" cy="-156" r="11" fill="#fff"/>
    <circle cx="-18" cy="-155" r="6" fill="#2b1a10"/><circle cx="22" cy="-155" r="6" fill="#2b1a10"/>
    <rect class="lid" x="-32" y="-168" width="24" height="24" rx="12" fill="#5cbf5a"/><rect class="lid" x="8" y="-168" width="24" height="24" rx="12" fill="#5cbf5a"/>
    <circle cx="-8" cy="-132" r="3" fill="#2f7a33"/><circle cx="8" cy="-132" r="3" fill="#2f7a33"/>
    <path class="mund" d="M-16 -118 Q0 -106 16 -118" fill="none" stroke="#2f7a33" stroke-width="4" stroke-linecap="round"/>
    <circle cx="-34" cy="-132" r="7" fill="#f4b6c2" opacity=".6"/><circle cx="34" cy="-132" r="7" fill="#f4b6c2" opacity=".6"/></g>
    <ellipse cx="-26" cy="-4" rx="20" ry="10" fill="#4aa84d"/><ellipse cx="26" cy="-4" rx="20" ry="10" fill="#4aa84d"/></g>`;

const AUGE = '#2b1a10', ROSA = '#f4b6c2';
const lider = (x, y, g, farbe) => `<rect class="lid" x="${-x - g / 2}" y="${y - g / 2}" width="${g}" height="${g}" rx="${g / 2}" fill="${farbe}"/><rect class="lid" x="${x - g / 2}" y="${y - g / 2}" width="${g}" height="${g}" rx="${g / 2}" fill="${farbe}"/>`;
const augen = (x, y, r = 6) => `<circle cx="${-x}" cy="${y}" r="${r}" fill="${AUGE}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${AUGE}"/>`;
const wangen = (x, y) => `<circle cx="${-x}" cy="${y}" r="7" fill="${ROSA}" opacity=".7"/><circle cx="${x}" cy="${y}" r="7" fill="${ROSA}" opacity=".7"/>`;

FIG.katze = () => `<g class="atmen"><path d="M36 -20 Q104 -18 100 -84 Q98 -104 86 -98 Q92 -44 38 -44Z" fill="#f08a4b"/><path d="M88 -98 q10 -8 12 6 q-6 -4 -12 2z" fill="#c96a2e"/>
    <ellipse cx="0" cy="-52" rx="46" ry="52" fill="#f08a4b"/><ellipse cx="0" cy="-44" rx="26" ry="36" fill="#fce6d2"/>
    <g fill="none" stroke="#c96a2e" stroke-width="5" stroke-linecap="round"><path d="M-42 -66 h14"/><path d="M-44 -46 h14"/><path d="M28 -66 h14"/><path d="M30 -46 h14"/></g>
    <g class="kopf"><path d="M-40 -140 L-36 -186 L-8 -156Z M40 -140 L36 -186 L8 -156Z" fill="#f08a4b"/><path d="M-33 -150 L-31 -172 L-18 -156Z M33 -150 L31 -172 L18 -156Z" fill="${ROSA}"/>
    <circle cx="0" cy="-122" r="42" fill="#f08a4b"/><g fill="none" stroke="#c96a2e" stroke-width="5" stroke-linecap="round"><path d="M0 -162 v12"/><path d="M-12 -159 v9"/><path d="M12 -159 v9"/></g>
    <ellipse cx="0" cy="-108" rx="22" ry="15" fill="#fce6d2"/>${augen(16, -130)}${lider(16, -130, 14, '#f08a4b')}
    <path d="M-5 -116 h10 l-5 6z" fill="#e98aa0"/><ellipse class="mund" cx="0" cy="-103" rx="6" ry="4" fill="#3b2416"/>
    <g stroke="#fff" stroke-width="2.5" stroke-linecap="round"><path d="M-24 -108 l-22 -4"/><path d="M-24 -102 l-22 4"/><path d="M24 -108 l22 -4"/><path d="M24 -102 l22 4"/></g></g>
    <ellipse cx="-22" cy="-4" rx="17" ry="9" fill="#fce6d2"/><ellipse cx="22" cy="-4" rx="17" ry="9" fill="#fce6d2"/></g>`;
FIG.eichhoernchen = () => `<g class="atmen"><path d="M26 -14 Q96 -4 104 -76 Q108 -138 62 -150 Q34 -150 36 -122 Q70 -124 62 -78 Q56 -46 26 -44Z" fill="#a94f22"/><path d="M48 -132 Q70 -138 80 -112" fill="none" stroke="#c9713d" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="0" cy="-46" rx="40" ry="46" fill="#c4622d"/><ellipse cx="0" cy="-40" rx="23" ry="32" fill="#f6e2c8"/>
    <ellipse cx="-34" cy="-56" rx="9" ry="17" transform="rotate(20 -34 -56)" fill="#a94f22"/><ellipse cx="34" cy="-56" rx="9" ry="17" transform="rotate(-20 34 -56)" fill="#a94f22"/>
    <g class="kopf"><path d="M-30 -130 L-30 -170 L-10 -140Z M30 -130 L30 -170 L10 -140Z" fill="#a94f22"/>
    <circle cx="0" cy="-108" r="36" fill="#c4622d"/><ellipse cx="0" cy="-94" rx="20" ry="14" fill="#f6e2c8"/>${augen(14, -114)}${lider(14, -114, 14, '#c4622d')}
    <circle cx="0" cy="-101" r="4" fill="#3b2416"/><ellipse class="mund" cx="0" cy="-90" rx="6" ry="4" fill="#3b2416"/>${wangen(24, -96)}</g>
    <ellipse cx="-20" cy="-4" rx="16" ry="8" fill="#a94f22"/><ellipse cx="20" cy="-4" rx="16" ry="8" fill="#a94f22"/></g>`;
FIG.frosch = () => `<g class="atmen"><ellipse cx="-48" cy="-22" rx="22" ry="26" fill="#5fae3a"/><ellipse cx="48" cy="-22" rx="22" ry="26" fill="#5fae3a"/>
    <ellipse cx="0" cy="-44" rx="54" ry="44" fill="#8fd14f"/><ellipse cx="0" cy="-36" rx="34" ry="30" fill="#e6f5b8"/>
    <g class="kopf"><ellipse cx="0" cy="-90" rx="52" ry="32" fill="#8fd14f"/><circle cx="-26" cy="-120" r="19" fill="#8fd14f"/><circle cx="26" cy="-120" r="19" fill="#8fd14f"/>
    <circle cx="-26" cy="-122" r="12" fill="#fff"/><circle cx="26" cy="-122" r="12" fill="#fff"/>${augen(26, -122, 6)}${lider(26, -122, 26, '#8fd14f')}
    <path class="mund" d="M-30 -84 Q0 -66 30 -84" fill="none" stroke="#3f7f25" stroke-width="5" stroke-linecap="round"/>${wangen(38, -88)}</g>
    <path d="M-66 -2 h36 M-66 -2 l-8 -6 M-66 -2 l-8 6 M66 -2 h-36 M66 -2 l8 -6 M66 -2 l8 6" stroke="#5fae3a" stroke-width="9" stroke-linecap="round"/></g>`;
FIG.maus = () => `<g class="atmen"><path d="M28 -10 Q78 -6 70 -44 Q66 -60 80 -66" fill="none" stroke="#e7a9b6" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="0" cy="-36" rx="34" ry="36" fill="#b9b4b0"/><ellipse cx="0" cy="-30" rx="20" ry="25" fill="#efeae6"/>
    <g class="kopf"><circle cx="-27" cy="-102" r="21" fill="#b9b4b0"/><circle cx="27" cy="-102" r="21" fill="#b9b4b0"/><circle cx="-27" cy="-102" r="12" fill="${ROSA}"/><circle cx="27" cy="-102" r="12" fill="${ROSA}"/>
    <circle cx="0" cy="-76" r="30" fill="#b9b4b0"/><ellipse cx="0" cy="-66" rx="16" ry="12" fill="#efeae6"/>${augen(12, -82, 5)}${lider(12, -82, 12, '#b9b4b0')}
    <circle cx="0" cy="-72" r="4" fill="#e98aa0"/><ellipse class="mund" cx="0" cy="-62" rx="5" ry="3.5" fill="#3b2416"/>
    <g stroke="#8f8a86" stroke-width="2" stroke-linecap="round"><path d="M-16 -68 l-18 -3"/><path d="M-16 -64 l-18 4"/><path d="M16 -68 l18 -3"/><path d="M16 -64 l18 4"/></g></g>
    <ellipse cx="-16" cy="-3" rx="13" ry="7" fill="#e7a9b6"/><ellipse cx="16" cy="-3" rx="13" ry="7" fill="#e7a9b6"/></g>`;

// Das Smiley: ein lachendes gelbes Gesicht mit schwarzer Sonnenbrille, kurzen Armen und Beinen. Die Augen
// und Lider liegen hinter der Brille: Man sieht sie nicht, aber es hat sie wie alle anderen.
const GELB = '#ffd23f', RAND = '#e8a81c', BRILLE = '#1d1d22';
FIG.smiley = () => `<g class="atmen"><path d="M-18 -42 L-21 -10 M18 -42 L21 -10" stroke="#3b2416" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="-25" cy="-6" rx="16" ry="8" fill="#3b2416"/><ellipse cx="25" cy="-6" rx="16" ry="8" fill="#3b2416"/>
    <path d="M-52 -80 Q-76 -70 -80 -50 M52 -80 Q76 -70 80 -50" fill="none" stroke="#3b2416" stroke-width="6" stroke-linecap="round"/>
    <circle cx="-80" cy="-46" r="10" fill="${GELB}" stroke="${RAND}" stroke-width="3"/><circle cx="80" cy="-46" r="10" fill="${GELB}" stroke="${RAND}" stroke-width="3"/>
    <g class="kopf"><circle cx="0" cy="-96" r="58" fill="${GELB}" stroke="${RAND}" stroke-width="4"/>${augen(28, -108, 5)}${lider(28, -108, 20, GELB)}
    <rect x="-50" y="-124" width="42" height="30" rx="12" fill="${BRILLE}"/><rect x="8" y="-124" width="42" height="30" rx="12" fill="${BRILLE}"/>
    <path d="M-10 -114 Q0 -121 10 -114 M-50 -114 L-56 -117 M50 -114 L56 -117" fill="none" stroke="${BRILLE}" stroke-width="5" stroke-linecap="round"/>
    <path d="M-42 -116 l9 -3 M16 -116 l9 -3" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".75"/>
    <path d="M-36 -134 q8 -6 16 -2 M20 -136 q8 -4 16 2" fill="none" stroke="#b9851a" stroke-width="4" stroke-linecap="round"/>
    ${wangen(42, -82)}<g class="mund"><path d="M-30 -84 Q0 -80 30 -84 Q26 -58 0 -57 Q-26 -58 -30 -84Z" fill="#6b2416"/>
    <path d="M-27 -83 Q0 -79 27 -83 L25 -77 Q0 -74 -25 -77Z" fill="#fff"/><ellipse cx="0" cy="-63" rx="12" ry="5" fill="#f08a8a"/></g></g></g>`;

// Neun weitere Smileys, gleich gebaut wie das erste: gelber Kopf, kurze Arme und Beine. Jedes hat etwas
// Lustiges auf dem Kopf oder im Gesicht. Hüte und Kronen zählen nicht zur Größe: Alle Smileys sind gleich groß.
const stern = (x, y, r, farbe) => {
  let d = '';
  for (let i = 0; i < 10; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r;
    d += `${i ? 'L' : 'M'}${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)} `;
  }
  return `<path d="${d}Z" fill="${farbe}"/>`;
};
// Ein runder Fleck als Pfad, für Bommel und Steine über dem Kopf.
const punkt = (x, y, r, farbe) => `<path d="M${x - r} ${y} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0Z" fill="${farbe}"/>`;
const kopfKreis = `<circle cx="0" cy="-96" r="58" fill="${GELB}" stroke="${RAND}" stroke-width="4"/>`;
// Beine, Füße, Arme und Hände. fuss ersetzt die Schuhe, wenn es besondere sind.
const koerper = ({ schuh = '#3b2416', arm = '#3b2416', hand = GELB, handRand = RAND, fuss = null, extra = '' } = {}) => `<path d="M-18 -42 L-21 -10 M18 -42 L21 -10" stroke="${arm}" stroke-width="7" stroke-linecap="round"/>
    ${fuss ?? `<ellipse cx="-25" cy="-6" rx="16" ry="8" fill="${schuh}"/><ellipse cx="25" cy="-6" rx="16" ry="8" fill="${schuh}"/>`}
    <path d="M-52 -80 Q-76 -70 -80 -50 M52 -80 Q76 -70 80 -50" fill="none" stroke="${arm}" stroke-width="6" stroke-linecap="round"/>${extra}
    <circle cx="-80" cy="-46" r="10" fill="${hand}" stroke="${handRand}" stroke-width="3"/><circle cx="80" cy="-46" r="10" fill="${hand}" stroke="${handRand}" stroke-width="3"/>`;
const augenPaar = `${augen(22, -108, 7)}${lider(22, -108, 18, GELB)}`;
const lachen = '<path class="mund" d="M-26 -80 Q0 -54 26 -80 Q0 -70 -26 -80Z" fill="#6b2416"/>';
const grinsen = `<g class="mund"><path d="M-30 -84 Q0 -80 30 -84 Q26 -58 0 -57 Q-26 -58 -30 -84Z" fill="#6b2416"/>
    <path d="M-27 -83 Q0 -79 27 -83 L25 -77 Q0 -74 -25 -77Z" fill="#fff"/><ellipse cx="0" cy="-63" rx="12" ry="5" fill="#f08a8a"/></g>`;
const smileyMit = ({ hinten = '', gesicht, oben = '', koerperArt = {} }) => `<g class="atmen">${koerper(koerperArt)}
    <g class="kopf">${hinten}${kopfKreis}${gesicht}${oben}</g></g>`;

// Die Königin: goldene Krone mit Steinen, lange Wimpern, rote Wangen.
const KRONE = `<path d="M-38 -144 L-46 -186 L-22 -162 L0 -194 L22 -162 L46 -186 L38 -144 Q0 -154 -38 -144Z" fill="#ffc83d" stroke="#c98a1a" stroke-width="4" stroke-linejoin="round"/>
    ${punkt(0, -168, 6, '#e23b36')}${punkt(-24, -152, 4, '#3d8bd3')}${punkt(24, -152, 4, '#5fae3a')}`;
FIG.koenigin = () => smileyMit({
  gesicht: `${augenPaar}<path d="M-32 -116 l-6 -6 M-26 -119 l-3 -8 M32 -116 l6 -6 M26 -119 l3 -8" stroke="#3b2416" stroke-width="3" stroke-linecap="round"/>
    ${wangen(40, -84)}${lachen}`,
  oben: KRONE, koerperArt: { schuh: '#c0392b' },
});
// Der Koch: hohe weiße Mütze, dicker Schnurrbart.
const KOCHMUETZE = `<path d="M-34 -146 L-34 -168 Q-58 -172 -52 -196 Q-46 -218 -20 -210 Q-12 -234 10 -228 Q32 -234 38 -210 Q62 -206 54 -184 Q50 -170 34 -168 L34 -146 Q0 -156 -34 -146Z" fill="#fff" stroke="#d6d0c4" stroke-width="4" stroke-linejoin="round"/>
    <path d="M-34 -160 Q0 -168 34 -160" fill="none" stroke="#d6d0c4" stroke-width="3"/>`;
FIG.koch = () => smileyMit({
  gesicht: `${augenPaar}${wangen(42, -84)}<circle cx="0" cy="-94" r="6" fill="#f0a830"/>
    <path class="mund" d="M-18 -74 Q0 -52 18 -74Z" fill="#6b2416"/>
    <path d="M0 -86 Q-14 -98 -30 -90 Q-40 -84 -48 -92 Q-46 -76 -28 -76 Q-12 -76 0 -84 Q12 -76 28 -76 Q46 -76 48 -92 Q40 -84 30 -90 Q14 -98 0 -86Z" fill="#5a3a22"/>`,
  oben: KOCHMUETZE,
});
// Der Zauberer: spitzer Hut mit Sternen, weißer Bart, ein Zauberstab in der Hand.
const ZAUBERHUT = `<path d="M-40 -146 Q-20 -190 4 -234 Q16 -250 28 -238 Q18 -236 16 -224 Q24 -190 40 -146Z" fill="#6c4cc4"/>
    <ellipse cx="0" cy="-146" rx="62" ry="11" fill="#5b3fa0"/>${stern(-6, -186, 9, '#ffd23f')}${stern(14, -166, 6, '#ffd23f')}${stern(-20, -162, 5, '#fff')}`;
FIG.zauberer = () => smileyMit({
  gesicht: `${augenPaar}<path d="M-34 -122 q12 -8 22 -2 M34 -122 q-12 -8 -22 -2" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
    <path class="mund" d="M-14 -82 Q0 -68 14 -82Z" fill="#6b2416"/>
    <path d="M-40 -76 Q-30 -36 0 -24 Q30 -36 40 -76 Q20 -62 0 -66 Q-20 -62 -40 -76Z" fill="#fff" stroke="#ddd" stroke-width="3"/>`,
  oben: ZAUBERHUT,
  koerperArt: { schuh: '#5b3fa0', extra: `<path d="M80 -46 L98 -96" stroke="#3b2416" stroke-width="5" stroke-linecap="round"/>${stern(99, -100, 10, '#ffd23f')}` },
});
// Der Clown: rote Nase, bunte Haarbüschel, ein kleiner Hut, riesige Schuhe.
FIG.clown = () => smileyMit({
  hinten: `<g>${[[-56, -126, '#e23b36'], [-66, -104, '#f2b23a'], [-58, -82, '#3d8bd3'], [56, -126, '#3d8bd3'], [66, -104, '#e23b36'], [58, -82, '#f2b23a']].map(([x, y, f]) => `<circle cx="${x}" cy="${y}" r="16" fill="${f}"/>`).join('')}</g>`,
  gesicht: `${augenPaar}<path d="M-22 -128 l5 9 l-5 3 l-5 -3Z M22 -128 l5 9 l-5 3 l-5 -3Z" fill="#3d8bd3"/>
    <g class="mund"><path d="M-40 -84 Q0 -36 40 -84 Q0 -66 -40 -84Z" fill="#e23b36"/><path d="M-30 -80 Q0 -52 30 -80 Q0 -68 -30 -80Z" fill="#6b2416"/></g>
    <circle cx="0" cy="-94" r="12" fill="#e23b36"/><circle cx="-4" cy="-98" r="3.5" fill="#fff" opacity=".8"/>`,
  oben: `<path d="M-18 -150 L6 -196 L24 -150Z" fill="#5fae3a"/>${punkt(6, -199, 8, '#f2b23a')}${punkt(0, -168, 3, '#fff')}${punkt(10, -160, 3, '#fff')}`,
  koerperArt: { fuss: '<ellipse cx="-30" cy="-7" rx="26" ry="10" fill="#e23b36"/><ellipse cx="30" cy="-7" rx="26" ry="10" fill="#e23b36"/>' },
});
// Die Schlafmütze: Zipfelmütze mit Bommel, halb geschlossene Augen, gähnt.
const ZIPFEL = `<path d="M-58 -108 Q-56 -164 0 -162 Q62 -160 88 -92 L76 -86 Q64 -122 40 -132 Q58 -114 58 -104 Q0 -128 -58 -108Z" fill="#4a5bb5"/>
    ${stern(-22, -142, 6, '#fff')}${stern(14, -148, 5, '#fff')}${stern(46, -128, 4, '#fff')}
    <path d="M-60 -106 Q0 -132 60 -102 L58 -92 Q0 -120 -58 -96Z" fill="#fff"/>`;
FIG.schlafmuetze = () => smileyMit({
  gesicht: `${augenPaar}<path d="M-32 -117 h20 v9 h-20Z M12 -117 h20 v9 h-20Z" fill="${GELB}"/><path d="M-31 -108 h18 M13 -108 h18" stroke="#b9851a" stroke-width="3" stroke-linecap="round"/>
    ${wangen(40, -84)}<ellipse class="mund" cx="0" cy="-74" rx="12" ry="15" fill="#6b2416"/>`,
  oben: `${ZIPFEL}<circle cx="84" cy="-80" r="11" fill="#fff"/>
    <path d="M70 -176 h14 l-14 16 h14 M92 -200 h10 l-10 12 h10" fill="none" stroke="#4a5bb5" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  koerperArt: { fuss: '<ellipse cx="-25" cy="-6" rx="17" ry="9" fill="#f4b6c2"/><ellipse cx="25" cy="-6" rx="17" ry="9" fill="#f4b6c2"/><circle cx="-36" cy="-10" r="5" fill="#fff"/><circle cx="36" cy="-10" r="5" fill="#fff"/>' },
});
// Die Sportlerin: Pferdeschwanz, Stirnband, Pfeife um den Hals, Turnschuhe.
const STIRNBAND = `<path d="M-50 -126 Q-40 -158 0 -156 Q40 -158 50 -126 Q0 -140 -50 -126Z" fill="#8a5a3c"/>
    <path d="M-57 -124 Q0 -146 57 -124 L56 -110 Q0 -132 -56 -110Z" fill="#e23b36"/><path d="M-56 -118 Q0 -139 56 -118" fill="none" stroke="#fff" stroke-width="3"/>`;
FIG.sportlerin = () => smileyMit({
  hinten: '<path d="M14 -148 Q44 -190 76 -166 Q58 -168 50 -156 Q72 -148 68 -122 Q50 -146 28 -140Z" fill="#8a5a3c"/>',
  gesicht: `${augenPaar}${wangen(42, -84)}${grinsen}`,
  oben: STIRNBAND,
  koerperArt: {
    fuss: '<ellipse cx="-25" cy="-6" rx="17" ry="8" fill="#fff" stroke="#bbb" stroke-width="2"/><ellipse cx="25" cy="-6" rx="17" ry="8" fill="#fff" stroke="#bbb" stroke-width="2"/><path d="M-34 -6 h14 M16 -6 h14" stroke="#e23b36" stroke-width="3"/>',
    extra: '<path d="M-22 -42 L4 -24 L22 -42" fill="none" stroke="#3d8bd3" stroke-width="2.5"/><rect x="-2" y="-28" width="16" height="9" rx="3" fill="#c0c6cc" stroke="#7a8796" stroke-width="2"/>',
    hand: '#e23b36', handRand: '#b82a26',
  },
});
// Der Pirat: rotes Kopftuch mit Punkten, Augenklappe, goldener Ohrring und ein goldener Zahn.
const KOPFTUCH = `<path d="M-56 -112 Q-52 -160 0 -158 Q52 -160 56 -112 Q0 -132 -56 -112Z" fill="#d6312c"/>
    <g fill="#fff">${[[-30, -140], [-6, -146], [18, -142], [40, -130], [-44, -124]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4"/>`).join('')}</g>
    <path d="M-52 -124 L-84 -138 L-78 -114Z M-52 -118 L-80 -102 L-68 -94Z" fill="#b8261f"/>`;
FIG.pirat = () => smileyMit({
  gesicht: `${augenPaar}<path d="M-50 -132 L56 -96" stroke="#1d1d22" stroke-width="4"/><ellipse cx="22" cy="-108" rx="15" ry="13" fill="#1d1d22"/>
    <path d="M-38 -122 q10 -6 18 -1" fill="none" stroke="#3b2416" stroke-width="4" stroke-linecap="round"/>
    <circle cx="-58" cy="-78" r="6" fill="none" stroke="#f2b23a" stroke-width="3"/>
    <g class="mund"><path d="M-28 -84 Q0 -56 28 -84 Q0 -74 -28 -84Z" fill="#6b2416"/><path d="M6 -78 h8 v7 h-8Z" fill="#f2b23a"/></g>`,
  oben: KOPFTUCH, koerperArt: { schuh: '#1d1d22' },
});
// Die Taucherin: Taucherbrille, Schnorchel, Schwimmflossen und ein paar Luftblasen.
FIG.taucherin = () => smileyMit({
  gesicht: `${augenPaar}<path d="M-58 -110 L-46 -110 M46 -110 L58 -110" stroke="#2b2f38" stroke-width="8"/>
    <rect x="-46" y="-128" width="92" height="38" rx="16" fill="#9fd8f5" fill-opacity=".5" stroke="#ff7a2f" stroke-width="7"/><path d="M-6 -90 Q0 -100 6 -90" fill="none" stroke="#ff7a2f" stroke-width="5"/>
    <path d="M-34 -120 l10 -4" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    ${wangen(42, -80)}<path class="mund" d="M-20 -76 Q0 -58 20 -76Z" fill="#6b2416"/>
    <path d="M20 -70 Q60 -68 62 -96 V-172" fill="none" stroke="#ff7a2f" stroke-width="9" stroke-linecap="round"/>`,
  oben: '<circle cx="-74" cy="-134" r="6" fill="none" stroke="#7fc4f0" stroke-width="3"/><circle cx="-84" cy="-150" r="4" fill="none" stroke="#7fc4f0" stroke-width="3"/>',
  koerperArt: { fuss: '<path d="M-20 -10 L-56 2 Q-50 10 -14 4Z M20 -10 L56 2 Q50 10 14 4Z" fill="#2f9e8f"/>' },
});
// Die Astronautin: Helm aus Glas mit Antenne, weiße Handschuhe und Stiefel.
const HELM = '<circle cx="0" cy="-96" r="66" fill="#bfe3ff" fill-opacity=".25" stroke="#e9eef5" stroke-width="6"/>';
FIG.astronautin = () => smileyMit({
  gesicht: `${augenPaar}${wangen(40, -84)}${lachen}`,
  oben: `${HELM}<path d="M-42 -134 Q-30 -150 -10 -154" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>
    <path d="M0 -162 V-184" stroke="#9aa5b1" stroke-width="4"/>${punkt(0, -188, 7, '#e23b36')}`,
  koerperArt: {
    schuh: '#e9eef5', arm: '#e9eef5', hand: '#fff', handRand: '#c9d1da',
    extra: '<ellipse cx="0" cy="-36" rx="30" ry="7" fill="#dfe6ee" stroke="#b7c2ce" stroke-width="2"/>',
  },
});

// Dieselben Figuren von hinten: Was über der Zeichnung liegt, deckt Gesicht und Bauch zu. So stehen sie, wenn
// sie in dieselbe Richtung schauen wie der Spieler, zum Beispiel auf den Wegweiser. Dann ist ihr Links auch
// sein Links.
const feder = (x, y) => `<path d="M${x - 8} ${y} q8 8 16 0"/>`;
export const RUECKEN = {
  eule: () => `<ellipse cx="0" cy="-118" rx="92" ry="116" fill="#8a5a3c"/><path d="M-84 -170 Q-128 -110 -92 -40 Q-70 -90 -60 -150Z M84 -170 Q128 -110 92 -40 Q70 -90 60 -150Z" fill="#6e4429"/>
    <path d="M-70 -206 L-58 -250 L-34 -214Z M70 -206 L58 -250 L34 -214Z" fill="#6e4429"/>
    <g fill="none" stroke="#6e4429" stroke-width="4" stroke-linecap="round">${[[-28, -150], [4, -150], [-12, -122], [20, -122], [-28, -94], [4, -94], [-12, -66], [20, -66]].map(([x, y]) => feder(x, y)).join('')}</g>
    <path d="M-22 -8 L0 14 L22 -8Z" fill="#6e4429"/>`,
  hase: () => '<ellipse cx="0" cy="-54" rx="52" ry="56" fill="#d9d4cc"/><circle cx="0" cy="-130" r="44" fill="#d9d4cc"/><circle cx="0" cy="-22" r="15" fill="#f4f1ea"/>',
  baer: () => '<ellipse cx="0" cy="-60" rx="62" ry="62" fill="#a86b3c"/><circle cx="0" cy="-140" r="50" fill="#a86b3c"/><circle cx="-38" cy="-180" r="17" fill="#a86b3c"/><circle cx="38" cy="-180" r="17" fill="#a86b3c"/><circle cx="0" cy="-20" r="12" fill="#8f5a31"/>',
  igel: () => {
    let st = '';
    for (let i = 0; i < 9; i += 1) st += `M${-40 + (i % 5) * 20 + (i > 4 ? 10 : 0)} ${i > 4 ? -44 : -68} l5 -18 l5 18Z `;
    return `<ellipse cx="0" cy="-48" rx="70" ry="50" fill="#6b4a32"/><path d="${st}" fill="#4f3523"/>`;
  },
  fuchs: () => '<ellipse cx="0" cy="-58" rx="52" ry="58" fill="#e9782f"/><circle cx="0" cy="-132" r="42" fill="#e9782f"/><path d="M-40 -150 L-34 -204 L-6 -168Z M40 -150 L34 -204 L6 -168Z" fill="#e9782f"/><path d="M-36 -164 L-33 -196 L-20 -176Z M36 -164 L33 -196 L20 -176Z" fill="#3b2416"/>',
  dino: () => `<ellipse cx="0" cy="-58" rx="56" ry="60" fill="#5cbf5a"/><ellipse cx="0" cy="-146" rx="52" ry="46" fill="#5cbf5a"/>
    <ellipse cx="-52" cy="-62" rx="12" ry="22" transform="rotate(18 -52 -62)" fill="#4aa84d"/><ellipse cx="52" cy="-62" rx="12" ry="22" transform="rotate(-18 52 -62)" fill="#4aa84d"/>
    <g fill="#ff7a2f" stroke="#c9561a" stroke-width="3" stroke-linejoin="round"><path d="M-12 -150 L0 -176 L12 -150Z"/><path d="M-12 -112 L0 -138 L12 -112Z"/><path d="M-12 -74 L0 -100 L12 -74Z"/><path d="M-10 -40 L0 -62 L10 -40Z"/></g>`,
  katze: () => `<path d="M36 -20 Q104 -18 100 -84 Q98 -104 86 -98 Q92 -44 38 -44Z" fill="#f08a4b"/><ellipse cx="0" cy="-52" rx="46" ry="52" fill="#f08a4b"/><circle cx="0" cy="-122" r="42" fill="#f08a4b"/>
    <path d="M-40 -140 L-36 -186 L-8 -156Z M40 -140 L36 -186 L8 -156Z" fill="#f08a4b"/>
    <g fill="none" stroke="#c96a2e" stroke-width="5" stroke-linecap="round"><path d="M-14 -150 v16"/><path d="M0 -154 v20"/><path d="M14 -150 v16"/><path d="M-20 -78 h40"/><path d="M-24 -56 h48"/><path d="M-20 -34 h40"/></g>`,
  eichhoernchen: () => `<ellipse cx="0" cy="-46" rx="40" ry="46" fill="#c4622d"/><circle cx="0" cy="-108" r="36" fill="#c4622d"/><path d="M-30 -130 L-30 -170 L-10 -140Z M30 -130 L30 -170 L10 -140Z" fill="#a94f22"/>
    <path d="M-10 -6 Q-34 -40 -22 -90 Q-10 -128 14 -118 Q30 -108 22 -84 Q8 -86 10 -56 Q12 -28 24 -6Z" fill="#a94f22"/><path d="M-8 -84 Q0 -104 12 -100" fill="none" stroke="#c9713d" stroke-width="6" stroke-linecap="round"/>`,
  frosch: () => `<ellipse cx="-48" cy="-22" rx="22" ry="26" fill="#5fae3a"/><ellipse cx="48" cy="-22" rx="22" ry="26" fill="#5fae3a"/><ellipse cx="0" cy="-44" rx="54" ry="44" fill="#8fd14f"/>
    <ellipse cx="0" cy="-90" rx="52" ry="32" fill="#8fd14f"/><circle cx="-26" cy="-120" r="19" fill="#8fd14f"/><circle cx="26" cy="-120" r="19" fill="#8fd14f"/>
    <g fill="#5fae3a"><circle cx="-18" cy="-60" r="7"/><circle cx="14" cy="-70" r="6"/><circle cx="4" cy="-38" r="8"/><circle cx="-24" cy="-30" r="5"/><circle cx="26" cy="-40" r="5"/></g>`,
  maus: () => `<ellipse cx="0" cy="-36" rx="34" ry="36" fill="#b9b4b0"/><circle cx="-27" cy="-102" r="21" fill="#b9b4b0"/><circle cx="27" cy="-102" r="21" fill="#b9b4b0"/><circle cx="0" cy="-76" r="30" fill="#b9b4b0"/>
    <path d="M0 -8 Q40 0 40 -34 Q40 -52 54 -58" fill="none" stroke="#e7a9b6" stroke-width="5" stroke-linecap="round"/>`,
  // Von hinten: der gelbe Kopf und das Band der Sonnenbrille.
  smiley: () => `<circle cx="0" cy="-96" r="58" fill="${GELB}" stroke="${RAND}" stroke-width="4"/>
    <path d="M-56 -116 Q0 -104 56 -116" fill="none" stroke="${BRILLE}" stroke-width="6" stroke-linecap="round"/>`,
  // Die neun anderen Smileys von hinten: Kopf und was darauf sitzt.
  koenigin: () => `${kopfKreis}${KRONE}`,
  koch: () => `${kopfKreis}${KOCHMUETZE}`,
  zauberer: () => `${kopfKreis}${ZAUBERHUT}`,
  clown: () => `${[-60, 60].map((x) => `<circle cx="${x}" cy="-104" r="18" fill="#e23b36"/>`).join('')}${kopfKreis}<path d="M-18 -150 L6 -196 L24 -150Z" fill="#5fae3a"/>`,
  schlafmuetze: () => `${kopfKreis}${ZIPFEL}<circle cx="84" cy="-80" r="11" fill="#fff"/>`,
  sportlerin: () => `${kopfKreis}<path d="M-54 -110 Q-50 -158 0 -156 Q50 -158 54 -110 Q0 -100 -54 -110Z" fill="#8a5a3c"/><path d="M-10 -140 Q-20 -100 0 -84 Q18 -100 10 -140Z" fill="#6e4429"/><path d="M-57 -124 L57 -124 L56 -112 L-56 -112Z" fill="#e23b36"/>`,
  pirat: () => `${kopfKreis}${KOPFTUCH}<path d="M-56 -114 L56 -110" stroke="#1d1d22" stroke-width="4"/>`,
  taucherin: () => `${kopfKreis}<path d="M-58 -110 Q0 -100 58 -110" fill="none" stroke="#2b2f38" stroke-width="8"/><path d="M62 -96 V-172" stroke="#ff7a2f" stroke-width="9" stroke-linecap="round"/>`,
  astronautin: () => `${kopfKreis}<path d="M-30 -60 h60 v24 h-60Z" fill="#e9eef5" stroke="#b7c2ce" stroke-width="3"/>${HELM}<path d="M0 -162 V-184" stroke="#9aa5b1" stroke-width="4"/>${punkt(0, -188, 7, '#e23b36')}`,
};

export const FIGUREN = Object.keys(FIG);
if (FIGUREN.some((f) => !RUECKEN[f])) throw new Error('Jede Figur braucht auch eine Ansicht von hinten.');
if (FIGUREN.some((f) => !STIMMEN[f])) throw new Error('Jede Figur braucht eine Stimme in js/stimmen.js.');

// Wo der Kopf sitzt (für den Stempel) und wie hoch die Figur ist (für Blasen), in Einheiten der Zeichnung.
// Alle Smileys haben denselben Kopf und Körper; nur die Höhe mit Hut ist verschieden (für Blasen).
const jedesSmiley = (wert) => Object.fromEntries(SMILEYS.map((t) => [t, wert]));
export const KOPF_Y = mitSpieler({ eule: 168, dino: 146, hase: 128, baer: 140, igel: 64, fuchs: 132, katze: 124, eichhoernchen: 108, frosch: 100, maus: 80, ...jedesSmiley(96) });
export const KOPF_H = mitSpieler({ eule: 250, dino: 232, hase: 150, baer: 175, igel: 100, fuchs: 160, katze: 170, eichhoernchen: 150, frosch: 140, maus: 124, ...jedesSmiley(154),
  koenigin: 194, koch: 234, zauberer: 250, clown: 207, schlafmuetze: 200, sportlerin: 190, pirat: 160, taucherin: 176, astronautin: 195 });
// Halbe Breite des Körpers, für Tippflächen und Ringe.
export const BREITE = mitSpieler({ eule: 92, dino: 60, hase: 52, baer: 62, igel: 80, fuchs: 60, katze: 50, eichhoernchen: 46, frosch: 66, maus: 40, ...jedesSmiley(62) });
// Wie hoch die Zeichnung wirklich ist, mit Ohren und Stacheln. Bei den Smileys ohne Hut.
const GEZEICHNET = { baer: 197, dino: 232, fuchs: 204, hase: 252, katze: 186, eichhoernchen: 170, igel: 156, frosch: 140, maus: 124, ...jedesSmiley(154) };
// Der Maßstab je Tier: So stehen sie in der Reihe ihrer Größe aus dem Profil, der Bär am größten, die Maus am
// kleinsten. Eine Kulisse nimmt ihren eigenen Maßstab mal diesen. Die Eule bleibt, wie sie war.
export const MASSSTAB = mitSpieler({ eule: 0.8, ...Object.fromEntries(Object.entries(TIERE).map(([t, p]) => [t, p.hoehe / GEZEICHNET[t]])) });
mitSpieler(FIG);
mitSpieler(RUECKEN);

// Das Gesicht im Kreis. Der Ausschnitt braucht <clipPath id="kreis"> in der Szene (js/quer/buehne.js).
export const stempel = (wer) => `<g clip-path="url(#kreis)"><circle r="27" fill="#f3ece0"/><g transform="scale(${wer === 'eule' ? 0.3 : 0.36}) translate(0 ${KOPF_Y[wer]})">${FIG[wer]()}</g></g><circle r="27" fill="none" stroke="#e7d6b8" stroke-width="3"/>`;

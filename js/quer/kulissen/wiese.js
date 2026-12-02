// Die Wiese: Hintergrund und Anordnung (docs/neubau.md, Abschnitt 3). Alle Maße stammen aus der Eulenwiese
// quer. Diese Datei fasst das DOM nicht an.

// Die Anordnung. Jede Station hat dieselben Bänder: oben Himmel, in der Mitte die Reihe, unten der Vorrat.
//   vb       der sichtbare Ausschnitt der Szene
//   eule, spieler, gaeste   Sitz (x, y, s) und davor der Platz für Dinge (t)
//   vorrat   Mitte der Tabletts, dose die Keksdose, mitte dorthin trägt die Eule, uebrig Platz für Übriges
//   aus      so weit rechts wartet, wer noch nicht da ist; extra: zwei Plätze für Teller, die niemandem gehören
export const LAYOUT = {
  id: 'wiese', nachProfil: true, vb: '300 400 1400 590', breite: 1700, hor: 545,
  eule: { x: 500, y: 722, s: 0.6, t: { x: 500, y: 772 } },
  spieler: { x: 700, y: 722, s: 0.78, t: { x: 700, y: 772 } },
  gaeste: [900, 1100, 1300, 1500].map((x) => ({ x, y: 722, s: 0.7, t: { x, y: 772 } })),
  kissen: { x: 700, y: 724, s: 0.62 },
  vorrat: { x: 1000, y: 962, s: 0.9 }, dose: { x: 1000, y: 852 }, mitte: { x: 1000, y: 700 },
  uebrig: { x: 1290, y: 950, dx: 28 }, aus: 1950, extra: [[590, 846], [770, 846]],
  decke: [[410, 722], [1590, 722], [1625, 868], [375, 868]],
  baum: { x: 340, y: 600, s: 0.6 }, sonne: { x: 1580, y: 450, r: 36 }, schorle: { x: 352, y: 800 }, falter: { x: 1380, y: 480 },
  huegel: ['M-600 480 Q260 400 540 450 T1080 430 T2200 450 V600 H-600Z', 'M-600 520 Q330 470 700 510 T2200 500 V620 H-600Z'],
  bs: 0.8, sch: 0.62, off: { teller: [0, 0], becher: [62, -6], loeffel: [-64, 2], rechts: [64, 16] },
};

// Was im Vorrat steht: drei Tabletts, groß für Teller, mittel für Becher, klein für Löffel.
export const TABLETTS = { teller: 160, becher: 120, loeffel: 100 };
export const TABLETT_LUECKE = 12;

function aufDecke(L, x, y) {
  const [[ax, ay], [bx], [cx, cy], [dx]] = L.decke;
  if (y < ay - 15 || y > cy + 15) return false;
  const t = (y - ay) / (cy - ay);
  return x > ax + (dx - ax) * t - 30 && x < bx + (cx - bx) * t + 30;
}

// Der Hintergrund als SVG-Text: { welt, sitze }. Die Blumen stehen immer gleich (fester Zufall) und nie auf
// der Decke, im Vorrat oder unter dem Kissen.
export function male(L = LAYOUT) {
  const b = L.baum, so = L.sonne, k = L.vorrat, sch = L.schorle;
  let blumen = '';
  { let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const farben = ['#fff', '#ffd23f', '#ff8fb3', '#b48cff'];
    for (let i = 0; i < 70; i++) {
      const x = r() * (L.breite + 400) - 200, y = L.hor + 20 + r() * 700;
      if (aufDecke(L, x, y)) continue;
      if (Math.abs(x - k.x) < 230 * k.s && y > k.y - 130) continue;
      if (Math.abs(x - L.kissen.x) < 110 && y > L.kissen.y - 50) continue;
      const f = farben[Math.floor(r() * 4)], g = .6 + r() * .6;
      blumen += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${g.toFixed(2)})"><path d="M0 0V-18" stroke="#3f8a33" stroke-width="3"/><g fill="${f}"><circle cx="-6" cy="-20" r="6"/><circle cx="6" cy="-20" r="6"/><circle cx="0" cy="-26" r="6"/><circle cx="0" cy="-14" r="6"/></g><circle cx="0" cy="-20" r="4" fill="#f2b23a"/></g>`;
    }
  }
  const pts = L.decke.map((p) => p.join(',')).join(' ');
  const welt = `
  <rect x="-1200" y="-1200" width="4000" height="${L.hor + 1220}" fill="url(#himmel)"/>
  <circle cx="${so.x}" cy="${so.y}" r="${so.r * 2.1}" fill="url(#sonne)"/><circle cx="${so.x}" cy="${so.y}" r="${so.r}" fill="#ffd23f"/>
  <g class="wolke"><g fill="#fff"><ellipse cx="200" cy="120" rx="80" ry="34"/><ellipse cx="250" cy="100" rx="60" ry="40"/><ellipse cx="150" cy="110" rx="50" ry="30"/></g></g>
  <g class="wolke"><g fill="#fff" opacity=".9"><ellipse cx="0" cy="230" rx="70" ry="26"/><ellipse cx="40" cy="214" rx="50" ry="32"/></g></g>
  <path d="${L.huegel[0]}" fill="#a9d98f"/><path d="${L.huegel[1]}" fill="#8ccd72"/>
  <rect x="-1200" y="${L.hor}" width="4000" height="2000" fill="url(#wiese)"/>
  <g transform="translate(${b.x} ${b.y}) scale(${b.s})">
    <path d="M-30 0 Q-20 -120 -40 -260 L40 -260 Q20 -120 34 0Z" fill="#8b5a2b"/>
    <path d="M10 -150 Q60 -190 110 -200" stroke="#8b5a2b" stroke-width="18" fill="none" stroke-linecap="round"/>
    <g fill="#4f9a3a"><circle cx="0" cy="-330" r="120"/><circle cx="-110" cy="-270" r="90"/><circle cx="120" cy="-260" r="100"/><circle cx="60" cy="-380" r="90"/></g>
    <g fill="#62b04a"><circle cx="-40" cy="-360" r="70"/><circle cx="90" cy="-310" r="60"/><circle cx="-120" cy="-290" r="44"/></g>
    <g fill="#e0413a"><circle cx="-60" cy="-300" r="9"/><circle cx="70" cy="-250" r="9"/><circle cx="20" cy="-400" r="9"/><circle cx="140" cy="-300" r="9"/></g>
    <ellipse cx="0" cy="6" rx="120" ry="18" fill="#3f8a33" opacity=".35"/>
  </g>
  ${blumen}
  <g transform="translate(${L.falter.x} ${L.falter.y})"><g class="falter"><g fill="#ff8fb3"><ellipse cx="-9" cy="0" rx="10" ry="14" transform="rotate(-20)"/><ellipse cx="9" cy="0" rx="10" ry="14" transform="rotate(20)"/></g><rect x="-2" y="-10" width="4" height="20" rx="2" fill="#5a3a22"/></g></g>
  <polygon points="${pts}" fill="url(#karo)"/><polygon points="${pts}" fill="none" stroke="#8f2a22" stroke-width="5"/>
  <g transform="translate(${sch.x} ${sch.y}) scale(${L.sch})"><g transform="translate(-58 -2) rotate(-8) scale(.8)"><path d="M0 -26 C-40 -40 -48 10 -14 12 C6 13 10 -8 0 -16 C-10 -8 -6 13 14 12 C48 10 40 -40 0 -26Z" fill="none" stroke="#b5651d" stroke-width="11" stroke-linejoin="round"/><g fill="#fff"><circle cx="-24" cy="-14" r="2"/><circle cx="20" cy="-18" r="2"/><circle cx="0" cy="-26" r="2"/></g></g><g class="flasche"><ellipse cx="0" cy="4" rx="26" ry="7" fill="#0002"/><path d="M-16 0 V-56 Q-16 -70 -7 -78 V-96 H7 V-78 Q16 -70 16 -56 V0Z" fill="#f6c453" opacity=".92"/><rect x="-9" y="-104" width="18" height="10" rx="3" fill="#e0413a"/><rect x="-16" y="-50" width="32" height="24" fill="#fff"/><circle cx="0" cy="-38" r="8" fill="#e0413a"/><path d="M0 -46 q3 -4 6 -4" stroke="#3a8f2f" stroke-width="3" fill="none"/></g></g>`;
  const ks = L.kissen;
  const sitze = `<g transform="translate(${ks.x} ${ks.y}) scale(${ks.s})"><g><ellipse rx="86" ry="26" fill="#5aa3e8"/><ellipse rx="86" ry="26" fill="none" stroke="#2f7fd0" stroke-width="4"/><path d="M0 -14 l5 10 11 1 -8 7 3 11 -11 -6 -11 6 3 -11 -8 -7 11 -1z" fill="#fff8e8"/></g></g>`;
  return { welt, sitze };
}

export const wiese = { id: 'wiese', LAYOUT, TABLETTS, TABLETT_LUECKE, male };

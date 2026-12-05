// Größen der dritten Klasse (docs/schule.md): Uhr und Zeit (Uhr lesen, Zeitspannen, Umrechnen, Kalender) sowie
// Gewicht und Länge (g und kg, mm, cm, m und km, Umrechnen, Sachaufgaben). Rein: kein DOM, der Zufall kommt von außen.
import { ganz, aus, mische, zahl } from './bausteine.js';

const zwei = (n) => String(n).padStart(2, '0');
export const uhrzeit = (min) => `${Math.floor(min / 60)}:${zwei(min % 60)} Uhr`;

// ---------- Uhr und Zeit

function uhrLesen(zufall, niveau) {
  const h = ganz(zufall, 1, 12), m = niveau === 1 ? aus(zufall, [0, 15, 30, 45]) : niveau === 2 ? ganz(zufall, 1, 11) * 5 : ganz(zufall, 31, 58);
  return { typ: 'zeit', titel: 'Lies die Uhr ab. Der kleine Zeiger zeigt die Stunde, der große die Minuten.', bild: { art: 'uhr', h, m }, teile: [
    zahl('Stunde:', h, 'Uhr', { art: 'uhrStunde', h, m }),
    zahl('Minuten danach:', m, 'min', { art: 'uhrMinute', h, m }),
  ] };
}

const DINGE = [['Der Film', 'dauert'], ['Das Fußballtraining', 'dauert'], ['Die Busfahrt', 'dauert'], ['Der Kuchen', 'backt']];

function spannen(zufall, niveau) {
  const [was, tut] = aus(zufall, DINGE);
  const von = ganz(zufall, 8, 17) * 60 + (niveau === 1 ? aus(zufall, [0, 15, 30]) : ganz(zufall, 1, 11) * 5);
  const d = niveau === 1 ? aus(zufall, [15, 30, 45]) : niveau === 2 ? ganz(zufall, 5, 11) * 5 : ganz(zufall, 13, 22) * 5;
  const bis = von + d;
  const a = [];
  a.push({ typ: 'zeit', titel: `${was} beginnt um ${uhrzeit(von)} und ${tut} ${d} Minuten. Um wie viel Uhr ist es zu Ende?`, teile: [
    zahl('Ende, Stunde:', Math.floor(bis / 60), 'Uhr', { art: 'endeStunde', von, d }),
    zahl('Ende, Minuten:', bis % 60, 'min', { art: 'endeMinute', von, d }),
  ] });
  const v2 = ganz(zufall, 7, 16) * 60 + ganz(zufall, 1, 11) * 5, d2 = niveau === 1 ? aus(zufall, [20, 30, 40]) : ganz(zufall, 7, niveau >= 3 ? 30 : 15) * 5;
  a.push({ typ: 'zeit', titel: `Die Pause geht von ${uhrzeit(v2)} bis ${uhrzeit(v2 + d2)}.`, teile: [zahl('Wie viele Minuten sind das?', d2, 'min', { art: 'dauer', von: v2, bis: v2 + d2 })] });
  return a;
}

function zeitUmrechnen(zufall, niveau) {
  const h = ganz(zufall, 2, 4), h2 = ganz(zufall, 1, 2), m2 = ganz(zufall, 1, 11) * 5, gesamt = ganz(zufall, 61, 170);
  const teile = [
    zahl(`${h} h = ? min`, h * 60, 'min', { art: 'umrechnenGroesse', n: h, von: 'h', nach: 'min', f: 60 }),
    zahl(`${h2} h ${m2} min = ? min`, h2 * 60 + m2, 'min', { art: 'gemischtGroesse', a: h2, gross: 'h', b: m2, klein: 'min', f: 60 }),
  ];
  if (niveau >= 2) {
    teile.push(zahl(`${gesamt} min = ? h …`, Math.floor(gesamt / 60), 'h', { art: 'zerlegeGroesse', n: gesamt, gross: 'h', klein: 'min', f: 60 }));
    teile.push(zahl(`${gesamt} min = ${Math.floor(gesamt / 60)} h und ? min`, gesamt % 60, 'min', { art: 'zerlegeRest', n: gesamt, gross: 'h', klein: 'min', f: 60 }));
  }
  if (niveau >= 3) { const sk = ganz(zufall, 2, 4); teile.push(zahl(`${sk} min = ? s`, sk * 60, 's', { art: 'umrechnenGroesse', n: sk, von: 'min', nach: 's', f: 60 })); }
  return { typ: 'zeit', titel: 'Rechne um. 1 h = 60 min, 1 min = 60 s.', teile };
}

const MONATE = [['Januar', 31], ['Februar', 28], ['März', 31], ['April', 30], ['Mai', 31], ['Juni', 30], ['Juli', 31], ['August', 31], ['September', 30], ['Oktober', 31], ['November', 30], ['Dezember', 31]];

function kalender(zufall, niveau) {
  const i = ganz(zufall, 0, 10), [m1, t1] = MONATE[i], [m2, t2] = MONATE[i + 1];
  const w = ganz(zufall, 2, 6), tag = ganz(zufall, t1 - 9, t1 - 2), dazu = ganz(zufall, t1 - tag + 1, t1 - tag + 9);
  const teile = [
    zahl(`Wie viele Tage sind ${w} Wochen?`, w * 7, 'Tage', { art: 'umrechnenGroesse', n: w, von: 'Wochen', nach: 'Tage', f: 7 }),
    zahl(`Wie viele Tage haben ${m1} und ${m2} zusammen?`, t1 + t2, 'Tage', { art: 'monatsTage', monate: [i, i + 1] }),
  ];
  if (niveau >= 2) teile.push(zahl(`Heute ist der ${tag}. ${m1}. In ${dazu} Tagen ist der wievielte ${m2}?`, tag + dazu - t1, null, { art: 'datumWeiter', tag, dazu, tage: t1, monat: m1 }));
  return { typ: 'zeit', titel: 'Kalender: Eine Woche hat 7 Tage.', teile };
}

export function zeit(zufall, niveau) {
  return [uhrLesen(zufall, niveau), ...spannen(zufall, niveau), zeitUmrechnen(zufall, niveau), kalender(zufall, niveau)];
}

// ---------- Gewicht und Länge

const EINHEITEN = { kg: ['g', 1000], km: ['m', 1000], m: ['cm', 100], cm: ['mm', 10] };

function umrechnen(zufall, gross) {
  const [klein, f] = EINHEITEN[gross];
  const a = ganz(zufall, 2, 9), c = ganz(zufall, 2, 8) * f, bb = f === 1000 ? ganz(zufall, 1, 99) * 10 : ganz(zufall, 1, f - 1);
  return [
    zahl(`${a} ${gross} = ? ${klein}`, a * f, klein, { art: 'umrechnenGroesse', n: a, von: gross, nach: klein, f }),
    zahl(`${c} ${klein} = ? ${gross}`, c / f, gross, { art: 'umrechnenGroesse', n: c, von: klein, nach: gross, f }),
    zahl(`${a} ${gross} ${bb} ${klein} = ? ${klein}`, a * f + bb, klein, { art: 'gemischtGroesse', a, gross, b: bb, klein, f }),
  ];
}

const NAMEN = ['Malia', 'Fiete', 'Ida', 'Kerem', 'Lotta', 'Yusuf', 'Pia', 'Emil'];

export function groessen(zufall, niveau) {
  const k = mische(NAMEN, zufall), a = [];
  const gewicht = umrechnen(zufall, 'kg');
  if (niveau === 1) gewicht.pop();
  a.push({ typ: 'groessen', titel: 'Gewicht: 1 kg = 1000 g.', teile: gewicht });
  const langs = niveau === 1 ? ['m'] : niveau === 2 ? ['m', 'km'] : ['km', 'cm'];
  for (const g of langs) {
    const t = umrechnen(zufall, g);
    if (niveau === 1) t.pop();
    a.push({ typ: 'groessen', titel: { m: 'Länge: 1 m = 100 cm.', km: 'Länge: 1 km = 1000 m.', cm: 'Länge: 1 cm = 10 mm.' }[g], teile: t });
  }
  // Gewicht in Sachen: Korb und Äpfel.
  const korb = ganz(zufall, 2, 6) * 50, stueck = ganz(zufall, 3, 8), je = niveau >= 3 ? ganz(zufall, 11, 19) * 10 : ganz(zufall, 2, 4) * 50;
  a.push({ typ: 'groessen', titel: `${k[0]} legt ${stueck} Äpfel in einen Korb. Jeder Apfel wiegt ${je} g, der leere Korb ${korb} g.`, teile: [
    zahl('Wie viel wiegen die Äpfel zusammen?', stueck * je, 'g', { art: 'malSachG', stueck, je, einheit: 'g' }),
    zahl('Wie viel wiegt der Korb mit den Äpfeln?', stueck * je + korb, 'g', { art: 'malPlusG', stueck, je, plus: korb, einheit: 'g' }),
  ] });
  // Länge in Sachen: Runden laufen.
  const runde = aus(zufall, [200, 250, 400]), runden = ganz(zufall, 2, 4), ziel = niveau >= 2 ? 2000 : 1000;
  if (runde * runden < ziel) {
    a.push({ typ: 'groessen', titel: `${k[1]} läuft ${runden} Runden auf dem Sportplatz. Eine Runde ist ${runde} m lang.`, teile: [
      zahl('Wie viele Meter sind das?', runde * runden, 'm', { art: 'malSachG', stueck: runden, je: runde, einheit: 'm' }),
      zahl(`Wie viele Meter fehlen bis ${ziel / 1000} km?`, ziel - runde * runden, 'm', { art: 'bisZiel', ziel, ist: runde * runden, zielText: `${ziel / 1000} km`, einheit: 'm' }),
    ] });
  } else {
    a.push({ typ: 'groessen', titel: `${k[1]} läuft ${runden} Runden auf dem Sportplatz. Eine Runde ist ${runde} m lang.`, teile: [zahl('Wie viele Meter sind das?', runde * runden, 'm', { art: 'malSachG', stueck: runden, je: runde, einheit: 'm' })] });
  }
  return a.slice(0, 5);
}

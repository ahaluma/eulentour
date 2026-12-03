// Die elf Figuren der Eulentour (docs/tierprofile.md): die Eule, neun Tiere und das Smiley. Die Eule führt. Von
// den zehn anderen wählen die Eltern eine als Figur des Spielers; die übrigen neun kommen überall vor, als Gast
// oder als Nebenfigur. Das Smiley ist kein Tier, läuft im Code aber wie eines.
// Rein: kein DOM, kein Speicher.

// Unter diesem Namen läuft die Figur des Spielers durch alle Skripte. Welches Tier dahinter steht, sagt die
// Besetzung. So kann auch der Dino Gast sein, wenn der Spieler ein anderes Tier ist.
export const SPIELER = 'ich';

// name: wer, wen, wem, Fürwort. hoehe: wie hoch das Tier in der Zeichnung steht (Dino = 232).
// Die Reihenfolge hier ist die der Größe, von groß nach klein, ohne Gleichstand.
export const TIERE = {
  baer: { name: ['der Bär', 'den Bären', 'dem Bären', 'er'], hoehe: 250, wesen: 'gemütlich, gutmütig, hat immer Hunger', mag: 'Honigkekse' },
  dino: { name: ['der Dino', 'den Dino', 'dem Dino', 'er'], hoehe: 232, wesen: 'stürmisch, fröhlich, will alles gleich ausprobieren', mag: 'rutschen' },
  fuchs: { name: ['der Fuchs', 'den Fuchs', 'dem Fuchs', 'er'], hoehe: 215, wesen: 'neugierig, hat Einfälle, schaut genau hin', mag: 'Rätsel' },
  hase: { name: ['der Hase', 'den Hasen', 'dem Hasen', 'er'], hoehe: 200, wesen: 'flink, ungeduldig, redet schnell', mag: 'Möhren' },
  katze: { name: ['die Katze', 'die Katze', 'der Katze', 'sie'], hoehe: 185, wesen: 'ruhig, selbstständig, beobachtet erst', mag: 'Sonne' },
  eichhoernchen: { name: ['das Eichhörnchen', 'das Eichhörnchen', 'dem Eichhörnchen', 'es'], hoehe: 170, wesen: 'emsig, sammelt alles, vergisst, wo es liegt', mag: 'Nüsse' },
  igel: { name: ['der Igel', 'den Igel', 'dem Igel', 'er'], hoehe: 156, wesen: 'bedächtig, genau, mag Ordnung', mag: 'Äpfel' },
  frosch: { name: ['der Frosch', 'den Frosch', 'dem Frosch', 'er'], hoehe: 140, wesen: 'fröhlich, unbekümmert, liebt Wasser', mag: 'den Teich' },
  maus: { name: ['die Maus', 'die Maus', 'der Maus', 'sie'], hoehe: 125, wesen: 'klein und mutig, fragt nach', mag: 'Käse' },
  smiley: { name: ['das Smiley', 'das Smiley', 'dem Smiley', 'es'], hoehe: 110, wesen: 'lacht gern, immer gut gelaunt, trägt eine schwarze Sonnenbrille', mag: 'Witze' },
};
export const WAHL = Object.keys(TIERE);
export const GROESSE = WAHL; // von groß nach klein
// Von schwer nach leicht. Der Hase ist größer als die Katze, aber leichter.
export const GEWICHT = ['baer', 'dino', 'fuchs', 'katze', 'hase', 'igel', 'eichhoernchen', 'frosch', 'maus', 'smiley'];

export const groesser = (a, b) => GROESSE.indexOf(tier(a)) < GROESSE.indexOf(tier(b));
export const schwerer = (a, b) => GEWICHT.indexOf(tier(a)) < GEWICHT.indexOf(tier(b));

const besetzung = { tier: 'dino' };

// Legt fest, welches Tier der Spieler ist. Gilt, bis es neu gesetzt wird.
export function besetze(wahl = 'dino') {
  if (!TIERE[wahl]) throw new Error(`Dieses Tier steht nicht zur Wahl: ${wahl}`);
  besetzung.tier = wahl;
}

// Das Tier hinter einer Figur: für den Spieler das gewählte, sonst die Figur selbst.
export function tier(figur) {
  return figur === SPIELER ? besetzung.tier : figur;
}

// Eine Tabelle je Tier bekommt einen Eintrag für den Spieler, der dem gewählten Tier folgt. Er zählt nicht
// mit, wenn jemand die Tabelle aufzählt.
export function mitSpieler(tabelle) {
  return Object.defineProperty(tabelle, SPIELER, { get: () => tabelle[besetzung.tier], enumerable: false, configurable: true });
}

// Alle Tiere außer dem des Spielers: die Gäste und Nebenfiguren.
export const andere = () => WAHL.filter((t) => t !== besetzung.tier);

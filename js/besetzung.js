// Die zwanzig Figuren der Eulentour (docs/spielwelt.md): die Eule, neun Tiere und zehn Smileys. Die Eule
// führt. Von den neunzehn anderen wählen die Eltern eine als Figur des Spielers; die übrigen kommen überall vor,
// als Gast oder als Nebenfigur. Die Smileys sind keine Tiere, laufen im Code aber wie welche.
// Rein: kein DOM, kein Speicher.

// Unter diesem Namen läuft die Figur des Spielers durch alle Skripte. Welches Tier dahinter steht, sagt die
// Besetzung. So kann auch der Dino Gast sein, wenn der Spieler ein anderes Tier ist.
export const SPIELER = 'ich';

// name: wer, wen, wem, Fürwort. hoehe: wie hoch das Tier in der Zeichnung steht (Dino = 232).
// Die Reihenfolge hier ist die der Größe, von groß nach klein. Die Tiere sind alle verschieden groß; die zehn
// Smileys kommen danach und sind alle gleich groß (Hüte zählen nicht).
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
  koenigin: { name: ['die Königin', 'die Königin', 'der Königin', 'sie'], hoehe: 110, wesen: 'vornehm, winkt gern, trägt eine goldene Krone', mag: 'Kuchen' },
  koch: { name: ['der Koch', 'den Koch', 'dem Koch', 'er'], hoehe: 110, wesen: 'hat immer Hunger, kostet alles, hat einen dicken Schnurrbart', mag: 'Suppe' },
  zauberer: { name: ['der Zauberer', 'den Zauberer', 'dem Zauberer', 'er'], hoehe: 110, wesen: 'vergesslich, zaubert Sachen weg und findet sie nicht wieder', mag: 'Zaubertricks' },
  clown: { name: ['der Clown', 'den Clown', 'dem Clown', 'er'], hoehe: 110, wesen: 'albern, bunt, stolpert über seine großen Schuhe', mag: 'Purzelbäume' },
  schlafmuetze: { name: ['die Schlafmütze', 'die Schlafmütze', 'der Schlafmütze', 'sie'], hoehe: 110, wesen: 'immer müde, gähnt viel, trägt eine Zipfelmütze', mag: 'Kissen' },
  sportlerin: { name: ['die Sportlerin', 'die Sportlerin', 'der Sportlerin', 'sie'], hoehe: 110, wesen: 'flink, rennt überall hin, hat eine Pfeife um den Hals', mag: 'Fußball' },
  pirat: { name: ['der Pirat', 'den Piraten', 'dem Piraten', 'er'], hoehe: 110, wesen: 'abenteuerlustig, hat eine Augenklappe, sammelt Schätze', mag: 'Gold' },
  taucherin: { name: ['die Taucherin', 'die Taucherin', 'der Taucherin', 'sie'], hoehe: 110, wesen: 'leise, staunt über alles, hat Taucherbrille und Schnorchel', mag: 'Fische' },
  astronautin: { name: ['die Astronautin', 'die Astronautin', 'der Astronautin', 'sie'], hoehe: 110, wesen: 'mutig, zählt gern rückwärts, trägt einen Helm aus Glas', mag: 'Sterne' },
};
// Die zehn Smileys. Sie sind gleich groß, aber verschieden schwer.
export const SMILEYS = ['smiley', 'koenigin', 'koch', 'zauberer', 'clown', 'schlafmuetze', 'sportlerin', 'pirat', 'taucherin', 'astronautin'];
export const WAHL = Object.keys(TIERE);
export const GROESSE = WAHL; // von groß nach klein; die Smileys am Ende sind gleich groß
// Von schwer nach leicht, ohne Gleichstand. Der Hase ist größer als die Katze, aber leichter. Von den Smileys
// ist der Koch am schwersten und die Astronautin am leichtesten: Sie schwebt fast.
export const GEWICHT = ['baer', 'dino', 'fuchs', 'katze', 'hase', 'igel', 'eichhoernchen', 'frosch', 'maus',
  'koch', 'pirat', 'koenigin', 'zauberer', 'clown', 'sportlerin', 'schlafmuetze', 'smiley', 'taucherin', 'astronautin'];

// Größer heißt: in der Zeichnung höher. Zwei Smileys sind gleich groß, keins ist größer.
export const groesser = (a, b) => TIERE[tier(a)].hoehe > TIERE[tier(b)].hoehe;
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

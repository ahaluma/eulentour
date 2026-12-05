// Die Uhr der Schule (docs/schule.md#zeit-und-pausen): wie lange heute schon Schule war, wann Pause ist und wann
// die Schulzeit des Tages um ist. Rein: Der Tag und die vergangene Zeit kommen von außen.

const MINUTE = 60000;
// Zehn Minuten arbeiten, fünf Minuten Pause, immer wieder: Pause ist in Minute 10 bis 15, 25 bis 30, 40 bis 45 …
export const ARBEIT_MS = 10 * MINUTE, PAUSE_MS = 5 * MINUTE, TAKT_MS = ARBEIT_MS + PAUSE_MS;
// Wie lange ein Schulkind am Tag in der Schule sein darf; die Eltern stellen es ein, höchstens drei Stunden.
export const SCHULZEIT = [30, 60, 90, 120, 150, 180], SCHULZEIT_START = 60;
// Zwischen zwei Takten der Uhr zählt höchstens so viel: Schläft das Gerät, zählt die Zeit nicht als Schule.
export const LUECKE_MS = 5000;

export const schulzeitText = (min) => (min % 60 ? (min < 60 ? `${min} Min.` : `${Math.floor(min / 60)}½ Std.`) : `${min / 60} Std.`);
export const proTag = (schule) => (SCHULZEIT.includes(schule?.proTag) ? schule.proTag : SCHULZEIT_START);

// Der Tag nach der Uhr des Geräts, etwa 2026-12-05.
export const tagVon = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Die Schulzeit von heute; an einem neuen Tag beginnt sie bei null.
export function heute(schule, tag) {
  if (schule.zeit?.tag !== tag) schule.zeit = { tag, ms: 0 };
  return schule.zeit;
}

// Vergangene Zeit dazuzählen. Liefert die Schulzeit von heute in ms.
export function zaehle(schule, tag, ms) {
  const z = heute(schule, tag);
  z.ms += Math.max(0, Math.min(ms, LUECKE_MS));
  return z.ms;
}

export const istPause = (ms) => ms % TAKT_MS >= ARBEIT_MS;
// Wie lange es bis zur nächsten Pause dauert, oder wie lange die Pause noch geht.
export const bisPause = (ms) => (istPause(ms) ? 0 : ARBEIT_MS - (ms % TAKT_MS));
export const pauseNoch = (ms) => (istPause(ms) ? TAKT_MS - (ms % TAKT_MS) : 0);
// Ist die Schulzeit für heute um? grenze in Minuten; ohne Grenze (Eltern) nie.
export const zeitUm = (ms, grenze) => Boolean(grenze) && ms >= grenze * MINUTE;
export const restHeute = (schule, tag) => Math.max(0, proTag(schule) * MINUTE - heute(schule, tag).ms);

// 4:05 für vier Minuten und fünf Sekunden.
export const uhrText = (ms) => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

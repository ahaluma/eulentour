// Mehrere tun etwas zur selben Zeit: gehen, essen, wegräumen. Jeder beginnt einen Augenblick nach dem
// vorigen, damit es nicht wie ein Uhrwerk aussieht. Gesprochen wird darin nie, denn Sätze überlagern sich nicht.
export const VERSATZ_MS = 160;

export function zugleich(b, liste, tu, versatz = VERSATZ_MS) {
  return Promise.all([...liste].map(async (x, i) => {
    if (i && versatz) await b.pause(i * versatz);
    return tu(x, i);
  }));
}

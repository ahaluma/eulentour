// Warum die Eule nachprüft (docs/sprache.md, „Warum die Eule nachprüft“). Die Eule ist keine Lehrerin. Sie will
// es nur gern ganz sicher wissen, seit sie einmal ein Ei in ihrem Nest übersehen hat. Den Grund erzählt sie selten
// und nie direkt nach einem Fehler des Kindes, sonst würde er zur Moral:
//   - die Nestgeschichte einmal, am ersten Morgen,
//   - nach einem eigenen Verzählen beim ersten Mal, danach höchstens bei jedem fünften,
//   - wenn ein ungeduldiger Gast fragt, warum sie prüft, einmal je Gast.
// Höchstens einmal am Tag, und erst, wenn das Kind die Geschichte kennt. Rein: Der Stand liegt in
// stand.welt.gruendlich und bleibt auf dem Gerät.

// Gäste, die nicht gern warten (docs/spielwelt.md): Sie fragen, warum die Eule nachprüft.
export const UNGEDULDIG = ['hase', 'dino', 'clown'];
// Nach dem ersten Mal sagt die Eule ihren Grund nach einem eigenen Verzählen erst wieder beim fünften.
export const VERZAEHLT_ABSTAND = 5;

export function gedaechtnis(stand) {
  stand.welt ??= {};
  stand.welt.gruendlich ??= { geschichte: null, verzaehlt: { gesagt: false, seit: 0 }, gaeste: [], zuletzt: null };
  return stand.welt.gruendlich;
}

const heute = (stand) => stand.tag?.datum ?? null;
const heuteSchon = (g, stand) => g.zuletzt != null && g.zuletzt === heute(stand);
const merke = (g, stand) => { g.zuletzt = heute(stand) ?? true; };

// Am Morgen: Kennt das Kind die Nestgeschichte noch nicht, erzählt die Eule sie jetzt. true heißt: erzählen.
export function erzaehltGeschichte(stand) {
  const g = gedaechtnis(stand);
  if (g.geschichte) return false;
  g.geschichte = heute(stand) ?? true;
  merke(g, stand);
  return true;
}

// Die Eule hat sich verzählt und merkt es. true heißt: Sie sagt, warum sie lieber zweimal zählt.
export function sagtGrundNachIrrtum(stand) {
  const g = gedaechtnis(stand), v = g.verzaehlt;
  const dran = g.geschichte && !heuteSchon(g, stand) && (!v.gesagt || v.seit + 1 >= VERZAEHLT_ABSTAND);
  if (!dran) { v.seit += 1; return false; }
  Object.assign(v, { gesagt: true, seit: 0 });
  merke(g, stand);
  return true;
}

// Die Eule will etwas prüfen, und ein Gast ist dabei. true heißt: Der Gast fragt, warum.
export function gastFragt(stand, gast) {
  const g = gedaechtnis(stand);
  if (!gast || !UNGEDULDIG.includes(gast) || g.gaeste.includes(gast) || !g.geschichte || heuteSchon(g, stand)) return false;
  g.gaeste.push(gast);
  merke(g, stand);
  return true;
}

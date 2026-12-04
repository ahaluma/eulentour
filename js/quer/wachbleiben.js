// Der Bildschirm bleibt an, solange gespielt wird. Ein Kind hört oft lange zu und tippt nicht. Ohne das
// dunkelt das Gerät nach seiner Sperrzeit ab und geht aus; dann steht das Spiel, bis jemand tippt.
// Die Screen Wake Lock API gibt die Sperre frei, sobald die Seite unsichtbar wird. Kommt sie zurück und
// soll der Bildschirm noch an bleiben, holt wach() sie neu. Ohne die API geschieht nichts.
export class Wachhalter {
  constructor(nav = globalThis.navigator, doc = globalThis.document) {
    this.nav = nav;
    this.doc = doc;
    this.gewollt = false;
    this.sperre = null;
    doc?.addEventListener?.('visibilitychange', () => {
      if (this.gewollt && doc.visibilityState === 'visible') this.hole();
    });
  }

  get geht() { return Boolean(this.nav?.wakeLock?.request); }

  // Ab jetzt bleibt der Bildschirm an.
  wach() {
    this.gewollt = true;
    return this.hole();
  }

  // Ab jetzt darf das Gerät wieder abdunkeln.
  async frei() {
    this.gewollt = false;
    const s = this.sperre;
    this.sperre = null;
    await s?.release?.().catch(() => {});
  }

  async hole() {
    if (!this.geht || (this.sperre && !this.sperre.released)) return;
    if (this.doc && this.doc.visibilityState !== 'visible') return;
    try {
      const s = await this.nav.wakeLock.request('screen');
      if (!this.gewollt) { await s.release().catch(() => {}); return; }
      this.sperre = s;
      s.addEventListener?.('release', () => { if (this.sperre === s) this.sperre = null; });
    } catch {
      // Abgelehnt (etwa Energiesparmodus): Dann dunkelt das Gerät eben ab wie bisher.
    }
  }
}

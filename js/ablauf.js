// Ablauf eines Vorhabens in der neuen Welt (docs/umsetzung.md 5.7, Paket 1a). Die Szene bleibt über alle
// Schritte stehen; die Eule macht ihre Schritte laut, das Kind seine. Ein Fehler hat erst eine Folge in der
// Welt, dann, wenn erreichbar, eine Folgefrage, dann einen zweiten Versuch, dann zerlegt die Eule, zuletzt
// löst sie (D5). Zuhören, Stille und Hilfe kommen aus js/antwort.js wie im alten Prototyp.
import { Zuhoeren, STILLE, zweiterVersuch } from './antwort.js';
import { Abbruch } from './buehne.js';
import { werte, merkeVorgemacht, brauchtVormachen, istOffen, istGemeistert, schluessel } from './lernstand.js';
import { neueEinstufung } from './einstufung.js';
import { merkeVorhaben } from './tageszustand.js';

export const LUST_SATZ = 'Machst du mit?';

// Spielt ein Vorhaben. Eingaben:
//   inhalt, stand, tag   wie überall; gewertet wird mit sitzung = tag.datum
//   vorhaben             das Vorhaben aus inhalt/welt.js
//   rollen               das Ergebnis von rollen() aus js/weltwahl.js (Reihenfolge, wer, raum)
//   buehne, eule         die Bühne und die Eule
//   baue(schrittId, ctx) baut einen Schritt (js/vorhaben/index.js, 5.2)
//   szene                der Eintrag des Vorhabens im Code: { aufbau, anlass, ende, offen: { id: fn } }
//   gewaender            die gebauten Gewänder, für „zwei Gewänder“ (D3); ohne Angabe gilt eins
//   sichere, jetzt, zufall, kind (Bild des Kindes), figurId
//   lauf                 der Lauf aus waehleVorhaben (Anlass, Gäste, Raum, Reihenfolge); steht in lage.lauf
// Liefert { ende: 'fertig' | 'pause' | 'weg', ergebnisse: [{ schritt, key, perspektive, r, art, folge }] }.
export async function spieleVorhaben(eingaben) {
  return new Ablauf(eingaben).spiele();
}

export class Ablauf extends Zuhoeren {
  constructor({ inhalt, stand, tag, vorhaben, rollen, buehne, eule, baue, szene = {}, gewaender, sichere = () => {}, jetzt = () => Date.now(), zufall = Math.random, kind = '', figurId = null, lauf = null }) {
    super();
    Object.assign(this, { inhalt, stand, tag, vorhaben, rollen, eule, baue, szene, gewaender, sichere, jetzt, zufall, kind, figurId });
    this.s = buehne;
    this.raus = null;
    // Die Lage gehört dem Vorhaben: aufbau richtet sie ein, wirkung schreibt hinein, was jetzt gilt (5.2).
    this.lage = { lauf, raum: rollen.raum, schritte: rollen.schritte.map((x) => x.id), figurId };
    this.ergebnisse = [];
    // In der neuen Welt gilt ein zweites Tippen auf die Eule als Bitte um Hilfe (5.7, Schritt 4.2).
    this.zweiterRufHilft = true;
    this.s.beiKarte = () => this.verlasse('weg');
  }

  async spiele() {
    const { s, eule: e, szene, lage, tag } = this;
    try {
      await szene.aufbau?.(s, e, lage, tag);
      if (this.raus) return this.schluss();
      await szene.anlass?.(s, e, lage, tag);
      if (this.raus) return this.schluss();
      const zuschauen = (await this.fragLust()) === false;
      s.raeumeAntworten?.();
      if (this.raus) return this.schluss();
      // Am allerersten Tag (D11): Die Einstufung kommt als Bitten der Eule vor dem ersten Schritt.
      if (!zuschauen && szene.einstufung && !this.stand.profil.eingestuft) await this.stufeEin();
      if (this.raus) return this.schluss();
      const offen = this.vorhaben.offen ?? [];
      for (const schritt of this.rollen.schritte) {
        if (zuschauen || schritt.wer === 'eule') await this.euleMacht(schritt);
        else await this.kindMacht(schritt);
        s.raeumeAntworten?.();
        if (this.raus) return this.schluss();
        for (const o of offen.filter((x) => x.nach === schritt.id)) await this.offenerTeil(o);
        if (this.raus) return this.schluss();
      }
      // Offene Teile ohne festen Platz kommen nach dem letzten Schritt.
      for (const o of offen.filter((x) => !x.nach)) await this.offenerTeil(o);
      if (this.raus) return this.schluss();
      await szene.ende?.(s, e, lage, tag);
    } catch (fehler) {
      if (!(fehler instanceof Abbruch)) throw fehler;
      this.raus ??= 'weg';
    }
    return this.schluss();
  }

  // Nach dem Lauf, auch nach einem Abbruch: Was gewertet ist, kommt in den Tag (D12: danach nichts mehr).
  schluss() {
    merkeVorhaben(this.tag, this.vorhaben, this.ergebnisse);
    this.sichere();
    const ende = this.raus == null ? 'fertig' : this.raus === 'pause' ? 'pause' : 'weg';
    return { ende, ergebnisse: this.ergebnisse };
  }

  // Die heutige Lust-Frage (E34), einmal je Vorhaben. Ohne Antwort geht es weiter.
  async fragLust() {
    const { s, eule: e } = this;
    await e.sag(LUST_SATZ);
    if (this.raus) return null;
    const genug = setTimeout(() => s.wartend?.abbrechen(), STILLE.frage);
    let lust = null;
    try {
      lust = await s.jaNein();
    } catch (fehler) {
      if (!(fehler instanceof Abbruch)) throw fehler;
    }
    clearTimeout(genug);
    if (this.raus) return null;
    if (lust === false) await e.sag('Dann mache ich es, und du schaust zu.');
    return lust;
  }

  // Einstufung wie Spiel.stufeEin im alten Prototyp: erst macht die Eule einmal vor, dann „Gib mir n Kekse“
  // in steigenden Räumen, dann „Wer hat mehr?“. Jede Frage einmal, ohne zweiten Versuch und ohne Wertung;
  // was das Kind kann, trägt neueEinstufung in den Lernstand ein. szene.einstufung nennt zu jeder Frage
  // den Schritt, der sie baut.
  async stufeEin() {
    const { s, eule: e, szene } = this;
    const einstufung = neueEinstufung(this.inhalt, this.stand);
    const schritt = (frage) => ({ id: szene.einstufung[frage], frage, wer: 'kind' });
    const vor = this.baue(szene.einstufung['Z5·Ma'], this.ctx(schritt('Z5·Ma'), { raum: 3, n: 2, vormachen: true }));
    await vor.eule(s, e);
    if (this.raus) return;
    await e.sag('Jetzt du.');
    while (!einstufung.fertig && !this.raus) {
      const n = einstufung.naechste();
      const q = this.baue(szene.einstufung[n.frage], this.ctx(schritt(n.frage), { raum: n.raum, n: n.n }));
      await q.vor(s, e);
      if (this.raus) return;
      this.geholfen = false;
      this.hilfeGegeben = null;
      this.fuehreEin(q);
      const ok = await this.hoereAntwort(q);
      if (ok === null || this.raus) return;
      if (ok) await q.folge(s, e, { ok: true, wahl: this.wahl });
      else await q.loese(s, e);
      s.raeumeAntworten?.();
      if (this.raus) return;
      einstufung.antwort(ok && !this.geholfen); // mit Hilfe gilt hier als noch nicht gekonnt
    }
    if (this.raus) return;
    this.stand.profil.eingestuft = true;
    this.sichere();
  }

  // Der Kontext, mit dem ein Schritt gebaut wird (5.2).
  ctx(schritt, mehr = {}) {
    return {
      frage: schritt.frage, raum: this.rollen.raum, wer: schritt.wer, lage: this.lage, tag: this.tag,
      zufall: this.zufall, kind: this.kind, figurId: this.figurId, fehlerDerEule: Boolean(schritt.fehlerDerEule), ...mehr,
    };
  }

  // Ein Schritt der Eule: beim ersten Mal ausführlich, später knapp (gezeigt.schritte zählt mit).
  async euleMacht(schritt) {
    const gezeigt = ((this.stand.profil.gezeigt ??= {}).schritte ??= {});
    const mal = gezeigt[schritt.id] ?? 0;
    const q = this.baue(schritt.id, this.ctx({ ...schritt, wer: 'eule' }, { ausfuehrlich: mal === 0 }));
    await q.eule(this.s, this.eule);
    if (this.raus) return;
    q.wirkung?.(this.lage, { ok: true, eule: true });
    gezeigt[schritt.id] = mal + 1;
  }

  // Ein Schritt des Kindes (5.7, Schritt 4).
  async kindMacht(schritt) {
    const { s, eule: e, stand } = this;
    const perspektive = schritt.frage.split('·')[1];
    // 4.1 Vormachen: die Eule macht denselben Schritt einmal mit anderen Zahlen als ihre eigene Tat (E31).
    if (schritt.vormachen && schritt.art !== 'frei' && brauchtVormachen(stand, schritt.key)) {
      const vor = this.baue(schritt.id, this.ctx({ ...schritt, wer: 'eule' }, { vormachen: true, ausfuehrlich: true }));
      await vor.eule(s, e);
      if (this.raus) return;
      merkeVorgemacht(stand, schritt.key);
      this.sichere();
      await e.sag('Jetzt du.');
      if (this.raus) return;
    }
    // 4.2 Die Bitte, dann zuhören.
    const q = this.baue(schritt.id, this.ctx(schritt));
    await q.vor(s, e);
    if (this.raus) return;
    this.geholfen = false;
    this.hilfeGegeben = null;
    this.fuehreEin(q);
    const erster = await this.hoereAntwort(q);
    if (erster === null || this.raus) return;
    // Hilfe vor dem ersten Versuch: nicht gewertet (D5). Frei: nie gewertet.
    const zaehlt = !this.geholfen && schritt.art !== 'frei';
    const wahl = this.wahl;
    await q.folge(s, e, { ok: erster, wahl, fehlerDerEule: Boolean(schritt.fehlerDerEule) });
    if (this.raus) return;
    if (erster) {
      // 4.3 Richtig.
      q.wirkung?.(this.lage, { ok: true, wahl });
      if (zaehlt) this.werte(schritt, perspektive, true);
      return;
    }
    // 4.4 Falsch: der erste Versuch zählt immer. Die Art steht erst fest, wenn klar ist, wie es weiterging.
    // Eine Folgefrage gibt es nur, wenn die Welt sie gerade stellt (q.mitFolge, freiwillig): Bei zu vielen
    // Tellern fehlt nichts, also fragt niemand „Wie viele fehlen noch?“.
    const folge = (q.mitFolge?.(this.lage) ?? true) ? this.folgefrage(schritt) : null;
    if (folge) {
      if (zaehlt) this.werte(schritt, perspektive, false);
      const gut = await this.stelleFolgefrage(folge);
      if (this.raus) return;
      if (!(gut && (q.stimmt?.(this.lage) ?? true))) await q.loese(s, e);
      if (!this.raus) q.wirkung?.(this.lage, { ok: true, geloest: true });
      return;
    }
    let art = 'h';
    if (zweiterVersuch(q)) {
      const zweiter = await this.nochEinmal(q, { weg: q.alle ? null : wahl });
      if (zweiter === null || this.raus) return;
      if (zweiter && !this.geholfen) art = 'k';
      if (!zweiter) {
        // Hilfestufe 3: zerlegen, dritter Versuch mit Hilfe.
        await q.zerlege(s, e);
        if (this.raus) return;
        const dritter = await this.hoereAntwort(q, { weg: q.alle ? null : this.wahl, hilfe: true });
        if (dritter === null || this.raus) return;
        if (!dritter) await q.loese(s, e);
        else await q.folge(s, e, { ok: true, wahl: this.wahl });
      } else await q.folge(s, e, { ok: true, wahl: this.wahl });
    } else {
      // Bei zwei Möglichkeiten wäre ein zweiter Versuch nur das Gegenteil: die Eule löst (Hilfestufe 4).
      await q.loese(s, e);
    }
    if (this.raus) return;
    q.wirkung?.(this.lage, { ok: true, geloest: art === 'h' });
    if (zaehlt) this.werte(schritt, perspektive, false, art);
  }

  // Zweiter Versuch am selben Schritt: Bei einer Handlung richtet vor die Lage neu ein, bei Karten bleiben sie.
  async nochEinmal(q, { weg }) {
    const { s, eule: e } = this;
    s.eulenkopf?.('schaut');
    if (q.form === 'H') {
      await e.sag('Noch mal!');
      if (this.raus) return null;
      await q.vor(s, e);
    } else await e.sag(q.alle ? 'Schau noch mal. Zwei sind gleich.' : 'Schau noch mal.');
    if (this.raus) return null;
    return this.hoereAntwort(q, { weg });
  }

  // Die Folgefrage eines Schritts, wenn das Kind ihre Fähigkeit erreicht: offen oder gemeistert, im Raum des
  // Laufs, und nicht heute schon in einem anderen Gewand gewertet. Liefert { id, frage, key } oder null.
  folgefrage(schritt) {
    const { inhalt, stand, tag, vorhaben, rollen } = this;
    const id = inhalt.schritt[schritt.id]?.folge;
    const s = id ? inhalt.schritt[id] : null;
    if (!s) return null;
    for (const frage of s.fragen) {
      const f = inhalt.faehigkeit[frage.split('·')[0]];
      if (f.zahlenraeume.length && !f.zahlenraeume.includes(rollen.raum)) continue;
      const key = schluessel(f.id, f.zahlenraeume.length ? rollen.raum : null);
      if (!istOffen(inhalt, stand, key) && !istGemeistert(stand, key)) continue;
      if (tag.geuebt?.[f.id] && tag.geuebt[f.id] !== vorhaben.gewand) continue;
      return { id, frage, key };
    }
    return null;
  }

  // Hilfestufe 2: die Folgefrage als eigener Schritt, normal gewertet für ihre eigene Fähigkeit.
  async stelleFolgefrage(folge) {
    const { s, eule: e } = this;
    const schritt = { id: folge.id, wer: 'kind', frage: folge.frage, key: folge.key, art: 'folge' };
    const q = this.baue(folge.id, this.ctx(schritt));
    await q.vor(s, e);
    if (this.raus) return null;
    this.geholfen = false;
    this.hilfeGegeben = null;
    const ok = await this.hoereAntwort(q);
    if (ok === null || this.raus) return null;
    const zaehlt = !this.geholfen;
    await q.folge(s, e, { ok, wahl: this.wahl });
    if (this.raus) return null;
    if (ok) q.wirkung?.(this.lage, { ok: true, wahl: this.wahl });
    else await q.loese(s, e);
    if (zaehlt) this.werte(schritt, folge.frage.split('·')[1], ok, undefined, true);
    return ok;
  }

  // Ein offener Teil: Jede Antwort gilt, die Eule nimmt sie mit einem Satz auf (5.7, Schritt 5).
  async offenerTeil(o) {
    const fn = this.szene.offen?.[o.id];
    if (fn) await fn(this.s, this.eule, this.lage);
  }

  werte(schritt, perspektive, richtig, art, folge = false) {
    const { inhalt, stand, tag, vorhaben } = this;
    werte(inhalt, stand, {
      key: schritt.key, perspektive, richtig, sitzung: tag.datum, jetzt: this.jetzt(),
      probe: schritt.art === 'probe', gewand: vorhaben.gewand, art, gebaut: this.gewaender,
    });
    this.ergebnisse.push({ schritt: schritt.id, key: schritt.key, perspektive, r: richtig ? 1 : 0, art, folge });
    this.sichere();
  }
}

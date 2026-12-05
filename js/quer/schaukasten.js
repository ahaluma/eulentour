// Der Schaukasten unter ?quer=buehne (docs/architektur.md): jede Figur, jede Geste, jedes Ding, jeder
// Knopf und je Figur ein Probesatz in ihrer Stimme. Er benutzt nur die Schnittstelle der Bühne.
// ?zeige=dinge startet eine Vorführung gleich, für Bildschirmfotos.
import { GESTEN } from './buehne.js';
import { FIGUREN } from './figuren.js';
import { zahlBild, daumenBild, dingImBild } from './dinge.js';
import { wiese } from './kulissen/wiese.js';
import { warte } from './werkzeug.js';
import { figurName, gross } from '../sprache.js';

// Zwanzig Figuren passen nicht in eine Reihe. Der Schaukasten zeigt sie auf vier Seiten (?tiere=2 bis 4), jeweils
// mit der Eule.
export const SEITEN = [['dino', 'hase', 'baer', 'igel', 'fuchs'], ['katze', 'eichhoernchen', 'frosch', 'maus', 'smiley'],
  ['koenigin', 'koch', 'zauberer', 'clown', 'schlafmuetze'], ['sportlerin', 'pirat', 'taucherin', 'astronautin']];
export const ALLE = ['eule', ...SEITEN.flat()];
const ARTEN = ['teller', 'becher', 'loeffel'];

// Je Figur derselbe kurze Satz, damit man die Stimmen nebeneinander hört.
export const probesatz = (wer) => `Ich bin ${figurName(wer)}. Ich habe einen Keks.`;
const GESTE_NAME = { nicken: 'Nicken', huepfen: 'Hüpfen', stutzen: 'Stutzen', winken: 'Winken', kauen: 'Kauen', denken: 'Denken' };
const TEILE = { stimmen: 'Stimmen', gesten: 'Gesten', dinge: 'Dinge', knoepfe: 'Knöpfe', karten: 'Karten', tippen: 'Tippen', ziehen: 'Ziehen' };
const LANG = 600000; // im Schaukasten wartet die Bühne lange auf die Hand

export class Schaukasten {
  constructor(rahmen) {
    this.r = rahmen;
    const n = Number(new URLSearchParams(location.search).get('tiere'));
    this.seite = Number.isInteger(n) && n >= 1 && n <= SEITEN.length ? n - 1 : 0;
    this.da = ['eule', ...SEITEN[this.seite]];
    this.b = rahmen.buehne;
    // Ein Papierknopf neben dem Ton öffnet die Liste der Vorführungen. So bleibt die Szene frei.
    this.leiste = document.createElement('div');
    this.leiste.id = 'schau';
    this.leiste.innerHTML = `<button class="papier" id="schauKnopf" aria-expanded="false">Zeigen</button>
      <div id="schauListe" hidden>${Object.entries(TEILE).map(([id, name]) => `<button data-teil="${id}" aria-pressed="false">${name}</button>`).join('')}<a href="?quer=buehne&tiere=${((this.seite + 1) % SEITEN.length) + 1}">Andere Figuren</a></div>`;
    rahmen.wurzel.append(this.leiste);
    this.knopf = this.leiste.querySelector('#schauKnopf');
    this.liste = this.leiste.querySelector('#schauListe');
    this.knopf.onclick = () => this.klappe(this.liste.hidden);
    for (const k of this.liste.querySelectorAll('button')) k.onclick = () => this.zeige(k.dataset.teil);
    this.baue();
    const gleich = new URLSearchParams(location.search).get('zeige');
    if (TEILE[gleich]) this.zeige(gleich);
  }

  // Die Eule und die Tiere dieser Seite in der Reihe, volle Tabletts und die Dose.
  baue() {
    const b = this.b;
    b.zeigeStation(wiese);
    b.setzeFigur('eule', 'eule');
    const [erstes, ...gaeste] = SEITEN[this.seite];
    b.setzeFigur(erstes, 'spieler');
    gaeste.forEach((g, i) => b.setzeFigur(g, i));
    for (const art of ARTEN) b.stelleVorrat(art, 6);
    b.stelleVorrat('keks', 12);
    if (FIGUREN.length !== ALLE.length) throw new Error('Der Schaukasten zeigt nicht alle Figuren.');
  }

  klappe(auf) {
    this.liste.hidden = !auf;
    this.knopf.setAttribute('aria-expanded', String(auf));
  }

  async zeige(teil) {
    this.nr = (this.nr ?? 0) + 1;
    const nr = this.nr;
    this.b.eingabe.warter?.(null); // eine wartende Eingabe endet, die alte Vorführung hört auf
    await this.fertig;
    if (nr !== this.nr) return;
    for (const k of this.liste.children) k.setAttribute('aria-pressed', String(k.dataset.teil === teil));
    this.knopf.textContent = TEILE[teil];
    this.klappe(false);
    this.baue();
    this.fertig = this[teil](() => nr === this.nr).catch((e) => console.error(e)).then(() => {
      if (nr !== this.nr) return;
      this.b.raeumeAntworten();
    });
    await this.fertig;
  }

  spricht(wer) {
    return wer === 'eule' ? this.b.sag(probesatz(wer)) : this.b.gastSagt(wer, probesatz(wer), dingImBild('keks'));
  }

  // Erst sprechen alle der Reihe nach. Danach ist jede Figur ein Knopf: antippen, und sie spricht.
  async stimmen(noch) {
    const b = this.b;
    for (const wer of this.da) {
      if (!noch()) return;
      await this.spricht(wer);
      await warte(300);
    }
    b.stille();
    while (noch()) {
      const wer = await b.tippe(this.da.map((f) => ({ ort: f, wert: f })), { ms: LANG });
      if (!noch() || typeof wer !== 'string') return;
      await this.spricht(wer);
    }
  }

  async gesten(noch) {
    const b = this.b;
    for (const art of GESTEN) {
      if (!noch()) return;
      b.zeigeBlase('eule', GESTE_NAME[art]);
      await Promise.all(this.da.map((f) => b.geste(f, art)));
      await warte(500);
    }
    b.zeigeBlase('eule', 'Hinschauen');
    for (const ziel of ['fuchs', 'vorrat:teller', null]) {
      await Promise.all(this.da.filter((f) => f !== ziel).map((f) => b.schaue(f, ziel)));
      await warte(700);
    }
    b.stille();
  }

  // Holen, tragen, hinlegen, übrig lassen, zählen, zurückrutschen, wegräumen.
  async dinge(noch) {
    const b = this.b;
    for (const art of ARTEN) {
      if (!noch()) return;
      await b.fliegeZu('eule', `vorrat:${art}`);
      const stapel = [];
      for (let i = 0; i < (art === 'becher' ? 6 : 5); i += 1) stapel.push(await b.nimm('eule', art));
      await b.fliegeZu('eule', 'mitte');
      for (const [i, d] of stapel.entries()) await b.lege(d, this.da[i + 1] ? `platz:${this.da[i + 1]}` : 'uebrig');
      if (art === 'teller') await b.leuchte('platz:eule');
    }
    if (!noch()) return;
    await b.fliegeZu('eule', 'dose');
    await b.oeffne('dose');
    const kekse = [];
    for (const wer of [1, 2, 2, 3, 3, 3].map((i) => this.da[i])) {
      const k = await b.nimm('eule', 'keks');
      await b.lege(k, `platz:${wer}`);
      kekse.push(k);
    }
    await b.fliegeZu('eule', 'sitz:eule');
    await b.zaehleLaut(kekse.slice(3));
    if (!noch()) return;
    await b.lege(kekse[0], 'platz:igel');
    await b.rutscheZurueck(kekse[0]);
    await b.gastSagt('igel', 'Ich habe keinen Keks.', dingImBild('keks', true));
    await b.denkt('fuchs', 1500);
    await b.gastSagt('fuchs', 'Vier!', zahlBild(4));
    await b.gastSagt('baer', 'Das passt.', daumenBild(true));
    b.stille();
  }

  async knoepfe(noch) {
    const b = this.b;
    while (noch()) {
      const passt = await b.daumen({ ms: LANG });
      if (!noch() || typeof passt !== 'boolean') return;
      await warte(900);
      if ((await b.weiter({ ms: LANG, ruft: 2500 })) !== true || !noch()) return;
      await warte(600);
    }
  }

  async karten(noch) {
    const b = this.b;
    for (const zahlen of [[2, 3, 4], [1, 2], [4, 5, 6], [8, 9, 10]]) {
      const n = await b.karten(zahlen, { ms: LANG });
      if (!noch() || typeof n !== 'number') return;
      await warte(900);
    }
    b.raeumeAntworten();
  }

  // Jede Figur und jedes Tablett antippen: Was getroffen ist, leuchtet. Daneben und Figuren zählen auch.
  async tippen(noch) {
    const b = this.b;
    const ziele = [...this.da.map((f) => `platz:${f}`), ...ARTEN.map((a) => `vorrat:${a}`), 'dose'];
    while (noch()) {
      const wahl = await b.tippe(ziele, { ms: LANG });
      if (!noch() || wahl == null) return;
      if (typeof wahl === 'string') await b.leuchte(wahl);
      else if (wahl.figur) await b.geste(wahl.figur, 'huepfen');
      else b.zeigeBlase('eule', 'Daneben');
    }
  }

  // Kekse aus der Dose und Teller vom Tablett auf die Plätze ziehen oder tippen. Was liegt, lässt sich
  // danach zurück auf sein Tablett bringen.
  async ziehen(noch) {
    const b = this.b;
    await b.oeffne('dose');
    const liegt = [];
    while (noch()) {
      const quellen = [{ art: 'keks', von: 'dose' }, ...ARTEN.map((a) => ({ art: a, von: `vorrat:${a}` })), ...liegt];
      const ziele = [...this.da.map((f) => `platz:${f}`), ...ARTEN.map((a) => `vorrat:${a}`)];
      const zug = await b.ziehe(quellen, ziele, { ms: LANG });
      if (!noch() || zug == null) return;
      if (zug.daneben || zug.figur) {
        if (zug.figur) await b.geste(zug.figur, 'huepfen');
        continue;
      }
      const neu = typeof zug.ding === 'string';
      const ding = neu ? await b.nimm('eule', zug.ding).catch(() => null) : zug.ding;
      if (!ding) continue; // der Vorrat ist leer
      const art = ding.dataset.art, aufTablett = zug.ziel.startsWith('vorrat:');
      if (aufTablett && (art === 'keks' || zug.ziel !== `vorrat:${art}`)) {
        // falsches Tablett: Es rutscht zurück
        if (neu) await b.lege(ding, art === 'keks' ? 'dose' : `vorrat:${art}`);
        else await b.rutscheZurueck(ding);
        continue;
      }
      await b.lege(ding, zug.ziel, { von: zug.ort });
      const i = liegt.indexOf(ding);
      if (aufTablett && i >= 0) liegt.splice(i, 1);
      else if (!aufTablett && i < 0) liegt.push(ding);
      b.zeigeBlase('eule', `${gross(art === 'loeffel' ? 'Löffel' : art)}`);
    }
  }
}

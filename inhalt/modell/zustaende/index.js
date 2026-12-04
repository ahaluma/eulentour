// Zustandsmodelle aller Vorhaben: Zustand, Ereignisse mit Bedingung und Wirkung, Treffpunkte.
// Das Picknick hat ein eigenes Modell (picknick.js), die übrigen nutzen den Baustein ablauf.js.
import picknick from './picknick.js';
import kreuzung from './kreuzung.js';
import picknickwiese from './picknickwiese.js';
import spielplatz from './spielplatz.js';
import teich from './teich.js';
import bach from './bach.js';
import zuhause from './zuhause.js';
import ueberall from './ueberall.js';
import baumhaus from './baumhaus.js';

export default [...kreuzung, picknick, ...picknickwiese, ...spielplatz, ...teich, ...bach, ...zuhause, ...ueberall, ...baumhaus];

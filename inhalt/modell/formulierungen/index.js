// Alle Formulierungen, nach Bereichen in Dateien. Schlüssel: Familie (mit Teil) und Perspektive.
import zahlA from './zahl-a.js';
import zahlB from './zahl-b.js';
import muster from './muster.js';
import raum from './raum.js';
import groessen from './groessen.js';
import klasse from './erste-klasse.js';

export default { ...zahlA, ...zahlB, ...muster, ...raum, ...groessen, ...klasse };

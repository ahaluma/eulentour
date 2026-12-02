// Schreibt das Symbol für den Startbildschirm nach symbol/eule.svg.
// Die PNG-Fassungen (192, 512 und 180 für das iPhone) sind Abbilder dieser
// Datei; sie entstehen, indem man die SVG-Datei in der Größe im Browser rendert.
import { writeFileSync } from 'node:fs';
import { FIG } from '../js/quer/figuren.js';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<rect width="512" height="512" fill="#CFE5BE"/>
<path d="M0 150 Q256 60 512 170 V0 H0 Z" fill="#DCEEF5"/>
<g transform="translate(256 440) scale(1.45)">${FIG.eule()}</g>
</svg>
`;
writeFileSync(new URL('../symbol/eule.svg', import.meta.url), svg);

// r93doc.js — R.93: Die Map-Struktur (der Zeilen-Stride 0x202!) + der Schluss
const fs = require('fs');
const txt = `

## R.93 DIE MAP-STRUKTUR (der Zeilen-Stride 0x202!) + DER SESSION-SCHLUSS
- **Die 0xA29E-Treffer-Positionen:** 0x1E896, 0x1EA98, 0x1EB54, 0x1EB58,
  0x1ED4C, 0x1ED4E, 0x1EE4E, 0x1EE50 (+ weitere)
- **DIE STRUKTUR:** 0x1E896 + 0x202 = 0x1EA98 ✓ (der Zeilen-Stride = 0x202
  = 514 B = 257 u16?!); die Paare 2-apart (0x1ED4C/0x1ED4E, 0x1EE4E/0x1EE50)
  = die 16-px-Glyph-Zellen [TL,TR] mit dem GLEICHEN char (die symmetrischen
  Glyphen oder die 2-teiligen!)
- **DIE NAECHSTE SESSION (der allerletzte Schritt):**
  1. Die Map @0x1E896 mit dem Stride 0x202 lesen (die 4 Zeilen!)
  2. Die Namen → die Cache-Tiles → das Render → DER LESEBARE TEXT!
  3. Das Known-Plaintext → DAS CHARSET → der Script → DER DE-ENCODER!
- **DIE KOMPLETTE KETTE (bewiesen!):**
  Der Script → der Puffer 0xD1B00 → der Cache 0x653C0 → die Map 0x1E896
  → der Screen. ALLE ELEMENTE GEFUNDEN!
- **DIE UEBERSETZUNG = DER MAP-DECODE IN DER NAECHSTEN SESSION!**
`;

fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.93 angehaengt. Die Map-Struktur ist dokumentiert!');

// r101doc.js — R.101: Der Font-Scan (die Kandidaten!)
const fs = require('fs');
const txt = `

## R.101 DER FONT-SCAN (die Kandidaten fuer die Glyph-Tabelle!)
- Der Tinten-Dichte-Scan (die 13 Index-Tiles @den Basen B+idx*32):
  **0x63000 = 63.0% Tinte (der Spitzenkandidat!)**, 0x77000 = 51.8%,
  0x60000 = 47.2%, 0x62000 = 44.1%
- **DIE NAECHSTE SESSION:** die 13 Tiles @0x63000+idx*32 rendern →
  wenn = die Buchstaben von '*: Though....' → DIE FONT = GEFUNDEN!
  → das Charset → der Script → DE!
- **DER ABSTAND: EIN RENDER!**
`;

fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.101 angehaengt!');

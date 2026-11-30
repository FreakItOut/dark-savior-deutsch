// r108doc.js — R.108: Die Glyphen-Sprites gefunden (SRCA = 0x51000)!
const fs = require('fs');
const txt = `

## R.108 DER DURCHBRUCH-ZEIGER: DIE GLYPHEN-SPRITES @VDP1-TEXTUR 0x51000!
- **Der VDP1-Command-Scan (alle geraden Offsets, das Feld +0xA = CMDSRCA):**
  **SRCA = 0x51000 (= die Textur-Adresse 0x51000): 66 TREFFER!!!**
  Weitere: 0x51550 (26x), 0x51510 (9x), 0x51050, 0x510D0, 0x511D0, 0x51850...
  **DIE REGION 0x51000+ = DIE GLYPHEN-TEXTUREN — EIN SPRITE PRO ZEICHEN!**
- **Die Struktur:** der Text = die EINZELNEN Glyph-Sprites (eines pro
  Buchstabe), die Texturen = die Region 0x51000+ im VDP1-VRAM, die
  Commands = die Glyph-Indizes + die XYZA-Screen-Positionen!
- **Die COPR = 0x4C00 = veraltet (der GL-Renderer)**; die Command-Liste
  = NICHT 0x20-aligned an den SRCA-Positionen (die naechste Session:
  die Alignment-Suche um die Treffer: der Schritt 2, die Ketten- und
  die XYA-Plausibilitaet!).
- **DIE NAECHSTE SESSION (der finale Plan):**
  1. Um die 66 SRCA-Treffer: die Command-Struktur freilegen (die
     Nachbarschafts-Dumps, die Kettenerkennung, die XYZA-Koordinaten!).
  2. Die Command-Kette = DER TEXT: die Glyph-Reihenfolge + die Positionen
     = der komplette sichtbare Dialog!
  3. Die Glyph-Texturen @0x51000+ rendern (die BMPs!) + mit dem
     Screenshot-Klartext matchen = **DAS CHARSET**.
  4. Charset -> der 507-Script -> der DE-Encoder -> DIE UEBERSETZUNG!
- **DER ABSTAND ZUM ZIEL: EINE COMMAND-LISTE!**
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.108 dokumentiert!');

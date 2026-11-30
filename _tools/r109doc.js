// r109doc.js — R.109: Die 66 SRCA-Treffer = Fehlalarme (Pixeldaten!)
const fs = require('fs');
const txt = `

## R.109 DIE EHRLICHE KORREKTUR: DIE 66 SRCA-TREFFER = FALSE POSITIVES
- Die Region 0x5D480+ = 4bpp-PIXELDATEN (die Nibble-Paare 0x4385/0xAA42/
  0xA011...) — die 66 "SRCA=0xA200"-Treffer = Zufalls-u16s im Textur-
  Datenstrom, KEINE Commands. Die Command-Liste = weiterhin unauffindbar.
- COPR = 0x4C00 = veraltet (der GL-Renderer von Yaba Sanshiro 2 fuehrt
  die VDP1-Regs nicht echt). Die Liste @0x4C00 = Nullen.
- **DER STAND:** der Text = VDP1-Sprite-Textur (fast sicher), aber die
  Command-Liste + die exakte Textur = offen.
- **DIE SAUBEREN WEGE DER NAECHSTEN SESSION:**
  1. Der User macht EIN frisches State+Screenshot-PAAR (State speichern,
     sofort Screenshot) — dann: die Screenshot-Text-Maske (die lesbaren
     Pixel!) ueber das VDP1-VRAM in ALLEN Formaten korrelieren. Mit der
     RICHTIGEN Nadel klappt der Match (R.105-R.107 hatten die falsche!).
  2. ODER: der Yaba-Sanshiro-2-Quellcode (GitHub) — die State-Save-
     Routine pruefen: was wird fuer VDP1 wirklich gespeichert?
  3. ODER: das Spiel an einer Stelle pausieren, wo der Dialog = der
     EINZIGE Unterschied, und zwei States 1 Frame auseinander nehmen.
- **DIE ANKER BLEIBEN:** die 3 States = dieselbe Seite; der Text = static;
  die Box = NBG0-Tiles + das VDP1-Ornament @0x51400 (88-px-Tile);
  die Screenshots = die lesbare Referenz; die CRAM-Rampe = bekannt.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.109 dokumentiert!');

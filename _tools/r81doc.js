// r81doc.js — R.81: Der VDP1-Command-Status + der Session-Schluss
const fs = require('fs');
const txt = `

## R.81 DER VDP1-COMMAND-STATUS (die Tokens am Limit)
- **Die VDP1-Command-Kette: die zwei Basis-Hypothesen getestet:**
  - Die Basis 0x107BC8 (die regs = 50 B zuerst): cmd@0 = CTRL=0xEF00
    (der Typ E = system/END?), LINK=0x8000 → @0x40000 = der Junk
  - Die Basis 0x107B96 (die regs = am Ende): cmd@0 = CTRL=0x0000 (normal!),
    LINK=0x300 → @0x1800 = die Nullen
- **DIE OFFENEN FRAGEN:** die LINK-Einheiten (x8? x4? die absolut?), die
  Endianness (BE = der Standard, aber die CMD=0xE = merkwuerdig), die
  Command-Tabellen-Position (der Hardware-Start = @VRAM 0, aber das Spiel
  kann die Kette ueber den LINK woandershin legen!)
- **DER ERSTE SCHRITT DER NAECHSTEN SESSION:**
  Die BE/LE-Command-Decodierung @beiden Basen mit den LINK-Varianten
  (x8, x4, absolut) systematisch durchprobieren → die Kette, die zu den
  Texturen @0x51540 fuehrt = die richtige!
  → Die [SRCA, X, Y]-Liste = die Textzeichen → das Charset!
- **DER TEXT = DIE VDP1-TEXTUREN @0x51540-0x52680** (4416 B, die 16x16-
  Glyphen, geaendert zwischen den Seiten!) — nur die Reihenfolge fehlt!

## R.82 DIE SESSION-BILANZ (R.62-R.81, die zwei Staatentage)
- Das YSS-Format, die Register, die WRAMs: VOLLSTAENDIG
- Die Dialogbox-Map, die CRAM-Ramp, die Line-Tables: GEFUNDEN
- Der Text-Puffer 0xD1B00: BEWIESEN (das Diff!)
- Die Text-Glyphen: SICHTBAR GEMACHT (die 174 Tiles, die 16x16-Fragmente!)
- **DER TEXT = VDP1-SPRITES** (die Texturen @0x51540, die Map-Suche negativ)
- **DER LETZTE SCHRITT: die VDP1-Command-Kette → das Charset → DE!**
- **DIE ENTFERNUNG ZUR UEBERSETZUNG: EINE COMMAND-KETTE!**
`;

fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.81 + R.82 angehaengt. Der finale Session-Schluss!');

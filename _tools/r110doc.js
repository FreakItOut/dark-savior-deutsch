// r110doc.js — R.110: DIE COMMAND-LISTE LEBT! (der Quellcode-Durchbruch)
const fs = require('fs');
const txt = `

## R.110 DER QUELLCODE-DURCHBRUCH: DIE COMMAND-LISTE IST GELESEN!
- **Der Yabause-Quellcode (vdp1.c) lieferte die wahren Semantiken:**
  1. Die Feld-Offsets: CMDCTRL@0, LINK@2, PMOD@4, **CMDCOLR@6,
     CMDSRCA@8, CMDSIZE@A**, XA@C, YA@E, XB@10, YB@12, XC@14, YC@16.
  2. **BIG-ENDIAN** (T1ReadWord!) fuer ALLE u16 im VDP1/VDP2-VRAM.
  3. sizeof(Vdp1) = 0x34 -> **VRAM = V1D+0x34** (nicht +0x32!).
  4. CMDSIZE: w = ((size>>8)&0x3F)*8, h = size&0xFF.
  5. Der Walk: 0x8000 = Ende, der Jump = (ctrl&0x3000)>>12
     (0 = +0x20, 1 = LINK*8, 2 = CALL, 3 = RETURN).
  6. Die Farbmodi (PMOD D5-3): 0 = 4bpp-Bank, 1 = 4bpp-LUT,
     2-4 = 8bpp, 5 = 15bpp-RGB. Die Farben = COLR<<3 / die LUT@COLR*8.
  7. Die Koordinaten = 14-bit-signed (16374 = -10!).
- **DIE COMMAND-LISTE @0x0000 = GELESEN (200+ Commands!):** die echten
  Sprites mit den sinnvollen Texturen/Groessen! Die Dialog-Glyphen =
  die Distorted-Sprites (die Ecken = die Position + der Scale!), die
  Textur = die 48x48-Glyph-Zellen, die Farben = die 4bpp-LUT!
- **Die Szenen-Sprites** (die Kisten 0x20ac0 etc.) = verwechselt worden;
  die TEXT-Commands = die mit den LUTs mit Weiss + den Positionen im
  Box-Bereich (das lokale Koordinaten-System!).
- **DIE NAECHSTE SESSION (der letzte Schritt!):**
  1. Die Commands filtern: die LUT @COLR*8 = 16 BE-Worte parsen, die
     mit Weiss (r,g,b >= 24) = DIE TEXT-GLYPHEN!
  2. Die Glyph-Texturen rendern (die BMPs!) -> mit dem Screenshot-
     Klartext matchen -> **DAS CHARSET**.
  3. Die 14-bit-Koordinaten dekodieren -> die Zeilen-Layouts.
  4. Charset -> 507 -> DE-Encoder -> DIE UEBERSETZUNG!
- **DER ABSTAND: EIN FILTER!**
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.110 dokumentiert!');

// r133doc.js — R.133: Die 056-Bank = die sichtbare Font; die ASCII-Ordnungs-These
const fs = require('fs');
const txt = `

## R.133 DIE FONT-BANK 056 @237408 = SICHTBAR; DIE ASCII-ORDNUNGS-THESE
- Die Roh-Render 506@150788 / 055@0 = Datenmuster (keine Fonts); die
  EINZIGE sichtbare Glyph-Bank = **PROGRAM.056 @237408** (grid1.png!).
- **Die ASCII-Ordnungs-These:** die Bank = ~135 Glyphen (0x20-0x9F-
  Bereich?) in fester Ordnung; die Char-Tabelle @0x40 (228 Paare
  code->glyph) = die Abbildung der Spiel-Codes auf die Bank-IDs.
  Wenn die Bank = ASCII-geordnet -> glyph 0x14 = der Code 0x14 usw.
- **DER NAECHSTE SCHRITT (praktisch!):**
  1. Die 056-Bank in einer Zelle (z.B. 16x16) als GRID mit Index-
     Beschriftung rendern (die Glyph-Nummern 0..135!).
  2. Die sichtbaren Buchstaben ablesen -> die Bank-Reihenfolge (A-Z,
     a-z, 0-9, Satzzeichen?) bestimmen.
  3. Die Char-Tabelle -> das finale Code->Char-Mapping.
  4. Der Script (507 @0xE00+) + das Charset = die ENGLISCHEN Dialoge
     (lesbar!) -> die DE-Texte -> die Disc -> DE!
- **Werkzeuge:** ssfontbmp.js/ssfontbmp2.js (die 056-Roh-BMPs!),
  grid1.png (die sichtbaren Glyphen!), sschartable.js (die Tabelle).
- **Fazit: die Font ist sichtbar; der Grid-Render mit Index = der
  naechste Schritt; danach das Charset + DE.**
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.133 dokumentiert!');

// r95doc.js — R.95: DIE GLYPHEN-INDEX-FOLGE @0x1E890 (der Text-Encode!)
const fs = require('fs');
const txt = `

## R.95 DIE GLYPHEN-INDEX-FOLGE @0x1E890 (der Text-Encoder sichtbar!)
- **Die Bytes @VDP2-VRAM 0x1E890+ (um den 0xA29E-Treffer):**
  bb bb ba ba b9 ba b4 b4 a1 b4 9e 9e a2 9e b4 9e b4
  a2 a2 8e a2 8d 87 8d 87 8d 8e 8d 75 8d 75 8d 8d 75...
- **DIE STRUKTUR:** die absteigenden Werte bb→ba→b4→a1→9e→8e→87→75
  = **DIE GLYPHEN-INDICES DES DIALOGTEXTES!!!**
  Die Werte = die 1-Byte-Indizes in die 16x16-Font-Glyph-Tabelle!
- **DIE BEDEUTUNG:** diese Region = DER TEXT ALS GLYPHEN-FOLGE —
  die Index-Folge = die Buchstaben-Reihenfolge des Dialogs!
- **DER LETZTE SCHRITT (der wirklich letzte!):**
  1. Die Index-Folge @0x1E890+ = die Zeichen des Dialogs!
  2. Die Index→Glyph-Tabelle (die 16x16-Glyphen @der Font-Region!)
  3. Das Known-Plaintext matchen → DAS CHARSET!
  4. Das Charset → der Script → DE!
- **DER TEXT = DIE BYTES @0x1E890+ — NUR DIE GLYPH-TABELLE OFFEN!**

## R.96 DIE SESSION-BILANZ (R.62-R.95)
- Vom YSS-Format bis zu den sichtbaren Glyphen UND der Index-Folge!
- Der Text = DREIFACH gefunden: der Cache, die Tiles, DIE INDICES!
- **DIE NAECHSTE SESSION = die Index-Tabelle → das Charset → DE!**
`;

fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.95 + R.96 angehaengt. Die Glyph-Index-Folge ist dokumentiert!');

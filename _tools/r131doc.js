// r131doc.js — R.131: Die Font-Glyphen SICHTBAR (grid1.png!) + der Spiegel-Fix
const fs = require('fs');
const txt = `

## R.131 DIE FONT-GLYPHEN SICHTBAR (grid1.png!) — der letzte Schliff
- **_work/grid1.png (128x136 @4x): DIE BUCHSTABEN-BAENDER SIND KLAR!**
  Band 1: "ЬЬ, НА"-artige Formen; Band 2: "ВIКI..." — die Glyphen =
  sauber, aber HORIZONTAL GESPIEGELT und/oder die Zell-Breite != 16.
- **Die Font-Bank = eine 128-px-4bpp-Bitmap** (PROGRAM.056 @237408,
  15616 B, 244 Zeilen) — KEIN Tile-Interleaving.
- **DER SPIEGEL-FIX (die naechste Justierung):**
  1. Die BIT-Reihenfolge im Byte umdrehen (Bit 7..0 != 0..7) -> die
     Buchstaben muessen dann LESBAR sein (z.B. "the", "Riki"...).
  2. Die Zell-Breite testen (8/16/20 px) + den Start-Offset.
  3. Die lesbaren Glyphen = die Reihenfolge der Bank (ASCII-Verdacht!)
     -> die Glyph-IDs der Char-Tabelle (507 @0x40) zuordnen
     -> **DAS CHARSET**.
- **Die Font-Kette steht komplett:** 056 @237408 (die Bitmap!) ->
  die 120-135 Glyphen -> die 228-Paar-Tabelle (507) -> der Bytecode
  (507 @0xE00+) -> die Dialoge.
- **DER NAECHSTE RENDER (eine Variante!):** die Bit-Reverse + die
  Zell-Grid -> die LESBAREN Buchstaben -> das Charset -> DE!
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.131 dokumentiert!');

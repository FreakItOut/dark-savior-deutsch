// r134doc.js — R.134: Die Font-Bank-Struktur (3 Glyph-Bänder + Musterzeilen)
const fs = require('fs');
const txt = `

## R.134 DIE FONT-BANK-STRUKTUR (die Bänder + Musterzeilen)
- **bank_full.png (128x244 @3x):** 3 sichtbare Glyph-Bänder mit den
  lesbaren Formen + die dichten MUSTERZEILEN dazwischen (die Dither-
  Muster!). Die Bank = NICHT eine einfache lineare Glyph-Liste — die
  Musterzeilen = vermutlich die verschiedenen Paletten/Styles der GLEICHEN
  Glyphen (oder die Trenn-Bloecke der Zell-Reihen!).
- **Die Glyphen-Formen (Bänder):** "ЬЬ," / "ВIКI" / "КУВЛГ"-artig =
  die lateinischen Buchstaben (evtl. h-gespiegelt/vertauscht).
- **DIE NAECHSTE SYSTEMATIK (frisches Budget):**
  1. Die Musterzeilen analysieren: sind es die Dither-Muster der
     Paletten-Styles (0x55/0xAA)? -> die Glyph-Liste = nur in den
     "sauberen" Bändern.
  2. Die 3 Bänder = 24 Glyphen sichtbar -> die restlichen Glyphen =
     in den Musterzeilen versteckt (die UNDITHERED = extrahierbar!).
  3. Oder: die Bank = die 135 Glyphen in 3 Stil-Bändern (die 507-Char-
     Tabelle referenziert die Styles 0x01/0x20/0x41 = 3 STYLES!).
- **DER CHARSET-ABSCHLUSS:** die Glyphen-Formen lesen (die Buchstaben!)
  -> die Bank-Ordnung -> die Char-Tabelle -> das Charset -> DE!
- **Werkzeuge + Bilder:** bank_full.png, grid1.png, fontbank_raw.png,
  ssfontbmp.js, ssmirror.js, sschartable.js.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.134 dokumentiert!');

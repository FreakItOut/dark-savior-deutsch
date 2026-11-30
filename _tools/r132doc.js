// r132doc.js — R.132: Die vier Spiegel-Varianten + die Font-File-Frage
const fs = require('fs');
const txt = `

## R.132 DIE SPIEGEL-VARIANTEN + DIE FONT-FILE-FRAGE
- **_work/mirror4.png (4 Varianten: normal/h/v/hv der Band @237408+8):**
  alle zeigen die "Ь/Н"-artigen Formen; die schmalen Glyphen (8x16?)
  deuten auf den JP-Font-Bank (056 = der JP-Font, "frjp056"!).
- **Die Font-File-Frage:** die EU-Version hat ihren LATIN-Font —
  Kandidaten: 055 (EU-Font?), 505/506 (EU-Bank @150788!), 056 (JP/FR).
  Die Char-Tabelle (507) referenziert die Glyph-IDs 0x14-0x86 = ~135
  Glyphen = ein Latin-Font (A-Z, a-z, 0-9, Satzzeichen!).
- **DER NAECHSTE ZUG:**
  1. Die Font-Banks in 055/505/506/056 alle als Roh-BMP rendern
     (die 128-px-Variante!) -> die mit den KLAREN lateinischen
     Gross-/Kleinbuchstaben = DER EU-FONT.
  2. Die Glyph-Reihenfolge lesen (ASCII-Ordnung vermutlich) ->
     die Char-Tabelle (507 @0x40) zuordnen -> DAS CHARSET.
  3. Der Script (507 @0xE00+) + das Charset = die englischen Dialoge
     -> die DE-Texte -> die Disc -> DE.
- **Der Beweis steht:** die Fonts sind sichtbare 4bpp-Bitmaps; die
  Roh-BMP-Methode (ssfontbmp.js!) funktioniert.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.132 dokumentiert!');

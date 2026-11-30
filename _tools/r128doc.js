// r128doc.js — R.128: DIE FONT-BANK GEFUNDEN (PROGRAM.056 @237408, 15616 B!)
const fs = require('fs');
const txt = `

## R.128 DIE FONT-BANK GEFUNDEN: PROGRAM.056 @237408 (15616 B = 122 Zellen!)
- **Der fruehere Diff-Cluster (frjp056_out.txt):** EU/FR/JP-Diff
  @237408..253024 = 15616 B = DIE FONT-BANK (in PROGRAM.056, 391170 B!).
- **Die JP-Bytes am Bank-Anfang:** \`ff ff ff ee ee ee ff ff...\` = der
  Hintergrund = 0xF (transparent!), die Glyphen = die anderen Nibbles.
- **Die Zell-Struktur:** 16x16 px = 4 Tiles à 32 B = 128 B/Zelle ->
  15616/128 = **122 Charzellen** (die Glyph-Anzahl!).
- **Der Render (fontbank.js, mode=jp) = Fragmente** -> die Tile-Ordnung
  oder der Zell-Offset stimmt noch nicht ([TL,TR,BL,BR] vs [TL,BL,TR,BR]
  oder +2-Bytes-Versatz!). Die Daten SIND da!
- **DER NAECHSTE ZUG (kurz!):**
  1. fontbank.js Tile-Ordnungen durchprobieren (4 Varianten x Offsets
     0/2/4) -> die lesbaren Buchstaben!
  2. Die 122 Glyphen + die 228 Char-Tabelle (507 @0x40) = DAS CHARSET.
  3. Den Script-Block (507 @0xE00-0x1B00) dekodieren = die englischen
     Texte -> die Verifikation.
  4. Die DE-Texte im Bytecode -> die Disc -> DE!
- **Werkzeuge:** fontbank.js (EU D_SAVIOR/PROGRAM.056 237408 12 jp!),
  frjp056_out.txt (die Diff-Cluster), die Char-Tabelle aus 507.
- **ALLES ist jetzt lokalisiert** — Font (@056!), Tabelle (@507!), Script
  (@507!), Format. Nur die Tile-Ordnung + das Mapping fehlen.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.128 dokumentiert!');

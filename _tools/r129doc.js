// r129doc.js — R.129: Die Font-Bank-Kandidaten + die offene Zell-Struktur
const fs = require('fs');
const txt = `

## R.129 DIE FONT-BANK-KANDIDATEN (die Zell-Struktur bleibt offen)
- **PROGRAM.056 @237408 = 15616 B** (der EU/FR/JP-Diff-Cluster!) = die
  Font-Bank (122 Zellen à 128 B). Der Render = FRAGMENTE (die Zell-/Tile-
  Ordnung stimmt noch nicht: die 16x16-Zellen = 4 Tiles; die Varianten
  [TL,TR,BL,BR] / [TL,BL,TR,BR] x Offsets 0/2/4 = alle getestet, keine
  sauberen Buchstaben).
- **PROGRAM.506 @150788** (die Chronik-Position!) = ebenfalls Fragmente
  (der Render = 2-px-Rastermuster).
- **Die Kandidaten stehen:** die Font = in 056 (237408, 15616 B) oder
  506 (150788); die Renderer (fontbank.js, ssfontorder.js) = bereit.
- **DER NAECHSTE ZUG (systematisch!):**
  1. Die Zell-Breiten testen: 8x8 (1 Tile), 16x16 (4 Tiles), 32x16...
     + die Tile-Reihenfolgen [T0,T1,T2,T3] = alle 24 Permutationen!
  2. Die Glyph-Anzahl pruefen: die 228 Char-Tabelle (507!) braucht ~135
     Glyphen -> die Bank = 122-135 Zellen ✓ 056 passt!
  3. Die sichtbaren Glyphen (aus dem MENUE! die Screenshots!) als
     Referenz nehmen: "Press the Start button" = die Buchstaben = die
     Glyph-Reihenfolge der Bank = die ASCII-Ordnung!
  4. Danach: das Charset + die DE-Texte + die Disc = DE!
- **Der Projektstand (R.1-R.129):** die DE-Disc spielbar (d85630b4);
  Format/Tabellen/Script/Font = lokalisiert; die letzte Meile = die
  Font-Zell-Struktur + das Mapping (ein systematischer Render).
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.129 dokumentiert!');

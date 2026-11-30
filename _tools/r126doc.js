// r126doc.js — R.126: Die Font-Render-Versuche + die Char-Tabellen-Semantik
const fs = require('fs');
const txt = `

## R.126 DIE FONT-RENDER-VERSUCHE + DIE NAECHSTE KONKRETE FRAGE
- **Die Section @0x1FC4 als 4bpp-Tiles = dichtes Rauschen** (kein Font).
  Die Font-Tiles sind NICHT bei 0x1FC4.
- **Die Char-Tabelle @0x40 — die Semantik-Analyse:**
  Die Paare: (1,0x14)(2,0x17)(3,0x18)(4,0x19)(5,0x1C)(6,0x1D)(7,0x30)
  (0x10,0x3A)(0x18,0x3B)(0x19,0x3E)(0x1A,0x41)(0x1B,0x44)(0x1C,0x46)
  (0x21,0x4A)... (0x84,0x86)
  = die 1. Spalte = SPARSE (1-0x84, die verwendeten Codes), die 2. Spalte
  = nahezu-sequenziell (die Glyph-IDs). **Die Zuordnung Code->Glyph steht
  in DIESER Tabelle** — 228 Eintraege!
- **DER NAECHSTE ZUG (praezise!):**
  1. Die BYTECODE-Codes (0x00-0x40 aus dem Script-Block!) gegen die
     Tabellen-Spalte-1 pruefen: welche Codes kommen vor? (0x0E/0x19/
     0x0F/0x0C/0x10... — die 1. Spalte hat 0x10/0x18/0x19/0x1A...)
  2. Die GLYPH-IDs (2. Spalte) -> die Font-Tiles: welcher Bereich im
     507 = die Glyphen? Die Kandidaten: 0x3D2-Section (die "leere"!),
     die 0xC6D8 (Rahmen), 0x11B4C (Bitplanes!) — die Bitplanes koennen
     die 1bpp-Font-Maske sein!
  3. Die Bitplanes @0x11B4C als 1bpp rendern (die 0x55/0xAA = die
     Muster!) = die Glyphen sichtbar machen.
- **Der Stand:** die Tabellen + das Format sind komplett; es fehlt nur
  der Blick auf die Font-Glyphen (1 Render!) + das Code-Mapping.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.126 dokumentiert!');

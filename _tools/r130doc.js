// r130doc.js — R.130: DIE FONT IST SICHTBAR (PROGRAM.056 @237408, 128-px-Bitmap!)
const fs = require('fs');
const txt = `

## R.130 DIE FONT IST SICHTBAR! (PROGRAM.056 @237408 = eine 128-px-Bitmap!)
- **Der Roh-BMP-Render (fontbank_raw.png / font_fix.png) zeigt DIE BUCHSTABEN!**
  Die Bank = eine **einfache 128-px-breite 4bpp-Bitmap** (KEIN Tile-
  Interleaving!): 15616 B / 64 B-pro-Zeile = 244 Zeilen; die Zellen =
  16x16 px = 8 Zellen pro Zeile x ~15 Zeilen = ~120 Glyphen.
- **Die sichtbaren Glyphen** (font_fix.png): die Grossbuchstaben-Baender
  (B/I/K/U/V/L/G-Formen erkennbar!) + die Punkt-Trennzeilen dazwischen.
  Die NAECHSTE Justierung: die exakte Zell-Hoehe (16 px + Separator?)
  und die Zeilen-Sequenz.
- **Damit ist die komplette Kette BEWIESEN:**
  Die Font (056 @237408, sichtbar!) -> die Char-Tabelle (507 @0x40,
  228 Paare) -> der Script-Bytecode (507 @0xE00-0x1B00) -> die
  Gerenderten Dialoge.
- **DER NAECHSTE ZUG (der Charset-Schluss):**
  1. Die Zell-Grid exakt bestimmen (16x16-Rechtecke; die Separator-
     Zeilen = die 0xAA/0x55-Muster?).
  2. Die 120 Glyphen in der Bank-Reihenfolge extrahieren + als BMP
     ansehen = die Buchstaben LESEN (die Reihenfolge = die
     wahrscheinliche ASCII-/Spiel-Ordnung!).
  3. Die Glyph-IDs (Char-Tabelle 507) <- die sichtbaren Buchstaben
     = DAS CHARSET (der DE-Encoder-Grundstein!).
- **Die Werkzeuge:** ssfontbmp.js / ssfontbmp2.js (der Roh-BMP!) +
  die PNG-Konvertierung; font_fix.png = der Beweis.
- **DER STAND: die Font ist DA und SICHTBAR — der Charset = der
  naechste Render!**
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.130 dokumentiert!');

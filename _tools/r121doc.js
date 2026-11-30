// r121doc.js — R.121: Die Seiten = custom-komprimiert; der Dekompressor = im Spielcode
const fs = require('fs');
const txt = `

## R.121 DIE SEITEN-KOMPRESSION BESTAETIGT + DIE NAECHSTE FRONT
- **Die Dialogseiten (@0xDFD4, @0xE546, ...) = custom-komprimiert:**
  Hoch-Entropie, kein ASCII, keine Bytecode-Records sichtbar.
- **Der Varianten-Test (LZSS MSB/LSB x 12/4-11/5-13/3 x minlen 2/3) auf
  der Seite @0xDFD4 = KEIN Treffer** (kein Dialog-Pattern im Output).
- **Die gesicherten Fakten:**
  1. Der Bytecode (die unkomprimierten Texte @0xF00-0x1100) = bekannt:
     \\\`20 XX\\\`/\\\`01 XX\\\`/\\\`41 XX\\\` = Zeichen, \\\`2F\\\` = Steuerung.
  2. Die Char-Tabelle @0x40 = 228 Paare (code->glyph).
  3. Die Page-Tabelle @0xDF98 = 10 Pointer; jede Seite = komprimiert.
  4. Die Dialoge = STREAMING-dekomprimiert (1 Zeichen/Frame, der
     Typewriter = der Dekompressor-Zustand!) -> deshalb ist der Text
     NIE komplett im RAM.
- **DIE NAECHSTE FRONT (der Dekompressor):**
  1. Die SH2-PCs aus den States (die MSH2/SSH2-Blöcke!) + die
     Disassemblierung um den Dialog-Renderer.
  2. Oder: 0BOOT.BIN (416 KB) durchsuchen: die 507-Lade-Routine
     (das Datei-Open + der Dekompressor-Aufruf!).
  3. Oder: die FR-Seiten (@0xDFD4+) vs die EU-Seiten: die gleiche
     Kompression -> die FR-Textlaengen unterscheiden sich -> die
     Kompressions-Ratio-Hinweise.
- **Die Werkzeuge:** sscodec.js, sslzvar.js, ssdec507.js (die
  Bytecode-Tokenizer), sschartable.js, iso_fs.js.
- **Der Umfang: NOCH EIN CODEC.** Danach: die DE-Seiten bauen
  (der Bytecode + die Kompression) -> die Disc patchen -> DE!
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.121 dokumentiert!');

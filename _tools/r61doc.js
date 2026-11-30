// r61doc.js — R.61: die 0FONT-Directories im Save-State-RAM gefunden!
const fs = require('fs');
const txt = `

## R.61 DIE 0FONT-DIRECTORIES IM SAVE-STATE-RAM!
- **Der Save-State:** MK-81304_000.yss (9,9 MB, der User hat ihn gemacht!)
- **Die 0FONT-Directories im RAM @0x405be2:** 44 56 68 7a 8c 9e b0 c2
  = **exakt die +0x12-Stride** (die 0FONT-Directory-Familie!)
  — die Directory-Instanzen = im RAM geladen!
- **Die drei Instanzen:** @0x405be2, @0x405da8, @0x405ede = die gleichen
  Werte = drei Kopien derselben Directory (die Bänke 0f/1f/2f/3f!)
- **DAS SAVE-STATE = DER SCHLÜSSEL:** der komplette RAM = der Zustand
  bei einem aktiven Dialog! Die dekomprimierten Texte = IRGENDWO im RAM!
  Die Formate: byte-per-char = 0 Treffer; 16-bit BE/LE = 0 Treffer;
  [0f][XX]-Glyphs = nur die kurzen Directories.
- **DER TEXT = MOEGLICHERWEISE:** im VDP2-VRAM (die gerenderten Pixel!),
  oder in einem NICHT-standard-Format im Work-RAM.
- **DIE NAECHSTE SESSION:**
  1. Die Save-State @0x405be2-Region vollstaendig dumpen (die
     0FONT-Directories + die ADJACENT Glyph-Daten!)
  2. Die Save-State-Gesamtsuche: die DEKOMPRIMIERTEN Texte = die
     Entropie-Analyse (die Regionen mit der NIEDRIGEN Entropie =
     die unkomprimierten Daten inmitten der komprimierten!)
  3. Der VRAM-Dump aus dem Save-State = die gerenderten Dialog-Pixel!
     Die Pixel = der Text = lesbar machen!
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.61 angehaengt.');

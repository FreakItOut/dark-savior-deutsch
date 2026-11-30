// r145doc.js — R.145: Die FONT-DATENBANK-KONSOLIDIERUNG (der Phase-Stand)
const fs = require('fs');
const txt = `

## R.145 DIE FONT-DATENBANK-KONSOLIDIERUNG (Phase-Stand)
- **DIE GESICHERTEN FONT-DATEN:**
  1. **program.056 @237408 = die KANA-Font-Bank** (15616 B, sichtbar als
     bank_full.png: die Katakana-Glyphen "Ъ/И"-Formen!)
  2. **defont_tiles.bin + defont.json = UNSER DE-Font** (79 Glyphen,
     8x8 4bpp, inkl. ae/oe/ue/Ae/Oe/Ue/ss = PATCH-BEREIT!)
  3. **Die Font-Formate:** 4bpp, 32 B/8x8-Tile, hi-Nibble = links;
     die Glyph-IDs 0x14-0x86 (228-Paar-Tabelle aus 507 @0x40)
  4. **Die Font-Landschaft:** 507 = keine Font (Tabellen + Dialog-
     Kompression @0x1FC4-0xC6D8 = 42,5 KB); 505/506 = Grafik; 056 = Kana.
- **DIE EU-LATIN-FONT = NICHT gefunden** (alle Kandidaten-Renders =
  Muster/Noise; die EU-Latin-Bank = der EINE offene Suchpunkt).
- **DIE FONT-DATENBANK (was wir HABEN):** die Kana-Bank (echt!) +
  der DE-Font (fertig!) + die Formate + die Char-Tabelle. Fuer den
  PATCH: der DE-Font = 79 Glyphen 8x8 4bpp = EINSPIELBEREIT (sobald
  der EU-Font-Slot bekannt ist!).
- **DER DIALOG = @0x1FC4-0xC6D8 im 507 (42,5 KB, custom-komprimiert!)**
  + die Page-Tabelle @0xDF98. Der Codec = der letzte Blocker.
- **Werkzeuge (Font):** ssfontbmp.js, ssbandbmp.js, ss8x8bank.js,
  ssfontcand.js, fontbank.js — alle 4bpp-Renderer.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.145 dokumentiert!');

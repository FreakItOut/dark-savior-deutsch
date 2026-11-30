// r136doc.js — R.136: Die Glyph-Segmentierung (Baender + Pitch 40) + die lesbaren Formen
const fs = require('fs');
const txt = `

## R.136 DIE GLYPH-SEGMENTIERUNG GELUNGEN (Baender + Pitch 40!)
- **Die Tinten-Baender der 056-Bank:** 27-60, 68-99, 108-143, 148-179,
  187-222 = die GLYPH-REIHEN (der Pitch = ~40 Zeilen!).
- **banksbmp.png (5x):** die Buchstaben = DEUTLICH sichtbar:
  Band 1: "b b , (H) (A)-artig"; Band 2: "В I Ь I"; Band 3: "К У Ь Л Г".
  Die Formen = lateinisch/serif (das B=V-verwechselbar!), evtl. leicht
  gespiegelt oder die Zell-Grenzen = verschoben.
- **DIE NAECHSTE FEINARBEIT:**
  1. Die Leserichtung pruefen (die Buchstaben = gespiegelt? -> hflip!)
  2. Die Band-Zuordnung: die Glyph-IDs der Char-Tabelle (507 @0x40!)
     -> die Bänder = die Zeichen-Reihen.
  3. Die sichtbaren Buchstaben (z.B. "ВIКI"/"RIKI"?) = die Referenz
     -> das Charset (Code->Buchstabe!).
- **Der Stand bleibt:** Format + Tabellen + Font-Bank + Segmentierung
  = ALLE Bausteine da; die letzte Etappe = die Buchstaben-Zuordnung
  (1-2 Renders!) -> die DE-Texte -> die Disc -> DE!
- **Bilder:** banksbmp.png (die 5 Baender!), bank_full.png, grid1.png.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.136 dokumentiert!');

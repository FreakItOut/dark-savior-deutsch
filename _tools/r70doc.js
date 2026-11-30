// r70doc.js — R.70: Die Box-Staging-Bestaetigung + der finale Session-Schluss
const fs = require('fs');
const txt = `

## R.70 DIE BOX-STAGING-BESTAETIGUNG (der Ebenen-Render)
- **Die Wert-Ebenen der Region 0xDD100 (die 256-px-Zeilen):**
  Wert 0 = 2176 px = die Box-Innenflaeche + der grosse rechte Block
  Wert 1 = 1160 px = die linke Rahmen-Saeule (die durchgehende Kante!)
  Wert 8 = 196 px = die SPARSE kleinen Bloecke (die Text-Kandidaten?!)
  Wert 15 = 8720 px = die aussen/flaechen
- **DIE BOX = IM WRAM GERENDERT BESTAETIGT:** der Rahmen, die Flaeche,
  das Dither = als die separaten Wert-Ebenen sichtbar!
- **Der Text = die Werte 8 (196 px = zu wenig fuer 4 Zeilen?) ODER
  die Region 0x260000+ (49 kB Diff!) — die naechste Session klaert es
  mit dem Ebenen-Render ueber ALLE Diff-Regionen!
- **DER KONKRETE NAECHSTE SCHRITT:**
  sslayers.js auf die Regionen 0x260000-0x26C400 und 0x2D1B00+ anwenden
  → der Text = die Ebene mit den buchstaben-artigen Strukturen!
  → das Known-Plaintext matchen → DAS CHARSET!
`;

fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.70 angehaengt.');

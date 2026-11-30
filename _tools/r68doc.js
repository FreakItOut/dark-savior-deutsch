// r68doc.js — R.68: DIE BOX-STAGING-REGION 0xDD100 + DER TEXT-PLAN
const fs = require('fs');
const txt = `

## R.68 DIE BOX-STAGING-REGION 0xDD100 GEFUNDEN (der Text = eine Frage der Wert-Zuordnung!)
- **Die WRAM-L-Diff-Regionen (State-0 vs State-1):**
  0x260000-0x26C400 (49 kB), 0x2D1B00-0x2D3900, 0x2DB200-0x2DBD00,
  0x2DD100-0x2DEF00, 0x2FE200 — die Line-Offsets (0x6EA-0xDAA) passen
  in 0x2D1B00+ UND 0x2DD100+!
- **0xDD100+ = DIE BOX-STAGING-REGION (die 0x80-B-Zeilen = 256 px/Zeile):**
  Die Uebersicht zeigt die KOMPLETTE DIALOGBOX gerendert: der Rahmen
  (die 1/0-Kante), das Innere (0), das Dither (1/2, 3-E!) — die Struktur
  = die 8-px-Baender, die Zeilen 12-59 = die Textflaeche!
- **Die Text-Pixel = die Werte 3-E** (die "?"-Regionen in der Uebersicht)
  ODER eine andere Wert-Zuordnung — die 3-E-Werte zeigen 2-px-Streifen
  (das Multi-Farb-Dither), der Text = noch nicht eindeutig
- **0xD1B00+ = die Dither-Tile-Daten** (die 1/2-Muster, state-abhaengig!)
- **DER KONKRETE PLAN FUER DIE NAECHSTE SESSION:**
  1. Die Region 0xDD100-0xDE000 mit ALLEN 16 Wert-Ebenen als separate
     Layer rendern (der Wert k = '#' fuer k = 0..15) → der Text = EINE
     der Ebenen!
  2. Das Known-Plaintext "*: Though...." matchen → das Charset!
  3. Die Region 0x260000+ ebenso pruefen (die 49-kB-Aenderung!)
- **DIE WERKZEUGE: ssoverview.js (die Uebersicht), ssthere.js (die Ebenen)**

## R.69 DER STAND
- Die DE-Disc: SHA d85630b4 (Phase 3+4 spielbar!)
- Der YSS-Komplett-Durchbruch: das Layout, die Register, die WRAMs, die Diffs
- Der Text = IN DEN WRAM-L-DIFF-REGIONEN (die 5 Regionen eng eingekreist!)
- **Der naechste Schritt = der Ebenen-Render → das Charset → der Script → DE!**
`;

fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.68 + R.69 angehaengt.');

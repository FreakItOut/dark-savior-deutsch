// r102doc.js — R.102: Die 0x1E896-"Map" = FALSE POSITIVE (die ehrliche Korrektur!)
const fs = require('fs');
const txt = `

## R.102 DIE EHRLICHE KORREKTUR: DIE 0x1E896-"MAP" = FALSE POSITIVE!
- **Der Dump @VRAM+0x1E896** = IDENTISCH in beiden States (die Marker
  = alle '..') und die "Namen" [9e a2], [8d 87] = **die 4bpp-NIBBLE-
  PAARE = PIXEL-DATEN** (die Box-Staging-Kopie im VDP2-VRAM)!
- **DIE KORREKTUR:** die 0x1E896-"Map" = NICHT die Map — die Region
  = die Pixel-Daten (die identische Kopie der 0xDD100-Struktur!)
- **DER STAND (unveraendert):**
  - Die Text-Glyphen-Tiles @0x653C0-0x674C0 = REAL (das Diff!)
  - Die Map = NOCH NICHT gefunden (die Suche geht weiter!)
  - Die Pipeline = die Richtung; die Anzeige-Strecke = offen
- **DER SAUBERE WEG FUER DIE NAECHSTE SESSION:**
  1. Die Yaba-Sanshiro-Quellcode-Verifikation (die VDP2-Block-Anordnung!)
  2. Die NBG0/NBG1-Map-Regionen systematisch mit den Text-Tile-char#s
     suchen (die char#s 0x329E+ = die Kriterien!)
  3. ODER: die live-DMA-Beobachtung (die Frames diffen!)
- **DER STAND: die Glyphen = DA; die Map = die letzte Etappe!**
`;

fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.102 angehaengt. Die ehrliche Korrektur ist dokumentiert!');

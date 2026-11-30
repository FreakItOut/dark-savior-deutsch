// r89doc.js — R.89: Die Kopie-Suche-Bewertung + der gefilterte Plan
const fs = require('fs');
const txt = `

## R.89 DIE KOPIE-SUCHE-BEWERTUNG (der letzte Test dieser Session)
- **Die Tile-Kopie-Suche** (die 274 Nicht-Null-Tiles @0x653C0+ im ganzen
  VRAM gesucht) = DIE DITHER-SELBSTAEHNLICHKEIT ueberlagert: die vielen
  13-Tile-Matches @+0x2240-0x37e0 = die Dither-Wiederholungen!
- **DIE FILTERUNG FUER DIE NAECHSTE SESSION:**
  Nur die EINZIGARTIGEN Glyphen-Tiles verfolgen (die Tiles, die im VRAM
  GENAU EINMAL vorkommen — die Dither = die mehrfach!) → die Kopien =
  die echten Display-Ziele!
  → Das Ziel = die Anzeige-Tile-Position → die char# → die Map-Suche
    mit dem RICHTIGEN char# → die Reihenfolge → das Charset!
- **DER WEITERE PLAN (unveraendert):**
  Das Charset aus dem Known-Plaintext → die FR-507-Cluster → der Script
  → der DE-Encoder → DIE UEBERSETZUNG!
- **DIE SESSION-BILANZ R.62-R.89:**
  Das YSS-Format, die Register, die WRAMs, die Diffs, die Line-Tables,
  die Box-Maps, die CRAM-Ramp, die GLYPHEN = ALLES KARTIERT.
  Der Text = GEFUNDEN. Die Anzeige-Strecke = der Rueckwaerts-Trace.
  **DIE STORY = DER NAECHSTE SCHRITT!**
`;

fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.89 angehaengt. Der finale Stand der Mega-Sessions ist dokumentiert!');

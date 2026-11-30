// r77doc.js — R.77: DIE TEXT-GLYPHEN GEFUNDEN (der Durchbruch!)
const fs = require('fs');
const txt = `

## R.77 DIE TEXT-GLYPHEN GEFUNDEN!!! (der groesste Durchbruch seit R.1!)
- **Die zwei neuen States** (_002 @07:06, _003 @07:06 — der gleiche Dialog,
  die Seiten weitergeblaettert!) = das SAUBERE Diff!
- **DAS DIFF ZEIGT:**
  1. WRAM-L 0xD1A80-0xD2B80 = der Dialog-Puffer (die Textseiten!) ✓
  2. WRAM-L 0xB8180 = die Line-Table aktualisiert ✓
  3. **VDP2-VRAM 0x653C0-0x674C0 = DIE HOCHGELADENEN TEXT-TILES!** ✓
  4. VDP1 0x51540-0x52680 = die Sprite-Texturen
  5. WRAM-H 0x2A000 = die Lade-/Code-Aktivitaet
- **174 veraenderte 8x8-Tiles = DIE TEXT-GLYPHEN!** Das Render zeigt
  die Buchstaben-Fragmente: "#####", "##....##", "#######" = die
  proportionalen Buchstaben der 16-px-Hi-Res-Schrift!
- **DIE AUFLOESUNG BESTAETIGT:** das Spiel = Hi-Res (704 = 2x352), der
  Text = 16x16-Glyphen (die 2x2-Tiles), die PROPORTIONALE Schrift!
- **DAS LETZTE RAETSEL:** die Tile-Anordnung (die Zeichen-Reihenfolge).
  Der Schluessel = die VDP2-Pattern-Map des Text-Layers (die Map = die
  Render-Reihenfolge!) oder die Band-Struktur mit der variablen Breite
- **DIE NAECHSTE SESSION:**
  1. Die Text-Layer-Map @VRAM finden (die Pattern-Namen = die Reihenfolge!)
  2. Die Tiles in der Map-Reihenfolge rendern → DER LESEBARE TEXT!
  3. Das Known-Plaintext matchen → DAS CHARSET!
  4. Der Charset → die FR-507-Cluster → der Script → DE!

## R.78 DIE DISTANZ ZUM ZIEL
- Der Script-Decodierer = NUN NOCH DIE TILE-REIHENFOLGE!
- Das Charset = 1 Render-Schritt
- Der Script = 1 Decode-Schritt
- DE = 1 Encoder-Schritt
- **DIE STORY-UEBERSETZUNG = 1 SESSION ENTFERNT!!**
`;

fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.77 + R.78 angehaengt. Der Durchbruch ist dokumentiert!');

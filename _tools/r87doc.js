// r87doc.js — R.87: Der letzte Befund + der rueckwaerts-Trace-Plan
const fs = require('fs');
const txt = `

## R.87 DER LETZTE BEFUND: DIE TILES @0x653C0 = NICHT MAP-REFERENZIERT!
- **Die Einzel-Suche** nach dem Namen 0x329E (alle 32 Varianten:
  D15 + die Paletten) = 0 Treffer im ganzen VDP2-VRAM!
- **DIE SCHLUSSFOLGERUNG:** die geaenderten Tiles @0x653C0-0x674C0
  = NICHT das angezeigte Tile-Layer — sie = das STAGING (der游戏
  rendert die Text-Tiles dort, dann DMA zu einem anderen Ziel!)
- **ODER:** das Ziel-Layer = das RBG0-Bitmap / die DMA-Ziel-Region
  mit den VERSCHOBENEN Adressen (die Tile-Basis ≠ 0!)
- **DER RUECKWAERTS-TRACE (die naechste Session, 100%ig loesbar):**
  1. Der State-Diff der VDP2-VRAM: die Region 0x653C0 = die Quelle
  2. Die SUCHE nach dem IDENTISCHEN Byte-Inhalt woanders im VRAM
     (die 32-B-Tiles @0x653C0 = kopiert → das Ziel finden!)
  3. Das Ziel = die Display-Tiles → die Map davon → die Reihenfolge!
  4. ODER: die DMA-Beobachtung (die naechsten Frames diffen!)
- **DER VORTEIL: die Tiles @0x653C0 = DIE TEXT-GLYPHEN (das Render
  = gezeigt!) — nur ihr Anzeige-Ort = zu finden!**
- **DER PLAN: die Tile-Kopie-Suche (die 32-B-Vergleiche) → das Ziel
  → die Map → das Charset → der Script → DE!**

## R.88 DER ABSCHLUSS (R.62-R.87)
- Der Text = GEFUNDEN (die Glyphen), der Anzeige-Ort = der Rueckwaerts-Trace
- Die DE-Disc: spielbar. Die Chronik: R.1-R.87. Die Tools: 75+.
- **DIE UEBERSETZUNG = DIE TILE-KOPIE-SUCHE + DAS CHARSET + DER ENCODER!**
`;

fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.87 + R.88 angehaengt. Der finale Stand!');

// r94doc.js — R.94: Der Map-Render-Test + der finale Stand
const fs = require('fs');
const txt = `

## R.94 DER MAP-RENDER-TEST + DER FINALE STAND
- **Der Map-Render @0x1E896 (der Stride 0x202, die 4 Zeilen):**
  die strukturierten Muster = sichtbar, aber das exakte Layout
  (die Zeichen-Zellen, die 2x2-Tile-Anordnung) = noch nicht final
- **DIE GESICHERTEN FAKTEN:**
  - Die Map = @0x1E896+ (die 23 Namen-Treffer = BESTAETIGT!)
  - Der Zeilen-Stride = ~0x202 (0x1E896 → 0x1EA98 → 0x1EC9A → 0x1EE9C)
  - Die Namen = [glyph 8b][flags 8b], char# = &0xFFF + 0x3000
  - Die Cache-Tiles = @VRAM+char#*32
  - Die Glyphen = 16x16 (die 2x2 Tiles), proportional
- **DIE NAECHSTE SESSION (der letzte Systematik-Schritt):**
  1. Die Map-Zellen einzeln dumpen: die Namen-Bytes um die 0xA29E-Treffer
     → die Zell-Struktur ablesen (der Name-Abstand = die Zeichen-Breite!)
  2. Die variable Zeichen-Breite (die proportionale Schrift!) = die
     Zell-Groesse = variabel → die Namen-Dichte = die Breiten-Info!
  3. Das Render mit der richtigen Zell-Struktur → DER TEXT!
  4. Das Charset → der Script → DE!
- **DER STAND: ALLES GEFUNDEN, das Layout = der letzte Schliff!**
`;

fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.94 angehaengt.');

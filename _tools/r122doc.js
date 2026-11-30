// r122doc.js — R.122: Der Codec-Weg (die SH2-PCs + 0BOOT) bleibt die naechste Front
const fs = require('fs');
const txt = `

## R.122 DER CODEC-WEG (Zwischenstand)
- **Die SH2-PC-Kandidaten aus dem State** (MSH2 @+0x8/0xC = 0x60FE1D8/0x60FE174)
  = im WRAM-H; die Disassemblierung um 0xFE0C0-0xFE200 (sh2dis.js,
  direkt auf wramh.bin!) = DATENTABELLEN, kein sauberer Code -> die
  PC-Felder im SH2-Struct liegen woanders (die Struktur-Offsets pruefen:
  yabause sh2core.h SH2_struct: r[16] @0, pc @0x40?, pr @0x44?, gbr @0x48?).
- **Die Vorbereitung steht:** _work/wramh.bin (1 MB, die WRAM-H-Kopie) +
  sh2dis.js (der minimale SH2-Disassembler, als Modul nutzbar!).
- **DER NAECHSTE SCHRITT (Codec):**
  1. Die SH2-Struct-Offsets aus yabause sh2core.h klaren (pc/pr/gbr/vbr) ->
     den ECHTEN PC lesen -> um ihn disassemblieren.
  2. ODER: 0BOOT.BIN (416 KB) nach der 507-Load-Routine durchsuchen:
     die typischen Muster (JSR zu einer Dekompressor-Schleife mit
     R0-R3 = src/dst/len; die BSRF/BSR-Ketten).
  3. Der Dekompressor = die letzte Tuer: danach die DE-Seiten bauen.
- **Alle Werkzeuge + Erkenntnisse sind dokumentiert (R.120-R.122).**
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.122 dokumentiert!');

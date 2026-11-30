// r149doc.js — R.149: Session-Start — der Stage-Code-Bereich + der Decode-Plan
const fs = require('fs');
const txt = `

## R.149 SESSION-START: DER STAGE-CODE-BEREICH + DER DECODE-PLAN
- Der _000-vs-_002-Diff (verschiedene Dialoge!):
  - VDP1: die Charakter-Sprite-Texturen (0x4CF20, 0x4C580, 0x4D8C0...)
    = DIE NPC-PORTRAITS wechseln (die Dialogpartner!)
  - WRAM-L 0x60012-0x6C3EB (50138 B!) = der geladene Stage-Code/Block
  - WRAM-L 0xD1E58-0xD2DBF (3944 B) = der Box-Dither (die Animation)
  - Der TEXT = in keinem Diff als Zeichen/Pixel identifiziert
- Die Disassemblierung @WRAM-L 0x60000 (sh2dis) = gemischtes Code/Daten-
  Bild; der Stage-Block = nicht trivial reiner Code.
- **DER DECODE-PLAN (die naechsten Schritte):**
  1. Die SH2-Struct-Offsets (yabause sh2core.h): pc/pr/gbr/vbr aus dem
     State -> den ECHTEN PC -> die aktive Routine disassemblieren.
  2. Der ISO-Lookup im Boot: die "D_SAVIOR"-Dir + die PROGRAM-Namen;
     den Open-Aufruf fuer 507 finden (der Load = 0x2B9000!).
  3. Der 507-Header (0x2BAFC4 -> 0x1FC4) + die Load-Adresse = der
     Dekompressor-Aufruf DAVOR (die Daten -> 0x2B9000).
  4. Alternativ: die Char-Sprite-Texturen (0x4CF20!) = ueber die
     Dialogpartner -> die Szene identifizieren.
- **Der Werkzeug-Stand:** sh2dis.js (der Disassembler!), ssstagecode.js,
  ssdiff000.js, wramh.bin, die States _000-_003.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.149 dokumentiert!');

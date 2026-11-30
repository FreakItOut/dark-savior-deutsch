// r66doc.js — R.66: DAS STATE-DIFF = DER DURCHBRUCH (die Text-Puffer-Region!)
const fs = require('fs');
const txt = `

## R.66 DAS STATE-DIFF = DER DURCHBRUCH ZUM DIALOG-PUFFER!
- **Die Methode:** State-0 (18:17) vs State-1 (22:03) = verschiedene Dialoge
  → das BYTE-DIFF der WRAM-L = die Dialog-Daten-Region!
- **DAS ERGEBNIS:**
  - **WRAM-L +0x60000..0x6C400 (49 kB!) = Saturn 0x260000-0x26C400**
    = DIE DIALOG-DATEN-REGION (die einzige grosse WRAM-Aenderung!)
  - +0xD1B00-0xD3900, +0xDB200, +0xDD100-0xDEF00 = die weiteren Aenderungen
  - VDP2-VRAM-Diff: 0x10000-0x1F000 (die Raum-Tiles), 0x40000-0x48000
    (die RBG0-Map), 0x50100-0x53100 (die Box-Tiles = der Dither aendert sich!)
- **DER TEXT-PUFFER:** die Line-Table-Offsets (0x6EA, 0x872, 0xA16, 0xBD6,
  0xCAE, 0xDAA) liegen ALLE in der geaenderten Region 0x260000-0x26C400!
  Der Puffer = 0x260000 + Offset (die Daten = die strukturierten u16-Werte
  0xDA75, 0xD7EA... = noch nicht als Klartext dekodiert)
- **DIE NAECHSTE SESSION (der konkrete Plan):**
  1. Die Region 0x260000-0x26C400 (49 kB) vollstaendig strukturieren
  2. Die Line-Table @0x2B8D90 (State-1) neu lesen: die Records (x,y,w,off)
  3. Das Known-Plaintext "*: Though.... / the rumor has it..." gegen die
     Region matchen → DAS CHARSET DEKODIEREN!
  4. Der Charset → die FR-507-Cluster → der komplette englische Script!
- **DER ABSTAND ZUM SCRIPT: 1 SESSION!**

## R.67 DER SESSION-STAND (die Chronik R.1-R.66)
- Die spielbare DE-Disc: SHA d85630b4... (Phase 3+4)
- **DIE NEUE WERKZEUGKETTE (diese Session):** ssblocks2 (das YSS-Layout),
  ssdecode1/ssregs2 (die Register), ssdiff/sswramdiff (die Diffs!),
  sslinebuf/sslinebuf2 (die Line-Tables), ssboxtrue/sstextfinal2 (die Renders)
- **DER WEG ZUM TEXT:** 0x2B8D90 (die Line-Table) → 0x260000+off (der Puffer)
  → das Charset → der Script!
`;

fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.66 + R.67 angehaengt.');

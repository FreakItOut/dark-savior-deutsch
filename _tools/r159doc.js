// r159doc.js — R.159: DER SCRIPT-HANDLER GEFUNDEN (PROGRAM.004!)
const fs = require('fs');
const txt = `

## R.159 DER SCRIPT-HANDLER GEFUNDEN (PROGRAM.004 @0x38D4!)
- **PROGRAM.004 (253953 B) = der Stage-Code mit dem SCRIPT-LOADER:**
  - **Der Adress-Pool @0x38C0:** 0x002D0000, 0x002D03E0, **0x002B9000
    (= das 507!)**, 0x0029581C, 0x002A0DD0.
  - **Die Funktion @0x38D4:**
    - R9 = 0x002D0000 (**der Dialog-Puffer = WRAM-L 0xD0000**!)
    - R10 = 0x002D03E0
    - JSR 0x002A1086 / 0x002A1010 (die Thunks: \`MOV.L @R0,R0; JSR @R0\`)
    - **0x002B9004 (= 507+4!) -> der Script-Zeiger @R1!**
    - Die Skalierung \`SHLL2 R2\` (x4 = die 4-Byte-Offsets!).
    - Die Ergebnis-Writes: \`MOV.L R2,@(8,R10)\`, \`MOV.L R8,@(32,R9)\`.
  - **DIE BEDEUTUNG:** der Script (507) -> der Index/Offset -> der
    Dialog-Puffer @0x002D0000 (die Chronik: "Dialog-Puffer @0xD1B00" =
    dieser Bereich!). DIE DECODER-SCHLEIFE = in dieser Funktion + den
    Thunk-Zielen!
- **DER NAECHSTE ZUG:** das Thunk-Ziel-Pool @0xA11E0/@0xA11F2 (WRAM-L)
  lesen -> die echten Funktionen -> die Decoder-Schleife (die 4-Byte-
  Recs + das SHLL2 = die Offset-Tabelle!).
- **DIE KETTE (fast komplett):** 507 @0x2B9000 -> der Handler @0x38D4
  (PROGRAM.004!) -> 0x2D0000-Puffer -> die Render-Schicht.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.159 dokumentiert!');

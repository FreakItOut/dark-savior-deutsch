// r154doc.js — R.154: DER MAIN-LOOP + JSR-DISPATCHER GEFUNDEN
const fs = require('fs');
const txt = `

## R.154 DER MAIN-LOOP + JSR-DISPATCHER (WRAM-H 0xF23E+)
- **Der Main-Loop (LE-Code!):**
  \`\`\`
  0xF240: MOV.L @(0xF428),R0   ; der Funktionszeiger aus dem Pool
  0xF242: MOV.L @R0,R0
  0xF244: JSR @R0              ; der Subsystem-Call!
  0xF248: MOV.L @(0xF424),R0   ; der naechste
  0xF24A: JSR @R0
  ... (der Dispatcher = 10+ JSR-Calls)
  0xF2A2: ... TST R4,R4 / BT ... (die Flag-Checks)
  0xF2B0: die Speicher-Bloecke (ADD #4-Schleifen = die DMA/Copy!)
  \`\`\`
  = DER FRAME-MAIN-LOOP: die Subsysteme werden pro Frame gerufen
  (Input/Video/Sound/Dialog!).
- **Die Literal-Pools @0xF3A0-0xF43C:** die Funktions-/Struktur-Zeiger
  (byte-reversed/word-swapped = das WRAM-Format!).
- **DIE ANKER:** der Dispatcher @0xF240 -> die JSR-Ziele = die Subsysteme;
  der Dialog = EINES davon (der Typewriter @0xBF48-Status + die 507
  @0xB9000!).
- **WERKZEUG:** sh2dis.js MIT LE (word = (b[o+1]<<8)|b[o]) + die
  Literal-Pools decode (byte-reverse!). Die naechste Session: die
  10 JSR-Ziele aus den Pools lesen -> jedes disassemblieren -> das
  Dialog-Subsystem = das, das 0xBF48/0xB9000 anfasst!
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.154 dokumentiert!');

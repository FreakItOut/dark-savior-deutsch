// r152doc.js — R.152: DIE DREI DURCHBRÜCHE (LE-Code, 507-Load, Char-Tabellen)
const fs = require('fs');
const txt = `

## R.152 DIE DREI DURCHBRUECHE DIESER RUNDE
1. **DER WRAM = LITTLE-ENDIAN!** Die SH2-Disassemblierung mit LE
   (word = b[o+1]<<8 | b[o]) zeigt SAUBEREN Code @0x12594:
   \`TST #2,R0 / BF / TST #4,R0 / BF / BSR ...\` = die System-Routine!
   (Die frueheren BE-Disassemblierungen waren falsch!)
2. **DAS 507 IST GELADEN @WRAM-L 0xB9000** — mit WORT-SWAP:
   Header 0xB9000: \`00 01 00 00 2b 00 c4 af 2b 00 d2 93\` (= die
   Datei-Header-Worte geswappt!) + **die Char-Tabelle @0xB9040:
   \`01 00 14 00 02 00 17 00 ...\`** (die Paare (1,0x14),(2,0x17)!
   = der BEWEIS, dass das 507 dort liegt!)
3. **DIE RUNTIME-CHAR-TABELLE @WRAM-H 0xF140:**
   \`4c 00 14 00 69 00 14 00 69 00 14 00 ...\` = die Paare
   [ASCII-Code][0x0014]! Die Codes: 0x4C='L', 0x69='i', 0x45='E',
   0x2A='*', 0x40='@', 0x3A=':'... = **ASCII + die 0x14 (=20) =
   die Breite/Metrik!** Die Schrift = ASCII-basiert!
- **Der Dialogblock @0xBAFC4 (WRAM-L) = derselbe (geswappte, noch
  verschluesselte) Block** + ein 2-Byte-Prefix (0A 00).
- **DER DECODE-PFAD (jetzt klar!):** Das 507 liegt @0xB9000; der
  Dialogblock @0xBAFC4; die Decodierung = STREAMING (der Typewriter,
  der A-Zaehler @0xBF48!). Der Decoder-Loop = im Code (LE!) — er
  liest 0xBAFC4+ und schreibt die Zeichen.
- **Werkzeug:** sh2dis.js mit LE-Aufruf: word = (b[o+1]<<8)|b[o]!
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.152 dokumentiert!');

// r158doc.js — R.158: Session-Bilanz + der naechste Praezisions-Schritt
const fs = require('fs');
const txt = `

## R.158 SESSION-BILANZ (R.152-R.158): DIE DIALOG-ENGINE KARTIERT
- **Erreicht (alles bewiesen):**
  1. WRAM = LE -> der SH2-Code komplett disassemblierbar.
  2. Das 507 @WRAM-L 0xB9000 (wort-geswappt, Char-Tab @0xB9040).
  3. Die Runtime-Char-Tab @WRAM-H 0xF140 (ASCII + Breite 0x14).
  4. Der Frame-Main-Loop @0xF240 + der JSR-Dispatcher.
  5. Der Dialog-Handler @0xA3B8 (State-Machine #1-#4).
  6. Die State-Bodies @0xA50C/@0xAA08 (Input-Flags + JMP-@R0-Tabelle).
  7. Der Typewriter-Ring @0xBF48 (die Dialog-Status-Daten!).
- **DER NAECHSTE PRAEZISIONS-SCHRITT (der Decoder):**
  1. Der Loader: WER schreibt das 507 nach 0x002B9000? Die CD-Read-
     Funktion + der Aufruf (die Stage-Init!). Die Suche: die 0x002B9000-
     Referenzen im GANZEN Code (nicht nur der Dialogbereich!) — der
     Treffer @0x156A5 = eine Tabelle; die echte = ein MOV.L-Literal
     in einem Loader.
  2. Der State-1-Body = der Typewriter (liest die Zeichen + schreibt den
     Ring @0xBF48 + die Tiles). Die Bodies ab @0xA3FC = die Ziele
     (0xA50C, 0xAA08, ...) vollstaendig durchgehen.
- **Die Werkzeugkette steht komplett:** sh2dis.js (LE!), ssdiff*.js,
  die Font-DB, die State-Dumps.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.158 dokumentiert!');

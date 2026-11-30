// r42doc.js — R.42: der SH2-Disassembler + die CPK-API lokalisiert!
const fs = require('fs');
const txt = `

## R.42 DER SH2-DISASSEMBLER + DIE CPK-API LOKALISIERT (der Codec-Durchbruch beginnt!)
- **sh2dis.js = der funktionale SH2-Disassembler** (die Kern-Opcodes:
  MOV/ADD/CMP/BT/BF/BRA/BSR/JSR/RTS/MOVA/die PC-relativ-Tabelle-Loads).
- **Die CPK-String-Umgebung @0x7120-0x7174 (die File-Offsets!) dekodiert:**
  - @0x7120: die Funktion: MOV.L @(0x712c),R1 / MOV.L R5,@R1 / RTS
    → der Pointer @0x712c = 0x060f3d28 (die Runtime-Adresse!)
  - @0x7130: DIE CPK-API-FUNKTION:
      2fe6        MOV.L R14,@-R15        (Prolog)
      4f22        STS.L PR,@-R15
      d106        MOV.L @(0x7150),R1     (R1 = [0x060f0e28])
      2142        MOV.L R4,@R1           (der Parameter speichern)
      6012        MOV.L @R1,R0           (zuruecklesen)
      8803        CMP/EQ #3,R0           (DER MODUS-CHECK: ==3!)
      7140: d104  MOV.L @(0x7154),R1     (R1 = [0x06020180])
      7142: 410b  JSR @R1                (DER CALL in die Tabelle!)
      714a: 000b  RTS
  - @0x7154 = der Pointer 0x06020180 = MIT DER LOAD-BASIS 0x06000000 =
    der File-Offset 0x20180 = die Daten: 09 6a | 0c 8c | 0f ab | 12 c8 ...
    (die Stride-3-Folge = die Char-Breiten/Advance-Tabelle?!)
- **Die Pointer-Tabelle:** @0x712c = 0x060f3d28; @0x7150 = 0x060f0e28;
  @0x7154 = 0x06020180 (= der File 0x20180 bei der Basis 0x06000000!).
- **DER MODUS-CHECK CMP/EQ #3** = die CPK-API = die 3 Modi (die Modi
  Komprimieren/Dekomprimieren/Init?) — der JSR-Ziel = die Modus-Tabelle!

## R.43 DIE NAECHSTE SESSION: DER CODE-TRACE ZUM DEKOMPRESSOR
1. **Die Funktion hinter dem JSR @0x06020180:** die File-0x20180-Region =
   die Sprungtabelle/die Modus-Funktionen disassemblieren (sh2dis.js!).
2. **Der Modus-Check-Umfeld:** die Register-R4 = der Modus; die anderen
   Register (R5/R6 = die Zeiger auf die Quell-/Ziel-Daten!).
3. **Der Dekompressions-Kern:** die Funktion mit den Bit-Operationen
   (SHLL/SHLR/ROT/AND #1...) + den Kopier-Schleifen = DER ALGORITHMUS!
4. Der Algorithmus in JS → die 507-Dekompression → der Klartext!
5. Der Rueckweg: der Compressor → die DE-Disc.
- **Die Werkzeuge:** sh2dis.js (der Disassembler = fertig!), cpkptrs.js,
  die ganze _tools/-Sammlung. **Der Codec = 2-3 fokussierte Schritte entfernt!**
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.42 + R.43 angehaengt.');

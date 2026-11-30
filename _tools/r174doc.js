// r174doc.js — R.174: Decoder-Helfer entschluesselt
const fs = require('fs');
const txt = `

## R.174 DECODER-HELFER FUN_002A686C ENTSCHLUESSELT

### Der Helfer
\`\`\`
RAM 0x2A686C:  MOV #0x1F,R0
               CMP/HI R0,R5          ; r5 > 0x1F ?
               BT   0x2A689C
               MOVA @(0x2A687C,PC),R0 -> 0x2A6880
               MOV.B @(R0,R5),R5      ; r5 = (signed byte) Tabelle[0x2A6880+r5]
               ADD  R5,R0
               JMP  @R0
               MOV  R4,R0             ; Delay-Slot: Rueckgabewert = r4
\`\`\`
Tabelle ab 0x2A6880 (32 Byte): 64 62 60 5E 5C 5A 58 56 54 52 50 4E 48 46 44 42
                               40 3E 3C 3A 32 30 2E 2C 2A 28 26 20 ...
Die 32 Handler bestehen aus Ketten von \`SHAR R0\` / \`SHLR8\` / \`SHLR16\`.
=> **FUN_002A686C(r4,r5) = r4 >> k  (variabler Rechtsshift, k = 0..31)**

### Aufruf im Decoder
\`uVar4 = (*PTR_FUN_002a4fd8)(0x80, 0);\`
r5 = 0 -> Tabelle[0] = 0x64 = +100 -> Ziel 0x2A6880+100 = **0x2A68E4**
0x2A68E4 = \`SHAR R0\`  (0x4021), 0x2A68E6 = RTS
=> **Ergebnis = 0x80 >> 1 = 0x40**

**Das aendert die Bit-Semantik:** nach einem Blatt startet die Symbol-Lesung
mit Maske **0x40**, nicht 0x80 - d. h. die ersten 7 Symbolbits liegen in den
Bits 6..0 des aktuellen Bytes, das 8. Bit im Folgebyte.

### Was der Decoder sonst sagt (bestätigt)
- Bitmaske der Baum-Navigation: **0x0080** (u16 @Datei 0x2FD4), MSB-first
- Byte-Nachladen: Maske >>= 1; wenn 0 -> Zeiger++ und Maske = 0x80
- Blatt-Symboladresse: \`pcVar7 = treeStart + iVar6 - 1\`
  (iVar6 wird im Skip-Zweig dekrementiert) -> Symbolbytes liegen **relativ
  zum Baumstart vor/hinter dem Bitstring**, nicht inline als 8 Bit
- Neue Kontextnummer = dekodiertes Symbol (\`param_1[5] = uVar5\`)
- Terminator: Vergleich mit \`param_1[2]\`

### Getestet und ausgeschlossen (Strukturtest)
Fuer alle 116 belegten Kontexte wurde geprueft, ob ein naiver Praefix-Parser
(0/1 = innerer Knoten/Blatt, 8 Bit Symbol inline) **exakt bis zum naechsten
Kontext-Offset** laeuft:
\`\`\`
leafBit  treeOrder  symBits   exakt/116
   0        msb        8         3
   1        msb        8         0
   0/1      lsb        8         3 / 0
   0/1      msb/lsb     0         0
\`\`\`
=> Das naive Praefixformat ist **widerlegt**; die Symbolablage ist anders
(separater Symbolblock relativ zum Baumstart, Startmaske 0x40).

### NAECHSTER SCHRITT (deterministisch, kein Raten mehr)
Den SH2-Decoder **instruktionsgenau simulieren** (Register + Byte-Speicher):
- Code: \`FUN_002A4EE0\` (Vollisting vorhanden), Helfer \`FUN_002A686C\` = >>k
- Struktur-Objekt: [0]=0x2B75DC (Baumtabelle), [1]=0x2BAFC4 (Eintragstabelle),
  [2]=Terminator, [3]=Datenzeiger, [4]=0x80, [5]=Kontext
Damit ergibt sich das Baumlayout von selbst - kein Format-Raten mehr.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.174 dokumentiert.');

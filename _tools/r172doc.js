// r172doc.js — R.172: Ghidra-Decompiler-Lauf (Bankloader + Caller)
const fs = require('fs');
const txt = `

## R.172 GHIDRA-DECOMPILER: BANKLOADER, CALLEES, CALLER

### WICHTIGE OFFSET-KORREKTUR
**Dateioffset = RAM-Adresse - 0x00292000.**
Der Bankloader liegt damit bei **RAM 0x2958D4** (= Datei 0x38D4).
Der zuvor versehentlich angesprungene Wert 0x2938D4 entspricht Datei 0x18D4
und ist eine **andere** Funktion (Panel-/Font-Setup mit Pool bei Datei 0x1A3C).
Gegenprobe an den Rohbytes: Datei 0x38C0-0x38D3 = Literal-Pool
(0x002D0000, 0x002D03E0, 0x002B9000, 0x0029581C, 0x002A0DD0), Code ab 0x38D4.

### Ghidra-Autoanalyse deckt program.004 nur teilweise ab
- 24.131 von ~127.000 moeglichen Instruktionen (19 %) als Code erkannt.
- Ursache: Code und Literal-Pools sind stark verschraenkt (Pools mitten im
  Code, z.B. Datei 0x38C0-0x38D3 direkt vor dem Loader; Datei 0x3914-0x392B
  mitten zwischen zwei Funktionen).
- Abhilfe: eigenes Skript \`FIX_DECOMP.java\` -> \`disassemble(addr)\` +
  \`createFunction\` erzwingt die Analyse an beliebigen Adressen.

### Dekompilierter Bankloader (RAM 0x2958D4, 66 B)
\`\`\`c
void F_2958D4(void) {
  ... (prolog, 3 pushes, add -0x18,r15) ...
}
\`\`\`
Abgeleitete Semantik (aus Listing + Pools):
\`\`\`
0x2958DC  mov.l @(0x295918,pc),r9   -> r9  = 0x002D0000   (Dialogpuffer)
0x2958DE  mov.l @(0x29591C,pc),r10  -> r10 = 0x002D03E0   (Seiten-Struktur)
0x2958E0  mov.l @(0x295920,pc),r0   -> r0  = 0x002A1086   (Thunk, Init)
0x2958E2  jsr @r0
0x2958F6  mov.l @(0x295928,pc),r1   -> r1  = 0x002B9004
0x2958FA  mov.l @r1,r1              -> r1  = 0x002BAFC4   (Bank-Zeigertabelle)
...       Index*4 + Tabellenbasis -> Wert nach 0x2D03E8, Flag 0x2D0020 = 1
\`\`\`
=> Der Loader ist eine **Setup-/Seitenwahl-Routine**, KEIN Decoder.

### Callees (17) / Caller (1)
- Callees u.a. FUN_002940DC, FUN_002A6494, FUN_0029662C, FUN_00295AE0,
  FUN_002A4E8C, FUN_0029610C, FUN_002A4A1C (SDK-/Task-Helfer).
- Caller: **FUN_0029FB58** (Datei 0xDB58) — einziger Aufrufer.

### Konsumenten des Seitenzeigers 0x002D03E8
Ghidra-XREF: nur zwei Stellen, RAM 0x295DD8 und 0x29608A.
- **FUN_00295DD4** (40 B): Task-Init, schiebt 0x00295E08 als Rueckruf.
- **FUN_0029607C** (120 B): Zustands-/Flagroutine
  (\`or 0xc0\`, \`and 0xbf\`, \`or 0x80\` auf Struktur +0x18) — kein Decoder.

### Stand
Die Kette Loader -> Seitenzeiger -> Konsument ist vollstaendig dekompiliert
und enthaelt **keinen** Huffman-Decoder. Der Decoder muss ueber den
**Rueckruf 0x00295E08** (Datei 0x3E08) bzw. dessen Auftraggeber erreicht
werden, oder ueber FUN_0029FB58 (einziger Caller des Loaders).

### Werkzeuge (einsatzbereit)
\`\`\`
Ghidra 12.2: C:\\Users\\FreakItOut\\ghidra_12.2_PUBLIC
Projekt:     _work\\ghidraproj (DS) mit PROGRAM004.bin (0x292000)
             und wramh_be.bin (0x06000000)
Skripte:     _tools\\ghidra\\FIND_DECODER.java  (Ranking Bit-Leser-Signatur)
             _tools\\ghidra\\DECOMP.java        (Root + Callees + Callers)
             _tools\\ghidra\\FIX_DECOMP.java    (erzwingt Disasm/Decompile)
Aufruf:      analyzeHeadless _work\\ghidraproj DS -process PROGRAM004.bin
             -noanalysis -scriptPath _tools\\ghidra -postScript FIX_DECOMP.java 0x2958D4
\`\`\`
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.172 dokumentiert.');

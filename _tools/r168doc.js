// r168doc.js — R.168: XREF-Analyse (echte Pool-Aufloesung)
const fs = require('fs');
const txt = `

## R.168 XREF-ANALYSE MIT ECHTER POOL-AUFLOESUNG

### Methode
Alle \`MOV.L @(disp,PC),Rn\` (Opcode 0xD0..0xD5) linear gesammelt, Zieladresse
nach SH2-Regel \`((PC+4) & ~3) + disp*4\` berechnet und den u32-Wert gelesen.
Ergebnis: **5693 Pool-Referenzen, 3190 verschiedene Zielwerte**,
davon **763 in die Datei selbst** und **16 in den Bankbereich 0x2B9000..0x2D0000**.

### Die 16 Bankbereich-Ziele (VOLLSTAENDIG)
\`\`\`
0x2B9000  von 4:  0x3862 0xD68C 0x13302 0x13320
0x2B9004  von 5:  0x18F0 0x2A34 0x2A9C 0x2B04 0x38F6   <- Bankzeiger!
0x2B9008  von 2:  0x39CE 0x13268
0x2B900C  von 1:  0x13260
0x2B9010  von 1:  0x13278
0x2B9014  von 1:  0x13270
0x2B9018  von 1:  0x13252
0x2B901E  von 1:  0x14100
0x2B9022  von 1:  0x140A4
0x2B9026  von 1:  0x14080
0x2B902A  von 1:  0x140C8
0x2B902C  von 2:  0x3B7E 0x9DAC
0x2B9030  von 2:  0x3562 0xD30A
0x2B9034  von 1:  0x133BC
0x2B9038  von 4:  0x9152 0x95A8 0x99F2 0xA4B8
0x2C2888  von 1:  0x20864
\`\`\`
Zusaetzlich: **50 verschiedene Ziele im Dialogpuffer-Bereich 0x2D0000-0x2DFFFF**,
darunter 0x2D0000 (49 Stellen), 0x2D0454 (35), 0x2DA080 (19), 0x2D012C (12),
0x2D020C (10), 0x2D02C0 (10) -> das ist der Dialog-/UI-Zustandsbereich.

### Ergebnis der Disassembly der vier "neuen" 0x2B9004-Nutzer
- **0x18D2-0x19xx**: Fenster-/Panel-Aufbau (setzt Puffer 0x2D00EC/0x2D00D4,
  ruft SDK-Zeichenroutinen, viele \`SUBC\`-Offsets aus einer Tabelle).
- **0x2A1C, 0x2A84, 0x2AEC**: drei fast identische Panel-Update-Funktionen;
  sie laden \`*(u32*)0x2B9004\` nur als **Datenzeiger** (R6) fuer SDK-Aufrufe
  und setzen Flags (\`OR #4\`, \`OR #2\`).
=> **Keiner davon ist der Huffman-Decoder.** Sie behandeln Fenster/Status.

### Bewertung
Ohne echtes Callgraph-/XREF-Werkzeug (Ghidra/IDA) ist der Decoder in diesem
verschachtelten Code nicht zuverlaessig zu finden. Alle billigen Heuristiken
sind jetzt ausgeschoepft (Struktur-Scan, Kraft-Test, Bit-Dichte, Pool-Cluster,
0x83-Suche, monotone Tabellen, u16/u32-Fenster).

### Naechster Schritt (praezise Anleitung)
Ghidra, neues Projekt, Import \`PROGRAM.004\` als Raw Binary, Language
**SH-2 big-endian (32-bit)**, Base Address **0x00292000**. Dann:
1. \`Analysis > Auto Analyze\` (mit "Aggressive Instruction Finder" aus).
2. Im Listing \`0x002B9004\` suchen -> alle 5 Referenzen anspringen.
3. Von 0x2938D4 ausgehend die aufgerufenen Funktionen verfolgen; die
   Decoder-Funktion ist diejenige, die einen **Byte-Wert als Index** in eine
   Tabelle benutzt und dann **Bit fuer Bit** (\`TST #imm,Rn\` / \`BF\`) abarbeitet.
4. Die 132-Kontext-Tabelle erscheint als Datenblock mit ~132 Zeigern/Eintraegen
   in der Naehe dieser Funktion.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.168 dokumentiert.');

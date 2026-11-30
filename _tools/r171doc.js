// r171doc.js — R.171: Ghidra 12.2 installiert und gelaufen
const fs = require('fs');
const txt = `

## R.171 OPTION (A) AUSGEFUEHRT: GHIDRA 12.2 IM EINSATZ

### Installation (erledigt)
- **Ghidra 12.2 PUBLIC** heruntergeladen (569.712.708 B, SHA256 laut Release
  \`2c2cd776...a7be67\`) und entpackt nach
  \`C:\\Users\\FreakItOut\\ghidra_12.2_PUBLIC\`.
- Vorhandenes **Java 25 (Temurin 25.0.5)** wird von Ghidra 12.2 akzeptiert
  (kein JDK-21-Downgrade noetig).
- **Wichtig:** Ghidra 12.x hat **kein Jython** mehr (\`.py\`-Skripte brauchen
  PyGhidra/CPython). Analyseskript deshalb als **Java**:
  \`_tools/ghidra/FIND_DECODER.java\`.

### Sprache / Basis
- Language-ID: **\`SuperH:BE:32:SH-2\`** (aus \`superh.ldefs\` verifiziert)
- Loader: \`BinaryLoader\` mit \`-loader-baseAddr\`
- Projekte: \`_work/ghidraproj/DS\` mit
  - \`PROGRAM004.bin\` (Basis **0x00292000**), 253.953 B
  - \`wramh_be.bin\` (Basis **0x06000000**), 1.048.576 B
    (aus dem Save-State, 16-Bit-Wort-getauscht -> echtes Big-Endian;
    Probe @0xF240 = \`d079 6002 400b 0009\` = der Main-Loop-Dispatcher)

### Analyse-Ergebnisse
\`\`\`
PROGRAM004.bin : 24.131 Instruktionen, 392 Funktionen (11 s Auto-Analyse)
wramh_be.bin   : 39.970 Instruktionen, 685 Funktionen
\`\`\`
Bankzeiger-Referenzen (Ghidra, program.004):
\`\`\`
002958FA  READ  <keine Funktion>
002938F2  READ  FUN_002938d2   (= Bankloader 0x38D4)
00294A9E  READ  FUN_00294a84
00294B06  READ  FUN_00294aec
\`\`\`
Top-Bit-Dichte (Laufzeitbild): FUN_06026e9e, FUN_060192d0, FUN_06027518,
dann ein **Cluster 0x06011A18..0x0601236E** (11A18, 11B1C, 11BB2, 11C2E,
11C34, 11D94, 12264, 122BA, 12314, 1236E) = Familie aehnlicher Routinen.
- FUN_06011A18: byteweise Tabellen-Lookups mit Grenzwert-CMP/HS
  (Pools 0x6011AEC..0x6011B18) -> Metrik-/Zuordnungstabelle, kein Bitstrom.
- FUN_06011D94: als "Funktion" erkannt, aber **falsch ausgerichtet**
  (Ghidra-False-Positive, Bytes als \`MOV.B R0,@(R0,R1)\` etc.).
- Decoder-typische Konstanten (0x83/0x84/0x3FF/0x108/0x264/0x1FF/0xFFF):
  in program.004 **keine** als Skalaroperand; im Laufzeitbild nur
  GBR-relative Zugriffe (\`mov.b @(0x83,gbr)\`) = Variablen, keine Konstanten.

### NEUE SCHLUSSFOLGERUNG (wichtig)
Der Umstand, dass **keine** Baumdaten auffindbar sind - weder als
Code-Laengen-Array (Kraft-Test), noch als Knotenarray, noch als
Zeiger-/Offsettabelle, und dass auch Ghidra mit 24k/40k Instruktionen
nichts Derartiges zeigt - legt nahe:
**Die Huffman-Baeume stehen NICHT statisch in der Datei, sondern werden
zur Laufzeit aus einer kompakten Beschreibung aufgebaut** (die "132 entrees
de contexte" in program.004 duerften diese Beschreibung sein).
Das erklaert saemtliche negativen Strukturtests der letzten Runden.

### Werkzeugstand fuer die naechste Session
- Ghidra 12.2 laeuft headless mit Java 25, Projekt ist angelegt.
- Skript: \`_tools/ghidra/FIND_DECODER.java\`
  Aufruf:
  \`\`\`
  analyzeHeadless _work\\ghidraproj DS -process PROGRAM004.bin -noanalysis ^
     -scriptPath _tools\\ghidra -postScript FIND_DECODER.java -readOnly
  \`\`\`
- Naechster sinnvoller Schritt: im Ghidra-GUI (oder per Decompiler-Skript)
  **FUN_002938d2 (Bankloader)** und seine Callees dekompilieren, danach die
  Aufrufer des Loaders -> dort liegt der Pfad zum Zeichenstrom.
- Alternativ weiterhin: SaviorVGP fragen (schnellster Weg zum Baumlayout).
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.171 dokumentiert.');

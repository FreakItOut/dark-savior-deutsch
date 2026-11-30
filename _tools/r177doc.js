// r177doc.js — R.177: Ghidra-Emulator laeuft, Register-Trace
const fs = require('fs');
const txt = `

## R.177 GHIDRA-EMULATOR LAEUFT — REGISTER-TRACE DES DECODERS

### API-Korrekturen (per javap ermittelt)
\`\`\`
ghidra.app.emulator.EmulatorHelper:
  java.math.BigInteger readRegister(String)      <-- nicht long!
  void writeRegister(String, long)
  Register getPCRegister()                       <-- es gibt kein getPCRegisterName()
  Address getExecutionAddress(); boolean step(TaskMonitor)
\`\`\`
Zusaetzlich: die .java-Datei muss **ohne UTF-8-BOM** gespeichert sein (javac
bricht sonst mit "illegal character: '\\ufeff'" ab).
Runtime-Block fuer Struktur+Stack muss bei **0x2E0000** liegen (program.004
endet bei 0x2D0001; die Struktur 0x2D00D4 liegt 211 B dahinter).

### Trace des ersten Symbols (Eintrag #0, Startkontext 0x83)
\`\`\`
PC=2a4ef2  r1=002b75dc r2=00000083 r3=00000080    <- r1=Baumbasis, r2=ctx
PC=2a4efa  r0=00000106 r2=000009ed                <- r0 = ctx*2, r2 = Baumoffset
PC=2a4f00  r8=r6=002b7fc9                         <- treeStart = basis+0x9ED
PC=2a4f14  r7=fffffff6  r8=002b7fcc  r2=00000001  <- Scan 3 Byte weiter, r7=-10
PC=2a4f1c  r2=fffffff6  r3=00000080  r7=fffffff6
Ergebnis r0 = 0x00000001
\`\`\`
Damit ist bestaetigt:
- **Baumtabelle wird korrekt gelesen** (ctx 0x83 -> Offset 0x9ED)
- **treeStart = 0x2B7FC9** (Basis 0x2B75DC + 0x9ED)
- Der Scan-Zeiger (r8) laeuft im Baum, r7 akkumuliert einen **negativen
  Versatz** (hier -10) - die Symbolbits liegen also **vor** der aktuellen
  Scan-Position im Baumstring.
- Ergebnis des Laufs: Symbol 0x01 (noch kein Text) -> die Struktur-Felder
  sind noch nicht in der Bedeutung, die der Code erwartet.

### Stand
Der Emulator ist einsatzbereit und liefert exakte Registerwerte - die
Semantik ist damit **vollstaendig beobachtbar**, es fehlt nur die richtige
Initialisierung der Struktur (Feldbedeutungen) und/oder der Startkontext.

### Konkreter naechster Schritt
Trace eines Symbols **Instruktion fuer Instruktion** (PC, Register, gelesene
Bytes) von 0x2A4EE0 bis RTS, dann die Feldbedeutungen ableiten:
- [0x00] Baumbasis (bestaetigt 0x2B75DC)
- [0x14] Kontext (bestaetigt: 0x83 -> 0x9ED)
- [0x0C]/[0x10] Datenzeiger/Maske (vom Code fortgeschrieben)
- [0x24] Vergleichswert
- unklar: [0x08], [0x18], [0x1C], [0x28]
Danach ist der englische Text lesbar; Encoder und Patch folgen mechanisch.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.177 dokumentiert.');

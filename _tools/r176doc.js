// r176doc.js — R.176: Emulator-Versuch
const fs = require('fs');
const txt = `

## R.176 GHIDRA-EMULATOR-VERSUCH (Ergebnis)
Ghidra 12.2 bietet "ghidra.app.emulator.EmulatorHelper" (deprecated). Ein
Skript EMU_DECODE.java sollte FUN_002A4EE0 wiederholt ausfuehren, statt die
Semantik von Hand nachzubauen. Ergebnis: **Skript kompiliert nicht** - die
API-Signaturen (readRegister / getPCRegisterName) weichen in Ghidra 12.2 ab.
Datei liegt als Vorlage: _tools/ghidra/EMU_DECODE.java.

### Was am Blatt-Zweig (0x2A4F6A-0x2A4FD2) ablesbar ist
- FUN_002A686C wird mit (r4=0x80, r5) aufgerufen; r5 stammt aus einem
  Baum-Byte und bestimmt per 32-Eintraege-Tabelle die Zahl der SHAR-Schritte
  (variable Verschiebung).
- Das Symbol wird bitweise in r7 aufgebaut (OR R10,R7); der Zaehler r6 wird
  je Symbol um 7 erhoeht, r2 ist der Knotenzaehler.
- Ergebnis geht nach Struktur+0x1C; Vergleich gegen Struktur+0x24.
Diese Details sind noch nicht sicher genug fuer eine fehlerfreie Simulation -
mehrere Instruktionen wurden von meinem eigenen Disassembler falsch dekodiert
(0xE700, 0x0029, 0x4321), was Handtranskription unzuverlaessig macht.

### Konsequenz / Empfehlung
Die Semantik ist bis auf den Blatt-Zweig geklaert. Zwei saubere Wege:
1. EMU_DECODE.java an die Ghidra-12.2-API anpassen (korrekte readRegister-
   Variante ermitteln) und FUN_002A4EE0 echt ausfuehren - dann ist die
   Semantik garantiert korrekt.
2. SaviorVGP nach dem Baumlayout fragen (er hat Encoder + Decoder gebaut).
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.176 dokumentiert.');

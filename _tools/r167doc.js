// r167doc.js — R.167: Disassembler-Weg (a) — Ergebnis
const fs = require('fs');
const txt = `

## R.167 WEG (1): DISASSEMBLER-SUCHE NACH DEM HUFFMAN-DECODER

### Durchgefuehrt (program.004, Basis 0x292000)
1. **Literal-Pool-Analyse**: 2085 Zeiger in die eigene Datei gefunden.
   Ziel-Histogramm (Top): 0x15000 (100 Zeiger), 0x26000 (92), 0xC000 (72),
   0xCC00 (69), 0x14800 (68), 0xEC00 (64), 0x26C00 (64), 0x12C00 (59).
   - Bereich **0x15000**: Tabelle von Zeiger-Arrays auf 0x292C0A..0x293600
     (Dispatch-/Szenen-Tabellen).
   - Bereich **0x26000**: oben ASCII+0xFF-Paare (0x20FF, 0x21FF, 0x22FF,
     0x23FF, 0x25FF), ab 0x26054 eine **(Zeiger,Groesse)-Tabelle**
     (z.B. 0x060DEF00/2, 0x002FB004/0x80, 0x002FB006/1, 0x002FB007/1,
     0x060DEFFB0/2, 0x002FB0C3/1, 0x002FB0C4/0x18, 0x002FB02A/2, ...)
     -> Speicher-Init-Tabelle (Adresse + Laenge). NICHT die Baeume.
2. **Kontiguierliche Zeigertabellen** (>=64 x u32 in ein 16-K-Fenster):
   **0 Treffer** -> die 132-Kontext-Tabelle ist KEIN zusammenhaengendes
   u32-Zeigerarray.
3. **Vorkommen von u16 0x0083** (Terminator-Konstante): nur 9 Stellen, ohne
   regelmaessige Abstaende -> keine Kontext-Tabelle mit 0x83 als Endwert.
4. **Bit-Operations-Dichte** (SHLL/SHAL/SHLR/SHAR/ROTL/ROTR/TST/BF/BT je
   0x100-Fenster): Durchschnitt 5,2 %, Maximum **41 % @0x8B00**.
   Disassembly 0x8AC0-0x8BC0 zeigt aber eine **Zustandsmaschine mit
   JSR/JMP @R0-Dispatch** (Pools: 0x0029E290, 0x002A0F60, 0x0029E290,
   0x002A1100, 0x002A3111) - kein Bit-Leser.

### Fazit
Die Baeume/der Decoder sind mit Byte-Heuristiken **nicht** auffindbar.
Grund: der SH2-Code ist stark verschachtelt, mit indirekten Spruengen
(JMP @R0) und mehreren Funktionstabellen; ohne echtes Cross-Referenz- und
Callgraph-Werkzeug ist die Trefferquote zu niedrig.

**Empfehlung (naechste Session):**
- **Ghidra (kostenlos) oder File Lab** auf \`D_SAVIOR/PROGRAM.004\` anwenden,
  Ladebasis **0x00292000**, SH-2 Big-Endian. Dann:
  - XREF auf die Literal-Pools der Bankleser suchen
  - nach der Funktion suchen, die einen Byte-Wert als Tabellenindex nutzt
    und dabei Bit fuer Bit (TST #imm / BF) abarbeitet
  - die 132 Kontexte muessen als Tabelle mit ~132 Eintraegen sichtbar sein
- **Oder** SaviorVGP direkt fragen (Delta-Island-PN / YouTube @SaviorVGP):
  er hat Decoder und Encoder gebaut; das ist der schnellste Weg.

### Was bereits fertig ist (bleibt gueltig)
- Format: kontextueller Huffman Ordnung 1, 0x83 = Start/Ende (R.163)
- Bank: u16 Tabellengroesse + 16-Bit-Gruppenoffsets, Eintraege
  \`[1 Byte Laenge][Huffman]\`, 256 pro Gruppe (R.166, an allen 11 Gruppen
  aller 4 Banken verifiziert)
- **2816 Dialog-Slots** inventarisiert, exakte Byte-Grenzen:
  \`_work/dialog_entries.json\`
- Keine Verschluesselung; Akzente im Font vorhanden
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.167 dokumentiert.');

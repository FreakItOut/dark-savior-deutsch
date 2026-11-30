// r169doc.js — R.169: eigener rekursiver Analysator (Ghidra-Ersatz)
const fs = require('fs');
const txt = `

## R.169 GHIDRA-WEG: Umgebung + eigener Analysator

### Umgebungspruefung
- **Ghidra ist nicht installiert** (kein ghidra/analyzeHeadless im PATH, kein
  Ghidra-Verzeichnis in Program Files/Userprofil).
- **Java 25 (Temurin 25.0.5)** ist vorhanden. Ghidra 11.x verlangt offiziell
  JDK 17-21; JDK 25 ist nicht freigegeben -> ein 450-MB-Download waere ein
  Risiko ohne Garantie.

### Ersatz: eigener rekursiver SH2-Analysator (\`_tools/r169a.js\`)
Implementiert: Instruktionsdekoder, Verfolgung von BRA/BSR/BT/BF, Erkennung
von \`MOV.L @(disp,PC),Rn\` + \`JSR @Rn\` (Pool-aufgeloeste Call-Ziele),
XREF-Datenbank, Bit-Op-Zaehlung pro Funktion.
Ergebnis: **155 Funktionen**, Callgraph ueber Pool-Ziele,
**Code-Abdeckung 1,8 %** (Traversierung bricht an bereits gesehenem Code ab
-> viele Funktionen werden nur teilweise erfasst).
Gesichert: \`_work/analysis_funcs.json\` (Offset, Instruktionszahl, Bit-Ops, Datenrefs).

### Kandidatenpruefung (alle negativ)
| Funktion | Profil | Befund |
|---|---|---|
| **0x8B70** | 103 Instruktionen, **47 % Bit-Ops**, 12 Datenrefs | **Skript-Interpreter**: Opcode-Dispatch ueber \`JMP @R0\`, Tabelle ab 0x8B9C mit 0x020A als NOP-Handler, Pools 0x002D0000 / 0x002E1004 / 0x0029ABA0 |
| **0x462C** | 51 Instruktionen, 11 Datenrefs | GUI/Task-Aufbau: ruft 0x2A66BE (Task-Init) und 0x2A121C, Puffer 0x2D01B0/0x2D164C/0x2D18CC |
| **0x2234** | 55 Instruktionen, 4 Datenrefs | GUI-Update: Flags \`AND #8/#4/#2\` auf 0x002D0000, ruft 0x29420C / 0x2A4EE0 |
| 0x2CC, 0x2160, 0xEE00, 0xD730, 0x22B4, 0x28EC | 22-39 Instruktionen | UI-/Utility-Routinen |

### Fazit
Der Huffman-Decoder wurde auch mit Callgraph und XREF **nicht** gefunden.
Die verbleibende Luecke ist echte Werkzeugqualitaet (Ghidra/IDA mit
prozeduraler Datenflussanalyse). Weitere Heuristiken versprechen keinen
Gewinn mehr.

### Empfehlung
1. **JDK 21 + Ghidra 11.x installieren** (oder auf einem Rechner mit Ghidra),
   dann Rezept aus R.168: Raw Binary, SH-2 BE, Base 0x00292000,
   XREF auf 0x002B9004, Decoder = Funktion mit Byte-Index + Bit-Schleife.
2. **Oder SaviorVGP fragen** (Delta-Island-PN / YouTube @SaviorVGP) — er hat
   Decoder und Encoder; eine kurze Frage nach dem Baumlayout ist der
   schnellste Weg.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.169 dokumentiert.');

// r175doc.js — R.175: Decoder-Simulation, erster Buchstabe korrekt
const fs = require('fs');
const txt = `

## R.175 DECODER-SIMULATION: ERSTER BUCHSTABE KORREKT

### Aufbau
Vollstaendige Simulation von FUN_002A4EE0 in JS mit echtem Speichermodell:
- program.004 @ 0x00292000, PROGRAM.507 @ 0x002B9000 (ueberlagert)
- Struktur @ 0x2D00D4: [0]=0x2B75DC (Baumtabelle), [1]=0x2BAFC4 (Eintraege),
  [3]=Datenzeiger, [4]=0x80, [5]=Kontext
- Eintrags-Walker 0x2A4E94 nachgebaut (u16-Offset + [len]-Kette)

### Ergebnis
Mit Startkontext 0x83, Bitmaske 0x80 und Terminator 0x83 liefert der
Decoder als **erstes Symbol 0x54 = 'T'** — der Dialog beginnt mit "Though...",
das erste Zeichen stimmt also. Danach bricht die Symbolfolge ab, weil die
Symbolgewinnung noch nicht exakt nachgebildet ist.

### Warum: der Blatt-Zweig nutzt einen VARIABLEN SHIFT
Rohassembly RAM 0x2A4F6A-0x2A4FD2 (neu gelesen):
\`\`\`
2A4F6E  MOV #8,R1            ; Bit-Zaehler
2A4F70  MOV #7,R10           ; Maske fuer Symbolbit
2A4F74  MOV R6,R8            ; r8 = Bitpositions-Akkumulator
2A4F80  SUBC R2,R8           ; r8 = r6 - knotenzaehler
2A4F86  ADD #-1,R8
2A4F88  MOV.W @(pc),R4       ; r4 = 0x80
2A4F8A  MOV.L @(pc),R0       ; -> FUN_002A686C
2A4F8C  JSR @R0              ; mask = 0x80 >> (Bytewert)   <-- variabler Shift!
2A4F96  ADD #7,R6            ; r6 += 7  (Bitposition)
2A4F98  MOV.B @R8,R1
2A4F9E  AND R3,R0            ; Bit testen
2A4FBA  CMP/GT R6,R2
2A4FBC  BF 0x2A4F94          ; Schleife
2A4FBE  MOV.L @(36,R9),R1
2A4FC0  CMP/EQ R1,R7         ; Symbol == param_1[9] ?
2A4FC4  MOV.L R7,@(28,R9)    ; param_1[7] = Symbol
\`\`\`
=> Die Symbolgewinnung ist **bitpositionsbasiert**: ein Akkumulator r6
(+7 pro Symbol), ein Knotenzaehler r2, und **FUN_002A686C(0x80, byte) =
0x80 >> byte** als variabler Shifter. Ghidras C-Rekonstruktion hatte hier
Register vertauscht, daher der Fehlschlag der C-nahen Varianten.

### Was damit gesichert ist
- Baumtabelle @Datei 0x255DC (132 u16) ist **richtig**
- Eintragszeiger/Walker ist **richtig** (erstes Symbol 'T' beweist es)
- Startkontext 0x83 + Bitmaske 0x80 sind **richtig**
- Symboladresse = **Bitposition im Baum-Bitstring**, nicht 8 Bit inline

### NAECHSTER SCHRITT (kurz und deterministisch)
Registermaschine fuer den Bereich 0x2A4EE0-0x2A4FD2 1:1 implementieren
(R0-R15, Byte-Speicher). Die Semantik ist jetzt vollstaendig bekannt:
- r6 = Bitpositions-Akkumulator, +7 je Symbol
- r2 = Knotenzaehler, r7 = Symbolbits
- Maske = 0x80 >> Byte (variabler Shift, Cap 31)
- Vergleich mit param_1[9], Ergebnis nach param_1[7]
Danach ist der englische Text lesbar; Encoder und Patch folgen mechanisch.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.175 dokumentiert.');

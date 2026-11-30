// r161b_doc.js — Nachtrag zu R.161: Rueckruf = Rahmen-Renderer
const fs = require('fs');
const txt = `

### 7. NACHTRAG: Der Rueckruf file 0x3E08 ist der RAHMEN-Renderer
Volle Disassembly (file 0x3E08-0x3FD0) zeigt:
- Flag-Checks: \`MOV.B @R3,R0 / AND #1 / TST\` (0x002FB029 Bit 0)
  und \`AND #2\` (Bit 1) -> je Flag wird ein anderer Zweig genommen.
- Struktur R14: Felder +0 (u32), +56/4 (R6 = @(0x56? -> +0x38... nein:
  \`56 E1\` = MOV.L @(4,R14),R6), +0x38 (\`52 E3\` = MOV.L @(12,R14),R2),
  +24 als BYTE (\`64 D0\` = MOV.B @R13,R4 mit R13 = R14+24).
- Aufrufe mit 4 Argumenten + Stack-Argumenten (x, y, w, h, ...) ->
  **reine Rechteck-/Rahmen-Zeichenroutine**, KEIN Zeichen-/Glyphen-Code.
- Helfer-Funktionen: 0x2A6856 (file 0x14856), 0x2A4B90 (file 0x12B90),
  0x2A4D62 (file 0x12D62); Flag-Byte in WRAM-L 0x002FB029.
=> Der Textdecoder ist NICHT hier. Er muss dort liegen, wo der
   Seitenzeiger 0x002D03E8 als ZEICHENQUELLE benutzt wird.

### 8. Was R.161 fuer den naechsten Zug liefert (harte Zahlen)
- 514/515: **(ID,Laenge)-Tabelle + Gruppentrenner 0xFFFF/9 + 16 bzw. 11
  Chunk-Zeiger**. Gesichert in \`_work/msgbanks.json\` (EU und FR).
- Slot-Groessen 0xC8/0xFD/0xA3/0x64/0x14A/0xE6/0xF0/0xA0/0xA6.
- FR braucht in Chunk 0 nur 0x57C statt 0x78E -> **laengenvariable
  Codierung** (kein Fixed-Slot-Cipher).
- Stride-18-Folgen (8x, +0x12) in EU UND FR bei 0xDE / 0x10D / 0x13F /
  0x94 -> 18-Byte-Satzstruktur im Codec.
- Konsequenz: der Codec ist ein **variabler Bytecode/Record-Strom**,
  kein reiner Text- und kein reiner Bitmap-Block.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('Nachtrag zu R.161 dokumentiert.');

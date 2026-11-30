// r155doc.js — R.155: Die Literal-Semantik + der naechste Anker
const fs = require('fs');
const txt = `

## R.155 DIE LITERAL-SEMANTIK (der Dispatcher-Decode)
- **Die Literale @0xF3A0-0xF440 (BE-Interpretation):** 0x000622D1,
  0x0106FC14, 0x0006E4D7, 0x0006A2D7, 0x01061811, 0x01063A26,
  0x01062E26, 0x00061EDD, 0x00065420... = **WRAM-H-Offsets/Alte
  Adressen (0x6xxxx / 0x106xxxx)** = die Struktur-/Funktionszeiger.
- **Der Code @0x65C20 (ein Ziel) = eine u16-DATENTABELLE** (0030/0024/
  000C/0018... = die Sprite-/Geometrie-Werte!) -> die JSRs = teils
  INDIRECT (MOV.L @R0,R0 = ein Funktionszeiger AUS der Struktur!).
- **DER NAECHSTE ANKER:** Die Strukturen (0x65C20 u.a.) = die
  Subsystem-Objekte; ihre ersten Felder = die Funktionszeiger (vtable!).
  Die naechste Session: die u32-Felder der Strukturen (die vtable!)
  lesen -> die echten Handler-Adressen -> disassemblieren.
- **ODER (direkter):** im Code nach dem Zugriff auf 0xBF48/0xB9000
  suchen — der Typewriter-Code = der Dialog-Handler.
- **Die Session-Erfolge (R.152-R.155):** LE-Code, 507 @0xB9000,
  Char-Tabellen (@0xB9040/@0xF140), Main-Loop @0xF240 + Dispatcher.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.155 dokumentiert!');

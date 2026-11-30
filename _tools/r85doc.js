// r85doc.js — R.85: Der V1-Chain-Scan negativ + die Quellcode-Strategie
const fs = require('fs');
const txt = `

## R.85 DER V1-CHAIN-SCAN NEGATIV + DIE QUELLCODE-STRATEGIE
- **Der Brute-Force-Chain-Scan** (jede 0x20-Position, dem LINK x8 folgen,
  die gueltigen Steps zaehlen) = die beste Kette nur 6 Steps = MUELL.
  Die VDP1-Command-Tabelle = NICHT im V1-VRAM auffindbar mit den
  Standard-Semantics!
- **DIE URSACHEN-HYPOTHESEN:**
  (a) Die yabause-v2-Datenanordnung = anders als der retroreversing-
      Parser (die regs = am Ende? die andere Reihenfolge?)
  (b) Die LINK-Einheiten = anders (x4? absolut?)
  (c) Der Text = DOCH die VDP2-Tiles (die 174 geaenderten @0x653C0+!)
- **DIE NAECHSTE SESSION (der saubere Einstieg):**
  1. Den Yaba-Sanshiro-Quellcode (GitHub) nach der State-Save-Reihenfolge
     durchsuchen: YabSaveStateArea(...) in yabause.c/vdp1.c/vdp2.c →
     DIE EXAKTE BLOCK-ANORDNUNG!
  2. Danach: die VDP1-Commands ODER die VDP2-Map definitiv dekodieren
  3. Das Charset → der Script → DE!
- **DER WERTIGSTE EINZELBEFUND DIESER SESSIONS:**
  Die Text-Glyphen = SICHTBAR in den 174 veraenderten Tiles @VDP2-VRAM
  0x653C0-0x674C0 (die 16x16-proportionalen Buchstaben-Fragmente!)
  — der Text = DA, nur die Lesereihenfolge = zu bestimmen!
`;

fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.85 angehaengt.');

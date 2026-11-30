// r156doc.js — R.156: DER DIALOG-HANDLER GEFUNDEN (die State-Machine!)
const fs = require('fs');
const txt = `

## R.156 DER DIALOG-HANDLER GEFUNDEN (WRAM-H 0xA3B8+)
- **Die Ring-Referenzen (0x0600BF40/48) @0xA06E/0xA14A/0xA38A/0xAC2A
  = der Dialog-Code-Bereich!**
- **@0xA3B8 = der DIALOG-HANDLER (grosse Funktion):**
  - Prolog (die Register-Sicherung), JSR-Aufrufe, die Rueckgaben.
  - **DIE STATE-SWITCHES: \`CMP/EQ #4,R0\`, \`CMP/EQ #3,R0\`,
    \`CMP/EQ #1,R0\`, \`CMP/EQ #2,R0\`** = die Dialog-Phasen
    (Typewriter/Seite/Bestaetigung/Ende!).
  - Die BSR-Kette @0xA38A-0xA3B0 = die Sub-Handler (die Box-Renderer!).
- **Die Pools @0xA4C6+ = die Strukturen/Handler-Zeiger.**
- **DER NAECHSTE ZUG (der Decoder!):** Die State-Case-Bodies ab
  @0xA3FC (der State 1/2/3/4-Sprung) -> der State, der die ZEICHEN aus
  dem 507 liest (der Typewriter = der A-Zaehler @0xBF48!) = DER
  DECODER! Dort = die Zeichen-Erzeugung (aus dem 0xBAFC4-Block).
- **Die Beweiskette komplett:** BE->LE-Fix -> der Main-Loop @0xF240 ->
  der Dispatcher -> der Dialog-Handler @0xA3B8 -> die States -> der
  Typewriter @0xBF48 -> der Decoder (naechster Schritt!).
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.156 dokumentiert!');

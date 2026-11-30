// r157doc.js — R.157: Der Dialog-Handler-Bereich komplett (0xA000-0xAC40)
const fs = require('fs');
const txt = `

## R.157 DER DIALOG-BEREICH 0xA000-0xAC40 (die Fundkarte)
- **@0xA060-0xA13C: der Box-/Polygon-Setup** (die Geometrie-Pools @0xA140+
  = die Vertex-Daten 0x609BF/0x658BF: die u16-Koordinaten + 0x007F-Listen!).
- **@0xA3B8: der Dialog-Handler (State-Machine):**
  - CMP #1/#2/#3/#4 = die Dialog-Phasen (die Switches!)
  - Die State-Bodies @0xA50C (die Input-Flags: AND #192, die TST-Checks)
  - und @0xAA08 (die JMP-@R0-Subtabelle + die Flag-Not-Operationen)
- **Die BSR-Ketten @0xA38A-0xA3B0 = die Sub-Handler (Box-Renderer).**
- **Die 0x002B9000-Suche @0x156A5 = FALSE POSITIVE (eine Sprungtabelle!).**
- **DER NAECHSTE ZUG (der Decoder):** der State-Body, der den 507-Block
  (0xBAFC4) liest = die Typewriter-Zeichen-Erzeugung. Die Suche: die
  Zugriffe auf die WRAM-L (0x0020xxxx) im Dialog-Bereich 0xA000-0xAC40.
  ODER: der State-1/2-Body (der Typewriter!) = @0xA50C+ (die Input-Flags
  + der Ring @0xBF48!).
- **Der Beweis der Kette:** LE-Code -> Main-Loop @0xF240 -> der
  Dispatcher -> der Dialog-Handler @0xA3B8 -> die State-Bodies ->
  der Typewriter @0xBF48 -> der Decoder (letzter Schritt!).
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.157 dokumentiert!');

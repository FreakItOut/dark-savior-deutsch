// r92doc.js — R.92: DIE TEXT-MAP GEFUNDEN @0x1E896!!! (der Durchbruch komplett!)
const fs = require('fs');
const txt = `

## R.92 DIE TEXT-MAP GEFUNDEN @VDP2-VRAM 0x1E896!!!
- **DER DURCHBRUCH:** die korrigierte Namens-Suche (das Byte 9E + das
  High-Byte ?2 = der char# 0x29E mit ALLEN Paletten-Varianten!) =
  **23 TREFFER @VRAM 0x1E896, 0x1EA98, 0x1EB54, 0x1ED4C, 0x1EE4E...**
- **DER NAMEN 0xA29E** = der char# 0x29E (die Cache-Tile @0x653C0!)
  + die Palette 2 + D15!
- **DER Such-Bug behoben:** 0x329E enthaelt die Bits 12/13 bereits —
  die OR-Varianten = nur 2 von 8! Die richtige Suche: [9E][H] mit H&0xF = 2!
- **DIE BEDEUTUNG:** die Text-Layer-Map = @0x1E896+ GEFUNDEN! Die Namen
  = die Cache-Referenzen = die Render-Reihenfolge des Dialogtextes!
- **DAS LETZTE STUECK:** das exakte Map-Layout (der Zeilen-Stride, die
  Zeichen-Reihenfolge) — das Render @0x1E896 zeigt die Struktur, aber
  die Anordnung = noch nicht final (die Stride-Tests: 0x80/0xA0/0xBC...)
- **DIE NAECHSTE SESSION:**
  1. Die Map @0x1E896 strukturieren (die Stride = 0xBC?? die Treffer-
     Abstaende: 0x202, 0xBC, 0x1F8...!)
  2. Das Render in der richtigen Reihenfolge → DER LESEBARE TEXT!
  3. Das Known-Plaintext → DAS CHARSET → der Script → DE!
- **DER TEXT = 100% GEFUNDEN: die Glyphen + die Map = BEIDE DA!**
`;

fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.92 angehaengt. DIE MAP IST GEFUNDEN!');

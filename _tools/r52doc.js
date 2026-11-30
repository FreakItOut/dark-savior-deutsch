// r52doc.js — R.52: die Dispatch-Tabelle in 499 gefunden + der definitive Codec-Stand
const fs = require('fs');
const txt = `

## R.52 DIE DISPATCH-TABELLE IN 499 = DER KOMPRESSIONSKERN GEFUNDEN!
- **499 @0x2000 = die BRA-Dispatch-Tabelle** (die af-af-Kette = die
  Switch-Statement-Architektur!): 20+ BRA-Instruktionen die zu den
  einzelnen Kompressions-/Dekompressions-Modi springen!
- **499 @0x2022 = die zweite Dispatch-Ebene** (die absteigenden
  BRA-Targets: 15744, 14718, 13692... = die Segment-Verteilung!)
- **499 @0x2098+ = die Engine mit:**
  - MOV.B @R0+,R0 (der Stream-Read!)
  - AND R3,R1 / OR R2,R1 (die Bit-Kombination!)
  - EXTU.B R1,R1 (die Byte-Extraktion!)
  - Die PC-rel-Tabellen-Loads (die Parameter-Referenzen!)
- **DER KOMPRESSIONSKERN = PROGRAM.499 @0x2000+** — die Dispatch-
  Architektur + die Bit-Operations-Engine + die Stream-Reader!

## R.53 DER FINALE SESSION-STAND (alle 53 Revisionen)
- Die spielbare DE-Disc: SHA d85630b4... (Phase 3+4, getestet!)
- Die System-Karte: R.38 + R.47-R.52
- **Der Codec-Kern = PROGRAM.499 @0x2000+** (die Dispatch-Tabelle +
  die Bit-Engine = der Kompressions-/Dekompressions-Algorithmus!)
- **Die naechste Session:** die 499-Dispatch-Tabelle vollstaendig
  dekodieren (die BRA-Targets = die Mode-Handler!) → den Algorithmus
  in JS replizieren → die 507 dekomprimieren → der englische Script
  → der DE-Encoder → die Story-Dialoge!
- **Der Abstand zur Story = 1-2 Sessions!**
- Die REVISION R.1-R.53 = die komplette Chronik der 53 Revisionen.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.52 + R.53 angehaengt. Das Session-Paket ist komplett.');

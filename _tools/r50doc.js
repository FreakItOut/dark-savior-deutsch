// r50doc.js — R.50: 499 = der Bit-Op-Modul (der Codec-Kandidat!) + der Session-Abschluss
const fs = require('fs');
const txt = `

## R.50 PROGRAM.499 = DER BIT-OPERATIONS-MODUL (der Codec-Kandidat!)
- **Die SHLL2/SHLR2-Dichte:** 499 = 62 in 9329 B = die HOECHSTE Dichte
  aller 536 Dateien (1 per 150 B)! Die 497 = die Engine, die 499 =
  die Bit-Manipulations-Bibliothek!
- **Die Disassembly @0x6c4:** der Command-Dispatcher mit den Modi
  (CMP/EQ #1, CMP/EQ #5), den JSR-Ketten ueber die PC-rel-Pointer,
  und die SHLL2/SHLR2-Kluster = die Bit-Operations-Bibliothek.
- **DER CODEC-KANDIDAT = PROGRAM.499** — die naechste Session =
  die 499-Disassembly systematisch (sh2dis.js!) = die Dekompressions-
  Funktion identifizieren → in JS replizieren → die 507 dekomprimieren!
- **Die Unterscheidung:** 497 = der DIALOG-RENDERER (liest die fertigen
  Daten), 499 = die BIT-BIBLIOTHEK (die Praemitive: Shift/AND/OR) =
  der Dekompressor RUFT die 499-Primitive auf!

## R.51 DER FINALE STAND ALLER 51 REVISIONEN
- Die spielbare DE-Disc: SHA d85630b4... (Phase 3+4, getestet!)
- Die System-Karte: R.38 (die Tabelle aller Ebenen)
- Der Codec: die 507 = komprimiert (H=7.90), der Dekompressor =
  in 499 (die Bit-Primitive) + der Aufrufer in 0BOOT (die CPK-API @0x7130!)
- Der User-Korpus: 60 BMPs
- Das Rosetta-Dokument: _work/fr507_clusters.txt
- **Die naechste Session:** die 499-Funktionen disassemblieren →
  der Dekompressions-Algorithmus → die 507-Dekompression → die Story!
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.50 + R.51 angehaengt. Das Session-Paket ist komplett.');

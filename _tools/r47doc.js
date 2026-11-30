// r47doc.js — R.47: die 497-Engine bestätigt + der finale Session-Abschluss
const fs = require('fs');
const txt = `

## R.47 PROGRAM.497 = DIE DATENVERARBEITUNGS-ENGINE (der Session-Abschluss)
- **Die 497-Disassembly @0x1342-0x1420 bestätigt:** das Modul =
  die Datenverarbeitungs-Engine mit:
  - Dem Byte-Stream-Lesen (MOV.B @R0+,R0)
  - Den Pointer-Tabellen-Lookups (MOV.L @(PC-rel),R1 → MOV.L @R1,R1 → MOV.W @R1,R1)
  - Der 16-Bit-Sign-Extension (EXTS.W = die Dialog-Werte!)
  - Den Grenz-Checks (CMP/GT/CMP/GE = die Feld-Grenzen!)
  - Der OR-Kombination (OR R7,R1 = die Attribut-Verknuepfung!)
  - Der strukturierten Pointer-Avancierung (ADD #2/R1 = die 2-B-Eintraege!)
- **DIE 497 = DAS DIALOG-VERARBEITUNGS-MODUL** (der Text-Reader/-Parser!)
  — die EU=FR=JP identisch = sprachneutral = die ENGINE, nicht die Daten!
- **Der naechste Session-Schritt:** die 497-Engine-Reverse = der
  Datenformat-Decoder! Die Engine liest die Dialog-Daten = das Format
  aus der Engine-Rueckverfolgung = DIE Struktur des 507-Datenstroms!

## R.48 DER KOMPLETTE UEBERGABE-STAND
- Die spielbare DE-Disc: SHA d85630b4... (Phase 3+4!)
- Die REVISION R.1-R.47 = die komplette Chronik
- Die 45+ Tools in _tools/
- Das Rosetta-Dokument: _work/fr507_clusters.txt (561 kB)
- Der User-Korpus: 60 BMPs
- Die Discs: EU / FR / JP / DE

## DER WEG ZUR STORY (die Prioritaeten):
1. **497-Engine-Reverse** = das Dialog-Datenformat dekodieren
   (die Engine = der Reader; das Format = aus dem Reader ablesbar!)
2. Die 507-Daten durch den dekodierten Reader = der Klartext
3. Der DE-Encoder = die deutschen Texte im selben Format
4. Die Test-Disc → die Story-Dialoge deutsch!
- **Die Schaetzung: 2 Sessions bis zur Story-Uebersetzung.**
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.47 + R.48 angehaengt. Das Session-Paket ist komplett.');

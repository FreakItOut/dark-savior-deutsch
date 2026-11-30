// r44doc.js — R.44: die Color-Engine-Falschspur + der Session-Abschluss
const fs = require('fs');
const txt = `

## R.44 DIE COLOR-ENGINE-FALSCHSPUR + DER SESSION-ABSCHLUSS
- **Die SHLL/SHLR-Signatur-Scan (cpktrace.js):** die Top-Region @0x17cf4
  (score=58) = DISASSEMBLIERT = **die Color-Conversion-Funktionen** (die
  SHLR2/SHLR8-Ketten = die 4bpp->8bpp-Farbkanal-Extraktion der Grafik-
  Engine!) — NICHT der Dekompressor. Die SHLL/SHLR-Dichte = die Grafik-
  Engine-Signatur, nicht die Kompressions-Signatur.
- **Die 0x20180-Region = bestätigt DATA** (die Stride-3-Tabelle = die
  Char-Breiten, nicht Code).
- **Der CPK-API-Stand (R.42-44):** die Funktion @0x7130 = der Modus-Check
  (CMP #3 + der bedingte JSR über den Pointer @0x7154 = 0x06020180).
  Der Dekompressor = eine ANDERE Funktion (die per Modus-Tabelle!).
- **DER CODEC-TRACE = DIE NAECHSTE SESSION (mit frischem Kontext):**
  1. Der CPK-API-Caller-Trace: die Funktion @0x7130 ruft WER? (die
     XREF-Suche: die BSR/JSR-Targets @0x7130!)
  2. Die Dekompressor-Signatur VERFEINERN: nicht SHLL/SHLR sondern
     die AND #-Masken + TST + SHLL-Kombinationen (die Bit-Leser!).
  3. ODER: der 507-Kopf-Reverse: die 507-Daten = der Kompressions-
     Output; der Format-Header @8134 = die Struktur-Hinweise!
- **Der gesicherte Fortschritt (die 4 Sessions):**
  - Die Menue/Save/BIOS-Ebene = FERTIG DEUTSCH (spielbar!)
  - Die Cutscene-Glyphen (514/515, [0f][lo]) = strukturiert bekannt
  - Die Dialog-Datei (507) = identifiziert, KOMPROMIERT bestaetigt
  - Der SH2-Disassembler = FERTIG (sh2dis.js!)
  - Die CPK-API = lokalisiert (@0x7130, die Pointer @0x7150/54)
  - **Der Codec-Kern = der letzte Baustein (1-2 Sessions)**
- **Die REVISION R.1-R.44 = die komplette Chronik.**
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.44 angehaengt. Das Session-Paket ist komplett.');

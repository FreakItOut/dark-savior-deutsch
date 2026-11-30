// r59doc.js — R.59: die LBA-Tabelle = runtime-indirekt adressiert + der finale Weg
const fs = require('fs');
const txt = `

## R.59 DIE LBA-TABELLE = RUNTIME-INDIREKT (die finale Erkenntnis)
- **Keine statischen PC-rel-Referenzen auf die LBA-Tabelle @0x220f0**
  in 0BOOT! Der Zugriff = ueber RUNTIME-berechnete Register (der
  Tabellen-Basis-Pointer = zur Laufzeit gesetzt!).
- **DER EFFIZIENTESTE WEG = DER EMULATOR-DEBUGGER:**
  Der Yaba Sanshiro 2 Debugger = die VRAM/RAM-Inspektion!
  1. Das Spiel an die Stelle bringen wo ein Dialog geladen wird
  2. Den RAM-Breakpoint auf die LBA-Tabelle @0x06022100 setzen
  3. Der Breakpoint = zeigt welcher Code die Tabelle liest!
  4. Der Code = der Loader → der Dekompressor-Aufruf daneben!
- **ODER: der 507-Daten-Address-Trace:**
  Die 507-Daten = nach dem Load in den Work-RAM. Der RAM-Adresse =
  im Debugger sichtbar. Die Dekompressions-Funktion = die die
  507-Daten-Adresse als Quelle liest = der breakpoints!

## R.60 DER FINALE STAND (die Uebergabe an die naechste Session)
- **Die spielbare DE-Disc:** SHA d85630b4... (Phase 3+4!)
- **Die REVISION R.1-R.60** = die vollstaendige Chronik
- **Die 50+ Tools** in _tools/ (sh2dis.js = der SH2-Disassembler!)
- **Der User-Korpus:** 60 BMPs in C:\\Users\\...\\Screenshots\\
- **Das Rosetta-Dokument:** _work/fr507_clusters.txt (561 kB)
- **Der Codec-Schlussstein:**
  - Die 507 = komprimiert (H=7.90, bestätigt!)
  - Die LBA-Tabelle = @0x220f0 (die Datei-Adressen!)
  - Der Dekompressor = im 0BOOT (die runtime-indirekte Adressierung!)
  - Der Emulator-Debugger = DAS WERKZEUG um ihn zu finden!
- **Die Schaetzung:** 1 Session mit dem Emulator-Debugger =
  der Dekompressor-Code → der Algorithmus → die Story!

## DIE EMPFEHLUNG FÜR DIE NÄCHSTE SESSION:
**Der Emulator-Debugger-Ansatz** (der schnellste Weg!):
1. Der Yaba Sanshiro 2 = den RAM-Breakpoint auf die LBA-Tabelle setzen
2. Das Spiel laufen lassen bis ein Dialog geladen wird
3. Der Breakpoint zeigt den zugreifenden Code = der Loader!
4. Der Loader → der Dekompressions-Aufruf → der Algorithmus!
**ODER:**
**Die 514-Cutscene-DE** (Route A) = der unabhaengige Erfolg ohne Codec!
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.59 + R.60 angehaengt. Das Session-Paket ist komplett.');

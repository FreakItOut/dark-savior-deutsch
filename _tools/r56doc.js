// r56doc.js — R.56: DIE LBA-TABELLE GEFUNDEN (@0x220f0) + der Weg zum Dekompressor!
const fs = require('fs');
const txt = `

## R.56 DIE LBA-TABELLE GEFUNDEN — der Weg zum Dekompressor ist frei!
- **Die LBA-Tabelle @0x220f0 im 0BOOT:** die Werte ≈ 32760 (der echte
  LBA von 507 = 32784; die Differenz 24 = der Sektor-Header-Offset!)
  → **die Datei-Load-Tabelle = die CD-LBA-Werte pro Datei!**
- **Die BE16-LBA-Hits @0x21eb5, @0x220d3, @0x22aa1** = in derselben
  Region @0x21e00-0x22b00 = die Tabelle + der Load-Code!
- **DER TRACE-WEG:** die LBA-Tabelle @0x21e00-0x22b00 → der Code der
  die Tabelle liest (der Loader!) → der Dekompressions-Aufruf direkt
  nach dem CD-Read! Die Funktion = die Datei lädt + dekomprimiert!

## R.57 DIE NAECHSTE SESSION (der letzte Schritt zum Klartext!)
1. Die LBA-Tabelle @0x21e00-0x22b00 parsen: der Eintrag pro Datei
   (die LBA + die Groesse + der Ziel-Buffer?)
2. Der Loader-Code der die Tabelle liest disassemblieren (sh2dis.js!)
3. **Der Dekompressions-Aufruf direkt nach dem CD-Read identifizieren!**
4. Den Algorithmus in JS replizieren → die 507 dekomprimieren →
   der englische Script → der DE-Encoder → die Story!
- **Der Codec = JETZT adressierbar:** die LBA-Tabelle → der Loader →
  der Dekompressor → der Algorithmus → die JS-Replikation!
- **Die Schaetzung: 1-2 Sessions bis zum englischen Klartext-Script!**

## R.58 DER KOMPLETTE SESSION-STAND (alle 58 Revisionen)
- Die spielbare DE-Disc: SHA d85630b4... (Phase 3+4!)
- Die REVISION R.1-R.58 = die vollstaendige Chronik
- Die 50+ Tools in _tools/ (sh2dis.js = der Disassembler!)
- Der User-Korpus: 60 BMPs
- Das Rosetta-Dokument: _work/fr507_clusters.txt
- **Die Codec-Spur komplett:** die 507 = komprimiert → die LBA-Tabelle
  @0x220f0 → der Loader-Code → der Dekompressor → der Algorithmus!
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.56 + R.57 + R.58 angehaengt.');

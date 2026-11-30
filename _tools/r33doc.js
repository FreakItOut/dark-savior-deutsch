// r33doc.js — R.33: die Token-Stream-Struktur + die 024-Enttäuschung + der finale Weg
const fs = require('fs');
const txt = `

## R.33 DIE TOKEN-STREAM-STRUKTUR (der 024-File = der Script!) + der finale Weg
- **EU.024 = FR/JP.024 + eine 4-B-Einfuegung @~271400** ([00 40 00 09]): alle
  "Diff-Cluster" = Shift-Artefakte! Die 832-B-Laengendifferenz (EU 195028 vs
  FR 194196) = **208 Extra-4-B-Commands** im EU-Script-Stream.
- **DAS 024-FORMAT = DER SCRIPT-COMMAND-STROM:**
  - Die [7f XX]-Token-Paare (7f 00 = NOP/Wait?; 7f ff/7f fc/7f f9/... = die Ops!)
  - Die Daten-Bloecke dazwischen ([65 00][fc 80][00 00][80 09]... = die
    Positions-/Anim-Befehle!)
  - **FR ≡ JP in der ganzen 72-kB-Zone** (0 Diffs!) = die 024 = SPRACHNEUTRAL.
- **DIE 024 = KEIN DIALOG-TREAGER.** Die EU↔FR-Diffs = nur die Shift-Artefakte
  + die EU-Extra-Commands. **Die Dialog-Texte = in den FR-eigenen Dateien
  (056/011/078/030) mit ihren GROSSEN Diffs (242k/120k/91k/86k B)!**
- **DER FINALE WEG (die naechste Session):**
  1. **Die EU↔FR-Diff-Cluster in 056/011/078/030** = die Dialog-Text-Edits
     (der FR = uebersetzte DIESE Stellen!) — die Cluster = die Dialog-Zonen!
  2. Der Cluster-Inhalt = das Dialog-Format dekodieren (die bekannten
     FR-Texte aus dem 60-Screenshot-Korpus als Rosetta!).
  3. Der DE-Encoder = die deutschen Texte in das geklaerte Format.
- **Die BIOS-Font-Grenze gilt:** die In-Game-Dialoge = ASCII umlautfrei
  (der FR-Standard); die Cutscene-Glyphen (0f-System) = Umlaute moeglich.
- **Werkzeug-Stand:** alle Scan-/Render-/Diff-Tools in _tools/; die Disc
  (SHA d85630b4...) = spielbar Phase 3+4; der User-Korpus (60 BMPs) = ready.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.33 angehaengt.');

// r125doc.js — R.125: Die Dialogsuche negativ (487 Dateien) + die Style-These
const fs = require('fs');
const txt = `

## R.125 DIE DIALOGSUCHE NEGATIV (487 Dateien!) + DIE STYLE-THESE
- **487 PROGRAM-Dateien (PROGRAM.000-599) per Pattern-Scan (strides 1-4,
  Vor-Filter ueber die Dot-Runs): 0 TREFFER** fuer den Dialog-Prefix.
  Der Dialog = in keiner Programm-Datei als stabile Zeichenfolge.
- **DIE STYLE-THESE:** Die Bytecode-Records [op][char] mit den Ops
  0x01/0x20/0x41 = verschiedene STYLES (Farbe/Groesse!). Wenn der
  CHAR-CODE selbst je Style variiert (z.B. 't' im Fliesstext vs in
  einer Ueberschrift = anderer Code!), bricht die Gleichheits-Pattern
  -> die Suche versagt STRUKTURELL. Ebenso: die Leerzeichen-Codes
  koennen je Kontext variieren (0x02/0x1E/0x20 als Trenner!).
- **DER PRAKTISCHE WEG (nicht mehr die Blindsuche!):**
  1. Die Char-Tabelle @0x40 (228 Paare) VOLLSTAENDIG mappen:
     die Codes 0x00-0x40 -> die Glyphen (die Font-Tiles rendern!).
  2. Mit dem gemappten Charset den Script-Block 0xE00-0x1B00
     dekodieren = die ENGLISCHEN Texte lesen (Verifikation!).
  3. Die 91-Zeichen-Sequenz = die Dialoge -> mit dem Klartext
     abgleichen -> das finale Charset.
  4. Die DE-Texte -> die Datei -> die Disc -> DE!
- **Der Stand bleibt stark:** Format, Tabellen, Font-Bereich = bekannt;
  nur der Char-Code->Buchstabe-Mapping fehlt (= EIN Render der Font-Tiles).
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.125 dokumentiert!');

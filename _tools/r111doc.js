// r111doc.js — R.111: Die Verfeinerung — der Text = 4bpp-BANK-Modus (die CRAM-Rampe!)
const fs = require('fs');
const txt = `

## R.111 DIE VERFEINERUNG: DER TEXT = 4bpp-BANK (CM=0), DIE CRAM-RAMPE!
- Der Weiss-LUT-Filter (34 Commands, 5 einzigartige Texturen) = die
  dunklen UI-Paneele (als BMP bestaetigt), NICHT der Text.
- **Die Korrektur:** der Dialogtext = **4bpp-BANK-Modus (CM=0)**: die
  Farben = CRAM[(n | COLR) << 3]!! Die bekannte Ramp CRAM[0..5] =
  Weiss(30)->dunkel(2) = DIE TEXTFARBEN. COLR = die CRAM-Bank (<<3).
- **Der finale Filter der naechsten Session:**
  1. Die Command-Liste wandern (BE, die echten Felder, R.110!).
  2. Die Sprites mit CM=0 und COLR-Bank = die CRAM 0x00-0x2F (die
     Weiss-Rampe!) = DIE TEXT-GLYPHEN.
  3. Die Texturen rendern (die Nibbles 0-5 = die Ink, das Weiss = 0!),
     die BMPs ansehen -> mit dem Screenshot-Klartext matchen ->
     **DAS CHARSET**.
  4. Die Distorted-Ecken (XA-YD, 14-bit-signed) = die Positionen ->
     das Zeilen-Layout.
  5. Charset -> 507 -> DE-Encoder -> DIE UEBERSETZUNG!
- **Die Werkzeuge stehen:** sslist.js (der Walk), ssbefix.js (die
  Felder), die BMP-Pipeline (sstexbmp/ssglyphbmp + die PNG-Konvertierung).
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.111 dokumentiert!');

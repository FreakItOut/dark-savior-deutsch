// r135doc.js — R.135: Die Font-Zell-Indizierung offen; der DE-Pfad bleibt
const fs = require('fs');
const txt = `

## R.135 DER FONT-ZELL-STAND + DER PRAGMATISCHE DE-PFAD
- Die Zell-Indizierung (BASE + glyphID*128) = Dither statt Glyphen ->
  die Bank-Ordnung ist anders (die Glyphen = 8-20 px breit, variabel!).
- **Die sichtbaren Glyphen (bank_full.png) existieren** — die genaue
  Zell-Adressierung = noch nicht getroffen (die naechste Session: die
  Glyph-Grenzen aus den Leer-Spalten automatisch segmentieren!).
- **DER PRAGMATISCHE DE-PFAD (unabhaengig vom Font-Charset!):**
  1. Die Char-Tabelle @0x40 = code->glyphID (228 Paare) — fuer den
     ENCODER reicht: die DEUTSCHEN Texte in den CODES schreiben (die
     Tabelle invertieren: glyphID->code!) — die Glyphen selbst muessen
     nicht gelesen werden, wenn die Codes = die 507-Konventionen sind.
  2. Die FR-507 = die Referenz (dieselben Strukturen, franzoesisch!)
     -> die DE-507 = die FR-Struktur mit deutschen Codes.
  3. Der Test im Emulator: die DE-507 einspielen + die Dialoge pruefen.
- **Der Projektstand (R.1-R.135):** die DE-Disc spielbar (d85630b4);
  das 507-Format + die Tabellen + die Font-Bank = lokalisiert; die
  Font-Zell-Segmentierung + das Code-Mapping = die letzten Schritte.
- **Werkzeuge + Bilder:** bank_full.png, bands.png, glyphcells.png,
  ssfontbmp*.js, sscrop.js, ssglyphcell.js, sschartable.js.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.135 dokumentiert!');

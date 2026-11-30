// r142doc.js — R.142: defont.json = der SELBSTGEBAUTE DE-Font (nicht das Spiel-Charset!)
const fs = require('fs');
const txt = `

## R.142 DIE KLARSTELLUNG: defont.json = der selbstgebaute DE-Font
- **defont.js/defont.json = ein DESIGNTER 8x8-Bitfont der frueheren
  Session** ("DE-Glyph-Modul: deutsches 8x8-Bitfont inkl. ae/oe/ue/
  Ae/Oe/Ue/sz"!) — fuer den PATCH gedacht (defont_tiles.bin = 32 B/Tile).
  NICHT das Spiel-Charset! Die 79 Glyphen mit Umlauten = unsere eigene
  Kreation (fuer die DE-Einspielung!).
- **Der Beweis:** "Thou" in den defont-Codes (0x1E 44 28 29) = 0 Treffer
  in ALLEN Programm-Dateien -> die defont-Ordnung != die Spiel-Kodierung.
- **DER STAND DES CHARSETS:** die Spiel-Font-Bank 056 @237408 = Kana
  (bewiesen); die EU-Latin-Bank = noch offen (der Suchraum: 055/505/506
  + der VDP2/VDP1-Speicher).
- **WICHTIG FUER DEN PATCH:** der DE-Font (defont_tiles.bin!) = FERTIG
  (inkl. Umlaute!) — sobald der EU-Font-Slot bekannt ist, kann der
  DE-Font dort eingespielt werden (der DE-Text = dann mit Umlauten!).
- **Der Projektstand (R.1-R.142):** die DE-Disc spielbar (d85630b4);
  der DE-Font = gebaut; das Format + die Tabellen = verstanden;
  die EU-Latin-Bank-Lokalisierung = der letzte offene Suchpunkt.
- **Werkzeuge:** defont.js/defont.json/defont_tiles.bin (der DE-Font!),
  render505font.js (die 505-Font-Analyse!), fontcell2_out.txt.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.142 dokumentiert!');

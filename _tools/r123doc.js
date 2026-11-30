// r123doc.js — R.123: Der Script-Bereich lokalisiert (0xE00-0x1B00!)
const fs = require('fs');
const txt = `

## R.123 DER SCRIPT-BEREICH LOKALISIERT: 0xE00-0x1B00 (103 Records/256 B!)
- **Der Bytecode-Dichte-Scan ueber das ganze 507:** die Top-Fenster
  @0x1000 (103 Records!), 0xD00 (69), 0x1A00 (67), 0x1100 (64)...
  = **der Script-Block 0xE00-0x1B00 (~3,3 KB)** = die Menue-/Dialog-Texte!
- **Die Dekodierung @0x1000 zeigt die Struktur:**
  [0E][19][0F][0C][10][19][11][0C][12][19][13][18]... = die Zeichen-Codes
  (0x00-0x40), dann {2F:03 00 8E}-Steuerungen, [00]-Trenner, [27][28]...
  = die Text-Records + die Layout-Steuerungen.
- **Die Seite @0x11B4C+ = die FONT-Grafik (0x55/0xAA-Bitplanes!)** —
  NICHT der Text. Die "komprimierten" Seiten @0xDFD4+ = die Font-
  Grafik-/Metrik-Bloecke (die 0xCC/0xEE-Nibble-Muster!).
- **DAS DIALOG-PROBLEM BLEIBT:** die 91-Zeichen-Dialogseiten unseres
  States = der Script-Block = die Codes um 90-120 Zeichen. Die
  CHAR-TABELLE @0x40 (228 Paare) + die Font-Tiles = das Charset.
- **DER NAECHSTE ZUG:**
  1. Den Script-Block 0xE00-0x1B00 VOLLSTAENDIG dekodieren (mit den
     0x2F-Steuerungen + den Trennern) -> die Menue-/Dialog-Texte
     lesen (die ENGLISCHEN = die Bestaetigung des Formats!)
  2. Die 91-Zeichen-Sequenz darin finden (die Dialoge!) + mit dem
     User-Klartext mappen = DAS CHARSET.
  3. Die Font-Tiles @0x11B4C+ rendern (1bpp-Bitplanes!) = die Glyphen.
  4. Danach: die DE-Texte im Bytecode -> die Disc -> DE!
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.123 dokumentiert!');

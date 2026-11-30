// r64doc.js — R.64: Die Tile-Formel-Jagd + der Killer-Ansatz (das State-Diff)
const fs = require('fs');
const txt = `

## R.64 DIE TILE-FORMEL-JAGD + DER KILLER-ANSATZ FUER DIE NAECHSTE SESSION
- **Die Map-Names = [A][B]-Bytepaare** (BE gelesen: A = der +8-Zaehler pro Zelle,
  B = +1 beim Wrap): r19 = f702 ff02 0703 0f03 ... (A: f7,ff,07,0f..; B: 02,02,03,03..)
- **Die getesteten Formeln (alle teils falsch):**
  (a) char# = 0x2600 + page*0x100 + glyph → die Tiles = leere/Dither-Mixe
  (b) char# = 0x2800 + glyph → die Zellen 0,2 = gleich (unmoeglich)
  (c) char# = (name>>8) + (name&0xFF)*256 → die Tiles @0x5EE0+ = LEER
  (d) 12-Bit-char# (mode 1) → die Zellen 0,2 = gleich
- **Das rendering der Box-Tiles zeigte:** die Dither-Muster + die leeren Tiles +
  die Rausch-Strukturen — der Text = NICHT eindeutig lesbar
- **DER KILLER-ANSATZ FUER DIE NAECHSTE SESSION:**
  **State-0 (18:17) und State-1 (22:03) = VERSCHIEDENE DIALOGE!**
  → Das BYTE-DIFF der beiden VDP2-VRAMs (0x80000 B) = zeigt DIREKT
    die Text-Tile-Region (die einzigen grossen Aenderungen = der Text + die
    Sprites + die Maps)!
  → Danach: die Tile-Formel aus der Differ-Region rueckrechnen (die Map-Namen
    der Zellen vs die Tile-Positionen!) = DIE FORMEL EXAKT BESTIMMT!
  → Danach: das Charset aus dem Known-Plaintext ("*: Though....") dekodieren!
- **Die weiteren offenen Punkte:** die Zoom-Register (ZMXN0 = 0x00080000?),
  die Screen-Position der Box (die Screenshot-Skalierung unklar)

## R.65 DER SESSION-STAND (die Chronik R.1-R.64)
- Die spielbare DE-Disc: SHA d85630b4... (Phase 3+4, getestet!)
- Das YSS-Format + das Register-Layout + die WRAM-Map = VOLLSTAENDIG
- Die Dialogbox-Map = gefunden; das Encoding = [A][B]-Bytepaare (die Formel offen)
- Die CRAM-Text-Ramp = identifiziert (die Farben 0-5 = Weiss→Dunkel)
- Die 60-BMP-Korpus + der Screenshot "the rumor has it..." = das Known-Plaintext
- **Der naechste Schritt = das State-Diff → die Text-Tiles → das Charset → DE!**
`;

fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.64 + R.65 angehaengt.');

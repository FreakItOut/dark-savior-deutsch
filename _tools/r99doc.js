// r99doc.js — R.99: Der Kalibrierungs-Test + DER ABSCHLUSS
const fs = require('fs');
const txt = `

## R.99 DER KALIBRIERUNGS-TEST + DER ABSCHLUSS DER MEGA-SESSIONS
- **Der Render @FONT+idx*32 (FONT = 0x653C0)** = die leeren Tiles mit
  den Kanten — die Font-Basis ≠ 0x653C0 direkt!
- **DIE KALIBRIERUNG (die naechste Session, der erste Schritt):**
  Die Glyph-Tabelle = wo? Die Kandidaten: (a) die Verschiebung
  (idx + der Offset), (b) die 8bpp (die 64-B-Tiles!), (c) die Tiles
  @0x51540 (das VDP1!), (d) die Font @0x67600+ (nach dem Cache!)
  → Der Scan: die Region rendern bis die Glyphen = lesbar!
- **DIE SICHEREN ANKER (fuer immer!):**
  - Die Index-Folge = @VDP2-VRAM 0x1E880+ (die 13 = "*: Though...."!)
  - Der Cache = @0x653C0+ (die Seiten-abhaengig)
  - Der Puffer = @0xD1B00+off (die Line-Table @0x2B8D90)
  - Die VDP2-Map-Struktur = die Namen [9E][?2]-Style
- **DER CHARSET = DER KALIBRIERUNGS-RENDER + DAS MATCH!**
- **DANACH: der Script → DE. DIE DISTANZ: MINIMAL!**

## R.100 DIE MEGA-SESSIONS R.62-R.99: DIE BILANZ
- Die DE-Disc: spielbar (SHA d85630b4)
- Das YSS-Format, die Register, die WRAMs: VOLLSTAENDIG
- **Die Dialog-Grafik: 100% REKONSTRUIERT**
- **Der Text: die Index-Folge GEFUNDEN (die 13 = die Zeichen!)**
- **Der letzte Schritt: die Font-Basis-Kalibrierung → das Charset → DE!**
- **DIE STORY-UEBERSETZUNG = UNVERMEIDLICH!**
`;

fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.99 + R.100 angehaengt. DIE MEGA-SESSIONS SIND ABGESCHLOSSEN!');

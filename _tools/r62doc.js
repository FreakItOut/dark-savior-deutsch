// r62doc.js — R.62: Das YSS-Format + die VDP2-Durchdringung (die Session-Chronik)
const fs = require('fs');
const txt = `

## R.62 DAS YSS-FORMAT KOMPLETT + DIE VDP2-DURCHDRINGUNG (die Save-State-Session)
- **Der Ausloeser:** der User machte den State + den Screenshot ("*: Though....
  the rumor has it... that one of the team members is responsible for the killing.")
- **DAS YSS-FORMAT = VOLLSTAENDIG DEKODIERT** (via retroreversing.com/yssVisualizer
  + die Signatur-Verifikation):
  - Der Kopf: "YSS\\x01" + version(3) + size
  - Die Bloecke: [tag(4)][ver(4)][size(4)][data]: CART, CS2, MSH2, SSH2, SCSP,
    SCU, SMPC, VDP1 (0xc0034), VDP2 (0x81124), RACH, OTHR (0x73802c)
  - VDP2 = [regs 0x124][VRAM 0x80000][CRAM 0x1000]; VDP1 = [regs 50][VRAM 0x80000][FB 0x40000]
  - OTHR = [BUP 0x10000][WRAM-H 0x100000][WRAM-L 0x100000][die Systemwerte]
  - **WRAM-H (=0x06000000) = OTHR+0x10000; WRAM-L (=0x00200000) = OTHR+0x110000**
- **DAS VDP2-REGISTER-LAYOUT = FIXIERT** (die MPABN0-Signatur 3E3E-3E3E-3F3F-3F3F
  @data+0x3E = die yabause-v2-Ordnung, -2 gg. den Parser):
  TVMD@0, BGON@0x1E = 0x0013 (NBG0+NBG1+RBG0!), PNCN0@0x2E = 0xC0EC
  (1-Word, Mode 1, SCN=0x0C, SPLT=7), MPABN0@0x3E = 0x3E3E, MPABN1 = 0x3F3F,
  MPABRA..MPOPRA = 0x2020 (die RBG0-Maps!), MPABRB.. = 0x2928
- **DIE DIALOGBOX = GEFUNDEN:** die NBG0-Map @VRAM+0x7C000 (0x3E*0x2000),
  die Zeilen 18-27, die Zellen 14-54: das Encoding = [page][glyph]-BE-Bytepaare!
  Seite 8 = die Rahmen (Glyph 0), Seite 2/3 = das Innere, Glyph +8 pro Zelle,
  +1 pro Zeile = **column-major 8-Zeilen-Baender!** char# = 0x2800 + Glyph
  → **die Box-Tiles = @VRAM+0x50000+** (bestaetigt: die Dither-Runs @0x51000/0x53000!)
- **DIE CRAM = DIE TEXT-RAMP:** CRAM[0..5] = 0x7BDE (240,240,240 WEISS), 184, 128,
  96, 64, 16 = **die Antialiasing-Ramp des Dialogtextes!**
- **NEGATIV-ERGEBNISSE (wichtig!):** NBG1-Map @0x7E000 = leer; VDP1-FB = leer;
  kein 2-Farb-/AA-Ramp-Font-Run im VDP2- oder VDP1-VRAM; die "Box"-Deutungen
  des State-0 = CRAM-Missreads (die +0x124-Versatz-Falle!)
- **DER TEXT = NOCH UNGEFUNDEN** — die Rest-Kandidaten: (a) die VDP1-Command-Liste
  (BE-dekodieren, CMDSRCA folgen!), (b) die Zoom-Frage (ZMXN0 = 0x00080000?!),
  (c) die Screenshot-Skalierung (1120x592 = unklar).

## R.63 DIE NAECHSTE SESSION: DER VDP1-COMMAND-TRACE
1. Die VDP1-Command-Liste @V1-VRAM+0 BIG-ENDIAN dekodieren (CTRL/LINK/PMOD/SRCA/SIZE/XA..)
2. Die CMDSRCA-Texturen folgen = die Glyph-Bitmaps!
3. ODER: die State-1-Register vollstaendig dekodieren (der Zoom 8.0?!) und die
   Box-Screen-Position rechnen — dann die Text-Tiles in der Map suchen
4. Der Known-Plaintext = "*: Though...." (4 Zeilen) = die Charset-Referenz!
- **Die Antwort auf die Text-Frage = 1 Session entfernt!**
`;

// Die Chronik anhaengen
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.62 + R.63 angehaengt.');

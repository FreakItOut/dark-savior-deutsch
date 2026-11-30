// r105doc.js — R.105-R.107: Die Session der KLARHEIT (die Fehlpfade eliminiert!)
const fs = require('fs');
const txt = `

## R.105 DER GROSSE AUFRÄUM-DIFF: _001 = _002 = DIESEITE, _003 = NUR 25 s SPÄTER
- **DIE ENTSCHEIDENDE KORREKTUR:** _001 (22:03) und _002 (07:06) = im VDP1-VRAM
  BYTE-IDENTISCH (0 Diffs!), VDP2 fast identisch (nur der Blink-Pfeil @0x7CDC7)!
  Die Chronik-Annahme "_002 vs _003 = Seite geblättert" = FALSCH:
  **ALLE 3 STATES = DIESELBE DIALOGSEITE.** Die geänderten Regionen = NUR
  ANIMATIONEN: die Box-Dither-Phase, das Ornament-Shimmer, der Pfeil.
- **DER TEXT = STATIC** in allen States -> er ist ueberhaupt nicht in den
  Diff-Regionen! (Deshalb scheiterten alle Diff-basierten Saetze!)

## R.106 DIE IDENTIFIZIERTEN STRUKTUREN (visuell per BMP bestaetigt!)
- **VDP1-VRAM 0x51400-0x52800 / WRAM-H 0x2A000-0x2B200 = DAS ORNAMENT-TILE:**
  ein gefluegelter Drachen-/Emblem-Tile, 88 px Periode, 4x/8x wiederholt.
  Als BMP gesehen: eindeutig Dekoration, NICHT Text. Animierte Phase.
- **WRAM-L 0xD1A00-0xD3800 / VDP2-VRAM 0x65300-0x67400 = DIE BOX-DITHER:**
  nur Werte F/1/2, Zeilen-Stride 0x100 (256 B), animierte Phase.
- **NBG0-Map @0x7C000:** die Box = die Zeilen 18-27, die Zellen = der
  Gradient-Chars 0x702/0xF02 (die 2 Animations-Frames!). PNCN0 = 0xC0EC.
- **NBG1-Map @0x7E000 (MPABN1 = 0x3F3F): KOMPLETT LEER.** NBG1 ungenutzt.
- **RBG0-Map @0x40000 (MPABRA-D = 0x2020):** das sichere Szene-Kachelmuster
  (0x610-0xE10 zyklisch). Kein Text.
- **Die VDP2-Register (der State, -2-Shift ab 0x1E):** TVMD = 0x8011
  (NBG0 + RBG0 angezeigt!), BGON = 0x13, SPCTL = 0, CHCTLA = 0x1000,
  PNCN0 = 0xC0EC, PNCN1 = 0xC00C, MPOFN = 0x2020.
- **VDP1-FB im State = LEER** (Yaba Sanshiro 2 = GL-Renderer, der FB wird
  nicht gefuehrt!). Die Sprites (Box + Text!) = trotzdem gezeichnet.
- **Die CRAM-Rampe:** [30,23,16,12,8,2,4,6,9,12,14,18,23,28,3,7] (V-Form:
  weiss->dunkel->weiss = die Kontur-Schrift!), wiederholt alle 16.
- **Die Screenshots:** 61 Stueck, 1408x960 24bpp, der Text = gut lesbar
  (~20-25 px Glyphen = 2x die 704er-Flaeche). Der User bestaetigt: der
  State-Dialog = in einem der 60 Screenshots (welcher = unbekannt!).

## R.107 DER ELIMINIERTE SUCHRAUM + DER FINALE WEG
- **Kein Text gefunden in:** VDP1-VRAM (4bpp/8bpp 704-Fenster, Ink 1-13
  UND 0+1-5), VDP2-VRAM (4 Quartiere 4bpp, 8bpp), 16bpp-Kandidaten
  (0x27400/0x77000/0xAC00 = Farbnoise), die Maps, die WRAM-Stagings.
- **Die Korrelation** (61 Screenshot-Saeulenprofile vs das VRAM) = max
  r = 0.5, kein Treffer -> der Text = NICHT 4bpp-704 im VDP1-VRAM.
- **DER FINALE WEG (die naechste Session, KEIN Rate-Scan mehr!):**
  1. **DIE VDP1-COMMAND-LISTE PARSEN:** die Regs lesen (EDSR/LOPR/COPR
     @V1D+0x00..0x06!), die gueltige Command-Kette im VDP1-VRAM finden
     (CMDCTRL-Ketten mit Links!), CMDSRCA/CMDSIZE/CMDPMOD = DIE TEXTUR-
     ADRESSE + DAS FORMAT DES TEXTES! Der Command-Parser aus ssvdp1cmd.js
     war falsch (das CMD-Feld = CMDCTRL D3-0, nicht D7-3!).
  2. **ODER:** der User identifiziert den Screenshot mit dem State-Dialog
     -> die Nadel ist richtig -> die Korrelation bestaetigt die Stelle.
  3. **ODER:** der User macht EIN frisches State+Screenshot-Paar.
- **DIE ERKENNTNIS:** der Text = VDP1-Sprite (die Box = NBG0-Tiles + das
  VDP1-Ornament + der Text = VDP1-Sprites). CMDSRCA fuehrt direkt zum
  Charset. DANACH: 507-Script -> DE-Encoder -> DIE UEBERSETZUNG.
`;
fs.appendFileSync('_project/REVISION_2026-11-10.md', txt, 'utf8');
console.log('R.105-R.107 dokumentiert!');
